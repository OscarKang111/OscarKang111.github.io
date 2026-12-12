/* Shared record-shelf logic. Each artist page sets window.SHELF before loading this file:
   { artist, short, start, albums:[{id,t,k,d,bg,b2,fg,img,tr:[[title,tag]],am, ar?, note?, more?}], art?:{[id]:(album,kit)=>svgInnerMarkup} }
   ar overrides the artist line for a duet or side project; note stands in for the track count (and the list) when tr is empty;
   more adds a closing line under the tracklist. An album with no d hides the timeline.
   img is a cover photo path; without it the album's drawn art from `art` is used. bg/b2/fg colour the spine and disc label. */
{
const S=window.SHELF,A=S.albums;
const HP='M0 .3C0-.08.48-.12.5.22.52-.12 1-.08 1 .3 1 .62.62.8.5 1 .38.8 0 .62 0 .3z';
let gid=0;
const kit={heart:(x,y,s,f,o='')=>`<path d="${HP}" transform="translate(${x-s/2} ${y-s/2}) scale(${s})" fill="${f}" ${o}/>`,uid:()=>'g'+(++gid)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const yr=d=>d?d.replace(/-/g,'.'):'';
/* dates may be YYYY-MM-DD, YYYY-MM or empty (an undated compilation) */
const full=d=>d.length===7?d+'-15':d;
const when=a=>a.d?' · '+yr(a.d):'';
const count=a=>a.note||(a.tr.length?`${a.tr.length} 首曲目`:'精选辑');
const $=id=>document.getElementById(id);
const cover=a=>a.img?`<img class="art" src="${esc(a.img)}" alt="${esc(S.artist+' – '+a.t)}" decoding="async" draggable="false">`:`<svg class="art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${S.art[a.id](a,kit)}</svg><div class="ct" style="color:${a.fg}"><div><small>${esc(S.artist)}</small><strong>${esc(a.t)}</strong></div><span><b>${esc(a.k)}</b><b>${yr(a.d)}</b></span></div>`;
const spine=(a,c)=>`<div class="f side ${c}" style="background:${a.bg};color:${a.fg}"><i>${esc(S.short)}</i><b>${esc(a.t)}</b><s style="color:${a.b2}"></s></div>`;

const stage=$('stage');
/* cabinet dressing: string lights, a potted plant and books on the left, a little radio on the right, a brass name plate */
{const N=15,sag=i=>14+12*Math.sin(Math.PI*i/(N-1));
 let b='';for(let i=0;i<N;i++)b+=`<span style="left:${i/(N-1)*100}%;top:${sag(i)}px"></span>`;
 const pts=[...Array(41)].map((_,i)=>`${i*2.5},${(14+12*Math.sin(Math.PI*i/40)-4).toFixed(1)}`).join(' ');
 stage.insertAdjacentHTML('beforeend',`<div class="lights" aria-hidden="true"><svg viewBox="0 0 100 44" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="#2a1a10" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg>${b}</div>
 <div class="deco l" aria-hidden="true"><svg viewBox="0 0 118 120"><rect x="64" y="96" width="50" height="11" rx="1.5" fill="#3d6b5a"/><rect x="66" y="99" width="46" height="1.4" fill="#e8d9b0" opacity=".7"/><rect x="60" y="107" width="56" height="13" rx="1.5" fill="#a8443a"/><rect x="62" y="111" width="52" height="1.6" fill="#f0c86a" opacity=".8"/><rect x="68" y="86" width="42" height="10" rx="1.5" fill="#e3c98f"/><path d="M14 84h40l-5 36H19z" fill="#c4683f"/><rect x="11" y="80" width="46" height="9" rx="2" fill="#d77a4f"/><g fill="#5f9e6e"><path d="M34 80C22 64 12 60 4 62c8 4 16 10 26 20z"/><path d="M34 80c2-22 10-34 22-40-6 12-12 24-16 40z" fill="#4f8c5f"/><path d="M33 80c-6-18-4-34 2-46 2 14 4 28 2 46z" fill="#6cae78"/><path d="M36 80c12-12 24-16 34-14-10 4-20 8-30 16z"/><path d="M32 80C20 74 10 74 2 80c10-2 18-1 28 3z" fill="#4f8c5f"/></g></svg></div>
 <div class="deco r" aria-hidden="true"><svg viewBox="0 0 124 104"><path d="M82 34 112 4" stroke="#bbb" stroke-width="2" stroke-linecap="round"/><circle cx="112" cy="4" r="2.6" fill="#ddd"/><rect x="10" y="32" width="108" height="66" rx="12" fill="#7a3f22"/><rect x="10" y="32" width="108" height="66" rx="12" fill="none" stroke="#00000033" stroke-width="2"/><rect x="18" y="42" width="56" height="46" rx="8" fill="#e9d6ac"/><g stroke="#8a6a3c" stroke-width="1.6">${[0,1,2,3,4,5].map(i=>`<path d="M24 ${49+i*6.4}h44"/>`).join('')}</g><rect x="80" y="44" width="30" height="14" rx="3" fill="#f2d27a"/><path d="M84 51h22" stroke="#8a5a1c"/><path d="M95 46v10" stroke="#d2342c" stroke-width="1.6"/><circle cx="88" cy="74" r="7" fill="#d8b46a"/><circle cx="104" cy="74" r="7" fill="#d8b46a"/><circle cx="88" cy="74" r="2" fill="#7a5520"/><circle cx="104" cy="74" r="2" fill="#7a5520"/><rect x="22" y="98" width="10" height="5" rx="1" fill="#3a1d0e"/><rect x="96" y="98" width="10" height="5" rx="1" fill="#3a1d0e"/></svg></div>
 <div class="plate">${esc(S.artist)}</div>`)}
stage.insertAdjacentHTML('beforeend',A.map((a,i)=>`<div class="rec" data-i="${i}" style="--lab:${a.b2}"><div class="disc"></div><div class="f back-face" style="background:${a.b2}"></div>${spine(a,'sl')}${spine(a,'sr')}<div class="f top" style="background:${a.bg}"></div><div class="f front" aria-label="${esc(a.t)}">${cover(a)}</div></div>`).join(''));
const recs=[...stage.querySelectorAll('.rec')];
let cur=S.start??A.length-1,out=false;

/* timeline: one tick a month across the years the releases span */
const dated=A.every(a=>a.d);if(!dated)$('tl').hidden=true;
const y0=dated?+A[0].d.slice(0,4):0,y1=dated?+A[A.length-1].d.slice(0,4):0,months=dated?(y1-y0+1)*12:0;
const t0=new Date(y0,0,1),span=new Date(y1+1,0,1)-t0;
const pct=d=>(new Date(full(d)+'T12:00')-t0)/span*100;
let tk='',lb='';
/* short spans get month ticks; long ones (a career-long shelf) only years, labelled every few years */
const yrs=y1-y0+1,fine=yrs<=4,every=yrs<=10?1:yrs<=20?2:5;
for(let m=0;dated&&m<=months;m++){const p=m/months*100,y=y0+m/12;
 if(fine)tk+=`<i style="left:${p}%;height:${m%12===0?26:m%3===0?14:7}px"></i>`;else if(m%12===0)tk+=`<i style="left:${p}%;height:${(y-y0)%every===0?26:12}px"></i>`;
 if(m<months){if(m%12===0&&(fine||(y-y0)%every===0))lb+=`<span class="yr ${m?'':'first'}" style="left:${p}%">${y}</span>`;else if(fine&&m%3===0)lb+=`<span class="yr m" style="left:${p}%">${m%12+1} 月</span>`}}
$('ticks').innerHTML=tk;
const tl=$('tl');
if(dated)tl.insertAdjacentHTML('beforeend',lb+A.map((a,i)=>`<button class="pin" style="left:${pct(a.d)}%;--c:${a.b2}" data-i="${i}" aria-label="${esc(a.t)}，${yr(a.d)}"></button>`).join(''));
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
 $('cap').innerHTML=`<p class="k">${esc(a.k)}${when(a)}</p><h2>${esc(a.t)}</h2><p>${esc(count(a))}</p><button class="open" id="openb">${out?'打开专辑':'抽出黑胶'}</button><p class="hint">${out?'再点一次封面，打开专辑':'点封面，黑胶会从封套里滑出来'}</p>`;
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
/* a vintage tonearm beside the detail disc: it swings onto the record while it spins and back off when it stops */
document.querySelector('.ddisc').insertAdjacentHTML('beforeend',`<div class="arm" aria-hidden="true"><svg viewBox="0 0 22 96"><circle cx="11" cy="7" r="9" fill="#2b2b2b"/><circle cx="11" cy="7" r="7" fill="url(#armg)"/><rect x="7.5" y="-6" width="7" height="8" rx="1.5" fill="#555"/><circle cx="11" cy="7" r="2.4" fill="#222"/><path d="M11 9V70q0 6-3 10" fill="none" stroke="url(#armt)" stroke-width="2.6" stroke-linecap="round"/><g transform="rotate(18 8 82)"><rect x="4" y="78" width="9" height="13" rx="1.5" fill="#333"/><rect x="5.5" y="80" width="6" height="2" rx=".6" fill="#bbb"/><path d="M8.5 91v3" stroke="#d0a040" stroke-width="1.4"/></g><defs><radialGradient id="armg" cx=".4" cy=".35"><stop offset="0" stop-color="#f4f4f4"/><stop offset="1" stop-color="#8a8a8a"/></radialGradient><linearGradient id="armt" x1="0" x2="1"><stop offset="0" stop-color="#8d8d8d"/><stop offset=".5" stop-color="#f1f1f1"/><stop offset="1" stop-color="#9a9a9a"/></linearGradient></defs></svg></div>`);
let isOpen=false;
function fill(a){
 det.style.setProperty('--tint',a.b2);det.style.setProperty('--lab',a.b2);
 $('dk').textContent=a.k+when(a);
 $('dar').textContent=a.ar||S.artist;
 $('dt').textContent=a.t;
 $('dm').textContent=count(a)+(a.d?` · 发行于 ${yr(a.d)}`:'');
 $('dl').innerHTML=a.tr.map((t,i)=>`<li><em>${String(i+1).padStart(2,'0')}</em><span>${esc(t[0])}</span>${t[1]?`<u>${esc(t[1])}</u>`:'<span></span>'}</li>`).join('')
  +(a.more||!a.tr.length?`<li class="more"><em>…</em><span>${esc(a.more||'完整曲目可在 Apple Music 查看')}</span><span></span></li>`:'');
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
