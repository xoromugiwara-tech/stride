// Supabase account sync. Keep access tokens in memory only.
const strideApi='https://spbucgmsauangbugible.supabase.co'
const strideKey='sb_publishable_88BU4FXIhgPpmMmu8P4gzQ_lqmVPbmB'
let cloudSession=null,cloudCopy=null,cloudBusy=false
const cloudTable='/rest/v1/stride_backups'
async function cloudRequest(route,method='GET',data){
 const headers={apikey:strideKey,'Content-Type':'application/json'}
 if(cloudSession)headers.Authorization='Bearer '+cloudSession.token
 if(route.startsWith(cloudTable))headers.Prefer='return=representation'
 const response=await fetch(strideApi+route,{method,headers,body:JSON.stringify(data),cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(20000)})
 if(response.status===401){stopSync();cloudSession=cloudCopy=null;throw Error('Session expired. Sign in again.')}
 if(response.status===409)throw Error('A cloud backup already exists. Refresh before saving.')
 if(response.status===429)throw Error('Too many requests. Wait before trying again.')
 if(!response.ok)throw Error(route.startsWith('/auth/')?'Check your credentials and confirm your email before signing in.':'Cloud request failed. Refresh to check the latest copy.')
 return response.status===204?null:response.json()
}
let syncBase=null,syncBusy=false,syncTimer=null,syncMessage='',syncPending=false
function cloudSummary(d){return d.h.length+' workouts · '+(d.diary?.entries?.length||0)+' diary entries · '+d.meals.length+' meals'+(d.foodLibrary?.length?' · '+d.foodLibrary.length+' imported foods':'')+(d.active?' · workout in progress':'')}
function syncLabel(){
 if(!cloudSession)return 'Sign in'
 if(syncBusy)return 'Syncing'
 if(syncMessage)return 'Review'
 if(!syncBase)return 'Paused'
 if(navigator.onLine===false)return 'Offline'
 return syncPending?'Pending':'Synced'
}
function paintSync(){
 const el=$('syncLabel')
 if(el){el.textContent=syncLabel();el.parentElement?.setAttribute('aria-label','Account and sync, '+syncLabel());el.parentElement?.setAttribute('data-state',syncLabel())}
 const time=$('syncTime')
 if(time)time.textContent=cloudCopy?.updated_at?'Saved '+new Date(cloudCopy.updated_at).toLocaleString():''
 const out=$('syncActivity')
 if(out)out.textContent=syncMessage||syncLabel()
}
function queueSync(){
 if(!cloudSession||!syncBase)return
 syncPending=true;paintSync()
 clearTimeout(syncTimer)
 syncTimer=setTimeout(()=>syncTick(true),1100)
}
function stopSync(){
 clearTimeout(syncTimer);syncBase=null;syncMessage='';syncPending=false
}
function follow(row){
 if(!row||!cloudSession)return
 try{if(cloudSession.id)localStorage.setItem('stride.owner',cloudSession.id)}catch{}
 cloudCopy=row;syncBase={local:fingerprint(row.payload),revision:row.revision}
 syncMessage='';syncPending=syncBase.local!==fingerprint(db)
 if(syncPending)queueSync()
 paintSync()
}
function cloudBox(message=''){
 const status='<small id="cloudStatus" role="status">'+esc(message)+'</small>'
 if(!cloudSession)return openBox('Stride account','<div class="signIntro">'+icon('cloud')+'<h3>Your Stride data</h3><p>Sign in to sync your profile, workouts, check-ins, meals, imported foods and settings with Supabase. This device keeps an offline copy.</p></div><label class="field">Email<input type="email" autocomplete="username" required id="cloudEmail"></label><label class="field">Password<input id="cloudPassword" type="password" autocomplete="current-password" required></label>'+status+(globalThis.StrideAndroid?.googleEnabled?.()?secondary('cloud:google','Continue with Google'):'')+btn('cloud:login','Sign in & sync')+secondary('cloud:signup','Create account')+'<small>Use at least 12 characters for a new account. Confirm your email, then sign in. After a reload or expiry, sign in again. Only sync your own data.</small>')
 const c=cloudCopy,conflict=c&&fingerprint(c.payload)!==fingerprint(db)&&!syncBase
 openBox('Cloud backup','<div class="accountSummary">'+icon('cloud')+'<div><b>'+esc(cloudSession.email)+'</b><small id="syncActivity" role="status">'+esc(syncMessage||syncLabel())+'</small><small id="syncTime">'+(c?'Saved '+esc(new Date(c.updated_at).toLocaleString()):'')+'</small></div></div>'+status+
 '<div class="copyPair"><div><b>This device</b><small>'+cloudSummary(db)+'</small></div><div><b>Supabase</b><small>'+(c===null?'Refresh to check':c===false?'No saved copy':cloudSummary(c.payload))+'</small></div></div>'+
 (conflict?'<p>The copies differ. Review them before choosing which one to keep.</p>'+btn('cloud:compare','Compare changes'):c?secondary('cloud:auto',syncBase?'Pause sync':'Resume sync'):'')+
 (c!==null&&!syncBase?secondary('cloud:upload','Back up this device'):'')+(c&&!syncBase?secondary('cloud:download','Restore from cloud'):'')+secondary('cloud:refresh','Refresh')+
 '<small>Offline changes wait for a connection. Signing out keeps this device’s copy.</small>'+secondary('mobile:privacy','Privacy & account deletion')+B('cloud:logout','Sign out','text'))
}
async function beginSync(data){
 stopSync()
 cloudSession={token:data.access_token,email:data.user.email,id:data.user.id}
 await cloudRefresh()
 if(writeBlocked||rescueRaw!==null)return 'Resolve the unreadable save in Your data before syncing.'
 if(!cloudCopy){
  const owner=localStorage.getItem('stride.owner')
  if(owner&&owner!==cloudSession.id)return 'This device has records from another account. Sign out or review them before choosing Back up this device.'
  if(!storage||navigator.onLine===false)return 'Check your connection and device storage before syncing.'
  const payload=readBackup(JSON.stringify(db))
  const rows=await cloudRequest(cloudTable,'POST',{payload})
  if(!rows?.length)throw Error('Refresh to check the first sync.')
  follow(rows[0]);return 'Your first copy is saved.'
 }
 if(fingerprint(db)===fingerprint(cloudCopy.payload)){follow(cloudCopy);return 'Sync is on.'}
 return 'Compare the two copies to continue.'
}
async function cloudRefresh(){
 cloudCopy=null
 const rows=await cloudRequest(cloudTable+'?select=revision,updated_at,payload&limit=1')
 if(rows.length)readBackup(JSON.stringify(rows[0].payload))
 cloudCopy=rows[0]||false
}
async function cloudAction(action){
 if(cloudBusy||syncBusy)return notice('Finishing cloud request')
 if(action==='google'&&!cloudSession)return globalThis.StrideAndroid?.google?.()
 if(action==='auto')return syncToggle()
 if(['logout','push','pull'].includes(action))stopSync()
 if(action==='open')return cloudBox()
 if(action==='compare'&&cloudCopy)return reviewCloud()
 const auth=action==='login'||action==='signup'
 if(auth&&(!valid('cloudEmail')||!valid('cloudPassword')))return
 if(['download','upload'].includes(action)){
 if(writeBlocked)return cloudBox('Resolve device storage first.')
 if(cloudCopy===null||(!cloudCopy&&action==='download'))return cloudBox('Refresh first.')
 return openBox(action==='upload'?'Back up this device?':'Replace local data?', '<p>'+(action==='upload'?'Send all Stride data on this device to '+esc(cloudSession.email)+' and replace any previous cloud backup?':'Replace all Stride data on this device with the reviewed backup? Export your current copy first if you want to keep it.')+'</p><small>Changes are not merged.</small>'+secondary('backup','Export local copy')+btn('cloud:'+(action==='upload'?'push':'pull'),'Confirm replacement')+B('cloud:open','Cancel','text'))
 }
 const marker=modal.firstChild
 cloudBusy=true
 let message=''
 try{
 if(auth){
 const email=$('cloudEmail').value.trim(),password=$('cloudPassword').value
 if(action==='signup'&&password.length<12){$('cloudStatus').textContent='Use at least 12 characters.';return}
 $('cloudPassword').value=''
 $('cloudStatus').textContent='Contacting Supabase…'
 const data=await cloudRequest(action==='signup'?'/auth/v1/signup':'/auth/v1/token?grant_type=password','POST',{email,password})
 if(!data.access_token){message='Check your inbox to confirm your address, then sign in.';return}
 message=await beginSync(data)
 }else if(action==='logout'){panels.clear();
 try{await cloudRequest('/auth/v1/logout?scope=local','POST');message='Signed out.'}
 finally{cloudSession=cloudCopy=null}
 }else if(!cloudSession)return
 else if(action==='refresh'){
  stopSync();await cloudRefresh();if(cloudCopy&&fingerprint(cloudCopy.payload)===fingerprint(db))follow(cloudCopy);else message='Review the latest device and account copies.'
 }
 else if(action==='push'){
 if(writeBlocked||cloudCopy===null)throw Error('Refresh and review both copies first.')
 const payload=readBackup(JSON.stringify(db))
 const revision=cloudCopy?.revision
 cloudCopy=null
 const result=await cloudRequest(cloudTable+(revision?'?revision=eq.'+encodeURIComponent(revision):''),revision?'PATCH':'POST',{payload})
 if(!result?.length)throw Error('Another device changed the backup. Refresh and review it.')
 follow(result[0]);message='Saved to Supabase.'
 }else if(action==='pull'&&cloudCopy&&!writeBlocked){
 const next=readBackup(JSON.stringify(cloudCopy.payload))
 try{initGym(next);localStorage.setItem('stride.v1',JSON.stringify(next))}catch{initGym(db);throw Error('Restore failed. Check your device storage.')}
 panels.close();mobile.reset();db=next;storage=true;fuelMode=db.f.pantryOnly?'Pantry only':'Budget';mealQuery='';mealType='All'
 follow(cloudCopy);go('Today');notice('Cloud backup restored');return
 }
 }catch(err){message=err.name==='TypeError'||err.name==='TimeoutError'?'Connection interrupted. Refresh to check the latest copy.':err.message}
 finally{
 cloudBusy=false;paintSync()
 if(modal.open&&marker===modal.firstChild)cloudBox(message)
 }
}

