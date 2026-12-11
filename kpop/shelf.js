/* Shared record-shelf logic. Each artist page sets window.SHELF before loading this file:
   { artist, short, start, albums:[{id,t,k,d,bg,b2,fg,img,tr:[[title,tag]],am}], art:{[id]:(album,kit)=>svgInnerMarkup} }
   img is a cover photo path; without it the album's drawn art from `art` is used. bg/b2/fg colour the spine and disc label. */
{
const S=window.SHELF,A=S.albums;
const HP='M0 .3C0-.08.48-.12.5.22.52-.12 1-.08 1 .3 1 .62.62.8.5 1 .38.8 0 .62 0 .3z';
let gid=0;
const kit={heart:(x,y,s,f,o='')=>`<path d="${HP}" transform="translate(${x-s/2} ${y-s/2}) scale(${s})" fill="${f}" ${o}/>`,uid:()=>'g'+(++gid)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const yr=d=>d.replace(/-/g,'.');
const $=id=>document.getElementById(id);
const cover=a=>a.img?`<img class="art" src="${esc(a.img)}" alt="${esc(S.artist+' – '+a.t)}" decoding="async" draggable="false">`:`<svg class="art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${S.art[a.id](a,kit)}</svg><div class="ct" style="color:${a.fg}"><div><small>${esc(S.artist)}</small><strong>${esc(a.t)}</strong></div><span><b>${esc(a.k)}</b><b>${yr(a.d)}</b></span></div>`;
const spine=(a,c)=>`<div class="f side ${c}" style="background:${a.bg};color:${a.fg}"><i>${esc(S.short)}</i><b>${esc(a.t)}</b><s style="color:${a.b2}"></s></div>`;

const stage=$('stage');
stage.insertAdjacentHTML('beforeend',A.map((a,i)=>`<div class="rec" data-i="${i}" style="--lab:${a.b2}"><div class="disc"></div><div class="f back-face" style="background:${a.b2}"></div>${spine(a,'sl')}${spine(a,'sr')}<div class="f top" style="background:${a.bg}"></div><div class="f front" aria-label="${esc(a.t)}">${cover(a)}</div></div>`).join(''));
const recs=[...stage.querySelectorAll('.rec')];
let cur=S.start??A.length-1,out=false;

/* timeline: one tick a month across the years the releases span */
const y0=+A[0].d.slice(0,4),y1=+A[A.length-1].d.slice(0,4),months=(y1-y0+1)*12;
const t0=new Date(y0,0,1),span=new Date(y1+1,0,1)-t0;
const pct=d=>(new Date(d+'T12:00')-t0)/span*100;
let tk='',lb='';
for(let m=0;m<=months;m++){const p=m/months*100;tk+=`<i style="left:${p}%;height:${m%12===0?26:m%3===0?14:7}px"></i>`;
 if(m<months){if(m%12===0)lb+=`<span class="yr ${m?'':'first'}" style="left:${p}%">${y0+m/12}</span>`;else if(m%3===0)lb+=`<span class="yr m" style="left:${p}%">${m%12+1} 月</span>`}}
$('ticks').innerHTML=tk;
const tl=$('tl');
tl.insertAdjacentHTML('beforeend',lb+A.map((a,i)=>`<button class="pin" style="left:${pct(a.d)}%;--c:${a.b2}" data-i="${i}" aria-label="${esc(a.t)}，${yr(a.d)}"></button>`).join(''));
const pins=[...tl.querySelectorAll('.pin')];
pins.forEach(p=>p.onclick=()=>go(+p.dataset.i));

function size(){const w=Math.min(300,Math.max(170,innerWidth*.5),innerHeight*.42);document.documentElement.style.setProperty('--W',w+'px');document.documentElement.style.setProperty('--T',Math.round(w*.15)+'px');layout()}
function layout(){
 const W=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--W')),T=W*.15;
 recs.forEach((r,i)=>{const d=i-cur,a=Math.abs(d),s=Math.sign(d);let x=0,z=70,ry=0;
  if(d){x=s*(W/2+34+(a-.5)*(T+8));z=-a*a*9-30;ry=s*(84-a*2)}
  r.style.transform=`translate3d(${x}px,0,${z}px) rotateY(${ry}deg)`;r.style.zIndex=50-a;
  r.classList.toggle('on',!d);r.classList.toggle('out',!d&&out)});
 const a=A[cur];
 $('cap').innerHTML=`<p class="k">${esc(a.k)} · ${yr(a.d)}</p><h2>${esc(a.t)}</h2><p>${a.tr.length} 首曲目</p><button class="open" id="openb">${out?'打开专辑':'抽出黑胶'}</button><p class="hint">${out?'再点一次封面，打开专辑':'点封面，黑胶会从封套里滑出来'}</p>`;
 $('openb').onclick=act;
 pins.forEach((p,i)=>{p.classList.toggle('on',i===cur);p.setAttribute('aria-current',i===cur)});
}
function go(i){i=Math.max(0,Math.min(A.length-1,i));if(i===cur)return;cur=i;out=false;layout()}
function act(){if(!out){out=true;layout()}else openD()}

/* shelf input: click, swipe, arrows */
let px=null,moved=false;
stage.addEventListener('pointerdown',e=>{px=e.clientX;moved=false});
stage.addEventListener('pointerup',e=>{if(px===null)return;const dx=e.clientX-px;px=null;if(Math.abs(dx)>40){moved=true;go(cur+(dx<0?1:-1))}});
stage.addEventListener('click',e=>{if(moved)return;const r=e.target.closest('.rec');if(!r)return;const i=+r.dataset.i;i===cur?act():go(i)});
$('prev').onclick=()=>go(cur-1);
$('next').onclick=()=>go(cur+1);

/* album detail with a FLIP move from the shelf cover */
const det=$('det'),dcov=$('dcov');
let isOpen=false;
function fill(a){
 det.style.setProperty('--tint',a.b2);det.style.setProperty('--lab',a.b2);
 $('dk').textContent=`${a.k} · ${yr(a.d)}`;
 $('dar').textContent=S.artist;
 $('dt').textContent=a.t;
 $('dm').textContent=`${a.tr.length} 首曲目 · 发行于 ${yr(a.d)}`;
 $('dl').innerHTML=a.tr.map((t,i)=>`<li><em>${String(i+1).padStart(2,'0')}</em><span>${esc(t[0])}</span>${t[1]?`<u>${esc(t[1])}</u>`:'<span></span>'}</li>`).join('');
 $('dlab').textContent=a.t;
 $('am').href=a.am;
 dcov.innerHTML=cover(a);det.classList.remove('play');$('play').textContent='▶ 转动唱片';
}
function flip(from,to,rev,done){
 const s=from.width/to.width,moveT=`translate(${from.left-to.left}px,${from.top-to.top}px) scale(${s})`;
 dcov.style.transition='none';
 dcov.style.transform=rev?'none':moveT;
 dcov.getBoundingClientRect();
 dcov.style.transition='transform .6s cubic-bezier(.2,.8,.2,1)';
 dcov.style.transform=rev?moveT:'none';
 setTimeout(done||(()=>{}),620);
}
function openD(){
 if(isOpen)return;isOpen=true;const a=A[cur];fill(a);
 const from=recs[cur].querySelector('.front').getBoundingClientRect();
 det.classList.add('show');det.scrollTop=0;
 requestAnimationFrame(()=>{det.classList.add('vis');flip(from,dcov.getBoundingClientRect(),false)});
 if(location.hash!=='#'+a.id)history.replaceState(null,'','#'+a.id);
 $('close').focus({preventScroll:true});
}
function closeD(){
 if(!isOpen)return;isOpen=false;
 const from=recs[cur].querySelector('.front').getBoundingClientRect();
 flip(from,dcov.getBoundingClientRect(),true,()=>{det.classList.remove('show');dcov.style.transform='none'});
 det.classList.remove('vis');
 if(location.hash)history.replaceState(null,'',location.pathname+location.search);
}
$('close').onclick=closeD;
$('play').onclick=()=>{const p=det.classList.toggle('play');$('play').textContent=p?'❚❚ 停下唱片':'▶ 转动唱片'};
addEventListener('keydown',e=>{
 if(isOpen){if(e.key==='Escape')closeD();return}
 if(e.key==='ArrowLeft')go(cur-1);else if(e.key==='ArrowRight')go(cur+1);else if(e.key==='Enter'&&!e.target.closest('button,a'))act();
});
function fromHash(){const i=A.findIndex(a=>'#'+a.id===location.hash);if(i<0){if(isOpen)closeD();return}cur=i;out=true;layout();setTimeout(openD,400)}
addEventListener('hashchange',fromHash);
const ro=new ResizeObserver(size);ro.observe(document.body);
size();
if(location.hash)fromHash();
}
