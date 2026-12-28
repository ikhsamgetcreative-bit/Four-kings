const C=document.getElementById('c'),X=C.getContext('2d'),UI=document.getElementById('ui');
const H=220;let W=390;function fit(){W=Math.round(H*innerWidth/innerHeight)||390;C.width=W;C.height=H}onresize=fit;fit();
const R=Math.random,rnd=a=>a[R()*a.length|0],D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const SUIT={C:['♣','Spirit','#7ddc6f'],D:['♦','Shard','#5fd8ff'],H:['♥','Laser','#ff5d78'],S:['♠','Punch','#c9a8ff']};
const CIRC={hp:['◯','Vitality'],pow:['◉','Power'],spd:['◎','Stride'],tmp:['◌','Tempo'],mag:['⊚','Magnet'],luck:['❂','Fortune']};
const STAGE=[['Clubs','#151a16','#6c9a4a'],['Diamonds','#11151f','#4aa7c9'],['Hearts','#1d0f16','#c96a4a'],['Spades','#101012','#8a8a99']];
// pohon skill permanen
const TREE={core:'Deck Core ✦ (reshuffle, peti)',C:'Cabang ♣ (kecepatan roh)',D:'Cabang ♦ (kritikal)',H:'Cabang ♥ (lebar laser)',S:'Cabang ♠ (knockback)'};
let save={shard:0,core:0,C:0,D:0,H:0,S:0};try{Object.assign(save,JSON.parse(localStorage.fk||'{}'))}catch(e){}
const store=()=>{try{localStorage.fk=JSON.stringify(save)}catch(e){}};
let P,E,B,G,F,T,stage,state='menu',spawned,cd,swing,boss;

function show(title,cards,buttons=[]){state=state==='menu'?'menu':'pause';UI.style.display='flex';UI.innerHTML='<b>'+title+'</b>';
 for(const [list,cls] of [[cards,'card'],[buttons,'']]){const row=document.createElement('div');row.className='row';
  for(const c of list){const e=document.createElement('button');e.className=cls;e.innerHTML=c[0];e.onclick=c[1];row.append(e)}UI.append(row)}}
const resume=()=>{UI.style.display='none';state='play'};
const face=(s,l)=>`<span class="${'DH'.includes(s)?'r':''}">${l>3?'JQK'[l-4]:''}${SUIT[s][0].repeat(l>3?1:l)}</span><small>${SUIT[s][1]}</small>`;

function menu(){state='menu';show('♣ ♦ FOUR KINGS ♥ ♠',[['🂠<small>KOCOK DECK</small>',start]],[['Skill Tree ('+save.shard+' pecahan)',tree]])}
function tree(){show('SKILL TREE: '+save.shard+' pecahan',[],[...Object.entries(TREE).map(([k,n])=>[n+' '+'●'.repeat(save[k])+'○'.repeat(5-save[k]),()=>{const cost=(save[k]+1)*3;if(save[k]<5&&save.shard>=cost){save.shard-=cost;save[k]++;store()}tree()}]),['Kembali',menu]])}
function start(){const r=R();let rank,l;if(r<.1){rank='A';l=3}else if(r<.6-save.core*.02){rank=2+(R()*3|0);l=1}else{rank=5+(R()*6|0);l=2}
 const s=rnd(Object.keys(SUIT));
 P={x:0,y:0,s,l,hp:100,max:100,pow:1,spd:1,tmp:1,mag:1,luck:1,def:1,xp:0,need:12,buff:0,inv:0,a:0,re:save.core};
 stage=0;newStage();
 show('Kartu awalmu: '+rank+' '+SUIT[s][0],[[face(s,l),resume]])}
function newStage(){E=[];B=[];G=[];F=[];T=0;spawned=0;cd=0;swing=0;boss=null}

function levelUp(){const pool=[];const used=new Set;
 while(pool.length<3){let k,h,fn;
  if(R()<.04+save.core*.005){k=rnd(['KJ','QJ','JJ']);const j={KJ:['K🃏','Tahan banting, lebih lambat',()=>{P.def*=.6;P.spd*=.85}],QJ:['Q🃏','Serang kilat, HP maks turun',()=>{P.tmp*=1.5;P.max*=.75;P.hp=Math.min(P.hp,P.max)}],JJ:['J🃏','Daya brutal, magnet menyempit',()=>{P.pow*=1.6;P.mag*=.6}]}[k];h=j[0]+`<small>${j[1]}</small>`;fn=j[2]}
  else if(P.l<6&&R()<.35-P.l*.04){k='skill';h=face(P.s,P.l+1);fn=()=>P.l++}
  else{k=rnd(Object.keys(CIRC));h=CIRC[k][0]+`<small>${CIRC[k][1]}</small>`;fn=()=>{if(k==='hp'){P.max+=20;P.hp+=20}else P[k]*=1.15}}
  if(!used.has(k)){used.add(k);pool.push([h,()=>{fn();resume()}])}}
 show('NAIK LEVEL',pool,P.re?[['Kocok ulang',()=>{P.re--;levelUp()}]]:[])}
