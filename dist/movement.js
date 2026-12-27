// Key poses in side or overhead view. Each limb follows the shortest angular arc.
const stance=[106,86,-90,5,-4,90,90,90,90,90,90]
const poses={
 c294:[[106,86,-90,82,82,90,90,90,90,95,92],[106,86,-90,0,-6,90,90,90,90,95,92]],
 c313:[[106,86,-90,83,84,90,90,90,90,94,92],[106,86,-90,82,-53,90,90,90,90,88,-62]],
 c307:[[106,86,-90,8,-106,90,90,90,90,8,-106],[92,92,-25,70,-42,62,102,62,102,70,-42]],
 c247:[[104,98,-90,10,-90,0,90,0,90,10,-90],[104,98,-90,-77,-95,0,90,0,90,-77,-95]],
 c277:[[101,129,180,0,0,-8,-8,-8,-8,0,0],[101,129,180,0,0,-80,-80,-80,-80,0,0]],
 c323:[[110,85,-90,-90,-90,90,90,90,90,-90,-90],[110,85,-90,-90,-90,0,0,0,0,-90,-90]],
 squat:[stance,[86,113,-68,-18,8,27,111,27,111,-18,8]],
 goblet:[[106,86,-90,58,-98,90,90,90,90,58,-98],[86,113,-68,48,-103,27,111,27,111,48,-103]],
 push:[[99,117,-15,82,98,154,154,154,154,82,98],[99,136,-5,152,27,172,172,172,172,152,27]],
 wall:[[107,90,-72,-10,10,108,108,108,108,-10,10],[119,94,-59,60,-26,121,121,121,121,60,-26]],
 row:[[104,93,-38,90,90,61,108,61,108,90,90],[104,93,-38,158,84,61,108,61,108,158,84]],
 curl:[stance,[106,86,-90,85,-58,90,90,90,90,85,-58]],
 raise:[stance,[106,78,-90,90,90,90,90,90,90,90,90]],
 step:[stance,[98,114,-84,80,86,12,93,114,174,81,84]],
 march:[[106,86,-90,45,-25,90,90,15,95,128,68],[106,86,-90,128,68,15,95,90,90,45,-25]],
 walk:[[106,89,-90,66,55,112,108,67,82,117,92],[106,89,-90,117,92,67,82,112,108,66,55]],
 plank:[[100,136,-9,94,0,166,166,166,166,94,0],[100,135,-9,94,0,166,166,166,166,94,0]],
 bridge:[[105,148,180,0,0,-43,55,-43,55,0,0],[105,122,148,0,0,-32,80,-32,80,0,0]],
 dead:[[106,149,180,-90,-90,-90,0,-90,0,-90,-90],[106,149,180,190,190,-90,0,-12,0,-90,-90]],
 bird:[[103,112,0,90,90,90,180,90,180,90,90],[103,112,0,0,0,90,180,180,180,90,90]],
 cat:[[103,112,0,90,90,90,180,90,180,90,90],[103,112,0,90,90,90,180,90,180,90,90]],
 reach:[[108,99,-90,-104,-98,82,82,98,98,82,85],[108,99,-111,-125,-145,82,82,98,98,82,85]],
 snow:[[108,99,-90,70,78,83,83,97,97,110,102],[108,99,-90,-55,-68,83,83,97,97,235,248]]
}
function demos(){openBox('Movement guides',secondary('library','All exercise guides')+'<small>Illustrative poses. Use the written cues for form and range.</small>'+Object.keys(poses).map(id=>secondary('guide:'+id,exercises[id][0],'play')).join(''))}
function demoPose(id,t){
 const [a,b]=poses[id],v=a.map((n,i)=>n+((b[i]-n+540)%360-180)*t)
 const pt=([x,y],angle,l)=>[x+l*Math.cos(angle*Math.PI/180),y+l*Math.sin(angle*Math.PI/180)]
 const hip=v.slice(0,2),chest=pt(hip,v[2],46),head=pt(chest,v[2],17)
 const limb=(p,i,l,color)=>{let j=pt(p,v[i],l),q=pt(j,v[i+1],l)
 return '<polyline points="'+[p,j,q].join(' ')+'" stroke="'+color+'"/><circle cx="'+j[0]+'" cy="'+j[1]+'" r="2.5" fill="white" stroke="none"/>'}
 return '<g fill="none" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">'+limb(hip,7,33,'#777')+limb(chest,9,24,'#777')+'<path d="M'+hip+' Q'+((hip[0]+chest[0])/2)+' '+((hip[1]+chest[1])/2+(id==='cat'?12-32*t:0))+' '+chest+'" stroke="white" stroke-width="15"/><circle cx="'+head[0]+'" cy="'+head[1]+'" r="11" fill="#eee"/>'+limb(hip,5,33,'#ff731d')+limb(chest,3,24,'#ff731d')+'</g>'
}
function cue(id,i){
 const steps=details[id]?.steps
 if(!steps?.[i])return
 openBox(esc(exercises[id][0]),'<section class="fdHero"><small>STEP '+(i+1)+' / '+steps.length+'</small><h3>'+esc(steps[i])+'</h3><progress value="'+(i+1)+'" max="'+steps.length+'"></progress></section><div class="fields">'+(i?secondary('cue:'+id+':'+(i-1),'Previous'):secondary('guide:'+id,'Overview'))+(i+1<steps.length?btn('cue:'+id+':'+(i+1),'Next'):btn('guide:'+id,'Finish'))+'</div>','steps/'+id)
}
const demoLinks={'Bodyweight Squat':'squat','Pushups':'push','Push-Ups':'push','Plank':'plank','Dumbbell Bicep Curl':'curl','Goblet Squat':'goblet','Barbell Curl':'curl','Bodyweight Walking Lunge':'step','Dumbbell Lunges':'step','Standing Calf Raises':'raise','Glute Bridge':'bridge'}
function demoArt(id){
 const links=details[id]?.steps.length?secondary('cue:'+id+':0','Step-by-step guide'):''
 const example=demoLinks[exercises[id]?.[0]]
 if(example&&example!==id)return links+'<small>Movement pattern only. Follow the equipment and setup instructions below.</small>'+demoArt(example)

 if(!Object.hasOwn(poses,id))return links
 const run=motionOK()
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>playGuide(id))
 return links+'<svg id="poseDemo" viewBox="-12 -44 242 220" style="height:185px;width:100%;background:#171717;border-radius:18px" data-pose="'+id+'" data-run="'+run+'" aria-label="Movement illustration">'+demoPose(id,0)+'</svg>'+B('demoToggle',run?'Pause demonstration':'Play demonstration','text')+'<small>'+(id==='snow'?'Overhead view':'Illustrative movement')+' · Use the cues below.</small>'
}
function playGuide(id){
 const el=$('poseDemo')
 if(!el||el.dataset.pose!==id)return
 let start=performance.now()
 function tick(now){
 if(!el.isConnected||!modal.open||el.dataset.run!=='true')return
 el.innerHTML=demoPose(id,(1-Math.cos((now-start)*.002))/2)
 requestAnimationFrame(tick)
 }
 tick(start)
}
function demoToggle(){
 const el=$('poseDemo'),run=el.dataset.run!=='true'
 el.dataset.run=String(run)
 modal.querySelector('[data-do="demoToggle"]').textContent=run?'Pause demonstration':'Play demonstration'
 if(run)playGuide(el.dataset.pose)
}
