// Offline orthographic mesh renderer. Vertices store position, normal and muscle ID.
const sculptCache=new Map(),sculptNames=['Base','Shoulders','Chest','Core','Arms','Back','Glutes','Quads','Hamstrings','Calves','Ink','Alloy','Fire','Snow']
let subMuscle=''
const muscleParts={'Rear deltoid':'Shoulders','Upper chest':'Chest','Serratus anterior':'Core','Gluteus medius':'Glutes','Tibialis anterior':'Calves',Biceps:'Arms',Triceps:'Arms',Forearms:'Arms',Trapezius:'Back',Lats:'Back',Obliques:'Core','Front deltoid':'Shoulders','Outer quadriceps':'Quads','Inner quadriceps':'Quads','Inner hamstrings':'Hamstrings','Outer calf':'Calves'}
sculptNames.push(...Object.keys(muscleParts))
function sculptMesh(kind,quick=false){
 const key=quick?kind+"-drag":kind
 if(sculptCache.has(key))return sculptCache.get(key)
 let verts=[],tris=[],s=1,armRanges=[]
 function loft(name,rows,N=24,twist=0,surface=null){
 const base=verts.length/7,group=sculptNames.indexOf(name),p=[]
 for(let j=0;j<rows.length;j++){
 let [y,x,z,w,d]=rows[j]
 for(let i=0;i<N;i++){
 const a=i*Math.PI*2/N,xx=x+w*Math.cos(a)
 if(surface){let [g,X,Z]=surface(y,Math.cos(a),Math.sin(a),xx,z+d*Math.sin(a));p.push([s*X,y,Z,sculptNames.indexOf(g)]);continue}
 p.push([s*(xx*Math.cos(twist)-y*Math.sin(twist)),y*Math.cos(twist)+xx*Math.sin(twist),z+d*Math.sin(a)])
 }}
 for(let j=0;j<rows.length;j++)for(let i=0;i<N;i++){
 const k=j*N+i,l=j*N+(i+1)%N,A=p[l],B=p[j*N+(i+N-1)%N],C=p[j===rows.length-1?k:k+N],D=p[j?k-N:k]
 const ax=A[0]-B[0],ay=A[1]-B[1],az=A[2]-B[2],bx=C[0]-D[0],by=C[1]-D[1],bz=C[2]-D[2]
 let x=by*az-bz*ay,y=bz*ax-bx*az,z=bx*ay-by*ax,h=s/Math.max(.000001,Math.hypot(x,y,z))
 verts.push(p[k][0],p[k][1],p[k][2],x*h,y*h,z*h,p[k][3]??group)
 if(j)tris.push(base+k-N,base+l-N,base+k,base+k,base+l-N,base+l)
 }}
 function oval(g,x,y,z,w,h,d,lean=0,rise=0,n=14){
 let rows=[]
 for(let i=0;i<=n;i++){
 let a=Math.PI*(i/n-.5),v=Math.sin(a),f=Math.max(.003,Math.cos(a))
 rows.push([y+h*v,x+lean*v,z+rise*v,w*f,d*f])
 }loft(g,rows,n<10?12:24)
 }
 if(kind==='Body'){
 // Ecorche. Named muscle bellies, tendons and support surfaces have independent profiles.
 // Each station specifies height, centre X/Z, half-width/depth and optional transverse slope.
 const B=(a,b)=>Math.exp(-a*a/(b*b)),S=(v,p)=>Math.sign(v)*Math.abs(v)**p
 function muscle(name,R,p=.92,cuts=24,shape=null){
  const start=verts.length/7,N=quick?Math.max(10,cuts>>1):cuts,points=[]
  function station(r){
   const [y,x,z,w,d,k=0]=r
   for(let i=0;i<N;i++){
    const a=i*Math.PI*2/N,u=S(Math.cos(a),p),v=S(Math.sin(a),p)
    let X=x+u*Math.max(.01,w),Z=z+v*Math.max(.01,d)+k*u
    let Y=y
    if(shape)[X,Y,Z]=shape(X,Y,Z,u,v)
    points.push([s*X,Y,Z])
   }
  }
  for(let j=0;j<R.length-1;j++){
   const a=R[Math.max(0,j-1)],b=R[j],c=R[j+1],d=R[Math.min(R.length-1,j+2)]
   const n=quick?1:Math.max(3,Math.min(9,Math.ceil((c[0]-b[0])/(cuts>40?.26:1.25))))
   for(let q=0;q<n;q++){
    const t=q/n
    station([0,1,2,3,4,5].map(i=>{
     const A=a[i]||0,M=b[i]||0,P=c[i]||0,D=d[i]||0
     return M+.5*t*(P-A+t*(2*A-5*M+4*P-D+t*(3*(M-P)+D-A)))
    }))
   }
  }
  station(R.at(-1))
  const g=sculptNames.indexOf(name)
  for(let j=0;j<points.length;j++){
   const i=j%N,a=points[j-i+(i+1)%N],b=points[j-i+(i+N-1)%N],c=points[j+N]||points[j],d=points[j-N]||points[j]
   const u=a[0]-b[0],v=a[1]-b[1],w=a[2]-b[2],h=c[0]-d[0],k=c[1]-d[1],l=c[2]-d[2]
   const nx=k*w-l*v,ny=l*u-h*w,nz=h*v-k*u,n=s/Math.max(.00001,Math.hypot(nx,ny,nz))
   verts.push(...points[j],n*nx,n*ny,n*nz,g)
   const m=start+j,r=i===N-1?m-N+1:m+1
   if(j>=N)tris.push(m-N,r-N,m,m,r-N,r)
  }
 }
 const base='Base',M=muscle
 // Cranial vault, eye sockets, brow, cheek planes, lips and angular jaw.
 M(base,[[1,0,1,.05,.05],[1.7,0,1,3.9,4.8],[3.7,0,1,6.35,7.3],[7.7,0,1,7.55,9.15],[11,0,1.5,7.35,9.04],[13.4,0,1.85,7,8.4],[15.8,0,2.3,6.54,7.75],[18.6,0,4.05,5.75,6.2],[21,0,6.6,3.65,3.96],[22,0,8.2,2.2,2.1],[22.25,0,8,.05,.05]],.9,88,(x,y,z,u,v)=>{
  const a=Math.abs(x),P=(h,w,t,d)=>B(y-h,w)*B(a-t,d)
  let r=1.22*P(11.1-.17*a,.79,2.98,2.77)-1.85*P(12.18,.97,3.1,1.94)
  r+=.78*P(13.62,1.1,4.4,1.85)-.98*P(16.25,2.05,4.56,1.38)+.64*P(18.3,1.55,4.88,.92)
  r+=1.86*P(14.58,1.01,0,1.09)+1.12*P(13,2.06,0,.79)+.87*P(15.17,.54,1.18,.63)-.52*P(15.79,.28,.94,.54)
  r+=.51*P(16.9,1.32,0,2.84)+.57*P(17.25,.37,.62,1.66)+.52*P(18.15,.39,0,1.84)-.6*P(17.68,.2,0,2.63)-.44*P(19,.39,0,1.7)+.6*P(20.5,.98,0,2.3)
  return [x,y+Math.max(0,v)*(z-7)*.065,z+Math.max(0,Math.min(1,v*1.9))*r]
 })
 M(base,[[12,0,-.4,5,5.4],[20,0,-.3,5.86,6.6],[26,0,-1,7.6,7.1],[31.5,0,-1,16,7.6],[35,0,0,23,8.9],[43,0,0,22,11.5],[49,0,0,19.7,11.8],[59,0,.5,16,10.4],[69,0,.7,13.2,8.8],[76,0,0,14.1,9],[83,0,0,16.1,9.7],[89,0,-.35,15.4,9.7],[95,0,.1,7,6.5],[98,0,1,2,3.1],[98.5,0,1,.1,.1]],.9,44)
 // Central spine and sternum
 M('Back',[[20,0,-6,.1,.1],[32,0,-9,2.6,1.6],[46,0,-10.3,2.1,1.65],[65,0,-7.7,2.15,1.4],[81,0,-9,.45,.6]])
 for(s of [1,-1]){
  oval(base,7.25,13.45,1.15,1.14,2.47,1.39,-.3,.22)
  oval(base,3.03,12.17,8.14,1.47,.44,.71,-.02,0)
  M(base,[[16,5.8,1,.2,.3],[21,5.1,3.3,1.61,1.35],[28,3.96,5.67,1.5,1.07],[33,1.6,7.74,.7,.8],[34,.75,8.4,.15,.17]])
  M(base,[[30.72,17.4,3,.1,.1],[32.13,15.5,5.77,5.86,1.32,-2.11],[33.37,8.7,7.64,8.15,1.55,-1.86],[34.9,3.5,9,3.11,1.12],[35.65,1.3,9.5,.27,.36]],.8)
  M('Upper chest',[[31.5,17,4.5,.17,.17],[33.16,14.4,6.9,6.64,2.5,-2.24],[35.9,10.74,9.2,10.24,3.94,-2.42],[39,10.6,10,10,4.06,-2.94],[42.4,11.3,9.1,8.96,2.35,-2.76],[43,11,8,.25,.22]],.78,36)
  M('Chest',[[34.35,20.15,6.2,.15,.17],[36.8,16.45,9,6,2.92,-1.86],[39.8,11.48,10.2,11.14,4.69,-2.86],[44.1,10.65,10.07,10.33,5.61,-2.25],[47.83,9.22,10.46,8.8,4.54,-1.23],[49.7,6.74,11.2,5.73,2.62,-.47],[50.3,5.5,11.8,.3,.25]],.73,40)
  for(let j=0;j<3;j++){
   const y=[49.2,56.1,63][j]+(s<0?.45:0),w=3.75-.23*j,z=11.4-j*.83
   M('Core',[[y-1,w+2,z,.3,.3],[y+.44,w+.77,z,w-.29,1.53,-.73],[y+2.35,w+.44,z,w,2.44,-.61],[y+5.62,w+.37,z-.32,w-.05,2.05,-.56],[y+6.9,w,z-.48,w-.92,1.27,-.33],[y+7.4,w-.3,z-.54,.2,.2]],.69,26,(X,Y,Z,u)=>[X,Y-.78*u,Z])
  }
  M('Core',[[69,5,9,.1,.1],[70.3,3.9,9.46,3.14,1.76,-.57],[75.6,3.55,8.94,3.18,2.16,-.47],[81,2.77,9.57,2.24,1.24],[87,.9,9.8,.22,.2]],.78)
  for(let j=0;j<4;j++){
   const a=17.6-j*1.43,y=44.6+4.2*j,z=5.61+j*.54
   M('Serratus anterior',[[y,a+2.6,z-1,.25,.15],[y+2.35,a+.85,z,2.26,2.26,-1.26],[y+4.82,a-1.45,z+1.24,3.4,2.68,-1.46],[y+7.1,a-4.64,z+2.64,2,1.66,-.81],[y+8.7,a-6.41,z+3.34,.18,.2]])
  }
  M('Obliques',[[49,18,3,.1,.15],[55,14.62,4.6,4.1,3.73,-2.18],[61,12.63,5.53,4.77,3.96,-2.55],[69,10.82,5.54,4.12,3.96,-2.54],[74,10.74,5.52,4.54,3.68,-2.15],[78.6,8.96,7.46,3,2.18,-1.51],[85,3.2,9,.17,.32]],.86)
  M('Trapezius',[[15.4,5.1,-3,.1,.1],[22,4.14,-4.2,3.35,3.67],[27,6.16,-4.8,5.51,4.31],[31.5,11.5,-4.83,11,5.31,1.13],[36.4,10,-6.62,9.67,6.54,1.43],[42.2,6.17,-9.43,5.81,4.63],[53.5,2.44,-10.5,2.21,2.24],[60.5,.72,-9,.14,.25]],.84,32)
  M('Back',[[32,18,-6,.1,.1],[37,17.6,-7.8,6,4.67,1.13],[41,15.76,-9.3,6.61,5,1.48],[46,13.37,-9,6.72,4.45,.83],[50,6,-8,.15,.15]])
  M('Lats',[[38.2,23.1,-3.5,.15,.14],[43,18,-5.2,5.71,5.85,1.8],[49,13.12,-6.57,8.92,6.61,2.33],[56,11.62,-6.24,8.49,5.18,2.35],[64,9.18,-5.52,6.32,3.95,1.68],[74,6.7,-7.65,4.16,1.7,1.35],[81,2,-8,.14,.16]],.81,32)
  M('Back',[[43,2,-10,.2,.3],[55,3.56,-10,2.72,2.11],[69,3.5,-8,2.94,2.15],[82,1,-9,.2,.32]])
  // Shoulder girdle, elbow and wrist.
  const armStart=tris.length
  M('Arms',[[32,22,0,2,2],[39,24.8,0,6.1,7.2],[50,27,-1,5.25,6.3],[60,30,-2,4.41,5.12],[66,31.8,-2,3.83,4.16],[74,35,0,4.24,4.53],[86,39.43,2.5,3,3.6],[94,42,4,2.5,3.31],[100,43.2,4,2.44,4.48],[103,43.4,4,1.87,4.06],[105,43.2,4,.12,.14]])
  M('Shoulders',[[30,21,0,.25,.24],[31,22.88,0,5.21,5.36],[34.7,24.58,0,7.39,8.03],[40.4,26,0,7.41,8.6],[44.6,27.4,-.12,5.89,6.54],[49.92,31.14,-.25,.18,.35]],.94,36)
  M('Front deltoid',[[31,19.4,3.3,.18,.23],[34,22.13,5.66,3.82,3.38],[38,24.57,6.43,5.16,4.27],[42.41,26.82,5.78,4.62,3.23],[47.49,30.35,2.74,1.32,1.23],[49,31.5,.26,.18,.15]])
  M('Rear deltoid',[[31,21,-4,.2,.3],[36,24,-6,5.63,3.74],[41,26.84,-6.22,5.68,3.61],[48,31,-2,.1,.1]])
  M('Biceps',[[39,23,5,.27,.3],[45,25.93,4.54,3.14,3.26],[51,27.31,3.8,4.98,4.24],[56,28.15,3.02,5.03,4.45],[61,29.66,2.92,3.5,2.98],[67.6,31,2,.57,.61]])
  M('Triceps',[[38,23,-4,.18,.3],[45,26,-4.23,4.44,4.42],[52,28,-4,5.89,5.7],[59,30.63,-4,4.36,4.29],[65,32.12,-4.5,2.92,2.33],[68,32,-4,.1,.3]])
  M('Arms',[[46,31,0,.13,.19],[54,32.24,.28,2.68,3.33],[60,32.86,.26,2.26,2.14],[65,32,0,.18,.1]])
  for(let j=0;j<4;j++){
   const a=[-2.87,.28,2.21,2.51][j],z=[1.38,2.33,.84,-2.1][j]
   M('Forearms',[[j===2?58:64,32+a,-.21+z,.2,.16],[71,33.8+a,z,2.42,3.24],[76,35.5+a,z+.9,2.36,3.09],[82,38+a*.88,z+1.82,1.78,2.25],[90,41+a*.75,z+3,.73,1.21],[95,42.53+a*.73,z+4,.45,.45]])
  }
  for(let f=0;f<4;f++){
   const z=7.1-2.07*f,end=[111,112,111.44,109.2][f],x=43.88-f*.45
   M(base,[[100,x,z,1.47,1.17],[104,x+.12,z,1.09,1.06],[107,x-.32,z,1,.99],[end-.7,x-1.61,z-.37,.83,.83],[end,x-2,z-.44,.14,.14]],.84,12)
  }
  M(base,[[94,41,5,.3,.3],[98,40.53,6,1.66,2.1],[103,39,7.81,1.16,1.26],[105,39,8.2,.28,.46]])


  armRanges.push([armStart,tris.length])
  // Pelvis, quadriceps, posterior chain and tapered lower leg.
  M(base,[[77,9,0,.29,.27],[84,9,0,7.74,9.33],[94,9.13,-.37,8.43,10.33],[105,10.16,.29,8.31,9.78],[118,11.66,1.32,6.8,8],[129,12,1.36,5.15,6],[133,12,1.67,5.65,6.15],[137,12.32,1.54,5.32,5],[146,13,0,5.62,6],[158,13.5,-1,4.26,4.7],[170,14,-1,3.01,3.61],[176,14,-2,3.46,4.07],[181,14,-2,2.45,3.65],[183,14,-2,.12,.1]])
  M('Gluteus medius',[[74,11,-4,.2,.2],[81,11,-3.2,6.28,6.84],[88,11.12,-3,7.11,7.8],[94,13,-3,4.56,4.31],[98,15,-2,.13,.13]])
  M('Glutes',[[76,3,-8,.15,.17],[82,6.2,-8,6.25,4.1],[88,8.67,-7,8.83,7.73],[94,9.54,-7.48,8.54,6.21],[98,7.5,-7.4,5,3.45],[99,6,-6,.1,.12]],.83,30)
  M('Quads',[[82,14,4,.15,.15],[89,12.38,6,2.83,3.75],[99,11,7.97,4.29,4.81],[110,10.44,8.7,4.11,4.47],[120,10.25,8,2.98,2.83],[129,11.73,7.5,1.33,1.03],[132,12,7.3,.2,.17]])
  M('Outer quadriceps',[[83,15.61,1,.14,.1],[91,16,2,3.31,5.96],[102,16.28,3,4.58,7.64],[112,16.19,3,4.47,7.61],[120,15.58,3.52,3.81,6.07],[127,14.61,5.31,2.44,2.46],[132,13.56,6,.16,.21]])
  M('Inner quadriceps',[[91,8.2,5,.24,.31],[100,6.3,5.4,3.38,4.5],[114,6.71,6.57,3.05,4.34],[123,7.63,6.05,3.53,4.33],[128.36,8.61,5.96,2.44,2.74],[130,10.32,6.28,.14,.19]])
  M('Quads',[[81,14,4,.15,.18],[89,9,7,1.46,2.49],[99,4.34,6,1.54,2.87],[109,3,5.45,1.24,2.89],[123,5.86,3,1.23,2.12],[133,7.47,3.48,.15,.19]])
  M('Hamstrings',[[89,14,-6,.13,.21],[97,12.34,-6.58,5.24,5.19],[110,13.67,-5.85,5.83,5.12],[122,15,-4.5,3.68,3.24],[136,16,-2,.45,.31]])
  M('Inner hamstrings',[[89,6,-5,.12,.24],[98,5.67,-5.73,4.14,5.32],[111,6.8,-5.32,4.96,4.49],[122,8,-4,3.27,3.74],[136,8,-2,.41,.31]])
  M(base,[[126,12,6,.13,.1],[130.5,12,6.84,2.63,1.5],[133,12,6.49,3.33,2.12],[137,12,6,1.6,1.16],[139,12,5,.12,.12]],.79)
  for(let j=0;j<2;j++){
   const t=j?1:-1
   M(j?'Outer calf':'Calves',[[132,12+3*t,-2,.23,.3],[139,12.7+t*2.76,-3,3.06,3.55],[147-2*t,13+t*2.76,-3.2,4.1,6.12],[154-2*t,13+t*2.42,-3.34,3.2,4.11],[163,14+t*1.52,-4,1.46,1.75],[174,14+t*.72,-4.5,.39,.49]])
  }
  M('Tibialis anterior',[[134,16,2,.13,.2],[140,15.46,3.21,2.66,3.01],[148,15.23,3.56,3.24,3.03],[156,14.46,3,2.22,2.47],[166,13,2,1.1,1.31],[177,12,2,.28,.31]])
  M(base,[[172,14,-.6,.1,.24],[176,14,.4,3.67,5.93],[180,15,3,4.15,9.73],[182,15.42,3.78,4.86,10.25],[184,15.43,3.56,4.92,10.65],[184.8,15.16,3.34,1,1.1]],.78,26,(x,y,z)=>[x+.22*(z-4),y,z])
  for(let j=0;j<5;j++)oval(base,13.64+j*1.97,183.29,13.35-j*.75,1.23-j*.092,1.37-j*.1,3.96-j*.37)
 }


 }else if(kind==='Fuel'){
 oval('Fire',0,6,0,33,31,32,0,0,32)
 oval('Ink',0,-29,0,2,8,2,1)
 oval('Alloy',13,-32,1,14,5,6,-7,1)
 }else if(kind==='Progress'){
 for(let j=0;j<3;j++){
 let x=(j-1)*26,t=[-4,-34,8][j],r=11
 loft(['Alloy','Fire','Ink'][j],[[t,x,0,.01,.01],[t,x,0,9,9],[t+2,x,0,r,r],[29,x,0,r,r],[31,x,0,9,9],[31,x,0,.01,.01]],40)
 }
 }else{
 const tilt=1.02
 function disc(y,h,r,g){
 let a=Math.min(1.3,h*.25)
 loft(g,[[y-h/2,0,0,.01,.01],[y-h/2,0,0,r-a,r-a],[y-h/2+a,0,0,r,r],[y+h/2-a,0,0,r,r],[y+h/2,0,0,r-a,r-a],[y+h/2,0,0,.01,.01]],48,tilt)
 }
 {disc(0,78,5,'Alloy');for(let j of [-1,1]){disc(20*j,5,12,'Alloy');disc(26*j,8,20,'Ink');disc(32*j,4,18,'Fire');disc(36*j,3,12,'Ink');disc(38*j,3,6,'Alloy')}}
 }
 const mesh={armRanges,v:new Float32Array(verts),t:new Uint32Array(tris)}
 sculptCache.set(key,mesh);return mesh
}

