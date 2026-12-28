function gymAction(a,k,j){
 const g=gym(),w=db.active,n=Number(k),i=Number(j),val=id=>$(id).value,num=id=>Number(val(id))
 const validAll=()=>[...modal.querySelectorAll('input[type=number]')].every(el=>el.reportValidity())
 switch(a){
 case 'begin':return pulse.status(today)==='Rest suggested'?pulse.handle('rest'):launch(planFor(today))
 case 'map':muscleView=k;selectedZone='';return updatePlate()
 case 'orbit':return orbitModel(k)
 case 'aspect':
  aspect=k
  if(selectedZone&&(k==='Front'&&!frontPlate[selectedZone]||k==='Back'&&!backPlate[selectedZone]))selectedZone=''
  return updatePlate()
 case 'expandMap':return zoomPlate()
 case 'zone':
  subMuscle='';selectedZone=selectedZone===k?'':k
  if(selectedZone&&aspect==='Front'&&!frontPlate[k]&&backPlate[k])aspect='Back'
  else if(selectedZone&&aspect==='Back'&&!backPlate[k]&&frontPlate[k])aspect='Front'
  return updatePlate()
 case 'maphelp':return openBox('Reading the map','<p>Session highlights the workout you are viewing. Select a region or a muscle name to isolate it. Select it again to clear. Volume counts working sets over seven days by primary muscle. Gaps highlights areas with no working sets in that period.</p><p>Load is a training log estimate. Each set adds a fraction based on effort, falling by half every two days. Orange indicates high recent load, peach moderate, ivory light and grey no history.</p><small>This is not a measurement of physical recovery. Choose any region to see related exercises.</small>')
 case 'zonebrowse':return findMoves('browse',k)
 case 'library':return findMoves()
 case 'libraryBack':return panels.back()
 case 'moreMoves':searchLimit+=25;return listMoves()
 case 'clearMoves':$('lookup').value='';$('area').value=$('gear').value='All';if($('lookup').dataset)delete $('lookup').dataset.pins;searchLimit=18;listMoves();return $('lookup').focus?.()
 case 'favorites':{
  const search=$('lookup')
  if(search.dataset)search.dataset.pins=search.dataset.pins==='1'?'0':'1'
  searchLimit=18;return listMoves()
 }
 case 'pin':case 'guidePin':{
  g.pins=g.pins.includes(k)?g.pins.filter(v=>v!==k):[...g.pins,k];save()
  if(a==='pin'){listMoves();return}
  const control=modal.querySelector?.('[data-do^="guidePin:"]')
  if(control){control.textContent=g.pins.includes(k)?'Remove favourite':'Save favourite';control.setAttribute('aria-pressed',String(g.pins.includes(k)))}
  return
 }
 case 'addFromGuide':{
  if(!w||!exercises[k]||w.items.some(m=>m.id===k))return
  w.items.push({...targetFor(k),done:[],kg:previous(k)?.done.at(-1)?.kg||0})
  save();render()
  const ctl=modal.querySelector?.('[data-do^="addFromGuide:"]')
  if(ctl){ctl.textContent='Added to current workout';ctl.disabled=true}
  return
 }
 case 'cue':return cue(k,+j)
 case 'guide':return teach(k)
 case 'newmove':return newMovement()
 case 'makeMove':{
 let name=val('moveName').trim().replace(/[<>]/g,'')
 if(!name)return $('moveName').focus()
 let id='u_'+uid();g.custom[id]=[name,val('moveZone'),val('moveType'),val('cue').trim()||'Your custom exercise.','custom']
 installMove(id,...g.custom[id]);g.pins.push(id);save();findMoves(picker);$('lookup').value=name;return listMoves()}
 case 'planner':return planConfig()
 case 'saveSchedule':{
 let mode=val('scheduleMode'),rs=[...modal.querySelectorAll('#rotateFields select')].map(el=>el.value).filter(Boolean)
 if(mode==='Rotation'&&!rs.length)return studioError('Create a routine and choose at least one rotation slot.')
 let sched={};for(let d of weekOrder())if(val('daySlot'+d))sched[d]=val('daySlot'+d)
 if(JSON.stringify(rs)!==JSON.stringify(g.rotation))g.pointer=0
 g.mode=mode;g.schedule=sched;g.rotation=rs
 if(mode==='Weekly'&&Object.values(sched).some(r=>r!=='rest'))db.p.days=weekOrder().filter(d=>sched[d]&&sched[d]!=='rest')
 return rerender('Schedule updated')}
 case 'routine':return routineView(n)
 case 'template':return template(n)
 case 'loadTemplate':{
 let [name,rows]=starterPlans[n]
 for(let [title,ids] of rows){
 let r=newRoutine(title);r.items=ids.map(id=>({...targetFor(id),...(n===3?{target:5,sets:5}:{} )}));g.routines.push(r)
 }
 save();render();return planConfig()}
 case 'create':draft=newRoutine();return editRoutine()
 case 'edit':draft=clone(g.routines[n]);return editRoutine()
 case 'configure':case 'up':case 'remove':case 'addDraft':case 'saveDraft':{
 draft.title=val('routineName').trim()
 if(a==='configure')return configure(n)
 if(a==='up'){draft.items.splice(n-1,0,...draft.items.splice(n,1));draft.items.forEach(m=>m.pair=false);return editRoutine()}
 if(a==='remove'){draft.items.splice(n,1);if(draft.items[n])draft.items[n].pair=false;return editRoutine()}
 if(a==='addDraft')return findMoves('draft')
 if(!draft.title||!draft.items.length)return studioError('Enter a name and add at least one exercise.')
 let index=g.routines.findIndex(r=>r.key===draft.key)
 if(index===-1)g.routines.push(draft);else g.routines[index]=draft
 save();go('Training');return notice('Routine saved')}
 case 'updateSlot':{
 if(!validAll())return
 let t=draft.items[slot]
 Object.assign(t,{target:num('aim'),sets:num('setCount'),rest:num('breakTime'),method:val('method'),note:val('slotNote'),pair:!!$('pair')?.checked})
 if(exercises[t.id][5]){t.kg=num('load');t.inc=num('stepKg')}return editRoutine()}
 case 'pick':{
 if(picker==='draft'){if(!draft.items.some(m=>m.id===k))draft.items.push(targetFor(k));return listMoves()}
 let m=targetFor(k)
 if(picker==='swap'){let old=w.items[w.index];Object.assign(m,{pair:old.pair,sets:old.sets,rest:old.rest??g.rest});if(!!exercises[old.id][4]===!!exercises[k][4])m.target=old.target
 if($('permanent')?.checked)db.p.swaps[old.id]=k
 w.items[w.index]=m}
 else {w.index=w.items.length;w.items.push(m)}
 m.done=[];m.kg=previous(k)?.done.at(-1)?.kg||0;rerender();return scrollTo(0,0)}
 case 'backPicker':if(picker==='draft')return editRoutine();return closeBox()
 case 'launch':case 'light':return launch(fromRoutine(g.routines[n],a==='light'))
 case 'once':if(!validDate(val('once')))return studioError('Choose a valid date.');delete db.choices[val('once')];g.oneDay[val('once')]=g.routines[n].key;return rerender('One-time workout scheduled')
 case 'dropRoutine':return openBox('Remove routine?','<p>Remove this routine and its schedule? Logged workouts are kept.</p>'+btn('deleteRoutine:'+n,'Remove routine')+secondary('close','Cancel'))
 case 'deleteRoutine':{
 let key=g.routines[n].key;g.routines.splice(n,1);for(let map of [g.schedule,g.oneDay])for(let d in map)if(map[d]===key)delete map[d]
 g.rotation=g.rotation.filter(v=>v!==key);g.pointer=0;if(!g.rotation.length)g.mode='Weekly'
 return rerender('Routine removed')}
 case 'swap':case 'addmove':{
 if(a==='swap'&&w.items[w.index].done.length)return openBox('Swap exercise','<p>Undo the current exercise’s recorded sets before swapping, or add a new exercise to keep them.</p>'+btn('addmove','Add exercise'))
 findMoves(a)
 if(a==='swap')$('matches').insertAdjacentHTML('beforebegin','<label class="flex"><input id="permanent" type="checkbox">Remember swap for standard workouts</label>');return}
 case 'changeSet':return editActiveSet(w,n)
 case 'changeSetSave':return saveActiveSet(w,n,i)
 case 'log':return logStudioSet(w,w.items[w.index])
 case 'extend':if(w.rest>secs(w)){w.breakLength=(w.breakLength||w.rest-secs(w))+15;w.rest+=15;save()}return ticks()
 case 'swapsClear':db.p.swaps={};return rerender('Remembered swaps cleared')
 case 'sessionOpts':{
 let m=w.items[w.index];return openBox('Session options',field('restSet','Rest for this exercise · seconds',m.rest??g.rest,0,900)+'<label class="field">Note<input id="sessionNote" maxlength="180" value="'+esc(m.note||'')+'"></label><label class="field">Training date<input id="sessionDate" type="date" value="'+(w.logDate||today)+'" max="'+today+'"></label>'+btn('applyOpts','Apply')+secondary('plates','Plate calculator'))}
 case 'applyOpts':if(!validAll()||!validDate(val('sessionDate'))||val('sessionDate')>today)return studioError('Check the date and rest interval.');w.logDate=val('sessionDate');w.items[w.index].rest=num('restSet');w.items[w.index].note=val('sessionNote');return rerender()
 case 'plates':return plates()
 case 'math':{
 if(!validAll())return
 let sizes=val('pairs').split(',').map(Number)
 if(sizes.length>30||!sizes.every(p=>Number.isFinite(p)&&p>=.1&&p<=100&&Math.abs(p*100-Math.round(p*100))<1e-6))return $('plateResult').textContent='Enter up to 30 pairs, each from 0.1 to 100 kg.'
 g.plates=sizes.join(', ');g.bar=num('barKg');save()
 let p=plateSplit(num('totalKg'),g.bar,sizes)
 $('plateResult').innerHTML=p?'<div class="mutebox"><h3>'+p.total+' kg total</h3><p>'+(p.plates.length?p.plates.join(' + ')+' kg on each side':'Bar only')+'</p>'+(p.total!==num('totalKg')?'<small>Closest available load below target.</small>':'')+'</div>':'Target is lighter than the bar.';return}
 case 'allTrends':return openRecords()
 case 'trend':return exerciseTrend(k)
 case 'measure':return exerciseTrend(k,(cardioIDs.has(k)?['Seconds','Distance']:exercises[k][4]?['Seconds']:['Reps','Weight','Volume','Est. 1RM'])[i])
 case 'weigh':return weigh()
 case 'saveWeight':{
 let d=val('weighDate');if(!validDate(d)||d>today||!valid('weighKg'))return studioError('Check the date and weight.')
 g.weights=g.weights.filter(row=>row[0]!==d);g.weights.push([d,num('weighKg')]);return rerender('Weight saved')}
 case 'pickWeight':if(g.weights[n]){ $('weighDate').value=g.weights[n][0];weightDayChanged();$('weighKg').focus();$('weighKg').select?.() }return
 case 'removeWeight':{
  const row=g.weights[n];if(!row)return
  return openBox('Remove entry?','<p>'+row[1]+' kg · '+row[0]+'</p>'+secondary('close','Keep entry')+B('confirmWeight:'+n,'Remove entry','text'))
 }
 case 'confirmWeight':if(g.weights[n]){g.weights.splice(n,1);save();render()}return weigh()
 case 'manual':if(w)return notice('Finish or discard the active workout first.');return openBox('Log a past workout','<label class="field">Workout date<input type="date" id="pastDay" value="'+today+'" max="'+today+'"></label>'+select('pastPlan','Session',[...plans.map((r,i)=>[i,r[0]+' '+r[1]]),...g.routines.map(r=>[r.key,esc(r.title)])],0)+'<small>Enter your sets from that session and finish to add it to history.</small>'+btn('pastStart','Enter sets'))
 case 'pastStart':{
 let d=val('pastDay'),r=routine(val('pastPlan'));if(!validDate(d)||d>today)return studioError('Choose a valid past date.')
 let session=r?fromRoutine(r):build(num('pastPlan'),db.p,db.h);launch(session);db.active.logDate=d;db.active.manual=true;return rerender()}
 case 'partial':{
 if(!w?.items.some(m=>recordSets(m).length))return notice('Log a working set before saving a partial workout')
 w.partial=w.items.some(m=>m.sets!==m.done.length)
 w.items=w.items.filter(m=>recordSets(m).length).map(m=>({...m,sets:m.done.length}));w.index=0
 return finish()}
 case 'deleteHistory':return openBox('Delete session?','<p>Delete '+esc(db.h[n].title)+' from '+db.h[n].day+'? This removes its sets and XP from your statistics.</p>'+btn('removeHistory:'+n,'Delete session')+secondary('history:'+n,'Keep session'))
 case 'removeHistory':db.h.splice(n,1);return rerender('Session deleted')
 case 'history':return showHistory(n)
 case 'editLog':return correctEntry(n,i)
 case 'correct':if(!validAll())return
 db.h[n].items[i].done.forEach((z,p)=>{z.reps=num('correctRep'+p);if($('correctKg'+p))z.kg=num('correctKg'+p);if($('correctKm'+p))z.km=num('correctKm'+p)})
 return rerender('Set history updated')
 case 'redate':if(!validDate(val('correctDate'))||val('correctDate')>today)return studioError('Choose a valid date.');db.h[n].day=val('correctDate');db.h=timeline(db.h);return rerender('Date updated')
 case 'saveCopy':{
  const work=db.h[n].items.filter(m=>recordSets(m).length)
  if(!work.length)return notice('No working sets to copy')
  draft=newRoutine(db.h[n].title)
  draft.items=work.map(m=>({...targetFor(m.id),sets:Math.min(12,recordSets(m).length),target:m.target,kg:recordSets(m).at(-1).kg||0}))
  return editRoutine()
 }
 case 'yearGrid':return openBox('Year in sets',yearPanel())
 case 'browseMonth':return turnCalendar(k)
 case 'resetHistory':if($('historyFilter')){$('historyFilter').value='';$('historyFilter').focus()}return updateHistory('')
 case 'moreHistory':return updateHistory()
 case 'ondate':return openBox(pretty(k),db.h.map((z,idx)=>z.day===k?B('history:'+idx,esc(z.title)+' · '+z.xp+' XP','secondary'):'').join('')||'<p>No workouts logged.</p>')
 case 'data':return dataBox()
 case 'importCsv':return importBox()
 case 'confirmCsv':return confirmCsv()
 case 'csv':return download('Stride-workouts.csv',exportRows(),'text/csv')
 case 'weighCsv':return download('Stride-weight.csv','Date,Weight (kg)\n'+g.weights.map(a=>a.join(',')).join('\n'),'text/csv')
 case 'restoreNow':if(restoreCandidate){let old=db;try{mobile.reset();db=restoreCandidate;fuelMode=db.f.pantryOnly?'Pantry only':'Budget';mealQuery='';mealType='All';cookFilter='Any time';resultLimit=12;diary.clearDrinkUndo();initGym(db);save();if(!storage)throw Error();go('Today');restoreCandidate=null;notice('Backup restored')}catch{db=old;initGym(db);save();go('Today');notice('Could not restore backup')}}return
 default:return false
 }
}

