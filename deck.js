'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const slides=all('main > section'), modal=$('dialog'), count=slides.length;
const two=n=>String(n).padStart(2,'0');
let page=-1, still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function phase(id){
  all('[data-phase]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.phase===id));
  all('.job').forEach(row=>row.classList.toggle('dim',!!id&&!row.dataset.overlap.includes(id)));
}
all('[data-phase]').forEach(b=>b.onclick=()=>phase(b.getAttribute('aria-pressed')==='true'?null:b.dataset.phase));
slides.forEach((s,i)=>{
  const title=two(i+1)+' '+s.dataset.label;
  for(const root of [$('#rail'),$('#toc')]){
    const b=document.createElement('button');
    b.dataset.go=i; b.title=title; b.setAttribute('aria-label',title);
    if(root.id==='toc')b.innerHTML='<b>'+two(i+1)+'</b>'+s.dataset.label;
    root.appendChild(b);
  }
});
function go(n,save=true){
  if(n<0||n>=count)return;
  modal.close();
  if(page===n)return;
  const old=page;
  page=n;
  if(save)history.replaceState(null,'',location.href.split('#')[0]+(n?'#'+(n+1):''));
  $('#deck').dataset.page=n;
  slides.forEach((s,i)=>{s.inert=n!==i;});
  all('nav button').forEach(b=>{
    const active=b.closest('.chapters')&&n===3?2:n;
    if(+b.dataset.go===active)b.setAttribute('aria-current','page');
    else b.removeAttribute('aria-current');
    b.classList.toggle('seen',Number(b.dataset.go)<n);
  });
  $('#back').disabled=n===0;
  $('#now').textContent=two(n+1);
  $('#next use').setAttribute('href',n===count-1?'#reset':'#down');
  $('#next').title=n===count-1?'처음으로':'다음 장 (↓)';
  $('#next').setAttribute('aria-label',n===count-1?'처음으로':'다음 장');
  $('#live').textContent=(n+1)+' / '+count+' '+slides[n].dataset.label;
  if(n===4)phase(null);
  present(old,n);
}
const fromURL=()=>go(Math.max(0,Math.min(count-1,(parseInt(location.hash.slice(1),10)||1)-1)),false);
window.addEventListener('hashchange',fromURL);
all('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go));
$('#next').onclick=()=>go((page+1)%count);
$('#back').onclick=()=>go(page-1);
$('#contents').onclick=()=>modal.showModal();
$('#dismiss').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
async function full(){
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{$('#full').hidden=true;}
}
if(!document.fullscreenEnabled)$('#full').style.display='none';
$('#full').onclick=full;
document.onfullscreenchange=()=>{
  const on=!!document.fullscreenElement;
  $('#full use').setAttribute('href',on?'#shrink':'#expand');
  $('#full').setAttribute('aria-label',on?'전체 화면 종료':'전체 화면');
  $('#full').title=$('#full').getAttribute('aria-label')+' (F)';
};
function motion(){
  document.body.classList.toggle('still',still);
  const label=still?'애니메이션 재생':'애니메이션 일시 정지';
  $('#motion use').setAttribute('href',still?'#play':'#pause');
  $('#motion').title=label+' (M)';
  $('#motion').setAttribute('aria-label',label);
}
$('#motion').onclick=()=>{still=!still;motion();settle();motionChanged()};
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const k=e.key.toLowerCase();
  if(k==='c'){modal.open?modal.close():modal.showModal();return}
  if(modal.open)return;
  if(k===' '&&e.target.matches('button:focus-visible')&&!e.target.closest('.arrows'))return;
  if(['arrowright','arrowdown','pagedown',' ','arrowleft','arrowup','pageup','home','end'].includes(k)){
    e.preventDefault();
    document.activeElement.blur();
    if(k==='home')go(0);else if(k==='end')go(count-1);
    else go(page+(['arrowleft','arrowup','pageup'].includes(k)?-1:1));
  }
  if(k==='r'&&page===5&&!e.repeat)toggleRun();
  if(k==='f'&&!e.repeat)full();
  if(k==='m'&&!e.repeat)$('#motion').click();
});
let touch;
document.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
document.addEventListener('touchend',e=>{
  if(!touch||modal.open)return;
  const t=e.changedTouches[0],dx=t.clientX-touch.clientX,dy=t.clientY-touch.clientY;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)go(page-Math.sign(dx));
  touch=null;
},{passive:true});
