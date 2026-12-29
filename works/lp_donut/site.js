(()=>{const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],R=document.documentElement,RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const F={ichigo:['いちごミルク',320,['小麦','卵','乳']],choco:['ビターチョコ',330,['小麦','卵','乳']],lemon:['レモンピール',300,['小麦','大豆']],matcha:['抹茶くるみ',360,['小麦','卵','乳','くるみ']],blue:['ブルーベリー',340,['小麦','乳']],sugar:['米粉のおさとう',260,['卵','乳']]};
const KEYS=Object.keys(F),ALL=['小麦','卵','乳','くるみ','大豆'],BOXFEE=60,yen=n=>n.toLocaleString('ja-JP');
/* 営業時間と揚げたて（日本時間・水曜休み） */
const OPEN=540,CLOSE=1080,BATCH=[540,660,810,930],hm=m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0'),WD='日月火水木金土';
const status=(d,m)=>{const work=d!=3,open=work&&m>=OPEN&&m<CLOSE;let next=work?BATCH.find(b=>b>m):undefined,day=0;if(next===undefined){day=1;while((d+day)%7==3)day++;next=BATCH[0]}
 return{open,next,day,wait:next-m+day*1440,when:(day==0?'今日の':day==1?'明日の':WD[(d+day)%7]+'曜日の')+hm(next)}};
const jst=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Tokyo',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return[['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),+p.hour*60+ +p.minute]};
const paint=(d,m)=>{const s=status(d,m);R.classList.toggle('is-openshop',s.open);$$('[data-open]').forEach(e=>e.textContent=s.open?'ただいま営業中':'ただいま閉店中');
 $$('[data-next]').forEach(e=>e.textContent=s.when);$$('[data-wait]').forEach(e=>e.textContent=s.day?'':s.wait<60?`あと${s.wait}分です。`:`あと${Math.floor(s.wait/60)}時間${s.wait%60?s.wait%60+'分':''}です。`);
 $$('[data-batch]').forEach(e=>{const b=+e.dataset.batch;e.classList.toggle('next',!s.day&&b==s.next);e.classList.toggle('done',d!=3&&b<=m)});
 $$('[data-hand]').forEach(e=>e.style.transform=`rotate(${Math.max(0,Math.min(540,m-OPEN))/540*300-150}deg)`)};
const tick=()=>paint(...jst());tick();setInterval(tick,20000);
/* 箱（3ページで同じ中身を持つ） */
let box;try{box=JSON.parse(localStorage.wappo_box||'[]')}catch(e){box=[]}
box=Array.from({length:6},(_,i)=>F[box?.[i]]?box[i]:null);
const save=()=>{try{localStorage.wappo_box=JSON.stringify(box)}catch(e){}},cnt=()=>box.filter(Boolean).length;
const calc=b=>{const k=b.filter(Boolean),sum=k.reduce((a,x)=>a+F[x][1],0),fee=k.length&&k.length<6?BOXFEE:0;return{n:k.length,sum,fee,total:sum+fee,al:ALL.filter(a=>k.some(x=>F[x][2].includes(a)))}};
let avoid=new Set();const hit=k=>F[k][2].some(a=>avoid.has(a));
const say=t=>{const e=$('#live-msg');if(e){e.textContent=t;e.classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>e.classList.remove('on'),2600)}};
function draw(){const c=calc(box);$$('[data-count]').forEach(e=>e.textContent=c.n);$$('.box-btn').forEach(e=>e.setAttribute('aria-label',`箱を見る。いま${c.n}個`));
 $$('.box[data-live] .slot').forEach((s,i)=>{const k=box[i];if((s.dataset.k||'')==(k||''))return;s.dataset.k=k||'';s.innerHTML=k?`<img src="img/top_${k}.webp" alt="" width="480" height="475">`:'';s.setAttribute('aria-label',k?`${i+1}番目 ${F[k][0]}を箱から出す`:`${i+1}番目 空き`);s.disabled=!k});
 $$('[data-total]').forEach(e=>{const a=+e.dataset.v||0;e.dataset.v=c.total;if(RM||a==c.total||document.hidden){e.textContent=yen(c.total);return}const t0=performance.now(),id=e.dataset.id=Math.random();(function f(t){if(e.dataset.id!=id)return;const q=Math.min(1,Math.max(0,t-t0)/380);e.textContent=yen(Math.round(a+(c.total-a)*(1-(1-q)**3)));if(q<1)requestAnimationFrame(f)})(t0)});
 $$('[data-fee]').forEach(e=>e.textContent=c.n==6?'6個そろったので、箱代は0円です。':c.n?`箱代${BOXFEE}円を含みます。あと${6-c.n}個で箱代が0円に。`:'好きなドーナツを選んでください。');
 $$('.sum-al li').forEach(li=>{const on=c.al.includes(li.dataset.a);li.classList.toggle('on',on);li.classList.toggle('warn',on&&avoid.has(li.dataset.a))});
 $$('[data-al]').forEach(e=>e.textContent=c.n?'この箱に入っている物：'+c.al.join('・'):'まだ何も入っていません。');
 $$('[data-need1]').forEach(e=>e.disabled=!c.n);$$('.tile').forEach(t=>{const n=box.filter(x=>x==t.dataset.k).length,b=$('.tile-n',t);b.textContent=n?`箱に${n}個`:'';t.classList.toggle('off',hit(t.dataset.k))});
 $$('[data-add]').forEach(b=>b.classList.toggle('full',c.n==6))}