function drawSculpt(kind,W,H,yaw,pitch,colors,out){
 if(['Bottle','Medal','Plate','Watch'].includes(kind))return renderEquipment(kind,W,H,out)
 if(kind==='Body')return lightFigure(W,H,yaw,pitch,colors,out,false)
 if(kind==='Today'||kind==='Training')return drawWeight(W,H,out)
 const {v,t}=sculptMesh(kind),q=new Float32Array(v.length),ids=new Uint8Array(W*H),zbuf=new Float32Array(W*H).fill(-999)
 const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch),scale=Math.min(W/94,H/96)
 const palette=sculptNames.map(n=>parseInt((colors[n]||colors[muscleParts[n]]||({Base:'#888b90',Ink:'#343538',Alloy:'#bdc0c6',Fire:'#ff640e',Snow:'#ffffff'})[n]||'#c2c3c6').slice(1),16))
 for(let i=0;i<v.length;i+=7){
 let x=v[i],y=v[i+1],z=v[i+2],d=z*ca-x*sa
 q[i]=W*.5+(x*ca+z*sa)*scale;q[i+1]=H*.5+(y*cb-d*sb)*scale;q[i+2]=y*sb+d*cb
 x=v[i+3];y=v[i+4];z=v[i+5];d=z*ca-x*sa
 const nx=x*ca+z*sa,ny=y*cb-d*sb,nz=y*sb+d*cb,k=v[i+6],c=palette[k],metal=k===11||k===10
 let l=.31+.73*Math.max(0,-.51*nx-.68*ny+.54*nz)+.13*Math.max(0,nx)
 let spec=(metal?155:44)*Math.max(0,-.29*nx-.43*ny+.855*nz)**(metal?16:23)+Math.max(0,.86*nx-.3*ny+.38*nz)**8*78
 if(metal)l*=.82+.49*Math.cos(9*ny+2*nx)

 q[i+3]=(c>>16)*l+spec;q[i+4]=(c>>8&255)*l+spec;q[i+5]=(c&255)*l+spec;q[i+6]=k
 }
 for(let i=0;i<t.length;i+=3){
 let a=t[i]*7,b=t[i+1]*7,c=t[i+2]*7
 const x=q[a],y=q[a+1],u=q[b]-x,vv=q[b+1]-y,p=q[c]-x,r=q[c+1]-y,det=u*r-vv*p
 if(Math.abs(det)<.000001)continue
 let left=Math.max(0,Math.ceil(x+Math.min(0,u,p))),right=Math.min(W-1,x+Math.max(0,u,p)),top=Math.max(0,Math.ceil(y+Math.min(0,vv,r))),bottom=Math.min(H-1,y+Math.max(0,vv,r))
 for(let j=top;j<=bottom;j++)for(let h=left;h<=right;h++){
 let B=((h-x)*r-(j-y)*p)/det,C=(u*(j-y)-vv*(h-x))/det,A=1-B-C
 if(A<-.00001||B<-.00001||C<-.00001)continue
 let ix=j*W+h,z=A*q[a+2]+B*q[b+2]+C*q[c+2]
 if(z<=zbuf[ix])continue
 ids[ix]=q[(A>=B&&A>=C?a:B>=C?b:c)+6];zbuf[ix]=z
 for(let m=0;m<3;m++)out[ix*4+m]=A*q[a+3+m]+B*q[b+3+m]+C*q[c+3+m]
 out[ix*4+3]=255
 }}
 return ids
}



