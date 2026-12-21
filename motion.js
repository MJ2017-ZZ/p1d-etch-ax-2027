// Target visualization. Each row of dies lights up in sequence.
const chip=$('#chips').getContext('2d');
const cells=[];
for(let y=-16;y<=16;y++)for(let x=-16;x<=16;x++)if(Math.hypot(x,y)<16.4)cells.push([450+x*24,450+y*24]);
function target(f){
  chip.clearRect(0,0,900,900);
  const g=chip.createLinearGradient(70,180,730,800);
  g.addColorStop(0,'#00b882');g.addColorStop(.55,'#008d76');g.addColorStop(1,'#02749a');
  chip.fillStyle='#f8fffc';
  chip.beginPath();chip.arc(450,450,422,0,tau);chip.fill();
  chip.strokeStyle=g;
  chip.lineWidth=3;chip.beginPath();chip.arc(450,450,422,0,tau);chip.stroke();
  chip.setLineDash([2,8]);chip.lineWidth=9;chip.beginPath();chip.arc(450,450,437,0,tau);chip.stroke();chip.setLineDash([]);
  cells.forEach(([x,y],i)=>{
    chip.fillStyle=i<.6*f*cells.length?g:'#cddeda';
    chip.fillRect(x-10,y-10,20,20);
  });
  const glow=chip.createRadialGradient(450,450,105,450,450,362);
  glow.addColorStop(0,'#fff');glow.addColorStop(.45,'#f8fffcf7');glow.addColorStop(1,'#f8fffc00');
  chip.fillStyle=glow;chip.fillRect(0,0,900,900);
  chip.fillStyle='#005742';chip.textAlign='center';chip.font='800 212px PD, sans-serif';chip.letterSpacing='-10px';
  chip.fillText(Math.round(f*60)+'%',445,523);
}
all('.gauge').forEach((g,i)=>{
  const c1=i?'#00b4b9':'#00b882',c2=i?'#02749a':'#00775f';
  let ticks='';
  for(let d=0;d<120;d++)ticks+='<path stroke="'+c2+'" opacity="'+(d%5?.35:.8)+'" stroke-width="'+(d%5?1:2)+'" d="M250 17v'+(d%5?6:12)+'" transform="rotate('+d*3+' 250 250)"/>';
  g.innerHTML=`<svg viewBox="0 0 500 500" aria-hidden="true">
  <defs><linearGradient id="arc${i}" x2="1" y2=".7"><stop stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
  <circle cx="250" cy="250" r="246" stroke="${c2}44" fill="#ffffffa8"/>
  ${ticks}
  <circle cx="250" cy="250" r="204" stroke="#d6e6e2" stroke-width="21"/>
  <circle cx="250" cy="250" r="179" stroke="${c2}75" stroke-dasharray="1 6"/>
  <g transform="rotate(-90 250 250)">
  <circle class="arc" cx="250" cy="250" r="204" stroke="url(#arc${i})" stroke-width="21" pathLength="100" stroke-dasharray="0 100" style="filter:drop-shadow(0 2px 6px ${c2}42)"/>
  <circle class="tip" cx="454" cy="250" r="7" fill="#fff" stroke="${c2}" stroke-width="1.5"/></g></svg>
  <div class="readout">${i?'<span class="approx">약</span>':''}<strong><b></b><span>%</span></strong><p>시간 단축</p></div>`;
});
function dial(f){
  const g=slides[page].querySelector('.gauge'),value=(1-g.dataset.to/g.dataset.from)*100*f;
  g.querySelector('.arc').setAttribute('stroke-dasharray',value+' 100');
  g.querySelector('.tip').setAttribute('transform','rotate('+value*3.6+' 250 250)');
  g.querySelector('strong b').textContent=Math.round(value);
}
function play(){
  cancelAnimationFrame(frame);
  started=performance.now();
  function draw(now){
    const t=still?3:Math.max(0,(now-started)/1000);
    const f=1-(1-Math.min(1,t/1.72))**3;
    if(!page)sky(t);
    if(page===1)target(f);
    if(page===2||page===3)dial(f);
    if(!still&&(page===0||(f<1&&page<4)))frame=requestAnimationFrame(draw);
  }
  draw(started);
}
motion();fromURL();
document.fonts.ready.then(()=>{if(page===1)play()});