function chest(next){const fx=[()=>{P.pow*=1.4;E.forEach(e=>e.v*=1.15)},()=>{P.tmp*=1.35;P.max*=.85;P.hp=Math.min(P.hp,P.max)},()=>{P.max+=40;P.hp=P.max},()=>{P.mag*=1.8;P.luck*=1.3}];
 const names=['Daya ↑↑ / musuh ngebut','Tempo ↑↑ / HP ↓','Nyawa penuh ↑','Magnet & Hoki ↑'];
 show('PETI: pilih satu kartu tertutup',[0,1,2].map(()=>['🂠',()=>{const i=R()*4|0;fx[i]();show(names[i],[],[['Ambil',next]])}]))}
function swap(next){const others=Object.keys(SUIT).filter(s=>s!==P.s).sort(()=>R()-.5).slice(0,2);
 show('CARD SWAP',[P.s,...others].map(s=>[face(s,P.l),()=>{P.s=s;next()}]))}

function spawn(kind){const a=R()*7,d=Math.max(W,H)*.6,m=1+stage*.6+T/600;
 const e={x:P.x+Math.cos(a)*d,y:P.y+Math.sin(a)*d,r:5,hp:20*m,v:28+stage*4+R()*10,dmg:9+stage*3,shot:stage&&R()<.2?2:0,col:STAGE[stage][2],hit:0};
 if(kind){Object.assign(e,{boss:kind,r:9+kind*3,hp:[600,1400,3500][kind-1]*m,v:30+kind*3,dmg:18,shot:2,col:'#f2c14e'});e.max=e.hp;boss=e}E.push(e)}
function hurt(e,n){if(e.dead)return;const crit=R()<save.D*.04?2:1;e.hp-=n*crit*P.pow*(P.buff>0?1.6:1);e.hit=.1;
 if(e.hp>0)return;e.dead=1;G.push({x:e.x,y:e.y});
 if(e.boss){boss=null;save.shard+=e.boss*3;store();const k=e.boss;chest(()=>swap(()=>{if(k<3)return resume();if(stage===3){menu();show('KAMU MENANG!',[],[['Menu',menu]])}else{stage++;newStage();P.hp=P.max;resume()}}))}
 else{if(R()<.025*P.luck)F.push({x:e.x,y:e.y,t:rnd(['H','D','S','C'])});if(R()<.002*P.luck*(1+save.core*.2))F.push({x:e.x,y:e.y,t:'chest'})}}
function damage(n){if(P.inv>0)return;P.hp-=n*P.def;P.inv=.6;if(P.hp<=0){save.shard+=stage*2+(T/60|0);store();state='menu';show('KALAH',[],[['Menu',menu]])}}
function bolt(x,y,a,o){B.push({x,y,vx:Math.cos(a)*180,vy:Math.sin(a)*180,t:1,dmg:10,pierce:0,...o})}

function attack(dt){cd-=dt*P.tmp;const near=E.reduce((b,e)=>!b||D(e,P)<D(b,P)?e:b,null);
 if(aim.on)P.a=aim.a;else if(near)P.a=Math.atan2(near.y-P.y,near.x-P.x);
 if(cd>0)return;const l=P.l,a=P.a;
 if(P.s==='C'){if(!near)return;const n=l>=6?4:l>=4?2:1;for(let i=0;i<n;i++){const o=T*3+i*6.28/n,x=P.x+Math.cos(o)*16,y=P.y+Math.sin(o)*16;bolt(x,y,Math.atan2(near.y-y,near.x-x),{pierce:l>=5?1:0,burst:l>=5,block:l>=6})}cd=Math.max(.3,.75-l*.06-save.C*.03)}
 else if(P.s==='D'){const n=l>=6?5:l>=5?3:l>=3?2:1;for(let i=0;i<n;i++)bolt(P.x,P.y,a+(i-(n-1)/2)*.13,{pierce:l>=4?1:0,ric:l>=4,mini:l>=6});cd=.55-l*.04}
 else if(P.s==='H'){const w=3+l+save.H;const beams=l>=6?[0,-.35,.35]:[0];for(const k of beams){const c=Math.cos(a+k),s=Math.sin(a+k);for(const e of E){const dx=e.x-P.x,dy=e.y-P.y,along=dx*c+dy*s;if(along>0&&along<170&&Math.abs(dx*s-dy*c)<w+e.r){hurt(e,14+l*3);if(l>=5)E.forEach(o=>D(o,e)<18&&hurt(o,5))}}B.push({beam:1,x:P.x,y:P.y,c,s,w,t:.15});if(l>=4)for(let d=20;d<170;d+=14)B.push({ember:1,x:P.x+c*d,y:P.y+s*d,t:1})}cd=1.4-l*.12}
 else{const all=l>=6&&++swing%3===0,reach=24+l*4;for(const e of E){const an=Math.atan2(e.y-P.y,e.x-P.x);if(D(e,P)<reach+e.r&&(all||Math.cos(an-a)>.3-l*.1)){const k=e.boss?2:10+l*2+save.S*3;e.x+=Math.cos(an)*k;e.y+=Math.sin(an)*k;if(l>=5)e.stun=.7;hurt(e,22+l*4)}}if(l>=4)B=B.filter(b=>!(b.foe&&D(b,P)<reach+6));B.push({ring:1,x:P.x,y:P.y,w:reach,t:.15});cd=.65-l*.04}}

