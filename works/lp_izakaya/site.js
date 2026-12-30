(()=>{const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],R=document.documentElement,RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const yen=n=>n.toLocaleString('ja-JP'),pad=n=>String(n).padStart(2,'0'),hm=m=>Math.floor(m/60)+':'+pad(m%60),WD='日月火水木金土',emit=(n,d)=>dispatchEvent(new CustomEvent(n,{detail:d}));
const HY=window.HY=window.HY||{};HY.h=R.dataset.t=='night'?20:12;
/* ── 昼と夜 ── */
const isNight=()=>R.dataset.t=='night';
function apply(t){R.dataset.t=t;try{localStorage.hinoyoi_t=t}catch(e){}$$('[data-flip]').forEach(b=>{b.setAttribute('aria-checked',t=='night')});$('meta[name=theme-color]').content=t=='night'?'#17151f':'#f6efe2';emit('hy:theme',{t})}
/* のれんが5枚、少しずつずれて下りる */
const noren=n=>{const F=[];for(let k=0;k<=14;k++){const p=[[0,0]];for(let i=0;i<n;i++){const q=Math.min(1,Math.max(0,(k/14*1.5-i*.5/(n-1))/1)),y=(1-(1-q)**3)*102;p.push([i*100/n,y],[(i+1)*100/n+.05,y])}p.push([100,0]);F.push('polygon('+p.map(([x,y])=>`${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',')+')')}return F};
let busy=false;function flip(t){if(t==R.dataset.t||busy)return;if(HY.lapse){HY.lapse(t);return}
 if(RM||!document.startViewTransition){apply(t);return}busy=true;R.classList.add('norening');const v=document.startViewTransition(()=>apply(t));v.ready.then(()=>R.animate({clipPath:noren(innerWidth<600?4:7)},{duration:950,easing:'linear',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});v.finished.finally(()=>{busy=false;R.classList.remove('norening')})}
$$('[data-flip]').forEach(b=>b.addEventListener('click',()=>flip(isNight()?'day':'night')));$$('[data-to]').forEach(b=>b.addEventListener('click',()=>flip(b.dataset.to)));
/* ── 営業中か（日本時間・火曜休み） ── */
const jst=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return{d:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),m:+p.hour*60+ +p.minute,iso:`${p.year}-${p.month}-${p.day}`}};
const status=(d,m)=>{if(d!=2){if(m>=660&&m<900)return['昼の営業中','15時まで'];if(m>=1020&&m<1440)return['夜の営業中','24時まで'];if(m<660)return['準備中','今日は11時から'];return['仕込み中','夜は17時から']}return['火曜はお休み','水曜の11時から']};HY.status=status;
const tick=()=>{const n=jst(),s=status(n.d,n.m);$$('[data-st]').forEach(e=>e.textContent=s[0]);$$('[data-st2]').forEach(e=>e.textContent=s[1]);R.classList.toggle('is-open',/営業中/.test(s[0]));$$('.bar24 .now').forEach(e=>e.style.left=n.m/14.4+'%');$$('[data-wd]').forEach(e=>e.classList.toggle('today',+e.dataset.wd==n.d))};tick();setInterval(tick,20000);
/* ── メニュー ── */
const bg=$('.burger');if(bg){const set=o=>{R.classList.toggle('is-menu',o);bg.setAttribute('aria-expanded',o);bg.setAttribute('aria-label',o?'メニューを閉じる':'メニューを開く')};bg.onclick=()=>set(!R.classList.contains('is-menu'));addEventListener('keydown',e=>{if(e.key=='Escape'&&R.classList.contains('is-menu')){set(false);bg.focus()}});matchMedia('(min-width:1000px)').addEventListener('change',()=>set(false))}
/* ── 出てくる動き ── */
if(!RM&&'IntersectionObserver'in window){R.classList.add('mo');const io=new IntersectionObserver(L=>L.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -12% 0px'});$$('.rv').forEach(e=>io.observe(e))}
/* ── トップ：時刻のつまみ ── */
const hero=$('.hero');if(hero){const rg=$('#time'),cap=$('#cap'),clk=$('#clk');
 const CAP={11:'のれんを出す',12:'お昼で、いちばん混む',13:'日なたが、机まで伸びる',14:'そばが、そろそろ終わる',15:'のれんを、いったん下ろす',16:'炭をおこす',17:'ちょうちんに火が入る',18:'一本目の串が焼ける',19:'カラオケの画面がつく',20:'夜で、いちばんにぎやか',21:'刺身の皿が、空になる',22:'お酒が、ゆっくりになる',23:'最後の一杯',24:'おやすみなさい'};
 const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),RD=[[11,'#f6efe2'],[14.5,'#faf0d6'],[16.2,'#fbdcae'],[17,'#f3b98a']],RN=[[17,'#4b2a3c'],[18.2,'#2f2140'],[20,'#17151f'],[24,'#100f18']];
 const mix=h=>{const K=h<17?RD:RN;let i=0;while(i<K.length-2&&h>K[i+1][0])i++;const q=Math.min(1,Math.max(0,(h-K[i][0])/(K[i+1][0]-K[i][0]))),a=hex(K[i][1]),b=hex(K[i+1][1]);return`rgb(${a.map((v,j)=>Math.round(v+(b[j]-v)*q))})`};
 let raf=0;const show=h=>{h=Math.min(24,Math.max(11,h));HY.h=h;const m=Math.round(h*60/5)*5,t=hm(m);rg.value=h;clk.textContent=t;cap.textContent=CAP[Math.floor(m/60)];rg.setAttribute('aria-valuetext',t+' '+cap.textContent);hero.style.setProperty('--sky',mix(h));hero.style.setProperty('--p',(h-11)/13);const n=h>=17?'night':'day';if(n!=R.dataset.t)apply(n);emit('hy:time',{h})};
 const run=(a,b,ms)=>{cancelAnimationFrame(raf);if(RM){show(b);return}const t0=performance.now();raf=requestAnimationFrame(function f(t){const q=Math.min(1,Math.max(0,t-t0)/ms),e=q<.5?2*q*q:1-(-2*q+2)**2/2;show(a+(b-a)*e);if(q<1)raf=requestAnimationFrame(f)})};
 rg.addEventListener('input',()=>{cancelAnimationFrame(raf);show(+rg.value)});HY.lapse=t=>run(HY.h,t=='night'?20:12,1700);
 $$('[data-h]').forEach(b=>b.addEventListener('click',()=>run(HY.h,+b.dataset.h,900)));const e=isNight()?20:12;show(RM?e:isNight()?17.2:11);if(!RM)setTimeout(()=>{if(!raf)run(HY.h,e,2200)},500);HY.show=show}
/* ── 席の予約（空席は見本の数） ── */
const SEATS={い:4,ろ:4,は:4,に:4,1:1,2:1,3:1,4:1,5:1,樽:3},IDS=['い','ろ','は','に','1','2','3','4','5','樽'];
const COURSE={day:[['tan','席だけ','料理は当日に選ぶ',0],['ajihu','あじの開き膳','焼き魚・小鉢・漬物',1180],['hako','二段の箱弁当','煮物と、まぜごはん',1600],['una','うなぎの小びつ','薬味とおだし付き',2400]],night:[['tan','席だけ','お通し400円がつきます',400],['kushi','串の宵','串5本・つくね・小鉢',3500],['sashi','刺身の宵','大皿の刺身・串3本・小鉢',4800]]};
const OPT={day:[['cafe','食後のコーヒー',250,'人']],night:[['nomi','飲み放題（2時間）',1800,'人'],['kara','カラオケ（1時間）',1000,'組']]};
const SLOT={day:[660,690,720,750,780,810,840],night:[1020,1050,1080,1110,1140,1170,1200,1230,1260,1290,1320]},DUR={day:60,night:120};
const rnd=s=>{let h=2166136261;for(const c of s){h^=c.codePointAt(0);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,1540483477);h^=h>>>15;return(h>>>0)/4294967296};
const bookings=(iso,t,id)=>{const w=new Date(iso+'T00:00Z').getUTCDay(),b=t=='day'?(w%6==0?.72:.45):(w>4?.85:.5),o=[];(t=='day'?[[660,3],[750,3]]:[[1020,4],[1170,5]]).forEach(([s,n],i)=>{const a=s+30*Math.floor(rnd(id+i+iso+t+'s')*n);if(rnd(iso+t+id+i)<b&&o.every(x=>a>=x+DUR[t]))o.push(a)});return o};
const has=(t,id)=>id!='樽'||t=='night',free=(iso,t,m,id)=>has(t,id)&&!bookings(iso,t,id).some(s=>s<m+DUR[t]&&m<s+DUR[t]),freeCap=(iso,t,m)=>IDS.reduce((a,id)=>a+(free(iso,t,m,id)?SEATS[id]:0),0);
const total=(t,n,c,opts)=>{const k=COURSE[t].find(x=>x[0]==c),L=[[k[0]=='tan'&&t=='night'?'お通し':k[1],k[3]*n]];OPT[t].forEach(o=>{if(opts.includes(o[0]))L.push([o[1],o[3]=='人'?o[2]*n:o[2]])});return{L,sum:L.reduce((a,x)=>a+x[1],0)}};
const pick=(sel,id,n)=>{if(sel.includes(id))return sel.filter(x=>x!=id);let s=[...sel,id];const cap=a=>a.reduce((q,x)=>q+SEATS[x],0);for(const x of sel)if(cap(s)-SEATS[x]>=n)s=s.filter(y=>y!=x);return s};
Object.assign(HY,{SEATS,IDS,COURSE,OPT,SLOT,DUR,bookings,free,freeCap,total,pick});
const bk=$('#bk');if(bk){const n0=jst(),base=new Date(n0.iso+'T00:00Z'),days=Array.from({length:14},(_,i)=>{const d=new Date(+base+(i+1)*864e5);return{iso:d.toISOString().slice(0,10),w:d.getUTCDay(),m:d.getUTCMonth()+1,d:d.getUTCDate()}});
 const q=new URLSearchParams(location.search),S={iso:days.find(d=>d.w!=2).iso,n:Math.min(8,Math.max(1,+q.get('n')||2)),m:0,sel:[],c:{day:'tan',night:'tan'},o:{day:[],night:[]}};
 const T=()=>R.dataset.t,cap=()=>S.sel.reduce((a,x)=>a+SEATS[x],0),dt=()=>days.find(d=>d.iso==S.iso),dl=()=>{const d=dt();return`${d.m}月${d.d}日（${WD[d.w]}）`},say=t=>{$('#live').textContent=t};
 const name=id=>/\d/.test(id)?`カウンター${id}番`:id=='樽'?'立ち飲みの樽':`${id}の机`;
 const sees={い:'窓ぎわの奥。昼は日なた、夜は街の灯りが見えます。',ろ:'入り口に近い窓ぎわ。外がよく見えます。',は:'お店のまん中。棚と画面のどちらも見えます。',に:'カウンターの前。焼き場の近くです。',樽:'カラオケの画面のすぐ前。立ち飲みです。'};
 const okSlot=m=>freeCap(S.iso,T(),m)>=S.n;
 $('#days').innerHTML=days.map(d=>`<button type="button" role="radio" data-iso="${d.iso}" ${d.w==2?'disabled':''} class="${d.w==0?'sun':d.w==6?'sat':''}"><small>${d.m}/</small><b>${d.d}</b><i>${d.w==2?'休み':WD[d.w]}</i></button>`).join('');
 function draw(){const t=T();if(!S.m||!SLOT[t].includes(S.m)||!okSlot(S.m)){const pref=t=='day'?720:1140;S.m=okSlot(pref)?pref:SLOT[t].find(okSlot)||0}
  S.sel=S.sel.filter(id=>S.m&&free(S.iso,t,S.m,id));
  $$('#days button').forEach(b=>{const on=b.dataset.iso==S.iso;b.setAttribute('aria-checked',on)});$('#num').textContent=S.n;$('#less').disabled=S.n<2;$('#more').disabled=S.n>7;
  const f=document.activeElement?.dataset?.m;$('#slots').innerHTML=SLOT[t].map(m=>{const c=freeCap(S.iso,t,m),o=c>=S.n;return`<button type="button" role="radio" data-m="${m}" aria-checked="${m==S.m}" ${o?'':'disabled'}><b>${hm(m)}</b><i>${o?`空き${c}`:'満席'}</i></button>`}).join('');if(f)$(`#slots [data-m="${f}"]`)?.focus();
  $$('#plan [data-s]').forEach(g=>{const id=g.dataset.s,fr=!!S.m&&free(S.iso,t,S.m,id),on=S.sel.includes(id);g.classList.toggle('no',!fr);g.classList.toggle('on',on);g.toggleAttribute('hidden',!has(t,id));g.style.display=has(t,id)?'':'none';g.setAttribute('aria-disabled',!fr);g.setAttribute('aria-pressed',on);g.setAttribute('aria-label',`${name(id)}、${SEATS[id]}人まで、${fr?'空いています':'うまっています'}`)});
  const left=S.n-cap();$('#pickmsg').textContent=!S.sel.length?'空いている席を押してください。':left>0?`あと${left}人分の席を選んでください。`:`${S.sel.map(name).join('・')}に決まりました。`;
  const last=S.sel.at(-1);$('#viewcap').textContent=last?`${name(last)}から見た、${hm(S.m)}の店内。${sees[last]||'焼き場と酒の棚が、目の前です。'}`:'席を選ぶと、その席からの眺めに変わります。';$('#back').hidden=!last;
  $('#courses').innerHTML=COURSE[t].map(c=>`<label class="co"><input type="radio" name="co" value="${c[0]}" ${S.c[t]==c[0]?'checked':''}><span><b>${c[1]}</b><i>${c[2]}</i></span><em>${c[0]=='tan'&&t=='day'?'0円':yen(c[3])+'円'}<small>1人</small></em></label>`).join('');
  $('#opts').innerHTML=OPT[t].map(o=>{const ng=o[0]=='nomi'&&S.c.night=='tan'||o[0]=='kara'&&(S.m<1140||S.m>1230);if(ng)S.o[t]=S.o[t].filter(x=>x!=o[0]);const why=!ng?`1${o[3]}`:o[0]=='nomi'?'コースにつけられます':'19時から20時半の席で選べます';return`<label class="co ${ng?'ng':''}"><input type="checkbox" value="${o[0]}" ${S.o[t].includes(o[0])?'checked':''} ${ng?'disabled':''}><span><b>${o[1]}</b><i>${why}</i></span><em>+${yen(o[2])}円</em></label>`}).join('');
  const r=total(t,S.n,S.c[t],S.o[t]);$('#s-when').textContent=S.m?`${dl()} ${hm(S.m)}〜${hm(S.m+DUR[t])}`:`${dl()}満席`;$('#s-n').textContent=`${S.n}人`;$('#s-seat').textContent=S.sel.length?S.sel.map(name).join('・'):'まだ選んでいません';$('#s-list').innerHTML=r.L.map(x=>`<li><span>${x[0]}</span><span>${yen(x[1])}円</span></li>`).join('');$('#s-sum').textContent=yen(r.sum);
  const ok=S.m&&S.sel.length&&left<=0;$('#go').disabled=!ok;$('#go').textContent=ok?'この内容を確かめる':'席を選んでください';if(S.m){HY.h=S.m/60;emit('hy:time',{h:S.m/60})}}
 const seat=()=>emit('hy:seat',{ids:S.sel,look:S.sel.at(-1)||null});
 const rad=(box,fn)=>{box.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)fn(b)});box.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const L=$$('button:not(:disabled)',box),i=L.indexOf(document.activeElement),b=L[(i+d+L.length)%L.length];b.focus();fn(b)})};
 const re=()=>{const a=S.sel.length;draw();seat();say('');if(a&&!S.sel.length)say('その時刻は、選んでいた席がうまっています。席を選び直してください。')};
 rad($('#days'),b=>{S.iso=b.dataset.iso;re()});rad($('#slots'),b=>{S.m=+b.dataset.m;re()});
 $('#less').onclick=()=>{S.n--;while(S.sel.length>1&&cap()-SEATS[S.sel[0]]>=S.n)S.sel.shift();re()};$('#more').onclick=()=>{S.n++;re()};
 const tap=g=>{if(g.getAttribute('aria-disabled')=='true'){say(`${name(g.dataset.s)}は、この時刻はうまっています。`);return}S.sel=pick(S.sel,g.dataset.s,S.n);draw();seat();say('')};
 $$('#plan [data-s]').forEach(g=>{g.addEventListener('click',()=>tap(g));g.addEventListener('keydown',e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();tap(g)}})});$('#back').onclick=()=>emit('hy:seat',{ids:S.sel,look:null});
 $('#courses').addEventListener('change',e=>{S.c[T()]=e.target.value;draw();$(`#courses [value=${e.target.value}]`).focus()});$('#opts').addEventListener('change',e=>{const t=T(),v=e.target.value;S.o[t]=e.target.checked?[...S.o[t],v]:S.o[t].filter(x=>x!=v);draw();$(`#opts [value=${v}]`)?.focus()});
 addEventListener('hy:theme',()=>{S.sel=[];S.m=0;draw();seat()});
 const dg=$('#slip');$('#go').onclick=()=>{const t=T(),r=total(t,S.n,S.c[t],S.o[t]);$('#slip-b').innerHTML=`<dl><dt>日時</dt><dd>${dl()}<br>${hm(S.m)}〜${hm(S.m+DUR[t])}</dd><dt>人数</dt><dd>${S.n}人</dd><dt>席</dt><dd>${S.sel.map(name).join('・')}</dd><dt>内容</dt><dd>${COURSE[t].find(c=>c[0]==S.c[t])[1]}${OPT[t].filter(o=>S.o[t].includes(o[0])).map(o=>'<br>'+o[1]).join('')}</dd></dl><p class="sum">目安<b>${yen(r.sum)}</b>円</p>`;dg.showModal()};$$('[data-close]').forEach(b=>b.onclick=()=>dg.close());dg.addEventListener('click',e=>{if(e.target==dg)dg.close()});
 HY.S=S;draw()}
