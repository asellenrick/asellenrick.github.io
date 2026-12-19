const buttons=document.querySelectorAll('.menu button'), articles=document.querySelectorAll('.projects article')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const FRAME_TIME=4000, FADE_TIME=600
let selected=0

// One slideshow per project. It runs only while on screen and not paused,
// and starts paused for visitors who ask for reduced motion.
const players=Array.from(articles,article=>{
 const demo=article.querySelector('.demo')
 const frames=article.querySelectorAll('.demo img')
 const toggle=article.querySelector('.toggle')
 let current=0, paused=false, inView=!('IntersectionObserver' in window), timer=0, deadline=0, remaining=FRAME_TIME
 const upcoming=()=>(current+1)%frames.length
 // Images are lazy in the HTML; fetch one just before it is needed.
 function load(index){frames[index].loading='eager'}
 // Fade the next image in over the current one, then drop the one underneath.
 function swap(from,to){
  to.hidden=false
  if(reduced.matches || !to.animate){from.hidden=true;return}
  to.style.zIndex=1
  const fade=to.animate([{opacity:0},{opacity:1}],FADE_TIME)
  fade.onfinish=fade.oncancel=()=>{from.hidden=true;to.style.zIndex=''}
 }
 function advance(){
  timer=0
  const next=upcoming()
  load(next)
  if(frames[next].complete){
   swap(frames[current],frames[next])
   current=next
   remaining=FRAME_TIME
  }else remaining=250
  sync()
 }
 function sync(){
  const run=frames.length>1 && inView && !paused && !article.hidden && !document.hidden
  if(run && !timer){
   load(upcoming())
   deadline=performance.now()+remaining
   timer=setTimeout(advance,remaining)
  }else if(!run && timer){
   clearTimeout(timer)
   timer=0
   remaining=Math.max(0,deadline-performance.now())
  }
 }
 function setPaused(value){
  paused=value
  toggle.classList.toggle('paused',paused)
  toggle.setAttribute('aria-label',(paused?'Play ':'Pause ')+toggle.dataset.name+' demo')
  sync()
 }
 toggle.onclick=()=>setPaused(!paused)
 if(!inView)new IntersectionObserver(entries=>{
  inView=entries[entries.length-1].isIntersecting
  sync()
 },{threshold:.25}).observe(demo)
 setPaused(reduced.matches)
 return {sync,setPaused,preload(){load(current)}}
})
document.addEventListener('visibilitychange',()=>players.forEach(player=>player.sync()))
reduced.addEventListener('change',()=>{if(reduced.matches)players.forEach(player=>player.setPaused(true))})

// Wide screens show the selected project; narrow screens stack all of them.
const stackedProjects=matchMedia('(max-width:760px)')
function layoutProjects(){
 articles.forEach((article,i)=>{
  article.hidden=!stackedProjects.matches && selected!==i
  players[i].sync()
 })
}
stackedProjects.addEventListener('change',layoutProjects)
layoutProjects()
buttons.forEach((btn,index)=>{
 btn.onpointerenter=btn.onfocus=()=>players[index].preload()
 btn.onclick=()=>{
  if(stackedProjects.matches||index===selected)return
  selected=index
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
  layoutProjects()
 }
})

