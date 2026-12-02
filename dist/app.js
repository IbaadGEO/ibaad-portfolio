import {palette,makeKeys,frontIds,facing} from './content.js';
const $=id=>document.getElementById(id);
const scene=$('explore'),ball=$('ball'),keys=makeKeys(),byId=new Map(keys.map(key=>[key.id,key]));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const paths={
  gear:'M10 3h4l.7 3 2 .9 2.8-.9 2 3.5-2.1 2.1v2.8l2.1 2.1-2 3.5-2.8-.9-2 .9-.7 3h-4l-.7-3-2-.9-2.8.9-2-3.5 2.1-2.1v-2.8L2.5 9.5l2-3.5 2.8.9 2-.9L10 3 M15.5 13a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
  field:'M4 20 9 5l5 9 3-5 5 11H4 M9 5l2 4-3 1',
  hand:'M8 12V6a2 2 0 0 1 4 0v5-7a2 2 0 0 1 4 0v8-5a2 2 0 0 1 4 0v8c0 4-3 7-7 7h-1c-2 0-4-1-5-3l-4-6a2 2 0 0 1 3-2l2 2',
  cube:'m12 2 9 5v10l-9 5-9-5V7l9-5 M3 7l9 5 9-5 M12 12v10',
  pen:'m12 3 8 8-5 9-11 1 1-11 7-7 M4 21l7-7 M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6',
  bolt:'m13 2-9 12h7l-1 8 10-13h-7l1-7',
  shield:'m12 2 9 4v7c0 5-9 9-9 9s-9-4-9-9V6l9-4 M8 12l3 3 5-6',
  folder:'M3 6h7l2 3h9v11H3V6',
  heart:'M12 21S2 15 2 8a5 5 0 0 1 10-1A5 5 0 0 1 22 8c0 7-10 13-10 13',
  compass:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M16 8l-3 5-5 3 3-5 5-3'
};
const icon=legend=>`<svg viewBox="0 0 26 26" aria-hidden="true"><path d="${paths[legend]||paths.cube}"/></svg>`;
function shade(hex,factor){return '#'+hex.slice(1).match(/../g).map(n=>Math.round(parseInt(n,16)*factor).toString(16).padStart(2,'0')).join('');}
let x=-12,y=0,velocityX=0,velocityY=0,selected=null,hovered=null,pointer=null,animation=null,lastInteraction=0,lastTime=0,keyboardIndex=0,radius=190;
function legendMarkup(key){return key.icon?icon(key.legend):`<span class="legend"></span>`;}
for(const key of keys){
  const anchor=document.createElement('div');anchor.className='key-anchor';
  const button=document.createElement('button');button.className='key'+(key.glass?' glass':'');button.tabIndex=-1;button.type='button';button.setAttribute('aria-label',`${key.legend.length===1?key.legend+': ':''}${key.title}`);button.setAttribute('aria-pressed','false');
  const [color,legend]=palette[key.color];anchor.style.setProperty('--color',color);anchor.style.setProperty('--bottom',shade(color,.91));anchor.style.setProperty('--side',shade(color,.64));anchor.style.setProperty('--legend',legend);
  button.innerHTML=`<span class="face top ${!key.icon&&key.legend.length>1?'small-label':''}">${legendMarkup(key)}</span><span class="face side side-n"></span><span class="face side side-e"></span><span class="face side side-s"></span><span class="face side side-w"></span>`;
  if(!key.icon)button.querySelector('.legend').textContent=key.legend;
  anchor.append(button);ball.append(anchor);Object.assign(key,{anchor,button});
  button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!pointer&&!animation){hovered=key;show(key);paintActive();}});
  button.addEventListener('pointerleave',()=>{if(hovered===key){hovered=null;show(selected||byId.get('projects'));paintActive();lastInteraction=performance.now();}});
  button.addEventListener('click',e=>{if(e.detail===0)focusKey(key.id);});
}
function resize(){
  const rect=scene.getBoundingClientRect();radius=Math.min(rect.width,rect.height)*(rect.width<400?.38:.34);
  scene.style.setProperty('--radius',`${radius}px`);scene.style.setProperty('--size',`${radius*.36}px`);scene.style.setProperty('--depth',`${radius*.2}px`);
  keys.forEach(key=>key.anchor.style.transform=`rotateY(${key.lon}deg) rotateX(${key.lat}deg) translateZ(${radius+key.depth}px) rotateZ(${key.twist}deg)`);
}
new ResizeObserver(resize).observe(scene);
function show(key){
  const mini=$('mini-key'),[color,legend]=palette[key.color];
  mini.style.setProperty('--mini',color);mini.style.setProperty('--mini-bottom',shade(color,.91));mini.style.setProperty('--mini-side',shade(color,.64));mini.style.setProperty('--mini-legend',legend);mini.classList.toggle('small',key.legend.length>1&&!key.icon);
  if(key.icon)mini.innerHTML=icon(key.legend);else mini.textContent=key.legend;
  $('detail-kicker').textContent=key.kicker;$('detail-title').textContent=key.title;$('detail-text').textContent=key.text;
  $('detail-links').replaceChildren(...(key.links||[]).map(([label,url])=>{const link=document.createElement('a');link.textContent=label;link.href=url;if(url.startsWith('https:')){link.target='_blank';link.rel='noopener noreferrer';}return link;}));
}
function paintActive(){
  keys.forEach(key=>{key.button.classList.toggle('is-active',key===(hovered||selected));key.button.setAttribute('aria-pressed',String(key===selected));});
  document.querySelectorAll('.tags [data-target]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.target===selected?.id)));
  document.querySelectorAll('nav [data-target]').forEach(button=>button.setAttribute('aria-current',String(button.dataset.target===selected?.id)));
}
function select(key){selected=key;hovered=null;show(key);paintActive();$('announcement').textContent=`${key.kicker}. ${key.title}. ${key.text}`;}
function shortestAngle(target,current){return current+((target-current+540)%360+360)%360-180;}
function focusKey(id){
  const key=byId.get(id);if(!key)return;
  hovered=null;velocityX=velocityY=0;lastInteraction=performance.now();
  if(motion.matches){x=-key.lat;y=-key.lon;animation=null;select(key);render();return;}
  animation={start:performance.now(),fromX:x,fromY:y,toX:-key.lat,toY:shortestAngle(-key.lon,y),key};
  selected=null;show(key);paintActive();
}
function reset(){
  selected=hovered=null;velocityX=velocityY=0;lastInteraction=performance.now();show(byId.get('projects'));paintActive();
  if(motion.matches){x=-12;y=0;animation=null;render();}
  else animation={start:performance.now(),fromX:x,fromY:y,toX:-12,toY:shortestAngle(0,y),key:null};
  $('announcement').textContent='Portfolio reset. P, Projects.';
}
document.querySelectorAll('[data-target]').forEach(button=>button.addEventListener('click',()=>focusKey(button.dataset.target)));
$('reset').addEventListener('click',reset);
document.querySelector('.brand').addEventListener('click',e=>{e.preventDefault();reset();});
scene.addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();keyboardIndex=(keyboardIndex+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+frontIds.length)%frontIds.length;focusKey(frontIds[keyboardIndex]);
  }else if(e.key==='Enter'||e.key===' '){e.preventDefault();focusKey(frontIds[keyboardIndex]);}else if(e.key==='Escape'){e.preventDefault();reset();}
});
scene.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  const key=keys.find(k=>k.button===e.target.closest('.key'));
  pointer={id:e.pointerId,startX:e.clientX,startY:e.clientY,lastX:e.clientX,lastY:e.clientY,last:performance.now(),moved:false,key};
  animation=null;hovered=null;velocityX=velocityY=0;lastInteraction=performance.now();scene.setPointerCapture(e.pointerId);scene.focus({preventScroll:true});
});
scene.addEventListener('pointermove',e=>{
  if(!pointer||e.pointerId!==pointer.id)return;
  const dx=e.clientX-pointer.lastX,dy=e.clientY-pointer.lastY,now=performance.now();
  // A horizontal gesture spins the ball; a vertical touch can still scroll the page.
  if(!pointer.moved&&Math.hypot(e.clientX-pointer.startX,e.clientY-pointer.startY)>6){pointer.moved=true;selected=null;scene.classList.add('dragging');paintActive();}
  if(pointer.moved){const scale=16/Math.max(8,now-pointer.last);y+=dx*.35;x=Math.max(-55,Math.min(55,x-dy*.3));velocityY=dx*.35*scale;velocityX=-dy*.3*scale;}
  Object.assign(pointer,{lastX:e.clientX,lastY:e.clientY,last:now});lastInteraction=now;
});
function release(e){
  if(!pointer||e.pointerId!==pointer.id)return;
  const p=pointer;pointer=null;scene.classList.remove('dragging');lastInteraction=performance.now();
  if(scene.hasPointerCapture(e.pointerId))scene.releasePointerCapture(e.pointerId);
  if(e.type==='pointerup'&&!p.moved&&p.key)select(p.key);
  if(e.type==='pointercancel')velocityX=velocityY=0;
}
scene.addEventListener('pointerup',release);scene.addEventListener('pointercancel',release);scene.addEventListener('lostpointercapture',release);
function render(){
  ball.style.transform=`rotateX(${x}deg) rotateY(${y}deg)`;
  keys.forEach(key=>{const light=facing(key.lat,key.lon,x,y);key.anchor.style.setProperty('--shade',String(Math.max(0,(1-light)*.35)));key.button.style.pointerEvents=light>.12?'auto':'none';key.button.setAttribute('aria-hidden',String(light<=.12));});
}
function tick(now){
  const dt=Math.min(2.5,(now-(lastTime||now))/16.667);lastTime=now;
  if(animation){const t=Math.min(1,(now-animation.start)/900),ease=1-Math.pow(1-t,3);x=animation.fromX+(animation.toX-animation.fromX)*ease;y=animation.fromY+(animation.toY-animation.fromY)*ease;if(t===1){const key=animation.key;animation=null;if(key)select(key);}}
  else if(!pointer&&!hovered&&!selected){
    if(!motion.matches){
      x=Math.max(-55,Math.min(55,x+velocityX*dt));y+=velocityY*dt;velocityX*=Math.pow(.94,dt);velocityY*=Math.pow(.94,dt);
      if(now-lastInteraction>3500){const target=Math.sin(now*.00028)*18;y+=(shortestAngle(target,y)-y)*Math.min(1,.025*dt);x+=(-12-x)*Math.min(1,.025*dt);}
    }
  }
  render();if(!document.hidden)requestAnimationFrame(tick);
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){lastTime=0;requestAnimationFrame(tick);}});
motion.addEventListener('change',()=>{animation=null;velocityX=velocityY=0;if(motion.matches&&!selected){x=-12;y=0;}render();});
show(byId.get('projects'));resize();render();requestAnimationFrame(tick);
