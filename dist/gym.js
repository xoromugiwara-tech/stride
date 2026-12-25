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
 if(g.mode==='Rotation'&&g.rotation.length)return g.rotation[g.pointer%g.rotation.length]
 return g.schedule[dow(k)]||''
}
function targetFor(id){return {id,sets:db.p.sets,target:exercises[id][2],rest:gym().rest,method:'Hold',inc:2.5,kg:0,note:'',pair:false}}
function newRoutine(name='New routine'){return {key:uid(),title:name,items:[]}}
function previous(id){for(let w of db.h){let item=w.items.find(a=>a.id===id&&a.done.some(v=>v.type!=='Warm-up'));if(item)return {...item,day:w.day,done:item.done.filter(v=>v.type!=='Warm-up')}}}
function prescribe(t,light=false){
 const x=exercises[t.id],q=previous(t.id),last=q?.done.at(-1),kg=t.kg||last?.kg||0
 const item={...t,done:[],kg,reason:q?'Last logged '+short(q.day):'Planned target'}
 if(q&&t.method!=='Hold'){
  const good=q.done.length>=t.sets&&q.done.every(v=>v.reps>=q.target)
  item.target=q.target;item.kg=last.kg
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
function fromRoutine(r,light=false){return {id:6,source:r.key,title:r.title,items:r.items.map(m=>prescribe(m,light))}}
function scheduled(k){
 if(Object.hasOwn(db.choices,k))return build(chosen(k),db.p,db.h)
 let r=routine(assigned(k));if(r)return fromRoutine(r)
 if(assigned(k)==='rest'||(gym().mode==='Weekly'&&Object.keys(gym().schedule).length&&!assigned(k)))return build(4,db.p,db.h)
 return build(chosen(k),db.p,db.h)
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
 const target=Math.round((weight-bar)*100/2)
 if(target<0)return null
 const dp=new Map([[0,[]]])
 for(let p of sizes.sort((a,b)=>b-a)){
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
function chart(series,label){
 if(!series.length)return '<p class="space">No entries yet. Your next log will appear here.</p>'
 let a=series.slice(-30),vs=a.map(v=>v[1]),lo=Math.min(...vs),hi=Math.max(...vs),coords=a.map((p,i)=>[a.length===1?170:10+i/(a.length-1)*320,hi===lo?55:94-(p[1]-lo)/(hi-lo)*80])
 const points=coords.map(c=>c.join(',')).join(' ')
 return '<div class="between space"><strong class="stat">'+vs.at(-1)+' '+label+'</strong><small>Peak '+hi+' '+label+'</small></div><svg class="plot" viewBox="0 0 340 110" aria-label="Trend"><path d="M10 15H330M10 55H330M10 95H330" stroke="#2c25252b" stroke-dasharray="4 5"/><polygon points="'+coords[0][0]+',104 '+points+' '+coords.at(-1)[0]+',104" fill="#fa522319"/><polyline stroke="#e4471e" stroke-width="3" points="'+points+'" fill="none" stroke-linejoin="round"/>'+coords.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="3.8" fill="#8b361c"><title>'+short(a[i][0])+' · '+vs[i]+' '+label+'</title></circle>').join('')+'</svg><div class="between"><small>'+short(a[0][0])+'</small><small>'+short(a.at(-1)[0])+'</small></div>'
}

