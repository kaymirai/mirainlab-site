(()=>{const $=s=>document.querySelector(s);
// The image itself is a native range control. Manual input always wins.
const photo=$('.photo'), slider=photo.querySelector('input'), replay=$('#replay');
const options=document.querySelectorAll('.switch button');
const [drawing,shirt]=photo.querySelectorAll('img');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let current=100, frame=0, observer, ready=false, automatic=true;
function paint(value){
  current=value;
  photo.style.setProperty('--print',value+'%');
  photo.classList.toggle('partial',value>0 && value<100);
  slider.value=Math.round(value);
  slider.setAttribute('aria-valuetext',value===0?'ラフ':value===100?'完成例':'完成例 '+slider.value+'%');
  options[0].setAttribute('aria-pressed',value===0);
  options[1].setAttribute('aria-pressed',value===100);
  drawing.setAttribute('aria-hidden',value===100);
  shirt.setAttribute('aria-hidden',value===0);
}
function stop(){
  automatic=false;
  observer?.disconnect();
  cancelAnimationFrame(frame);
  photo.classList.remove('playing');
}
function move(to,duration,hold=0){
  stop();
  if(!ready || reduced.matches || current===to){paint(to);return}
  const start=performance.now()+hold, from=current;
  photo.classList.add('playing');
  function tick(now){
    if(now>=start){
      const t=Math.min(1,(now-start)/duration);
      if(t===1){paint(to);stop();return}
      paint(from+(to-from)*t*t*(3-2*t));
    }
    frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
}
function play(){
  stop();
  paint(0);
  move(100,1550,800);
}
// On a touch screen, wait for horizontal intent before taking over a gesture.
let touch=null;
function scrub(event){
  const rect=photo.getBoundingClientRect();
  stop();
  paint(Math.max(0,Math.min(100,Math.round(100*(event.clientX-rect.left)/rect.width))));
}
photo.onpointerdown=event=>{
  if(event.target===slider || slider.disabled || !event.isPrimary)return;
  touch={id:event.pointerId,x:event.clientX,y:event.clientY,drag:false};
  photo.setPointerCapture(event.pointerId);
};
photo.onpointermove=event=>{
  if(touch?.id!==event.pointerId)return;
  const dx=Math.abs(event.clientX-touch.x),dy=Math.abs(event.clientY-touch.y);
  if(!touch.drag){
    if(Math.max(dx,dy)<8)return;
    if(dy>dx){touch=null;return}
    touch.drag=true;
  }
  scrub(event);
};
photo.onpointerup=event=>{
  if(touch?.id===event.pointerId){scrub(event);touch=null}
};
photo.onpointercancel=()=>{touch=null};
slider.onpointerdown=stop;
slider.onkeydown=e=>{if(e.key!=='Tab')stop()};
slider.oninput=()=>{stop();paint(Number(slider.value))};
options.forEach((button,i)=>button.onclick=()=>move(i*100,520));
replay.onclick=play;
reduced.addEventListener('change',()=>{
  replay.hidden=reduced.matches || !ready;
  if(reduced.matches){stop();paint(100)}
});
const intro=!reduced.matches && 'IntersectionObserver' in window;
if(intro){
  paint(0);
  observer=new IntersectionObserver(([entry])=>{
    if(automatic && entry.isIntersecting && entry.intersectionRatio>=.38)play();
  },{threshold:.38});
}
Promise.all([drawing.decode(),shirt.decode()]).then(()=>{
  ready=true;
  replay.hidden=reduced.matches;
  if(automatic && intro && !reduced.matches && current===0)observer.observe(photo);
}).catch(()=>{
  stop();
  paint(shirt.naturalWidth?100:0);
  slider.disabled=true;
  options.forEach((button,i)=>button.disabled=!photo.querySelectorAll('img')[i].naturalWidth);
});

})();