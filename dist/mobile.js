// On-device intent classifier. Training examples and responses stay local.
const mobile=(()=>{
 const examples={
  train:'workout exercise training session routine sets reps gym strength today|what should i train today|how many reps in my next workout|work out pushups progress harder increase target',
  food:'breakfast meals lunch dinner food eat pantry recipes snack diet nutrition|what should i eat after training|plan my meals for the week|rice eggs dal curd paneer',
  recovery:'sleep tired sleepy rest soreness sore fatigue recovery exhausted energy|how did i sleep|should i rest or train|how recovered am i',
  protein:'protein carbs fibre fat macros intake nutrients calories diary logged eaten|how much protein did i eat|what have i eaten today',
  money:'money cheap prices affordable groceries budget rupees cost ₹ spend price store blinkit|what can i afford|grocery shopping list',
  water:'water hydration drink fluids ml glasses drank|how much water today',
  trend:'progress history month strength trends last week consistent streak|show my progress|what changed this month',
  area:'muscles muscle map chest shoulder legs arms biceps quads glutes back workout load|which muscles have i trained|trained legs yesterday'
 }
 const words=s=>s.toLowerCase().match(/[a-z]+|₹/g)?.filter(w=>!['what','is','my','i','to','how','the','am','today','a','should','can','in','did','for','have','of','much','do','me'].includes(w))||[]
 const vocab=new Set(),stats={}
 for(const [topic,lines] of Object.entries(examples)){
  const tokens=words(lines),counts=new Map()
  for(const w of tokens){vocab.add(w);counts.set(w,(counts.get(w)||0)+1)}
  stats[topic]={counts,n:tokens.length}
 }
 function classify(q,last){
  if(/\b(pain|painful|hurt|injur\w*|dizz\w*|faint\w*|breathless|tingling|numb\w*)\b/i.test(q))return 'safety'
  if(/\b(starv\w*|fasting|deficit|restrict\w*|skip meals|cutting|lose weight)\b/i.test(q))return 'safety'
  if(/^(and |what about )?(yesterday|tomorrow|today|last week)\??$/i.test(q)&&last)return last
  const x=words(q).filter(w=>vocab.has(w))
  if(!x.length)return 'unknown'
  return Object.keys(stats).map(k=>[k,x.reduce((s,w)=>s+Math.log(((stats[k].counts.get(w)||0)+.25)/(stats[k].n+vocab.size*.25)),0)]).sort((a,b)=>b[1]-a[1])[0][0]
 }
 let thread=[],last='',pending=null
 const tap=(a,t,c='secondary')=>B('mobile:'+a,t,c)
 const shortcut={train:['Training','See training'],food:['pulse:menu','Plan meals'],money:['shop:open','Compare groceries'],recovery:['pulse:check','Check in'],water:['diary:today','Open diary'],protein:['diary:today','Open diary'],trend:['month','Monthly report'],area:['expandMap','Explore muscles']}
 function history(){
  const logged=new Map(),dates=new Set()
  for(const e of [...db.meals,...(db.diary?.entries||[])]){
   if(e.day<moveDay(today,-27)||e.day>today)continue
   dates.add(e.day)
   const key=e.food?.name||recipes[e.idx]?.[0]
   if(key)logged.set(key,(logged.get(key)||0)+1)
  }
  return {logged,days:dates.size}
 }
 function rank(limit=db.f.budget){
  const past=history().logged
  return mealOptions(db.f,foods).filter(x=>(!db.f.pantryOnly||!x.missing)&&compareShop.quote(db.f,[x.idx])[0].total<=Math.round(limit*100)).map(x=>{
   const familiarity=Math.min(3,past.get(x.name)||0)
   return {id:x.idx,score:familiarity+Math.min(x.protein,25)/10+2*(1-x.missing/x.items.length)-x.time/50}
  }).sort((a,b)=>b.score-a.score).slice(0,8).map(x=>x.id)
 }
 function baseAnswer(q){
  const topic=classify(q,last),offset=/yesterday/i.test(q)?-1:/tomorrow/i.test(q)?1:0,k=moveDay(today,offset)
  const w=planFor(k),records=db.h.filter(x=>x.day===k),list=diary.rows(k),v=diary.sum(diary.values(list)),days=db.pulse?.days||{}
  let text
  if(topic==='safety')text='I can help with your logs and routines. For symptoms, injury or restrictive dieting, pause and speak with a qualified healthcare professional or a trusted adult. If symptoms are severe or urgent, get emergency help.'
  else if(topic==='train')text=offset<0?(records.map(x=>x.title).join(', ')||'No workout recorded.'):(pulse.status(k)==='Rest suggested'?'Your check-in suggests rest.':w.title+' · '+w.items.map(m=>exercises[m.id][0]+' '+m.sets+' × '+m.target+(exercises[m.id][4]?' s':'')).join(', ')+'. '+(w.items[0]?.reason||''))
  else if(topic==='recovery')text=days[k]?days[k].sleep+' hours of sleep, '+days[k].sore.toLowerCase()+' soreness, '+days[k].energy.toLowerCase()+' energy. '+pulse.status(k)+'.':'No check-in for that day. Add sleep, soreness and energy to adapt today’s session.'
  else if(topic==='protein')text=list.length?'Logged so far · '+Math.round(v[1])+' g protein, '+Math.round(v[2])+' g carbs, '+Math.round(v[3])+' g fat. Estimates from '+list.length+' entries.':'No food logged for that day.'
  else if(topic==='water')text=(db.diary?.water?.[k]||0)+' ml of water logged.'
  else if(topic==='food'||topic==='money'){
   const match=q.match(/(?:₹|rs\.?\s*|inr\s*)(\d+(?:\.\d+)?)/i)
   const allowed=match?Number(match[1]):db.f.budget
   const candidates=mealOptions(db.f,foods).filter(x=>!db.f.pantryOnly||!x.missing).map(x=>({...x,cost:compareShop.quote(db.f,[x.idx])[0].total})).filter(x=>x.cost<=Math.round(allowed*100))
   const prefs=rank(allowed)
   candidates.sort((a,b)=>topic==='money'?a.cost-b.cost:(prefs.includes(a.idx)?prefs.indexOf(a.idx):100)-(prefs.includes(b.idx)?prefs.indexOf(b.idx):100))
   text=candidates.length?'Options within '+money(allowed)+' using your current pantry and filters. '+candidates.slice(0,3).map(x=>x.name+' · '+money(x.cost/100)).join(' / ')+'. Each quote is a separate basket before fees. Verify prices in store.':'No matching dish found. Check ingredient exclusions, prices or the pantry.'
  }else if(topic==='trend'){
   const count=i=>db.h.filter(x=>x.day>=moveDay(today,-6-i)&&x.day<=moveDay(today,-i)).length
   text=count(0)+' sessions in the last 7 days and '+count(7)+' in the previous 7. You logged food on '+history().days+' of the last 28 days.'
  }else if(topic==='area'){
   const z=muscleSummary(db.h,k)
   text='Working sets over 7 days · '+zones.map(s=>s+' '+z[s].sets).join(', ')+'. These counts estimate training load.'
  }else text='Try asking about your next workout, food within ₹100, logged protein, recovery or weekly progress.'
  if(shortcut[topic])last=topic
  return {text,topic,date:k}
 }
 // Local coach. Model output is a read-only topic, never a response or a write.
 const mealNames=['Breakfast','Lunch','Dinner','Snack']
 const moveName=id=>exercises[id]?.[0]||'Exercise'
 const foodName=k=>foods.find(x=>x.key===k)?.name||k
 const normalize=s=>s.toLowerCase().replace(/[-_]/g,' ').replace(/\s+/g,' ').trim()
 const say=(text,topic='unknown',date=today,extra={})=>({text,topic,date,...extra})
 const dateFor=q=>moveDay(today,/\byesterday\b/i.test(q)?-1:/\btomorrow\b/i.test(q)?1:0)
 const menuSlot=q=>mealNames.findIndex(x=>new RegExp('\\b'+x+'s?\\b','i').test(q))
 let proposal=null,rollback=null,request=0,context=null,busy=false
 const stamp=()=>JSON.stringify([today,db])
 const canUpdate=()=>!db.active&&!cloudBusy&&!syncBusy
 const trainingHint='This affects generated training sessions. Custom routines, recovery and manual overrides keep their own exercises.'
 function week(end){
  const start=moveDay(end,-6),inRange=e=>e.day>=start&&e.day<=end
  const workouts=db.h.filter(e=>inRange(e)&&e.id!==4&&e.items.some(m=>recordSets(m).length))
  const moves=new Map()
  let sets=0,minutes=0,protein=0,logged=0,complete=0,checkins=0,water=0
  const catalogue=diary.dishes()
  for(const w of workouts){
   minutes+=w.seconds||0
   for(const m of w.items){
    const n=recordSets(m).length
    if(n)moves.set(m.id,(moves.get(m.id)||0)+n)
    sets+=n
   }
  }
  for(let i=0;i<7;i++){
   const k=moveDay(end,-i),list=diary.rows(k,catalogue)
   if(db.pulse?.days[k])checkins++
   if(db.diary?.water?.[k])water++
   if(list.length){
    logged++
    const data=diary.values(list)
    if(data.every(x=>Number.isFinite(x[1]))){complete++;protein+=diary.sum(data)[1]}
   }
  }
  const top=[...moves].sort((a,b)=>b[1]-a[1])[0]
  return {start,end,sets,days:new Set(workouts.map(w=>w.day)).size,minutes:Math.round(minutes/60),partial:workouts.filter(w=>w.partial).length,logged,complete,protein:complete?Math.round(protein/complete):null,top,checkins,water}
 }
 function review(end=today){
  const w=week(end),past=week(moveDay(end,-7))
  const delta=w.sets-past.sets
  const lines=[
   w.days?w.days+' training day'+(w.days===1?'':'s')+' · '+w.minutes+' min · '+w.sets+' working sets'+(w.partial?' (includes '+w.partial+' partial)':'')+'.':'No working sets recorded in this period.',
   'Previous 7 days · '+past.days+' training days and '+past.sets+' working sets. '+(delta?Math.abs(delta)+(delta>0?' more':' fewer')+' sets this period.':'Same set count.'),
   w.top?'Most logged · '+moveName(w.top[0])+' ('+w.top[1]+' sets).':'',
   'Food logged on '+w.logged+'/7 days, previously '+past.logged+'/7.'+(w.complete?' About '+w.protein+' g protein logged per day across '+w.complete+' days with values. Partial logs can undercount.':''),
   'Check-ins '+w.checkins+'/7 · Water logged '+w.water+'/7.',
   !w.days?'Next step · Log a session to start comparing training weeks.':!w.logged?'Next step · Log a meal to include food in your next review.':!w.checkins?'Next step · Add a check-in before your next session.':'Next step · Review the reasons for your next workout.'
  ]
  return say(lines.filter(Boolean).join('\n\n'),'trend',end,{review:w})
 }
 function explainWorkout(q,k){
  const w=k===today&&db.active?db.active:planFor(k)
  if(k<today){
   const logs=db.h.filter(x=>x.day===k)
   return say(logs.length?logs.map(x=>x.title+' · '+x.items.map(m=>moveName(m.id)+' ('+recordSets(m).length+' sets)').join(', ')).join('\n'):'No workout logged for that date.','train',k)
  }
  const wanted=moveMatch(q)
  const id=w.items.some(m=>m.id===wanted)?wanted:null
  if(wanted&&!id&&!w.items.some(m=>m.id===wanted))return say(moveName(wanted)+' is not in this session.'+(db.p.avoid?.includes(wanted)?' You excluded it from generated workouts.':''),'train',k)
  const items=id?w.items.filter(m=>m.id===id):w.items
  const why=w.id===4?(pulse.status(k)==='Rest suggested'?'Your check-in changed this to recovery.':w.planNote||'Your schedule has no training session here.'):(w.planNote||'This comes from your selected routine or a manual schedule override.')
  const detail=items.map(m=>moveName(m.id)+' · '+m.sets+' × '+m.target+(exercises[m.id]?.[4]?' s':'')+'\n'+(m.reason||'From the selected session.')).join('\n\n')
  return say(w.title+' · '+(w.adaptive?db.p.goal+' · '+(w.minutes||db.p.minutes||30)+' min available\n':'')+why+'\n\n'+detail,'train',k)
 }
 function moveMatch(q,ids=movementPool.map(x=>x[0])){
  const key=s=>normalize(s).replace(/[^a-z0-9]/g,'')
  return [...ids].sort((a,b)=>moveName(b).length-moveName(a).length).find(id=>key(q).includes(key(moveName(id))))||({'pushups':'push','pushup':'push','squats':'squat','squat':'squat','lunges':'step','planks':'plank','plank':'plank'}[key(q)]||null)
 }
 function slotInfo(q,k,slot,change){
  const m=db.pulse?.menu
  if(!m)return say('There is no saved menu yet. Try “Plan 7 days for ₹2500”.','food',k)
  if(m.serves&&m.serves!==db.f.serves)return say('The serving count changed. Rebuild Daily meals first.','food',k)
  const pos=m.ids.findIndex((id,i)=>i%4===slot&&moveDay(m.day,Math.floor(i/4))===k)
  if(pos<0)return say('That date falls outside the saved menu. Open Daily meals to choose a new period.','food',k)
  const id=m.ids[pos],name=recipes[id][0],title=mealNames[slot]+' · '+name
  const used=m.token&&db.meals.some(e=>e.plan===m.token&&e.position===pos)
  const available=mealOptions(db.f,foods)
  const allowed=new Set(available.map(x=>x.idx))
  if(m.ids.some((v,i)=>!allowed.has(v)&&!db.meals.some(e=>m.token&&e.plan===m.token&&e.position===i)))return say('Your food filters changed. Rebuild the saved menu first.','food',k)
  if(used)return say(title+' is already logged. Its diary entry stays unchanged.','food',k)
  const b=pulse.accounting(m)
  if(change){
   if(k<today)return say('Only today and future meals can be swapped here.','food',k)
   const alt=pulse.alternative(m,pos)
   if(!alt)return say('No other dish fits your menu, filters and remaining budget.','food',k)
   const ids=m.ids.slice();ids[pos]=alt.idx
   const cost=pulse.accounting(m,ids).total
   return propose('Swap '+mealNames[slot].toLowerCase()+' on '+short(k)+'?\n'+name+' → '+recipes[alt.idx][0]+'\nWhole period · '+money(b.total/100)+' → '+money(cost/100)+' before fees.',{menu:{...m,ids}},'food',cost)
  }
  const keys=Object.keys(recipes[id][2]),have=keys.filter(key=>(db.f.have[key]||0)>=recipes[id][2][key]*db.f.serves)
  const v=diary.dishes()[id].v
  const reasons=[db.f.diet+' · '+recipes[id][1]+' min'+(waitTime(id)?' plus soaking':'')+' · about '+Math.round(v[1])+' g protein per serving.',
   have.length?'Enough on hand for '+have.map(foodName).join(', ')+'.':'You still need each listed ingredient.',
   db.f.favorites?.includes(id)?'You marked this dish as a favourite.':'',
   'Current menu estimate · '+money(b.total/100)+' of '+money(m.cap/100)+(b.total>m.cap?' (over budget)':'')+' before fees. Includes recorded purchases.',
   'Say “swap it” to preview an alternative.']
  return say(title+'\n\n'+reasons.filter(Boolean).join('\n'),'food',k,{slot})
 }

 function snapshot(){
  return {p:db.p,f:db.f,menu:db.pulse?.menu}
 }
 function propose(text,changes,topic,cost){
  proposal={text,changes,topic,cost,before:stamp(),date:today}
  return say(text,topic,today,{preview:true})
 }
 function finish(action){
  const change=action==='undo'?rollback:proposal
  if(!change)return
  proposal=rollback=null
  const reply=t=>{thread.push(say(t,change.topic));thread=thread.slice(-10);chat()}
  if(action==='cancel')return reply('Cancelled. Nothing changed.')
  if(!canUpdate()||change.date!==dateKey()||change.before!==stamp())return reply('Your data or session changed. Please request a fresh preview.')
  if(change.cost!=null){
   const b=pulse.accounting(change.changes.menu)
   if(b.total!==change.cost||b.total>change.changes.menu.cap||db.f.pantryOnly&&b.best.total)return reply('The basket changed. Ask for a new estimate before applying.')
  }
  const prev=structuredClone(snapshot()),hadPulse=!!db.pulse
  function put(changes){
   if(changes.p)db.p=changes.p
   if(changes.f)db.f=changes.f
   if(Object.hasOwn(changes,'menu')){
    db.pulse??={adult:false,haptics:false,days:{}}
    if(changes.menu)db.pulse.menu=changes.menu
    else delete db.pulse.menu
   }
  }
  put(change.changes)
  try{readBackup(JSON.stringify(db));save();if(!storage)throw Error()}
  catch{put(prev);if(!hadPulse)delete db.pulse;return reply('Could not validate or save this change. Your previous plan is still in place.')}
  render()
  if(action!=='undo')rollback={changes:prev,topic:change.topic,before:stamp(),date:today}
  reply(action==='undo'?'Undone. Previous settings restored.':'Saved. You can undo this before making another change.')
 }
 function preferences(){
  const avoid=(db.p.avoid||[]).map(moveName)
  return say([db.p.goal+' · '+(db.p.minutes||30)+' min · '+(db.p.place||'Home'),
   'Skip in adaptive training · '+(avoid.join(', ')||'None'),
   db.f.diet+' · '+db.f.serves+' per meal · '+(db.f.pantryOnly?'Pantry only':'Budget mode'),
   'Excluded ingredients · '+(db.f.exclude.map(foodName).join(', ')||'None'),
   'Try “Avoid push-ups”, “Allow push-ups”, “Exclude peanuts” or “Use 20 minute workouts”. Changes are saved to your profile and included in backups.'].join('\n\n'),'memory')
 }
 function changeSettings(q){
  if(/\b(lighter|easier|lighten|reduce (?:my )?sets)\b/.test(q)&&/\b(workout|training|session|today|sets)\b/.test(q)){
   if(/\b(tomorrow|next|always|every|weekly)\b/.test(q))return say('Lighter sessions in chat are available for today only.','train')
   const w=planFor(today)
   if(w.id===4||!w.adaptive||w.recoveryAdjusted)return say('Today is already lighter, a recovery day or a manual session. No settings changed.','train')
   const count=w.items.reduce((n,x)=>n+x.sets,0),light=w.items.reduce((n,x)=>n+Math.max(1,x.sets-1),0)
   return propose('Lighter session for today only? '+count+' → '+light+' sets, with targets reduced where possible. Your usual plan resumes tomorrow.',{p:{...db.p,lightDay:today}},'train')
  }
  const verb=/^(?:(?:please|remember(?: that)?|i want to|i|always) )*(avoid|exclude|skip|allow|include|stop avoiding|no|never use|do not use|don.t use) (.+)$/.exec(q)
  const time=q.match(/\b(\d+)\s*(?:minutes?|mins?|minute)\b/)
  if(time&&/\b(workouts?|train(?:ing)?|sessions?|exercise|minutes? only|only have)\b/.test(q)){
   const minutes=+time[1]
   if(!trainingMinutes.includes(minutes))return say('Available workout lengths are '+trainingMinutes.join(', ')+' minutes.','train')
   if(/\b(today|tomorrow|once)\b/.test(q))return say('I can change the usual duration. For a one-off session use Quick actions.','train')
   if(minutes===(db.p.minutes||30))return say('Generated workouts already use that duration.','train')
   return propose('Usual workout · '+(db.p.minutes||30)+' → '+minutes+' min.\n'+trainingHint,{p:{...db.p,minutes}},'train')
  }
  if(/^(?:switch (?:me )?to |use |i am |i.m |remember i am |make (?:meals|my diet) )(?:a )?(vegan|vegetarian|includes eggs)(?: diet)?[.!]?$/.test(q)){
   const diet=/vegan/.test(q)?'Vegan':/vegetarian/.test(q)?'Vegetarian':'Includes eggs'
   return propose('Set your diet to '+diet+'? Ingredient exclusions stay in effect. Rebuild any incompatible menu in Daily meals.',{f:{...db.f,diet}},'food')
  }
  if(!verb)return null
  const adding=!['allow','include','stop avoiding'].includes(verb[1])
  const target=verb[2].replace(/[.!]$/,'').replace(/ (?:in my workouts|in my meals|from now on|again)$/,'')
  const key=foods.find(x=>[x.key,normalize(x.name)].includes(target))?.key||({peanut:'peanuts',egg:'eggs',soy:'soya',chana:'chickpeas',yogurt:'curd',groundnuts:'peanuts'}[target])
  if(key&&typeof key==='string'){
   const ex=new Set(db.f.exclude)
   if(ex.has(key)===adding)return say('That ingredient setting is already saved.','memory')
   adding?ex.add(key):ex.delete(key)
   return propose((adding?'Exclude ':'Remove the exclusion for ')+foodName(key)+' in meal planning? Your diet filter still applies. Rebuild any incompatible menu. Check product labels separately.',{f:{...db.f,exclude:[...ex]}},'food')
  }
  const id=moveMatch(target)
  if(!id||!movementPool.some(x=>x[0]===id)||/\b(and|or|today|tomorrow)\b|,/.test(target))return say('Please name one listed ingredient or one adaptive exercise at a time. Try “Avoid push-ups”.','memory')
  const avoid=new Set(db.p.avoid||[])
  if(avoid.has(id)===adding)return say('That exercise setting is already saved.','memory')
  adding?avoid.add(id):avoid.delete(id)
  if(avoid.size>8)return say('Up to eight exercise exclusions fit this planner. Allow another exercise first.','memory')
  return propose((adding?'Skip ':'Allow ')+moveName(id)+'?\n'+trainingHint,{p:{...db.p,avoid:[...avoid]}},'train')
 }
 function planRequest(q){
  const match=q.match(/(?:₹\s*|rs\.?\s*|inr\s*|under |budget (?:of )?|for )(\d+(?:\.\d{1,2})?)(?![\d.]|\s*days?\b)/)
  const days=/\b(month|monthly|30 days?)\b/.test(q)?30:/\b(week|weekly|7 days?)\b/.test(q)?7:1
  if(!match||/\b(per day|each day|daily budget)\b/.test(q)||/\d+\s*days?/.test(q)&&!/\b(?:1|7|30)\s*days?/.test(q))return say('Use a total budget for 1, 7 or 30 days. Try “Plan 7 days for ₹2500”.','food')
  const cap=Math.round(+match[1]*100),paid=pulse.spent(today,days)
  if(cap>10000000||paid>cap)return say('Choose a total up to ₹100,000 that covers the '+money(paid/100)+' already recorded.','food')
  const maxTime=db.pulse?.menu?.maxTime||0
  const menu=pulse.draft(days,cap-paid,0,[],maxTime)
  if(!menu)return say('I couldn’t fit a full menu into that budget with the current filters and pantry. The saved plan stays unchanged.','food')
  menu.cap=cap
  const cost=pulse.accounting(menu).total
  return propose('Replace Daily meals with '+days+' day'+(days===1?'':'s')+' from today? '+db.f.diet+' · '+db.f.serves+' per meal.\n'+money(cost/100)+' of '+money(cap/100)+' before fees, including '+money(paid/100)+' recorded.\nFirst day · '+menu.ids.slice(0,4).map(id=>recipes[id][0]).join(' / ')+'. Logs stay unchanged.',{menu},'food',cost)
 }

 const topics=['review','workout','breakfast','lunch','dinner','snack','memory','meals','recovery','water','protein','area','unknown']
 function resolve(q,route){
  const s=normalize(q),safety=classify(q,last)==='safety'||/\b(hurts?|injured|chest tightness|shortness of breath|cannot breathe|weight loss|diet pills|purge|starve)\b/.test(s)
  if(safety)return baseAnswer('pain')
  if(route==='meals'&&menuSlot(q)>=0)route=mealNames[menuSlot(q)].toLowerCase()
  if(route==='unknown')return say('I couldn’t match that. Try Weekly review or use one of the example questions.')
  if(route==='memory'||/\b(preferences|memory|my settings|remember about me|my exclusions|my limits)\b/.test(s))return preferences()
  if(!route&&/\b(why|explain)\b/.test(s)&&context?.topic==='food'&&context.slot!=null&&menuSlot(q)<0&&!/workout|exercise|training/.test(s))return slotInfo(q,context.date,context.slot,false)
  if(route==='review'||/\b(weekly review|weekly report|weekly progress|review my week|this week|last week|past week|past 7 days|last 7 days|how did i do)\b/.test(s)&&!/\b(plan|build|create|make)\b/.test(s))return review(moveDay(today,/\blast week\b/.test(s)?-7:0))
  const pronoun=/^(?:please )?(?:why(?: this| that| it)?|(?:swap|replace|change)(?: this| that| it)?|(?:what about |and )?(?:tomorrow|today|yesterday))[?.!]*$/.test(s)
  const k=pronoun&&context&&!/\b(tomorrow|today|yesterday)\b/.test(s)?context.date:dateFor(q)
  if(!route){
   if(/^(?:don.t|do not|never|cancel|undo|stop)\b/.test(s)&&!/^stop avoiding |^do not use |^don.t use /.test(s))return say('No change made. Use the buttons on a preview to apply, cancel or undo it.')
   const pref=changeSettings(s)
   if(pref)return pref
   if(/\b(plan|build|generate|make|create|replan)\b/.test(s)&&/\b(meals?|menu|food|diet|days?|week|month)\b/.test(s)&&/(₹|rs\.?\s*\d|inr|\bbudget\b|\bunder \d|\bfor \d)/.test(s))return planRequest(s.replace(/(\d),(?=\d{3}\b)/g,'$1'))
  }
  const slot=route?mealNames.map(x=>x.toLowerCase()).indexOf(route):menuSlot(q)>=0?menuSlot(q):pronoun?context?.slot??-1:-1
  if(slot>=0&&!/\b(ate|eaten|logged|did i eat|did i have)\b/.test(s))return slotInfo(q,k,slot,!route&&/\b(swap|replace|change)\b/.test(s))
  if(route==='workout'||!route&&(/\b(why|explain)\b/.test(s)&&(/\b(training|workout|exercise|session|routine|workouts|exercises)\b/.test(s)||moveMatch(s)||context?.topic==='train')||pronoun&&context?.topic==='train'))return explainWorkout(q,k)
  if(!route&&/\b(swap|replace|change|shorten)\b/.test(s))return say('Try “Swap lunch”, “Use 20 minute workouts” or “Avoid push-ups”. Generated workouts and Daily meals support changes here.')
  if(!route&&/\b(did i eat|did i have|eaten|food log|meals logged)\b/.test(s)){
   const list=diary.rows(k).filter(e=>slot<0||e.group?.toLowerCase().startsWith(mealNames[slot].toLowerCase()))
   return say(list.length?'Logged · '+list.map(e=>e.food.name).join(', ')+'.':'No matching foods logged for that day.','protein',k)
  }
  const prompt={meals:'what should i eat',water:'water',protein:'protein',recovery:'recovery',area:'muscle map'}[route]
  return baseAnswer(prompt?prompt+(k===today?'':k>today?' tomorrow':' yesterday'):q)
 }
 function answer(q,route){
  proposal=null
  const r=resolve(q,route)
  if(r.preview&&!canUpdate()){proposal=null;return say('Finish the active workout or sync before changing plans.')}
  last=r.topic;context={topic:r.topic,date:r.date,slot:r.slot}
  return r
 }
 function reviewCard(w){
  return '<div class="coachWeek"><small>'+short(w.start)+' – '+short(w.end)+'</small><div>'+[[w.days,'Training days'],[w.sets,'Work sets'],[w.logged,'Food days']].map(([n,t])=>'<span><b>'+n+'</b>'+t+'</span>').join('')+'</div></div>'
 }
 function chat(){
  if(rollback&&rollback.before!==stamp())rollback=null
  const current=thread.at(-1),suggestions=['Weekly review','Why this workout?','Why lunch?','My preferences']
  const messages=thread.map(x=>(x.q?'<div class="askMine">'+esc(x.q)+'</div>':'')+'<div class="askReply">'+(x.review?reviewCard(x.review):'<small>'+esc(x.preview?'Preview · '+x.date:x.date)+(x.model?' · Local AI':'')+'</small>')+'<div class="coachText">'+esc(x.text)+'</div></div>').join('')
  const controls=proposal?'<div class="fields">'+tap('cancel','Cancel')+tap('apply','Apply change','primary')+'</div>':rollback?tap('undo','Undo last change','text'):''
  const intro='<div class="coachIntro"><small>STRIDE COACH</small><h3>What would you like to change?</h3><p>Ask about your logs or try a change. You’ll see a preview before anything is saved.</p></div>'
  openBox('Ask Stride',(liveServices.ai?'':upcoming('AI coach'))+'<div class="coachBody">'+(messages?'<div class="chatLog" id="chatLog" aria-live="polite">'+messages+'</div>':intro)+controls+
   (busy?'<small role="status">Reading your question on this device…</small>'+tap('stop','Cancel','text'):
   '<div class="coachChips">'+suggestions.map((t,i)=>tap('quick:'+i,t,'chip')).join('')+'</div>'+
   '<div class="coachInput"><input type="text" maxlength="180" id="askStride" placeholder="Swap tomorrow’s lunch" aria-label="Ask Stride">'+tap('send','Ask','primary')+'</div>'+
   (shortcut[current?.topic]?secondary(...shortcut[current.topic]):'')+
   '<details class="coachHelp"><summary>Examples</summary><small>Tap an example to preview a change.</small>'+['Use 20 minute workouts','Avoid push-ups','Exclude peanuts','Plan 7 days for ₹2500','Make today’s workout easier'].map((t,i)=>tap('quick:'+(i+4),t,'text')).join('')+
   (liveServices.ai?'<p>Ask works offline with built-in language rules. For a free-form question, type above and use the local model to identify the topic. Only the question goes to '+(deskMode()?'Ollama on this PC.':'an available on-device browser model.')+' Stride calculates replies from your logs. This mode cannot make changes.</p>'+tap('model','Ask with local AI'):'<small>Ask Stride uses built-in rules and your saved logs.</small>')+'</details>'+
   '<small>Chat clears on reload. Applied settings stay in your profile. For symptoms, seek professional help.</small>'+(thread.length?tap('clear','Clear conversation','text'):'')+secondary('coach','Workout details'))+'</div>')
  const box=$('chatLog');if(box){const reply=box.lastElementChild;box.scrollTop=reply&&reply.clientHeight>box.clientHeight?reply.offsetTop-box.offsetTop:box.scrollHeight}
 }
 function send(q){
  q=q.trim().slice(0,180);if(!q||busy)return
  request++
  thread.push({q,...answer(q)});thread=thread.slice(-10);chat()
 }
 async function askModel(){
  const q=$('askStride').value.trim().slice(0,180)
  if(!q){$('askStride').placeholder='Type a question first';$('askStride').focus?.();return}
  if(classify(q,last)==='safety')return send(q)
  const key=++request,previous=db
  busy=true;proposal=rollback=null;chat()
  const panel=modal.querySelector?.('.coachBody')
  let model,route
  try{
   if(deskMode())route=(await desktopCall('coach',{question:q},95000)).topic
   else{
    if(!globalThis.LanguageModel||await LanguageModel.availability()!=='available')throw Error()
    model=await LanguageModel.create()
    const data=await model.prompt('Classify a question for a fitness log. Use unknown for unsupported requests or edits. Return only a JSON object with a topic from '+JSON.stringify(topics)+'. Question: '+JSON.stringify(q))
    route=JSON.parse(data).topic
   }
   if(!topics.includes(route))throw Error()
  }catch{route=null}finally{model?.destroy?.()}
  if(key!==request)return
  busy=false
  if(!modal.open||previous!==db||modal.querySelector?.('.coachBody')!==panel)return
  const result=route?answer(q,route):say('No usable local model response. Try the regular Ask button for offline help.')
  thread.push({q,...result,model:!!route});thread=thread.slice(-10);chat()
 }


 function health(){
  openBox('Health Connect','<p>Read today’s steps and exercise time, plus sleep during the last 24 hours. Each permission is optional.</p><small>These readings stay on this screen. If you copy sleep into a saved check-in, it becomes part of your diary and any backups you enable.</small><div id="healthResult" role="status"></div>'+(globalThis.StrideAndroid?.readHealth?tap('read','Request readings','primary'):'<small>Available in the Android build on Android 14 or newer.</small>')+secondary('pulse:check','Check in manually'))
 }
 function receive(kind,data){
  const el=$(kind==='health'?'healthResult':'imageResult')
  if(!modal.open||!el||el!==pending)return
  pending=null
  if(data.error){el.textContent=data.error;return}
  if(kind==='health'){
   const h=Number.isFinite(data.sleep)?Math.round(data.sleep/900000)/4:null
   el.innerHTML='<div class="fdHero"><small>TODAY</small><strong>'+(data.steps??'—')+' <em>steps</em></strong><p>'+(Number.isFinite(data.minutes)?data.minutes+' min exercise':'Exercise unavailable')+'</p><p>'+(h==null?'Sleep unavailable':h+' h sleep · last 24 h')+'</p></div>'+(h>0&&h<=24?tap('copy:'+h,'Review sleep in check-in'):'')
  }else{
   const picks=(data.labels||[]).filter(s=>typeof s==='string'&&/^[a-zA-Z -]{2,45}$/.test(s))
   el.innerHTML=picks.length?'<small>Possible labels. Confirm the actual food and portion before logging.</small>'+picks.map(s=>tap('label:'+s,esc(s))).join(''):'No usable food label. Try the diary search.'
  }
 }
 function privacy(){
  let codes=[]
  try{codes=JSON.parse(localStorage.getItem('stride.errors')||'[]')}catch{}
  openBox('Privacy & data','<p>Sign in to sync your Stride data with Supabase. A local copy remains available offline. Signing out stops sync and keeps this copy. Store searches and food lookups send your search to the selected provider.</p>'+secondary('backup','Export full backup')+secondary('cloud:open','Account & sync')+tap('health','Health permissions')+'<h3>Local diagnostics</h3><small>Last 10 error categories. No messages, food, identity or stack traces are collected. No automatic uploads.</small>'+codes.map(x=>'<small>'+esc(x)+'</small>').join('')+tap('errors','Clear diagnostics')+tap('wipe','Erase data on this device')+(cloudSession?tap('remove','Delete my cloud account'):'<small>Sign in to delete your cloud account.</small>'))
 }
 let grid
 function catalog(){return db.foodLibrary||[]}
 function migrateFoods(){
  if(db.foodLibrary!==undefined||writeBlocked||rescueRaw!==null)return
  try{
   const raw=localStorage.getItem('stride.foods')
   if(!raw)return
   const rows=JSON.parse(raw)
   if(!diary.valid({entries:[],custom:rows,water:{},targets:{}}))return
   db.foodLibrary=rows;save()
   if(storage)localStorage.removeItem('stride.foods')
  }catch{}
 }
 const nutrients=['Name','Energy (kcal)','Protein (g)','Carbs (g)','Fat (g)','Fibre (g)','Calcium (mg)','Iron (mg)','Potassium (mg)','Sodium (mg)','Vitamin C (mg)','Magnesium (mg)','Vitamin B12 (μg)']
 function convert(rows,keys){
  if(keys.slice(0,5).some(x=>x<0)||new Set(keys.filter(k=>k>=0)).size!==keys.filter(k=>k>=0).length)throw Error('Map the first five fields and use each column once.')
  const items=[]
  for(const row of rows){
   const name=row[keys[0]]?.trim()
   const v=keys.slice(1).map(k=>row[k]?.trim()?Number(row[k]):null)
   if(!name||v.slice(0,4).includes(null)||v.some(x=>x!=null&&(!Number.isFinite(x)||x<0||x>100000)))continue
   items.push({name:name.slice(0,145)+' · Imported',size:100,unit:'g',v})
  }
  if(!items.length||items.length>3000)throw Error('Select a file with 1 to 3000 valid foods.')
  return items
 }
 function importScreen(){
  grid=null
  openBox('Food database','<p>Import your own data or the recipe sheet from the '+link({url:'https://www.anuvaad.org.in/indian-nutrient-databank/'},'Indian Nutrient Databank')+'. Choose the recipe worksheet in an XLSX file or a UTF-8 CSV. Import only the columns per 100 g. Confirm units before saving.</p><small>'+catalog().length+' imported foods. Import replaces this list. Food values sync with your account. The original file stays on your device.</small><input type="file" id="foodFile" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"><div id="sheetFood"></div><div id="mapFood"></div><small role="status" id="csvStatus"></small>'+tap('dropFoods','Clear imported list','text')+secondary('diary:home','Diary'))
 }
 // Local read-only XLSX import. Read cached cell values only. No workbook code or links are run.
 async function openWorkbook(file){
  if(!globalThis.DecompressionStream)throw Error('This browser needs a CSV export.')
  const data=new Uint8Array(await file.arrayBuffer()),view=new DataView(data.buffer)
  const word=i=>view.getUint16(i,true),dword=i=>view.getUint32(i,true)
  let end=data.length-22
  while(end>=0&&end>data.length-65558&&dword(end)!==0x06054b50)end--
  if(end<0||dword(end)!==0x06054b50||word(end+10)>2048)throw Error('Check the workbook format.')
  const index=new Map(),decoder=new TextDecoder()
  for(let i=0,p=dword(end+16);i<word(end+10);i++){
   if(dword(p)!==0x02014b50)throw Error('Invalid worksheet directory.')
   const name=decoder.decode(data.subarray(p+46,p+46+word(p+28)))
   index.set(name,{method:word(p+10),size:dword(p+24),length:dword(p+20),offset:dword(p+42)})
   p+=46+word(p+28)+word(p+30)+word(p+32)
  }
  async function xml(name){
   const item=index.get(name)
   if(!item||item.size>24000000||![0,8].includes(item.method))throw Error('Use an unencrypted XLSX or export a CSV.')
   const p=item.offset,start=p+30+word(p+26)+word(p+28)
   if(dword(p)!==0x04034b50||start+item.length>data.length)throw Error('Incomplete file.')
   let buf=data.subarray(start,start+item.length)
   if(item.method===8){
    const reader=new Blob([buf]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
    buf=new Uint8Array(item.size)
    let at=0
    while(true){
     const {done,value}=await reader.read()
     if(done)break
     if(at+value.length>item.size){await reader.cancel();throw Error('Unexpected worksheet size.')}
     buf.set(value,at);at+=value.length
    }
    if(at!==item.size)throw Error('Incomplete worksheet.')
   }
   const str=decoder.decode(buf)
   if(/<!DOCTYPE|<!ENTITY/i.test(str))throw Error('Unsupported XML.')
   const doc=new DOMParser().parseFromString(str,'application/xml')
   if(doc.querySelector('parsererror'))throw Error('Could not read the worksheet.')
   return doc
  }
  const book=await xml('xl/workbook.xml'),rels=await xml('xl/_rels/workbook.xml.rels')
  const links=new Map([...rels.getElementsByTagNameNS('*','Relationship')].map(x=>[x.getAttribute('Id'),x.getAttribute('Target')]))
  const sheets=[...book.getElementsByTagNameNS('*','sheet')].map(x=>{
   const path=links.get(x.getAttribute('r:id'))||''
   return {name:x.getAttribute('name')||'Sheet',path:path.startsWith('/')?path.slice(1):'xl/'+path}
  }).filter(s=>/^xl\/worksheets\/[^/]+\.xml$/.test(s.path))
  const strings=index.has('xl/sharedStrings.xml')?[...(await xml('xl/sharedStrings.xml')).getElementsByTagNameNS('*','si')].map(x=>x.textContent):[]
  async function read(i){
   const doc=await xml(sheets[i].path),rows=[]
   for(const row of doc.getElementsByTagNameNS('*','row')){
    const values=[]
    for(const cell of row.getElementsByTagNameNS('*','c')){
     const letters=(cell.getAttribute('r')||'').match(/^[A-Z]+/)?.[0]
     const col=letters?[...letters].reduce((s,c)=>26*s+c.charCodeAt(0)-64,0)-1:values.length
     if(col>=400)continue
     const type=cell.getAttribute('t'),v=cell.getElementsByTagNameNS('*','v')[0]?.textContent??''
     values[col]=String(type==='s'?strings[+v]||'':type==='inlineStr'?cell.textContent:v).trim()
    }
    if(values.some(Boolean))rows.push(values)
    if(rows.length>5000)throw Error('Choose a sheet with at most 5,000 rows.')
   }
   return rows
  }
  return {sheets,read}
 }
 function columns(rows,header){
  if(!rows[header]||rows.length<=header+1||rows[header].length>400)throw Error('Check the header row.')
  grid=rows.slice(header+1)
  const options=[[-1,'Unmapped'],...Array.from(rows[header],(k,i)=>[i,(i+1)+' · '+(k||'Column').slice(0,70)])]
  $('mapFood').innerHTML='<small>Use per 100 g values only. Confirm the name, energy and three macros. Leave missing nutrients unmapped.</small><div class="foodColumns">'+nutrients.map((name,i)=>select('mapping'+i,name,options,-1)).join('')+'</div>'+tap('applyFoods','Replace food list','primary')
 }
 document.addEventListener('change',async e=>{
  if(e.target.id!=='foodFile')return
  const file=e.target.files?.[0],out=$('csvStatus'),box=$('sheetFood')
  if(!file)return
  grid=null;box.innerHTML='';$('mapFood').innerHTML='';out.textContent='Reading locally…'
  try{
   if(file.size>10000000)throw Error('Choose a file up to 10 MB.')
   if(!/\.xlsx$/i.test(file.name)){
    const rows=readGrid(await file.text())
    if(out!==$('csvStatus')||e.target.files[0]!==file)return
    columns(rows,0);out.textContent='';return
   }
   const wb=await openWorkbook(file)
   if(out!==$('csvStatus')||e.target.files[0]!==file)return
   if(!wb.sheets.length)throw Error('No readable sheet.')
   const favorite=Math.max(0,wb.sheets.findIndex(x=>/recipe/i.test(x.name)))
   box.innerHTML=select('sheetID','Worksheet',wb.sheets.map((s,i)=>[i,s.name]),favorite)+'<div id="sheetRows"></div>'
   let seq=0
   async function reload(){
    const n=++seq
    try{
     grid=null;$('mapFood').innerHTML='';$('sheetRows').innerHTML='';out.textContent='Reading sheet…'
     const rows=await wb.read(+$('sheetID').value)
     if(n!==seq||out!==$('csvStatus')||e.target.files[0]!==file)return
     const heads=rows.slice(0,Math.min(12,rows.length-1)).map((r,i)=>[i,(i+1)+' · '+r.filter(Boolean).slice(0,4).join(' / ').slice(0,90)])
     $('sheetRows').innerHTML=select('headerID','Header row',heads,0)
     $('headerID').onchange=()=>columns(rows,+$('headerID').value)
     columns(rows,0);out.textContent=''
    }catch(err){out.textContent='Check the worksheet or try a CSV. '+err.message}
   }
   $('sheetID').onchange=reload;await reload()
  }catch(err){out.textContent='Import failed. '+err.message}
 })


 function reset(){request++;busy=false;proposal=rollback=context=null;thread=[];last='';pending=null}
 async function handle(a,n){
  if(a==='import')return importScreen()
  if(a==='dropFoods'&&globalThis.confirm?.('Clear imported foods on this device and synced copies? Logged meals will remain.')){db.foodLibrary=[];save();return importScreen()}
  if(a==='applyFoods'){
   try{
    const items=convert(grid,nutrients.map((s,i)=>+$('mapping'+i).value))
    const old=db.foodLibrary;db.foodLibrary=items;save();if(!storage){db.foodLibrary=old;throw Error('Device storage full. Could not import foods.')}
    $('csvStatus').textContent=items.length+' saved. '+(grid.length-items.length)+' rows skipped.'
   }catch(e){$('csvStatus').textContent=e.message}
   return
  }
  if(a==='chat'||a==='stop'){request++;busy=false;if(proposal&&proposal.before!==stamp())proposal=null;return chat()}
  if(a==='model')return askModel()
  if(['apply','cancel','undo'].includes(a))return finish(a)
  if(a==='review')return send('Weekly review')
  if(a==='send')return send($('askStride').value)
  if(a==='quick')return send(['Weekly review','Why this workout?','Why lunch?','My preferences','Use 20 minute workouts','Avoid push-ups','Exclude peanuts','Plan 7 days for ₹2500','Make today’s workout easier'][+n])
  if(a==='clear'){reset();return chat()}
  if(a==='health')return health()
  if(a==='read'){pending=$('healthResult');pending.textContent='Checking permissions…';return StrideAndroid.readHealth()}
  if(a==='copy'){pulse.handle('check');$('slHours').value=n;return}
  if(a==='image'){
   openBox('Food photo','<p>Select one meal photo. Android processes it locally. Labels are suggestions only and cannot measure portions.</p><div id="imageResult" role="status"></div>'+tap('pick','Choose photo','primary')+secondary('diary:home','Back to diary'));return
  }
  if(a==='pick'){pending=$('imageResult');pending.textContent='Waiting for a photo…';return StrideAndroid.foodPhoto()}
  if(a==='label')return diary.photoSearch(n)
  if(a==='privacy')return privacy()
  if(a==='errors'){localStorage.removeItem('stride.errors');return privacy()}
  if(a==='wipe'||a==='remove'){
   if(cloudBusy||syncBusy||db.active)return notice('Finish your workout or sync first.')
   const cloud=a==='remove'
   return openBox(cloud?'Delete cloud account?':'Erase this device?', '<p>'+(cloud?'Sign in again if it has been more than 10 minutes. Permanently delete your signed-in account and its cloud backup. This device will retain its local copy.':'Erase local Stride logs, preferences and reminders. Cloud backups and exported files stay separate.')+'</p>'+secondary('backup','Export first')+'<label>Type DELETE to confirm<input id="deleteWord" autocomplete="off"></label>'+tap(cloud?'confirmedCloud':'confirmedLocal','Permanently delete','primary')+'<small role="alert" id="eraseStatus"></small>')
  }
  if(a==='confirmedCloud'||a==='confirmedLocal'){
   const out=$('eraseStatus')
   if($('deleteWord').value!=='DELETE'||cloudBusy||syncBusy||db.active){out.textContent='Check confirmation and wait for any active sync.';return}
   syncBase=null
   if(a==='confirmedCloud'){
    if(!cloudSession)return cloudBox()
    cloudBusy=true
    try{await cloudRequest('/functions/v1/stride-account','POST',{action:'delete-own-account'});stopSync();cloudSession=cloudCopy=null;paintSync();reset();cloudBox('Account deleted. Local data retained.')}
    catch{out.textContent='Deletion unconfirmed. Sign in again and retry.'}finally{cloudBusy=false}
   }else{
    if(!deviceCurrent())return
    deviceClearing=true
    globalThis.StrideAndroid?.cancel?.();localStorage.removeItem('stride.foods');localStorage.removeItem('stride.owner');localStorage.removeItem('stride.recovery');localStorage.removeItem('stride.v1');localStorage.removeItem('stride.errors');reset();cloudSession=cloudCopy=null;location.reload()
   }
  }
 }
 document.addEventListener('keydown',e=>{if(e.target?.id==='askStride'&&e.key==='Enter'&&!e.isComposing){e.preventDefault();send(e.target.value)}})
 function log(tag){try{const k='stride.errors',rows=JSON.parse(localStorage.getItem(k)||'[]');localStorage.setItem(k,JSON.stringify([...rows.slice(-9),dateKey()+' '+tag]))}catch{}}
 globalThis.addEventListener?.('error',()=>log('UI error'))
 globalThis.addEventListener?.('unhandledrejection',()=>log('Async error'))
 return {catalog,migrateFoods,convert,handle,receive,reset,answer,classify,rank,week}
})()
