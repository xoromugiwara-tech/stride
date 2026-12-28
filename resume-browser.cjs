// Two copies of the same packed app, with an isolated browser profile.
const fs=require('fs'),cp=require('child_process'),os=require('os'),path=require('path')
const root=fs.mkdtempSync(path.join(os.tmpdir(),'stride-resume-'))
const packed=fs.readFileSync(process.argv[2],'utf8')
function expose(){
 closeBox()
 const tap=key=>(modal.open?modal:document).querySelector('[data-do="'+key+'"]').click()
 window.work={
  begin(){
   db.setup=true
   launch({id:0,title:'Browser exercise',items:[{id:'push',target:8,sets:3,done:[],kg:0}]})
   this.edit(11)
  },
  edit(n){
   if(tab!=='Active')go('Active')
   $('reps').value=n
   $('reps').dispatchEvent(new Event('input',{bubbles:true}))
   $('reps').dispatchEvent(new Event('change',{bubbles:true}))
  },
  resume(){go('Active');return +$('reps').value},
  backup(){
   let exported
   const original=download
   try{
    download=(name,text)=>{exported=readBackup(text)}
    $('saveConflict').querySelector('button').click()
    return exported.active.items[0].entryDraft.reps
   }finally{download=original}
  },
  value(){return JSON.parse(localStorage.getItem('stride.v1'))?.active.items[0].entryDraft?.reps},
  frozen(){return !!$('saveConflict')?.open},
  leave(){window.dispatchEvent(new Event('pagehide'))},
  erase(){localStorage.removeItem('stride.v1')},
  log(){tap('log');return db.active.items[0].done[0].reps}
 }
}
async function run(){
 const must=(cond,msg)=>{if(!cond)throw Error(msg)}
 const frame=()=>new Promise(resolve=>{
  const el=document.createElement('iframe')
  el.width='320';el.height='750';el.srcdoc=page
  el.onload=()=>resolve(el.contentWindow.work)
  document.body.append(el)
 })
 try{
  const a=await frame()
  a.begin();must(a.value()==='11','initial draft')
  a.leave()
  const b=await frame()
  must(b.resume()===11,'reopen')
  b.edit(13)
  must(b.value()==='13','newer draft')
  a.leave()
  must(b.value()==='13','closing older tab overwrote new draft')
  must(a.frozen()&&a.backup()==='11','older tab should offer independent export')
  must(b.log()===13,'new tab log')
  b.edit(17)
  const c=await frame()
  must(c.resume()===17,'second reopen')
  c.erase();c.leave();b.leave()
  must(!b.value(),'pagehide revived cleared data')
  document.title='PASS reopen / stale tab / export / log / second reopen / erase'
 }catch(e){document.title='FAIL '+e.message+' '+(e.stack||'').slice(0,120)}
}
fs.writeFileSync(path.join(root,'app.html'),packed.replace('</body>',()=>'<script>('+expose.toString()+')()</script></body>'))
const dest=path.join(root,'test.html')
const src=JSON.stringify(fs.readFileSync(path.join(root,'app.html'),'utf8')).replaceAll('<','\\u003c')
fs.writeFileSync(dest,'<!doctype html><title>Pending</title><body><script>const page='+src+';('+run.toString()+')()</script>')
const a=cp.spawnSync(process.argv[3],['--headless','--disable-gpu','--no-first-run','--disable-background-networking','--virtual-time-budget=8000','--user-data-dir='+path.join(root,'profile'),'--dump-dom',require('url').pathToFileURL(dest).href],{encoding:'utf8',timeout:60000,maxBuffer:36000000})
const result=a.stdout?.match(/<title>([^<]+)/)?.[1]
console.log(result||a.error||a.stderr?.slice(-240))
if(!result?.startsWith('PASS '))process.exitCode=1
