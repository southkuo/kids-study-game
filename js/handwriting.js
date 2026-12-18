/* 英文字母手寫辨識（2026-12-18 起）：Ivan 在 iPad 上一格寫一個字母，寫完由這裡判斷寫得對不對。
   - 不靠 iPad 的「隨手寫」（Scribble），所以 Apple Pencil、YOMIX 之類的藍芽觸控筆、手指都能用。
   - 模型 js/hw-model.json：小型卷積網路，用約 90 種字型和單線字合成的「手寫字母」訓練（訓練程式不在專案裡）。
     有 38 類：大小寫長得一樣的（c/C、o/O、s/S…）合成一類，大小寫改看字寫在四線格的哪裡。
   - 對外：window.HW = { load(), cell(canvas, opts), judge(cell, expected) } */
(function () {
  'use strict';
  let MODEL = null, loading = null;
  const load = () => loading || (loading = fetch('js/hw-model.json').then((r) => r.json()).then((m) => {
    const L = {};
    m.layers.forEach((l) => {
      const bin = atob(l.data), a = new Float32Array(bin.length);
      for (let i = 0; i < bin.length; i++) { const v = bin.charCodeAt(i); a[i] = (v > 127 ? v - 256 : v) * l.scale; }
      L[l.name] = { shape: l.shape, w: a };
    });
    MODEL = { classes: m.classes, L };
    return MODEL;
  }).catch((e) => { loading = null; throw e; }));

  // ---------- 推論（跟 PyTorch 的 Net 一樣：conv-relu-pool ×3 → fc128 → fc38） ----------
  function conv(x, C, H, W, k, b, O) { // 3×3、補邊 1
    const y = new Float32Array(O * H * W);
    for (let o = 0; o < O; o++) {
      const yo = o * H * W;
      for (let i = 0; i < H * W; i++) y[yo + i] = b[o];
      for (let c = 0; c < C; c++) {
        const xc = c * H * W, kb = (o * C + c) * 9;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const kv = k[kb + (dy + 1) * 3 + dx + 1]; if (!kv) continue;
          for (let r = Math.max(0, -dy); r < Math.min(H, H - dy); r++) {
            const yr = yo + r * W, xr = xc + (r + dy) * W + dx;
            for (let q = Math.max(0, -dx); q < Math.min(W, W - dx); q++) y[yr + q] += kv * x[xr + q];
          }
        }
      }
    }
    return y;
  }
  function reluPool(x, C, H, W) { // relu 再 2×2 max pool（無條件捨去，跟 PyTorch 一樣）
    const h = H >> 1, w = W >> 1, y = new Float32Array(C * h * w);
    for (let c = 0; c < C; c++) for (let r = 0; r < h; r++) for (let q = 0; q < w; q++) {
      const b = c * H * W + 2 * r * W + 2 * q;
      y[c * h * w + r * w + q] = Math.max(0, x[b], x[b + 1], x[b + W], x[b + W + 1]);
    }
    return y;
  }
  function dense(x, l, b, relu) {
    const [O, I] = l.shape, y = new Float32Array(O);
    for (let o = 0; o < O; o++) { let s = b.w[o]; const off = o * I; for (let i = 0; i < I; i++) s += l.w[off + i] * x[i]; y[o] = relu ? Math.max(0, s) : s; }
    return y;
  }
  function predict(img) { // img：28×28，0~1
    const L = MODEL.L;
    let x = reluPool(conv(img, 1, 28, 28, L['c1.weight'].w, L['c1.bias'].w, 16), 16, 28, 28);
    x = reluPool(conv(x, 16, 14, 14, L['c2.weight'].w, L['c2.bias'].w, 32), 32, 14, 14);
    x = reluPool(conv(x, 32, 7, 7, L['c3.weight'].w, L['c3.bias'].w, 64), 64, 7, 7);
    x = dense(x, L['f1.weight'], L['f1.bias'], true);
    const z = dense(x, L['f2.weight'], L['f2.bias'], false);
    const mx = Math.max(...z); let s = 0; const p = z.map((v) => { const e = Math.exp(v - mx); s += e; return e; });
    return Array.from(p, (v) => v / s);
  }

  // ---------- 筆畫 → 28×28（跟訓練一樣：外框置中、長邊 20px、線寬約 2.2px，先畫 112×112 再 4×4 平均） ----------
  let work = null;
  function toImage(strokes) {
    const pts = strokes.flat();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    pts.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
    const L = Math.max(x1 - x0, y1 - y0, 1e-3), S = 4, k = 20 * S / L, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    work = work || document.createElement('canvas'); work.width = work.height = 28 * S;
    const g = work.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#000'; g.fillRect(0, 0, 112, 112);
    g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 2.2 * S; g.lineCap = g.lineJoin = 'round';
    const T = ([x, y]) => [(x - cx) * k + 14 * S, (y - cy) * k + 14 * S];
    strokes.forEach((s) => {
      const p = s.map(T);
      if (p.length === 1 || (p.length && s.every((q) => Math.hypot(q[0] - s[0][0], q[1] - s[0][1]) < L * 0.02))) { g.beginPath(); g.arc(p[0][0], p[0][1], 1.1 * S, 0, 7); g.fill(); return; }
      g.beginPath(); g.moveTo(p[0][0], p[0][1]); p.slice(1).forEach(([x, y]) => g.lineTo(x, y)); g.stroke();
    });
    const d = g.getImageData(0, 0, 112, 112).data, img = new Float32Array(784);
    for (let r = 0; r < 28; r++) for (let q = 0; q < 28; q++) {
      let s = 0;
      for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) s += d[((r * 4 + a) * 112 + q * 4 + b) * 4];
      img[r * 28 + q] = s / 16 / 255;
    }
    return img;
  }

  // ---------- 一格：畫布＋四線格＋收筆畫 ----------
  // 四線格（由上到下）：頂線 0、虛線（小寫字母的頂）1、紅色基線 2、底線 3，單位 u = 格子高度 / 3.6
  function cell(cv, opts) {
    opts = opts || {};
    const st = { cv, strokes: [], cur: null, pen: false, onChange: opts.onChange || (() => {}) };
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const size = () => { const r = cv.getBoundingClientRect(); st.w = r.width; st.h = r.height; cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); draw(); };
    const lineY = (i) => st.h * (0.3 + i) / 3.6;
    function draw() {
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, st.w, st.h);
      [0, 1, 2, 3].forEach((i) => {
        g.beginPath(); g.setLineDash(i === 1 ? [5, 5] : []);
        g.strokeStyle = i === 2 ? '#e57373' : '#90a4ae'; g.lineWidth = i === 2 ? 1.6 : 1;
        g.moveTo(0, lineY(i)); g.lineTo(st.w, lineY(i)); g.stroke();
      });
      g.setLineDash([]);
      if (st.ghost) { // 提示：淡淡的字
        g.fillStyle = 'rgba(25,118,210,.22)'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
        g.font = `${lineY(2) - lineY(0) + 4}px "Andika","Comic Sans MS","Chalkboard SE",sans-serif`; g.fillText(st.ghost, st.w / 2, lineY(2));
      }
      g.strokeStyle = st.color || '#1a237e'; g.lineWidth = Math.max(3, st.h / 32); g.lineCap = g.lineJoin = 'round';
      st.strokes.forEach((s) => {
        g.beginPath(); g.moveTo(s[0][0], s[0][1]);
        if (s.length === 1) g.lineTo(s[0][0] + 0.1, s[0][1]); else s.slice(1).forEach(([x, y]) => g.lineTo(x, y));
        g.stroke();
      });
    }
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'pen') HW.penSeen = true;
      if (e.pointerType === 'touch' && HW.penSeen && e.width > 30) return; // 用筆寫的時候，忽略手掌
      e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) { /* 忽略 */ }
      st.cur = [pos(e)]; st.strokes.push(st.cur); st.id = e.pointerId; st.color = ''; draw();
    });
    cv.addEventListener('pointermove', (e) => {
      if (!st.cur || e.pointerId !== st.id) return; e.preventDefault();
      const ce = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      (ce.length ? ce : [e]).forEach((c) => st.cur.push(pos(c)));
      draw();
    });
    const up = (e) => { if (!st.cur || e.pointerId !== st.id) return; st.cur = null; st.onChange(st); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    st.clear = () => { st.strokes = []; st.cur = null; st.color = ''; draw(); st.onChange(st); };
    st.undo = () => { st.strokes.pop(); draw(); st.onChange(st); };
    st.mark = (color) => { st.color = color; draw(); };
    st.hint = (ch) => { st.ghost = ch; draw(); };
    st.size = size; st.lineY = lineY;
    size();
    return st;
  }

  // 大小寫一樣的字母，靠字的頂端在四線格的位置分大小寫（小寫的頂端在虛線附近）
  const BY_POS = 'cosuvwxzpym';
  function judge(c, expected) {
    if (!c.strokes.length) return { ok: false, empty: true };
    const pts = c.strokes.flat();
    const ys = pts.map((p) => p[1]), top = Math.min(...ys), bot = Math.max(...ys);
    const u = c.lineY(1) - c.lineY(0), t = (top - c.lineY(0)) / u; // 頂線 0、虛線 1
    const p = predict(toImage(c.strokes)), cls = MODEL.classes;
    const k = cls.findIndex((x) => x.includes(expected));
    const order = p.map((v, i) => i).sort((a, b) => p[b] - p[a]);
    let ok = (order.slice(0, 2).includes(k) && p[k] >= 0.1) || p[k] >= 0.3;
    let why = ok ? '' : 'shape';
    const low = expected.toLowerCase();
    if (ok && BY_POS.includes(low) && bot - top > u * 0.5) {
      if (expected === low && t < 0.45) { ok = false; why = 'small'; } // 小寫寫成大寫
      else if (expected !== low && t > 0.6) { ok = false; why = 'big'; } // 大寫寫太小
    }
    return { ok, why, guess: cls[order[0]], p: p[k], top: t };
  }

  const HW = window.HW = { load, cell, judge, toImage, predict: (img) => predict(img), penSeen: false };
})();
