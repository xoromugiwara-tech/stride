// Starts Stride on loopback. A separate local model process is only started when needed.
const cp=require('node:child_process'),server=require('./serve.cjs')
const port=Number(process.env.PORT||4188)
let child
async function start(){
 const address='http://127.0.0.1:'+port
 console.log('Stride is running at '+address+'. Close with Ctrl+C.')
 if(process.platform==='win32'&&!process.env.STRIDE_NO_BROWSER)cp.spawn('rundll32.exe',['url.dll,FileProtocolHandler',address],{windowsHide:true}).on('error',()=>console.log('Open '+address))
 const current=Number(process.env.STRIDE_OLLAMA_PORT||11434)
 try{
  const list=await (await fetch('http://127.0.0.1:'+current+'/api/tags',{signal:AbortSignal.timeout(2500)})).json()
  console.log(list.models.some(m=>m.name==='llama3.2:latest')?'Llama 3.2 ready.':'Llama 3.2 is not installed. The offline planner is available.')
 }catch{
  if(process.env.STRIDE_OLLAMA_PORT)return
  process.env.STRIDE_OLLAMA_PORT='11439'
  child=cp.spawn('ollama',['serve'],{windowsHide:true,stdio:'ignore',env:{...process.env,OLLAMA_HOST:'127.0.0.1:11439',OLLAMA_NO_CLOUD:'1',OLLAMA_NOPRUNE:'1'}})
  child.on('error',()=>console.log('Ollama unavailable. Use Plan today or Plan 7 days.'))
 }
}
server.on('error',e=>{console.error('Unable to start Stride:',e.code);process.exitCode=1})
server.listen(port,'127.0.0.1',()=>start().catch(e=>console.error(e.message)))
process.on('exit',()=>child?.kill())
process.on('SIGINT',()=>process.exit(0))
process.on('SIGTERM',()=>process.exit(0))
