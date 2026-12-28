// Local test data only. No live requests.
const fs=require('fs'),cp=require('child_process'),os=require('os'),path=require('path')
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'stride-import-'))
async function test(){
 try{
 closeBox();go('Fuel');mobile.handle('import')
 const data=Uint8Array.from(atob('UEsDBBQAAAAIADJ9m11ZUPN3SQAAAFkAAAAPAAAAeGwvd29ya2Jvb2sueG1ssynPL8pOys/PVqjIzckrtiqyVSotyrMqUrKzKc5ITS0phtIKeYm5qbZKQanJmQWpxUoKRVaZKbZKRZ4phkr6djb6MLX6MOPsAFBLAwQUAAAACAAyfZtd1MStWT8AAABXAAAAGgAAAHhsL19yZWxzL3dvcmtib29rLnhtbC5yZWxzswlKzUksyczPK87ILCi2s0HmKnim2CoVeaYYKimEJBalp5bYKpXnF2UXZ6SmlhTrgylDvYrcHCV9Oxt9VHMAUEsDBBQAAAAIADJ9m125LJvCIgAAACYAAAAUAAAAeGwvc2hhcmVkU3RyaW5ncy54bWyzKS4usbMpzrSzKbFzSc3NVyhKTc4sSLXRB4rqg4T1QQoAUEsDBBQAAAAIADJ9m13OusCBogAAALABAAAYAAAAeGwvd29ya3NoZWV0cy9zaGVldDEueG1shZHRCsIwDEV/ZfQH4ob6lAV0m48i+AV1FC1qB2nY8O/dVrVOhD2VHO4JvQS7hq/+YowQjk+pRRNy0xHWieTKupt15iisEs7VJlWE1hMK7fXdIPQaDDPUf/PbmK+c4fNj1iiiceBGjHWzShmVQvPJzwpVFHZapnEYq8f+PvTOeqOlBUL73jq0CzTNfngR+GpKy1d6PcVVwMsPDT+Ar2tAPNITUEsBAhQAFAAAAAgAMn2bXVlQ83dJAAAAWQAAAA8AAAAAAAAAAAAAAIABAAAAAHhsL3dvcmtib29rLnhtbFBLAQIUABQAAAAIADJ9m13UxK1ZPwAAAFcAAAAaAAAAAAAAAAAAAACAAXYAAAB4bC9fcmVscy93b3JrYm9vay54bWwucmVsc1BLAQIUABQAAAAIADJ9m125LJvCIgAAACYAAAAUAAAAAAAAAAAAAACAAe0AAAB4bC9zaGFyZWRTdHJpbmdzLnhtbFBLAQIUABQAAAAIADJ9m13OusCBogAAALABAAAYAAAAAAAAAAAAAACAAUEBAAB4bC93b3Jrc2hlZXRzL3NoZWV0MS54bWxQSwUGAAAAAAQABAANAQAAGQIAAAAA'),c=>c.charCodeAt(0)),dt=new DataTransfer()
 dt.items.add(new File([data],'sample.xlsx'));$('foodFile').files=dt.files
 $('foodFile').dispatchEvent(new Event('change',{bubbles:true}))
 for(let i=0;i<150&&!$('mapping0');i++)await new Promise(r=>setTimeout(r,30))
 if(!$('mapping0'))throw Error('Mapping '+$('csvStatus').textContent)
 for(let i=0;i<5;i++)$('mapping'+i).value=String(i)
 mobile.handle('applyFoods')
 const f=mobile.catalog()[0]
 if(!f||f.v[1]!==5||f.v[4]!==null||f.size!==100)throw Error('Conversion '+$('csvStatus').textContent)
 closeBox();cloudSession={}
 const stores=[]
 cloudRequest=async(route,verb,p)=>{
  stores.push(p.store)
  if(p.store==='BigBasket')throw Error('Unavailable')
  const item=foods.find(x=>x.key===p.key)
  const record={unit:item.unit,store:p.store,qty:p.store==='Blinkit'?200:100,price:p.store==='Blinkit'?30:20,max:3,name:p.store+' demo'}
  return {time:Date.now(),items:[record,{...record,unit:'other'},{...record,max:0}]}
 }
 liveServices.prices=true;compareShop.handle('open');$('shopLat').value=16;$('shopLon').value=80
 await compareShop.handle('all')
 const hits=$('shopHits').querySelectorAll('button')
 if(stores.length!==3||hits.length!==2||!hits[0].textContent.includes('Blinkit'))throw Error('Comparison '+$('shopNote').textContent)
 compareShop.handle('use',0)
 if(compareShop.active('oats')[0]?.price!==30)throw Error('Selection '+$('shopNote').textContent)
 document.title='PASS compressed XLSX, mapping, missing values, 3 simulated stores, outage, units, stock, ranking and selection'
 }catch(e){document.title='FAIL '+e.message}
}
const dest=path.join(temp,'test.html')
fs.writeFileSync(dest,fs.readFileSync(process.argv[2],'utf8').replace('</body>',()=>'<script>('+test.toString()+')()</script></body>'))
const a=cp.spawnSync(process.argv[3],['--headless','--disable-gpu','--no-first-run','--disable-background-networking','--user-data-dir='+path.join(temp,'profile'),'--virtual-time-budget=7000','--dump-dom',require('url').pathToFileURL(dest).href],{encoding:'utf8',timeout:30000,maxBuffer:16000000})
const title=a.stdout?.match(/<title>([^<]+)/)?.[1]
console.log(title||a.error||a.stderr?.slice(-250))
if(!title?.startsWith('PASS '))process.exitCode=1
