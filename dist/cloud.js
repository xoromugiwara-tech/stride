// Optional account backups. Keep access tokens in memory only.
const strideApi='https://spbucgmsauangbugible.supabase.co'
const strideKey='sb_publishable_88BU4FXIhgPpmMmu8P4gzQ_lqmVPbmB'
let cloudSession=null,cloudCopy=null,cloudBusy=false
const cloudTable='/rest/v1/stride_backups'
async function cloudRequest(route,method='GET',data){
 const headers={apikey:strideKey,'Content-Type':'application/json'}
 if(cloudSession)headers.Authorization='Bearer '+cloudSession.token
 if(route.startsWith(cloudTable))headers.Prefer='return=representation'
 const response=await fetch(strideApi+route,{method,headers,body:JSON.stringify(data),cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(20000)})
 if(response.status===401){cloudSession=cloudCopy=null;throw Error('Session expired. Sign in again.')}
 if(response.status===409)throw Error('A cloud backup already exists. Refresh before saving.')
 if(response.status===429)throw Error('Too many requests. Wait before trying again.')
 if(!response.ok)throw Error(route.startsWith('/auth/')?'Check your credentials and confirm your email before signing in.':'Cloud request failed. Refresh to check the latest copy.')
 return response.status===204?null:response.json()
}
function cloudSummary(d){return d.h.length+' workouts · '+d.meals.length+' meals'}
function cloudBox(message=''){
 const status='<small id="cloudStatus" role="status">'+esc(message)+'</small>'
 if(!cloudSession)return openBox('Stride account','<p>Use an email account to move your data between devices. Sign-in lasts until this page closes, reloads or the session expires.</p><label class="field">Email<input type="email" autocomplete="username" required id="cloudEmail"></label><label class="field">Password<input id="cloudPassword" type="password" autocomplete="current-password" required></label>'+status+btn('cloud:login','Sign in')+secondary('cloud:signup','Create account')+'<small>For a new account, use at least 12 characters and confirm the email Supabase sends you. Return here to sign in.</small>')
 const c=cloudCopy
 openBox('Cloud backup','<small>'+esc(cloudSession.email)+'</small><div class="mutebox"><h3>This device</h3>'+cloudSummary(db)+'</div><div class="mutebox"><h3>Cloud</h3>'+(c===null?'Refresh to check':c===false?'No backup yet':cloudSummary(c.payload)+'<small>'+esc(new Date(c.updated_at).toLocaleString())+'</small>')+'</div><p>Backups include your profile, workouts, measurements, meal logs, pantry and settings. Optional sync checks every 30 seconds while Stride is open. Conflicting versions pause sync for review.</p>'+status+(c?secondary('cloud:auto',syncBase?'Stop session sync':'Enable session sync'):'')+(c!==null?btn('cloud:upload','Back up this device'):'')+(c?secondary('cloud:download','Restore from cloud'):'')+secondary('cloud:refresh','Refresh')+B('cloud:logout','Sign out','text')+'<small>Signing out keeps local data on this device.</small>')
}
async function cloudRefresh(){
 cloudCopy=null
 const rows=await cloudRequest(cloudTable+'?select=revision,updated_at,payload&limit=1')
 if(rows.length)readBackup(JSON.stringify(rows[0].payload))
 cloudCopy=rows[0]||false
}
async function cloudAction(action){
 if(cloudBusy||syncBusy)return notice('Finishing cloud request')
 if(action==='auto')return syncToggle()
 if(action!=='open')syncBase=null
 if(action==='open')return cloudBox()
 const auth=action==='login'||action==='signup'
 if(auth&&(!valid('cloudEmail')||!valid('cloudPassword')))return
 if(['download','upload'].includes(action)){
 if(db.active)return cloudBox('Finish or discard the current workout first.')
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
 cloudSession={token:data.access_token,email:data.user.email}
 await cloudRefresh()
 }else if(action==='logout'){
 try{await cloudRequest('/auth/v1/logout?scope=local','POST');message='Signed out.'}
 finally{cloudSession=cloudCopy=null}
 }else if(!cloudSession)return
 else if(action==='refresh')await cloudRefresh()
 else if(action==='push'){
 if(db.active||cloudCopy===null)throw Error('Refresh and review both copies first.')
 const payload=readBackup(JSON.stringify(db))
 const revision=cloudCopy?.revision
 cloudCopy=null
 const result=await cloudRequest(cloudTable+(revision?'?revision=eq.'+encodeURIComponent(revision):''),revision?'PATCH':'POST',{payload})
 if(!result?.length)throw Error('Another device changed the backup. Refresh and review it.')
 cloudCopy=result[0];message='Backup saved.'
 }else if(action==='pull'&&cloudCopy&&!db.active){
 const next=readBackup(JSON.stringify(cloudCopy.payload))
 try{initGym(next);localStorage.setItem('stride.v1',JSON.stringify(next))}catch{initGym(db);throw Error('Restore failed. Check your device storage.')}
 db=next;storage=true;fuelMode=db.f.pantryOnly?'Pantry only':'Budget';mealQuery='';mealType='All'
 go('Today');notice('Cloud backup restored');return
 }
 }catch(err){message=err.name==='TypeError'||err.name==='TimeoutError'?'Connection interrupted. Refresh to check the latest copy.':err.message}
 finally{
 cloudBusy=false
 if(modal.open&&marker===modal.firstChild)cloudBox(message)
 }
}

