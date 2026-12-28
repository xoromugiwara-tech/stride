{
 db=defaults();initGym(db);db.f.serves=2;db.pulse={adult:false,haptics:false,days:{}}
 assert.equal(diary.household.length,54)
 assert.ok(diary.household.every(x=>x.v.length===12&&x.v[0]>0&&x.basis))
 const m=pulse.draft(30,1500000)
 assert.equal(m.ids.length,120)
 for(let i=0;i<120;i+=4)assert.equal(new Set(m.ids.slice(i,i+4)).size,4)
 for(let i=0;i<120;i+=4)for(const id of m.ids.slice(i+1,i+3)){
  assert.ok(['rice','atta','oats','moong','chickpeas'].some(k=>recipes[id][2][k]))
  assert.ok(![3,7,9,16].includes(id))
 }
 db.pulse.menu=m
 assert.equal(readBackup(JSON.stringify(db)).pulse.menu.ids.length,120)
 const req={}
 for(const id of m.ids)for(const [k,q] of Object.entries(recipes[id][2]))req[k]=(req[k]||0)+q*2
 assert.equal(pulse.costFunction(db.f)(req),pulse.accounting(m).total)
 assert.ok(pulse.accounting(m).total<=m.cap)
 assert.equal(pulse.draft(30,1),null)
 assert.equal(pulse.draft(2,99999),null)
 const plan=db.pulse.menu=pulse.draft(1,300000,1,[],30)
 const total=pulse.accounting(plan).total
 assert.ok(total>0)
 const before=JSON.stringify(db.f.have)
 click('pulse:menu');click('pulse:purchase')
 const basket=pulse.accounting(plan).best.lines
 basket.forEach((l,i)=>{$('buyN'+i).value=String(l.n);$('buyPrice'+i).value=String(l.cents/l.n/100)})
 assert.equal(before,JSON.stringify(db.f.have))
 click('pulse:bought')
 assert.equal(pulse.spent(today,1),total)
 assert.equal(pulse.accounting(plan).best.total,0)
 const full=JSON.stringify(db.f.have)
 click('pulse:cook:0');$('mealKept').value='1';click('pulse:cooked')
 assert.equal(db.meals.length,1)
 for(const [k,q] of Object.entries(recipes[plan.ids[0]][2]))assert.equal(db.f.have[k],JSON.parse(full)[k]-q*2)
 assert.equal(pulse.accounting(plan).open.length,3)
 assert.equal(pulse.accounting(plan).total,total)
 const cookedStock=JSON.stringify(db.f.have)
 click('pulse:eat:0')
 assert.equal(diary.rows(today).length,2)
 assert.equal(JSON.stringify(db.f.have),cookedStock)
 assert.equal(pulse.stockOf(db.meals[1]),0)
 assert.equal(readBackup(JSON.stringify(db)).meals.length,2)
 undoMeal(1);assert.equal(db.meals.length,2)
 undoMeal(0);assert.equal(pulse.stockOf(db.meals[0]),1)
 undoMeal(0);assert.equal(JSON.stringify(db.f.have),full)
 click('pulse:unbuy:0');assert.equal(pulse.spent(today,1),0)
 assert.ok(Object.values(db.f.have).every(x=>!x))
 assert.equal(pulse.accounting(plan).total,total)
 console.log('Nutrition passed: 54 foods, 30 days, shared pack accounting, purchase, batch cooking, leftovers, rollback and restore')
}
