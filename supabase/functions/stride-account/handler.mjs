// Resolve the caller with Supabase Auth on every request. No target ID is accepted from the client.
export async function account(req,env,send=fetch){
 const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'}
 const reply=status=>new Response(null,{status,headers})
 if(req.method==='OPTIONS')return reply(204)
 if(req.method!=='POST')return reply(405)
 const auth=req.headers.get('Authorization')
 if(!auth||!/^Bearer [^\s]+$/.test(auth))return reply(401)
 try{
  const body=await req.json()
  if(body?.action!=='delete-own-account'||Object.keys(body).length!==1)return reply(400)
  const base=env('SUPABASE_URL')+'/auth/v1'
  const publicKey=JSON.parse(env('SUPABASE_PUBLISHABLE_KEYS')||'{}').default||env('SUPABASE_ANON_KEY')
  const user=await send(base+'/user',{headers:{apikey:publicKey,Authorization:auth},redirect:'error'})
  if(!user.ok)return reply(401)
  const caller=await user.json()
  if(!/^[a-f0-9-]{36}$/i.test(caller.id)||caller.is_anonymous||!caller.email_confirmed_at)return reply(403)
  const stamp=Date.parse(caller.last_sign_in_at)
  if(!Number.isFinite(stamp)||Math.abs(Date.now()-stamp)>600000)return reply(403)
  const secret=JSON.parse(env('SUPABASE_SECRET_KEYS')||'{}').default||env('SUPABASE_SERVICE_ROLE_KEY')
  if(!secret)return reply(503)
  const admin={apikey:secret}
  if(!secret.startsWith('sb_secret_'))admin.Authorization='Bearer '+secret
  const result=await send(base+'/admin/users/'+caller.id,{method:'DELETE',headers:admin,redirect:'error'})
  return reply(result.ok?204:502)
 }catch{return reply(400)}
}

