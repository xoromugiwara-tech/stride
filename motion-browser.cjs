// Run with node diary-browser.cjs packed.html chrome-path
const fs=require('fs'),cp=require('child_process'),os=require('os'),path=require('path')
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'stride-fuel-'))
const test=async()=>{
 const sleep=n=>new Promise(r=>setTimeout(r,n))
 // Do real rendering work between virtual ticks so the browser worker can finish.
 const until=async(f,name)=>{for(let i=0;i<50;i++){if(f())return;drawWeight(240,240,new Uint8ClampedArray(4*240*240));await sleep(30)}throw Error(name)}
 const assert=(p,what)=>{if(!p)throw Error(what)}
 const report=s=>{parent.document.title=s}
 try{
  closeBox();gym().motion=true;go('Today')
  const el=document.querySelector('.sheet canvas.object3'),sheet=el.closest('.sheet')
  const snapshot=()=>{
   const a=el.getContext('2d').getImageData(0,0,el.width,el.height).data
   let hash=0
   for(let i=0;i<a.length;i+=92)hash=(Math.imul(hash,31)+a[i])|0
   return hash
  }
  const start=snapshot()
  const turn=()=>{const b=el.getBoundingClientRect();sheet.dispatchEvent(new PointerEvent('pointerdown',{pointerId:7,isPrimary:true,pointerType:'touch',clientX:b.left+b.width*.63,clientY:b.top+.5*b.height,bubbles:true}))}
  let frames=0
  const ctx=el.getContext('2d'),orig=ctx.drawImage
  ctx.drawImage=function(...a){frames++;return orig.apply(this,a)}
  for(let i=0;i<2;i++){
   const old=frames;turn()
   await until(()=>frames>old&&snapshot()!==start,'no 3D turn '+i)
   await until(()=>snapshot()===start,'did not settle')
   if(i===0)await sleep(1250)
  }
  gym().motion=false
  const n=frames;turn();await sleep(500)
  assert(n===frames,'motion disabled')
  gym().motion=true
  const nativeWorker=window.Worker
  window.Worker=undefined
  go('Today')
  const fallback=document.querySelector('.sheet .object3')
  assert(fallback.width===800&&fallback.getContext('2d').getImageData(0,0,800,800).data.some(v=>v>100),'blank worker fallback')
  window.Worker=nativeWorker
  const model=app.querySelector('[data-model=Body]')
  model.scrollIntoView({block:'center'})
  const rect=model.getBoundingClientRect(),event=x=>({isPrimary:true,pointerId:1,button:0,clientX:rect.x+rect.width*.5+x,clientY:rect.y+rect.height*.4})
  model.setPointerCapture=()=>{}
  model.onpointerdown(event(0))
  model.onpointermove(event(50))
  await until(()=>model.height===368,'drag')
  const rgba=model.getContext('2d').getImageData(0,0,model.width,model.height).data
  let lit=0
  for(let i=0;i<rgba.length;i+=4)if(rgba[i]>40&&rgba[i+3])lit++
  assert(lit>10000,'invisible while dragging')
  model.onpointerup(event(50));assert(model.height===820,'full frame missing')
  gym().motion=false
  teach('push')
  const stage=$('poseDemo')
  assert(stage.dataset.run==='false','guide played with motion off')
  const nativeFrame=window.requestAnimationFrame
  let queue=[]
  window.requestAnimationFrame=f=>queue.push(f)
  const step=t=>{const waiting=queue;queue=[];waiting.forEach(f=>f(t))}
  const position=()=>Number(stage.dataset.phase)
  demoToggle();demoToggle();demoToggle()
  step(10);step(78)
  assert(queue.length===1&&Math.abs(position()-.02)<.001,'duplicate playback loop')
  demoToggle();step(146)
  assert(queue.length===0&&Math.abs(position()-.02)<.001,'pause')
  demoSpeed();demoToggle();step(214);step(282)
  assert(Math.abs(position()-.03)<.001,'resume at half speed')
  window.requestAnimationFrame=nativeFrame
  closeBox();step(350)
  assert(!guideLoops.has(stage),'closed guide still running')
  await report('PASS '+frames+' frames, 2 turns, settled exactly, motion off, body drag '+lit+' lit pixels, full resolution restored, guide rapid play / pause / speed / close')
 }catch(e){await report('FAIL '+e.message)}
}
const dest=path.join(temp,'test.html')
const page=fs.readFileSync(process.argv[2],'utf8').replace('</body>',()=>'<script>('+test.toString()+')()</script></body>')
for(let width of [390,1366]){
 fs.writeFileSync(dest,'<!doctype html><title>Running</title><iframe width="'+width+'" height="810" srcdoc="'+page.replaceAll('&','&amp;').replaceAll('"','&quot;')+'"></iframe>')
 const a=cp.spawnSync(process.argv[3],['--headless','--disable-gpu','--no-first-run','--disable-background-networking','--user-data-dir='+path.join(temp,'user'+width),'--window-size='+width+',850','--virtual-time-budget=16000','--dump-dom',require('url').pathToFileURL(dest).href],{encoding:'utf8',timeout:45000,maxBuffer:16000000})
 const title=a.stdout?.match(/<title>([^<]+)/)?.[1]
 console.log(a.status,a.signal,a.stdout?.length,title||a.error||a.stderr?.slice(-250))
 if(!title?.startsWith('PASS ')){process.exitCode=1;break}
}
