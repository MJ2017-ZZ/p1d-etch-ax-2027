'use strict';
// Simulate incoming results locally. The progress counter is independent of the annual KPI.
const panel=$('.bu'), board=$('#real-map'), runButton=$('.send-event'), wafer=$('#wafer');
const parts=all('#wafer .die').sort((a,b)=>radius(a)-radius(b));
function radius(el){return Math.hypot(+el.getAttribute('x')-290,+el.getAttribute('y')-290)}
const glyphs=['01110 10001 10011 10101 11001 10001 01110','00100 01100 00100 00100 00100 00100 01110','01110 10001 00001 00010 00100 01000 11111','11110 00001 00001 01110 00001 00001 11110','00010 00110 01010 10010 11111 00010 00010','11111 10000 10000 11110 00001 00001 11110','01110 10000 10000 11110 10001 10001 01110','11111 00001 00010 00100 01000 01000 01000','01110 10001 10001 01110 10001 10001 01110','01110 10001 10001 01111 00001 00001 01110','11001 11001 00010 00100 01000 10011 10011'];
const times=[[10,5,8,3,15,30,20,25,40],[6,12,8,15]];
const receiptSpeed=1.4;
panel.style.setProperty('--receipt-speed',receiptSpeed);
let selected=0,running=false,done=false,loaded=false,clockId,progress=0,turn=0,lit=0,leaves=[],routes=[],batches=[],tween;
function setSkin(name){
  $('#deck').dataset.skin=name;
  all('button[data-skin]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.skin===name));
}
setSkin('cleanroom');
all('button[data-skin]').forEach(b=>b.onclick=()=>setSkin(b.dataset.skin));
function paint(value){
  const n=Math.round(parts.length*value/100);
  while(lit<n){
    const d=parts[lit++];d.classList.add('live');if(!still)flash(d);
  }
  while(lit>n)parts[--lit].classList.remove('live','flash');
  const chars=[...String(value),10], w=chars.length*6-1, pitch=value===100?19.5:22.72;
  let path='';
  chars.forEach((k,j)=>glyphs[k].split(' ').forEach((row,y)=>[...row].forEach((bit,x)=>{
    if(bit==='1')path+='M'+(300+(x+j*6-w/2)*pitch).toFixed(1)+' '+(277.28+(y-3.5)*pitch).toFixed(1)+'h'+(pitch+.1)+'v'+(pitch+.1)+'h-'+(pitch+.1)+'z';
  })));
  $('#marks').innerHTML='<path d="'+path+'"/>';
  $('#wafer-desc').textContent='실적 수신 시연 '+value+'%';
}
function flash(el,delay=0){
  if(!el||still)return;
  el.classList.remove('flash');void el.getBoundingClientRect();el.style.animationDelay=(delay/receiptSpeed)+'ms';el.classList.add('flash');
}
const fmt=min=>[Math.floor(min/60)?Math.floor(min/60)+'시간':'',min%60?min%60+'분':''].filter(Boolean).join(' ')||'0분';
function wires(){
  if(page!==5)return;
  const svg=$('#wires'),box=svg.getBoundingClientRect();
  svg.replaceChildren();routes=[];
  const connect=(start,end,trunk)=>{
    const a=start.getBoundingClientRect(),b=end.getBoundingClientRect();
    const x=a.left-box.left,y=a.top+a.height/2-box.top,u=b.right-box.left,v=b.top+b.height/2-box.top,m=(x+u)/2;
    const p=document.createElementNS('http://www.w3.org/2000/svg','path');
    p.setAttribute('d','M'+x+' '+y+' C'+m+' '+y+' '+m+' '+v+' '+u+' '+v);
    p.setAttribute('pathLength',100);
    p.setAttribute('class',trunk?'trunk':'branch');
    svg.append(p);
    const spark=p.cloneNode();spark.classList.add('spark');svg.append(spark);return spark;
  };
  all('#groups .group[data-group]').forEach(g=>{
    const major=g.querySelector('.major');
    g.querySelectorAll('.mid-row').forEach(row=>{
      const mid=row.querySelector('.mid'),trunk=connect(mid,major,true);
      row.querySelectorAll('.minor').forEach(task=>routes.push({major,mid,trunk,task,line:connect(task,mid,false)}));
    });
  });
}
new ResizeObserver(wires).observe(board);
document.fonts.ready.then(()=>{if(loaded)wires()});
function refreshValues(){
  const rate=node=>{
    const list=leaves.filter(l=>node.contains(l.task));
    return Math.round(100*list.reduce((x,l)=>x+l.count,0)/list.reduce((x,l)=>x+l.limit,0))+'%';
  };
  for(const l of leaves){
    l.task.querySelector('.mc').textContent=l.count;
    l.task.querySelector('.val b').textContent=fmt(l.count*l.minutes);
    l.task.querySelector('.ratio').textContent='자동화 '+rate(l.task);
  }
  all('.mid-row').forEach(row=>row.querySelector('.mid .ratio').textContent='자동화 '+rate(row));
  all('.group[data-group]').forEach(g=>{
    g.querySelector('.big').firstChild.nodeValue=rate(g);
    const sum=leaves.reduce((a,l)=>a+(g.contains(l.task)?l.count*l.minutes:0),0);
    g.querySelector('.sub:last-child').textContent='이번 달 '+fmt(sum)+' 절감';
  });
}
function resetDemo(){
  clearTimeout(clockId);cancelAnimationFrame(tween);
  wafer.dataset.progress=0;done=false;progress=0;turn=0;loaded=true;
  panel.classList.remove('complete');
  board.innerHTML=boardViews[selected];
  leaves=all('.minor').map((task,k)=>({task,count:0,limit:0,minutes:times[selected][k]}));
  const order=selected?[0,2,1,3]:[0,4,1,7,3,5,2,8,6];
  batches=Array.from({length:25},(_,i)=>order[i%order.length]);
  batches.forEach(k=>leaves[k].limit+=4);
  $('.event span').textContent=leaves.length+'개 업무 모두 연결됨';
  $('.event b').textContent='API 수신';
  all('[data-team]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.team===selected));
  paint(0);refreshValues();wires();setRunning(!still);
}
function complete(){
  done=true;setRunning(false);paint(100);
  $('.event b').textContent='수신 완료';
  $('.event span').textContent='100건 처리 · '+leaves.length+'개 업무 연결';
  panel.classList.add('complete');
}
function advance(){
  if(page!==5||!running)return;
  if(document.hidden||modal.open){clockId=setTimeout(advance,450);return}
  if(turn===batches.length){complete();return}
  cancelAnimationFrame(tween);
  const k=batches[turn++],l=leaves[k],r=routes[k];
  l.count+=4;
  refreshValues();
  $('.event span').textContent=l.task.querySelector('.name').textContent+'  +4건 · '+fmt(l.minutes*4)+' 절감';
  r.mid.querySelector('.sig').textContent='방금 수신';
  flash($('.event i'));flash($('.event'));flash(l.task);flash(l.task.querySelector('.lamp'));
  flash(r.line,60);flash(r.mid,280);flash(r.mid.querySelector('.g'),290);flash(r.trunk,360);flash(r.major,620);
  const start=progress;progress=turn*4;
  if(still)paint(progress);
  else{
    const t=performance.now();
    function step(now){
      const f=Math.min(1,Math.max(0,((now-t)*receiptSpeed-240)/550));
      const v=Math.round(start+4*f);
      if(v!==Number(wafer.dataset.progress)){paint(v);wafer.dataset.progress=v}
      if(f<1)tween=requestAnimationFrame(step);
    }
    tween=requestAnimationFrame(step);
  }
  clockId=setTimeout(advance,1080/receiptSpeed);
}
function setRunning(on){
  clearTimeout(clockId);running=on;
  runButton.querySelector('span').textContent=done?'다시 시연':running?'수신 일시 정지':'수신 시작';
  runButton.title=runButton.textContent+' (R)';
  panel.classList.toggle('listening',on);
  if(on)clockId=setTimeout(advance,(turn?420:1050)/receiptSpeed);
  else {cancelAnimationFrame(tween);paint(progress);wafer.dataset.progress=progress}
}
function toggleRun(){if(done){resetDemo();if(!running)setRunning(true)}else setRunning(!running)}
function motionChanged(){if(page===5&&!done)setRunning(!still)}
runButton.onclick=toggleRun;
all('button[data-team]').forEach(b=>b.onclick=()=>{
  if(+b.dataset.team!==selected){selected=+b.dataset.team;resetDemo()}
});
function showDashboard(n){
  if(n!==5){if(loaded)setRunning(false);return}
  if(!loaded)resetDemo();
  else{wires();if(!done&&!still)setRunning(true)}
}
