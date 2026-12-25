// Combine ingredient requirements before subtracting inventory or rounding to whole packs.
function groceryList(f,prices,ids){
 const totals={}
 for(const id of ids)for(const [k,qty] of Object.entries(recipes[id][2]))totals[k]=(totals[k]||0)+qty*f.serves
 return [0,1].map(index=>{
  let lines=[],total=0
  for(const [k,qty] of Object.entries(totals)){
   const item=prices.find(row=>row.key===k)
   const need=Math.max(0,qty-(f.have[k]||0))
   if(!need)continue
   const o=item.offers[index],price=packPrice(f,k,o),n=Math.ceil(need/o.qty),cents=Math.round(price*100)*n
   lines.push({item,need,o,n,cents})
   total+=cents
  }
  return {store:prices[0].offers[index].store,lines,total}
 }).sort((a,b)=>a.total-b.total)
}
function threeMeals(f,prices,pantryOnly=false){
 const choices=mealOptions(f,prices).map(r=>r.idx)
 const extra=choices.filter(id=>id>=18).slice(0,4)
 const first=choices.filter(i=>[1,2,3,6,10,12,15].includes(i)).concat(extra.slice(0,2))
 const mains=choices.filter(i=>[0,4,5,6,7,8,9,10,11,13].includes(i)).concat(extra)
 const result=[]
 for(const a of first)for(const b of mains)for(const c of mains){
  if(a===b||a===c||b>=c)continue
  const ids=[a,b,c],baskets=groceryList(f,prices,ids),minutes=ids.reduce((sum,i)=>sum+recipes[i][1]+waitTime(i),0)
  const p=ids.reduce((sum,i)=>sum+Object.entries(recipes[i][2]).reduce((n,[k,q])=>n+protein[k]*q,0),0)
  result.push({ids,baskets,minutes,p,bill:baskets[0].total})
 }
 result.sort((a,b)=>(f.sort==='Protein'?b.p-a.p:f.sort==='Time'?a.minutes-b.minutes:0)||a.bill-b.bill||a.minutes-b.minutes)
 const affordable=result.filter(r=>r.bill<=(pantryOnly?0:Math.round(f.budget*100)))
 return {affordable,lowest:result.length?Math.min(...result.map(r=>r.bill)):null}
}
