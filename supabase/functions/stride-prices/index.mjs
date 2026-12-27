// Optional account-restricted mobile grocery relay. No queries, keys or coordinates are logged.
const queries={oats:'rolled oats',milk:'toned milk',rice:'white rice',curd:'plain curd',banana:'banana',eggs:'eggs',toor:'toor dal',moong:'yellow moong dal',atta:'whole wheat atta',chickpeas:'kabuli chana',peanuts:'raw peanuts',paneer:'paneer',tomato:'tomato',soya:'soya chunks'}
const platforms={Blinkit:'BlinkIt',BigBasket:'BigBasket',Instamart:'Swiggy'}
const cache=new Map()
function remember(key,load,ttl){
 const prev=cache.get(key)
 if(prev&&prev.exp>Date.now())return prev.task
 if(cache.size>=120)cache.delete(cache.keys().next().value)
 const task=load().catch(e=>{cache.delete(key);throw e})
 cache.set(key,{task,exp:Date.now()+ttl});return task
}
async function json(url,init={},ms=9000){
 const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(ms),...init})
 if(!r.ok)throw Error('Provider unavailable')
 return r.json()
}
function size(text){
 const m=/^(\d+(?:\.\d+)?)\s*(g|gm|grams?|kg|ml|l|litres?|pieces?|pcs?|nos?|units?|eggs?)$/i.exec(String(text).trim())
 if(!m)return null
 const u=m[2].toLowerCase(),qty=Number(m[1])*(/^(kg|l)/.test(u)?1000:1)
 const unit=/^(kg|g)/.test(u)?'g':/^(ml|l)/.test(u)?'ml':'pc'
 return Number.isInteger(qty)&&qty>0&&qty<=100000?{qty,unit}:null
}
function offers(data,store){
 if(data.status!=='success'||data.data?.platform!==platforms[store]||!Array.isArray(data.data.products))throw Error('Bad response')
 const items=[]
 for(const p of data.data.products){
  const pack=size(p.quantity),price=p.offer_price
  if(!pack||!p.name||p.available!==true||p.platform?.open===false||p.inventory===0||!Number.isFinite(price)||price<=0||price>100000)continue
  const max=Math.min(...[p.inventory,p.max_order_quantity].filter(x=>Number.isInteger(x)&&x>=0),100000)
  if(max>0)items.push({...pack,name:String(p.name).slice(0,110),price,store,max})
 }
 return {items:items.slice(0,12),time:Date.now()}
}
async function groceries(p){
 if(!Deno.env.get('QUICKCOMMERCE_API_KEY'))return {error:'No grocery key configured. Use the store links and enter prices manually.'}
 if(!Object.hasOwn(queries,p.key)||!Object.hasOwn(platforms,p.store)||!Number.isFinite(p.lat)||!Number.isFinite(p.lon)||p.lat<6||p.lat>38||p.lon<68||p.lon>98)throw Error('Bad input')
 const q=new URLSearchParams({q:queries[p.key],lat:p.lat.toFixed(3),lon:p.lon.toFixed(3),platform:platforms[p.store]})
 return remember('store'+q,async()=>offers(await json('https://api.quickcommerceapi.com/v1/search?'+q,{headers:{'X-API-Key':Deno.env.get('QUICKCOMMERCE_API_KEY')}}),p.store),600000)
}

const recent=new Map()
Deno.serve(async req=>{
 const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store','Content-Type':'application/json'}
 const reply=(code,body)=>new Response(JSON.stringify(body),{status:code,headers})
 if(req.method==='OPTIONS')return reply(200,{})
 if(req.method!=='POST')return reply(405,{})
 try{
  const token=req.headers.get('Authorization')
  if(!token?.startsWith('Bearer '))return reply(401,{})
  const key=JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS')||'{}').default||Deno.env.get('SUPABASE_ANON_KEY')
  const res=await fetch(Deno.env.get('SUPABASE_URL')+'/auth/v1/user',{headers:{Authorization:token,apikey:key}})
  if(!res.ok)return reply(401,{})
  const user=await res.json()
  const allowed=(Deno.env.get('STRIDE_PRICE_USERS')||'').split(',').map(s=>s.trim())
  if(!user.id||!user.email_confirmed_at||!allowed.includes(user.id))return reply(403,{})
  if((recent.get(user.id)||0)>Date.now())return reply(429,{})
  recent.set(user.id,Date.now()+2000)
  return reply(200,await groceries(await req.json()))
 }catch{return reply(502,{})}
})

