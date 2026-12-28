let draft,slot,metricID,unitMode,restoreCandidate,fromSearch=false
function statusTile(){
 let {l,left,next,rank}=level(total())
 return '<section class="card stats"><div class="between"><div class="flex"><div class="ring" style="--fill:'+Math.round(360*left/next)+'deg"><div>'+rank+'</div></div><div><div class="kicker">Rank '+rank+'</div><h2>Level '+l+'</h2><small>'+left+' / '+next+' XP</small></div></div>'+B('journey:3',icon('Progress'),'square','View training trends')+'</div>'+meter(left,next)+'<div class="between"><small>'+total()+' total XP</small><small>'+(next-left)+' XP to level '+(l+1)+'</small></div></section>'
}
function dayRail(){
 let start=moveDay(day,-((dow(day)-gym().weekStart+7)%7))
 return '<div class="rail">'+B('date:'+moveDay(day,-7),icon('arrow'),'prev','Previous week')+Array.from({length:7},(_,i)=>{
 let k=moveDay(start,i),logged=db.h.some(w=>w.day===k),training=scheduled(k).id!==4
 return B('date:'+k,'<span>'+dayNames[dow(k)]+'</span><b>'+k.slice(-2)+'</b>'+(logged?icon('check'):'<i></i>'),'slot '+(k===day?'current ':'')+(training?'training ':'')+(k===today?'present':''),pretty(k)+(logged?' complete':training?' workout':' rest'))
 }).join('')+B('date:'+moveDay(day,7),icon('arrow'),'','Next week')+'</div>'
}
function sessionArc(){
 return '<div class="arcArt" aria-hidden="true"><svg viewBox="0 0 500 500" fill="none"><defs><linearGradient id="hot" x1=".15" y1=".32" x2=".85" y2=".7"><stop stop-color="#ff6729"/><stop offset="1" stop-color="#db3600"/></linearGradient></defs><g transform="rotate(-31 250 250)"><rect x="96" y="104" width="705" height="292" rx="146" fill="url(#hot)"/><g stroke="#ff995f" stroke-opacity=".48">'+[0,1,2,3].map(i=>'<rect x="'+(77-i*14)+'" y="'+(85-i*14)+'" width="790" height="'+(330+i*28)+'" rx="'+(165+i*14)+'"/>').join('')+'</g></g></svg></div>'
}
// A saved day describes real work. Never rebuild its display from today's preferences.
function sessionForDisplay(k){
 if(k===today&&db.active)return db.active
 const logs=db.h.filter(h=>h.day===k)
 if(!logs.length)return planFor(k)
 return {
  saved:true,logs,title:logs.length===1?(logs[0].title||'Logged workout'):logs.length+' sessions',
  items:logs.flatMap(w=>w.items).filter(m=>recordSets(m).length),
  seconds:logs.reduce((n,w)=>n+(w.seconds||0),0),
  xp:logs.reduce((n,w)=>n+(w.xp||0),0)
 }
}
function spatialHome(){
 const a=day===today?db.active:null,w=sessionForDisplay(day),finished=db.h.filter(h=>h.day===day)
 const count=w.items.reduce((sum,m)=>sum+(w.saved?recordSets(m).length:workingGoal(m)),0)
 const cta=a?['resume','Resume workout']:w.saved?['history:'+db.h.indexOf(w.logs[0]),w.logs.length>1?'Review latest session':'Review session']:day!==today?['date:'+today,'Back to today']:['begin',pulse.status(today)==='Rest suggested'?'Review recovery':w.id===4?'Start recovery':'Start workout']
 const label=a?(a.since?'In progress':'Paused'):w.saved?'Workout logged':day<today?'No session logged':day!==today?'Scheduled':w.id===4?'Recovery':"Today's session"
 const time=w.saved?(w.seconds?clock(w.seconds):'Manual'):duration(w)+' min'
 const title=esc(w.title),{l,left,next,rank}=level(total())
 const period=pretty(day,{month:'long',year:'numeric'})
 const weekStart=moveDay(day,-((dow(day)-gym().weekStart+7)%7))
 const completed=new Set(db.h.filter(h=>h.day>=weekStart&&h.day<=moveDay(weekStart,6)).map(h=>h.day)).size
 return '<div class="schedule"><div class="between"><h2>'+period+'</h2><div class="tools">'+(today!==day?B('date:'+today,'Today','text'):'')+B('planner',icon('cal')+'Schedule','text')+'</div></div>'+dayRail()+'</div>'+
 '<div class="desk"><div class="sheet">'+sessionArc()+sculpture('Today')+'<div class="eyebrow"><i></i>'+label+'<span>/</span>'+pretty(day,{weekday:'short',day:'numeric',month:'short'})+'</div><h1 class="workname" data-length="'+(w.title.length>20?'long':w.title.length>15?'medium':'short')+'">'+title+'</h1><div class="meta"><span>'+icon('clock')+time+'</span><span>'+icon('layers')+count+(count===1?' set':' sets')+'</span><span>'+icon('bolt')+(w.saved?w.xp:earned(w))+' XP</span></div>'+
 (a?'<div class="activeTrack"><span>'+w.items.reduce((n,m)=>n+recordSets(m).length,0)+' of '+count+' working sets</span>'+meter(w.items.reduce((n,m)=>n+recordSets(m).length,0),Math.max(1,count))+'</div>':'')+
 '<div class="launch">'+B(cta[0],cta[1]+icon('arrow'),'primary')+(w.saved?(day===today?B('begin','Train again','secondary'):B('date:'+today,'Today','secondary')):B('Training',icon('swap'),'secondary','Choose a different workout'))+'</div>'+
 '</div>'+
 '<section class="roster"><div class="between"><h2>'+(w.saved?'Completed work':day<today?'Planned workout':'Workout overview')+'</h2><small>'+w.items.length+' exercise'+(w.items.length===1?'':'s')+'</small></div>'+
 (finished.length&&(!w.saved||finished.length>1)?finished.map(h=>B('history:'+db.h.indexOf(h),icon('check')+'<span class="grow">'+esc(h.title)+'</span><span>+'+h.xp+' XP</span>'+icon('chevron'),'row logLink')).join(''):'')+w.items.map((m,i)=>{
 const x=exercises[m.id]
 if(w.saved){
  const rows=recordSets(m)
  return B('guide:'+m.id,'<span class="serial">'+icon('check')+'</span><span class="grow">'+esc(x[0])+'<small>'+rows.map(r=>setLine(r,m.id)).join(' · ')+'</small></span>'+icon('chevron'),'row logLink')
 }
 return B('guide:'+m.id,'<span class="serial">'+String(i+1).padStart(2,'0')+'</span><span class="grow">'+esc(x[0])+'<small>'+esc(x[1])+'</small></span><span class="prescription">'+workingGoal(m)+' × '+m.target+(x[4]?'s':'')+'</span>'+icon('chevron'),'row')
 }).join('')+planDetails(w)+'<details class="sessionStats"><summary>Session stats</summary>'+minis(w,completed)+'</details></section>'+bodyPanel()+
 '<footer class="ledger">'+B('Progress','<span><small>Level '+l+' · Rank '+rank+'</small>'+left+' / '+next+' XP</span>'+meter(left,next),'level')+B('planner','<span><small>Training days</small>'+completed+' / '+db.p.days.length+' this week</span>'+icon('cal'),'')+B('Fuel','<span><small>Fuel</small>Plan a meal</span>'+icon('arrow'),'')+'</footer></div>'
}
function trainingHub(){
 const g=gym()
 return caption('Training','Plan your week.',btn('create','Routine','plus'))+
 '<div class="grid"><div class="stack">'+(db.active?'<div class="card between"><h3>Session in progress</h3>'+btn('resume','Resume')+'</div>':'')+
 '<section class="card panel programView"><div class="between"><h2>Your program</h2>'+B('settings',icon('tune'),'square','Training preferences')+'</div><small>'+esc(db.p.place||'Home')+' · '+esc(db.p.goal)+' · '+(db.p.minutes||30)+' min available</small>'+secondary('weekAhead','Next seven days','cal')+B('trainingReview','Training review','text')+'</section>'+
 '<div class="card panel"><div class="between"><h2>My routines</h2>'+B('planner','Schedule','text')+'</div><div>'+(g.routines.length?g.routines.map((r,i)=>B('routine:'+i,'<span class="iconbox">'+icon('Training')+'</span><span class="grow">'+esc(r.title)+'<small>'+r.items.length+' exercises · '+duration(r)+' min</small></span>'+icon('more'),'row')).join(''):'<p>Save a custom session or start with an editable split.</p>')+'</div><div class="tabs">'+starterPlans.map(([t],i)=>B('template:'+i,t,'chip')).join('')+'</div></div>'+
 '<section class="card"><div class="between"><h2>Quick sessions</h2>'+B('custom','Quick pick','text')+'</div>'+plans.map((p,i)=>{let w=build(i,db.p,db.h);return B('view:'+i,'<span class="iconbox">'+icon(['Training','layers','run','bolt','clock'][i])+'</span><span class="grow">'+w.title+'<small>'+w.items.length+' moves · '+duration(w)+' min</small></span><span class="accent">+'+earned(w)+' XP</span>','row')}).join('')+'</section></div><div class="stack"><section class="card panel kitBench"><div class="kitHead"><h2>Training tools</h2>'+sculpture('Plate')+'</div>'+secondary('plates','Plate calculator','Training')+secondary('demos','Movement guides','play')+secondary('settings','Training preferences','tune')+'</section>'+weekly()+bodyPanel()+'</div></div>'
}
function planConfig(){
 const g=gym(),options=[['','Default'],['rest','Recovery'],...g.routines.map(r=>[r.key,esc(r.title)])]
 openBox('Weekly plan',select('scheduleMode','Mode',['Weekly','Rotation'],g.mode)+
 '<small>Weekly uses your chosen days. Once you assign a routine, unassigned days become recovery days. Rotation follows your saved order on any day you train.</small><div id="weeklyFields" class="panel">'+weekOrder().map(d=>select('daySlot'+d,dayNames[d],options,g.schedule[d]||'')).join('')+'</div><div id="rotateFields"><p>Choose the routines in order. Leave unused slots blank.</p>'+Array.from({length:Math.max(4,Math.min(14,g.routines.length))},(_,i)=>select('rot'+i,'Slot '+(i+1),[['','Unused'],...options.slice(2)],g.rotation[i]||'')).join('')+'</div>'+btn('saveSchedule','Save schedule')+secondary('create','New routine','plus')+B('settings','Edit default plan','text'));scheduleVisibility()
}
function scheduleVisibility(){let rot=$('scheduleMode').value==='Rotation';$('weeklyFields').style.display=rot?'none':'grid';$('rotateFields').style.display=rot?'block':'none'}
function studioError(msg){let n=$('studioError');if(n){n.textContent=msg;n.scrollIntoView({block:'nearest'})}else if(modal.open)modal.insertAdjacentHTML('beforeend','<div class="mutebox" role="alert" id="studioError">'+esc(msg)+'</div>');else notice(msg)}
function editRoutine(){
 openBox('Routine editor','<label class="field">Routine name<input id="routineName" maxlength="42" value="'+esc(draft.title)+'"></label><small>Choose an exercise to change its targets, rest, progression or superset.</small><div>'+draft.items.map((m,i)=>'<div class="row">'+B('configure:'+i,'<span class="grow">'+esc(exercises[m.id][0])+'<small>'+(m.pair?'Superset · ':'')+m.sets+' × '+m.target+(exercises[m.id][4]?' sec':' reps')+' · '+m.rest+'s rest</small></span>','grow left')+(i?B('up:'+i,'Up','chip'):'')+B('remove:'+i,icon('close'),'square','Remove exercise')+'</div>').join('')+'</div>'+secondary('addDraft','Add exercises','plus')+btn('saveDraft','Save routine')+'<div id="studioError" role="alert"></div>')
}
function configure(i){
 slot=i;let m=draft.items[i],x=exercises[m.id]
 openBox(esc(x[0]),'<div class="fields">'+field('setCount','Working sets',m.sets,1,12)+field('aim',x[4]?'Seconds':'Reps',m.target,1,x[4]?7200:500)+'</div>'+field('breakTime','Rest in seconds',m.rest,0,900)+(x[5]?'<div class="fields">'+field('load','Starting kg',m.kg,0,600,.01)+field('stepKg','Step in kg',m.inc,.01,50,.01)+'</div>':'')+select('method','Progression',[['Hold','Keep target'],['Linear',x[4]?'Add 5 seconds':x[5]?'Add weight':'Add one rep'],...(x[5]?[['Double','Add 3 reps, then weight']]:[])],m.method)+
 (i>0&&!draft.items[i-1].pair&&!draft.items[i+1]?.pair?'<label class="flex"><input type="checkbox" id="pair" '+(m.pair?'checked':'')+'>Alternate sets with previous exercise</label>':'')+'<label class="field">Form note<input id="slotNote" maxlength="180" value="'+esc(m.note)+'"></label>'+btn('updateSlot','Apply targets'),'configure/'+i)
}
function routineView(i){
 let r=gym().routines[i];slot=i
 openBox(esc(r.title),'<div>'+r.items.map(m=>'<div class="row"><span class="grow">'+esc(exercises[m.id][0])+'<small>'+esc(prescribe(m).reason)+'</small></span>'+m.sets+' × '+prescribe(m).target+(exercises[m.id][4]?'s':'')+'</div>').join('')+'</div>'+(db.active?btn('resume','Resume active session'):btn('launch:'+i,'Start routine','play')+secondary('light:'+i,'Lighter session · 80%'))+'<div class="two">'+secondary('edit:'+i,'Edit routine')+secondary('planner','Schedule')+'</div><label class="field">One-time assignment<input type="date" id="once" value="'+today+'"></label>'+B('once:'+i,'Use on this date','text')+B('dropRoutine:'+i,'Delete routine','text'),'routine/'+i)
}
function template(i){
 const [name,rows]=starterPlans[i]
 openBox(name,'<p>Add these editable routines to your library. Set the schedule after adding.</p>'+rows.map(([t,ids])=>'<div><b>'+t+'</b><small>'+ids.map(k=>esc(exercises[k][0])).join(' · ')+'</small></div>').join('')+btn('loadTemplate:'+i,'Add routines'))
}
function plates(){
 openBox('Plate calculator','<div class="fields">'+field('totalKg','Target total · kg',60,0,1200,.01)+field('barKg','Bar · kg',gym().bar,0,100,.01)+'</div><label class="field">Plate pairs available (kg)<input id="pairs" value="'+esc(gym().plates)+'" maxlength="160"></label><small>Separate weights with commas. Repeat a size for each matching pair you own.</small>'+btn('math','Calculate per side')+'<div id="plateResult" aria-live="polite"></div>')
}
function setLine(v,id){return (v.type&&v.type!=='Work'?esc(v.type)+' · ':'')+(v.kg?v.kg+' kg × ':'')+v.reps+(exercises[id][4]?' sec':' reps')+(v.km?' · '+v.km+' km':'')+(v.effort?gym().effort==='RIR'&&v.effort>=5?' · '+(10-v.effort)+' RIR':' · RPE '+v.effort:'')}
// Keep an unlogged set with its exercise, separate from completed work and XP.
const setDrafts=(()=>{
 const ids=['reps','weight','km','setType','effort']
 let pending
 function capture(e){
  const el=e.target
  if(!ids.includes(el?.id)||tab!=='Active'||modal.open||!app.contains?.(el))return
  const w=db.active,m=w?.items[w.index]
  if(!m||m.done.length>=m.sets)return
  const draft={}
  for(const id of ids){
   const field=$(id)
   if(field&&app.contains(field)&&field.value.length<=24)draft[id]=field.value
  }
  m.entryDraft=draft
  clearTimeout(pending)
  if(e.type==='change')save()
  else pending=setTimeout(()=>{if(db.active===w&&m.entryDraft===draft)save()},250)
 }
 document.addEventListener('input',capture)
 document.addEventListener('change',capture)
 globalThis.addEventListener?.('pagehide',()=>{if(db.active?.items.some(m=>m.entryDraft))save()})
 return {restore(m){
  if(!m.entryDraft||m.done.length>=m.sets)return
  for(const id of ids){
   const el=$(id),value=m.entryDraft[id]
   if(!el||!app.contains?.(el)||typeof value!=='string'||value.length>24)continue
   if(el.options?!Array.from(el.options).some(o=>o.value===value):value!==''&&!Number.isFinite(Number(value)))continue
   el.value=value
  }
 }}
})()
function receiptLine(v,id){
 const detail=[v.type&&v.type!=='Work'?esc(v.type):'',v.effort?gym().effort==='RIR'&&v.effort>=5?(10-v.effort)+' RIR':'RPE '+v.effort:''].filter(Boolean)
 return setLine({...v,type:'Work',effort:0},id)+(detail.length?'<small>'+detail.join(' · ')+'</small>':'')
}
function liveSetRows(m){
 if(!m.done.length)return ''
 return '<section class="setReceipt"><header><b>Logged sets</b><small>Tap a set to edit</small></header>'+m.done.map((z,i)=>'<div>'+B('changeSet:'+i,'<i>'+(i+1)+'</i><span>'+receiptLine(z,m.id)+'</span>'+icon('edit'),'setCorrection','Edit set '+(i+1)+', '+setLine(z,m.id))+B('undo:'+i,'Undo','text','Undo set '+(i+1))+'</div>').join('')+'</section>'
}
function effortChoice(id,value){
 const rir=gym().effort==='RIR'&&(!value||value>=5)
 if(!value&&gym().effort==='Off')return ''
 return select(id,rir?'Reps in reserve':'RPE',[['','Optional'],...Array.from({length:rir?6:10},(_,i)=>rir?[10-i,i+' left']:[i+1,String(i+1)])],value||'')
}
function editActiveSet(w,n){
 const m=w?.items[w.index],v=m?.done[n]
 if(!v)return
 const x=exercises[m.id],cardio=cardioIDs.has(m.id)
 const fields=field('adjustReps',x[4]?'Seconds':'Reps',v.reps,1,x[4]?7200:500)+(cardio?field('adjustKm','Distance · km',v.km||0,0,500,.01):x[4]?'':field('adjustKg',x[5]?'Weight · kg':'Extra kg',v.kg||0,0,600,.01))
 openBox('Edit set '+(n+1),'<div class="kicker">'+esc(x[0])+'</div><div class="fields">'+fields+'</div>'+select('adjustType','Set type',['Work','Warm-up','Drop','Rest-pause'],v.type||'Work')+effortChoice('adjustEffort',v.effort)+'<small>Rest and the session clock continue unchanged.</small><small id="studioError" role="alert"></small>'+btn('changeSetSave:'+w.index+':'+n,'Save changes','check')+secondary('close','Cancel'))
}
function saveActiveSet(w,index,n){
 const m=w?.items[index],v=m?.done[n]
 if(!v||w.index!==index||!$('adjustReps'))return
 for(const id of ['adjustReps','adjustKg','adjustKm'])if($(id)&&!valid(id))return
 const kind=$('adjustType').value
 const warm=kind==='Warm-up'
 if(warm&&!v.extraWarmup){
  if(m.sets>=100)return studioError('Set limit reached.')
  m.sets++;v.extraWarmup=true
 }else if(!warm&&v.extraWarmup){
  if(m.sets-1===m.done.length&&(m.entryDraft||m.intervalClock))return studioError('Finish your pending set before changing a warm-up to a working set.')
  if(m.sets>m.done.length)m.sets--
  delete v.extraWarmup
 }
 v.type=kind;v.reps=+$('adjustReps').value
 if($('adjustKg'))v.kg=+$('adjustKg').value
 if($('adjustKm'))v.km=+$('adjustKm').value
 if($('adjustEffort'))v.effort=+$('adjustEffort').value
 rerender('Set updated')
}
function sessionLog(w,m){
 let x=exercises[m.id],v=m.done.filter(z=>z.type!=='Warm-up').at(-1),prev=previous(m.id),last=prev?.done.at(-1),complete=w.items.every(y=>y.done.length===y.sets)
 let sets=w.items.reduce((n,y)=>n+y.done.filter(v=>!v.extraWarmup).length,0),count=earned(w)/5
 return caption('Training now',esc(w.title),B('end','End session','text'))+'<div class="grid activeGrid"><section class="card panel setDesk"><div class="setDial">'+sculpture('Watch')+'<div class="between"><div class="flex"><span class="clock" id="timer">'+clock(secs(w))+'</span>'+B('pause',w.since?'Pause':'Resume','text')+'</div><b>'+sets+' / '+count+' sets</b></div><div>'+meter(sets,count)+'<small>'+(tonnage(w)?tidy(tonnage(w))+' kg lifted · ':'')+pretty(w.logDate||today,{weekday:'long',day:'numeric',month:'short'})+'</small></div></div><div id="rest" hidden><div class="between rest"><b>Rest · <span id="restTime"></span></b>'+B('extend','+15s','text')+B('skip','Skip','text')+'</div><i id="restFill"></i></div>'+
 '<div class="between"><span class="kicker">Exercise '+(w.index+1)+' / '+w.items.length+(m.pair||w.items[w.index+1]?.pair?' · Superset':'')+'</span>'+B('sessionOpts','Options '+icon('tune'),'text')+'</div><div class="currentLift"><h2 class="sessionTitle">'+esc(x[0])+'</h2><small>'+esc(m.note||x[1])+'</small>'+B('guide:'+m.id,'Form guide','text')+'</div>'+
 (last?'<div class="mutebox"><small>Last time · '+short(prev.day)+'</small><b>'+setLine(last,m.id)+'</b></div>':'')+
 (m.done.length<m.sets?'<h3 class="targetSet">Set '+(m.done.filter(v=>!v.extraWarmup).length+1)+' of '+workingGoal(m)+'</h3><small>'+'<strong>'+m.target+(x[4]?' seconds':' reps')+'</strong>'+(m.reason?' · '+esc(m.reason):'')+'</small>'+(x[4]?intervalView(w,m):'')+'<div class="fields entryStrip">'+field('reps',x[4]?'Seconds':'Reps',v?.reps??m.target,1,x[4]?7200:500)+(cardioIDs.has(m.id)?field('km','Distance · km',v?.km??0,0,500,.01):!x[4]?field('weight',x[5]?'Weight · kg':'Extra kg',v?.kg??m.kg??last?.kg??0,0,600,.01):'')+'</div><div class="fields">'+select('setType','Set type',['Work','Warm-up','Drop','Rest-pause'],'Work')+(gym().effort==='Off'?'':select('effort',gym().effort,[['','Optional'],...Array.from({length:gym().effort==='RIR'?6:10},(_,i)=>gym().effort==='RIR'?[10-i,i+' left']:[i+1,String(i+1)])],''))+'</div>'+(w.since?btn('log','Log set','check'):btn('pause','Resume to log')):'<h3 class="success">Exercise complete</h3>')+
 (complete?btn('finish','Finish · +'+earned(w)+' XP','bolt'):m.done.length===m.sets?btn('next','Next exercise'):'')+
 liveSetRows(m)+
 '<div class="between">'+B('addset','Add set','text')+(workingGoal(m)>1&&m.done.length<m.sets?B('lessset','Remove set','text'):'')+B('swap','Swap','text')+'</div></section><div class="stack"><section class="card"><h2>Session plan</h2>'+w.items.map((v,i)=>moveRow(v,i,'jump','<span class="'+(i===w.index?'accent':'muted')+'">'+(v.done.length===v.sets?icon('check'):recordSets(v).length+' / '+workingGoal(v))+'</span>')).join('')+'<div class="line"></div>'+B('addmove','Add exercise','text')+'</section>'+secondary('plates','Plate calculator','Training')+'</div></div>'
}
function logStudioSet(w,m){
 if(!w.since||m.done.length>=m.sets||!valid('reps')||($('weight')&&!valid('weight'))||($('km')&&!valid('km')))return
 if(intervalRemaining(w,m)>0)return notice('Stop the timer before logging this set')
 let timed=exercises[m.id][4],v={reps:+$('reps').value,kg:timed?0:+($('weight')?.value||0),type:$('setType')?.value||'Work',effort:+($('effort')?.value||0),km:cardioIDs.has(m.id)?+($('km')?.value||0):0}
 let pr=journey.liveBest(w,m,v)
 if(v.type==='Warm-up'){if(m.sets>=100)return notice('Set limit reached');m.sets++;v.extraWarmup=true}
 delete m.entryDraft;delete m.intervalClock
 m.done.push(v)
 let pair=w.items[w.index+1]?.pair?w.index+1:m.pair?w.index-1:-1
 w.rest=0
 if(w.items.some(z=>z.done.length<z.sets)){
  if(pair>=0&&w.items[pair].done.length<w.items[pair].sets){w.index=pair;if(!m.pair)return rerender('Set logged · alternate exercise')}
  let rest=v.type==='Drop'?0:v.type==='Rest-pause'?20:(m.rest??gym().rest)
  w.breakLength=rest;w.rest=rest?secs(w)+rest:0
 }
 rerender(pr?'New personal best!':'Set logged')
}


