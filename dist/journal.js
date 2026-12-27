function calendarPanel(){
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
function profilePlus(){
 let g=gym(),weight=g.weights.slice().sort((a,b)=>a[0].localeCompare(b[0]))
 let word=weight.length?'Update':'Log weight',tonnes=tidy(db.h.reduce((s,w)=>s+tonnage(w),0))
 return caption('Progress','Review your sessions, records and training load.',B('data','Data','secondary'))+
 '<div class="grid"><div class="stack"><div class="three">'+[[db.h.length,'Sessions'],[streak(db.h,db.p,today),'Streak'],[tonnes.toLocaleString('en-IN'),'Kg lifted']].map(([v,l])=>'<div class="card"><div class="stat">'+v+'</div><small>'+l+'</small></div>').join('')+'</div>'+
 trainingWeek()+journey.hub()+calendarPanel()+'<section class="card"><div class="between"><h2>Exercise trends</h2>'+B('library','Search','text')+'</div>'+
 ([...new Set(db.h.flatMap(w=>w.items.map(m=>m.id)))].map(id=>{
 let x=exercises[id],mode=x[5]?'Weight':x[4]?'Seconds':'Reps',arr=metric(id,mode);return B('trend:'+id,'<span class="grow">'+esc(x[0])+'<small>'+arr.length+' logged sessions</small></span><b>'+(arr.length?Math.max(...arr.map(p=>p[1]))+' '+(x[5]?'kg':x[4]?'sec':'reps'):'—')+'</b>','row')
 }).join('')||'<p class="space">Log a workout to start tracking your lifts and best sets.</p>')+'</section><section class="card"><div class="between"><h2>History</h2>'+B('manual','Log past workout','text')+'</div>'+
 (db.h.map((w,i)=>B('history:'+i,'<span class="grow">'+esc(w.title)+'<small>'+w.day+' · '+clock(w.seconds)+'</small></span><span class="accent">+'+w.xp+' XP</span>','row')).join('')||'<p>No sessions yet.</p>')+'</section></div><div class="stack">'+statusTile()+bodyPanel()+
 '<section class="card"><div class="between"><h2>Body weight</h2>'+B('weigh',word,'text')+'</div>'+chart(weight,'kg')+'</section>'+
 '<section class="card"><h2>Rank milestones</h2><div class="ranks space">'+levels.map((l,i)=>'<div class="'+(threshold(l)<=total()?'accent':'muted')+'"><b>'+ranks[i]+'</b><small>'+threshold(l).toLocaleString('en-IN')+'</small></div>').join('')+'</div><small class="space">Minimum total XP</small></section>'+
 B('journey:badges',icon('medal')+'Achievements','secondary')+'</div></div>'
}
function exerciseTrend(id,mode){
 let x=exercises[id],modes=cardioIDs.has(id)?['Seconds','Distance']:x[4]?['Seconds']:['Reps','Weight','Volume','Est. 1RM']
 mode=mode||((x[5]&&'Weight')||modes[0])
 const data=metric(id,mode),unit={Distance:'km',Seconds:'sec',Reps:'reps'}[mode]||'kg'
 openBox(esc(x[0]),'<div class="tabs">'+modes.map((n,i)=>B('measure:'+id+':'+i,n,'chip '+(mode===n?'sel':''))).join('')+'</div><div>'+chart(data,unit)+'</div><small>Warm-ups excluded. Volume counts kg × reps. Estimated 1RM uses the Epley estimate for 2–12 reps and actual singles. It is a trend, not a load to attempt.</small>'+db.h.filter(w=>w.items.some(m=>m.id===id)).slice(0,12).map(w=>'<div><b>'+w.day+'</b>'+w.items.filter(m=>m.id===id).map(m=>'<small>'+m.done.map(v=>setLine(v,id)).join(' · ')+'</small>').join('')+'</div>').join(''))
}
function weigh(){
 let rows=gym().weights
 openBox('Body weight','<div class="fields"><label class="field">Date<input type="date" id="weighDate" value="'+today+'" max="'+today+'"></label>'+field('weighKg','Weight · kg',rows.find(a=>a[0]===today)?.[1]||'',1,600,.01)+'</div><small>One entry per day. Saving again updates that date.</small>'+btn('saveWeight','Save entry')+rows.map(([d,v],i)=>'<div class="between"><span>'+d+' · '+v+' kg</span>'+B('removeWeight:'+i,'Remove','text')+'</div>').join(''))
}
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
function dataBox(){
 openBox('Your data',(rescueRaw===null?'':secondary('rescue','Export unreadable save')+(writeBlocked?'':B('clearRescue','Remove unreadable copy','text')))+btn('cloud:open','Account & cloud backup','layers')+'<p>Sign in to sync your data. Export a JSON copy to keep a separate backup.</p>'+btn('backup','Export full backup')+secondary('importCsv','Import workouts · CSV')+secondary('csv','Export workouts · CSV')+secondary('weighCsv','Export weight · CSV')+'<label class="field">Restore a Stride backup<input id="restoreFile" type="file" accept=".json,application/json"></label><small>Supports the original Stride format. You can review the totals before replacing current data.</small><div id="studioError" role="alert"></div>')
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
document.addEventListener('change',async e=>{
 if(e.target.id==='scheduleMode')scheduleVisibility()
 if(e.target.id==='restoreFile'&&e.target.files?.length){
  try{let file=e.target.files[0];if(file.size>5000000)throw Error('Choose a backup under 5 MB')
   restoreCandidate=readBackup(await file.text())
   openBox('Restore backup?','<p>'+restoreCandidate.h.length+' sessions, '+restoreCandidate.meals.length+' meal logs and '+(restoreCandidate.gym?.routines?.length||0)+' routines. Restoring replaces this device’s current Stride data.</p>'+secondary('backup','Download current backup')+btn('restoreNow','Replace with selected backup'))
  }catch{studioError('This file couldn’t be read. Choose a Stride JSON backup under 5 MB.')}
 }
})

