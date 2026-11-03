/* Trace the measured border, including its individual corner radii. */
(() => {
  const selector = '.secondary-disclosure:not([open])>summary,.design-notes:not([open])>summary,.collection-more[aria-expanded="false"],button[role="tab"][aria-selected="false"],button[data-filter][aria-pressed="false"],button[data-stage][aria-pressed="false"],button[data-blueprint][aria-selected="false"],.chat-launcher[aria-expanded="false"],.operator-chat-launcher[aria-expanded="false"],.menu-toggle[aria-expanded="false"],.portrait';
  const ns='http://www.w3.org/2000/svg', entries=new Map();
  let pending=false;
  function schedule(){if(!pending){pending=true;requestAnimationFrame(update);}}
  const resize=new ResizeObserver(schedule);
  function create(control){
    if(getComputedStyle(control).position==='static')control.style.position='relative';
    const frame=control.matches('summary')?control.parentElement:control;
    const svg=document.createElementNS(ns,'svg');
    svg.classList.add('neon-cue');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
    const paths=['neon-cue-track','neon-cue-runner'].map(name=>{
      const path=document.createElementNS(ns,'path');path.classList.add(name);path.setAttribute('pathLength','100');svg.append(path);return path;
    });
    control.dataset.neonCue='';control.append(svg);resize.observe(frame);resize.observe(control);
    const entry={frame,svg,paths};entries.set(control,entry);return entry;
  }
  function outline(width,height,style){
    const inset=.8,w=Math.max(0,width-1.6),h=Math.max(0,height-1.6);
    const names=['borderTopLeftRadius','borderTopRightRadius','borderBottomRightRadius','borderBottomLeftRadius'];
    const radii=names.map(name=>{
      const parts=style[name].split(/\s+/);const px=(v,size)=>v.endsWith('%')?parseFloat(v)*size/100:parseFloat(v)||0;
      return [Math.max(0,px(parts[0],width)-inset),Math.max(0,px(parts[1]||parts[0],height)-inset)];
    });
    const scale=Math.min(1,w/(radii[0][0]+radii[1][0]||1),w/(radii[3][0]+radii[2][0]||1),h/(radii[0][1]+radii[3][1]||1),h/(radii[1][1]+radii[2][1]||1));
    radii.forEach(r=>{r[0]*=scale;r[1]*=scale;});
    const [[tlx,tly],[trx,try_],[brx,bry],[blx,bly]]=radii,x=inset,y=inset,r=x+w,b=y+h;
    const arc=(rx,ry,ex,ey)=>rx&&ry?`A${rx},${ry} 0 0 1 ${ex},${ey}`:`L${ex},${ey}`;
    return `M${x+tlx},${y}H${r-trx}${arc(trx,try_,r,y+try_)}V${b-bry}${arc(brx,bry,r-brx,b)}H${x+blx}${arc(blx,bly,x,b-bly)}V${y+tly}${arc(tlx,tly,x+tlx,y)}Z`;
  }
  function update(){
    pending=false;const active=new Set(document.querySelectorAll(selector));
    entries.forEach((entry,control)=>{entry.svg.style.display=active.has(control)?'block':'none';});
    active.forEach(control=>{
      const entry=entries.get(control)||create(control),frame=entry.frame;
      const frameStyle=getComputedStyle(frame),controlStyle=getComputedStyle(control);
      const size=(style,axis,fallback)=>{
        const value=parseFloat(style[axis]);if(!Number.isFinite(value))return fallback;
        const sides=axis==='width'?['Left','Right']:['Top','Bottom'];
        return value+(style.boxSizing==='border-box'?0:sides.reduce((sum,side)=>sum+(parseFloat(style[`padding${side}`])||0)+(parseFloat(style[`border${side}Width`])||0),0));
      };
      const width=size(frameStyle,'width',frame.offsetWidth),height=size(frameStyle,'height',frame.offsetHeight);
      if(!width||!height){entry.svg.style.display='none';return;}
      const f=frame.getBoundingClientRect(),c=control.getBoundingClientRect(),s=controlStyle;
      const sx=c.width/(size(s,'width',control.offsetWidth)||1),sy=c.height/(size(s,'height',control.offsetHeight)||1);
      entry.svg.style.left=`${(f.left-c.left)/(sx||1)-(parseFloat(s.borderLeftWidth)||0)}px`;
      entry.svg.style.top=`${(f.top-c.top)/(sy||1)-(parseFloat(s.borderTopWidth)||0)}px`;
      entry.svg.style.width=`${width}px`;entry.svg.style.height=`${height}px`;
      entry.svg.setAttribute('viewBox',`0 0 ${width} ${height}`);
      const shape=outline(width,height,frameStyle);
      entry.paths.forEach(path=>path.setAttribute('d',shape));
    });
  }
  new MutationObserver(schedule).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open','aria-selected','aria-pressed','aria-expanded','hidden']});
  addEventListener('resize',schedule);document.fonts.ready.then(schedule);schedule();
})();
