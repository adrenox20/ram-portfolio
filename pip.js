// Bake the 31,000 strokes once. Keep the eyes and motion live.
const fur=new Image()
fur.src='assets/fur.webp'
let seed=172
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
const face=document.querySelector('#face'),ctx=face.getContext('2d')
face.width=800;face.height=600
function drawPip(t,mx,my,enter){
 ctx.clearRect(0,0,800,600)
 const bounce=Math.sin(t*2.25)
 ctx.save();ctx.translate(400+mx*32,297+my*24+bounce*16)
 if(enter){
 const u=Math.min(1,t/1.12)
 ctx.translate(-525*(1-u)**3, -315*(1-u)**4+Math.sin(u*Math.PI*4)*(1-u)*145)
 ctx.rotate(-1.2*(1-u))
 const stretch=Math.sin(u*4*Math.PI)*(1-u)*.16
 ctx.scale(1+stretch,1-stretch)
 }
 ctx.rotate(.06*Math.sin(t*1.5)+mx*.13)
 if(fur.naturalWidth)ctx.drawImage(fur,-286,-286,572,572)
 for(let side of [-1,1]){
 ctx.save();ctx.translate(side*74,-14)
 ctx.scale(1,Math.max(.04,Math.min(1,Math.abs(t%4.1-3.4)*10)))
 const eye=ctx.createRadialGradient(-18,-30,5,0,0,88)
 eye.addColorStop(0,'#fff');eye.addColorStop(.7,'#fff3df');eye.addColorStop(1,'#af7471')
 ctx.fillStyle=eye;ctx.shadowColor='#340208';ctx.shadowBlur=20;ctx.shadowOffsetY=14
 ctx.beginPath();ctx.ellipse(0,0,66,80,side*.07,0,7);ctx.fill()
 ctx.shadowBlur=ctx.shadowOffsetY=0
 ctx.translate(mx*27-side*9+7*Math.sin(t),my*31+4)
 ctx.fillStyle='#170e13';ctx.beginPath();ctx.ellipse(0,0,34,44,0,0,7);ctx.fill()
 ctx.fillStyle='white';ctx.beginPath();ctx.arc(-11,-19,10,0,7);ctx.fill();ctx.beginPath();ctx.arc(9,-6,4,0,7);ctx.fill()
 ctx.restore()
 }
 ctx.restore()
}
function binary(c,n,t){
 const b=c.getContext('2d')
 if(c.width!==600){c.width=600;c.height=450}
 b.clearRect(0,0,600,450);b.font='12px monospace'
 for(let y=-17;y<=17;y++)for(let x=-26;x<=26;x++){
 const a=x/17,d=y/13,r=Math.hypot(a,d)
 const on=n===1?(Math.max(Math.abs(a),Math.abs(d))<.75&&Math.max(Math.abs(a),Math.abs(d))>.55||Math.max(Math.abs(a),Math.abs(d))<.39||Math.abs(x)%4===0&&Math.abs(a)<.74&&Math.abs(d)<1.12||Math.abs(y)%3===0&&Math.abs(d)<.72&&Math.abs(a)<1.12):(Math.abs(r-1)<.1||Math.abs(r-.62)<.08||r<.26||Math.abs(d-.42*Math.sin(a*4+t))<.09)
 b.fillStyle=on?'rgba(255,76,82,'+(.71+.28*Math.sin(t*3+a*3+d))+')':'#ff414c19'
 b.fillText((x*y+x+Math.floor(t*3))&1,297+x*11,225+y*12)
 }
}
