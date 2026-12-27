// Shared daily decisions. No background provider requests.
const pulse=(()=>{
 const slots=['Breakfast','Lunch','Dinner','Snacks']
 const act=(a,t,c='secondary')=>B('pulse:'+a,t,c)
 const meta=()=>db.pulse??={days:{},adult:false,haptics:false}
 function valid(p){
  if(p===undefined)return true
  const list=a=>Array.isArray(a)&&[4,28,120].includes(a.length)&&a.every(i=>Number.isInteger(i)&&recipes[i])
  if(!p||p.purchases!==undefined&&(!Array.isArray(p.purchases)||!p.purchases.every(r=>r&&validDate(r.day)&&Number.isSafeInteger(r.cost)&&r.cost>=0&&r.stock&&Object.entries(r.stock).every(([k,v])=>foods.some(x=>x.key===k)&&Number.isInteger(v)&&v>0&&v<=99999))))return false
  if(p.menu&&((p.menu.serves!=null&&(!Number.isInteger(p.menu.serves)||p.menu.serves<1||p.menu.serves>12))||(p.menu.token!=null&&typeof p.menu.token!=='string')||(p.menu.maxTime!=null&&!allowedTimes.includes(p.menu.maxTime))))return false
  return p&&typeof p.adult==='boolean'&&typeof p.haptics==='boolean'&&p.days&&typeof p.days==='object'&&!Array.isArray(p.days)&&Object.entries(p.days).every(([k,d])=>validDate(k)&&Number.isFinite(d.sleep)&&d.sleep>=0&&d.sleep<=24&&['None','Mild','High','Pain'].includes(d.sore)&&['Normal','Low','Very low'].includes(d.energy))&&(!p.menu||list(p.menu.ids)&&validDate(p.menu.day)&&Number.isFinite(p.menu.cap)&&p.menu.cap>=0&&Number.isSafeInteger(p.menu.cap)&&p.menu.cap<=10000000)
 }
 function status(k){
  const d=db.pulse?.days[k]
  if(!d)return 'Check in'
  return d.sore==='Pain'||d.energy==='Very low'?'Rest suggested':d.energy==='Low'||d.sore==='High'||d.sleep<(db.pulse.adult?7:8)?'Light session':'Usual plan'
 }
 function adjust(w,k){
  if(k!==today)return w
  const s=status(k)
  if(s==='Rest suggested')return {...build(4,db.p,db.h),title:'Rest suggested'}
  const lighter=db.p.lightDay===k&&w.adaptive&&!w.recoveryAdjusted
  if((!lighter&&s!=='Light session')||w.id===4)return w
  return {...w,recoveryAdjusted:true,planNote:(lighter?'You requested a lighter session for today. ':'Your check-in reduced sets and targets for today. ')+(w.planNote||''),title:w.title+' · Light',items:w.items.map(m=>({...m,sets:Math.max(1,m.sets-1),target:Math.max(1,Math.floor(m.target*.85)),reason:lighter?'Reduced for today at your request.':'Reduced after your check-in. Stop if uncomfortable.'}))}
 }
 function facts(){
  const d=db.pulse?.days[today],list=diary.rows(today),v=diary.sum(diary.values(list))
  return [(d?d.sleep+' h sleep. Soreness '+d.sore.toLowerCase()+'. Energy '+d.energy.toLowerCase()+'. '+status(today)+'.':'Check in to tailor today’s session.'),list.length?list.length+' foods logged · about '+Math.round(v[1])+' g protein, '+Math.round(v[4])+' g fibre. A partial day cannot establish a deficiency.':'No foods logged today.',(db.diary?.water?.[today]||0)+' ml water logged.']
 }
 function check(){
  let p=meta(),d=p.days[today]
  openBox('Daily check-in','<div class="kicker">'+today+'</div><h3>'+status(today)+'</h3>'+field('slHours','Hours slept',d?.sleep??'',0,24,.25)+select('slSore','Muscle soreness',['None','Mild','High','Pain'],d?.sore||'None')+select('slEnergy','Energy',['Normal','Low','Very low'],d?.energy||'Normal')+select('slAge','Profile',['Under 18 or unspecified','18 or older'],p.adult?'18 or older':'Under 18 or unspecified')+'<label><input type="checkbox" id="slTap" '+(p.haptics?'checked':'')+'> Touch feedback where supported</label><small>Sleep and self-reported fatigue can ease today’s planned workout. Active sessions never change. Rest if you feel unwell. Avoid painful movements. For ongoing pain talk to a healthcare professional.</small>'+act('save','Update today','primary')+act('history','Last seven days')+act('clear','Clear today’s check-in','text')+'<small id="pulseErr" role="status"></small>')
 }
 function strip(){
  const p=db.pulse?.days[today],items=diary.rows(today),v=diary.sum(diary.values(items))
  return '<div class="dailyPulse">'+act('check','<small>'+icon('bolt')+'Recovery</small><b>'+status(today)+'</b><span>'+(p?p.sleep+' h sleep · '+p.energy+' energy':'Sleep & soreness')+'</span>','pulseTile')+B('diary:today','<small>'+icon('Fuel')+'Fuel</small><b>'+(items.length?Math.round(v[1])+' g protein':'Food diary')+'</b><span>'+(db.diary?.water?.[today]||0)+' ml water logged</span>','pulseTile')+'</div>'
 }
 // Hold a snapshot of pack prices for this search. Cost is recalculated for the entire
 // basket after each change, so existing food and partial packs are never charged twice.
 function costFunction(f){
  const prices=foods.map(x=>({k:x.key,onHand:f.have[x.key]||0,
   packs:x.offers.map(o=>[o.qty,Math.round(100*packPrice(f,x.key,o))]),selected:compareShop.active(x.key)}))
  return demand=>{
   let a=0,b=0,split=0,chosen=false
   for(const x of prices){
    const need=(demand[x.k]||0)-x.onHand
    if(need<=0)continue
    if(f.pantryOnly)return Infinity
    const p=x.packs,c=Math.ceil(need/p[0][0])*p[0][1],d=Math.ceil(need/p[1][0])*p[1][1]
    let min=Infinity
    for(const o of x.selected){
     const n=Math.ceil(need/o.qty)
     if(n<=o.max)min=Math.min(min,n*Math.round(o.price*100))
    }
    a+=c;b+=d
    if(min<Infinity){chosen=true;split+=min}else split+=Math.min(c,d)
   }
   return chosen?split:Math.min(a,b)
  }
 }
 const trainingDay=d=>{const session=planFor(d);return session.id!==4&&!session.recoveryAdjusted}
 const slotOK=(id,s)=>s===3?[2,9,14,17,15,16].includes(id):s===0?[1,3,6,10,12,15].includes(id)||[2,3,4,7,9].includes(mealBase[id]):![1,2,3,7,9,14,15,16,17].includes(id)
 function draft(days,cap,seed=0,preferred=[],maxTime=0){
  if(![1,7,30].includes(days)||!Number.isSafeInteger(cap)||cap<0||cap>10000000)return null
  const f=db.f,price=costFunction(f),nut=diary.dishes()
  const options=mealOptions(f,foods).filter(x=>(!f.pantryOnly||!x.missing)&&(!maxTime||x.time<=maxTime))
  const logged=new Map()
  for(const meal of db.meals)if(meal.day>=moveDay(today,-27)&&meal.day<=today)logged.set(meal.idx,(logged.get(meal.idx)||0)+1)
  const candidates=options.map(x=>{
   const id=x.idx,req=Object.entries(recipes[id][2]).map(([k,q])=>[k,q*f.serves])
   const stock=req.reduce((n,[k,q])=>n+Math.min(1,(f.have[k]||0)/q),0)/req.length
   const likes=Math.min(2,logged.get(id)||0)+(preferred.includes(id)?4:0)+(f.favorites?.includes(id)?5:0)
   const v=nut[id].v
   const doubled=mealBase[id]!=null&&Object.keys(bases[mealBase[id]][1]).some(k=>recipes[id][2][k]>bases[mealBase[id]][1][k])
   const score=stock*3+likes+Math.min(10,v[4]||0)*.19-x.time*(f.sort==='Time'?.12:.034)-(waitTime(id)?(f.sort==='Time'?3:1):0)-(doubled?4:0)
   return {id,req,v,score,cost:price(Object.fromEntries(req))}
  }).filter(x=>x.cost<=cap)
  const pools=slots.map((_,s)=>candidates.filter(x=>slotOK(x.id,s)))
  if(pools.some(p=>!p.length))return null
  const targets=db.pulse?.adult?db.diary?.targets||{}:{}
  let beam=[{ids:[],demand:{},score:0,cost:0,rank:0}]
  for(let dayIndex=0;dayIndex<days;dayIndex++){
   const training=trainingDay(moveDay(today,dayIndex))
   for(const path of beam){path.protein=0;path.fibre=0}
   for(let s=0;s<4;s++){
    const j=dayIndex*4+s,next=[]
    for(const b of beam){
     const idsToday=b.ids.slice(j-s),recent=b.ids.slice(-20)
     const keys=new Set(idsToday.flatMap(i=>Object.keys(recipes[i][2])))
     const choices=[]
     for(const x of pools[s]){
      if(idsToday.includes(x.id))continue
      const extra=x.req.reduce((a,[k])=>a+Number(!keys.has(k)),0)
      const protein=x.v[1]||0,fibre=x.v[4]||0
      const balance=Math.min(protein,Math.max(0,(targets.Protein||0)-b.protein))*.12+Math.min(fibre,Math.max(0,(targets.Fibre||0)-b.fibre))*.15
      const repeatBase=mealBase[x.id]!=null&&idsToday.some(i=>mealBase[i]===mealBase[x.id])
      const repeats=x.req.filter(([k])=>k!=='tomato'&&keys.has(k)).length
      const variation=recent.filter(i=>i===x.id).length*3+(b.ids[j-4]===x.id?5:0)+(repeatBase?7:0)+repeats*2.6+(s===3?x.req.length*.45+x.time*.05:0)
      const score=x.score+extra*1.5+Math.min(24,protein)*(f.sort==='Protein'?.31:training?.18:.12)+balance-variation+1.5*Math.sin((x.id+3)*(j+seed+2))
      choices.push({x,score})
     }
     const cheap=choices.slice().sort((a,b)=>a.x.cost-b.x.cost).slice(0,6)
     const top=choices.sort((a,b)=>b.score-a.score).slice(0,12)
     const shortlist=days===1||j===0?choices:[...new Set([...top,...cheap])]
     for(const {x,score} of shortlist){
      const demand={...b.demand}
      for(const [k,q] of x.req)demand[k]=(demand[k]||0)+q
      const cost=price(demand)
      if(cost>cap)continue
      const rank=b.score+score-cost/(f.sort==='Cost'?1700:5200)
      next.push({demand,cost,score:b.score+score,rank,ids:[...b.ids,x.id],protein:b.protein+x.v[1],fibre:b.fibre+(x.v[4]||0)})
     }
    }
    if(!next.length)return null
    const cheap=next.slice().sort((a,b)=>a.cost-b.cost||b.rank-a.rank)
    const keep=new Map()
    for(const c of cheap){
     const key=Object.keys(c.demand).sort().join()
     if(!keep.has(key))keep.set(key,c)
     if(keep.size>=3)break
    }
    beam=[...new Set([...next.sort((a,b)=>b.rank-a.rank).slice(0,5),...keep.values()])]
   }
  }
  const win=beam.find(p=>compareShop.quote(f,p.ids)[0].total<=cap)
  return win?{ids:win.ids,cap,day:today,serves:f.serves,maxTime,token:uid()}:null
 }


 const allowedTimes=[0,15,20,30,45,60]
 const spent=(start,count)=>(meta().purchases||[]).filter(r=>r.day>=start&&r.day<moveDay(start,count)).reduce((n,r)=>n+r.cost,0)
 const linked=(m,j)=>m.token&&db.meals.some(e=>e.plan===m.token&&e.position===j)
 const pending=(m,ids=m.ids)=>ids.filter((_,j)=>!linked(m,j))
 const stockOf=b=>b.kept-db.meals.filter(e=>e.fromBatch===b.batch).length
 const leftovers=()=>db.meals.filter(b=>b.batch&&stockOf(b)>0)
 const priceSource=l=>l.selected?(l.o.manual?'Entered price':'Store result'):db.f.edit[l.item.key+l.o.store]!=null?'Edited price':market&&market.until>Date.now()?'Retailer feed':'Reference'
 function accounting(m,ids=m.ids){
  const open=pending(m,ids),quotes=compareShop.quote(db.f,open),best=quotes[0],paid=spent(m.day,ids.length/4)
  const required={}
  for(const id of open)for(const [k,q] of Object.entries(recipes[id][2]))required[k]=(required[k]||0)+q*db.f.serves
  const after=foods.map(x=>{
   const line=best.lines.find(l=>l.item.key===x.key)
   const qty=(db.f.have[x.key]||0)+(line?line.n*line.o.qty:0)-(required[x.key]||0)
   return qty>0&&required[x.key]?x.name+' '+units(qty,x.unit):''
  }).filter(Boolean)
  return {open,quotes,best,paid,after,total:paid+best.total}
 }
 const included=(m,id)=>mealOptions(db.f,foods).some(r=>r.idx===id&&(!m.maxTime||r.time<=m.maxTime))
 const fit=(m,b)=>b.total<=m.cap&&(!db.f.pantryOnly||b.best.total===0)
 let page=0,seed=0,checkout=null,cooking=null
 function lineText(l){
  return '<div class="fdLine"><span>'+esc(l.item.name)+'<small>'+esc(l.o.store)+' · '+l.n+' × '+units(l.o.qty,l.item.unit)+' · '+priceSource(l)+'</small></span><b>'+money(l.cents/100)+'</b></div>'
 }
 function nutrientSummary(ids,nut){
  const rows=ids.map(i=>nut[i].v)
  const totals=diary.sum(rows)
  return '<details class="mealNutrients"><summary>Nutrients per person</summary><small>Estimates for four servings, one of each dish. Missing values stay unknown. Added oil, salt and extras can change the totals.</small>'+
   diary.labels.map((name,i)=>{
    if(!i&&!meta().adult)return ''
    const full=rows.every(v=>v[i]!=null)
    return '<div class="fdLine"><span>'+esc(name.replace('Vitamin','Vitamin '))+'</span><b>'+(full?'~'+tidy(totals[i])+' '+diary.units[i]:'Incomplete')+'</b></div>'
   }).join('')+'</details>'
 }
 function menu(message=''){
  const p=meta(),m=p.menu,f=db.f
  const permitted=new Set(mealOptions(f,foods).map(x=>x.idx))
  const batch=leftovers()
  let html='<div class="kicker">'+esc(f.diet)+' · '+f.serves+' per meal'+(f.pantryOnly?' · Pantry only':'')+'</div>'+
   (m?'<details class="mealSettings"><summary>Edit budget &amp; replan · '+money(m.cap/100)+'</summary>':'')+'<small>Set one budget for everyone, starting today. Food on hand counts toward the plan.</small>'+
   '<div class="fields">'+field('allCap','Total budget (₹)',m?m.cap/100:f.budget,0,100000,.01)+select('prepCap','Prep per dish',allowedTimes.map(t=>[t,t?t+' min':'Any time']),m?.maxTime||0)+'</div>'+
   '<div class="mealPeriods">'+act('build:1','Plan today','primary')+act('build:7','7 days')+act('build:30','30 days')+'</div>'+
   '<small>Includes logged preferences, workout days and pantry quantities. Prep excludes soaking. '+(p.adult?'Optional diary protein and fibre goals guide ranking.':'Youth mode has no calorie or weight-loss targets.')+' Planning again replaces the menu. Logs, pantry and purchases stay saved.</small>'+
   '<details class="planOptions"><summary>Meal preferences</summary><div><small>Use your recent picks and pantry to plan meals within budget.</small><div class="fields">'+act('personal:1','Personal day')+act('personal:7','Personal week')+'</div>'+act('personal:30','Personal month')+(liveServices.ai?act('smart','Use browser AI'):upcoming('AI meal planning'))
  if(liveServices.ai&&deskMode())html+='<small>Desktop AI sends candidate dishes and activity type to Ollama on this PC.</small><div class="fields">'+act('desktop:1','AI today')+act('desktop:7','AI week')+'</div>'
  html+='</div></details>'+(m?'</details>':'')+'<small id="planStatus" role="status">'+esc(message)+'</small><div class="between">'+B('shop:open','Compare groceries','text')+act('receipts','Purchases','text')+'</div>'
  if(batch.length)html+='<details><summary>Cooked leftovers · '+batch.reduce((n,b)=>n+stockOf(b),0)+' portions</summary><small>Check storage and freshness yourself. This list only tracks amounts.</small>'+batch.map(b=>'<div class="fdLine"><span>'+esc(recipes[b.idx][0])+'<small>'+stockOf(b)+' left · cooked '+b.day+'</small></span>'+(permitted.has(b.idx)?act('eat:'+db.meals.indexOf(b),'Log one'):'Excluded')+'</div>').join('')+'</details>'
  if(m){
   const days=m.ids.length/4
   const validItems=m.ids.every((id,j)=>linked(m,j)||permitted.has(id))
   if(!validItems||m.serves&&m.serves!==f.serves)html+='<p>Diet, exclusions or serving count changed. Rebuild the menu before using it.</p>'
   else{
    const b=accounting(m),{best,quotes,paid,after}=b
    const over=b.total>m.cap
    html+='<section class="fdHero"><small>'+short(m.day)+' – '+short(moveDay(m.day,days-1))+' · '+days+' DAY'+(days===1?'':'S')+'</small><strong>'+money(b.total/100)+'</strong><small>'+money(paid/100)+' recorded + '+money(best.total/100)+' still needed</small><small>'+money(Math.abs(m.cap-b.total)/100)+(over?' over budget':' left in budget')+'</small></section>'
    if(!fit(m,b))html+='<p role="status">Current prices or pantry no longer fit. Swap a dish or rebuild this menu.</p>'
    html+='<details class="basketReview"><summary>Shopping list · '+best.lines.length+' items</summary><small>'+esc(best.store)+' · '+money(best.total/100)+'. '+esc(priceLabel())+' Fees and basic spices excluded. Buy perishables as needed.</small>'+
     (best.lines.map(lineText).join('')||'<p>No additional packs needed.</p>')+
     (best.lines.length?quotes.slice(1).map(q=>'<small>'+esc(q.store)+' · '+money(q.total/100)+'</small>').join(''):'')+
     (after.length?'<p>Estimated ingredients left after this menu</p><small>'+esc(after.join(' · '))+'</small>':'')+'</details>'
    if(!best.chosen&&best.lines.length){
     const split=best.lines.map(l=>{const other=quotes[1].lines.find(z=>z.item.key===l.item.key);return other&&other.cents<l.cents?other:l})
     const mixed=split.reduce((total,l)=>total+l.cents,0)
     if(mixed<best.total)html+='<details><summary>Split stores · '+money(mixed/100)+'</summary><small>Potential saving '+money((best.total-mixed)/100)+' before separate delivery fees. Your plan still uses the single-store estimate.</small>'+split.map(lineText).join('')+'</details>'
    }
    if(best.lines.length&&!f.pantryOnly)html+=act('purchase','Record groceries bought')
    page=Math.max(0,Math.min(page,Math.ceil(days/7)-1))
    if(days>7)html+='<div class="between">'+act('page:'+Math.max(0,page-1),'‹ Earlier','text')+'<b>Week '+(page+1)+' / '+Math.ceil(days/7)+'</b>'+act('page:'+Math.min(page+1,Math.ceil(days/7)-1),'Later ›','text')+'</div>'
    const nut=diary.dishes()
    for(let j=page*28;j<Math.min(m.ids.length,page*28+28);j+=4){
     const ids=m.ids.slice(j,j+4),d=moveDay(m.day,j/4),vs=diary.sum(ids.map(i=>nut[i].v)),training=trainingDay(d)
     html+='<details class="dayPlan" '+(d===today?'open':'')+'><summary>'+pretty(d,{weekday:'short',month:'short',day:'numeric'})+' · ~'+Math.round(vs[1])+' g protein each</summary><small>'+(training?'Training':'Recovery')+' day · Meal ideas only. Add sides and adjust portions to your needs.</small>'+ids.map((id,k)=>{
      const pos=j+k,done=linked(m,pos)
      return '<div class="mealPick"><small>'+slots[k]+' · '+recipes[id][1]+' min'+prep(id)+'</small>'+B('recipe:'+id,esc(recipes[id][0]),'text')+
      (done?'<small>Logged in diary</small>':'<div>'+act('swap:'+pos,'Swap','text')+act('favorite:'+id,f.favorites?.includes(id)?'★ Saved':'☆ Save','text')+(d<=today?act('cook:'+pos,'Cook & log','text'):'')+'</div>')+'</div>'
     }).join('')+nutrientSummary(ids,nut)+'</details>'
    }
   }
  }
  openBox('Daily meals',html)
 }
 function purchases(){
  const all=meta().purchases||[]
  openBox('Purchases','<small>Recorded grocery spend on this device. Undo removes the same quantities from current stock.</small>'+
   (all.map((r,i)=>'<div class="fdLine"><span>'+r.day+' · '+money(r.cost/100)+'<small>'+Object.entries(r.stock).map(([k,v])=>{const x=foods.find(x=>x.key===k);return x.name+' '+units(v,x.unit)}).join(' · ')+'</small></span>'+act('unbuy:'+i,'Undo','text')+'</div>').join('')||'<p>No purchases recorded.</p>')+act('menu','Daily meals'))
 }
 function purchase(){
  const m=meta().menu,lines=accounting(m).best.lines
  if(!lines.length||db.f.pantryOnly)return menu()
  checkout={m,lines}
  openBox('Record groceries','<small>Enter packs actually bought. Use zero to skip an item. Correct the price per pack to match your receipt. This only updates Stride.</small>'+lines.map((l,i)=>'<h3>'+l.item.name+' · '+units(l.o.qty,l.item.unit)+'</h3><small>'+esc(l.o.store)+' · '+priceSource(l)+'</small><div class="fields">'+field('buyN'+i,'Packs',l.n,0,l.n)+field('buyPrice'+i,'₹ per pack',(l.cents/100/l.n).toFixed(2),0,100000,.01)+'</div>').join('')+'<small id="buyError" role="status"></small>'+act('bought','Save purchase','primary')+act('menu','Cancel','text'))
 }
 function recordPurchase(){
  if(!checkout||checkout.m!==meta().menu||!$('buyError'))return
  const stock={},err=t=>$('buyError').textContent=t
  let cost=0
  for(const [i,l] of checkout.lines.entries()){
   const n=+$('buyN'+i).value,price=+$('buyPrice'+i).value
   if(!$('buyN'+i).reportValidity()||!$('buyPrice'+i).reportValidity()||!Number.isInteger(n)||n<0||n>l.n||!Number.isFinite(price)||price<0||price>100000)return err('Check quantities and pack prices.')
   if(!n)continue
   const k=l.item.key
   stock[k]=n*l.o.qty
   if((db.f.have[k]||0)+stock[k]>99999)return err('Record fewer packs for '+l.item.name+'.')
   cost+=n*Math.round(price*100)
  }
  if(!Object.keys(stock).length)return err('Enter at least one pack.')
  for(const [k,n] of Object.entries(stock))db.f.have[k]=(db.f.have[k]||0)+n
  ;(meta().purchases??=[]).unshift({stock,cost,day:today})
  checkout=null;save();render();menu('Added to pantry. Recorded '+money(cost/100)+'.')
 }
 function cook(n){
  const m=meta().menu,id=m?.ids[n]
  if(id==null||linked(m,n)||!included(m,id)||moveDay(m.day,Math.floor(n/4))>today)return menu('Review the menu and date.')
  const servings=m.serves||db.f.serves
  if(servings!==db.f.serves)return menu()
  const used={},missing=[]
  for(const [k,q] of Object.entries(recipes[id][2])){
   const item=foods.find(i=>i.key===k),need=q*servings-(db.f.have[k]||0)
   if(need>0)missing.push(item.name+' '+units(need,item.unit))
   used[k]=q*servings
  }
  cooking={m,n,id,used,servings}
  openBox('Cook & log','<h3>'+esc(recipes[id][0])+'</h3><p>'+esc(recipes[id][3])+'</p>'+
   (missing.length?'<p>Still needed · '+esc(missing.join(' · '))+'</p>'+secondary('pantry','Update pantry'):'<p>Use ingredients for '+servings+' serving(s) and log one serving in your diary for '+moveDay(m.day,Math.floor(n/4))+'.</p>'+
    (servings>1?select('mealKept','Save uneaten portions',Array.from({length:servings},(_,i)=>[i,String(i)]),0)+'<small>Other portions count as served to someone else.</small>':'')+
    act('cooked','Confirm & log','primary'))+act('menu','Back to menu','text'))
 }
 function cooked(){
  if(!cooking)return
  const {m,n,id,used,servings}=cooking,kept=servings>1?+$('mealKept')?.value:0
  if(m!==meta().menu||linked(m,n)||m.ids[n]!==id||!included(m,id)||!Number.isInteger(kept)||kept<0||kept>=servings||Object.entries(used).some(([k,q])=>q>(db.f.have[k]||0)))return menu('Check your pantry and servings.')
  for(const [k,q] of Object.entries(used))db.f.have[k]-=q
  m.token??=uid()
  db.meals.unshift({idx:id,used,day:moveDay(m.day,Math.floor(n/4)),group:slots[n%4],batch:uid(),servings,kept,plan:m.token,position:n})
  cooking=null;save();render();menu('One serving logged. Pantry updated.')
 }


 async function generate(days,ai){
  const out=$('planStatus'),v=$('allCap').value,cap=Math.round(+v*100)
  if(!v.trim()||!Number.isFinite(+v)||+v<0||+v>100000){out.textContent='Enter a budget from ₹0 to ₹100,000.';return}
  const maxTime=+$('prepCap')?.value||0,prior=spent(today,days)
  if(prior>cap){out.textContent='Recorded purchases already exceed this budget.';return}
  let preferred=[],model
  if(ai==='personal'){preferred=mobile.rank(+v)}else if(ai==='desktop'){
   out.textContent='Llama 3.2 is choosing meals on this computer…'
   try{
    const options=mealOptions(db.f,foods).filter(r=>r.best.total<=cap&&(!db.f.pantryOnly||!r.missing)).sort((a,b)=>(a.idx<18?0:1)-(b.idx<18?0:1)).slice(0,40).map(r=>[r.idx,r.name,r.protein])
    if(!options.length){out.textContent='No candidate dishes fit this budget.';return}
    const r=await desktopCall('shortlist',{options,training:planFor(today).id!==4},95000)
    preferred=r.picks.filter(i=>options.some(x=>x[0]===i))
    if(!preferred.length)throw Error()
   }catch{out.textContent='Llama 3.2 unavailable. Check Ollama or use the offline planner.';return}
  }else if(ai){
   try{
    out.textContent='Checking on-device model…'
    if(!globalThis.LanguageModel||await LanguageModel.availability()!=='available')throw Error()
    model=await LanguageModel.create()
    const opts=mealOptions(db.f,foods).filter(r=>r.best.total<=cap).slice(0,35).map(r=>[r.idx,r.name,r.protein])
    const answer=await model.prompt('Pick up to six varied meal IDs for today using these data. Return only a JSON array of integers. Never give weight-loss advice. '+JSON.stringify({facts:facts(),workout:planFor(today).title,options:opts}))
    const a=JSON.parse(answer)
    if(!Array.isArray(a)||!a.some(n=>opts.some(x=>x[0]===n)))throw Error()
    preferred=a.filter(n=>opts.some(x=>x[0]===n))
   }catch{out.textContent='Local AI unavailable or no usable answer. Use Plan today or Plan 7 days for the offline planner.';return}finally{model?.destroy?.()}
  }
  if(out!==$('planStatus')||!modal.open||v!==$('allCap').value){out.textContent='Budget changed. Generate again.';return}
  if(maxTime!==(+$('prepCap')?.value||0)){out.textContent='Prep time changed. Generate again.';return}
  const plan=draft(days,cap-prior,++seed,preferred,maxTime)
  if(!plan){out.textContent='No full menu found in this budget. Try more prep time, adding pantry items or planning one day. Your saved plan is unchanged.';return}
  plan.cap=cap;page=0;meta().menu=plan;save();menu();$('planStatus').textContent=(ai?(ai==='personal'?'Past meals and pantry · ':'Local AI · ')+new Set(plan.ids.filter(i=>preferred.includes(i))).size+' suggested dishes used. ':'Offline plan. ')+'Tap a dish for its recipe.'
 }
 function alternative(m,n){
   const ids=m.ids.slice(),start=n-n%4
   const options=mealOptions(db.f,foods).filter(x=>!ids.slice(start,start+4).includes(x.idx)&&slotOK(x.idx,n%4)&&(!m.maxTime||x.time<=m.maxTime))
   for(const x of options){
    ids[n]=x.idx
    if(fit(m,accounting(m,ids)))return x
   }
 }
 function handle(a,n){
  if(a==='check')return check()
  if(a==='rest')return openBox('Rest suggested','<p>Your check-in flagged pain or very low energy. You can rest today. Avoid painful movements and seek guidance if symptoms persist.</p>'+act('check','Review check-in')+secondary('close','Done'))
  if(a==='history')return openBox('Seven days',Array.from({length:7},(_,i)=>{const k=moveDay(today,i-6),d=meta().days[k];return '<div class="fdLine"><span>'+k+'<small>'+(d?d.sleep+' h · '+d.sore+' soreness':'No entry')+'</small></span><b>'+(d?status(k):'—')+'</b></div>'}).join('')+act('check','Back'))
  if(a==='clear'){delete meta().days[today];return rerender('Check-in cleared')}
  if(a==='save'){
   const p=meta(),sleep=$('slHours').value
   if(!sleep.trim()||!validInput())return $('pulseErr').textContent='Enter hours slept between 0 and 24.'
   function validInput(){return $('slHours').reportValidity()&&+sleep>=0&&+sleep<=24}
   p.days[today]={sleep:+sleep,sore:$('slSore').value,energy:$('slEnergy').value};p.adult=$('slAge').value==='18 or older';p.haptics=!!$('slTap').checked
   return rerender(status(today))
  }
  if(a==='menu'){const plan=meta().menu;if(plan)page=Math.min(Math.ceil(plan.ids.length/28)-1,Math.max(0,Math.floor((Date.parse(today)-Date.parse(plan.day))/604800000)));if(tab==='Fuel'&&!modal.open&&$('serves')?.value&&!mealUpdate())return;return menu()}
  if(a==='personal')return generate(n,'personal')
  if(a==='desktop')return generate(n,'desktop')
  if(a==='build'||a==='smart')return generate(a==='smart'?1:n,a==='smart')
  if(a==='page'){page=n;return menu()}
  if(a==='purchase')return purchase()
  if(a==='bought')return recordPurchase()
  if(a==='receipts')return purchases()
  if(a==='unbuy'){
   const r=meta().purchases?.[n]
   if(!r||Object.entries(r.stock).some(([k,q])=>(db.f.have[k]||0)<q))return menu('Some stock has been used. Undo those meals first.')
   for(const [k,q] of Object.entries(r.stock))db.f.have[k]-=q
   meta().purchases.splice(n,1);save();render();return purchases()
  }
  if(a==='cook')return cook(n)
  if(a==='cooked')return cooked()
  if(a==='eat'){
   const b=db.meals[n]
   if(!b?.batch||stockOf(b)<1||!included({},b.idx))return menu('This serving is unavailable.')
   db.meals.unshift({idx:b.idx,used:{},fromBatch:b.batch,day:today,group:b.group||'Snacks'})
   save();render();return menu('Leftover logged without another pantry deduction.')
  }
  if(a==='favorite'){
   const saved=db.f.favorites??=[]
   if(!recipes[n])return
   if(saved.includes(n))saved.splice(saved.indexOf(n),1)
   else saved.push(n)
   save();return menu(saved.includes(n)?'Saved for future suggestions.':'Removed from favourites.')
  }
  if(a==='swap'){
   const m=meta().menu
   if(!m||linked(m,n)||!recipes[m.ids[n]])return
   const choice=alternative(m,n)
   if(choice){m.ids[n]=choice.idx;save();return menu('Dish changed. The full basket still fits.')}
   $('planStatus').textContent='No alternative for this meal fits the remaining budget and preferences.'
   $('planStatus').scrollIntoView?.()
  }


 }
 return {redraw:menu,valid,status,adjust,facts,strip,draft,handle,alternative,accounting,stockOf,costFunction,spent}
})()
