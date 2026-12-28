const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const sw=fs.readFileSync('dist/sw.js','utf8')
for(let file of sw.matchAll(/['"](.\/[^'"]+)['"]/g))assert.ok(fs.existsSync('dist/'+file[1]),'Missing '+file[1])
const manifest=JSON.parse(fs.readFileSync('dist/app.webmanifest','utf8'))
for(let icon of manifest.icons)assert.ok(fs.existsSync('dist/'+icon.src))
let cache={},handlers={},els={}
const element=id=>els[id]??={innerHTML:'',open:false,close(){this.open=false},showModal(){this.open=true},reportValidity(){return true},style:{},value:"",scrollIntoView(){},querySelectorAll(){return []}}
let context={console,document:{getElementById:element,addEventListener:(key,cb)=>{let prev=handlers[key];handlers[key]=ev=>{prev?.(ev);cb(ev)}}},navigator:{},localStorage:{getItem:k=>cache[k],setItem:(k,v)=>cache[k]=v},scrollTo(){},setInterval(){},setTimeout(){},clearTimeout(){},structuredClone,assert,els,
click:code=>handlers.click({target:{closest:()=>({dataset:{do:code}})}})}
function load(){
 handlers={};let ctx=vm.createContext({...context})
 if(process.argv[2]){const packed=fs.readFileSync(process.argv[2],'utf8');const scripts=packed.split('<script>').slice(1).map(s=>s.split('</script>')[0]);assert.equal(scripts.length,22);for(let s of scripts)vm.runInContext(s,ctx)} else for(let n of ['food','model','basket','menus','catalog','gym','sculpt','atlas','studio','journal','actions','importer','cloud','kitchen','coaching','movement','diary','pulse','mobile','progression','navigation','app'])vm.runInContext(fs.readFileSync('dist/'+n+'.js','utf8'),ctx)
 return code=>vm.runInContext(code,ctx)
}

// A reload must preserve valid records and isolate damage from subsequent autosaves.
{
 const original={...cache},restore=()=>{for(const k of Object.keys(cache))delete cache[k];Object.assign(cache,original)}
 try{
  for(const raw of ['{bad JSON','{"p":{}}']){
   restore();delete cache['stride.recovery'];cache['stride.v1']=raw
   const boot=load()
   boot("assert.ok(app.innerHTML.includes('Export unreadable save'));save()")
   assert.equal(cache['stride.recovery'],raw)
   assert.deepEqual(JSON.parse(cache['stride.v1']).h,[])
  }
  cache['stride.v1']='second damaged copy';cache['stride.recovery']='original bytes'
  load()("assert.ok(writeBlocked);save();assert.ok(!storage)")
  assert.equal(cache['stride.v1'],'second damaged copy')
  assert.equal(cache['stride.recovery'],'original bytes')
  delete cache['stride.recovery'];delete cache['stride.v1']
  load()("db.p.name='Sample';initGym(db);save()")
  load()("assert.equal(db.p.name,'Sample');assert.equal(rescueRaw,null)")
 }finally{restore()}
 console.log('Offline recovery passed for damaged, repeated and valid storage')
}
for(const file of ['Barlow.ttf','pace.css','sprint.webp','meal.webp'])assert.ok(sw.includes('./'+file))