function add(k,from){const i=box.indexOf(null);if(i<0){say('箱がいっぱいです。入れ替える時は、箱のドーナツを押してください。');return false}box[i]=k;save();draw();say(`${F[k][0]}を入れました。いま${cnt()}個です。`);
 const s=$$('.box[data-live] .slot')[i],vis=s&&s.getBoundingClientRect(),tg=vis&&vis.width&&vis.top<innerHeight&&vis.bottom>0?s:$$('.box-btn').find(e=>e.offsetWidth);
 if(from&&tg&&!RM){const a=from.getBoundingClientRect(),b=tg.getBoundingClientRect(),g=document.createElement('img');g.src=`img/top_${k}.webp`;g.className='fly';g.alt='';g.style.cssText=`width:${b.width}px;left:${b.left}px;top:${b.top+(b.height-b.width)/2}px`;document.body.append(g);const im=tg==s&&$('img',s);if(im)im.style.opacity=0;
  const dx=a.left+a.width/2-b.left-b.width/2,dy=a.top+a.height/2-b.top-b.height/2,sc=Math.min(3,a.width/b.width);
  g.animate([{transform:`translate(${dx}px,${dy}px) scale(${sc}) rotate(0)`,easing:'cubic-bezier(.3,0,.6,1)'},{transform:`translate(${dx*.4}px,${dy*.4-120}px) scale(${1+sc*.3}) rotate(200deg)`,offset:.55,easing:'cubic-bezier(.4,0,.7,1)'},{transform:'none'}],{duration:620}).onfinish=()=>{g.remove();if(im)im.style.opacity='';tg.animate([{transform:'scale(1)'},{transform:'scale(1.12,.86)'},{transform:'scale(.96,1.05)'},{transform:'scale(1)'}],{duration:340})}}
 return true}
document.addEventListener('click',e=>{const a=e.target.closest('[data-add]');if(a){const t=a.closest('.tile,.info');add(a.dataset.add,t&&$('img.pic',t)||a);return}
 const s=e.target.closest('.box[data-live] .slot');if(s&&s.dataset.k){const i=$$('.slot',s.parentNode).indexOf(s),k=box[i];box[i]=null;save();draw();say(`${F[k][0]}を箱から出しました。`)}});
$('#omakase')?.addEventListener('click',()=>{const ok=KEYS.filter(k=>!hit(k));if(!ok.length){say('条件に合うドーナツがありません。');return}const q=[...ok].sort(()=>Math.random()-.5);let j=0;const go=()=>{if(box.includes(null)&&add(q[j++%q.length]))setTimeout(go,RM?0:130)};if(!box.includes(null))box.fill(null);go()});
$('#empty')?.addEventListener('click',()=>{box.fill(null);save();draw();say('箱を空にしました。')});
$$('[name=avoid]').forEach(c=>c.addEventListener('change',()=>{avoid=new Set($$('[name=avoid]:checked').map(x=>x.value));const ok=KEYS.filter(k=>!hit(k));$('#avoid-msg').textContent=avoid.size?(ok.length?`${[...avoid].join('・')}を使わないドーナツは${ok.length}種類です。`:'すべてのドーナツに、選んだ物が入っています。'):'避けたい物を選ぶと、入っているドーナツが薄くなります。';draw()}));
$$('[name=color]').forEach(c=>c.addEventListener('change',()=>{$('.packer').style.setProperty('--bx',c.value)}));
const pk=$('.packer');if(pk){const shut=v=>{pk.classList.toggle('shut',v);$('.receipt').hidden=!v;$('#pack').hidden=v;$$('.slot',pk).forEach(s=>s.tabIndex=v?-1:0)};
 $('#pack').addEventListener('click',()=>{const c=calc(box),g={};box.filter(Boolean).forEach(k=>g[k]=(g[k]||0)+1);$('#rc').innerHTML=Object.entries(g).map(([k,n])=>`<li><span>${F[k][0]}</span><span>${n}個</span><span>${yen(F[k][1]*n)}円</span></li>`).join('')+`<li><span>箱代</span><span></span><span>${c.fee}円</span></li>`;$('#rt').textContent=yen(c.total);$('#ra').textContent=c.al.join('・');shut(true);setTimeout(()=>$('.receipt').focus({preventScroll:true}),50);if(innerWidth<=1080)$('.boxwrap').scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})});
 $('#reopen').addEventListener('click',()=>{shut(false);$('#pack').focus()})}
