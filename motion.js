'use strict';
// One spatial position per scene. Only navigation requests move the camera.
const stage=$('#stage'), rotor=$('#rotor'), shadow=$('#shadow');
const lab=$('#lab'), grid=$('.circuits'), products=[$('#approval'),$('#backup')];
const flare=$('#flare'), sweep=$('.shuttle');
const portrait=matchMedia('(max-aspect-ratio:9/10)');
const clamp=x=>Math.min(1,Math.max(0,x));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
const out=t=>1-(1-clamp(t))**3;
const segment=(t,start,end)=>clamp((t-start)/(end-start));
const ctx=$('#array').getContext('2d');
let frame=0, entrance=[], camera=0;
const rays=$('.rays');
for(let i=0;i<27;i++){
  const ray=document.createElement('i');
  ray.style.left=(i*37.4%100)+'%';
  ray.style.animationDelay=-(i*.812%2.8)+'s';
  ray.style.animationDuration=(1.6+i%4*.57)+'s';
  rays.append(ray);
}

// A thin bundle of reflected light connects the objects during camera travel.
const threads=$('#threads'),bundle=$('#bundle');
for(let i=-14;i<=14;i++){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  const y=i*8;
  path.setAttribute('d',`M-210 ${740+y} C 440 ${160-y*1.6} 890 ${750+y*1.6} 1660 ${0-y}`);
  if(i%8===0){
    path.setAttribute('pathLength','100');
    path.classList.add('trace');
  }
  path.style.opacity=i%8===0?1:.45-Math.abs(i)*.022;
  bundle.append(path);
}
function reflection(from,to,t){
  const reverse=to<from;
  const mirror=Math.min(from,to)%2===1;
  const y=(reverse?-1:1)*(1-2*t);
  const show=Math.max(0,1-y*y*1.75);
  const line=(1-y)/2;
  layer(threads,.83*show,`translate3d(0,${y*73}dvh,0) scaleX(${mirror?-1:1})`);
  bundle.style.strokeDashoffset=100-line*210;
}

