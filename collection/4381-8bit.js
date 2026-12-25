window.pixelBatch("4381-8bit",[
function(){
const bagatelle_board_8bit = (() => {
  // コリントゲーム　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2; // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けずに重ねる点
  function FX(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, r, c) {
    FX(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { FX(x - k, y, c); FX(x + k, y, c); FX(x, y - k, c); FX(x, y + k, c); }
  }
  const ease = (v) => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };

  function scene(f, t) {
    // 傾いた盤
    for (let y = 2; y <= 19; y++) {
      const l = Math.round(6 - (y - 2) * 0.25), r = 21 - l;
      R(l, y, r - l + 1, 1, "#a26030");
      if (y >= 3 && y <= 17) {
        const inset = y === 3 ? 2 : 1;
        R(l + inset, y, r - l + 1 - inset * 2, 1, "#f4d6a0");
      }
    }
    R(2, 18, 18, 2, "#754024"); R(2, 18, 18, 1, "#cb8a47");
    L(14, 6, 15, 17, "#754024");
    // 得点穴
    [["#ee4b41", 4], ["#2f73cc", 7], ["#369447", 10], ["#cc2a34", 12]].forEach(([c, x], i) => {
      const xx = x + (i === 3 ? 1 : 0);
      R(xx, 15, 2, 1, c); R(xx, 16, 2, 1, K);
    });
    R(10, 8, 2, 2, K); R(10, 7, 2, 1, "#eaaa22");
    // 釘
    for (const [x, y] of [[8, 5], [13, 5], [6, 9], [13, 9], [8, 11], [12, 12], [5, 13], [10, 13]]) P(x, y, "#7a86a8");
    // 銀玉の道筋
    const way = [[0, 16, 14], [8, 16, 14], [14, 16, 6], [18, 13, 3], [22, 9, 3], [26, 6, 5], [29, 8, 7], [32, 6, 9], [35, 10, 10], [38, 8, 11], [41, 10, 13], [44, 8, 15], [47, 8, 15]];
    let bx = 16, by = 14;
    for (let i = 0; i < way.length - 1; i++) {
      const a = way[i], b = way[i + 1];
      if (f >= a[0] && f <= b[0]) {
        const u = (f - a[0]) / (b[0] - a[0]);
        bx = a[1] + (b[1] - a[1]) * u;
        by = a[2] + (b[2] - a[2]) * u;
      }
    }
    // ばね式の打ち出し棒
    const pull = f >= 40 ? Math.round(2 * ease((f - 40) / 6)) : f < 6 ? 2 : 0;
    if (f >= 46 || f < 8) { bx = 16; by = 14 + (f >= 8 ? 0 : f < 6 ? 2 : 0); if (f >= 46) by = 14 + pull; }
    R(16, 16 + pull, 2, 3 - pull, "#aab8d4");
    R(16, 19, 2, 1, "#cc2a34");
    R(bx, by, 2, 2, "#aab8d4"); P(bx, by, "#ffffff"); P(bx + 1, by + 1, "#4a5272");
    if (f >= 44) star(9, 14, 1, "#ffd447");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
    return canvas;
  };
})();
return bagatelle_board_8bit;
},
function(){
const cherry_blossom_river_8bit = (() => {
  // 桜並木の川辺　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2; // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) P(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const wrap = (v) => v - Math.floor(v);
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

  function scene(f, t) {
    R(2, 2, 18, 18, "#a8dcff");
    R(2, 2, 18, 3, "#51a5ea");
    R(2, 8, 18, 2, "#ffaec0");
    // 川と両岸
    R(2, 10, 18, 10, "#2f73cc");
    for (let y = 10; y <= 19; y++) {
      const w = Math.max(2, Math.round(7 - (y - 10) * 0.6));
      R(2, y, w, 1, "#369447"); R(20 - w, y, w, 1, "#22673a");
      P(1 + w, y, "#aee372"); P(20 - w, y, "#dfb47c");
    }
    // 赤い橋
    for (let x = 5; x <= 16; x++) {
      const y = 11 - Math.round(2 * Math.sin((x - 5) / 11 * Math.PI));
      P(x, y, "#cc2a34"); P(x, y - 2, "#ee4b41");
      if (x % 3 === 2) { P(x, y - 1, "#cc2a34"); }
    }
    R(7, 11, 1, 2, "#94192c"); R(14, 11, 1, 2, "#94192c");
    // 桜
    L(4, 14, 3, 7, "#754024"); L(17, 14, 18, 7, "#4a2418");
    for (const [x, y, r] of [[4, 4, 2.8], [3, 8, 2.2], [7, 3, 1.8], [17, 4, 2.8], [18, 8, 2.2], [14, 3, 1.8]]) {
      E(x, y, r, r * 0.9, "#ee7ea0"); E(x - 0.5, y - 0.5, r * 0.7, r * 0.6, "#ffaec0"); P(x - 1, y - 1, "#ffdbe2");
    }
    // 花びら
    for (let i = 0; i < 6; i++) {
      const p = wrap(hash(i, 5) + t);
      P(6 + hash(i, 6) * 9 + Math.sin(TAU * (t + hash(i, 0))), 5 + p * 9, "#ffdbe2");
    }
    for (let i = 0; i < 5; i++) {
      const p = wrap(hash(i, 8) + t);
      const x = 10.5 + (hash(i, 9) - 0.5) * (3 + p * 7), y = 13 + p * 7;
      if (y < 19.4) { P(x, y, "#ffaec0"); }
    }
    for (let i = 0; i < 3; i++) {
      const y = 14 + i * 2, x = 8 + i + Math.round(Math.sin(TAU * t + i * 2));
      R(x, y, 2, 1, "#51a5ea");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
    return canvas;
  };
})();
return cherry_blossom_river_8bit;
},
function(){
const milkyway_mountain_hut_8bit = (() => {
  // 天の川と山小屋　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2; // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const wrap = (v) => v - Math.floor(v);
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

  function scene(f, t) {
    R(2, 2, 18, 18, "#181c48"); R(2, 2, 18, 5, "#0e1030"); R(2, 11, 18, 9, "#262d68");
    // 天の川
    for (let y = 2; y <= 14; y++) {
      for (let x = 2; x <= 19; x++) {
        const d = Math.abs(y - (14 - x * 0.62) + Math.sin(x * 0.9) * 0.6);
        if (d < 1.2) P(x, y, hash(x, y) < 0.45 ? "#a7a4e4" : "#6a68b8");
        else if (d < 2.6 && (x + y) % 2 === 0) P(x, y, "#4c4a94");
      }
    }
    // 瞬く星
    [[4, 3], [9, 4], [16, 3], [13, 8], [3, 8], [18, 9], [12, 3], [7, 9]].forEach(([x, y], i) => {
      const tw = wrap(t * 2 + hash(i, 3));
      P(x, y, tw < 0.65 ? "#ffffff" : "#6070b4");
      if (i < 2 && tw < 0.3) { P(x - 1, y, "#8ea4e0"); P(x + 1, y, "#8ea4e0"); P(x, y - 1, "#8ea4e0"); P(x, y + 1, "#8ea4e0"); }
    });
    // 流れ星
    if (f >= 14 && f < 28) {
      const p = (f - 14) / 13, x = 5 + p * 11, y = 3 + p * 5;
      L(x - 3, y - 1, x, y, "#8ea4e0"); P(x, y, "#ffffff"); P(x - 1, y, "#ffffff");
    }
    // 稜線
    [14, 13, 12, 13, 14, 14, 13, 12, 11, 12, 13, 14, 15, 14, 13, 12, 13, 14].forEach((h, i) => {
      R(2 + i, h, 1, 20 - h, "#0e1020"); P(2 + i, h, "#39468c");
    });
    // 山小屋
    R(7, 16, 9, 4, "#754024");
    for (let j = 0; j < 4; j++) R(10 - j, 12 + j, 3 + j * 2, 1, "#cc2a34");
    R(10, 12, 3, 1, "#ee4b41"); R(7, 15, 9, 1, "#94192c");
    R(8, 17, 3, 2, f % 10 < 2 ? "#eaaa22" : "#ffd447"); P(9, 17, "#fff3a8");
    R(12, 17, 2, 3, "#4a2418"); P(12, 17, "#ffd447");
    R(14, 11, 1, 3, "#a9b3c6");
    const p = wrap(t * 2);
    R(15 + p * 2, 10 - p * 3, p < 0.5 ? 1 : 2, 1, "#a9b3c6");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
    return canvas;
  };
})();
return milkyway_mountain_hut_8bit;
},
function(){
const autumn_railway_gorge_8bit = (() => {
  // 紅葉渓谷の鉄橋　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2; // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  const wrap = (v) => v - Math.floor(v);
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

  function scene(f, t) {
    R(2, 2, 18, 18, "#a8dcff"); R(2, 2, 18, 3, "#51a5ea");
    R(11, 3, 5, 2, "#ffffff"); R(12, 2, 2, 1, "#ffffff");
    for (let j = 0; j < 5; j++) R(9 - j, 7 + j, 3 + j * 2, 1, "#8c7ab0");
    // 両側の紅葉の山肌
    for (let y = 6; y <= 19; y++) {
      const w = Math.min(8, Math.round((y - 5) * 0.8));
      for (let i = 0; i < w; i++) {
        for (const x of [2 + i, 19 - i]) {
          const h = hash(x, y);
          P(x, y, h < 0.3 ? "#cc2a34" : h < 0.65 ? "#ea701c" : h < 0.85 ? "#ff9a30" : "#eaaa22");
        }
      }
    }
    for (let y = 13; y <= 19; y++) R(7 - (y < 16 ? 2 : y < 18 ? 1 : 0), y, 8 + (y < 16 ? 4 : y < 18 ? 2 : 0), 1, "#3a2c50");
    // 川
    for (let y = 14; y <= 19; y++) {
      const w = y - 12;
      R(11 - Math.ceil(w / 2), y, w, 1, "#2f73cc");
    }
    P(10, 15 + Math.floor(wrap(t * 2) * 5), "#ffffff");
    P(11, 15 + Math.floor(wrap(t * 2 + 0.5) * 5), "#a8dcff");
    // 鉄橋
    R(2, 11, 18, 1, "#ff8a6a"); R(2, 12, 18, 1, "#cc2a34");
    for (let x = 2; x <= 19; x++) P(x, 13 + [0, 1, 0, -1][x % 4] * (x % 2), "#94192c");
    for (const x of [6, 14]) { R(x, 13, 2, 5, "#94192c"); P(x - 1, 17, "#94192c"); P(x + 2, 17, "#94192c"); }
    // 二両の列車
    const tx = Math.round(-12 + t * 36);
    for (const [o, col] of [[0, "#1f918c"], [7, "#369447"]]) {
      for (let i = 0; i < 6; i++) {
        const x = tx + o + i;
        if (x < 2 || x > 19) continue;
        P(x, 7, col); P(x, 8, i % 2 ? "#172a5c" : "#fff0cc"); P(x, 9, "#fff0cc"); P(x, 10, col);
      }
    }
    // 散る紅葉
    for (let i = 0; i < 6; i++) {
      const p = wrap(hash(i, 14) + t);
      const x = 4 + hash(i, 15) * 13 + Math.sin(TAU * (p * 2 + hash(i, 0))), y = 3 + p * 16;
      P(x, y, ["#ee4b41", "#ffd447", "#cc2a34"][i % 3]);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
    return canvas;
  };
})();
return autumn_railway_gorge_8bit;
},
function(){
const giant_branch_bridge_8bit = (() => {
  // 大樹の枝の橋　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2; // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  // 輪郭を付けずに重ねる点
  function FX(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f, t) {
    const sw = Math.sin(TAU * t);
    // 古い幹と右の岩
    R(3, 5, 3, 15, "#754024"); R(3, 5, 1, 15, "#a26030"); R(2, 18, 5, 2, "#754024");
    R(17, 13, 3, 7, "#7b859c"); R(17, 13, 1, 7, "#a9b3c6");
    // 太い枝の橋
    R(6, 9, 14, 1, "#efbb72"); R(6, 10, 14, 1, "#cb8a47"); R(6, 11, 14, 1, "#a26030"); R(6, 12, 13, 1, "#754024");
    R(9, 11, 3, 1, "#754024"); R(14, 10, 3, 1, "#a26030");
    R(19, 9, 1, 4, "#f4d6a0"); P(19, 10, "#bb8a58");
    // 苔
    for (const [x, w] of [[5, 4], [11, 3], [16, 2]]) { R(x, 9, w, 1, "#62bd50"); P(x + 1, 8, "#aee372"); P(x, 10, "#369447"); }
    // 揺れる蔓
    for (const [x, len, ph] of [[8, 6, 0], [11, 4, 1.7], [14, 6, 3.1]]) {
      let tip = x;
      for (let k = 1; k < len; k++) {
        tip = x + Math.round(Math.sin(TAU * t + ph) * 1.4 * (k / len));
        FX(tip, 13 + k, k % 2 ? "#369447" : "#22673a");
      }
      FX(tip - 1, 12 + len, "#62bd50"); FX(tip + 1, 13 + len, "#62bd50"); FX(tip, 13 + len, "#22673a");
    }
    // 上の葉
    const d = Math.round(sw * 0.6);
    for (const [x, y] of [[3, 3], [6, 5], [2, 6], [16, 7]]) { R(x + d, y, 3, 2, "#369447"); R(x + d, y, 2, 1, "#aee372"); }
    // 落ちる一枚
    const lx = 11 + Math.round(2 * Math.sin(TAU * t * 2)), ly = 2 + t * 17;
    if (ly < 18) { R(lx, ly, 2, 1, t > 0.5 ? "#ffd447" : "#aee372"); P(lx + 1, ly + 1, t > 0.5 ? "#eaaa22" : "#62bd50"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
    return canvas;
  };
})();
return giant_branch_bridge_8bit;
},
function(){
const tombolo_sandbar_8bit = (() => {
  // 潮の引いた砂の道　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2; // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) P(x, y, c);
      }
    }
  }
  // 輪郭を付けずに重ねる点
  function FX(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, r, c) {
    FX(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { FX(x - k, y, c); FX(x + k, y, c); FX(x, y - k, c); FX(x, y + k, c); }
  }
  const wrap = (v) => v - Math.floor(v);

  function scene(f, t) {
    // 海
    E(10.5, 12.5, 8.8, 7, "#0f3b4a");
    E(10.5, 11.5, 8.8, 7, "#1f918c");
    // 白い砂の道
    const tide = Math.sin(TAU * t + 0.2) > 0.3 ? 1 : 0;
    for (let y = 9; y <= 18; y++) {
      const u = (y - 9) / 9;
      const cx = 10.5 + 1.8 * Math.sin(u * 4.2), w = Math.max(2, Math.round(2 + u * 4) - tide);
      const x = Math.round(cx - w / 2);
      P(x - 1, y, "#a8ead0"); P(x + w, y, "#a8ead0");
      R(x, y, w, 1, "#fff0cc"); P(x + w - 1, y, "#dfb47c");
      // 両側の小波
      for (let k = 0; k < 2; k++) {
        const p = wrap(t * 2 + k / 2), dist = Math.round(1 + 3 * (1 - p));
        if ((y + k * 2) % 4 < 2) {
          const col = p > 0.6 ? "#ffffff" : "#45bdaa";
          if (x - 1 - dist >= 3) P(x - 1 - dist, y, col);
          if (x + w + dist <= 18) P(x + w + dist, y, col);
        }
      }
    }
    // 小島と木
    R(6, 8, 10, 2, "#f4d6a0"); R(7, 7, 8, 1, "#dfb47c");
    const s = Math.round(Math.sin(TAU * t) * 0.6);
    R(9, 6, 1, 2, "#754024"); R(13, 6, 1, 2, "#754024");
    E(8.5 + s, 5, 2.4, 2, "#369447"); E(12.5 + s, 4, 2.6, 2.2, "#62bd50");
    P(8 + s, 4, "#aee372"); P(12 + s, 3, "#aee372"); P(13 + s, 5, "#369447");
    R(14, 7, 2, 2, "#7b859c"); P(14, 7, "#dbe2ee");
    // きらめきとかもめ
    for (let i = 0; i < 3; i++) {
      const p = wrap(t * 2 + i / 3);
      if (p < 0.3) star(10 + (i % 2) * 2, 11 + i * 3, p < 0.15 ? 1 : 0, "#ffd447");
    }
    const gx = 3 + Math.round(Math.sin(TAU * t)), up = f % 12 < 6 ? 1 : 0;
    FX(gx - 1, 3 - up, "#525a70"); FX(gx, 3, "#525a70"); FX(gx + 1, 3 - up, "#525a70");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
    return canvas;
  };
})();
return tombolo_sandbar_8bit;
},
function(){
const caldera_lake_8bit = (() => {
  // カルデラ湖　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2; // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) P(x, y, c);
      }
    }
  }
  const wrap = (v) => v - Math.floor(v);

  function scene(f, t) {
    // 外輪山
    [13, 11, 9, 9, 10, 8, 7, 8, 9, 8, 7, 6, 8, 9, 8, 9, 11, 13].forEach((h, i) => {
      const x = 2 + i, bot = i === 0 || i === 17 ? 17 : i === 1 || i === 16 ? 18 : 19;
      R(x, h, 1, bot - h + 1, "#369447");
      P(x, h, "#aee372");
      if (h < 12) R(x, h + 1, 1, 11 - h, i % 3 ? "#754024" : "#bb8a58");
    });
    for (let x = 4; x <= 17; x += 2) P(x, 18, "#22673a");
    R(5, 19, 12, 1, "#22673a");
    // 湖
    E(10.5, 13.5, 8, 4, "#dfb47c");
    E(10.5, 13.5, 7, 3.2, "#2f73cc");
    R(6, 12, 5, 1, "#51a5ea");
    // 雲の影
    const sx = Math.round(-2 + t * 24);
    for (let y = 12; y <= 15; y++) {
      for (let x = sx - 3 + (y === 12 || y === 15 ? 1 : 0); x <= sx + 2; x++) {
        const c = g[y * S + x];
        if (c === "#2f73cc" || c === "#51a5ea") P(x, y, "#23489a");
      }
    }
    if (wrap(t * 2) < 0.5) R(7, 15, 2, 1, "#a8dcff");
    // 中の小島
    R(11, 14, 5, 1, "#f4d6a0"); R(12, 13, 3, 1, "#62bd50"); P(13, 12, "#aee372");
    // 湯気
    for (let k = 0; k < 2; k++) {
      const p = wrap(t + k / 2);
      const x = 4 + Math.round(Math.sin(p * 4)), y = 10 - p * 7;
      R(x, y, p > 0.2 && p < 0.75 ? 2 : 1, p > 0.2 && p < 0.75 ? 2 : 1, "#e4e0ea");
    }
    // 空の雲
    const cx = 14 + Math.round(Math.sin(TAU * t));
    R(cx - 1, 3, 6, 2, "#ffffff"); R(cx, 2, 3, 1, "#ffffff"); R(cx - 1, 4, 6, 1, "#c4bfd2");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
    return canvas;
  };
})();
return caldera_lake_8bit;
},
function(){
const lead_pencil_extender_8bit = (() => {
  // 鉛筆の補助軸　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2; // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けずに重ねる点
  function FX(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, r, c) {
    FX(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { FX(x - k, y, c); FX(x + k, y, c); FX(x, y - k, c); FX(x, y + k, c); }
  }
  const wrap = (v) => v - Math.floor(v);

  function scene(f, t) {
    const roll = Math.floor(f / 4) % 3;
    for (let y = 1; y <= 20; y++) {
      for (let x = 1; x <= 20; x++) {
        const s = (x - 2) + (19 - y), d = x + y - 21;
        let c = "";
        if (s >= 1 && s < 3 && Math.abs(d) <= 1) c = "#aab8d4";
        else if (s >= 3 && s < 21 && Math.abs(d) <= 3) {
          c = d < -1 ? "#ffffff" : d < 2 ? "#aab8d4" : "#4a5272";
          if (s >= 7 && s < 17) c = (s + roll) % 3 === 0 ? "#7d7896" : d < -1 ? "#534c68" : "#231d2e";
        } else if (s >= 21 && s < 28 && Math.abs(d) <= 2) c = (d + 2 + roll) % 3 === 0 ? "#fff3a8" : d > 0 ? "#b97a17" : "#ffd447";
        else if (s >= 28 && s < 31 && Math.abs(d) <= 1) c = d > 0 ? "#bb8a58" : "#f4d6a0";
        else if (s >= 31 && s <= 33 && Math.abs(d) <= 1) c = "#534c68";
        P(x, y, c);
      }
    }
    // クリップ
    L(4, 13, 9, 8, "#d6e2f4"); P(5, 13, "#7a86a8");
    const p = wrap(t * 2);
    if (p < 0.5) star(18, 3, p < 0.12 ? 1 : p < 0.3 ? 2 : 1, "#eaaa22");
    if (wrap(t * 2 + 0.5) < 0.3) star(15, 15, 1, "#aab8d4");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
    return canvas;
  };
})();
return lead_pencil_extender_8bit;
},
function(){
const ink_blotter_8bit = (() => {
  // インク吸取器　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2; // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  // u は軸方向、v は直交方向
  function rot(cx, cy, a, fn) {
    const co = Math.cos(a), si = Math.sin(a);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const dx = x - cx, dy = y - cy;
        const c = fn(dx * co + dy * si, dy * co - dx * si);
        if (c) P(x, y, c);
      }
    }
  }
  // 輪郭を付けずに重ねる点
  function FX(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f, t) {
    const a = 0.17 * Math.sin(TAU * t);
    const cx = 10.5 + 7 * a, cy = 9;
    // 紙とインクの跡
    R(2, 19, 18, 1, "#f7f4f4");
    for (let x = 4; x <= 17; x += 3) if (Math.abs(x - cx) > 3) R(x, 19, 2, 1, "#2f73cc");
    // 半円の揺り台と吸取紙
    rot(cx, cy, a, (u, v) => {
      const d = Math.hypot(u, v);
      if (Math.abs(u) > 8 || v < 1 || d > 9.4) return null;
      if (v < 2) return "#efbb72";
      if (v < 3) return "#a26030";
      if (d > 7.8) return Math.floor(u + 20) % 5 < 2 ? "#2f73cc" : "#ffdbe2";
      return u < -3 ? "#cb8a47" : u > 3 ? "#754024" : "#a26030";
    });
    // つまみ
    rot(cx, cy, a, (u, v) => {
      if (v >= 0 && v < 1 && Math.abs(u) <= 3.2) return u > 1 ? "#b97a17" : "#ffd447";
      if (v >= -3 && v < 0 && Math.abs(u) <= 1.2) return "#754024";
      if (Math.hypot(u, v + 4.5) <= 2.6) return u + v < -5.5 ? "#efbb72" : u > 1 ? "#754024" : "#cb8a47";
      return null;
    });
    if (Math.cos(TAU * t) > 0.55) { FX(1, 9, "#7b859c"); FX(1, 8, "#7b859c"); }
    if (Math.cos(TAU * t) < -0.55) { FX(20, 9, "#7b859c"); FX(20, 8, "#7b859c"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
    return canvas;
  };
})();
return ink_blotter_8bit;
},
function(){
const rainstick_8bit = (() => {
  // レインスティック　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2; // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // u は軸方向、v は直交方向
  function rot(cx, cy, a, fn) {
    const co = Math.cos(a), si = Math.sin(a);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const dx = x - cx, dy = y - cy;
        const c = fn(dx * co + dy * si, dy * co - dx * si);
        if (c) P(x, y, c);
      }
    }
  }
  // 輪郭を付けずに重ねる点
  function FX(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  const wrap = (v) => v - Math.floor(v);

  function scene(f, t) {
    const a = -0.12 + 0.55 * Math.sin(TAU * t);
    const cols = ["#ee4b41", "#ffd447", "#369447", "#2f73cc", "#ea701c"];
    const pile = 2.6 * Math.tanh(2.6 * Math.sin(TAU * t - 0.45));
    rot(10.5, 10.5, a, (u, v) => {
      const au = Math.abs(u);
      if (au > 9.3 || Math.abs(v) > 2.8) return null;
      if (au > 8) return v < 0 ? "#a26030" : "#754024";
      if (au > 5) {
        const k = Math.floor(au - 5);
        return v < -1.6 ? "#fff3a8" : ["#cc2a34", "#ffd447", "#1f918c"][k % 3];
      }
      if (au > 4) return "#754024";
      if (v < -1.6) return "#f0fbff";
      // 粒は低い側へ寄る
      if (v > 0.6 || (v > -0.6 && Math.abs(u - pile) < 2)) {
        if (Math.abs(u - pile) < 2.8) return cols[(Math.round(u * 3 + v * 5) + 40) % 5];
      }
      return "#bfe0f0";
    });
    const down = Math.cos(TAU * t - 0.5) > 0 ? 1 : -1;
    const q = wrap(t * 6);
    const u = down > 0 ? -4 + q * 8 : 4 - q * 8;
    P(10.5 + u * Math.cos(a), 10.5 + u * Math.sin(a), cols[Math.floor(f / 8) % 5]);
    // さらさら落ちる音の粒
    for (let k = 0; k < 3; k++) {
      const p = wrap(t * 3 + k / 3);
      if (p < 0.7) FX(10.5 + down * (1 + k * 3), 16 + p * 5, "#2f73cc");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
    return canvas;
  };
})();
return rainstick_8bit;
}
]);
