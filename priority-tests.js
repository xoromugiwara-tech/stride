{
const original=structuredClone(db)
db=defaults();initGym(db)
assert.equal(new Set(recipes.map(r=>r[0])).size,210)
for(let diet of ['Vegan','Vegetarian','Includes eggs'])for(let serves of [1,3,12]){
 Object.assign(db.f,{diet,serves,exclude:['peanuts'],have:{rice:260,moong:230}})
 const week=weekDraft(80000)
 assert.ok(weekCost(week)<=80000)
 const allowed=mealOptions(db.f,foods)
 assert.ok(week.every(id=>allowed.some(m=>m.idx===id)))
 assert.ok(allowed.every(m=>!m.items.some(i=>i.key==='peanuts')))
 assert.ok(allowed.every(m=>m.best.total===weekCost([m.idx])))
}
db=defaults();initGym(db)
assert.equal(weekDraft(0).length,0)
db.f.have={rice:800,curd:1500}
assert.equal(weekDraft(0).length,7)
$('weekBudget').value='900'
planWeek();assert.equal(db.f.week.length,7)
let old=db.f.week[0];planWeek(0);assert.notEqual(old,db.f.week[0])
assert.ok(weekCost(db.f.week)<=90000)
assert.doesNotThrow(()=>readBackup(JSON.stringify(db)))
assert.match(modal.innerHTML,/Unused groceries/)
let invalid=structuredClone(db);invalid.f.week[0]=-1;assert.throws(()=>readBackup(JSON.stringify(invalid)))
const marketData={pin:'522001',asOf:new Date().toISOString(),items:foods.flatMap(x=>x.offers.map(o=>({store:o.store,key:x.key,unit:x.unit,qty:o.qty,available:true,price:12.34})))}
market=readMarket(marketData,'522001')
assert.equal(packPrice(db.f,foods[0].key,foods[0].offers[0]),12.34)
assert.throws(()=>readMarket(marketData,'522002'))
assert.throws(()=>readMarket({...marketData,asOf:'2020-01-01'},'522001'))
assert.throws(()=>readMarket({...marketData,items:[]},'522001'))
market=null
const move=n=>({id:'push',target:8,sets:2,done:[{kg:0,reps:n},{kg:0,reps:n}]})
const history=n=>[today,moveDay(today,-1)].map(day=>({day,items:[move(n)],xp:10,seconds:90}))
assert.equal(makeMove('push',db.p,history(8)).target,9)
assert.equal(makeMove('push',db.p,history(6)).target,7)
assert.equal(makeMove('push',db.p,history(8).slice(0,1)).target,8)
db.h=history(8)
assert.ok(monthSummary(today.slice(0,7)).sets>=2)
monthReport();assert.match(modal.innerHTML,/Monthly report/)
coach();assert.match(modal.innerHTML,/sessions in the last seven days/)
assert.equal(Object.keys(poses).length,17)
for(let id in poses){
 for(let index=0;index<=20;index++)assert.doesNotMatch(demoPose(id,index/20),/NaN|undefined|Infinity/)
 teach(id);assert.match(modal.innerHTML,/poseDemo/)
}
for(let page of ['Today','Training','Fuel','Progress']){go(page);assert.match(toolsForPage(),/hubStrip/)}
db=original;initGym(db);closeBox();save();go('Today')
console.log('Passed 210 dishes, diet and price matrices, weekly plans, substitutions, PIN validation, coaching, monthly records and 357 poses')
}
