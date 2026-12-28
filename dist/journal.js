let calendarMonth='',historyTerm='',historySize=10
function calendarPanel(){
 const month=calendarMonth&&calendarMonth<=today.slice(0,7)?calendarMonth:today.slice(0,7)
 const first=month+'-01',offset=(dow(first)+7-gym().weekStart)%7
 const back=moveDay(first,-1).slice(0,7),ahead=moveDay(first,32).slice(0,7)
 const last=Number(moveDay(ahead+'-01',-1).slice(-2))
 const rows=db.h.filter(w=>w.day.slice(0,7)===month)
 const totals=new Map()
 for(const row of rows)totals.set(row.day,(totals.get(row.day)||0)+row.items.reduce((sum,m)=>sum+recordSets(m).length,0))
 const active=Array.from(totals.keys()).length
 let cells=Array.from({length:7},(_,i)=>'<span>'+dayNames[(i+gym().weekStart)%7]+'</span>').join('')+'<i></i>'.repeat(offset)
 for(let i=0;i<last;i++){
  const date=moveDay(first,i),count=totals.get(date)||0
  const title=pretty(date)+(count?', '+count+' working sets':date>today?', upcoming':', no sets logged')
  cells+=B('ondate:'+date,'<b>'+(i+1)+'</b>'+(count?'<em>'+count+'</em>':''),'calSlot'+(date===today?' isToday':'')+(count?' hasLog':''),title).replace('<button ',date>today?'<button disabled ':'<button ')
 }
 const arrow=(m,title,disable)=>B('browseMonth:'+m,icon('chevron'),'monthArrow',title).replace('<button ',disable?'<button disabled ':'<button ')
 return '<section class="card monthBook"><div class="between"><h2>Activity</h2>'+B('yearGrid','52 weeks '+icon('expand'),'text')+'</div><div class="turnMonth">'+arrow(back,'Previous month',month<='2000-01')+'<strong aria-live="polite">'+pretty(first,{month:'long',year:'numeric'})+'</strong>'+arrow(ahead,'Next month',ahead>today.slice(0,7))+'</div><div class="monthCells">'+cells+'</div><div class="between monthFoot"><small>'+active+' active day'+(active===1?'':'s')+' · '+Array.from(totals.values()).reduce((a,b)=>a+b,0)+' working sets</small>'+(month!==today.slice(0,7)?B('browseMonth:'+today.slice(0,7),'Today','text'):'')+'</div></section>'
}
function turnCalendar(month){
 if(!validDate(month+'-01')||month>today.slice(0,7))return
 const prev=app.querySelector('.monthBook'),key=month<(calendarMonth||today.slice(0,7))?'first':'last'
 const focused=prev?.contains(document.activeElement)
 calendarMonth=month
 if(!prev)return
 prev.outerHTML=calendarPanel()
 const next=app.querySelector('.monthBook')
 if(focused)(next.querySelector('.monthArrow:'+key+'-child:not(:disabled)')||next.querySelector('.monthArrow:not(:disabled)'))?.focus({preventScroll:true})
 moveUI(next.querySelector('.monthCells'),[{opacity:.3,translate:(key==='first'?-8:8)+'px 0'},{opacity:1,translate:'0 0'}],205)
}
function historyList(){
 const term=exerciseSearch(historyTerm)
 const matching=db.h.map((w,i)=>({w,i})).filter(({w})=>!term||exerciseSearch([w.title,w.day,...w.items.map(m=>exercises[m.id]?.[0]||'')].join(' ')).includes(term))
 if(!matching.length)return term?'<p>No matching sessions.</p>'+B('resetHistory','Clear search','text'):'<p>Finish a workout or add a past session to see it here.</p>'
 return matching.slice(0,historySize).map(({w,i})=>B('history:'+i,'<span class="grow">'+esc(w.title||'Logged workout')+'<small>'+pretty(w.day,{day:'numeric',month:'short',year:'numeric'})+' · '+(w.seconds?clock(w.seconds):'Manual')+'</small></span><span class="accent">+'+(w.xp||0)+' XP</span>','row')).join('')+(matching.length>historySize?secondary('moreHistory','More sessions ('+(matching.length-historySize)+')'):'')
}
function updateHistory(term){
 if(term===undefined)historySize+=10
 else{historyTerm=term;historySize=10}
 const list=$('historyList')
 if(list)list.innerHTML=historyList()
}
function yearPanel(){
 let dates=new Map
 for(let w of db.h)dates.set(w.day,(dates.get(w.day)||0)+w.items.reduce((s,m)=>s+recordSets(m).length,0))
 let cells=''
 let last=moveDay(today,(6-(dow(today)-gym().weekStart+7)%7))
 for(let i=363;i>=0;i--){
  let date=moveDay(last,-i),n=dates.get(date)||0
  cells+='<button type="button" data-do="ondate:'+date+'" class="cell c'+(n?Math.min(4,Math.ceil(n/5)):0)+'" title="'+date+' · '+n+' sets" aria-label="'+date+' · '+n+' sets" '+(date>today?'disabled':'')+'></button>'
 }
 return '<section class="card"><div class="between"><h2>Activity</h2><small>52 weeks</small></div><div class="calWrap"><div class="heat">'+cells+'</div></div><small>Deeper orange · more working sets per day</small></section>'
}
function trainingWeek(){
 const days=Array.from({length:7},(_,i)=>moveDay(today,i-6))
 const counts=days.map(day=>db.h.filter(w=>w.day===day).reduce((total,w)=>total+w.items.reduce((n,m)=>n+recordSets(m).length,0),0))
 const max=Math.max(1,...counts),total=counts.reduce((a,b)=>a+b,0)
 return '<section class="weekPlot"><div class="between"><div><small>Last 7 days</small><h2>'+total+' working set'+(total===1?'':'s')+'</h2></div>'+B('trainingReview',icon('Progress')+'Review','text')+'</div><div class="weekBars">'+days.map((k,i)=>B('date:'+k,'<b>'+(counts[i]||'–')+'</b><i><em style="height:'+counts[i]*100/max+'%"></em></i><span>'+(i===6?'Today':dayNames[dow(k)])+'</span>',i===6?'now':'',pretty(k)+' · '+counts[i]+' working sets. View day')).join('')+'</div>'+(total?'':'<small>Log your first working set to start this chart.</small>')+'</section>'
}
function movementRecords(history){
 const byId=new Map()
 for(const session of history){
  const seen=new Set()
  for(const item of session.items){
   const id=item.id
   for(const v of item.done){
    if(v.type==='Warm-up')continue
    let row=byId.get(id)
    if(!row){row={id,sessions:0,kg:0,reps:0};byId.set(id,row)}
    if(!seen.has(id)){seen.add(id);row.sessions++}
    row.kg=Math.max(row.kg,v.kg||0);row.reps=Math.max(row.reps,v.reps)
   }
  }
 }
 return [...byId.values()]
}
function movementRecord({id,sessions,kg,reps}){
 const x=exercises[id],best=x[4]?reps+' sec':x[5]&&kg?tidy(kg)+' kg':reps+' reps'
 return B('trend:'+id,'<span class="grow">'+esc(x[0])+'<small>'+sessions+' session'+(sessions===1?'':'s')+'</small></span><b>'+best+'</b>'+icon('chevron'),'row')
}
function movementOverview(){
 const a=movementRecords(db.h)
 return '<section class="card"><div class="between"><h2>Exercise trends</h2>'+B(a.length?'allTrends':'library',a.length?'View all ('+a.length+')':'Search','text')+'</div>'+
 (a.length?'<small>Best working sets</small>'+a.slice(0,5).map(movementRecord).join(''):'<p class="space">Log a workout to start tracking your lifts and best sets.</p>')+'</section>'
}
function listRecorded(text=''){
 const words=exerciseSearch(text).split(' ')
 const rows=movementRecords(db.h).filter(({id})=>{
  if(!text)return true
  const name=exerciseSearch([exercises[id][0],exercises[id][1],kit[id],...(anatomy[id]||[])].join(' '))
  return words.every(word=>name.includes(word))
 })
 return rows.length?rows.map(movementRecord).join(''):'<p>No logged movements match this search.</p>'
}
function openRecords(){
 openBox('Exercise trends','<input type="search" id="trendFilter" placeholder="Find a logged exercise" aria-label="Find a logged exercise" maxlength="100"><div id="matchedRecords">'+listRecorded()+'</div>')
}
document.addEventListener('input',e=>{if(e.target.id==='trendFilter')$('matchedRecords').innerHTML=listRecorded(e.target.value)})
function profilePlus(){
 let g=gym(),weight=g.weights.slice().sort((a,b)=>a[0].localeCompare(b[0]))
 const working=db.h.reduce((n,w)=>n+w.items.reduce((a,m)=>a+recordSets(m).length,0),0)
 let word=weight.length?'Update':'Log weight',tonnes=tidy(db.h.reduce((s,w)=>s+tonnage(w),0))
 return caption('Progress','Your training history.',B('data','Data','secondary'))+
 '<div class="grid"><div class="stack"><div class="three"><div class="awardScene">'+sculpture('Medal')+'<span>All time</span></div>'+[[db.h.length,db.h.length===1?'Session':'Sessions'],[streak(db.h,db.p,today),'Day streak'],tonnes?[tonnes.toLocaleString('en-IN'),'Kg lifted']:[working,'Work sets']].map(([v,l])=>'<div class="card"><div class="stat">'+v+'</div><small>'+l+'</small></div>').join('')+'</div>'+
 trainingWeek()+journey.hub()+calendarPanel()+movementOverview()+'<section class="card"><div class="between"><h2>History</h2>'+B('manual','Log past workout','text')+'</div>'+
 (db.h.length>4||historyTerm?'<input id="historyFilter" type="search" maxlength="80" aria-label="Search session history" placeholder="Session, exercise or date" value="'+esc(historyTerm)+'">':'')+'<div id="historyList">'+historyList()+'</div>'+'</section></div><div class="stack">'+statusTile()+bodyPanel()+
 '<section class="card"><div class="between"><h2>Body weight</h2>'+B('weigh',word,'text')+'</div>'+chart(weight,'kg',2)+'</section>'+
 '<section class="card"><h2>Rank milestones</h2><div class="ranks space">'+levels.map((l,i)=>'<div class="'+(threshold(l)<=total()?'accent':'muted')+'"><b>'+ranks[i]+'</b><small>'+threshold(l).toLocaleString('en-IN')+'</small></div>').join('')+'</div><small class="space">Minimum total XP</small></section>'+
 B('journey:badges',icon('medal')+'Achievements','secondary')+'</div></div>'
}
function exerciseTrend(id,mode){
 let x=exercises[id],modes=cardioIDs.has(id)?['Seconds','Distance']:x[4]?['Seconds']:['Reps','Weight','Volume','Est. 1RM']
 mode=mode||(x[5]&&!x[4]&&metric(id,'Weight').length?'Weight':modes[0])
 const data=metric(id,mode),unit={Distance:'km',Seconds:'sec',Reps:'reps'}[mode]||'kg'
 openBox(esc(x[0]),'<div class="tabs">'+modes.map((n,i)=>B('measure:'+id+':'+i,n,'chip '+(mode===n?'sel':''))).join('')+'</div><div>'+(data.length?chart(data,unit):'<p class="space">No recorded values for this measure.</p>')+'</div><small>Warm-ups excluded. '+({Volume:'Volume adds weight × reps across working sets.',Weight:'Heaviest working set per session.',Reps:'Most reps in one working set per session.',Seconds:'Longest set per session.',Distance:'Longest distance in one set per session.','Est. 1RM':'Estimated from working sets of 2–12 reps or actual singles. Use this to track trends only.'}[mode]||'')+'</small>'+db.h.filter(w=>w.items.some(m=>m.id===id)).slice(0,12).map(w=>'<div><b>'+w.day+'</b>'+w.items.filter(m=>m.id===id).map(m=>'<small>'+m.done.map(v=>setLine(v,id)).join(' · ')+'</small>').join('')+'</div>').join(''))
}
function weigh(date=today){
 const rows=gym().weights.map(([day,kg],i)=>({day,kg,i})).sort((a,b)=>b.day.localeCompare(a.day))
 const selected=rows.find(a=>a.day===date)
 openBox('Body weight','<div class="fields"><label class="field">Date<input type="date" id="weighDate" value="'+date+'" max="'+today+'"></label>'+field('weighKg','Weight · kg',selected?.kg??'',1,600,.01)+'</div><small id="weighHint" role="status">'+(selected?'Saved for this date · '+selected.kg+' kg':'One entry per day.')+'</small>'+btn('saveWeight',selected?'Update entry':'Save entry')+(rows.length?'<h3>Entries</h3>':'')+rows.map(({day,kg,i})=>'<div class="between scaleRow">'+B('pickWeight:'+i,'<span>'+pretty(day,{day:'numeric',month:'short',year:'numeric'})+'</span><b>'+kg+' kg</b>'+icon('edit'),'scaleEdit','Edit '+day+', '+kg+' kg')+B('removeWeight:'+i,'Remove','text','Remove '+day)+'</div>').join(''))
}
function weightDayChanged(){
 const date=$('weighDate').value
 const selected=gym().weights.find(row=>row[0]===date)
 $('weighKg').value=selected?.[1]??''
 $('weighHint').textContent=selected?'Saved for this date · '+selected[1]+' kg':'One entry per day.'
 modal.querySelector('[data-do="saveWeight"]').textContent=selected?'Update entry':'Save entry'
}
document.addEventListener('change',e=>{if(e.target.id==='weighDate')weightDayChanged()})
function showHistory(i){
 const w=db.h[i]
 openBox(esc(w.title),'<div class="between">'+w.day+' · '+clock(w.seconds)+' · +'+w.xp+' XP</div>'+w.items.map((m,j)=>'<div><div class="between"><b>'+esc(exercises[m.id][0])+'</b>'+B('editLog:'+i+':'+j,'Correct','text')+'</div><small>'+m.done.map(z=>setLine(z,m.id)).join(' · ')+'</small><small>'+esc(m.note||'')+'</small></div>').join('')+'<label class="field">Date<input type="date" value="'+w.day+'" id="correctDate" max="'+today+'"></label>'+secondary('redate:'+i,'Update date')+B('saveCopy:'+i,'Save as routine','text')+B('deleteHistory:'+i,'Delete session','text'),'history/'+i)
}
function correctEntry(i,j){
 let m=db.h[i].items[j],x=exercises[m.id]
 openBox(esc(x[0]),m.done.map((z,n)=>'<div class="fields">'+field('correctRep'+n,'Set '+(n+1)+(x[4]?' · sec':' · reps'),z.reps,1,86400)+(cardioIDs.has(m.id)?field('correctKm'+n,'Distance · km',z.km||0,0,2000,.01):x[4]?'':field('correctKg'+n,'Weight · kg',z.kg,0,2000,.01))+'</div>').join('')+btn('correct:'+i+':'+j,'Save corrections'),'correct/'+i+'/'+j)
}
function download(name,data,type){
 if(globalThis.StrideAndroid)return StrideAndroid.exportFile(name,data)
 let a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([data],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
function exportRows(){
 let rows=[['Date','Workout','Exercise','Set','Type','Reps','Weight (kg)','Seconds','Distance (km)','RPE']]
 for(let w of db.h)for(let m of w.items)m.done.forEach((v,i)=>rows.push([w.day,w.title,exercises[m.id][0],i+1,v.type||'Work',exercises[m.id][4]?'':v.reps,v.kg,exercises[m.id][4]?v.reps:'',v.km||'',v.effort||'']))
 return rows.map(row=>row.map(v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
}
function portableBackup(){
 // Keep the running workout live on this device. Freeze only the portable copy.
 const active=db.active
 const copy=active?.since?{...db,active:{...active,elapsed:secs(active),since:0}}:db
 return JSON.stringify(copy)
}
function restoreSummary(incoming){
 const rows=[
  ['Sessions',incoming.h.length],['Routines',incoming.gym?.routines?.length||0],
  ['Food entries',(incoming.diary?.entries?.length||0)+incoming.meals.length],['Days with water',Object.keys(incoming.diary?.water||{}).length],
  ['Check-ins',Object.keys(incoming.pulse?.days||{}).length],['Imported foods',incoming.foodLibrary?.length||0]
 ]
 const active=incoming.active
 return '<div class="restoreInfo"><small>Selected backup</small><h3>'+esc(incoming.p.name||'Stride profile')+'</h3><div>'+rows.map(([name,n])=>'<span><b>'+n+'</b>'+name+'</span>').join('')+'</div></div>'+
 (active?'<p>Paused session · '+esc(active.title)+' · '+clock(active.elapsed)+'</p>':'')+
 '<p>This replaces your current Stride data. Export a copy first to keep both versions.</p>'+secondary('backup','Download current backup')+btn('restoreNow','Replace with selected backup')+B('close','Cancel','text')
}
function backupInput(){
 return '<label class="field restoreInput">Restore a Stride backup<input id="restoreFile" type="file" accept=".json,application/json"></label>'
}
function dataBox(){
 openBox('Your data',(rescueRaw===null?'':secondary('rescue','Export unreadable save')+(writeBlocked?'':B('clearRescue','Remove unreadable copy','text')))+btn('cloud:open','Account & cloud backup','layers')+'<p>Sign in to sync your data. Export a JSON copy to keep a separate backup.</p>'+btn('backup','Export full backup')+secondary('importCsv','Import workouts · CSV')+secondary('csv','Export workouts · CSV')+secondary('weighCsv','Export weight · CSV')+backupInput()+'<small>Supports the original Stride format. You can review the totals before replacing current data.</small><div id="studioError" role="alert"></div>')
}
const validDate=k=>typeof k==='string'&&/^20\d\d-\d\d-\d\d$/.test(k)&&Number.isFinite(Date.parse(k))&&moveDay(k,0)===k
function readBackup(text){
 const r=JSON.parse(text),ok=x=>{if(!x)throw Error('Invalid or unsupported Stride backup')},arr=Array.isArray
 ok(r.p&&r.f&&arr(r.h)&&arr(r.saved)&&arr(r.meals)&&r.choices)
 const walk=(obj,d=0)=>{
 ok(d<16)
 if(typeof obj==='string')ok(obj.length<350&& !/[\x00-\x08]/.test(obj))
 if(typeof obj==='number')ok(Number.isFinite(obj)&&obj>=0&&obj<1e14)
 if(obj&&typeof obj==='object')for(let [k,v] of Object.entries(obj)){ok(/^[a-z0-9_-]+$/i.test(k)&&!['__proto__','constructor','prototype'].includes(k));walk(v,d+1)}
 }
 walk(r)
 const f=r.f,p=r.p,g=r.gym||{},custom=g.custom||{},validId=k=>Object.hasOwn(exercises,k)&&!k.startsWith('u_')||Object.hasOwn(custom,k)
 ok(p.days?.length&&arr(p.days)&&p.days.every(d=>Number.isInteger(d)&&d>=0&&d<7)&&['Strength','Balance','Stamina'].includes(p.goal)&&[1,2,3].includes(p.sets)&&[0,1,2].includes(p.difficulty)&&typeof p.name==='string')
 ok(typeof f.budget==='number'&&f.have&&f.edit&&arr(f.exclude)&&Number.isInteger(f.serves)&&f.serves>=1&&f.serves<=12&&r.meals.every(x=>validDate(x.day)&&recipes[x.idx])&&r.saved.every(i=>recipes[i]))
 ok(journey.settingsValid(g.journey,validId))
 ok(p.lightDay==null||validDate(p.lightDay))
 ok(p.avoid==null||arr(p.avoid)&&p.avoid.length<=8&&p.avoid.every(id=>movementPool.some(m=>m[0]===id)))
 ok(p.place==null||trainingPlaces.includes(p.place))
 ok(p.minutes==null||trainingMinutes.includes(p.minutes))
 ok(p.gear==null||arr(p.gear)&&p.gear.every(id=>typeof id==='string'&&Object.hasOwn(trainingGear,id)))
 ok(p.startDay==null||validDate(p.startDay))
 ok(Object.values(p.swaps||{}).every(validId)&&Object.values(r.choices).every(x=>Number.isInteger(x)&&plans[x]))
 for(let [id,c] of Object.entries(custom))ok(/^u_\w+$/.test(id)&&arr(c)&&c.length===5&&c.every(i=>typeof i==='string')&&[...zones,'Unclassified'].includes(c[1])&&c[4]==='custom')
 const logs=new Set([...r.h,...(r.active?[r.active]:[])])
 for(let w of [...logs,...(g.routines||[])]){
  ok(typeof w.title==='string'&&arr(w.items)&&w.items.length)
  for(let m of w.items){ok(typeof m.id==='string'&&validId(m.id)&&Number.isInteger(m.sets)&&m.sets>=1&&m.sets<=1000&&Number.isInteger(m.target))
   if(logs.has(w))ok(arr(m.done)&&m.done.every(v=>typeof v.reps==='number'&&typeof v.kg==='number'&&(!v.effort||typeof v.effort==='number')&&(!v.km||typeof v.km==='number')))
   if(w===r.active)ok(m.done.length<=m.sets&&m.done.every(v=>!v.extraWarmup||v.type==='Warm-up'))
   if(m.rest!=null)ok(Number.isFinite(m.rest))
   if(m.intervalClock!=null)ok(w===r.active&&Number.isInteger(m.intervalClock.duration)&&m.intervalClock.duration>0&&m.intervalClock.duration<=7200&&Number.isFinite(m.intervalClock.start))
  }
 }
 ok(r.h.every(w=>validDate(w.day)&&Number.isFinite(w.xp)&&w.xp<=100000&&Number.isFinite(w.seconds)))
 ok(!r.active||Number.isInteger(r.active.index)&&r.active.items[r.active.index])
 ok(!g.weights||arr(g.weights)&&g.weights.every(v=>validDate(v[0])&&Number.isFinite(v[1])))
 for(let k of ['pins','rotation','routines'])ok(!g[k]||arr(g[k]))
 ok(!r.active||!r.active.logDate||validDate(r.active.logDate))
 ok(!g.routines||g.routines.every(v=>/^[a-z0-9_]+$/i.test(v.key)&&v.items.every(m=>typeof m.kg==='number'&&typeof m.inc==='number')))
 ok(!g.pointer||Number.isInteger(g.pointer))
 ok(!g.effort||['RIR','Off','RPE'].includes(g.effort))
 ok(!g.rest||Number.isFinite(g.rest))
 ok(!g.custom||typeof g.custom==='object'&&!arr(g.custom))
 ok(!g.rotation||g.rotation.every(k=>typeof k==='string'))
 ok(!r.active||Number.isFinite(r.active.since)&&Number.isFinite(r.active.elapsed)&&Number.isFinite(r.active.rest))
 ok([...r.h,...(r.active?[r.active]:[])].every(w=>w.items.every(m=>m.done.length<=m.sets)))
 ok(r.saved.every(Number.isInteger)&&r.meals.every(m=>Number.isInteger(m.idx)))
 ok(!f.week||(arr(f.week)&&f.week.length<=7&&validDate(f.weekStart)&&Number.isFinite(f.weekBudget)&&f.week.every(id=>Number.isInteger(id)&&recipes[id])))
 if(r.foodLibrary!==undefined)ok(Array.isArray(r.foodLibrary)&&r.foodLibrary.length<=3000&&diary.valid({entries:[],custom:r.foodLibrary,water:{},targets:{}}))
 ok(diary.valid(r.diary)&&pulse.valid(r.pulse))
 ok(validFuel(f,r.meals)&&(!r.saved.length||r.saved.length===3&&new Set(r.saved).size===3))
 ok(r.h.every(w=>!w.key)&&(!r.active||!r.active.key))
 return r
}
let importTicket=0
document.addEventListener('change',async e=>{
 if(e.target.id==='scheduleMode')scheduleVisibility()
 if(e.target.id==='restoreFile'&&e.target.files?.length){
  const file=e.target.files[0],ticket=++importTicket
  restoreCandidate=null;e.target.value=''
  try{
   if(file.size>16000000)throw Error()
   const incoming=readBackup(await file.text())
   if(ticket!==importTicket||!modal.open||!e.target.isConnected||$('restoreFile')!==e.target)return
   if(incoming.active)incoming.active.since=0
   restoreCandidate=incoming
   openBox('Restore backup?',restoreSummary(incoming))
  }catch{if(ticket===importTicket&&modal.open&&e.target.isConnected)studioError('Choose a valid Stride JSON backup up to 16 MB.')}
 }
})

