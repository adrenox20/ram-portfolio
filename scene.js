const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const state=window.portfolio={p:0,t:0,paused:reduce,dx:0,dy:0,drag:0}
const {min,max,abs,sin,cos,PI}=Math,clamp=v=>max(0,min(v,1)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
const field=$('#field'),pen=field.getContext('2d'),set=$('.set'),story=$('.story'),stage=$('#stage')
const chapters=all('main > section:not(.extra)'),projects=chapters.slice(2)
let W,H,dpr,progress=0,channel=0,last=0,lastText=-1,drag=null,audio,enabled=false,dirty=true
const bits=Array.from({length:2600},()=>[rnd(),rnd(),rnd(),rnd()])
// Reuse rasterized digits instead of shaping thousands of text strings per frame.
const glyphs=[0,1].map(n=>{
 const c=document.createElement('canvas');c.width=16;c.height=24
 const g=c.getContext('2d');g.font='20px monospace';g.fillStyle='#ff2839';g.fillText(n,1,20)
 return c
})
let px=0,py=0,pending=false
function resize(){
 W=innerWidth;H=innerHeight;dpr=min(1.6,devicePixelRatio)
 field.width=W*dpr;field.height=H*dpr;pen.scale(dpr,dpr);pen.font='10px monospace'
 scrollPage()
}
function scrollPage(){
 dirty=true
 const y=scrollY
 $('#track').style.transform='scaleX('+clamp(y/max(1,document.documentElement.scrollHeight-H))+')'
 $('#back').hidden=y<H
 $('header').classList.toggle('scrolled',y>H*.2)
 for(const a of all('nav a[href^="#"]')){
 const active=all('nav a[href^="#"]').filter(link=>$(link.hash).offsetTop<=y+.4*H).pop()===a
 if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
 }
 progress=clamp(y/(chapters[0].offsetHeight-H))
 const k=state.paused?0:smooth(progress*1.85)
 set.style.transform='translateY('+k*set.offsetHeight*.23+'px) scale('+(1+k**3*3.8)+')'
 set.style.opacity=1-smooth((progress-.24)*3.8)
 set.inert=progress>.45
 set.style.visibility=progress>.51?'hidden':'visible'
 $('#tune').inert=progress>.12
 $('.identity').style.opacity=1-smooth(progress*6)
 $('#tune').style.opacity=1-smooth(progress*9)
 story.style.opacity=smooth((progress-.35)*4.5)
 story.style.transform='scale('+(state.paused?1:.75+.25*smooth((progress-.38)*2.2))+')'
 let p=0
 for(let i=1;i<chapters.length;i++){
 const s=chapters[i]
 if(y>=s.offsetTop)p=i-1+clamp((y-s.offsetTop)/s.offsetHeight)
 }
 state.p=min(3.5,p)
 const i=min(3,Math.round(state.p))
 $('#caption').textContent=['','01 / Cache layers   ·   Drag to rotate','02 / Intent routing   ·   Drag to rotate',''][i]
 $('#caption').style.opacity=clamp(1-abs(i-state.p)*3)
 projects.forEach((s,j)=>{s.classList.toggle('current',i===j+1);s.firstElementChild.style.opacity=state.paused||j===2?1:clamp(1.6-abs(j+1-state.p)*2)})
 const v=smooth((y-chapters[1].offsetTop+H)*1.45/H)
 $('.tapes').style.transform=state.paused?'none':'translateY('+(1-v)*120+'px) scale('+(.76+.24*v)+')'
}
addEventListener('scroll',()=>{pending=true},{passive:true});addEventListener('resize',resize);resize()
fur.addEventListener('load',()=>{dirty=true})
let lastDust=-1
function fieldFrame(t,force){
 const u=smooth((progress-.18)*2.3)*(1-smooth((scrollY-chapters[1].offsetTop+H*.6)/H))
 if(!force&&!u&&t-lastDust<1/30)return
 lastDust=u?-1:t
 pen.clearRect(0,0,W,H)
 const cx=W*.5,cy=H*.46,S=min(W,H)
 pen.fillStyle='#ff2839'
 for(let i=0;i<bits.length;i++){
 const [a,b,c,d]=bits[i],angle=a*6.283+t*.19
 if(!u&&i>630)break
 const x=(a*W+sin(t*.32+c*20)*9),y=((b+t*.008*d)%1)*H
 if(!u){
  pen.globalAlpha=.025+.19*c*c
  pen.drawImage(glyphs[i%2],x,y-10,8,12)
  continue
 }
 const r=(.35+.115*cos(angle*3+t*.55)+.07*c)*S
 const dx=cx+r*cos(2*angle),dy=cy+r*sin(3*angle)*.84
 pen.globalAlpha=(.025+.19*c*c)*(1-u)+u*(.15+.69*d)
 pen.drawImage(glyphs[i%2],x+(dx-x)*u,y+(dy-y)*u-10,8,12)
 }
 pen.globalAlpha=1
}
function frame(now){
 requestAnimationFrame(frame)
 if(document.hidden)return
 if(pending){pending=false;scrollPage()}
 if(!dirty&&state.paused)return
 const dt=min(.05,(now-last)/1000)
 if(!state.paused){
  state.t+=dt
  const blend=1-Math.exp(-13*dt)
  state.dx+=(px-state.dx)*blend;state.dy+=(py-state.dy)*blend
 }
 const force=dirty
 last=now;dirty=false
 const t=state.t
 fieldFrame(t,force)
 visitPip(t)
 if(lastText!==Math.floor(t*6)||state.paused){
 lastText=Math.floor(t*6)
 $('#timer').textContent='SP '+new Date(t*1000).toISOString().slice(11,19)
 if((progress<.55&&channel)||progress>.84&&state.p<1)for(let j=1;j<3;j++)binary($('#tape'+j),j,t)
 }
 if(progress<=.3){
 if(channel===0)drawPip(t,state.dx*2,state.dy*2,!state.paused)
 else {ctx.clearRect(0,0,800,600);ctx.drawImage($('#tape'+channel),55,60,690,420)
 ctx.textAlign='center';ctx.font='bold 48px Arial';ctx.fillStyle='#fff5ed'
 ctx.fillText(channel===1?'TurboServe':'OrderDesk',400,491)
 ctx.font='24px monospace';ctx.fillStyle='#ff8089';ctx.fillText('OPEN  ↗',400,533)}
 if(!state.paused){
 const strength=1-smooth(progress*3)
 set.style.rotate=(-state.dy*1.5*strength)+'deg'
 $('.tv').style.transform='rotateY('+state.dx*7*strength+'deg) rotateX('+(-state.dy*4*strength)+'deg)'
 }
 }

}
window.addEventListener("DOMContentLoaded",()=>requestAnimationFrame(frame))
stage.onpointerdown=e=>{drag=e.clientX;stage.setPointerCapture(e.pointerId)}
stage.onlostpointercapture=()=>drag=null
addEventListener('pointermove',e=>{
 if(drag!==null){state.drag+=(e.clientX-drag)*.01;drag=e.clientX}
 if(!state.paused){px=e.clientX/W-.5;py=e.clientY/H-.5}
})
function clickFX(){
 if(!enabled)return
 const source=audio.createBufferSource(),buffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.075),audio.sampleRate),data=buffer.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*.18*Math.exp(-i/650)
 source.buffer=buffer;source.connect(audio.destination);source.start()
}
function tune(n){
 channel=(channel+n+3)%3;lastText=-1;dirty=true;clickFX()
 face.setAttribute('aria-label',['Switch to TurboServe','Open TurboServe','Open OrderDesk'][channel])
 $('#ch').textContent='CH 0'+(channel+1)
 $('.deck span').textContent='● S01　▸　0'+(channel+1)
 if(!state.paused)face.animate([{filter:'brightness(1.5)',transform:'scaleY(.06)'},{transform:'scaleY(1.04)'},{filter:'none',transform:'scaleY(1)'}],{duration:290,easing:'ease-out'})
}
$('#channel').onclick=()=>tune(1);$('#prevChannel').onclick=()=>tune(-1)
face.onclick=()=>channel?document.getElementById(channel===1?'turbo':'order').scrollIntoView():tune(1)
$('#sound').onclick=()=>{
 audio??=new AudioContext();audio.resume();enabled=!enabled
 $('#sound').setAttribute('aria-pressed',enabled);$('#sound').lastChild.textContent=enabled?' Sound on':' Sound off';clickFX()
}
all('a[href^="#"]').forEach(a=>a.addEventListener('click',clickFX))
$('#quick').onclick=()=>$('#overview').showModal()
function pauseLabel(){$('#pause').textContent=state.paused?'▷　Play':'Ⅱ　Pause'}
pauseLabel();$('#pause').onclick=()=>{state.paused=!state.paused;document.documentElement.classList.toggle('still',state.paused);dirty=true;pauseLabel();scrollPage()}

