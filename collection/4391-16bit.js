window.pixelBatch("4391-16bit",[
function(){
const conch_horagai_16bit = (() => {
  // 法螺貝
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
    const SH = ["#a8886c", "#d0b490", "#ecd8b8", "#fff2d8", "#ffffff"];
    const cx = 32, cy = 32, a = 0.3;
    const at = (u, v) => [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)];
    // 音の輪
    for (let k = 0; k < 3; k++) {
      const p = wrap(t * 2 + k / 3);
      const r = 3 + p * 11;
      for (let an = -0.5; an <= 1.7; an += 0.04) {
        const x = 50 + Math.cos(an) * r, y = 49 + Math.sin(an) * r;
        px(x, y, p < 0.4 ? GLD[3] : p < 0.75 ? GLD[2] : TAN[1]);
        if (p < 0.55) px(x - Math.cos(an), y - Math.sin(an), GLD[2]);
      }
    }
    // 一巻きぶん（左の付け根がくびれ、肩がこぶ状に張り出す）
    const whorl = (u0, u1, h0, h1, seed) => {
      part(() => {
        rot(cx, cy, a, (u, v) => {
          if (u < u0 || u > u1) return null;
          const q = (u - u0) / (u1 - u0);
          const h = h0 + (h1 - h0) * Math.sin(q * Math.PI / 2);
          if (Math.abs(v) > h) return null;
          const s = v / h;
          const n = hash(Math.floor((u + v * 0.5) / 3.2) + seed, Math.floor(v / 3.2));
          if (n < 0.27) return s < -0.45 ? WOD[3] : s < 0.4 ? WOD[2] : WOD[1];
          return s < -0.72 ? SH[3] : s < -0.4 ? SH[4] : s < 0.25 ? SH[3] : s < 0.66 ? SH[2] : SH[1];
        });
      }, WOD[0]);
    };
    whorl(-22, -16, 2.5, 5, 1);
    whorl(-17, -9, 3.5, 8, 2);
    whorl(-10, 0, 5.5, 11.5, 3);
    // 体層
    part(() => {
      rot(cx, cy, a, (u, v) => {
        if (u < -2 || u > 27) return null;
        const q = (u + 2) / 29;
        const top = q < 0.35 ? 9 + 6.5 * Math.sin(q / 0.35 * Math.PI / 2) : 15.5 - 12 * Math.pow((q - 0.35) / 0.65, 1.6);
        const bot = q < 0.35 ? 9 + 6 * Math.sin(q / 0.35 * Math.PI / 2) : 15 - 10 * Math.pow((q - 0.35) / 0.65, 2);
        if (v < -top || v > bot) return null;
        const s = v < 0 ? v / top : v / bot;
        const n = hash(Math.floor((u + v * 0.5) / 3.6) + 9, Math.floor(v / 3.6));
        if (n < 0.27) return s < -0.45 ? WOD[3] : s < 0.4 ? WOD[2] : WOD[1];
        return s < -0.72 ? SH[3] : s < -0.4 ? SH[4] : s < 0.25 ? SH[3] : s < 0.66 ? SH[2] : SH[1];
      });
    }, WOD[0]);
    // 肩のこぶ
    for (const [u, v] of [[-13, -7], [-5, -10.5], [3, -14], [10, -15]]) {
      const [x, y] = at(u, v);
      part(() => { ell(x, y, 2.4, 2, SH); }, WOD[0]);
    }
    // 開口（朱桃色の内側と反り返った縁）
    part(() => { rot(cx, cy, a, (u, v) => { const d = ((u - 12) / 13) ** 2 + ((v - 8.5) / 8) ** 2; return d <= 1 ? (d > 0.62 ? SH[4] : null) : null; }); }, WOD[0]);
    rot(cx, cy, a, (u, v) => {
      const d = ((u - 12) / 13) ** 2 + ((v - 8.5) / 8) ** 2;
      if (d > 0.62) return null;
      const e = ((u - 13) / 9) ** 2 + ((v - 9.5) / 4) ** 2;
      return e < 0.35 ? WOD[0] : e < 1 ? PNK[1] : PNK[2];
    });
    // 吹き口
    const [mx, my] = at(-23, 0), [ex, ey] = at(-28, -0.5);
    part(() => { ln(mx, my, ex, ey, 2.2, GLD[2]); ln(mx, my - 1, ex, ey - 1, 0.5, GLD[4]); ell(ex, ey, 2.6, 3.4, GLD); });
    // 朱の網紐
    rot(cx, cy, a, (u, v, x, y) => {
      if (u < -9 || u > 1 || !get(x, y) || get(x, y) === WOD[0] || Math.abs(v) > 14) return null;
      if (u < -7.8 || u > -0.2) return RED[2];
      return wrap((u + v) / 7) < 0.15 || wrap((u - v) / 7) < 0.15 ? RED[3] : null;
    });
    // 房
    const [hx, hy] = at(-6, 11);
    const tx = hx - 5 + Math.round(2.6 * sw);
    part(() => { ln(hx, hy - 1, tx, hy + 9, 0.7, RED[3]); });
    part(() => {
      ell(tx, hy + 11, 2.8, 2.6, RED);
      for (let i = -3; i <= 3; i++) ln(tx + i * 0.7, hy + 13, tx + i * 1.3 + sw * 1.5, hy + 20 - Math.abs(i) % 2, 0.5, i % 2 ? RED[1] : RED[3]);
      rect(tx - 2, hy + 12, 5, 1, GLD[3]);
    });
    if (wrap(t * 2) < 0.3) star(34, 22, 2);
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
return conch_horagai_16bit;
},
function(){
const oud_lute_16bit = (() => {
  // ウード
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
    const ang = -Math.PI / 4;
    const bx = 27, by = 46;
    const STR = ["#5a2c1c", "#8a4a24", "#b46c32", "#d89448", "#f4c478"];
    // 糸倉（後ろに折れた形）
    part(() => {
      poly([[49, 19], [54, 24], [66, 26], [67, 21], [56, 17]], (x, y) => y < 21 ? WOD[2] : WOD[1]);
    });
    for (let i = 0; i < 3; i++) {
      const x = 55 + i * 4, y = 19 + i * 1;
      part(() => { ln(x, y, x + 1, y - 5, 0.8, WOD[3]); ell(x + 1, y - 6, 1.8, 1.8, TAN); });
      part(() => { ln(x - 2, y + 4, x - 3, y + 8, 0.8, WOD[2]); ell(x - 3, y + 9, 1.8, 1.8, TAN); });
    }
    // 棹
    part(() => {
      rot(bx, by, ang, (u, v) => u >= 12 && u <= 36 && Math.abs(v) <= 4 ? (v < -2.6 ? WOD[3] : v > 2.6 ? WOD[2] : Math.floor(u) % 6 === 0 ? WOD[1] : WOD[0]) : null);
    });
    part(() => { rot(bx, by, ang, (u, v) => u > 36 && u <= 38 && Math.abs(v) <= 4.5 ? TAN[4] : null); });
    // 胴
    const half = (u) => {
      if (u < -19 || u > 19) return 0;
      if (u < -2) return 18.5 * Math.sqrt(1 - ((u + 2) / 17) * ((u + 2) / 17));
      return 18.5 * Math.pow(Math.cos((u + 2) / 22 * Math.PI / 2), 0.8);
    };
    part(() => {
      rot(bx, by, ang, (u, v) => {
        const h = half(u);
        if (!h || Math.abs(v) > h) return null;
        const q = v / h;
        const stripe = Math.floor((q + 1) * 5.5) % 2;
        const r = stripe ? STR : WOD;
        return q < -0.7 ? r[3] : q < -0.2 ? r[2] : q < 0.5 ? r[2] : r[1];
      });
    });
    // 表板
    part(() => {
      rot(bx, by, ang, (u, v) => {
        const h = half(u) - 3;
        if (h <= 0 || Math.abs(v) > h) return null;
        const q = v / h;
        if (Math.floor(v + 40) % 5 === 0) return TAN[2];
        return q < -0.5 ? TAN[4] : q > 0.6 ? TAN[2] : TAN[3];
      });
    }, WOD[0]);
    // 透かし彫りの響き穴
    const rosette = (cu, cv, r) => {
      rot(bx, by, ang, (u, v) => {
        const d = Math.hypot(u - cu, v - cv);
        if (d > r + 1) return null;
        if (d > r) return WOD[2];
        if (d > r - 0.9) return WOD[0];
        const lat = (Math.floor(u + v + 40) % 3 === 0) || (Math.floor(u - v + 40) % 3 === 0);
        return lat ? TAN[1] : K;
      });
    };
    rosette(4, 0, 5.5);
    rosette(-4, -8, 2.6);
    rosette(-4, 8, 2.6);
    // ブリッジと弦
    part(() => { rot(bx, by, ang, (u, v) => u >= -13 && u <= -10 && Math.abs(v) <= 6.5 ? (u < -12 ? WOD[1] : WOD[2]) : null); });
    for (let k = -1; k <= 1; k++) {
      const amp = 1.1 * Math.sin(TAU * t * 8 + k * 2) * (0.6 + 0.4 * Math.sin(TAU * t * 2 + k));
      rot(bx, by, ang, (u, v) => {
        if (u < -11 || u > 37) return null;
        const w = k * 2.3 + amp * Math.sin((u + 11) / 48 * Math.PI);
        return Math.abs(v - w) < 0.5 ? (u > 12 ? SLV[2] : GRY[0]) : null;
      });
    }
    // 浮かぶ音符
    const note = (x, y, col) => {
      part(() => { ell(x, y, 2.4, 1.9, col[2]); rect(x + 1, y - 8, 2, 8, col[2]); poly([[x + 3, y - 8], [x + 7, y - 5], [x + 6, y - 2], [x + 3, y - 6]], col[3]); px(x - 1, y - 1, col[4]); });
    };
    for (const [x0, y0, ph, col] of [[9, 30, 0, BLU], [23, 21, 0.45, PNK], [58, 57, 0.7, GRN]]) {
      const p = wrap(t + ph);
      if (p > 0.04 && p < 0.92) note(x0 + Math.round(2.5 * Math.sin(p * TAU * 1.5)), Math.round(y0 - p * 13) + 2, col);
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
return oud_lute_16bit;
},
function(){
const vacuum_tube_amp_16bit = (() => {
  // 真空管アンプ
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
    // 黒い変圧器
    for (const [x, w, h] of [[8, 16, 22], [47, 18, 18]]) {
      part(() => {
        box(x, 44 - h, w, h, BLK);
        box(x + 1, 41 - h, w - 2, 4, GRY);
        for (let y = 48 - h; y < 40; y += 3) rect(x + 2, y, w - 5, 1, BLK[1]);
        px(x + 2, 45 - h, GLD[3]); px(x + w - 4, 45 - h, GLD[3]);
      });
    }
    // 銀の台（天板と前面）
    part(() => {
      poly([[9, 42], [63, 42], [68, 50], [4, 50]], (x, y) => y < 44 ? SLV[2] : SLV[3]);
      box(4, 50, 65, 15, SLV);
      for (let x = 8; x < 66; x += 3) px(x, 52 + (x % 2), SLV[3]);
    });
    part(() => { box(8, 65, 7, 3, BLK); box(58, 65, 7, 3, BLK); });
    // 真空管
    const tube = (x, base, h, ph, w) => {
      const gl = 0.5 + 0.5 * Math.sin(TAU * t * 2 + ph);
      part(() => { ell(x, base, w + 1, 2.5, GRY); rect(x - w, base - 2, w * 2 + 1, 3, BLK[2]); rect(x - w, base - 2, w * 2 + 1, 1, GLD[2]); });
      part(() => {
        const top = base - h;
        const glow = (X, Y) => {
          const dx = (X - x) / w, dy = (Y - (base - h * 0.42)) / (h * 0.42);
          const d = dx * dx + dy * dy;
          if (d < 0.18 + gl * 0.25) return ORG[3];
          if (d < 0.5 + gl * 0.4) return gl > 0.5 ? "#e8905c" : "#c87c70";
          return X < x - w * 0.3 ? "#d8ecfa" : X > x + w * 0.45 ? "#7e96c0" : "#a8c4e0";
        };
        ell(x, top + w, w, w, glow);
        rect(x - w, top + w, w * 2 + 1, h - w - 2, glow);
        ell(x, top + 1, 1.2, 2, "#d8ecfa");
        rect(x - 2, base - h + 6, 5, 2, SLV[0]);
        rect(x - 2, base - 7, 1, 5, BLK[2]); rect(x + 2, base - 7, 1, 5, BLK[2]);
        ln(x - 1, base - 6, x - 1, base - h + 9, 0.5, gl > 0.3 ? GLD[3] : ORG[2]);
        ln(x + 1, base - 6, x + 1, base - h + 9, 0.5, gl > 0.3 ? GLD[3] : ORG[2]);
        ln(x - 1, base - h + 9, x + 1, base - h + 9, 0.5, gl > 0.6 ? "#ffffff" : GLD[4]);
        ln(x - w + 1, top + w, x - w + 1, base - 9, 0.5, "#ffffff");
      }, GRY[0]);
      if (gl > 0.65) { px(x - w - 2, base - h * 0.45, ORG[3]); px(x + w + 2, base - h * 0.45, ORG[3]); px(x - w - 2, base - h * 0.45 - 4, ORG[4]); px(x + w + 2, base - h * 0.45 + 4, ORG[4]); }
    };
    tube(29, 43, 30, 0, 5);
    tube(42, 43, 30, 1.3, 5);
    tube(16, 47, 17, 2.6, 4);
    tube(55, 47, 17, 3.9, 4);
    // 前面のつまみとメーター
    for (const [x, ph] of [[14, 0], [28, 1]]) {
      part(() => { ell(x, 57.5, 5, 5, BLK); ell(x, 57, 2.8, 2.8, SLV); });
      const an = -2.2 + 0.25 * Math.sin(TAU * t + ph) + ph;
      ln(x, 57, x + Math.cos(an) * 3.5, 57 + Math.sin(an) * 3.5, 0.5, RED[2]);
    }
    part(() => {
      rect(37, 53, 17, 9, TAN[4]);
      for (let i = 0; i < 5; i++) px(39 + i * 3, 55 + Math.abs(i - 2) / 2, i === 4 ? RED[2] : K);
      const n = Math.sin(TAU * t * 2) * 4 + Math.sin(TAU * t * 5);
      ln(45, 61, 45 + n, 55, 0.5, RED[1]);
    }, GRY[0]);
    part(() => { ell(62, 57, 2.6, 2.6, f % 24 < 18 ? RED : ORG); });
    px(61, 56, "#ffffff");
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
return vacuum_tube_amp_16bit;
},
function(){
const punch_time_recorder_16bit = (() => {
  // タイムレコーダー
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
    const press = f < 8 ? 0 : f < 16 ? ease((f - 8) / 8) : f < 30 ? 1 : f < 40 ? 1 - ease((f - 30) / 10) : 0;
    const hit = f >= 18 && f < 24;
    const jy = hit && f % 2 === 0 ? 1 : 0;
    // 壁掛けの箱
    part(() => {
      box(13, 19 + jy, 46, 47, GRY);
      rect(15, 21 + jy, 41, 1, GRY[3]);
    });
    part(() => { box(11, 62 + jy, 50, 5, GRY); });
    // 時計
    part(() => {
      ell(36, 37 + jy, 13, 13, SLV);
      ell(36, 37 + jy, 10.8, 10.8, WHT[3]);
      for (let i = 0; i < 12; i++) {
        const an = i * TAU / 12;
        px(36 + 9 * Math.sin(an), 37 + jy - 9 * Math.cos(an), i % 3 ? GRY[2] : K);
        if (i % 3 === 0) px(36 + 8 * Math.sin(an), 37 + jy - 8 * Math.cos(an), K);
      }
      const an = TAU * t;
      ln(36, 37 + jy, 36 + 8 * Math.sin(an), 37 + jy - 8 * Math.cos(an), 0.5, K);
      ln(36, 37 + jy, 41, 40 + jy, 0.8, K);
      ell(36, 37 + jy, 1.3, 1.3, RED[2]);
    });
    // 差込口
    part(() => { box(24, 53 + jy, 24, 7, SLV); rect(27, 55 + jy, 18, 2, K); });
    part(() => { ell(18, 56 + jy, 2.2, 2.2, f >= 18 && f < 34 ? GRN : RED); });
    rect(51, 54 + jy, 4, 2, GRY[0]); rect(51, 57 + jy, 4, 2, GRY[0]);
    // 紙の札（上の差込口へ出し入れ）
    part(() => { box(21, 15 + jy, 30, 6, BLK); rect(26, 16 + jy, 20, 2, K); });
    const cy = Math.round(4 + press * 9);
    CL = [0, 0, 71, 16 + jy];
    part(() => {
      box(28, cy, 16, 24, [TAN[1], TAN[2], TAN[4], TAN[4], WHT[4]]);
      rect(30, cy + 3, 11, 2, BLU[2]);
      for (let y = cy + 7; y < cy + 22; y += 3) rect(30, y, 11, 1, TAN[2]);
      rect(35, cy + 6, 1, 14, TAN[2]);
      if (f >= 20) { rect(31, cy + 9, 3, 1, NAV[3]); rect(37, cy + 9, 2, 1, NAV[3]); }
    });
    CL = null;
    ln(29, 17 + jy, 43, 17 + jy, 0.5, K);
    if (hit) {
      star(17, 12, 3); star(56, 14, 2);
      ln(52, 9, 56, 6, 0.5, ORG[3]); ln(20, 7, 17, 4, 0.5, ORG[3]); ln(55, 19, 60, 19, 0.5, ORG[3]); ln(17, 18, 12, 17, 0.5, ORG[3]);
    }
    // 予備の札立て
    part(() => {
      for (let i = 0; i < 2; i++) { rect(4 + i, 33 + i * 9, 7, 9, TAN[4]); rect(5 + i, 35 + i * 9, 5, 1, i ? RED[2] : BLU[2]); }
      box(4, 49, 9, 6, BLK);
    });
    part(() => { box(61, 34, 6, 10, BLK); rect(63, 36, 2, 3, f % 16 < 8 ? GRN[4] : GRN[2]); });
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
return punch_time_recorder_16bit;
},
function(){
const steel_h_beam_16bit = (() => {
  // H形鋼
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
    const R = ["#4a1a18", "#732a22", "#9c3e2c", "#bf573a", "#e58a62"];
    const G = ["#9c3e2c", "#bf573a", "#e58a62", "#ffc49a", "#fff0dc"];
    const DX = 29, DY = -15;
    const beam = (x, y) => {
      const side = (x0, y0, w, h) => {
        part(() => {
          poly([[x0, y0], [x0 + DX, y0 + DY], [x0 + w + DX, y0 + DY], [x0 + w, y0]], R[2]);
          poly([[x0 + w, y0], [x0 + w + DX, y0 + DY], [x0 + w + DX, y0 + h + DY], [x0 + w, y0 + h]], R[1]);
          ln(x0, y0, x0 + DX, y0 + DY, 0.5, R[4]);
          ln(x0 + w, y0, x0 + w + DX, y0 + DY, 0.5, R[3]);
        }, R[0]);
      };
      side(x, y, 7, 21);
      side(x + 7, y + 8, 12, 5);
      side(x + 19, y, 7, 21);
      // 切り口
      part(() => {
        poly([[x, y], [x + 7, y], [x + 7, y + 8], [x + 19, y + 8], [x + 19, y], [x + 26, y], [x + 26, y + 21], [x + 19, y + 21], [x + 19, y + 13], [x + 7, y + 13], [x + 7, y + 21], [x, y + 21]], R[3]);
        for (const fx of [x, x + 19]) { rect(fx, y, 7, 1, G[3]); rect(fx, y + 1, 1, 20, R[4]); rect(fx + 6, y + 1, 1, 7, R[2]); rect(fx + 1, y + 20, 6, 1, R[2]); }
        rect(x + 7, y + 8, 12, 1, R[4]); rect(x + 7, y + 12, 12, 1, R[2]);
      }, R[0]);
      // 側面のボルト穴
      for (let i = 0; i < 4; i++) {
        const k = 0.14 + i * 0.23;
        const sx = x + 26 + DX * k, sy = y + 10 + DY * k;
        ell(sx, sy, 1.4, 1.9, K); px(sx + 1, sy + 1, R[4]);
        const hx = x + 22 + DX * k, hy = y - 1 + DY * k;
        ell(hx + 1, hy, 1.6, 0.8, R[0]);
      }
    };
    beam(7, 44);
    beam(7, 22);
    // 端まで走る光沢
    const gx = -10 + t * 140;
    for (let y = 0; y < 72; y++) {
      for (let x = 0; x < 72; x++) {
        const d = x + y * 0.6 - gx;
        if (d < 0 || d > 9 || (d > 5 && d < 7)) continue;
        const i = R.indexOf(get(x, y));
        if (i > 0) px(x, y, G[i]);
      }
    }
    const p = wrap(t * 2);
    if (p < 0.3) star(8, 22, p < 0.15 ? 3 : 2);
    if (wrap(t * 2 + 0.5) < 0.3) star(61, 7, 2);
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
return steel_h_beam_16bit;
},
function(){
const rush_grass_bundle_16bit = (() => {
  // い草の束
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
    const IG = ["#35591f", "#547f2a", "#7eaa38", "#aed052", "#e2f28a"];
    // 香りの線
    for (const [x0, ph] of [[42, 0], [52, 0.35], [61, 0.68]]) {
      const p = wrap(t + ph);
      for (let k = 0; k < 13; k++) {
        const y = 38 - p * 24 + k;
        if (y > 38 || y < 7) continue;
        const x = x0 + Math.round(2.3 * Math.sin(y * 0.45 + ph * 9));
        px(x, y, k < 4 ? "#b8f0b0" : "#58c070"); px(x + 1, y, "#2e8a54");
      }
    }
    // 後ろの茎
    const stem = (i, n, col) => {
      const u = i / (n - 1) - 0.5;
      const bx = 20 + u * 18, wx = 20 + u * 10;
      const tx = 20 + u * 26 + sw * (1.6 + hash(i, 2)), ty = 5 + hash(i, 1) * 8 + Math.abs(u) * 6;
      ln(bx, 65 - hash(i, 3) * 3, wx, 44, 0.5, col); ln(bx + 1, 65 - hash(i, 3) * 3, wx + 1, 44, 0.5, col);
      ln(wx, 44, (wx + tx) / 2 - sw * 0.5, (44 + ty) / 2, 0.5, col); ln(wx + 1, 44, (wx + tx) / 2 - sw * 0.5 + 1, (44 + ty) / 2, 0.5, col);
      ln((wx + tx) / 2 - sw * 0.5, (44 + ty) / 2, tx, ty, 0.5, col);
      px(tx, ty - 1, IG[4]);
    };
    part(() => { for (let i = 0; i < 9; i++) stem(i, 9, i % 2 ? IG[1] : IG[2]); });
    for (let i = 0; i < 7; i++) part(() => { stem(i, 7, i % 3 === 0 ? IG[4] : i % 3 === 1 ? IG[2] : IG[3]); }, IG[0]);
    // 紅白の紐
    part(() => {
      for (let x = 12; x <= 29; x++) {
        const red = Math.floor(x / 3) % 2;
        const d = Math.round(Math.sin((x - 12) / 17 * Math.PI) * 2);
        rect(x, 39 + d, 1, 2, red ? RED[3] : WHT[4]);
        rect(x, 41 + d, 1, 2, red ? RED[2] : WHT[2]);
        rect(x, 43 + d, 1, 1, red ? RED[1] : WHT[1]);
      }
    });
    part(() => {
      ln(27, 42, 33 + sw, 48, 0.9, RED[2]); ln(26, 43, 28 + sw, 51, 0.9, WHT[3]);
      ell(30, 40, 3, 2.3, RED); ell(26, 39, 2.5, 2, WHT[2]); ell(28, 42, 1.8, 1.8, RED);
    });
    // 編みかけの畳表
    part(() => {
      for (let x = 37; x <= 66; x += 4) ln(x, 40, x - 2, 50, 0.5, WHT[1]);
      poly([[34, 49], [65, 49], [68, 64], [31, 64]], (x, y) => {
        const row = Math.floor((y - 49) / 2), col = Math.floor((x + (y - 49) * 0.15) / 4);
        if ((x + Math.floor((y - 49) * 0.15)) % 8 === 0) return IG[0];
        const up = (row + col) % 2;
        return up ? ((y - 49) % 2 ? IG[2] : IG[4]) : ((y - 49) % 2 ? IG[1] : IG[3]);
      });
      rect(31, 64, 38, 3, (x, y) => y === 64 ? IG[1] : IG[0]);
    });
    // 織っている最中の一本
    const wx = 34 + 30 * ease(t < 0.5 ? t * 2 : 2 - t * 2);
    part(() => { ln(34, 47, wx, 47, 0.8, IG[3]); });
    part(() => { box(wx - 2, 45, 5, 5, WOD); });
    ln(33, 67, 31, 68, 0.5, IG[2]);
    for (let x = 34; x < 66; x += 6) ln(x, 66, x - 1, 68, 0.5, IG[2]);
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
return rush_grass_bundle_16bit;
},
function(){
const gift_bundle_claim_16bit = (() => {
  // 一括受け取りボタン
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
    const hitP = wrap(t * 3);
    const squash = hitP < 0.18 ? 2 : 0;
    // ボタン
    const button = (y, h, col) => {
      rect(12, y, 48, h, col); rect(9, y + 2, 54, h - 4, col);
      rect(10, y + 1, 52, h - 2, col);
    };
    part(() => {
      button(52, 15, GRN[0]);
      button(50 + squash, 14 - squash, GRN[2]);
      rect(13, 51 + squash, 46, 2, GRN[4]);
      rect(11, 53 + squash, 50, 4, GRN[3]);
      rect(13, 62, 46, 2, GRN[1]);
    });
    // 受け口と中央の印
    part(() => { ell(36, 53 + squash, 13, 3, GRN[1]); ell(36, 53.5 + squash, 10, 2, K); }, GRN[4]);
    part(() => { ell(36, 60 + squash * 0.5, 3.5, 3, GLD); });
    for (const x of [18, 54]) star(x, 59 + squash, 2, "#ffffff", GRN[4]);
    // 下向き矢印
    const bob = Math.round(2 * Math.sin(TAU * t * 2));
    part(() => {
      rect(33, 25 + bob, 7, 9, GLD[3]); rect(33, 25 + bob, 2, 9, GLD[4]); rect(38, 25 + bob, 2, 9, GLD[2]);
      poly([[27, 34 + bob], [46, 34 + bob], [36.5, 43 + bob]], (x, y) => x < 34 ? GLD[3] : x > 39 ? GLD[1] : GLD[2]);
      rect(29, 34 + bob, 15, 1, GLD[4]);
    });
    // 吸い込まれる贈り物箱
    const gift = (x, y, s, col, rib) => {
      const w = Math.max(4, Math.round(16 * s)), h = Math.max(3, Math.round(12 * s));
      const l = Math.round(x - w / 2), tp = Math.round(y - h / 2), m = Math.round(x - 1);
      part(() => {
        box(l + 1, tp + 2, w - 2, h - 2, col);
        box(l, tp, w, Math.max(2, Math.round(4 * s)), col);
        rect(m, tp, 2, h, rib[3]);
        ell(x - 3 * s - 1, tp - 1, 3 * s, 2 * s, rib[3]);
        ell(x + 3 * s, tp - 1, 3 * s, 2 * s, rib[2]);
        rect(m, tp - 2, 2, 2, rib[4]);
      });
    };
    for (const [x0, y0, ph, col, rib] of [[14, 20, 0, RED, GLD], [36, 12, 1 / 3, BLU, PNK], [58, 20, 2 / 3, PNK, TEA]]) {
      const p = wrap(t - ph + 0.45);
      if (p < 0.12) {
        const s = ease(p / 0.12);
        gift(x0, y0, 0.35 + 0.65 * s, col, rib);
        if (p < 0.08) star(x0 + 7, y0 - 7, 2);
      } else if (p < 0.6) {
        gift(x0, y0 + Math.round(Math.sin(TAU * t * 3 + ph * 9)), 1, col, rib);
      } else if (p < 0.95) {
        const q = (p - 0.6) / 0.35, e = q * q;
        const x = x0 + (36 - x0) * e, y = y0 + (50 - y0) * e - Math.sin(q * Math.PI) * 5;
        px(x + (x0 - 36) * 0.22, y - 8, GLD[3]); px(x + (x0 - 36) * 0.35, y - 12, GLD[4]); px(x, y - 11, GLD[3]);
        gift(x, y, 1 - 0.65 * e, col, rib);
      }
    }
    // 弾ける金の星
    if (hitP < 0.55) {
      for (let i = 0; i < 6; i++) {
        const an = Math.PI + 0.12 + i * (Math.PI - 0.24) / 5;
        const r = 10 + hitP * 36;
        const x = 36 + Math.cos(an) * r * 0.95, y = 52 + Math.sin(an) * r * 0.55;
        if (hitP < 0.3) part(() => { poly([[x, y - 4], [x + 1.3, y - 1.3], [x + 4, y - 1], [x + 1.8, y + 1], [x + 2.6, y + 3.6], [x, y + 2], [x - 2.6, y + 3.6], [x - 1.8, y + 1], [x - 4, y - 1], [x - 1.3, y - 1.3]], GLD[3]); px(x, y - 1, GLD[4]); px(x - 1, y, GLD[4]); }, GLD[0]);
        else star(x, y, 1);
      }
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
return gift_bundle_claim_16bit;
},
function(){
const coin_shower_effect_16bit = (() => {
  // コインの雨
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
    const coin = (x, y, r, ph) => {
      const c = Math.cos(ph), w = Math.max(1.2, Math.abs(c) * r);
      const front = c >= 0;
      part(() => {
        ell(x + (1 - Math.abs(c)) * 2, y, w, r, GLD[1]);
        ell(x, y, w, r, front ? GLD : [GLD[0], GLD[1], GLD[1], GLD[2], GLD[3]]);
        if (w > 3) {
          ell(x, y, w * 0.66, r * 0.66, front ? GLD[2] : GLD[1]);
          ell(x + 0.6, y + 0.6, w * 0.5, r * 0.5, front ? GLD[3] : GLD[2]);
          if (front) { rect(x - 1, y - 2, Math.max(1, w * 0.3), 5, GLD[1]); rect(x - 1, y - 2, 1, 4, GLD[4]); }
          else { rect(x - w * 0.3, y, Math.max(1, w * 0.6), 1, GLD[3]); rect(x, y - 2, 1, 5, GLD[3]); }
          px(x - w * 0.55, y - r * 0.55, "#ffffff");
        }
      }, GLD[0]);
    };
    // 降り注ぐ筋
    for (let i = 0; i < 9; i++) {
      const x = 8 + i * 7, y = 4 + wrap(t * 3 + hash(i, 9)) * 40;
      ln(x, y, x, y + 4, 0.5, GLD[3]);
    }
    // 下にたまった硬貨
    const pile = [[10, 62], [19, 60], [28, 63], [37, 59], [46, 63], [55, 60], [63, 62], [14, 65], [23, 65], [33, 65], [42, 65], [51, 65], [59, 65]];
    for (const [x, y] of pile) {
      part(() => { ell(x, y + 1, 6, 2.4, GLD[1]); ell(x, y, 6, 2.4, GLD[2]); ell(x - 1, y - 0.5, 3.5, 1.2, GLD[3]); px(x - 3, y - 1, GLD[4]); }, GLD[0]);
    }
    // 落ちて弾む硬貨
    const list = [[13, 0.0, 7], [28, 0.55, 8], [45, 0.25, 7.5], [59, 0.72, 7], [21, 0.34, 6.5], [52, 0.9, 6.5], [36, 0.82, 7], [36, 0.3, 6], [11, 0.55, 5.5], [62, 0.2, 5.5]];
    list.forEach(([x, ph, r], i) => {
      const p = wrap(t + ph);
      let y, dx = 0;
      if (p < 0.6) { const q = p / 0.6; y = 11 + 44 * q * q; }
      else if (p < 0.86) { const q = (p - 0.6) / 0.26; y = 55 - Math.sin(q * Math.PI) * 13; dx = q * (i % 2 ? 4 : -4); }
      else { const q = (p - 0.86) / 0.14; y = 55 + 7 * q; dx = (i % 2 ? 4 : -4) * (1 + q * 0.3); }
      const rr = p < 0.08 ? r * (0.5 + p * 6) : p > 0.9 ? r * (1 - (p - 0.9) * 5) : r;
      coin(clamp(x + dx, 11, 61), y, rr, TAU * (t * 3 + i * 0.17));
    });
    // 星の輝き
    for (let i = 0; i < 9; i++) {
      const p = wrap(t * 2 + hash(i, 3));
      if (p > 0.45) continue;
      star(7 + hash(i, 4) * 58, 8 + hash(i, 5) * 48, p < 0.12 ? 1 : p < 0.3 ? 3 : 2);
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
return coin_shower_effect_16bit;
},
function(){
const sai_weapon_16bit = (() => {
  // 琉球の釵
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
    const spin = t < 0.5 ? 1 : Math.cos(TAU * ease((t - 0.5) * 2));
    const wv = Math.max(0.12, Math.abs(spin));
    const glint = t < 0.5 ? -10 + t * 2 * 48 : -99;
    const sai = (cx, cy, a, lag) => {
      const sv = Math.sign(spin) || 1;
      // 左右の鉤
      part(() => {
        rot(cx, cy, a, (u, v) => {
          const av = Math.abs(v) / wv;
          if (u >= -9 && u <= 11) {
            let center = 0, th = 0;
            if (u < -3) { const q = (u + 9) / 6; center = 8 * Math.sqrt(q); th = 2.6; if (av <= center + th * 0.4) return v * sv < 0 ? SLV[2] : SLV[1]; }
            else { center = 8 + (u > 6 ? (u - 6) * 0.5 : 0); th = u > 7 ? 1.6 - (u - 7) * 0.14 : 1.7; }
            if (Math.abs(av - center) <= th) return v * sv < 0 ? (av < center ? SLV[3] : SLV[2]) : (av < center ? SLV[2] : SLV[1]);
          }
          return null;
        });
      });
      // 中央の刃
      part(() => {
        rot(cx, cy, a, (u, v) => {
          if (u < -7 || u > 31) return null;
          const h = u > 22 ? 2.7 * (31 - u) / 9 + 0.4 : 2.7;
          if (Math.abs(v) > h) return null;
          if (Math.abs(u - glint + lag) < 2.6) return "#ffffff";
          return v < -0.9 ? SLV[4] : v < 0.6 ? SLV[2] : SLV[1];
        });
      });
      // 紺の巻き柄
      part(() => {
        rot(cx, cy, a, (u, v) => {
          if (u < -25 || u > -8 || Math.abs(v) > 3.1) return null;
          const k = wrap((u + v * 0.9 * sv) / 3.6);
          if (k < 0.24) return NAV[0];
          return v < -1.4 ? BLU[2] : v < 1 ? BLU[1] : NAV[2];
        });
      });
      part(() => { rot(cx, cy, a, (u, v) => u > -10 && u <= -6 && Math.abs(v) <= 4 ? (v < -1 ? GLD[4] : v < 1.5 ? GLD[2] : GLD[1]) : null); });
      const px0 = cx - Math.cos(a) * 27, py0 = cy - Math.sin(a) * 27;
      part(() => { ell(px0, py0, 3.4, 3.4, GLD); });
    };
    sai(47, 38, -Math.PI / 2 - 0.7, 4);
    sai(25, 38, -Math.PI / 2 + 0.7, 0);
    if (t > 0.5) {
      if (Math.abs(spin) < 0.75) {
        for (let an = 0; an < 1.1; an += 0.08) { px(36 + Math.cos(an - 0.5) * 30, 40 + Math.sin(an - 0.5) * 12, SLV[2]); px(36 - Math.cos(an - 0.5) * 30, 40 + Math.sin(an - 0.5) * 12, SLV[2]); }
      }
    }
    if (t > 0.38 && t < 0.58) { const r = t < 0.43 ? 2 : t < 0.52 ? 4 : 2; star(52, 12, r, "#ffffff", SLV[2]); star(20, 12, r - 1, "#ffffff", SLV[2]); }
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
return sai_weapon_16bit;
},
function(){
const katsuobushi_shaver_16bit = (() => {
  // 鰹節削り器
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
    const slide = Math.sin(TAU * t * 2);
    const bx = Math.round(33 + 9 * slide);
    // 箱の本体
    part(() => {
      poly([[10, 36], [56, 36], [62, 43], [5, 43]], (x, y) => y < 38 ? WOD[3] : WOD[4]);
      box(5, 43, 58, 22, WOD);
      for (let y = 47; y < 62; y += 5) ln(8, y, 58, y + 1, 0.5, WOD[1]);
      rect(60, 44, 2, 20, WOD[1]);
    });
    part(() => { box(5, 65, 8, 3, WOD); box(55, 65, 8, 3, WOD); });
    // 刃
    part(() => {
      poly([[24, 38], [46, 38], [48, 41], [22, 41]], WOD[1]);
      rect(24, 39, 23, 2, SLV[3]); rect(24, 39, 23, 1, SLV[4]); rect(24, 41, 23, 1, SLV[1]);
    });
    // 引き出し（手前に開いて削り節がたまる）
    part(() => { box(10, 48, 38, 6, [WOD[0], WOD[0], WOD[0], WOD[1], WOD[1]]); });
    const SHV = ["#a8485c", "#d8707c", "#f49c98", "#ffc4b4", "#ffe6d8"];
    const flake = (x, y, v) => {
      part(() => {
        if (v % 3 === 0) { ell(x, y, 3.2, 1.6, SHV[3]); ln(x - 2, y, x + 1, y - 1, 0.5, SHV[4]); px(x + 1, y + 1, SHV[1]); }
        else if (v % 3 === 1) { ln(x - 3, y + 1, x, y - 1, 0.8, SHV[2]); ln(x, y - 1, x + 3, y, 0.8, SHV[3]); }
        else { ell(x, y, 2.2, 2.2, SHV[2]); ell(x + 0.5, y + 0.5, 1, 1, SHV[1]); px(x - 1, y - 1, SHV[4]); }
      }, SHV[0]);
    };
    for (let i = 0; i < 17; i++) {
      const row = i < 9 ? 0 : i < 14 ? 1 : 2;
      const x = row === 0 ? 13 + i * 4 : row === 1 ? 18 + (i - 9) * 6 : 24 + (i - 14) * 7;
      flake(x, 53 - row * 2.6 + (i % 2), i);
    }
    // 引き出しの前板とつまみ
    part(() => { box(8, 55, 43, 9, WOD); rect(11, 57, 36, 1, WOD[3]); });
    part(() => { ell(29.5, 60, 3.4, 2.6, GLD); });
    // 鰹節の塊
    part(() => {
      rot(bx, 28, -0.16, (u, v) => {
        const h = 8.5 * Math.sqrt(Math.max(0, 1 - (u * u) / 400)) + (u > 0 ? 0.8 : 0);
        if (Math.abs(u) > 19 || v < -h || v > Math.min(h, 7)) return null;
        if (v > 5) return u < -6 ? ORG[2] : RED[2];
        const q = v / h;
        const n = hash(Math.floor(u / 2), Math.floor(v / 2));
        if (q < -0.35 && n < 0.3) return TAN[1];
        return q < -0.55 ? WOD[3] : q < 0 ? WOD[2] : q < 0.45 ? WOD[1] : WOD[0];
      });
    });
    ln(bx - 12, 26, bx - 5, 23, 0.5, TAN[3]); ln(bx - 2, 22, bx + 7, 20, 0.5, TAN[2]);
    // 往復の動きの線
    if (Math.cos(TAU * t * 2) > 0.5) { ln(bx - 25, 26, bx - 21, 25, 0.5, GRY[2]); ln(bx - 24, 31, bx - 21, 30, 0.5, GRY[2]); }
    if (Math.cos(TAU * t * 2) < -0.5) { ln(bx + 22, 22, bx + 26, 21, 0.5, GRY[2]); ln(bx + 22, 28, bx + 25, 27, 0.5, GRY[2]); }
    // ふわりと舞う削り節
    for (let k = 0; k < 3; k++) {
      const p = wrap(t * 2 + k / 3);
      const x = 47 + p * 15 + 2 * Math.sin(p * TAU * 2 + k), y = 40 + p * p * 22 - Math.sin(p * Math.PI) * 5;
      flake(x, y, k);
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
return katsuobushi_shaver_16bit;
}
]);