let run=load()
run(`
assert.match(app.innerHTML,/Workout overview/)
for(let i=1;i<=17;i++){assert.equal(level(threshold(i)).l,i);if(i>1)assert.equal(level(threshold(i)-1).l,i-1)}
assert.equal(level(37802).rank,'S');assert.equal(level(900).rank,'E')
for(let key of ['Today','Training','Fuel','Progress','settings','prices','avoid','pantry','view:2','custom']){click(key);click('close')}
click('Today');click('start:0');assert.equal(tab,'Active');click('finish');assert.equal(db.h.length,0)
$('reps').value='10';click('log');click('undo:0');click('log')
assert.equal(db.active.items[0].done.length,1)
click('pause');assert.equal(db.active.since,0);click('pause');click('Today')
`)
run=load()
run(`
assert.match(app.innerHTML,/Resume workout/);click('resume')
assert.equal(db.active.items[0].done.length,1)
for(let i=0;i<5;i++){click('jump:id:'+i);$('reps').value=12;for(let j=0;j<2;j++)click('log')}
click('finish');assert.equal(total(),50);assert.equal(db.h.length,1);assert.equal(tab,'Progress');assert.equal(streak(db.h,db.p,today),1)
assert.equal(streak([...db.h,...db.h],db.p,today),1)
click('close');click('history:0');click('close');click('Fuel')
assert.equal(foods.length,14)
assert.ok(foods.every(e=>e.offers.length===2&&e.offers.every(o=>o.price>0&&o.qty>0&&o.url.startsWith('https://'))))
let f=db.f;f.diet='Includes eggs'
let options=()=>mealOptions(f,foods),get=i=>options().find(m=>m.idx===i)
assert.equal(options().length,210);assert.equal(get(0).best.total,16600)
f.have={rice:70,tomato:100,paneer:95};assert.equal(get(0).best.total,7600)
f.have.paneer=100;assert.equal(get(0).best.total,0);f.budget=0;results();assert.match($('results').innerHTML,/Paneer rice bowl/)
f.edit.paneerBlinkit=40;f.have.paneer=0;assert.equal(get(0).best.total,4000)
f.have={peanuts:200};assert.equal(get(14).best.store,'Blinkit');f.serves=4;assert.equal(get(14).best.store,'BigBasket')
f.have={};f.diet='Vegan';f.exclude=['peanuts'];assert.ok(options().every(r=>r.items.every(x=>!['eggs','peanuts','milk','curd','paneer'].includes(x.key))))
f.diet='Includes eggs';f.exclude=[];f.serves=1;f.budget=500
for(let item of options().slice(0,20)){recipe(item.idx);assert.ok(!modal.innerHTML.includes('NaN'));assert.ok(!modal.innerHTML.includes('undefined'));assert.ok(item.protein>0)}
f.edit={};f.have={rice:70};let basket=groceryList(f,foods,[0,6]);assert.equal(basket[0].lines.find(v=>v.item.key==='rice').need,65)
assert.ok(threeMeals(f,foods).affordable.length);assert.equal(threeMeals(f,foods,true).affordable.length,0)
$('serves').value=1;$('budget').value=500;$('diet').value='Includes eggs';$('sort').value='Cost';click('bundle');click('savebundle');assert.equal(db.saved.length,3);click('saved');click('clearsaved');assert.equal(db.saved.length,0)
click('logmeal:1');assert.equal(db.meals.length,1);click('unmeal:0');assert.equal(db.meals.length,0)
for(let id=0;id<5;id++)for(let equipment of [false,true])for(let difficulty of [0,1,2]){let w=build(id,{...db.p,equipment,difficulty},[]);assert.ok(w.items.every(m=>m.target>0));assert.ok(earned(w)>0)}
`)
run(`
{
const before=structuredClone(db), ff=db.f
Object.assign(ff,{have:{rice:65,tomato:110,moong:80},diet:'Includes eggs',budget:500,serves:1,exclude:[],edit:{}})
for(const [sort,criterion] of [['Cost',r=>r.best.total],['Time',r=>r.time+waitTime(r.idx)],['Protein',r=>-r.protein]]){
 ff.sort=sort
 const a=mealOptions(ff,foods).map(criterion)
 assert.deepEqual(a,a.slice().sort((x,y)=>x-y))
}
ff.sort='Time'
assert.equal(waitTime(mealOptions(ff,foods).at(-1).idx),720)
assert.ok(mealOptions(ff,foods).findIndex(r=>r.idx===9)>mealOptions(ff,foods).findIndex(r=>r.idx===10))
for(const count of [1,2,5,12]){
 ff.serves=count
 for(const r of mealOptions(ff,foods)){
 const quotes=groceryList(ff,foods,[r.idx])
 assert.equal(quotes[0].total,r.best.total)
 for(const basket of quotes)for(const line of basket.lines){
 assert.ok(line.n*line.o.qty>=line.need)
 assert.ok((line.n-1)*line.o.qty<line.need)
 }
 }
}
ff.serves=3
$('consume').checked=true
mealLog(10);assert.equal(ff.have.moong,0);assert.equal(ff.have.tomato,50)
assert.doesNotThrow(()=>readBackup(JSON.stringify(db)))
undoMeal(0);assert.equal(ff.have.moong,80);assert.equal(ff.have.tomato,110)
mealLog(10);pantryReset({moong:45,tomato:50});undoMeal(0)
assert.equal(ff.have.moong,45);assert.equal(ff.have.tomato,110)
$('consume').checked=false;mealLog(10);undoMeal(0);assert.equal(ff.have.moong,45)
db.saved=[1,4,5];ff.budget=0;savedMeals();assert.match(modal.innerHTML,/over budget/)
shiftMeal(0,2);assert.equal(db.saved[2],1)
ff.diet='Vegan';savedMeals();assert.match(modal.innerHTML,/conflicts/)
ff.diet='Includes eggs';ff.serves=1;ff.budget=500
ff.have={rice:120,curd:180,moong:135,tomato:60}
assert.ok(threeMeals(ff,foods,true).affordable.some(r=>r.ids.includes(4)&&r.ids.includes(6)&&r.ids.includes(10)))
ff.have.rice--
assert.ok(!threeMeals(ff,foods,true).affordable.some(r=>r.ids.includes(4)&&r.ids.includes(6)&&r.ids.includes(10)))
mealQuery='chilla';results();assert.match($('results').innerHTML,/4 h soak/);assert.doesNotMatch($('results').innerHTML,/Paneer rice bowl/)
mealQuery='';mealType='Snacks';results();assert.match($('results').innerHTML,/Banana peanut bites/);assert.doesNotMatch($('results').innerHTML,/Paneer rice bowl/)
mealType='All';quickMenu('Fuel');assert.match(modal.innerHTML,/quickQuery/)
for(const k of ['Today','Training','Progress'])quickMenu(k)
ff.edit.riceBlinkit=-1
assert.throws(()=>readBackup(JSON.stringify(db)))
db=before;closeBox();save();render()
console.log('Passed sorting, soaking, deductions, manual edits, saved plans, searches, shortcuts, shared quantities and pack rounding')
}

`)
run(fs.readFileSync('priority-tests.js','utf8'))
run(fs.readFileSync('spatial-tests.js','utf8'))
console.log('Passed workout, saved session, history, progression, pantry, store, serving, recipe and dietary checks')