let spinAngle=-.15,spinTilt=0,bodyFrame='full'
const artCache=new Map()
function sculpture(kind){
 return (kind==='Today'?'<canvas class="air" width="720" height="420" aria-hidden="true"></canvas>':'')+'<canvas class="object3" data-model="'+kind+'" width="250" height="250" aria-hidden="true"></canvas>'}
function frameControls(){
 return '<div class="framing" role="group" aria-label="Model close-up">'+[['full','Full body'],['upper','Upper'],['lower','Lower']].map(([id,label])=>'<button data-do="orbit:'+id+'" aria-pressed="'+(bodyFrame===id)+'">'+label+'</button>').join('')+'</div>'
}
function figure3(paint){
 return '<div class="modelStage">'+frameControls()+'<canvas data-model="Body" data-colors="'+sculptNames.slice(1,10).map(paint).join(',')+'" width="420" height="600" tabindex="0" aria-label="Muscle model. Drag to rotate or use arrow keys. Select muscles below."></canvas><div class="orbit">'+B('orbit:left','‹','','Turn left')+B('orbit:reset','Reset')+B('orbit:back','Back view')+B('orbit:right','›','','Turn right')+'</div></div>'
}
function orbitModel(k){
 if(k==='reset')bodyFrame='full'
 if(['full','lower','upper'].includes(k)){bodyFrame=k;spinTilt=0}
 else if(k==='reset'||k==='back'){spinAngle=k==='back'?Math.PI:0;spinTilt=0}else spinAngle+=k==='left'?-.55:.55
 for(const button of document.querySelectorAll('.framing button'))button.setAttribute('aria-pressed',String(button.dataset.do==='orbit:'+bodyFrame))
 for(let el of document.querySelectorAll('[data-model="Body"]'))el.redraw?.()
}
function mountSculpt(parent){
 for(let el of parent.querySelectorAll?.('canvas[data-model]')||[]){
 if(el.redraw||!el.getContext)continue
 const kind=el.dataset.model,body=kind==='Body',ctx=el.getContext('2d')
 if(!ctx)continue
 let colors={},ids,start,frame
 if(body)el.dataset.colors.split(',').forEach((c,i)=>colors[sculptNames[i+1]]=c)
 if(body&&muscleParts[subMuscle]===selectedZone)colors[subMuscle]='#ffba61'
 el.redraw=(quick=false)=>{
 const cacheKey=body?JSON.stringify([spinAngle,spinTilt,bodyFrame,colors]):kind
 if(!quick&&artCache.has(cacheKey)){const art=artCache.get(cacheKey);ids=art.ids;el.width=art.img.width;el.height=art.img.height;ctx.putImageData(art.img,0,0);return}
 const h=body?(quick?368:820):kind==='Today'?800:250,w=body?Math.round(h*.7):h
 if(el.width!==w||el.height!==h){el.width=w;el.height=h}
 const img=ctx.createImageData(w,h)
 ids=drawSculpt(kind,w,h,body?spinAngle:.37,body?spinTilt:-.48,colors,img.data)
 ctx.putImageData(img,0,0)
 if(!quick){
  if(body){for(const key of artCache.keys())if(key.startsWith('['))artCache.delete(key)}
  artCache.set(cacheKey,{img,ids:body?ids:null})
 }
 }
 el.redraw()
 if(kind==='Watch'&&db.active)paintWatch(el,secs(db.active))
 if(kind==='Today'){mountAtmosphere(el.previousElementSibling);mountWeightMotion(el)}
 if(!body)continue
 el.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();orbitModel(e.key==='ArrowLeft'?'left':'right')}}
 el.onpointerdown=e=>{if(!e.isPrimary||e.button)return;el.setPointerCapture(e.pointerId);start={x:e.clientX,y:e.clientY,a:spinAngle,b:spinTilt,moved:false}}
 el.onpointermove=e=>{
 if(!start||!e.isPrimary)return
 const dx=e.clientX-start.x,dy=e.clientY-start.y
 if(!start.moved&&Math.hypot(dx,dy)<5)return
 start.moved=true;spinAngle=start.a+dx*.016;spinTilt=Math.max(-.38,Math.min(.38,start.b-dy*.006))
 if(!frame)frame=requestAnimationFrame(()=>{frame=null;el.redraw(true)})
 }
 el.onpointercancel=()=>{start=null;cancelAnimationFrame(frame);frame=null;el.redraw()}
 el.onpointerup=e=>{
 if(!start||!e.isPrimary)return
 const moved=start.moved;start=null
 if(moved){cancelAnimationFrame(frame);frame=null;return el.redraw()}
 const rect=el.getBoundingClientRect(),x=Math.floor((e.clientX-rect.left)*el.width/rect.width),y=Math.floor((e.clientY-rect.top)*el.height/rect.height)
 const key=sculptNames[ids[y*el.width+x]]
 if(muscleParts[key]){selectedZone=muscleParts[key];subMuscle=subMuscle===key?'':key;updatePlate();return}
 subMuscle='';if(zones.includes(key)){selectedZone=selectedZone===key?'':key;updatePlate()}
 }
 }
}



