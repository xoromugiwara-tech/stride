// Run inside the same restricted test context as the app.
assert.equal(catalogue.length,897)
assert.equal(Object.keys(exercises).length,914)
assert.equal(readBackup(JSON.stringify(defaults())).p.goal,'Balance')
assert.equal(readBackup(JSON.stringify(db)).h.length,1)
assert.throws(()=>readBackup('{"bad":true}'))
assert.equal(plateSplit(60,20,[20,10,5]).total,60)
assert.equal(plateSplit(65,20,[20,10,5]).total,60)
assert.equal(plateSplit(5,20,[5]),null)
assert.equal(plateSplit(44,20,[10,6,6]).plates.length,2)
assert.equal(epley({kg:60,reps:10}),80)
assert.equal(metric('push','Reps')[0][1],12)
assert.equal(muscleSummary(db.h,today).Chest.sets,2)
assert.equal(estimatedRest({last:null}),'No logs')
for(let m of ['Today','Volume','Gaps','Load']){click('Today');click('map:'+m);assert.match(app.innerHTML,/Muscle map/)}
click('zone:Chest');assert.match(app.innerHTML,/Find exercises/)
click('library');$('lookup').value='barbell';$('area').value='Chest';$('gear').value='All';listMoves();assert.match($('matches').innerHTML,/Bench Press/)
click('close')
click('Training');click('template:3');click('loadTemplate:3')
assert.equal(gym().routines.length,2)
assert.equal(gym().routines[0].items[0].sets,5)
let [r1,r2]=gym().routines
gym().mode='Rotation';gym().rotation=[r1.key,r2.key];assert.equal(assigned(today),r1.key)
gym().mode='Weekly';gym().schedule[dow(today)]=r2.key;assert.equal(planFor(today).title,'Five B')
gym().oneDay[today]=r1.key;assert.equal(planFor(today).title,'Five A')
gym().oneDay={};gym().mode='Rotation'
click('create');$('routineName').value='Superset';click('addDraft');click('pick:push');click('pick:squat');click('backPicker')
draft.items[1].pair=true;$('routineName').value='Superset';click('saveDraft')
assert.equal(gym().routines.length,3);click('launch:2')
$('reps').value=8;$('weight').value=0;$('effort').value=7;$('setType').value='Work'
click('log');assert.equal(db.active.index,1);assert.equal(db.active.rest,0)
click('log');assert.equal(db.active.index,0);assert.ok(db.active.rest>0)
click('skip');click('log');click('log');click('finish')
assert.equal(db.h[0].title,'Superset');assert.equal(gym().pointer,0)
click('close');click('begin')
for(let m of db.active.items)m.done=Array.from({length:5},()=>({reps:5,kg:30,type:'Work'}))
click('finish');assert.equal(gym().pointer,1);assert.equal(tonnage(db.h[0]),2250)
assert.equal(tonnage({items:[{done:[{type:'Warm-up',reps:8,kg:20},{reps:5,kg:40}]}]}),200)
let config={...r1.items[0],method:'Linear'}
assert.equal(prescribe(config).kg,32.5)
assert.equal(prescribe(config,true).kg,26)
assert.equal(prescribe({...config,method:'Double'}).target,6)
db.h[0].items[0].done[0].reps=3;assert.equal(prescribe(config).kg,30)
click('history:0');click('editLog:0:0');for(let i=0;i<5;i++){$('correctRep'+i).value=6;$('correctKg'+i).value=35}
click('correct:0:0');assert.equal(metric('c65','Weight').at(-1)[1],35)
click('weigh');$('weighDate').value=today;$('weighKg').value=65;click('saveWeight')
assert.equal(gym().weights[0][1],65)
assert.match(chart([[today,65]],'kg'),/65 kg/)
assert.match(exportRows(),/Barbell Squat/)
let strong='Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps,Distance,Seconds,Notes,Workout Notes,RPE\n2022-08-11 13:00:00,"Power, A",30m,Barbell Squat,W,20,10,0,0,,,7\n2022-08-11 13:00:00,"Power, A",30m,Barbell Squat,1,50,5,0,0,,,8'
csvPreview=parseSessions(strong);assert.equal(csvPreview.fresh.length,1);assert.equal(tonnage(csvPreview.fresh[0]),250)
confirmCsv();assert.equal(parseSessions(strong).fresh.length,0)
assert.equal(parseSessions('Date,Exercise,Category,Weight,Weight Unit,Reps,Distance,Distance Unit,Time,Comment\n2023-02-01,Curl,Arms,10,lb,5,,,0,').fresh[0].items[0].done[0].kg,4.54)
assert.equal(parseSessions('title,start_time,exercise_title,set_index,set_type,weight_kg,reps,distance_km,duration_seconds,rpe\nRun,14 Jan 2022 10:00,Run,1,normal,,,5,1200,6').fresh[0].items[0].done[0].km,5)
assert.ok(readBackup(JSON.stringify(db)).gym.routines.length)
click('Progress');assert.ok(!app.innerHTML.includes('undefined'));assert.ok(!app.innerHTML.includes('NaN'))
csvPreview=parseSessions("Date,Exercise,Reps,Weight\n2022-01-15,Unlisted Move,8,15")
confirmCsv();let importedKey=db.h.find(w=>w.day==='2022-01-15').items[0].id
let snapshot=readBackup(JSON.stringify(db));assert.equal(snapshot.gym.custom[importedKey][1],'Unclassified')
restoreCandidate=readBackup(JSON.stringify(defaults()));click('restoreNow');assert.ok(!exercises[importedKey])
restoreCandidate=snapshot;click('restoreNow');assert.ok(exercises[importedKey])
click('assign:2');assert.equal(planFor(today).id,2)
$('once').value=today;click('once:0');assert.equal(planFor(today).title,'Five A')
click('begin');$('reps').value=5;$('weight').value=10;click('log');click('end');click('partial')
assert.equal(db.h[0].xp,5);assert.equal(db.h[0].items.length,1)
let logged=db.h.length;click('history:0');click('deleteHistory:0');assert.equal(db.h.length,logged);click('removeHistory:0');assert.equal(db.h.length,logged-1)
assert.equal(readBackup(JSON.stringify(db)).h.length,logged-1)
console.log('Spatial tests passed • catalogue, training, calendar, analytics, restore, CSV and plate math')

