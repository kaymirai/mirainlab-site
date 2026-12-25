(()=>{
const root=document.documentElement, $=sel=>document.querySelector(sel), all=sel=>[...document.querySelectorAll(sel)];
const toggle=$('#toggle'), nav=$('#menu'), theme=$('#theme');
function color(dark){
  root.classList.toggle('dark',dark);
  root.dataset.theme=dark?'dark':'light';
  theme.setAttribute('aria-pressed',dark);
}
try{color(localStorage.getItem('mirainlab-theme')==='dark')}catch{color(false)}
theme.onclick=()=>{color(!root.classList.contains('dark'));try{localStorage.setItem('mirainlab-theme',root.dataset.theme)}catch{}};
function menu(open){
  nav.classList.toggle('open',open);toggle.setAttribute('aria-expanded',open);
  if(open)nav.querySelector('a').focus({preventScroll:true});
}
toggle.onclick=()=>menu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!toggle.contains(e.target))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);toggle.focus()}});
document.addEventListener('focusin',e=>{if(!e.target.closest('.mast'))menu(false)});
if(window.lucide)window.lucide.createIcons();
if($('.viewer')){
  const viewer=$('.viewer');
  all('.zoom').forEach(button=>button.onclick=()=>{
    const img=button.parentElement.querySelector('img');
    viewer.querySelector('img').src=img.src;viewer.querySelector('img').alt=img.alt;
    viewer.showModal();
  });
  viewer.onclick=e=>{if(e.target.localName!=='img')viewer.close()};
}
if($('#query')){
 const search=$('#query'), list=all('.faq-list details');
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s/g,'');
 search.oninput=()=>{
   const term=norm(search.value);
   let found=0;
   list.forEach(d=>{d.hidden=!norm(d.textContent).includes(term);if(!d.hidden)found++});
   $('.find output').textContent=found?found+'件の質問':'該当する質問がありません。別の言葉をお試しください。';
 };search.oninput();
}
const animated=all('[data-reveal],.dashboard-panel,.section-head,.flow-section .section-heading,.resource-summary,.process-row');
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches){
 const observer=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){e.target.classList.add('is-visible');observer.unobserve(e.target)}
 },{threshold:0});
 animated.forEach(el=>observer.observe(el));
}else animated.forEach(el=>el.classList.add('is-visible'));
})();
{
  const chapters=[...document.querySelectorAll('.chapters-nav a')];
  if(chapters.length){
    const sections=chapters.map(link=>document.getElementById(link.hash.slice(1)));
    let selected=-2,pending=false;
    function update(){
      pending=false;
      let next=sections.findLastIndex(node=>node.getBoundingClientRect().top<=Math.max(100,innerHeight*.3));
      if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)next=chapters.length-1;
      if(selected===next)return;
      selected=next;
      chapters.forEach((a,i)=>i===next?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
    }
    function schedule(){if(!pending){pending=true;requestAnimationFrame(update)}}
    update(); window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  }
}
{
 const viewer=document.querySelector('.viewer');
 if(viewer){
   const img=viewer.querySelector('img');
   img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','図の表示倍率を切り替える');
   img.onclick=()=>{
     const active=img.classList.toggle('zoomed');
     img.setAttribute('aria-pressed',active);
     viewer.scrollTo({left:active?(viewer.scrollWidth-viewer.clientWidth)/2:0,top:0,behavior:'instant'});
   };
   img.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();img.click()}};
   viewer.onclose=()=>{img.classList.remove('zoomed');img.setAttribute('aria-pressed','false')};
 }
}