// Revolve a bevelled weight profile, then shade the visible surface in object space.
// U is distance along the shaft. V and Q span its circular cross section.
function drawWeight(W,H,out,turn=0){
 const ids=new Uint8Array(W*H),depth=new Float32Array(W*H).fill(-999)
 const co=.86-turn*.063,si=Math.sqrt(1-co*co),tilt=.56+turn*.18,span=Math.sqrt(1-tilt*tilt)
 const scale=Math.min(W,H)/118,segments=Math.min(224,Math.max(72,Math.round(W*.24)))
 const steps=[
 [0,4.4,2],[13,4.4,2],[13.4,4.3,1],[14.1,4.3,1],[14.5,4.7,1],[15.2,4.7,1],[15.25,6.8,1],[15.6,7.2,1],[17,7.2,3],[17.4,8.1,1],[18,8.3,0],
 [18.1,21,0],[18.6,22,0],[19.7,23.7,0],[21,24.5,0],[22,24.7,0],[25,24.7,0],[26,24.5,0],[26.6,23.9,0],[26.8,23.2,0],
 [27,23.2,0],[27.35,24.7,3],[27.7,25,3],[30,25,3],[30.4,24.7,3],[30.7,23.1,0],
 [31.3,23,0],[31.7,24.7,0],[32.4,25.4,0],[33.3,25.7,0],[40.5,25.7,0],[41,25.6,0],[42,25,0],[43.5,23.4,0],[44,22,0],
 [44.1,21.6,1],[44.1,21.25,1],[44,21,0],[43.4,20.6,0],[43.35,20,0],[43.8,19.6,3],[44,19.1,3],[44,18.3,3],[43.4,17.8,0],[43,17.4,0],[43,15.6,0],[43.45,15,4],[43.65,14.5,4],[43.65,0,4]]
 const sin=[],cos=[]
 for(let i=0;i<=segments;i++){sin.push(Math.sin(i*2*Math.PI/segments));cos.push(Math.cos(i*2*Math.PI/segments))}
 function ring(u,r){
  return sin.map((y,i)=>{
   const v=y*r,q=cos[i]*r,a=span*u+tilt*q
   return [W*.5+scale*(co*a+si*v),H*.5+scale*(co*v-si*a),span*q-tilt*u]
  })
 }
 function tri(a,b,c,m,nu,nr){
  const x=a[0],y=a[1],dx=b[0]-x,dy=b[1]-y,g=c[0]-x,h=c[1]-y,det=dx*h-dy*g
  if(Math.abs(det)<1e-8)return
  const x0=Math.max(0,Math.ceil(Math.min(x,b[0],c[0]))),x1=Math.min(W-1,Math.max(x,b[0],c[0])),y0=Math.max(0,Math.ceil(Math.min(y,b[1],c[1]))),y1=Math.min(H-1,Math.max(y,b[1],c[1]))
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
   const l=((i-x)*h-(j-y)*g)/det,k=((j-y)*dx-(i-x)*dy)/det
   if(l<-.0001||k<-.0001||l+k>1.0001)continue
   const z=a[2]+l*(b[2]-a[2])+k*(c[2]-a[2]),id=j*W+i
   if(z<=depth[id])continue
   depth[id]=z;ids[id]=m+1
   const X=(i-W*.5)/scale,Y=(j-H*.5)/scale,A=X*co-Y*si,V=X*si+Y*co,Q=A*tilt+z*span,U=A*span-z*tilt
   const radius=Math.sqrt(Q*Q+V*V)+.0001,r=nr/radius,N=nu*span+Q*r*tilt
   const nx=N*co+si*V*r,ny=co*V*r-N*si,nz=span*Q*r-tilt*nu
   const rnd=((Math.imul(id+31,1597334677)>>>8)%113)/113-.5
   const top=Math.max(0,-ny*.85+nx*.28+nz*.42),side=Math.max(0,nx*.82+ny*.38+nz*.22)
   const rim=Math.pow(1-Math.min(1,Math.abs(nz)),3)
   const ambient=Math.min(1,.46+Math.max(0,Math.abs(U)-13)*.14)
   let grey=11+46*top**2+8*nz+120*top**16+50*rim+8*rnd
   let orange=side**3*140+rim*side*116+Math.max(0,-ny*.75-nx*.56)**8*132
   if(m===1||m===2){
    grey=30+140*top+76*Math.cos(ny*11+nx*4)+84*rim
    if(m===2){
     const t=4.4*Math.atan2(V,Q)
     grey*=.76+.24*Math.cos((U+t)*8.8)*Math.cos((U-t)*8.8)
    }
    grey*=ambient
   }
   if(m===4||Math.abs(nu)>.999&&m===0)grey=19+17*(1-V/26)+rnd*11+7*Q/22
   if(m===4&&U<0){
    // Three machined strokes on the inset end cap.
    const u=Q*.84+V*.54,v=V*.84-Q*.54,f=u+.43*v
    if(Math.abs(v)<5.6&&((f>-7&&f<-3.6)||(f>-1.7&&f<1.7)||(f>3.6&&f<7)))grey=219+rnd*25
    if(radius>12.5&&radius<13.3&&Math.cos(Math.atan2(V,Q)*48)>.25)grey=108
   }
   if(Math.abs(U)>18&&radius<8.6)grey*=.52
   if(m===0&&Math.abs(nu)<.1&&radius>25.5)grey+=Math.cos(Math.atan2(Q,V)*160)*3
   let red=grey+orange,green=grey*1.02+orange*.31,blue=grey*1.07+orange*.082
   if(m===3){
    const power=.76+.36*top+.15*side
    red=255*power+38*rim;green=85*power+66*top**6+22*rim;blue=7+68*top**9+16*rim
   }
   out[id*4]=red;out[id*4+1]=green;out[id*4+2]=blue;out[id*4+3]=255
  }
 }
 for(const sign of [-1,1]){
  let a=ring(0,4.4)
  for(let j=1;j<steps.length;j++){
   const [u,r,m]=steps[j],du=u-steps[j-1][0],dr=r-steps[j-1][1],len=Math.hypot(du,dr)
   const b=ring(sign*u,r),nu=-sign*dr/len,nr=du/len
   for(let i=0;i<segments;i++){tri(a[i],b[i],a[i+1],m,nu,nr);tri(b[i],b[i+1],a[i+1],m,nu,nr)}
   a=b
  }
 }
 return ids
}

