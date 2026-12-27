const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.webmanifest':'application/manifest+json','.webp':'image/webp','.ttf':'font/ttf','.png':'image/png','.txt':'text/plain'}
const server=http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://localhost')
 const fail=n=>{res.writeHead(n);res.end()}
 if(['/api/groceries','/api/nutrition','/api/shortlist','/api/coach'].includes(u.pathname))return require('./providers.cjs').route(req,res,u.pathname)
 if(req.method!=='GET')return fail(405)
 if(u.pathname==='/api/stride-prices'){
 const pin=u.searchParams.get('pin')
 if(!/^[1-9]\d{5}$/.test(pin))return fail(400)
 if(!process.env.STRIDE_PRICE_FEED)return fail(503)
 try{
 const feed=new URL(process.env.STRIDE_PRICE_FEED)
 if(feed.protocol!=='https:')return fail(503)
 feed.searchParams.set('pin',pin)
 const upstream=await fetch(feed,{redirect:'error',signal:AbortSignal.timeout(8000),headers:process.env.STRIDE_FEED_TOKEN?{Authorization:'Bearer '+process.env.STRIDE_FEED_TOKEN}:{}})
 if(!upstream.ok)return fail(502)
 const data=await upstream.json()
 res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'})
 res.end(JSON.stringify(data));return
 }catch{return fail(502)}
 }
 let name=u.pathname==='/'?'index.html':u.pathname.slice(1)
 const type=types[path.extname(name)]
 if(!/^[a-zA-Z0-9_.-]+$/.test(name)||!type)return fail(404)
 fs.readFile(path.join(__dirname,'dist',name),(err,body)=>{
 if(err)return fail(404)
 res.writeHead(200,{'Content-Type':type,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':'no-cache'})
 res.end(body)
 })
})
if(require.main===module)server.listen(Number(process.env.PORT||4188),'127.0.0.1',()=>console.log('Stride http://127.0.0.1:'+server.address().port))
module.exports=server