// Atlas integration and scripted motion in a deterministic rendering harness
click('Today');click('map:Today')
assert.match(app.innerHTML,/data-model="Body"/)
click('aspect:Both');assert.match(app.innerHTML,/viewBox="0 0 1254 1254"/)
click('aspect:3D')
{
 const sand=makeSand(90,55),sandStart=sand.grid.join('')
 for(let i=0;i<60;i++)sand.step(1)
 assert.ok(sand.grains.length>0&&sand.grid.join('')!==sandStart)
 assert.ok(sand.grains.every(p=>Number.isFinite(p.x+p.y+p.vx+p.vy)))
 assert.ok(hazeField(60,40).some((v,i)=>i%4===3&&v>10))
 assert.ok(film(0)===0&&film(.5)<film(2)&&film(100)<=255)
 const heroPixels=new Uint8ClampedArray(40000),weightPixels=new Uint8ClampedArray(40000)
 drawSculpt('Today',100,100,0,0,{Chest:'#ff600b'},heroPixels)
 drawWeight(100,100,weightPixels)
 assert.ok(heroPixels.every((v,i)=>v===weightPixels[i]),'Today hero must render the original dumbbell')
 const seen=new Set()
 for(let a of [0,1.4,Math.PI,-1.4]){
 let img=new Uint8ClampedArray(180*260*4)
 const hit=drawSculpt('Body',180,260,a,0,{Chest:'#ff6600'},img)
 for(let id of hit)seen.add(sculptNames[id])
 assert.ok(hit.filter(x=>x).length>2600)
 }
 assert.ok(studioMaps.env[0].some(x=>x>1))
 for(const map of Object.values(studioMaps.surface))assert.ok(map.every(Number.isFinite)&&map.some(v=>v!==map[0]))
 for(let z of [...zones,...Object.keys(muscleParts)])assert.ok(seen.has(z),z+" should be selectable")
 for(const h of [368,820]){const w=Math.round(.7*h),img=new Uint8ClampedArray(w*h*4);const hit=drawSculpt("Body",w,h,0,0,{},img);assert.ok(hit.some(i=>sculptNames[i]==="Chest"));assert.ok(hit.some(i=>sculptNames[i]==="Quads"))}
 for(let k of ['Training','Fuel','Progress','Today','Active'])assert.ok(drawSculpt(k,100,100,.37,-.48,{},new Uint8ClampedArray(40000)).some(Boolean))
}
for (const z of zones){
 assert.ok(app.innerHTML.includes('data-do="zone:'+z+'"'))
 click('zone:'+z);assert.equal(selectedZone,z);assert.match(app.innerHTML,/Find exercises/)
 click('zone:'+z);assert.equal(selectedZone,'')
}
click('expandMap');assert.ok(modal.open)
for(const side of ['Back','Front','Both']){click('aspect:'+side);assert.ok(modal.innerHTML.includes('scope '+side))}
click('map:Volume');click('zone:Arms');assert.match(modal.innerHTML,/working sets in 7 days/)
click('close');click('map:Today')
assert.equal(new Set(Object.keys(frontPlate).concat(Object.keys(backPlate))).size,9)
assert.equal((app.innerHTML.match(/class="slot /g)||[]).length,7)
assert.match(app.innerHTML,/Sets per exercise/)
{
 const events=[],nodes=[],frames=[]
 let reduced=false
 function elem(){
 const node={style:{},textContent:'35',isConnected:true,append(){},setAttribute(){},remove(){this.isConnected=false},closest(){return null},querySelector(){return node},getBoundingClientRect(){return {top:24,left:22,width:32,height:32}},animate(kf,opt){let animation={kf,opt};events.push(animation);return animation}}
 return node
 }
 Object.assign(globalThis,{innerHeight:844,innerWidth:390,performance:{now:()=>0},matchMedia:()=>({matches:reduced}),requestAnimationFrame:fn=>frames.push(fn)})
 document.body={dataset:{},append:n=>nodes.push(n)};document.createElement=elem
 const fig=elem()
 head.querySelector=()=>fig
 app.querySelector=()=>fig;app.animate=fig.animate;app.querySelectorAll=selector=>selector.startsWith('[data-count]')?[fig]:[elem(),elem()]
 lastScreen='';animateScreen(null)
 assert.equal(nodes.length,0);assert.ok(events.some(e=>e.opt.duration===490));assert.ok(events.every(e=>e.opt.delay===0))
 assert.equal(fig.textContent,'35');frames.splice(0).forEach(fn=>fn(2100));assert.equal(fig.textContent,'35')
 events.filter(e=>e.onfinish).forEach(e=>e.onfinish());assert.ok(nodes.every(n=>!n.isConnected))
 events.length=0;animateScreen(null);assert.equal(events.length,0)
 innerWidth=1380;click('Training');assert.ok(events.some(e=>e.opt.duration===310));assert.equal(nodes.length,0)
 reduced=true;events.length=0;click('Progress');assert.equal(events.length,0)
 reduced=false;gym().motion=false;click('Today');assert.equal(events.length,0)
 gym().motion=true;click('begin');events.length=0;$('reps').value=8;$('weight').value=5;click('log')
 assert.deepEqual(events.map(e=>e.opt.duration),[285,190]);assert.equal(events[0].kf[1].scale,'1 1')
}
console.log('Passed front and back map, zoom, selection, launch, navigation, counter, set logging and reduced motion checks')
