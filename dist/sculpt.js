// Offline orthographic mesh renderer. Vertices store position, normal and muscle ID.
const sculptCache=new Map(),sculptNames=['Base','Shoulders','Chest','Core','Arms','Back','Glutes','Quads','Hamstrings','Calves','Ink','Alloy','Fire','Snow']
function sculptMesh(kind){
 if(sculptCache.has(kind))return sculptCache.get(kind)
 let verts=[],tris=[],s=1
 function loft(name,rows,N=24,twist=0){
 const base=verts.length/7,group=sculptNames.indexOf(name),p=[]
 for(let j=0;j<rows.length;j++){
 let [y,x,z,w,d]=rows[j]
 for(let i=0;i<N;i++){
 const a=i*Math.PI*2/N,xx=x+w*Math.cos(a)
 p.push([s*(xx*Math.cos(twist)-y*Math.sin(twist)),y*Math.cos(twist)+xx*Math.sin(twist),z+d*Math.sin(a)])
 }}
 for(let j=0;j<rows.length;j++)for(let i=0;i<N;i++){
 const k=j*N+i,l=j*N+(i+1)%N,A=p[l],B=p[j*N+(i+N-1)%N],C=p[j===rows.length-1?k:k+N],D=p[j?k-N:k]
 const ax=A[0]-B[0],ay=A[1]-B[1],az=A[2]-B[2],bx=C[0]-D[0],by=C[1]-D[1],bz=C[2]-D[2]
 let x=by*az-bz*ay,y=bz*ax-bx*az,z=bx*ay-by*ax,h=s/Math.max(.000001,Math.hypot(x,y,z))
 verts.push(...p[k],x*h,y*h,z*h,group)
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
 const core='Core',arm='Arms',leg='Quads',base='Base'
 loft(base,[[1,0,-1,.1,.1],[2,0,-1,5,6],[5,0,-1,8,8.7],[10,0,-.5,8.4,9.2],[14,0,0,7.9,8.6],[18,0,2,6,6.8],[22,0,5,3,4],[22.5,0,6,.1,.1]])
 loft(base,[[9,0,7,.2,.2],[14,0,8.7,1.45,1.6],[15,0,9,1.8,2],[16,0,8,.3,.3]])
 loft(base,[[13,0,-2,6,5],[23,0,-1,6,6],[28,0,-1,8,7],[35,0,-1,18,9],[44,0,0,20,11],[52,0,0,18,10],[64,0,0,14,9],[70,0,0,13,8.6],[80,0,0,16,10],[88,0,0,16,9],[96,0,0,6,5],[98,0,0,.1,.1]])
 for(s of [1,-1]){
 oval(base,8.1,12,-.7,1.4,3,1.9,0,0,8)
 oval(base,3.8,10.4,7.4,3.4,.76,.85,.1,0,8)
 loft('Back',[[17,4,-4,.2,.2],[23,5,-3,3,5],[28,7,-2,6,7],[32,10,-1,10,8],[36,10,-1,11,8],[43,9,-6,6,4]])
 oval('Back',7,41,-9,7.8,16,3.9,-3)
 oval('Back',13,51,-6.7,7.6,19,4.5,-5)
 oval('Back',4,64,-8,3.8,18,2.9,1)
 loft('Chest',[[32,7,6,.1,.1],[34,9,7,8.75,3.7],[37,10,8,9.8,4.6],[43,10,8.5,9.88,5.5],[47,9,9,8.88,4.8],[49,7,9,6.4,3],[50,6,9,.1,.1]])
 for(let i=0;i<4;i++)oval(core,4.2,53+i*6.8,9.1-i*.22,4.25-i*.14,i===3?6.4:3.7,2.85,0,-.3,10)
 oval(core,3,81,8.1,3.2,8,2,-1)
 oval(core,11,66,6,4.2,15,3.2,-1)
 for(let i=0;i<3;i++)oval(core,14-i,51+i*4.35,6,3.2,4,3.4,-2,1,8)
 oval('Shoulders',22.6,39,0,8.3,10.4,9,2)
 oval('Shoulders',22,39,5,5.6,9.5,4.5,3)
 loft(arm,[[38,23,0,5,5],[48,26,0,6.1,6],[62,31,-1,4.7,5],[67,32,-1,4.7,4.8],[73,34,0,5.4,5.5],[82,38,2,4,4],[93,42,4,2.9,3],[96,43,4,3,2]])
 oval(arm,28,53,3.6,5.1,11.8,4.6,3.2,-.5)
 oval(arm,29,53,-4.2,5.8,12,4.5,3)
 oval(arm,35.6,75,2,4.6,11,4,4,2)
 oval(arm,35.7,75,-1,4.7,12,3.8,3.6,2)
 oval(base,43,99,4,3.5,7,4.5,1)
 oval(base,40,99,7,1.6,5,1.8,-1.6,2,8)
 for(let j=0;j<4;j++)oval(base,43+j*.68,106,7-j*1.96,1,5.8-Math.abs(j-1)*.8,1,.1,0,8)
 oval('Glutes',8.2,87,-7.7,9.6,12,6,0,-1)
 loft(base,[[82,9,0,7,8],[94,10,0,9.5,10],[108,11,0,9,9],[125,12,1,6,7],[133,12,1,5.7,6],[140,12,0,5,5.4],[151,12.5,-1,6,6.5],[169,13,-2,3.4,4],[178,13,-2,3.4,4]])
 oval(leg,10,106,6.3,5.6,24,5,1,0)
 oval(leg,15.8,107,2,5.5,22,7,-.5,1)
 oval(leg,7.3,116,5,4.8,15.5,5,1.6,.6)
 oval('Hamstrings',13.5,108,-5.8,6,22,5,-.8,2)
 oval('Hamstrings',6.3,108,-4,4.8,21,5,2,1)
 oval(base,12,134,5.7,4.6,5.5,2.8)
 oval('Calves',10,149,-5.2,4.8,16,5.4,1.8,1)
 oval('Calves',15.3,148,-4,4.3,13,5.3,-.6,1)
 oval('Calves',14,155,2,3.9,18,3.3,-1.6,-1.8)
 loft(base,[[171,13,-2,3.5,4],[177,13,-1,4.3,6],[180,14,2,5,10],[182,15,4,5.7,12],[185,15,4,5.8,12],[186,15,4,.1,.1]])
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
 const weight=kind==='Today',tilt=weight?-.16:1.02
 function disc(y,h,r,g){
 let a=Math.min(1.3,h*.25)
 loft(g,[[y-h/2,0,0,.01,.01],[y-h/2,0,0,r-a,r-a],[y-h/2+a,0,0,r,r],[y+h/2-a,0,0,r,r],[y+h/2,0,0,r-a,r-a],[y+h/2,0,0,.01,.01]],48,tilt)
 }
 if(weight){disc(17,12,32,'Ink');disc(3,12,32,'Alloy');disc(-11,12,32,'Fire');disc(-18,3,12,'Alloy');disc(-20,2,6,'Ink')}
 else{disc(0,78,5,'Alloy');for(let j of [-1,1]){disc(20*j,5,12,'Alloy');disc(26*j,8,20,'Ink');disc(32*j,4,18,'Fire');disc(36*j,3,12,'Ink');disc(38*j,3,6,'Alloy')}}
 }
 const mesh={v:new Float32Array(verts),t:new Uint32Array(tris)}
 sculptCache.set(kind,mesh);return mesh
}

function drawSculpt(kind,W,H,yaw,pitch,colors,out){
 const {v,t}=sculptMesh(kind),q=new Float32Array(v.length),ids=new Uint8Array(W*H),zbuf=new Float32Array(W*H).fill(-999)
 const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch),body=kind==='Body',scale=body?Math.min(W/116,H/195):Math.min(W/94,H/96)
 const palette=sculptNames.map(n=>parseInt((colors[n]||({Base:'#888b90',Ink:'#343538',Alloy:'#bdc0c6',Fire:'#ff640e',Snow:'#ffffff'})[n]||'#c2c3c6').slice(1),16))
 for(let i=0;i<v.length;i+=7){
 let x=v[i],y=v[i+1]-(body?93:0),z=v[i+2],d=z*ca-x*sa
 q[i]=W*.5+(x*ca+z*sa)*scale;q[i+1]=H*.5+(y*cb-d*sb)*scale;q[i+2]=y*sb+d*cb
 x=v[i+3];y=v[i+4];z=v[i+5];d=z*ca-x*sa
 const nx=x*ca+z*sa,ny=y*cb-d*sb,nz=y*sb+d*cb,k=v[i+6],c=palette[k],metal=k===11||k===10
 let l=.31+.73*Math.max(0,-.51*nx-.68*ny+.54*nz)+.13*Math.max(0,nx)
 let spec=(metal?155:44)*Math.max(0,-.29*nx-.43*ny+.855*nz)**(metal?16:23)+Math.max(0,.86*nx-.3*ny+.38*nz)**8*78
 if(metal)l*=.82+.49*Math.cos(9*ny+2*nx)
 if(body){l*=.92+.07*nz;spec+=22*(1-Math.abs(nz))**3}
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
 ids[ix]=q[a+6];zbuf[ix]=z
 for(let m=0;m<3;m++)out[ix*4+m]=A*q[a+3+m]+B*q[b+3+m]+C*q[c+3+m]
 out[ix*4+3]=255
 }}
 if(body)for(let j=W+2;j<W*(H-1)-2;j++)if(ids[j]){
 const diff=Math.max(zbuf[j-W],zbuf[j-2],zbuf[j+1])-zbuf[j]
 if(diff>1.1)for(let m=0;m<3;m++)out[j*4+m]*=.68
 }
 return ids
}



