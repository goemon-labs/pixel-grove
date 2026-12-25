window.pixelBatch("4391-8bit",[
function(){
const conch_horagai_8bit = (() => {
  // 法螺貝　12fps・48コマ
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
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

  function scene(f, t) {
    const sw = Math.sin(TAU * t);
    // 貝殻
    rot(11, 9, 0.3, (u, v) => {
      if (u < -7 || u > 8.5) return null;
      const h = u < -3 ? 2 + (u + 7) * 0.4 : u < 5 ? 4 + Math.min(2.2, (u + 3) * 0.7) : 6.2 - (u - 5) * 0.8;
      if (Math.abs(v) > h) return null;
      const n = hash(Math.floor((u + v * 0.5) / 2.2) + 3, Math.floor(v / 2.2));
      if (n < 0.18) return v < 0 ? "#a26030" : "#754024";
      return v < -h * 0.4 ? "#ffffff" : v < h * 0.45 ? "#fff2d8" : "#d0b490";
    });
    // 開口
    rot(11, 9, 0.3, (u, v) => {
      const d = ((u - 4) / 4.6) ** 2 + ((v - 2.8) / 3.2) ** 2;
      if (d > 1) return null;
      if (d > 0.55) return "#ffffff";
      return d < 0.18 ? "#8c2f5c" : "#ee7ea0";
    });
    // 吹き口
    R(2, 6, 3, 2, "#ffd447"); P(2, 5, "#fff3a8"); P(2, 8, "#b97a17"); P(4, 7, "#b97a17");
    // 朱の網紐と房
    L(9, 4, 7, 12, "#ee4b41");
    const tx = 6 + Math.round(1.4 * sw);
    L(8, 12, tx, 15, "#cc2a34");
    R(tx - 1, 15, 3, 2, "#ee4b41"); R(tx - 1, 17, 3, 1, "#ffd447");
    R(tx - 1, 18, 3, 2, "#cc2a34"); P(tx, 18, "#ee4b41");
    // 音の輪
    for (let k = 0; k < 2; k++) {
      const p = wrap(t * 2 + k / 2);
      const r = 1.5 + p * 4;
      for (let an = -0.2; an <= 1.6; an += 0.2) FX(14.5 + Math.cos(an) * r, 14.5 + Math.sin(an) * r, p < 0.5 ? "#eaaa22" : "#b97a17");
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
return conch_horagai_8bit;
},
function(){
const oud_lute_8bit = (() => {
  // ウード　12fps・48コマ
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
    // 後ろに折れた糸倉と糸巻き
    L(15, 5, 18, 3, "#754024"); L(16, 5, 19, 5, "#a26030");
    for (const [x, y] of [[15, 2], [17, 2], [18, 7], [19, 3]]) P(x, y, "#f4d6a0");
    // 棹
    L(11, 9, 15, 5, "#754024"); L(12, 10, 16, 6, "#4a2418"); L(11, 10, 15, 6, "#a26030");
    // 胴
    rot(8, 14, -Math.PI / 4, (u, v) => {
      if (u < -6.6 || u > 6.8) return null;
      const h = u < 0 ? 6 * Math.sqrt(Math.max(0, 1 - (u / 7) ** 2)) : 6 * Math.cos(u / 7.4 * Math.PI / 2);
      if (Math.abs(v) > h) return null;
      if (Math.abs(v) > h - 1.3 || u < -5.4) return Math.floor(v + 20) % 2 ? "#b46c32" : "#754024";
      return v < -1 ? "#fff0cc" : v > 2 ? "#dfb47c" : "#f4d6a0";
    });
    // 響き穴とブリッジ
    R(9, 11, 3, 2, "#4a2418"); P(10, 11, "#bb8a58"); P(9, 15, "#754024"); P(6, 12, "#754024");
    L(4, 15, 7, 18, "#754024");
    // 弦
    const amp = Math.sin(TAU * t * 8) > 0.2 ? 1 : 0;
    for (let i = 0; i <= 10; i++) {
      const bend = i > 2 && i < 8 ? amp : 0;
      P(6 + i + bend, 16 - i + bend, "#7b859c");
    }
    // 浮かぶ音符
    for (const [x, y, ph, c] of [[3, 7, 0, "#2f73cc"], [8, 4, 0.45, "#c4507c"], [17, 17, 0.7, "#22673a"]]) {
      const p = wrap(t + ph);
      if (p < 0.04 || p > 0.92) continue;
      const nx = x + Math.round(Math.sin(p * TAU * 1.5) * 0.7), ny = Math.round(y + 2 - p * 4);
      FX(nx - 1, ny, c); FX(nx, ny, c); FX(nx - 1, ny + 1, c); FX(nx, ny + 1, c);
      FX(nx, ny - 1, c); FX(nx, ny - 2, c); FX(nx + 1, ny - 2, c);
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
return oud_lute_8bit;
},
function(){
const vacuum_tube_amp_8bit = (() => {
  // 真空管アンプ　12fps・48コマ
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

  function scene(f, t) {
    // 黒い変圧器
    for (const x of [2, 16]) { R(x, 8, 4, 6, "#383148"); R(x, 8, 4, 1, "#7d7896"); R(x, 10, 4, 1, "#141019"); }
    // 銀の台
    R(2, 14, 18, 5, "#aab8d4"); R(2, 14, 18, 1, "#ffffff"); R(2, 18, 18, 1, "#7a86a8");
    R(3, 19, 2, 1, "#383148"); R(17, 19, 2, 1, "#383148");
    // 真空管
    const tube = (x, top, ph) => {
      const gl = 0.5 + 0.5 * Math.sin(TAU * t * 2 + ph);
      const h = 14 - top;
      R(x, top + 1, 4, h - 1, "#a8c4e0"); R(x + 1, top, 2, 1, "#d8ecfa");
      R(x, top + 1, 1, h - 2, "#ffffff");
      R(x + 1, top + 4, 2, h - 6, gl > 0.6 ? "#ffd447" : gl > 0.25 ? "#ff9a30" : "#b74a18");
      if (gl > 0.75) { P(x + 1, top + 3, "#ff9a30"); P(x + 2, top + 3, "#ff9a30"); }
      R(x, 13, 4, 1, "#525a70");
    };
    tube(6, 2, 0);
    tube(12, 2, 1.3);
    // つまみ・メーター・灯
    for (const x of [3, 6]) { R(x, 15, 2, 3, "#231d2e"); P(x + (Math.sin(TAU * t + x) > 0 ? 1 : 0), 15, "#ffffff"); }
    R(10, 15, 6, 3, "#fff0cc");
    const n = Math.round(Math.sin(TAU * t * 2) * 2);
    L(13, 17, 13 + n, 15, "#cc2a34");
    R(17, 16, 2, 2, f % 24 < 18 ? "#ee4b41" : "#ff9a30");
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
return vacuum_tube_amp_8bit;
},
function(){
const punch_time_recorder_8bit = (() => {
  // タイムレコーダー　12fps・48コマ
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
    const press = f < 8 ? 0 : f < 16 ? ease((f - 8) / 8) : f < 30 ? 1 : f < 40 ? 1 - ease((f - 30) / 10) : 0;
    const hit = f >= 18 && f < 24;
    const j = hit && f % 2 === 0 ? 1 : 0;
    // 紙の札
    const cy = 2 + Math.round(press * 3);
    R(8, cy, 6, 8 - cy, "#fff0cc"); R(9, cy + 1, 4, 1, "#2f73cc");
    if (cy < 5) R(9, cy + 3, 4, 1, "#dfb47c");
    // 壁掛けの箱
    R(4, 8 + j, 14, 11 - j, "#7b859c"); R(4, 8 + j, 14, 1, "#dbe2ee"); R(17, 9 + j, 1, 10 - j, "#525a70");
    R(3, 19, 16, 1, "#a9b3c6");
    R(7, 8 + j, 8, 1, K);
    // 時計
    E(10.5, 12.5 + j, 3.8, 3.4, "#aab8d4");
    E(10.5, 12.5 + j, 2.8, 2.5, "#ffffff");
    L(10, 12 + j, 10 + Math.sin(TAU * t) * 2.2, 12 + j - Math.cos(TAU * t) * 2.2, K);
    P(11, 13 + j, K); P(10, 12 + j, "#cc2a34");
    // 差込口と灯
    R(7, 17, 8, 1, "#d6e2f4"); R(8, 17, 6, 1, K);
    P(5, 17, f >= 18 && f < 34 ? "#aee372" : "#ee4b41");
    R(16, 16, 1, 2, "#333749");
    // 札立てと側面ボタン
    R(2, 11, 2, 5, "#fff0cc"); R(2, 12, 2, 1, "#2f73cc"); R(2, 14, 2, 1, "#cc2a34"); R(2, 16, 2, 2, "#383148");
    R(18, 11, 2, 4, "#383148"); P(18, 12, f % 16 < 8 ? "#aee372" : "#369447");
    if (hit) { star(4, 4, 1, "#eaaa22"); star(17, 5, 1, "#eaaa22"); }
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
return punch_time_recorder_8bit;
},
function(){
const steel_h_beam_8bit = (() => {
  // H形鋼　12fps・48コマ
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
  function star(x, y, r, c) {
    FX(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { FX(x - k, y, c); FX(x + k, y, c); FX(x, y - k, c); FX(x, y + k, c); }
  }
  const wrap = (v) => v - Math.floor(v);

  function scene(f, t) {
    const beam = (y0) => {
      // 奥へ伸びる側面と上面
      for (let x = 9; x <= 19; x++) {
        const y = y0 - Math.round((x - 8) * 0.45);
        P(x, y, "#e58a62"); R(x, y + 1, 1, 5, "#732a22");
        P(x, y + 1, "#bf573a"); P(x, y + 5, "#9c3e2c");
      }
      for (const x of [10, 13, 16]) P(x, y0 + 3 - Math.round((x - 8) * 0.45), K);
      // H形の切り口
      R(2, y0, 2, 6, "#bf573a"); R(7, y0, 2, 6, "#bf573a"); R(4, y0 + 2, 3, 2, "#bf573a");
      R(2, y0, 2, 1, "#ffc49a"); R(7, y0, 2, 1, "#ffc49a"); R(4, y0 + 2, 3, 1, "#e58a62");
      R(4, y0, 3, 2, "#4a1a18"); R(4, y0 + 4, 3, 2, "#4a1a18");
    };
    beam(7);
    beam(14);
    // 端まで走る光沢
    const gx = -6 + t * 40;
    const G = { "#732a22": "#bf573a", "#9c3e2c": "#e58a62", "#bf573a": "#ffc49a", "#e58a62": "#fff0dc", "#ffc49a": "#fff0dc" };
    for (let y = 1; y < 21; y++) {
      for (let x = 1; x < 21; x++) {
        const d = x + y * 0.6 - gx;
        if (d >= 0 && d < 3 && G[g[y * S + x]]) P(x, y, G[g[y * S + x]]);
      }
    }
    if (wrap(t * 2) < 0.3) star(3, 7, 1, "#ffd447");
    if (wrap(t * 2 + 0.5) < 0.3) star(18, 2, 1, "#ffd447");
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
return steel_h_beam_8bit;
},
function(){
const rush_grass_bundle_8bit = (() => {
  // い草の束　12fps・48コマ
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
  const wrap = (v) => v - Math.floor(v);
  const ease = (v) => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };

  function scene(f, t) {
    const sw = Math.sin(TAU * t);
    // 茎の束
    for (const [bx, wx, tx, ty, c] of [[2, 4, 2, 4, "#547f2a"], [4, 5, 4, 2, "#aed052"], [5, 6, 6, 3, "#7eaa38"], [7, 6, 8, 2, "#aed052"], [8, 7, 9, 5, "#547f2a"]]) {
      const x = tx + Math.round(sw * 0.8);
      L(bx, 19, wx, 13, c); L(wx, 13, x, ty, c); P(x, ty, "#e2f28a");
    }
    L(3, 19, 5, 13, "#7eaa38"); L(6, 19, 6, 13, "#e2f28a");
    // 紅白の紐
    R(3, 12, 6, 2, "#ffffff"); R(3, 12, 2, 2, "#ee4b41"); R(7, 12, 2, 2, "#ee4b41");
    P(9, 13, "#cc2a34"); P(9, 14 + (sw > 0 ? 1 : 0), "#cc2a34");
    // 編みかけの畳表
    for (let y = 14; y <= 19; y++) {
      for (let x = 10; x <= 19; x++) {
        const up = (Math.floor(x / 2) + Math.floor(y / 2)) % 2;
        P(x, y, y === 19 ? "#35591f" : up ? "#aed052" : "#7eaa38");
      }
    }
    for (let x = 11; x <= 19; x += 2) R(x, 11, 1, 3, "#c4bfd2");
    // 織り込み中の一本
    const wx = 10 + Math.round(8 * ease(t < 0.5 ? t * 2 : 2 - t * 2));
    R(10, 13, wx - 9, 1, "#e2f28a"); R(wx, 12, 2, 2, "#a26030"); P(wx, 12, "#efbb72");
    // 青い香りの線
    for (const [x0, ph] of [[12, 0], [17, 0.5]]) {
      const p = wrap(t + ph);
      for (let k = 0; k < 4; k++) {
        const y = 7 - p * 6 + k;
        if (y < 2 || y > 9) continue;
        FX(x0 + Math.round(Math.sin(y * 1.2)), y, k < 2 ? "#58c070" : "#2e8a54");
      }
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
return rush_grass_bundle_8bit;
},
function(){
const gift_bundle_claim_8bit = (() => {
  // 一括受け取りボタン　12fps・48コマ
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
  function star(x, y, r, c) {
    FX(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { FX(x - k, y, c); FX(x + k, y, c); FX(x, y - k, c); FX(x, y + k, c); }
  }
  const wrap = (v) => v - Math.floor(v);

  function scene(f, t) {
    const hit = wrap(t * 3), sq = hit < 0.18 ? 1 : 0;
    // 緑のボタン
    R(4, 15 + sq, 14, 5 - sq, "#22673a"); R(3, 16 + sq, 16, 3 - sq, "#22673a");
    R(4, 15 + sq, 14, 3, "#369447"); R(3, 16 + sq, 16, 1, "#62bd50"); R(5, 15 + sq, 12, 1, "#aee372");
    R(7, 16, 8, 1, K);
    R(10, 18, 2, 1, "#ffd447");
    // 下向き矢印
    const bob = Math.round(Math.sin(TAU * t * 2));
    R(10, 9 + bob, 2, 3, "#ffd447");
    R(8, 12 + bob, 6, 1, "#fff3a8"); R(9, 13 + bob, 4, 1, "#eaaa22"); R(10, 14 + bob, 2, 1, "#b97a17");
    // 吸い込まれる贈り物箱
    const gift = (x, y, w, c, r) => {
      x = Math.round(x - w / 2); y = Math.round(y);
      if (w < 3) { R(x, y, 2, 2, c); P(x, y, r); return; }
      R(x, y + 1, w, w - 2, c); R(x, y + 1, w, 1, c);
      const m = x + Math.floor((w - 1) / 2);
      R(m, y + 1, w % 2 ? 1 : 2, w - 2, r); R(x, y + 2, w, 1, r);
      P(m - 1, y, r); P(m + (w % 2 ? 1 : 2), y, r);
    };
    for (const [x0, y0, ph, c, r] of [[4.5, 5, 0, "#cc2a34", "#ffd447"], [11, 2, 1 / 3, "#2f73cc", "#ffaec0"], [17.5, 5, 2 / 3, "#ee7ea0", "#45bdaa"]]) {
      const p = wrap(t - ph + 0.45);
      if (p < 0.12) gift(x0, y0, p < 0.06 ? 2 : 3, c, r);
      else if (p < 0.6) gift(x0, y0 + Math.round(Math.sin(TAU * t * 3 + ph * 9) * 0.6), 5, c, r);
      else if (p < 0.95) {
        const q = (p - 0.6) / 0.35, e = q * q;
        gift(x0 + (11 - x0) * e, y0 + (14 - y0) * e - Math.sin(q * Math.PI) * 1.5, q < 0.5 ? 4 : q < 0.8 ? 3 : 2, c, r);
      }
    }
    // 弾ける金の星
    if (hit < 0.55) {
      for (const s of [-1, 1]) {
        const x = 10.5 + s * (4.5 + hit * 8), y = 14 - hit * 4;
        star(x, y, hit < 0.3 ? 1 : 0, "#eaaa22");
      }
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
return gift_bundle_claim_8bit;
},
function(){
const coin_shower_effect_8bit = (() => {
  // コインの雨　12fps・48コマ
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
  function star(x, y, r, c) {
    FX(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { FX(x - k, y, c); FX(x + k, y, c); FX(x, y - k, c); FX(x, y + k, c); }
  }
  const wrap = (v) => v - Math.floor(v);
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

  function scene(f, t) {
    // たまった硬貨
    for (const [x, y] of [[2, 18], [7, 18], [12, 18], [16, 18], [4, 16], [10, 16], [14, 17]]) {
      R(x, y, 4, 2, "#eaaa22"); R(x, y, 4, 1, "#ffd447"); P(x + 1, y, "#fff3a8"); R(x, y + 1, 4, 1, "#b97a17");
    }
    const coin = (x, y, ph) => {
      const c = Math.abs(Math.cos(ph)), w = c > 0.75 ? 4 : c > 0.35 ? 2 : 1;
      const lx = Math.round(x - w / 2); y = Math.round(y);
      if (w === 4) {
        R(lx + 1, y, 2, 4, "#ffd447"); R(lx, y + 1, 4, 2, "#ffd447");
        R(lx + 1, y + 1, 1, 2, "#b97a17"); P(lx + 1, y, "#fff3a8"); P(lx + 3, y + 2, "#eaaa22"); P(lx + 2, y + 3, "#eaaa22");
      } else {
        R(lx, y, w, 4, "#eaaa22"); R(lx, y, 1, 3, w === 2 ? "#fff3a8" : "#ffd447");
      }
    };
    // 降り注ぐ硬貨
    [[5, 0.0], [11, 0.55], [16.5, 0.25], [8, 0.78], [14, 0.4]].forEach(([x, ph], i) => {
      const p = wrap(t + ph);
      let y, dx = 0;
      if (p < 0.65) { const q = p / 0.65; y = 2 + 11 * q * q; }
      else if (p < 0.88) { const q = (p - 0.65) / 0.23; y = 13 - Math.sin(q * Math.PI) * 4; dx = q * (i % 2 ? 1.5 : -1.5); }
      else { y = 13 + (p - 0.88) / 0.12 * 2; dx = i % 2 ? 1.5 : -1.5; }
      if (p < 0.4) { FX(x, y - 2, "#eaaa22"); }
      coin(x + dx, y, TAU * (t * 3 + i * 0.17));
    });
    // 星の輝き
    for (let i = 0; i < 4; i++) {
      const p = wrap(t * 2 + i / 4);
      if (p < 0.3) star(3 + hash(i, 4) * 16, 3 + hash(i, 5) * 11, p < 0.15 ? 1 : 0, "#eaaa22");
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
return coin_shower_effect_8bit;
},
function(){
const sai_weapon_8bit = (() => {
  // 琉球の釵　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2; // 周囲に1pxの余白
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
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
    const spin = t < 0.5 ? 1 : Math.cos(TAU * ease((t - 0.5) * 2));
    const wv = Math.abs(spin) > 0.66 ? 2 : Math.abs(spin) > 0.25 ? 1 : 0;
    const glint = t < 0.5 ? Math.floor(t * 2 * 14) : -9;
    const sai = (m, lag) => {
      const D = (x, y, c) => P(m ? 21 - x : x, y, c);
      // 左右の鉤
      if (wv === 2) for (const [x, y] of [[5, 13], [5, 12], [5, 11], [6, 10], [9, 17], [10, 17], [11, 17], [12, 16]]) D(x, y, y > 14 ? "#7a86a8" : "#aab8d4");
      if (wv === 1) for (const [x, y] of [[6, 13], [6, 12], [7, 11], [9, 16], [10, 16], [11, 15]]) D(x, y, "#aab8d4");
      D(6, 14, "#aab8d4"); D(8, 16, "#aab8d4");
      // 中央の刃
      for (let i = 0; i <= 10; i++) {
        const on = Math.abs(i - glint + lag) < 2;
        D(8 + i, 14 - i, on ? "#ffffff" : "#d6e2f4");
        if (i < 9) D(9 + i, 14 - i, on ? "#ffffff" : "#7a86a8");
      }
      // 鍔と紺の巻き柄
      D(6, 15, "#ffd447"); D(7, 15, "#ffd447"); D(7, 14, "#ffd447"); D(8, 15, "#b97a17");
      for (let i = 0; i < 3; i++) {
        D(5 - i, 16 + i, i % 2 ? "#181c48" : "#2f73cc");
        D(6 - i, 16 + i, "#23489a");
      }
      D(2, 18, "#ffd447"); D(2, 19, "#eaaa22"); D(3, 19, "#b97a17");
    };
    sai(true, 4);
    sai(false, 0);
    if (t > 0.38 && t < 0.58) { const r = t < 0.43 || t > 0.52 ? 1 : 2; star(18, 3, r, "#aab8d4"); star(3, 3, r - 1, "#aab8d4"); }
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
return sai_weapon_8bit;
},
function(){
const katsuobushi_shaver_8bit = (() => {
  // 鰹節削り器　12fps・48コマ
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
  const wrap = (v) => v - Math.floor(v);

  function scene(f, t) {
    const slide = Math.sin(TAU * t * 2);
    const bx = Math.round(10 + 2.4 * slide);
    // 箱
    R(2, 12, 15, 7, "#a26030"); R(3, 11, 13, 1, "#efbb72"); R(2, 12, 15, 1, "#cb8a47");
    R(16, 12, 1, 7, "#754024"); R(2, 19, 2, 1, "#754024"); R(15, 19, 2, 1, "#754024");
    // 刃
    R(7, 11, 7, 1, "#ffffff"); R(7, 12, 7, 1, "#7a86a8");
    // 開いた引き出しと削り節
    R(3, 14, 13, 2, "#4a2418");
    for (let x = 3; x <= 15; x++) P(x, 15 - (x % 3 === 1 ? 1 : 0), x % 2 ? "#ffc4b4" : "#f49c98");
    for (let x = 4; x <= 14; x += 4) P(x, 15, "#d8707c");
    R(2, 16, 15, 3, "#cb8a47"); R(2, 16, 15, 1, "#efbb72"); R(9, 17, 2, 2, "#ffd447");
    // 鰹節の塊
    R(bx - 4, 6, 10, 4, "#754024"); R(bx - 5, 7, 12, 2, "#754024");
    R(bx - 3, 5, 8, 1, "#a26030"); R(bx - 3, 6, 5, 1, "#cb8a47");
    R(bx - 3, 10, 9, 1, "#cc2a34"); P(bx + 3, 7, "#bb8a58"); P(bx - 1, 8, "#4a2418");
    // 往復の線
    if (Math.cos(TAU * t * 2) > 0.5) { FX(bx - 7, 6, "#7b859c"); FX(bx - 8, 6, "#7b859c"); FX(bx - 7, 9, "#7b859c"); }
    if (Math.cos(TAU * t * 2) < -0.5) { FX(bx + 8, 6, "#7b859c"); FX(bx + 9, 6, "#7b859c"); FX(bx + 8, 9, "#7b859c"); }
    // ふわりと舞う削り節
    for (let k = 0; k < 3; k++) {
      const p = wrap(t * 2 + k / 3);
      const x = 15 + p * 3, y = 11 + p * p * 7 - Math.sin(p * Math.PI) * 2;
      R(x, y, 2, 1, "#ffc4b4"); P(x + (k % 2), y + 1, "#d8707c");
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
return katsuobushi_shaver_8bit;
}
]);
