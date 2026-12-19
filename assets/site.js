
// 2026-11-08 凛2号FB: initial visible 方式 - 最初から opacity:1・JS 動いた瞬間に .js-pending 付与して一時的に隠す → observer で外して fade-in 演出
// JS 無/画像生成環境では .js-pending が付かないので全部見える
document.documentElement.classList.add('js-on');

// ========== Scroll reveal ==========
// Step1: 全reveal要素に .js-pending 付与して一時非表示(次frameで CSS 反映)
const revealEls = document.querySelectorAll('.reveal, .reveal-stagger');
revealEls.forEach(el => el.classList.add('js-pending'));

// Step2: observer で入ってきた瞬間 .js-pending 外して in-view 付与(fade-in 演出発火)
const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.remove('js-pending');
            entry.target.classList.add('in-view');
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

revealEls.forEach(el => io.observe(el));

// Safety net: 2秒後にまだ .js-pending 残ってる要素は強制表示(observer発火漏れ対策)
setTimeout(() => {
    document.querySelectorAll('.reveal.js-pending, .reveal-stagger.js-pending').forEach(el => {
        el.classList.remove('js-pending');
        el.classList.add('in-view');
    });
}, 2000);

// ========== Apps section: tap-to-play (2026-11-08 Tiffany指示) ==========
// 最初はposter表示のみ・タップで再生開始・再生中は overlay 非表示
document.querySelectorAll('.apps-video-wrap[data-tap-play]').forEach(wrap => {
    const video = wrap.querySelector('video');
    if (!video) return;
    const overlay = wrap.querySelector('.apps-play-overlay');

    // クリック/タップ でトグル
    wrap.addEventListener('click', (e) => {
        // controls ネイティブボタン(progressbar等) クリックは scroll でも拾ってしまうので、overlay クリック時のみ play
        if (e.target === video || e.target === overlay || e.target === wrap) {
            if (video.paused) {
                // 他の全アプリ動画を停止
                document.querySelectorAll('.apps-video-wrap video').forEach(v => {
                    if (v !== video && !v.paused) {
                        v.pause();
                        const otherWrap = v.closest('.apps-video-wrap');
                        if (otherWrap) otherWrap.classList.remove('is-playing');
                    }
                });
                video.play().then(() => {
                    wrap.classList.add('is-playing');
                }).catch(err => console.warn('play blocked:', err));
            } else {
                video.pause();
                wrap.classList.remove('is-playing');
            }
        }
    });

    video.addEventListener('pause', () => wrap.classList.remove('is-playing'));
    video.addEventListener('play', () => wrap.classList.add('is-playing'));
    video.addEventListener('ended', () => wrap.classList.remove('is-playing'));
});