function fingerprint(d){
 return JSON.stringify(d,(key,value)=>value&&typeof value==='object'&&!Array.isArray(value)?Object.fromEntries(Object.keys(value).sort().map(k=>[k,value[k]])):value)
}
function syncToggle(){
 if(syncBase){stopSync();paintSync();return cloudBox('Automatic sync paused.')}
 if(!cloudSession||!cloudCopy||writeBlocked||fingerprint(db)!==fingerprint(cloudCopy.payload))return cloudBox('Choose matching copies before resuming sync.')
 follow(cloudCopy);cloudBox('Sync is on.')
}
async function syncTick(background=false){
 if(!syncBase||!cloudSession||writeBlocked||syncBusy||cloudBusy||navigator.onLine===false){paintSync();return}
 const base=syncBase,local=fingerprint(db)
 if(local===base.local)syncPending=false
 if(local===base.local&&(background||db.active||modal.open||document.hidden)){paintSync();return}
 syncBusy=true;paintSync()
 try{
  let row
  if(local!==base.local){
   const payload=readBackup(JSON.stringify(db))
   const rows=await cloudRequest(cloudTable+'?revision=eq.'+encodeURIComponent(base.revision),'PATCH',{payload})
   if(!rows.length){
    const other=await cloudRequest(cloudTable+'?select=revision,updated_at,payload&limit=1')
    if(!other.length||fingerprint(other[0].payload)!==local){
     if(other.length)readBackup(JSON.stringify(other[0].payload))
     cloudCopy=other[0]||false;throw Error('Conflict')
    }
    row=other[0]
   }else row=rows[0]
  }else{
   const rows=await cloudRequest(cloudTable+'?select=revision,updated_at,payload&revision=neq.'+encodeURIComponent(base.revision)+'&limit=1')
   if(!rows.length||rows[0].revision===base.revision)return
   if(db.active||modal.open||base!==syncBase||local!==fingerprint(db)||document.activeElement?.matches?.('input,textarea,select'))return
   row=rows[0]
   const next=readBackup(JSON.stringify(row.payload))
   try{initGym(next);localStorage.setItem('stride.v1',JSON.stringify(next))}catch{initGym(db);throw Error('Storage unavailable')}
   panels.close();mobile.reset();db=next;fuelMode=db.f.pantryOnly?'Pantry only':'Budget';storage=true;render();notice('Updated from Supabase')
  }
  if(base===syncBase)follow(row)
 }catch(error){
  if(cloudSession&&['TypeError','TimeoutError','AbortError'].includes(error.name)){
   syncPending=true
   notice('Connection interrupted. Sync will retry.');return
  }
  stopSync()
  syncMessage=error.message==='Conflict'?'Another device made changes. Compare both copies.':'Sync paused. Refresh and review your copies.'
  if(error.message!=='Conflict')cloudCopy=null
  if(modal.open&&$('syncActivity'))cloudBox(syncMessage)
  notice(syncMessage)
 }finally{syncBusy=false;paintSync()}
}
globalThis.addEventListener?.('offline',paintSync)
setInterval(syncTick,30000)
document.addEventListener('visibilitychange',()=>{syncTick(Boolean(document.hidden))})



