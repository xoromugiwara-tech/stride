{
 db=defaults();initGym(db);today=day='2026-12-28'
 const p={...db.p,days:[1,3,5],startDay:today,place:'Home',gear:[],minutes:30}
 db.p=p
 const logs=(id='push',sets=2,n=2,reps=8,effort=7)=>Array.from({length:n},(_,i)=>({id:0,day:moveDay(today,-i-1),title:'Training',seconds:120,xp:10,items:[{id,target:8,sets,done:Array.from({length:sets},()=>({reps,effort,type:'Work',kg:0}))}]}))
 let number=0
 for(let place of trainingPlaces)for(let goal of ['Strength','Stamina','Balance'])for(let minutes of trainingMinutes)for(let sets of [1,2,3])for(let difficulty of [0,1,2]){
  for(const gear of [[],Object.keys(trainingGear)]){
   const profile={...p,place,goal,minutes,sets,difficulty,gear}
   gym().rest=[0,60,90,900][number%4]
   const w=adaptiveWorkout(today,profile,[])
   assert.ok(w.adaptive&&w.items.length>0)
   assert.equal(w.items.length,new Set(w.items.map(m=>m.id)).size)
   assert.ok(duration(w)<=minutes,JSON.stringify(w))
   for(const m of w.items){
    assert.ok(m.target>0&&m.sets>=1&&m.sets<=sets)
    const spec=movementPool.find(r=>r[0]===m.id)
    assert.ok(!spec[2]||equipmentFor(profile).includes(spec[2]))
    assert.ok((spec[3]||0)<=difficulty)
    if(!gear.length)assert.ok(!exercises[m.id][5]&&!['c163','c572'].includes(m.id))
   }
   number++
  }
 }
 gym().rest=60
 const gymPlan=adaptiveWorkout(today,{...p,place:'Gym',gear:['machine','cable']},[])
 assert.ok(gymPlan.items.some(m=>m.id==='c424'))
 assert.ok(gymPlan.items.some(m=>m.id==='c641'||m.id==='c881'))
 assert.ok(adaptiveWorkout(today,{...p,place:'Calisthenics',gear:['bar','db']},[]).items.some(m=>m.id==='c163'))
 assert.deepEqual(equipmentFor({...p,place:'Home',gear:['machine','db']}),['db'])
 assert.ok(adaptiveWorkout(today,{...p,place:'Mixed',gear:['db']},[]).items.some(m=>m.id==='row'))
 assert.equal(adaptiveWorkout(today,{...p,gear:undefined,equipment:true},[]).items.some(m=>m.id==='row'),true)
 for(const flag of ['partial','recoveryAdjusted','warm','drop','future','short','limited']){
  const h=logs('push',2,3)
  h.forEach(w=>{
   if(flag==='warm'||flag==='drop')w.items[0].done.forEach(v=>v.type=flag==='warm'?'Warm-up':'Drop')
   else if(flag==='future')w.day=moveDay(today,1)
   else if(flag==='short')w.items[0].done.pop()
   else if(flag==='limited')w.items[0].recoveryLimited=true
   else w[flag]=true
  })
  assert.equal(makeMove('push',p,h).target,8,flag)
 }
 assert.equal(makeMove('push',p,logs()).target,9)
 assert.equal(makeMove('push',p,logs('push',2,2,8,10)).target,7)
 let sameDay=logs();sameDay[0].day=sameDay[1].day
 assert.equal(makeMove('push',p,sameDay).target,8)
 const mixed=logs('row');mixed[0].items[0].done.forEach(v=>v.kg=12)
 assert.equal(makeMove('row',p,mixed).target,8)
 const plateau=makeMove('push',p,logs('push',2,6,6))
 db.h=logs('push',2,6,6);trainingReview();assert.match(modal.innerHTML,/Possible plateau · 0 of 6/);db.h=[];closeBox()
 assert.ok(plateau.plateau&&/plateau/.test(plateau.reason))
 const tired=adaptiveWorkout(today,p,logs('push',6,1))
 assert.ok(tired.items.every(m=>!anatomy[m.id].includes('Chest')))
 assert.match(tired.planNote,/High recent load/)
 const light=adaptiveWorkout(today,p,logs('push',4,1))
 assert.ok(light.items.some(m=>m.recoveryLimited&&m.sets===1))
 assert.equal(scheduled(moveDay(today,1)).id,4)
 assert.equal(scheduled(moveDay(today,2)).slot,1)
 today=day=moveDay(today,2)
 const catchup=scheduled(today)
 assert.equal(catchup.slot,0);assert.match(catchup.planNote,/missed/)
 assert.equal(scheduled(moveDay(today,1)).id,4)
 assert.equal(scheduled(moveDay(today,2)).slot,1)
 db.h=[{...catchup,day:today,items:logs()[0].items,seconds:300,xp:10}]
 today=day=moveDay(today,2)
 assert.equal(scheduled(today).slot,1)
 db.choices[today]=2;assert.equal(scheduled(today).id,2);delete db.choices[today]
 gym().oneDay[today]='rest';assert.equal(scheduled(today).id,4);delete gym().oneDay[today]
 const r=newRoutine('Manual');r.items=[targetFor('push')];gym().routines.push(r);gym().schedule[5]=r.key
 assert.equal(planFor(today).title,'Manual')
 gym().schedule={}
 db.pulse={adult:false,days:{[today]:{energy:'Low',sore:'Mild',sleep:7}}}
 assert.ok(planFor(today).recoveryAdjusted)
 db.pulse.days[today].sore='Pain';assert.equal(planFor(today).id,4)
 delete db.pulse
 db.h=[]
 db.p.startDay=today
 const backup=JSON.stringify(db);assert.equal(readBackup(backup).p.minutes,30)
 for(const bad of [{minutes:0},{gear:['invalid']},{place:'wrong'},{startDay:'oops'}])assert.throws(()=>readBackup(JSON.stringify({...db,p:{...db.p,...bad}})))
 const legacy=defaults();assert.ok(readBackup(JSON.stringify(legacy)))
 today=day=dateKey()
 const w={id:0,title:'Test',items:[makeMove('push',p,[])]}
 launch(w);$('reps').value=5;$('weight').value=0;$('setType').value='Warm-up';click('log')
 assert.equal(workingGoal(db.active.items[0]),2);assert.equal(earned(db.active),10)
 click('undo:0');assert.equal(db.active.items[0].sets,2)
 click('log');$('setType').value='Work';$('reps').value=8;click('log');click('log');click('finish')
 assert.equal(db.h[0].xp,10)
 assert.equal(progressionRecords('push',db.h)[0].sets,2)
 assert.equal(muscleSummary(db.h,today).Chest.sets,2)
 console.log('Adaptive training passed',number,'profile combinations, progression exclusions, recovery, plateaus, rescheduling, custom plans, warm-ups and backup migration')
}
