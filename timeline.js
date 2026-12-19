;(()=>{
 const jobs=document.querySelector('.jobs')
 const rows=[...jobs.querySelectorAll('.role')]
 let frame=0
 // offsetTop ignores the rows' slide-in animation, so the line always ends on
 // the last marker, even when scrolling stops while a row is still moving.
 function draw(){
  frame=0
  const start=rows[0].offsetTop+28
  const length=Math.max(1,rows[rows.length-1].offsetTop+28-start)
  const reached=innerHeight*.82-jobs.getBoundingClientRect().top-start
  jobs.style.setProperty('--start',start+'px')
  jobs.style.setProperty('--length',length+'px')
  jobs.style.setProperty('--progress',Math.min(1,Math.max(0,reached/length)))
 }
 function schedule(){
  if(!frame)frame=requestAnimationFrame(draw)
 }
 window.addEventListener('scroll',schedule,{passive:true})
 window.addEventListener('resize',schedule)
 new ResizeObserver(schedule).observe(jobs)
 document.fonts.ready.then(schedule)
 draw()
})()
