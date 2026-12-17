
(() => {
  const root=document.documentElement, stage=document.querySelector('.visual'), canvas=document.querySelector('.orbit-canvas'), toggle=document.querySelector('.motion-toggle');
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=mq.matches, visible=true, frame=0, angle=.6, targetX=0,targetY=0,px=0,py=0;
  const ctx=canvas?.getContext('2d');
  let w=0,h=0,dpr=1;
  const points=Array.from({length:180},(_,i)=>{const y=1-2*(i+.5)/180;const r=Math.sqrt(1-y*y);const a=i*Math.PI*(3-Math.sqrt(5));return [Math.cos(a)*r,y,Math.sin(a)*r]});
  function resize(){if(!canvas||!ctx)return;const rect=canvas.getBoundingClientRect();w=rect.width;h=rect.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);draw(false)}
  function project(x,y,z,t,r){const ca=Math.cos(t),sa=Math.sin(t),xx=x*ca-z*sa,zz=x*sa+z*ca;const tilt=.28+py*.09,yy=y*Math.cos(tilt)-zz*Math.sin(tilt),depth=y*Math.sin(tilt)+zz*Math.cos(tilt);const s=3.8/(3.8-depth);return [w/2+xx*r*s+px*12,h/2+yy*r*s+py*10,depth,s]}
  function draw(animate){if(!ctx||!w||!h)return;ctx.clearRect(0,0,w,h);const r=Math.min(w,h)*.36;if(animate){angle+=.005;px+=(targetX-px)*.06;py+=(targetY-py)*.06}
    const glow=ctx.createRadialGradient(w/2,h/2,r*.25,w/2,h/2,r*1.6);glow.addColorStop(0,'rgba(216,96,63,.07)');glow.addColorStop(1,'rgba(216,96,63,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    for(let ring=0;ring<3;ring++){ctx.beginPath();for(let j=0;j<=120;j++){const a=j/120*Math.PI*2,rr=1.16+ring*.13;let x=Math.cos(a)*rr,y=Math.sin(a)*rr,z=0;const b=.48+ring*.73;[y,z]=[y*Math.cos(b),y*Math.sin(b)];const q=project(x,y,z,angle+ring*.65,r);j?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])}ctx.strokeStyle=['rgba(244,146,108,.32)','rgba(236,189,139,.19)','rgba(124,184,185,.2)'][ring];ctx.lineWidth=1;ctx.stroke()}
    const projected=points.map(v=>project(...v,angle,r)).sort((a,b)=>a[2]-b[2]);for(const q of projected){ctx.beginPath();ctx.arc(q[0],q[1],Math.max(.5,1.1*q[3]),0,Math.PI*2);ctx.fillStyle='rgba(246,154,116,'+(.13+(q[2]+1)*.25)+')';ctx.fill()}
    for(let k=0;k<4;k++){const a=angle*(1+k*.11)+k*1.9;const q=project(Math.cos(a)*1.24,Math.sin(a)*.8,Math.sin(a)*.72,angle*.5,r);ctx.beginPath();ctx.arc(q[0],q[1],2.7,0,Math.PI*2);ctx.fillStyle='#ffb998';ctx.shadowColor='#ef9568';ctx.shadowBlur=10;ctx.fill();ctx.shadowBlur=0}
  }
  function loop(){frame=0;if(paused||!visible||document.hidden)return;draw(true);frame=requestAnimationFrame(loop)}
  function restart(){if(frame)cancelAnimationFrame(frame);frame=0;draw(false);if(!paused&&visible&&!document.hidden&&ctx)frame=requestAnimationFrame(loop)}
  function setPaused(value){paused=value;root.classList.toggle('motion-paused',paused);if(toggle){toggle.textContent=paused?'Motion: off':'Motion: on';toggle.setAttribute('aria-pressed',String(!paused));}if(paused){targetX=targetY=px=py=0;stage?.style.setProperty('--tx','0deg');stage?.style.setProperty('--ty','0deg')}restart()}
  toggle?.addEventListener('click',()=>setPaused(!paused));mq.addEventListener?.('change',e=>setPaused(e.matches));
  if(stage&&canvas&&ctx){if('ResizeObserver' in window)new ResizeObserver(resize).observe(stage);else window.addEventListener('resize',resize);resize();if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;restart()}).observe(stage)}
  document.addEventListener('visibilitychange',restart);setPaused(paused);
  stage?.addEventListener('pointermove',e=>{if(paused||e.pointerType==='touch')return;const b=stage.getBoundingClientRect();targetX=(e.clientX-b.left)/b.width*2-1;targetY=(e.clientY-b.top)/b.height*2-1;stage.style.setProperty('--tx',(-targetY*7)+'deg');stage.style.setProperty('--ty',(targetX*9)+'deg')});
  stage?.addEventListener('pointerleave',()=>{targetX=targetY=0;stage.style.setProperty('--tx','0deg');stage.style.setProperty('--ty','0deg')});
  document.querySelectorAll('.project-card,.motion-feature').forEach(card=>{card.addEventListener('pointermove',e=>{if(paused||e.pointerType==='touch')return;const b=card.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;card.style.setProperty('--mx',(x*100)+'%');card.style.setProperty('--my',(y*100)+'%');card.style.setProperty('--rx',((.5-y)*5)+'deg');card.style.setProperty('--ry',((x-.5)*5)+'deg')});card.addEventListener('pointerleave',()=>{card.style.setProperty('--rx','0deg');card.style.setProperty('--ry','0deg')})});
  if('IntersectionObserver' in window){const links=[...document.querySelectorAll('.nav a[href^="#"]')];const sections=[...document.querySelectorAll('main section[id]')];const active=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){links.forEach(a=>{if(a.hash==='#'+e.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}},{rootMargin:'-20% 0px -55% 0px'});sections.forEach(s=>active.observe(s))}
})();
