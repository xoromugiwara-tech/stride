import {account} from './supabase/functions/stride-account/handler.mjs'
import assert from 'node:assert/strict'
const id='01ea72d8-b72e-4db1-a8cb-7d745d720f2d',calls=[]
const env=k=>({SUPABASE_URL:'https://example.invalid',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'fixture'})[k]
let age=0
async function mock(url,opt){
 calls.push(url)
 if(url.endsWith('/user'))return Response.json({id,email_confirmed_at:'2025',last_sign_in_at:new Date(Date.now()-age).toISOString()})
 assert.equal(url,'https://example.invalid/auth/v1/admin/users/'+id);assert.equal(opt.method,'DELETE')
 return new Response(null,{status:204})
}
async function run(body={},token='Bearer test'){return (await account(new Request('https://example.invalid',{method:'POST',body:JSON.stringify({action:'delete-own-account',...body}),headers:{Authorization:token}}),env,mock)).status}
assert.equal(await run({},''),401);assert.equal(await run({id:'other'}),400);assert.equal(calls.length,0)
age=700000;assert.equal(await run(),403);assert.equal(calls.length,1)
age=0;assert.equal(await run(),204);assert.equal(calls.length,3)
console.log('Account handler passed anonymous, target override, stale and verified caller fixtures.')
