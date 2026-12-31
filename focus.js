(()=>{
 document.querySelectorAll('[data-switcher]').forEach(card=>{
  const tabs=[...card.querySelectorAll('[role=tab]')],panels=[...card.querySelectorAll('.brand-panel')],photo=card.querySelector('img')
  let active=0,start
  function select(n,focus=false){
   active=(n+tabs.length)%tabs.length
   tabs.forEach((tab,i)=>{
    tab.setAttribute('aria-selected',i===active)
    tab.tabIndex=i===active?0:-1
    panels[i].hidden=i!==active
   })
   const info=panels[active].dataset
   photo.src=info.image;photo.alt=info.alt
   if(focus)tabs[active].focus({preventScroll:true})
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)photo.animate([{opacity:.52},{opacity:1}],{duration:230})
   window.ScrollTrigger?.refresh()
  }
  tabs.forEach((tab,i)=>{
   tab.onclick=()=>select(i)
   tab.onkeydown=e=>{
    const next={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key]
    if(next!==undefined){e.preventDefault();select(next,true)}
   }
  })
  card.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
  card.addEventListener('touchcancel',()=>{start=null})
  card.addEventListener('touchend',e=>{
   if(!start)return
   const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY
   start=null
   if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.6)select(active+(dx<0?1:-1))
  },{passive:true})
 })
 function reveal(hash){
  if(!hash||hash==='#')return
  let target=document.getElementById(hash.slice(1)),changed=false
  for(let node=target;node;node=node.parentElement)if(node.tagName==='DETAILS'&&!node.open){node.open=true;changed=true}
  if(changed)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}))
 }
 document.addEventListener('click',e=>{const link=e.target.closest('a[href^="#"]');if(link)reveal(link.hash)},true)
 addEventListener('hashchange',()=>reveal(location.hash));reveal(location.hash)
 document.querySelectorAll('details.more-proof').forEach(d=>d.addEventListener('toggle',()=>{requestAnimationFrame(()=>window.ScrollTrigger?.refresh())}))
 let closed=[]
 addEventListener('beforeprint',()=>{closed=[...document.querySelectorAll('details:not([open])')];closed.forEach(d=>d.open=true)})
 addEventListener('afterprint',()=>{closed.forEach(d=>d.open=false);closed=[]})
})()