// Partially frost the array, then light up 60% of its dies along the scan.
const dies=[];
for(let y=0;y<36;y++)for(let x=0;x<36;x++){
  if(Math.hypot(x-17.5,y-17.5)<18.7)dies.push({x:x*32,y:y*32,order:x+.07*y});
}
dies.sort((a,b)=>a.order-b.order);
const jade=ctx.createLinearGradient(0,0,755,920);
jade.addColorStop(0,'#005744a6');jade.addColorStop(.5,'#00f29e9e');jade.addColorStop(1,'#00796eca');
let drawn=-1;
function scan(fraction){
  const lit=Math.round(dies.length*.6*fraction);
  if(drawn===lit)return;
  drawn=lit;
  ctx.clearRect(0,0,1152,1152);
  ctx.fillStyle='#f6fffee8';ctx.fillRect(0,0,1152,1152);
  dies.forEach(({x,y},i)=>{
    if(i<lit){
      ctx.clearRect(x,y,32,32);
      ctx.fillStyle=i>lit-12&&fraction<1?'#c1ffed':jade;
    }else ctx.fillStyle='#a3bfc096';
    ctx.fillRect(x+1.5,y+1.5,29,29);
  });
}
function layer(node,alpha,transform){
  node.hidden=alpha<.001;
  if(!node.hidden){
    node.style.opacity=alpha;
    node.style.transform=transform;
  }
}
function optics(t,intro=1){
  camera=t;
  const shift=clamp(t), dive=clamp(t-1), narrow=portrait.matches;
  const cross=Math.sin(Math.PI*shift);
  const puckX=narrow?50:100-Math.min(100,223*innerHeight/innerWidth)*.274;
  const x=mix(puckX,narrow?50:26.6,shift)+dive*23;
  const y=mix(narrow?68:41.5,narrow?68.2:47.4,shift)-(narrow?4:10)*cross-28*dive;
  const zoom=(narrow?1:mix(.973,.932,shift))+.19*cross+2.2*dive**2+(1-intro)*.25;
  const visible=1-ease(segment(dive,.04,.68));
  layer(lab,1-ease(segment(shift,.05,.91)),`translate3d(0,${-31*shift}vh,0) scale(${1+.34*shift+.04*(1-intro)})`);
  layer(shadow,visible*intro,`translate3d(${x}vw,${(narrow?83:72)+shift*6}dvh,0) scale(${1.06-.29*shift})`);
  layer(stage,visible*intro,`translate3d(${x}vw,${y}dvh,0) scale(${zoom})`);
  if(!stage.hidden){
    const roll=mix(-14,9,shift)+15*dive;
    const tilt=54+7*shift-32*cross-36*dive;
    const spin=-14-61*shift-51*dive-15*(1-intro);
    rotor.style.transform=`rotateZ(${roll}deg) rotateX(${tilt}deg) rotateZ(${spin}deg)`;
    const split=ease(segment(shift,.26,1));
    stage.style.setProperty('--lift',`calc(${split*(narrow?12.8:7.4)} * var(--u))`);
    stage.style.setProperty('--split',split);
  }
  products.forEach((node,i)=>{
    const d=t-(i+2), distance=Math.abs(d);
    const alpha=1-ease(segment(distance,.24,.78));
    layer(node,alpha,`translate3d(0,${-73*d}dvh,0) scale(${1+distance*.44})`);
  });
  const shown=Math.max(1-Math.abs(t-1),clamp(t-3));
  layer(grid,shown,`translate3d(0,${(t%1)*-6}%,0)`);
}
function clearMotion(){
  cancelAnimationFrame(frame);
  entrance.forEach(a=>a.cancel());entrance=[];
}
function move(el,keyframes,duration,delay=0,easing='cubic-bezier(.18,.8,.16,1)'){
  entrance.push(el.animate(keyframes,{duration,delay,easing,fill:'both'}));
}
function resetSlides(){
  slides.forEach((s,i)=>{
    s.hidden=i!==page;
    s.classList.remove('entering');
  });
}
function settle(){
  clearMotion();resetSlides();optics(page);
  $('#deck').classList.remove('travelling');
  threads.hidden=true;
  flare.style.opacity=sweep.style.opacity=0;
  const metric=slides[page].querySelector('[data-value]');
  if(metric)metric.textContent=metric.dataset.value;
  if(page===1)scan(1);
  if(page===5)wires();
}
function present(old,next){
  clearMotion();resetSlides();
  const first=old<0,dir=next<old?-1:1,jump=!first&&Math.abs(next-old)>1;
  const scene=slides[next],metric=scene.querySelector('[data-value]');
  const duration=first?1100:jump?920:Math.min(old,next)===0?1550:1350;
  const waferMove=old+next===1&&!first;
  const delay=first?60:jump?380:duration*(waferMove?.645:.455);
  const startPos=first?next:camera;
  const cut=jump||Math.abs(next-startPos)>1.05;
  showDashboard(next);
  if(still){settle();return}
  if(next===1)scan(0);
  if(!first){
    $('#deck').classList.add('travelling');
    const prev=slides[old];
    prev.hidden=false;
    move(prev,[
      {opacity:1,transform:'translateY(0)',filter:'blur(0)'},
      {opacity:0,transform:`translateY(${-dir*50}dvh)`,filter:'blur(6px)'}
    ],duration*(waferMove?.315:.45),0,'cubic-bezier(.55,0,.65,.48)');
  }
  if(next===4){
    const rows=all('.job i');
    rows.forEach((bar,i)=>move(bar,[{transform:'scaleX(0)',opacity:.3},{transform:'scaleX(1)',opacity:1}],680,delay+310+90*i));
  }
  const elements=scene.querySelectorAll('.rise,.phases button,.gantt,.bu-heading,.wafer-screen,.bu-map');
  elements.forEach((el,i)=>{
    const offset=first?8:32+Math.min(5,i)*4;
    move(el,[
      {opacity:0,transform:`translateY(${dir*offset}dvh)`},
      {opacity:1,transform:'translateY(0)'}
    ],first?800:860,delay+i*74);
  });
  if(next===5)move($('.bu-shell'),[{opacity:0},{opacity:1}],500,delay+40);
  if(metric)metric.textContent='0';
  const compare=scene.querySelector('.compare');
  if(compare)compare.style.setProperty('--delay',delay+235+'ms');
  scene.classList.add('entering');
  const start=performance.now();
  const length=Math.max(duration,delay+1200+(metric||next===4?310:0));
  let landed=false;
  function tick(now){
    const elapsed=Math.max(0,now-start);
    const u=clamp(elapsed/duration), f=ease(ease(u)*.45+u*.55);
    if(!landed){
      if(cut)optics(f<.5?startPos:next);
      else optics(mix(startPos,next,f),first?out(u):1);
      flare.style.opacity=first?0:Math.sin(u*Math.PI)**(cut?6:4)*(cut?1:waferMove?.09:.2);
      if(!first)reflection(old,next,f);
      sweep.style.transform=`translateY(${(1-2*f)*dir*92}%)`;
      sweep.style.opacity=first?0:Math.sin(u*Math.PI)**4*(waferMove?.14:.54);
      if(u>.7)$('#deck').classList.remove('travelling');
      if(u===1){landed=true;if(!first)slides[old].hidden=true}
    }
    if(metric){
      const p=out((elapsed-delay-225)/1170);
      const text=String(Math.round(+metric.dataset.value*p));
      if(metric.textContent!==text)metric.textContent=text;
      if(next===1)scan(p);
    }
    if(elapsed<length)frame=requestAnimationFrame(tick);
    else settle();
  }
  tick(start);
}
window.addEventListener('resize',()=>optics(camera));
motion();
fromURL();