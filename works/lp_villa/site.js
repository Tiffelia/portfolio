(()=>{const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],R=document.documentElement,RM=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(v,a,b)=>Math.min(1,Math.max(0,(v-a)/(b-a)));
/* 言葉：字の種類・大きさ・縦横はCSSがhtmlのlangを見て組み替える。ページを移っても残る */
const mark=()=>$$('.lang [data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l==R.lang));mark();
const set=l=>{dispatchEvent(new Event('yochi:lang'));const m=$$('main>section').find(s=>s.getBoundingClientRect().bottom>90),k=m&&(90-m.getBoundingClientRect().top)/m.offsetHeight;R.lang=l;document.title=R.dataset[l];try{localStorage.yochi=l}catch(e){}mark();const u=new URL(location);if(u.searchParams.has('lang')){u.searchParams.delete('lang');history.replaceState(null,'',u)}
 if(m&&scrollY>0)scrollTo({top:m.getBoundingClientRect().top+scrollY+k*m.offsetHeight-90,behavior:'instant'});dispatchEvent(new Event('resize'))};
$$('.lang [data-l]').forEach(b=>b.onclick=()=>{const l=b.dataset.l;if(l==R.lang)return;!RM&&document.startViewTransition?document.startViewTransition(()=>set(l)):set(l)});
/* メニュー */
const mb=$('.mb'),mn=$('#menu'),P=$$('.mp img'),L=$$('#menu a'),pic=i=>P.forEach((p,j)=>p.classList.toggle('on',i==j));pic(Math.max(0,L.findIndex(a=>a.hasAttribute('aria-current'))));L.forEach((a,i)=>a.onmouseenter=a.onfocus=()=>pic(i));
const menu=o=>{R.classList.toggle('is-menu',o);mb.setAttribute('aria-expanded',o);$('main').inert=$('footer').inert=o};mb.onclick=()=>menu(!R.classList.contains('is-menu'));addEventListener('keydown',e=>{if(e.key=='Escape'&&R.classList.contains('is-menu')){menu(false);mb.focus()}});addEventListener('pageshow',()=>menu(false));
/* 段の札は1字ずつ出る */
if(!RM)$$('.dot.rv').forEach(d=>{const t=d.textContent;d.setAttribute('role','text');d.setAttribute('aria-label',t);d.innerHTML=[...t].map((c,i)=>`<u aria-hidden="true" style="--i:${i}">${c}</u>`).join('')});
/* 出てくる動き */
if(!RM&&'IntersectionObserver'in window){R.classList.add('mo');const io=new IntersectionObserver(E=>E.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);const i=$('img',e.target),go=()=>e.target.classList.add('in');i&&!i.complete?(i.loading='eager',i.decode().then(go,go)):go()}}),{rootMargin:'0px 0px -10% 0px'});$$('.rv').forEach(e=>io.observe(e))}
/* 線の図：部屋→家具10個→1つずつ消す→写真 */
const dr=$('.draw');if(dr&&!RM){const pin=$('.pin',dr),r=$$('.r',dr),f=$$('.f',dr),st=$$('.steps p:not(.dot)',dr),n=$('.cnt span',dr);
 const go=()=>{const b=dr.getBoundingClientRect(),p=cl(-b.top,-innerHeight*.5,b.height-innerHeight);if(b.top>innerHeight*1.2||b.bottom<-100)return;
  r.forEach((e,i)=>{const s=i/r.length*.2;e.style.strokeDashoffset=1-cl(p,s,s+.1)});let c=0;
  f.forEach((e,i)=>{const a=.2+i*.018,o=.46+(f.length-1-i)*.026,d=cl(p,a,a+.07),q=cl(p,o,o+.045);e.style.strokeDashoffset=q?-q*1.02:1-d;if(d>.5&&q<.5)c++});n.textContent=c;
  const q=cl(p,.77,.9);pin.style.setProperty('--p',q);r.forEach(e=>e.style.opacity=1-cl(p,.8,.92));pin.classList.toggle('lit',q>.45);const k=p<.45?0:p<.77?1:2;st.forEach((e,i)=>e.classList.toggle('on',i==k))};
 addEventListener('scroll',go,{passive:true});addEventListener('resize',go);go()}else if(dr){$$('.steps p:not(.dot)',dr).forEach((e,i)=>e.classList.toggle('on',i==2));$('.pin',dr).classList.add('lit')}
