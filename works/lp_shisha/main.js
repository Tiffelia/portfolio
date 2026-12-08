/* HODABI LP / no library */
(() => {
  const root = document.documentElement;
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* FV見出しを1文字ずつに分ける(S-F) */
  document.querySelectorAll('.fv-ttl .ln').forEach((ln, li) => {
    const chars = [...ln.textContent];
    ln.textContent = '';
    chars.forEach((c, i) => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c;
      s.style.transitionDelay = (1.15 + li * 0.32 + i * 0.045).toFixed(3) + 's';
      ln.appendChild(s);
    });
    ln.setAttribute('aria-label', chars.join(''));
  });

  /*読み込み(S-F) */
  const done = () => body.classList.add('is-loaded');
  if (reduce) done();
  else {
    let fired = false;
    const go = () => { if (!fired) { fired = true; setTimeout(done, 700); } };
    if (document.readyState === 'complete') go(); else addEventListener('load', go);
    setTimeout(go, 2500);
  }

  /*ヘッダー・追従ボタン(S-N・S-C1) */
  const hd = document.querySelector('.hd');
  const fv = document.querySelector('.fv');
  const reserve = document.querySelector('#reserve');
  const ft = document.querySelector('.ft');
  const side = document.querySelector('.side-cta');
  const sp = document.querySelector('.sp-cta');
  let pastFv = false, atEnd = false, inMenu = false;
  const setCta = () => {
    const on = pastFv && !atEnd && !body.classList.contains('is-menu');
    side.classList.toggle('is-show', on && !inMenu); /*PCの右下ボタンは価格表の上では隠す(ヘッダーにも予約あり) */
    sp.classList.toggle('is-show', on);
  };
  new IntersectionObserver(([e]) => { pastFv = !e.isIntersecting; setCta(); }, { rootMargin: '-40% 0px 0px 0px' }).observe(fv);
  const endIo = new IntersectionObserver((es) => {
    atEnd = es.some(e => e.isIntersecting) || [reserve, ft].some(el => el.getBoundingClientRect().top < innerHeight * 0.8);
    setCta();
  }, { threshold: 0 });
  endIo.observe(reserve); endIo.observe(ft);
  new IntersectionObserver(([e]) => { inMenu = e.isIntersecting; setCta(); }, { rootMargin: '0px 0px -10% 0px' }).observe(document.querySelector('#menu'));
  const onScroll = () => hd.classList.toggle('is-scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /*メニュー(S-N2) */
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
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /*ページ内リンク(S-S) */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      const t = id.length > 1 && document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      const y = t.getBoundingClientRect().top + scrollY - (id === '#top' ? 0 : hd.offsetHeight - 1);
      scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /*スクロールで出す(S-R) */
  const io = new IntersectionObserver((es) => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const sibs = [...el.parentElement.children].filter(c => c.matches('.reveal,.reveal-ph'));
      const idx = Math.max(0, sibs.indexOf(el));
      el.style.transitionDelay = (Math.min(idx, 5) * 0.1) + 's';
      el.classList.add('is-in');
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.reveal,.reveal-ph').forEach(el => reduce ? el.classList.add('is-in') : io.observe(el));

  /*数字(S-NU) */
  const nio = new IntersectionObserver((es) => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const b = e.target, to = +b.dataset.count, t0 = performance.now(), dur = 1400;
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur), v = 1 - Math.pow(1 - p, 3);
        b.textContent = Math.round(to * v);
        if (p < 1) requestAnimationFrame(tick);
      };
      if (!reduce) { b.textContent = '0'; requestAnimationFrame(tick); }
      nio.unobserve(b);
    });
  }, { threshold: .6 });
  document.querySelectorAll('[data-count]').forEach(b => nio.observe(b));

  /*タブ共通(S-DN・S-TB) */
  const tabs = (list, onChange) => {
    const btns = [...list.querySelectorAll('[role=tab]')];
    const select = (i, focus) => {
      btns.forEach((b, j) => {
        const on = i === j;
        b.setAttribute('aria-selected', on);
        b.tabIndex = on ? 0 : -1;
        const p = document.getElementById(b.getAttribute('aria-controls'));
        p.hidden = !on;
        if (on) { p.classList.remove('is-show'); void p.offsetWidth; p.classList.add('is-show'); }
      });
      if (focus) btns[i].focus();
      onChange && onChange(i);
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => select(i));
      b.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          select((i + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length, true);
        }
      });
    });
  };
  const faces = document.querySelector('.faces');
  tabs(faces.querySelector('.switch'), i => { faces.dataset.mode = i ? 'night' : 'day'; });
  const bar = document.querySelector('.tabs-bar');
  tabs(document.querySelector('.tabs'), i => { bar.style.transform = `translateX(${i * 100}%)`; });

  /*視差(S-P) */
  const px = [...document.querySelectorAll('[data-parallax]')];
  if (!reduce && px.length) {
    let ticking = false;
    const run = () => {
      ticking = false;
      if (innerWidth < 768) { px.forEach(el => el.style.transform = ''); return; }
      const vh = innerHeight;
      px.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const k = parseFloat(el.dataset.parallax);
        const d = (r.top + r.height / 2 - vh / 2) * k;
        el.style.transform = `translate3d(0,${(-d).toFixed(1)}px,0)`;
      });
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
    addEventListener('resize', run); run();
  }
})();
