/* Pilates Studio sowa v3 — 動き(素のJS・ライブラリなし)
   根拠は ../research/analysis_v3.md の実装仕様(S-番号) */
(() => {
  const root = document.documentElement;
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  /* S-F: 読み込み後にFVの順番演出を開始 */
  const start = () => requestAnimationFrame(() => body.classList.add('is-loaded'));
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
  setTimeout(start, 2500); // 画像が遅くても2.5秒で必ず始める

  /* S-R: スクロールで出す(IntersectionObserver)。同じ群の中は0.1秒ずつずらす */
  document.querySelectorAll('[data-stagger]').forEach(g => {
    [...g.querySelectorAll(':scope > [data-reveal]')].forEach((el, i) => el.style.setProperty('--i', i));
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      const p = e.target.closest('.steps'); if (p) p.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
  document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));

  /* S-P: 写真のゆっくりした視差(transformだけ・画面内のものだけ計算) */
  const pEls = [...document.querySelectorAll('[data-parallax]')];
  const visible = new Set();
  const pio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)), { rootMargin: '20% 0px' });
  pEls.forEach(el => pio.observe(el));
  let ticking = false;
  const parallax = () => {
    ticking = false;
    if (reduce || innerWidth < 768) return;
    const vh = innerHeight;
    visible.forEach(el => {
      const r = el.getBoundingClientRect();
      const center = r.top + r.height / 2 - vh / 2;
      const speed = parseFloat(el.dataset.parallax) || 0.1;
      el.style.transform = `translate3d(0, ${(-center * speed).toFixed(1)}px, 0)`;
    });
  };

  /* S-N / S-C1: ヘッダーの背景、FVを過ぎたら固定の予約を出す、フッター付近では隠す */
  const hd = document.querySelector('.hd');
  const fv = document.getElementById('fv');
  const finalSec = document.getElementById('reserve');
  const onScroll = () => {
    const y = scrollY;
    hd.classList.toggle('is-scrolled', y > 40);
    const fvBottom = fv.offsetTop + fv.offsetHeight;
    body.classList.toggle('cta-on', y > fvBottom - innerHeight * 0.3);
    const fr = finalSec.getBoundingClientRect();
    body.classList.toggle('cta-hide', fr.top < innerHeight * 0.6);
    if (!ticking) { ticking = true; requestAnimationFrame(parallax); }
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* S-N2: ハンバーガーとドロワー */
  const burger = document.querySelector('.burger');
  const drawer = document.getElementById('drawer');
  drawer.querySelectorAll('li').forEach((li, i) => li.style.setProperty('--i', i));
  const setMenu = open => {
    body.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    drawer.setAttribute('aria-hidden', !open);
    body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!body.classList.contains('is-open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* S-S: ページ内リンクはヘッダーの高さを引いてなめらかに移動 */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      setMenu(false);
      const top = t.getBoundingClientRect().top + scrollY - hd.offsetHeight + 1;
      scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* S-SL: 声のスライダー(5.5秒ごと・前後ボタン・スワイプ・触れたら止まる) */
  const track = document.querySelector('.v-track');
  if (track) {
    const items = [...track.children];
    const count = document.querySelector('.v-count b');
    let idx = 0, timer = null;
    const maxIdx = () => {
      const vp = track.parentElement.clientWidth;
      const step = items[1].offsetLeft - items[0].offsetLeft;
      const visibleN = Math.max(1, Math.floor((vp + 8) / step));
      return Math.max(0, items.length - visibleN);
    };
    const go = i => {
      const m = maxIdx();
      idx = i > m ? 0 : i < 0 ? m : i;
      const step = items[1].offsetLeft - items[0].offsetLeft;
      track.style.transform = `translate3d(${-idx * step}px,0,0)`;
      count.textContent = String(idx + 1).padStart(2, '0');
    };
    const play = () => { if (reduce) return; stop(); timer = setInterval(() => go(idx + 1), 5500); };
    const stop = () => clearInterval(timer);
    document.querySelector('.v-next').addEventListener('click', () => { go(idx + 1); play(); });
    document.querySelector('.v-prev').addEventListener('click', () => { go(idx - 1); play(); });
    track.addEventListener('mouseenter', stop); track.addEventListener('mouseleave', play);
    let sx = null;
    track.addEventListener('touchstart', e => { sx = e.touches[0].clientX; stop(); }, { passive: true });
    track.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1));
      sx = null; play();
    });
    addEventListener('resize', () => go(idx));
    new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? play() : stop())).observe(track);
  }
})();