load()(fs.readFileSync('diary-tests.js','utf8'))
load()(fs.readFileSync('pulse-tests.js','utf8'))
load()(fs.readFileSync('training-tests.js','utf8'))
load()(fs.readFileSync('nutrition-tests.js','utf8'))
load()(fs.readFileSync('mobile-tests.js','utf8'))
load()(fs.readFileSync('coach-tests.js','utf8'))
load()(fs.readFileSync('progression-tests.js','utf8'))
load()(fs.readFileSync('audit-tests.js','utf8'))
async function checkLocalAI(){
 const run=load()
 await run(`(async()=>{
 db=defaults();initGym(db);go('Today')
 pulse.handle('menu');$('allCap').value='2000'
 await pulse.handle('smart');assert.match($('planStatus').textContent,/unavailable/)
 globalThis.LanguageModel={availability:async()=>'available',create:async()=>({prompt:async()=>JSON.stringify([1,4,7,9999]),destroy(){}})}
 await pulse.handle('smart');assert.equal(db.pulse.menu.ids.length,4);assert.ok(db.pulse.menu.ids.every(i=>i<210))
 const before=JSON.stringify(db.pulse.menu)
 LanguageModel.create=async()=>({prompt:async()=>'invalid'})
 await pulse.handle('smart');assert.equal(JSON.stringify(db.pulse.menu),before)
   mobile.handle('chat')
   $('askStride').value='Summarize my log'
   LanguageModel.availability=async()=>'unavailable'
   await mobile.handle('model');assert.match(modal.innerHTML,/No usable local model/)
   mobile.reset();LanguageModel.availability=async()=>'available'
   LanguageModel.create=async()=>({prompt:async()=>JSON.stringify({topic:'review'})})
   await mobile.handle('model');assert.match(modal.innerHTML,/coachWeek/)
   mobile.reset();$('askStride').value='Exclude peanuts'
   LanguageModel.create=async()=>({prompt:async()=>JSON.stringify({topic:'apply'})})
   await mobile.handle('model');assert.match(modal.innerHTML,/No usable local model/)
   assert.equal(db.f.exclude.length,0);assert.ok(!modal.innerHTML.includes('mobile:apply'))
   mobile.reset();LanguageModel.create=async()=>({prompt:async()=>JSON.stringify({topic:'workout'})})
   const inFlight=mobile.handle('model');await mobile.handle('stop');await inFlight
   assert.ok(!modal.innerHTML.includes('class="askReply"'))

 })()`)
 console.log('Simulated on-device model passed for missing, available and invalid responses')
}
// Run in sequence because the simulated screens share elements.
async function checkCloud(){
 let remote=null
 const ctx=vm.createContext({...context,AbortSignal,fetch:async(url,options)=>{
 const reply=x=>({ok:true,status:200,json:async()=>x})
 assert.ok(options.headers.apikey.startsWith('sb_publishable_'))
 if(url.includes('/auth/v1/token'))return reply({access_token:'session-test',user:{email:'test@example.invalid'}})
 assert.equal(options.headers.Authorization,'Bearer session-test')
 if(url.includes('logout'))return {ok:true,status:204}
 if(options.method==='GET')return reply(remote?[remote]:[])
 if(options.method==='PATCH'&&!url.endsWith('revision=eq.'+remote.revision))return reply([])
 remote={payload:JSON.parse(options.body).payload,revision:'r1',updated_at:new Date().toISOString()}
 return reply([remote])
 }})
 for(const name of ['food','model','basket','menus','catalog','gym','sculpt','atlas','studio','journal','actions','importer','cloud','kitchen','coaching','movement','diary','pulse','mobile','progression','navigation','app'])vm.runInContext(fs.readFileSync('dist/'+name+'.js','utf8'),ctx)
 await vm.runInContext(`(async()=>{
 db=defaults();initGym(db);db.p.name='Original'
 cloudBox();$('cloudEmail').value='test@example.invalid';$('cloudPassword').value='only a mock password'
 await cloudAction('login');assert.ok(cloudCopy);assert.ok(syncBase)
 await cloudAction('push');assert.equal(cloudCopy.payload.p.name,'Original')
 db.p.name='Different';await cloudAction('pull');assert.equal(db.p.name,'Original')
 await cloudAction('refresh')
 })()`,ctx)
 remote={...remote,revision:'r2'}
 await vm.runInContext(`(async()=>{
 db.p.name='Local';await cloudAction('push');assert.equal(cloudCopy,null)
 await cloudAction('refresh');assert.equal(cloudCopy.payload.p.name,'Original')
 await cloudAction('push');assert.equal(cloudCopy.payload.p.name,'Local')
 closeBox();assert.ok(syncBase);syncToggle();assert.equal(syncBase,null);db.p.name='Auto';await syncTick();assert.equal(cloudCopy.payload.p.name,'Local');db.p.name='Local';closeBox();syncToggle();assert.ok(syncBase);closeBox();db.p.name='Auto';await syncTick();assert.equal(cloudCopy.payload.p.name,'Auto');document.hidden=true;db.p.name='Away';await syncTick(true);assert.equal(cloudCopy.payload.p.name,'Away');document.hidden=false;navigator.onLine=false;db.p.name='Queued';await syncTick();assert.equal(cloudCopy.payload.p.name,'Away');navigator.onLine=true;await syncTick();assert.equal(cloudCopy.payload.p.name,'Queued');reviewCloud();assert.match(modal.innerHTML,/Compare changes/);closeBox();await cloudAction('logout');assert.equal(cloudSession,null);assert.equal(cloudCopy,null)
 })()`,ctx)
 assert.ok(!JSON.stringify(cache).includes('session-test'))
 console.log('Mock login, cloud save, restore, stale revision, update and sign-out passed')
}
checkLocalAI().then(checkCloud).catch(e=>{console.error(e);process.exitCode=1})

