/* 美術風格：桃太郎（家長指定，2026-12-17 起）
   想換回原本的「Ivan勇士」：把下面的 DEFAULT_STYLE 改成 'classic'（家長設定裡也可以自己切換，只影響那台 iPad）。
   桃太郎風格：每場戰鬥桃太郎帶一位夥伴（黑牙、赤羽、金丸）。小招式由夥伴出，3 連擊的必殺技是桃太郎的「斬鬼刀法」。 */
(function () {
  'use strict';
  window.DEFAULT_STYLE = 'momotaro';
  // 角色圖：家長在 Google Drive「桃太郎」資料夾提供的插畫（縮小後放在 images/momotaro/）。
  // 改成 false 就換回下面手繪的 SVG（兩種都保留）。
  const USE_IMAGES = true;
  const img = (id, cls) => `<img class="${cls} char-img" src="images/momotaro/${id}.webp" alt="" draggable="false">`;

  const peach = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -6 Q6.5 -4.5 6.2 1.2 Q5.6 6.4 0 6.6 Q-5.6 6.4 -6.2 1.2 Q-6.5 -4.5 0 -6 Z" fill="#ffab91" stroke="#e57373" stroke-width="1"/>`
    + '<path d="M0 -6 Q-2.4 0 0 6.4" stroke="#f06292" stroke-width="1" fill="none"/><path d="M0 -6 Q4.5 -10.5 8.5 -8 Q4.5 -4.8 0 -6 Z" fill="#66bb6a" stroke="#2e7d32" stroke-width=".7"/>'
    + '<ellipse cx="-2.6" cy="-1.6" rx="1.5" ry="2.4" fill="#fff" opacity=".55"/></g>';

  // 桃太郎：綁白色頭巾（額頭有桃子）、粉紅色陣羽織、藍色袴、手拿斬鬼刀、腰上掛著吉備糰子袋
  const HERO = '<svg class="hero-svg" viewBox="0 0 100 100" aria-hidden="true">'
    + '<path d="M32 29 Q20 24 12 31 Q19 30 22 35 Q26 30 33 33 Z" fill="#fff" stroke="#b0bec5" stroke-width="1.2" stroke-linejoin="round"/>'
    + '<path d="M33 72 L29 91 L48 91 L50 79 L52 91 L71 91 L67 72 Z" fill="#3949ab" stroke="#1a237e" stroke-width="1.6" stroke-linejoin="round"/>'
    + '<path d="M40 76 L37 89 M61 76 L64 89" stroke="#283593" stroke-width="1.3"/>'
    + '<ellipse cx="38.5" cy="92.5" rx="8" ry="3" fill="#6d4c41"/><ellipse cx="61.5" cy="92.5" rx="8" ry="3" fill="#6d4c41"/>'
    + '<path d="M31 55 Q50 47 69 55 L71 76 Q50 80 29 76 Z" fill="#f48fb1" stroke="#ad1457" stroke-width="1.6" stroke-linejoin="round"/>'
    + '<path d="M42 51 L50 67 L58 51 Z" fill="#fff" stroke="#b0bec5" stroke-width="1.2" stroke-linejoin="round"/>'
    + '<path d="M40.5 51.5 L50 69 L59.5 51.5" fill="none" stroke="#ad1457" stroke-width="2.6" stroke-linejoin="round"/>'
    + '<rect x="30" y="68" width="40" height="6" rx="2" fill="#1a237e"/><path d="M47 68 L53 74 M53 68 L47 74" stroke="#ffca28" stroke-width="1.6"/>'
    + peach(39, 61, 0.62) + peach(61, 61, 0.62)
    + '<path d="M28 73 Q24 80 28 85 Q33 88 37 84 Q39 79 35 74 Z" fill="#d7ccc8" stroke="#795548" stroke-width="1.3" stroke-linejoin="round"/><path d="M29 76 Q32 78 35 76" stroke="#795548" stroke-width="1.2" fill="none"/>'
    + '<circle cx="30" cy="81" r="1.6" fill="#fff59d"/><circle cx="34" cy="82" r="1.6" fill="#fff59d"/>'
    + '<path d="M33 56 Q23 59 22 70 L30 72 Q31 64 36 61 Z" fill="#f48fb1" stroke="#ad1457" stroke-width="1.5" stroke-linejoin="round"/><circle cx="26" cy="72" r="4.2" fill="#ffdcc0" stroke="#e0a982" stroke-width="1"/>'
    + '<g class="katana"><path d="M74.5 61 L91.5 20.5 Q93.6 18.4 94.2 21.4 L77.8 62.2 Z" fill="#eceff1" stroke="#78909c" stroke-width="1.2" stroke-linejoin="round"/>'
    + '<path d="M77 59 L92.6 22" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".9"/>'
    + '<ellipse cx="76.2" cy="62.6" rx="5.2" ry="2.2" transform="rotate(-67 76.2 62.6)" fill="#ffca28" stroke="#c77800" stroke-width="1"/>'
    + '<path d="M75.4 64.4 L72.4 72.6" stroke="#263238" stroke-width="4.6" stroke-linecap="round"/><path d="M75 66 L73.6 66.8 M74.2 68.4 L72.8 69.2 M73.4 70.8 L72.2 71.4" stroke="#90a4ae" stroke-width="1"/></g>'
    + '<path d="M67 56 Q77 56 79 64 L72 70 Q69 64 64 62 Z" fill="#f48fb1" stroke="#ad1457" stroke-width="1.5" stroke-linejoin="round"/><circle cx="74.6" cy="67" r="4.2" fill="#ffdcc0" stroke="#e0a982" stroke-width="1"/>'
    + '<circle cx="50" cy="36" r="18.5" fill="#ffdcc0" stroke="#e0a982" stroke-width="1"/>'
    + '<path d="M31.5 35 Q31 15.5 50 15.5 Q69 15.5 68.5 35 Q66 28 60 27.5 L50 30 L40 27.5 Q34 28 31.5 35 Z" fill="#2b1d14"/>'
    + '<ellipse cx="50" cy="12" rx="6.5" ry="5.5" fill="#2b1d14"/><rect x="46" y="15" width="8" height="3.2" rx="1.2" fill="#e53935"/>'
    + '<path d="M31.4 27.6 Q50 21.5 68.6 27.6 L68.8 32.6 Q50 26.6 31.2 32.6 Z" fill="#fff" stroke="#b0bec5" stroke-width="1.2" stroke-linejoin="round"/>'
    + peach(50, 26.4, 0.55)
    + '<path d="M39 37 L46 38.5 M61 37 L54 38.5" stroke="#2b1d14" stroke-width="2.2" stroke-linecap="round"/>'
    + '<ellipse cx="43.5" cy="42" rx="3" ry="3.7" fill="#2b1d0e"/><ellipse cx="56.5" cy="42" rx="3" ry="3.7" fill="#2b1d0e"/>'
    + '<circle cx="44.5" cy="40.7" r="1.1" fill="#fff"/><circle cx="57.5" cy="40.7" r="1.1" fill="#fff"/>'
    + '<ellipse cx="37.5" cy="47.5" rx="3.4" ry="2.1" fill="#ff8a80" opacity=".6"/><ellipse cx="62.5" cy="47.5" rx="3.4" ry="2.1" fill="#ff8a80" opacity=".6"/>'
    + '<path d="M45.5 48 Q50 52.6 54.5 48" fill="#fff" stroke="#8a3b1f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
    + '</svg>';

  // ---------- 三位夥伴（都面向右邊的敵人） ----------
  const ALLY_ART = {
    // 黑牙：黑色的犬，紅色領巾，露出強壯的牙齒，鼻子很靈
    kuroga: '<svg class="ally-svg" viewBox="0 0 100 100" aria-hidden="true">'
      + '<path class="tailw" d="M26 60 Q10 56 12 42 Q14 32 22 34 Q16 40 20 48 Q24 54 30 54 Z" fill="#263238" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<g fill="#263238" stroke="#000" stroke-width="1.5"><rect x="28" y="66" width="8" height="22" rx="3.5"/><rect x="40" y="68" width="8" height="21" rx="3.5"/><rect x="56" y="68" width="8" height="21" rx="3.5"/><rect x="66" y="66" width="8" height="22" rx="3.5"/></g>'
      + '<g fill="#455a64"><ellipse cx="32" cy="88" rx="5.5" ry="2.6"/><ellipse cx="44" cy="89" rx="5.5" ry="2.6"/><ellipse cx="60" cy="89" rx="5.5" ry="2.6"/><ellipse cx="70" cy="88" rx="5.5" ry="2.6"/></g>'
      + '<ellipse cx="50" cy="62" rx="27" ry="14" fill="#37474f" stroke="#000" stroke-width="1.8"/>'
      + '<path d="M30 56 Q46 50 64 55" stroke="#607d8b" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/>'
      + '<path d="M58 30 L60 12 L70 26 Z" fill="#263238" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/><path d="M61 25 L61.6 17 L66 24 Z" fill="#ef9a9a"/>'
      + '<path d="M74 28 L82 12 L84 30 Z" fill="#263238" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<path d="M56 34 Q60 24 74 25 Q86 27 88 38 L98 44 Q100 52 94 54 L82 56 Q78 62 70 62 Q56 60 55 48 Z" fill="#37474f" stroke="#000" stroke-width="1.8" stroke-linejoin="round"/>'
      + '<path d="M82 42 L97 45 Q98.6 51 94 52.4 L82 53 Z" fill="#546e7a"/>'
      + '<ellipse cx="96.6" cy="45.6" rx="3.6" ry="2.8" fill="#111"/><circle cx="95.6" cy="44.6" r=".9" fill="#fff"/>'
      + '<path d="M83 53 Q89 58 95 53" fill="#b71c1c" stroke="#000" stroke-width="1.2"/><path d="M85 53.4 L86.4 57.6 L88 53.6 M90.4 53.6 L92 57.2 L93.2 53.2" fill="#fff" stroke="#9e9e9e" stroke-width=".5"/>'
      + '<path d="M70 38 Q75 34 80 38" stroke="#000" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
      + '<ellipse cx="75" cy="41.5" rx="3.6" ry="3.2" fill="#ffb300" stroke="#000" stroke-width="1.2"/><circle cx="76" cy="41.5" r="1.7" fill="#111"/><circle cx="74.4" cy="40.4" r=".8" fill="#fff"/>'
      + '<path d="M56 56 Q66 66 80 58 L77 63 Q66 70 57 61 Z" fill="#e53935" stroke="#8e0000" stroke-width="1.2" stroke-linejoin="round"/>'
      + '<path d="M60 62 L56 74 L64 68 Z" fill="#e53935" stroke="#8e0000" stroke-width="1.2" stroke-linejoin="round"/>' + peach(66, 64, 0.42)
      + '<g class="sniff" stroke="#b0bec5" stroke-width="1.4" fill="none" stroke-linecap="round"><path d="M101 38 Q104 41 101 44"/><path d="M104 35 Q108 41 104 47"/></g>'
      + '</svg>',
    // 赤羽：鳳凰一族的紅色大鳥，金色頭冠，尾羽末端是火焰
    akaba: '<svg class="ally-svg" viewBox="0 0 100 100" aria-hidden="true">'
      + '<g class="ftail"><path d="M40 64 Q22 72 6 92 Q20 84 30 84 Q22 90 18 98 Q34 86 46 72 Z" fill="#c62828" stroke="#7f0000" stroke-width="1.4" stroke-linejoin="round"/>'
      + '<path d="M38 62 Q18 62 2 74 Q18 72 26 76 Q34 72 44 68 Z" fill="#e53935" stroke="#7f0000" stroke-width="1.4" stroke-linejoin="round"/>'
      + '<path class="flame" d="M6 92 Q0 88 3 82 Q6 86 9 85 Q10 90 6 92 Z M18 98 Q13 96 14 90 Q17 93 20 92 Q21 96 18 98 Z M2 74 Q-3 70 1 65 Q3 70 6 70 Q6 74 2 74 Z" fill="#ffb300"/></g>'
      + '<g stroke="#ffb300" stroke-width="2.4" stroke-linecap="round"><path d="M50 74 L46 88 L42 90 M46 88 L49 91"/><path d="M58 74 L58 88 L54 91 M58 88 L61 91"/></g>'
      + '<ellipse cx="54" cy="60" rx="20" ry="15" fill="#e53935" stroke="#7f0000" stroke-width="1.8"/>'
      + '<path d="M62 62 Q66 70 58 74 Q52 70 56 62 Z" fill="#ffca28" opacity=".85"/>'
      + '<g class="awing"><path d="M48 54 Q30 30 12 26 Q22 34 22 38 Q12 36 8 40 Q20 44 22 48 Q14 50 12 54 Q30 56 48 62 Z" fill="#c62828" stroke="#7f0000" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<path d="M22 38 L40 52 M22 48 L40 56" stroke="#ff8a65" stroke-width="1.6" fill="none"/><path d="M12 26 Q16 30 22 38 M8 40 Q16 42 22 48" stroke="#ffb300" stroke-width="2" fill="none" stroke-linecap="round"/></g>'
      + '<path d="M66 52 Q64 40 72 34 Q82 30 86 38 Q88 46 78 52 Q74 58 66 58 Z" fill="#e53935" stroke="#7f0000" stroke-width="1.8" stroke-linejoin="round"/>'
      + '<g fill="#ffca28" stroke="#c77800" stroke-width="1" stroke-linejoin="round"><path d="M74 33 Q70 20 62 16 Q70 24 70 33 Z"/><path d="M78 32 Q78 18 72 10 Q76 22 75 32 Z"/><path d="M82 34 Q86 22 84 14 Q81 24 79 33 Z"/></g>'
      + '<circle cx="62" cy="16" r="2.4" fill="#ffca28"/><circle cx="72" cy="10" r="2.4" fill="#ffca28"/><circle cx="84" cy="14" r="2.4" fill="#ffca28"/>'
      + '<path d="M85 38 L97 41 L86 45 Z" fill="#ffb300" stroke="#c77800" stroke-width="1.2" stroke-linejoin="round"/>'
      + '<circle cx="79" cy="39" r="4" fill="#ffeb3b" stroke="#7f0000" stroke-width="1.2"/><circle cx="80" cy="39" r="2" fill="#111"/><circle cx="79.2" cy="38" r=".8" fill="#fff"/>'
      + '<path d="M74 34.5 L83 36" stroke="#7f0000" stroke-width="1.8" stroke-linecap="round"/>'
      + '<g class="ember" fill="#ffb300"><circle cx="20" cy="18" r="1.6"/><circle cx="34" cy="10" r="1.2"/><circle cx="92" cy="24" r="1.3"/></g>'
      + '</svg>',
    // 金丸：金色的猴子，拿著棍棒，脖子綁紅巾，尾巴捲起來
    kinmaru: '<svg class="ally-svg" viewBox="0 0 100 100" aria-hidden="true">'
      + '<path class="tailw" d="M34 74 Q14 78 12 62 Q11 50 22 50 Q30 52 26 60 Q22 58 20 62 Q20 70 32 68 Z" fill="#f9a825" stroke="#8d5a00" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<g class="staff"><path d="M18 92 L90 20" stroke="#6d4c41" stroke-width="5.4" stroke-linecap="round"/><path d="M19 91 L89 21" stroke="#a1887f" stroke-width="1.6" stroke-linecap="round"/>'
      + '<path d="M16.4 93.6 L22.6 87.4 M85.4 24.6 L91.6 18.4" stroke="#ffca28" stroke-width="6.4" stroke-linecap="round"/></g>'
      + '<g fill="#f9a825" stroke="#8d5a00" stroke-width="1.6" stroke-linejoin="round"><path d="M40 78 Q34 86 32 92 L42 92 Q44 86 48 80 Z"/><path d="M58 78 Q64 86 64 92 L74 92 Q72 84 66 76 Z"/></g>'
      + '<ellipse cx="53" cy="66" rx="17" ry="15" fill="#f9a825" stroke="#8d5a00" stroke-width="1.8"/>'
      + '<ellipse cx="55" cy="69" rx="9" ry="9" fill="#ffe0b2"/>'
      + '<path d="M44 58 Q36 64 38 72 Q42 74 46 70 Z" fill="#f9a825" stroke="#8d5a00" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<path d="M64 58 Q72 56 74 50" stroke="#f9a825" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="73" cy="49" r="4.4" fill="#ffe0b2" stroke="#8d5a00" stroke-width="1.2"/>'
      + '<path d="M40 52 Q54 60 68 52 L66 58 Q54 64 42 58 Z" fill="#e53935" stroke="#8e0000" stroke-width="1.2" stroke-linejoin="round"/><path d="M44 56 L38 66 L46 62 Z" fill="#e53935" stroke="#8e0000" stroke-width="1.2" stroke-linejoin="round"/>'
      + '<circle cx="36" cy="36" r="7" fill="#f9a825" stroke="#8d5a00" stroke-width="1.6"/><circle cx="36" cy="36" r="3.6" fill="#ffcc80"/>'
      + '<circle cx="72" cy="36" r="7" fill="#f9a825" stroke="#8d5a00" stroke-width="1.6"/><circle cx="72" cy="36" r="3.6" fill="#ffcc80"/>'
      + '<circle cx="54" cy="36" r="17" fill="#f9a825" stroke="#8d5a00" stroke-width="1.8"/>'
      + '<path d="M54 26 Q42 24 41 36 Q40 48 54 50 Q68 48 67 36 Q66 24 54 26 Z" fill="#ffe0b2"/>'
      + '<path d="M44 21 Q50 14 54 22 Q58 14 64 21" stroke="#8d5a00" stroke-width="1.6" fill="#f9a825" stroke-linejoin="round"/>'
      + '<ellipse cx="48.5" cy="35" rx="3.2" ry="3.8" fill="#2b1d0e"/><ellipse cx="59.5" cy="35" rx="3.2" ry="3.8" fill="#2b1d0e"/>'
      + '<circle cx="49.6" cy="33.6" r="1.2" fill="#fff"/><circle cx="60.6" cy="33.6" r="1.2" fill="#fff"/>'
      + '<path d="M51 42 L53 42.4 M55 42.4 L57 42" stroke="#8d5a00" stroke-width="1.4" stroke-linecap="round"/>'
      + '<path d="M47 45 Q54 51 61 45" fill="#fff" stroke="#8d5a00" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<circle class="moon" cx="86" cy="8" r="5" fill="#fff59d" opacity=".9"/>'
      + '</svg>',
  };
  const ALLIES = {
    kuroga: { id: 'kuroga', name: '黑牙', moves: [['鋼牙猛咬', '🦷'], ['靈鼻追蹤', '👃'], ['化身黑影狼王', '🐺', 'wolf']] },
    akaba: { id: 'akaba', name: '赤羽', moves: [['赤羽飛刃', '🪶'], ['火羽連射', '🔥'], ['化身火鳳凰', '🔥', 'blaze']] },
    kinmaru: { id: 'kinmaru', name: '金丸', moves: [['旋風棍', '🌀'], ['猿飛連擊', '💫'], ['月圓狂暴・巨猿拳', '🌕', 'giant']] },
  };
  Object.keys(ALLIES).forEach((k) => { ALLIES[k].icon = USE_IMAGES ? img(k, 'ally-svg') : ALLY_ART[k]; });

  // 斬鬼刀法：桃太郎的必殺技（3 連擊時出招）。第 3 個欄位對應大招插畫 images/momotaro/moves/momotaro-○○.webp
  const SPECIALS = [['斬鬼刀法・桃花一閃', '🌸', 'sakura'], ['斬鬼刀法・旭日破鬼斬', '☀️', 'sun'], ['斬鬼刀法・百鬼斬滅', '⚔️', 'hundred']];

  // 大招插畫（家長提供）：夥伴變身和斬鬼刀法出招時，從左邊衝出來的大圖。
  // 檔名是「角色-招式」，例如 akaba-blaze ＝ 赤羽化身火鳳凰。沒有圖的招式就只放原本的動畫。
  const CUTINS = new Set(['kuroga-wolf', 'akaba-blaze', 'kinmaru-giant', 'momotaro-sakura', 'momotaro-sun', 'momotaro-hundred']);
  const cutin = (who, kind) => (USE_IMAGES && kind && CUTINS.has(`${who}-${kind}`)
    ? `<img class="cutin-img" src="images/momotaro/moves/${who}-${kind}.webp" alt="" draggable="false">` : '');

  // ---------- 日本妖怪（敵人） ----------
  // 手繪 SVG 版（USE_IMAGES 改成 false 時使用）；插畫版在 images/momotaro/yokai/
  const FOE_SVG = {
    // 黑鎧巨鬼：紅皮膚、穿黑色鎧甲、扛著狼牙棒的巨鬼
    'black-oni': '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<g fill="#c62828" stroke="#4a0000" stroke-width="1.6"><rect x="38" y="76" width="11" height="16" rx="4"/><rect x="56" y="76" width="11" height="16" rx="4"/></g>'
      + '<g fill="#212121" stroke="#000" stroke-width="1.4"><path d="M35 88 L51 88 L52 96 L34 96 Z"/><path d="M54 88 L70 88 L71 96 L53 96 Z"/></g>'
      + '<path d="M30 44 Q52 36 74 44 L76 80 Q52 86 28 80 Z" fill="#263238" stroke="#000" stroke-width="2" stroke-linejoin="round"/>'
      + '<g stroke="#ffca28" stroke-width="1.6" fill="none"><path d="M33 52 Q52 46 71 52"/><path d="M32 60 Q52 54 72 60"/><path d="M32 68 Q52 62 72 68"/></g>'
      + '<g fill="#ffca28"><circle cx="40" cy="57" r="1.1"/><circle cx="52" cy="55" r="1.1"/><circle cx="64" cy="57" r="1.1"/><circle cx="40" cy="65" r="1.1"/><circle cx="52" cy="63" r="1.1"/><circle cx="64" cy="65" r="1.1"/></g>'
      + '<path d="M30 74 L74 74 L76 84 L28 84 Z" fill="#37474f" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/><path d="M40 74 L39 84 M52 74 L52 84 M64 74 L65 84" stroke="#000" stroke-width="1.2"/>'
      + '<path d="M22 40 Q30 34 38 40 L36 52 Q26 54 22 48 Z" fill="#212121" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/><path d="M24 44 L36 44 M23 48 L35 49" stroke="#ffca28" stroke-width="1.2"/>'
      + '<path d="M82 40 Q74 34 66 40 L68 52 Q78 54 82 48 Z" fill="#212121" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/><path d="M80 44 L68 44 M81 48 L69 49" stroke="#ffca28" stroke-width="1.2"/>'
      + '<path d="M25 50 Q20 60 24 68" stroke="#c62828" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="24" cy="69" r="5.4" fill="#c62828" stroke="#4a0000" stroke-width="1.4"/>'
      + '<g class="club"><path d="M76 66 L92 10" stroke="#5d4037" stroke-width="4" stroke-linecap="round"/><path d="M84 38 L94 4 Q98 2 99 8 L90 42 Q86 44 84 38 Z" fill="#424242" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<g fill="#cfd8dc" stroke="#546e7a" stroke-width=".8"><path d="M85 34 L80 33 L86 30 Z"/><path d="M87 26 L82 25 L88 22 Z"/><path d="M89 18 L84 17 L90 14 Z"/><path d="M91 10 L86 9 L92 6 Z"/><path d="M92 33 L97 34 L91 37 Z"/><path d="M94 25 L99 26 L93 29 Z"/><path d="M96 17 L100 18 L95 21 Z"/></g>'
      + '<path d="M80 50 Q84 58 78 66" stroke="#c62828" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="77" cy="66" r="5.4" fill="#c62828" stroke="#4a0000" stroke-width="1.4"/></g>'
      + '<path d="M36 26 Q34 10 52 8 Q70 10 68 26 L70 40 Q52 48 34 40 Z" fill="#eceff1" stroke="#90a4ae" stroke-width="1.4" stroke-linejoin="round"/>'
      + '<ellipse cx="52" cy="28" rx="15" ry="15" fill="#e53935" stroke="#4a0000" stroke-width="2"/>'
      + '<path d="M40 16 Q34 6 38 -2 Q42 8 46 13 Z M64 16 Q70 6 66 -2 Q62 8 58 13 Z" fill="#fff8e1" stroke="#8d6e63" stroke-width="1.3" stroke-linejoin="round"/>'
      + '<path d="M38 18 Q52 10 66 18 Q60 15 52 15 Q44 15 38 18 Z" fill="#eceff1"/>'
      + '<path d="M42 23 L49 26 M62 23 L55 26" stroke="#212121" stroke-width="2.6" stroke-linecap="round"/>'
      + '<ellipse cx="46" cy="29" rx="3.4" ry="3" fill="#fff59d" stroke="#212121" stroke-width="1.2"/><ellipse cx="58" cy="29" rx="3.4" ry="3" fill="#fff59d" stroke="#212121" stroke-width="1.2"/>'
      + '<circle class="glow" cx="46" cy="29" r="1.5" fill="#212121"/><circle class="glow" cx="58" cy="29" r="1.5" fill="#212121"/>'
      + '<path d="M49 33 Q52 31 55 33 Q52 36 49 33 Z" fill="#b71c1c"/>'
      + '<path d="M43 37 Q52 44 61 37 Q52 40 43 37 Z" fill="#4a0000"/><path d="M45 37.6 L46.5 33 L48 38.4 M56 38.4 L57.5 33 L59 37.6" fill="#fff" stroke="#9e9e9e" stroke-width=".6" stroke-linejoin="round"/>'
      + '</svg>',
    // 雪女：白色和服、長長的黑髮、身邊飄著冰晶，呼出冷冷的雪氣
    'yuki-onna': '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<path class="mist" d="M20 92 Q34 84 50 90 Q66 84 82 92 Q66 98 50 95 Q34 98 20 92 Z" fill="#e3f2fd" opacity=".85"/>'
      + '<path d="M34 34 Q26 58 26 92 L44 88 L42 40 Z M66 34 Q74 58 74 92 L56 88 L58 40 Z" fill="#1a1a2e" stroke="#000" stroke-width="1.2" stroke-linejoin="round"/>'
      + '<path d="M38 46 Q50 40 62 46 L68 90 Q50 95 32 90 Z" fill="#fafafa" stroke="#90caf9" stroke-width="1.8" stroke-linejoin="round"/>'
      + '<path d="M44 44 L50 60 L56 44" fill="none" stroke="#90caf9" stroke-width="1.6"/><path d="M46 44 L50 56 L54 44 Z" fill="#e3f2fd"/>'
      + '<rect x="37" y="60" width="26" height="7" rx="2" fill="#4fc3f7" stroke="#0277bd" stroke-width="1.2"/><path d="M50 60 L50 67" stroke="#fff" stroke-width="1.4"/>'
      + '<g stroke="#bbdefb" stroke-width="1.2" fill="none"><path d="M40 76 L44 74 L48 76 L44 78 Z"/><path d="M54 82 L58 80 L62 82 L58 84 Z"/><path d="M42 86 L46 84 L50 86"/></g>'
      + '<path d="M38 48 Q26 56 22 64 Q26 68 30 64 Q34 58 40 56 Z" fill="#fafafa" stroke="#90caf9" stroke-width="1.6" stroke-linejoin="round"/><circle cx="24" cy="65" r="3.4" fill="#eef6ff" stroke="#90caf9" stroke-width="1"/>'
      + '<path d="M62 48 Q72 52 74 60 Q70 64 66 60 Q64 56 60 56 Z" fill="#fafafa" stroke="#90caf9" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<ellipse cx="50" cy="30" rx="13" ry="14.5" fill="#eef6ff" stroke="#90a4ae" stroke-width="1.4"/>'
      + '<path d="M36 34 Q34 14 50 13 Q66 14 64 34 Q62 24 56 21 Q50 26 44 21 Q38 24 36 34 Z" fill="#1a1a2e"/>'
      + '<path d="M44 14 Q46 8 52 9" stroke="#90caf9" stroke-width="1.4" fill="none"/><circle cx="58" cy="15" r="2.6" fill="#b3e5fc" stroke="#0288d1" stroke-width=".8"/>'
      + '<path d="M42 30 Q45 28.6 48 30 M52 30 Q55 28.6 58 30" stroke="#1a1a2e" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
      + '<circle class="glow" cx="45" cy="32" r="1.4" fill="#4fc3f7"/><circle class="glow" cx="55" cy="32" r="1.4" fill="#4fc3f7"/>'
      + '<path d="M47.6 38.6 Q50 40 52.4 38.6" stroke="#4fc3f7" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
      + '<g class="breath"><path d="M30 38 Q22 36 14 40 Q20 42 16 46 Q24 44 30 42" fill="#e1f5fe" opacity=".85"/></g>'
      + '<g class="glow" fill="#e1f5fe" stroke="#4fc3f7" stroke-width="1"><path d="M14 22 L14 30 M10 26 L18 26 M11 23 L17 29 M17 23 L11 29"/><path d="M82 30 L82 38 M78 34 L86 34 M79 31 L85 37 M85 31 L79 37"/><path d="M86 62 L86 68 M83 65 L89 65"/></g>'
      + '<path class="glow" d="M74 52 L80 46 L86 52 L80 58 Z" fill="#b3e5fc" stroke="#0288d1" stroke-width="1.2" opacity=".9"/>'
      + '</svg>',
    // 青面獠牙鬼：藍色皮膚、一根大角、兩根長獠牙、穿虎皮短褲，身邊有藍色鬼火
    'blue-oni': '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<g fill="#1e88e5" stroke="#0d47a1" stroke-width="1.6"><rect x="38" y="74" width="10" height="18" rx="4"/><rect x="56" y="74" width="10" height="18" rx="4"/></g>'
      + '<g fill="#1e88e5" stroke="#0d47a1" stroke-width="1.4"><ellipse cx="42" cy="93" rx="8" ry="3.4"/><ellipse cx="62" cy="93" rx="8" ry="3.4"/></g>'
      + '<path d="M32 46 Q52 38 72 46 L72 72 Q52 76 32 72 Z" fill="#1e88e5" stroke="#0d47a1" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="M42 54 Q52 58 62 54 M44 62 Q52 65 60 62" stroke="#1565c0" stroke-width="1.6" fill="none"/>'
      + '<path d="M32 68 L72 68 L74 80 Q52 84 30 80 Z" fill="#ffca28" stroke="#8d5a00" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<g fill="#3e2723"><path d="M36 70 Q38 75 35 79 L38 79 Q41 74 39 70 Z"/><path d="M48 70 Q50 76 47 81 L50 81 Q53 75 51 70 Z"/><path d="M60 70 Q62 76 59 81 L62 81 Q65 75 63 70 Z"/><path d="M69 70 Q70 74 68 78 L71 78 Q73 73 72 70 Z"/></g>'
      + '<path d="M32 50 Q22 56 20 66" stroke="#1e88e5" stroke-width="9" fill="none" stroke-linecap="round"/><g fill="#fff" stroke="#90a4ae" stroke-width=".8"><path d="M15 68 L13 74 L17 71 Z"/><path d="M19 70 L18 76 L21 72 Z"/><path d="M23 69 L24 75 L25 70 Z"/></g><circle cx="20" cy="67" r="5" fill="#1e88e5" stroke="#0d47a1" stroke-width="1.4"/>'
      + '<path d="M72 50 Q82 50 86 42" stroke="#1e88e5" stroke-width="9" fill="none" stroke-linecap="round"/><g fill="#fff" stroke="#90a4ae" stroke-width=".8"><path d="M85 35 L83 29 L88 33 Z"/><path d="M89 37 L91 31 L92 37 Z"/></g><circle cx="87" cy="40" r="5" fill="#1e88e5" stroke="#0d47a1" stroke-width="1.4"/>'
      + '<path d="M34 30 Q30 12 52 10 Q74 12 70 30 Q76 34 72 42 Q64 36 62 40 L42 40 Q40 36 32 42 Q28 34 34 30 Z" fill="#212121" stroke="#000" stroke-width="1.2" stroke-linejoin="round"/>'
      + '<ellipse cx="52" cy="29" rx="15" ry="14.5" fill="#42a5f5" stroke="#0d47a1" stroke-width="2"/>'
      + '<path d="M48 16 Q50 2 56 -2 Q56 8 56 16 Z" fill="#fff8e1" stroke="#8d6e63" stroke-width="1.3" stroke-linejoin="round"/>'
      + '<path d="M41 24 L48 27 M63 24 L56 27" stroke="#0d1b3e" stroke-width="2.8" stroke-linecap="round"/>'
      + '<ellipse cx="45.5" cy="30" rx="3.6" ry="3.2" fill="#fff176" stroke="#0d1b3e" stroke-width="1.2"/><ellipse cx="58.5" cy="30" rx="3.6" ry="3.2" fill="#fff176" stroke="#0d1b3e" stroke-width="1.2"/>'
      + '<circle cx="45.5" cy="30.4" r="1.6" fill="#b71c1c"/><circle cx="58.5" cy="30.4" r="1.6" fill="#b71c1c"/>'
      + '<ellipse cx="52" cy="34.5" rx="2.6" ry="1.8" fill="#1565c0"/>'
      + '<path d="M42 38 Q52 45 62 38 Q52 41 42 38 Z" fill="#0d1b3e"/>'
      + '<path d="M44 38.6 Q42 32 44 28 Q45.6 34 47 39 Z M60 38.6 Q62 32 60 28 Q58.4 34 57 39 Z" fill="#fff" stroke="#90a4ae" stroke-width=".8" stroke-linejoin="round"/>'
      + '<g class="glow"><path d="M12 30 Q6 24 12 16 Q12 22 16 22 Q18 28 12 30 Z" fill="#4fc3f7" opacity=".85"/><path d="M90 66 Q84 60 90 52 Q90 58 94 58 Q96 64 90 66 Z" fill="#4fc3f7" opacity=".85"/></g>'
      + '<g fill="#e1f5fe"><circle cx="12" cy="25" r="1.6"/><circle cx="90" cy="61" r="1.6"/></g>'
      + '</svg>',
    // 河童大王：綠色、背著龜殼、頭上有盛水的盤子、戴小皇冠
    kappa: '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<ellipse cx="62" cy="62" rx="22" ry="20" fill="#795548" stroke="#3e2723" stroke-width="2"/><path d="M48 52 L62 46 L76 52 L76 70 L62 78 L48 70 Z" fill="#a1887f" stroke="#3e2723" stroke-width="1.4" stroke-linejoin="round"/>'
      + '<g fill="#66bb6a" stroke="#1b5e20" stroke-width="1.6"><rect x="38" y="76" width="10" height="14" rx="4"/><rect x="54" y="76" width="10" height="14" rx="4"/></g>'
      + '<g fill="#66bb6a" stroke="#1b5e20" stroke-width="1.4" stroke-linejoin="round"><path d="M34 90 L48 90 L50 95 L44 93 L41 96 L38 93 L32 95 Z"/><path d="M52 90 L66 90 L68 95 L62 93 L59 96 L56 93 L50 95 Z"/></g>'
      + '<ellipse cx="48" cy="64" rx="17" ry="16" fill="#66bb6a" stroke="#1b5e20" stroke-width="2"/><ellipse cx="46" cy="68" rx="10" ry="10" fill="#fff59d" stroke="#c0ca33" stroke-width="1.2"/>'
      + '<path d="M40 64 L52 64 M40 69 L52 69 M41 74 L51 74" stroke="#c0ca33" stroke-width="1.2"/>'
      + '<path d="M33 58 Q22 62 20 72" stroke="#66bb6a" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="20" cy="73" r="4.6" fill="#66bb6a" stroke="#1b5e20" stroke-width="1.4"/>'
      + '<path d="M14 64 L30 82" stroke="#33691e" stroke-width="7" stroke-linecap="round"/><path d="M14 64 L30 82" stroke="#7cb342" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 4"/>'
      + '<path d="M62 56 Q72 52 76 44" stroke="#66bb6a" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="76" cy="43" r="4.6" fill="#66bb6a" stroke="#1b5e20" stroke-width="1.4"/>'
      + '<ellipse cx="48" cy="32" rx="17" ry="15" fill="#66bb6a" stroke="#1b5e20" stroke-width="2"/>'
      + '<path d="M31 30 Q30 22 36 20 L32 26 L38 22 L35 28 Z M65 30 Q66 22 60 20 L64 26 L58 22 L61 28 Z" fill="#1b5e20"/>'
      + '<ellipse cx="48" cy="19" rx="12" ry="4" fill="#eceff1" stroke="#78909c" stroke-width="1.4"/><ellipse cx="48" cy="18.6" rx="9" ry="2.4" fill="#4fc3f7" class="waves"/>'
      + '<path d="M40 16 L41 8 L45 12 L48 5 L51 12 L55 8 L56 16 Z" fill="#ffca28" stroke="#c77800" stroke-width="1.2" stroke-linejoin="round"/><circle cx="48" cy="10" r="1.6" fill="#e53935"/>'
      + '<ellipse cx="42" cy="31" rx="4" ry="4.4" fill="#fff" stroke="#1b5e20" stroke-width="1.2"/><ellipse cx="55" cy="31" rx="4" ry="4.4" fill="#fff" stroke="#1b5e20" stroke-width="1.2"/>'
      + '<circle cx="43" cy="32" r="2" fill="#111"/><circle cx="56" cy="32" r="2" fill="#111"/>'
      + '<path d="M40 38 Q48 34 58 38 L64 41 Q56 47 48 45 Q40 44 40 38 Z" fill="#ffb300" stroke="#c77800" stroke-width="1.4" stroke-linejoin="round"/><path d="M42 41 Q52 42 63 41" stroke="#c77800" stroke-width="1.2"/>'
      + '</svg>',
    // 大天狗：紅臉長鼻子、黑色翅膀、山伏的白衣服和毛球、拿羽毛團扇
    tengu: '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<g class="wing w1"><path d="M40 46 Q20 30 4 34 Q12 40 10 44 Q2 46 2 52 Q12 52 12 56 Q6 60 8 64 Q24 60 40 58 Z" fill="#263238" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/><path d="M10 44 L34 50 M12 56 L34 55" stroke="#546e7a" stroke-width="1.2"/></g>'
      + '<g class="wing w2"><path d="M64 46 Q84 30 98 34 Q90 40 92 44 Q100 46 100 52 Q90 52 90 56 Q96 60 94 64 Q78 60 64 58 Z" fill="#263238" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/><path d="M92 44 L70 50 M90 56 L70 55" stroke="#546e7a" stroke-width="1.2"/></g>'
      + '<g fill="#37474f" stroke="#000" stroke-width="1.4"><rect x="40" y="76" width="9" height="12" rx="3"/><rect x="55" y="76" width="9" height="12" rx="3"/></g>'
      + '<g fill="#5d4037" stroke="#3e2723" stroke-width="1.2"><rect x="36" y="88" width="16" height="3" rx="1"/><rect x="38" y="91" width="3" height="5"/><rect x="47" y="91" width="3" height="5"/><rect x="52" y="88" width="16" height="3" rx="1"/><rect x="54" y="91" width="3" height="5"/><rect x="63" y="91" width="3" height="5"/></g>'
      + '<path d="M36 46 Q52 40 68 46 L72 80 Q52 84 32 80 Z" fill="#fafafa" stroke="#90a4ae" stroke-width="1.8" stroke-linejoin="round"/>'
      + '<path d="M46 44 L52 58 L58 44" fill="none" stroke="#90a4ae" stroke-width="1.4"/><rect x="34" y="66" width="36" height="5" rx="2" fill="#5d4037"/>'
      + '<g fill="#ffffff" stroke="#e0e0e0" stroke-width=".6"><circle cx="44" cy="52" r="3.4" fill="#ef5350"/><circle cx="60" cy="52" r="3.4" fill="#ef5350"/><circle cx="44" cy="59" r="3" fill="#ef5350"/><circle cx="60" cy="59" r="3" fill="#ef5350"/></g>'
      + '<path d="M66 50 Q76 54 80 46" stroke="#fafafa" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="80" cy="45" r="4.2" fill="#e53935" stroke="#8e0000" stroke-width="1.2"/>'
      + '<g class="fan"><path d="M80 44 L84 22" stroke="#6d4c41" stroke-width="2.6" stroke-linecap="round"/><path d="M84 24 Q72 16 74 4 Q80 8 84 4 Q88 8 94 4 Q96 16 84 24 Z" fill="#8d6e63" stroke="#3e2723" stroke-width="1.2" stroke-linejoin="round"/>'
      + '<path d="M84 22 L78 8 M84 22 L84 6 M84 22 L90 8" stroke="#3e2723" stroke-width=".9"/></g>'
      + '<path d="M38 50 Q28 56 30 66" stroke="#fafafa" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="30" cy="66" r="4.2" fill="#e53935" stroke="#8e0000" stroke-width="1.2"/>'
      + '<path d="M38 26 Q36 8 52 6 Q68 8 66 26 L70 40 Q52 34 34 40 Z" fill="#eceff1" stroke="#b0bec5" stroke-width="1.2" stroke-linejoin="round"/>'
      + '<ellipse cx="52" cy="28" rx="13" ry="14" fill="#e53935" stroke="#8e0000" stroke-width="2"/>'
      + '<path d="M46 12 L58 12 L56 18 L48 18 Z" fill="#212121" stroke="#000" stroke-width="1" stroke-linejoin="round"/><path d="M48 18 L56 18" stroke="#fff" stroke-width="1"/>'
      + '<path d="M42 22 Q46 19 50 23 M54 23 Q58 19 62 22" stroke="#fafafa" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
      + '<ellipse cx="46.5" cy="26" rx="2.6" ry="2.4" fill="#111"/><ellipse cx="57.5" cy="26" rx="2.6" ry="2.4" fill="#111"/><circle cx="47.2" cy="25.3" r=".8" fill="#fff"/><circle cx="58.2" cy="25.3" r=".8" fill="#fff"/>'
      + '<path d="M50 28 Q60 30 76 27 Q78 30 74 32 Q62 35 50 34 Z" fill="#ef5350" stroke="#8e0000" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<path d="M44 36 Q48 44 52 46 Q56 44 60 36 Q56 42 52 42 Q48 42 44 36 Z" fill="#fafafa"/><path d="M48 37 Q52 39 56 37" stroke="#8e0000" stroke-width="1.4" fill="none" stroke-linecap="round"/>'
      + '</svg>',
    // 鎌鼬：騎在旋風上的鼬鼠，兩隻手是鐮刀
    kamaitachi: '<svg class="foe-svg big" viewBox="0 0 100 100" aria-hidden="true">'
      + '<g class="gust" fill="none" stroke-linecap="round"><path d="M18 90 Q50 98 84 88" stroke="#b2dfdb" stroke-width="5"/><path d="M24 82 Q52 90 78 80" stroke="#e0f2f1" stroke-width="4"/><path d="M30 74 Q52 80 72 72" stroke="#b2dfdb" stroke-width="3"/></g>'
      + '<path class="tailw" d="M30 64 Q10 60 8 44 Q8 34 16 32 Q14 44 22 50 Q28 54 34 56 Z" fill="#d7a86e" stroke="#6d4c41" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 40 Q8 34 16 32 Q12 38 12 42 Z" fill="#fff8e1"/>'
      + '<path d="M34 60 Q36 42 52 40 Q68 42 70 58 Q70 74 52 76 Q34 74 34 60 Z" fill="#d7a86e" stroke="#6d4c41" stroke-width="1.8"/>'
      + '<path d="M44 52 Q52 48 60 52 Q62 66 52 70 Q42 66 44 52 Z" fill="#fff8e1"/>'
      + '<g class="arm a1"><path d="M38 52 Q26 48 20 38" stroke="#d7a86e" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M20 38 Q6 34 8 18 Q14 30 24 34 Z" fill="#cfd8dc" stroke="#455a64" stroke-width="1.4" stroke-linejoin="round"/><path d="M10 22 Q14 30 22 34" stroke="#fff" stroke-width="1" fill="none"/></g>'
      + '<g class="arm a2"><path d="M66 52 Q78 50 84 40" stroke="#d7a86e" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M84 40 Q98 36 96 20 Q90 32 80 36 Z" fill="#cfd8dc" stroke="#455a64" stroke-width="1.4" stroke-linejoin="round"/><path d="M94 24 Q90 32 82 36" stroke="#fff" stroke-width="1" fill="none"/></g>'
      + '<path d="M38 28 L40 16 L48 24 Z M66 28 L64 16 L56 24 Z" fill="#d7a86e" stroke="#6d4c41" stroke-width="1.4" stroke-linejoin="round"/><path d="M41 24 L42 19 L45 23 Z M63 24 L62 19 L59 23 Z" fill="#ffab91"/>'
      + '<ellipse cx="52" cy="32" rx="15" ry="12" fill="#d7a86e" stroke="#6d4c41" stroke-width="1.8"/>'
      + '<path d="M40 34 Q52 46 64 34 Q60 40 52 40 Q44 40 40 34 Z" fill="#fff8e1"/>'
      + '<path d="M42 26 L49 29 M62 26 L55 29" stroke="#3e2723" stroke-width="2" stroke-linecap="round"/>'
      + '<ellipse cx="46" cy="31" rx="2.6" ry="2.8" fill="#111"/><ellipse cx="58" cy="31" rx="2.6" ry="2.8" fill="#111"/><circle cx="46.7" cy="30.2" r=".8" fill="#fff"/><circle cx="58.7" cy="30.2" r=".8" fill="#fff"/>'
      + '<ellipse cx="52" cy="35.5" rx="2.4" ry="1.7" fill="#3e2723"/><path d="M49 38 Q52 40 55 38" stroke="#3e2723" stroke-width="1.2" fill="none" stroke-linecap="round"/>'
      + '<g class="glow" stroke="#80cbc4" stroke-width="1.4" fill="none" stroke-linecap="round"><path d="M4 60 L16 56"/><path d="M84 66 L96 62"/><path d="M88 74 L98 72"/></g>'
      + '</svg>',
  };
  // 只有插畫、沒有 SVG 的妖怪（2026-12-17 家長加的第二批）。橫長的圖放進 WIDE。
  const MORE_YOKAI = ['kitsune', 'kasa-obake', 'chochin', 'nekomata', 'raijin', 'ittan-momen', 'tanuki', 'gama', 'umibozu', 'nue', 'wanyudo', 'orochi',
    // 第三批（2026-12-29 家長加的）
    'amanojaku', 'tesso', 'yamabiko', 'baku', 'azukiarai', 'omukade', 'nurikabe', 'fujin', 'namazu', 'gashadokuro'];
  const WIDE = new Set(['ittan-momen']);
  const FOE_ART = Object.fromEntries(Object.keys(FOE_SVG).concat(MORE_YOKAI).map((k) => [k,
    USE_IMAGES || !FOE_SVG[k] ? img('yokai/' + k, 'foe-svg big' + (WIDE.has(k) ? ' wide' : '')) : FOE_SVG[k]]));
  const FOE_MOVES = {
    'black-oni': [['狼牙棒・鬼神碎', '💥'], ['地獄震地踏', '🌋'], ['百鬼怒吼', '📢']],
    'yuki-onna': [['吹雪之舞', '🌨️'], ['冰柱千本', '🧊'], ['冰息・白魔', '❄️']],
    'blue-oni': [['獠牙咬碎', '🦷'], ['青鬼火', '🔥'], ['夜叉爪', '💢']],
    kappa: [['河童相撲', '💪'], ['水盤水砲', '💦'], ['河底大漩渦', '🌀']],
    tengu: [['羽團扇・天狗風', '🌪️'], ['神隱之術', '🌫️'], ['天狗飛斬', '🪶']],
    kamaitachi: [['鎌鼬・千刃風', '🌀'], ['三連鐮切', '🍃'], ['隱身旋風', '💨']],
    kitsune: [['狐火・九連彈', '🔥'], ['幻術・狐之嫁入', '🌧️'], ['九尾旋風', '🌀']],
    'kasa-obake': [['傘舌舔舔', '👅'], ['雨傘迴旋', '🌂'], ['驟雨跳跳', '☔']],
    chochin: [['鬼火燈籠', '🏮'], ['火舌燒燒', '🔥'], ['百鬼夜行', '👻']],
    nekomata: [['雙尾貓拳', '🐾'], ['化貓妖術', '🔮'], ['貓火亂舞', '🔥']],
    raijin: [['雷鼓・轟天', '⚡'], ['稻妻落雷', '🌩️'], ['太鼓連打', '🥁']],
    'ittan-momen': [['白布纏身', '🧣'], ['夜空滑翔', '🌙'], ['白布旋風', '🌪️']],
    tanuki: [['葉子變身', '🍃'], ['狸腹太鼓', '🥁'], ['分身之術', '💨']],
    gama: [['蝦蟆油彈', '💧'], ['長舌捕擊', '👅'], ['大蝦蟆壓', '🐸']],
    umibozu: [['黑潮大浪', '🌊'], ['海坊主之影', '🌑'], ['漩渦吞噬', '🌀']],
    nue: [['鵺之啼聲', '🎶'], ['黑雲雷擊', '⚡'], ['蛇尾鞭擊', '🐍']],
    wanyudo: [['火輪滾滾', '🔥'], ['地獄車輪', '🛞'], ['烈焰突進', '💥']],
    orochi: [['八頭齊咬', '🐍'], ['紫霧吐息', '🌫️'], ['大蛇翻浪', '🌊']],
    amanojaku: [['顛倒妖術', '🙃'], ['反話結界', '🔮'], ['倒立飛踢', '💢']],
    tesso: [['鐵牙啃咬', '🦷'], ['千鼠突擊', '🐀'], ['經卷飛舞', '📜']],
    yamabiko: [['回音砲', '📢'], ['山谷共鳴', '⛰️'], ['大聲公吼', '🔊']],
    baku: [['吞夢漩渦', '🌀'], ['瞌睡泡泡', '💤'], ['星夜催眠', '🌙']],
    azukiarai: [['紅豆連彈', '🔴'], ['沙沙妖音', '🎶'], ['豆子暴雨', '🌧️']],
    omukade: [['百足連踢', '🦶'], ['鎧甲衝撞', '💢'], ['纏繞迴旋', '🌀']],
    nurikabe: [['銅牆鐵壁', '🧱'], ['石磚飛彈', '🪨'], ['大牆壓頂', '💥']],
    fujin: [['風袋暴風', '💨'], ['龍捲亂舞', '🌪️'], ['疾風飛踢', '🦶']],
    namazu: [['地震甩尾', '💥'], ['鬍鬚電擊', '⚡'], ['泥水噴射', '💦']],
    gashadokuro: [['骨頭迴力鏢', '🦴'], ['百骨夜行', '👻'], ['大手拍擊', '💢']],
  };

  window.STYLES = {
    classic: null, // 原本的 Ivan勇士（寫在 game.js 裡）
    momotaro: { id: 'momotaro', name: '桃太郎', hero: { name: '桃太郎', avatar: USE_IMAGES ? img('momotaro', 'hero-svg') : HERO, pilot: HERO }, allies: ALLIES, specials: SPECIALS, cutin, logo: '🍑', peach: peach(0, 0, 1) },
  };
  window.YOKAI = { art: FOE_ART, moves: FOE_MOVES };
})();