globalThis.addEventListener?.('online',()=>syncTick())

async function googleResult(jwt){
 if(cloudSession||cloudBusy||!modal.open||!$('cloudEmail'))return
 if(!jwt)return cloudBox('Google sign-in cancelled or unavailable.')
 cloudBusy=true
 try{
  const data=await cloudRequest('/auth/v1/token?grant_type=id_token','POST',{provider:'google',id_token:jwt})
  cloudBox(await beginSync(data))
 }catch{cloudBox('Check Google sign-in configuration or use email.')}
 finally{cloudBusy=false;paintSync()}
}

function reviewCloud(){
 const other=cloudCopy.payload
 const groups=[['Profile and plan',['p','choices','gym']],['Training',['h','active']],['Diary and water',['diary','meals','foodLibrary']],['Pantry and prices',['f','saved']],['Recovery and menus',['pulse','night','setup']]]
 const different=groups.filter(([,keys])=>keys.some(k=>fingerprint(db[k])!==fingerprint(other[k])))
 openBox('Compare changes','<small>Device / cloud</small>'+[db,other].map((d,i)=>'<div class="mutebox"><b>'+(i?'Cloud':'Device')+'</b><p>'+cloudSummary(d)+'</p><small>Latest workout · '+esc(d.h.map(w=>w.day).sort().at(-1)||'None')+'</small></div>').join('')+'<p>'+esc(different.map(x=>x[0]).join(', ')||'No differences in these sections.')+'</p><small>Export your device copy before choosing a version. A second confirmation is required.</small>'+secondary('backup','Export local copy')+secondary('cloud:upload','Keep device version')+secondary('cloud:download','Keep cloud version')+secondary('cloud:open','Cancel'))
}