// Linear HDR equirectangular light probe, generated from studio softboxes.
// Prefiltered variants provide roughness-dependent environment reflections.
function makeStudio(){
 const w=256,h=128,L=new Float32Array(w*h*3),levels=[L]
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const a=((i+.5)/w-.5)*Math.PI*2,b=((j+.5)/h-.5)*Math.PI,x=Math.sin(a)*Math.cos(b),y=Math.sin(b),z=Math.cos(a)*Math.cos(b)
  const key=Math.pow(Math.max(0,-.57*x-.75*y+.333*z),14)*5.4
  const ceiling=Math.max(0,-y)**38*4
  const strip=Math.max(0,-.86*x-.508*z)**46*10+Math.max(0,.6*x-.8*y)**54*3
  const copper=14*Math.max(0,.824*x-.163*y-.542*z)**12+3*Math.max(0,.9*x+.42*y)**12
  const v=.018+key+ceiling+strip,k=3*(j*w+i)
  L[k]=v*.9+copper;L[k+1]=v+copper*.21;L[k+2]=v*1.15+copper*.026
 }
 for(const r of [3,10,22]){
  const next=new Float32Array(L.length),tmp=new Float32Array(L.length),src=levels.at(-1)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const k=3*(j*w+i)
   for(let u=-r;u<=r;u++){
    const l=3*(j*w+((i+u)&255))
    for(let c=0;c<3;c++)tmp[k+c]+=src[l+c]/(r*2+1)
   }
  }
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const k=3*(j*w+i)
   for(let u=-r;u<=r;u++){
    const l=3*(Math.min(127,Math.max(0,j+u))*w+i)
    for(let c=0;c<3;c++)next[k+c]+=tmp[l+c]/(r*2+1)
   }
  }
  levels.push(next)
 }
 return levels
}
const studioMaps={env:null,surface:null}
function noise2(x,y){
 const i=Math.floor(x),j=Math.floor(y)
 let a=x-i,b=y-j;a*=a*(3-2*a);b*=b*(3-2*b)
 function rand(u,v){let n=Math.imul(u,1597334677)^Math.imul(v,3812015801);n=Math.imul(n^(n>>>16),2246822519);return ((n^(n>>>13))>>>0)/4294967296}
 return (1-b)*((1-a)*rand(i,j)+a*rand(i+1,j))+b*((1-a)*rand(i,j+1)+a*rand(i+1,j+1))
}
function makeFascia(){
 const height=new Float32Array(65536),rough=new Float32Array(65536),normal=new Float32Array(131072)
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
  const k=j*256+i,wave=noise2(i*.074,j*.034),grain=noise2(i*.76,j*.76)
  height[k]=.51+.19*Math.sin(i*1.51+wave*3)+.11*Math.sin(i*.65+wave*2)+.16*(grain-.5)+.15*(wave-.5)
  rough[k]=.28+.36*grain+.2*(1-height[k])
 }
 for(let k=0;k<65536;k++){
  normal[k*2]=(height[(k+1)&65535]-height[(k-1)&65535])*.29
  normal[k*2+1]=(height[(k+256)&65535]-height[(k-256)&65535])*.34
 }
 return {height,normal,rough}
}
// ACES fitted curve, followed by display encoding.
function film(c){c=Math.max(0,c);return 255*Math.pow(Math.min(1,(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14)),1/2.2)}
function probe(x,y,z){return (Math.min(127,Math.floor(64+40.74366*Math.asin(Math.max(-1,Math.min(1,y))))) *256+((128+Math.atan2(x,z)*40.74366)&255))*3}
// One pose at a time. Keep the light response of visible fragments so changing
// the highlighted muscle doesn't require another mesh pass or environment lookup.
let litPose=null
function tintFigure(pose,palette,out){
 const {ids,depth,fragments,coeff,image,linear,spread}=pose
 const changed=palette.map((color,g)=>color!==pose.palette?.[g])
 const tint=palette.map(c=>(c>>16)-(c&255)>20?[0,1,2].map(m=>((c>>(16-8*m)&255)/255)**2.2*(m===1?.81:1.2)):null)
 for(let t=0;t<fragments.length;t++){
  const i=fragments[t],g=ids[i]
  if(!changed[g])continue
  const col=tint[g],base=t*9
  for(let m=0;m<3;m++){
   const p=base+3*m
   linear[3*i+m]=col?coeff[p]+col[m]*coeff[p+1]:coeff[p+2]
  }
 }
 for(let t=0;t<fragments.length;t++){
  const i=fragments[t],g=ids[i]
  if(!changed[g])continue
  let red=0,green=0,blue=0,n=0
  if(g)for(let j=0;j<spread.length;j++){
   const p=i+spread[j]
   if(ids[p]!==g||Math.abs(depth[p]-depth[i])>=2.3)continue
   red+=linear[3*p];green+=linear[3*p+1];blue+=linear[3*p+2];n++
  }
  const r=linear[3*i],v=linear[3*i+1],b=linear[3*i+2]
  image[i*4]=film(n?r+(red/n-r)*.31:r)
  image[i*4+1]=film(n?v+(green/n-v)*.17:v)
  image[i*4+2]=film(n?b+(blue/n-b)*.075:b)
  image[i*4+3]=255
 }
 pose.palette=palette
 out.set(image)
 return ids
}
function lightFigure(W,H,yaw,pitch,colors,out,portrait){
 const quick=H===368&&!portrait
 const palette=sculptNames.map(k=>parseInt((colors[k]||colors[muscleParts[k]]||'#9b9da0').slice(1),16))
 const poseKey=JSON.stringify([W,H,yaw,pitch,bodyFrame])
 if(!quick&&!portrait&&litPose?.key===poseKey)return tintFigure(litPose,palette,out)
 const mesh=sculptMesh('Body',quick),{v,t}=mesh,n=v.length/7
 const ids=new Uint8Array(W*H),depth=new Float32Array(W*H).fill(-999)
 const q=new Float32Array(n*6),hdr=studioMaps.env??=makeStudio(),maps=studioMaps.surface??=makeFascia()
 const centre=portrait?36:bodyFrame==='upper'?50:bodyFrame==='lower'?135:93
 const scale=portrait?Math.min(W/78,H/80):bodyFrame==='full'?Math.min(W/105,H/193):Math.min(W/74,H/107)
 const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch)
 const direction=sculptNames.map(k=>['Upper chest','Chest','Serratus anterior','Trapezius','Lats','Glutes','Gluteus medius','Obliques'].includes(k))
 const surface=new Float32Array(W*H*3),uv=quick?null:new Float32Array(W*H*2)
 for(let k=0;k<n;k++){
  const i=k*7,j=k*6,group=v[i+6]
  let x=v[i],y=v[i+1],z=v[i+2],nx=v[i+3],ny=v[i+4],nz=v[i+5]
  const a=Math.abs(x),horizontal=direction[group],across=horizontal?y+(group===2||group===15?.26:-.48)*a+.19*z:a+.27*z+.09*y,along=horizontal?a:y
  const m=((across*5)&255)+256*((along*4)&255),offset=group?(maps.height[m]-.5)*.17:0
  x+=offset*nx;y+=offset*ny;z+=offset*nz
  if(portrait){
   const f=Math.min(1,Math.max(0,(32-y)/10)),h=.35*f,co=Math.cos(h),si=Math.sin(h)
   const d=(y-17)*co+(z-1)*si+17
   z=(z-1)*co-(y-17)*si+1;y=d+1.98*f
   const l=ny*co+nz*si;nz=nz*co-ny*si;ny=l
   const turn=.23*f,X=x*Math.cos(turn)-z*Math.sin(turn),N=nx*Math.cos(turn)-nz*Math.sin(turn)
   z=z*Math.cos(turn)+x*Math.sin(turn);x=X;nz=nz*Math.cos(turn)+nx*Math.sin(turn);nx=N
  }
  y-=centre
  const d=z*ca-x*sa
  q[j]=W*.5+(x*ca+z*sa)*scale;q[j+1]=H*.5+(y*cb-d*sb)*scale;q[j+2]=y*sb+d*cb
  const r=nz*ca-nx*sa
  q[j+3]=nx*ca+nz*sa;q[j+4]=ny*cb-r*sb;q[j+5]=ny*sb+r*cb
 }
 for(let i=0;i<t.length;i+=3){
  if(!portrait&&bodyFrame==='lower'){
   if(i===mesh.armRanges[0][0])i=mesh.armRanges[0][1]
   if(i===mesh.armRanges[1][0])i=mesh.armRanges[1][1]
  }
  const a=t[i]*6,b=t[i+1]*6,c=t[i+2]*6,g=v[t[i]*7+6]
  const x=q[a],y=q[a+1],u=q[b]-x,vv=q[b+1]-y,p=q[c]-x,r=q[c+1]-y,det=u*r-vv*p
  if(Math.abs(det)<.00001)continue
  const left=Math.max(0,Math.ceil(x+Math.min(0,u,p))),right=Math.min(W-1,x+Math.max(0,u,p)),top=Math.max(0,Math.ceil(y+Math.min(0,vv,r))),bottom=Math.min(H-1,y+Math.max(0,vv,r))
  for(let j=top;j<=bottom;j++)for(let h=left;h<=right;h++){
   const B=((h-x)*r-(j-y)*p)/det,C=(u*(j-y)-vv*(h-x))/det,A=1-B-C
   if(A<-.00001||B<-.00001||C<-.00001)continue
   const l=j*W+h,z=A*q[a+2]+B*q[b+2]+C*q[c+2]
   if(z<=depth[l])continue
   depth[l]=z;ids[l]=g
   for(let m=0;m<3;m++)surface[l*3+m]=A*q[a+3+m]+B*q[b+3+m]+C*q[c+3+m]
   if(quick)continue
   const X=(h-W*.5)/scale,Y=(j-H*.5)/scale,D=z*cb-Y*sb
   const ax=Math.abs(X*ca-D*sa),ay=Y*cb+z*sb+centre,az=D*ca+X*sa
   const horizontal=direction[g]
   uv[2*l]=horizontal?ay+(g===2||g===15?.26:-.48)*ax+.19*az:ax+.27*az+.09*ay
   uv[2*l+1]=horizontal?ax:ay
  }
 }
 // The fast pass already writes sRGB values. Don't send it through the
 // full quality diffusion pass, whose empty light buffer would erase them.
 if(quick){
  for(let i=0;i<ids.length;i++)if(depth[i]>-900){
   const c=palette[ids[i]],l=3*i
   const x=surface[l],y=surface[l+1],z=surface[l+2]
   const light=.42+.68*Math.max(0,-.5*x-.68*y+.56*z)
   const shine=Math.max(0,-.33*x-.51*y+.79*z)**12*88
   const rim=Math.max(0,x*.95-y*.28)**4*128
   out[i*4]=(c>>16)*light+shine+rim
   out[i*4+1]=(c>>8&255)*light+shine+rim*.35
   out[i*4+2]=(c&255)*light+shine+rim*.07
   out[i*4+3]=255
  }
  return ids
 }
 const taps=[]
 for(const r of [.63,1.43,2.97])for(let k=0;k<8;k++){
  const x=Math.round(Math.cos(.7854*k+r)*scale*r),y=Math.round(Math.sin(.7854*k+r)*scale*r)
  taps.push([x+W*y,1/(r+.1)])
 }
 const linear=new Float32Array(surface.length)
 let count=0
 if(!portrait)for(let i=0;i<ids.length;i++)if(depth[i]>-900)count++
 const fragments=new Uint32Array(count),coeff=new Float32Array(count*9)
 count=0
 for(let i=0;i<ids.length;i++)if(depth[i]>-900){
  const g=ids[i],l=3*i,c=palette[g],accent=(c>>16)-(c&255)>20
  const k=((uv[i*2]*5)&255)+256*((uv[i*2+1]*4)&255),rough=g?maps.rough[k]:.41
  const detail=g?(portrait?.74:.61):.11,dx=maps.normal[k*2]*detail,dy=maps.normal[k*2+1]*detail
  let nx=surface[l]+(direction[g]?dy:dx),ny=surface[l+1]+(direction[g]?dx:dy),nz=surface[l+2]
  const inv=1/Math.max(.001,Math.sqrt(nx*nx+ny*ny+nz*nz))
  nx*=inv;ny*=inv;nz=Math.abs(nz*inv)
  let ao=0
  if(!quick)for(let j=0;j<taps.length;j++){
   const d=(depth[i+taps[j][0]]-depth[i])*taps[j][1]
   if(d>.65)ao+=Math.min(1,d-.65)
  }
  const shadow=Math.max(.17,1-ao*.055)
  const env=probe(2*nz*nx,2*nz*ny,2*nz*nz-1),diff=probe(nx,ny,nz)
  const blend=rough*2.85,lo=Math.min(2,blend|0),mix=blend-lo
  const edge=(1-nz)**3,gloss=(.095+.44*edge)*(1.27-rough)
  const key=Math.max(0,(-.54*nx-.76*ny+.37*nz+.19)/1.19),rim=Math.max(0,.92*nx-.35*ny-.14*nz)**4
  const fiber=1+detail*(maps.height[k]-.5)*.92
  if(!portrait)fragments[count++]=i
  for(let m=0;m<3;m++){
   const neutral=(portrait?.041:g?.225:.118)*[.85,.92,1][m]
   const spec=(!portrait&&nx>0?.7:1)*(hdr[lo][env+m]*(1-mix)+hdr[lo+1][env+m]*mix)*gloss
   const fill=hdr[3][diff+m]*.24
   const ambient=shadow*(rim*(portrait?[1.8,.33,.042]:[.34,.21,.14])[m]+edge*.047)
   const diffuse=shadow*fiber*(.115+1.19*key+fill)
   const reflected=shadow*spec
   if(!portrait){
    const p=(count-1)*9+3*m
    coeff[p]=ambient+.4*reflected
    coeff[p+1]=diffuse
    coeff[p+2]=ambient+neutral*diffuse+(g?.95:.75)*reflected
   }else{
    const albedo=accent?((c>>(16-8*m)&255)/255)**2.2*(m===1?.81:1.2):neutral
    linear[l+m]=ambient+albedo*diffuse+(accent?.4:g?.95:.44)*reflected
   }
  }
 }
 // Short screen-space diffusion of light, depth- and tissue-gated to avoid bleed across air gaps.
 const r=Math.max(1,Math.round(scale*.5)),spread=[-r,r,-W*r,W*r,-2*r,2*r,2*W*r,-2*W*r]
 if(!portrait){
  litPose={key:poseKey,ids,depth,fragments,coeff,linear,spread,image:new Uint8ClampedArray(W*H*4)}
  return tintFigure(litPose,palette,out)
 }
 for(let i=0;i<ids.length;i++)if(depth[i]>-900){
  const g=ids[i],l=i*3
  for(let m=0;m<3;m++){
   let f=linear[l+m]
   if(g&&!quick){
    let sum=0,count=0
    for(let j=0;j<spread.length;j++){
     const p=i+spread[j]
     if(ids[p]===g&&Math.abs(depth[p]-depth[i])<2.3){sum+=linear[p*3+m];count++}
    }
    if(count)f+=(sum/count-f)*[.31,.17,.075][m]
   }
   out[i*4+m]=film(f)
  }
  out[i*4+3]=portrait?255*Math.min(1,Math.max(0,(H-1-Math.floor(i/W))/(H*.235))):255
 }
 return ids
}