/* ── 集まり：人数で席がうまる ── */
const ut=$('#ut');if(ut){const rg=$('#people'),O=['は','に','い','ろ','1','2','3','4','5','樽'];const plan=(n,t)=>{const L=[];let k=n;for(const id of O){if(!has(t,id))continue;const c=Math.min(k,SEATS[id]);L.push([id,c]);k-=c}return L};HY.plan=plan;
 const dr=()=>{const t=R.dataset.t,max=t=='night'?24:21;rg.max=max;if(+rg.value>max)rg.value=max;const n=+rg.value;$('#ppl').textContent=n;const p=Object.fromEntries(plan(n,t));$$('#ut [data-s]').forEach(g=>{const id=g.dataset.s;g.style.display=has(t,id)?'':'none';$$('.dot',g).forEach((d,i)=>d.classList.toggle('on',i<(p[id]||0)))});const pr=t=='night'?3500:1600;$('#utsum').textContent=yen(n*pr);$('#utmsg').textContent=n==max?'お店をまるごと使えます。':`のこり${max-n}席。${n>=15?'貸し切りの相談もできます。':'ほかのお客さまと同じ時間に使います。'}`;rg.style.setProperty('--f',(n-rg.min)/(max-rg.min))};rg.addEventListener('input',dr);addEventListener('hy:theme',dr);dr()}
if(R.classList.contains('top')){const s=()=>R.classList.toggle('scr',scrollY>innerHeight*.8);addEventListener('scroll',s,{passive:true});s()}
apply(R.dataset.t)})();
