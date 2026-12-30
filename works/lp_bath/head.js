/* 最初の描画の前に、前に選んだ香りの色へ替える */
(()=>{const R=document.documentElement;R.classList.add('js');let s;try{s=localStorage.yu_scent}catch(e){}if(!R.dataset.fix)R.dataset.s=/^(lemon|hinoki|rose|lav)$/.test(s)?s:'lemon'})();
