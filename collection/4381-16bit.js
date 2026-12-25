window.pixelBatch("4381-16bit",[
function(){
const bagatelle_board_16bit = (() => {
  // コリントゲーム
  const S = 76, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = base, CL = null;
  const K = "#251728";
  const RED = ["#5e1022", "#94192c", "#cc2a34", "#ee4b41", "#ff8a6a"];
  const ORG = ["#7c2e14", "#b74a18", "#ea701c", "#ff9a30", "#ffc766"];
  const GLD = ["#7a4a10", "#b97a17", "#eaaa22", "#ffd447", "#fff3a8"];
  const GRN = ["#173f2c", "#22673a", "#369447", "#62bd50", "#aee372"];
  const TEA = ["#0f3b4a", "#15636b", "#1f918c", "#45bdaa", "#a8ead0"];
  const BLU = ["#172a5c", "#23489a", "#2f73cc", "#51a5ea", "#a8dcff"];
  const NAV = ["#0e1030", "#181c48", "#262d68", "#39468c", "#6070b4"];
  const PNK = ["#8c2f5c", "#c4507c", "#ee7ea0", "#ffaec0", "#ffdbe2"];
  const WOD = ["#4a2418", "#754024", "#a26030", "#cb8a47", "#efbb72"];
  const TAN = ["#8a5c3c", "#bb8a58", "#dfb47c", "#f4d6a0", "#fff0cc"];
  const GRY = ["#333749", "#525a70", "#7b859c", "#a9b3c6", "#dbe2ee"];
  const SLV = ["#4a5272", "#7a86a8", "#aab8d4", "#d6e2f4", "#ffffff"];
  const BLK = ["#141019", "#231d2e", "#383148", "#534c68", "#7d7896"];
  const WHT = ["#9a93ac", "#c4bfd2", "#e4e0ea", "#f7f4f4", "#ffffff"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < -O || y < -O || x >= S - O || y >= S - O || !c) return;
    if (CL && (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3])) return;
    g[(y + O) * S + x + O] = c;
  }
  function get(x, y) { return g[(y + O) * S + x + O]; }
  function val(c, x, y) { return typeof c === "function" ? c(x, y) : c; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, val(c, x + i, y + j));
  }
  // 楕円。配列を渡すと左上光源の立体陰影になる
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          const k = Math.floor((v + 0.15) * 4.6);
          px(x, y, c[k < 0 ? 0 : k > 4 ? 4 : k]);
        } else px(x, y, val(c, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let ins = false;
        const sx = x + 0.01, sy = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) px(x, y, val(c, x, y));
      }
    }
  }
  // 太さのある線
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0;
    if (r <= 0.5) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) px(x0 + dx * i / n, y0 + dy * i / n, c);
      return;
    }
    const L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
        if (ex * ex + ey * ey <= r * r) px(x, y, val(c, x, y));
      }
    }
  }
  // 面取りした箱
  function box(x, y, w, h, r) {
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]);
    rect(x, y + 1, 1, h - 1, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  // 縦向き円柱 / 横向き円柱
  const CYL = [1, 2, 3, 4, 3, 2, 2, 1, 0];
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) rect(x + i, y, 1, h, r[CYL[Math.floor(i * CYL.length / w)]]);
  }
  function hcyl(x, y, w, h, r) {
    for (let i = 0; i < h; i++) rect(x, y + i, w, 1, r[CYL[Math.floor(i * CYL.length / h)]]);
  }
  // 回転座標系で塗る（u が軸方向、v が直交方向）
  function rot(cx, cy, a, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = -O; y < S - O; y++) {
      for (let x = -O; x < S - O; x++) {
        const dx = x - cx, dy = y - cy;
        const col = fn(dx * c + dy * s, -dx * s + dy * c, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  // 輪郭線つきのレイヤー
  function part(fn, ol = K) {
    layer.fill(null);
    g = layer;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) px(x - O, y - O, ol);
      }
    }
  }
  function star(x, y, r, c = GLD[4], c2 = GLD[3]) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 : c;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, "#ffffff");
  }
  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = base[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    part(() => {
      poly([[16, 5], [56, 5], [67, 62], [5, 62]], WOD[2]);
      rect(5, 62, 63, 5, WOD[1]);
      rect(6, 62, 61, 1, WOD[4]);
    });
    part(() => {
      ell(36, 19, 19, 11, TAN[2]);
      poly([[17, 19], [55, 19], [62, 59], [10, 59]], (x, y) => (x + Math.floor(y / 7)) % 9 === 0 ? TAN[1] : TAN[2]);
    }, WOD[0]);
    // 打ち出しレーンの仕切り
    ln(48, 24, 54, 59, 0.8, WOD[1]);
    ln(47, 24, 53, 59, 0.5, WOD[4]);
    // 得点穴
    const holes = [[18, 53, RED], [28, 53, BLU], [38, 53, GRN], [47, 53, RED], [33, 32, GLD]];
    for (const [x, y, col] of holes) {
      ell(x, y, 4.6, 3.6, col[2]);
      ell(x, y - 0.5, 3.8, 2.8, col[3]);
      ell(x, y, 2.8, 2.1, K);
      ln(x - 2, y + 1, x + 2, y + 1, 0.5, WOD[0]);
    }
    // 釘
    const pins = [[24, 20], [33, 17], [42, 20], [20, 30], [26, 26], [40, 26], [45, 33], [18, 40], [26, 38], [34, 41], [42, 39], [49, 44], [22, 46], [31, 47], [40, 47], [14, 49], [28, 33], [38, 34]];
    for (const [x, y] of pins) { px(x + 1, y + 1, WOD[1]); px(x + 2, y + 1, WOD[1]); rect(x, y - 1, 2, 2, SLV[2]); px(x, y - 1, "#ffffff"); px(x + 1, y, SLV[0]); }
    // 玉の道筋
    const path = [[0, 56, 50], [8, 56, 50], [14, 51, 22], [18, 42, 12], [22, 31, 11], [26, 23, 17], [29, 29, 23], [32, 23, 30], [35, 31, 37], [38, 27, 43], [41, 32, 44], [44, 28, 53], [47, 28, 53]];
    let bx = 56, by = 50;
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i], b = path[i + 1];
      if (f >= a[0] && f <= b[0]) {
        const u = (f - a[0]) / (b[0] - a[0]);
        bx = a[1] + (b[1] - a[1]) * u;
        by = a[2] + (b[2] - a[2]) * u - (i > 4 ? Math.sin(u * Math.PI) * 2 : 0);
      }
    }
    // ばね式の打ち出し棒
    const pull = f >= 40 ? 4 * ease((f - 40) / 6) : f < 6 ? 4 : f < 8 ? 0 : 0;
    const top = 54 + Math.round(pull);
    part(() => {
      for (let y = top; y < 64; y += 2) rect(54 + (y - top) / 6, y, 5, 1, SLV[2]);
      rect(54, top - 1, 5, 2, SLV[3]);
      rect(56, 63, 3, 2 + Math.round(pull / 2), SLV[1]);
      ell(57.5, 65 + Math.round(pull / 2), 3, 2.4, RED);
    });
    if (f >= 46) by = 50 + pull;
    if (f < 6) by = 54;
    if (f >= 6 && f < 8) by = 50;
    part(() => { ell(bx, by, 3.2, 3.2, SLV); });
    px(bx - 1, by - 1, "#ffffff");
    if (f >= 44 || f < 2) { if (f >= 44) star(28, 53, 1); }
    if (f > 25 && f < 29) star(26, 17, 2);
    if (f > 34 && f < 38) star(32, 38, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(null);
    g = base;
    CL = null;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return bagatelle_board_16bit;
},
function(){
const cherry_blossom_river_16bit = (() => {
  // 桜並木の川辺
  const S = 76, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = base, CL = null;
  const K = "#251728";
  const RED = ["#5e1022", "#94192c", "#cc2a34", "#ee4b41", "#ff8a6a"];
  const ORG = ["#7c2e14", "#b74a18", "#ea701c", "#ff9a30", "#ffc766"];
  const GLD = ["#7a4a10", "#b97a17", "#eaaa22", "#ffd447", "#fff3a8"];
  const GRN = ["#173f2c", "#22673a", "#369447", "#62bd50", "#aee372"];
  const TEA = ["#0f3b4a", "#15636b", "#1f918c", "#45bdaa", "#a8ead0"];
  const BLU = ["#172a5c", "#23489a", "#2f73cc", "#51a5ea", "#a8dcff"];
  const NAV = ["#0e1030", "#181c48", "#262d68", "#39468c", "#6070b4"];
  const PNK = ["#8c2f5c", "#c4507c", "#ee7ea0", "#ffaec0", "#ffdbe2"];
  const WOD = ["#4a2418", "#754024", "#a26030", "#cb8a47", "#efbb72"];
  const TAN = ["#8a5c3c", "#bb8a58", "#dfb47c", "#f4d6a0", "#fff0cc"];
  const GRY = ["#333749", "#525a70", "#7b859c", "#a9b3c6", "#dbe2ee"];
  const SLV = ["#4a5272", "#7a86a8", "#aab8d4", "#d6e2f4", "#ffffff"];
  const BLK = ["#141019", "#231d2e", "#383148", "#534c68", "#7d7896"];
  const WHT = ["#9a93ac", "#c4bfd2", "#e4e0ea", "#f7f4f4", "#ffffff"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < -O || y < -O || x >= S - O || y >= S - O || !c) return;
    if (CL && (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3])) return;
    g[(y + O) * S + x + O] = c;
  }
  function get(x, y) { return g[(y + O) * S + x + O]; }
  function val(c, x, y) { return typeof c === "function" ? c(x, y) : c; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, val(c, x + i, y + j));
  }
  // 楕円。配列を渡すと左上光源の立体陰影になる
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          const k = Math.floor((v + 0.15) * 4.6);
          px(x, y, c[k < 0 ? 0 : k > 4 ? 4 : k]);
        } else px(x, y, val(c, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let ins = false;
        const sx = x + 0.01, sy = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) px(x, y, val(c, x, y));
      }
    }
  }
  // 太さのある線
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0;
    if (r <= 0.5) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) px(x0 + dx * i / n, y0 + dy * i / n, c);
      return;
    }
    const L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
        if (ex * ex + ey * ey <= r * r) px(x, y, val(c, x, y));
      }
    }
  }
  // 面取りした箱
  function box(x, y, w, h, r) {
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]);
    rect(x, y + 1, 1, h - 1, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  // 縦向き円柱 / 横向き円柱
  const CYL = [1, 2, 3, 4, 3, 2, 2, 1, 0];
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) rect(x + i, y, 1, h, r[CYL[Math.floor(i * CYL.length / w)]]);
  }
  function hcyl(x, y, w, h, r) {
    for (let i = 0; i < h; i++) rect(x, y + i, w, 1, r[CYL[Math.floor(i * CYL.length / h)]]);
  }
  // 回転座標系で塗る（u が軸方向、v が直交方向）
  function rot(cx, cy, a, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = -O; y < S - O; y++) {
      for (let x = -O; x < S - O; x++) {
        const dx = x - cx, dy = y - cy;
        const col = fn(dx * c + dy * s, -dx * s + dy * c, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  // 輪郭線つきのレイヤー
  function part(fn, ol = K) {
    layer.fill(null);
    g = layer;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) px(x - O, y - O, ol);
      }
    }
  }
  function star(x, y, r, c = GLD[4], c2 = GLD[3]) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 : c;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, "#ffffff");
  }
  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = base[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    part(() => { rect(5, 7, 62, 58, K); rect(4, 8, 64, 56, K); });
    CL = [5, 8, 66, 63];
    rect(4, 7, 64, 26, (x, y) => y < 13 ? BLU[3] : y < 19 ? (y < 15 && (x + y) % 2 ? BLU[3] : "#7cc4f4") : y < 25 ? BLU[4] : "#d8f0ff");
    ell(20, 34, 22, 10, "#9ab8d8");
    ell(52, 35, 24, 11, "#86a4c8");
    ell(36, 34, 30, 4, PNK[3]);
    for (let i = 0; i < 40; i++) px(8 + hash(i) * 56, 30 + hash(i, 1) * 5, i % 2 ? PNK[4] : PNK[2]);
    // 川面
    rect(4, 34, 64, 31, (x, y) => y < 38 ? BLU[4] : y < 46 ? BLU[3] : y < 56 ? BLU[2] : "#2a62b4");
    for (let i = 0; i < 16; i++) {
      const x = 16 + hash(i, 2) * 40 + Math.round(2 * Math.sin(TAU * t + i)), y = 41 + Math.floor(hash(i, 3) * 22);
      ln(x, y, x + 3, y, 0.5, i % 3 ? BLU[4] : "#ffffff");
    }
    ell(36, 45, 13, 3, "#4f8fd0");
    // 両岸
    poly([[4, 33], [27, 34], [19, 45], [13, 55], [11, 65], [4, 65]], GRN[2]);
    poly([[68, 33], [45, 34], [53, 45], [59, 55], [61, 65], [68, 65]], GRN[1]);
    ln(27, 35, 19, 45, 0.5, GRN[4]); ln(19, 45, 13, 55, 0.5, GRN[4]); ln(13, 55, 11, 64, 0.5, GRN[4]);
    ln(45, 35, 53, 45, 0.8, TAN[1]); ln(53, 45, 59, 55, 0.8, TAN[1]); ln(59, 55, 61, 64, 0.8, TAN[1]);
    // 赤い橋
    part(() => {
      for (let x = 17; x <= 55; x++) {
        const y = 37 - Math.round(6 * Math.sin((x - 17) / 38 * Math.PI));
        rect(x, y, 1, 3, RED[2]); px(x, y, RED[4]); px(x, y + 2, RED[0]);
        px(x, y - 4, RED[3]);
        if ((x - 17) % 6 === 1) rect(x, y - 5, 2, 5, RED[2]);
      }
      rect(24, 36, 2, 7, RED[1]); rect(46, 36, 2, 7, RED[1]);
    });
    ln(23, 44, 27, 44, 0.5, RED[1]); ln(45, 44, 49, 44, 0.5, RED[1]); ln(24, 46, 26, 46, 0.5, RED[1]); ln(46, 46, 48, 46, 0.5, RED[1]);
    // 桜の幹と満開の枝
    part(() => { ln(10, 52, 8, 26, 2.2, WOD[1]); ln(8, 32, 20, 24, 1.2, WOD[1]); });
    part(() => { ln(62, 54, 64, 24, 2.4, WOD[0]); ln(64, 32, 52, 22, 1.2, WOD[0]); });
    const bloom = (x, y, r, s) => {
      part(() => {
        ell(x, y, r, r * 0.8, PNK[2]);
        ell(x - 1, y - 1, r * 0.8, r * 0.6, PNK[3]);
        ell(x - r * 0.35, y - r * 0.3, r * 0.45, r * 0.3, PNK[4]);
        for (let i = 0; i < r * 3; i++) px(x + (hash(i, s) - 0.5) * r * 1.6, y + (hash(i, s + 1) - 0.5) * r * 1.2, [PNK[4], PNK[1], PNK[4], "#ffffff"][i % 4]);
      }, PNK[0]);
    };
    bloom(9, 15, 9, 1); bloom(20, 12, 7, 2); bloom(8, 26, 8, 3); bloom(20, 24, 7, 4); bloom(27, 17, 5, 9);
    bloom(63, 15, 10, 5); bloom(51, 12, 6, 6); bloom(63, 28, 8, 7); bloom(52, 22, 7, 8);
    // 舞う花びら
    for (let i = 0; i < 16; i++) {
      const p = wrap(hash(i, 5) + t);
      const x = 12 + hash(i, 6) * 46 + 4 * Math.sin(TAU * (t + hash(i))) , y = 14 + p * 34;
      px(x, y, PNK[3]); px(x + 1, y, PNK[4]); if (f % 8 < 4) px(x, y + 1, PNK[2]); else px(x + 1, y - 1, PNK[2]);
    }
    // 水面を流れる花びら
    for (let i = 0; i < 14; i++) {
      const p = wrap(hash(i, 8) + t);
      const y = 45 + p * 20, x = 36 + (hash(i, 9) - 0.5) * (14 + p * 30) + Math.sin(TAU * t + i) * 1.5;
      px(x, y, PNK[3]); px(x + 1, y, PNK[4]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(null);
    g = base;
    CL = null;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return cherry_blossom_river_16bit;
},
function(){
const milkyway_mountain_hut_16bit = (() => {
  // 天の川と山小屋
  const S = 76, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = base, CL = null;
  const K = "#251728";
  const RED = ["#5e1022", "#94192c", "#cc2a34", "#ee4b41", "#ff8a6a"];
  const ORG = ["#7c2e14", "#b74a18", "#ea701c", "#ff9a30", "#ffc766"];
  const GLD = ["#7a4a10", "#b97a17", "#eaaa22", "#ffd447", "#fff3a8"];
  const GRN = ["#173f2c", "#22673a", "#369447", "#62bd50", "#aee372"];
  const TEA = ["#0f3b4a", "#15636b", "#1f918c", "#45bdaa", "#a8ead0"];
  const BLU = ["#172a5c", "#23489a", "#2f73cc", "#51a5ea", "#a8dcff"];
  const NAV = ["#0e1030", "#181c48", "#262d68", "#39468c", "#6070b4"];
  const PNK = ["#8c2f5c", "#c4507c", "#ee7ea0", "#ffaec0", "#ffdbe2"];
  const WOD = ["#4a2418", "#754024", "#a26030", "#cb8a47", "#efbb72"];
  const TAN = ["#8a5c3c", "#bb8a58", "#dfb47c", "#f4d6a0", "#fff0cc"];
  const GRY = ["#333749", "#525a70", "#7b859c", "#a9b3c6", "#dbe2ee"];
  const SLV = ["#4a5272", "#7a86a8", "#aab8d4", "#d6e2f4", "#ffffff"];
  const BLK = ["#141019", "#231d2e", "#383148", "#534c68", "#7d7896"];
  const WHT = ["#9a93ac", "#c4bfd2", "#e4e0ea", "#f7f4f4", "#ffffff"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < -O || y < -O || x >= S - O || y >= S - O || !c) return;
    if (CL && (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3])) return;
    g[(y + O) * S + x + O] = c;
  }
  function get(x, y) { return g[(y + O) * S + x + O]; }
  function val(c, x, y) { return typeof c === "function" ? c(x, y) : c; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, val(c, x + i, y + j));
  }
  // 楕円。配列を渡すと左上光源の立体陰影になる
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          const k = Math.floor((v + 0.15) * 4.6);
          px(x, y, c[k < 0 ? 0 : k > 4 ? 4 : k]);
        } else px(x, y, val(c, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let ins = false;
        const sx = x + 0.01, sy = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) px(x, y, val(c, x, y));
      }
    }
  }
  // 太さのある線
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0;
    if (r <= 0.5) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) px(x0 + dx * i / n, y0 + dy * i / n, c);
      return;
    }
    const L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
        if (ex * ex + ey * ey <= r * r) px(x, y, val(c, x, y));
      }
    }
  }
  // 面取りした箱
  function box(x, y, w, h, r) {
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]);
    rect(x, y + 1, 1, h - 1, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  // 縦向き円柱 / 横向き円柱
  const CYL = [1, 2, 3, 4, 3, 2, 2, 1, 0];
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) rect(x + i, y, 1, h, r[CYL[Math.floor(i * CYL.length / w)]]);
  }
  function hcyl(x, y, w, h, r) {
    for (let i = 0; i < h; i++) rect(x, y + i, w, 1, r[CYL[Math.floor(i * CYL.length / h)]]);
  }
  // 回転座標系で塗る（u が軸方向、v が直交方向）
  function rot(cx, cy, a, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = -O; y < S - O; y++) {
      for (let x = -O; x < S - O; x++) {
        const dx = x - cx, dy = y - cy;
        const col = fn(dx * c + dy * s, -dx * s + dy * c, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  // 輪郭線つきのレイヤー
  function part(fn, ol = K) {
    layer.fill(null);
    g = layer;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) px(x - O, y - O, ol);
      }
    }
  }
  function star(x, y, r, c = GLD[4], c2 = GLD[3]) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 : c;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, "#ffffff");
  }
  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = base[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    part(() => { rect(5, 7, 62, 58, K); rect(4, 8, 64, 56, K); });
    CL = [5, 8, 66, 63];
    rect(4, 7, 64, 58, (x, y) => y < 22 ? NAV[0] : y < 34 ? NAV[1] : y < 46 ? NAV[2] : NAV[3]);
    // 天の川
    for (let y = 8; y < 50; y++) {
      for (let x = 5; x < 67; x++) {
        const d = (y - (50 - x * 0.62)) * 0.85 + 2.5 * Math.sin(x * 0.23) + (hash(x, y) - 0.5) * 3;
        const a = Math.abs(d);
        if (a < 3) px(x, y, hash(y, x) < 0.45 ? "#a7a4e4" : "#6a68b8");
        else if (a < 6) px(x, y, hash(y, x) < 0.55 ? "#4c4a94" : "#39468c");
        else if (a < 9 && (x + y) % 2 === 0) px(x, y, "#343578");
        if (Math.abs(d - 1) < 1.2 && hash(x + 3, y) < 0.3) px(x, y, "#2c2a62");
        if (a < 4 && hash(x, y + 7) < 0.09) px(x, y, "#f4ecff");
      }
    }
    for (let i = 0; i < 46; i++) {
      const x = 6 + Math.floor(hash(i, 1) * 60), y = 9 + Math.floor(hash(i, 2) * 34);
      const tw = wrap(t * 2 + hash(i, 3));
      if (i < 9) { if (tw < 0.5) star(x, y, tw < 0.25 ? 2 : 1, "#dfe8ff", "#8ea4e0"); else px(x, y, "#ffffff"); }
      else px(x, y, tw < 0.7 ? (i % 3 ? "#dfe8ff" : "#ffe9b0") : "#6070b4");
    }
    // 流れ星
    if (f >= 14 && f < 28) {
      const p = (f - 14) / 13;
      const x = 14 + p * 40, y = 10 + p * 17;
      const len = 13 * Math.sin(Math.PI * clamp(p * 0.9 + 0.05));
      ln(x - len, y - len * 0.42, x, y, 0.5, "#8ea4e0");
      ln(x - len * 0.5, y - len * 0.21, x, y, 0.5, "#ffffff");
      star(x, y, 1);
    }
    // 稜線
    poly([[4, 50], [13, 40], [20, 45], [31, 34], [39, 43], [46, 39], [55, 46], [62, 38], [68, 43], [68, 65], [4, 65]], "#14142c");
    ln(13, 40, 20, 45, 0.5, NAV[4]); ln(31, 34, 25, 40, 0.5, NAV[4]); ln(31, 34, 39, 43, 0.5, NAV[3]); ln(62, 38, 57, 44, 0.5, NAV[3]);
    poly([[4, 55], [22, 51], [42, 55], [68, 50], [68, 65], [4, 65]], "#0a0a18");
    for (const [tx, ty, h] of [[9, 62, 14], [15, 63, 10], [62, 61, 13], [56, 63, 9]]) {
      for (let j = 0; j < h; j++) rect(tx - Math.floor((j % 4 + j / 3) / 2), ty - h + j, Math.floor((j % 4 + j / 3) / 2) * 2 + 1, 1, "#10222a");
    }
    // 山小屋
    part(() => {
      box(25, 49, 22, 13, WOD);
      for (let y = 52; y < 61; y += 3) rect(25, y, 21, 1, WOD[1]);
      rect(42, 43, 4, 6, GRY[1]);
    });
    part(() => { poly([[21, 50], [36, 40], [51, 50]], (x, y) => y > 47 ? RED[0] : x < 36 ? RED[1] : RED[0]); ln(23, 49, 36, 41, 0.5, RED[3]); }, "#000000");
    const fl = f % 10 < 2 ? GLD[2] : GLD[3];
    part(() => { rect(28, 52, 7, 6, fl); rect(31, 52, 1, 6, WOD[0]); rect(28, 55, 7, 1, WOD[0]); px(29, 53, GLD[4]); px(30, 53, GLD[4]); }, WOD[0]);
    part(() => { rect(39, 53, 5, 9, WOD[1]); rect(40, 54, 3, 3, fl); px(42, 58, GLD[4]); }, WOD[0]);
    rect(27, 62, 10, 1, "#8a6420"); rect(29, 63, 6, 1, "#5c4418"); rect(38, 62, 7, 1, "#8a6420");
    for (let k = 0; k < 3; k++) {
      const p = wrap(t * 2 + k / 3);
      ell(44 + p * 6, 41 - p * 9, 1 + p * 1.3, 1 + p, p < 0.6 ? GRY[2] : GRY[1]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(null);
    g = base;
    CL = null;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return milkyway_mountain_hut_16bit;
},
function(){
const autumn_railway_gorge_16bit = (() => {
  // 紅葉渓谷の鉄橋
  const S = 76, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = base, CL = null;
  const K = "#251728";
  const RED = ["#5e1022", "#94192c", "#cc2a34", "#ee4b41", "#ff8a6a"];
  const ORG = ["#7c2e14", "#b74a18", "#ea701c", "#ff9a30", "#ffc766"];
  const GLD = ["#7a4a10", "#b97a17", "#eaaa22", "#ffd447", "#fff3a8"];
  const GRN = ["#173f2c", "#22673a", "#369447", "#62bd50", "#aee372"];
  const TEA = ["#0f3b4a", "#15636b", "#1f918c", "#45bdaa", "#a8ead0"];
  const BLU = ["#172a5c", "#23489a", "#2f73cc", "#51a5ea", "#a8dcff"];
  const NAV = ["#0e1030", "#181c48", "#262d68", "#39468c", "#6070b4"];
  const PNK = ["#8c2f5c", "#c4507c", "#ee7ea0", "#ffaec0", "#ffdbe2"];
  const WOD = ["#4a2418", "#754024", "#a26030", "#cb8a47", "#efbb72"];
  const TAN = ["#8a5c3c", "#bb8a58", "#dfb47c", "#f4d6a0", "#fff0cc"];
  const GRY = ["#333749", "#525a70", "#7b859c", "#a9b3c6", "#dbe2ee"];
  const SLV = ["#4a5272", "#7a86a8", "#aab8d4", "#d6e2f4", "#ffffff"];
  const BLK = ["#141019", "#231d2e", "#383148", "#534c68", "#7d7896"];
  const WHT = ["#9a93ac", "#c4bfd2", "#e4e0ea", "#f7f4f4", "#ffffff"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < -O || y < -O || x >= S - O || y >= S - O || !c) return;
    if (CL && (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3])) return;
    g[(y + O) * S + x + O] = c;
  }
  function get(x, y) { return g[(y + O) * S + x + O]; }
  function val(c, x, y) { return typeof c === "function" ? c(x, y) : c; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, val(c, x + i, y + j));
  }
  // 楕円。配列を渡すと左上光源の立体陰影になる
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          const k = Math.floor((v + 0.15) * 4.6);
          px(x, y, c[k < 0 ? 0 : k > 4 ? 4 : k]);
        } else px(x, y, val(c, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let ins = false;
        const sx = x + 0.01, sy = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) px(x, y, val(c, x, y));
      }
    }
  }
  // 太さのある線
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0;
    if (r <= 0.5) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) px(x0 + dx * i / n, y0 + dy * i / n, c);
      return;
    }
    const L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
        if (ex * ex + ey * ey <= r * r) px(x, y, val(c, x, y));
      }
    }
  }
  // 面取りした箱
  function box(x, y, w, h, r) {
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]);
    rect(x, y + 1, 1, h - 1, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  // 縦向き円柱 / 横向き円柱
  const CYL = [1, 2, 3, 4, 3, 2, 2, 1, 0];
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) rect(x + i, y, 1, h, r[CYL[Math.floor(i * CYL.length / w)]]);
  }
  function hcyl(x, y, w, h, r) {
    for (let i = 0; i < h; i++) rect(x, y + i, w, 1, r[CYL[Math.floor(i * CYL.length / h)]]);
  }
  // 回転座標系で塗る（u が軸方向、v が直交方向）
  function rot(cx, cy, a, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = -O; y < S - O; y++) {
      for (let x = -O; x < S - O; x++) {
        const dx = x - cx, dy = y - cy;
        const col = fn(dx * c + dy * s, -dx * s + dy * c, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  // 輪郭線つきのレイヤー
  function part(fn, ol = K) {
    layer.fill(null);
    g = layer;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) px(x - O, y - O, ol);
      }
    }
  }
  function star(x, y, r, c = GLD[4], c2 = GLD[3]) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 : c;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, "#ffffff");
  }
  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = base[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    part(() => { rect(5, 7, 62, 58, K); rect(4, 8, 64, 56, K); });
    CL = [5, 8, 66, 63];
    rect(4, 7, 64, 58, (x, y) => y < 16 ? BLU[3] : y < 24 ? BLU[4] : "#d8f0ff");
    ell(46, 14, 8, 3, "#ffffff"); ell(51, 16, 7, 2.5, "#ffffff"); ell(40, 16, 6, 2, "#ffffff");
    poly([[14, 38], [30, 22], [38, 28], [46, 21], [60, 38]], "#8c7ab0");
    // 両側の山肌
    const leafC = [RED[2], ORG[2], ORG[3], RED[3], GLD[2], RED[1]];
    const hill = (pts, seed, x0, x1) => {
      poly(pts, ORG[1]);
      for (let i = 0; i < 90; i++) {
        const x = x0 + hash(i, seed) * (x1 - x0), y = 16 + (i / 90) * 48 + hash(i, seed + 1) * 3;
        const xi = Math.round(x), yi = Math.round(y);
        if (xi < 5 || xi > 66 || yi > 63 || get(xi, yi) === undefined) continue;
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const p = pts[a], q = pts[b];
          if ((p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]) inside = !inside;
        }
        if (!inside) continue;
        const col = leafC[Math.floor(hash(i, seed + 2) * 6)];
        ell(x, y, 3, 2.6, col);
        px(x - 1, y - 1, GLD[3]); px(x + 1, y + 2, RED[0]); px(x, y + 2, RED[0]);
      }
    };
    hill([[4, 17], [12, 20], [22, 33], [27, 46], [30, 65], [4, 65]], 3, 4, 28);
    hill([[68, 19], [60, 23], [51, 34], [46, 48], [42, 65], [68, 65]], 11, 44, 68);
    // 川
    poly([[33, 44], [39, 44], [42, 54], [50, 65], [22, 65], [31, 54]], BLU[2]);
    poly([[35, 45], [37, 45], [39, 54], [43, 65], [31, 65], [34, 54]], BLU[3]);
    for (let i = 0; i < 7; i++) {
      const p = wrap(t + i / 7);
      const y = 45 + p * 19, x = 36 + (hash(i, 4) - 0.5) * (3 + p * 14);
      ln(x - 1, y, x + 1, y, 0.5, "#ffffff");
    }
    // 鉄橋
    part(() => {
      rect(4, 37, 64, 3, RED[2]);
      rect(4, 37, 64, 1, RED[4]);
      for (let x = 4; x < 68; x += 8) { ln(x, 40, x + 4, 45, 0.5, RED[2]); ln(x + 4, 45, x + 8, 40, 0.5, RED[2]); }
      rect(4, 45, 64, 1, RED[1]);
      for (const x of [22, 48]) { ln(x, 45, x - 3, 60, 1, RED[1]); ln(x + 2, 45, x + 5, 60, 1, RED[1]); ln(x - 1, 53, x + 3, 53, 0.5, RED[1]); }
    }, RED[0]);
    // 二両の列車
    const tx = Math.round(-36 + t * 112);
    for (const [ox, col] of [[0, TEA], [17, GRN]]) {
      const x = tx + ox;
      part(() => {
        rect(x, 29, 15, 7, TAN[4]);
        rect(x, 33, 15, 3, col[2]);
        rect(x, 28, 15, 1, col[1]); rect(x + 1, 27, 13, 1, col[3]);
        for (let k = 2; k < 13; k += 4) { rect(x + k, 30, 3, 3, BLU[1]); px(x + k, 30, BLU[4]); }
        rect(x + 2, 36, 3, 1, K); rect(x + 10, 36, 3, 1, K);
        if (ox) { rect(x + 14, 33, 1, 2, GLD[4]); }
      });
    }
    rect(tx + 15, 33, 2, 1, K);
    // 散る紅葉
    for (let i = 0; i < 14; i++) {
      const p = wrap(hash(i, 14) + t);
      const x = 9 + hash(i, 15) * 52 + 3 * Math.sin(TAU * (p * 2 + hash(i))), y = 9 + p * 56;
      const col = leafC[i % 5];
      px(x, y, col); px(x + 1, y, col); if ((f + i) % 8 < 4) { px(x, y + 1, col); px(x - 1, y, GLD[3]); } else { px(x + 1, y - 1, col); px(x + 2, y, col); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(null);
    g = base;
    CL = null;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return autumn_railway_gorge_16bit;
},
function(){
const giant_branch_bridge_16bit = (() => {
  // 大樹の枝の橋
  const S = 76, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = base, CL = null;
  const K = "#251728";
  const RED = ["#5e1022", "#94192c", "#cc2a34", "#ee4b41", "#ff8a6a"];
  const ORG = ["#7c2e14", "#b74a18", "#ea701c", "#ff9a30", "#ffc766"];
  const GLD = ["#7a4a10", "#b97a17", "#eaaa22", "#ffd447", "#fff3a8"];
  const GRN = ["#173f2c", "#22673a", "#369447", "#62bd50", "#aee372"];
  const TEA = ["#0f3b4a", "#15636b", "#1f918c", "#45bdaa", "#a8ead0"];
  const BLU = ["#172a5c", "#23489a", "#2f73cc", "#51a5ea", "#a8dcff"];
  const NAV = ["#0e1030", "#181c48", "#262d68", "#39468c", "#6070b4"];
  const PNK = ["#8c2f5c", "#c4507c", "#ee7ea0", "#ffaec0", "#ffdbe2"];
  const WOD = ["#4a2418", "#754024", "#a26030", "#cb8a47", "#efbb72"];
  const TAN = ["#8a5c3c", "#bb8a58", "#dfb47c", "#f4d6a0", "#fff0cc"];
  const GRY = ["#333749", "#525a70", "#7b859c", "#a9b3c6", "#dbe2ee"];
  const SLV = ["#4a5272", "#7a86a8", "#aab8d4", "#d6e2f4", "#ffffff"];
  const BLK = ["#141019", "#231d2e", "#383148", "#534c68", "#7d7896"];
  const WHT = ["#9a93ac", "#c4bfd2", "#e4e0ea", "#f7f4f4", "#ffffff"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < -O || y < -O || x >= S - O || y >= S - O || !c) return;
    if (CL && (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3])) return;
    g[(y + O) * S + x + O] = c;
  }
  function get(x, y) { return g[(y + O) * S + x + O]; }
  function val(c, x, y) { return typeof c === "function" ? c(x, y) : c; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, val(c, x + i, y + j));
  }
  // 楕円。配列を渡すと左上光源の立体陰影になる
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          const k = Math.floor((v + 0.15) * 4.6);
          px(x, y, c[k < 0 ? 0 : k > 4 ? 4 : k]);
        } else px(x, y, val(c, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let ins = false;
        const sx = x + 0.01, sy = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) px(x, y, val(c, x, y));
      }
    }
  }
  // 太さのある線
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0;
    if (r <= 0.5) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) px(x0 + dx * i / n, y0 + dy * i / n, c);
      return;
    }
    const L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
        if (ex * ex + ey * ey <= r * r) px(x, y, val(c, x, y));
      }
    }
  }
  // 面取りした箱
  function box(x, y, w, h, r) {
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]);
    rect(x, y + 1, 1, h - 1, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  // 縦向き円柱 / 横向き円柱
  const CYL = [1, 2, 3, 4, 3, 2, 2, 1, 0];
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) rect(x + i, y, 1, h, r[CYL[Math.floor(i * CYL.length / w)]]);
  }
  function hcyl(x, y, w, h, r) {
    for (let i = 0; i < h; i++) rect(x, y + i, w, 1, r[CYL[Math.floor(i * CYL.length / h)]]);
  }
  // 回転座標系で塗る（u が軸方向、v が直交方向）
  function rot(cx, cy, a, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = -O; y < S - O; y++) {
      for (let x = -O; x < S - O; x++) {
        const dx = x - cx, dy = y - cy;
        const col = fn(dx * c + dy * s, -dx * s + dy * c, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  // 輪郭線つきのレイヤー
  function part(fn, ol = K) {
    layer.fill(null);
    g = layer;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) px(x - O, y - O, ol);
      }
    }
  }
  function star(x, y, r, c = GLD[4], c2 = GLD[3]) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 : c;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, "#ffffff");
  }
  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = base[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const sw = Math.sin(TAU * t);
    const leaf = (x, y, a, col = GRN) => {
      part(() => {
        rot(x, y, a, (u, v) => (u * u / 10 + v * v / 3 <= 1) ? (v < 0 ? col[3] : col[2]) : null);
        ln(x - Math.cos(a) * 2, y - Math.sin(a) * 2, x + Math.cos(a) * 2, y + Math.sin(a) * 2, 0.5, col[4]);
      }, GRN[0]);
    };
    // 左の古い幹
    part(() => {
      poly([[6, 12], [15, 14], [16, 58], [20, 66], [4, 66], [6, 55]], (x, y) => x < 9 ? WOD[2] : x > 13 ? WOD[0] : WOD[1]);
      ln(9, 16, 9, 34, 0.5, WOD[0]); ln(12, 48, 11, 62, 0.5, WOD[0]); ln(7, 20, 7, 50, 0.5, WOD[3]);
    });
    // 右の切り立つ岩
    part(() => {
      poly([[57, 38], [67, 37], [66, 66], [54, 66], [58, 52]], (x, y) => x < 60 ? GRY[3] : x > 63 ? GRY[1] : GRY[2]);
      ln(60, 46, 64, 54, 0.5, GRY[1]); ln(58, 60, 62, 58, 0.5, GRY[1]);
    });
    // 奥の葉
    for (const [x, y, a] of [[18, 16, -0.6], [23, 19, 0.4], [50, 21, -2.4], [55, 18, -1.2], [60, 24, 0.2]]) leaf(x, y + Math.round(sw * (x % 2 ? 0.6 : -0.6)), a, [GRN[0], GRN[0], GRN[1], GRN[2], GRN[3]]);
    part(() => { ln(20, 33, 18, 20, 1.2, WOD[1]); ln(52, 31, 56, 21, 1, WOD[1]); });
    // 太い枝の橋
    part(() => {
      for (let x = 8; x <= 66; x++) {
        const top = 31 + Math.round(2 * Math.sin((x - 8) / 58 * Math.PI) + 0.8 * Math.sin(x * 0.45));
        const bot = 45 + Math.round(2.5 * Math.sin((x - 8) / 58 * Math.PI) - (x - 8) / 16 + Math.sin(x * 0.3));
        for (let y = top; y <= bot; y++) {
          const v = (y - top) / (bot - top);
          let c = v < 0.18 ? WOD[4] : v < 0.4 ? WOD[3] : v < 0.7 ? WOD[2] : v < 0.88 ? WOD[1] : WOD[0];
          const s = Math.sin(y * 1.3 + Math.sin(x * 0.2) * 2);
          if (s > 0.85 && hash(Math.floor(x / 6), y) < 0.65) c = v < 0.4 ? WOD[2] : WOD[0];
          px(x, y, c);
        }
      }
      ell(31, 41, 4, 2.8, WOD[0]); ell(31, 41, 2.5, 1.5, WOD[2]); px(31, 41, WOD[0]);
    });
    part(() => { ell(66, 37.5, 2.5, 6, TAN[2]); ell(66, 37.5, 1.5, 4, TAN[1]); px(66, 37, WOD[1]); });
    // 苔
    part(() => {
      for (const [x, y, r] of [[15, 31, 5], [22, 33, 3.5], [40, 33, 4.5], [46, 34, 3], [59, 32, 3.5]]) {
        ell(x, y, r, 2.4, GRN);
        px(x - 1, y + 3, GRN[2]); px(x + 2, y + 2, GRN[2]); px(x - 1, y - 1, GRN[4]);
      }
    }, GRN[0]);
    // 揺れる蔓
    for (const [x, y, len, ph] of [[19, 44, 17, 0], [27, 46, 10, 1.7], [42, 46, 19, 3.1], [51, 45, 12, 4.5]]) {
      const off = (k) => Math.sin(TAU * t + ph) * 3 * (k / len) * (k / len) + Math.sin(k * 0.55) * 0.8;
      part(() => { for (let k = 0; k <= len; k++) { px(x + off(k), y + k, GRN[3]); px(x + off(k) + 1, y + k, GRN[1]); } }, GRN[0]);
      for (let k = 6; k <= len; k += 8) leaf(x + off(k) + (k % 4 ? 3 : -2), y + k, k % 4 ? 0.5 : 2.6);
      leaf(x + off(len), y + len + 2, 1.5);
    }
    // 上の葉
    for (const [x, y, a] of [[18, 20, -2.6], [13, 13, -1.8], [8, 12, 3.0], [10, 19, 2.6], [16, 10, -0.8], [57, 19, -0.3], [53, 26, 2.8], [35, 30, -1.2], [38, 31, -0.3]]) leaf(x + Math.round(sw * (y % 3 - 1) * 0.6), y, a + sw * 0.15);
    // 落ちる一枚
    const lx = 34 + 6 * Math.sin(TAU * t * 2), ly = 14 + t * 50;
    if (ly < 63) leaf(lx, ly, Math.sin(TAU * t * 2) * 1.2 + 0.4, t > 0.5 ? [GRN[0], GRN[2], GLD[2], GLD[3], GLD[4]] : GRN);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(null);
    g = base;
    CL = null;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return giant_branch_bridge_16bit;
},
function(){
const tombolo_sandbar_16bit = (() => {
  // 潮の引いた砂の道
  const S = 76, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = base, CL = null;
  const K = "#251728";
  const RED = ["#5e1022", "#94192c", "#cc2a34", "#ee4b41", "#ff8a6a"];
  const ORG = ["#7c2e14", "#b74a18", "#ea701c", "#ff9a30", "#ffc766"];
  const GLD = ["#7a4a10", "#b97a17", "#eaaa22", "#ffd447", "#fff3a8"];
  const GRN = ["#173f2c", "#22673a", "#369447", "#62bd50", "#aee372"];
  const TEA = ["#0f3b4a", "#15636b", "#1f918c", "#45bdaa", "#a8ead0"];
  const BLU = ["#172a5c", "#23489a", "#2f73cc", "#51a5ea", "#a8dcff"];
  const NAV = ["#0e1030", "#181c48", "#262d68", "#39468c", "#6070b4"];
  const PNK = ["#8c2f5c", "#c4507c", "#ee7ea0", "#ffaec0", "#ffdbe2"];
  const WOD = ["#4a2418", "#754024", "#a26030", "#cb8a47", "#efbb72"];
  const TAN = ["#8a5c3c", "#bb8a58", "#dfb47c", "#f4d6a0", "#fff0cc"];
  const GRY = ["#333749", "#525a70", "#7b859c", "#a9b3c6", "#dbe2ee"];
  const SLV = ["#4a5272", "#7a86a8", "#aab8d4", "#d6e2f4", "#ffffff"];
  const BLK = ["#141019", "#231d2e", "#383148", "#534c68", "#7d7896"];
  const WHT = ["#9a93ac", "#c4bfd2", "#e4e0ea", "#f7f4f4", "#ffffff"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < -O || y < -O || x >= S - O || y >= S - O || !c) return;
    if (CL && (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3])) return;
    g[(y + O) * S + x + O] = c;
  }
  function get(x, y) { return g[(y + O) * S + x + O]; }
  function val(c, x, y) { return typeof c === "function" ? c(x, y) : c; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, val(c, x + i, y + j));
  }
  // 楕円。配列を渡すと左上光源の立体陰影になる
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          const k = Math.floor((v + 0.15) * 4.6);
          px(x, y, c[k < 0 ? 0 : k > 4 ? 4 : k]);
        } else px(x, y, val(c, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let ins = false;
        const sx = x + 0.01, sy = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) px(x, y, val(c, x, y));
      }
    }
  }
  // 太さのある線
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0;
    if (r <= 0.5) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) px(x0 + dx * i / n, y0 + dy * i / n, c);
      return;
    }
    const L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
        if (ex * ex + ey * ey <= r * r) px(x, y, val(c, x, y));
      }
    }
  }
  // 面取りした箱
  function box(x, y, w, h, r) {
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]);
    rect(x, y + 1, 1, h - 1, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  // 縦向き円柱 / 横向き円柱
  const CYL = [1, 2, 3, 4, 3, 2, 2, 1, 0];
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) rect(x + i, y, 1, h, r[CYL[Math.floor(i * CYL.length / w)]]);
  }
  function hcyl(x, y, w, h, r) {
    for (let i = 0; i < h; i++) rect(x, y + i, w, 1, r[CYL[Math.floor(i * CYL.length / h)]]);
  }
  // 回転座標系で塗る（u が軸方向、v が直交方向）
  function rot(cx, cy, a, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = -O; y < S - O; y++) {
      for (let x = -O; x < S - O; x++) {
        const dx = x - cx, dy = y - cy;
        const col = fn(dx * c + dy * s, -dx * s + dy * c, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  // 輪郭線つきのレイヤー
  function part(fn, ol = K) {
    layer.fill(null);
    g = layer;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) px(x - O, y - O, ol);
      }
    }
  }
  function star(x, y, r, c = GLD[4], c2 = GLD[3]) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 : c;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, "#ffffff");
  }
  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = base[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    // 海の地形
    part(() => {
      ell(36, 45, 32, 21, TEA[0]);
      ell(36, 41, 32, 21, TEA[2]);
    });
    ell(36, 41, 30, 19, (x, y) => y < 30 ? TEA[1] : TEA[2]);
    const sand = (y) => {
      const u = (y - 26) / 36;
      return [36 + 7 * Math.sin(u * 4.2) * (1 - u * 0.4), 2.5 + 8 * u * u + 1.5 * (1 - u)];
    };
    for (let y = 26; y <= 61; y++) {
      const [cx, w] = sand(y);
      const tide = Math.sin(TAU * t + 0.2);
      const hw = w - tide * 1.2;
      rect(cx - hw - 4, y, Math.round(hw * 2 + 9), 1, TEA[3]);
      rect(cx - hw - 2, y, Math.round(hw * 2 + 5), 1, TEA[4]);
      rect(cx - hw, y, Math.round(hw * 2 + 1), 1, TAN[3]);
      rect(cx - hw + 1, y, Math.round(hw * 2 - 1), 1, TAN[4]);
      px(cx + hw, y, TAN[2]);
    }
    for (let i = 0; i < 26; i++) {
      const y = 30 + Math.floor(hash(i, 1) * 31), [cx, w] = sand(y);
      const x = cx + (hash(i, 2) - 0.5) * w * 1.4;
      px(x, y, i % 3 ? TAN[2] : WHT[4]);
    }
    // 両側から寄せる小波
    for (let k = 0; k < 2; k++) {
      const p = wrap(t * 2 + k / 2);
      const dist = 13 * (1 - p) + 2;
      for (let y = 28; y <= 58; y++) {
        const [cx, w] = sand(y);
        if (Math.sin(y * 0.7 + k * 2) < -0.35) continue;
        for (const s of [-1, 1]) {
          const x = Math.round(cx + s * (w + dist) + Math.sin(y * 0.9) * 0.8);
          if ((x - 36) * (x - 36) / 900 + (y - 41) * (y - 41) / 361 < 0.93) px(x, y, p > 0.6 ? "#ffffff" : TEA[4]);
        }
      }
    }
    // きらめき
    for (let i = 0; i < 5; i++) {
      const y = 34 + i * 6, [cx] = sand(y);
      const p = wrap(t * 2 + hash(i, 5));
      if (p < 0.35) star(cx + (i % 2 ? 2 : -2), y, p < 0.18 ? 2 : 1, "#ffffff", GLD[4]);
    }
    // 小島
    part(() => {
      ell(36, 25, 16, 6, TAN);
      ell(36, 21, 13, 7, GRN);
      ell(31, 19, 7, 5, GRN); ell(43, 20, 6, 4, GRN);
    });
    part(() => { poly([[44, 26], [50, 21], [53, 27]], GRY[2]); ln(46, 24, 50, 21, 0.5, GRY[4]); });
    const sway = Math.round(Math.sin(TAU * t));
    for (const [x, y, r] of [[30, 13, 5.5], [42, 15, 4.5], [37, 9, 5]]) {
      part(() => { rect(x - 1, y + 3, 2, 6, WOD[1]); });
      part(() => { ell(x + sway, y, r, r * 0.75, GRN); ell(x + sway - 2, y + 2, r * 0.6, r * 0.4, GRN[2]); px(x + sway - 2, y - 2, GRN[4]); }, GRN[0]);
    }
    // 空のかもめ
    const gx = 9 + Math.round(3 * Math.sin(TAU * t)), wing = f % 12 < 6 ? 2 : 0;
    ln(gx - 3, 14 - wing, gx, 14, 0.5, GRY[1]); ln(gx, 14, gx + 3, 14 - wing, 0.5, GRY[1]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(null);
    g = base;
    CL = null;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return tombolo_sandbar_16bit;
},
function(){
const caldera_lake_16bit = (() => {
  // カルデラ湖
  const S = 76, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = base, CL = null;
  const K = "#251728";
  const RED = ["#5e1022", "#94192c", "#cc2a34", "#ee4b41", "#ff8a6a"];
  const ORG = ["#7c2e14", "#b74a18", "#ea701c", "#ff9a30", "#ffc766"];
  const GLD = ["#7a4a10", "#b97a17", "#eaaa22", "#ffd447", "#fff3a8"];
  const GRN = ["#173f2c", "#22673a", "#369447", "#62bd50", "#aee372"];
  const TEA = ["#0f3b4a", "#15636b", "#1f918c", "#45bdaa", "#a8ead0"];
  const BLU = ["#172a5c", "#23489a", "#2f73cc", "#51a5ea", "#a8dcff"];
  const NAV = ["#0e1030", "#181c48", "#262d68", "#39468c", "#6070b4"];
  const PNK = ["#8c2f5c", "#c4507c", "#ee7ea0", "#ffaec0", "#ffdbe2"];
  const WOD = ["#4a2418", "#754024", "#a26030", "#cb8a47", "#efbb72"];
  const TAN = ["#8a5c3c", "#bb8a58", "#dfb47c", "#f4d6a0", "#fff0cc"];
  const GRY = ["#333749", "#525a70", "#7b859c", "#a9b3c6", "#dbe2ee"];
  const SLV = ["#4a5272", "#7a86a8", "#aab8d4", "#d6e2f4", "#ffffff"];
  const BLK = ["#141019", "#231d2e", "#383148", "#534c68", "#7d7896"];
  const WHT = ["#9a93ac", "#c4bfd2", "#e4e0ea", "#f7f4f4", "#ffffff"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < -O || y < -O || x >= S - O || y >= S - O || !c) return;
    if (CL && (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3])) return;
    g[(y + O) * S + x + O] = c;
  }
  function get(x, y) { return g[(y + O) * S + x + O]; }
  function val(c, x, y) { return typeof c === "function" ? c(x, y) : c; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, val(c, x + i, y + j));
  }
  // 楕円。配列を渡すと左上光源の立体陰影になる
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          const k = Math.floor((v + 0.15) * 4.6);
          px(x, y, c[k < 0 ? 0 : k > 4 ? 4 : k]);
        } else px(x, y, val(c, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let ins = false;
        const sx = x + 0.01, sy = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) px(x, y, val(c, x, y));
      }
    }
  }
  // 太さのある線
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0;
    if (r <= 0.5) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) px(x0 + dx * i / n, y0 + dy * i / n, c);
      return;
    }
    const L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
        if (ex * ex + ey * ey <= r * r) px(x, y, val(c, x, y));
      }
    }
  }
  // 面取りした箱
  function box(x, y, w, h, r) {
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]);
    rect(x, y + 1, 1, h - 1, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  // 縦向き円柱 / 横向き円柱
  const CYL = [1, 2, 3, 4, 3, 2, 2, 1, 0];
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) rect(x + i, y, 1, h, r[CYL[Math.floor(i * CYL.length / w)]]);
  }
  function hcyl(x, y, w, h, r) {
    for (let i = 0; i < h; i++) rect(x, y + i, w, 1, r[CYL[Math.floor(i * CYL.length / h)]]);
  }
  // 回転座標系で塗る（u が軸方向、v が直交方向）
  function rot(cx, cy, a, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = -O; y < S - O; y++) {
      for (let x = -O; x < S - O; x++) {
        const dx = x - cx, dy = y - cy;
        const col = fn(dx * c + dy * s, -dx * s + dy * c, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  // 輪郭線つきのレイヤー
  function part(fn, ol = K) {
    layer.fill(null);
    g = layer;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) px(x - O, y - O, ol);
      }
    }
  }
  function star(x, y, r, c = GLD[4], c2 = GLD[3]) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 : c;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, "#ffffff");
  }
  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = base[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    // 外輪山の外側
    part(() => {
      poly([[4, 46], [8, 33], [15, 25], [21, 27], [28, 18], [36, 23], [44, 16], [52, 25], [58, 23], [64, 32], [68, 46], [63, 58], [50, 64], [22, 64], [9, 58]], (x, y) => {
        const r = Math.sin(x * 0.55 + y * 0.12) + Math.sin(x * 0.21 - y * 0.3);
        return r > 0.7 ? GRN[3] : r < -0.8 ? GRN[1] : GRN[2];
      });
    });
    // 内壁の岩肌
    part(() => {
      poly([[9, 40], [13, 31], [20, 32], [28, 23], [35, 28], [44, 21], [51, 30], [59, 28], [63, 40], [56, 48], [36, 52], [16, 48]], (x, y) => {
        const s = Math.sin(x * 1.1 + Math.sin(y * 0.4) * 2);
        return s > 0.5 ? TAN[1] : s < -0.6 ? WOD[1] : WOD[2];
      });
      ln(28, 23, 30, 36, 0.5, TAN[3]); ln(44, 21, 42, 35, 0.5, TAN[3]); ln(13, 31, 17, 39, 0.5, TAN[3]);
    }, WOD[0]);
    ln(8, 33, 15, 25, 0.5, GRN[4]); ln(21, 27, 28, 18, 0.5, GRN[4]); ln(36, 23, 44, 16, 0.5, GRN[4]); ln(52, 25, 58, 23, 0.5, GRN[4]);
    // 湖
    part(() => { ell(36, 43, 25, 11.5, BLU[1]); }, TAN[3]);
    ell(36, 44, 22, 9.5, BLU[2]);
    ell(31, 40, 10, 2.5, BLU[3]);
    // 雲の影
    const sx = -4 + t * 80;
    for (let y = 32; y < 55; y++) {
      for (let x = 11; x < 62; x++) {
        const d = Math.min(Math.hypot((x - sx) / 9, (y - 42) / 4), Math.hypot((x - sx - 8) / 7, (y - 45) / 4));
        const d2 = Math.min(Math.hypot((x - sx + 80) / 9, (y - 42) / 4), Math.hypot((x - sx + 72) / 7, (y - 45) / 4));
        if (Math.min(d, d2) < 1) {
          const c = get(x, y);
          if (c === BLU[1] || c === BLU[2]) px(x, y, BLU[0]);
          else if (c === BLU[3]) px(x, y, BLU[1]);
        }
      }
    }
    for (let i = 0; i < 7; i++) {
      const x = 17 + hash(i, 1) * 36, y = 38 + hash(i, 2) * 12;
      if (wrap(t * 2 + hash(i, 3)) < 0.5) ln(x, y, x + 3, y, 0.5, BLU[4]);
    }
    // 中の小島
    part(() => { ell(43, 45, 7, 2.6, TAN); poly([[38, 45], [43, 38], [49, 45]], (x) => x < 43 ? GRN[3] : GRN[1]); }, BLU[0]);
    ln(38, 48, 48, 48, 0.5, BLU[4]);
    // 手前の縁の木
    for (let i = 0; i < 13; i++) {
      const x = 12 + i * 4, y = 57 + Math.round(Math.sin(i * 1.9) * 2 - Math.abs(i - 6) * 0.7);
      part(() => { poly([[x - 3, y + 4], [x, y - 3], [x + 3, y + 4]], (a) => a < x ? GRN[2] : GRN[1]); }, GRN[0]);
    }
    // 湯気
    for (let k = 0; k < 4; k++) {
      const p = wrap(t + k / 4);
      const r = 3.2 * Math.sin(Math.PI * clamp(p * 0.85 + 0.1));
      part(() => { ell(17 + 4 * Math.sin(p * 4) + p * 3, 37 - p * 27, r, r * 0.8, WHT[3]); ell(18 + 4 * Math.sin(p * 4) + p * 3, 38 - p * 27, r * 0.5, r * 0.4, WHT[1]); }, GRY[3]);
    }
    // 空の雲
    const cx = 56 + Math.round(3 * Math.sin(TAU * t));
    part(() => { ell(cx, 11, 7, 3.5, WHT[3]); ell(cx - 4, 12, 5, 2.5, WHT[3]); ell(cx + 2, 9, 4, 3, WHT[4]); }, BLU[3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(null);
    g = base;
    CL = null;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return caldera_lake_16bit;
},
function(){
const lead_pencil_extender_16bit = (() => {
  // 鉛筆の補助軸
  const S = 76, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = base, CL = null;
  const K = "#251728";
  const RED = ["#5e1022", "#94192c", "#cc2a34", "#ee4b41", "#ff8a6a"];
  const ORG = ["#7c2e14", "#b74a18", "#ea701c", "#ff9a30", "#ffc766"];
  const GLD = ["#7a4a10", "#b97a17", "#eaaa22", "#ffd447", "#fff3a8"];
  const GRN = ["#173f2c", "#22673a", "#369447", "#62bd50", "#aee372"];
  const TEA = ["#0f3b4a", "#15636b", "#1f918c", "#45bdaa", "#a8ead0"];
  const BLU = ["#172a5c", "#23489a", "#2f73cc", "#51a5ea", "#a8dcff"];
  const NAV = ["#0e1030", "#181c48", "#262d68", "#39468c", "#6070b4"];
  const PNK = ["#8c2f5c", "#c4507c", "#ee7ea0", "#ffaec0", "#ffdbe2"];
  const WOD = ["#4a2418", "#754024", "#a26030", "#cb8a47", "#efbb72"];
  const TAN = ["#8a5c3c", "#bb8a58", "#dfb47c", "#f4d6a0", "#fff0cc"];
  const GRY = ["#333749", "#525a70", "#7b859c", "#a9b3c6", "#dbe2ee"];
  const SLV = ["#4a5272", "#7a86a8", "#aab8d4", "#d6e2f4", "#ffffff"];
  const BLK = ["#141019", "#231d2e", "#383148", "#534c68", "#7d7896"];
  const WHT = ["#9a93ac", "#c4bfd2", "#e4e0ea", "#f7f4f4", "#ffffff"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < -O || y < -O || x >= S - O || y >= S - O || !c) return;
    if (CL && (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3])) return;
    g[(y + O) * S + x + O] = c;
  }
  function get(x, y) { return g[(y + O) * S + x + O]; }
  function val(c, x, y) { return typeof c === "function" ? c(x, y) : c; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, val(c, x + i, y + j));
  }
  // 楕円。配列を渡すと左上光源の立体陰影になる
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          const k = Math.floor((v + 0.15) * 4.6);
          px(x, y, c[k < 0 ? 0 : k > 4 ? 4 : k]);
        } else px(x, y, val(c, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let ins = false;
        const sx = x + 0.01, sy = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) px(x, y, val(c, x, y));
      }
    }
  }
  // 太さのある線
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0;
    if (r <= 0.5) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) px(x0 + dx * i / n, y0 + dy * i / n, c);
      return;
    }
    const L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
        if (ex * ex + ey * ey <= r * r) px(x, y, val(c, x, y));
      }
    }
  }
  // 面取りした箱
  function box(x, y, w, h, r) {
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]);
    rect(x, y + 1, 1, h - 1, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  // 縦向き円柱 / 横向き円柱
  const CYL = [1, 2, 3, 4, 3, 2, 2, 1, 0];
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) rect(x + i, y, 1, h, r[CYL[Math.floor(i * CYL.length / w)]]);
  }
  function hcyl(x, y, w, h, r) {
    for (let i = 0; i < h; i++) rect(x, y + i, w, 1, r[CYL[Math.floor(i * CYL.length / h)]]);
  }
  // 回転座標系で塗る（u が軸方向、v が直交方向）
  function rot(cx, cy, a, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = -O; y < S - O; y++) {
      for (let x = -O; x < S - O; x++) {
        const dx = x - cx, dy = y - cy;
        const col = fn(dx * c + dy * s, -dx * s + dy * c, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  // 輪郭線つきのレイヤー
  function part(fn, ol = K) {
    layer.fill(null);
    g = layer;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) px(x - O, y - O, ol);
      }
    }
  }
  function star(x, y, r, c = GLD[4], c2 = GLD[3]) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 : c;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, "#ffffff");
  }
  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = base[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const a = -Math.PI / 4 + 0.05 * Math.sin(TAU * t);
    const roll = wrap(t * 2);
    const shade = (v, h, r) => { const n = (v + h) / (2 * h); return n < 0.16 ? r[3] : n < 0.34 ? r[4] : n < 0.62 ? r[2] : n < 0.84 ? r[1] : r[0]; };
    // 銀の筒
    part(() => {
      rot(36, 36, a, (u, v) => {
        if (u >= -35 && u < -31 && Math.abs(v) <= 3.5) return shade(v, 3.5, SLV);
        if (u >= -31 && u <= 8 && Math.abs(v) <= 5.5) {
          if (u > 3) return (Math.floor(u) % 2 ? shade(v, 5.5, SLV) : shade(v, 5.5, GRY));
          return shade(v, 5.5, SLV);
        }
        return null;
      });
    });
    // 黒い握り（回転する滑り止め）
    part(() => {
      rot(36, 36, a, (u, v) => {
        if (u < -22 || u > -3 || Math.abs(v) > 6.8) return null;
        const ang = Math.asin(clamp(v / 6.8, -1, 1)) / Math.PI;
        const stripe = wrap(ang * 2.5 + roll + u * 0.11);
        if (stripe < 0.22) return v < 0 ? BLK[4] : BLK[2];
        return shade(v, 6.8, [BLK[0], BLK[0], BLK[2], BLK[3], BLK[4]]);
      });
    });
    part(() => { rot(36, 36, a, (u, v) => ((u >= -25 && u < -22) || (u > -3 && u <= 0)) && Math.abs(v) <= 6.5 ? shade(v, 6.5, SLV) : null); });
    // 短くなった黄色い鉛筆
    part(() => {
      rot(36, 36, a, (u, v) => {
        if (u < 9 || u > 23 || Math.abs(v) > 4.6) return null;
        const face = wrap((v + 4.6) / 9.2 + roll);
        const c = face < 0.34 ? GLD[3] : face < 0.67 ? GLD[2] : GLD[1];
        return Math.abs(v) > 3.8 ? GLD[1] : (wrap(face * 3) < 0.14 ? GLD[4] : c);
      });
    });
    part(() => {
      rot(36, 36, a, (u, v) => {
        const edge = 23 + Math.abs(Math.sin((v / 4.6 + roll * 2) * Math.PI * 1.5)) * 1.6;
        if (u >= 22 && u <= 36 && Math.abs(v) <= 4.6 * (36 - u) / 13) {
          if (u < edge) return GLD[2];
          if (u > 31) return v < -0.3 ? BLK[4] : BLK[2];
          return v < -1.5 ? TAN[4] : v < 1.2 ? TAN[3] : TAN[2];
        }
        return null;
      });
    });
    // クリップ
    part(() => { rot(36, 36, a, (u, v) => (u >= -30 && u <= -8 && v >= -9 && v <= -7.2) || (u >= -30 && u < -27 && v >= -9 && v < -5) ? (v < -8 ? SLV[4] : SLV[2]) : null); });
    const gx = 36 + Math.cos(a) * 36, gy = 36 + Math.sin(a) * 36;
    const p = wrap(t * 2);
    if (p < 0.5) star(gx - 1, gy + 1, p < 0.12 ? 1 : p < 0.3 ? 4 : 2, "#ffffff", SLV[2]);
    if (wrap(t * 2 + 0.5) < 0.3) star(24, 44, 2, "#ffffff", SLV[3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(null);
    g = base;
    CL = null;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return lead_pencil_extender_16bit;
},
function(){
const ink_blotter_16bit = (() => {
  // インク吸取器
  const S = 76, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = base, CL = null;
  const K = "#251728";
  const RED = ["#5e1022", "#94192c", "#cc2a34", "#ee4b41", "#ff8a6a"];
  const ORG = ["#7c2e14", "#b74a18", "#ea701c", "#ff9a30", "#ffc766"];
  const GLD = ["#7a4a10", "#b97a17", "#eaaa22", "#ffd447", "#fff3a8"];
  const GRN = ["#173f2c", "#22673a", "#369447", "#62bd50", "#aee372"];
  const TEA = ["#0f3b4a", "#15636b", "#1f918c", "#45bdaa", "#a8ead0"];
  const BLU = ["#172a5c", "#23489a", "#2f73cc", "#51a5ea", "#a8dcff"];
  const NAV = ["#0e1030", "#181c48", "#262d68", "#39468c", "#6070b4"];
  const PNK = ["#8c2f5c", "#c4507c", "#ee7ea0", "#ffaec0", "#ffdbe2"];
  const WOD = ["#4a2418", "#754024", "#a26030", "#cb8a47", "#efbb72"];
  const TAN = ["#8a5c3c", "#bb8a58", "#dfb47c", "#f4d6a0", "#fff0cc"];
  const GRY = ["#333749", "#525a70", "#7b859c", "#a9b3c6", "#dbe2ee"];
  const SLV = ["#4a5272", "#7a86a8", "#aab8d4", "#d6e2f4", "#ffffff"];
  const BLK = ["#141019", "#231d2e", "#383148", "#534c68", "#7d7896"];
  const WHT = ["#9a93ac", "#c4bfd2", "#e4e0ea", "#f7f4f4", "#ffffff"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < -O || y < -O || x >= S - O || y >= S - O || !c) return;
    if (CL && (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3])) return;
    g[(y + O) * S + x + O] = c;
  }
  function get(x, y) { return g[(y + O) * S + x + O]; }
  function val(c, x, y) { return typeof c === "function" ? c(x, y) : c; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, val(c, x + i, y + j));
  }
  // 楕円。配列を渡すと左上光源の立体陰影になる
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          const k = Math.floor((v + 0.15) * 4.6);
          px(x, y, c[k < 0 ? 0 : k > 4 ? 4 : k]);
        } else px(x, y, val(c, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let ins = false;
        const sx = x + 0.01, sy = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) px(x, y, val(c, x, y));
      }
    }
  }
  // 太さのある線
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0;
    if (r <= 0.5) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) px(x0 + dx * i / n, y0 + dy * i / n, c);
      return;
    }
    const L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
        if (ex * ex + ey * ey <= r * r) px(x, y, val(c, x, y));
      }
    }
  }
  // 面取りした箱
  function box(x, y, w, h, r) {
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]);
    rect(x, y + 1, 1, h - 1, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  // 縦向き円柱 / 横向き円柱
  const CYL = [1, 2, 3, 4, 3, 2, 2, 1, 0];
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) rect(x + i, y, 1, h, r[CYL[Math.floor(i * CYL.length / w)]]);
  }
  function hcyl(x, y, w, h, r) {
    for (let i = 0; i < h; i++) rect(x, y + i, w, 1, r[CYL[Math.floor(i * CYL.length / h)]]);
  }
  // 回転座標系で塗る（u が軸方向、v が直交方向）
  function rot(cx, cy, a, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = -O; y < S - O; y++) {
      for (let x = -O; x < S - O; x++) {
        const dx = x - cx, dy = y - cy;
        const col = fn(dx * c + dy * s, -dx * s + dy * c, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  // 輪郭線つきのレイヤー
  function part(fn, ol = K) {
    layer.fill(null);
    g = layer;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) px(x - O, y - O, ol);
      }
    }
  }
  function star(x, y, r, c = GLD[4], c2 = GLD[3]) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 : c;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, "#ffffff");
  }
  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = base[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const ang = 0.17 * Math.sin(TAU * t);
    const cx = 36 + 27 * ang, cy = 33;
    // 下敷きの紙とインクの跡
    part(() => { poly([[10, 62], [62, 62], [65, 68], [7, 68]], WHT[3]); });
    for (let i = 0; i < 6; i++) {
      const x = 13 + i * 9;
      const near = Math.abs(cx - 27 * ang * 0 - x) < 7;
      const r = near ? 1.3 : 2.6;
      ell(x, 65, r + (i % 2), near ? 0.9 : 1.6, near ? BLU[3] : BLU[1]);
      if (!near) { px(x - 1, 64, BLU[3]); px(x + 4, 66, BLU[1]); }
    }
    part(() => {
      rot(cx, cy, ang, (u, v) => {
        const d = Math.hypot(u, v);
        if (v < 13 || d > 30.5) return null;
        if (d > 27) {
          const ink = (hash(Math.floor(u / 3), 3) < 0.45 && d > 28.3) || (Math.abs(u + 9) < 3 && d > 28) || (Math.abs(u - 11) < 2);
          return ink ? (d > 29.3 ? BLU[2] : BLU[3]) : (d > 29 ? "#e8c8d0" : "#fbe4e8");
        }
        if (v < 15) return WOD[4];
        if (d > 25) return WOD[1];
        const grain = Math.sin(v * 1.4 + Math.sin(u * 0.17) * 2.5);
        return grain > 0.8 ? WOD[1] : u < -10 ? WOD[3] : u > 14 ? WOD[1] : WOD[2];
      });
    });
    part(() => { rot(cx, cy, ang, (u, v) => v >= 9 && v <= 13 && Math.abs(u) <= 26 ? (v < 10 ? WOD[4] : u > 18 ? WOD[1] : v > 12 ? WOD[2] : WOD[3]) : null); });
    part(() => { rot(cx, cy, ang, (u, v) => Math.abs(u) <= 24 && (u === u) && v >= 8 && v < 9.6 && (Math.abs(u) > 17 && Math.abs(u) < 22) ? GLD[3] : null); });
    // 丸いつまみ
    part(() => {
      rot(cx, cy, ang, (u, v) => {
        if (v >= 6 && v < 9 && Math.abs(u) <= 8) return u < -3 ? GLD[4] : u > 3 ? GLD[1] : GLD[2];
        if (v >= -1 && v < 6 && Math.abs(u) <= 3.6 + Math.max(0, v - 3)) return u < -1 ? WOD[3] : u > 1.5 ? WOD[0] : WOD[2];
        return null;
      });
    });
    const kx = cx + Math.sin(ang) * 7, ky = cy - Math.cos(ang) * 7;
    part(() => { ell(kx, ky, 8, 7.5, [WOD[0], WOD[1], WOD[2], WOD[3], WOD[4]]); px(kx - 3, ky - 4, TAN[4]); px(kx - 4, ky - 3, TAN[4]); px(kx - 2, ky - 4, TAN[3]); });
    // 転がる向きの線
    if (Math.cos(TAU * t) > 0.55) { ln(cx - 29, 43, cx - 27, 38, 0.5, GRY[2]); ln(cx - 28, 50, cx - 27, 47, 0.5, GRY[2]); }
    if (Math.cos(TAU * t) < -0.55) { ln(cx + 29, 43, cx + 27, 38, 0.5, GRY[2]); ln(cx + 28, 50, cx + 27, 47, 0.5, GRY[2]); }
    if (wrap(t * 2) < 0.3) star(cx - 14, 50, 2, TAN[4], TAN[3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(null);
    g = base;
    CL = null;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return ink_blotter_16bit;
},
function(){
const rainstick_16bit = (() => {
  // レインスティック
  const S = 76, O = 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), layer = new Array(S * S), rgb = {};
  let g = base, CL = null;
  const K = "#251728";
  const RED = ["#5e1022", "#94192c", "#cc2a34", "#ee4b41", "#ff8a6a"];
  const ORG = ["#7c2e14", "#b74a18", "#ea701c", "#ff9a30", "#ffc766"];
  const GLD = ["#7a4a10", "#b97a17", "#eaaa22", "#ffd447", "#fff3a8"];
  const GRN = ["#173f2c", "#22673a", "#369447", "#62bd50", "#aee372"];
  const TEA = ["#0f3b4a", "#15636b", "#1f918c", "#45bdaa", "#a8ead0"];
  const BLU = ["#172a5c", "#23489a", "#2f73cc", "#51a5ea", "#a8dcff"];
  const NAV = ["#0e1030", "#181c48", "#262d68", "#39468c", "#6070b4"];
  const PNK = ["#8c2f5c", "#c4507c", "#ee7ea0", "#ffaec0", "#ffdbe2"];
  const WOD = ["#4a2418", "#754024", "#a26030", "#cb8a47", "#efbb72"];
  const TAN = ["#8a5c3c", "#bb8a58", "#dfb47c", "#f4d6a0", "#fff0cc"];
  const GRY = ["#333749", "#525a70", "#7b859c", "#a9b3c6", "#dbe2ee"];
  const SLV = ["#4a5272", "#7a86a8", "#aab8d4", "#d6e2f4", "#ffffff"];
  const BLK = ["#141019", "#231d2e", "#383148", "#534c68", "#7d7896"];
  const WHT = ["#9a93ac", "#c4bfd2", "#e4e0ea", "#f7f4f4", "#ffffff"];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < -O || y < -O || x >= S - O || y >= S - O || !c) return;
    if (CL && (x < CL[0] || y < CL[1] || x > CL[2] || y > CL[3])) return;
    g[(y + O) * S + x + O] = c;
  }
  function get(x, y) { return g[(y + O) * S + x + O]; }
  function val(c, x, y) { return typeof c === "function" ? c(x, y) : c; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, val(c, x + i, y + j));
  }
  // 楕円。配列を渡すと左上光源の立体陰影になる
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (Array.isArray(c)) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          const k = Math.floor((v + 0.15) * 4.6);
          px(x, y, c[k < 0 ? 0 : k > 4 ? 4 : k]);
        } else px(x, y, val(c, x, y));
      }
    }
  }
  function poly(p, c) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let ins = false;
        const sx = x + 0.01, sy = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) px(x, y, val(c, x, y));
      }
    }
  }
  // 太さのある線
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0;
    if (r <= 0.5) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) px(x0 + dx * i / n, y0 + dy * i / n, c);
      return;
    }
    const L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
        if (ex * ex + ey * ey <= r * r) px(x, y, val(c, x, y));
      }
    }
  }
  // 面取りした箱
  function box(x, y, w, h, r) {
    rect(x, y, w, h, r[2]);
    rect(x, y, w, 1, r[4]);
    rect(x, y + 1, 1, h - 1, r[3]);
    rect(x + w - 2, y + 1, 2, h - 1, r[1]);
    rect(x + 1, y + h - 2, w - 1, 2, r[1]);
    rect(x + w - 1, y + 1, 1, h - 1, r[0]);
  }
  // 縦向き円柱 / 横向き円柱
  const CYL = [1, 2, 3, 4, 3, 2, 2, 1, 0];
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) rect(x + i, y, 1, h, r[CYL[Math.floor(i * CYL.length / w)]]);
  }
  function hcyl(x, y, w, h, r) {
    for (let i = 0; i < h; i++) rect(x, y + i, w, 1, r[CYL[Math.floor(i * CYL.length / h)]]);
  }
  // 回転座標系で塗る（u が軸方向、v が直交方向）
  function rot(cx, cy, a, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = -O; y < S - O; y++) {
      for (let x = -O; x < S - O; x++) {
        const dx = x - cx, dy = y - cy;
        const col = fn(dx * c + dy * s, -dx * s + dy * c, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  // 輪郭線つきのレイヤー
  function part(fn, ol = K) {
    layer.fill(null);
    g = layer;
    fn();
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || (y > 0 && layer[i - S]) || (y < S - 1 && layer[i + S])) px(x - O, y - O, ol);
      }
    }
  }
  function star(x, y, r, c = GLD[4], c2 = GLD[3]) {
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r && r > 1 ? c2 : c;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, "#ffffff");
  }
  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

  function flush() {
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = base[i], o = i * 4;
      if (c) {
        let p = rgb[c];
        if (!p) {
          const n = parseInt(c.slice(1), 16);
          p = rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      } else d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const s = Math.sin(TAU * t);
    const a = -0.12 + 0.62 * s;
    const down = Math.cos(TAU * t - 0.5) > 0 ? 1 : -1;
    const shade = (v, r) => v < -4 ? r[3] : v < -1.5 ? r[4] : v < 2 ? r[2] : v < 4.5 ? r[1] : r[0];
    part(() => {
      rot(36, 36, a, (u, v) => {
        if (Math.abs(u) > 31 || Math.abs(v) > 6.5) return null;
        if (Math.abs(u) > 28) return shade(v, WOD);
        return shade(v, [TAN[0], WOD[2], WOD[3], WOD[4], TAN[3]]);
      });
    });
    // 節
    for (const n of [-25, 17]) part(() => { rot(36, 36, a, (u, v) => Math.abs(u - n) <= 1 && Math.abs(v) <= 7.3 ? shade(v, WOD) : null); }, WOD[0]);
    // 色糸の巻き飾り
    for (const n of [-20, 22]) {
      part(() => {
        rot(36, 36, a, (u, v) => {
          if (Math.abs(u - n) > 3.6 || Math.abs(v) > 7.2) return null;
          const k = Math.floor((u - n + 3.6) / 1.45);
          const r = [RED, GLD, TEA, GLD, RED][clamp(k, 0, 4)];
          return (Math.floor(v + u) % 3 === 0) ? r[1] : shade(v, r);
        });
      });
    }
    // 透明な窓
    part(() => {
      rot(36, 36, a, (u, v) => {
        if (u < -15 || u > 13 || Math.abs(v) > 5) return null;
        if (v < -3.6) return "#f0fbff";
        return v > 3.4 ? "#7ea8c8" : "#bfe0f0";
      });
    }, WOD[0]);
    // 中の粒（下側へ流れる）
    const pile = -1 + 9 * Math.tanh(2.6 * Math.sin(TAU * t - 0.45));
    const cols = [RED[2], GLD[2], GRN[2], WOD[1], ORG[2], BLU[2]];
    const grain = (u, v, c) => {
      const x = 36 + u * Math.cos(a) - v * Math.sin(a), y = 36 + u * Math.sin(a) + v * Math.cos(a);
      px(x, y, c); px(x + 1, y, c);
    };
    for (let i = 0; i < 46; i++) {
      const du = (hash(i, 1) - 0.5) * 13;
      const u = clamp(pile + du, -13.5, 11);
      const v = 3.6 - hash(i, 2) * (5.2 - Math.abs(du) * 0.55);
      grain(u, v, cols[i % 6]);
    }
    for (let i = 0; i < 12; i++) {
      const p = wrap(t * 6 + hash(i, 3));
      const u = down > 0 ? -14 + p * 25 : 11 - p * 25;
      grain(u, -2 + hash(i, 4) * 5, cols[(i + 2) % 6]);
    }
    rot(36, 36, a, (u, v) => (u > -13 && u < -5 && Math.abs(v + 3) < 0.6) ? "#ffffff" : null);
    // さらさら音
    for (let k = 0; k < 3; k++) {
      const p = wrap(t * 3 + k / 3);
      const x = 36 + down * (8 + k * 7) * Math.cos(a), y = 36 + down * (8 + k * 7) * Math.sin(a) + 11 + p * 6;
      if (p < 0.7) { px(x, y, BLU[3]); px(x, y + 1, BLU[2]); px(x + 3, y + 3, BLU[3]); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(null);
    g = base;
    CL = null;
    scene(f, f / N);
    flush();
    return canvas;
  };
})();
return rainstick_16bit;
}
]);