function update(dt){T+=dt;P.inv-=dt;P.buff-=dt;
 let mx=move.x+(key.d|0)-(key.a|0),my=move.y+(key.s|0)-(key.w|0),m=Math.max(1,Math.hypot(mx,my));P.x+=mx/m*65*P.spd*dt;P.y+=my/m*65*P.spd*dt;
 const due=[180,360,600];if(spawned<3&&T>=due[spawned])spawn(++spawned);
 if(E.length<120&&R()<dt*(1.6+stage*.7+T/120))spawn();
 attack(dt);if(state!=='play')return;
 for(const e of E){const an=Math.atan2(P.y-e.y,P.x-e.x);e.hit-=dt;e.stun-=dt;if(e.stun>0)continue;e.x+=Math.cos(an)*e.v*dt;e.y+=Math.sin(an)*e.v*dt;
  if(e.shot&&(e.shot-=dt)<=0){e.shot=e.boss?1.8-e.boss*.3:3;const n=e.boss?[1,3,3][e.boss-1]+(e.boss===3&&e.hp<e.max/2?9:0):1;for(let i=0;i<n;i++)bolt(e.x,e.y,an+(i-(n-1)/2)*(n>5?.52:.25),{foe:1,t:3,vx:Math.cos(an+(i-(n-1)/2)*.4)*70,vy:Math.sin(an+(i-(n-1)/2)*.4)*70})}
  if(D(e,P)<e.r+4)damage(e.dmg);if(state!=='play')return}
 for(const b of B){b.t-=dt;if(b.beam||b.ring)continue;if(b.ember){for(const e of E)if(D(e,b)<e.r+4)hurt(e,8*dt);continue}b.x+=b.vx*dt;b.y+=b.vy*dt;
  if(b.foe){if(D(b,P)<5){damage(8+stage*3);b.t=0}if(B.some(o=>o.block&&D(o,b)<8))b.t=0}
  else for(const e of E)if(!e.dead&&e!==b.last&&D(e,b)<e.r+3){hurt(e,b.dmg);b.last=e;if(b.burst&&e.dead)E.forEach(o=>D(o,e)<22&&hurt(o,8));if(b.mini){b.mini=0;for(const k of[-2,2])bolt(b.x,b.y,k,{dmg:4,t:.3,last:e})}
   if(b.ric){b.ric=0;const n=E.find(o=>o!==e&&!o.dead&&D(o,e)<70);if(n){const a=Math.atan2(n.y-b.y,n.x-b.x);b.vx=Math.cos(a)*180;b.vy=Math.sin(a)*180}}else if(b.pierce--<=0)b.t=0;break}
  if(state!=='play')return}
 E=E.filter(e=>!e.dead);B=B.filter(b=>b.t>0);
 G=G.filter(g=>{const d=D(g,P);if(g.pull||d<24*P.mag){g.x+=(P.x-g.x)*dt*8;g.y+=(P.y-g.y)*dt*8}if(d<7){P.xp++;return 0}return 1});
 let open=0;F=F.filter(f=>{if(D(f,P)>9)return 1;if(f.t==='H')P.hp=Math.min(P.max,P.hp+30);if(f.t==='D')G.forEach(g=>g.pull=1);if(f.t==='S')P.buff=10;if(f.t==='C')E.forEach(e=>e.boss||hurt(e,1e6));if(f.t==='chest')open=1;return 0});
 if(open)chest(resume);else if(P.xp>=P.need){P.xp=0;P.need=Math.round(P.need*1.3);levelUp()}}

