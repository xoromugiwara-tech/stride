const assert=require('node:assert/strict')
const {offers,size}=require('./providers.cjs')
const server=require('./serve.cjs')
const realFetch=fetch
const sample={status:'success',data:{platform:'Swiggy',products:[{name:'Paneer',quantity:'0.2 kg',offer_price:83,available:true},{name:'Wrong',quantity:'200 g',available:false,offer_price:10},{name:'Bad',quantity:'2 x 100 g',available:true,offer_price:12},{name:'No price',quantity:'100 g',available:true,mrp:50}]}}
assert.equal(size('1 L').qty,1000)
assert.equal(size('6 pcs').unit,'pc')
assert.equal(size('3 x 400 g'),null)
assert.equal(offers(sample,'Instamart').items.length,1)
assert.throws(()=>offers(sample,'BigBasket'))
async function run(){
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const origin='http://127.0.0.1:'+server.address().port
 const call=(name,p,extra={})=>realFetch(origin+'/api/'+name,{method:'POST',headers:{origin,'content-type':'application/json','x-stride':'local',...extra},body:JSON.stringify(p)})
 let calls=0
 process.env.QUICKCOMMERCE_API_KEY='fixture-only'
 process.env.FDC_API_KEY='test-nutrition'
 global.fetch=async(url,opt)=>{
  calls++
  if(url.includes('quickcommerceapi.com')){
   assert.ok(url.includes('platform=Swiggy')&&url.includes('lat=16.300'))
   assert.equal(opt.headers['X-API-Key'],'fixture-only')
   return Response.json(sample)
  }
  if(url.includes('api.nal.usda.gov')){
   assert.equal(opt.headers['X-Api-Key'],'test-nutrition')
   return Response.json({foods:[{description:'Rice'}]})
  }
  if(url.includes('openfoodfacts.org'))return Response.json({product:{product_name:'Sample'}})
  if(url.includes('/api/generate')&&JSON.parse(opt.body).format.properties.topic)return Response.json({response:JSON.stringify({topic:opt.body.includes('invalid')?'erase':'review'})})
  if(url.includes('/api/generate'))return Response.json({response:'{"picks":[4,1]}'})
  throw Error('Unexpected request')
 }
 const p={key:'paneer',store:'Instamart',lat:16.3,lon:80.4}
 assert.equal((await call('groceries',p,{origin:'https://example.com'})).status,403)
 assert.equal((await call('groceries',{...p,key:'unknown'})).status,502)
 assert.equal(calls,0)
 const a=await (await call('groceries',p)).json()
 assert.equal(a.items[0].qty,200)
 assert.equal(JSON.stringify(a).includes('fixture-only'),false)
 await call('groceries',p);assert.equal(calls,1)
 assert.equal((await (await call('nutrition',{bar:false,value:'Rice'})).json()).foods.length,1)
 assert.equal((await (await call('nutrition',{bar:true,value:'12345678'})).json()).product.product_name,'Sample')
 assert.deepEqual((await (await call('shortlist',{options:[[1,'Banana oats',10],[4,'Dal',15]]})).json()).picks,[4,1])
 assert.equal((await (await call('coach',{question:'How was my week?'})).json()).topic,'review')
 assert.equal((await call('coach',{question:'invalid'})).status,502)
 assert.equal((await call('coach',{question:'x'.repeat(181)})).status,502)
 console.log('Passed loopback API checks with simulated services, consent header, price and pack normalization, caching, nutrition, model output and origin checks.')
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{global.fetch=realFetch;server.close()})
