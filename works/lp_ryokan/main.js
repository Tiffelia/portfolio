/* 葉音居LP・ライブラリなし */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
  const load = () => root.classList.add('is-loaded');
  document.fonts ? document.fonts.ready.then(load) : load(); setTimeout(load, 1200);
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal,.reveal-ph').forEach(e => io.observe(e));

  /* ヘッダーと追従ボタン（予約の区画と最後では隠す） */
  const hd = $('.hd'), fv = $('.fv'), cta = $('.sp-cta'), stay = $('#stay'), fin = $('#final');
  let wait = false;
  const onScroll = () => { wait = false; hd.classList.toggle('is-stuck', scrollY > 40);
    const s = stay.getBoundingClientRect(); const hide = (s.top < innerHeight * .8 && s.bottom > 80) || fin.getBoundingClientRect().top < innerHeight;
    cta.classList.toggle('is-show', scrollY > fv.offsetHeight * .8 && !hide); };
  addEventListener('scroll', () => { if (!wait) { wait = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();

  const burger = $('.burger'), drawer = $('.drawer');
  const menu = o => { root.classList.toggle('is-open', o); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'メニューを閉じる' : 'メニューを開く'); drawer.inert = !o; };
  burger.onclick = () => menu(!root.classList.contains('is-open'));
  drawer.addEventListener('click', e => e.target.closest('a') && menu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('is-open')) { menu(false); burger.focus(); } });
  matchMedia('(min-width:1081px)').addEventListener('change', e => e.matches && menu(false));

  /* 過ごし方：画面の中央に来た時刻の写真に切りかえる */
  const ph = $$('.day-st img'), li = $$('.day li');
  const dio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const i = li.indexOf(e.target); ph.forEach((p, k) => p.classList.toggle('on', k === i)); li.forEach((l, k) => l.classList.toggle('on', k === i)); } }), { rootMargin: '-50% 0px -50% 0px' });
  li.forEach(l => dio.observe(l));

  /* お部屋のタブ */
  const tabs = $$('[role=tab]');
  const tab = t => tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
  tabs.forEach((t, i) => { t.onclick = () => tab(t); t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; tab(n); n.focus(); } }; });

  /* 空室と料金（見本の値。空室は日付から決まる仮の数） */
  const R = { niwa: { n: '庭の間', p: 38000, min: 1, max: 3, c: 2 }, en: { n: '縁の間', p: 32000, min: 1, max: 2, c: 2 }, hanare: { n: '離れ', p: 54000, min: 2, max: 4, c: 1 } };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), yen = n => n.toLocaleString('ja-JP'), jp = d => `${d.getMonth() + 1}月${d.getDate()}日（${'日月火水木金土'[d.getDay()]}）`;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const last = new Date(today.getFullYear(), today.getMonth() + 4, 0);
  const S = { room: 'niwa', p: 2, n: 1, d: null, m: new Date(today.getFullYear(), today.getMonth(), 1) };
  const left = (r, d) => { if (d <= today || d > last || d.getDay() === 3) return 0; const k = { niwa: 3, en: 7, hanare: 5 }[r], v = (d.getDate() * 7 + d.getMonth() * 11 + k * 13) % 10; const busy = d.getDay() === 6 ? 6 : 2; return v < busy ? 0 : v < busy + 3 ? 1 : R[r].c; };
  const ok = (d, n = S.n) => [...Array(n)].every((_, i) => left(S.room, add(d, i)) > 0);
  const price = d => R[S.room].p + (d.getDay() === 6 ? 6000 : 0) + (S.p === 1 ? 12000 : S.p > 2 ? -3000 : 0);
  const sp = $('#sp');
  const people = () => { const r = R[S.room]; S.p = Math.min(r.max, Math.max(r.min, S.p)); sp.innerHTML = ''; for (let i = r.min; i <= r.max; i++) sp.add(new Option(i + '名', i, false, i === S.p)); };
  const draw = () => {
    const y = S.m.getFullYear(), m = S.m.getMonth(); $('#mon').textContent = `${y}年${m + 1}月`;
    $('#prev').disabled = S.m <= today; $('#next').disabled = new Date(y, m + 1, 1) > last;
    const c = $('#cal'); c.innerHTML = '<span></span>'.repeat(S.m.getDay());
    for (let d = new Date(y, m, 1); d.getMonth() === m; d = add(d, 1)) {
      const n = left(S.room, d), b = document.createElement('button'), can = n > 0 && ok(d), st = n === 0 ? 'x' : n === 1 && R[S.room].c > 1 ? 'f' : 'o';
      b.type = 'button'; b.className = st; b.disabled = !can; b.dataset.d = iso(d);
      b.innerHTML = `<b>${d.getDate()}</b><small>${n ? (price(d) / 10000).toFixed(1) + '万' : '―'}</small>`;
      b.setAttribute('aria-label', jp(d) + (can ? `、空室あり、お一人${yen(price(d))}円` : n ? '、この泊数では取れません' : '、満室または休館'));
      if (S.d) { const k = Math.round((d - S.d) / 864e5); if (k === 0) { b.classList.add('sel'); b.setAttribute('aria-pressed', 'true'); } else if (k > 0 && k < S.n) b.classList.add('rng'); }
      const dd = d; b.onclick = () => { S.d = dd; draw(); $(`[data-d="${iso(dd)}"]`).focus({ preventScroll: true }); }; c.append(b);
    }
    sum();
  };
  const sum = () => {
    const go = $('#go'), note = $('#sm'); note.textContent = '夕食と朝食、入湯税を含みます。お支払いは現地です。';
    if (!S.d || !ok(S.d)) { $('#sd').textContent = S.d ? `${jp(S.d)}からの${S.n}泊は満室です。別の日を選んでください。` : '到着日を選んでください。'; $('#sl').innerHTML = ''; $('#st').textContent = '―'; go.disabled = true; return; }
    const ds = [...Array(S.n)].map((_, i) => add(S.d, i)), tax = 150 * S.p * S.n;
    $('#sd').textContent = '';
    $('#sd').innerHTML = [`${jp(S.d)}から${S.n}泊、`, `${R[S.room].n}、${S.p}名`].map(x => `<span>${x}</span>`).join('');
    $('#sl').innerHTML = ds.map(d => `<dt>${jp(d)}</dt><dd>${yen(price(d))}円×${S.p}名</dd>`).join('') + `<dt>入湯税</dt><dd>${yen(tax)}円</dd>`;
    $('#st').textContent = yen(ds.reduce((a, d) => a + price(d) * S.p, 0) + tax) + '円'; go.disabled = false;
  };
  const room = r => { S.room = r; $(`[name=room][value=${r}]`).checked = true; people(); draw(); };
  $$('[name=room]').forEach(i => i.onchange = () => room(i.value));
  sp.onchange = () => { S.p = +sp.value; draw(); };
  $('#sn').onchange = e => { S.n = +e.target.value; draw(); };
  $('#prev').onclick = () => { S.m = new Date(S.m.getFullYear(), S.m.getMonth() - 1, 1); draw(); };
  $('#next').onclick = () => { S.m = new Date(S.m.getFullYear(), S.m.getMonth() + 1, 1); draw(); };
  $$('.pick').forEach(b => b.onclick = () => { room(b.dataset.room); stay.scrollIntoView(); });
  $('#go').onclick = () => { $('#sm').textContent = 'これは制作例のため、予約はここで終わりです。'; };

  let first = add(today, 7); while (!ok(first)) first = add(first, 1);
  const qd = $('#qd'); qd.min = iso(add(today, 1)); qd.max = iso(last); qd.value = iso(first);
  const setDate = d => { S.d = d; S.m = new Date(d.getFullYear(), d.getMonth(), 1); };
  $('.quick').onsubmit = e => { e.preventDefault(); const [y, m, d] = qd.value.split('-').map(Number); S.n = +$('#qn').value; $('#sn').value = S.n; S.p = +$('#qp').value; if (y) setDate(new Date(y, m - 1, d)); room(S.p > 3 ? 'hanare' : S.room === 'hanare' && S.p < 2 || S.p > R[S.room].max ? 'niwa' : S.room); stay.scrollIntoView(); };
  setDate(first); room('niwa');
})();