// Animate page transitions only. A set edit must never restart the dashboard.
let lastScreen='',lastDate='',lastCount=-1
const counter=n=>'<span data-count="'+n+'">'+n+'</span>'
function workload(w){
 const rows=w.items.map(workingGoal),max=Math.max(1,...rows)
 return '<div class="loadplot" aria-label="Planned sets by exercise">'+w.items.map((m,i)=>B('guide:'+m.id,'<span><i style="height:'+Math.max(8,rows[i]/max*100)+'%"></i></span><b>'+workingGoal(m)+'</b>','',exercises[m.id][0]+', '+workingGoal(m)+' sets')).join('')+'</div>'
}
function minis(w,completed){
 if(w.saved){
  const actual={items:w.items.map(m=>({...m,sets:recordSets(m).length,done:[]}))}
  return '<div class="minis"><div class="mini"><small>Session time</small><b>'+(w.seconds?clock(w.seconds):'Manual')+'</b></div><div class="mini"><small>Sets per exercise</small>'+workload(actual)+'</div><div class="mini"><small>Week total</small><b>'+completed+'<em> days</em></b></div></div>'
 }
 return '<div class="minis"><div class="mini"><small>Session time</small><b>'+counter(duration(w))+'<em> min</em></b><small>'+w.items.length+' exercises</small></div><div class="mini"><small>Sets per exercise</small>'+workload(w)+'</div><button class="mini" data-do="Progress"><small>Week goal '+icon('arrow')+'</small><b>'+counter(completed)+'<em> / '+db.p.days.length+'</em></b>'+meter(completed,db.p.days.length)+'</button></div>'
}
function moveUI(node,frames,ms=240,delay=0){
 if(!node?.animate || !motionOK())return
 return node.animate(frames,{duration:ms,delay,easing:'cubic-bezier(.18,.8,.23,1)',fill:'backwards'})
}
function enterPanel(level){
 if(!motionOK())return
 const child=modal.querySelector('.pad')||modal.lastElementChild
 if(!level)moveUI(modal,[{translate:'0 18px',opacity:.75},{translate:'0 0',opacity:1}],235)
 else moveUI(child,[{transformOrigin:level>0?'right top':'left top',scale:'.979 1',opacity:.62},{transformOrigin:level>0?'right top':'left top',scale:'1 1',opacity:1}],195)
}
function animateScreen(prev){
 const old=lastScreen,previousDay=lastDate,changed=tab!==old
 const count=db.active?.items.reduce((n,m)=>n+recordSets(m).length,0)||0
 const max=db.active?earned(db.active)/5:0,prior=lastCount
 lastScreen=tab;lastDate=day;lastCount=count
 if(!motionOK()||!app.animate)return
 const slides=(el,x,ms)=>moveUI(el,[{opacity:.65,translate:x+'px 0'},{opacity:1,translate:'0 0'}],ms)
 if(changed){
  const dot=head.querySelector('.navitem.sel .pip')
  if(prev&&dot){
   const box=dot.getBoundingClientRect()
   moveUI(dot,[{translate:(prev.left-box.left)+'px '+(prev.top-box.top)+'px'},{translate:'0 0'}],310)
  }
  const tabs=['Today','Training','Active','Fuel','Progress']
  if(old){
   // A full-bleed hero already reaches the viewport edge. Keep its entrance vertical.
   app.getAnimations?.().forEach(a=>{if(a.id==='stride-page')a.cancel()})
   const dir=tabs.indexOf(tab)>tabs.indexOf(old)?1:-1
   const anim=moveUI(app,[{opacity:.74,translate:'0 '+(dir*8)+'px'},{opacity:1,translate:'0 0'}],225)
   if(anim)anim.id='stride-page'
  }
  if(tab==='Today'){
   moveUI(app.querySelector('.sheet .object3'),[{translate:'18px -12px',rotate:'-7deg'},{translate:'0 0',rotate:'0deg'}],490)
   moveUI(app.querySelector('.arcArt'),[{opacity:.4},{opacity:1}],400)
  }
  if(tab==='Progress')for(const el of app.querySelectorAll('.loadplot i,.bar i'))moveUI(el,[{scale:el.closest('.loadplot')?'1 .25':'.25 1'},{scale:'1 1'}],360)
 }else if(tab==='Today'&&day!==previousDay){
  const dir=day>previousDay?1:-1
  slides(app.querySelector('.workname'),dir*19,230)
  slides(app.querySelector('.roster'),dir*12,210)
  const from=app.querySelector('[data-do="date:'+previousDay+'"].slot'),to=app.querySelector('.slot.current')
  if(from&&to){
   const delta=from.getBoundingClientRect().left-to.getBoundingClientRect().left
   moveUI(to,[{translate:delta+'px 0',scale:'.94',opacity:.45},{translate:'0 0',scale:'1',opacity:1}],255)
   moveUI(app.querySelector('.sheet .object3'),[{rotate:(-dir*6)+'deg',scale:'.96'},{rotate:'0deg',scale:'1'}],325)
  }
  else slides(app.querySelector('.rail'),dir*24,240)
 }else if(tab==='Active'&&count!==prior&&max){
  const meter=app.querySelector('.bar i')
  if(meter&&count)moveUI(meter,[{transformOrigin:'left',scale:prior/count+' 1'},{transformOrigin:'left',scale:'1 1'}],285)
  if(count>prior)moveUI(app.querySelector('.currentLift'),[{translate:'0 6px',opacity:.68},{translate:'0 0',opacity:1}],190)
 }
}