let spinAngle=-.2,spinTilt=0
const artCache=new Map()
function sculpture(kind){return '<canvas class="object3" data-model="'+kind+'" width="250" height="250" aria-hidden="true"></canvas>'}
function figure3(paint){
 return '<div class="modelStage"><canvas data-model="Body" data-colors="'+sculptNames.slice(1,10).map(paint).join(',')+'" width="420" height="600" tabindex="0" aria-label="Muscle model. Drag to rotate or use arrow keys. Select muscles below."></canvas><div class="orbit">'+B('orbit:left','‹','','Turn left')+B('orbit:reset','Drag to rotate · Reset')+B('orbit:right','›','','Turn right')+'</div></div>'
}
function orbitModel(k){
 if(k==='reset'){spinAngle=0;spinTilt=0}else spinAngle+=k==='left'?-.55:.55
 for(let el of document.querySelectorAll('[data-model="Body"]'))el.redraw?.()
}
function mountSculpt(parent){
 for(let el of parent.querySelectorAll?.('canvas[data-model]')||[]){
 if(el.redraw||!el.getContext)continue
 const kind=el.dataset.model,body=kind==='Body',ctx=el.getContext('2d')
 if(!ctx)continue
 let colors={},ids,start,frame
 if(body)el.dataset.colors.split(',').forEach((c,i)=>colors[sculptNames[i+1]]=c)
 el.redraw=(quick=false)=>{
 if(!body&&artCache.has(kind)){ctx.putImageData(artCache.get(kind),0,0);return}
 const h=body?(quick?368:820):250,w=body?Math.round(h*.7):250
 if(el.width!==w||el.height!==h){el.width=w;el.height=h}
 const img=ctx.createImageData(w,h)
 ids=drawSculpt(kind,w,h,body?spinAngle:.37,body?spinTilt:-.48,colors,img.data)
 ctx.putImageData(img,0,0)
 if(!body)artCache.set(kind,img)
 }
 el.redraw()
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
 if(zones.includes(key)){selectedZone=selectedZone===key?'':key;updatePlate()}
 }
 }
}


