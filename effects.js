;(()=>{
 const motion=matchMedia('(prefers-reduced-motion: no-preference)')
 const words=[...document.querySelectorAll('h1 b')]
 function wave(word){
  if(!motion.matches || !Element.prototype.animate)return
  const accent=word===words[2]?'#f7f6ee':'#c0fc38'
  Array.from(word.children).forEach((letter,i)=>{
   letter.wave?.cancel()
   letter.wave=letter.animate([
    {transform:'none'},
    {transform:'translateY(-.15em) rotate(-9deg) scale(1.07)',color:accent,offset:.34},
    {transform:'translateY(.04em) scaleY(.91)',offset:.72},
    {transform:'none'}
   ],{duration:515,delay:i*43,easing:'ease-in-out'})
  })
 }
 let lastTouch=0
 words.forEach(word=>word.addEventListener('pointerenter',()=>{
  lastTouch=performance.now()
  wave(word)
 }))
 // An occasional ripple on the accent word, only while the header is visible.
 setInterval(()=>{
  if(document.hidden||!motion.matches||performance.now()-lastTouch<5000)return
  const box=words[2].getBoundingClientRect()
  if(box.top>=0&&box.bottom<innerHeight)wave(words[2])
 },11500)
 const menu=document.querySelectorAll('.menu button')
 const demos=document.querySelectorAll('.demo')
 document.querySelectorAll('.jobs .role').forEach((row,i)=>row.style.setProperty('--row',i%4))
 let active=0
 menu.forEach((button,i)=>{
  button.style.setProperty('--row',i)
  button.addEventListener('click',()=>{
   if(i===active)return
   active=i
   document.querySelector('.pixel-wipe')?.remove()
   if(!motion.matches)return
   const grid=document.createElement('div')
   grid.className='pixel-wipe'
   grid.setAttribute('aria-hidden','true')
   for(let n=0;n<108;n++){
    const tile=document.createElement('i')
    const delay=(n%12)*19+Math.floor(n/12)*12+Math.random()*100
    tile.style.setProperty('--delay',delay+'ms')
    tile.style.setProperty('--tile',Math.random()<.25?'#c0fc38':'#444b37')
    grid.append(tile)
   }
   demos[i].append(grid)
   setTimeout(()=>grid.remove(),750)
  })
 })
 // A pixel burst wherever someone clicks or taps. Drags, scrolls and the
 // keyboard don't count.
 let down=null
 document.addEventListener('pointerdown',e=>{down=e.isPrimary&&e.button===0?{x:e.clientX,y:e.clientY}:null})
 document.addEventListener('pointercancel',()=>{down=null})
 document.addEventListener('pointerup',e=>{
  const still=down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<8
  down=null
  if(still&&motion.matches&&Element.prototype.animate)burst(e.clientX,e.clientY)
 })
 function burst(x,y){
  for(let i=0;i<13;i++){
   const a=(i+Math.random()*.65)*Math.PI*2/13,r=36+Math.random()*64
   const dot=document.createElement('i')
   dot.className='spark'
   dot.setAttribute('aria-hidden','true')
   dot.style.left=x+'px'
   dot.style.top=y+'px'
   document.body.append(dot)
   const fly=dot.animate([
    {transform:'translate(-50%,-50%) scale(1)',opacity:1},
    {transform:'translate('+Math.cos(a)*r+'px,'+(Math.sin(a)*r+18)+'px) scale(0)',opacity:0}
   ],{duration:520+Math.random()*320,easing:'cubic-bezier(.14,.7,.35,1)',fill:'forwards'})
   fly.onfinish=fly.oncancel=()=>dot.remove()
  }
 }
})()