face.tabIndex=0;face.setAttribute('role','button')
face.setAttribute('aria-label','Pip • Switch to TurboServe')
face.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();face.click()}}
$('#rew').onclick=()=>tune(-1)
$('#fwd').onclick=()=>tune(1)
$('#reset').onclick=()=>tune(-channel)
document.documentElement.classList.toggle('still',state.paused)
const menu=$('#menu')
function menuOpen(open){
 menu.setAttribute('aria-expanded',String(open))
 menu.textContent=open?'×':'☰'
 $('#navigation').classList.toggle('open',open)
}
menu.onclick=()=>menuOpen(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!menu.contains(e.target))menuOpen(false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){menuOpen(false);menu.focus()}
 if(progress>.1||$('dialog[open]')||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();tune(e.key==='ArrowLeft'?-1:1)
 }
})
for(const card of all('.tapes a')){
 card.addEventListener('pointermove',e=>{
  if(state.paused||e.pointerType!=='mouse')return
  const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
  card.style.setProperty('--light',x*100+'% '+y*100+'%')
  card.style.transform='perspective(800px) translateY(-9px) rotateY('+((x-.5)*20)+'deg) rotateX('+((.5-y)*18)+'deg)'
 })
 card.onpointerleave=()=>{card.style.transform='';card.style.removeProperty('--light')}
}
for(const home of all('a[href="#home"]'))home.addEventListener('click',()=>{if(channel)tune(-channel)})
