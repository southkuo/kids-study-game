/* 英文口說辨識（2026-12-18 起）：Ivan 念句子，用瀏覽器內建的語音辨識聽他念得對不對。
   - iPad 的 Safari 有 webkitSpeechRecognition（要開「Siri 與聽寫」，第一次會問能不能用麥克風）。
   - 從主畫面打開的 App 模式有時候不能用，這時候請用 Safari 打開。
   - 對外：window.SR = { ok(), listen(opts), score(expected, alts) } */
(function () {
  'use strict';
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  let cur = null;

  // 念一次：回傳 { alts: [聽到的句子…], error }
  function listen(opts) {
    opts = opts || {};
    return new Promise((res) => {
      if (!Rec) return res({ alts: [], error: 'unsupported' });
      stop();
      const r = new Rec();
      r.lang = opts.lang || 'en-US'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
      const alts = new Set(); let err = '', done = false, last = '';
      const end = () => { if (done) return; done = true; clearTimeout(t); cur = null; res({ alts: [...alts].concat(alts.size ? [] : last ? [last] : []), error: alts.size || last ? '' : err || 'nothing' }); };
      r.onresult = (e) => {
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const rr = e.results[i];
          if (rr.isFinal) for (let j = 0; j < rr.length; j++) alts.add(rr[j].transcript);
          else last = rr[0].transcript;
        }
        const txt = Array.from(e.results).map((x) => x[0].transcript).join(' ');
        if (opts.onInterim) opts.onInterim(txt);
        if (opts.expected && score(opts.expected, [txt]).ratio >= 1) setTimeout(() => { try { r.stop(); } catch (er) { /* 忽略 */ } }, 300); // 念完整句就提早結束
      };
      r.onerror = (e) => { err = e.error || 'error'; };
      r.onend = end;
      const t = setTimeout(() => { try { r.stop(); } catch (er) { /* 忽略 */ } setTimeout(end, 1200); }, opts.maxMs || 9000);
      cur = r;
      try { r.start(); } catch (e) { err = 'start'; end(); }
    });
  }
  function stop() { if (cur) { try { cur.abort(); } catch (e) { /* 忽略 */ } cur = null; } }

  // ---------- 比對：一個字一個字對，寬鬆一點 ----------
  const NUM = { 0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', 11: 'eleven', 12: 'twelve', 20: 'twenty' };
  const SAME = [['to', 'two', 'too'], ['for', 'four'], ['i', 'eye'], ['see', 'sea'], ['there', 'their', "they're"], ['its', "it's"], ['know', 'no'], ['right', 'write'], ['one', 'won'], ['eight', 'ate'], ['by', 'buy', 'bye'], ['hear', 'here'], ['blue', 'blew'], ['son', 'sun'], ['flower', 'flour'], ['meet', 'meat'], ['a', 'uh', 'the'], ['an', 'and'], ['mum', 'mom', 'mam']];
  const CANON = {};
  SAME.forEach((g) => g.forEach((w) => { CANON[w] = g[0]; }));
  const CONTR = { "i'm": 'i am', "it's": 'it is', "don't": 'do not', "can't": 'can not', cannot: 'can not', "i'll": 'i will', "let's": 'let us', "that's": 'that is', "he's": 'he is', "she's": 'she is', "what's": 'what is', "isn't": 'is not', "doesn't": 'does not', "didn't": 'did not', "you're": 'you are', "we're": 'we are', "they're": 'they are', "i've": 'i have', "there's": 'there is', "aren't": 'are not', "won't": 'will not' };
  // 辨識結果有時候少了撇號（isnt、dont）：沒有歧義的也展開（its、were、ill 是真的字，不展開）
  Object.keys(CONTR).forEach((k) => { const b = k.replace(/'/g, ''); if (!['its', 'were', 'ill', 'lets'].includes(b)) CONTR[b] = CONTR[k]; });
  function words(s) {
    s = String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, ' ');
    return s.split(/\s+/).filter(Boolean).flatMap((w) => (CONTR[w] || NUM[w] || w).split(' ')).map((w) => w.replace(/'/g, ''));
  }
  const canon = (w) => CANON[w] || CANON[w + "'"] || w;
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  const like = (a, b) => { a = canon(a); b = canon(b); if (a === b) return true; const n = Math.max(a.length, b.length); return n >= 4 && lev(a, b) <= (n >= 7 ? 2 : 1) || (a.replace(/s$/, '') === b.replace(/s$/, '') && a.length > 2); };
  // 最長共同子序列：expected 的哪些字有念到
  function align(E, H) {
    const m = E.length, n = H.length, d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) d[i][j] = like(E[i], H[j]) ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
    const ok = new Array(m).fill(false); let i = 0, j = 0;
    while (i < m && j < n) { if (like(E[i], H[j])) { ok[i] = true; i++; j++; } else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++; }
    return ok;
  }
  const SMALL = new Set('a an the to of is are am was in on at it and or do does i my'.split(' '));
  // 回傳 { ratio, pass, words: [{ w, ok }] }：w 是原本句子裡的字（含標點），ratio 是念到的比例
  function score(expected, alts) {
    const toks = String(expected).trim().split(/\s+/);
    const E = [], own = []; // E：比對用的小字；own：屬於哪一個原本的字
    toks.forEach((t, k) => words(t).forEach((w) => { E.push(w); own.push(k); }));
    let best = null;
    (alts.length ? alts : ['']).forEach((a) => {
      const ok = align(E, words(a)), r = ok.filter(Boolean).length / Math.max(1, E.length);
      if (!best || r > best.r) best = { r, ok };
    });
    const per = toks.map((w, k) => ({ w, ok: best.ok.every((v, i) => own[i] !== k || v) }));
    // 過關：整句念到七成以上，而且重要的字（不是 a、the、is 這種小字）幾乎都要念到
    const content = E.map((w, i) => (SMALL.has(w) ? -1 : i)).filter((i) => i >= 0);
    const miss = content.filter((i) => !best.ok[i]).length;
    return { ratio: best.r, words: per, pass: best.r >= 0.7 && miss <= Math.floor(content.length / 6) };
  }

  window.SR = { ok: () => !!Rec, listen, stop, score, words };
})();