// Low resolution, front-to-back integration of a noisy scattering volume.
// The cached slice is composited behind the subject, leaving control hit areas clear.
function hazeField(w,h){
 const out=new Uint8ClampedArray(w*h*4)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h
  let transmission=1,scatter=0
  for(let j=0;j<12;j++){
   const z=j/11,X=(u-.5)*(.9+z*.49),Y=(v-.5)*(.9+z*.49)
   const n=noise2(X*4+z*2,Y*6-z*.9)+.39*noise2(X*11-z*1.5,Y*17+3*z)+.19*noise2(X*32+z*2,Y*43+2*z)
   const beam=.55+.45*noise2((X+Y*.69)*14,z*.8)
   const light=beam*2.6*Math.exp(-6*((X-.21)**2+(Y+.03)**2+(z-.48)**2))
   const absorb=1-Math.exp(-Math.max(0,n-.37)*.138)
   scatter+=transmission*absorb*light
   transmission*=1-absorb
  }
  const i=(x+y*w)*4
  out[i]=film(scatter*2.2);out[i+1]=film(scatter*.31);out[i+2]=film(scatter*.066)
  out[i+3]=Math.min(225,scatter*335)
 }
 return out
}
// Grains fall to the next available cell or roll to the free side of a slope.
// Wind liberates surface grains. Velocity sets each streak's exposure length.
function makeSand(w,h,seed=294){
 const grid=new Uint8Array(w*h),grains=[]
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(let x=0;x<w;x++){
  const amount=2+Math.floor(h*(.13+.12*Math.sin(7*x/w)+.04*rnd()))
  for(let y=h-amount;y<h;y++)grid[y*w+x]=1
 }
 function launch(x,y){
  grains.push({x,y,vx:-.3-rnd()*1.1,vy:-.46-rnd()*1.28,r:.21+rnd()**4*.78,life:90+rnd()*70})
 }
 function step(wind){
  for(let y=h-2;y>=0;y--){
   const dir=rnd()>.5?1:-1
   for(let x=dir>0?1:w-2;x>=1&&x<w-1;x+=dir){
    const k=y*w+x
    if(!grid[k])continue
    if(!grid[k-w]&&wind>0&&grains.length<155&&rnd()<.012*wind){
     grid[k]=0;launch(x,y);continue
    }
    const b=k+w,d=!grid[b]?b:!grid[b+dir]?b+dir:!grid[b-dir]?b-dir:0
    if(d){grid[k]=0;grid[d]=1}
   }
  }
  for(let i=grains.length-1;i>=0;i--){
   const p=grains[i]
   p.x+=p.vx;p.y+=p.vy;p.vx=p.vx*.986-.009*wind;p.vy+=.023
   if(p.y>=h-1||p.x<1||p.life--<0||p.vy>0&&grid[Math.floor(p.y+1)*w+Math.floor(p.x)]){
    const x=Math.max(1,Math.min(w-2,p.x<1?Math.floor(rnd()*(w-2))+1:p.x|0))
    const y=Math.max(0,Math.min(h-2,Math.floor(p.y)))
    let k=y*w+x
    while(k>=w&&grid[k])k-=w
    grid[k]=1;grains.splice(i,1)
   }
  }
 }
 return {grid,grains,step}
}
function mountAtmosphere(el){
 if(!el||el.dataset.running)return
 const ctx=el.getContext('2d')
 if(!ctx)return
 el.dataset.running='1'
 const w=188,h=99,sim=makeSand(w,h),W=el.width,H=el.height
 const mist=document.createElement('canvas')
 mist.width=144;mist.height=104
 const glass=mist.getContext('2d'),img=glass.createImageData(mist.width,mist.height)
 if(!studioMaps.fog)studioMaps.fog=hazeField(mist.width,mist.height)
 img.data.set(studioMaps.fog);glass.putImageData(img,0,0)
 for(let i=0;i<61;i++)sim.step(1)
 let tick=0,then=0
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
 function draw(time){
  if(!el.isConnected)return
  const animate=!motion.matches&&document.body.dataset.motion==='on'
  if(!then||time-then>=40){
   const bounds=el.getBoundingClientRect()
   if(then&&(document.querySelector('dialog[open]')||bounds.bottom<0||bounds.top>window.innerHeight||document.hidden)){
    if(animate)setTimeout(()=>draw(performance.now()),450)
    return
   }
   then=time||1
   sim.step(.88+.5*Math.sin(.035*tick++))
   ctx.clearRect(0,0,W,H)
   ctx.globalAlpha=.91
   ctx.drawImage(mist,-W*.1+Math.sin(tick*.012)*W*.05,-H*.05,W*1.24,H*1.1)
   ctx.save()
   ctx.scale(W/w,H/h)
   ctx.fillStyle='#f48439'
   for(let y=h-1;y>=0;y--)for(let x=0;x<w;x++){
    const k=y*w+x
    if(sim.grid[k]){
     const grit=(Math.imul(k+427,2654435761)>>>2)/1073741824
     ctx.globalAlpha=sim.grid[k-w]?.028+.08*grit:.08+.39*grit
     ctx.fillRect(x+grit*.75,y+Math.sin(k)*.46,.28+grit*.56,.22+.4*grit)
    }
   }
   ctx.lineCap='round'
   for(const p of sim.grains){
    const length=animate?1.12:.02
    ctx.strokeStyle=p.r>.6?'#ffd6a2':'#ff9942'
    ctx.globalAlpha=Math.min(1,Math.max(0,p.y/12),.29+p.r*.78)
    ctx.lineWidth=p.r
    const opacity=ctx.globalAlpha
    for(let t=0;t<(animate?4:1);t++){
     ctx.globalAlpha=opacity*(1-t/4)
     ctx.beginPath();ctx.moveTo(p.x-length*t*.25*p.vx,p.y-length*t*.25*p.vy)
     ctx.lineTo(p.x-length*(t+1)*.25*p.vx,p.y-length*(t+1)*.25*p.vy);ctx.stroke()
    }
   }
   ctx.restore()
  }
  if(animate)requestAnimationFrame(draw)
 }
 draw(0)
}

