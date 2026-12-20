/* 灯匙LP・ライブラリなし */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement;
  let ready = false;
  const load = () => { if (!ready) { ready = true; root.classList.add('is-loaded'); } };
  document.fonts ? document.fonts.ready.then(load) : load();
  setTimeout(load, 1200);

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.reveal,.reveal-ph').forEach(e => io.observe(e));

  /* ヘッダーと追従ボタン（料金表と最後の区画では隠す） */
  const hd = $('.hd'), fv = $('.fv'), ctas = $$('.side-cta,.sp-cta'), off = [$('#plan'), $('#final')];
  let wait = false;
  const onScroll = () => { wait = false;
    hd.classList.toggle('is-stuck', scrollY > 40);
    const hide = off.some(s => { const r = s.getBoundingClientRect(); return r.top < innerHeight * .7 && r.bottom > innerHeight * .25; });
    const show = scrollY > fv.offsetHeight * .7 && !hide && off[1].getBoundingClientRect().bottom > 0;
    ctas.forEach(c => c.classList.toggle('is-show', show));
  };
  addEventListener('scroll', () => { if (!wait) { wait = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  const burger = $('.burger'), drawer = $('.drawer');
  const menu = open => { root.classList.toggle('is-open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く'); drawer.inert = !open; };
  burger.onclick = () => menu(!root.classList.contains('is-open'));
  drawer.addEventListener('click', e => e.target.closest('a') && menu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('is-open')) { menu(false); burger.focus(); } });
  matchMedia('(min-width:1081px)').addEventListener('change', e => e.matches && menu(false));

  $$('.tabs button').forEach(b => b.onclick = () => {
    $$('.tabs button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.card').forEach(c => c.hidden = b.dataset.f !== 'all' && !c.dataset.s.split(' ').includes(b.dataset.f));
    $('.cards').scrollTo({ left: 0 });
  });

  /* 料金：通常の1食単価と送料。初回は品代の40%OFF */
  const unit = { 6: 780, 12: 720, 18: 690 }, ship = { 6: 880, 12: 0, 18: 0 };
  const yen = n => n.toLocaleString('ja-JP'), day = d => `${d.getMonth() + 1}月${d.getDate()}日`;
  const after = n => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
  const calc = ev => {
    const q = +$('[name=q]:checked').value, w = +$('[name=w]:checked').value;
    const full = unit[q] * q, first = Math.round(full * .6), s = ship[q];
    $('#p1').textContent = yen(first + s); $('#u1').textContent = yen(Math.round(first / q));
    $('#s1').textContent = s ? `送料${s}円込み` : '送料無料';
    $('#p2').textContent = yen(full + s); $('#u2').textContent = yen(unit[q]); $('#s2').textContent = s ? `${s}円（上の金額に含む）` : '無料';
    $('#d1').textContent = day(after(7)); $('#d2').textContent = day(after(7 + w * 7 - 5)); $('#d3').textContent = day(after(7 + w * 7));
    if (ev) { const p = $('#p1'); p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); }
  };
  $$('.sim input').forEach(i => i.addEventListener('change', calc));
  calc();
})();
