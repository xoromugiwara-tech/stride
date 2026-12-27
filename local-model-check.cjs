// Starts a temporary local-only, offline Ollama process for this test only.
const cp=require('node:child_process')
process.env.STRIDE_OLLAMA_PORT='11439'
const child=cp.spawn('ollama',['serve'],{windowsHide:true,env:{...process.env,OLLAMA_HOST:'127.0.0.1:11439',OLLAMA_NOPRUNE:'1',OLLAMA_NO_CLOUD:'1'},stdio:['ignore','ignore','pipe']})
child.stderr.on('data',b=>{if(/error|failed/i.test(String(b)))console.log(String(b).slice(-140))})
;(async()=>{
 await new Promise(r=>setTimeout(r,2000))
 if(child.exitCode!==null)throw Error('Temporary instance not running')
 const server=require('./serve.cjs'); await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const origin='http://127.0.0.1:'+server.address().port
 for(const [question,expected] of [['How consistent was I over the past seven days?','review'],['Tell me about the dish picked for my lunch','lunch'],['Which exercises are planned for today?','workout']]){
  const res=await fetch(origin+'/api/coach',{method:'POST',headers:{origin,'content-type':'application/json','x-stride':'local'},body:JSON.stringify({question})})
  const result=await res.json()
  console.log('Local coach',expected,result.topic||result.error)
  if(result.topic!==expected)process.exitCode=1
 }
 const shortlist=async body=>{try{const res=await fetch(origin+'/api/shortlist',{method:'POST',headers:{origin,'content-type':'application/json','x-stride':'local'},body:JSON.stringify(body)});const result=await res.json();if(!result.picks?.length)throw Error('No local picks received');return result}finally{server.close()}}
 console.log(await shortlist({training:true,options:[[0,'Paneer rice bowl',23],[1,'Banana oat porridge',14],[2,'Peanut banana bowl',10],[4,'Moong dal khichdi',17],[6,'Curd rice',8],[8,'Paneer roti roll',20],[14,'Banana peanut bites',9]]}))
})().catch(e=>{console.error(e.message,e.cause?.code);process.exitCode=1}).finally(()=>child.kill())
