(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)');

  /* ---- メニュー ---- */
  const burger = $('.burger'), drawer = $('#drawer');
  $$('a', drawer).forEach((a, i) => a.style.setProperty('--i', i));
  const menu = open => {
    root.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    drawer.inert = !open; drawer.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => menu(!root.classList.contains('open')));
  drawer.addEventListener('click', e => e.target.closest('a') && menu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('open')) { menu(false); burger.focus(); } });
  matchMedia('(min-width:1181px)').addEventListener('change', e => e.matches && menu(false));

  /* ---- スクロールで出す ---- */
  $$('.steps li,.slip,.pr-text li').forEach(e => e.style.setProperty('--d', [...e.parentElement.children].indexOf(e)));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv,.rail').forEach(e => io.observe(e));

  /* ---- 追従の予約(1枚目を過ぎたら出す・予約の欄と最後では隠す) ---- */
  const fv = $('.fv'), tab = $('#tab'), bar = $('#spbar'), hide = [$('#reserve'), $('.last')];
  const par = $$('[data-parallax]'), cloths = $$('.cloth');
  let lastY = scrollY, vel = 0, tick = false;
  const frame = () => {
    tick = false;
    const y = scrollY, vh = innerHeight;
    $('#hd').classList.toggle('on', y > 40);
    const past = fv.getBoundingClientRect().bottom < vh * .35;
    const busy = hide.some(s => { const r = s.getBoundingClientRect(); return r.top < vh * .7 && r.bottom > vh * .2; });
    [tab, bar].forEach(e => e.classList.toggle('on', past && !busy));
    if (still.matches) return;
    if (innerWidth > 640) par.forEach(i => {
      const r = i.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) i.style.transform = `translateY(${((r.top + r.height / 2 - vh / 2) / (vh + r.height) * -.16 * r.height).toFixed(1)}px)`;
    });
    /* 速くスクロールすると、のれんが少し大きくゆれる */
    vel = Math.max(-16, Math.min(16, vel * .8 + (y - lastY) * .12)); lastY = y;
    cloths.forEach(c => c.style.setProperty('--s', vel.toFixed(2)));
    if (Math.abs(vel) > .1) req();
  };
  const req = () => { if (!tick) { tick = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); frame();

  /* ---- つらいところ ---- */
  const P = {
    kubi: ['首', '画面を見たあと、上を向くのがつらい。', '首の前と後ろ、肩甲骨の上のあたり。どこまで回せるかも確かめます。', '枕の高さと、スマホを見る姿勢。', [10, 10, 30, 10]],
    kata: ['肩', '夕方になると、肩に荷物を乗せているみたい。', '腕の上がり方と、肩甲骨のまわり。座っているときの背中の丸まり方も見ます。', '仕事の姿勢と、重さが増える時間帯。', [10, 8, 32, 10]],
    senaka: ['背中', '息を吸っても、背中が広がらない感じ。', '呼吸のときの背中の動きと、胸の前側。立った姿勢を横からも見ます。', '座っている時間の長さと、運動の習慣。', [10, 12, 28, 10]],
    koshi: ['腰', '椅子から立つとき、ひと呼吸いる。', '立つ、座る、前にかがむの3つ。股関節とお尻のまわりも一緒に見ます。', 'いつから気になるか、病院で診てもらったか。', [12, 13, 25, 10]],
    ashi: ['脚', '帰り道、ふくらはぎがぱんぱん。', '足首の動きと、体重のかかり方。はいてきた靴の減り方も見ます。', '一日に歩く時間と、よくはく靴。', [10, 15, 25, 10]]
  };
  const plan = $('.plan'), spots = $$('.spots button');
  const pick = (k, anim = true) => {
    const p = P[k]; if (!p) return;
    spots.forEach(b => b.setAttribute('aria-pressed', b.dataset.part === k));
    $$('.man [data-z]').forEach(z => z.classList.toggle('on', z.dataset.z === k));
    $('#pPart').textContent = $('#pBtnPart').textContent = p[0];
    $('#pSay').textContent = p[1]; $('#pSee').textContent = p[2]; $('#pAsk').textContent = p[3];
    $$('#bar i').forEach((e, i) => e.style.flexGrow = p[4][i]);
    $$('#barKey b').forEach((e, i) => e.textContent = p[4][i] + '分');
    if (anim) { plan.classList.remove('sw'); void plan.offsetWidth; plan.classList.add('sw'); }
    const r = $(`#chips input[value=${k}]`); r.checked = true;
  };
  spots.forEach(b => b.addEventListener('click', () => pick(b.dataset.part)));
  $('#chips').addEventListener('change', e => pick(e.target.value));
  pick('kata', false);

  /* ---- 空き状況(見本・今日の翌日から7日) ---- */
  const W = '日月火水木金土', T = ['10:00', '11:30', '14:00', '15:30', '17:00', '19:00'];
  const OPEN = { 1: '101101', 2: '011010', 4: '110101', 5: '010011', 6: '001000', 0: '01----' };
  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() + 1 + i); return d; });
  $('#calHead').innerHTML = '<td></td>' + days.map(d => `<th scope="col" class="${d.getDay() === 6 ? 'sat' : d.getDay() ? '' : 'sun'}"><small>${d.getMonth() + 1}/${d.getDate()}</small>${W[d.getDay()]}</th>`).join('');
  $('#calBody').innerHTML = T.map((t, r) => `<tr><th scope="row">${t}</th>` + days.map(d => {
    const o = OPEN[d.getDay()], when = `${d.getMonth() + 1}月${d.getDate()}日（${W[d.getDay()]}）${t}`;
    /* 休みは縦にまとめて1マスにする */
    if (!o) return r ? '' : `<td class="closed" rowspan="${T.length}"><span>定休日</span></td>`;
    if (o[r] === '-') return o[r - 1] === '-' ? '' : `<td class="closed" rowspan="${T.length - r}"><span>午後休</span></td>`;
    return o[r] === '1' ? `<td><button type="button" class="slot" aria-pressed="false" aria-label="${when}、空いています" data-when="${when}" data-s="${d.getMonth() + 1}/${d.getDate()}|${t}"></button></td>` : '<td><span class="full"></span><span class="vh">うまっています</span></td>';
  }).join('') + '</tr>').join('');
  const when = $('#cWhen'), msg = $('#cMsg');
  $('#calBody').addEventListener('click', e => {
    const b = e.target.closest('.slot'); if (!b) return;
    $$('.slot').forEach(s => s.setAttribute('aria-pressed', s === b));
    when.textContent = b.dataset.when; when.className = ''; void when.offsetWidth; when.className = 'ping'; msg.textContent = '';
    $('#tabSub').innerHTML = b.dataset.s.replace('|', '<br>'); $('#spSub').textContent = b.dataset.when;
  });
  $('#card').addEventListener('submit', e => {
    e.preventDefault();
    const s = $('.slot[aria-pressed=true]');
    msg.textContent = s ? '見本のページなので、ここで終わりです。予約は送信されていません。実際の制作では、お使いの予約システムにつなぎます。' : '日時がまだです。表の丸をひとつ選んでください。';
    if (!s) $('.slot').focus({ preventScroll: innerWidth > 1023 });
  });

  /* ---- 質問の開け閉め ---- */
  $$('.qa details').forEach(d => $('summary', d).addEventListener('click', e => {
    if (still.matches) return;
    e.preventDefault();
    const b = $('div', d), open = !d.open || d.dataset.c; d.dataset.c = open ? '' : '1'; d.open = true;
    const h = b.scrollHeight, a = b.animate({ height: open ? ['0px', h + 'px'] : [h + 'px', '0px'], opacity: open ? [0, 1] : [1, 0] }, { duration: 420, easing: 'cubic-bezier(.19,1,.22,1)' });
    a.onfinish = () => { if (!open && d.dataset.c) { d.open = false; d.dataset.c = ''; } };
  }));
})();