// gambar: balok pseudo-3D + bayangan
function block(x,y,r,col){X.fillStyle='#0008';X.fillRect(x-r,y+r-2,r*2+3,4);X.fillStyle=col;X.fillRect(x-r,y-r*1.6,r*2,r*2);X.fillStyle='#0006';X.fillRect(x-r,y+r*.4,r*2,r*.8);X.fillStyle='#fff4';X.fillRect(x-r,y-r*1.6,r*2,2)}
function text(s,x,y,col,px=9){X.fillStyle=col;X.font=px+'px monospace';X.textAlign='center';X.fillText(s,x,y)}
function draw(){const st=STAGE[stage];X.fillStyle=st[1];X.fillRect(0,0,W,H);const ox=W/2-P.x|0,oy=H/2-P.y|0;
 X.fillStyle='#ffffff0a';for(let x=ox%32;x<W;x+=32)for(let y=oy%32;y<H;y+=32)X.fillRect(x,y,3,3);
 X.save();X.translate(ox,oy);
 for(const g of G)block(g.x,g.y,2,'#6ff');
 for(const f of F)text(f.t==='chest'?'▣':SUIT[f.t][0],f.x,f.y,f.t==='chest'?'#f2c14e':SUIT[f.t][2],13);
 for(const e of E){block(e.x,e.y,e.r,e.hit>0?'#fff':e.col);if(e.boss)text('JQK'[e.boss-1],e.x,e.y-2,'#210',12)}
 const col=SUIT[P.s][2];
 for(const b of B){if(b.beam){X.strokeStyle=col;X.lineWidth=b.w;X.beginPath();X.moveTo(b.x,b.y);X.lineTo(b.x+b.c*170,b.y+b.s*170);X.stroke()}else if(b.ring){X.strokeStyle=col;X.lineWidth=2;X.beginPath();X.arc(b.x,b.y,b.w,0,7);X.stroke()}else if(b.ember){X.fillStyle='#f624';X.fillRect(b.x-3,b.y-3,6,6)}else block(b.x,b.y,2,b.foe?'#f80':col)}
 if(P.s==='C')for(let i=0;i<(P.l>=6?4:P.l>=4?2:1);i++){const o=T*3+i*6.28/(P.l>=6?4:2);block(P.x+Math.cos(o)*16,P.y+Math.sin(o)*16,3,col)}
 block(P.x,P.y+Math.sin(T*5)*.6,5,P.inv>0?'#fff':'#e8d9b5');text(P.l>=4?'♛':SUIT[P.s][0],P.x,P.y-11,col,11);X.restore();
 X.fillStyle='#400';X.fillRect(6,6,90,5);X.fillStyle='#e45';X.fillRect(6,6,90*Math.max(0,P.hp)/P.max,5);X.fillStyle='#5fd8ff';X.fillRect(0,0,W*P.xp/P.need,3);
 text(STAGE[stage][0]+'  '+(T/60|0)+':'+String(T%60|0).padStart(2,'0'),W/2,14,'#ddd');
 if(boss){X.fillStyle='#f2c14e';X.fillRect(W*.2,20,W*.6*boss.hp/boss.max,4)}}

// input: stik kiri gerak, stik kanan bidik
const move={x:0,y:0},aim={on:false,a:0},key={},touch={};
C.onpointerdown=e=>touch[e.pointerId]={x:e.clientX,y:e.clientY,left:e.clientX<innerWidth/2};
C.onpointermove=e=>{const t=touch[e.pointerId];if(!t){if(e.pointerType==='mouse'&&P){aim.on=true;aim.a=Math.atan2(e.clientY-innerHeight/2,e.clientX-innerWidth/2)}return}
 const x=(e.clientX-t.x)/40,y=(e.clientY-t.y)/40,m=Math.max(1,Math.hypot(x,y));if(t.left){move.x=x/m;move.y=y/m}else{aim.on=true;aim.a=Math.atan2(y,x)}};
onpointerup=onpointercancel=e=>{const t=touch[e.pointerId];if(t){if(t.left)move.x=move.y=0;else aim.on=false;delete touch[e.pointerId]}};
onkeydown=e=>key[e.key.toLowerCase()]=1;onkeyup=e=>key[e.key.toLowerCase()]=0;
window.pauseGame=()=>{if(state==='play')show('JEDA',[],[['Lanjut',resume]])};
let last=0;function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;if(state==='play')update(dt);if(P)draw();requestAnimationFrame(loop)}
menu();requestAnimationFrame(loop);
