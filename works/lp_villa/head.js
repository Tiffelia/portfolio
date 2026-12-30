/* 最初の描画の前に言葉を決める。ページ間で写真が広がる移動の下ごしらえもここ */
(()=>{const R=document.documentElement;let l=new URLSearchParams(location.search).get('lang');try{l=l||localStorage.yochi}catch(e){}l=l=='en'?'en':'ja';R.lang=l;document.title=R.dataset[l];R.classList.add('js');
const key=u=>(/villa-(\w+)\.html/.exec(u||'')||[])[1],fig=(k,hero)=>{const a=[...document.querySelectorAll('.vt')].filter(e=>e.dataset.v==k);return (hero?a.find(e=>e.matches('.vhero')):a.find(e=>!e.matches('.vhero')&&e.getClientRects().length&&(r=>r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight)(e.getBoundingClientRect())))||null},
name=(e,vt)=>{if(!e)return;e.style.viewTransitionName='photo';vt.finished.finally(()=>e.style.viewTransitionName='')};
/* 出る側：行き先の家の写真に名前を付ける。家から戻る時は1枚目に付ける */
addEventListener('pageswap',e=>{if(!e.viewTransition||!e.activation)return;const to=key(e.activation.entry.url),me=key(location.href);name(to&&fig(to)||me&&fig(me,1),e.viewTransition)});
/* 入る側 */
addEventListener('pagereveal',e=>{if(!e.viewTransition)return;R.classList.add('vtin');const me=key(location.href),fr=key(window.navigation&&navigation.activation&&navigation.activation.from&&navigation.activation.from.url);name(me?fig(me,1):fr&&fig(fr),e.viewTransition)})})();
