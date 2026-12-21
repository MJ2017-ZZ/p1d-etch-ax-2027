'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const slides=all('section'), modal=$('dialog'), count=slides.length;
const two=n=>String(n).padStart(2,'0');
let page=-1, still=matchMedia('(prefers-reduced-motion: reduce)').matches, frame, started;
const quarters=[
  ['선정 기준','업무 빈도와 건당 시간을 조사해 절감 효과가 큰 과제부터 선정합니다.'],
  ['검증 기준','같은 업무를 수작업과 자동화로 처리해 결과와 소요 시간을 비교합니다.'],
  ['적용 기준','담당자가 예외 상황을 확인한 뒤 분임조별로 적용 범위를 넓힙니다.'],
  ['점검 기준','선정 과제 중 완료한 비율을 집계하고, 남은 과제의 원인과 후속 일정을 정합니다.']
];
function quarter(i){
  all('.road button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  $('.detail b').textContent=quarters[i][0];
  $('.detail p').textContent=quarters[i][1];
  if(!still) $('.detail').animate([{opacity:.35,transform:'translateX(-8px)'},{opacity:1,transform:'none'}],{duration:320});
}
all('.road button').forEach((b,i)=>b.onclick=()=>quarter(i));
function metric(i){
  const [title,auto,total,unit,labels,formula]=i?
    ['공수 자동화율',40,100,'시간',['자동','수작업'],'자동화 공수 ÷ 전체 업무 공수 × 100']:
    ['선정 과제 완료율',6,10,'건',['완료','미완료'],'자동화 완료 과제 수 ÷ 선정 과제 수 × 100'];
  all('.tabs button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  $('#mTitle').textContent=title;
  $('#rate').textContent=Math.round(100*auto/total)+'%';
  $('#blocks').innerHTML=Array.from({length:10},(_,k)=>'<i class="'+(k<10*auto/total?'lit':'')+'" style="animation-delay:'+k*54+'ms"></i>').join('');
  all('.legend span').forEach((s,k)=>s.textContent=labels[k]+' '+(k?total-auto:auto)+unit);
  $('#formula').textContent=formula;
}
all('.tabs button').forEach((b,i)=>b.onclick=()=>metric(i));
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
  page=n;
  if(save)history.replaceState(null,'',location.href.split('#')[0]+(n?'#'+(n+1):''));
  $('#deck').dataset.page=n;
  slides.forEach((s,i)=>{s.hidden=n!==i;});
  all('nav button').forEach(b=>{
    b.toggleAttribute('aria-current',Number(b.dataset.go)===n);
    if(b.hasAttribute('aria-current'))b.setAttribute('aria-current','page');
    b.classList.toggle('seen',Number(b.dataset.go)<n);
  });
  $('#back').disabled=n===0;
  $('#now').textContent=two(n+1);
  $('#next use').setAttribute('href',n===count-1?'#reset':'#arr');
  $('#next').title=n===count-1?'처음으로':'다음 장 (→)';
  $('#next').setAttribute('aria-label',n===count-1?'처음으로':'다음 장');
  $('#live').textContent=(n+1)+' / '+count+' '+slides[n].dataset.label;
  if(n===4)quarter(0);
  if(n===5)metric(0);
  play();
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
  $('#motion').title=label+' (M)';
  $('#motion').setAttribute('aria-label',label);
}
$('#motion').onclick=()=>{still=!still;motion();play()};
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const k=e.key.toLowerCase();
  if(k==='c'){modal.open?modal.close():modal.showModal();return}
  if(modal.open)return;
  if(k===' '&&e.target.matches('dialog button'))return;
  if(['arrowright','arrowdown','pagedown',' ','arrowleft','arrowup','pageup','home','end'].includes(k)){
    e.preventDefault();
    document.activeElement.blur();
    if(k==='home')go(0);else if(k==='end')go(count-1);
    else go(page+(['arrowleft','arrowup','pageup'].includes(k)?-1:1));
  }
  if(k==='f')full();
  if(k==='m')$('#motion').click();
});
let touch;
document.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
document.addEventListener('touchend',e=>{
  if(!touch||modal.open)return;
  const t=e.changedTouches[0],dx=t.clientX-touch.clientX,dy=t.clientY-touch.clientY;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)go(page-Math.sign(dx));
  touch=null;
},{passive:true});

// Cover light trails, in the coordinate system of the wafer artwork.
const orbit=$('#orbit'), pen=orbit.getContext('2d');
orbit.width=1672;orbit.height=941;
const tau=Math.PI*2;
const dust=Array.from({length:145},()=>[Math.random()*1580+70,Math.random()*900,Math.random()*2+.35,Math.random()*tau]);
function light(x,y,r,color){
  const g=pen.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'white');g.addColorStop(.12,color);g.addColorStop(1,'transparent');
  pen.fillStyle=g;pen.fillRect(x-r,y-r,2*r,2*r);
}
function sky(t){
  pen.clearRect(0,0,1672,941);pen.globalCompositeOperation='lighter';
  for(const [x,y,r,p] of dust){
    pen.globalAlpha=(.55+.45*Math.sin(t*1.6+p))*Math.min(x/830,1);
    light(x+Math.sin(t*.45+p)*20,y+Math.cos(t*.36+p)*27,r*2.4,'#89bfff');
  }
  pen.globalAlpha=.62+.25*Math.cos(t*2.4);light(1452,90,68,'#5bbfff');
  pen.globalAlpha=.65;
  const paths=[
    [485,769,806,881,1510,739,1695,437],
    [702,478,704,211,1246,4,1652,126],
    [135,783,663,704,748,329,1225,107]
  ];
  paths.forEach(([x0,y0,x1,y1,x2,y2,x3,y3],j)=>{
    const point=u=>{
      const v=1-u;
      return [v**3*x0+3*v*v*u*x1+3*v*u*u*x2+u**3*x3,v**3*y0+3*v*v*u*y1+3*v*u*u*y2+u**3*y3];
    };
    const k=(t*.17+j*.36)%1;
    if(j===2&&k>.53)return;
    const a=point(k);
    pen.lineWidth=1.5;
    for(let m=0;m<36;m++){
      const z=k-m*.008;if(z<0)break;
      pen.strokeStyle=j===0?'#ab86ff':'#57caff';
      pen.globalAlpha=(1-m/36)*Math.min(1,k*7,(1-k)*9,j===2?(.53-k)*14:1);
      pen.beginPath();pen.moveTo(...point(z));pen.lineTo(...point(z-.008));pen.stroke();
    }
    pen.globalAlpha=Math.min(.88,k*7,(1-k)*9,j===2?(.53-k)*14:1);
    light(...a,16,j===0?'#b497ff':'#63caff');light(...a,6,'white');
  });
  pen.globalAlpha=1;
}