// Pointer-reactive pixel smiley in the header.
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
let dots=[],frame=0,px=-1e3,py=-1e3,W=0,H=0
function mask(x,y){
 const X=x*.956+y*.292,Y=-x*.292+y*.956,r=X*X+Y*Y
 const eye=((Math.abs(X)-.31)/.115)**2+((Y+.24)/.245)**2<1
 const mouth=Math.abs(Math.hypot(X,Y+.035)-.64)<.079 && Y>.17
 return r<1&&!eye&&!mouth
}
function setup(){
 const scale=Math.min(2,devicePixelRatio)
 W=canvas.width=Math.round(canvas.clientWidth*scale)
 H=canvas.height=Math.round(canvas.clientHeight*scale)
 if(!W||!H)return
 const size=W/65
 dots=[]
 for(let i=-32;i<=32;i++)for(let j=-23;j<=23;j++){
 const x=W/2+i*size,y=H/2+j*size
 const on=mask(i/21.8,j/21.8)
 dots.push({x,y,a:x,b:y,u:0,v:0,s:size*(on?.83:.19),on})
 }
 draw()
}
function draw(){
 ctx.clearRect(0,0,W,H)
 for(const d of dots){
 ctx.fillStyle=d.on?'#c0fc38':'#484c4a'
 ctx.fillRect(d.x-d.s/2,d.y-d.s/2,d.s,d.s)
 }
}
// One ring travels out from the middle, hinting that the pixels react.
let ripple=0
function greet(){
 if(reduced.matches || !W)return
 ripple=performance.now()
 start()
}
function tick(){
 frame=0
 const front=ripple?(performance.now()-ripple)*W*.00075:0
 if(front>W*.75)ripple=0
 let active=ripple>0
 for(const d of dots){
 const dx=d.x-px,dy=d.y-py,dist=Math.hypot(dx,dy)||1
 const force=Math.max(0,W*.13-dist)*.115
 let fx=force*dx/dist,fy=force*dy/dist
 if(ripple){
  const rx=d.a-W/2,ry=d.b-H/2,r=Math.hypot(rx,ry)||1
  const push=Math.max(0,1-Math.abs(r-front)/(W*.06))*W*.0022
  fx+=push*rx/r;fy+=push*ry/r
 }
 d.u=(d.u+(d.a-d.x)*.068+fx)*.84
 d.v=(d.v+(d.b-d.y)*.068+fy)*.84
 d.x+=d.u;d.y+=d.v
 if(Math.abs(d.u)+Math.abs(d.v)>.04 || (px===-1e3 && Math.abs(d.x-d.a)+Math.abs(d.y-d.b)>.18))active=true
 }
 if(!active && px===-1e3){
  for(const d of dots){d.x=d.a;d.y=d.b;d.u=d.v=0}
 }
 draw()
 if(active)start()
}
function start(){if(!frame)frame=requestAnimationFrame(tick)}
let releaseTimer
function release(){
 clearTimeout(releaseTimer)
 if(px===-1e3)return
 px=py=-1e3
 start()
}
canvas.onpointermove=e=>{
 if(reduced.matches)return
 const box=canvas.getBoundingClientRect()
 px=(e.clientX-box.left)*W/box.width
 py=(e.clientY-box.top)*H/box.height
 clearTimeout(releaseTimer)
 releaseTimer=setTimeout(release,130)
 start()
}
canvas.onpointerleave=canvas.onpointercancel=canvas.onpointerup=release
new ResizeObserver(setup).observe(canvas)
setup()
if('IntersectionObserver' in window)new IntersectionObserver((entries,seen)=>{
 if(!entries[entries.length-1].isIntersecting)return
 seen.disconnect()
 setTimeout(greet,1100)
},{threshold:.5}).observe(canvas)
reduced.addEventListener('change',()=>{
 release()
 ripple=0
 cancelAnimationFrame(frame)
 frame=0
 setup()
})

// Animate once on entry. Content stays visible without script or observer support.
if('IntersectionObserver' in window && !reduced.matches){
 const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue
   entry.target.classList.add('arrived')
   reveal.unobserve(entry.target)
  }
 },{threshold:0.04})
 document.querySelectorAll('.bar,.archive,.split>h2,.split>div>h3,.split>div>p,.skill,.jobs h3,.jobs .role,footer>h2,footer>p,footer>div').forEach(el=>reveal.observe(el))
}

// Footer smiley: a hello when he first appears, then eyes that follow the mouse.
;(()=>{
 const footer=document.querySelector('footer'),smiley=footer.querySelector('.signoff')
 if('IntersectionObserver' in window && !reduced.matches){
  smiley.classList.add('waiting')
  new IntersectionObserver((entries,seen)=>{
   if(!entries[entries.length-1].isIntersecting)return
   seen.disconnect()
   smiley.classList.replace('waiting','hello')
  },{threshold:.6}).observe(smiley)
 }
 // Offsets are in the face's own pixels, in half steps so he stays blocky.
 function look(x,y){
  smiley.style.setProperty('--look-x',x+'px')
  smiley.style.setProperty('--look-y',y+'px')
 }
 footer.addEventListener('pointermove',e=>{
  if(reduced.matches || e.pointerType!=='mouse')return
  const box=smiley.getBoundingClientRect()
  const dx=e.clientX-box.left-box.width/2,dy=e.clientY-box.top-box.height*.4
  const reach=Math.max(box.width*.6,Math.hypot(dx,dy))
  const step=v=>Math.round(v*2)/2
  look(step(dx/reach*1.2),Math.min(.5,step(dy/reach)))
 })
 footer.addEventListener('pointerleave',()=>look(0,0))
 reduced.addEventListener('change',()=>look(0,0))
})()
