// Run with node diary-browser.cjs packed.html chrome-path
const fs=require('fs'),cp=require('child_process'),os=require('os'),path=require('path')
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'stride-fuel-'))
const test=()=>{
try{
const must=(v,name)=>{if(!v)throw Error(name)}
const tap=key=>{
const button=(modal.open?modal:document).querySelector('[data-do="'+key+'"]')
must(button,key+' missing');button.click()
}
const check=name=>{must(document.documentElement.scrollWidth<=innerWidth+1,name+' overflow '+document.documentElement.scrollWidth+'/'+innerWidth+' '+[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,7).map(e=>e.tagName+'.'+e.className+' '+Math.round(e.getBoundingClientRect().right)).join(','));if(modal.open)must(modal.scrollWidth<=modal.clientWidth+1,name+' dialog overflow')}
const put=(id,v)=>{$(id).value=v;$(id).dispatchEvent(new Event('input',{bubbles:true}));$(id).dispatchEvent(new Event('change',{bubbles:true}))}
const art=name=>{const el=app.querySelector('[data-model='+name+']'),a=el.getContext('2d').getImageData(0,0,el.width,el.height).data
let orange=0,solid=0
for(let k=0;k<a.length;k+=4){if(a[k+3])solid++;if(a[k]>110&&a[k]>a[k+1]*1.4)orange++}
must(orange>150&&solid>a.length*.035,name+' missing pixels '+orange+' '+solid)}
closeBox();go('Today');welcome()
put('startsOn','0');must($('days').firstChild.dataset.do==='day:0','week start')
for(const i of [...editing.days])tap('day:'+i)
tap('savePlan');must(modal.open&&$('dayHint').textContent.includes('Select'),'empty days')
tap('day:'+dow(today));put('firstBudget',500);tap('savePlan');must(!modal.open&&db.f.budget===500,'setup save')
for(const theme of [true,false]){
 db.night=theme
 for(const key of ['Fuel','Training','Progress']){
  go(key);check(key)
  const title=app.querySelector('.page h1')
  must(title.clientHeight<parseFloat(getComputedStyle(title).fontSize)*1.3,key+' split title')
  art({Training:'Plate',Progress:'Medal',Fuel:'Bottle'}[key])
 }
}
go('Fuel');tap('diary:sip');must(db.diary.water[today]===250,'water saved')
tap('diary:sip');tap('diary:undoSip');must(db.diary.water[today]===250,'undo')
tap('diary:editSip');must($('fdW').value==='250','edit water')
put('fdW',800);tap('diary:setWater');closeBox()
must(db.diary.water[today]===800&&app.querySelector('.drinkDock b').textContent==='800 ml','water refresh')
put('mealQuery','peanut');tap('kind:Snacks');must($('results').querySelector('[data-do="recipe:2"]'),'missing peanut bowl')
tap('kind:All');must($('mealQuery').value==='peanut'&&mealQuery==='peanut','search reset')
put('mealQuery','not a real recipe');tap('clearMeals');must(!$('mealQuery').value&&mealType==='All','clear')
go('Today');tap('begin');check('workout')
must(clock(3742)==='1:02:22'&&clock(15)==='00:15'&&clock(-3)==='00:00','elapsed time')
const dial=app.querySelector('.setDial canvas')
must(dial&&dial.getBoundingClientRect().left>=app.querySelector('.setDial .bar').getBoundingClientRect().right-1,'watch layout')
art('Watch')
const oldMotion=gym().motion
gym().motion=true;paintWatch(dial,12)
const dialPixels=dial.toDataURL()
paintWatch(dial,40)
must(dial.displaySecond===40&&dialPixels!==dial.toDataURL(),'watch hand')
gym().motion=false;paintWatch(dial,10)
const still=dial.toDataURL()
paintWatch(dial,20);must(still===dial.toDataURL(),'stationary when reduced')
gym().motion=oldMotion
must($('reps'),'no reps')
const current=+$('reps').value
tap('stepEntry:reps:1');must(+$('reps').value===current+1,'increment')
put('reps',1);tap('stepEntry:reps:-1');must(+$('reps').value===1,'reps min')
put('reps',11);tap('stepEntry:weight:0.5');must(+$('weight').value===.5,'weight up')
tap('pause');tap('pause');must(+$('weight').value===.5&&+$('reps').value===11,'restore')
tap('log');must(db.active.items[0].done[0].kg===.5,'log');check('rest')
const deadline=db.active.rest,goal=db.active.items[0].sets
put('reps',14)
tap('changeSet:0');check('edit set')
put('adjustReps',0);tap('changeSetSave:0:0')
must(modal.open&&db.active.items[0].done[0].reps===11,'invalid edit')
put('adjustReps',12);put('adjustKg',2.5);put('adjustType','Warm-up')
tap('changeSetSave:0:0')
const changed=db.active.items[0]
must(changed.done[0].kg===2.5&&changed.done[0].reps===12&&changed.sets===goal+1&&workingGoal(changed)===goal&&recordSets(changed).length===0,'warm-up edit')
must(+$('reps').value===14&&db.active.rest===deadline,'correction kept pending set + rest')
tap('changeSet:0');put('adjustType','Work');tap('changeSetSave:0:0')
must(changed.sets===goal&&recordSets(changed).length===1&&!changed.done[0].extraWarmup,'corrected effort count')
tap('end');tap('discard');tap('close');must(db.active&&modal.open,'discard back')
tap('close');must(!modal.open&&db.active.items[0].done.length===1,'cancel discard')
tap('undo:0');must(!db.active.items[0].done.length,'undo set')
tap('quick');check('shortcuts');closeBox()

db.active=null;launch({id:5,title:'Core stability',items:[{id:'plank',target:45,sets:3,done:[],rest:60}]});
tap('interval:start')
const w=db.active,m=w.items[0]
must(m.intervalClock.duration===45&&$('reps').disabled,'start interval')
const base=m.intervalClock.start
w.elapsed=12;w.since=Date.now()
tap('pause');const fixed=intervalRemaining(w,m)
must(fixed>=32&&fixed<=34&&$('intervalState').textContent==='Paused','pause interval')
tap('end');tap('hold');must(!w.since&&tab==='Today','hold timer')
tap('resume');must($('holdClock')&&m.intervalClock.start===base,'resume interval')
tap('interval:stop');must(+$('reps').value>=11&&+$('reps').value<16,'apply elapsed')
put('reps',16);tap('interval:start');tap('interval:reset')
must(+$('reps').value===16&&!m.intervalClock,'reset time')
tap('interval:start');w.elapsed+=30;ticks()
must(!m.done.length&&!$('reps').disabled&&$('intervalState').textContent==='Time reached','finish timer without log')
tap('log');must(m.done.length===1&&m.done[0].reps===16&&!m.intervalClock,'timer log')
const rest=w.rest;tap('extend');must(w.rest===rest+15,'rest extend')
tap('skip');must(w.rest===0,'skip')
check('timed session');tap('interval:start');check('active countdown')
tap('interval:reset');tap('log');tap('skip');tap('log');tap('finish')
must(db.h[0].items[0].done.length===3&&db.h[0].xp===15,'timed finish')

closeBox();go('Today')
must(app.querySelector('.workname').textContent==='Core stability'&&app.querySelector('.logLink small').textContent.includes('16 sec'),'logged session details')
tap('history:0');check('review log');closeBox()
db.h[0].day=moveDay(today,-1);go('Today');tap('date:'+db.h[0].day)
must(app.querySelector('.logLink')&&app.querySelector('.workname').textContent==='Core stability','past day')
tap('date:'+today);must(app.querySelector('[data-do=begin]'),'return to today')
db.h=Array.from({length:13},(_,i)=>({id:0,title:'Upper body '+(i+1),day:moveDay(today,-2*i),xp:10,seconds:341,items:[{id:'push',sets:2,target:8,done:[{kg:0,reps:8},{kg:0,reps:10}]}]}));go('Progress');
check('history month')
must(app.querySelectorAll('.monthCells button').length>=28,'calendar')
const priorMonth=moveDay(today.slice(0,7)+'-01',-1).slice(0,7)
tap('browseMonth:'+priorMonth)
must(calendarMonth===priorMonth&&app.querySelector('.monthCells .calSlot').dataset.do.endsWith(priorMonth+'-01'),'calendar previous')
tap('browseMonth:'+today.slice(0,7))
tap('ondate:'+today);check('date popup');tap('history:0');check('date detail');closeBox()
must($('historyList').querySelectorAll('button.row').length===10,'history page')
tap('moreHistory');must($('historyList').querySelectorAll('button.row').length===13,'more')
put('historyFilter','body 12')
must($('historyList').querySelector('button.row').dataset.do==='history:11','filtered index')
tap('history:11');must(modal.textContent.includes('Upper body 12'),'wrong row');closeBox()
put('historyFilter','no matches')
tap('resetHistory');must($('historyFilter').value==='','clear records')
tap('yearGrid');check('year grid');closeBox()
must(muscleView==='Volume','Progress muscle view')
go('Fuel')
put('budget',800)
for(const servings of [1,3,12])for(const id of Object.keys(mealBase)){
 const amounts={}
 for(const dish of cookParts(+id,servings))for(const i of dish.amounts)amounts[i.id]=(amounts[i.id]||0)+i.n
 const expect=recipes[id][2]
 must(Object.keys(amounts).length===Object.keys(expect).length&&Object.keys(expect).every(k=>expect[k]*servings===amounts[k]),'wrong split '+id)
}
tap('cookFilter:30 min or less')
const shown=()=>[...$('results').querySelectorAll('.matchRow')].map(e=>Number(e.dataset.do.split(':')[1]))
must(shown().length&&shown().every(i=>recipes[i][1]+waitTime(i)<=30),'time failed')
tap('cookFilter:No soaking');must(shown().every(i=>!waitTime(i)),'soak')
tap('cookFilter:Any time')
const recipeID=shown()[0]
tap('recipe:'+recipeID);check('recipe')
tap('saveRecipe:'+recipeID);closeBox();tap('kind:Saved')
must(shown().length===1&&shown()[0]===recipeID,'favorite filter')
tap('recipe:'+recipeID);put('kitchenGroup','Lunch');tap('logmeal:'+recipeID)
must(db.meals[0].group==='Lunch'&&diary.rows(today).filter(x=>x.group==='Lunch').length===1,'log under lunch')
tap('diary:today');tap('diary:add:0');check('add')
tap('diary:pick:0');tap('diary:multiply:1');must(+$('fdQ').value===50,'half')
tap('diary:save');tap('diary:add:3')
must(modal.querySelector('.recentItem'),'missing recents')
modal.querySelector('.recentItem').click();check('recent')
must(+$('fdQ').value===50&&$('fdGroup').value==='Snacks','portion or meal changed')
tap('diary:save')
must(db.diary.entries.length===2&&db.diary.entries[0].group==='Breakfast','duplicate overwritten')
tap('diary:edit:0');tap('diary:delete')
must(db.diary.entries.length===1,'delete food')
tap('diary:undoEdit')
must(db.diary.entries[0].group==='Breakfast','restore removed food')
const pantryBefore=JSON.stringify(db.f.have),waterBefore=JSON.stringify(db.diary.water)
db.diary.entries.push(...db.diary.entries.map(e=>({...e,day:moveDay(today,-1),group:'Breakfast'})))
tap('diary:add:0');tap('diary:repeat');check('repeat')
must($('copyItems').querySelectorAll('input:checked').length===1,'duplicate serving unchecked')
const chooseCopy=$('copyItems').querySelector('input:checked')
chooseCopy.click()
must(modal.querySelector('[data-do="diary:applyCopy"]').disabled,'empty copy disabled')
chooseCopy.click();tap('diary:applyCopy')
must(db.diary.entries.length===5&&db.diary.entries.at(-1).q===50,'repeated meal')
tap('diary:undoEdit')
must(db.diary.entries.length===4&&JSON.stringify(db.f.have)===pantryBefore&&JSON.stringify(db.diary.water)===waterBefore,'undo copy without pantry changes')
db.diary.entries.length=2
tap('diary:week');tap('diary:prev')
must($('fdTrend')&&$('fdDate').value===moveDay(today,-1),'date keeps weekly tab')
tap('diary:next');tap('diary:home')
closeBox()
db.active=null;launch({id:5,title:'Timed backup',items:[{id:'plank',target:45,sets:3,done:[],rest:60}]})
tap('interval:start')
db.active.elapsed+=9
const data=portableBackup(),candidate=readBackup(data)
must(db.active.since&&!candidate.active.since&&candidate.active.elapsed>=9,'timer should pause only in backup')
must(restoreSummary(candidate).includes('3</b>Food entries'),'backup food count')
restoreCandidate=candidate
cookFilter='No soaking'
openBox('Restore backup?',restoreSummary(candidate));check('restore preview')
tap('restoreNow')
must(db.active&&!db.active.since&&cookFilter==='Any time','restored paused')
tap('resume')
must(intervalRemaining(db.active,db.active.items[0])<=36&&intervalRemaining(db.active,db.active.items[0])>32,'time restored')
tap('quick');tap('library');put('lookup','push ups')
must($('matches').querySelector('[data-do^="guide:"]')?.dataset.do==='guide:push','push search')
tap('pin:push');tap('favorites')
must($('matches').querySelectorAll('[data-do^="guide:"]').length===1,'filtered favourites')
tap('guide:push');check('movement')
const figure=$('poseDemo'),startShape=$('poseBody').innerHTML
if(figure.dataset.run==='true')tap('demoToggle')
put('poseSeek',50)
must(figure.dataset.phase==='0.5'&&startShape!==$('poseBody').innerHTML,'scrub')
tap('demoSpeed')
must(figure.dataset.speed==='0.5','slow mode')
tap('demoToggle');tap('demoToggle');tap('demoToggle')
must(figure.dataset.run==='true'&&figure.dataset.phase==='0.5','resume')
put('poseSeek',30)
must(figure.dataset.run==='false'&&figure.dataset.phase==='0.3','scrubbing pauses playback')
for(const id of Object.keys(poses)){
 for(let i=0;i<=20;i++){
  const t=i/20,svg=demoPose(id,t)
  must(!/undefined|NaN|Infinity/.test(svg),id+' shape')
  const joints=poseJoints(id,t)
  if(id==='push'){
   must(joints.arms[0][2].join()==='142,156'&&joints.legs[0][2].join()==='34,145','push contacts')
  }
  if(id==='squat')must(joints.legs[0][2].join()==='106,152','squat contact')
 }
}
tap('addFromGuide:push');tap('addFromGuide:push')
must(db.active.items.filter(m=>m.id==='push').length===1,'added once')
tap('libraryBack')
must($('lookup').value==='push ups'&&$('lookup').dataset.pins==='1','library retained')
tap('clearMoves');must($('lookup').value===''&&!$('lookup').dataset.pins,'clear')
check('library')
closeBox()
const dates=[moveDay(today,-2),moveDay(today,-1),today]
gym().weights=[[today,64.2],[dates[0],64.1],[dates[1],64.45]]
go('Progress')
const plot=app.querySelector('.trendCard'),seek=plot.querySelector('.trendSeek')
const coords=[...plot.querySelectorAll('[data-reading]')].map(dot=>+dot.getAttribute('cy'))
must(Math.max(...coords)-Math.min(...coords)<15,'weight scale')
seek.value=0;seek.dispatchEvent(new Event('input',{bubbles:true}))
must(plot.querySelector('.pointValue').textContent==='64.1 kg','chart start')
seek.value=1;seek.dispatchEvent(new Event('input',{bubbles:true}))
must(seek.getAttribute('aria-valuetext').includes('64.45 kg'),'chart a11y')
tap('weigh');check('weight')
must(+$('weighKg').value===64.2,'today')
put('weighDate',dates[1]);must(+$('weighKg').value===64.45,'past day')
put('weighDate',moveDay(today,-6));must($('weighKg').value==='','empty day')
tap('pickWeight:1');must(+$('weighKg').value===64.1&&$('weighDate').value===dates[0],'row selection')
put('weighKg',64.3);tap('saveWeight')
must(gym().weights.length===3&&gym().weights.find(r=>r[0]===dates[0])[1]===64.3,'update existing day')
tap('weigh');tap('removeWeight:0');tap('close')
must(gym().weights.length===3&&$('weighDate'),'cancel weight deletion')
tap('removeWeight:0');tap('confirmWeight:0');must(gym().weights.length===2,'confirm weight deletion')
check('weights after removal')
closeBox()
const sample=['push','squat','curl','plank','step','march','wall','row','push']
db.h=Array.from({length:34},(_,i)=>({day:moveDay(today,-i),title:'Strength',xp:45,seconds:300,items:sample.map(id=>({id,sets:1,done:[{kg:0,reps:i+2,type:'Work'}]}))}))
db.h[0].items.push({id:'bird',sets:1,done:[{kg:10,reps:2,type:'Warm-up'}]})
go('Progress')
must(movementRecords(db.h).length===8&&movementRecords(db.h)[0].sessions===34,'deduplicate within session')
must(app.querySelectorAll('[data-do^="trend:"]').length===5,'compact records')
tap('allTrends');put('trendFilter','push ups');check('filtered trends')
must([...$('matchedRecords').querySelectorAll('button')].map(b=>b.dataset.do).join(',')==='trend:push,trend:wall','trend search')
tap('trend:push');check('exercise trend')
must(+modal.querySelector('.trendSeek').max===29,'latest 30 points')
tap('panelBack')
must($('trendFilter').value==='push ups','filter retained on return')
tap('close');put('historyFilter','push ups')
must($('historyList').querySelector('[data-do^="history:"]'),'history normalized')
parent.document.title='PASS '+innerWidth+' setup / art / sip / find / log / undo / intervals / finish / history / calendar / recipe splits / portions / timer backup / search / favourites / add exercise'
}catch(err){parent.document.title='FAIL '+err.message+' '+(err.stack||'').slice(0,180)}
}
const dest=path.join(temp,'test.html')
const page=fs.readFileSync(process.argv[2],'utf8').replace('</body>',()=>'<script>('+test.toString()+')()</script></body>')
for(let width of [390,320,768,1366]){
 fs.writeFileSync(dest,'<!doctype html><title>Running</title><iframe width="'+width+'" height="810" srcdoc="'+page.replaceAll('&','&amp;').replaceAll('"','&quot;')+'"></iframe>')
 const a=cp.spawnSync(process.argv[3],['--headless','--disable-gpu','--no-first-run','--disable-background-networking','--user-data-dir='+path.join(temp,'user'+width),'--window-size='+width+',850','--dump-dom',require('url').pathToFileURL(dest).href],{encoding:'utf8',timeout:45000,maxBuffer:16000000})
 const title=a.stdout?.match(/<title>([^<]+)/)?.[1]
 console.log(a.status,a.signal,a.stdout?.length,title||a.error||a.stderr?.slice(-250))
 if(!title?.startsWith('PASS '+width+' ')){process.exitCode=1;break}
}
