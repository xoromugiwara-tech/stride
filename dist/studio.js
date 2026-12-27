let draft,slot,metricID,unitMode,restoreCandidate,fromSearch=false
function statusTile(){
 let {l,left,next,rank}=level(total())
 return '<section class="card stats"><div class="between"><div class="flex"><div class="ring" style="--fill:'+Math.round(360*left/next)+'deg"><div>'+rank+'</div></div><div><div class="kicker">Rank '+rank+'</div><h2>Level '+l+'</h2><small>'+left+' / '+next+' XP</small></div></div>'+B('Progress',icon('Progress'),'square','View progress')+'</div>'+meter(left,next)+'<div class="between"><small>'+total()+' total XP</small><small>'+(next-left)+' XP to level '+(l+1)+'</small></div></section>'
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
function spatialHome(){
 const a=day===today?db.active:null,w=a||planFor(day),finished=db.h.filter(h=>h.day===day),count=w.items.reduce((s,m)=>s+workingGoal(m),0)
 const cta=a?['resume','Resume workout']:day!==today?['date:'+today,'Back to today']:['begin',pulse.status(today)==='Rest suggested'?'Review recovery':finished.length?'Train again':w.id===4?'Start recovery':'Start workout']
 const label=a?'In progress':day!==today?'Scheduled':finished.length?'Next session':w.id===4?'Recovery':'Today’s session'
 const title=esc(w.title),{l,left,next,rank}=level(total())
 const period=pretty(day,{month:'long',year:'numeric'})
 const weekStart=moveDay(day,-((dow(day)-gym().weekStart+7)%7))
 const completed=new Set(db.h.filter(h=>h.day>=weekStart&&h.day<=moveDay(weekStart,6)).map(h=>h.day)).size
 return '<div class="schedule"><div class="between"><h2>'+period+'</h2><div class="tools">'+(today!==day?B('date:'+today,'Today','text'):'')+B('planner',icon('cal')+'Schedule','text')+'</div></div>'+dayRail()+'</div>'+
 '<div class="desk"><div class="sheet">'+sessionArc()+sculpture('Today')+'<div class="eyebrow"><i></i>'+label+'<span>/</span>'+pretty(day,{weekday:'short',day:'numeric',month:'short'})+'</div><h1 class="workname" data-length="'+(w.title.length>20?'long':w.title.length>15?'medium':'short')+'">'+title+'</h1><div class="meta"><span>'+icon('clock')+duration(w)+' min</span><span>'+icon('layers')+count+' sets</span><span>'+icon('bolt')+earned(w)+' XP</span></div>'+
 (a?'<div class="activeTrack"><span>'+w.items.reduce((n,m)=>n+recordSets(m).length,0)+' of '+count+' working sets</span>'+meter(w.items.reduce((n,m)=>n+recordSets(m).length,0),Math.max(1,count))+'</div>':'')+
 '<div class="launch">'+B(cta[0],cta[1]+icon('arrow'),'primary')+B('Training',icon('swap'),'secondary','Choose a different workout')+'</div>'+
 (finished.length?'<div class="logged">'+icon('check')+finished.map(h=>esc(h.title)+' · +'+h.xp+' XP').join(' / ')+'</div>':'')+'</div>'+
 '<section class="roster"><div class="between"><h2>Workout overview</h2><small>'+w.items.length+' exercises</small></div>'+w.items.map((m,i)=>{
 const x=exercises[m.id]
 return B('guide:'+m.id,'<span class="serial">'+String(i+1).padStart(2,'0')+'</span><span class="grow">'+esc(x[0])+'<small>'+esc(x[1])+'</small></span><span class="prescription">'+workingGoal(m)+' × '+m.target+(x[4]?'s':'')+'</span>'+icon('chevron'),'row')
 }).join('')+planDetails(w)+'<details class="sessionStats"><summary>Session stats</summary>'+minis(w,completed)+'</details></section>'+bodyPanel()+
 '<footer class="ledger">'+B('Progress','<span><small>Level '+l+' · Rank '+rank+'</small>'+left+' / '+next+' XP</span>'+meter(left,next),'level')+B('planner','<span><small>Training days</small>'+completed+' / '+db.p.days.length+' this week</span>'+icon('cal'),'')+B('Fuel','<span><small>Nutritionist</small>Plan a meal</span>'+icon('arrow'),'')+'</footer></div>'
}
function trainingHub(){
 const g=gym()
 return caption('Training','Routines and weekly schedule.',btn('create','Routine','plus'))+
 '<div class="grid"><div class="stack">'+(db.active?'<div class="card between"><h3>Session in progress</h3>'+btn('resume','Resume')+'</div>':'')+
 '<section class="card panel programView"><div class="between"><h2>Your program</h2>'+B('settings',icon('tune'),'square','Training preferences')+'</div><small>'+esc(db.p.place||'Home')+' · '+esc(db.p.goal)+' · '+(db.p.minutes||30)+' min available</small>'+secondary('weekAhead','Next seven days','cal')+B('trainingReview','Training review','text')+'</section>'+
 '<div class="card panel"><div class="between"><h2>My routines</h2>'+B('planner','Schedule','text')+'</div><div>'+(g.routines.length?g.routines.map((r,i)=>B('routine:'+i,'<span class="iconbox">'+icon('Training')+'</span><span class="grow">'+esc(r.title)+'<small>'+r.items.length+' exercises · '+duration(r)+' min</small></span>'+icon('more'),'row')).join(''):'<p>Save a custom session or start with an editable split.</p>')+'</div><div class="tabs">'+starterPlans.map(([t],i)=>B('template:'+i,t,'chip')).join('')+'</div></div>'+
 '<section class="card"><div class="between"><h2>Quick sessions</h2>'+B('custom','Quick pick','text')+'</div>'+plans.map((p,i)=>{let w=build(i,db.p,db.h);return B('view:'+i,'<span class="iconbox">'+icon(['Training','layers','run','bolt','clock'][i])+'</span><span class="grow">'+w.title+'<small>'+w.items.length+' moves · '+duration(w)+' min</small></span><span class="accent">+'+earned(w)+' XP</span>','row')}).join('')+'</section></div><div class="stack"><section class="card panel"><h2>Training tools</h2>'+secondary('library','Browse '+Object.keys(exercises).length+' exercises','layers')+secondary('plates','Plate calculator','Training')+secondary('settings','Training preferences','tune')+'</section>'+weekly()+bodyPanel()+'</div></div>'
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
function setLine(v,id){return (v.type&&v.type!=='Work'?esc(v.type)+' · ':'')+(v.kg?v.kg+' kg × ':'')+v.reps+(exercises[id][4]?' sec':' reps')+(v.km?' · '+v.km+' km':'')+(v.effort?' · RPE '+v.effort:'')}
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
function sessionLog(w,m){
 let x=exercises[m.id],v=m.done.filter(z=>z.type!=='Warm-up').at(-1),prev=previous(m.id),last=prev?.done.at(-1),complete=w.items.every(y=>y.done.length===y.sets)
 let sets=w.items.reduce((n,y)=>n+y.done.filter(v=>!v.extraWarmup).length,0),count=earned(w)/5
 return caption('Training now',esc(w.title),B('end','End session','text'))+'<div class="grid activeGrid"><section class="card panel"><div class="between"><div class="flex"><span class="clock" id="timer">'+clock(secs(w))+'</span>'+B('pause',w.since?'Pause':'Resume','text')+'</div><b>'+sets+' / '+count+' sets</b></div><div>'+meter(sets,count)+'<small>'+tidy(tonnage(w))+' kg lifted · '+(w.logDate||today)+'</small></div><div id="rest" hidden><div class="between rest"><b>Rest · <span id="restTime"></span></b>'+B('extend','+15s','text')+B('skip','Skip','text')+'</div></div>'+
 '<div class="between"><span class="kicker">Exercise '+(w.index+1)+' / '+w.items.length+(m.pair||w.items[w.index+1]?.pair?' · Superset':'')+'</span>'+B('sessionOpts','Options '+icon('tune'),'text')+'</div><div class="currentLift"><h2 class="sessionTitle">'+esc(x[0])+'</h2><small>'+esc(m.note||x[1])+'</small>'+B('guide:'+m.id,'Form guide','text')+'</div>'+
 (last?'<div class="mutebox"><small>Last time · '+short(prev.day)+'</small><b>'+setLine(last,m.id)+'</b></div>':'')+
 (m.done.length<m.sets?'<h3>Set '+(m.done.filter(v=>!v.extraWarmup).length+1)+' of '+workingGoal(m)+'</h3><small>'+esc(m.reason||'Working target')+' · '+m.target+(x[4]?' seconds':' reps')+'</small><div class="fields">'+field('reps',x[4]?'Seconds':'Reps',v?.reps??m.target,1,x[4]?7200:500)+(cardioIDs.has(m.id)?field('km','Distance · km',v?.km??0,0,500,.01):!x[4]?field('weight',x[5]?'Weight · kg':'Extra kg',v?.kg??m.kg??last?.kg??0,0,600,.01):'')+'</div><div class="fields">'+select('setType','Set type',['Work','Warm-up','Drop','Rest-pause'],'Work')+(gym().effort==='Off'?'':select('effort',gym().effort,[['','Optional'],...Array.from({length:gym().effort==='RIR'?6:10},(_,i)=>gym().effort==='RIR'?[10-i,i+' left']:[i+1,String(i+1)])],''))+'</div>'+(w.since?btn('log','Log set','check'):btn('pause','Resume to log')):'<h3 class="success">Exercise complete</h3>')+
 (complete?btn('finish','Finish · +'+earned(w)+' XP','bolt'):m.done.length===m.sets?btn('next','Next exercise'):'')+
 (m.done.length?'<div class="mutebox">'+m.done.map((z,i)=>'<div class="between"><span>'+setLine(z,m.id)+'</span>'+B('undo:'+i,'Undo','text')+'</div>').join('')+'</div>':'')+
 '<div class="between">'+B('addset','Add set','text')+(workingGoal(m)>1&&m.done.length<m.sets?B('lessset','Remove set','text'):'')+B('swap','Swap','text')+'</div></section><div class="stack"><section class="card"><h2>Session plan</h2>'+w.items.map((v,i)=>moveRow(v,i,'jump','<span class="'+(i===w.index?'accent':'muted')+'">'+(v.done.length===v.sets?icon('check'):recordSets(v).length+' / '+workingGoal(v))+'</span>')).join('')+'<div class="line"></div>'+B('addmove','Add exercise','text')+'</section>'+secondary('plates','Plate calculator','Training')+'</div></div>'
}
function logStudioSet(w,m){
 if(!w.since||m.done.length>=m.sets||!valid('reps')||($('weight')&&!valid('weight'))||($('km')&&!valid('km')))return
 let timed=exercises[m.id][4],v={reps:+$('reps').value,kg:timed?0:+($('weight')?.value||0),type:$('setType')?.value||'Work',effort:+($('effort')?.value||0),km:cardioIDs.has(m.id)?+($('km')?.value||0):0}
 let pr=journey.liveBest(w,m,v)
 if(v.type==='Warm-up'){if(m.sets>=100)return notice('Set limit reached');m.sets++;v.extraWarmup=true}
 delete m.entryDraft
 m.done.push(v)
 let pair=w.items[w.index+1]?.pair?w.index+1:m.pair?w.index-1:-1
 w.rest=0
 if(w.items.some(z=>z.done.length<z.sets)){
  if(pair>=0&&w.items[pair].done.length<w.items[pair].sets){w.index=pair;if(!m.pair)return rerender('Set logged · alternate exercise')}
  let rest=v.type==='Drop'?0:v.type==='Rest-pause'?20:(m.rest??gym().rest)
  if(rest)w.rest=secs(w)+rest;else w.rest=0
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
  if(old)slides(app,tabs.indexOf(tab)>tabs.indexOf(old)?14:-14,210)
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
  if(from&&to)moveUI(to,[{boxShadow:'inset 0 -3px 0 #ff681f'},{boxShadow:'inset 0 0 0 #ff681f00'}],330)
  else slides(app.querySelector('.rail'),dir*24,240)
 }else if(tab==='Active'&&count!==prior&&max){
  const meter=app.querySelector('.bar i')
  if(meter&&count)moveUI(meter,[{transformOrigin:'left',scale:prior/count+' 1'},{transformOrigin:'left',scale:'1 1'}],285)
  if(count>prior)moveUI(app.querySelector('.currentLift'),[{translate:'0 6px',opacity:.68},{translate:'0 0',opacity:1}],190)
 }
}
