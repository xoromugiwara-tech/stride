const exercises={
push:['Push-up','Chest & triceps',8,'Brace your trunk, bend your elbows diagonally back and press the floor away. Elevate your hands for an easier version.'],
squat:['Air squat','Legs',12,'Keep your heels grounded. Sit down between your hips as far as comfortable, then stand.'],
bridge:['Glute bridge','Glutes',12,'Lie face up, plant both feet, and squeeze your glutes to lift your hips. Lower slowly.'],
plank:['Forearm plank','Core',20,'Keep elbows below shoulders. Brace gently, breathe normally and keep a straight line from head to heels.',1],
bird:['Bird dog','Core & balance',6,'From hands and knees extend opposite arm and leg, then switch. Count each side.'],
step:['Reverse lunge','Legs',6,'Step back and bend both knees within a comfortable range. Push through the front foot. Repeat on both sides.'],
raise:['Calf raise','Lower legs',12,'Hold a wall for balance. Rise onto the balls of your feet, then lower slowly.'],
march:['Brisk march','Cardio',40,'Stand tall and march in place at a pace where you can still speak.',1],
wall:['Wall push-up','Chest & arms',10,'Place hands on a stable wall at chest height. Lean in with a straight body and push away.'],
snow:['Reverse snow angel','Upper back',8,'Lie face down, neck neutral. Slowly sweep your arms out and back in a comfortable arc.'],
dead:['Dead bug','Core',6,'Lie on your back with knees up. Extend opposite arm and leg without lifting your lower back, then switch. Count each side.'],
row:['Dumbbell row','Upper back',8,'With a light dumbbell in each hand, hinge at your hips, keep your back neutral and pull towards your ribs.',0,1],
goblet:['Goblet squat','Legs',8,'Hold one light weight close to your chest. Sit into a comfortable squat, then stand.',0,1],
curl:['Dumbbell curl','Arms',10,'Keep elbows close to your sides. Curl both light weights slowly without swinging.',0,1],
walk:['Easy walk','Recovery',180,'Choose a flat, clear path. Walk at a relaxed, conversational pace.',1],
reach:['Standing side reach','Mobility',20,'Stand tall. Reach one arm up and gently across without forcing a stretch. Switch halfway.',1],
cat:['Cat–cow','Mobility',8,'On hands and knees gently round your back, then ease back through neutral into a small arch.']
};
const plans=[
['Full body','foundation','Full body',['push','squat','snow','bridge','plank']],
['Upper body','control','Upper body',['wall','snow','push','bird','plank']],
['Legs &','balance','Lower body',['squat','step','bridge','raise','bird']],
['Core &','cardio','Conditioning',['march','dead','plank','bird','step']],
['Easy','recovery','Mobility',['walk','cat','reach']]
];
const ranks='EDCBAS',levels=[1,4,7,10,13,16],cost=l=>Math.floor(100*Math.pow(l,1.5)),threshold=l=>{let x=0;for(let i=1;i<l;i++)x+=cost(i);return x};
function level(x){let l=1,left=x;while(left>=cost(l)){left-=cost(l);l++}return {l,left,next:cost(l),rank:ranks[Math.min(5,Math.floor((l-1)/3))]}}
function dateKey(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function moveDay(k,n){let d=new Date(k+'T12:00:00');d.setDate(d.getDate()+n);return dateKey(d)}
const dow=k=>new Date(k+'T12:00:00').getDay(), dayNames=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function nextPlan(p,day){
 let days=[1,2,3,4,5,6,0].filter(d=>p.days.includes(d)),i=days.indexOf(dow(day));if(i<0)return 4;
 return ({Balance:[0,3,2,1,0,3,2],Strength:[0,1,2,0,1,2,3],Stamina:[3,0,3,2,1,3,0]})[p.goal][i]
}
function makeMove(id,p,history){
 let x=exercises[id],n=p.difficulty,s=p.sets||2,t=x[2];
 if(id==='walk'||id==='cat'||id==='reach'){s=1}
 else{
 let prev=history.filter(w=>w.items.some(m=>m.id===id&&m.done.length>=s&&m.done.every(v=>v.reps>=m.target))).length
 t=Math.max(3,Math.round(t*[.75,1,1.25][n])+Math.min(3,Math.floor(prev/3))*(x[4]?5:1))
 }
 return adaptTarget({id,target:t,sets:s,done:[]},history)
}
function build(id,p,history){
 let a=plans[id],ids=a[3].map(k=>p.equipment?({snow:'row',squat:'goblet'}[k]||k):k).map(k=>p.swaps?.[k]||k)
 return {id,title:a[0]+' '+a[1],items:[...new Set(ids)].map(k=>makeMove(k,p,history))}
}
const earned=w=>w.items.reduce((a,m)=>a+m.sets*5,0)
function streak(h,p,today){
 let dates=new Set(h.map(w=>w.day)),s=0,first=[...dates].sort()[0],d=today
 if(!first)return 0
 while(d>=first){if(dates.has(d))s++;else if(d!==today&&p.days.includes(dow(d)))break;d=moveDay(d,-1)}
 return s
}
const recipes=[
['Paneer rice bowl',25,{paneer:100,rice:70,tomato:100},'Cook the rice. Brown the paneer in a pan, add chopped tomato and a pinch of turmeric, then fold into the rice.'],
['Banana oat porridge',8,{oats:50,banana:1,milk:200},'Simmer oats in milk until soft. Mash in half the banana and slice the rest on top.'],
['Peanut banana bowl',5,{banana:1,peanuts:25,curd:150},'Toast the peanuts, cool and crush them. Spoon over curd and sliced banana.'],
['Tomato egg bhurji',12,{eggs:2,tomato:100},'Soften chopped tomato in a pan. Beat and add the eggs. Stir over medium heat until fully cooked.'],
['Moong dal khichdi',30,{moong:55,rice:55},'Rinse the rice and dal. Simmer with plenty of water and turmeric, stirring until the grains and dal are very soft.'],
['Pappu with rice',40,{toor:60,rice:60,tomato:90},'Cook rinsed dal until soft. Simmer with chopped tomato and cumin. Serve with freshly cooked rice.'],
['Curd rice',20,{rice:65,curd:180},'Cook the rice until soft. Let it cool briefly, then mash lightly with fresh curd and a little salt. Serve immediately.'],
['Soya tomato stir-fry',20,{soya:45,tomato:120},'Boil soya chunks following the pack directions. Drain, cool and squeeze gently. Sauté with chopped tomato and spices.'],
['Paneer roti roll',25,{atta:80,paneer:90,tomato:75},'Knead flour with water. Roll two rotis and cook through on both sides. Fill with pan-cooked crumbled paneer and tomato.'],
['Chana chaat',50,{chickpeas:75,tomato:100},'Soak dried chickpeas overnight, then drain and boil in fresh water until tender. Mix with diced tomato and spices. Time excludes soaking.'],
['Moong chilla',20,{moong:80,tomato:60},'Soak dal for four hours, drain and blend with water. Stir in diced tomato. Spread thinly on a hot pan and cook through on both sides. Time excludes soaking.'],
['Egg rice',25,{rice:65,eggs:2},'Cook the rice. Scramble the eggs until fully cooked. Toss together in a hot pan with pepper.'],
['Savory oats',12,{oats:60,tomato:100,peanuts:20},'Dry-roast the peanuts. Cook the oats with diced tomato, water and spices. Top with the crushed peanuts.'],
['Soya pulao',25,{rice:65,soya:40,tomato:80},'Prepare the soya according to the pack. Cook rice separately. Sauté the soya with tomato and cumin, then toss with rice.'],
['Banana peanut bites',5,{banana:1,peanuts:25},'Roast, cool and crush peanuts. Slice the banana and coat each piece.'],
['Dahi oats',10,{curd:150,oats:50},'Simmer oats in water until soft. Cool slightly, stir through fresh curd and season to taste.'],
['Simple dal soup',30,{moong:65},'Rinse the dal, then simmer in plenty of water until completely tender. Mash and season with cumin.'],
['Warm banana milk',5,{milk:250,banana:1},'Blend banana with pasteurised milk. Serve immediately, chilled or gently warmed.']
]
const protein={oats:.13,milk:.032,rice:.07,curd:.035,banana:1.2,eggs:6.3,toor:.22,moong:.24,atta:.12,chickpeas:.2,peanuts:.25,paneer:.18,tomato:.009,soya:.52};
function waitTime(id){return id===9?720:id===10?240:extraPrep[id]||0}
function mealOptions(f,prices){
 return recipes.map(([name,time,ing,steps],idx)=>{
 let items=Object.entries(ing).map(([k,q])=>{
 let food=prices.find(p=>p.key===k),need=Math.max(0,q*f.serves-(+f.have[k]||0));
 let quotes=food.offers.map(o=>{let price=packPrice(f,k,o),n=Math.ceil(need/o.qty);return {...o,price,n,cents:Math.round(price*100)*n}})
 return {...food,q:q*f.serves,need,quotes}
 })
 let baskets=[0,1].map(i=>({store:items[0].quotes[i].store,i,total:items.reduce((sum,item)=>sum+item.quotes[i].cents,0)}))
 let best=baskets[0].total<=baskets[1].total?baskets[0]:baskets[1],missing=items.filter(i=>i.need>0).length
 return {idx,name,time,steps,items,baskets,best,missing,protein:Math.round(items.reduce((sum,i)=>sum+protein[i.key]*i.q/f.serves,0)),portion:items.reduce((sum,i)=>sum+i.q*i.quotes[best.i].price/i.quotes[best.i].qty,0)/f.serves}
 }).filter(r=>r.items.every(i=>!f.exclude.includes(i.key)&&!(f.diet==='Vegetarian'&&i.key==='eggs')&&!(f.diet==='Vegan'&&['eggs','curd','paneer','milk'].includes(i.key))))
 .sort((a,b)=>(f.sort==='Protein'?b.protein-a.protein:f.sort==='Time'?a.time+waitTime(a.idx)-b.time-waitTime(b.idx):a.best.total-b.best.total)||a.best.total-b.best.total||a.missing-b.missing||a.time-b.time)
}
