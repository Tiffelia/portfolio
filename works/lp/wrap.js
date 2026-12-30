/* 日本語を文節で折り返す。word-break:auto-phrase が効かないブラウザ（Safari・Firefox）だけで動く */
(()=>{if(!window.Intl||!Intl.Segmenter||!window.CSS||CSS.supports('word-break','auto-phrase'))return;
const S=new Intl.Segmenter('ja',{granularity:'word'}),done=new WeakSet(),SKIP='script,style,svg,textarea,select,title,noscript',
P=/^(は|が|を|に|で|と|の|も|へ|や|か|から|まで|より|て|た|だ|ば|し|ので|のに|など|ます|です|ました|でした|には|では|とは|への|との|だけ|ながら|ほど|たら|なら|な|ない)$/,
end=s=>/[、。！？!?）」』…]$/.test(s)||P.test(s)||/[一-龠々][ぁ-ん]+$/.test(s),head=s=>/^[一-龠々〇ァ-ヶA-Za-z0-9０-９「『（]/.test(s);
const cut=t=>{const o=[];let c='',p='';for(const{segment:s}of S.segment(t)){if(c&&end(p)&&(head(s)||/^[はがをも]$/.test(p)&&/^[ぁ-ん]{2,}/.test(s)||/[、。！？]$/.test(p)&&!/^[、。！？!?）」』…\s]/.test(s))){o.push(c);c=''}c+=s;p=s}c&&o.push(c);return o};
const text=n=>{if(done.has(n))return;done.add(n);const e=n.parentElement;if(!e||!/[ぁ-ん]/.test(n.data)||n.data.trim().length<6||e.closest(SKIP)||getComputedStyle(e).writingMode!='horizontal-tb')return;
 const a=cut(n.data);e.style.wordBreak='keep-all';e.style.overflowWrap='anywhere';if(a.length<2)return;
 const f=document.createDocumentFragment();a.forEach((s,i)=>{i&&f.append(document.createElement('wbr'));const x=document.createTextNode(s);done.add(x);f.append(x)});n.replaceWith(f)};
const walk=r=>{if(r.nodeType==3)return text(r);if(r.nodeType!=1)return;const w=document.createTreeWalker(r,4),L=[];while(w.nextNode())L.push(w.currentNode);L.forEach(text)};
walk(document.body);new MutationObserver(M=>M.forEach(m=>m.addedNodes.forEach(n=>n.isConnected&&walk(n)))).observe(document.body,{childList:true,subtree:true})})();
