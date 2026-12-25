(()=>{
const deck=document.querySelector('.journey');
if(deck&&deck.closest('.mentor'))mentorStory(deck);
else if(deck){
 const buttons=[...deck.querySelectorAll('button')], cards=deck.querySelectorAll('.scene');
 deck.querySelector('.journey-frame').setAttribute('aria-live','polite');
 buttons.forEach((btn,i)=>btn.onclick=()=>{
   buttons.forEach((b,j)=>{b.setAttribute('aria-pressed',i===j);cards[j].hidden=i!==j});
 });
}
function mentorStory(deck){
 const frame=deck.querySelector('.journey-frame');
 const cards=[...frame.querySelectorAll('.scene')];
 const choices=[...deck.querySelectorAll('.journey-steps button')];
 const dialog=deck.closest('dialog');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const duration=5200;
 let current=0,playing=!reduce.matches&&!dialog,inView=false,clock,zoom;
 const bar=document.createElement('div');
 bar.className='story-controls';
 bar.innerHTML='<button type="button" class="story-toggle"></button><div class="story-track" aria-hidden="true">'+cards.map(()=>'<i><b></b></i>').join('')+'</div><button type="button" class="story-arrow" aria-label="前の回へ">←</button><button type="button" class="story-arrow" aria-label="次の回へ">→</button>';
 const display=document.createElement('div');display.className='story-display';
 frame.before(display);display.append(frame,bar);
 const [toggle,prev,next]=bar.querySelectorAll('button');
 const marks=bar.querySelectorAll('b');
 deck.classList.add('story');
 frame.setAttribute('aria-atomic','true');
 cards.forEach((card,i)=>{
   const photo=card.querySelector('img');
   const wrap=document.createElement('figure');
   photo.before(wrap);wrap.append(photo);photo.draggable=false;
   if(choices[i]){
     const thumb=document.createElement('img');
     thumb.loading='lazy';thumb.alt='';thumb.src=photo.src;
     choices[i].prepend(thumb);
     choices[i].onclick=()=>select(i);
   }
 });
 function sync(){
   const run=playing&&inView&&!document.hidden&&(!dialog||dialog.open);
   frame.setAttribute('aria-live',playing?'off':'polite');
   deck.classList.toggle('is-playing',run);
   toggle.dataset.playing=String(playing);
   toggle.textContent=playing?'一時停止':current===cards.length-1&&(!clock||clock.playState==='finished')?'最初から':'再生';
   if(!clock&&playing){
     const step=current;
     clock=marks[step].animate([{transform:reduce.matches?'scaleX(1)':'scaleX(0)'},{transform:'scaleX(1)'}],{duration,fill:'both'});
     clock.onfinish=()=>{
       if(!playing||step!==current)return;
       if(step===cards.length-1){playing=false;sync();return}
       show(step+1,1);
     };
     if(!reduce.matches)zoom=cards[step].querySelector('img').animate(
       [{transform:'scale(1)'},{transform:'scale(1.085)'}],{duration,fill:'both',easing:'ease-out'});
   }
   for(const animation of [clock,zoom])if(animation&&animation.playState!=='finished')run?animation.play():animation.pause();
 }
 function celebrate(card){
   const burst=document.createElement('span');burst.className='story-flakes';burst.setAttribute('aria-hidden','true');
   card.append(burst);
   for(let i=0;i<20;i++){
     const bit=document.createElement('i');burst.append(bit);
     const x=(i%2?1:-1)*(28+(i*19)%147),y=32+((i*37)%109);
     bit.style.background=['#e97e3c','#efbf43','#238466','#80bba3'][i%4];
     bit.animate([{transform:'scale(.35)',opacity:0},{transform:'translate('+x*.58+'px,-'+y+'px) rotate('+(i*43)+'deg)',opacity:1,offset:.38},{transform:'translate('+x+'px,95px) rotate('+(i*85)+'deg)',opacity:0}],{duration:900+(i%4)*90,delay:i*8,easing:'ease-out',fill:'both'});
   }
   setTimeout(()=>burst.remove(),1450);
 }
 function show(index,direction){
   const old=cards[current],card=cards[index];
   const dir=direction||Math.sign(index-current)||1;
   clock?.cancel();zoom?.cancel();clock=zoom=null;
   current=index;
   cards.forEach((c,i)=>{
     c.hidden=i!==index;
     choices[i]?.setAttribute('aria-pressed',String(i===index));
     marks[i].style.transform=i<=index?'scaleX(1)':'scaleX(0)';
   });
   const wrap=card.querySelector('figure');
   wrap.querySelector('.old-shot')?.remove();
   if(!reduce.matches&&card!==old&&(!dialog||inView)){
     const cover=document.createElement('span');
     cover.className='old-shot';
     cover.style.backgroundImage='url("'+old.querySelector('img').src+'")';wrap.append(cover);
     const anim=cover.animate([{clipPath:'inset(0 0 0 0)'},{clipPath:dir>0?'inset(0 100% 0 0)':'inset(0 0 0 100%)'}],{duration:570,easing:'cubic-bezier(.65,0,.2,1)',fill:'both'});
     anim.onfinish=()=>cover.remove();
     if(index===cards.length-1)celebrate(card);
   }
   sync();
 }
 function select(i,dir){
   playing=false;show((i+cards.length)%cards.length,dir);
 }
 prev.onclick=()=>select(current-1,-1);next.onclick=()=>select(current+1,1);
 toggle.onclick=()=>{
   playing=!playing;
   if(playing&&current===cards.length-1&&(!clock||clock.playState==='finished'))show(0,1);
   else sync();
 };
 (dialog||deck).addEventListener('keydown',event=>{
   const dir=event.key==='ArrowLeft'?-1:event.key==='ArrowRight'?1:0;
   if(!dir)return;
   event.preventDefault();select(current+dir,dir);
   if(choices.includes(event.target))choices[current].focus({preventScroll:true});
 });
 let start;
 frame.addEventListener('pointerdown',e=>{
   if(e.isPrimary&&e.button===0){start={x:e.clientX,y:e.clientY};frame.setPointerCapture(e.pointerId)}
 });
 frame.addEventListener('pointercancel',()=>start=null);
 frame.addEventListener('pointerup',e=>{
   if(!start||!e.isPrimary)return;
   const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;
   if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.5){
     const dir=dx<0?1:-1;select(current+dir,dir);
   }
 });
 reduce.addEventListener('change',()=>{if(reduce.matches){playing=false;show(current)}});
 document.addEventListener('visibilitychange',sync);
 const observer=new IntersectionObserver(([entry])=>{
   inView=entry.intersectionRatio>=.52;
   if(inView)deck.classList.add('arrived');
   sync();
 },{threshold:[0,.52]});
 observer.observe(frame);
 if(dialog){
   dialog.querySelector('.story-close').onclick=()=>dialog.close();
   dialog.addEventListener('close',()=>{playing=false;sync()});
   dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
   document.querySelectorAll('[data-start]').forEach(btn=>btn.onclick=()=>{
     dialog.showModal();playing=btn.hasAttribute('data-auto');
     show(Number(btn.dataset.start));
   });
 }
 show(0);
}
function openSection(){
 const target=document.getElementById(location.hash.slice(1));
 if(!target)return;
 const details=target.closest('details')||target.querySelector(':scope>.deep-dive');
 if(details){details.open=true;target.scrollIntoView({block:'start'})}
}
window.addEventListener('hashchange',openSection);
if(location.hash)openSection();
document.querySelectorAll('.syllabus').forEach(e=>e.addEventListener('toggle',()=>{
 const s=e.querySelector('summary');
 s.textContent=s.textContent.replace(/開く|閉じる/,e.open?'閉じる':'開く');
}));
})();


