// Local exercise metadata and training calculations
const zones=['Chest','Back','Shoulders','Arms','Core','Quads','Glutes','Hamstrings','Calves']
const region=m=>({abdominals:'Core',hamstrings:'Hamstrings',adductors:'Quads',quadriceps:'Quads',biceps:'Arms',shoulders:'Shoulders',chest:'Chest',calves:'Calves',glutes:'Glutes',triceps:'Arms',forearms:'Arms',neck:'Shoulders',abductors:'Glutes'}[m]||'Back')
const anatomy={push:['Chest','Arms'],squat:['Quads','Glutes'],bridge:['Glutes','Hamstrings'],plank:['Core'],bird:['Core','Back'],step:['Quads','Glutes'],raise:['Calves'],march:['Quads','Calves'],wall:['Chest','Arms'],snow:['Back','Shoulders'],dead:['Core'],row:['Back','Arms'],goblet:['Quads','Glutes'],curl:['Arms'],walk:['Calves','Quads'],reach:['Core'],cat:['Back']}
const kit={},details={},cardioIDs=new Set(['march','walk'])
for(let [k,v] of Object.entries(exercises))kit[k]=v[5]?'dumbbell':'body only'
function installMove(id,name,group,type,text,equip){
 const timed=type==='time'||type==='cardio'
 exercises[id]=[name,group,timed?60:8,text,+timed,+(type==='load')]
 anatomy[id]=group.split(' · ');kit[id]=equip
 if(type==='cardio')cardioIDs.add(id)
}
catalogue.forEach(([name,e,primary,secondary,category,difficulty,steps],i)=>{
 let id='c'+i,groups=[...new Set(primary.map(region))],type=category==='cardio'?'cardio':category==='stretching'||/plank|isometric/i.test(name)?'time':['body only','other','foam roll','bands','exercise ball'].includes(e)?'body':'load'
 installMove(id,name,groups.join(' · '),type,steps.join(' '),e)
 details[id]={primary,secondary,difficulty,steps}
})
const clone=v=>JSON.parse(JSON.stringify(v))
function initGym(data){
 data.p.startDay??=dateKey()
 // Earlier builds allowed removing the final work set after warming up.
 for(const m of data.active?.items||[]){
  if(!Array.isArray(m.done))continue
  for(const v of m.done)if(v.type==='Warm-up')v.extraWarmup=true
  if(m.sets===m.done.length&&m.done.length&&!recordSets(m).length)m.sets++
 }
 for(let key in exercises)if(key.startsWith('u_')){delete exercises[key];delete anatomy[key];delete kit[key];cardioIDs.delete(key)}
 data.gym??={};let g=data.gym
 for(let [k,v] of Object.entries({custom:{},routines:[],schedule:{},oneDay:{},rotation:[],mode:'Weekly',pointer:0,weights:[],rest:60,pins:[],plates:'20,15,10,5,2.5,1.25',bar:20,volume:'7',record:[],weekStart:1,effort:'RPE',motion:true}))g[k]??=v
 for(let [k,v] of Object.entries(g.custom))installMove(k,...v)
 return g
}
const starterPlans=[
 ['Push / Pull / Legs',[['Push',['push','c60','c847']],['Pull',['row','c572','curl']],['Legs',['squat','step','bridge','raise']]]],
 ['Upper / Lower',[['Upper A',['push','snow','row','curl']],['Lower A',['squat','step','raise']],['Upper B',['wall','row','plank']],['Lower B',['bridge','goblet','bird']]]],
 ['Full body',[['Full body A',['wall','squat','snow','plank']],['Full body B',['step','push','bird','bridge']],['Full body C',['squat','snow','dead','raise']]]],
 ['5 × 5',[['Five A',['c65','c45','c81']],['Five B',['c65','c790','c48']]]]
]
const gym=()=>db.gym
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7)
const weekOrder=()=>gym().weekStart?[1,2,3,4,5,6,0]:[0,1,2,3,4,5,6]
const routine=id=>gym().routines.find(r=>r.key===id)
function assigned(k){
 const g=gym()
 if(g.oneDay[k])return g.oneDay[k]
 if(g.mode==='Rotation'&&g.rotation.length){
  let advance=0
  if(k>today){
   const days=Math.round((Date.parse(k)-Date.parse(today))/86400000)
   advance=days-Object.keys({...db.choices,...g.oneDay}).filter(d=>d>=today&&d<k).length
   if(!g.oneDay[today]&&!Object.hasOwn(db.choices,today)&&db.h.some(w=>w.day===today&&w.source&&!w.partial&&!w.manual))advance--
  }
  return g.rotation[(g.pointer+advance)%g.rotation.length]
 }
 return g.schedule[dow(k)]||''
}
function targetFor(id){return {id,sets:db.p.sets,target:exercises[id][2],rest:gym().rest,method:'Hold',inc:2.5,kg:0,note:'',pair:false}}
function newRoutine(name='New routine'){return {key:uid(),title:name,items:[]}}
function previous(id,normal=false){for(let w of db.h){if(normal&&(w.recoveryAdjusted||w.partial||w.day>today))continue;let item=w.items.find(a=>a.id===id&&a.done.some(v=>v.type!=='Warm-up'));if(item)return {...item,day:w.day,done:item.done.filter(v=>v.type!=='Warm-up')}}}
function prescribe(t,light=false){
 const x=exercises[t.id],q=progressionRecords(t.id,db.h)[0],last=q?.done.at(-1),kg=t.kg||last?.kg||0
 const item={...t,done:[],kg,reason:q?'Last logged '+short(q.day):'Planned target'}
 if(q&&t.method!=='Hold'){
  const good=q.success&&q.done.length>=t.sets&&q.done.every(v=>(v.kg||0)===q.load)
  item.target=q.target;item.kg=q.load
  if(!good)item.reason='Repeat the last target • reps or sets unfinished'
  else if(x[4]){item.target+=5;item.reason='Last target reached • +5 seconds'}
  else if(t.method==='Double'&&q.target<t.target+3){item.target++;item.reason='Last target reached • +1 rep'}
  else if(x[5]){item.kg=+(last.kg+t.inc).toFixed(2);item.target=t.target;item.reason='All sets met • +'+t.inc+' kg'}
  else{item.target++;item.reason='All sets met • +1 rep'}
 }
 if(light){if(item.kg)item.kg=+(item.kg*.8).toFixed(2);else item.target=Math.max(1,Math.floor(.8*item.target));item.reason='Lighter session • 80% of target'}
 item.target=Math.min(item.target,x[4]?7200:500);item.kg=Math.min(600,item.kg)
 return item
}
function fromRoutine(r,light=false){return {id:6,source:r.key,title:r.title,recoveryAdjusted:light,items:r.items.map(m=>prescribe(m,light))}}
function scheduled(k){
 if(Object.hasOwn(db.choices,k))return build(chosen(k),db.p,db.h)
 let r=routine(assigned(k));if(r)return fromRoutine(r)
 if(assigned(k)==='rest'||(gym().mode==='Weekly'&&Object.keys(gym().schedule).length&&!assigned(k)))return build(4,db.p,db.h)
 return adaptiveWorkout(k)
}
function launch(w){
 if(db.active)return go('Active')
 db.active={...w,elapsed:0,since:Date.now(),rest:0,index:0,logDate:today}
 save();go('Active')
}
function timeline(h){return [...h].sort((a,b)=>b.day.localeCompare(a.day))}
function recordSets(m){return m.done.filter(v=>v.type!=='Warm-up')}
const tonnage=w=>w.items.reduce((t,m)=>t+recordSets(m).reduce((s,v)=>s+v.kg*v.reps,0),0)
const epley=v=>!v.kg||v.reps>12?0:v.reps===1?v.kg:v.kg*(1+v.reps/30)
const tidy=n=>Number(n.toFixed(2))
function metric(id,mode,h=db.h){
 let series=[]
 for(let w of timeline(h).reverse()){
  let vs=w.items.filter(m=>m.id===id).flatMap(recordSets);if(!vs.length)continue
  let value=mode==='Volume'?vs.reduce((sum,s)=>sum+s.reps*s.kg,0):Math.max(...vs.map(s=>mode==='Est. 1RM'?epley(s):mode==='Weight'?s.kg:mode==='Distance'?(s.km||0):s.reps))
  if(value)series.push([w.day,tidy(value)])
 }
 return series
}
function plateSplit(weight,bar,sizes){
 // Calculate in hundredths of a kilogram. A pair must fit on both sides.
 const target=Math.floor((Math.round(weight*100)-Math.round(bar*100))/2)
 if(target<0)return null
 const dp=new Map([[0,[]]])
 for(let p of sizes.slice().sort((a,b)=>b-a)){
  for(let [v,path] of [...dp]){
   let sum=v+Math.round(p*100)
   if(sum<=target&&(!dp.has(sum)||dp.get(sum).length>path.length+1))dp.set(sum,[...path,p])
  }
 }
 const max=Math.max(...dp.keys());return {plates:dp.get(max),total:tidy(bar+max*.02)}
}
function muscleSummary(history,now){
 let z=Object.fromEntries(zones.map(k=>[k,{sets:0,load:0,last:null}]))
 for(let w of history){
 let days=Math.round((Date.parse(now)-Date.parse(w.day))/86400000)
 if(days<0)continue
 for(let m of w.items)for(let group of new Set(anatomy[m.id]||[])){
 let t=z[group],sets=recordSets(m);if(!t||!sets.length)continue
 if(days<7)t.sets+=sets.length
 if(t.last===null||days<t.last)t.last=days
 t.load+=sets.reduce((s,v)=>s+(v.effort?Math.min(1,Number(v.effort)/9):.8),0)*Math.pow(.5,days/2)
 }}
 return z
}
function estimatedRest(t){return t.last===null?'No logs':t.last>=7?'7+ days ago':t.load>=3?'High recent load':t.load>=1?'Moderate load':'Light load'}
// Horizontal spacing is by entry so separate sessions on one date stay selectable.
let chartKey=0
function chart(series,label,minRange=0){
 if(!series.length)return '<p class="space">No entries yet. Your next log will appear here.</p>'
 const a=series.slice(-30),vs=a.map(v=>v[1]),lo=Math.min(...vs),hi=Math.max(...vs),n=a.length,last=n-1
 const range=Math.max(minRange,hi-lo)
 const x=i=>n===1?170:10+320*i/last,y=v=>range===0?55:55-(v-(hi+lo)/2)/range*78
 const points=vs.map((v,i)=>x(i)+','+y(v)).join(' '),key='area'+(++chartKey)
 const date=i=>pretty(a[i][0],{day:'numeric',month:'short',year:'numeric'})
 const description=i=>date(i)+' · '+vs[i]+' '+label
 const dots=a.map(([d,v],i)=>'<circle cx="'+x(i)+'" cy="'+y(v)+'" r="'+(n>18?2.4:3.5)+'" data-date="'+esc(date(i))+'" data-reading="'+esc(v+' '+label)+'"/>').join('')
 const stroke='<polyline stroke="#ff7025" stroke-width="2.8" points="'+points+'" fill="none" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>'
 const graph='<svg class="plot" aria-hidden="true" viewBox="0 0 340 110" preserveAspectRatio="none"><defs><linearGradient id="'+key+'" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#ff7422" stop-opacity=".28"/><stop offset="1" stop-color="#ff7422" stop-opacity=".015"/></linearGradient></defs><path d="M10 16H330M10 55H330M10 94H330" stroke="currentColor" stroke-opacity=".16" stroke-dasharray="3 4"/><polygon points="'+x(0)+',104 '+points+' '+x(last)+',104" fill="url(#'+key+')"/>'+stroke+'<g fill="#fb7022">'+dots+'</g><g class="pointFocus" transform="translate('+x(last)+' 0)"><path d="M0 7V104" stroke="#fb7022" stroke-dasharray="3 3"/><circle cy="'+y(vs[last])+'" r="7" stroke="#ff7320" stroke-width="3" fill="white"/></g></svg>'
 const select=n<2?'':'<input type="range" aria-label="Inspect logged entries" aria-valuetext="'+esc(description(last))+'" class="trendSeek" min="0" max="'+last+'" value="'+last+'">'
 return '<section class="trendCard"><div class="between"><div><small class="pointDate">'+esc(date(last))+'</small><strong class="stat pointValue">'+vs[last]+' '+esc(label)+'</strong></div><small class="pointIndex">'+(n===1?'First entry':n+' / '+n)+'</small></div><div class="trendScene">'+graph+select+'</div>'+(n>1?'<div class="between"><small>'+short(a[0][0])+'</small><small>'+(series.length>30?'Latest 30':'Drag to inspect')+'</small><small>'+short(a[last][0])+'</small></div>':'')+'</section>'
}
document.addEventListener('input',e=>{
 const seek=e.target
 if(!seek.classList?.contains?.('trendSeek'))return
 const block=seek.closest('.trendCard'),i=Number(seek.value)
 const dot=block.querySelectorAll('[data-reading]')[i],focus=block.querySelector('.pointFocus')
 if(!dot)return
 block.querySelector('.pointDate').textContent=dot.dataset.date
 block.querySelector('.pointValue').textContent=dot.dataset.reading
 block.querySelector('.pointIndex').textContent=(i+1)+' / '+(+seek.max+1)
 seek.setAttribute('aria-valuetext',dot.dataset.date+' · '+dot.dataset.reading)
 focus.setAttribute('transform','translate('+dot.getAttribute('cx')+' 0)')
 focus.querySelector('circle').setAttribute('cy',dot.getAttribute('cy'))
})
// Adaptive plan. Saved routines, rotation slots and date overrides are resolved first.
const trainingPlaces=['Home','Gym','Calisthenics','Mixed']
const trainingGear={db:'Dumbbells',bar:'Pull-up bar',band:'Resistance band',machine:'Gym machines',cable:'Cable station'}
const trainingMinutes=[10,15,20,25,30,40,45,60]
const movementPool=[
 // ID, movement category, equipment, minimum experience, optional initial reps/seconds
 ['wall','press'],['push','press','',1],['c229','press','db',1],['c468','press','machine'],
 ['snow','pull'],['row','pull','db'],['c41','pull','band'],['c641','pull','cable'],['c881','pull','cable'],
 ['c163','pull','bar',1,3],['c572','pull','bar',2,3],
 ['squat','squat'],['step','squat','',1],['goblet','squat','db'],['c233','squat','db',2,6],['c424','squat','machine'],
 ['bridge','hinge'],['c305','hinge','',1],['c659','hinge','machine'],
 ['bird','trunk'],['dead','trunk'],['plank','trunk','',1],['c600','trunk','',2],
 ['raise','calves'],['c770','calves','machine'],['march','cardio'],['c378','cardio','',1,30],
 ['curl','arms','db'],['c469','arms','machine'],['c471','shoulder','machine',1]
]
function equipmentFor(p){
 const place=p.place||'Home'
 return (p.gear|| (p.equipment?['db']:[])).filter(e=>place==='Calisthenics'?e==='bar':place!=='Home'||!['machine','cable'].includes(e))
}
function trainingControls(p){
 const gear=equipmentFor(p)
 return '<div class="fields">'+select('trainPlace','Training style',trainingPlaces,p.place||'Home')+
 select('minutes','Time per session',trainingMinutes.map(n=>[n,n+' minutes']),p.minutes||30)+'</div><details class="preferences"><summary>Equipment</summary>'+
 '<fieldset class="kitPicker"><legend>Available equipment</legend><small>Leave all unchecked for bodyweight only. Home excludes machines and cables. Calisthenics uses only bodyweight and an optional bar.</small><div>'+Object.entries(trainingGear).map(([id,name])=>'<label><input type="checkbox" id="kit_'+id+'" '+(gear.includes(id)?'checked':'')+'>'+name+'</label>').join('')+'</div></fieldset></details>'
}
function saveTrainingProfile(p){
 const place=$('trainPlace').value,minutes=+$('minutes').value
 const gear=equipmentFor({place,gear:Object.keys(trainingGear).filter(k=>$('kit_'+k)?.checked)})
 const reset=p.goal!==$('goal').value||p.place!==place||p.days.slice().sort().join()!==db.p.days.slice().sort().join()||$('defaultOnly').checked
 return {...p,name:$('name').value.trim(),place,minutes,gear,equipment:gear.includes('db'),goal:$('goal').value,difficulty:+$('ability').value,sets:+$('sets').value,
  startDay:reset?today:p.startDay||today,swaps:gear.join()===equipmentFor(p).join()?p.swaps:{}}
}
function estimatedSeconds(items){
 // Include equipment changes and rest between sets, with no final countdown.
 return items.reduce((total,m,i)=>{
  const work=exercises[m.id][4]?m.target:m.target*4
  const rest=m.rest??gym().rest
  return total+m.sets*work+(m.sets-1)*rest+(i<items.length-1?Math.max(20,rest):0)
 },0)
}
function adaptiveSlot(p,k,h){
 const days=[1,2,3,4,5,6,0].filter(d=>p.days.includes(d))
 const index=days.indexOf(dow(k))
 if(index<0)return null
 const sequence=days.length<=2?(p.goal==='Stamina'?[3,0]:[0,0]):days.map((d,i)=>({Balance:[0,3,2,1,0,3,2],Strength:[0,1,2,0,1,2,3],Stamina:[3,0,3,2,1,3,0]})[p.goal][i])
 const start=p.startDay||today
 if(k<start||k<today)return {id:sequence[index],slot:index}
 // A missed day moves the next session forward once. Never stack two sessions.
 const last=timeline(h).find(w=>w.day>=start&&w.day<=today&&w.day<k&&!w.partial&&w.id!==4&&w.items.some(m=>recordSets(m).length))
 const from=last?moveDay(last.day,1):start
 if(from>k||moveDay(from,13)<today)return {id:sequence[index],slot:index,returning:from<=k}
 let due=from
 for(let n=0;n<7&&!days.includes(dow(due));n++)due=moveDay(due,1)
 let slot=last?.adaptive&&last.planStart===start&&Number.isInteger(last.slot)?(last.slot+1)%days.length:days.indexOf(dow(due))
 const missed=due<today
 // Project upcoming scheduled days without assuming the user missed them.
 if(k>today){
  const span=Math.round((Date.parse(k)-Date.parse(today))/86400000)
  slot+=Math.floor(span/7)*days.length
  for(let n=0;n<span%7;n++){
   const date=moveDay(today,n)
   if(days.includes(dow(date))&&!Object.hasOwn(db.choices,date)&&!gym().oneDay[date])slot++
  }
  slot%=days.length
 }
 return {id:sequence[slot],slot,missed,from:due}
}
function adaptiveWorkout(k,p=db.p,history=db.h){
 const slot=adaptiveSlot(p,k,history)
 if(!slot){
  const easy=build(4,p,history)
  while(easy.items.length>1&&estimatedSeconds(easy.items)>(p.minutes||30)*60)easy.items.pop()
  return easy
 }
 const h=history.filter(w=>w.day<k&&w.day<=today),stats=muscleSummary(h,k)
 const gear=equipmentFor(p),minutes=p.minutes||30,place=p.place||'Home'
 const strength=p.goal==='Strength',stamina=p.goal==='Stamina'
 const focus=[
  ['squat','press','pull','hinge','trunk','calves'],
  ['pull','press','shoulder','arms','trunk'],
  ['squat','hinge','calves','trunk'],
  ['cardio','trunk','squat','pull','press']
 ][slot.id].slice()
 if(stamina&&!focus.includes('cardio'))focus.unshift('cardio')
 if(!strength&&!focus.includes('cardio')&&slot.id!==1)focus.push('cardio')
 const aim=[['Full body','Upper body','Lower body','Core & cardio'][slot.id],slot.id===3?'':strength?'strength':stamina?'endurance':'balance']
 const result={adaptive:true,planStart:p.startDay||today,slot:slot.slot,id:slot.id,title:aim.join(' ').trim(),items:[],place,minutes}
 const note=[];if(p.avoid?.length)note.push('Saved exercise exclusions applied.')
 if(slot.missed)note.push('Moved the missed '+short(slot.from)+' session forward without adding extra sets.')
 if(slot.returning)note.push('Starting again after a break with fewer sets.')
 const weightFor=id=>Math.max(...anatomy[id].map(z=>stats[z]?.load||0))
 const weekFor=id=>Math.max(...anatomy[id].map(z=>stats[z]?.sets||0))
 const next=movementPool.filter(([id,group,need,level=0])=>
   !p.avoid?.includes(id)&&(!need||gear.includes(need))&&level<=p.difficulty&&exercises[id])
 const candidates=next.map(([id,group,need,level=0,seed],index)=>{
  const replacement=next.find(t=>t[0]===p.swaps?.[id]&&t[1]===group)
  if(replacement)[id,group,need,level,seed]=replacement
  const load=weightFor(id),week=weekFor(id)
  const bias=place==='Calisthenics'?+(need==='bar')*4:place==='Mixed'?(slot.slot%2?+!need:+!!need)*2:place==='Gym'?+['machine','cable'].includes(need)*2:0
  const score=(replacement?8:0)+bias+(need?2:0)+level*.68-load*1.5-week*.11+((index*5+slot.slot*7)%11)*.05
  return {id,group,load,score,seed}
 }).sort((a,b)=>b.score-a.score)
 const used=new Set(),delayed=new Set(),skipped=new Set()
 const add=choice=>{
  const {id,load,seed}=choice
  if(used.has(id))return false
  const timed=exercises[id][4],raw=seed||exercises[id][2]
  const multiplier=timed?(stamina?1.25:1):seed?1:strength ? .85 : stamina ? 1.15 : 1
  const target=Math.max(1,Math.round(raw*[.75,1,1.2][p.difficulty]*multiplier))
  const sets=slot.returning||load>=1.8?1:p.sets
  const item=adaptTarget({id,target,sets,done:[],rest:gym().rest,kg:0},h)
  if(load>=1.8||slot.returning){
   item.target=Math.min(item.target,target)
   item.reason=slot.returning?'One set to ease back into training.':'One set because of recent work in this area.'
   item.recoveryLimited=true
  }
  if(!item.reason){
   const primary=anatomy[id][0],n=stats[primary]?.sets||0
   item.reason=primary+' · '+(n?n+' working sets in the last seven days.':'No working sets in the last seven days.')
  }
  while(item.sets>0&&estimatedSeconds([...result.items,item])>minutes*60)item.sets--
  if(!item.sets)return false
  if(item.sets<sets){item.timeLimited=true;item.reason+=' Fewer sets to fit your time.'}
  result.items.push(item);used.add(id)
  return true
 }
 // Prefer unworked areas, then allow moderate load at reduced volume.
 for(const group of focus){
  const options=candidates.filter(c=>c.group===group)
  if(!options.length)continue
  const fresh=options.find(c=>c.load<3)
  if(!fresh){for(const z of anatomy[options[0].id])if(stats[z]?.load>=3)skipped.add(z);continue}
  if(fresh.load>=1.8){delayed.add(fresh);continue}
  if(!add(fresh))break
 }
 for(const c of delayed)add(c)
 if(result.items.length<2){
  for(const c of candidates)if(c.load<1.8&&!result.items.some(m=>anatomy[m.id][0]===anatomy[c.id][0])){
   add(c);if(result.items.length>=2)break
  }
 }
 if(result.items.length&&skipped.size&&(!result.items.some(m=>focus.slice(0,2).includes(movementPool.find(t=>t[0]===m.id)?.[1]))))result.title='Alternative session'
 if(skipped.size)note.push('High recent load in '+[...skipped].join(', ')+'. Those groups get a break.')
 if(!result.items.length){
  const rest=build(4,p,h)
  return {...rest,adaptive:true,minutes,place,recoveryAdjusted:true,items:rest.items.slice(0,1),planNote:'No suitable session fits your current limits and recent load. A short recovery session replaces it.'}
 }
 if(result.items.some(m=>m.recoveryLimited)&&!slot.returning)note.push('Reduced sets for muscles with moderate recent load.')
 if(result.items.some(m=>m.timeLimited))note.push('Trimmed sets to stay within your time limit.')
 result.planNote=note.join(' ')||'Selected for your training goal, equipment and recent muscle load.'
 return result
}
function planDetails(w){
 if(!w.adaptive)return ''
 const lines=w.items.map(m=>'<div><b>'+esc(exercises[m.id][0])+'</b><small>'+esc(m.reason||'Easy recovery')+'</small></div>').join('')
 return '<details class="sessionStats planNotes"><summary>Why this session?</summary><p>'+esc(w.place)+' · '+w.minutes+' min available</p><small>'+esc(w.planNote)+'</small>'+lines+B('settings','Edit training preferences','text')+'</details>'
}
function programWeek(){
 const rows=Array.from({length:7},(_,i)=>{
  const k=moveDay(today,i),w=i===0&&db.active?db.active:planFor(k)
  return B('date:'+k,'<span class="grow"><small>'+esc(i===0?'Today':pretty(k))+'</small><b>'+esc(w.title)+'</b></span><span>'+duration(w)+' min</span>'+icon('chevron'),'row')
 }).join('')
 openBox('Next seven days','<small>Sessions update after each workout and check-in. Times include rest between sets. Custom routines and scheduled overrides take priority.</small>'+rows+secondary('settings','Training preferences'))
}


