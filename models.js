import * as T from './assets/three.js'
const stage=document.querySelector('#stage'),state=window.portfolio
const {sin,cos,PI,abs,max,min}=Math
const canvas=document.createElement('canvas')
stage.append(canvas)
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
const renderer=gl?new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true}):null
const ctx=gl?null:canvas.getContext('2d')
const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.1,50)
cam.position.z=8
const groups=[new T.Group(),new T.Group(),new T.Group()]
scene.add(...groups)
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight
 cam.aspect=w/h;cam.position.z=8/min(cam.aspect,1);cam.updateProjectionMatrix()
 if(gl){renderer.setPixelRatio(min(devicePixelRatio,1.6));renderer.setSize(w,h)}
 else {canvas.width=w;canvas.height=h}
}
new ResizeObserver(resize).observe(stage);resize()
function lamp(x,y,z,col,i){
 const l=new T.DirectionalLight(col,i)
 l.position.set(x,y,z);scene.add(l)
}
lamp(3,5,4,0xfff4cf,4);lamp(-4,1,-2,0xff001b,6);lamp(0,-4,2,0x8eb5fb,1.8)
scene.add(new T.AmbientLight(0xb6b6b6,.8))
const metal=new T.MeshStandardMaterial({color:0x494c55,roughness:.36,metalness:.6})
const copper=new T.MeshStandardMaterial({color:0xeb3342,roughness:.31,metalness:.48})
const fire=new T.MeshBasicMaterial({color:0xff273b}),white=new T.MeshBasicMaterial({color:0xffe3ac})
const box=new T.BoxGeometry(),ball=new T.SphereGeometry(1,16,12)
function add(parent,geo,mat,x=0,y=0,z=0,sx=1,sy=sx,sz=sx){
 const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);obj.scale.set(sx,sy,sz);parent.add(obj);return obj
}
const [cpu,network,earth]=groups,boards=[],pulses=[]
// Cache layers separate as the camera approaches the processor.
for(let i=0;i<5;i++){
 const board=new T.Group();cpu.add(board);boards.push(board)
 add(board,box,metal,0,0,0,2.58,.13,2.58)
 add(board,box,i===4?white:fire,0,.07,0,2.52,.018,2.52)
 add(board,box,metal,0,.09,0,2.46,.03,2.46)
 for(let a=0;a<4;a++){
 const rails=new T.Group();rails.rotation.y=a*PI/2;board.add(rails)
 for(let k=-7;k<=7;k++)add(rails,box,k%3?copper:white,k*.16,0,1.31,.065,.07,.15)
 }
 for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++){
 add(board,box,i===4?copper:metal,x*.7,.16,y*.7,.63,.09,.63)
 if(i===4)for(let z=-2;z<=2;z++)add(board,box,z===0?white:metal,x*.7,.212,y*.7+z*.096,.54,.01,.06)
 }
}
// Pins and plates move together. Batch them by material within each board.
if(gl)for(const board of boards){
 board.updateMatrixWorld(true)
 const batches=new Map()
 board.traverse(part=>{
  if(!part.isMesh)return
  if(!batches.has(part.material))batches.set(part.material,[])
  batches.get(part.material).push(part.matrixWorld.clone())
 })
 board.clear()
 for(const [material,transforms] of batches){
  const mesh=new T.InstancedMesh(box,material,transforms.length)
  transforms.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix))
  board.add(mesh)
 }
}
function line(group,curve,color){
 const geom=new T.BufferGeometry().setFromPoints(curve.getPoints(48))
 group.add(new T.Line(geom,new T.LineBasicMaterial({color,transparent:true,opacity:.64})))
}
for(let i=0;i<12;i++){
 const a=i*PI/6
 const curve=new T.CatmullRomCurve3([new T.Vector3(3*cos(a),-2.2,3*sin(a)),new T.Vector3(cos(a),-1.74,sin(a)),new T.Vector3(.85*cos(a),1.6,.85*sin(a)),new T.Vector3(2.6*cos(a),2.45,2.6*sin(a))])
 line(cpu,curve,0xdc2034);pulses.push([curve,add(cpu,ball,white,0,0,0,.045)])
}
// A directed fan of connections illustrates intent routing.
for(let i=0;i<7;i++){
 const a=i*PI*2/7,v=new T.Vector3(1.1*cos(a),1.1*sin(a),0)
 add(network,ball,copper,v.x,v.y,0,.145)
 for(let j=-2;j<=2;j++){
 const b=a+j*.16,end=new T.Vector3(2.05*cos(b),2.05*sin(b),j*.4)
 add(network,ball,j?metal:fire,end.x,end.y,end.z,.09)
 const curve=new T.CatmullRomCurve3([new T.Vector3(0,0,.8),v,end])
 line(network,curve,j?0x9d1d32:0xff5361);pulses.push([curve,add(network,ball,white,0,0,0,.034)])
 }
}
add(network,new T.IcosahedronGeometry(.52,1),copper,0,0,.8)
for(let i=0;i<3;i++){
 const ring=add(network,new T.TorusGeometry(.65+i*.08,.012,8,90),white,0,0,.8)
 ring.rotation.x=i*.78;ring.rotation.y=i*.7
}
add(earth,new T.IcosahedronGeometry(1.28,3),new T.MeshBasicMaterial({color:0xef263e,wireframe:true,transparent:true,opacity:.46}))
add(earth,ball,metal,0,0,0,1.19)
for(let i=0;i<5;i++){
 const ring=add(earth,new T.TorusGeometry(1.65+i*.16,.009,6,150),i%2?fire:copper)
 ring.rotation.x=.75+i*.28;ring.rotation.y=.3+i*.28
 add(ring,ball,white,1.65+i*.16,0,0,.06)
}
// Software projection keeps the same geometry available on browsers without WebGL.
function software(group){
 const w=canvas.width,h=canvas.height
 ctx.clearRect(0,0,w,h);group.updateMatrixWorld();cam.updateMatrixWorld()
 let faces=[]
 group.traverse(o=>{
 if(!o.geometry||o.isSprite)return
 const g=o.geometry,p=g.attributes.position,pts=[]
 for(let i=0;i<p.count;i++){
 const v=new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).project(cam)
 pts.push([(v.x+1)*w/2,(1-v.y)*h/2,v.z])
 }
 if(o.isLine){ctx.beginPath();pts.forEach(v=>ctx.lineTo(v[0],v[1]));ctx.strokeStyle='#d86439';ctx.stroke();return}
 if(g===ball){const q=o.getWorldPosition(new T.Vector3()).project(cam);ctx.fillStyle='#ffb464';ctx.beginPath();ctx.arc((q.x+1)*w/2,(1-q.y)*h/2,max(2,o.scale.x*min(w,h)/5.5),0,7);ctx.fill();return}
 const ids=g.index?.array
 for(let i=0;i<(ids?.length||pts.length);i+=3){
 const [a,b,c]=[0,1,2].map(j=>pts[ids?ids[i+j]:i+j])
 if((b[0]-a[0])*(c[1]-a[1])>(c[0]-a[0])*(b[1]-a[1]))continue
 faces.push([a,b,c,a[2]+b[2]+c[2],o.material])
 }
 })
 faces.sort((a,b)=>b[3]-a[3])
 for(let [a,b,c,,m] of faces){
 ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.closePath()
 ctx.fillStyle='#'+m.color.getHexString();ctx.strokeStyle=m.wireframe?'#ea5729':ctx.fillStyle
 if(!m.wireframe)ctx.fill();ctx.stroke()
 }
}
// Local light halos attached to the moving signal particles.
if(gl){
 const sprite=document.createElement('canvas');sprite.width=sprite.height=96
 const c=sprite.getContext('2d'),gradient=c.createRadialGradient(48,48,0,48,48,48)
 gradient.addColorStop(0,'#ffebbb');gradient.addColorStop(.18,'#ff1436aa')
 gradient.addColorStop(.5,'#ff112b2e');gradient.addColorStop(1,'#ff440000')
 c.fillStyle=gradient;c.fillRect(0,0,96,96)
 const halo=new T.SpriteMaterial({map:new T.CanvasTexture(sprite),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 for(const [,node] of pulses){
  const sprite=new T.Sprite(halo);sprite.scale.setScalar(10);node.add(sprite)
 }
 const core=new T.Sprite(halo);core.scale.setScalar(3.3);core.position.z=.77;network.add(core)
}
let last=null
function frame(){
 requestAnimationFrame(frame)
 const {t,p,dx,dy,drag,paused}=state
 const i=min(2,Math.round(p)-1)
 const opacity=min(1,max(0,(.5-abs(p-i-1))*3.2))
 stage.style.opacity=i<0||i===2?0:opacity;stage.style.pointerEvents=i>=0&&i<2&&opacity>0?'auto':'none'
 if(i<0||i===2||opacity===0||document.hidden)return
 const key=[p,t,drag,stage.clientWidth,stage.clientHeight].join()
 if(key===last)return
 last=key
 const delta=paused?0:p-i-1
 groups.forEach((g,j)=>g.visible=i===j)
 const obj=groups[i]
 obj.scale.setScalar(.9+delta*.7)
 obj.rotation.set((i===0?.5:.25)+dy*.48+.1*sin(t),(i===1?.48*sin(t*.36):t*.19)+dx*.55+drag+delta*3,-.14+delta)
 if(i===0)boards.forEach((b,j)=>b.position.y=(j-2)*(.48+.06*sin(t*1.7)+delta*.52))
 if(i!==2)pulses.forEach(([curve,node],j)=>{if(node.parent.visible)curve.getPoint((t*.31+j*.114)%1,node.position)})
 if(i===2)earth.children.slice(2).forEach((r,j)=>r.rotation.z=t*(.21+j*.07)+j)
 if(gl)renderer.render(scene,cam);else software(obj)
}
frame()
