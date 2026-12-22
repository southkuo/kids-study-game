/* 學習大冒險：選擇國度、劇情、地圖、戰鬥關卡、魔王戰、存檔、家長設定 */
(function () {
  'use strict';
  const { R, pick, shuffle } = window.MQ;
  const SUBJECTS = window.SUBJECTS;
  const $app = document.getElementById('app');
  const SAVE_KEY = 'mathAdventure.v1';
  // 經典風格的主角 Ivan勇士；avatar 是自己畫的小勇士（頭盔、披風、劍和盾）。桃太郎風格在 js/momotaro.js
  const HERO_CLASSIC = { name: 'Ivan勇士', avatar: '<svg class="hero-svg" viewBox="0 0 100 100" aria-hidden="true"><path d="M30 52 Q50 45 70 52 L77 89 Q50 95 23 89 Z" fill="#d84343"/><path d="M30 52 Q50 45 70 52 L72 60 Q50 54 28 60 Z" fill="#b52f2f"/><rect x="38" y="80" width="9" height="11" rx="3" fill="#6d4c2f"/><rect x="53" y="80" width="9" height="11" rx="3" fill="#6d4c2f"/><path d="M34 58 Q50 52 66 58 L68 83 Q50 87 32 83 Z" fill="#3f7ee8"/><path d="M44 55 L50 64 L56 55" fill="none" stroke="#f2c14e" stroke-width="2.5" stroke-linejoin="round"/><rect x="33" y="71" width="34" height="5" fill="#8a5a2b"/><rect x="46.5" y="70" width="7" height="7" rx="1.5" fill="#f2c14e"/><g transform="rotate(28 72 67)"><rect x="70" y="22" width="5.5" height="38" rx="2.5" fill="#e8eef5" stroke="#8a97a6" stroke-width="1.2"/><line x1="72.75" y1="26" x2="72.75" y2="56" stroke="#b8c4d1" stroke-width="1"/><rect x="63.5" y="58" width="18.5" height="4.5" rx="2.2" fill="#f2c14e" stroke="#b9821f" stroke-width="1"/><rect x="70.8" y="62.5" width="4" height="8" rx="1.5" fill="#8a5a2b"/><circle cx="72.8" cy="72" r="2.2" fill="#f2c14e"/></g><circle cx="69" cy="68" r="5.2" fill="#ffd2ad" stroke="#e8b48c" stroke-width="1"/><circle cx="30" cy="70" r="12" fill="#a06a35" stroke="#f2c14e" stroke-width="3.2"/><path d="M30 62.5 L32.2 67.6 L37.6 67.9 L33.4 71.3 L34.8 76.6 L30 73.6 L25.2 76.6 L26.6 71.3 L22.4 67.9 L27.8 67.6 Z" fill="#ffe08a"/><circle cx="50" cy="37" r="20" fill="#ffd9b8"/><path d="M30.5 37 Q31 25 50 24 Q69 25 69.5 37 Q66 33 60 33.5 Q56 30 50 32 Q44 30 40 33.5 Q34 33 30.5 37 Z" fill="#6b3f1f"/><path d="M27.5 31 Q29 11 50 10 Q71 11 72.5 31 Z" fill="#cfd8e2" stroke="#8a97a6" stroke-width="1.5"/><path d="M37 16 Q42 13 46 13" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/><rect x="26" y="28.5" width="48" height="6.5" rx="3.2" fill="#aab6c3" stroke="#8a97a6" stroke-width="1"/><path d="M50 10.5 Q45 1 54 -1 Q52 5 59 3 Q56 10 50 10.5 Z" fill="#e53935"/><ellipse cx="42.5" cy="42" rx="3.2" ry="3.9" fill="#2b1d0e"/><ellipse cx="57.5" cy="42" rx="3.2" ry="3.9" fill="#2b1d0e"/><circle cx="43.6" cy="40.6" r="1.2" fill="#fff"/><circle cx="58.6" cy="40.6" r="1.2" fill="#fff"/><ellipse cx="37" cy="48" rx="3.6" ry="2.2" fill="#ff9e9e" opacity=".7"/><ellipse cx="63" cy="48" rx="3.6" ry="2.2" fill="#ff9e9e" opacity=".7"/><path d="M45 48.5 Q50 53.5 55 48.5" fill="none" stroke="#8a3b1f" stroke-width="2.2" stroke-linecap="round"/></svg>' };
  const BOSS_HP = 6, HEARTS = 3, FINAL_HP = 10, FINAL_HEARTS = 5;
  const GRADE = ['', '', '二', '三', '四', '五', '六'];
  const gradeName = (g) => (g >= 7 ? '國' + ['一', '二', '三'][g - 7] : GRADE[g] + '年級');

  // 目前的國度（數學／國文／英文）。最終關要打敗全部魔王才會出現
  let SUB, REGIONS, STORY, FINAL, ALL;
  function setSub(id) {
    SUB = SUBJECTS.find((x) => x.id === id) || SUBJECTS[0];
    REGIONS = SUB.regions; STORY = SUB.story;
    FINAL = Object.assign({}, SUB.final, {
      final: true, boss: { name: STORY.villain.name, icon: STORY.villain.icon }, treasure: '🏆',
      gen: () => pick(REGIONS).gen(pick([1, 1, 2, 2, 3])),
    });
    ALL = [...REGIONS, FINAL];
  }
  setSub('math');

  // ---------- 存檔 ----------
  const fresh = () => ({ player: null, stars: {}, bosses: {}, stats: {}, seen: {}, settings: { style: '', showLands: false, enVoice: '', enRate: 0.75, count: 6, autoRead: false, sound: true } });
  let S = fresh();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) S = Object.assign(fresh(), JSON.parse(raw));
    S.settings = Object.assign(fresh().settings, S.settings);
    S.seen = S.seen || {};
  } catch (e) { /* 沒有存檔也能玩 */ }
  // 美術風格：家長設定裡選的優先，沒選就用 js/momotaro.js 的 DEFAULT_STYLE（'classic' 是原本的 Ivan勇士）
  const styleId = () => S.settings.style || window.DEFAULT_STYLE || 'classic';
  const STYLE = (window.STYLES && window.STYLES[styleId()]) || null;
  const HERO = STYLE ? STYLE.hero : HERO_CLASSIC;
  document.documentElement.classList.toggle('style-' + styleId(), true);
  S.player = Object.assign({}, HERO);
  const save = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* 忽略 */ } };

  const allBosses = () => REGIONS.every((r) => S.bosses[r.id]);
  // 全部地區、關卡、魔王和最終城堡一開始就開放，想玩哪一關就玩哪一關
  const regionOpen = () => true;
  const levelOpen = () => true;
  const bossOpen = () => true;
  const regionStars = (r) => [0, 1, 2, 'boss'].reduce((s, lv) => s + (S.stars[`${r.id}-${lv}`] || 0), 0);
  const totalStars = () => ALL.reduce((s, r) => s + regionStars(r), 0);
  const currentIdx = () => { let i = 0; while (i < ALL.length - 1 && S.bosses[ALL[i].id]) i++; return i; };

  // ---------- 小工具 ----------
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = (s) => String(s).replace(/\[(\d+)\/(\d+)\]/g, '<span class="frac"><span>$1</span><span>$2</span></span>');
  const starStr = (n, max) => '★'.repeat(n) + '☆'.repeat(Math.max(0, (max || 3) - n));
  const wait = (ms) => new Promise((res) => setTimeout(res, ms));
  const fill = (t, r) => String(t).replace(/\{name\}/g, S.player ? S.player.name : '勇者')
    .replace(/\{treasure\}/g, r ? r.treasure : '').replace(/\{region\}/g, r ? r.name : '').replace(/\{boss\}/g, r ? r.boss.name : '');

  // 語音挑選：iPad 有很多英文語音，包含怪聲音（Albert、Bubbles、Zarvox…）和比較機械的舊語音（Eddy、Fred…），
  // 要跳過它們，優先用自然的 Samantha、Ava、Allison，以及 Enhanced／Premium 版本
  const BAD_VOICE = /albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|fred|good news|hysterical|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|eloquence/i;
  const GOOD_VOICE = ['samantha', 'ava', 'allison', 'susan', 'zoe', 'nicky', 'joelle', 'evan', 'nathan', 'tom', 'aaron', 'google us english', 'microsoft aria', 'microsoft jenny', 'microsoft guy'];
  const voicesFor = (lang) => { try { return speechSynthesis.getVoices().filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(lang.toLowerCase())); } catch (e) { return []; } };
  function goodVoices(lang) {
    const score = (v) => { const n = v.name.toLowerCase(); let sc = 0; if (/premium/.test(n)) sc += 30; if (/enhanced|neural|natural/.test(n)) sc += 20; const i = GOOD_VOICE.findIndex((g) => n.includes(g)); if (i >= 0) sc += 15 - i * 0.5; if (v.localService) sc += 1; return sc; };
    return voicesFor(lang).filter((v) => !BAD_VOICE.test(v.name)).sort((a, b) => score(b) - score(a));
  }
  function pickVoice(lang) {
    if (lang === 'en-US' && S.settings.enVoice) { const w = voicesFor('en').find((v) => v.name === S.settings.enVoice); if (w) return w; }
    return goodVoices(lang)[0] || (lang === 'en-US' ? goodVoices('en')[0] : null) || voicesFor(lang)[0] || null;
  }
  const enRate = (rate) => { const base = S.settings.enRate || 0.75; return rate && rate < 0.7 ? Math.max(0.4, base - 0.25) : base; };

  // 朗讀（二年級還在練習認字，可以聽題目）
  function speak(text, lang, rate) {
    if (!('speechSynthesis' in window)) return;
    if (lang === 'en') {
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(text).replace(/<[^>]+>/g, ' ').replace(/___/g, 'blank').replace(/[\u{1F000}-\u{1FFFF}\u2600-\u27BF]/gu, ''));
        u.lang = 'en-US'; u.rate = enRate(rate);
        const v = pickVoice('en-US');
        if (v) { u.voice = v; u.lang = v.lang; }
        speechSynthesis.speak(u);
      } catch (e) { /* 忽略 */ }
      return;
    }
    const t = String(text).replace(/<br>/g, '。').replace(/<[^>]+>/g, '')
      .replace(/\[(\d+)\/(\d+)\]/g, '$2分之$1').replace(/×/g, '乘以').replace(/÷/g, '除以').replace(/−/g, '減')
      .replace(/\+/g, '加').replace(/=/g, '等於').replace(/[？?□]/g, '多少').replace(/(\d),(\d)/g, '$1$2')
      .replace(/[\u{1F000}-\u{1FFFF}☀-➿]/gu, '');
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t);
      u.lang = 'zh-TW'; u.rate = 0.9;
      const v = pickVoice('zh-TW');
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) { /* 忽略 */ }
  }
  const hush = () => { try { speechSynthesis.cancel(); } catch (e) { /* 忽略 */ } if (window.SR) window.SR.stop(); };

  // 音效
  let actx = null;
  function beep(kind) {
    if (!S.settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = { good: [660, 880], bad: [300, 220], win: [523, 659, 784, 1047], hit: [880, 440], tap: [600], swoosh: [400, 700, 1000], special: [523, 784, 1047, 1319, 1568], ko: [784, 523, 330] }[kind] || [600];
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), gn = actx.createGain(), t0 = actx.currentTime + i * (kind === 'swoosh' ? 0.05 : 0.11);
        o.type = kind === 'bad' ? 'sawtooth' : kind === 'swoosh' ? 'sine' : 'triangle'; o.frequency.value = f;
        gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(0.18, t0 + 0.02); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
        o.connect(gn).connect(actx.destination); o.start(t0); o.stop(t0 + 0.18);
      });
    } catch (e) { /* 忽略 */ }
  }

  function confetti(n) {
    const box = document.createElement('div'); box.className = 'confetti';
    const items = ['🎉', '⭐', '✨', '🎊', '💫'];
    for (let i = 0; i < (n || 24); i++) {
      const s = document.createElement('span'); s.textContent = items[i % items.length];
      s.style.left = R(0, 100) + '%'; s.style.animationDelay = (Math.random() * 0.6) + 's'; s.style.fontSize = R(18, 34) + 'px';
      box.appendChild(s);
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 2600);
  }

  // ---------- 劇情播放器 ----------
  // lines: [[說話的人, 內容], ...]；r: 這一區（決定魔王是誰、背景顏色）
  function playStory(lines, r, done) {
    hush();
    const who = (w) => {
      if (w === 'e') return { name: STORY.elder.name, icon: STORY.elder.icon, side: 'l' };
      if (w === 'h') return { name: S.player.name, icon: S.player.avatar, side: 'r' };
      if (w === 'x') return { name: STORY.villain.name, icon: STORY.villain.icon, side: 'r', bad: true };
      if (w === 'b') return { name: r.boss.name, icon: r.boss.icon, side: 'r', bad: true };
      return { name: '', icon: (r && r.icon) || SUB.scene || '🏝️', side: 'n' };
    };
    let k = 0, timer = null, typing = false, full = '';
    $app.innerHTML = `
      <section class="story" style="--c:${r ? r.color : '#3f51b5'}">
        <button class="skip" id="skip">跳過 ⏭</button>
        <div class="stage"><span class="actor" id="actor"></span></div>
        <div class="dlg" id="dlg">
          <div class="who" id="who"></div>
          <div class="say" id="say"></div>
          <div class="more">點一下繼續 ▼</div>
        </div>
        <button class="icon sread" id="sread" title="念出來">🔊</button>
      </section>`;
    const $sec = $app.querySelector('.story'), $actor = $app.querySelector('#actor'), $who = $app.querySelector('#who'), $say = $app.querySelector('#say');
    const finish = () => { clearInterval(timer); hush(); done(); };
    function show() {
      if (k >= lines.length) return finish();
      const [w, raw] = lines[k], p = who(w);
      full = fill(raw, r);
      $sec.classList.toggle('dark', !!p.bad);
      $sec.classList.toggle('narr', p.side === 'n');
      $actor.className = `actor ${p.side} ${p.bad ? 'bad' : ''}`;
      $actor.innerHTML = p.icon;
      void $actor.offsetWidth; $actor.classList.add('in');
      $who.textContent = p.name; $who.style.display = p.name ? '' : 'none';
      $say.textContent = '';
      typing = true; let n = 0; const chars = [...full];
      clearInterval(timer);
      timer = setInterval(() => { n++; $say.textContent = chars.slice(0, n).join(''); if (n >= chars.length) { clearInterval(timer); typing = false; } }, 40);
      if (S.settings.autoRead) speak(full);
    }
    $sec.onclick = (e) => {
      if (e.target.closest('#skip') || e.target.closest('#sread')) return;
      if (typing) { clearInterval(timer); $say.textContent = full; typing = false; return; }
      beep('tap'); k++; show();
    };
    $app.querySelector('#skip').onclick = finish;
    $app.querySelector('#sread').onclick = () => speak(full);
    show();
  }
  // 只在第一次播放
  function storyOnce(key, lines, r, done) {
    if (S.seen[key]) return done();
    S.seen[key] = true; save();
    playStory(lines, r, done);
  }

  // ---------- 開始畫面：這個遊戲是給 Ivan 玩的，名字和角色固定 ----------
  function showStart() {
    $app.innerHTML = `
      <section class="start">
        <div class="logo">${STYLE ? STYLE.logo : '🏝️'}</div>
        <h1>學習大冒險</h1>
        <div class="hero-big">${HERO.avatar}</div>
        ${STYLE ? `<div class="allies">${Object.values(STYLE.allies).map((a) => `<span>${a.icon}<b>${a.name}</b></span>`).join('')}</div>` : ''}
        <p class="sub big">${HERO.name}，準備好了嗎？</p>
        <p class="sub">${STYLE ? '帶著黑牙、赤羽、金丸，一起去打倒妖怪！' : '數學、國文、英文三個國度，等你去拯救！'}</p>
        <button class="btn big gold" id="go">出發！ ▶</button>
      </section>`;
    $app.querySelector('#go').onclick = () => { beep('win'); showHome(); };
  }


  // ---------- 每日內容（出題老師、教學老師每天放在 daily/日期/ 資料夾） ----------
  const SUBJ = {
    chinese: { name: '國文', icon: '📜', color: '#c0573b', hw: '✏️' },
    english: { name: '英文', icon: '🔤', color: '#3f6fe0', hw: '🗣️' },
    math: { name: '數學', icon: '🔢', color: '#2f8fd8', hw: '🧮' },
    science: { name: '自然', icon: '🔬', color: '#2e9d5b', hw: '🔬' },
  };
  const DAILY_FOES = {
    chinese: { foe: { name: '作業墨水怪', icon: '🦑' }, region: 'zh-word', subject: 'zh' },
    math: { foe: { name: '作業數字怪', icon: '👾' }, region: 'add', subject: 'math' },
    english: { foe: { name: '英文亂碼怪', icon: '👾' }, region: 'en-word', subject: 'en' },
  };
  const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const WK = '日一二三四五六';
  const dateLabel = (ds) => { const [y, m, d] = ds.split('-').map(Number); return `${m}/${d}（${WK[new Date(y, m - 1, d).getDay()]}）`; };
  const dailyState = (date) => { S.daily = S.daily || {}; return S.daily[date] || (S.daily[date] = { lessons: {} }); };
  let DAY_LIST = [], DAY = null, dailyErr = '';
  async function loadDaily(date) {
    try {
      if (!DAY_LIST.length) {
        const idx = await (await fetch('daily/index.json', { cache: 'no-cache' })).json();
        DAY_LIST = (idx.days || []).slice().sort().reverse();
      }
      const today = todayStr();
      const pickDate = date || (DAY_LIST.includes(today) ? today : DAY_LIST.find((x) => x <= today) || DAY_LIST[0]);
      if (!pickDate) return;
      const data = await (await fetch(`daily/${pickDate}/day.json`, { cache: 'no-cache' })).json();
      try { // 家長指定的戰鬥（daily/requests.json）優先於老師的設定
        const req = ((await (await fetch('daily/requests.json', { cache: 'no-cache' })).json()).days || {})[pickDate] || {};
        Object.keys(req).forEach((k) => { if (data.homework && data.homework[k] && req[k].battle) data.homework[k].battle = req[k].battle; });
      } catch (e) { /* 沒有指定就用老師的 */ }
      DAY = { date: pickDate, data };
      const en = data.homework && data.homework.english;
      window.HOMEWORK = en ? Object.assign({ title: '英文口說作業', note: '請用完整句子回答唷！' }, en, { date: pickDate }) : null;
      dailyErr = '';
    } catch (e) { dailyErr = '今日任務讀取失敗，請確認網路，再重新整理一次。'; }
  }

  // ---------- 戰鬥主題：每日作業可以換敵人和場景（day.json 的 homework.科目.battle） ----------
  const BATTLE_ART = {
    'mantis-king': '<svg class="foe-svg" viewBox="0 0 100 100" aria-hidden="true">'
      + '<g stroke="#2e7d32" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M58 68 L50 86 L45 92"/><path d="M66 68 L70 86 L75 92"/><path d="M76 64 L88 80 L95 82"/></g>'
      + '<ellipse cx="74" cy="60" rx="23" ry="11" fill="#66bb6a" stroke="#2e7d32" stroke-width="2" transform="rotate(-18 74 60)"/>'
      + '<path d="M60 58 Q74 50 92 50" stroke="#43a047" stroke-width="1.6" fill="none"/><path d="M62 64 Q76 57 94 57" stroke="#43a047" stroke-width="1.6" fill="none"/>'
      + '<ellipse cx="72" cy="52" rx="21" ry="7" fill="#c5e1a5" opacity=".85" transform="rotate(-22 72 52)"/>'
      + '<path d="M56 64 L41 38" stroke="#66bb6a" stroke-width="10" stroke-linecap="round"/>'
      + '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M46 50 L28 60 L21 42" stroke="#2e7d32" stroke-width="6"/><path d="M50 56 L33 67 L27 50" stroke="#388e3c" stroke-width="6"/>'
      + '<path d="M24 50 L19 48 M23 46 L18 44 M30 58 L27 54 M30 61 L26 59" stroke="#1b5e20" stroke-width="2"/></g>'
      + '<path d="M23 22 L51 24 L37 43 Z" fill="#8bc34a" stroke="#33691e" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M33 22 Q26 10 16 4 M41 22 Q46 10 56 5" stroke="#33691e" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
      + '<ellipse cx="25" cy="24" rx="6.5" ry="7" fill="#d4e157" stroke="#33691e" stroke-width="1.6"/><ellipse cx="49" cy="26" rx="6.5" ry="7" fill="#d4e157" stroke="#33691e" stroke-width="1.6"/>'
      + '<circle cx="23.5" cy="25" r="2.6" fill="#1b1b1b"/><circle cx="47.5" cy="27" r="2.6" fill="#1b1b1b"/>'
      + '<path d="M33 35 Q37 38 41 35" stroke="#33691e" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
      + '<path d="M27 19 L29 8 L33.5 13.5 L37 5 L40.5 13.5 L45 8 L47 19 Z" fill="#ffca28" stroke="#c77800" stroke-width="1.5" stroke-linejoin="round"/>'
      + '<circle cx="37" cy="14" r="2" fill="#e53935"/></svg>',
    'skeleton-general': '<svg class="foe-svg" viewBox="0 0 100 100" aria-hidden="true">'
      + '<path d="M27 42 Q50 35 73 42 L81 95 Q50 100 19 95 Z" fill="#4a148c" stroke="#2a0a52" stroke-width="1.5"/>'
      + '<g stroke="#eceff1" stroke-width="4" stroke-linecap="round"><path d="M42 80 L40 93"/><path d="M58 80 L60 93"/></g>'
      + '<rect x="35" y="90" width="10" height="6" rx="2" fill="#37474f"/><rect x="55" y="90" width="10" height="6" rx="2" fill="#37474f"/>'
      + '<rect x="33" y="48" width="34" height="34" rx="8" fill="#546e7a" stroke="#263238" stroke-width="2"/>'
      + '<rect x="41" y="52" width="18" height="19" rx="4" fill="#263238"/>'
      + '<g stroke="#eceff1" stroke-width="2" fill="none" stroke-linecap="round"><path d="M50 53 L50 70"/><path d="M43 57 Q50 54 57 57"/><path d="M43 62 Q50 59 57 62"/><path d="M44 67 Q50 64 56 67"/></g>'
      + '<rect x="33" y="73" width="34" height="5" fill="#8d6e63"/><circle cx="50" cy="75.5" r="3.2" fill="#ce93d8"/>'
      + '<g stroke="#eceff1" stroke-width="4" stroke-linecap="round"><path d="M30 54 L22 68"/><path d="M70 54 L78 68"/></g>'
      + '<circle cx="21" cy="71" r="5" fill="#f5f5f5" stroke="#9e9e9e" stroke-width="1.4"/><circle cx="79" cy="71" r="5" fill="#f5f5f5" stroke="#9e9e9e" stroke-width="1.4"/>'
      + '<ellipse cx="30" cy="50" rx="10" ry="6.5" fill="#78909c" stroke="#263238" stroke-width="1.6"/><ellipse cx="70" cy="50" rx="10" ry="6.5" fill="#78909c" stroke="#263238" stroke-width="1.6"/>'
      + '<ellipse cx="50" cy="31" rx="17" ry="16" fill="#f5f5f5" stroke="#9e9e9e" stroke-width="1.6"/>'
      + '<rect x="41" y="41" width="18" height="8" rx="3" fill="#eeeeee" stroke="#9e9e9e" stroke-width="1.4"/>'
      + '<path d="M45 41 L45 49 M50 41 L50 49 M55 41 L55 49" stroke="#9e9e9e" stroke-width="1.2"/>'
      + '<ellipse cx="43.5" cy="31" rx="5.2" ry="5.8" fill="#212121"/><ellipse cx="56.5" cy="31" rx="5.2" ry="5.8" fill="#212121"/>'
      + '<circle class="glow" cx="44" cy="31.5" r="2.2" fill="#e040fb"/><circle class="glow" cx="57" cy="31.5" r="2.2" fill="#e040fb"/>'
      + '<path d="M50 36 L48 39.5 L52 39.5 Z" fill="#424242"/>'
      + '<path d="M31 28 Q31 9 50 8 Q69 9 69 28 Q60 21 50 21 Q40 21 31 28 Z" fill="#37474f" stroke="#1c262b" stroke-width="1.6"/>'
      + '<path d="M34 17 Q21 13 22 1 Q28 9 38 12 Z" fill="#eceff1" stroke="#9e9e9e" stroke-width="1.2"/><path d="M66 17 Q79 13 78 1 Q72 9 62 12 Z" fill="#eceff1" stroke="#9e9e9e" stroke-width="1.2"/>'
      + '<path d="M50 8 L47 15 L53 15 Z" fill="#ce93d8"/></svg>',
    'steel-tiger': '<svg class="foe-svg" viewBox="0 0 100 100" aria-hidden="true">'
      + '<path d="M86 58 Q98 46 94 32" stroke="#ef6c00" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M93 40 L98 38 M90 48 L96 48" stroke="#212121" stroke-width="2.5" stroke-linecap="round"/>'
      + '<ellipse cx="62" cy="66" rx="27" ry="18" fill="#fb8c00" stroke="#bf5f00" stroke-width="2"/>'
      + '<path d="M56 50 Q60 60 55 70 M68 49 Q72 60 67 72 M80 54 Q83 63 79 72" stroke="#212121" stroke-width="3.2" fill="none" stroke-linecap="round"/>'
      + '<ellipse cx="60" cy="76" rx="16" ry="7" fill="#fff3e0"/>'
      + '<g fill="#fb8c00" stroke="#bf5f00" stroke-width="2"><rect x="42" y="74" width="11" height="18" rx="5"/><rect x="74" y="74" width="11" height="18" rx="5"/></g>'
      + '<g fill="#fff3e0"><ellipse cx="47.5" cy="91" rx="7" ry="4"/><ellipse cx="79.5" cy="91" rx="7" ry="4"/></g>'
      + '<circle cx="20" cy="20" r="8" fill="#fb8c00" stroke="#bf5f00" stroke-width="2"/><circle cx="20" cy="20" r="4" fill="#ffccbc"/>'
      + '<circle cx="52" cy="18" r="8" fill="#fb8c00" stroke="#bf5f00" stroke-width="2"/><circle cx="52" cy="18" r="4" fill="#ffccbc"/>'
      + '<ellipse cx="36" cy="40" rx="25" ry="23" fill="#fb8c00" stroke="#bf5f00" stroke-width="2"/>'
      + '<path d="M30 18 L31 27 M37 17 L37 26 M44 18 L43 27 M13 36 L21 38 M12 44 L20 44 M60 36 L52 38 M61 44 L53 44" stroke="#212121" stroke-width="3" stroke-linecap="round"/>'
      + '<ellipse cx="35" cy="52" rx="16" ry="11" fill="#fff3e0"/>'
      + '<path d="M22 33 L31 36 M50 33 L41 36" stroke="#3e2723" stroke-width="3" stroke-linecap="round"/>'
      + '<ellipse cx="27" cy="40" rx="4.5" ry="5" fill="#fff"/><ellipse cx="45" cy="40" rx="4.5" ry="5" fill="#fff"/>'
      + '<circle cx="26" cy="41" r="2.8" fill="#33691e"/><circle cx="44" cy="41" r="2.8" fill="#33691e"/><circle cx="25.3" cy="40" r="1" fill="#fff"/><circle cx="43.3" cy="40" r="1" fill="#fff"/>'
      + '<path d="M32 47 L40 47 L36 51 Z" fill="#3e2723"/><path d="M36 51 L36 54 M28 56 Q36 60 44 56" stroke="#3e2723" stroke-width="2" fill="none" stroke-linecap="round"/>'
      + '<path d="M26 55 L29.5 73 L35 56 Z" fill="#cfd8dc" stroke="#455a64" stroke-width="1.6" stroke-linejoin="round"/><path d="M37 56 L42.5 73 L46 55 Z" fill="#cfd8dc" stroke="#455a64" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<path class="shine" d="M29 58 L30.5 66 M40 58 L41.5 66" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>'
      + '<g stroke="#5d4037" stroke-width="1" stroke-linecap="round"><path d="M24 52 L12 50 M24 55 L12 57"/><path d="M47 52 L59 50 M47 55 L59 57"/></g></svg>',
    'big-shark': '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<path d="M78 52 L98 34 L94 52 L98 70 Z" fill="#546e7a" stroke="#37474f" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M46 30 L58 10 L64 32 Z" fill="#607d8b" stroke="#37474f" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M6 54 Q12 30 46 28 Q72 28 82 52 Q72 72 44 74 Q14 74 6 54 Z" fill="#78909c" stroke="#37474f" stroke-width="2.2"/>'
      + '<path d="M10 58 Q30 72 72 62 Q60 72 44 73 Q18 74 10 58 Z" fill="#eceff1"/>'
      + '<path d="M52 64 L62 82 L66 62 Z" fill="#607d8b" stroke="#37474f" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M38 44 L38 56 M43 43 L43 57 M48 44 L48 56" stroke="#455a64" stroke-width="1.8" stroke-linecap="round"/>'
      + '<path d="M8 56 Q18 63 32 58" stroke="#37474f" stroke-width="2" fill="#b71c1c"/>'
      + '<path d="M10 57 L12 61 L14 58 L16 62 L18 59 L20 63 L22 59 L24 62 L26 59 L28 61 L30 58" stroke="#fff" stroke-width="1.6" fill="#fff" stroke-linejoin="round"/>'
      + '<ellipse cx="22" cy="44" rx="4.5" ry="5" fill="#fff"/><circle cx="21" cy="45" r="2.8" fill="#212121"/><circle cx="20.2" cy="44" r="1" fill="#fff"/>'
      + '<path d="M16 37 L27 40" stroke="#263238" stroke-width="2.6" stroke-linecap="round"/>'
      + '<path d="M30 34 Q46 30 62 36" stroke="#b0bec5" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/></svg>',
    'eagle': '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<g class="wing w1"><path d="M50 46 Q66 18 96 12 Q86 26 90 30 Q78 32 80 38 Q68 40 64 50 Z" fill="#6d4c41" stroke="#3e2723" stroke-width="2" stroke-linejoin="round"/></g>'
      + '<path d="M72 58 L94 52 L90 62 L96 68 L74 66 Z" fill="#fafafa" stroke="#9e9e9e" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<ellipse cx="56" cy="58" rx="22" ry="13" fill="#795548" stroke="#3e2723" stroke-width="2"/>'
      + '<path d="M44 66 Q52 72 62 68" stroke="#a1887f" stroke-width="2" fill="none"/>'
      + '<g stroke="#f9a825" stroke-width="3" stroke-linecap="round" fill="none"><path d="M52 69 L50 80 M50 80 L46 83 M50 80 L51 84"/><path d="M60 69 L60 80 M60 80 L56 83 M60 80 L62 84"/></g>'
      + '<g class="wing w2"><path d="M48 50 Q36 22 8 18 Q20 30 16 34 Q28 36 26 42 Q38 44 42 54 Z" fill="#8d6e63" stroke="#3e2723" stroke-width="2" stroke-linejoin="round"/></g>'
      + '<ellipse cx="34" cy="48" rx="13" ry="12" fill="#fafafa" stroke="#9e9e9e" stroke-width="1.6"/>'
      + '<path d="M24 46 Q14 46 12 53 Q18 51 24 53 Z" fill="#ffb300" stroke="#e65100" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<path d="M22 41 L33 44" stroke="#3e2723" stroke-width="2.6" stroke-linecap="round"/>'
      + '<circle cx="28" cy="46" r="3" fill="#ffca28"/><circle cx="27.5" cy="46" r="1.6" fill="#212121"/></svg>',
    'water-dragon': '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<path d="M88 92 Q96 70 80 60 Q64 52 70 36 Q74 24 60 18" stroke="#00897b" stroke-width="16" fill="none" stroke-linecap="round"/>'
      + '<path d="M88 92 Q96 70 80 60 Q64 52 70 36 Q74 24 60 18" stroke="#80cbc4" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="3 6"/>'
      + '<g fill="#4fc3f7" stroke="#0277bd" stroke-width="1.4" stroke-linejoin="round"><path d="M88 66 L98 60 L94 70 Z"/><path d="M76 46 L86 40 L82 50 Z"/><path d="M74 28 L84 22 L80 32 Z"/></g>'
      + '<path d="M58 12 Q70 8 66 0" stroke="#ffca28" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M50 14 Q56 6 52 -1" stroke="#ffca28" stroke-width="3" fill="none" stroke-linecap="round"/>'
      + '<path d="M64 20 Q52 8 34 14 Q20 18 14 26 Q22 30 30 30 Q22 36 26 42 Q40 40 50 34 Q64 30 64 20 Z" fill="#26a69a" stroke="#00695c" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M14 26 Q22 30 30 30" stroke="#004d40" stroke-width="1.8" fill="none"/><path d="M18 28 L20 31 L22 28 L24 31 L26 29" stroke="#fff" stroke-width="1.4" fill="none"/>'
      + '<path d="M20 30 Q10 36 6 30" stroke="#004d40" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M18 24 Q8 20 4 24" stroke="#004d40" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
      + '<ellipse cx="38" cy="20" rx="4.5" ry="4" fill="#fff"/><circle cx="37" cy="20.5" r="2.4" fill="#d32f2f"/><path d="M33 15 L43 17" stroke="#004d40" stroke-width="2.2" stroke-linecap="round"/>'
      + '<circle cx="18" cy="22" r="1.4" fill="#004d40"/>'
      + '<path class="waves" d="M40 96 Q50 88 60 96 Q70 88 80 96 Q90 88 100 96 L100 100 L40 100 Z" fill="#4fc3f7" opacity=".85"/></svg>',
    'fire-dragon': '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<g class="wing w1"><path d="M60 44 Q70 12 96 6 Q88 18 94 22 Q82 24 86 32 Q74 32 74 44 Z" fill="#c62828" stroke="#7f0000" stroke-width="2" stroke-linejoin="round"/></g>'
      + '<path d="M80 74 Q98 76 96 92 Q90 82 82 84" fill="#e53935" stroke="#7f0000" stroke-width="2" stroke-linejoin="round"/><path d="M92 86 L99 92 L91 93 Z" fill="#ffb300"/>'
      + '<ellipse cx="64" cy="68" rx="22" ry="16" fill="#e53935" stroke="#7f0000" stroke-width="2"/>'
      + '<path d="M50 74 Q62 84 76 78" stroke="#ffcc80" stroke-width="7" fill="none" stroke-linecap="round"/>'
      + '<g fill="#e53935" stroke="#7f0000" stroke-width="2"><rect x="52" y="78" width="9" height="14" rx="4"/><rect x="70" y="78" width="9" height="14" rx="4"/></g>'
      + '<path d="M50 62 Q40 50 38 38" stroke="#e53935" stroke-width="14" fill="none" stroke-linecap="round"/>'
      + '<g fill="#ffb300" stroke="#e65100" stroke-width="1.2" stroke-linejoin="round"><path d="M46 46 L52 42 L50 50 Z"/><path d="M62 52 L68 48 L68 56 Z"/><path d="M74 54 L80 52 L78 60 Z"/></g>'
      + '<g class="wing w2"><path d="M56 48 Q44 18 18 14 Q28 26 22 30 Q34 32 30 40 Q42 40 46 52 Z" fill="#e53935" stroke="#7f0000" stroke-width="2" stroke-linejoin="round"/></g>'
      + '<path d="M44 30 Q34 18 18 24 Q10 28 12 36 Q20 42 32 42 Q44 42 46 34 Z" fill="#e53935" stroke="#7f0000" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M36 22 L40 10 L42 24 Z M28 22 L28 12 L33 22 Z" fill="#fff3e0" stroke="#8d6e63" stroke-width="1.2" stroke-linejoin="round"/>'
      + '<path d="M12 36 Q18 40 26 38" stroke="#7f0000" stroke-width="1.8" fill="none"/><circle cx="15" cy="31" r="1.3" fill="#7f0000"/>'
      + '<ellipse cx="30" cy="29" rx="4" ry="3.6" fill="#ffeb3b"/><ellipse cx="29.5" cy="29.5" rx="1.4" ry="2.8" fill="#212121"/><path d="M25 24 L35 26" stroke="#7f0000" stroke-width="2.2" stroke-linecap="round"/>'
      + '<g class="breath"><path d="M11 37 Q2 34 -4 40 Q2 42 -2 48 Q6 44 10 42 Z" fill="#ff9800"/><path d="M11 38 Q5 38 1 41 Q6 42 10 41 Z" fill="#ffeb3b"/></g></svg>',
    'trex': '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<path d="M66 58 Q88 54 99 72 Q86 66 74 72 Z" fill="#43a047" stroke="#1b5e20" stroke-width="2" stroke-linejoin="round"/>'
      + '<ellipse cx="58" cy="62" rx="20" ry="18" fill="#4caf50" stroke="#1b5e20" stroke-width="2"/>'
      + '<ellipse cx="52" cy="68" rx="11" ry="10" fill="#c5e1a5"/>'
      + '<g fill="#4caf50" stroke="#1b5e20" stroke-width="2" stroke-linejoin="round"><path d="M52 76 L48 94 L58 94 L60 78 Z"/><path d="M64 76 L66 94 L76 94 L72 74 Z"/></g>'
      + '<path d="M44 94 L48 90 M50 94 L52 90 M62 94 L66 90 M68 94 L70 90" stroke="#fff" stroke-width="1.6"/>'
      + '<path d="M42 58 L34 62 L36 66 M34 62 L33 58" stroke="#2e7d32" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<g fill="#66bb6a" stroke="#1b5e20" stroke-width="1.4" stroke-linejoin="round"><path d="M64 44 L70 38 L72 46 Z"/><path d="M74 50 L80 46 L80 54 Z"/><path d="M82 58 L88 56 L86 62 Z"/></g>'
      + '<path d="M62 46 Q52 14 30 16 Q8 18 6 32 Q6 40 14 42 L40 44 Q52 52 62 46 Z" fill="#4caf50" stroke="#1b5e20" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M8 36 Q24 40 44 38 Q40 48 24 48 Q10 48 8 36 Z" fill="#388e3c" stroke="#1b5e20" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M10 37 L12 41 L14 37.5 L16 41.5 L18 38 L20 42 L22 38.5 L24 42 L26 38.5 L28 41.5 L30 38.5 L32 41 L34 38.5" fill="#fff" stroke="#9e9e9e" stroke-width=".8" stroke-linejoin="round"/>'
      + '<ellipse cx="36" cy="26" rx="5" ry="5.5" fill="#fff" stroke="#1b5e20" stroke-width="1.4"/><circle cx="35" cy="27" r="3" fill="#212121"/><circle cx="34" cy="25.8" r="1.1" fill="#fff"/>'
      + '<path d="M29 19 L42 21" stroke="#1b5e20" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="29" r="1.4" fill="#1b5e20"/>'
      + '<g fill="#2e7d32" opacity=".55"><circle cx="50" cy="28" r="2.5"/><circle cx="56" cy="36" r="2"/><circle cx="68" cy="64" r="2.5"/><circle cx="62" cy="54" r="2"/></g></svg>',
    'tree-demon': '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<g fill="#2e7d32" stroke="#1b5e20" stroke-width="1.6"><circle cx="30" cy="18" r="14"/><circle cx="52" cy="10" r="14"/><circle cx="74" cy="18" r="14"/><circle cx="20" cy="32" r="11"/><circle cx="84" cy="32" r="11"/></g>'
      + '<g fill="#43a047"><circle cx="46" cy="8" r="5"/><circle cx="70" cy="14" r="4"/><circle cx="26" cy="16" r="4"/></g>'
      + '<g fill="none" stroke="#5d4037" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path class="arm a1" d="M34 52 Q18 50 10 40 M14 44 L6 46"/><path class="arm a2" d="M68 52 Q84 48 92 36 M88 40 L96 38"/></g>'
      + '<path d="M32 30 Q30 60 26 84 L74 84 Q70 60 68 30 Z" fill="#795548" stroke="#3e2723" stroke-width="2.2" stroke-linejoin="round"/>'
      + '<path d="M40 34 Q38 50 40 64 M60 34 Q62 48 60 62 M48 66 Q50 74 48 82" stroke="#5d4037" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
      + '<g fill="#6d4c41" stroke="#3e2723" stroke-width="1.8" stroke-linejoin="round"><path d="M26 84 Q14 88 6 96 L22 94 L30 86 Z"/><path d="M74 84 Q86 88 96 96 L80 94 L70 86 Z"/><path d="M44 84 L40 98 L50 92 L58 98 L56 84 Z"/></g>'
      + '<path d="M36 42 L46 46 M64 42 L54 46" stroke="#3e2723" stroke-width="3" stroke-linecap="round"/>'
      + '<ellipse cx="42" cy="50" rx="5" ry="4.5" fill="#1b1b1b"/><ellipse cx="58" cy="50" rx="5" ry="4.5" fill="#1b1b1b"/>'
      + '<circle class="glow" cx="42" cy="50" r="2.4" fill="#b2ff59"/><circle class="glow" cx="58" cy="50" r="2.4" fill="#b2ff59"/>'
      + '<path d="M40 64 Q50 58 60 64 Q50 72 40 64 Z" fill="#3e2723"/><path d="M44 63 L46 66 L48 62.5 L50 66 L52 62.5 L54 66 L56 63" stroke="#d7ccc8" stroke-width="1.2" fill="none"/>'
      + '<path d="M58 30 Q62 24 66 28" stroke="#8d6e63" stroke-width="2" fill="none"/><circle cx="66" cy="72" r="2.5" fill="#e53935"/><circle cx="34" cy="74" r="2.2" fill="#fdd835"/></svg>',
    'thunder-leopard': '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<path d="M84 62 Q98 52 94 36 Q92 30 96 26" stroke="#fbc02d" stroke-width="6" fill="none" stroke-linecap="round"/>'
      + '<ellipse cx="62" cy="64" rx="26" ry="14" fill="#fdd835" stroke="#f57f17" stroke-width="2"/>'
      + '<g fill="#fdd835" stroke="#f57f17" stroke-width="2"><rect x="40" y="70" width="9" height="20" rx="4"/><rect x="52" y="72" width="9" height="18" rx="4"/><rect x="70" y="70" width="9" height="20" rx="4"/><rect x="80" y="68" width="9" height="20" rx="4"/></g>'
      + '<g fill="#5d4037"><circle cx="56" cy="58" r="2.6"/><circle cx="64" cy="66" r="2.4"/><circle cx="74" cy="58" r="2.6"/><circle cx="80" cy="68" r="2.2"/><circle cx="46" cy="66" r="2.2"/></g>'
      + '<path d="M62 52 L58 62 L64 62 L60 74" stroke="#29b6f6" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/>'
      + '<circle cx="30" cy="46" r="18" fill="#fdd835" stroke="#f57f17" stroke-width="2"/>'
      + '<path d="M18 32 L16 20 L26 29 Z M38 30 L44 18 L44 32 Z" fill="#fdd835" stroke="#f57f17" stroke-width="2" stroke-linejoin="round"/>'
      + '<ellipse cx="25" cy="54" rx="10" ry="7" fill="#fff8e1"/>'
      + '<ellipse cx="23" cy="43" rx="4" ry="4.4" fill="#fff"/><ellipse cx="36" cy="43" rx="4" ry="4.4" fill="#fff"/>'
      + '<ellipse cx="22.5" cy="43.5" rx="1.6" ry="3" fill="#0277bd"/><ellipse cx="35.5" cy="43.5" rx="1.6" ry="3" fill="#0277bd"/>'
      + '<path d="M18 38 L27 40 M41 38 L32 40" stroke="#5d4037" stroke-width="2.4" stroke-linecap="round"/>'
      + '<path d="M22 51 L28 51 L25 54 Z" fill="#5d4037"/><path d="M25 54 L25 56 M20 57 Q25 60 30 57" stroke="#5d4037" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
      + '<path d="M21 57 L22 61 L24 57.5 Z M29 57 L28 61 L26 57.5 Z" fill="#fff" stroke="#9e9e9e" stroke-width=".6"/>'
      + '<g class="spark" stroke="#4fc3f7" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M8 30 L4 36 L9 36 L5 42"/><path d="M50 24 L46 30 L51 30 L47 36"/><path d="M90 46 L86 52 L91 52 L87 58"/><path d="M36 80 L32 86 L37 86 L33 92"/></g>'
      + '<path d="M30 30 L28 36 L32 36 L30 42" stroke="#29b6f6" stroke-width="2.2" fill="none" stroke-linejoin="round"/></svg>',
    'armor-rhino': '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<path d="M90 58 Q98 60 96 70" stroke="#607d8b" stroke-width="3" fill="none" stroke-linecap="round"/>'
      + '<g fill="#78909c" stroke="#37474f" stroke-width="2"><rect x="40" y="70" width="11" height="20" rx="4"/><rect x="54" y="72" width="11" height="18" rx="4"/><rect x="72" y="70" width="11" height="20" rx="4"/><rect x="83" y="68" width="10" height="20" rx="4"/></g>'
      + '<ellipse cx="66" cy="60" rx="28" ry="18" fill="#90a4ae" stroke="#37474f" stroke-width="2"/>'
      + '<path d="M44 50 Q66 34 90 50 L88 62 Q66 52 46 62 Z" fill="#b0bec5" stroke="#455a64" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M46 62 Q66 52 88 62 L86 70 Q66 62 48 70 Z" fill="#cfd8dc" stroke="#455a64" stroke-width="2" stroke-linejoin="round"/>'
      + '<g fill="#eceff1" stroke="#546e7a" stroke-width="1"><circle cx="54" cy="50" r="1.8"/><circle cx="66" cy="45" r="1.8"/><circle cx="78" cy="47" r="1.8"/><circle cx="56" cy="62" r="1.6"/><circle cx="68" cy="59" r="1.6"/><circle cx="80" cy="62" r="1.6"/></g>'
      + '<path d="M42 46 Q30 40 18 46 Q8 52 10 62 Q14 70 28 70 Q40 70 46 62 Z" fill="#90a4ae" stroke="#37474f" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M26 44 Q34 38 44 46 L40 54 Q32 48 24 52 Z" fill="#b0bec5" stroke="#455a64" stroke-width="1.8" stroke-linejoin="round"/><circle cx="34" cy="46" r="1.5" fill="#eceff1"/>'
      + '<path d="M14 50 Q4 36 10 22 Q16 38 22 46 Z" fill="#eceff1" stroke="#78909c" stroke-width="1.8" stroke-linejoin="round"/><path class="shine" d="M11 30 Q12 38 16 44" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
      + '<path d="M26 44 L24 40 L29 42 Z" fill="#eceff1" stroke="#78909c" stroke-width="1.2"/>'
      + '<path d="M40 40 L38 32 L45 38 Z" fill="#90a4ae" stroke="#37474f" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<ellipse cx="28" cy="55" rx="3.6" ry="3.4" fill="#fff"/><circle cx="27.5" cy="55.5" r="2" fill="#b71c1c"/><path d="M23 50 L32 52" stroke="#263238" stroke-width="2.4" stroke-linecap="round"/>'
      + '<circle cx="14" cy="62" r="1.4" fill="#37474f"/><path d="M14 66 Q22 70 30 67" stroke="#37474f" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
    'croc-king': '<svg class="foe-svg big wide" viewBox="0 24 100 62" aria-hidden="true">'
      + '<path d="M60 66 Q84 60 98 72 Q86 74 74 76 Z" fill="#558b2f" stroke="#33691e" stroke-width="2" stroke-linejoin="round"/>'
      + '<ellipse cx="58" cy="66" rx="24" ry="12" fill="#689f38" stroke="#33691e" stroke-width="2"/>'
      + '<g fill="#7cb342" stroke="#33691e" stroke-width="1.4" stroke-linejoin="round"><path d="M50 54 L54 48 L58 54 Z"/><path d="M60 54 L64 48 L68 55 Z"/><path d="M70 56 L74 50 L78 58 Z"/><path d="M80 60 L84 55 L87 62 Z"/></g>'
      + '<path d="M40 56 Q24 50 8 54 Q4 56 6 60 L40 62 Z" fill="#7cb342" stroke="#33691e" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M40 64 Q24 72 8 70 Q4 68 6 64 L40 64 Z" fill="#689f38" stroke="#33691e" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M6 60 Q20 64 40 62 Q20 66 6 64 Z" fill="#c62828"/>'
      + '<path d="M10 59 L12 63 L14 59.5 L16 63.5 L18 60 L20 64 L22 60.2 L24 64 L26 60.5 L28 63.8 L30 61" fill="#fff" stroke="#9e9e9e" stroke-width=".7" stroke-linejoin="round"/>'
      + '<path d="M10 65 L12 61.5 L14 65 L16 61.8 L18 65.2 L20 62 L22 65.4 L24 62.2 L26 65.4" fill="#fff" stroke="#9e9e9e" stroke-width=".7" stroke-linejoin="round"/>'
      + '<circle cx="30" cy="50" r="6" fill="#7cb342" stroke="#33691e" stroke-width="1.8"/><circle cx="30" cy="50" r="3.4" fill="#ffee58"/><ellipse cx="29.5" cy="50" rx="1.2" ry="2.8" fill="#212121"/>'
      + '<circle cx="8" cy="55" r="1.3" fill="#33691e"/>'
      + '<path d="M22 44 L24 32 L28 38 L31 28 L34 38 L38 32 L40 44 Z" fill="#ffca28" stroke="#c77800" stroke-width="1.6" stroke-linejoin="round"/><circle cx="31" cy="39" r="2" fill="#e53935"/><circle cx="25" cy="40" r="1.3" fill="#42a5f5"/><circle cx="37" cy="40" r="1.3" fill="#42a5f5"/>'
      + '<g class="waves"><ellipse cx="52" cy="76" rx="48" ry="6" fill="#4e9a7a" opacity=".7"/><path d="M8 76 Q18 72 28 76 M40 77 Q50 73 60 77 M72 76 Q82 72 92 76" stroke="#b2dfdb" stroke-width="2" fill="none" stroke-linecap="round"/></g></svg>',
    'fox-king': '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<g class="tails" stroke="#bf5f00" stroke-width="2" stroke-linejoin="round">'
      + '<path d="M70 70 Q96 66 96 40 Q86 50 74 56 Z" fill="#fb8c00"/><path d="M96 40 Q92 46 86 48 Q94 44 96 40 Z" fill="#fff"/>'
      + '<path d="M72 74 Q100 82 98 58 Q88 66 76 66 Z" fill="#ef6c00"/><path d="M98 58 Q96 64 90 66 Q96 62 98 58 Z" fill="#fff"/>'
      + '<path d="M70 66 Q88 44 76 22 Q74 36 66 50 Z" fill="#fb8c00"/><path d="M76 22 Q78 30 74 34 Q76 28 76 22 Z" fill="#fff"/></g>'
      + '<path d="M34 46 Q54 40 74 46 L82 94 Q54 100 26 94 Z" fill="#6a1b9a" stroke="#38006b" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M34 46 Q54 40 74 46 L72 52 Q54 47 36 52 Z" fill="#ffca28" stroke="#c77800" stroke-width="1.4"/>'
      + '<ellipse cx="54" cy="70" rx="15" ry="18" fill="#fb8c00" stroke="#bf5f00" stroke-width="2"/><ellipse cx="54" cy="74" rx="9" ry="12" fill="#fff3e0"/>'
      + '<g fill="#fb8c00" stroke="#bf5f00" stroke-width="2"><rect x="42" y="84" width="9" height="10" rx="4"/><rect x="57" y="84" width="9" height="10" rx="4"/></g>'
      + '<g fill="#4e342e"><ellipse cx="46.5" cy="94" rx="5" ry="2.5"/><ellipse cx="61.5" cy="94" rx="5" ry="2.5"/></g>'
      + '<path d="M22 10 L30 30 L16 28 Z" fill="#fb8c00" stroke="#bf5f00" stroke-width="2" stroke-linejoin="round"/><path d="M22 15 L27 27 L19 26 Z" fill="#3e2723"/>'
      + '<path d="M52 10 L48 30 L60 26 Z" fill="#fb8c00" stroke="#bf5f00" stroke-width="2" stroke-linejoin="round"/><path d="M52 15 L50 27 L56 25 Z" fill="#3e2723"/>'
      + '<path d="M16 28 Q36 20 58 28 Q60 40 50 46 L28 52 Q8 50 4 44 Q12 38 16 28 Z" fill="#fb8c00" stroke="#bf5f00" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M4 44 Q12 40 22 44 Q32 50 50 46 L28 52 Q8 50 4 44 Z" fill="#fff3e0"/>'
      + '<circle cx="4.5" cy="44" r="2.6" fill="#212121"/>'
      + '<path d="M20 35 Q26 31 32 35" stroke="#3e2723" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M38 34 Q44 30 50 34" stroke="#3e2723" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
      + '<path d="M18 31 L30 29 M40 29 L52 31" stroke="#3e2723" stroke-width="1.8" stroke-linecap="round"/>'
      + '<path d="M12 47 Q22 52 32 46" stroke="#3e2723" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M28 47 L30 50 L31 46.5" fill="#fff" stroke="#9e9e9e" stroke-width=".6"/>'
      + '<path d="M24 14 L27 4 L32 11 L36 2 L40 11 L45 4 L48 14 Z" fill="#ffca28" stroke="#c77800" stroke-width="1.5" stroke-linejoin="round"/><circle cx="36" cy="10" r="1.8" fill="#8e24aa"/></svg>',
    'cerberus': '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<path d="M84 66 Q98 58 96 44 Q94 38 98 34" stroke="#6d4c41" stroke-width="5" fill="none" stroke-linecap="round"/>'
      + '<g fill="#8d6e63" stroke="#3e2723" stroke-width="2"><rect x="44" y="72" width="10" height="20" rx="4"/><rect x="58" y="74" width="10" height="18" rx="4"/><rect x="74" y="72" width="10" height="20" rx="4"/></g>'
      + '<ellipse cx="66" cy="64" rx="24" ry="15" fill="#a1887f" stroke="#3e2723" stroke-width="2"/>'
      + '<g fill="#b71c1c" stroke="#4a0000" stroke-width="1.4"><rect x="34" y="44" width="20" height="6" rx="3" transform="rotate(-30 44 47)"/><rect x="40" y="58" width="20" height="6" rx="3"/><rect x="38" y="70" width="18" height="6" rx="3" transform="rotate(25 47 73)"/></g>'
      + '<g class="dhead h1" transform="translate(30 22) scale(1)">'
      + '<path d="M2 -14 L6 -26 L12 -12 Z M14 -12 L22 -24 L22 -8 Z" fill="#6d4c41" stroke="#3e2723" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<ellipse cx="10" cy="0" rx="14" ry="12" fill="#8d6e63" stroke="#3e2723" stroke-width="1.8"/>'
      + '<path d="M-2 -2 Q-14 -2 -16 6 Q-10 12 2 10 Z" fill="#a1887f" stroke="#3e2723" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<circle cx="-15" cy="4" r="2.4" fill="#111"/>'
      + '<path d="M-14 8 Q-6 12 2 9" stroke="#3e2723" stroke-width="1.4" fill="#b71c1c"/><path d="M-11 9 L-10 12 L-8 9.6 M-4 10.4 L-3 13 L-2 10" stroke="#fff" stroke-width="1.1" fill="#fff"/>'
      + '<path d="M0 -6 L8 -4" stroke="#3e2723" stroke-width="2" stroke-linecap="round"/>'
      + '<circle class="glow" cx="4" cy="-1" r="2.6" fill="#ff1744"/>'
      + '</g>'
      + '<g class="dhead h2" transform="translate(18 50) scale(1.08)">'
      + '<path d="M2 -14 L6 -26 L12 -12 Z M14 -12 L22 -24 L22 -8 Z" fill="#6d4c41" stroke="#3e2723" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<ellipse cx="10" cy="0" rx="14" ry="12" fill="#8d6e63" stroke="#3e2723" stroke-width="1.8"/>'
      + '<path d="M-2 -2 Q-14 -2 -16 6 Q-10 12 2 10 Z" fill="#a1887f" stroke="#3e2723" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<circle cx="-15" cy="4" r="2.4" fill="#111"/>'
      + '<path d="M-14 8 Q-6 12 2 9" stroke="#3e2723" stroke-width="1.4" fill="#b71c1c"/><path d="M-11 9 L-10 12 L-8 9.6 M-4 10.4 L-3 13 L-2 10" stroke="#fff" stroke-width="1.1" fill="#fff"/>'
      + '<path d="M0 -6 L8 -4" stroke="#3e2723" stroke-width="2" stroke-linecap="round"/>'
      + '<circle class="glow" cx="4" cy="-1" r="2.6" fill="#ff1744"/>'
      + '</g>'
      + '<g class="dhead h3" transform="translate(30 79) scale(.95)">'
      + '<path d="M2 -14 L6 -26 L12 -12 Z M14 -12 L22 -24 L22 -8 Z" fill="#6d4c41" stroke="#3e2723" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<ellipse cx="10" cy="0" rx="14" ry="12" fill="#8d6e63" stroke="#3e2723" stroke-width="1.8"/>'
      + '<path d="M-2 -2 Q-14 -2 -16 6 Q-10 12 2 10 Z" fill="#a1887f" stroke="#3e2723" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<circle cx="-15" cy="4" r="2.4" fill="#111"/>'
      + '<path d="M-14 8 Q-6 12 2 9" stroke="#3e2723" stroke-width="1.4" fill="#b71c1c"/><path d="M-11 9 L-10 12 L-8 9.6 M-4 10.4 L-3 13 L-2 10" stroke="#fff" stroke-width="1.1" fill="#fff"/>'
      + '<path d="M0 -6 L8 -4" stroke="#3e2723" stroke-width="2" stroke-linecap="round"/>'
      + '<circle class="glow" cx="4" cy="-1" r="2.6" fill="#ff1744"/>'
      + '</g>'
      + '</svg>',
    'polar-bear-king': '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<ellipse cx="62" cy="64" rx="30" ry="20" fill="#fafafa" stroke="#90a4ae" stroke-width="2"/>'
      + '<g fill="#fafafa" stroke="#90a4ae" stroke-width="2"><rect x="38" y="72" width="14" height="20" rx="6"/><rect x="56" y="74" width="13" height="18" rx="6"/><rect x="74" y="72" width="14" height="20" rx="6"/></g>'
      + '<g fill="#546e7a"><ellipse cx="45" cy="92" rx="6" ry="2"/><ellipse cx="81" cy="92" rx="6" ry="2"/></g>'
      + '<path d="M44 50 Q30 48 22 40" stroke="#fafafa" stroke-width="18" fill="none" stroke-linecap="round"/>'
      + '<circle cx="24" cy="18" r="6" fill="#fafafa" stroke="#90a4ae" stroke-width="1.8"/><circle cx="44" cy="20" r="6" fill="#fafafa" stroke="#90a4ae" stroke-width="1.8"/>'
      + '<ellipse cx="32" cy="34" rx="18" ry="16" fill="#fafafa" stroke="#90a4ae" stroke-width="2"/>'
      + '<ellipse cx="18" cy="40" rx="10" ry="8" fill="#f5f5f5" stroke="#90a4ae" stroke-width="1.6"/>'
      + '<ellipse cx="10" cy="38" rx="3.6" ry="3" fill="#263238"/>'
      + '<path d="M10 44 Q16 48 22 45" stroke="#263238" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
      + '<circle cx="28" cy="30" r="2.6" fill="#263238"/><circle cx="27.2" cy="29.2" r=".9" fill="#fff"/><path d="M23 25 L32 27" stroke="#263238" stroke-width="2.2" stroke-linecap="round"/>'
      + '<path d="M20 20 L22 6 L27 14 L32 2 L37 14 L42 6 L44 20 Z" fill="#b3e5fc" stroke="#0288d1" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<path class="shine" d="M26 16 L28 10 M36 16 L34 10" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/><circle cx="32" cy="16" r="2" fill="#4fc3f7"/>'
      + '<path d="M78 48 Q88 46 92 54" stroke="#cfd8dc" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    'bee-legion': '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<g class="bee b1" transform="translate(62 22) scale(1.05)">'
      + '<g class="bwing"><ellipse cx="4" cy="-12" rx="7" ry="10" fill="#e1f5fe" stroke="#81d4fa" stroke-width="1.2" opacity=".85"/><ellipse cx="12" cy="-10" rx="6" ry="9" fill="#e1f5fe" stroke="#81d4fa" stroke-width="1.2" opacity=".85"/></g>'
      + '<path d="M22 2 L30 4 L22 6 Z" fill="#3e2723"/>'
      + '<ellipse cx="8" cy="3" rx="15" ry="10" fill="#ffca28" stroke="#3e2723" stroke-width="1.6"/>'
      + '<path d="M6 -6.5 Q8 3 6 12.5 M13 -5.5 Q15 3 13 11.5 M19 -3 Q20.5 3 19 9" stroke="#3e2723" stroke-width="3.2" fill="none"/>'
      + '<circle cx="-8" cy="0" r="8" fill="#ffca28" stroke="#3e2723" stroke-width="1.6"/>'
      + '<path d="M-16 -2 Q-8 -14 0 -3 Z" fill="#b0bec5" stroke="#546e7a" stroke-width="1.2" stroke-linejoin="round"/><path d="M-8 -10 L-8 -16" stroke="#e53935" stroke-width="2.4" stroke-linecap="round"/>'
      + '<circle cx="-11" cy="1" r="2.2" fill="#212121"/><path d="M-14 -2 L-8 -1" stroke="#212121" stroke-width="1.4" stroke-linecap="round"/>'
      + '<path d="M-13 5 Q-10 7 -7 5" stroke="#3e2723" stroke-width="1.2" fill="none"/>'
      + '<path d="M-4 6 L-26 12" stroke="#8d6e63" stroke-width="2" stroke-linecap="round"/><path d="M-26 12 L-31 13.5 L-25 9.5 Z" fill="#b0bec5" stroke="#546e7a" stroke-width=".8"/>'
      + '</g>'
      + '<g class="bee b2" transform="translate(42 52) scale(1.25)">'
      + '<g class="bwing"><ellipse cx="4" cy="-12" rx="7" ry="10" fill="#e1f5fe" stroke="#81d4fa" stroke-width="1.2" opacity=".85"/><ellipse cx="12" cy="-10" rx="6" ry="9" fill="#e1f5fe" stroke="#81d4fa" stroke-width="1.2" opacity=".85"/></g>'
      + '<path d="M22 2 L30 4 L22 6 Z" fill="#3e2723"/>'
      + '<ellipse cx="8" cy="3" rx="15" ry="10" fill="#ffca28" stroke="#3e2723" stroke-width="1.6"/>'
      + '<path d="M6 -6.5 Q8 3 6 12.5 M13 -5.5 Q15 3 13 11.5 M19 -3 Q20.5 3 19 9" stroke="#3e2723" stroke-width="3.2" fill="none"/>'
      + '<circle cx="-8" cy="0" r="8" fill="#ffca28" stroke="#3e2723" stroke-width="1.6"/>'
      + '<path d="M-16 -2 Q-8 -14 0 -3 Z" fill="#b0bec5" stroke="#546e7a" stroke-width="1.2" stroke-linejoin="round"/><path d="M-8 -10 L-8 -16" stroke="#e53935" stroke-width="2.4" stroke-linecap="round"/>'
      + '<circle cx="-11" cy="1" r="2.2" fill="#212121"/><path d="M-14 -2 L-8 -1" stroke="#212121" stroke-width="1.4" stroke-linecap="round"/>'
      + '<path d="M-13 5 Q-10 7 -7 5" stroke="#3e2723" stroke-width="1.2" fill="none"/>'
      + '<path d="M-4 6 L-26 12" stroke="#8d6e63" stroke-width="2" stroke-linecap="round"/><path d="M-26 12 L-31 13.5 L-25 9.5 Z" fill="#b0bec5" stroke="#546e7a" stroke-width=".8"/>'
      + '</g>'
      + '<g class="bee b3" transform="translate(70 80) scale(1.0)">'
      + '<g class="bwing"><ellipse cx="4" cy="-12" rx="7" ry="10" fill="#e1f5fe" stroke="#81d4fa" stroke-width="1.2" opacity=".85"/><ellipse cx="12" cy="-10" rx="6" ry="9" fill="#e1f5fe" stroke="#81d4fa" stroke-width="1.2" opacity=".85"/></g>'
      + '<path d="M22 2 L30 4 L22 6 Z" fill="#3e2723"/>'
      + '<ellipse cx="8" cy="3" rx="15" ry="10" fill="#ffca28" stroke="#3e2723" stroke-width="1.6"/>'
      + '<path d="M6 -6.5 Q8 3 6 12.5 M13 -5.5 Q15 3 13 11.5 M19 -3 Q20.5 3 19 9" stroke="#3e2723" stroke-width="3.2" fill="none"/>'
      + '<circle cx="-8" cy="0" r="8" fill="#ffca28" stroke="#3e2723" stroke-width="1.6"/>'
      + '<path d="M-16 -2 Q-8 -14 0 -3 Z" fill="#b0bec5" stroke="#546e7a" stroke-width="1.2" stroke-linejoin="round"/><path d="M-8 -10 L-8 -16" stroke="#e53935" stroke-width="2.4" stroke-linecap="round"/>'
      + '<circle cx="-11" cy="1" r="2.2" fill="#212121"/><path d="M-14 -2 L-8 -1" stroke="#212121" stroke-width="1.4" stroke-linecap="round"/>'
      + '<path d="M-13 5 Q-10 7 -7 5" stroke="#3e2723" stroke-width="1.2" fill="none"/>'
      + '<path d="M-4 6 L-26 12" stroke="#8d6e63" stroke-width="2" stroke-linecap="round"/><path d="M-26 12 L-31 13.5 L-25 9.5 Z" fill="#b0bec5" stroke="#546e7a" stroke-width=".8"/>'
      + '</g>'
      + '</svg>',
    'tribal-wrestler': '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<path d="M30 30 Q24 44 30 62 L38 60 Q34 44 38 32 Z" fill="#212121"/>'
      + '<g fill="#a1694a" stroke="#5d3a24" stroke-width="2" stroke-linejoin="round"><rect x="40" y="74" width="12" height="18" rx="4"/><rect x="58" y="74" width="12" height="18" rx="4"/></g>'
      + '<g fill="#c62828" stroke="#7f0000" stroke-width="1.6"><rect x="38" y="88" width="16" height="8" rx="3"/><rect x="56" y="88" width="16" height="8" rx="3"/></g>'
      + '<path d="M36 64 L74 64 L72 78 L56 80 L54 74 L52 80 L38 78 Z" fill="#1565c0" stroke="#0d47a1" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M34 40 Q56 30 78 40 L74 66 L36 66 Z" fill="#b87a55" stroke="#5d3a24" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M46 46 Q50 52 46 58 M64 46 Q60 52 64 58" stroke="#8d5a3b" stroke-width="1.6" fill="none"/>'
      + '<rect x="36" y="60" width="38" height="8" rx="3" fill="#ffca28" stroke="#c77800" stroke-width="1.6"/><ellipse cx="55" cy="64" rx="8" ry="6.5" fill="#ffe082" stroke="#c77800" stroke-width="1.6"/><path d="M55 60 L56.5 63 L59.5 63 L57 65 L58 68 L55 66.2 L52 68 L53 65 L50.5 63 L53.5 63 Z" fill="#e53935"/>'
      + '<g class="flex f1"><path d="M36 42 Q20 42 16 30" stroke="#b87a55" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="16" cy="27" r="7.5" fill="#b87a55" stroke="#5d3a24" stroke-width="2"/><path d="M20 40 L23 37 M24 41 L27 38" stroke="#c62828" stroke-width="2"/></g>'
      + '<g class="flex f2"><path d="M76 42 Q92 42 94 30" stroke="#b87a55" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="94" cy="27" r="7.5" fill="#b87a55" stroke="#5d3a24" stroke-width="2"/></g>'
      + '<circle cx="52" cy="24" r="14" fill="#b87a55" stroke="#5d3a24" stroke-width="2"/>'
      + '<path d="M38 20 Q52 12 66 20" stroke="#212121" stroke-width="5" fill="none"/>'
      + '<rect x="37" y="15" width="30" height="5" rx="2" fill="#e53935" stroke="#7f0000" stroke-width="1.2"/><path d="M40 17.5 L64 17.5" stroke="#ffeb3b" stroke-width="1.4" stroke-dasharray="2 2"/>'
      + '<g stroke-linejoin="round" stroke-width="1.2"><path d="M44 15 Q40 2 46 -2 Q48 8 47 15 Z" fill="#fdd835" stroke="#c77800"/><path d="M52 15 Q52 0 56 -4 Q57 8 55 15 Z" fill="#e53935" stroke="#7f0000"/><path d="M60 15 Q63 2 68 0 Q66 9 62 15 Z" fill="#1e88e5" stroke="#0d47a1"/></g>'
      + '<path d="M40 26 L46 27 M40 29 L46 30" stroke="#e53935" stroke-width="1.8" stroke-linecap="round"/><path d="M58 27 L64 26 M58 30 L64 29" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>'
      + '<path d="M42 21 L49 23 M62 21 L55 23" stroke="#3e2723" stroke-width="2.2" stroke-linecap="round"/>'
      + '<circle cx="46" cy="25" r="1.9" fill="#212121"/><circle cx="58" cy="25" r="1.9" fill="#212121"/>'
      + '<path d="M46 32 Q52 36 58 32" stroke="#3e2723" stroke-width="2" fill="#fff" stroke-linecap="round"/></svg>',
    'wind-general': '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<path d="M34 40 Q56 32 78 40 L88 96 Q56 100 24 96 Z" fill="#004d40" stroke="#00251a" stroke-width="2" stroke-linejoin="round"/>'
      + '<g fill="#00695c" stroke="#212121" stroke-width="1.6"><rect x="42" y="74" width="10" height="18" rx="3"/><rect x="60" y="74" width="10" height="18" rx="3"/></g>'
      + '<g fill="#37474f" stroke="#212121" stroke-width="1.4"><rect x="39" y="88" width="15" height="7" rx="2.5"/><rect x="58" y="88" width="15" height="7" rx="2.5"/></g>'
      + '<path d="M38 44 Q56 38 74 44 L72 76 L40 76 Z" fill="#26a69a" stroke="#00695c" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M46 48 L66 48 L62 62 L50 62 Z" fill="#00695c" stroke="#212121" stroke-width="1.2" stroke-linejoin="round"/>'
      + '<path d="M50 54 Q56 50 60 54 Q62 58 56 58 Q52 58 54 55" stroke="#b2ebf2" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
      + '<rect x="40" y="68" width="32" height="5" rx="2" fill="#5d4037"/><circle cx="56" cy="70.5" r="3" fill="#ffca28" stroke="#c77800" stroke-width="1"/>'
      + '<path d="M30 46 Q36 36 44 42 L40 50 Z M82 46 Q76 36 68 42 L72 50 Z" fill="#00695c" stroke="#212121" stroke-width="1.4" stroke-linejoin="round"/>'
      + '<path d="M33 40 L30 32 L37 38 Z M79 40 L82 32 L75 38 Z" fill="#cfd8dc" stroke="#546e7a" stroke-width="1"/>'
      + '<path d="M74 50 Q80 60 76 70" stroke="#a5d6a7" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="76" cy="71" r="4" fill="#a5d6a7" stroke="#2e7d32" stroke-width="1.4"/>'
      + '<ellipse cx="56" cy="26" rx="13" ry="14" fill="#a5d6a7" stroke="#2e7d32" stroke-width="2"/>'
      + '<path d="M44 22 Q56 4 68 22 Q62 16 56 16 Q50 16 44 22 Z" fill="#00695c" stroke="#212121" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<path d="M46 16 Q38 8 40 -2 Q44 8 50 13 Z M66 16 Q74 8 72 -2 Q68 8 62 13 Z" fill="#eceff1" stroke="#78909c" stroke-width="1.2" stroke-linejoin="round"/>'
      + '<path d="M47 24 L54 27 M65 24 L58 27" stroke="#212121" stroke-width="2.4" stroke-linecap="round"/>'
      + '<ellipse cx="50" cy="29" rx="3" ry="2.4" fill="#212121"/><ellipse cx="62" cy="29" rx="3" ry="2.4" fill="#212121"/>'
      + '<circle class="glow" cx="50" cy="29" r="1.6" fill="#64ffda"/><circle class="glow" cx="62" cy="29" r="1.6" fill="#64ffda"/>'
      + '<path d="M50 35 Q56 39 62 35" stroke="#212121" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M52 35.5 L53 38 L54 36 M58 36 L59 38 L60 35.5" stroke="#fff" stroke-width="1" fill="#fff"/>'
      + '<path d="M38 50 Q30 58 32 64" stroke="#a5d6a7" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="31" cy="64" r="4" fill="#a5d6a7" stroke="#2e7d32" stroke-width="1.4"/>'
      + '<path d="M30 66 L33 62" stroke="#5d4037" stroke-width="4" stroke-linecap="round"/><path d="M27 61 L37 66" stroke="#ffca28" stroke-width="2.6" stroke-linecap="round"/>'
      + '<path d="M31 61 Q8 50 12 16 Q20 42 37 58 Z" fill="#eceff1" stroke="#78909c" stroke-width="1.6" stroke-linejoin="round"/><path d="M28 56 Q16 44 15 24" stroke="#fff" stroke-width="1.4" fill="none"/>'
      + '<g class="gust" fill="none" stroke="#80deea" stroke-width="2.2" stroke-linecap="round"><path d="M4 40 Q10 34 4 28 Q-2 24 4 20"/><path d="M8 76 Q18 72 26 78 Q32 82 40 78"/><path d="M86 18 Q94 14 98 20"/></g>'
      + '</svg>',
    'fire-general': '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<path d="M34 40 Q56 32 78 40 L88 96 Q56 100 24 96 Z" fill="#4a0000" stroke="#210000" stroke-width="2" stroke-linejoin="round"/>'
      + '<g fill="#8e0000" stroke="#212121" stroke-width="1.6"><rect x="42" y="74" width="10" height="18" rx="3"/><rect x="60" y="74" width="10" height="18" rx="3"/></g>'
      + '<g fill="#37474f" stroke="#212121" stroke-width="1.4"><rect x="39" y="88" width="15" height="7" rx="2.5"/><rect x="58" y="88" width="15" height="7" rx="2.5"/></g>'
      + '<path d="M38 44 Q56 38 74 44 L72 76 L40 76 Z" fill="#e53935" stroke="#8e0000" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M46 48 L66 48 L62 62 L50 62 Z" fill="#8e0000" stroke="#212121" stroke-width="1.2" stroke-linejoin="round"/>'
      + '<path d="M56 51 Q61 55 59 60 Q57 62 56 59 Q55 62 53 60 Q51 55 56 51 Z" fill="#ffca28"/>'
      + '<rect x="40" y="68" width="32" height="5" rx="2" fill="#5d4037"/><circle cx="56" cy="70.5" r="3" fill="#ffca28" stroke="#c77800" stroke-width="1"/>'
      + '<path d="M30 46 Q36 36 44 42 L40 50 Z M82 46 Q76 36 68 42 L72 50 Z" fill="#8e0000" stroke="#212121" stroke-width="1.4" stroke-linejoin="round"/>'
      + '<path d="M33 40 L30 32 L37 38 Z M79 40 L82 32 L75 38 Z" fill="#cfd8dc" stroke="#546e7a" stroke-width="1"/>'
      + '<path d="M74 50 Q80 60 76 70" stroke="#ef9a9a" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="76" cy="71" r="4" fill="#ef9a9a" stroke="#b71c1c" stroke-width="1.4"/>'
      + '<ellipse cx="56" cy="26" rx="13" ry="14" fill="#ef9a9a" stroke="#b71c1c" stroke-width="2"/>'
      + '<path d="M44 22 Q56 4 68 22 Q62 16 56 16 Q50 16 44 22 Z" fill="#8e0000" stroke="#212121" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<path d="M46 16 Q38 8 40 -2 Q44 8 50 13 Z M66 16 Q74 8 72 -2 Q68 8 62 13 Z" fill="#eceff1" stroke="#78909c" stroke-width="1.2" stroke-linejoin="round"/>'
      + '<path d="M47 24 L54 27 M65 24 L58 27" stroke="#212121" stroke-width="2.4" stroke-linecap="round"/>'
      + '<ellipse cx="50" cy="29" rx="3" ry="2.4" fill="#212121"/><ellipse cx="62" cy="29" rx="3" ry="2.4" fill="#212121"/>'
      + '<circle class="glow" cx="50" cy="29" r="1.6" fill="#ffea00"/><circle class="glow" cx="62" cy="29" r="1.6" fill="#ffea00"/>'
      + '<path d="M50 35 Q56 39 62 35" stroke="#212121" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M52 35.5 L53 38 L54 36 M58 36 L59 38 L60 35.5" stroke="#fff" stroke-width="1" fill="#fff"/>'
      + '<path d="M38 50 Q30 58 32 64" stroke="#ef9a9a" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="31" cy="64" r="4" fill="#ef9a9a" stroke="#b71c1c" stroke-width="1.4"/>'
      + '<path d="M30 66 L33 61" stroke="#4e342e" stroke-width="4.5" stroke-linecap="round"/>'
      + '<path class="whip" d="M30 64 Q16 74 10 60 Q4 46 14 40 Q24 34 16 24 Q10 16 18 8" stroke="#ff7043" stroke-width="3.4" fill="none" stroke-linecap="round"/>'
      + '<path class="whip" d="M30 64 Q16 74 10 60 Q4 46 14 40 Q24 34 16 24 Q10 16 18 8" stroke="#ffeb3b" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-dasharray="3 5"/>'
      + '<path class="flame" d="M18 8 Q12 2 18 -4 Q20 2 24 0 Q24 6 18 8 Z" fill="#ff9800"/>'
      + '</svg>',
    'earth-general': '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<path d="M34 40 Q56 32 78 40 L88 96 Q56 100 24 96 Z" fill="#3e2723" stroke="#1b0f0a" stroke-width="2" stroke-linejoin="round"/>'
      + '<g fill="#4e342e" stroke="#212121" stroke-width="1.6"><rect x="42" y="74" width="10" height="18" rx="3"/><rect x="60" y="74" width="10" height="18" rx="3"/></g>'
      + '<g fill="#37474f" stroke="#212121" stroke-width="1.4"><rect x="39" y="88" width="15" height="7" rx="2.5"/><rect x="58" y="88" width="15" height="7" rx="2.5"/></g>'
      + '<path d="M38 44 Q56 38 74 44 L72 76 L40 76 Z" fill="#8d6e63" stroke="#4e342e" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M46 48 L66 48 L62 62 L50 62 Z" fill="#4e342e" stroke="#212121" stroke-width="1.2" stroke-linejoin="round"/>'
      + '<path d="M51 58 L56 51 L61 58 Z" fill="#c5e1a5" stroke="#33691e" stroke-width="1"/>'
      + '<rect x="40" y="68" width="32" height="5" rx="2" fill="#5d4037"/><circle cx="56" cy="70.5" r="3" fill="#ffca28" stroke="#c77800" stroke-width="1"/>'
      + '<path d="M30 46 Q36 36 44 42 L40 50 Z M82 46 Q76 36 68 42 L72 50 Z" fill="#4e342e" stroke="#212121" stroke-width="1.4" stroke-linejoin="round"/>'
      + '<path d="M33 40 L30 32 L37 38 Z M79 40 L82 32 L75 38 Z" fill="#cfd8dc" stroke="#546e7a" stroke-width="1"/>'
      + '<path d="M74 50 Q80 60 76 70" stroke="#bcaaa4" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="76" cy="71" r="4" fill="#bcaaa4" stroke="#4e342e" stroke-width="1.4"/>'
      + '<ellipse cx="56" cy="26" rx="13" ry="14" fill="#bcaaa4" stroke="#4e342e" stroke-width="2"/>'
      + '<path d="M44 22 Q56 4 68 22 Q62 16 56 16 Q50 16 44 22 Z" fill="#4e342e" stroke="#212121" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<path d="M46 16 Q38 8 40 -2 Q44 8 50 13 Z M66 16 Q74 8 72 -2 Q68 8 62 13 Z" fill="#eceff1" stroke="#78909c" stroke-width="1.2" stroke-linejoin="round"/>'
      + '<path d="M47 24 L54 27 M65 24 L58 27" stroke="#212121" stroke-width="2.4" stroke-linecap="round"/>'
      + '<ellipse cx="50" cy="29" rx="3" ry="2.4" fill="#212121"/><ellipse cx="62" cy="29" rx="3" ry="2.4" fill="#212121"/>'
      + '<circle class="glow" cx="50" cy="29" r="1.6" fill="#ffab40"/><circle class="glow" cx="62" cy="29" r="1.6" fill="#ffab40"/>'
      + '<path d="M50 35 Q56 39 62 35" stroke="#212121" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M52 35.5 L53 38 L54 36 M58 36 L59 38 L60 35.5" stroke="#fff" stroke-width="1" fill="#fff"/>'
      + '<g class="shieldg"><path d="M14 44 L40 40 L42 66 Q30 84 16 72 Q8 60 14 44 Z" fill="#8d6e63" stroke="#3e2723" stroke-width="2.2" stroke-linejoin="round"/>'
      + '<path d="M18 48 L37 45 L38 64 Q29 77 19 69 Q13 60 18 48 Z" fill="#a1887f" stroke="#5d4037" stroke-width="1.4" stroke-linejoin="round"/>'
      + '<path d="M22 54 L28 50 L34 55 L32 63 L25 65 Z" fill="#78909c" stroke="#455a64" stroke-width="1.4" stroke-linejoin="round"/><path d="M26 56 L30 58 M28 60 L31 61" stroke="#cfd8dc" stroke-width="1"/>'
      + '<g fill="#ffca28" stroke="#c77800" stroke-width=".8"><circle cx="17" cy="47" r="1.6"/><circle cx="38" cy="43" r="1.6"/><circle cx="39" cy="64" r="1.6"/><circle cx="18" cy="68" r="1.6"/></g></g>'
      + '</svg>',
  };
  // 有些敵人有專屬招式：只要這個敵人出場，就用它的招式（除非當天另外指定 foeMoves）
  const ART_MOVES = {
    'wind-general': [['風刀斬', '💨'], ['旋風彎刀', '🌀'], ['疾風千刃', '🍃']],
    'fire-general': [['火鞭抽擊', '🔥'], ['烈焰鞭舞', '🌋'], ['火龍鞭', '☄️']],
    'earth-general': [['大地之拳', '👊'], ['岩石巨拳', '🪨'], ['震地拳', '💥']],
  };
  if (window.YOKAI) { Object.assign(BATTLE_ART, window.YOKAI.art); Object.assign(ART_MOVES, window.YOKAI.moves); } // 日本妖怪（js/momotaro.js）
  // 桃太郎風格：每場戰鬥帶一位夥伴。指定了 battle.ally 就用指定的，沒指定就依日期和科目輪流（三科三位不同的夥伴）
  const ALLY_IDS = ['kuroga', 'akaba', 'kinmaru'];
  function pickAlly(id, date, subject) {
    if (!STYLE) return null;
    if (STYLE.allies[id]) return STYLE.allies[id];
    if (!date) return STYLE.allies[pick(ALLY_IDS)];
    const n = Math.round(Date.parse(date) / 864e5) + ['chinese', 'english', 'math'].indexOf(subject);
    return STYLE.allies[ALLY_IDS[((n % 3) + 3) % 3]];
  }
  const artHTML = (icon) => (String(icon).startsWith('svg:') ? (BATTLE_ART[icon.slice(4)] || '❓') : esc(icon));
  // 太空主題：主角坐在太空飛行船裡
  const shipHTML = () => {
    const pilot = (HERO.pilot || HERO.avatar).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    return '<svg class="ship-svg" viewBox="0 0 120 80" aria-hidden="true">'
      + '<path class="flame" d="M16 33 Q2 40 16 47 Q8 40 16 33 Z" fill="#ff9800"/><path class="flame f2" d="M16 36 Q8 40 16 44 Z" fill="#ffeb3b"/>'
      + '<path d="M32 26 L24 8 L48 23 Z" fill="#e53935" stroke="#8e0000" stroke-width="1.5" stroke-linejoin="round"/>'
      + '<path d="M32 54 L24 72 L48 57 Z" fill="#e53935" stroke="#8e0000" stroke-width="1.5" stroke-linejoin="round"/>'
      + '<path d="M15 29 Q52 12 104 40 Q52 68 15 51 Z" fill="#eceff1" stroke="#546e7a" stroke-width="2"/>'
      + '<path d="M22 36 Q52 30 92 40 Q52 50 22 44 Z" fill="#cfd8dc"/>'
      + '<path d="M96 36 L106 40 L96 44 Z" fill="#e53935"/>'
      + '<circle cx="66" cy="38" r="15" fill="#b3e5fc" stroke="#0277bd" stroke-width="2.5"/>'
      + `<svg x="53" y="24" width="26" height="26" viewBox="0 0 100 100">${pilot}</svg>`
      + '<path d="M58 28 Q64 25 70 27" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/></svg>';
  };
  // 深海主題：主角坐在潛水艇裡
  const subHTML = () => {
    const pilot = (HERO.pilot || HERO.avatar).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    return '<svg class="ship-svg" viewBox="0 0 120 80" aria-hidden="true">'
      + '<g class="prop"><ellipse cx="10" cy="44" rx="3" ry="11" fill="#90a4ae"/></g><rect x="10" y="41" width="10" height="6" fill="#607d8b"/>'
      + '<path d="M60 22 L62 8 L74 8 L76 22 Z" fill="#ffb300" stroke="#c77800" stroke-width="2" stroke-linejoin="round"/><path d="M70 8 L70 1 L80 1" stroke="#546e7a" stroke-width="3" fill="none" stroke-linecap="round"/>'
      + '<rect x="18" y="20" width="92" height="48" rx="24" fill="#ffca28" stroke="#c77800" stroke-width="2.5"/>'
      + '<path d="M22 54 Q64 64 106 54" stroke="#ff8f00" stroke-width="4" fill="none"/>'
      + '<circle cx="34" cy="40" r="5" fill="#81d4fa" stroke="#c77800" stroke-width="2"/><circle cx="48" cy="40" r="5" fill="#81d4fa" stroke="#c77800" stroke-width="2"/>'
      + '<circle cx="80" cy="42" r="16" fill="#b3e5fc" stroke="#c77800" stroke-width="3"/>'
      + `<svg x="66" y="28" width="28" height="28" viewBox="0 0 100 100">${pilot}</svg>`
      + '<path d="M71 32 Q77 29 84 31" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/></svg>';
  };
  // 河川主題：主角站在小木船上
  const boatHTML = () => '<span class="boat">' + HERO.avatar + '<svg class="boat-svg" viewBox="0 0 120 40" aria-hidden="true">'
    + '<path d="M4 8 L116 8 Q104 36 60 36 Q16 36 4 8 Z" fill="#8d6e63" stroke="#4e342e" stroke-width="2.5" stroke-linejoin="round"/>'
    + '<path d="M10 16 L110 16 M16 24 L104 24" stroke="#6d4c41" stroke-width="2"/></svg></span>';
  // 射箭：主角拿弓
  const archerHTML = () => '<span class="archer">' + HERO.avatar + '<svg class="bow-svg" viewBox="0 0 40 100" aria-hidden="true">'
    + '<path d="M8 4 Q40 50 8 96" stroke="#6d4c41" stroke-width="6" fill="none" stroke-linecap="round"/>'
    + '<path d="M8 4 L8 96" stroke="#eceff1" stroke-width="1.6"/></svg></span>';
  // 彈弓：主角拿 Y 字形彈弓
  const slingHTML = () => '<span class="archer">' + HERO.avatar + '<svg class="sling-svg" viewBox="0 0 40 60" aria-hidden="true">'
    + '<path d="M20 58 L20 32 M20 32 L8 8 M20 32 L32 8" stroke="#8d6e63" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<path d="M8 8 Q20 22 32 8" stroke="#e53935" stroke-width="2.4" fill="none"/><circle cx="20" cy="15" r="3.6" fill="#9e9e9e" stroke="#616161" stroke-width="1"/></svg></span>';
  const ARROW_SVG = '<svg class="arrow-svg" viewBox="0 0 100 20" aria-hidden="true"><path d="M14 10 L84 10" stroke="#6d4c41" stroke-width="4" stroke-linecap="round"/>'
    + '<path d="M80 3 L98 10 L80 17 Z" fill="#b0bec5" stroke="#546e7a" stroke-width="1.4" stroke-linejoin="round"/>'
    + '<path d="M2 3 L16 10 L2 17 L8 10 Z" fill="#e53935" stroke="#8e0000" stroke-width="1" stroke-linejoin="round"/></svg>';
  const BATTLE_THEMES = {
    space: { moves: [['雷射光束', '🔆'], ['光子砲', '💥'], ['星星飛彈', '🌟']], special: ['超級光速砲', '☄️'], foeMoves: [['外星光線', '🟢'], ['黏液炸彈', '🦠']], ship: true },
    garden: {},
    onigashima: {}, snowfield: {}, bamboo: {}, shrine: {},
    underworld: {},
    jungle: {},
    sky: {},
    volcano: { moves: [['冰霜劍氣', '❄️'], ['水龍捲', '💧'], ['寒冰箭', '🧊']], special: ['冰封千里', '❄️'], foeMoves: [['火焰吐息', '🔥'], ['龍爪撕裂', '💢'], ['熔岩炸彈', '🌋']] },
    forest: { moves: [['烈焰劍', '🔥'], ['斧頭劈砍', '🪓'], ['陽光之劍', '☀️']], special: ['火鳳凰大爆發', '🔥'], foeMoves: [['樹根纏繞', '🌿'], ['落葉飛刀', '🍂'], ['巨木重擊', '🪵']] },
    storm: { moves: [['大地之錘', '🔨'], ['旋風斬', '🌪️'], ['避雷神劍', '🗡️']], special: ['雷霆萬鈞斬', '⚡'], foeMoves: [['閃電爪', '⚡'], ['雷光衝刺', '💨'], ['雷電吼', '🌩️']] },
    savanna: { moves: [['破甲重錘', '🔨'], ['穿甲長槍', '🔱'], ['雷霆一擊', '⚡']], special: ['鋼鐵粉碎拳', '💥'], foeMoves: [['犀角衝撞', '💢'], ['鐵甲頂撞', '🛡️'], ['塵土狂奔', '💨']] },
    autumn: {},
    gale: { moves: [['大地屏障', '🛡️'], ['逆風神劍', '🗡️'], ['定風鎖鏈', '⛓️']], special: ['風止天晴斬', '☀️'] },
    canyon: { moves: [['破岩重錘', '🔨'], ['雷霆一擊', '⚡'], ['穿石長槍', '🔱']], special: ['開山大劈', '💥'] },
    meadow: { moves: [['捕蟲網', '🥅'], ['花粉旋風', '🌼'], ['蜂蜜陷阱', '🍯']], special: ['大網一網打盡', '🕸️'], foeMoves: [['毒針連刺', '💥'], ['嗡嗡突擊', '🐝'], ['蜂群包圍', '🌀']] },
    ring: { moves: [['過肩摔', '🤼'], ['熊抱絞技', '🐻'], ['飛身壓制', '💥'], ['鎖臂技', '💪']], special: ['超級旋轉摔', '🌪️'], foeMoves: [['部落頭槌', '💢'], ['大地落地摔', '💥'], ['鐵臂絞技', '💪']] },
    arctic: { moves: [['烈焰劍', '🔥'], ['火球術', '☄️'], ['太陽光束', '☀️']], special: ['極光烈焰斬', '🔥'], foeMoves: [['冰爪拍擊', '🐾'], ['暴風雪', '🌨️'], ['冰山壓頂', '🧊']] },
    swamp: { moves: [['蘆葦飛鏢', '🎯'], ['荷葉盾擊', '🍃'], ['泥巴炸彈', '💣']], special: ['沼澤大漩渦', '🌀'], foeMoves: [['鱷魚大咬', '🦷'], ['甩尾水花', '🌊'], ['死亡翻滾', '🌀']] },
    prehistoric: { moves: [['飛石彈弓', '🪨'], ['巨木衝撞', '🪵'], ['藤蔓纏繞', '🌿']], special: ['遠古大隕石', '☄️'], foeMoves: [['恐龍大咬', '🦷'], ['甩尾重擊', '💢'], ['震地大吼', '📢']] },
    river: { moves: [['激流水砲', '💦'], ['漩渦旋轉', '🌀'], ['浪花飛刀', '🌊']], special: ['大河奔流', '🌊'], foeMoves: [['蛟龍吐水', '💧'], ['龍尾掃浪', '🌊'], ['龍捲水柱', '🌪️']], boat: true },
    deepsea: { moves: [['魚雷發射', '🚀'], ['泡泡砲', '🫧'], ['聲納衝擊波', '🌀']], special: ['深海巨浪砲', '🌊'], foeMoves: [['大嘴咬咬', '🦷'], ['尾巴大浪', '🌊'], ['鯊魚衝撞', '💢']], sub: true },
  };
  function startDailyHomework(subject) {
    const hw = DAY.data.homework[subject], cfg = DAILY_FOES[subject], sb = SUBJECTS.find((x) => x.id === cfg.subject);
    setSub(cfg.subject);
    const base = sb.story.regions[cfg.region];
    // 英文的 homework.english 同時有口說題（items）和選擇題（questions），選擇題的標題用 quizTitle
    const title = subject === 'english' ? (hw.quizTitle || '英文作業') : (hw.title || `${SUBJ[subject].name}作業`);
    startLevel(null, 0, {
      date: DAY.date, subject, title, questions: hw.questions,
      r: { id: `daily-${DAY.date}-${subject}`, name: title, icon: subject === 'english' ? '🔤' : SUBJ[subject].hw, color: SUBJ[subject].color, levels: [`${title}・${dateLabel(DAY.date)}`] },
      ...battleSetup(hw.battle, base, cfg.foe),
      ally: pickAlly(hw.battle && hw.battle.ally, DAY.date, subject),
    });
  }
  function battleSetup(b, base, defFoe) {
    b = b || {};
    const th = BATTLE_THEMES[b.theme] || {};
    return {
      theme: (BATTLE_THEMES[b.theme] ? b.theme : '') + (['punch', 'arrow', 'sling', 'wrestle'].includes(b.fx) ? ' fx-' + b.fx : ''),
      heroHTML: th.ship ? shipHTML() : th.sub ? subHTML() : th.boat ? boatHTML() : b.fx === 'arrow' ? archerHTML() : b.fx === 'sling' ? slingHTML() : null,
      st: { moves: b.moves || th.moves || base.moves, special: b.special || th.special || base.special, foeMoves: b.foeMoves || (b.foe && b.foe.icon && ART_MOVES[String(b.foe.icon).replace(/^svg:/, '')]) || th.foeMoves || base.foeMoves },
      foe: b.foe && b.foe.name ? { name: b.foe.name, icon: b.foe.icon || '👾' } : defFoe,
      video: !b.video ? '' : b.video.startsWith('daily/') ? b.video : `daily/${DAY.date}/${b.video}`, // daily/videos/ 放家長先做好的影片
    };
  }
  function showLesson(ls) {
    hush(); P = null;
    dailyState(DAY.date).lessons[ls.subject] = true; save();
    const sj = SUBJ[ls.subject] || SUBJ.science;
    $app.innerHTML = `
      <section class="lesson" style="--c:${sj.color}">
        <header class="ptop"><button class="icon" id="lx" title="回今日任務">✕</button><span class="pt">${sj.icon} ${esc(ls.title)}</span><span class="cnt"></span></header>
        <iframe src="${esc(ls.file)}#rate=${S.settings.enRate || 0.75}${S.settings.enVoice ? '&voice=' + encodeURIComponent(S.settings.enVoice) : ''}" title="${esc(ls.title)}" sandbox="allow-scripts" allow="autoplay"></iframe>
      </section>`;
    $app.querySelector('#lx').onclick = () => { hush(); showHome(); };
  }
  function todayPanel() {
    if (!DAY) return dailyErr ? `<div class="today"><p class="note">${dailyErr}</p></div>` : '<div class="today"><p class="note">📅 今日任務載入中…</p></div>';
    const d = DAY.data, st = dailyState(DAY.date), hw = d.homework || {}, isToday = DAY.date === todayStr();
    const tasks = [];
    if (hw.english) {
      const n = englishCount(hw.english);
      tasks.push(`<button class="task ${st.english ? 'ok' : ''}" data-t="english" style="--c:${SUBJ.english.color}"><span>🔤</span><b>英文闖關</b><small>${st.english ? '★'.repeat(st.english) + '☆'.repeat(3 - st.english) : `聽說讀寫 ${n} 關`}</small></button>`);
      if (hw.english.record) { const m = hw.english.items.length, done = hwDone(window.HOMEWORK); tasks.push(`<button class="task ${done >= m ? 'ok' : ''}" data-t="english-rec" style="--c:${SUBJ.english.color}"><span>${SUBJ.english.hw}</span><b>口說錄音</b><small>${done >= m ? '✅ 完成' : `${done}/${m} 題`}</small></button>`); }
    }
    ['chinese', 'math'].forEach((k) => { if (hw[k]) tasks.push(`<button class="task ${st[k] ? 'ok' : ''}" data-t="${k}" style="--c:${SUBJ[k].color}"><span>${SUBJ[k].hw}</span><b>${SUBJ[k].name}作業</b><small>${st[k] ? '★'.repeat(st[k]) + '☆'.repeat(3 - st[k]) : `${hw[k].questions.length} 題`}</small></button>`); });
    const lessons = (d.lessons || []).map((ls, j) => { const sj = SUBJ[ls.subject] || SUBJ.science; return `<button class="lessonbtn ${st.lessons[ls.subject] ? 'ok' : ''}" data-l="${j}" style="--c:${sj.color}"><span>${sj.icon}</span><b>${sj.name}</b><small>${esc(ls.title)}</small>${st.lessons[ls.subject] ? '<i>✅</i>' : ''}</button>`; }).join('');
    return `<div class="today">
      <div class="th"><b>📅 ${isToday ? '今日任務' : DAY.date === DAY_LIST[0] ? '最新任務' : '以前的任務'}</b><span>${dateLabel(DAY.date)}${d.theme ? `・${esc(d.theme)}` : ''}</span>${DAY_LIST.length > 1 ? '<button class="hb" id="days">📆 以前的</button>' : ''}</div>
      ${tasks.length ? `<div class="tasks">${tasks.join('')}</div>` : ''}
      ${lessons ? `<div class="th2">📚 今日教室</div><div class="lessons">${lessons}</div>` : ''}
    </div>`;
  }
  function bindTodayPanel() {
    $app.querySelectorAll('.task').forEach((b) => b.onclick = () => { beep('tap'); if (b.dataset.t === 'english') startEnglish(); else if (b.dataset.t === 'english-rec') { setSub('en'); showHomework(0); } else startDailyHomework(b.dataset.t); });
    $app.querySelectorAll('.lessonbtn').forEach((b) => b.onclick = () => { beep('tap'); showLesson(DAY.data.lessons[+b.dataset.l]); });
    const dy = $app.querySelector('#days');
    if (dy) dy.onclick = () => {
      const m = modal(`<div class="rhead" style="--c:#546e7a"><span class="ric">📆</span><div><h2>以前的任務</h2><small>點日期就能回去練習</small></div><button class="x">✕</button></div>
        <div class="lvs">${DAY_LIST.map((x) => `<button class="lv" data-d="${x}"><span class="n">📅</span><span class="t">${dateLabel(x)}${x === todayStr() ? '<small>今天</small>' : ''}</span><span class="s">${x === DAY.date ? '👀' : ''}</span></button>`).join('')}</div>`);
      m.querySelector('.x').onclick = () => m.remove();
      m.querySelectorAll('[data-d]').forEach((b) => b.onclick = async () => { m.remove(); await loadDaily(b.dataset.d); showHome(); });
    };
  }

  // ---------- 選擇國度 ----------
  function showHome() {
    hush(); P = null;
    const tiles = SUBJECTS.map((sb) => {
      const got = sb.regions.filter((r) => S.bosses[r.id]).length, beat = !!S.bosses[sb.final.id];
      return `<button class="land" data-id="${sb.id}" style="--c:${sb.color}">
        <span class="lic">${sb.icon}</span><span class="lname">${sb.name}</span><span class="lland">${sb.land}</span>
        <span class="ldesc">${sb.desc}<br>${sb.grades}</span>
        <span class="lprog">${beat ? '👑 全破！' : `寶物 ${got} / ${sb.regions.length}`}</span><span class="lgo">▶ 出發</span></button>`;
    }).join('');
    $app.innerHTML = `
      <section class="home">
        <header class="top">
          <button class="chip" id="who">${S.player.avatar} ${esc(S.player.name)}</button><span class="sp"></span>
          <button class="icon" id="snd" title="音效">${S.settings.sound ? '🔊' : '🔇'}</button>
          <button class="icon" id="par" title="家長設定">⚙️</button>
        </header>
        <div class="hhead"><h1>學習大冒險</h1></div>
        ${todayPanel()}
        ${S.settings.showLands ? `<div class="th2 lands-h">🗺️ 選擇國度：自由冒險</div>
        <div class="lands">${tiles}</div>` : ''}
      </section>`;
    $app.querySelectorAll('.land').forEach((b) => b.onclick = () => {
      beep('tap'); setSub(b.dataset.id); S.lastSub = SUB.id; save();
      storyOnce(SUB.introKey, STORY.intro, null, () => showMap(true));
    });
    bindTodayPanel();
    $app.querySelector('#who').onclick = showStart;
    $app.querySelector('#snd').onclick = () => { S.settings.sound = !S.settings.sound; save(); showHome(); };
    $app.querySelector('#par').onclick = parentGate;
  }

  // ---------- 地圖 ----------
  const XS = [24, 64, 78, 44, 18, 40, 76, 60, 28, 52];
  const GAP = 170, TOP = 120;
  function showMap(scrollToCurrent) {
    hush();
    const HW = SUB.id === 'en' && window.HOMEWORK ? window.HOMEWORK : null; // 英文地圖最下面多一站「今日作業」
    const H = TOP + (ALL.length - 1 + (HW ? 1 : 0)) * GAP + 170;
    const pts = ALL.map((r, i) => [XS[i], TOP + i * GAP]);
    if (HW) pts.push([50, TOP + ALL.length * GAP]);
    let path = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], my = (y0 + y1) / 2;
      path += ` C ${x0} ${my} ${x1} ${my} ${x1} ${y1}`;
    }
    const cur = currentIdx();
    const deco = ['🌲', '☁️', '🌷', '🐦', '🌴', '🪨', '🐠', '⛰️', '🔥', '✨', '🌟', '🌿', '🦋', '🐚', '🌾', '🪐'];
    let decoHTML = '';
    for (let i = 0; i < 28; i++) {
      const y = 60 + i * (H - 120) / 28, x = (i * 37 + 11) % 100;
      decoHTML += `<span class="deco" style="top:${y}px;left:${x}%">${deco[(i * 7) % deco.length]}</span>`;
    }
    const nodes = ALL.map((r, i) => {
      const open = regionOpen(i), done = !!S.bosses[r.id];
      const sub = r.final ? (done ? `${r.boss.name}被打敗了！` : '最終決戰') : `${gradeName(r.grade)}・★ ${regionStars(r)}/12`;
      return `<button class="node ${open ? '' : 'locked'} ${done ? 'done' : ''} ${r.final ? 'final' : ''}" data-i="${i}" style="left:${XS[i]}%;top:${TOP + i * GAP}px;--c:${r.color}">
        <span class="ic">${open ? r.icon : '🔒'}</span>${done ? '<span class="crown">👑</span>' : ''}
        <span class="lbl"><b>${r.name}</b><small>${sub}</small></span>
        ${i === cur ? `<span class="me ${XS[i] > 55 ? 'l' : ''}">${S.player.avatar}</span>` : ''}
      </button>`;
    }).join('') + (HW ? (() => {
      const got = (DAY && DAY.date === HW.date && dailyState(DAY.date).english) || 0;
      return `<button class="node hwnode ${got ? 'done' : ''}" id="hwnode" style="left:50%;top:${TOP + ALL.length * GAP}px;--c:#ff7043">
        <span class="ic">🔤</span>${got ? '<span class="crown">✅</span>' : ''}
        <span class="lbl"><b>今日英文闖關</b><small>${got ? starStr(got) : '聽說讀寫'}</small></span></button>`;
    })() : '');
    $app.innerHTML = `
      <header class="top">
        <button class="icon" id="home" title="選擇國度">🏠</button>
        <span class="chip">${SUB.icon} ⭐ ${totalStars()}</span>
        <span class="sp"></span>
        <button class="icon" id="tale" title="重看故事">📖</button>
        <button class="icon" id="bag" title="寶物箱">🎒</button>
        <button class="icon" id="par" title="家長設定">⚙️</button>
      </header>
      <section class="map" style="height:${H}px;background:linear-gradient(180deg, ${SUB.bg})">
        <svg class="path" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${path}"/></svg>
        ${decoHTML}${nodes}
      </section>`;
    $app.querySelectorAll('.node').forEach((b) => b.onclick = () => {
      const i = +b.dataset.i, r = ALL[i];
      if (!regionOpen(i)) {
        beep('bad');
        toast(r.final ? `把 ${REGIONS.length} 個地區的魔王都打敗，${r.name}才會打開！` : `先打敗「${ALL[i - 1].name}」的魔王，才能來這裡喔！`);
        return;
      }
      beep('tap');
      if (r.final) storyOnce(r.id, STORY.final.intro, r, () => startLevel(i, 'boss'));
      else storyOnce('r-' + r.id, STORY.regions[r.id].intro, r, () => { showMap(); showRegion(i); });
    });
    const hwn = $app.querySelector('#hwnode');
    if (hwn) hwn.onclick = () => { beep('tap'); startEnglish(); };
    $app.querySelector('#home').onclick = showHome;
    $app.querySelector('#tale').onclick = () => playStory(STORY.intro, null, () => showMap());
    $app.querySelector('#bag').onclick = showBag;
    $app.querySelector('#par').onclick = parentGate;
    if (scrollToCurrent) {
      const el = scrollToCurrent === 'hw' ? $app.querySelector('#hwnode') : $app.querySelector(`.node[data-i="${cur}"]`);
      if (el) setTimeout(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60);
    }
  }

  function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2400);
  }
  function modal(html) {
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div class="sheet">${html}</div>`;
    m.onclick = (e) => { if (e.target === m) m.remove(); };
    document.body.appendChild(m);
    return m;
  }

  // ---------- 地區：選關卡 ----------
  function showRegion(i) {
    const r = ALL[i], st = STORY.regions[r.id];
    const rows = r.levels.map((name, lv) => {
      const open = levelOpen(r, lv), s = S.stars[`${r.id}-${lv}`] || 0, m = st.minions[lv];
      return `<button class="lv ${open ? '' : 'locked'}" data-lv="${lv}"><span class="n">${open ? m.icon : '🔒'}</span><span class="t">${name}<small>對手：${m.name}</small></span><span class="s">${open ? starStr(s) : ''}</span></button>`;
    }).join('');
    const bo = bossOpen(r), bst = S.stars[`${r.id}-boss`] || 0;
    const m = modal(`
      <div class="rhead" style="--c:${r.color}"><span class="ric">${r.icon}</span><div><h2>${r.name}</h2><small>${gradeName(r.grade)}</small></div><button class="x">✕</button></div>
      <div class="lvs">${rows}
        <button class="lv boss ${bo ? '' : 'locked'}" data-lv="boss"><span class="n">${bo ? r.boss.icon : '🔒'}</span><span class="t">魔王：${r.boss.name}<small>打敗它就能拿回 ${r.treasure}</small></span><span class="s">${bo ? starStr(bst) : ''}</span></button>
      </div>
      <p class="note">${S.bosses[r.id] ? `已經拿回寶物 ${r.treasure}！` : '打敗魔王，就能拿回寶物！'}</p>`);
    m.querySelector('.x').onclick = () => m.remove();
    m.querySelectorAll('.lv').forEach((b) => b.onclick = () => {
      const lv = b.dataset.lv === 'boss' ? 'boss' : +b.dataset.lv;
      const ok = lv === 'boss' ? bo : levelOpen(r, lv);
      if (!ok) { beep('bad'); toast(lv === 'boss' ? '先打敗三隻手下，再來挑戰魔王！' : '先打敗前一隻手下喔！'); return; }
      m.remove(); beep('tap'); startLevel(i, lv);
    });
  }

  // ---------- 戰鬥 ----------
  let P = null; // 正在進行的戰鬥
  // custom：每日作業的戰鬥（題目由出題老師提供，照順序出，答錯的題目會排到後面再考一次）
  function startLevel(i, lv, custom) {
    hush();
    const r = custom ? custom.r : ALL[i], boss = lv === 'boss';
    let st = custom ? custom.st : r.final ? STORY.final : STORY.regions[r.id];
    // 桃太郎風格：小招式由夥伴出，必殺技是桃太郎的斬鬼刀法
    const ally = STYLE ? ((custom && custom.ally) || pickAlly()) : null;
    if (ally) st = Object.assign({}, st, { moves: ally.moves, special: STYLE.specials });
    const foe = custom ? custom.foe : boss ? r.boss : st.minions[lv];
    const hp = custom ? custom.questions.length : r.final ? FINAL_HP : boss ? BOSS_HP : S.settings.count;
    const hearts = r.final ? FINAL_HEARTS : HEARTS;
    P = { i, r, lv, boss, st, foe, ally, maxHp: hp, hp, maxHearts: hearts, hearts, right: 0, wrong: 0, combo: 0, seen: new Set(), q: null, busy: false,
      custom: custom || null, queue: custom ? custom.questions.slice() : null };
    $app.innerHTML = `
      <section class="play ${boss ? 'is-boss' : ''}" style="--c:${r.color}">
        <header class="ptop"><button class="icon" id="quit" title="離開">✕</button><span class="pt">${r.icon} ${r.final ? '最終決戰' : boss ? '魔王戰' : r.levels[lv]}</span><span class="cnt" id="cnt"></span></header>
        <div class="arena ${custom && custom.theme ? custom.theme.trim().split(' ').map((c) => (c.startsWith('fx-') ? c : 'th-' + c)).join(' ') : ''}" id="arena">
          <div class="fighter hero" id="hero">
            <div class="tag">${boss ? `<span class="hearts" id="hearts"></span>` : `<span class="shield">${ally ? '🍑 桃太郎一行' : '🛡️ 勇者'}</span>`}</div>
            <span class="body">${ally ? `<span class="party"><span class="mm">${custom && custom.heroHTML ? custom.heroHTML : S.player.avatar}</span><span class="ally" id="ally">${ally.icon}</span></span>` : custom && custom.heroHTML ? custom.heroHTML : S.player.avatar}</span><b>${esc(S.player.name)}${ally ? '・' + ally.name : ''}</b>
          </div>
          <div class="fighter foe enter" id="foe">
            <div class="tag"><div class="hp"><i id="hpbar"></i></div><small id="hptxt"></small></div>
            <span class="body">${artHTML(foe.icon)}</span><b>${esc(foe.name)}</b>
          </div>
          <div class="banner" id="banner"></div>
          <div class="combo" id="combo"></div>
          <div class="flash" id="flash"></div>
        </div>
        <div id="qa"></div>
      </section>`;
    $app.querySelector('#quit').onclick = () => { if (confirm('要離開這場戰鬥嗎？這一關的進度不會保存。')) { const c = P && P.custom; hush(); P = null; if (c) showHome(); else showMap(); } };
    updateBars();
    banner(boss ? `⚠️ ${r.final ? '大魔王' : '魔王'}「${foe.name}」出現了！` : `${String(foe.icon).startsWith('svg:') ? '⚠️' : foe.icon} ${foe.name}出現了！`, boss ? 'warn' : '');
    beep(boss ? 'bad' : 'tap');
    setTimeout(nextQ, 900);
  }
  function updateBars() {
    const hb = $app.querySelector('#hpbar'); if (hb) hb.style.width = (P.hp / P.maxHp * 100) + '%';
    const ht = $app.querySelector('#hptxt'); if (ht) ht.textContent = `HP ${P.hp}/${P.maxHp}`;
    const hs = $app.querySelector('#hearts'); if (hs) hs.textContent = '❤️'.repeat(P.hearts) + '🤍'.repeat(P.maxHearts - P.hearts);
    const c = $app.querySelector('#cnt'); if (c) c.textContent = P.combo >= 2 ? `🔥${P.combo}` : '';
  }
  function banner(text, cls) {
    const b = $app.querySelector('#banner'); if (!b) return;
    b.className = 'banner'; b.innerHTML = text; void b.offsetWidth; b.className = 'banner show ' + (cls || '');
  }
  // 招式動畫：from 'hero' 或 'foe'
  const SLASH_SVG = '<svg class="slash-svg" viewBox="0 0 100 100" aria-hidden="true"><path d="M6 86 Q40 2 96 22" stroke="#f8bbd0" stroke-width="16" fill="none" stroke-linecap="round" opacity=".55"/>'
    + '<path d="M6 86 Q40 2 96 22" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M14 94 Q52 30 98 40" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/></svg>';
  async function strike(from, fx, big, kind) {
    const arena = $app.querySelector('#arena'); if (!arena) return;
    const att = arena.querySelector(from === 'hero' ? '#hero' : '#foe'), def = arena.querySelector(from === 'hero' ? '#foe' : '#hero');
    const ally = from === 'hero' && P && P.ally ? arena.querySelector('#ally') : null;
    // 大招插畫：夥伴變身、桃太郎的斬鬼刀法，從左邊衝出一張大圖（原本的小角色先藏起來）
    const ci = ally && STYLE && STYLE.cutin ? STYLE.cutin(big ? 'momotaro' : P.ally.id, kind) : '';
    if (ci) {
      const c = document.createElement('div'); c.className = 'cutin'; c.innerHTML = ci; arena.appendChild(c);
      const who = big ? att.querySelector('.mm') : ally; if (who) who.classList.add('morph');
      setTimeout(() => { c.remove(); if (who) who.classList.remove('morph'); }, 1350);
      const f = arena.querySelector('#flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
      beep('special');
      await wait(320);
      if (!arena.isConnected) return;
    }
    else if (ally && !big) { ally.className = 'ally'; void ally.offsetWidth; ally.className = `ally go ${kind || ''}`; } // 夥伴出招
    else if (ally && big) { att.classList.remove('dash'); void att.offsetWidth; att.classList.add('dash'); } // 桃太郎衝過去斬
    else { att.classList.remove('lunge'); void att.offsetWidth; att.classList.add('lunge'); }
    beep('swoosh');
    const p = document.createElement('span');
    p.className = `proj ${from === 'hero' ? 'to-r' : 'to-l'} ${big ? 'big' : ''} ${ally && !big ? 'from-ally' : ''}`;
    if (ally && big) { p.className = 'slash'; p.innerHTML = SLASH_SVG + `<i>${fx}</i><i>${fx}</i><i>${fx}</i><i>${fx}</i>`; } // 斬鬼刀法：一道刀光和花瓣
    else if (arena.classList.contains('fx-wrestle')) { p.className = `proj impact ${from === 'hero' ? 'at-r' : 'at-l'} ${big ? 'big' : ''}`; p.textContent = fx; } // 摔角：雙方衝過去扭打，招式出現在對手身上
    else if (from === 'hero' && arena.classList.contains('fx-arrow')) p.innerHTML = big ? ARROW_SVG.repeat(3) : ARROW_SVG; // 射箭：真的箭，必殺技一次三支
    else if (from === 'hero' && big && arena.classList.contains('fx-sling')) p.innerHTML = `<span>${fx}</span><span>${fx}</span><span>${fx}</span>`; // 彈弓必殺技：一次三顆
    else p.textContent = fx;
    arena.appendChild(p);
    if (big) { const f = arena.querySelector('#flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
    await wait(520);
    p.remove();
    def.classList.remove('hit'); void def.offsetWidth; def.classList.add('hit');
    const dmg = document.createElement('span'); dmg.className = `dmg ${from === 'hero' ? 'r' : 'l'}`;
    dmg.textContent = from === 'hero' ? (big ? '必殺！' : '-1') : (P.boss ? '-❤️' : '😵');
    arena.appendChild(dmg); setTimeout(() => dmg.remove(), 900);
    beep(from === 'hero' ? (big ? 'special' : 'hit') : 'bad');
  }

  function makeQ() {
    if (P.custom) {
      const x = P.queue.shift();
      if (x.kind && x.kind !== 'mc') return Object.assign({}, x, { src: x });
      return { src: x, text: x.text, answer: String(x.answer), options: shuffle(x.options.map(String)), explain: x.explain || '', visual: x.visual || '', say: x.say || '', lang: x.lang || '' };
    }
    const d = P.r.final ? null : P.boss ? [1, 2, 2, 3, 3][R(0, 4)] : P.lv + 1;
    let q, k = 0;
    do { q = P.r.final ? P.r.gen() : P.r.gen(d); } while (P.seen.has(q.text + q.visual) && k++ < 12);
    P.seen.add(q.text + q.visual);
    return q;
  }
  function nextQ() {
    if (!P) return;
    P.q = makeQ(); P.busy = false;
    const q = P.q;
    const qa = $app.querySelector('#qa'); if (!qa) return;
    if (q.kind && q.kind !== 'mc') { renderEx(q, qa); return; }
    qa.innerHTML = `
      <div class="card">
        <button class="icon read" id="read" title="念題目">🔊</button>
        <div class="qt">${fmt(q.text)}</div>
        ${q.visual ? `<div class="vis">${q.visual}</div>` : ''}
      </div>
      <div class="opts ${q.options.length === 2 ? 'two' : ''} ${q.options.some((o) => o.replace(/\[.*?\]/g, '#').length > 12) ? 'wide' : ''}">${q.options.map((o, k) => `<button class="opt ${o.replace(/\[.*?\]/g, '#').length > 7 ? 'long' : ''}" data-k="${k}">${fmt(o)}</button>`).join('')}</div>
      <div id="fb"></div>`;
    const read = () => speak(q.say || q.text, q.lang);
    qa.querySelector('#read').onclick = read;
    qa.querySelectorAll('.listen').forEach((b) => b.onclick = read);
    qa.querySelectorAll('.opt').forEach((b) => b.onclick = () => answer(b));
    if (q.visual.includes('class="listen"')) setTimeout(read, 300);
    else if (S.settings.autoRead) speak(q.lang === 'en' ? q.text.replace(/[A-Za-z]/g, '') : q.text);
  }
  async function answer(btn) {
    if (P.busy) return; P.busy = true;
    const q = P.q, ok = q.options[+btn.dataset.k] === q.answer;
    $app.querySelectorAll('.opt').forEach((b) => { b.disabled = true; if (q.options[+b.dataset.k] === q.answer) b.classList.add('right'); });
    if (ok) { btn.classList.add('pop'); exRight(); }
    else { btn.classList.add('wrong'); exWrong(`<div class="fbh">😮 差一點！正確答案是 <b>${fmt(q.answer)}</b></div><div class="ex"><b>📖 解說</b><br>${fmt(q.explain)}</div>`); }
  }
  // 答對：夥伴（或勇者）出招，妖怪扣一格血；good 是答對後顯示的話
  async function exRight(good) {
    P.busy = true;
    const me = P, st = S.stats[P.r.id] || (S.stats[P.r.id] = { right: 0, wrong: 0 });
    st.right++; P.right++; P.combo++; save();
    const special = P.combo > 0 && P.combo % 3 === 0;
    const [mv, fx, kind] = special ? (Array.isArray(P.st.special[0]) ? pick(P.st.special) : P.st.special) : pick(P.st.moves);
    banner(special ? `🔥 ${P.combo} 連擊！${P.ally ? `${esc(S.player.name)}的必殺技` : '必殺技'}<br><b>「${mv}」</b>`
      : P.ally ? `${P.ally.icon} ${esc(P.ally.name)}使出<b>「${mv}」</b>！` : `${S.player.avatar} ${esc(S.player.name)}使出<b>「${mv}」</b>！`, special ? 'special' : 'hero');
    const fb = $app.querySelector('#fb');
    if (fb) fb.innerHTML = `<div class="fb good">🎉 ${good || pick(['答對了！', '太厲害了！', '好棒！', '完全正確！', '你好聰明！'])}</div>`;
    await wait(250);
    await strike('hero', fx, special, kind);
    if (P !== me) return;
    P.hp = Math.max(0, P.hp - 1); updateBars();
    await wait(special ? 700 : 450);
    if (P !== me) return;
    if (P.hp <= 0) return ko();
    nextQ();
  }
  // 答錯：妖怪反擊，這題等一下再考一次；bad 是解說（HTML）
  async function exWrong(bad) {
    P.busy = true;
    const me = P, q = P.q, st = S.stats[P.r.id] || (S.stats[P.r.id] = { right: 0, wrong: 0 });
    st.wrong++; P.wrong++; P.combo = 0; save();
    if (P.custom) P.queue.push(q.src || q); // 答錯的題目等一下再考一次
    const [mv, fx] = pick(P.st.foeMoves || [['反擊', '💢']]);
    banner(`${String(P.foe.icon).startsWith('svg:') ? '' : P.foe.icon + ' '}${P.foe.name}使出<b>「${mv}」</b>！`, 'foe');
    await wait(200);
    await strike('foe', fx, false);
    if (P !== me) return;
    if (P.boss) P.hearts--;
    updateBars();
    const lost = P.boss && P.hearts <= 0, fb = $app.querySelector('#fb');
    if (!fb) return;
    fb.innerHTML = `<div class="fb bad">${bad}<button class="btn gold" id="ok">${lost ? '結束戰鬥' : '看懂了，再來一招 ▶'}</button></div>`;
    fb.querySelector('#ok').onclick = () => (lost ? finish(false) : nextQ());
    setTimeout(() => fb.scrollIntoView({ behavior: 'smooth', block: 'end' }), 50);
  }
  async function ko() {
    const me = P;
    const foe = $app.querySelector('#foe');
    if (!foe) return;
    foe.classList.add('ko'); beep('ko');
    banner(`✨ 打敗了${P.foe.name}！`, 'win');
    $app.querySelector('#qa').innerHTML = '';
    await wait(1300);
    if (P === me) finish(true);
  }

  function finish(win) {
    hush();
    const r = P.r, key = `${r.id}-${P.lv}`, first = win && P.boss && !S.bosses[r.id];
    let stars = 0;
    if (P.boss) stars = win ? Math.max(1, Math.ceil(P.hearts / P.maxHearts * 3)) : 0;
    else stars = P.wrong === 0 ? 3 : P.wrong <= Math.ceil(P.maxHp / 3) ? 2 : 1;
    if (stars > (S.stars[key] || 0)) S.stars[key] = stars;
    if (win && P.boss) S.bosses[r.id] = true;
    if (P.custom) { const d = dailyState(P.custom.date); if (stars > (d[P.custom.subject] || 0)) d[P.custom.subject] = stars; }
    save();
    const show = () => showResult(win, stars, first);
    if (first) {
      const lines = r.final ? STORY.final.ending : STORY.regions[r.id].outro;
      playStory(lines, r, show);
    } else if (win && P.custom && P.custom.video) playVictory(P.custom.video, r, show);
    else show();
  }
  // 過關動畫：battle.video 有寫影片時，打敗敵人後先播影片，播完（或按跳過、讀不到影片）再看成績
  function playVictory(src, r, done) {
    const me = P;
    $app.innerHTML = `
      <section class="victory" style="--c:${r.color}">
        <video src="${esc(src)}" playsinline preload="auto"></video>
        <button class="vplay" id="vplay" hidden>▶️<b>看過關動畫</b></button>
        <button class="btn" id="vskip">跳過 ⏭</button>
      </section>`;
    const v = $app.querySelector('video'), pb = $app.querySelector('#vplay');
    let over = false;
    const end = () => { if (over) return; over = true; v.pause(); if (P === me) done(); };
    // iPad 可能不准有聲音的影片自動播放，這時顯示大大的播放鈕
    const play = () => { const p = v.play(); if (p) p.then(() => { pb.hidden = true; }).catch(() => { if (!over) pb.hidden = false; }); };
    v.muted = !S.settings.sound;
    v.onended = end; v.onerror = end;
    pb.onclick = play;
    $app.querySelector('#vskip').onclick = end;
    play();
  }
  function showResult(win, stars, first) {
    const r = P.r;
    let title, extra = '';
    if (P.boss && win) {
      title = `打敗${r.boss.name}了！`;
      extra = `<div class="treasure">${r.treasure}</div><p>${r.final ? `你是${SUB.land}的${SUB.name}勇者！` : `拿回寶物 ${r.treasure}！`}</p>`;
      if (first && !r.final) {
        const next = ALL[P.i + 1];
        extra += `<p class="unlock">🗺️ 下一站：<b>${next.icon} ${next.name}</b></p>`;
      }
    } else if (P.boss) {
      title = `${r.boss.name}逃走了…`;
      extra = `<div class="treasure sad">${r.boss.icon}</div><p>沒關係，再練習一下，一定可以打敗它！</p>`;
    } else if (P.custom) {
      title = `${P.custom.title}完成了！`;
      extra = `<div class="treasure sad ko">${artHTML(P.foe.icon)}</div><p>${P.custom.questions.length} 題全部${P.custom.subject === 'english' ? '過關' : '答對'}了！${P.wrong ? `（中間答錯 ${P.wrong} 次，都改過來了）` : '一次都沒錯，完美！'}${P.skipped ? `<br>🗣️ 有 ${P.skipped} 句口說先跳過了，下次再念念看` : ''}</p>`;
    } else {
      title = `打敗了${P.foe.name}！`;
      extra = `<div class="treasure sad ko">${P.foe.icon}</div><p>答對 ${P.right} 題、答錯 ${P.wrong} 題${P.wrong === 0 ? '，完美！' : ''}</p>`;
    }
    if (stars) { beep('win'); confetti(stars * 10 + (r.final && win ? 30 : 0)); }
    $app.innerHTML = `
      <section class="result" style="--c:${r.color}">
        <div class="rstars">${[0, 1, 2].map((k) => `<span class="${k < stars ? 'on' : ''}" style="animation-delay:${k * 0.25}s">★</span>`).join('')}</div>
        <h2>${title}</h2>${extra}
        <div class="rbtns"><button class="btn" id="again">🔁 再玩一次</button><button class="btn gold" id="back">${P.custom ? '📅 回今日任務' : '🗺️ 回地圖'}</button></div>
      </section>`;
    const { i, lv, boss, custom } = P;
    $app.querySelector('#again').onclick = () => startLevel(i, lv, custom);
    $app.querySelector('#back').onclick = () => { P = null; if (custom) { showHome(); return; } showMap(true); if (!r.final && !(boss && win)) showRegion(i); };
  }


  // ---------- 英文闖關（家長指定，2026-12-18 起）：聽、說、讀、寫全部在 iPad 上，題型一直換（學多鄰國），邊答邊打妖怪 ----------
  // 題目從 homework.english 自動產生：選擇題（questions）、配對（words，或從選擇題找單字）、排句子（items 的示範答案和 writing）、
  // 聽句子排出來、念出來（items，語音辨識）、手寫（writing，一格寫一個字母，自動批改）。舊的日子也能玩。
  const enWords = (s) => String(s).trim().split(/\s+/).map((w) => w.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '')).filter(Boolean);
  const enEnd = (s) => (String(s).trim().match(/[.?!]+$/) || ['.'])[0];
  const stripTags = (h) => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  function englishSet(hw) {
    const mc = (hw.questions || []).map((x) => Object.assign({ kind: 'mc' }, x));
    const sp = (hw.items || []).slice(0, 4).map((it) => ({ kind: 'speak', it })); // 很久以前的口說作業有 5～11 題，最多念 4 題
    const wr = (hw.writing || []).map((it) => ({ kind: 'write', it }));
    const seen = new Set(), pool = [];
    const add = (en, zh, emoji) => { en = hwFill(en); const n = enWords(en).length; if (n >= 3 && n <= 10 && !seen.has(en)) { seen.add(en); pool.push({ en, zh: hwFill(zh || ''), emoji: emoji || '' }); } };
    (hw.items || []).forEach((it) => it.lines.forEach((l) => (l.options || [l]).forEach((o) => add(o.en, o.zh, String(o.pick || '').split(' ')[0]))));
    (hw.writing || []).forEach((w) => add(w.en, w.zh, w.emoji));
    const bag = shuffle(pool.slice());
    const words = [...new Set(pool.flatMap((x) => enWords(x.en)))];
    const tiles = (x, extra) => {
      const mine = new Set(enWords(x.en).map((w) => w.toLowerCase()));
      return { kind: x.kind, en: x.en, zh: x.zh, emoji: x.emoji, extra: shuffle(words.filter((w) => !mine.has(w.toLowerCase()) && w !== 'I')).slice(0, extra) };
    };
    const build = bag.slice(0, 2).map((x) => tiles(Object.assign({ kind: 'build' }, x), 2));
    const listen = bag.slice(2, 3).map((x) => tiles(Object.assign({ kind: 'listen' }, x), 1));
    // 配對的單字：老師給的 words 優先，不夠就從選擇題找（「mountain 是什麼意思？」、「看圖選單字」）
    let pairs = (hw.words || []).map((w) => ({ en: w.en, zh: [w.emoji, w.zh].filter(Boolean).join(' ') }));
    if (pairs.length < 3) (hw.questions || []).forEach((q) => {
      const vis = stripTags(q.visual || '');
      if (q.say && /^[a-z]+( [a-z]+)?$/i.test(q.say) && /^[\u4e00-\u9fff]{1,6}$/.test(String(q.answer))) pairs.push({ en: q.say, zh: String(q.answer) });
      else if (/看圖/.test(q.text) && /^[a-z]+$/i.test(String(q.answer)) && vis && !/[A-Za-z0-9\u4e00-\u9fff]/.test(vis) && [...vis].length <= 4) pairs.push({ en: String(q.answer), zh: vis });
    });
    pairs = pairs.filter((p, i) => pairs.findIndex((o) => o.en.toLowerCase() === p.en.toLowerCase()) === i).slice(0, 5);
    const match = pairs.length >= 3 ? [{ kind: 'match', pairs }] : [];
    // 排順序：選擇題和其他題型交錯，手寫放後面一點
    const other = [build[0], ...match, sp[0], ...listen, wr[0], build[1], sp[1], wr[1], ...sp.slice(2), ...wr.slice(2)].filter(Boolean);
    const out = [];
    while (mc.length || other.length) { if (mc.length) out.push(mc.shift()); if (other.length) out.push(other.shift()); }
    return out;
  }
  const englishCount = (hw) => englishSet(hw).length;
  function startEnglish() {
    const hw = DAY.data.homework.english, cfg = DAILY_FOES.english, sb = SUBJECTS.find((x) => x.id === cfg.subject);
    setSub(cfg.subject);
    const title = '英文闖關', questions = englishSet(hw);
    startLevel(null, 0, {
      date: DAY.date, subject: 'english', title, questions,
      r: { id: `daily-${DAY.date}-english`, name: title, icon: '🔤', color: SUBJ.english.color, levels: [`${title}・${dateLabel(DAY.date)}`] },
      ...battleSetup(hw.battle, sb.story.regions[cfg.region], cfg.foe),
      ally: pickAlly(hw.battle && hw.battle.ally, DAY.date, 'english'),
    });
  }
  const EX_HEAD = { build: ['🧩', '排排看：用英文怎麼說？'], listen: ['👂', '聽聽看，排出你聽到的句子'], match: ['🔗', '配對：英文和意思連起來'], speak: ['🗣️', '回答問題，大聲念出來'], write: ['✍️', '寫寫看：一格寫一個字母'] };
  function renderEx(q, qa) {
    const [ic, head] = EX_HEAD[q.kind];
    qa.innerHTML = `<div class="exk"><span>${ic}</span>${head}</div><div id="exb"></div><div id="fb"></div>`;
    ({ build: exBuild, listen: exBuild, match: exMatch, speak: exSpeak, write: exWrite })[q.kind](q, qa.querySelector('#exb'));
  }
  function exBuild(q, box) {
    const target = enWords(q.en), listen = q.kind === 'listen';
    const bank = shuffle(target.concat(q.extra || []).map((w, i) => ({ w, i })));
    box.innerHTML = `
      <div class="card excard">
        ${listen ? `<div class="exlisten"><button class="bigsay" id="say">🔊</button><button class="hb" id="slow">🐢 慢慢念</button></div>`
          : `<div class="exzh">${q.emoji ? `<span class="exemo">${esc(q.emoji)}</span>` : ''}${esc(q.zh)}</div><button class="icon read" id="say" title="聽英文">🔊</button>`}
      </div>
      <div class="tans" id="ans"></div>
      <div class="tbank" id="bank">${bank.map((t, k) => `<button class="tile" data-k="${k}">${esc(t.w)}</button>`).join('')}</div>
      <div class="exbtns"><button class="btn gold" id="chk" disabled>✔ 檢查</button></div>`;
    const ans = box.querySelector('#ans'), chk = box.querySelector('#chk'), order = [];
    const say = (r) => speak(q.en, 'en', r);
    box.querySelector('#say').onclick = () => say();
    if (listen) { box.querySelector('#slow').onclick = () => say(0.55); setTimeout(say, 400); }
    const redraw = () => {
      ans.innerHTML = order.map((k) => `<button class="tile in" data-k="${k}">${esc(bank[k].w)}</button>`).join('') + (order.length ? `<span class="tend">${esc(enEnd(q.en))}</span>` : '<span class="tph">點下面的字，排成句子</span>');
      box.querySelectorAll('#bank .tile').forEach((b) => b.classList.toggle('used', order.includes(+b.dataset.k)));
      ans.querySelectorAll('.tile').forEach((b) => b.onclick = () => { if (P.busy) return; order.splice(order.indexOf(+b.dataset.k), 1); beep('tap'); redraw(); });
      chk.disabled = !order.length;
    };
    box.querySelectorAll('#bank .tile').forEach((b) => b.onclick = () => {
      const k = +b.dataset.k; if (P.busy || order.includes(k)) return;
      order.push(k); beep('tap'); if (!listen) speak(bank[k].w, 'en'); redraw();
    });
    redraw();
    chk.onclick = () => {
      if (P.busy) return;
      const got = order.map((k) => bank[k].w.toLowerCase()).join(' '), ok = got === target.map((w) => w.toLowerCase()).join(' ');
      box.querySelectorAll('.tile').forEach((b) => { b.disabled = true; });
      chk.disabled = true;
      say();
      if (ok) { ans.classList.add('ok'); exRight(`答對了！<div class="exsent">${esc(q.en)}</div>`); }
      else { ans.classList.add('no'); exWrong(`<div class="fbh">😮 差一點！正確的句子是：</div><div class="ex"><div class="exsent">${esc(q.en)}</div>${q.zh ? esc(q.zh) : ''}</div>`); }
    };
  }
  function exMatch(q, box) {
    const L = shuffle(q.pairs.map((p, i) => ({ t: p.en, i }))), Rt = shuffle(q.pairs.map((p, i) => ({ t: p.zh, i })));
    box.innerHTML = `<div class="mgrid"><div class="mcol">${L.map((x) => `<button class="mt en" data-i="${x.i}">${esc(x.t)}</button>`).join('')}</div>
      <div class="mcol">${Rt.map((x) => `<button class="mt zh" data-i="${x.i}">${esc(x.t)}</button>`).join('')}</div></div>`;
    let sel = null, left = q.pairs.length, miss = 0;
    box.querySelectorAll('.mt').forEach((b) => b.onclick = () => {
      if (P.busy || b.classList.contains('done')) return;
      if (b.classList.contains('en')) speak(b.textContent, 'en');
      if (!sel || sel.classList.contains('en') === b.classList.contains('en')) { if (sel) sel.classList.remove('on'); sel = b; b.classList.add('on'); beep('tap'); return; }
      const a = sel; sel = null; a.classList.remove('on');
      if (a.dataset.i === b.dataset.i) {
        [a, b].forEach((x) => x.classList.add('done')); beep('good'); left--;
        if (!left) exRight(miss ? '全部配好了！' : '全部配對成功，一次都沒錯！');
      } else {
        miss++; beep('bad');
        [a, b].forEach((x) => { x.classList.remove('bad'); void x.offsetWidth; x.classList.add('bad'); });
      }
    });
  }

  // 念出來：先選自己的答案，再對著 iPad 念，用語音辨識檢查
  const SR_MSG = {
    unsupported: '這個瀏覽器不能聽你念。請用 iPad 的 Safari 打開，念給爸爸媽媽聽。',
    'not-allowed': '麥克風沒有打開。請爸爸媽媽到 iPad 的「設定 → Safari → 麥克風」選「允許」，再重新整理一次。',
    'service-not-allowed': 'iPad 的聽寫沒有打開。請爸爸媽媽到「設定 → 一般 → 鍵盤」打開「啟用聽寫」（或用 Safari 打開，不要用主畫面的捷徑）。',
    'audio-capture': '找不到麥克風，請確認沒有被別的 App 使用。',
    network: '網路不穩，語音辨識連不上，等一下再試。',
  };
  function exSpeak(q, box) {
    const it = q.it, lines = it.lines.map((l) => l.options || [l]);
    const pick = lines.map(() => -1);
    let li = 0, tries = 0;
    const draw = () => {
      const opts = lines[li], pi = opts.length === 1 ? 0 : pick[li], o = pi >= 0 ? opts[pi] : null;
      box.innerHTML = `
        <div class="card excard">
          <button class="icon read" id="sayq" title="聽問題">🔊</button>
          <div class="qt en">${esc(it.q)}</div><div class="zh">${esc(it.zh)}</div>
        </div>
        ${opts.length > 1 ? `<div class="hwlbl exlbl">👇 選一個你的答案${lines.length > 1 ? `（第 ${li + 1} 句，共 ${lines.length} 句）` : ''}</div><div class="picks">${opts.map((x, j) => `<button class="pick ${j === pi ? 'on' : ''}" data-j="${j}">${x.pick}</button>`).join('')}</div>` : ''}
        ${o ? `<div class="card excard spk">
          <div class="spsent" id="sent">${enWords(hwFill(o.en)).length ? hwFill(o.en).trim().split(/\s+/).map((w) => `<span>${esc(w)}</span>`).join(' ') : ''}</div>
          <div class="zh">${esc(hwFill(o.zh))}</div>
          <div class="hwbtns"><button class="hb" id="say">🔊 聽</button><button class="hb" id="slow">🐢 慢慢念</button></div>
          <button class="mic" id="mic">🎤<b>按一下，念出來</b></button>
          <div class="sphear" id="hear"></div>
          <div class="exbtns" id="more"></div>
        </div>` : ''}`;
      box.querySelector('#sayq').onclick = () => speak(it.q.replace(/ \/ /g, ', or '), 'en');
      box.querySelectorAll('.pick').forEach((b) => b.onclick = () => { if (P.busy) return; pick[li] = +b.dataset.j; tries = 0; beep('tap'); draw(); speak(hwFill(lines[li][pick[li]].en), 'en'); });
      if (!o) return;
      const en = hwFill(o.en), hear = box.querySelector('#hear'), mic = box.querySelector('#mic'), more = box.querySelector('#more');
      box.querySelector('#say').onclick = () => speak(en, 'en');
      box.querySelector('#slow').onclick = () => speak(en, 'en', 0.55);
      const passLine = (msg) => {
        li++; tries = 0;
        if (li < lines.length) { beep('good'); hear.innerHTML = `<b class="good">👍 ${msg}</b>`; setTimeout(() => { if (P && P.q === q) { draw(); } }, 900); return; }
        exRight(msg);
      };
      const selfCheck = (why) => { // 不能用語音辨識：念給爸爸媽媽聽，自己按完成
        hear.innerHTML = `<span class="spwarn">${why}</span>`;
        mic.style.display = 'none';
        more.innerHTML = '<button class="btn gold" id="selfok">✅ 我念好了</button>';
        more.querySelector('#selfok').onclick = () => { if (!P.busy) passLine('念得很好！'); };
      };
      if (!window.SR || !SR.ok()) { selfCheck(SR_MSG.unsupported); return; }
      mic.onclick = async () => {
        if (P.busy || mic.classList.contains('on')) return;
        hush(); mic.classList.add('on'); mic.querySelector('b').textContent = '我在聽…請念';
        hear.innerHTML = '<span class="dim">👂 …</span>';
        const r = await SR.listen({ expected: en, onInterim: (t) => { hear.innerHTML = `<span class="dim">👂 ${esc(t)}</span>`; } });
        if (!P || P.q !== q || !mic.isConnected) return;
        mic.classList.remove('on'); mic.querySelector('b').textContent = '再念一次';
        if (SR_MSG[r.error]) { selfCheck(SR_MSG[r.error]); return; }
        const sc = SR.score(en, r.alts);
        box.querySelectorAll('#sent span').forEach((s, k) => { s.className = sc.words[k] && sc.words[k].ok ? 'ok' : 'no'; });
        if (sc.pass) { passLine(sc.ratio >= 1 ? '念得好標準！' : '念得很好！'); return; }
        tries++; beep('bad');
        hear.innerHTML = r.alts.length ? `我聽到：「${esc(r.alts[0])}」<br><b class="bad">紅色的字再念清楚一點喔！</b>` : '<b class="bad">沒有聽到聲音，靠近 iPad 大聲一點念！</b>';
        if (tries >= 2 && !more.innerHTML) {
          more.innerHTML = '<button class="btn" id="skip">⏭️ 先跳過</button>';
          more.querySelector('#skip').onclick = () => { if (P.busy) return; P.skipped = (P.skipped || 0) + 1; passLine('沒關係，下次再念！'); };
        }
      };
    };
    draw();
    setTimeout(() => { if (P && P.q === q) speak(it.q.replace(/ \/ /g, ', or '), 'en'); }, 400);
  }

  // 手寫：一格寫一個字母（四線格），寫好了按檢查，用 js/handwriting.js 批改；寫錯的格子變紅色重寫，三次還不對就先過關
  function exWrite(q, box) {
    const it = q.it, toks = it.en.trim().split(/\s+/);
    box.innerHTML = `
      <div class="card excard">
        <button class="icon read" id="say" title="聽句子">🔊</button>
        <div class="exzh">${it.emoji ? `<span class="exemo">${esc(it.emoji)}</span>` : ''}${esc(it.zh)}</div>
        <div class="wrmodel" id="model">${toks.map((w) => `<span>${esc(w)}</span>`).join(' ')}</div>
        <div class="wrtip">👆 點上面的字可以聽它怎麼拼</div>
      </div>
      <div class="wrcells" id="cells">${toks.map((w, wi) => `<span class="ww">${[...w].map((ch) => /[A-Za-z]/.test(ch) ? `<canvas class="wc" data-ch="${ch}" data-w="${wi}"></canvas>` : `<span class="wp">${esc(ch)}</span>`).join('')}</span>`).join('')}</div>
      <div class="wrmsg" id="wmsg">${HW.penSeen ? '' : '✏️ 用觸控筆或手指，一格寫一個字母'}</div>
      <div class="wrtools"><button class="hb" id="undo">↩️ 擦掉一筆</button><button class="hb" id="wipe">🧽 全部擦掉</button><button class="hb" id="hint">💡 提示</button></div>
      <div class="exbtns"><button class="btn gold" id="chk">✔ 寫好了</button></div>`;
    const touched = [], msg = box.querySelector('#wmsg');
    const cells = [...box.querySelectorAll('.wc')].map((cv) => {
      const c = HW.cell(cv, { onChange: (st) => { const i = touched.indexOf(st); if (i >= 0) touched.splice(i, 1); if (st.strokes.length) touched.push(st); cv.classList.remove('bad', 'ok'); } });
      c.ch = cv.dataset.ch; c.cv = cv; return c;
    });
    let tries = 0;
    HW.load().catch(() => {});
    const say = (r) => speak(it.en, 'en', r);
    box.querySelector('#say').onclick = () => say();
    box.querySelectorAll('#model span').forEach((s) => s.onclick = () => {
      const w = s.textContent.replace(/[^A-Za-z']/g, ''); if (!w) return;
      speak(`${w}. ${w.replace(/'/g, '').toUpperCase().split('').join('. ')}. ${w}.`, 'en', 0.55);
    });
    box.querySelector('#undo').onclick = () => { const c = touched[touched.length - 1]; if (c) c.undo(); };
    box.querySelector('#wipe').onclick = () => { if (confirm('全部擦掉重寫嗎？')) cells.forEach((c) => c.clear()); };
    box.querySelector('#hint').onclick = () => { beep('tap'); cells.forEach((c) => { if (!c.cv.classList.contains('ok')) c.hint(c.ghost ? '' : c.ch); }); };
    box.querySelector('#chk').onclick = async () => {
      if (P.busy) return;
      const empty = cells.filter((c) => !c.strokes.length).length;
      if (empty) { beep('bad'); msg.innerHTML = `<b class="bad">還有 ${empty} 格沒寫喔！</b>`; cells.forEach((c) => c.cv.classList.toggle('bad', !c.strokes.length)); return; }
      P.busy = true;
      let model = true;
      try { await HW.load(); } catch (e) { model = false; }
      if (!P || P.q !== q) return;
      let bad = 0, small = 0, big = 0;
      cells.forEach((c) => {
        const j = model ? HW.judge(c, c.ch) : { ok: true };
        c.cv.classList.toggle('ok', j.ok); c.cv.classList.toggle('bad', !j.ok); c.mark(j.ok ? '#2e7d32' : '#d32f2f');
        if (!j.ok) { bad++; if (j.why === 'small') small++; if (j.why === 'big') big++; }
      });
      tries++;
      if (!bad) { say(); exRight(`寫得好漂亮！<div class="exsent">${esc(it.en)}</div>`); return; }
      P.busy = false;
      if (tries >= 3) { // 三次還不對：先過關，別卡住
        P.busy = true; say();
        exRight(`很努力！紅色的字母下次再寫好看一點<div class="exsent">${esc(it.en)}</div>`); return;
      }
      beep('bad');
      if (tries >= 2) cells.forEach((c) => { if (c.cv.classList.contains('bad')) c.hint(c.ch); });
      msg.innerHTML = `<b class="bad">紅色的 ${bad} 個字母再寫一次！</b>${small ? '<br>小寫字母要寫<b>小一點</b>（從虛線開始）' : ''}${big ? '<br>大寫字母要寫<b>大一點</b>（從最上面的線開始）' : ''}${tries >= 2 ? '<br>💡 照著淡淡的字描描看' : '<br>點一下紅色的格子，擦掉重寫'}`;
    };
    // 點一下寫錯（紅色）的格子：擦掉重寫
    cells.forEach((c) => c.cv.addEventListener('pointerdown', () => { if (c.cv.classList.contains('bad') && c.color === '#d32f2f') { c.strokes.length = 0; c.mark(''); } }, true));
    setTimeout(() => { if (P && P.q === q) say(); }, 400);
  }

  // ---------- 今日作業（英文口說：先自己回答 → 看答案跟著念 → 錄音保存、分享給老師） ----------
  const DAYS = [['Sunday', '星期日'], ['Monday', '星期一'], ['Tuesday', '星期二'], ['Wednesday', '星期三'], ['Thursday', '星期四'], ['Friday', '星期五'], ['Saturday', '星期六']];
  const hwFill = (t) => { const [en, zh] = DAYS[new Date().getDay()]; return String(t).replace(/\{today\}/g, en).replace(/\{todayZh\}/g, zh); };
  const hwKey = (HW) => 'hw-' + HW.date;
  const hwState = (HW) => { S.hw = S.hw || {}; return S.hw[hwKey(HW)] || (S.hw[hwKey(HW)] = { done: [], pick: {} }); };
  const hwDone = (HW) => ((S.hw && S.hw[hwKey(HW)]) ? S.hw[hwKey(HW)].done.length : 0);

  // 錄音存在這台 iPad 的瀏覽器資料庫（IndexedDB），關掉再開都還在
  const recDB = (() => {
    let dbp = null;
    const open = () => dbp || (dbp = new Promise((res, rej) => {
      const r = indexedDB.open('ivan-recordings', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('rec');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    }));
    const run = async (mode, fn) => {
      const db = await open();
      return new Promise((res, rej) => { const t = db.transaction('rec', mode), req = fn(t.objectStore('rec')); t.oncomplete = () => res(req.result); t.onerror = () => rej(t.error); });
    };
    return { get: (k) => run('readonly', (st) => st.get(k)), set: (k, v) => run('readwrite', (st) => st.put(v, k)), del: (k) => run('readwrite', (st) => st.delete(k)) };
  })();
  const recKey = (HW, k) => `${hwKey(HW)}-q${k + 1}`;
  const qvKey = (HW, k) => `${hwKey(HW)}-qv${k + 1}`; // 爸爸媽媽錄的題目
  const builtinQ = (HW, k) => (HW.questionAudio ? `${HW.questionAudio}q${k + 1}.m4a` : '');
  async function questionBlob(HW, k) { // 合併用的題目聲音：爸媽錄的優先，沒有就用內建的
    const mine = await recDB.get(qvKey(HW, k)).catch(() => null);
    if (mine) return mine.blob;
    const url = builtinQ(HW, k);
    if (!url) return null;
    try { const r = await fetch(url); return r.ok ? await r.blob() : null; } catch (e) { return null; }
  }
  const extOf = (type) => (/mp4|m4a|aac/.test(type) ? 'm4a' : /ogg/.test(type) ? 'ogg' : /wav/.test(type) ? 'wav' : 'webm');
  const recFile = (HW, k, r) => new File([r.blob], `Ivan-${HW.date}-Q${k + 1}.${extOf(r.type)}`, { type: r.type });
  async function shareFiles(files) {
    if (!files.length) return;
    try {
      if (navigator.canShare && navigator.canShare({ files })) { await navigator.share({ files, title: 'Ivan 的英文錄音作業' }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    files.forEach((f, i) => setTimeout(() => {
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name;
      document.body.appendChild(a); a.click(); a.remove();
    }, i * 400));
  }

  let recState = null;
  function stopRecording() {
    if (recState && recState.rec && recState.rec.state === 'recording') { try { recState.rec.stop(); } catch (e) { /* 忽略 */ } }
  }
  function showHomework(k, reveal) {
    hush(); stopRecording(); P = null;
    const HW = window.HOMEWORK, st = hwState(HW), n = HW.items.length;
    if (k >= n) return showHomeworkDone();
    const it = HW.items[k];
    const lineOpt = (li, line) => { const opts = line.options || [line]; const pi = Math.min(st.pick[`${k}-${li}`] || 0, opts.length - 1); return { opts, pi, o: opts[pi] }; };
    const linesHTML = it.lines.map((line, li) => {
      const { opts, pi, o } = lineOpt(li, line);
      return `<div class="hwline">
        ${opts.length > 1 ? `<div class="picks">${opts.map((x, j) => `<button class="pick ${j === pi ? 'on' : ''}" data-li="${li}" data-j="${j}">${x.pick}</button>`).join('')}</div>` : ''}
        <div class="say">${esc(hwFill(o.en))}</div><div class="zh">${esc(hwFill(o.zh))}</div>
        <div class="hwbtns"><button class="hb" data-say="${li}">🔊 聽</button><button class="hb" data-slow="${li}">🐢 慢慢念</button></div>
      </div>`;
    }).join('');
    const canRec = HW.record !== false && !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.indexedDB);
    $app.innerHTML = `
      <section class="hw" style="--c:#ff7043">
        <header class="ptop"><button class="icon" id="hwx" title="回地圖">✕</button><span class="pt">📝 ${HW.title}</span><span class="cnt">${k + 1}/${n}</span></header>
        <div class="hwprog">${HW.items.map((_, j) => `<i class="${st.done.includes(j) ? 'did' : ''} ${j === k ? 'now' : ''}" data-j="${j}"></i>`).join('')}</div>
        <div class="hwnote"><span class="hwhero">${S.player.avatar}</span><span>💡 ${HW.note}<br>先聽問題，自己想想怎麼回答，再看答案跟著念。</span></div>
        <div class="card hwq">
          <div class="hwnum">Q${k + 1}</div>
          <div class="qt en">${esc(it.q)}</div>
          <div class="zh">${esc(it.zh)}</div>
          <button class="listen" id="hwq">🔊 聽問題</button>
        </div>
        ${HW.record === false ? '' : canRec ? `<div class="rec" id="rec"><div class="hwlbl">🎤 錄下我的回答（會自動保存）</div><button class="btn recb" id="recb">🎤 開始錄音</button><div id="recp"></div>
          <details class="qv"><summary>👨‍👩‍👦 合併用的題目聲音（爸爸媽媽可以自己錄）</summary>
            <p class="tip">合併錄音時，每題會先放題目，再放 Ivan 的回答。可以用內建的電腦語音，也可以由爸爸媽媽念題目錄下來（會優先使用）。</p>
            <div id="qvp"></div></details></div>` : '<p class="note">這個瀏覽器不能錄音，請用 iPad 的 Safari 打開。</p>'}
        <div class="hwa">
          ${reveal ? `<div class="hwlbl">🗣️ 示範答案（完整句子）${it.lines.length > 1 ? `・共 ${it.lines.length} 句` : ''}${it.lines.some((l) => l.options) ? '・可以點選自己的答案' : ''}</div>${linesHTML}
            <button class="hb hide" id="hide">🙈 把答案藏起來</button>`
            : `<button class="hwreveal" id="reveal"><span>🙈</span><b>答案藏起來了</b><small>先自己試著用完整句子回答，再按這裡看答案</small><em>👀 看答案</em></button>`}
        </div>
        <div class="hwnav">
          <button class="btn" id="prev" ${k === 0 ? 'disabled' : ''}>◀ 上一題</button>
          <button class="btn gold" id="next">${st.done.includes(k) ? '下一題 ▶' : '✅ 念好了！'}</button>
        </div>
      </section>`;
    if (!reveal) window.scrollTo(0, 0);
    const sayLine = (li, rate) => { const { o } = lineOpt(li, it.lines[li]); speak(hwFill(o.en), 'en', rate); };
    $app.querySelector('#hwq').onclick = () => speak(it.q.replace(/ \/ /g, ', or '), 'en');
    const rv = $app.querySelector('#reveal');
    if (rv) rv.onclick = () => { beep('tap'); showHomework(k, true); setTimeout(() => { const a = $app.querySelector('.hwa'); if (a) a.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); };
    const hd = $app.querySelector('#hide');
    if (hd) hd.onclick = () => showHomework(k, false);
    $app.querySelectorAll('[data-say]').forEach((b) => b.onclick = () => sayLine(+b.dataset.say));
    $app.querySelectorAll('[data-slow]').forEach((b) => b.onclick = () => sayLine(+b.dataset.slow, 0.55));
    $app.querySelectorAll('.pick').forEach((b) => b.onclick = () => { st.pick[`${k}-${b.dataset.li}`] = +b.dataset.j; save(); beep('tap'); showHomework(k, true); setTimeout(() => sayLine(+b.dataset.li), 150); });
    $app.querySelectorAll('.hwprog i').forEach((b) => b.onclick = () => showHomework(+b.dataset.j));
    $app.querySelector('#hwx').onclick = () => { stopRecording(); showHome(); };
    $app.querySelector('#prev').onclick = () => showHomework(k - 1);
    $app.querySelector('#next').onclick = () => {
      if (!st.done.includes(k)) { st.done.push(k); save(); beep('good'); confetti(12); }
      const next = HW.items.findIndex((_, j) => j > k && !st.done.includes(j));
      setTimeout(() => showHomework(next >= 0 ? next : (st.done.length >= n ? n : k + 1)), 350);
    };
    if (!canRec) return;
    const recb = $app.querySelector('#recb'), recp = $app.querySelector('#recp');
    const showSaved = (r) => {
      if (!document.body.contains(recp)) return;
      if (!r) { recp.innerHTML = ''; recb.textContent = '🎤 開始錄音'; return; }
      const url = URL.createObjectURL(r.blob);
      recb.textContent = '🎤 重新錄一次';
      recp.innerHTML = `<div class="saved">✅ 已保存 Q${k + 1} 的錄音</div><audio controls src="${url}"></audio>
        <div class="hwbtns"><button class="hb" id="shr">📤 傳給老師／存檔</button><button class="hb del" id="delr">🗑️ 刪除</button></div>`;
      recp.querySelector('#shr').onclick = () => shareFiles([recFile(HW, k, r)]);
      recp.querySelector('#delr').onclick = async () => { if (!confirm('要刪除這一題的錄音嗎？')) return; await recDB.del(recKey(HW, k)); showSaved(null); };
    };
    recDB.get(recKey(HW, k)).then(showSaved).catch(() => {});
    // 爸爸媽媽錄題目
    const qvp = $app.querySelector('#qvp');
    let qvRec = null;
    const showQv = async () => {
      if (!document.body.contains(qvp)) return;
      const mine = await recDB.get(qvKey(HW, k)).catch(() => null);
      const url = mine ? URL.createObjectURL(mine.blob) : builtinQ(HW, k);
      qvp.innerHTML = `<div class="saved">${mine ? '✅ 目前使用：爸爸媽媽的聲音' : url ? '目前使用：內建的電腦語音' : '還沒有題目聲音'}</div>
        ${url ? `<audio controls src="${url}"></audio>` : ''}
        <div class="hwbtns"><button class="hb" id="qvrec">🎤 ${mine ? '重錄' : '錄'}爸媽念的題目</button>${mine ? '<button class="hb del" id="qvdel">↩️ 改回內建語音</button>' : ''}</div>`;
      const dl = qvp.querySelector('#qvdel');
      if (dl) dl.onclick = async () => { await recDB.del(qvKey(HW, k)); showQv(); };
      const rb = qvp.querySelector('#qvrec');
      rb.onclick = async () => {
        if (qvRec && qvRec.state === 'recording') { qvRec.stop(); return; }
        try {
          hush(); stopRecording();
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const rec = new MediaRecorder(stream), chunks = [];
          qvRec = rec; recState = { rec };
          rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
          rec.onstop = async () => {
            stream.getTracks().forEach((t) => t.stop());
            const type = (rec.mimeType || (chunks[0] && chunks[0].type) || 'audio/mp4').split(';')[0];
            try { await recDB.set(qvKey(HW, k), { blob: new Blob(chunks, { type }), type, time: Date.now() }); } catch (e) { toast('題目錄音沒辦法保存。'); }
            showQv();
          };
          rec.start();
          rb.textContent = `⏹️ 念完「Question ${k + 1}…」了，停止`; rb.classList.add('on');
        } catch (e) { toast('沒辦法使用麥克風，請在 iPad 的「設定 → Safari → 麥克風」允許使用。'); }
      };
    };
    showQv();
    recb.onclick = async () => {
      if (recState && recState.rec && recState.rec.state === 'recording') { stopRecording(); return; }
      try {
        hush();
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const rec = new MediaRecorder(stream), chunks = [];
        recState = { rec };
        rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          recb.classList.remove('on');
          const type = (rec.mimeType || (chunks[0] && chunks[0].type) || 'audio/mp4').split(';')[0];
          const r = { blob: new Blob(chunks, { type }), type, time: Date.now() };
          try { await recDB.set(recKey(HW, k), r); } catch (e) { toast('錄音沒辦法保存，但還是可以先聽聽看。'); }
          showSaved(r);
          const a = recp.querySelector('audio'); if (a) a.play().catch(() => {});
        };
        rec.start();
        recb.textContent = '⏹️ 錄好了，停止'; recb.classList.add('on');
        recp.innerHTML = '<span class="recdot">● 錄音中…大聲用完整句子回答！</span>';
      } catch (e) { toast('沒辦法使用麥克風，請在 iPad 的「設定 → Safari → 麥克風」允許使用。'); }
    };
  }
  async function showHomeworkDone() {
    const HW = window.HOMEWORK, st = hwState(HW);
    beep('win'); confetti(36);
    if (HW.record === false) { // 不錄音的日子：只顯示完成和問答清單
      const list = HW.items.map((it, k) => `<li><div class="lq">${k + 1}. ${esc(it.q)}</div><div class="ans">${it.lines.map((line, li) => {
        const opts = line.options || [line], o = opts[Math.min(st.pick[`${k}-${li}`] || 0, opts.length - 1)];
        return `<div class="la">→ ${esc(hwFill(o.en))}</div>`;
      }).join('')}</div></li>`).join('');
      const quiz = DAY && DAY.data.homework && DAY.data.homework.english && DAY.data.homework.english.questions && !dailyState(DAY.date).english;
      $app.innerHTML = `
        <section class="result hwdone" style="--c:#ff7043">
          <div class="hero-big">${S.player.avatar}</div>
          <h2>英文口說完成！</h2>
          <p>${esc(S.player.name)}，Great job！</p>
          <div class="hwlist hidden" id="qa"><b>📋 爸爸媽媽可以照著問，Ivan 用完整句子回答：</b>
            <button class="hb" id="showans">👀 顯示答案</button><ol>${list}</ol></div>
          <div class="rbtns"><button class="btn" id="again">🔁 再練一次</button>${quiz ? '<button class="btn gold" id="toquiz">🔤 接著做英文作業 ▶</button>' : ''}<button class="btn ${quiz ? '' : 'gold'}" id="back">📅 回今日任務</button></div>
        </section>`;
      $app.querySelector('#showans').onclick = (e) => { const qa = $app.querySelector('#qa'); qa.classList.toggle('hidden'); e.target.textContent = qa.classList.contains('hidden') ? '👀 顯示答案' : '🙈 隱藏答案'; };
      $app.querySelector('#again').onclick = () => showHomework(0);
      const tq = $app.querySelector('#toquiz'); if (tq) tq.onclick = () => startDailyHomework('english');
      $app.querySelector('#back').onclick = () => showHome();
      return;
    }
    const recs = await Promise.all(HW.items.map((_, k) => recDB.get(recKey(HW, k)).catch(() => null)));
    const recAll = await recDB.get(allKey(HW)).catch(() => null);
    const nrec = recs.filter(Boolean).length;
    const list = HW.items.map((it, k) => `<li><div class="lq">${k + 1}. ${esc(it.q)}</div><div class="ans">${it.lines.map((line, li) => {
      const opts = line.options || [line], o = opts[Math.min(st.pick[`${k}-${li}`] || 0, opts.length - 1)];
      return `<div class="la">→ ${esc(hwFill(o.en))}</div>`;
    }).join('')}</div></li>`).join('');
    const recList = HW.items.map((it, k) => `<div class="recrow"><b>Q${k + 1}</b>${recs[k] ? `<audio controls src="${URL.createObjectURL(recs[k].blob)}"></audio>` : '<span class="norec">還沒錄音</span>'}</div>`).join('')
      + `<div class="recrow all"><b>全部</b>${recAll ? `<audio controls src="${URL.createObjectURL(recAll.blob)}"></audio>` : '<span class="norec">還沒錄（按上面的「全部念一次」）</span>'}</div>`;
    $app.innerHTML = `
      <section class="result hwdone" style="--c:#ff7043">
        <div class="hero-big">${S.player.avatar}</div>
        <h2>今日作業完成！</h2>
        <p>${esc(S.player.name)}，Great job！</p>
        <button class="readall" id="readall"><span>📖</span><b>最後一步：${HW.items.length} 題全部念一次</b><small>題目和答案從頭念到尾，可以錄成一個檔案交給老師${recAll ? '・✅ 已經錄好了' : ''}</small></button>
        <div class="hwlist"><b>🎧 我的錄音（${nrec} / ${HW.items.length} 題${recAll ? '＋全部念一次' : ''}）</b>
          <div class="recs">${recList}</div>
          ${nrec >= 1 ? `<div class="merge" id="merge"><button class="btn" id="mergeb">🔗 把 ${nrec} 題的錄音合併成一個檔案</button>
            <label class="set qset"><input type="checkbox" id="withq" checked> 每題先念題目，再接 Ivan 的回答</label><div id="mergep"></div></div>` : ''}
          ${nrec || recAll ? '<button class="btn gold" id="shareall">📤 一次傳送全部錄音給老師</button><small class="tip">會打開 iPad 的分享，可以選 LINE、AirDrop 或「儲存到檔案」。</small>' : '<small class="tip">回到題目按「🎤 開始錄音」，錄好的聲音會出現在這裡。</small>'}
        </div>
        <div class="hwlist hidden" id="qa"><b>📋 爸爸媽媽可以照著問，Ivan 用完整句子回答：</b>
          <button class="hb" id="showans">👀 顯示答案</button><ol>${list}</ol></div>
        <div class="rbtns"><button class="btn" id="again">🔁 從第 1 題再練一次</button><button class="btn gold" id="back">📅 回今日任務</button></div>
      </section>`;
    const sa = $app.querySelector('#shareall');
    const mb = $app.querySelector('#mergeb');
    if (mb) mb.onclick = async () => {
      const mp = $app.querySelector('#mergep');
      mb.disabled = true; mb.textContent = '⏳ 合併中，請稍等…';
      try {
        const have = recs.map((r, k) => (r ? { r, k } : null)).filter(Boolean);
        const withQ = $app.querySelector('#withq').checked;
        const segs = [];
        let nq = 0;
        for (const x of have) {
          if (withQ) { const qb = await questionBlob(HW, x.k); if (qb) { segs.push({ blob: qb, gap: 0.5 }); nq++; } }
          segs.push({ blob: x.r.blob, gap: 1.2 });
        }
        const wav = await mergeToWav(segs);
        const nums = have.map((x) => x.k + 1);
        const file = new File([wav], `Ivan-${HW.date}-Q${nums[0]}-Q${nums[nums.length - 1]}.wav`, { type: 'audio/wav' });
        mb.disabled = false; mb.textContent = '🔗 重新合併'; beep('good');
        mp.innerHTML = `<div class="saved">合併了 Q${nums.join('、Q')}（共 ${nums.length} 題${withQ ? `，${nq === nums.length ? '每題都' : `其中 ${nq} 題`}先念題目` : ''}）</div><audio controls src="${URL.createObjectURL(wav)}"></audio>
          <button class="btn gold" id="sharemerged">📤 傳送合併好的檔案</button>`;
        mp.querySelector('#sharemerged').onclick = () => shareFiles([file]);
      } catch (e) {
        mb.disabled = false; mb.textContent = '🔗 再試一次合併';
        mp.innerHTML = '<small class="tip">合併失敗了，可以改用下面的按鈕一次傳送全部錄音。</small>';
      }
    };
    if (sa) sa.onclick = () => shareFiles([...(recAll ? [allFile(HW, recAll)] : []), ...recs.map((r, k) => (r ? recFile(HW, k, r) : null)).filter(Boolean)]);
    $app.querySelector('#readall').onclick = () => { beep('tap'); showReadAll(); };
    $app.querySelector('#showans').onclick = (e) => { const qa = $app.querySelector('#qa'); qa.classList.toggle('hidden'); e.target.textContent = qa.classList.contains('hidden') ? '👀 顯示答案' : '🙈 隱藏答案'; };
    $app.querySelector('#again').onclick = () => showHomework(0);
    $app.querySelector('#back').onclick = () => showHome();
  }



  // ---------- 合併錄音：解碼每一題的錄音，中間留空白，接成一個 WAV 檔 ----------
  async function mergeToWav(segs, rate) { // segs: [{ blob, gap（這段後面空幾秒） }]
    rate = rate || 22050;
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = new AC();
    const decode = (buf) => new Promise((res, rej) => { const pr = ctx.decodeAudioData(buf, res, rej); if (pr && pr.then) pr.then(res, rej); });
    const parts = [];
    for (const sg of segs) {
      const ab = await decode(await new Response(sg.blob).arrayBuffer());
      const n = ab.length, ch = ab.numberOfChannels, mono = new Float32Array(n);
      for (let c = 0; c < ch; c++) { const d = ab.getChannelData(c); for (let i = 0; i < n; i++) mono[i] += d[i] / ch; }
      const ratio = ab.sampleRate / rate, len = Math.floor(n / ratio), out = new Float32Array(len); // 線性重新取樣
      for (let i = 0; i < len; i++) { const x = i * ratio, i0 = Math.floor(x), f = x - i0; out[i] = mono[i0] * (1 - f) + (mono[Math.min(i0 + 1, n - 1)] || 0) * f; }
      parts.push({ pcm: out, gap: Math.round((sg.gap == null ? 0.8 : sg.gap) * rate) });
    }
    if (ctx.close) ctx.close();
    const total = parts.reduce((t, x, i) => t + x.pcm.length + (i < parts.length - 1 ? x.gap : 0), 0);
    const pcm = new Float32Array(total); let o = 0;
    parts.forEach((x) => { pcm.set(x.pcm, o); o += x.pcm.length + x.gap; });
    const buf = new ArrayBuffer(44 + total * 2), v = new DataView(buf);
    const str = (off, t) => { for (let i = 0; i < t.length; i++) v.setUint8(off + i, t.charCodeAt(i)); };
    str(0, 'RIFF'); v.setUint32(4, 36 + total * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true);
    v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, total * 2, true);
    for (let i = 0; i < total; i++) { const x = Math.max(-1, Math.min(1, pcm[i])); v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true); }
    return new Blob([buf], { type: 'audio/wav' });
  }

  // ---------- 全部念一次：10 題題目＋答案列在同一頁，錄成一個檔案 ----------
  const allKey = (HW) => `${hwKey(HW)}-all`;
  const allFile = (HW, r) => new File([r.blob], `Ivan-${HW.date}-all.${extOf(r.type)}`, { type: r.type });
  function speakQueue(texts) { // 依序念：題目、答案、題目、答案…
    if (!('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      const v = pickVoice('en-US');
      texts.forEach((t) => { const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = enRate(); if (v) { u.voice = v; u.lang = v.lang; } speechSynthesis.speak(u); });
    } catch (e) { /* 忽略 */ }
  }
  async function showReadAll() {
    hush(); stopRecording();
    const HW = window.HOMEWORK, st = hwState(HW);
    const items = HW.items.map((it, k) => ({ q: it.q, a: it.lines.map((line, li) => { const opts = line.options || [line]; return hwFill(opts[Math.min(st.pick[`${k}-${li}`] || 0, opts.length - 1)].en); }) }));
    const canRec = HW.record !== false && !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.indexedDB);
    $app.innerHTML = `
      <section class="hw readpage" style="--c:#ff7043">
        <header class="ptop"><button class="icon" id="rax" title="返回">✕</button><span class="pt">📖 全部念一次</span><span class="cnt"></span></header>
        <div class="hwnote"><span class="hwhero">${S.player.avatar}</span><span>先念題目，再用完整句子念答案。<br>從第 1 題念到第 10 題，念完按「停止」就存好了！</span></div>
        <button class="hb demo" id="demo">🔊 先聽一遍示範</button>
        <ol class="readlist">${items.map((x, k) => `<li><div class="rq"><span>Q${k + 1}</span>${esc(x.q)}</div>${x.a.map((a) => `<div class="ra">${esc(a)}</div>`).join('')}</li>`).join('')}</ol>
        <div class="readend">🎉 念完了！記得按下面的「停止」</div>
        ${canRec ? `<div class="recbar"><div id="recp"></div><button class="btn recb" id="recb">🎤 開始錄音（從 Q1 念到 Q10）</button></div>` : '<p class="note">這個瀏覽器不能錄音，請用 iPad 的 Safari 打開。</p>'}
      </section>`;
    window.scrollTo(0, 0);
    $app.querySelector('#rax').onclick = () => { hush(); stopRecording(); showHomeworkDone(); };
    let demoOn = false;
    $app.querySelector('#demo').onclick = (e) => {
      if (demoOn) { hush(); demoOn = false; e.target.textContent = '🔊 先聽一遍示範'; return; }
      demoOn = true; e.target.textContent = '⏹️ 停止示範';
      speakQueue(items.flatMap((x, k) => [`Question ${k + 1}. ${x.q.replace(/ \/ /g, ', or ')}`, ...x.a]));
    };
    if (!canRec) return;
    const recb = $app.querySelector('#recb'), recp = $app.querySelector('#recp');
    const showSaved = (r) => {
      if (!document.body.contains(recp)) return;
      if (!r) { recp.innerHTML = ''; recb.textContent = '🎤 開始錄音（從 Q1 念到 Q10）'; return; }
      recb.textContent = '🎤 重新錄一次';
      recp.innerHTML = `<div class="saved">✅ 已保存「全部念一次」的錄音</div><audio controls src="${URL.createObjectURL(r.blob)}"></audio>
        <div class="hwbtns"><button class="hb" id="shr">📤 傳給老師／存檔</button><button class="hb del" id="delr">🗑️ 刪除</button></div>`;
      recp.querySelector('#shr').onclick = () => shareFiles([allFile(HW, r)]);
      recp.querySelector('#delr').onclick = async () => { if (!confirm('要刪除這段錄音嗎？')) return; await recDB.del(allKey(HW)); showSaved(null); };
    };
    recDB.get(allKey(HW)).then(showSaved).catch(() => {});
    let tick = null;
    recb.onclick = async () => {
      if (recState && recState.rec && recState.rec.state === 'recording') { stopRecording(); return; }
      try {
        hush();
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const rec = new MediaRecorder(stream), chunks = [], t0 = Date.now();
        recState = { rec };
        rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = async () => {
          clearInterval(tick);
          stream.getTracks().forEach((t) => t.stop());
          recb.classList.remove('on');
          const type = (rec.mimeType || (chunks[0] && chunks[0].type) || 'audio/mp4').split(';')[0];
          const r = { blob: new Blob(chunks, { type }), type, time: Date.now() };
          try { await recDB.set(allKey(HW), r); } catch (e) { toast('錄音沒辦法保存，但還是可以先聽聽看。'); }
          showSaved(r); beep('win'); confetti(20);
        };
        rec.start(1000);
        recb.textContent = '⏹️ 念完了，停止錄音'; recb.classList.add('on');
        const upd = () => { const sec = Math.floor((Date.now() - t0) / 1000); recp.innerHTML = `<span class="recdot">● 錄音中 ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}　從 Q1 開始大聲念！</span>`; };
        upd(); tick = setInterval(upd, 500);
      } catch (e) { toast('沒辦法使用麥克風，請在 iPad 的「設定 → Safari → 麥克風」允許使用。'); }
    };
  }

  // ---------- 寶物箱 ----------
  function showBag() {
    const m = modal(`<div class="rhead" style="--c:#8d6e63"><span class="ric">🎒</span><div><h2>寶物箱</h2><small>打敗魔王就能拿回寶物</small></div><button class="x">✕</button></div>
      <div class="bag">${REGIONS.map((r) => `<div class="slot ${S.bosses[r.id] ? 'got' : ''}"><span>${S.bosses[r.id] ? r.treasure : '❔'}</span><small>${r.name}</small></div>`).join('')}</div>
      ${S.bosses[FINAL.id] ? `<p class="note">🏆 你打敗了${STORY.villain.name}！</p>` : ''}
      <p class="note">共 ${REGIONS.filter((r) => S.bosses[r.id]).length} / ${REGIONS.length} 件寶物・⭐ ${totalStars()} 顆星星</p>`);
    m.querySelector('.x').onclick = () => m.remove();
  }

  // ---------- 家長設定（先答一題乘法，避免小孩亂按） ----------
  function parentGate() {
    const a = R(12, 19), b = R(6, 9);
    const m = modal(`<div class="rhead" style="--c:#546e7a"><span class="ric">⚙️</span><div><h2>家長設定</h2><small>請家長回答：${a} × ${b} = ?</small></div><button class="x">✕</button></div>
      <div class="gate"><input id="gate" inputmode="numeric" autocomplete="off" placeholder="答案"><button class="btn gold" id="gok">確定</button></div>`);
    m.querySelector('.x').onclick = () => m.remove();
    const inp = m.querySelector('#gate'); setTimeout(() => inp.focus(), 50);
    const check = () => { if (+inp.value === a * b) { m.remove(); showParent(); } else { inp.value = ''; inp.placeholder = '答案不對喔'; } };
    m.querySelector('#gok').onclick = check;
    inp.onkeydown = (e) => { if (e.key === 'Enter') check(); };
  }
  function showParent() {
    const st = S.settings;
    const rows = SUBJECTS.map((sb) => `<tr class="grp"><td colspan="4">${sb.icon} ${sb.name}</td></tr>` + sb.regions.map((r) => {
      const s = S.stats[r.id] || { right: 0, wrong: 0 }, t = s.right + s.wrong;
      return `<tr><td>${r.icon} ${r.name}</td><td>${t}</td><td>${t ? Math.round(s.right / t * 100) + '%' : '—'}</td><td>${regionStars(r)}/12</td></tr>`;
    }).join('')).join('');
    const m = modal(`<div class="rhead" style="--c:#546e7a"><span class="ric">⚙️</span><div><h2>家長設定</h2><small>${esc(S.player.name)} 的學習紀錄</small></div><button class="x">✕</button></div>
      <table class="stats"><thead><tr><th>地區</th><th>作答</th><th>答對率</th><th>星星</th></tr></thead><tbody>${rows}</tbody></table>
      <label class="set"><input type="checkbox" id="ar" ${st.autoRead ? 'checked' : ''}> 自動念題目和劇情</label>
      <label class="set">每隻手下的血量（題數） <select id="cnt">${[4, 6, 8, 10].map((n) => `<option ${n === st.count ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <div class="set voiceset"><span>英文語音</span><select id="ev"><option value="">自動（挑最自然的）</option></select></div>
      <div class="set voiceset"><span>英文速度</span><select id="er">${[[0.6, '很慢'], [0.7, '慢'], [0.75, '稍慢（建議）'], [0.85, '正常']].map(([v, t]) => `<option value="${v}" ${v === (st.enRate || 0.75) ? 'selected' : ''}>${t}</option>`).join('')}</select><button class="hb" id="etest">🔊 試聽</button></div>
      <label class="set">美術風格 <select id="sty">${[['momotaro', '🍑 桃太郎'], ['classic', '⚔️ 經典 Ivan勇士']].map(([v, t]) => `<option value="${v}" ${v === styleId() ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="set"><input type="checkbox" id="sl" ${st.showLands ? 'checked' : ''}> 首頁顯示「選擇國度」自由冒險關卡</label>
      <label class="set"><input type="checkbox" id="rs"> 下次重新播放全部劇情</label>
      <div class="rbtns"><button class="btn danger" id="reset">清除全部進度</button><button class="btn gold" id="done">完成</button></div>`);
    const close = () => { m.remove(); if ($app.querySelector('.home')) showHome(); else showMap(); };
    m.querySelector('.x').onclick = close;
    m.querySelector('#done').onclick = close;
    m.querySelector('#ar').onchange = (e) => { st.autoRead = e.target.checked; save(); };
    m.querySelector('#cnt').onchange = (e) => { st.count = +e.target.value; save(); };
    const ev = m.querySelector('#ev');
    const fillVoices = () => {
      const list = goodVoices('en');
      ev.innerHTML = '<option value="">自動（挑最自然的）</option>' + list.map((v) => `<option value="${esc(v.name)}" ${v.name === st.enVoice ? 'selected' : ''}>${esc(v.name)}（${esc(v.lang)}）</option>`).join('');
    };
    fillVoices();
    try { speechSynthesis.addEventListener('voiceschanged', fillVoices, { once: true }); } catch (e) { /* 忽略 */ }
    ev.onchange = () => { st.enVoice = ev.value; save(); speak('Hello! How are you today? I am happy.', 'en'); };
    m.querySelector('#er').onchange = (e) => { st.enRate = +e.target.value; save(); speak('Hello! How are you today? I am happy.', 'en'); };
    m.querySelector('#etest').onclick = () => speak('Hello! How are you today? I am happy.', 'en');
    m.querySelector('#sty').onchange = (e) => { st.style = e.target.value === (window.DEFAULT_STYLE || 'classic') ? '' : e.target.value; save(); location.reload(); };
    m.querySelector('#sl').onchange = (e) => { st.showLands = e.target.checked; save(); };
    m.querySelector('#rs').onchange = (e) => { if (e.target.checked) { S.seen = {}; save(); } };
    m.querySelector('#reset').onclick = () => {
      if (!confirm('確定要清除全部星星、寶物、劇情和學習紀錄嗎？')) return;
      const keep = { player: S.player, settings: S.settings }; S = Object.assign(fresh(), keep); save(); close();
    };
  }

  // 開始
  if ('speechSynthesis' in window) { try { speechSynthesis.getVoices(); } catch (e) { /* 忽略 */ } }
  showStart();
  loadDaily().then(() => { if ($app.querySelector('.home')) showHome(); });
  window.__game = { get P() { return P; }, get S() { return S; } }; // 方便測試
})();
