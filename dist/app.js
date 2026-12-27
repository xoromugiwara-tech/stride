const $=id=>document.getElementById(id),app=$('app'),modal=$('modal'),head=$('head')
const paths={
cloud:'M6 18a4.5 4.5 0 0 1-.4-9A7 7 0 0 1 19 10a4 4 0 0 1-1 8H6Z',
arrow:'M3 12h18M14 5l7 7-7 7',chevron:'M9 6l6 6-6 6',expand:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
logo:'M1 20 10 4h5L6 20z M9 20 18 4h5l-9 16z M17 20l5-9v9z',
Today:'M3 10 12 3l9 7v10H15v-7H9v7H3Z',
Training:'m6 5 13 13M3 8l5-5m8 18 5-5M2 5l3-3m14 20 3-3M5 10l5-5m4 14 5-5',
Fuel:'M3 12h18c-1 6-4 8-9 8s-8-2-9-8ZM9 20v1h6v-1M12 12c-1-5-3-7-8-7 0 4 2 6 6 7M12 12c0-6 3-9 9-9 0 5-3 8-9 9',
Progress:'M4 20v-6m5 6V9m6 11V5m5 15V2',
flame:'M12 2c1 7-6 7-6 13 0 4 3 7 7 7s7-3 7-8c0-2-1-5-3-7l-1 4c0-4-2-7-4-9ZM13 13c1 3-4 4-1 8 5-1 4-5 1-8Z',
clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
bolt:'M14 2 4 14h7l-1 8 10-13h-7z',play:'M6 3 21 12 6 21Z',check:'m4 12 5 5L20 6',plus:'M5 12h14M12 5v14',close:'M6 6l12 12M6 18 18 6',tune:'M3 7h5m4 0h9M3 17h9m4 0h5M8 4v6h4V4ZM12 14v6h4v-6Z',
person:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 1 1 16 0',
cal:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4',edit:'m15 5 4 4m-15 7L17 3l4 4L8 20l-5 1Z',swap:'M3 7h17l-4-4m5 14H4l4 4',
medal:'M18 9a6 6 0 1 1-12 0 6 6 0 1 1 12 0M8 14l-2 8 6-3 6 3-2-8',
info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v6m0-10v.4',more:'M5 12h.2M12 12h.2M19 12h.2',
target:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 12h.2',
run:'M17 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M4 11l4-4 5 1 4 5h4M13 8l-3 6 6 2-1 6M10 14l-4 5H2',
layers:'m12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5'}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['logo','play','bolt'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(k==='logo'?0:k==='more'?4:1.8)+'"><path d="'+paths[k]+'"/></svg>'}
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const B=(a,t,c='',label='')=>'<button type="button" class="'+c+'" data-do="'+a+'" '+(label?'aria-label="'+esc(label)+'"':'')+'>'+t+'</button>'
const btn=(a,t,k='')=>B(a,(k?icon(k):'')+t,'primary'),secondary=(a,t,k='')=>B(a,(k?icon(k):'')+t,'secondary')
const money=n=>'₹'+Number(n.toFixed(2)).toLocaleString('en-IN',{maximumFractionDigits:2})
const field=(id,t,v,min=0,max=99999,step=1)=>'<label class="field">'+t+'<input id="'+id+'" type="number" inputmode="'+(step===1?'numeric':'decimal')+'" required min="'+min+'" max="'+max+'" step="'+step+'" value="'+esc(v)+'"></label>'
const select=(id,t,arr,val)=>'<label class="field">'+t+'<select id="'+id+'">'+arr.map(x=>{let [v,l]=Array.isArray(x)?x:[x,x];return '<option value="'+esc(v)+'" '+(v==val?'selected':'')+'>'+l+'</option>'}).join('')+'</select></label>'
const defaults=()=>({night:true,p:{name:'',days:[1,3,5],difficulty:1,equipment:false,goal:'Balance',sets:2,swaps:{}},h:[],active:null,f:{have:{},edit:{},exclude:[],budget:150,serves:1,diet:'Vegetarian',sort:'Cost'},saved:[],choices:{},meals:[]})
let db=defaults(),storage=true,tab='Today',day=dateKey(),today=day,focus=0,editing,mealId,storeIdx,toastTimer
// Preserve a malformed original before allowing any new autosave.
let rescueRaw=null,writeBlocked=false
try{
 const raw=localStorage.getItem('stride.v1')
 rescueRaw=localStorage.getItem('stride.recovery')??null
 if(raw!=null){
  try{
   const saved=JSON.parse(raw)
   if(!saved?.p||!Array.isArray(saved.p.days)||!saved.f||!Array.isArray(saved.meals)||!Array.isArray(saved.saved)||!Array.isArray(saved.h)||!saved.choices)throw Error()
   for(const record of [...saved.h,...(saved.active?[saved.active]:[])]){
    if(!Array.isArray(record.items)||!record.items.every(m=>Array.isArray(m.done)&&(Object.hasOwn(exercises,m.id)||Object.hasOwn(saved.gym?.custom||{},m.id))))throw Error()
   }
   if(saved.active&&!saved.active.items[saved.active.index])throw Error()
   db=saved
  }catch{
   if(rescueRaw!=null&&rescueRaw!==raw)writeBlocked=true
   else{
    rescueRaw=raw
    try{localStorage.setItem('stride.recovery',raw);writeBlocked=localStorage.getItem('stride.recovery')!==raw}catch{writeBlocked=true}
   }
   storage=!writeBlocked
  }
 }
}catch{storage=false;writeBlocked=true}
function save(){
 if(writeBlocked){storage=false;return}
 try{localStorage.setItem('stride.v1',JSON.stringify(db));storage=true}
 catch{storage=false}
 if(storage)queueSync()
}
function recoveryMessage(){
 if(rescueRaw===null)return ''
 return '<aside class="recoveryNotice"><strong>Unreadable save found</strong><p>Stride kept the original data. Export it before restoring a known backup.</p>'+secondary('rescue','Export unreadable save')+B('data','Your data','text')+'</aside>'
}
function notice(s){pushToast(s)}
function openBox(t,html,key){panels.show(t,html,key)}
const closeBox=()=>panels.close()
const total=()=>db.h.reduce((n,w)=>n+w.xp,0)
function chosen(k){return db.choices[k]??nextPlan(db.p,k)}
function planFor(k){return pulse.adjust(scheduled(k),k)}
function pretty(k,opts={weekday:'long',day:'numeric',month:'long'}){return new Date(k+'T12:00:00').toLocaleDateString('en-IN',opts)}
const short=k=>pretty(k,{day:'numeric',month:'short'})
function caption(t,s,act=''){return '<div class="page between">'+sculpture(tab)+'<div><h1>'+t+'</h1><p>'+s+'</p></div>'+act+'</div>'}
function meter(a,b){return '<div class="bar"><i style="width:'+Math.min(100,100*a/b)+'%"></i></div>'}
function go(t){closeBox();tab=t;day=today=dateKey();render();scrollTo(0,0)}
function week(){
 let start=moveDay(today,-((dow(today)-gym().weekStart+7)%7))
 return '<div class="week">'+Array.from({length:7},(_,i)=>{let k=moveDay(start,i),trained=db.h.some(w=>w.day===k);return B('date:'+k,dayNames[dow(k)]+'<b>'+(trained?icon('check'):+k.slice(-2))+'</b>','day '+(k===day?'now':trained?'done':scheduled(k).id!==4?'train':''),pretty(k)+(trained?' complete':''))}).join('')+'</div>'
}
function weekly(){let s=moveDay(today,-((dow(today)-gym().weekStart+7)%7)),n=new Set(db.h.filter(w=>w.day>=s).map(w=>w.day)).size;return '<section class="card habit"><div class="between"><h2>This week</h2><span class="tag">'+n+' / '+db.p.days.length+' days</span></div>'+week()+'<div class="between space"><small>Training goal</small>'+B('settings',db.p.days.length+' days a week '+icon('edit'),'text')+'</div></section>'}
function moveRow(m,i,act='guide',trailing=''){
 let x=exercises[m.id];return B(act+':'+m.id+':'+i,'<span class="iconbox">'+icon(x[4]?'clock':x[5]?'Training':['squat','step','raise','march'].includes(m.id)?'run':['bridge','bird','dead'].includes(m.id)?'target':'layers')+'</span><span class="grow">'+esc(x[0])+'<small>'+esc(x[1])+'</small></span>'+(trailing||'<span class="muted">'+m.sets+' × '+m.target+(x[4]?' sec':' reps')+'</span>'+icon('info')),'row')
}
function mealCard(){return '<section class="fuelpic"><span class="kicker">'+icon('Fuel')+' Nutritionist</span><h2>Fuel your<br>training</h2>'+secondary('Fuel','Plan a meal')+'</section>'}
function duration(w){return Math.max(1,Math.ceil(estimatedSeconds(w.items)/60))}
function settings(){editing=structuredClone(db.p);openBox('Your plan',manual.entry()+'<label class="field">Display name<input id="name" maxlength="22" value="'+esc(editing.name)+'" placeholder="Your name"></label>'+select('goal','Training focus',['Balance','Strength','Stamina'],editing.goal)+select('ability','Experience',[[0,'Getting started'],[1,'Regular'],[2,'Experienced']],editing.difficulty)+select('sets','Maximum sets per exercise',[[1,'1 · Quick'],[2,'2 · Standard'],[3,'3 · Extended']],editing.sets)+trainingControls(editing)+'<div><h3>Training days</h3><div class="week" id="days"></div></div><small>Other days are for recovery. Rest days preserve your streak. Earn 5 XP per completed set when you finish a session. Default targets use up to six recent regular sessions, completed sets and effort.</small>'+field('defaultRest','Default rest · seconds',gym().rest,0,900)+select('effortMode','Effort tracking',['RPE','RIR','Off'],gym().effort)+'<small>RPE rates effort from 1 to 10. RIR records reps left, converted to RPE in history.</small>'+select('startsOn','Week starts on',[[1,'Monday'],[0,'Sunday']],gym().weekStart)+select('motion','Interface motion',['On','Off'],gym().motion?'On':'Off')+'<label class="flex"><input type="checkbox" id="defaultOnly">Clear schedule overrides and use adaptive training</label>'+btn('savePlan','Save plan')+B('data','Backups and CSV export','text')+B('swapsClear','Clear remembered swaps','text')+'<small>Stored in this browser on this device. Export a copy before clearing browser data. Changing the plan leaves your active session intact.</small>');daysUI();syncGearOptions()}
function daysUI(){$('days').innerHTML=[1,2,3,4,5,6,0].map(i=>B('day:'+i,'<b>'+dayNames[i]+'</b>','day '+(editing.days.includes(i)?'now':''))).join('')}
function custom(){openBox('Custom session','<p>Select your exercises. You can change the sets as you go.</p><div>'+Object.entries(exercises).filter(([k,x])=>!k.match(/^c[0-9]/)&&(!x[5]||db.p.equipment)).map(([k,x])=>'<label class="row"><input type="checkbox" name="moves" value="'+k+'">'+esc(x[0])+'</label>').join('')+'</div><div class="fixedbtn">'+btn('start:5','Start selected','play')+'</div>')}
function start(id){
 if(db.active){go('Active');return}
 let w
 if(id===5){let items=[...modal.querySelectorAll('input:checked')].map(c=>makeMove(c.value,db.p,db.h));if(!items.length){modal.querySelector('p').textContent='Choose at least one exercise to begin.';return}w={id,title:'Custom session',items}}
 else w=build(id,db.p,db.h)
 launch(w)
}
const secs=w=>w.elapsed+(w.since?Math.floor((Date.now()-w.since)/1000):0)
const clock=n=>[Math.floor(n/60),Math.floor(n%60)].map(x=>String(x).padStart(2,'0')).join(':')
function ticks(){
 if(!db.active||!$('timer'))return
 let w=db.active;$('timer').textContent=clock(secs(w));let remaining=w.rest-secs(w);if($('rest')){$('rest').hidden=remaining<=0;if(remaining>0)$('restTime').textContent=clock(remaining)}
}
function finish(){
 let w=db.active;if(!w||!w.items.length||!w.items.every(m=>m.done.length===m.sets&&recordSets(m).length))return
 for(const m of w.items)delete m.entryDraft
 let previous=journey.summarize(),before=level(total()),xp=earned(w);db.h.unshift({...w,day:w.logDate||dateKey(),seconds:w.manual?0:secs(w),xp});db.h=timeline(db.h);let g=gym();if(!w.partial&&!w.manual&&g.mode==='Rotation'&&g.rotation.length&&g.rotation[g.pointer%g.rotation.length]===w.source)g.pointer=(g.pointer+1)%g.rotation.length;db.active=null;save();let after=level(total());go('Progress')
 openBox('Session complete','<div class="center"><div class="badge" style="margin:auto">'+after.rank+'</div><h2 class="display">+'+xp+' XP</h2><p>'+(after.rank!==before.rank?'Promoted to rank '+after.rank:after.l>before.l?'Level up! Level '+after.l:'Level '+after.l+' · '+(after.next-after.left)+' XP to go')+'</p>'+meter(after.left,after.next)+'<p>'+esc(w.title)+' · '+clock(w.manual?0:secs(w))+'</p></div>'+journey.summary(previous,journey.summarize())+btn('Fuel','Plan a meal','Fuel')+B('close','See progress','text'))
}
let resultLimit=12;let fuelMode=db.f.pantryOnly?'Pantry only':'Budget',mealType='All',mealQuery=''
const units=(n,u)=>n+' '+(u==='pc'?(n===1?'piece':'pieces'):u)
function fuel(){
 let f=db.f
 return caption('Fuel','Plan meals with your pantry and budget.',B('prices','Prices '+icon('edit'),'secondary')) +diary.tile()+'<div class="grid fuelgrid"><div class="stack"><section class="card panel"><h2>Plan a meal</h2>'+(liveServices.ai?'':upcoming('AI nutritionist'))+'<div class="tabs">'+['Budget','Pantry only'].map(m=>B('mode:'+m,m,'chip '+(m===fuelMode?'sel':''))).join('')+'</div><div class="fields">'+(fuelMode==='Budget'?field('budget','Total budget (₹)',f.budget,0,100000,.01):'')+field('serves','Servings',f.serves,1,12)+'</div><div class="fields">'+select('diet','Diet',['Vegetarian','Vegan','Includes eggs'],f.diet)+select('sort','Prefer',[['Cost','Lower bill'],['Protein','More protein'],['Time','Less time']],f.sort)+'</div><div class="between"><h3>In your kitchen</h3>'+B('pantry','Edit pantry','text')+'</div><div class="tabs">'+(foods.filter(i=>f.have[i.key]>0).map(i=>B('pantry',i.name+' · '+units(f.have[i.key],i.unit),'chip')).join('')||'<small>Add quantities to use what you have first. Grains and pulses are weighed dry.</small>')+'</div>'+btn('search','Find meals','Fuel')+B('avoid',f.exclude.length?'Excluded foods ('+f.exclude.length+')':'Exclude ingredients','text')+secondary('bundle','Plan three meals','layers')+(db.saved.length?B('saved','View saved meals','text'):'')+'<small>Pantry staples like water, salt, oil and basic spices are assumed. Check labels for allergens. Protein is an estimate per serving.</small></section><section class="card"><h2>Meal log</h2>'+(db.meals.length?db.meals.slice(0,8).map((m,i)=>'<div class="row logrow"><div class="grow">'+recipes[m.idx][0]+'<small>'+short(m.day)+' · 1 serving'+(Object.keys(m.used||{}).length?' · pantry deducted':'')+'</small></div>'+B('unmeal:'+i,'Undo','text')+'</div>').join(''):'<small class="space">Meals you log will show up here.</small>')+'</section></div><div class="stack"><div class="finder"><input id="mealQuery" type="search" aria-label="Search meals and ingredients" placeholder="Search recipes or ingredients" value="'+esc(mealQuery)+'"><div class="tabs">'+['All','Meals','Snacks'].map(t=>B('kind:'+t,t,'chip '+(mealType===t?'sel':''))).join('')+'</div></div><div class="stack" id="results"></div></div></div>'
}
function results(){
 let f=db.f,query=mealQuery.trim().toLowerCase(),all=mealOptions(f,foods).filter(r=>(mealType==='All'||(mealType==='Snacks'?[14,17].includes(r.idx):![14,17].includes(r.idx)))&&(r.name+' '+r.items.map(x=>x.name+' '+x.key).join(' ')).toLowerCase().includes(query)),rs=all.filter(r=>r.best.total<=limitCents())
  $('results').innerHTML='<div class="fuelpic"><div class="kicker">'+icon('Fuel')+' <span class="decode">Kitchen picks</span></div><h2><span class="roll">'+rs.length+'</span> match'+(rs.length===1?'':'es')+'<br>'+(fuelMode==='Pantry only'?'in your pantry':'within '+money(f.budget))+'</h2></div><div><div class="between"><h2>Best matches</h2>'+B('prices','Compare prices','text')+'</div><small>Pantry amounts deducted. Full packs for '+f.serves+' serving'+(f.serves===1?'':'s')+'. '+priceLabel()+' Delivery extra. Confirm local prices and stock before buying.</small></div>'+
 (rs.length?'<div class="two">'+rs.slice(0,resultLimit).map(r=>'<article class="card plan"><div class="between"><span class="kicker">'+(r.missing?r.best.store:'Pantry ready')+'</span><span class="tag">'+r.time+' min'+prep(r.idx)+'</span></div><h2>'+r.name+'</h2><small>'+r.items.map(i=>i.name).join(' · ')+'</small><p>~'+r.protein+' g protein per serving</p><div><span class="stat">'+money(r.best.total/100)+'</span> <small style="display:inline">to buy</small><small>~'+money(r.portion)+' of food per serving</small></div>'+secondary('recipe:'+r.idx,'Recipe & basket')+'</article>').join('')+'</div>'+(rs.length>resultLimit?secondary('moreMeals','Show more recipes'):''):'<section class="card panel"><h2>No matching meals</h2><p>'+(query||mealType!=='All'?'Try all recipes or clear the search.':fuelMode==='Pantry only'&&all.length?'Add the quantities you have or switch to Budget.':all.length?'Add ingredients you have or try '+money(Math.min(...all.map(r=>r.best.total))/100)+' for the lowest-cost basket.':'These exclusions leave no matching recipes. You can review them in the planner.')+'</p>'+(query||mealType!=='All'?secondary('kind:All','Reset search'):secondary('pantry','Edit pantry'))+'</section>')
}
function pantry(){
 openBox('Your pantry','<p>Enter what you have. Use dry weights for grains and pulses. Leave missing items blank.</p><div class="pantry">'+foods.map(i=>field('have'+i.key,i.name+' ('+i.unit+')',db.f.have[i.key]||'')).join('')+'</div><small>Editing an amount replaces its previous count, including any logged deductions.</small>'+btn('savepantry','Use these ingredients'))
}
function avoid(){
 openBox('Exclude ingredients','<p>Skip recipes that use any of these. Always check packaged foods for allergens.</p><div class="pantry">'+foods.map(i=>'<label class="flex"><input type="checkbox" name="exclude" value="'+i.key+'" '+(db.f.exclude.includes(i.key)?'checked':'')+'>'+i.name+'</label>').join('')+'</div>'+btn('saveavoid','Apply exclusions'))
}
const link=(o,t)=>'<a href="'+esc(o.url)+'" target="_blank" rel="noopener noreferrer">'+esc(t)+'</a>'
function prices(){
 openBox('Compare pack prices',(liveServices.prices?'':upcoming('Live price updates'))+'<small>Reference listings checked 25 Dec 2026. Prices vary by location. Open a product to verify your local price, then edit the ₹ amount for the same pack. Blank restores the reference.</small>'+foods.map(i=>'<div><h3>'+i.name+'</h3><div class="fields space">'+i.offers.map(o=>'<div>'+link(o,o.store)+'<small>'+esc(o.title)+'</small>'+field('price'+i.key+o.store,units(o.qty,i.unit)+' · ₹',packPrice(db.f,i.key,o),.01,100000,.01)+'</div>').join('')+'</div></div>').join('')+'<div class="fixedbtn">'+btn('saveprices','Update comparisons')+'</div>')
}
function recipe(id){
 let r=mealOptions(db.f,foods).find(r=>r.idx===id);if(!r)return rerender('Check your diet and exclusions')
 mealId=id;storeIdx=r.best.i
 openBox(r.name,'<div class="meta"><span>'+icon('clock')+r.time+' min'+prep(id)+'</span><span>'+servingText()+'</span><span>~'+r.protein+' g protein each</span></div><div>'+r.items.map(i=>'<div class="between" style="padding:6px 0"><b>'+i.name+'</b><span>'+units(i.q,i.unit)+'</span></div>').join('')+'</div><p>'+r.steps+'</p>'+(r.missing?'<h3>Compare full baskets</h3>'+basketDetail(groceryList(db.f,foods,[id]))+B('prices','Edit local prices','text'):'<p class="success">You have everything for this recipe.</p>')+(r.items.some(i=>db.f.have[i.key])?'<label class="flex"><input type="checkbox" id="consume">Deduct available ingredients for one serving</label>':'')+secondary('alternatives:'+id,'Find a substitute','swap')+btn('logmeal:'+id,'Log one serving','check'))
}
function render(){
 const prev=head.querySelector?.('.navitem.sel .pip')?.getBoundingClientRect()
 today=dateKey();let p=db.p;if(document.body)document.body.dataset.motion=gym().motion?'on':'off'
 head.innerHTML='<div class="wrap">'+B('Today',icon('logo')+'<span>Stride</span>','brand')+'<nav class="nav">'+['Today','Training','quick','Fuel','Progress'].map(k=>k==='quick'?B('quick',icon('plus'),'quick','Quick actions'):B(k,'<i class="pip"></i>'+icon(k)+'<span>'+k+'</span>','navitem '+(tab===k||tab==='Active'&&k==='Training'?'sel':''))).join('')+'</nav><div class="flex"><span class="pill">'+icon('flame')+streak(db.h,p,today)+' day'+(streak(db.h,p,today)===1?'':'s')+'</span>'+B('cloud:open',icon('cloud')+'<span id="syncLabel">'+syncLabel()+'</span>','syncControl','Account and sync')+manual.iconButton()+B('settings',p.name?esc(p.name.slice(0,1).toUpperCase()):icon('person'),'avatar','Edit profile')+'</div></div>'
 app.innerHTML=(tab==='Today'?recoveryMessage():'')+(!storage?'<p>Device storage unavailable. Export your data before leaving.</p>':'')+({Today:spatialHome,Training:trainingHub,Progress:profilePlus,Fuel:fuel,Active:()=>sessionLog(db.active,db.active.items[db.active.index])}[tab])()
 if(tab==='Active')setDrafts.restore(db.active.items[db.active.index])
 if(tab!=='Active'){const spot=app.querySelector?.(({Today:'.desk>.sheet',Fuel:'.fuelMetrics',Progress:'.stack>.three',Training:'.page'})[tab]||'.page');spot?.insertAdjacentHTML?.('afterend',toolsForPage())}if(tab==='Fuel'){results();rollDigits()}ticks();applyLook();paintSync();mountSculpt(app);animateScreen(prev)
}
function rerender(msg){closeBox();save();render();if(msg)notice(msg)}
function advance(w){let i=w.items.findIndex(m=>m.done.length<m.sets);if(i>=0)w.index=i}
function valid(which){let el=$(which);return el.reportValidity()}
function mealUpdate(){
 if(!valid('serves')||($('budget')&&!valid('budget')))return false
 let f=db.f,serves=+$('serves').value,budget=$('budget')?+$('budget').value:f.budget
 if(serves===f.serves&&budget===f.budget&&f.diet===$('diet').value&&f.sort===$('sort').value)return true
 f.serves=serves;f.budget=budget
 f.diet=$('diet').value;f.sort=$('sort').value;save();results();rollDigits();return true
}
document.addEventListener('change',e=>{if(tab==='Fuel'&&['budget','serves','diet','sort'].includes(e.target.id))mealUpdate()})
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-do]');if(!b)return
 let [a,k,j]=b.dataset.do.split(':'),n=+k,w=db.active,m=w?.items[w.index],f=db.f
 if(tab==='Fuel'&&!modal.open&&['bundle','saved','recipe','mode','avoid','pantry','prices','kind','quick','weekMeals','localPrices'].includes(a)&&$('serves').value!==undefined&&$('diet').value&&!mealUpdate())return
 if(['Today','Training','Fuel','Progress'].includes(a))return go(a)
 if(db.pulse?.haptics&&navigator.vibrate)navigator.vibrate(8)
 panels.begin(b)
 if(a==='panelBack'||a==='close')return panels.back()
 if(a==='help')return manual.show(k,j)
 if(a==='libraryBack'&&panels.depth)return panels.back()
 if(a==='backPicker'&&panels.depth&&picker!=='draft')return panels.back()
 if(a==='journey')return journey.page(k,j)
 if(a==='mobile')return mobile.handle(k,j)
 if(a==='shop')return compareShop.handle(k,+j)
 if(a==='pulse')return pulse.handle(k,+j)
 if(a==='diary')return diary.handle(k,+j)
 if(gymAction(a,k,j)!==false)return
 switch(a){

 case 'date': if(modal.open)closeBox();selectedZone='';day=k;tab='Today';render();scrollTo(0,0);return
 case 'trainingReview':return trainingReview()
 case 'weekAhead':return programWeek()
 case 'settings':return settings()
 case 'day':editing.days=editing.days.includes(n)?editing.days.filter(d=>d!==n):[...editing.days,n];daysUI();return
 case 'welcome':return welcome()
 case 'coach':return coach()
 case 'explainPlan':return explainPlan()
 case 'month':return monthReport(n||0)
 case 'remind':return reminders()
 case 'setReminder':return setReminder()
 case 'offReminder':globalThis.StrideAndroid?.cancel();delete db.p.reminder;return rerender('Reminders disabled')
 case 'weekMeals':return weekView()
 case 'generateWeek':return planWeek()
 case 'swapWeek':return planWeek(n)
 case 'alternatives':return alternatives(n)
 case 'localPrices':return localPrices()
 case 'updateLocal':return updateLocal()
 case 'demos':return demos()
 case 'demoToggle':return demoToggle()
 case 'savePlan':if(!valid('defaultRest')||($('firstBudget')&&!valid('firstBudget')))return;
 if(!editing.days.length){$('days').previousElementSibling.textContent='Select at least one training day';return}
 if($('firstDiet')?.value){db.f.diet=$('firstDiet').value;db.f.budget=+$('firstBudget').value;db.setup=true}
 db.p=saveTrainingProfile(editing)
 gym().rest=+$('defaultRest').value;gym().effort=$('effortMode').value;gym().weekStart=+$('startsOn').value;gym().motion=$('motion').value==='On';if($('defaultOnly').checked){gym().mode='Weekly';gym().schedule={};gym().oneDay={};db.choices={}}return rerender('Plan updated')
 case 'cloud':return cloudAction(k)
 case 'clearRescue':if(!writeBlocked&&rescueRaw!==null&&globalThis.confirm?.('Remove the unreadable copy from this device? Export it first if you want to keep it.')){try{save();if(!storage)return notice('Could not save your current data');localStorage.removeItem('stride.recovery');rescueRaw=null;rerender('Unreadable copy removed')}catch{notice('Could not remove the copy')}}return
 case 'rescue':if(rescueRaw!==null)download('Stride-unreadable.json',rescueRaw,'application/json');return
 case 'backup':{if(globalThis.StrideAndroid)return StrideAndroid.exportFile('Stride-'+today+'.json',JSON.stringify(db,null,2));let l=document.createElement('a');l.download='Stride-'+today+'.json';l.href=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));l.click();setTimeout(()=>URL.revokeObjectURL(l.href),5000);return}
 case 'view':{let v=build(n,db.p,db.h);return openBox(v.title,'<p>'+duration(v)+' min · '+v.items.length+' moves · +'+earned(v)+' XP</p><div>'+v.items.map(z=>'<div class="row"><span class="grow">'+esc(exercises[z.id][0])+'</span>'+z.sets+' × '+z.target+(exercises[z.id][4]?' sec':' reps')+'</div>').join('')+'</div>'+(w?btn('resume','Resume current session'):btn('start:'+n,'Start workout','play')+B('assign:'+n,'Use as today’s workout','text')))}
 case 'assign':delete gym().oneDay[today];db.choices[today]=n;save();return go('Today')
 case 'start':return start(n)
 case 'custom':return custom()
 case 'resume':if(w){if(!w.since){w.since=Date.now();save()}return go('Active')}return
 case 'pause':if(w.since){w.elapsed=secs(w);w.since=0}else w.since=Date.now();return rerender()
 case 'end':return openBox('End session?','<p>Pause this workout to finish it later, or discard it without earning XP.</p>'+btn('hold','Save for later')+(w.items.some(m=>recordSets(m).length)?secondary('partial','Finish with logged sets'):'')+B('discard','Discard session','text'))
 case 'hold':if(w.since){w.elapsed=secs(w);w.since=0}save();return go('Today')
 case 'discard':db.active=null;save();return go('Today')
 case 'skip':w.rest=0;save();ticks();return
 case 'jump':w.index=+j;rerender();scrollTo(0,0);return
 case 'next':advance(w);rerender();scrollTo(0,0);return
 case 'addset':if(workingGoal(m)<12)m.sets++;else return notice('Up to 12 sets per move');return rerender()
 case 'lessset':if(workingGoal(m)>1&&m.done.length<m.sets)m.sets--;return rerender()
 case 'undo':if(m.done[n]?.extraWarmup)m.sets--;m.done.splice(n,1);w.rest=0;return rerender()
 case 'finish':return finish()
 case 'moreMeals':resultLimit+=12;return results()
 case 'search':if(mealUpdate())$('results').scrollIntoView({block:'start'});return
 case 'kind':mealType=k;if(k==='All')mealQuery='';return rerender()
 case 'shift':return shiftMeal(n,(n+1)%3)
 case 'quick':return quickMenu()
 case 'theme':return toggleTheme(b)
 case 'mode':fuelMode=k;f.pantryOnly=k==='Pantry only';return rerender()
 case 'recipe':return recipe(n)
 case 'bundle':return bundle(0)
 case 'newbundle':return bundle(bundleIndex+1)
 case 'savebundle':{let pick=threeMeals(f,foods,fuelMode==='Pantry only').affordable[bundleIndex];if(!pick)return bundle(0);db.saved=pick.ids;return rerender('Saved three meal ideas')}
 case 'saved':return savedMeals()
 case 'clearsaved':db.saved=[];return rerender('Saved meals cleared')
 case 'avoid':return avoid()
 case 'saveavoid':f.exclude=[...modal.querySelectorAll('input:checked')].map(i=>i.value);return rerender()
 case 'pantry':return pantry()
 case 'savepantry':case 'saveprices':{
 let next={}
 for(let el of modal.querySelectorAll('input')){if(el.validity?.badInput){el.reportValidity();return}if(!el.value)continue;if(!el.reportValidity())return
 next[el.id.slice(a==='savepantry'?4:5)]=+el.value}
 if(a==='savepantry')pantryReset(next);else{f.edit={};for(let i of foods)for(let o of i.offers){let id=i.key+o.store;if(next[id]&&next[id]!==packPrice(f,i.key,o))f.edit[id]=next[id]}}
 return rerender(a==='savepantry'?'Pantry updated':'Prices updated')}
 case 'prices':return prices()
 case 'logmeal':return mealLog(n)
 case 'unmeal':return undoMeal(n)
 }
})
initGym(db)
mobile.migrateFoods()
panels.attach()
modal.addEventListener?.('close',()=>{if(!modal.open&&document.querySelector?.('main .anatomy'))updatePlate()})
setInterval(()=>{if(today!==dateKey()&&!modal.open){day=today=dateKey();render()}else ticks()},500)
render()
if(document.documentElement&&rescueRaw===null&&!db.setup&&!db.h.length&&!db.p.name&&!db.active)welcome()
if(!globalThis.StrideAndroid&&'serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{})



// Navigation and kitchen interactions
function motionOK(){return gym().motion&&typeof matchMedia==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches}
function applyLook(){
 const root=document.documentElement
 if(!root)return
 root.classList.toggle('night',!!db.night)
 root.classList.toggle('still',!motionOK())
 root.classList.toggle('compact',scrollY>74)
 head.querySelector('.sel')?.setAttribute('aria-current','page')
 document.querySelector('meta[name="theme-color"]').content=db.night?'#101010':'#f5f5f5'
}
function toggleTheme(button){
 const box=button.getBoundingClientRect(),x=box.x+box.width/2,y=box.y+box.height/2
 const change=()=>{db.night=!db.night;save();applyLook();button.textContent=db.night?'Light mode':'Dark mode'}
 if(!document.startViewTransition||!motionOK())return change()
 const v=document.startViewTransition(change)
 v.ready.then(()=>document.documentElement.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+Math.hypot(innerWidth,innerHeight)+'px at '+x+'px '+y+'px)']},{duration:470,easing:'cubic-bezier(.2,.75,.24,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{})
}
function pushToast(s){
 const tray=$('toast')
 if(!tray.append){tray.textContent=s;return}
 const node=document.createElement('div')
 node.innerHTML=icon('check')+'<span>'+esc(s)+'</span>'
 tray.append(node)
 while(tray.children.length>3)tray.firstChild.remove()
 setTimeout(()=>{node.classList.add('fade');setTimeout(()=>node.remove(),240)},3000)
}
function rollDigits(){
 const el=$('results').querySelector?.('.roll')
 if(el)moveUI(el,[{translate:'0 5px',opacity:.6},{translate:'0 0',opacity:1}],180)
}
function quickMenu(k){
 const links=[['help','info','How to use me'],['pulse:check','bolt','Daily check-in'],['pulse:menu','Fuel','Daily meals'],['diary:today','Fuel','Food diary'],['library','Training','Find an exercise'],['pantry','Fuel','Pantry'],['prices','edit','Prices'],['settings','person','Profile']]
 if(k)links.unshift(({Today:['planner','cal','Training schedule'],Training:['plates','Training','Plate calculator'],Fuel:db.saved.length?['saved','layers','Saved meals']:['bundle','layers','Three meals'],Progress:['data','Progress','Backup and restore']})[k])
 openBox('Shortcuts','<div class="shortcuts">'+links.map(([key,symbol,title],i)=>B(key,'<i style="--i:'+i+'">'+icon(symbol)+'</i>'+title,'jumpchip')).join('')+'</div>'+secondary('theme',db.night?'Light mode':'Dark mode')+'<div id="hits"></div><input id="quickQuery" type="search" aria-label="Search affordable recipes" placeholder="Find a recipe within your plan">')
}
document.addEventListener('input',e=>{
 if(tab==='Fuel'&&['budget','serves'].includes(e.target.id)&&$('serves').validity.valid&&(!$('budget')||$('budget').validity.valid))mealUpdate()
 if(e.target.id==='mealQuery'){mealQuery=e.target.value;resultLimit=12;results()}
 if(e.target.id==='quickQuery'){
 const q=e.target.value.toLowerCase().trim()
 const rows=mealOptions(db.f,foods).filter(r=>r.best.total<=limitCents()&&(r.name+' '+r.items.map(i=>i.name+' '+i.key).join(' ')).toLowerCase().includes(q))
 $('hits').innerHTML=q?(rows.slice(0,12).map(r=>B('recipe:'+r.idx,esc(r.name)+'<b>'+money(r.best.total/100)+'</b>','hit')).join('')||'<small>No matches within current filters and budget.</small>'):''
 }
})
if(document.documentElement){
 const root=document.documentElement
 document.addEventListener('scroll',()=>root.classList.toggle('compact',scrollY>74),{passive:true})
 let hold,gesture,skip=null
 document.addEventListener('click',e=>{
 if(skip&&Date.now()<skip.until&&skip.node.contains(e.target)){skip=null;e.preventDefault();e.stopImmediatePropagation();return}
 let b=e.target.closest('[data-do^="unmeal:"]')
 if(b&&motionOK()&&b.animate){
 e.stopImmediatePropagation()
 const row=b.closest('.logrow'),entry=db.meals[+b.dataset.do.split(':')[1]]
 if(!entry||b.disabled||!row)return
 b.disabled=true
 row.animate([{opacity:1},{opacity:0,transform:'translateX(-16px)'}],{duration:150,easing:'ease-in',fill:'forwards'}).finished.catch(()=>{}).then(()=>{let n=db.meals.indexOf(entry);if(n>=0)undoMeal(n)})
 }
 },true)
 document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button||e.target.closest('input,select,textarea,a,[contenteditable],.anatomy,.week,.rail,.heat,.plot'))return
 const tabButton=e.target.closest('.navitem'),grip=e.target.closest('.grip')
 gesture={x:e.clientX,y:e.clientY,el:e.target,id:e.pointerId,row:grip?.closest('.slotrow'),log:e.target.closest('.logrow')}
 if(grip)grip.setPointerCapture(e.pointerId)
 if(tabButton)hold=setTimeout(()=>{if(tab==='Fuel'&&!mealUpdate())return;skip={node:tabButton,until:Date.now()+900};gesture=null;quickMenu(tabButton.dataset.do)},490)
 })
 document.addEventListener('pointermove',e=>{
 const g=gesture;if(!g||g.id!==e.pointerId)return
 const dx=e.clientX-g.x,dy=e.clientY-g.y
 if(Math.hypot(dx,dy)<9)return
 clearTimeout(hold)
 if(g.row){g.row.classList.add('lifted');g.row.style.transform='translateY('+dy+'px) scale(1.025)'}
 else if(g.log&&Math.abs(dx)>Math.abs(dy))g.log.firstChild.style.transform='translateX('+Math.max(-46,Math.min(0,dx))+'px)'
 })
 function end(e){
 clearTimeout(hold)
 let g=gesture;gesture=null;if(!g)return
 let dx=e.clientX-g.x,dy=e.clientY-g.y
 if(g.log)g.log.firstChild.style.transform=''
 if(g.row){
 g.row.style.transform='';g.row.classList.remove('lifted')
 if(e.type==='pointercancel'||Math.abs(dy)<9)return
 skip={node:g.row,until:Date.now()+450}
 let target=[...modal.querySelectorAll('.slotrow')].find(el=>{let b=el.getBoundingClientRect();return e.clientY>=b.top&&e.clientY<=b.bottom})
 if(target)shiftMeal(+g.row.dataset.slot,+target.dataset.slot)
 return
 }
 if(e.type==='pointercancel'||Math.abs(dx)<65||Math.abs(dx)<Math.abs(dy)*1.7)return
 skip={node:g.el.closest('button')||g.el,until:Date.now()+450}
 if(g.log){if(dx<0){const last=skip;skip=null;g.log.querySelector('button').click();skip=last}return}
 if(modal.open){
 if(modal.querySelector('.options'))bundle(bundleIndex+(dx<0?1:-1))
 else if(dx>0&&!modal.querySelector('input:not(#quickQuery),select,textarea'))panels.back()
 return
 }
 if(tab==='Active'||window.getSelection()?.toString())return
 for(let el=g.el;el&&el!==document.body;el=el.parentElement)if(el.scrollWidth>el.clientWidth+3&&['auto','scroll'].includes(getComputedStyle(el).overflowX))return
 const tabs=['Today','Training','Fuel','Progress'],next=tabs[tabs.indexOf(tab)+(dx<0?1:-1)]
 if(next)go(next)
 }
 document.addEventListener('pointerup',end)
 document.addEventListener('pointercancel',end)
}

