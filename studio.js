// Load WebGL only when the project gallery approaches the viewport.
const lazy=new IntersectionObserver(entries=>{
 if(!entries.some(e=>e.isIntersecting))return
 lazy.disconnect()
 import('./models.js?v=14').catch(()=>{$('#stage').hidden=true;$('#caption').hidden=true})
},{rootMargin:'110% 0px'})
for(const section of all('#work,#turbo,#order,#about'))lazy.observe(section)
for(const link of all('#contact a[href^="https"]')){link.target='_blank';link.rel='noopener'}
for(const button of all('[data-open]'))button.onclick=()=>{clickFX();$('#'+button.dataset.open).showModal()}
const select=(buttons,j)=>buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===j))
const demoJobs=[2,6,2,3]
let policy=1,steps=0
function batchState(step,continuous){
 const jobs=demoJobs.map((limit,i)=>({limit,id:'ABCD'[i],n:0,status:'Queued'}))
 let slots=[]
 for(let t=0;t<=step;t++){
  if(t){
   for(const job of slots)if(++job.n===job.limit)job.status='Done'
   slots=slots.filter(j=>j.status!=='Done')
  }
  if(continuous||!slots.length){
   for(const job of jobs.filter(j=>j.status==='Queued').slice(0,2-slots.length)){
    job.status='Running';slots.push(job)
   }
  }
 }
 return jobs
}
function showBatch(){
 const jobs=batchState(steps,policy)
 select([$('#fixed'),$('#continuous')],policy)
 $('#queue').textContent='Step '+steps+'   /   Waiting: '+(jobs.filter(j=>j.status==='Queued').map(j=>j.id).join(', ')||'none')
 $('#jobs').innerHTML=jobs.map(j=>'<div><b>'+j.id+'</b><progress value="'+j.n+'" max="'+j.limit+'" aria-label="Request '+j.id+'"></progress><span>'+j.n+'/'+j.limit+' · '+j.status+'</span></div>').join('')
 const live=jobs.filter(j=>j.status==='Running')
 $('#advance').disabled=!live.length
 $('#memory').textContent='KV cache · '+live.reduce((sum,j)=>sum+j.n+2,0)+' tokens. '+(live.length?live.map(j=>j.id).join(' + ')+' decoding.':'All requests complete.')
}
$('#advance').onclick=()=>{steps++;showBatch()}
$('#restart').onclick=()=>{steps=0;showBatch()}
;[$('#fixed'),$('#continuous')].forEach((b,i)=>b.onclick=()=>{policy=i;steps=Math.min(steps,policy?7:9);showBatch()})
showBatch()
const replay=[
 ['Track ORD-1042','Matched intent','Track order','Demo order lookup','Alice → ORD-1042 → delivered 3 Dec 2026','Response','Studio headphones and compact keyboard delivered.','Recorded dialogue · Synthetic order · Response shortened.'],
 ['Can I talk to a person?','Expected route','Human handoff','Rules only · Miss','Unsupported request','Rules + v6 · Pass','Hand off to a specialist.','Evaluation case 1134014 · Illustrative wording, saved routing decisions.'],
 ['Where’s my delivery?','Expected route','Order tracking','Rules only · Pass','Ask for the order number.','Rules + v6 · Miss','Hand off to a specialist instead.','Evaluation case 1115763 · Illustrative wording, saved routing decisions.']
]
function showCase(i){
 select(all('#cases button'),i)
 const row=replay[i]
 $('#trace').innerHTML='<p>“'+row[0]+'”</p>'+[1,3,5].map(n=>'<div><b>'+row[n]+'</b>'+row[n+1]+'</div>').join('')+'<small>'+row[7]+'</small>'
}
all('#cases button').forEach((b,i)=>b.onclick=()=>showCase(i));showCase(0)
const skills=[
 ['Python','TurboServe','I wrote the request scheduler and the bulk client that records each streamed response, including interrupted jobs.','TurboServe'],
 ['PyTorch','TurboServe','I used tensor operations to combine cached attention states for requests of different lengths.','TurboServe'],
 ['Transformers','TurboServe','I compared four decoding policies against independent greedy decoding on Qwen2.5-0.5B.','TurboServe'],
 ['LoRA','OrderDesk','I fine-tuned a Qwen2.5-3B adapter on 2,140 support messages to classify intent.','OrderDesk/tree/main/training/v6'],
 ['SQL','OrderDesk','I used SQL to store and retrieve order data, keeping order facts separate from model predictions.','OrderDesk'],
 ['JavaScript','OrderDesk','I built a browser flow that compares the rules with saved v6 predictions on the same inputs.','OrderDesk'],
 ['Testing','TurboServe','I tested token parity and exercised the HTTP server under disconnects and deliberate overload.','TurboServe/tree/main/tests'],
 ['Evaluation','OrderDesk','I tracked fixes and regressions per intent so improvements on handoff could not hide weaker tracking.','OrderDesk']
]
function skillAt(i){
 const [title,project,text,path]=skills[i]
 select(all('#keys button'),i)
 $('#source').textContent=project+' / 0'+(i+1)
 $('#skill').textContent=title;$('#example').textContent=text
 $('#proof').href='https://github.com/adrenox20/'+path
}
skills.forEach(([name],i)=>{
 const key=document.createElement('button')
 key.textContent=name;key.onclick=()=>{skillAt(i);clickFX()};$('#keys').append(key)
})
skillAt(0)
const buddy=$('#buddy'),bye=$('#bye'),little=buddy.querySelector('canvas'),power=$('#power')
let taps=0,lastTap=0,spin=0
buddy.onclick=()=>{
 const now=performance.now()
 taps=now-lastTap<1100?taps+1:1;lastTap=now;clickFX()
 if(!state.paused)buddy.animate(taps===3?[{transform:'rotate(0)'},{transform:'translateY(-70px) rotate(360deg)'},{transform:'rotate(720deg)'}]:[{transform:'scale(1)'},{transform:'translateY(-19px) scale(1.2)'},{transform:'scale(1)'}],{duration:taps===3?850:380})
 if(taps===3)taps=0
}
power.onclick=()=>{
 const off=power.parentElement.classList.toggle('off')
 power.setAttribute('aria-pressed',off);power.setAttribute('aria-label',off?'Turn TV on':'Turn TV off');clickFX()
}
function visitPip(t){
 const end=scrollY>$('#contact').offsetTop-H*.65
 const free=progress>.3&&!end
 if(buddy.hidden===free)buddy.hidden=!free
 if(!end&&!free)return
 const k=state.paused?1:smooth((progress-.3)*2.6)
 if(free){
 buddy.style.left=(50+44*k)+'%'
 buddy.style.top=(43+37*k-29*sin(k*PI))+'%'
 buddy.style.transform='translate(-50%,-50%) scale('+(1+(1-k)*1.3)+') rotate('+(-state.dx*14)+'deg)'
 }
 drawPip(t,state.dx*2,state.dy*2,false)
 const c=end?bye:little,b=c.getContext('2d')
 b.clearRect(0,0,c.width,c.height);b.drawImage(face,0,0,c.width,c.height)
 if(end){
 b.save();b.translate(291,164);b.rotate(.42*sin(6*t)+.28)
 b.fillStyle='#f53045';b.beginPath();b.ellipse(0,-34,18,35,0,0,7);b.fill()
 for(let j=-1;j<=1;j++){b.beginPath();b.ellipse(j*13,-63,7,20,j*.3,0,7);b.fill()}
 b.restore()
 }
}
