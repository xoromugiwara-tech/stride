// Key poses in side or overhead view. Each limb follows the shortest angular arc.
const stance=[106,86,-90,5,-4,90,90,90,90,90,90]
const poses={
 c294:[[106,86,-90,82,82,90,90,90,90,95,92],[106,86,-90,0,-6,90,90,90,90,95,92]],
 c313:[[106,86,-90,83,84,90,90,90,90,94,92],[106,86,-90,82,-53,90,90,90,90,88,-62]],
 c307:[[106,86,-90,8,-106,90,90,90,90,8,-106],[92,92,-25,70,-42,62,102,62,102,70,-42]],
 c247:[[104,119,-90,10,-90,0,90,0,90,10,-90],[104,119,-90,-77,-95,0,90,0,90,-77,-95]],
 c277:[[101,129,180,0,0,-8,-8,-8,-8,0,0],[101,129,180,0,0,-80,-80,-80,-80,0,0]],
 c323:[[110,85,-90,-90,-90,90,90,90,90,-90,-90],[110,85,-90,-90,-90,0,0,0,0,-90,-90]],
 squat:[stance,[86,113,-68,-18,8,27,111,27,111,-18,8]],
 goblet:[[106,86,-90,58,-98,90,90,90,90,58,-98],[86,113,-68,48,-103,27,111,27,111,48,-103]],
 push:[[99,117,-15,82,98,154,154,154,154,82,98],[99,136,-5,152,27,172,172,172,172,152,27]],
 wall:[[107,90,-72,-10,10,108,108,108,108,-10,10],[119,94,-59,60,-26,121,121,121,121,60,-26]],
 row:[[104,93,-38,90,90,61,108,61,108,90,90],[104,93,-38,158,84,61,108,61,108,158,84]],
 curl:[[106,86,-90,85,87,90,90,90,90,85,87],[106,86,-90,85,-58,90,90,90,90,85,-58]],
 raise:[[106,86,-90,90,90,90,90,90,90,90,90],[106,78,-90,90,90,90,90,90,90,90,90]],
 step:[[106,86,-90,80,86,90,90,90,90,81,84],[98,114,-84,80,86,12,93,114,174,81,84]],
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
// Solve the middle joint from two fixed endpoints and equal bone lengths.
function poseJoints(id,t){
 const [a,b]=poses[id],v=a.map((n,i)=>n+((b[i]-n+540)%360-180)*t)
 const pt=([x,y],angle,l)=>[x+l*Math.cos(angle*Math.PI/180),y+l*Math.sin(angle*Math.PI/180)]
 const mid=([x,y],[u,v],p=.5)=>[x+(u-x)*p,y+(v-y)*p]
 const joint=(p,q,l,sign=1)=>{
  const [x,y]=mid(p,q),dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy)
  const r=sign*Math.sqrt(Math.max(0,l*l-d*d/4))/(d||1)
  return [x-dy*r,y+dx*r]
 }
 let hip=v.slice(0,2),chest=pt(hip,v[2],46)
 const leg=(end,side=-1)=>[hip,joint(hip,end,33,side),end]
 const arm=(end,side=1)=>[chest,joint(chest,end,24,side),end]
 const free=(p,i,l)=>{const j=pt(p,v[i],l);return [p,j,pt(j,v[i+1],l)]}
 let legs,arms,foot=0
 if(id==='push'||id==='plank'){
  const ankle=[34,145],y=id==='push'?109+25*t:132-t
  chest=[34+Math.sqrt(112**2-(145-y)**2),y]
  hip=mid(ankle,chest,66/112)
  legs=[[hip,mid(ankle,hip),ankle]]
  arms=[id==='push'?arm([142,156]):[chest,[chest[0],156],[chest[0]+24,156]]]
  foot=53
 }else if(id==='wall'){
  const ankle=[93,152],angle=-73+13*t
  chest=pt(ankle,angle,112);hip=pt(ankle,angle,66)
  legs=[[hip,mid(ankle,hip),ankle]]
  arms=[arm([172,49])]
 }else if(id==='bridge'){
  chest=[59,149];hip=pt(chest,-32*t,46)
  legs=[leg([150,152])]
  arms=[free(chest,3,24)]
 }else if(id==='step'){
  hip=[106-8*t,86+27*t];chest=pt(hip,v[2],46)
  legs=[leg([106,152]),leg([106-50*t,152-7*t-9*Math.sin(Math.PI*t)])]
 }else if(['squat','goblet','c307','row'].includes(id)){
  legs=[leg([106,152])]
  if(id==='goblet')arms=[arm([chest[0]+13,chest[1]+6],1)]
 }else if(id==='raise'){
  foot=42*t
  hip=[106+11*(1-Math.cos(foot*Math.PI/180)),86-11*Math.sin(foot*Math.PI/180)]
  chest=pt(hip,-90,46)
  legs=[free(hip,5,33)]
 }else if(id==='bird'||id==='cat'){
  hip=[103,120];chest=[147,108]
  const grounded=[hip,[103,153],[70,153]]
  legs=[id==='cat'?grounded:[hip,pt(hip,90+90*t,33),pt(pt(hip,90+90*t,33),180,33)],grounded]
  arms=[free(chest,9,24),free(chest,3,24)]
  foot=0
 }else if(id==='dead'){
  arms=[free(chest,9,24),free(chest,3,24)]
 }else if(id==='reach'){
  hip=[108,87];chest=pt(hip,v[2],46)
 }else if(id==='march'){
  legs=[leg([106+31*(1-t),152-26*(1-t)]),leg([106+31*t,152-26*t])]
 }else if(id==='walk'){
  const x=20*(2*t-1),lift=6*Math.sin(t*Math.PI)
  hip=[106,90];chest=pt(hip,-90,46)
  legs=[leg([106+x,152-lift]),leg([106-x,152])]
 }
 if(!legs)legs=[free(hip,5,33),free(hip,7,33)]
 if(!arms)arms=[free(chest,3,24),free(chest,9,24)]
 const head=mid(hip,chest,63/46)
 if(id==='bridge')head[1]=149
 if(id==='cat')head[1]+=15*t-8
 return {hip,chest,head,legs,arms,foot}
}
function demoPose(id,t){
 const {hip,chest,head,legs,arms,foot}=poseJoints(id,t)
 const fixed=n=>Number(n.toFixed(2))
 const xy=p=>p.map(fixed).join(' ')
 const rotate=(a,b)=>fixed(Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI)
 const part=(a,b,w,h,fill)=>{
  const len=fixed(Math.hypot(b[1]-a[1],b[0]-a[0]))
  return '<g transform="translate('+xy(a)+') rotate('+rotate(a,b)+')"><path fill="url(#mv'+fill+')" d="M0 -'+w+' Q'+fixed(len*.42)+' -'+(w+1)+' '+len+' -'+h+' a'+h+' '+h+' 0 0 1 0 '+(2*h)+' Q'+fixed(len*.5)+' '+w+' 0 '+w+' a'+w+' '+w+' 0 0 1 0 -'+(2*w)+'Z"/></g>'
 }
 const disc=(p,r,f)=>'<circle cx="'+fixed(p[0])+'" cy="'+fixed(p[1])+'" r="'+r+'" fill="url(#mv'+f+')"/>'
 const limb=(chain,leg,far)=>{
  const [p,j,q]=chain,f=far?'Far':'Fire'
  const shoe=far?'Far':'Shell'
  let end=''
  if(leg&&!['snow','bird','cat','dead','c277','c323'].includes(id)){
   end='<path transform="translate('+xy(q)+') rotate('+(far&&id==='step'?t*52:foot)+')" fill="url(#mv'+shoe+')" d="M-4 -2Q0 -5 4 -1L6 2L11 4Q15 5 14 8L-5 8Z"/>'
  }else if(!leg&&['curl','row','goblet','c313','c247','c294'].includes(id)){
   end=disc(q,8,'Metal')+disc(q,5,'Far')+disc(q,2,'Shell')
  }else end=disc(q,leg?4:3.4,shoe)
  return part(p,j,leg?7.6:5,leg?4.8:3.7,f)+part(j,q,leg?5.2:4,leg?3.2:2.6,f)+disc(j,leg?3.8:3,far?'Far':'Hub')+end
 }
 const far='<g transform="translate('+(id==='snow'?'0 0':'-3 0')+')">'+limb(legs[1]||legs[0],true,true)+limb(arms[1]||arms[0],false,true)+'</g>'
 const torso=id==='cat'?'<path d="M'+xy(hip)+' Q126 '+(120-32*t)+' '+xy(chest)+'" fill="none" stroke="#e3e4e5" stroke-width="16" stroke-linecap="round"/>':part(chest,hip,10.5,8,'Shell')
 return far+part(chest,head,5,4,'Metal')+torso+disc(head,10,'Head')+limb(legs[0],true,false)+limb(arms[0],false,false)
}
function cue(id,i){
 const steps=details[id]?.steps
 if(!steps?.[i])return
 openBox(esc(exercises[id][0]),'<section class="fdHero"><small>STEP '+(i+1)+' / '+steps.length+'</small><h3>'+esc(steps[i])+'</h3><progress value="'+(i+1)+'" max="'+steps.length+'"></progress></section><div class="fields">'+(i?secondary('cue:'+id+':'+(i-1),'Previous'):secondary('guide:'+id,'Overview'))+(i+1<steps.length?btn('cue:'+id+':'+(i+1),'Next'):btn('guide:'+id,'Finish'))+'</div>','steps/'+id)
}
const demoLinks={'Bodyweight Squat':'squat','Pushups':'push','Push-Ups':'push','Plank':'plank','Dumbbell Bicep Curl':'curl','Goblet Squat':'goblet','Barbell Curl':'curl','Bodyweight Walking Lunge':'step','Dumbbell Lunges':'step','Standing Calf Raises':'raise','Glute Bridge':'bridge'}
function poseStage(id){
 const defs=[['Fire','#ffb079','#ff711b','#b63705'],['Far','#b4b9c7','#737782','#414753'],['Shell','#fff','#e4e8ee','#969da8'],['Metal','#f6f8ff','#818997','#414852'],['Head','#fff','#e6e9ec','#9298a0'],['Hub','#ffedd9','#ff9b4e','#de4b09']].map(([key,a,b,c])=>{
  const dot=key==='Head'||key==='Hub',tag=dot?'radialGradient':'linearGradient'
  return '<'+tag+' id="mv'+key+'" '+(dot?'cx="30%" cy="20%" r="85%"':'x1="0" y1="0" x2="0" y2="1"')+'><stop stop-color="'+a+'"/><stop offset=".45" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></'+tag+'>'
 }).join('')
 const apparatus={wall:'M176 12V160',c247:'M87 129H124M97 129V160M89 129V62',c277:'M24 140H111M36 140V160M99 140V160',c323:'M76 -13H144'}
 return '<defs>'+defs+'</defs>'+(id==='snow'?'':'<ellipse cx="109" cy="161" rx="83" ry="4" fill="#000" opacity=".48"/><path d="M-13 160H231" stroke="#626369"/>')+(apparatus[id]?'<path d="'+apparatus[id]+'" stroke="#838992" stroke-width="4" stroke-linecap="round" fill="none"/>':'')
}
function demoArt(id){
 const links=details[id]?.steps.length?secondary('cue:'+id+':0','Step-by-step guide'):''
 const example=demoLinks[exercises[id]?.[0]]
 if(example&&example!==id)return links+'<small>Movement pattern only. Follow the equipment and setup instructions below.</small>'+demoArt(example)
 if(!Object.hasOwn(poses,id))return links
 const run=motionOK(),wide=['push','plank','bridge','cat','bird','dead','c277'].includes(id)
 if(run&&typeof requestAnimationFrame==='function')requestAnimationFrame(()=>playGuide(id))
 const view=wide?(id==='c277'?'-8 26 232 156':'-8 49 232 140'):'-7 -28 232 205'
 return links+'<div class="mvStage"><svg id="poseDemo" class="'+(wide?'mvWide':'mvTall')+'" viewBox="'+view+'" data-pose="'+id+'" data-run="'+run+'" data-phase="0" role="img" aria-label="'+esc(exercises[id][0])+' demonstration">'+poseStage(id)+'<g id="poseBody">'+demoPose(id,0)+'</g></svg><div class="mvControls">'+B('demoToggle',run?'Pause':'Play','text')+'<input id="poseSeek" aria-label="Movement position" type="range" min="0" max="100" value="0"><button type="button" data-do="demoSpeed" aria-label="Switch to half speed">1×</button></div></div><small>'+(id==='snow'?'Overhead view':'Illustration')+' · Follow the form cues below.</small>'
}
const guideLoops=new WeakMap()
function drawGuide(el,phase){
 el.dataset.phase=String(phase)
 $('poseBody').innerHTML=demoPose(el.dataset.pose,(1-Math.cos(phase*Math.PI*2))*.5)
 const bar=$('poseSeek')
 bar.value=Math.round(100*phase)
 bar.style.setProperty('--position',bar.value+'%')
}
function playGuide(id){
 const el=$('poseDemo')
 if(!el||el.dataset.pose!==id||el.dataset.run!=='true'||guideLoops.has(el))return
 let last=0
 function tick(now){
  if(!el.isConnected||!modal.open||el.dataset.run!=='true'||guideLoops.get(el)!==tick){
   if(guideLoops.get(el)===tick)guideLoops.delete(el)
   return
  }
  if(!last||document.hidden)last=now
  if(now-last>=32){
   drawGuide(el,(Number(el.dataset.phase)+Math.min(now-last,100)*Number(el.dataset.speed||1)/3400)%1)
   last=now
  }
  requestAnimationFrame(tick)
 }
 guideLoops.set(el,tick)
 requestAnimationFrame(tick)
}
function demoToggle(){
 const el=$('poseDemo')
 if(!el)return
 const run=el.dataset.run!=='true'
 el.dataset.run=String(run)
 modal.querySelector('[data-do="demoToggle"]').textContent=run?'Pause':'Play'
 if(run)playGuide(el.dataset.pose)
 else guideLoops.delete(el)
}
function demoSpeed(){
 const el=$('poseDemo'),btn=modal.querySelector('[data-do="demoSpeed"]')
 const slow=el.dataset.speed!=='0.5'
 el.dataset.speed=slow?'0.5':'1'
 btn.textContent=slow?'½×':'1×'
 btn.setAttribute('aria-label',slow?'Switch to full speed':'Switch to half speed')
}
document.addEventListener('input',e=>{
 if(e.target.id!=='poseSeek')return
 const el=$('poseDemo')
 if(el.dataset.run==='true')demoToggle()
 drawGuide(el,Number(e.target.value)/100)
})
