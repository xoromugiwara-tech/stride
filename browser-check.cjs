const {chromium}=require('playwright')
const server=require('./serve.cjs')
const assert=require('node:assert/strict')
async function run(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const browser=await chromium.launch({headless:true})
 try{
 for(const width of [360,390,768,1366]){
 const ctx=await browser.newContext({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600,reducedMotion:'reduce'})
 const page=await ctx.newPage(),errors=[]
 page.on('pageerror',err=>errors.push(String(err)))
 const click=async code=>{
 const scope=await page.locator('dialog[open]').count()?page.locator('dialog[open]'):page
 await scope.locator('[data-do="'+code+'"]:visible').first().click({timeout:8000})
 }
 try{
 await page.goto('http://127.0.0.1:'+server.address().port+'/')
 await page.locator('#firstBudget').fill('260')
 await click('savePlan')
 await page.locator('canvas[data-model=Body]').waitFor()
 for(const tab of ['Today','Training','Progress','Fuel']){
 await page.locator('.nav [data-do="'+tab+'"]').click()
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),tab+' overflows at '+width)
 await page.screenshot({path:'check-'+width+'-'+tab+'.png'})
 if(tab==='Today'){
 await page.locator('main button[data-do="zone:Chest"]').first().click();await click('expandMap')
 await page.locator('dialog [data-do="aspect:Both"]').click()
 await page.locator('dialog .plate svg').waitFor()
 await click('close')
 }
 if(tab==='Training'){await click('demos');await click('guide:squat');await page.locator('#poseDemo').waitFor();await click('close');if(await page.locator('dialog[open]').count())await click('close')}
 if(tab==='Fuel'){await click('weekMeals');await click('generateWeek');await page.getByText('Unused groceries',{exact:true}).waitFor();await click('close')}
 if(tab==='Progress'){await click('month');await click('close');await click('cloud:open');await page.locator('#cloudEmail').waitFor();await click('close')}
 }
 await page.reload();await page.locator('main .anatomy').waitFor()
 assert.deepEqual(errors,[])
 console.log('Chromium passed',width)
 }finally{if(errors.length)console.log(errors);await ctx.close()}
 }
 }finally{await browser.close();server.close()}
}
run().catch(e=>{console.error(e);server.close();process.exitCode=1})