document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
        const t = document.querySelector(a.getAttribute('href'));
        if (t && a.getAttribute('href') !== '#') {
            e.preventDefault();
            t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ========== Chatbot無効化 (2026-11-06 凛2号FB: 右下→お問い合わせ置換) ==========
// chat-panel element 削除済・以下旧コードは no-op guard で残す(他箇所からの参照残骸対策)
const chatPanel = document.getElementById('chat-panel');
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');

const quoteState = { service: null, hours: null, period: null };
let currentStep = 'intro';

function toggleChat() {
    // 旧実装は削除・anchor navigationで#contactへ移動(FABのhrefで対応済)
    if (!chatPanel) return;
    const isOpen = chatPanel.classList.contains('open');
    if (isOpen) {
        chatPanel.classList.remove('open');
    } else {
        chatPanel.classList.add('open');
        if (chatMessages && chatMessages.children.length === 0) startFlow();
    }
}

function addBot(text, options = null, delay = 400) {
    return new Promise(res => {
        setTimeout(() => {
            const msg = document.createElement('div');
            msg.className = 'msg msg-bot';
            msg.innerHTML = text;
            chatMessages.appendChild(msg);
            if (options) {
                const opts = document.createElement('div');
                opts.className = 'chat-options';
                options.forEach(o => {
                    const b = document.createElement('button');
                    b.className = 'chat-option';
                    b.textContent = o.label;
                    b.onclick = () => { pickOption(o); b.parentElement.remove(); };
                    opts.appendChild(b);
                });
                chatMessages.appendChild(opts);
            }
            chatMessages.scrollTop = chatMessages.scrollHeight;
            res();
        }, delay);
    });
}
function addUser(text) {
    const msg = document.createElement('div');
    msg.className = 'msg msg-user';
    msg.textContent = text;
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function startFlow() {
    await addBot('こんにちは🌸 オンライン秘書の<strong>あん</strong>です。', null, 300);
    await addBot('業務のご相談をお受けしています。<br><strong>3つの質問</strong>にお答えいただくだけで、<strong>目安お見積り</strong>をその場でご案内します(所要時間 約30秒)。<br><br>下のボタンから、当てはまるものを タップしてください👇', null, 1000);
    await askService();
}

async function askService() {
    currentStep = 'service';
    await addBot('<strong>質問 1 / 3:</strong> まず、どの業務カテゴリ を ご検討ですか?<br><span style="font-size:11.5px;color:#5F4B3F;">※ 複数ある場合は「複数組み合わせ」を お選びください。</span>', [
        { key: 'recruit', label: '採用管理(スカウト・面談調整)', rate: 2200 },
        { key: 'back', label: 'バックオフィス(事務・経理)', rate: 1900 },
        { key: 'sns', label: 'SNS運用(X / Instagram)', rate: 2500 },
        { key: 'workflow', label: '業務改善・仕組み化 設計', rate: 3200 },
        { key: 'video', label: '動画制作(台本〜1080p 一貫対応)', rate: 2800 },
        { key: 'writing', label: 'ライティング(ブログ/note/プレス)', rate: 2300 },
        { key: 'mix', label: '複数組み合わせ', rate: 2600 },
    ], 800);
}

async function askHours() {
    currentStep = 'hours';
    await addBot('<strong>質問 2 / 3:</strong> ご希望の 稼働時間 は、月あたり どのくらい ですか?<br><span style="font-size:11.5px;color:#5F4B3F;">※ 迷われる場合は 近い帯を お選びください。契約時に 微調整 できます。</span>', [
        { key: 20, label: '〜20時間 / 月 (スポット支援)' },
        { key: 40, label: '20〜40時間 / 月' },
        { key: 80, label: '40〜80時間 / 月 (継続支援)' },
        { key: 120, label: '80〜120時間 / 月 (ガッツリ伴走)' },
    ], 600);
}

async function askPeriod() {
    currentStep = 'period';
    await addBot('<strong>質問 3 / 3:</strong> 契約期間 の ご希望 は?<br><span style="font-size:11.5px;color:#5F4B3F;">※ 3ヶ月以上の 継続契約 は 約10%OFF の 継続割引 が 自動適用 されます。</span>', [
        { key: 'short', label: '単発 (1〜2ヶ月)' },
        { key: 'mid', label: '継続前提 (3ヶ月〜)' },
        { key: 'open', label: '相談しながら決めたい' },
    ], 600);
}

function pickOption(o) {
    addUser(o.label.replace(/^[^\s]+\s/, ''));
    if (currentStep === 'service') {
        quoteState.service = o;
        setTimeout(askHours, 500);
    } else if (currentStep === 'hours') {
        quoteState.hours = o.key;
        setTimeout(askPeriod, 500);
    } else if (currentStep === 'period') {
        quoteState.period = o.key;
        setTimeout(showEstimate, 500);
    }
}

async function showEstimate() {
    const s = quoteState.service;
    const h = quoteState.hours;
    const p = quoteState.period;
    // 月額 概算
    const rate = s.rate;
    let discount = 0;
    if (p === 'mid') discount = 0.1;
    const monthly = Math.round(rate * h * (1 - discount) / 1000) * 1000;
    const lo = Math.round(monthly * 0.9 / 1000) * 1000;
    const hi = Math.round(monthly * 1.1 / 1000) * 1000;

    await addBot('ありがとうございます。<br>ご回答ありがとうございます。', null, 400);
    await addBot(`
        <div class="chat-estimate">
            <div class="chat-estimate-eyebrow">Estimate</div>
            <div class="chat-estimate-amount">¥${lo.toLocaleString()}〜¥${hi.toLocaleString()}<small>/ 月</small></div>
            <div class="chat-estimate-note">
                ※ あくまで 目安 の 金額 です。<br>
                業務の 複雑度・ツール・納期 で 変動 する 場合 が ございます。<br>
                詳しくは 一度 お話 させてください。
            </div>
            <a href="#contact" class="chat-cta" onclick="document.getElementById('cf-message') && setTimeout(()=>{document.getElementById('cf-message').focus();},600);">お問い合わせフォームへ →</a>
        </div>
    `, null, 1200);
    await addBot('ほかにご質問はございますか?下記からお選びください。', [
        { key: 'again', label: '別の条件で見積もり直す' },
        { key: 'detail', label: '対応業務の詳細を聞く' },
        { key: 'mail', label: 'メールで直接相談したい' },
    ], 1200);
    currentStep = 'after';
}

function sendMessage() {} // placeholder for future

// ========== Contact form (2026-11-08 mailto 置換) ==========
// アプリ内 /portfolio/contact に fetch で 送信・ページ遷移 なし で 完結
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const status = document.getElementById('contact-status');
        const btn = contactForm.querySelector('button[type="submit"]');
        const action = contactForm.getAttribute('action');
        const fd = new FormData(contactForm);
        const payload = {};
        fd.forEach((v, k) => { payload[k] = v; });
        if (!payload.message || !payload.message.trim()) {
            status.textContent = 'ご相談内容 は 必須 です。';
            status.style.color = '#D4967F';
            return;
        }
        btn.disabled = true;
        btn.style.opacity = '0.6';
        status.textContent = '送信中...';
        status.style.color = '#8B6F5E';
        try {
            const r = await fetch(action, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(payload),
                mode: 'cors',
            });
            const d = await r.json();
            if (d.ok) {
                status.innerHTML = '✅ お問い合わせを受け付けました。<br>1〜2営業日 以内に ご返信いたします。';
                status.style.color = '#8B6F5E';
                contactForm.reset();
            } else {
                status.textContent = '送信に失敗しました: ' + (d.error || '不明なエラー');
                status.style.color = '#D4967F';
            }
        } catch (err) {
            status.textContent = '送信に失敗しました。時間をおいて再度お試しください。';
            status.style.color = '#D4967F';
        } finally {
            btn.disabled = false;
            btn.style.opacity = '1';
        }
    });
}