draw();
/* 1枚目の味の切り替わり */
const flow=(sec,n)=>{if(!sec)return;const it=[...'pane info pick word'.split(' ').map(c=>$$('.'+c,sec))],C=(sec.dataset.colors||'').split(',').filter(Boolean);let cur=-1;
 const f=()=>{const r=sec.getBoundingClientRect(),p=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)))*(n-1),i=Math.round(p);sec.style.setProperty('--p',p.toFixed(3));if(C.length){const a=Math.min(n-2,Math.floor(p)),t=Math.min(1,Math.max(0,(p-a-.25)/.5));sec.style.setProperty('--bg',C[a]);sec.style.setProperty('--bg2',C[a+1]);sec.style.setProperty('--t',t*t)}
  if(i!=cur){cur=i;it.forEach(g=>g.forEach((e,j)=>{e.classList.toggle('on',j==i);if(e.matches('.pane,.info'))e.inert=j!=i;if(e.matches('.pick'))e.setAttribute('aria-current',j==i)}));sec.dataset.i=i}};
 addEventListener('scroll',f,{passive:true});addEventListener('resize',f);f();
 it[2].forEach((b,j)=>b.addEventListener('click',()=>scrollTo({top:sec.offsetTop+(sec.offsetHeight-innerHeight)*j/(n-1),behavior:RM?'auto':'smooth'})))};
flow($('.story'),6);flow($('.making'),5);
/* 転がるドーナツ */
const roll=$('.roll');if(roll&&!RM){const im=$$('img',roll);const f=()=>{const r=roll.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50)return;const x=(innerHeight-r.top)*.55,d=im[0].offsetWidth;roll.style.setProperty('--x',x+'px');roll.style.setProperty('--r',x/(Math.PI*d)*360+'deg')};addEventListener('scroll',f,{passive:true});f()}
/* 出てくる動き */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});$$('.reveal').forEach(e=>io.observe(e));
/* スマホのメニュー */
const bg=$('.burger'),dr=$('.drawer');const menu=v=>{R.classList.toggle('is-menu',v);bg.setAttribute('aria-expanded',v);bg.setAttribute('aria-label',v?'メニューを閉じる':'メニューを開く');dr.inert=!v};
bg.addEventListener('click',()=>menu(!R.classList.contains('is-menu')));addEventListener('keydown',e=>{if(e.key=='Escape'&&R.classList.contains('is-menu')){menu(false);bg.focus()}});
/* ページの切り替わり：ドーナツの輪が広がって、まんなかの穴から次のページが見える */
const ir=$('.iris'),lb=$('b',ir);const enter=()=>{if(!R.classList.contains('cover'))return;const end=()=>{R.classList.remove('cover')};if(RM||!ir.animate)return end();const a=ir.animate([{'--h':'0px'},{'--h':'9vmax',offset:.3,easing:'cubic-bezier(.7,0,.3,1)'},{'--h':'76vmax'}],{duration:760,fill:'forwards',easing:'ease-out'});lb.animate([{opacity:1},{opacity:0,offset:.15},{opacity:0}],{duration:760,fill:'forwards'});a.onfinish=()=>{end();ir.getAnimations({subtree:true}).forEach(x=>x.cancel())}};
if(document.readyState=='complete')enter();else{addEventListener('load',enter);setTimeout(enter,1800)}
addEventListener('pageshow',e=>{if(e.persisted){R.classList.remove('cover','leaving');ir.getAnimations({subtree:true}).forEach(x=>x.cancel());menu(false)}});
document.addEventListener('click',e=>{const a=e.target.closest('a[data-go]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button||RM||!ir.animate)return;const u=new URL(a.href);if(u.pathname==location.pathname){menu(false);return}e.preventDefault();if(R.classList.contains('leaving'))return;
 const [c,l]=a.dataset.go.split('|');try{sessionStorage.wappo_go=c+'|'+l}catch(x){}ir.style.setProperty('--ic',c);lb.textContent=l;R.classList.add('leaving');
 ir.animate([{'--o':'0px','--h':'0px'},{'--o':'26vmax','--h':'9vmax',offset:.42,easing:'cubic-bezier(.6,0,.3,1)'},{'--o':'76vmax','--h':'0px'}],{duration:620,fill:'forwards',easing:'ease-out'});lb.animate([{opacity:0},{opacity:0,offset:.7},{opacity:1}],{duration:620,fill:'forwards'});setTimeout(()=>location.href=a.href,650)});
/* お問い合わせ（送信はしない） */
$('#contact')?.addEventListener('submit',e=>{e.preventDefault();const f=e.target;let bad=null;$$('[required]',f).forEach(i=>{const er=$('#'+i.id+'-e'),m=!i.value.trim()?'ここを書いてください。':i.type=='email'&&!/^\S+@\S+\.\S+$/.test(i.value)?'メールアドレスの形を確かめてください。':'';er.textContent=m;i.setAttribute('aria-invalid',!!m);if(m&&!bad)bad=i});if(bad){bad.focus();return}$('#sent').hidden=false;$('#sent').focus()});
window.wappo={F,calc,status,paint,box:()=>box,ok:KEYS}})();
(()=>{const b=document.querySelector('.bar'),p=document.querySelector('.packer');if(b&&p)new IntersectionObserver(e=>b.classList.toggle('hide',e[0].isIntersecting||e[0].boundingClientRect.top<0)).observe(p)})();