// Buttons beside number fields share the same validation and draft path as typing.
function wireSetEntry(){
 for(const input of app.querySelectorAll?.('.entryStrip input')||[]){
  const label=input.parentNode
  if(!label||label.closest('.stepEntry'))continue
  const step=input.id==='weight'?0.5:input.id==='km'?0.1:1
  const what=label.textContent.trim()
  const action=(n,symbol)=>B('stepEntry:'+input.id+':'+n,symbol,'stepBtn',(n<0?'Decrease ':'Increase ')+what+' by '+step)
  const wrap=document.createElement('div')
  wrap.className='stepEntry'
  label.htmlFor=input.id
  label.replaceWith(wrap)
  wrap.append(label)
  wrap.insertAdjacentHTML('beforeend',action(-step,'−')+action(step,'+'))
 }
}
function adjustEntry(id,step){
 if(tab!=='Active'||modal.open||!['weight','km','reps'].includes(id)||!Number.isFinite(step))return
 const el=$(id)
 if(!el||!app.contains(el))return
 const newValue=Math.round(((el.value===''?0:el.valueAsNumber)+step)*100)/100
 if(!Number.isFinite(newValue))return el.reportValidity()
 el.value=Math.max(+el.min,Math.min(+el.max,newValue))
 el.dispatchEvent(new Event('input',{bubbles:true}))
 el.dispatchEvent(new Event('change',{bubbles:true}))
 moveUI(el,[{color:'#fb702c',scale:'1.05'},{scale:'1'}],175)
}

