{
 db=defaults();initGym(db);go('Today')
 for(let p of [.1,.25,1.25,10,20]){let target=20+2*p;assert.ok(plateSplit(target-.01,20,[p]).total<=target-.01);assert.equal(plateSplit(target,20,[p]).total,target)}
 click('diary:today');click('diary:drink');assert.ok(toolsForPage().includes('250 ml water'))
 db.p.sets=1;click('start:0');const w=db.active,m=w.items[0];$('setType').value='Warm-up';$('reps').value=4;$('weight').value=0;click('log');click('lessset');assert.equal(workingGoal(m),1);assert.ok(!app.innerHTML.includes('data-do="lessset"'));w.index=1;click('log');$('setType').value='Work';click('log');click('partial');assert.equal(db.h[0].items.length,1);assert.equal(db.h[0].xp,5);click('history:0');assert.ok(modal.innerHTML.includes('deleteHistory:0'));click('saveCopy:0');assert.equal(draft.items[0].sets,1)
}

// A saved workout from 3.5 could have only warm-ups and no work left.
{
 db=defaults();initGym(db);go('Today');click('start:0')
 const m=db.active.items[0]
 m.sets=1;m.done=[{type:'Warm-up',extraWarmup:true,kg:0,reps:3}]
 const bad=structuredClone(db);bad.active.key='custom';bad.active.items[0].done={}
 assert.throws(()=>readBackup(JSON.stringify(bad)))
 db=readBackup(JSON.stringify(db));initGym(db);initGym(db);go('Active')
 assert.equal(workingGoal(db.active.items[0]),1)
 click('undo:0');assert.equal(db.active.items[0].sets,1)
 assert.equal(db.active.items[0].done.length,0)
 db.active.items[0].entryDraft={reps:'11'}
 $('reps').value='11';$('weight').value='2';$('setType').value='Work';click('log')
 assert.equal(db.active.items[0].entryDraft,undefined)
 db.active.items[0].entryDraft={reps:'21'}
 click('partial')
 assert.equal(db.h[0].xp,5)
 assert.equal(db.h[0].items[0].entryDraft,undefined)
 assert.equal(db.h[0].items[0].done.length,1)
}
console.log('Audit passed for plates, water, warm-ups, partial XP, copy, history, drafts and legacy session recovery')

{
 db=defaults();initGym(db);go('Fuel')
 const all=diary.dishes(),seen=new Set()
 for(const serves of [1,2,5,12])for(const diet of ['Vegetarian','Vegan','Includes eggs']){
  Object.assign(db.f,{diet,serves})
  for(const r of mealOptions(db.f,foods)){
   seen.add(r.idx);assert.equal(r.protein,Math.round(all[r.idx].v[1]))
  }
 }
 assert.equal(seen.size,210)
 assert.ok(app.innerHTML.includes('AI nutritionist'))
 for(const [route,hidden] of [['mobile:chat','mobile:model'],['pulse:menu','pulse:smart'],['prices','updateLocal'],['localPrices','pinCode'],['shop:open','shopLat'],['coach','explainPlan']]){
  closeBox();click(route);assert.ok(modal.innerHTML.includes('Coming soon'),route)
  assert.ok(!modal.innerHTML.includes(hidden),route+' includes '+hidden)
 }
 closeBox();click('shop:open');assert.ok(modal.innerHTML.includes('Use store price'))
 console.log('Availability labels and all 210 recipe portions passed')
}