// On-demand report. Recompute after a history edit without storing a second copy.
function trainingReview(){
 const stats=muscleSummary(db.h,today)
 const ids=[...new Set(timeline(db.h).filter(w=>w.day<=today&&w.day>=moveDay(today,-42)).flatMap(w=>w.items.map(m=>m.id)))]
 const rows=[]
 const eligible=eligibleWork(db.h)
 for(const id of ids){
  const recent=progressionRecords(id,eligible,true)
  if(!recent.length)continue
  const {plateau,ready,missed}=performanceTrend(recent)
  const count=recent.filter(x=>x.success).length
  const status=plateau?'Possible plateau':missed?'Two difficult sessions':ready?'Two targets met':recent.length===1?'First result':'Building consistency'
  rows.push({plateau,markup:B('measure:'+id+':0','<span class="grow"><b>'+esc(exercises[id][0])+'</b><small>'+status+' · '+count+' of '+recent.length+' targets met</small></span>'+icon('chevron'),'row')})
 }
 const groups=zones.map(k=>'<div class="loadSummary"><b>'+k+'</b><span>'+stats[k].sets+' sets</span><small>'+estimatedRest(stats[k])+'</small></div>').join('')
 openBox('Training review','<h3>Exercise trends</h3><small>Up to six comparable training days per exercise. A possible plateau means at most two targets met in five or six comparable sessions. Tap an exercise to see your log.</small>'+
  (rows.sort((a,b)=>Number(b.plateau)-Number(a.plateau)).map(r=>r.markup).join('')||'<p>Your first completed working sets will appear here.</p>')+
  '<h3>Muscle load</h3><small>Sets cover the last seven days. Load is an estimate from logged sets, effort and elapsed time. Your daily check-in helps adjust the next session.</small>'+groups+
  secondary('weekAhead','Next seven days','cal'))
}
function syncGearOptions(){
 const place=$('trainPlace')?.value
 if(!place)return
 for(const gear of Object.keys(trainingGear)){
  const box=$('kit_'+gear)
  if(!box)continue
  box.disabled=!equipmentFor({place,gear:[gear]}).length
  if(box.disabled)box.checked=false
 }
}
document.addEventListener('change',e=>{if(e.target.id==='trainPlace')syncGearOptions()})