/* 上の帯：下へ動かすと隠れ、上へ戻すと地の色つきで出る（見出しと重ならない）。一番上だけ透明 */
const DK=$$('.hero,.ph,.cs,.full,.next,footer,.draw'),HD=$('header');let ly=scrollY,hold=0;
const hd=()=>{const y=Math.max(0,scrollY),e=DK.find(e=>{const r=e.getBoundingClientRect();return r.top<=30&&r.bottom>=66});R.classList.toggle('on-dark',!!e&&(!e.matches('.draw')||!!$('.pin.lit',e)));
 R.classList.toggle('hd-bar',y>8);if(y<=8)R.classList.remove('hd-off');else if(performance.now()>hold&&Math.abs(y-ly)>4)R.classList.toggle('hd-off',y>ly);ly=y};
HD.addEventListener('focusin',()=>R.classList.remove('hd-off'));addEventListener('yochi:lang',()=>{hold=performance.now()+1200});addEventListener('scroll',hd,{passive:true});addEventListener('resize',hd);hd();
/* 横に送る */
const tr=$('.trk');if(tr){const C=$$('.card',tr),B=$$('.ar button'),cur=()=>{const g=parseFloat(getComputedStyle(tr).scrollPaddingLeft)||0,end=tr.scrollLeft+tr.clientWidth>=tr.scrollWidth-2;let k=0,m=1e9;C.forEach((c,i)=>{const d=Math.abs(c.offsetLeft-tr.offsetLeft-g-tr.scrollLeft);if(d<m-1){m=d;k=i}});return end?C.length-1:k},
 up=()=>{const k=cur();C.forEach((c,i)=>c.classList.toggle('cur',i==k));$('.ar .cur').textContent='0'+(k+1);B[0].disabled=!k;B[1].disabled=k==C.length-1};B.forEach(b=>b.onclick=()=>{const c=C[Math.min(C.length-1,Math.max(0,cur()+ +b.dataset.d))];tr.scrollTo({left:c.offsetLeft-tr.offsetLeft-parseFloat(getComputedStyle(tr).scrollPaddingLeft),behavior:RM?'auto':'smooth'})});tr.addEventListener('scroll',up,{passive:true});addEventListener('resize',up);up()}
/* つかんで横に動かす */
$$('.mts').forEach(t=>{let x=null,s;t.onpointerdown=e=>{if(e.pointerType=='mouse'){x=e.clientX;s=t.scrollLeft;t.setPointerCapture(e.pointerId)}};t.onpointermove=e=>{if(x!=null)t.scrollLeft=s-(e.clientX-x)};t.onpointerup=t.onpointercancel=()=>x=null});
/* 間取り */
const pb=$$('.pl button');if(pb.length){const G=$$('.pd .rm'),on=i=>{pb.forEach((b,j)=>{b.classList.toggle('on',i==j);b.setAttribute('aria-pressed',i==j)});G.forEach((g,j)=>g.classList.toggle('on',i==j))};pb.forEach((b,i)=>b.onclick=b.onmouseenter=()=>on(i));G.forEach((g,i)=>g.onclick=()=>on(i));on(0)}
/* 問い合わせ：どこにも送らない */
const fm=$('form');if(fm){const v=new URLSearchParams(location.search).get('v'),q=$$('input[name=house]',fm);(q.find(i=>i.value==v)||q.at(-1)).checked=true;const ok=i=>{const b=i.value.trim()!=''&&i.checkValidity();i.setAttribute('aria-invalid',!b);$('#'+i.id+'-e').hidden=b;return b},I=$$('.fd input,.fd textarea',fm);I.forEach(i=>i.oninput=()=>i.hasAttribute('aria-invalid')&&ok(i));fm.onsubmit=e=>{e.preventDefault();const bad=I.filter(i=>!ok(i));if(bad.length)return bad[0].focus();fm.hidden=true;const d=$('.done');d.hidden=false;d.focus()}}
})();
