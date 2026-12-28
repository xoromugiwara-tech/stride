// Run with node diary-browser.cjs packed.html chrome-path
const fs=require('fs'),cp=require('child_process'),os=require('os'),path=require('path')
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'stride-fuel-'))
const test=()=>{
 const result=[]
 try{
 const fire=k=>document.querySelector('[data-do="'+k+'"]').click()
 const check=label=>{
 const screen=document.getElementById('modal')
 if(!screen.open||screen.scrollWidth>screen.clientWidth+1)throw Error(label+' overflow '+screen.scrollWidth+'/'+screen.clientWidth)
 result.push(label)
 }
 closeBox();go('Today')
 const box=selector=>document.querySelector(selector).getBoundingClientRect()
 function fits(name){
 if(document.documentElement.scrollWidth>innerWidth+1)throw Error(name+' extends past viewport')
 }
 for(const screen of ['Today','Training','Fuel','Progress']){
 go(screen);fits(screen)
 if(screen==='Today'){
 if(box('.sheet').top>=box('.todaySupport').top||box('.launch .primary').bottom>innerHeight-70)throw Error('Workout CTA out of view')
 if(innerWidth<=760&&box('.roster').top>=box('.anatomy').top)throw Error('Workout order')
 const hero=document.querySelector('.sheet'),art=hero.querySelector('canvas[data-model=Today]')
 if(parseFloat(getComputedStyle(hero,':before').width)<document.documentElement.clientWidth-1)throw Error('Hero does not span screen')
 if(art.width<600||art.height!==art.width)throw Error('Hero render resolution')
 const model=document.querySelector('[data-model=Body]')
 if(model.height!==820)throw Error('Full model not loaded')
 model.redraw(true)
 if(model.height!==368)throw Error('Rotation preview')
const litPixels=el=>{const a=el.getContext('2d').getImageData(0,0,el.width,el.height).data
 let visible=0,lit=0
 for(let i=0;i<a.length;i+=4)if(a[i+3]>0){visible++;if(a[i]+a[i+1]+a[i+2]>90)lit++}
 if(visible<500||lit<visible*.75)throw Error('Invisible rotation preview '+lit+'/'+visible)
 }
 litPixels(model)
 
 model.redraw()
 litPixels(model)
 const artBox=document.querySelector('.air')
 if(!artBox||artBox.dataset.running!=='1')throw Error('No atmosphere')
 const pixels=()=>model.getContext('2d').getImageData(0,0,model.width,model.height).data.reduce((a,v,i)=>i%4===3?a+v:a,0)
 fire('orbit:reset')
 const full=pixels()
 fire('orbit:upper')
 const upper=pixels()
 fire('orbit:lower')
 if(upper===full||pixels()===upper||bodyFrame!=='lower')throw Error('Close-up rendering')
 fire('orbit:back')
 if(spinAngle!==Math.PI)throw Error('Back view')
 fire('orbit:reset')
 if(bodyFrame!=='full'||spinAngle!==0||pixels()!==full)throw Error('Reset')
 // A white map on a white card still has clickable regions. Test contrast mode and actual hit positions.
 const originalNight=db.night,originalMotion=gym().motion
 gym().motion=false
 for(const dark of [false,true]){
  db.night=dark;applyLook()
  for(const zoom of [false,true]){
   if(zoom)app.querySelector('[data-do="expandMap"]').click()
   const root=zoom?modal:app
   const select=k=>root.querySelector('button[data-do="'+k+'"]').click()
   for(const [side,x,y,target] of [['Front',280,282,'Chest'],['Back',896,333,'Back'],['Both',157,397,'Arms'],['Both',872,602,'Glutes']]){
    select('aspect:'+side)
    const stage=root.querySelector('.scope'),plate=stage.querySelector('.plate'),svg=plate.querySelector('svg')
    if(getComputedStyle(stage).mixBlendMode!=='normal'||!getComputedStyle(plate).backgroundImage.includes('url('))throw Error('Map visibility '+side)
    stage.scrollIntoView({block:'center',behavior:'instant'})
    const pt=new DOMPoint(x,y).matrixTransform(svg.getScreenCTM())
    const hit=document.elementFromPoint(pt.x,pt.y)
    if(hit?.closest('.region')?.dataset.do!=='zone:'+target)throw Error('Map hit '+side+' '+target+' '+hit?.tagName+' '+hit?.closest('.region')?.dataset.do)
    hit.dispatchEvent(new MouseEvent('click',{bubbles:true}))
    if(selectedZone!==target||!root.querySelector('.picked[data-do="zone:'+target+'"]'))throw Error('Muscle selection '+target)
    select('zone:'+target)
   }
   select('aspect:3D')
   if(zoom)select('close')
  }
 }
 db.night=originalNight;gym().motion=originalMotion;applyLook();scrollTo(0,0)
 result.push('front-back-both','muscle-taps','zoom-taps')
 result.push('hero','atmosphere','muscle-map','close-ups')
 document.querySelector('.sessionStats').open=true;fits('expanded stats')
 }
 if(screen==='Progress'&&box('.three').top>=box('.toolsProgress').top)throw Error('Progress order')
 if(screen==='Fuel'&&box('.fdTile').top>=box('.toolsFuel').top)throw Error('Diary order')
 }
 result.push('hierarchy')
 const keep=structuredClone(db)
 go('Training');fire('trainingReview');check('trends');fire('weekAhead');check('week')
 if(document.querySelectorAll('#modal [data-do^="date:"]').length!==7)throw Error('Program week')
 document.querySelector('#modal [data-do^="date:"]').click()
 if(tab!=='Today'||document.getElementById('modal').open)throw Error('Day navigation')
 go('Training');fire('settings');check('preferences')
 editing.days=[0,1,2,3,4,5,6]
 document.getElementById('minutes').value='10'
 document.getElementById('trainPlace').value='Gym'
 document.getElementById('trainPlace').dispatchEvent(new Event('change',{bubbles:true}))
 if(document.getElementById('kit_machine').disabled)throw Error('Gear filter')
 document.getElementById('kit_machine').checked=true
 document.getElementById('kit_cable').checked=true
 document.getElementById('goal').value='Strength'
 fire('savePlan');go('Today')
 const session=planFor(today)
 if(!session.adaptive||db.p.place!=='Gym'||db.p.minutes!==10||duration(session)>10||!db.p.gear.includes('machine'))throw Error('Profile not applied')
 document.querySelector('.planNotes').open=true;fits('session notes')
 fire('begin')
 if(db.active?.title!==session.title)throw Error('Preview mismatch')
 fits('active workout')
 const planned=workingGoal(db.active.items[0])
 document.getElementById('setType').value='Warm-up'
 fire('log')
 if(db.active.items[0].done.length!==1||workingGoal(db.active.items[0])!==planned)throw Error('Warm-up counted')
 const snapshot=JSON.stringify(db.active)
 fire('Today');fire('settings')
 document.getElementById('minutes').value='45';fire('savePlan')
 if(JSON.stringify(db.active)!==snapshot)throw Error('Changed active session')
 db=keep;initGym(db);save();go('Today')
 result.push('profile','generated-plan','warm-up','resume')
 fire('Fuel');fire('diary:today');check('home')
 fire('diary:add:0');check('lookup')
 let searchBox=document.getElementById('fdSearch')
 searchBox.value='rice';searchBox.dispatchEvent(new Event('input',{bubbles:true}))
 document.querySelector('#fdHits button').click();check('portion')
 document.getElementById('fdQ').value='50';fire('diary:save')
 if(!modal.textContent.includes('182.5 kcal'))throw Error('Energy '+modal.innerText)
 fire('diary:drink');fire('diary:details');check('breakdown')
 fire('diary:source:3');check('source');fire('diary:details');fire('diary:week');check('week')
 fire('diary:targets');check('targets');fire('diary:home');fire('diary:add:2');fire('diary:new');check('custom')
 closeBox();fire('Today');fire('pulse:check');check('checkin')
 $('slHours').value='6';fire('pulse:save');if(pulse.status(today)!=='Light session')throw Error('Checkin failed')
 fire('Fuel');fire('pulse:menu');check('budget');$('allCap').value='2000';fire('pulse:build:7');check('meals')
 if(document.querySelectorAll('.dayPlan').length!==7)throw Error('Missing weekly plan '+modal.innerText)
 fire('pulse:swap:0');check('swap')
 fire('shop:open');check('grocery');$('shopStore').value='Instamart';$('shopQty').value='200';$('shopPrice').value='43';fire('shop:manual')
 if(!modal.innerText.includes('Entered manually'))throw Error('Price not selected')
 check('selected');fire('pulse:menu');check('basket')
 closeBox();fire('diary:today');fire('diary:add:1');fire('diary:fast');$('fdWords').value='2 rotis, 1 katori dal';fire('diary:review');check('review');fire('diary:batch')
 if(diary.rows(today).length!==3)throw Error('Mixed food log')
 fire('diary:add:1');fire('diary:remote');check('barcode')
 closeBox();teach('c0');fire('cue:c0:0');check('steps')
 closeBox();fire('Today');fire('mobile:chat');check('chat')
 $('askStride').value='What should I eat for ₹150?';fire('mobile:send');check('answer')
 if(!modal.textContent.includes('basket')&&!modal.textContent.includes('No matching dish'))throw Error('No useful answer '+modal.innerText)
 closeBox();fire('mobile:health');check('health');closeBox();fire('Progress');fire('mobile:privacy');check('privacy')
 closeBox();fire('Fuel');fire('pulse:menu');$('allCap').value='2000';document.querySelector('.planOptions').open=true;fire('pulse:personal:1');check('personal')
 if(modal.querySelectorAll('.dayPlan').length!==1)throw Error('No personal menu')
 {
  const backup=structuredClone(db)
  db=defaults();initGym(db);db.f.serves=2;closeBox();go('Fuel');fire('pulse:menu');$('allCap').value='15000';fire('pulse:build:30');check('month')
  if(db.pulse.menu?.ids.length!==120)throw Error('No full month '+$('planStatus').textContent)
  fire('pulse:page:1');check('nextweek');fire('pulse:page:0')
  fire('pulse:purchase');check('receipt');fire('pulse:bought')
  if(!db.pulse.purchases?.length)throw Error('Receipt '+$('buyError')?.textContent)
  fire('pulse:cook:0');check('cook');$('mealKept').value='1';fire('pulse:cooked');check('cooked')
  const stock=JSON.stringify(db.f.have)
  fire('pulse:eat:0');check('leftover')
  if(diary.rows(today).length!==2||JSON.stringify(db.f.have)!==stock)throw Error('Batch accounting')
  closeBox();mobile.reset();go('Today');fire('mobile:chat')
  const askCoach=t=>{$('askStride').value=t;fire('mobile:send')}
  fire('mobile:quick:0');check('review-card')
  if(!modal.querySelector('.coachWeek'))throw Error('Weekly totals missing')
  askCoach('Why lunch?');check('meal-reason')
  const originalLunch=db.pulse.menu.ids[1]
  askCoach('Swap it');check('swap-preview')
  if(db.pulse.menu.ids[1]!==originalLunch)throw Error('Changed before approval')
  fire('mobile:apply');check('confirmed')
  if(db.pulse.menu.ids[1]===originalLunch)throw Error('Swap failed')
  fire('mobile:undo');check('undo')
  if(db.pulse.menu.ids[1]!==originalLunch)throw Error('Undo failed')
  askCoach('Use 20 minute workouts');fire('mobile:apply');check('duration')
  if(db.p.minutes!==20)throw Error('Time preference missing')
  askCoach('Exclude peanuts');fire('mobile:cancel');check('cancel')
  if(db.f.exclude.includes('peanuts'))throw Error('Cancel failed')
  closeBox();go('Progress');fits('Progress');fire('mobile:review');check('week-entry')
  mobile.reset()
  closeBox();db=backup;initGym(db);save();go('Fuel')
 }
 {
  const old=structuredClone(db)
  closeBox();db=defaults();initGym(db);db.night=innerWidth===390;go('Today')
  fire('journey:0');check('quests');fire('journey:rest')
  if(journey.summarize().stars!==1)throw Error('Rest star missing')
  fire('journey:rest')
  const make=(id,n,kg=0)=>({id,target:n,sets:1,done:[{kg,reps:n,type:'Work'}]})
  const workout={id:0,title:'Strength',items:[make('push',8),make('row',10,12.5),make('plank',42)],day:moveDay(today,-1),seconds:670,xp:15}
  db.h=[workout];go('Progress');fits('progress hub')
  fire('journey:1');check('skills')
  for(let i=0;i<5;i++){fire('journey:1:'+i);check('path'+i);fire('journey:skill:'+(i*5+2));if(!modal.querySelector('.jrInfo').textContent.includes('Volume'))throw Error('Branch detail')}
  fire('journey:2');check('records')
  const index=journey.summarize().bests.findIndex(r=>r.id==='push')
  fire('journey:detail:'+index);check('best')
  $('jrTarget').value='10';fire('journey:goal:'+index);check('goal')
  closeBox();go('Today')
  db.active={...workout,items:[make('push',10)],since:Date.now(),elapsed:90,index:0,logDate:today,rest:0}
  finish();check('recap')
  if(!modal.textContent.includes('Goal reached'))throw Error('Missing personal milestone')
  fire('journey:2');check('updated');fire('journey:3');check('trends');fire('journey:scale:1');fire('journey:metric:2');fire('journey:bar:10');check('months')
  if(modal.querySelectorAll('.jrBar').length!==12)throw Error('Missing bar')
  fire('journey:0');fire('journey:badges');check('badges');fire('journey:pin:0')
  if(db.gym.journey.pin!==0)throw Error('Badge not saved')
  closeBox();db=old;initGym(db);save();go('Today')
 }
 {
  const backup=structuredClone(db)
  closeBox();db=defaults();db.setup=true;initGym(db);db.night=innerWidth===390;go('Today')
  const assertStep=(test,reason)=>{if(!test)throw Error(reason+' @'+panels.key+' depth '+panels.depth)}
  const button=code=>(modal.open?modal:document).querySelector('[data-do="'+code+'"]')
  const tap=code=>{const b=button(code);assertStep(b,'Button missing '+code);b.click()}
  const input=(id,value)=>{$(id).value=value;$(id).dispatchEvent(new Event('input',{bubbles:true}))}
  const back=()=>tap('panelBack')
  const helpColor=getComputedStyle(document.querySelector('header .helpQuestion')).color
  assertStep(helpColor==='rgb(255, 255, 255)','Low contrast help icon '+helpColor)
  tap('quick');tap('library');input('lookup','push');modal.scrollTop=170
  const scrolled=modal.scrollTop
  tap('guide:push');tap('trend:push');check('nested')
  assertStep(panels.depth===3,'Trend treated as guide')
  tap('close');assertStep(button('trend:push'),'Cross skipped guide')
  back();assertStep($('lookup')?.value==='push'&&Math.abs(modal.scrollTop-scrolled)<2,'List state not restored')
  back();assertStep($('quickQuery'),'Shortcuts lost')
  tap('close');assertStep(!modal.open&&panels.depth===0,'Root close')
  tap('settings');input('name','Still editing');$('motion').value='Off'
  tap('data');tap('importCsv');check('import-panel');back();back()
  assertStep($('name')?.value==='Still editing'&&$('motion').value==='Off','Profile draft lost')
  tap('help');check('guide-index')
  assertStep(Number($('manualSearch').dataset.lead)===3,'Wrong guide suggestion')
  input('manualSearch','superset');tap('help:read:9');check('article')
  modal.dispatchEvent(new Event('cancel',{cancelable:true}))
  assertStep($('manualSearch')?.value==='superset','Lost help query')
  tap('close');assertStep($('name')?.value==='Still editing','Help reset input');tap('close')
  tap('help');assertStep(manual.items.length===39,'Guide incomplete')
  $('manualFilter').value='1';$('manualFilter').dispatchEvent(new Event('change',{bubbles:true}))
  assertStep(!button('help:read:22')&&button('help:read:8'),'Category filter')
  input('manualSearch','no-such-term-987654');tap('help:clear')
  for(const item of manual.items){
   tap('help:read:'+item.id)
   assertStep(modal.querySelectorAll('.helpArticle li').length===item.steps.length&&modal.scrollWidth<=modal.clientWidth+1,'Article '+item.id)
   back()
  }
  tap('close');result.push('all-guides')
  tap('expandMap');tap('maphelp');back();assertStep(modal.querySelector('.anatomy canvas'),'Lost anatomy');tap('close')
  go('Training');tap('create');input('routineName','New program');tap('addDraft')
  tap('pick:push');back();check('draft')
  assertStep($('routineName')?.value==='New program'&&button('configure:0'),'Lost new exercise')
  tap('configure:0');input('aim','12');tap('help');back()
  assertStep($('aim').value==='12','Help reset target')
  tap('updateSlot');assertStep(panels.depth===0&&draft.items[0].target===12,'Stale configure form')
  tap('close');go('Fuel');tap('diary:today');tap('diary:add:1');input('fdSearch','rice')
  const pick=modal.querySelector('#fdHits button').dataset.do
  tap(pick);input('fdQ','123');tap('help');tap('help:read:23');back();back()
  assertStep($('fdQ').value==='123','Lost portion');tap('close')
  assertStep($('fdSearch')?.value==='rice','Lost food search');tap(pick);input('fdQ','123');tap('diary:save')
  assertStep(panels.depth===0&&diary.rows(today).length===1,'Diary form replay');tap('close')
  go('Progress');db.h=[{id:0,title:'Test',day:today,xp:5,seconds:40,items:[{id:'push',sets:1,target:8,done:[{kg:0,reps:8}]}]}]
  tap('journey:2');tap('journey:detail:0');input('jrTarget','20');tap('journey:goal:0');back()
  assertStep(modal.textContent.includes('Goal 20'),'New goal missing after back')
  tap('close');assertStep(!modal.open,'Ghost dialog')
  db=backup;initGym(db);save();go('Today')
  result.push('back','cross','drafts','diary-back','records-back')
 }
 {
 const old=structuredClone(db);closeBox();db=defaults();initGym(db);go('Today')
 const tap=k=>{const el=(modal.open?modal:document).querySelector('[data-do="'+k+'"]');if(!el)throw Error('Missing '+k);el.click()}
 tap('diary:today');tap('diary:drink');tap('close');if(!app.querySelector('.dailyPulse').textContent.includes('250 ml'))throw Error('Water stale')
 go('Training');tap('plates');$('totalKg').value='59.99';$('barKg').value='20';$('pairs').value='20, 10, 5';tap('math');if(!$('plateResult').textContent.includes('50 kg total'))throw Error('Plate limit '+$('plateResult').textContent);closeBox()
 db.h=[{id:0,title:'Test',day:today,xp:5,seconds:40,items:[{id:'push',sets:1,target:8,done:[{kg:0,reps:8}]}]}]
 go('Progress');tap('history:0');tap('deleteHistory:0');tap('history:0');if(db.h.length!==1)throw Error('Cancel delete');tap('deleteHistory:0');tap('removeHistory:0');if(db.h.length)throw Error('Delete failed');result.push('water-refresh','plate-limit','history-delete');db=old;initGym(db);save();go('Today')
 }
 {
 const old=structuredClone(db);closeBox();db=defaults();initGym(db);go('Today')
 const tap=k=>{const el=(modal.open?modal:app).querySelector('[data-do="'+k+'"]');if(!el)throw Error('Missing '+k);el.click()}
 db.h=[{title:exercises.push[0],day:today,xp:5,seconds:40,items:[{id:'push',sets:1,target:8,done:[{kg:0,reps:8}]}]}]
 go('Progress');tap('history:0');tap('editLog:0:0')
 check('same-title');tap('panelBack')
 if(!modal.querySelector('[data-do="deleteHistory:0"]'))throw Error('Back skipped history')
 closeBox();go('Today');start(0)
 const input=(id,value)=>{const el=$(id);el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}))}
 input('reps','47');input('weight','3.25');input('setType','Drop');input('effort','7')
 const verify=()=>{if($('reps').value!=='47'||$('weight').value!=='3.25'||$('setType').value!=='Drop'||$('effort').value!=='7')throw Error('Draft lost')}
 tap('pause');tap('pause');verify()
 tap('jump:'+db.active.items[1].id+':1');input('reps','14');tap('jump:'+db.active.items[0].id+':0');verify()
 tap('end');tap('hold')
 db=readBackup(localStorage.getItem('stride.v1'));initGym(db);go('Today');tap('resume');verify()
 const m=db.active.items[0]
 tap('log')
 if(m.done.length!==1||m.entryDraft||m.done[0].reps!==47||m.done[0].kg!==3.25||m.done[0].type!=='Drop'||m.done[0].effort!==7)throw Error('Logged set mismatch')
 tap('end');tap('partial')
 if(db.h.some(w=>w.items.some(m=>m.entryDraft)))throw Error('Draft in history')
 closeBox();go('Today');start(0)
 const oldMove=db.active.items[0];oldMove.sets=1;oldMove.done=[{type:'Warm-up',extraWarmup:true,kg:0,reps:3}]
 db=readBackup(JSON.stringify(db));initGym(db);initGym(db);go('Active')
 if(workingGoal(db.active.items[0])!==1||!$('reps'))throw Error('Invalid restored target')
 tap('undo:0');if(db.active.items[0].sets!==1)throw Error('Undo changed target')
 result.push('same-name-back','pause-restore','separate-drafts','resume-log','legacy-warmup')
 db=old;initGym(db);save();go('Today')
 }
 {
 closeBox();go('Fuel')
 if(!app.querySelector('.upcoming')?.textContent.includes('Coming soon'))throw Error('Fuel availability missing')
 for(const [route,blocked] of [['mobile:chat','[data-do="mobile:model"]'],['prices','[data-do="updateLocal"]'],['localPrices','#pinCode'],['coach','[data-do="explainPlan"]'],['shop:open','#shopLat'],['pulse:menu','[data-do="pulse:smart"]']]){
  closeBox();const [a,k]=route.split(':')
  if(a==='mobile')mobile.handle(k)
  else if(a==='pulse')pulse.handle(k)
  else if(a==='shop')compareShop.handle(k)
  else if(a==='prices')prices()
  else if(a==='localPrices')localPrices()
  else coach()
  if(!modal.querySelector('.upcoming')||modal.querySelector(blocked))throw Error('Availability '+route)
  check('release-'+route)
 }
 closeBox();go('Today');const screen=app.querySelector('.workname')
 if(!screen||screen.scrollWidth>screen.clientWidth+2)throw Error('Heading overflow')
 if(!document.querySelector('link[href="pace.css"]')&&!document.querySelector('style').textContent.includes('font-family:Barlow')&&!Array.from(document.querySelectorAll('style')).some(s=>s.textContent.includes('font-family:Barlow')))throw Error('Typography')
 result.push('type')
 }
 parent.document.title='PASS '+innerWidth+' '+result.join(' ')
 }catch(e){parent.document.title='FAIL '+result.join(' ')+' '+e.message}
}
const dest=path.join(temp,'test.html')
const page=fs.readFileSync(process.argv[2],'utf8').replace('</body>',()=>'<script>('+test.toString()+')()</script></body>')
for(let width of [320,360,390,768,1366]){
 fs.writeFileSync(dest,'<!doctype html><title>Running</title><iframe width="'+width+'" height="810" srcdoc="'+page.replaceAll('&','&amp;').replaceAll('"','&quot;')+'"></iframe>')
 const a=cp.spawnSync(process.argv[3],['--headless','--disable-gpu','--no-first-run','--disable-background-networking','--user-data-dir='+path.join(temp,'user'+width),'--window-size='+width+',850','--dump-dom',require('url').pathToFileURL(dest).href],{encoding:'utf8',timeout:45000,maxBuffer:16000000})
 const title=a.stdout?.match(/<title>([^<]+)/)?.[1]
 console.log(a.status,a.signal,a.stdout?.length,title||a.error||a.stderr?.slice(-250))
 if(!title?.startsWith('PASS '+width+' ')){process.exitCode=1;break}
}
