let csvPreview
function readGrid(raw){
 let quoted=false,cells=[],cell='',lines=[],sep=(raw.split(/\r?\n/)[0].split(';').length>3?';':',')
 for(let i=0;i<=raw.length;i++){
 let c=raw[i]??'\n'
 if(c==='"'&&(quoted||!cell)){if(quoted&&raw[i+1]==='"'){cell+='"';i++}else quoted=!quoted}
 else if(!quoted&&(c===sep||c==='\n')){cells.push(cell.trim());cell='';if(c==='\n'){if(cells.some(Boolean))lines.push(cells);cells=[]}}
 else cell+=c
 }
 if(quoted||!lines.length)throw Error('Unreadable CSV')
 return lines
}
function parseSessions(raw,units='kg'){
 let rows=readGrid(raw),h=rows.shift().map(s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')),sessions=new Map,skips=0,custom={},added=new Map
 const flatten=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
 const known=new Map(Object.entries(exercises).map(([id,x])=>[flatten(x[0]),id]))
 for(let row of rows){
 const v=(...ns)=>ns.map(k=>row[h.indexOf(k)]).find(Boolean)||''
 let stamp=v('date','starttime','workoutdate'),d=stamp.slice(0,10)
 if(!validDate(d)&&/^\d{1,2} [a-zA-Z]{3,9} \d{4}/.test(stamp))d=dateKey(new Date(stamp.match(/^\d{1,2} [a-zA-Z]{3,9} \d{4}/)[0]+' 12:00'))
 let name=v('exercisetitle','exercisename','exercise'),title=v('workoutname','title','workout')||'Imported workout'
 let reps=Number(v('reps','repetitions')),time=v('seconds','durationseconds','time'),seconds=time?time.split(':').reduce((s,i)=>s*60+Number(i),0):0
 let kg=Number((v('weightkg','weightlbs','weightlb','weight')||'0').replace(',','.')),lb=(!v('weightkg')&&(v('weightlbs','weightlb')||/lb/i.test(v('weightunit')||units)))
 if(lb)kg=tidy(kg*.45359237)
 const type=v('settype','setorder','type','kind').toLowerCase()
 if(!name||!validDate(d)||d>today||(!reps&&!seconds)||!Number.isInteger(reps)||!Number.isFinite(seconds)||Math.min(reps,seconds,kg)<0||!Number.isFinite(kg)||kg>2000||reps>500||seconds>86400||['note','rest timer'].includes(type)){skips++;continue}
 let stampId=d+'|'+title+'|'+stamp
 if(!sessions.has(stampId))sessions.set(stampId,{importRef:stampId.slice(0,220),id:5,title:title.slice(0,70),day:d,items:[],xp:0,seconds:0})
 let workout=sessions.get(stampId),timed=!reps,match=flatten(name),id=known.get(match)||added.get(match+timed)
 if(!id||exercises[id]&&!!exercises[id][4]!==timed){
  id=added.get(match+timed)||'u_'+uid();added.set(match+timed,id)
  custom[id]=[name.slice(0,70),'Unclassified',timed?'cardio':(kg?'load':'body'),'Imported exercise','custom']
 }
 let m=workout.items.find(m=>m.id===id);if(m?.sets>=1000){skips++;continue}
 if(!m){m={id,target:reps||Math.round(seconds),sets:0,done:[]};workout.items.push(m)}
 let distance=Number(v('distancekm','distance','distancemiles'))||0
 if(v('distancemiles')||/^mi/.test(v('distanceunit')))distance*=1.609344
 if(v('distanceunit')==='m')distance/=1000
 m.done.push({kg:timed?0:kg,reps:reps||Math.round(seconds),km:distance>0&&distance<=2000?tidy(distance):0,effort:Math.min(10,Math.max(0,Number(v('rpe'))||0)),type:/^(w|warm.?up)$/.test(type)?'Warm-up':/^(d|drop|dropset)$/.test(type)?'Drop':/^rest.?pause$/.test(type)?'Rest-pause':'Work'});m.sets++
 }
 let fresh=[...sessions.values()].filter(w=>!db.h.some(prior=>prior.importRef===w.importRef||prior.day===w.day&&prior.title===w.title))
 return {fresh,custom,skips,duplicates:sessions.size-fresh.length}
}
function importBox(){
 openBox('Import training CSV','<p>Supports standard English Strong, Hevy, FitNotes and Stride workout columns. Use ISO dates or a day, English month name and year. Unknown moves are kept outside the muscle map.</p>'+select('csvUnit','Unlabelled weights',['kg','lb'],'kg')+'<label class="field">Workout export<input type="file" id="csvFile" accept=".csv,text/csv"></label><small>Rows without usable reps or duration are skipped. Past sessions do not award XP. A matching title and date already in Stride is treated as a duplicate.</small><div id="studioError" role="alert"></div>')
}
document.addEventListener('change',async e=>{
 if(e.target.id!=='csvFile'||!e.target.files?.length)return
 try{
 const file=e.target.files[0],unit=$('csvUnit').value
 if(file.size>3000000)throw Error()
 const raw=await file.text()
 csvPreview=parseSessions(raw,unit)
 let {fresh,skips,duplicates}=csvPreview
 openBox('Review import','<p>'+fresh.length+' new sessions · '+duplicates+' duplicates · '+skips+' skipped rows</p>'+fresh.slice(0,6).map(w=>'<small>'+w.day+' · '+esc(w.title)+' · '+w.items.length+' moves</small>').join('')+(fresh.length?btn('confirmCsv','Add sessions'):'')+secondary('close','Cancel'))
 }catch{studioError('Check the file format and use a CSV under 3 MB.')}
})
function confirmCsv(){
 if(!csvPreview)return
 let {fresh,custom}=csvPreview
 for(let w of fresh)for(let m of w.items)if(custom[m.id]){gym().custom[m.id]=custom[m.id];installMove(m.id,...custom[m.id])}
 db.h=timeline(db.h.concat(fresh));csvPreview=null;save();go('Progress');notice('Imported training history')
}