// Lathed solids in local units. The profile runs from the bottom centre to the top centre.
// Surfaces share a z-buffer so the chrome hub, cutouts and stamped cap occlude correctly.
function renderEquipment(kind,W,H,out){
 const bottle=kind==='Bottle',medal=kind==='Medal',watch=kind==='Watch'
 const profile=watch?[
 [-8,0,0],[-8,37,0],[-7,40,2],[-5,41,2],[-4,42,0],[-1,42,0],[0,42,2],[2,42,2],[3,42,1],[4,42,1],[5,42,0],[8,41,2],[9,40,2],[9,39,0],[9,37,0],[9,36,1],[8,35,2],[7,34,0],[6,33,0],[6,0,0]
 ]:bottle?[
 [-46,0,0],[-46,15,0],[-45,17,0],[-43,18,0],[-41,18,0],[-40.5,18,2],[-40,18,1],
 [-38,18,1],[-37,17.6,0],[16,20,4],[18,20.5,0],[19,20.5,2],[20,20,0],
 [21,20,0],[22,21.5,1],[30,21.5,5],[31,21,1],[32,20,1],[32,18,0],
 [33,18,0],[35,15,0],[36,11,0],[37,10,2],[41,10,0],[42,11,1],[45,11,1],[46,10,1],[46,0,1]
 ]:medal?[
 [-7,0,0],[-7,37,0],[-5,40,2],[-4,40,1],[2,40,5],[4,40,1],[6,39,1],[7,38,3],
 [7,36,1],[6,35,1],[6,33,0],[7,32,2],[7,31,2],[6,30,0],[5,29,1],[5,26,1],[5.5,25,3],[6,24,0],[6,0,6]
 ]:[
 [-9,9,2],[-9,35,0],[-11,37,0],[-11,39,0],[-9,41,0],[-4,41,0],[-3,40,2],[-2,41,1],[2,41,1],[3,40,0],[4,41,0],[9,41,0],[11,39,0],[11,36,0],[10,35,1],[9,34,1],[8,33,0],[8,22,7],[9,21,0],[10,20,0],[10,17,0],[9,16,0],[10,15,2],[11,14,2],[11,10,2],[10,9,2],[-9,9,0]
 ]
 const pixels=new Float32Array(W*H).fill(-999),ids=new Uint8Array(W*H)
 const t=watch?.925:bottle?.25:medal?.83:.67,c=Math.sqrt(1-t*t),angle=watch?.32:bottle?.25:medal?-.67:.72
 const co=Math.cos(angle),si=Math.sin(angle),scale=Math.min(W,H)/(watch?104:bottle?102:95)
 function ring([u,r]){
  return Array.from({length:129},(_,i)=>{
   const a=Math.PI*i/64,x=r*Math.sin(a),z=r*Math.cos(a),y=z*t-u*c
   return [W*.5+scale*(co*x-si*y),H*.5+scale*((watch?5:0)+si*x+co*y),u*t+z*c,x,z,u]
  })
 }
 function face(a,b,d,m,ny,nr){
  const dx=b[0]-a[0],dy=b[1]-a[1],ex=d[0]-a[0],ey=d[1]-a[1],det=dx*ey-dy*ex
  if(Math.abs(det)<1e-6)return
  const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],d[0]))),x1=Math.min(W-1,Math.floor(Math.max(a[0],b[0],d[0])))
  const y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],d[1]))),y1=Math.min(H-1,Math.floor(Math.max(a[1],b[1],d[1])))
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
   const x=i-a[0],y=j-a[1],p=(x*ey-y*ex)/det,q=(dx*y-dy*x)/det
   if(p<-.0001||q<-.0001||p+q>1.0001)continue
   const l=1-p-q,k=i+j*W,z=a[2]*l+b[2]*p+d[2]*q
   if(z<pixels[k])continue
   pixels[k]=z
   const X=a[3]*l+b[3]*p+d[3]*q,Z=a[4]*l+b[4]*p+d[4]*q,U=a[5]*l+b[5]*p+d[5]*q
   const r=Math.hypot(X,Z)||.001,phi=Math.atan2(X,Z)
   let nX=nr*X/r,nZ=nr*Z/r,N=nZ*t-ny*c
   const nx=nX*co-N*si,up=-nX*si-N*co,nz=nZ*c+ny*t
   const grain=((Math.imul(k,15485863)>>>6)%97)/97-.5
   let material=m
   if(m===4&&Z>0&&Math.abs(U+7)<6&&Math.abs(X+(U+7)*-.42)<10){
    const a=X-(U+7)*.42
    if(Math.abs(a+6)<2||Math.abs(a)<2||Math.abs(a-6)<2)material=1
   }
   if(m===6){
    const a=X*.80+Z*.60,b=Z*.80-X*.60
    if(Math.abs(b)<10&&Math.abs(a+b*.42)<14&&Math.abs((a+b*.42+45)%9-4.5)<2.65)material=1
   }
   if(m===7&&r>26&&r<31&&Math.cos(phi*24)>.54)material=2
   const orange=material===1||material===5,steel=material===2||material===3
   const glint=steel?Math.cos(phi*2+.75)*.44+.53:1
   const lines=m===5?.8+.2*Math.sin(phi*68):1
   const shade=Math.max(0,.68*nz+.7*up-.39*nx)
   const rim=Math.pow(1-Math.min(1,Math.abs(nz)),3)
   const broad=Math.pow(Math.max(0,.845*nz+.4*up-.36*nx),12)
   const stripe=Math.exp(-Math.pow((nx+.52)*10,2))*.45+Math.exp(-Math.pow((nx-.74)*19,2))*.58
   const faceLight=(1+(-i/W-j/H+1)*.73)
   const spec=(stripe+broad*.49+rim*.92)*lines
   let light=(.22+.8*shade)*faceLight*lines
   const rgb=orange?[255,89,13]:steel?[221,222,226]:[39,40,44]
   if(steel)light=(.35+glint)*(.37+.67*shade)
   const k0=k*4
   for(let v=0;v<3;v++)out[k0+v]=rgb[v]*light+spec*(orange?79:steel?132:95)+grain*(steel?11:8)+(v===0?Math.max(0,nx)*rim*64:0)
   out[k0+3]=255
  }
 }
 let prev=ring(profile[0])
 for(let i=1;i<profile.length;i++){
  const [u,r,m]=profile[i],du=u-profile[i-1][0],dr=r-profile[i-1][1],len=Math.hypot(du,dr)||1
  const next=ring(profile[i])
  for(let j=0;j<128;j++){
   face(prev[j],prev[j+1],next[j],m,-dr/len,du/len)
   face(next[j],next[j+1],prev[j+1],m,-dr/len,du/len)
  }
  prev=next
 }
 return ids
}