// Per-session opt-in. Only fast-forward clean copies. Conflicts remain manual.
let syncBase=null,syncBusy=false
function fingerprint(d){
 return JSON.stringify(d,(key,value)=>value&&typeof value==='object'&&!Array.isArray(value)?Object.fromEntries(Object.keys(value).sort().map(k=>[k,value[k]])):value)
}
function syncToggle(){
 if(syncBase){syncBase=null;return cloudBox('Automatic sync stopped.')}
 if(!cloudSession||!cloudCopy||db.active||fingerprint(db)!==fingerprint(cloudCopy.payload))return cloudBox('Back up or restore first so both copies match.')
 syncBase={revision:cloudCopy.revision,local:fingerprint(db)}
 cloudBox('Sync active while this page is open. Workouts sync after completion.')
}
async function syncTick(){
 if(!syncBase||syncBusy||cloudBusy||!cloudSession||db.active||modal.open||document.hidden||navigator.onLine===false)return
 syncBusy=true
 const base=syncBase,local=fingerprint(db)
 try{
 let row
 if(local!==base.local){
 const payload=readBackup(JSON.stringify(db))
 const rows=await cloudRequest(cloudTable+'?revision=eq.'+encodeURIComponent(base.revision),'PATCH',{payload})
 if(!rows.length)throw Error('Conflict')
 row=rows[0]
 }else{
 const rows=await cloudRequest(cloudTable+'?select=revision,updated_at,payload&revision=neq.'+encodeURIComponent(base.revision)+'&limit=1')
 if(!rows.length||rows[0].revision===base.revision)return
 if(db.active||modal.open||local!==fingerprint(db)||document.activeElement?.matches?.('input,textarea,select'))return
 row=rows[0]
 const next=readBackup(JSON.stringify(row.payload))
 try{initGym(next);localStorage.setItem('stride.v1',JSON.stringify(next))}catch{initGym(db);throw Error('Storage unavailable')}
 db=next;fuelMode=db.f.pantryOnly?'Pantry only':'Budget';storage=true;render();notice('Updated from another device')
 }
 cloudCopy=row;syncBase={revision:row.revision,local:fingerprint(row.payload)}
 }catch{
 syncBase=cloudCopy=null
 notice('Sync paused. Review both copies in Cloud backup.')
 }finally{syncBusy=false}
}
setInterval(syncTick,30000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncTick()})