let gearObserver
function enterModels(){
 gearObserver?.disconnect()
 if(!motionOK()||!globalThis.IntersectionObserver)return
 const nodes=app.querySelectorAll?.('.kitHead canvas,.drinkDock canvas,.awardScene canvas')
 if(!nodes?.length)return
 if(!gearObserver)gearObserver=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting||!target.isConnected)continue
   gearObserver.unobserve(target)
   const model=target.dataset.model
   if(target.dataset.skipIntro||!motionOK())continue
   moveUI(target,[{translate:'0 9px',rotate:model==='Medal'?'-36deg':'-9deg',scale:'.9',opacity:.3},{translate:'0 -2px',rotate:'3deg',scale:'1.02',opacity:1,offset:.77},{translate:'0 0',rotate:'0deg',scale:'1',opacity:1}],510)
  }
 },{threshold:.35})
 for(const n of nodes)gearObserver.observe(n)
}

// Use session time, not a decrementing timeout. Background tabs cannot lose seconds.
function intervalRemaining(w,m,elapsed=secs(w)){
 const x=m?.intervalClock
 if(!x||!Number.isInteger(x.duration)||x.duration<1||x.duration>7200||!Number.isFinite(x.start))return 0
 return Math.max(0,Math.min(x.duration,Math.ceil(x.start+x.duration-elapsed)))
}
function intervalView(w,m){
 const timer=m.intervalClock,left=intervalRemaining(w,m)
 if(!timer)return w.since?B('interval:start',icon('clock')+'Start countdown','intervalStart'):''
 return '<div class="intervalFace"><div class="timeWheel" aria-hidden="true"><i></i></div><div class="elapsedOut"><small role="status" id="intervalState">'+(!left?'Time reached':w.since?'Counting down':'Paused')+'</small><strong id="holdClock">'+clock(left)+'</strong></div>'+B('interval:reset','Reset','text')+B('interval:stop','Stop','holdStop')+'</div>'
}
function paintInterval(w,elapsed){
 const face=$('holdClock')
 if(!face?.closest)return
 const m=w.items[w.index],timer=m?.intervalClock
 if(!timer)return
 const left=intervalRemaining(w,m,elapsed)
 const panel=face.closest('.intervalFace')
 if(!panel)return
 const complete=left===0
 const changed=panel.dataset.complete!==String(complete)
 if(face.textContent!==clock(left))face.textContent=clock(left)
 const ratio=complete?1:1-left/timer.duration
 panel.style.setProperty('--elapsed',(ratio*360)+'deg')
 if(!changed)return
 panel.dataset.complete=String(complete)
 $('intervalState').textContent=complete?'Time reached':w.since?'Counting down':'Paused'
 panel.querySelector('.holdStop').hidden=complete
 const controls=app.querySelectorAll('.stepEntry:has(#reps) button, #reps, [data-do="log"]')
 for(const el of controls)el.disabled=!complete
 if(complete)moveUI(panel.querySelector('.timeWheel'),[{scale:'.85'},{scale:'1.13',offset:.55},{scale:'1'}],360)
}
function setIntervalAction(action){
 const w=db.active,m=w?.items[w.index]
 if(tab!=='Active'||!m||!exercises[m.id][4]||m.done.length>=m.sets)return
 if(action==='start'){
  if(!w.since||!valid('reps'))return
  if(w.rest>secs(w))return notice('Skip rest first to start the timer')
  const duration=+$('reps').value
  m.entryDraft={...m.entryDraft,reps:String(duration)}
  m.intervalClock={start:secs(w),duration}
 }else if(action==='reset'||action==='stop'){
  if(!m.intervalClock)return
  const t=m.intervalClock,spent=t.duration-intervalRemaining(w,m)
  m.entryDraft={...m.entryDraft,reps:String(action==='stop'&&spent>0?spent:t.duration)}
  delete m.intervalClock
 }else return
 rerender()
}