// Render the short, pointer-driven turn away from the UI thread. A single
// outstanding frame keeps the queue bounded even during fast swipes.
function mountWeightMotion(el){
 const sheet=el.closest?.('.sheet')
 if(!sheet||!globalThis.Worker||!globalThis.ImageData||!motionOK())return
 const ctx=el.getContext('2d')
 let worker,dropTimer,after,requested=0,pose=0,busy=false,failed=false
 const tmp=document.createElement('canvas'),draw=tmp.getContext('2d')
 if(!draw)return
 function release(){
  clearTimeout(after);clearTimeout(dropTimer)
  worker?.terminate();worker=null;busy=false;pose=requested=0
  if(el.isConnected)el.redraw()
 }
 function fail(){failed=true;release()}
 function queue(){
  if(failed||busy||pose===requested)return
  if(!el.isConnected||document.hidden||modal.open||!motionOK())return release()
  clearTimeout(dropTimer)
  if(!worker){
   let url
   try{
    url=URL.createObjectURL(new Blob([drawWeight.toString(),
      ';self.onmessage=e=>{const {step,w}=e.data;const rgba=new Uint8ClampedArray(w*w*4);drawWeight(w,w,rgba,step/10);postMessage({step,w,rgba},[rgba.buffer])}'
    ],{type:'text/javascript'}))
    worker=new Worker(url)
    worker.onerror=e=>{e.preventDefault();fail()}
    worker.onmessage=({data})=>{
     clearTimeout(dropTimer)
     busy=false
     if(!el.isConnected||document.hidden||modal.open||!motionOK())return release()
     pose=data.step
     if(!pose){el.redraw()}
     else{
      if(tmp.width!==data.w)tmp.width=tmp.height=data.w
      draw.putImageData(new ImageData(data.rgba,data.w,data.w),0,0)
      ctx.clearRect(0,0,el.width,el.height)
      ctx.drawImage(tmp,0,0,el.width,el.height)
     }
     if(requested!==pose)requestAnimationFrame(queue)
     else dropTimer=setTimeout(release,1800)
    }
   }catch{return fail()}
   finally{if(url)URL.revokeObjectURL(url)}
  }
  const gap=requested-pose
  const step=pose+Math.sign(gap)*Math.ceil(Math.abs(gap)*.27)
  busy=true
  worker.postMessage({step,w:el.getBoundingClientRect().width>330?440:320})
  dropTimer=setTimeout(fail,1200)
 }
 function turn(target,settle){
  if(failed||!motionOK())return
  clearTimeout(after);requested=target;queue()
  if(settle)after=setTimeout(()=>{requested=0;queue()},settle)
 }
 function track(event,press){
  if(event.target.closest('button, a, input')||!motionOK())return
  const box=el.getBoundingClientRect()
  const x=(event.clientX-box.left)/box.width,y=(event.clientY-box.top)/box.height
  if(x<0||x>1||y<0||y>1){if(requested)turn(0);return}
  turn(press?(x<.5?9:-9):Math.round(14*(.5-x)+5*(y-.5)),press?210:470)
 }
 sheet.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!e.buttons)track(e,false)},{passive:true})
 sheet.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)track(e,true)},{passive:true})
 sheet.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&requested)turn(0)},{passive:true})
}

// The face, markers and hand use the same projection as the machined case.
function paintWatch(el,elapsed){
 if(!el||!el.isConnected||!artCache.has('Watch'))return
 const second=motionOK()?Math.max(0,Math.floor(elapsed))%60:0
 if(el.displaySecond===second)return
 const ctx=el.getContext('2d')
 if(!ctx)return
 el.displaySecond=second
 const unit=el.width/104
 const circle=(x,y,r,fill)=>{ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
 ctx.clearRect(0,0,el.width,el.height)
 ctx.putImageData(artCache.get('Watch').img,0,0)
 ctx.save()
 ctx.translate(el.width/2,el.height/2+unit*5)
 ctx.scale(unit,unit);ctx.rotate(.32)
 ctx.save();ctx.globalCompositeOperation='destination-over'
 ctx.scale(1,.925)
 for(const a of [0,.87,-.87]){
  ctx.save();ctx.rotate(a)
  const r=a?5:7,h=a?47:52
  const edge=ctx.createLinearGradient(-r,0,r,0)
  const list=a?['#383839','#8d8c8a','#393736','#161618']:['#a33200','#ffab5e','#ff7826','#d74608','#762102']
  list.forEach((c,i)=>edge.addColorStop(i/(list.length-1),c))
  ctx.fillStyle='#737374';ctx.fillRect(-r*.64,-h+4,1.28*r,16)
  ctx.fillStyle=edge;ctx.fillRect(-r,-h,2*r,7)
  for(let j=1;j<r*2;j+=1.2){ctx.fillStyle='#12080444';ctx.fillRect(j-r,-h,.34,6)}
  ctx.fillStyle=a?'#c9c9ce':'#ffab71';ctx.fillRect(-r,-h,2*r,.8)
  ctx.restore()
 }
 ctx.restore()
 ctx.translate(0,-6*Math.sqrt(1-.925**2));ctx.scale(1,.925)
 const glass=ctx.createLinearGradient(-16,-30,20,32)
 glass.addColorStop(0,'#464849');glass.addColorStop(.52,'#252627');glass.addColorStop(.54,'#1a1a1c');glass.addColorStop(1,'#101114')
 circle(0,0,33,glass)
 for(let i=0;i<60;i++){
  ctx.save();ctx.rotate(i*Math.PI/30)
  ctx.fillStyle=i%15===0?'#ff802e':i%5===0?'#fff':'#bababa'
  ctx.fillRect(i%5?-.32:-.85,-31,i%5?.64:1.7,i%5?2.1:5.3)
  ctx.restore()
 }
 ctx.font='bold 6px Arial';ctx.textAlign='center';ctx.fillStyle='#eee'
 ctx.fillText('60',0,-19);ctx.fillText('15',21,2);ctx.fillText('30',0,23);ctx.fillText('45',-21,2)
 ctx.save();ctx.translate(-5,9);ctx.transform(1,0,-.45,1,0,0);ctx.fillStyle='#fc762b'
 for(let i=0;i<3;i++)ctx.fillRect(i*3.3,0,2.1,5)
 ctx.restore()
 ctx.rotate(second*Math.PI/30)
 ctx.fillStyle='#0008';ctx.fillRect(-.25,-27,2.25,36)
 ctx.fillStyle='#ff7527';ctx.fillRect(-1,-29,2,38)
 circle(0,0,4,'#d3d3d4');circle(0,0,2.7,'#f56c17');circle(0,0,1,'#17171a')
 ctx.restore()
}
