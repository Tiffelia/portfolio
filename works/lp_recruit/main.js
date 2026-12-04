/* ツチカ建設 採用LP（架空）— 動き（素のJS・ライブラリなし）
   根拠は ../research/analysis.md の実装仕様（S-番号） */
(() => {
  const root = document.documentElement;
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  /* S-F: 読み込み後にFVの順番演出 */
  let started = false;
  const start = () => { if (started) return; started = true; requestAnimationFrame(() => body.classList.add('is-loaded')); };
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
  setTimeout(start, 2500);

  /* S-NU: 数字のカウントアップ（1.6秒・最後にゆっくり） */
  const countUp = el => {
    const to = parseFloat(el.dataset.count); const dec = +(el.dataset.dec || 0);
    if (reduce) { el.textContent = to.toFixed(dec); return; }
    const t0 = performance.now(), dur = 1600;
    const tick = now => {
      const p = Math.min(1, (now - t0) / dur); const e = 1 - Math.pow(1 - p, 4);
      el.textContent = (to * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(tick);
    };
    el.textContent = (0).toFixed(dec); requestAnimationFrame(tick);
  };

  /* S-R: スクロールで出す。同じ群の中は0.08秒ずつずらす */
  document.querySelectorAll('[data-stagger]').forEach(g => {
    [...g.querySelectorAll(':scope > [data-reveal]')].forEach((el, i) => el.style.setProperty('--i', i));
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      e.target.querySelectorAll('[data-count]').forEach(countUp);
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0 });
  document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));

  /* S-P: 視差（transformだけ・画面内のものだけ計算・768未満は止める） */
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
      el.style.transform = `translate3d(0, ${(-center * (parseFloat(el.dataset.parallax) || 0.1)).toFixed(1)}px, 0)`;
    });
  };

  /* S-N / S-C1: ヘッダーの背景、FVを過ぎたら固定の応募ボタン、最後の応募区画では隠す */
  const hd = document.querySelector('.hd');
  const fv = document.getElementById('fv');
  const finalSec = document.getElementById('entry');
  const onScroll = () => {
    const y = scrollY;
    hd.classList.toggle('is-scrolled', y > 40);
    body.classList.toggle('cta-on', y > fv.offsetTop + fv.offsetHeight - innerHeight * 0.3);
    body.classList.toggle('cta-hide', finalSec.getBoundingClientRect().top < innerHeight * 0.6);
    if (!ticking) { ticking = true; requestAnimationFrame(parallax); }
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* S-N2: ハンバーガーとメニュー */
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
      scrollTo({ top: t.getBoundingClientRect().top + scrollY - hd.offsetHeight + 1, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* S-TB: 募集要項のタブ（矢印キー対応・下線が横に動く） */
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const tablist = document.querySelector('.tabs');
  const select = (i, focus) => {
    tabs.forEach((t, k) => {
      const on = k === i;
      t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      const p = document.getElementById(t.getAttribute('aria-controls'));
      p.hidden = !on; p.classList.toggle('is-on', on);
    });
    tablist.style.setProperty('--t', i);
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') select((i + 1) % tabs.length, true);
      if (e.key === 'ArrowLeft') select((i - 1 + tabs.length) % tabs.length, true);
    });
  });

  /* S-SL: 先輩の声のスライダー（6秒ごと・前後ボタン・スワイプ・触れたら止まる・画面外で止まる） */
  const track = document.querySelector('.v-track');
  if (track) {
    const items = [...track.children];
    const count = document.querySelector('.v-count b');
    let idx = 0, timer = null;
    const step = () => items[1].offsetLeft - items[0].offsetLeft;
    const maxIdx = () => {
      const vp = track.parentElement.clientWidth - parseFloat(getComputedStyle(track.parentElement).paddingLeft);
      return Math.max(0, items.length - Math.max(1, Math.floor((vp + 8) / step())));
    };
    const go = i => {
      const m = Math.max(maxIdx(), 0);
      idx = i > m ? 0 : i < 0 ? m : i;
      track.style.transform = `translate3d(${-idx * step()}px,0,0)`;
      count.textContent = String(idx + 1).padStart(2, '0');
    };
    const stop = () => clearInterval(timer);
    const play = () => { if (reduce) return; stop(); timer = setInterval(() => go(idx + 1), 6000); };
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
