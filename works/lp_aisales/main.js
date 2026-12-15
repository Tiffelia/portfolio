/* 結文YUIBUMI LP / ライブラリなし・外部の読み込みなし */
(() => {
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* S-F読み込み：フォントがそろってから出す（最大1.2秒待つ） */
  const app = document.querySelector('.app');
  const typing = document.querySelector('.typing');
  const startApp = () => {
    if (reduce) { app.classList.add('is-scanned', 'is-drafted'); return; }
    const full = typing.dataset.text;
    typing.textContent = '';
    typing.classList.add('is-typing');
    let i = 0;
    const tick = () => {
      typing.textContent = full.slice(0, ++i);
      if (i < full.length) setTimeout(tick, 38);
      else {
        setTimeout(() => { typing.classList.remove('is-typing'); app.classList.add('is-scanned'); }, 350);
        setTimeout(() => app.classList.add('is-drafted'), 1150);
      }
    };
    setTimeout(tick, 900);
  };
  let loaded = false;
  const done = () => { if (loaded) return; loaded = true; body.classList.add('is-loaded'); startApp(); };
  if (reduce) done();
  else {
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(done));
    setTimeout(done, 1200);
  }

  /* S-Nヘッダー・S-C1追従ボタン */
  const hd = document.querySelector('.hd');
  const fv = document.querySelector('.fv');
  const cta = document.querySelector('#cta');
  const ft = document.querySelector('.ft');
  const side = document.querySelector('.side-cta');
  const sp = document.querySelector('.sp-cta');
  let pastFv = false, atEnd = false;
  const setCta = () => {
    const on = pastFv && !atEnd && !body.classList.contains('is-menu');
    side.classList.toggle('is-show', on);
    sp.classList.toggle('is-show', on);
  };
  new IntersectionObserver(([e]) => { pastFv = !e.isIntersecting; setCta(); }, { rootMargin: '-55% 0px 0px 0px' }).observe(fv);
  const endIo = new IntersectionObserver(() => {
    atEnd = [cta, ft].some(el => el.getBoundingClientRect().top < innerHeight * 0.85);
    setCta();
  }, { threshold: [0, 0.2] });
  endIo.observe(cta); endIo.observe(ft);

  /* 今いる区画をナビに表示 */
  const navLinks = [...document.querySelectorAll('.gnav a')];
  const secs = navLinks.map(a => document.querySelector(a.getAttribute('href')));
  const onScroll = () => {
    hd.classList.toggle('is-scrolled', scrollY > 24);
    const y = innerHeight * 0.35;
    let cur = -1;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < y) cur = i; });
    navLinks.forEach((a, i) => a.classList.toggle('is-cur', i === cur));
    if (atEnd !== ([cta, ft].some(el => el.getBoundingClientRect().top < innerHeight * 0.85))) {
      atEnd = !atEnd; setCta();
    }
  };

  /* S-P視差（FVの形だけ・768未満は止める） */
  const para = [...document.querySelectorAll('[data-parallax]')];
  const wide = matchMedia('(min-width: 768px)');
  let ticking = false;
  const frame = () => {
    ticking = false;
    onScroll();
    if (!reduce && wide.matches) {
      para.forEach(el => {
        const k = parseFloat(el.dataset.parallax);
        const base = el.classList.contains('s-pill') ? ' rotate(-28deg)' : '';
        el.style.transform = `translate3d(0,${(scrollY * k).toFixed(1)}px,0) rotate(${(scrollY * k * 0.4).toFixed(1)}deg)${base}`;
      });
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame);

  /* S-N2メニュー */
  const burger = document.querySelector('.burger');
  const drawer = document.querySelector('.drawer');
  const setMenu = (open) => {
    body.classList.toggle('is-menu', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    drawer.setAttribute('aria-hidden', !open);
    body.style.overflow = open ? 'hidden' : '';
    setCta();
  };
  burger.addEventListener('click', () => setMenu(!body.classList.contains('is-menu')));
  drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('is-menu')) { setMenu(false); burger.focus(); } });

  /* ページ内の移動だけ（送信・外部への移動はしない） */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      const t = id.length > 1 && document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      const y = id === '#top' ? 0 : t.getBoundingClientRect().top + scrollY - 64;
      scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* S-Rスクロールで出す（群の中で0.08秒ずつ） */
  const groups = new Map();
  document.querySelectorAll('.reveal,.reveal-ph').forEach(el => {
    const g = el.parentElement;
    const n = groups.get(g) || 0;
    groups.set(g, n + 1);
    if (!reduce) el.style.transitionDelay = (n * 0.08).toFixed(2) + 's';
  });
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    if (e.target.classList.contains('stat')) countUp(e.target.querySelector('[data-count]'));
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.reveal,.reveal-ph').forEach(el => (reduce ? el.classList.add('is-in') : io.observe(el)));
  // 出し終わったらtransition-delayを外して、ホバーの反応を遅らせない
  document.addEventListener('transitionend', e => {
    const el = e.target;
    if (el.classList && el.classList.contains('is-in') && e.propertyName === 'transform') el.style.transitionDelay = '';
  });

  /* 数字を数える（1.2秒・減速） */
  function countUp(el) {
    if (!el || reduce) return;
    const to = +el.dataset.count, t0 = performance.now(), d = 1200;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / d), v = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * v);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* S-PR料金の月払い／年払い */
  const billBtns = [...document.querySelectorAll('.bill-b')];
  const ind = document.querySelector('.bill-ind');
  const moveInd = () => {
    const on = billBtns.find(b => b.classList.contains('is-on'));
    ind.style.width = on.offsetWidth + 'px';
    ind.style.transform = `translateX(${on.offsetLeft - 4}px)`;
  };
  billBtns.forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.bill;
    billBtns.forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
    moveInd();
    document.querySelectorAll('.plan-pr b, .plan-unit[data-m]').forEach(el => {
      const next = el.dataset[k];
      if (!next || el.textContent === next) return;
      if (reduce || el.tagName !== 'B') { el.textContent = next; return; }
      el.classList.add('is-swap');
      setTimeout(() => { el.textContent = next; el.classList.remove('is-swap'); }, 200);
    });
  }));
  moveInd();
  addEventListener('resize', moveInd);
  if (document.fonts) document.fonts.ready.then(moveInd);

  /* よくある質問：開け閉めの高さを動かす */
  document.querySelectorAll('.qa').forEach(d => {
    const s = d.querySelector('summary'), a = d.querySelector('.qa-a');
    s.addEventListener('click', e => {
      if (reduce) return;
      e.preventDefault();
      if (d.open) {
        const h = a.offsetHeight;
        a.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.3,0,.8,.15)' }).onfinish = () => { d.open = false; };
      } else {
        d.open = true;
        const h = a.offsetHeight;
        a.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 500, easing: 'cubic-bezier(.05,.7,.1,1)' });
      }
    });
  });

  frame();
})();
