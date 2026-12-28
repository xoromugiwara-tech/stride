// Progress is derived from the current logs. Only intentional rest dates, pinned goals
// and the selected badge are saved. Corrections and deletions rebuild totals.
const journey=(()=>{
 const tabs=['Quests','Skills','Records','Trends']
 const button=(action,html,cls='secondary',label='')=>B('journey:'+action,html,cls,label)
 const config=()=>gym().journey||{}
 const paths=['Push','Pull','Legs','Core','Cardio']
 const units={Reps:'reps',Weight:'kg',Seconds:'sec',Distance:'km'}
 const dayLabel=d=>pretty(d,{day:'numeric',month:'short',year:'numeric'})
 const rangeStart=d=>moveDay(d,-((dow(d)-(gym().weekStart??1)+7)%7))
 const line=(title,body,aside='')=>'<div class="jrLine"><div><b>'+title+'</b><small>'+body+'</small></div>'+aside+'</div>'
 const tagged=(v,n)=>'<span class="jrCount">'+Math.min(v,n)+' / '+n+'</span>'
 const medal=(on)=>'<span class="jrIcon '+(on?'won':'')+'">'+icon(on?'check':'target')+'</span>'
 const settingsValid=(j,idOK)=>{
  if(j==null)return true
  if(typeof j!=='object'||Array.isArray(j))return false
  if(j.rest!=null&&(!Array.isArray(j.rest)||!j.rest.every(validDate)||new Set(j.rest).size!==j.rest.length))return false
  if(j.pin!=null&&(!Number.isInteger(j.pin)||j.pin<0||j.pin>=12))return false
  return j.goals==null||Array.isArray(j.goals)&&j.goals.length<=30&&j.goals.every(g=>g&&typeof g.id==='string'&&idOK(g.id)&&Object.hasOwn(units,g.mode)&&goalOK(g.mode,g.target))&&new Set(j.goals.map(g=>g.id+'|'+g.mode)).size===j.goals.length
 }
 function goalOK(mode,value){
  return Number.isFinite(value)&&value>0&&value<=({Reps:10000,Seconds:86400,Weight:2000,Distance:2000})[mode]&&
   (mode==='Weight'||mode==='Distance'?tidy(value)===value:Number.isInteger(value))
 }
 function group(id){
  if(cardioIDs.has(id))return 4
  const zone=anatomy[id]?.[0]
  if(zone==='Core')return 3
  if(['Quads','Glutes','Hamstrings','Calves'].includes(zone))return 2
  if(zone==='Back'||zone==='Arms'&&/curl|pull|row/i.test(exercises[id][0]))return 1
  return ['Chest','Shoulders','Arms'].includes(zone)?0:-1
 }
 function measures(id,s){
  if(exercises[id]?.[4])return [['Seconds',s.reps],...(cardioIDs.has(id)&&s.km>0?[['Distance',s.km]]:[])]
  return s.kg>0?[['Weight',s.kg]]:[['Reps',s.reps]]
 }
 function skills(count,days){
  const start=count>0,practice=days>=3,volume=count>=10
  return [start,practice,volume,practice&&volume&&days>=6&&count>=20,days>=12&&count>=40]
 }
 function summarize(end=today){
  const valid=d=>typeof d==='string'&&d<=end
  const daily=[new Set(Object.keys(db.pulse?.days||{}).filter(valid)),new Set(),new Set((config().rest||[]).filter(valid))]
  for(const rows of [db.meals,db.diary?.entries||[]])for(const e of rows)if(valid(e.day))daily[1].add(e.day)
  const records=new Map(),stats=paths.map(()=>({days:new Set(),sets:0})),byDay=new Map()
  let sessions=0,sets=0,xp=0
  for(const w of db.h){
   if(!valid(w.day))continue
   xp+=w.xp||0
   let count=0,kg=0
   for(const m of w.items){
    const values=recordSets(m).filter(v=>v.reps>0)
    if(!values.length)continue
    daily[2].add(w.day)
    if(w.id===4)continue
    const idx=group(m.id)
    if(idx>=0){stats[idx].days.add(w.day);stats[idx].sets+=values.length}
    count+=values.length
    for(const s of values){
     if(!exercises[m.id]?.[4])kg+=s.reps*(s.kg||0)
     for(const [mode,value] of measures(m.id,s)){
      const key=m.id+'|'+mode
      if(!records.has(key))records.set(key,{id:m.id,mode,log:new Map()})
      const rec=records.get(key),old=rec.log.get(w.day)
      if(!old||value>old.value||value===old.value&&mode==='Weight'&&s.reps>old.reps)
       rec.log.set(w.day,{value:tidy(value),date:w.day,reps:s.reps})
     }
    }
   }
   if(count){
    sessions++;sets+=count
    const r=byDay.get(w.day)||{sets:0,kg:0,seconds:0}
    r.kg+=kg;r.sets+=count;r.seconds+=w.seconds||0;byDay.set(w.day,r)
   }
  }
  const bests=[]
  for(const rec of records.values()){
   rec.history=[...rec.log.values()].sort((a,b)=>a.date.localeCompare(b.date))
   rec.highs=[]
   for(const item of rec.history)if(!rec.highs.length||item.value>rec.highs.at(-1).value)rec.highs.push(item)
   rec.best=rec.highs.at(-1);rec.previous=rec.highs.at(-2);rec.unit=units[rec.mode]
   bests.push(rec)
  }
  bests.sort((a,b)=>b.best.date.localeCompare(a.best.date)||a.id.localeCompare(b.id))
  const weekly=daily.map(ds=>{
   const weeks=new Map()
   for(const d of ds){const k=rangeStart(d);weeks.set(k,(weeks.get(k)||0)+1)}
   return weeks
  })
  const start=rangeStart(end),week=weekly.map(ws=>ws.get(start)||0)
  const todayDone=daily.map(ds=>ds.has(end)),complete=todayDone.filter(Boolean).length
  const stars=daily.reduce((n,s)=>n+s.size,0)+weekly.reduce((n,ws)=>n+[...ws.values()].filter(v=>v>=3).length*3,0)
  for(const v of stats)v.nodes=skills(v.sets,v.days.size)
  const improvements=bests.filter(b=>b.previous).length
  const badges=[
   ['First session',sessions,1,'training sessions'],['Three workouts',sessions,3,'training sessions'],
   ['Explorer',new Set(bests.map(r=>r.id)).size,10,'different exercises'],['First meal',daily[1].size,1,'food diary days'],
   ['Rank D',xp,threshold(4),'workout XP'],['First improvement',improvements,1,'records improved'],
   ['Foundation',sets,50,'working sets'],['In rhythm',byDay.size,12,'training days'],
   ['All rounder',stats.filter(v=>v.nodes[0]).length,5,'skill paths started'],['First crest',stats.filter(v=>v.nodes[4]).length,1,'paths completed'],
   ['Star collector',stars,30,'quest stars'],['Check-in habit',daily[0].size,7,'check-in days']
  ]
  const earned=badges.filter(([,n,t])=>n>=t)
  const pin=badges[config().pin]
  const featured=pin&&pin[1]>=pin[2]?pin:earned.at(-1)
  return {stats,records,bests,byDay,sessions,sets,stars,badges,earned,featured,week,start,todayDone,complete,daily}
 }
 function crest(){
  return '<span class="jrCrest" aria-hidden="true"><i><svg viewBox="0 0 60 60"><path fill="currentColor" d="M30 4 55 19v10L30 15 5 29V19ZM30 22l25 15v10L30 33 5 47V37ZM30 40l13 8-13 8-13-8Z"/></svg></i></span>'
 }
 function banner(s){
  return '<div class="jrHero"><div><small>QUEST STARS</small><strong>'+s.stars+'</strong><span>'+esc(s.featured?.[0]||'Earn your first badge')+'</span></div>'+crest()+'</div>'
 }
 function todayLink(){
  const s=summarize()
  return button('0','<span>'+icon('medal')+'Daily quests</span>'+tagged(s.complete,3)+icon('chevron'),'jrToday')
 }
 function hub(){
  const s=summarize()
  return '<section class="jrHub">'+button('0',banner(s),'jrOpen','Open quests and achievements')+nav(-1)+'<div class="jrHubFoot">'+s.complete+'/3 today · '+s.earned.length+' badge'+(s.earned.length===1?'':'s')+' · '+s.stats.reduce((a,x)=>a+x.nodes.filter(Boolean).length,0)+'/25 skills</div></section>'
 }
 function nav(current){return '<div class="jrTabs">'+tabs.map((name,i)=>button(i,name,'jrTab '+(current===i?'on':''))).join('')+'</div>'}
 function questPanel(s){
  const names=['Check in','Log a meal','Train or take a rest day'],actions=['pulse:check','diary:today','Today']
  const rest=config().rest?.includes(today)
  return banner(s)+'<h3>Today</h3><small>One star each. Your logs update these automatically.</small>'+
   names.map((name,i)=>'<div class="jrQuest">'+medal(s.todayDone[i])+B(actions[i],name+icon('chevron'),'jrGo')+'</div>').join('')+
   (rest?button('rest','Undo rest day','text'):s.todayDone[2]?'':button('rest','Mark today as rest','text'))+
   '<small>Rest counts for this quest and leaves your training schedule unchanged.</small>'+
   '<h3>This week</h3><small>'+short(s.start)+' – '+short(moveDay(s.start,6))+' · Three bonus stars per goal.</small>'+
   ['Check-in days','Food diary days','Training or rest days'].map((name,i)=>line(name,meter(s.week[i],3),tagged(s.week[i],3))).join('')+
   button('badges','Achievements · '+s.earned.length+' / '+s.badges.length,'primary')+
   '<details><summary>How stars work</summary><small>Each quest counts once a day. Weekly goals count distinct days and use your calendar start day. Stars and badges update with your saved history, including corrections. Your workout XP still sets your rank.</small></details>'
 }
 function awards(s){
  return banner(s)+'<h3>Achievements · '+s.earned.length+' / '+s.badges.length+'</h3><small>Choose an earned badge to feature on Progress.</small>'+
   s.badges.map(([name,n,t,unit],i)=>line(esc(name),Math.min(n,t)+' / '+t+' '+unit,n>=t?(s.featured===s.badges[i]?'<b class="jrTag">Featured</b>':button('pin:'+i,'Feature','text')):medal(false))).join('')
 }

 function skillsPanel(s,index,picked=-1){
  const {days,sets,nodes}=s.stats[index]
  const node=(i,title,sub)=>button('skill:'+(index*5+i),medal(nodes[i])+'<b>'+title+'</b><small>'+sub+'</small>','jrNode '+(nodes[i]?'earned ':'')+(picked===i?'chosen':''),title+' · '+sub+(nodes[i]?' · completed':' · in progress'))
  const next=picked<0?nodes.indexOf(false):picked
  const [reqDays,reqSets]=[[1,1],[3,0],[0,10],[6,20],[12,40]][next]||[0,0]
  const leftDays=Math.max(0,reqDays-days.size),leftSets=Math.max(0,reqSets-sets)
  const msg=next<0?'Path complete. Your crest appears in Achievements.':(['Start','Practice','Volume','Foundation','Crest'][next]+' · '+(nodes[next]?'Unlocked':[(leftDays?leftDays+' more training day'+(leftDays===1?'':'s'):''),(leftSets?leftSets+' more working set'+(leftSets===1?'':'s'):'')].filter(Boolean).join(' and ')))
  const sample=[['wall','push','c229'],['snow','row','c41'],['squat','bridge','step'],['bird','dead','plank'],['march','c378','walk']][index]
  const plan=new Set(planFor(today).items.map(x=>x.id))
  const matched=[...new Set([...plan,...sample])].filter(id=>group(id)===index&&!db.p.avoid?.includes(id)&&movementPool.some(([k,,need,l=0])=>k===id&&(!need||equipmentFor(db.p).includes(need))&&l<=db.p.difficulty))
  return '<div class="jrPaths">'+paths.map((p,i)=>button('1:'+i,p+'<small>'+s.stats[i].nodes.filter(Boolean).length+'/5</small>','jrPath '+(i===index?'active':''))).join('')+'</div>'+
   '<h3>'+paths[index]+' · '+days.size+' days · '+sets+' sets</h3><small>Tap a milestone to see what’s left. Both branches lead to the crest.</small>'+
   '<div class="jrInfo" role="status">'+msg+'</div>'+
   '<div class="jrTree">'+node(0,'Start','1 working set')+'<div class="jrFork">'+node(1,'Practice',Math.min(days.size,3)+' / 3 days')+node(2,'Volume',Math.min(sets,10)+' / 10 sets')+'</div>'+
   node(3,'Foundation','6 days · 20 sets')+node(4,paths[index]+' crest','12 days · 40 sets')+'</div>'+
   '<h3>Explore movements</h3><small>Training sets count under one primary group. Recovery sessions and warm-ups are excluded.</small>'+
   (matched.length?matched.map(id=>B('guide:'+id,esc(exercises[id][0])+icon('chevron'),'jrGo')).join(''):B('library','Exercise library','text'))
 }
 const plural=(r,n)=>r.unit==='reps'&&n===1?'rep':r.unit
 const display=(r,v)=>v.value+' '+plural(r,v.value)+(r.mode==='Weight'?' × '+v.reps:'')
 const goalFor=r=>config().goals?.find(g=>g.id===r.id&&g.mode===r.mode)
 function bestRow(r,i){
  const g=goalFor(r)
  return button('detail:'+i,'<span><b>'+esc(exercises[r.id][0])+'</b><small>'+short(r.best.date)+' · '+(r.previous?'+'+tidy(r.best.value-r.previous.value)+' '+plural(r,tidy(r.best.value-r.previous.value)):'Baseline')+'</small>'+(g?'<small>'+(r.best.value>=g.target?'Goal reached':'Goal '+g.target+' '+r.unit)+'</small>'+meter(r.best.value,g.target):'')+'</span><b>'+display(r,r.best)+'</b>'+icon('chevron'),'jrBest')
 }
 function recordsPanel(s){
  const goals=s.bests.filter(goalFor),other=s.bests.filter(r=>!goalFor(r))
  const indices=new Map(s.bests.map((r,i)=>[r,i]))
  const rows=arr=>arr.map(r=>bestRow(r,indices.get(r))).join('')
  const waiting=(config().goals||[]).map((g,i)=>s.records.has(g.id+'|'+g.mode)?'':line(esc(exercises[g.id][0]),'Waiting for logs · '+g.target+' '+units[g.mode],button('retire:'+i,'Remove','text'))).join('')
  return '<h3>Personal records</h3><small>Open a record to set a milestone. Your first result sets a baseline. Only a higher result counts as a new best.</small>'+
   (goals.length||waiting?'<h3>My goals</h3>'+waiting+rows(goals)+'<h3>Other records</h3>':'')+
   (s.bests.length?rows(other):'<p>Log a working set and finish the session to start a record.</p>'+B('Today','View today','primary'))+
   '<details><summary>What counts?</summary><small>Each exercise tracks unloaded reps and external weight separately. Timed exercises track seconds and cardio can also track distance. Warm-ups, future dates and recovery sessions are excluded. Partial workouts count for the sets you saved. A tied result keeps its first date.</small></details>'
 }
 let selection=null
 function recordDetail(s,i,error=''){
  const r=s.bests[i]
  if(!r)return recordsPanel(s)
  selection=r.id+'|'+r.mode
  const g=goalFor(r),high=r.best,prev=r.previous
  const alt=r.mode==='Weight'||r.mode==='Distance'
  return button('2','‹ All records','text')+'<h3>'+esc(exercises[r.id][0])+'</h3><div class="jrHero"><div><small>PERSONAL BEST</small><strong>'+display(r,high)+'</strong><span>'+dayLabel(high.date)+'</span></div></div>'+
   (prev?'<p>Previous best · '+display(r,prev)+' on '+dayLabel(prev.date)+'</p>':'<small>First recorded best. Later ties keep the same date.</small>')+
   '<h3>Personal milestone</h3>'+
   (g?'<small>'+(high.value>=g.target?'Reached on '+dayLabel(r.highs.find(v=>v.value>=g.target).date):high.value+' / '+g.target+' '+r.unit)+'</small>'+meter(high.value,g.target):'')+
   field('jrTarget','Your goal in '+r.unit,g?.target||'',alt?.01:1,r.mode==='Seconds'?86400:alt?2000:10000,alt?.01:1)+
   '<small id="jrWarning" role="status">'+esc(error)+'</small><div class="fields">'+button('goal:'+i,'Save goal','primary')+(g?button('remove:'+i,'Remove'):'')+'</div><small>Track a goal at your own pace. This never changes your prescribed workout.</small>'+
   '<h3>Best set by day</h3>'+chart(r.history.map(v=>[v.date,v.value]),r.unit)+
   r.highs.slice(-8).reverse().map(v=>line(dayLabel(v.date),v===r.highs[0]?'Baseline':'New best','<b>'+display(r,v)+'</b>')).join('')
 }
 function periods(s,monthly,end=today){
  const first=monthly?end.slice(0,7)+'-01':rangeStart(end)
  const step=i=>{if(!monthly)return moveDay(first,i*7);const d=new Date(first+'T12:00:00');d.setDate(1);d.setMonth(d.getMonth()+i);return dateKey(d)}
  return Array.from({length:12},(_,index)=>{
   const from=step(index-11),until=step(index-10)
   let days=0,sets=0,kg=0,sec=0
   for(const [d,m] of s.byDay)if(d>=from&&d<until){days++;sets+=m.sets;kg+=m.kg;sec+=m.seconds}
   return {from,to:until>end?end:moveDay(until,-1),days,sets,kg:tidy(kg),minutes:Math.round(sec/60)}
  })
 }
 let scale=0,measure=0,barIndex=11
 function trends(s){
  const data=periods(s,scale),key=['days','sets','kg','minutes'][measure],unit=['training days','working sets','kg lifted','minutes'][measure],selected=data[barIndex]
  const max=Math.max(1,...data.map(d=>d[key])),n=data.reduce((sum,d)=>sum+d[key],0)
  return '<div class="jrPaths">'+['12 weeks','12 months'].map((a,i)=>button('scale:'+i,a,'jrPath '+(i===scale?'active':''))).join('')+'</div>'+
   '<h3>'+tidy(n).toLocaleString('en-IN')+' '+unit+'</h3><small>'+dayLabel(data[0].from)+' – '+dayLabel(today)+' · Current period in progress</small>'+
   '<div class="jrPaths">'+['Days','Sets','Kg','Time'].map((a,i)=>button('metric:'+i,a,'jrPath '+(measure===i?'active':''))).join('')+'</div>'+
   '<div class="jrBars">'+data.map((d,i)=>button('bar:'+i,'<i style="height:'+Math.max(2,Math.round(100*d[key]/max))+'%"></i>','jrBar '+(barIndex===i?'chosen':''),dayLabel(d.from)+' · '+d[key]+' '+unit)).join('')+'</div>'+
   '<div class="between"><small>'+short(data[0].from)+'</small><small>Tap a bar</small><small>'+short(data[11].from)+'</small></div>'+
   '<div class="jrBreakdown"><b>'+dayLabel(selected.from)+' – '+dayLabel(selected.to)+'</b>'+
   line('Training days','Distinct dates',selected.days)+line('Working sets','Excludes warm-ups',selected.sets)+line('Weight lifted','External kg × reps',selected.kg.toLocaleString('en-IN'))+line('Time','Recorded minutes',selected.minutes)+'</div>'+
   '<small>Saved sets in partial sessions count. Recovery sessions and future dates are excluded. Missing durations contribute zero minutes.</small>'+B('mobile:review','Read weekly review','text')
 }
 function write(changes){
  const g=gym(),old=g.journey
  g.journey={...old,...changes};save()
  if(!storage){if(old)g.journey=old;else delete g.journey;notice('Unable to save. Check device storage.');return false}
  render();return true
 }
 function page(a,b){
  const s=summarize(),i=Number(b||0)
  let active=Number(a),view=''
  if(a==='rest'){
   const rest=new Set(config().rest||[])
   if(rest.has(today))rest.delete(today);else rest.add(today)
   if(write({rest:[...rest]}))return page('0')
   return
  }
  if(a==='pin'){
   const item=s.badges[i]
   if(item&&item[1]>=item[2]&&write({pin:i}))return page('badges')
   return
  }
  if(a==='retire'){
   const goals=config().goals||[],g=goals[i]
   if(g&&!s.records.has(g.id+'|'+g.mode)&&write({goals:goals.filter((_,n)=>n!==i)}))return page('2')
   return
  }
  if(a==='goal'||a==='remove'){
   const rec=s.bests[i]
   if(!rec||selection!==rec.id+'|'+rec.mode)return page('2')
   const goals=(config().goals||[]).filter(g=>g.id!==rec.id||g.mode!==rec.mode)
   if(a==='goal'){
    const target=Number($('jrTarget').value)
    if(!goalOK(rec.mode,target)||!$('jrTarget').reportValidity())return $('jrWarning').textContent='Enter a valid positive goal in '+rec.unit+'.'
    if(goals.length>=30)return $('jrWarning').textContent='Remove a goal before adding another.'
    goals.push({id:rec.id,mode:rec.mode,target})
   }
   if(write({goals}))return page('detail',i)
   return
  }
  if(a==='skill'){active=1;view=skillsPanel(s,Math.floor(i/5),i%5)}
  if(a==='badges'){active=0;view=awards(s)}
  if(a==='detail'){active=2;view=recordDetail(s,i)}
  if(['scale','metric','bar'].includes(a)){
   active=3
   if(a==='scale'){scale=i;barIndex=11}
   if(a==='metric')measure=i
   if(a==='bar')barIndex=i
  }
  if(!view)view=[()=>questPanel(s),()=>skillsPanel(s,i),()=>recordsPanel(s),()=>trends(s)][active]()
  openBox(a==='badges'?'Achievements':tabs[active],'<div class="jrBody">'+nav(active)+view+'</div>',a==='detail'?'record/'+selection:undefined)
 }
 function summary(before,after){
  const additions=[]
  for(const r of after.bests){
   const old=before.records.get(r.id+'|'+r.mode)
   if(!old||r.best.value<=old.best.value)continue
   const goal=goalFor(r)
   additions.push((goal&&old.best.value<goal.target&&r.best.value>=goal.target?'Goal reached':'New best')+' · '+esc(exercises[r.id][0])+' · '+display(r,r.best))
  }
  for(const a of after.earned)if(!before.earned.some(b=>b[0]===a[0]))additions.push('Badge · '+a[0])
  for(const [i,p] of after.stats.entries()){
   const count=p.nodes.filter(Boolean).length
   if(count>before.stats[i].nodes.filter(Boolean).length)additions.push(paths[i]+' · '+count+' of 5 skills unlocked')
  }
  const delta=after.stars-before.stars
  if(delta>0)additions.push('+'+delta+' quest star'+(delta===1?'':'s'))
  return additions.length?'<div class="jrRecap">'+additions.map(t=>'<div>'+icon('medal')+'<b>'+t+'</b></div>').join('')+button('2','View records','text')+'</div>':''
 }
 function liveBest(w,m,v){
  if(w.id===4||v.type==='Warm-up'||w.logDate&&w.logDate>today)return false
  const best=new Map()
  for(const entry of db.h){
   if(entry.day>today||entry.id===4)continue
   for(const item of entry.items)if(item.id===m.id)for(const saved of recordSets(item)){
    if(saved.reps<=0)continue
    for(const [mode,n] of measures(item.id,saved))best.set(mode,Math.max(n,best.get(mode)||0))
   }
  }
  return measures(m.id,v).some(([mode,n])=>{
   return best.has(mode)&&n>best.get(mode)&&!w.items.some(x=>x.id===m.id&&recordSets(x).some(z=>measures(x.id,z).some(([key,y])=>key===mode&&y>=n)))
  })
 }
 return {page,summarize,settingsValid,todayLink,hub,periods,summary,liveBest,group}
})()

