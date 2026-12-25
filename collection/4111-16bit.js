window.pixelBatch("4111-16bit",[
function(){
const echidna_animal_16bit = (() => {
  const S = 76, OX = 6, OY = -1, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const post = [], rgb = {};
  let g = base, clipOn = false;

  const WH = ["#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff"];
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"];
  const OR = ["#8a3a14", "#bd4825", "#f47a24", "#ff9c32", "#ffcf6a"];
  const YE = ["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"];
  const GR = ["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"];
  const BR = ["#3a1c18", "#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"];
  const SK = ["#c9765a", "#eaa07a", "#fcc59b", "#ffdfbd"];
  const BL = ["#1e2a5e", "#2c4a94", "#3d72c8", "#5ea4ea", "#a8d8ff"];
  const DK = ["#1c1424", "#2e2238", "#453452", "#635070"];

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  // 色は文字列ならベタ塗り、配列なら暗→明の陰影段階
  function pick(c, v) {
    if (typeof c === "string") return c;
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        put(x, y, pick(c, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, pick(c, 0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - ux * t) / r, ny = (y - y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 別レイヤーに描いてから、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = K) {
    const prev = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = ol;
    }
  }
  // すでに塗られた場所にだけ模様を描く
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  // 輪郭を付けない効果（湯気・きらめきなど）
  function fx(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c = "#ffb52e", core = "#fff6c2") {
    if (r < 0) return;
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      for (let k = 0; k < len; k++) {
        const yy = top - k, xx = x + Math.round(2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24));
        if (yy < 3) continue;
        fx(xx, yy, "#ffffff"); fx(xx + 1, yy, "#aebbd6");
      }
    }
  }

  function scene(f, t) {
    const FUR = ["#3a1e16", "#56301e", "#764628", "#996234", "#b88048"];
    const SP = ["#a87838", "#dcb460", "#f8e094", "#fff6cc"];
    const breathe = Math.round(Math.sin(t * 2));
    const spike = (a, rx, ry, len) => {
      const x = 27 + Math.cos(a) * rx, y = 40 + Math.sin(a) * ry;
      const d = a - 0.28;
      const ex = x + Math.cos(d) * len, ey = y + Math.sin(d) * len;
      part(() => {
        poly([[x - Math.sin(d) * 3, y + Math.cos(d) * 3], [ex, ey], [x + Math.sin(d) * 3, y - Math.cos(d) * 3]], SP);
        line(x + Math.cos(d) * len * 0.6, y + Math.sin(d) * len * 0.6, ex, ey, "#6a4020");
      }, "#4a2a18");
    };
    for (const x of [18, 38]) part(() => { seg(x, 50, x - 1, 58, 4, 3.5, FUR); rect(x - 4, 59, 8, 2, "#2e1812"); put(x - 4, 61, "#f8e094"); put(x - 1, 61, "#f8e094"); put(x + 2, 61, "#f8e094"); });
    for (let i = 0; i < 13; i++) spike(2.55 + i * 0.235, 17, 15 + breathe, 9);
    part(() => ell(28, 41, 20, 15 + breathe * 0.5, FUR, 0.04));
    for (let i = 0; i < 10; i++) spike(2.85 + i * 0.27, 13, 11 + breathe, 8);
    for (let i = 0; i < 7; i++) spike(3.0 + i * 0.36, 7, 5, 7);
    for (let i = 0; i < 4; i++) spike(2.4 + i * 0.5, 2, 3, 6);
    const tw = [0, -1, 0, 1][Math.floor(f / 3) % 4] * ((f % 24) < 12 ? 1 : 0);
    part(() => path(bez([47, 44], [56, 44], [60, 50 + tw], 8), 5.5, 2.4, ["#4a2a1c", "#6e422a", "#94603a", "#b98456"]));
    part(() => ell(45, 41, 10, 10, ["#56301e", "#855030", "#b07442", "#d29a5e", "#e8bc80"]));
    part(() => ell(60.5, 50 + tw, 2.6, 2.4, ["#1c1014", "#3a2428", "#6a4a50"]));
    part(() => { ell(47, 38, 2.8, 3.2, K); put(46, 37, "#ffffff"); put(47, 37, "#ffffff"); put(48, 40, "#8a6a70"); });
    put(42, 44, "#ff8d69"); put(43, 44, "#ff8d69"); put(44, 44, "#ff8d69");
    part(() => ell(38, 34, 2.5, 3.5, FUR, -0.6));
    const q = f % 24;
    if (q > 8 && q < 22) {
      const L = Math.sin((q - 8) / 14 * Math.PI);
      part(() => path(bez([59, 52 + tw], [61, 52 + 8 * L], [61 - 8 * L, 53 + 8 * L], 8), 1.3, 1.3, ["#c03a60", "#ec5c80", "#ff96b0"]), "#7a1c3a");
    }
  }

  function color(hex) {
    let v = rgb[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = rgb[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return v;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "#251728";
        if (!c) continue;
        const p = color(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return echidna_animal_16bit;
},
function(){
const kinkajou_16bit = (() => {
  const S = 76, OX = 4, OY = 3, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const post = [], rgb = {};
  let g = base, clipOn = false;

  const WH = ["#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff"];
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"];
  const OR = ["#8a3a14", "#bd4825", "#f47a24", "#ff9c32", "#ffcf6a"];
  const YE = ["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"];
  const GR = ["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"];
  const BR = ["#3a1c18", "#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"];
  const SK = ["#c9765a", "#eaa07a", "#fcc59b", "#ffdfbd"];
  const BL = ["#1e2a5e", "#2c4a94", "#3d72c8", "#5ea4ea", "#a8d8ff"];
  const DK = ["#1c1424", "#2e2238", "#453452", "#635070"];

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  // 色は文字列ならベタ塗り、配列なら暗→明の陰影段階
  function pick(c, v) {
    if (typeof c === "string") return c;
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        put(x, y, pick(c, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, pick(c, 0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - ux * t) / r, ny = (y - y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 別レイヤーに描いてから、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = K) {
    const prev = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = ol;
    }
  }
  // すでに塗られた場所にだけ模様を描く
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  // 輪郭を付けない効果（湯気・きらめきなど）
  function fx(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c = "#ffb52e", core = "#fff6c2") {
    if (r < 0) return;
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      for (let k = 0; k < len; k++) {
        const yy = top - k, xx = x + Math.round(2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24));
        if (yy < 3) continue;
        fx(xx, yy, "#ffffff"); fx(xx + 1, yy, "#aebbd6");
      }
    }
  }

  function scene(f, t) {
    const HN = ["#7a3e14", "#a95e1c", "#d4842a", "#eda63e", "#ffc866"];
    const CRM = ["#d89a50", "#f4c078", "#ffdca0", "#fff0c8"];
    const sw = Math.sin(t) * 4;
    part(() => {
      seg(4, 13, 63, 9, 3.6, 3, BR);
      clip(() => { line(8, 13, 20, 12, "#3a1c18"); line(40, 11, 55, 10, "#3a1c18"); });
    });
    const leaf = (x, y, a) => part(() => { ell(x, y, 5.5, 2.8, GR, a); line(x - 3 * Math.cos(a), y - 3 * Math.sin(a), x + 3 * Math.cos(a), y + 3 * Math.sin(a), "#b0e56c"); });
    leaf(10, 7, -0.5);
    leaf(57, 15, 0.6);
    const bx = 34 + sw * 0.7, hx = 34 + sw * 1.1;
    part(() => path(bez([bx, 32], [44, 24], [38, 13], 10).concat(bez([38, 13], [34, 4], [28, 9], 6), bez([28, 9], [26, 15], [33, 16], 6)), 4, 2.4, HN));
    part(() => { ell(bx, 34, 11, 12, HN); ell(bx, 37, 7, 8, CRM); });
    for (const d of [-1, 1]) {
      part(() => { seg(bx + d * 8, 30, bx + d * 14, 39 + d * sw * 0.3, 4, 3, HN); ell(bx + d * 14, 41 + d * sw * 0.3, 3, 2.6, CRM); });
      part(() => ell(hx + d * 12, 43, 4.8, 5, HN));
      part(() => ell(hx + d * 12, 43, 2.4, 2.8, ["#a04a40", "#d87868", "#ffa894"]));
    }
    part(() => ell(hx, 51, 13.5, 11.5, HN));
    part(() => { ell(hx - 4, 54, 6.5, 5.5, CRM); ell(hx + 4, 54, 6.5, 5.5, CRM); ell(hx, 56, 7, 5, CRM); });
    const blink = f % 24 > 20;
    for (const d of [-1, 1]) {
      const ex = Math.round(hx + d * 6.5);
      if (blink) { line(ex - 3, 49, ex + 3, 49, K); put(ex - 2, 50, K); put(ex + 2, 50, K); }
      else part(() => { ell(ex, 49, 4, 4.3, ["#1c0c10", "#2a1418", "#5a2a14"]); rect(ex - 2, 47, 2, 2, "#ffffff"); put(ex + 1, 51, "#ffcf6a"); });
    }
    part(() => ell(hx, 54.5, 2.8, 2, ["#5a2028", "#8a3440", "#c06068"]));
    line(hx, 56, hx, 58, K);
    line(hx - 2, 59, hx, 58, K); line(hx, 58, hx + 2, 59, K);
    const q = (f % 24) / 24, L = Math.max(0, Math.sin(q * Math.PI * 2));
    if (L > 0.1) part(() => path(bez([hx, 60], [hx, 60 + 3 * L], [hx + 6 * L, 60 + 5 * L], 8), 2, 1.4, ["#c03a60", "#ec5c80", "#ff96b0"]), "#7a1c3a");
  }

  function color(hex) {
    let v = rgb[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = rgb[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return v;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "#251728";
        if (!c) continue;
        const p = color(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return kinkajou_16bit;
},
function(){
const slow_loris_16bit = (() => {
  const S = 73, OX = 3, OY = -1, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const post = [], rgb = {};
  let g = base, clipOn = false;

  const WH = ["#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff"];
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"];
  const OR = ["#8a3a14", "#bd4825", "#f47a24", "#ff9c32", "#ffcf6a"];
  const YE = ["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"];
  const GR = ["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"];
  const BR = ["#3a1c18", "#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"];
  const SK = ["#c9765a", "#eaa07a", "#fcc59b", "#ffdfbd"];
  const BL = ["#1e2a5e", "#2c4a94", "#3d72c8", "#5ea4ea", "#a8d8ff"];
  const DK = ["#1c1424", "#2e2238", "#453452", "#635070"];

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  // 色は文字列ならベタ塗り、配列なら暗→明の陰影段階
  function pick(c, v) {
    if (typeof c === "string") return c;
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        put(x, y, pick(c, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, pick(c, 0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - ux * t) / r, ny = (y - y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 別レイヤーに描いてから、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = K) {
    const prev = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = ol;
    }
  }
  // すでに塗られた場所にだけ模様を描く
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  // 輪郭を付けない効果（湯気・きらめきなど）
  function fx(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c = "#ffb52e", core = "#fff6c2") {
    if (r < 0) return;
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      for (let k = 0; k < len; k++) {
        const yy = top - k, xx = x + Math.round(2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24));
        if (yy < 3) continue;
        fx(xx, yy, "#ffffff"); fx(xx + 1, yy, "#aebbd6");
      }
    }
  }

  function scene(f, t) {
    const LF = ["#6a4630", "#93684a", "#bb9068", "#dab48a", "#f2d6ae"];
    const DKB = ["#3a1c14", "#5a2e1c", "#7e4626"];
    part(() => {
      seg(8, 53, 60, 49, 4.5, 3.6, BR);
      clip(() => { line(6, 54, 24, 53, "#3a1c18"); line(42, 50, 60, 49, "#3a1c18"); line(12, 50, 30, 49, "#d99a52"); });
    });
    const leaf = (x, y, a) => part(() => { ell(x, y, 6, 3, GR, a); line(x - 3 * Math.cos(a), y - 3 * Math.sin(a), x + 3 * Math.cos(a), y + 3 * Math.sin(a), "#b0e56c"); });
    leaf(9, 59, 0.5);
    leaf(58, 41, -0.8);
    const br = Math.round(Math.sin(t * 2) * 0.8);
    part(() => { ell(34, 43 - br * 0.5, 17, 15 + br * 0.5, LF); clip(() => path([[34, 28], [34, 40]], 2.5, 1, "#7e4626")); });
    part(() => ell(34, 46, 10, 9, ["#c8a078", "#e8c8a0", "#fbe4c4"]), "#93684a");
    for (const d of [-1, 1]) {
      part(() => { seg(34 + d * 13, 38, 34 + d * 16, 50, 5.5, 4, LF); ell(34 + d * 15, 52, 5, 3.5, ["#c87860", "#eaa084", "#ffc8a8"]); });
      for (let k = -1; k <= 1; k++) rect(34 + d * 15 + k * 3, 54, 1, 3, "#7a3428");
    }
    const turn = Math.round(3.4 * Math.sin(t));
    const hx = 34 + turn * 0.5;
    for (const d of [-1, 1]) part(() => { ell(hx + d * 14 - turn * 0.6, 17, 5, 5, LF); ell(hx + d * 14 - turn * 0.6, 17.5, 2.5, 2.5, "#d87868"); });
    part(() => ell(hx, 26, 17.5, 15, LF));
    part(() => ell(hx + turn * 0.4, 30, 14, 10, ["#d8b890", "#f0d8b4", "#fff0d8"]), "#bb9068");
    const blink = (f >= 20 && f < 30);
    for (const d of [-1, 1]) {
      const ex = hx + turn + d * 7;
      part(() => ell(ex, 26.5, 6.3, 7, DKB, -d * 0.35), "#3a1c14");
      if (!blink) {
        part(() => { ell(ex, 27, 4.6, 4.8, ["#1c0c10", "#1c0c10", "#40200c"]); rect(Math.round(ex) - 2, 24, 2, 2, "#ffffff"); put(ex + 1, 29, "#ffb52e"); put(ex + 2, 28, "#ffb52e"); }, "#c87820");
      } else if (f === 20 || f === 21 || f >= 28) {
        part(() => ell(ex, 28, 4.6, 2.2, "#1c0c10"), "#c87820");
        line(ex - 4, 25, ex + 4, 25, "#bb9068");
      } else {
        line(ex - 4, 27, ex - 1, 29, "#f2d6ae"); line(ex - 1, 29, ex + 1, 29, "#f2d6ae"); line(ex + 1, 29, ex + 4, 27, "#f2d6ae");
      }
    }
    path([[hx + turn * 0.3, 13], [hx + turn, 24], [hx + turn, 31]], 1.4, 2, "#fff6e4");
    part(() => ell(hx + turn * 1.2, 33.5, 2.8, 2, ["#4a1c20", "#8a3a44", "#c06870"]));
    line(hx + turn * 1.2 - 2, 37, hx + turn * 1.2, 36, K); line(hx + turn * 1.2, 36, hx + turn * 1.2 + 2, 37, K);
  }

  function color(hex) {
    let v = rgb[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = rgb[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return v;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "#251728";
        if (!c) continue;
        const p = color(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return slow_loris_16bit;
},
function(){
const african_wild_dog_16bit = (() => {
  const S = 76, OX = 4, OY = 3, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const post = [], rgb = {};
  let g = base, clipOn = false;

  const WH = ["#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff"];
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"];
  const OR = ["#8a3a14", "#bd4825", "#f47a24", "#ff9c32", "#ffcf6a"];
  const YE = ["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"];
  const GR = ["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"];
  const BR = ["#3a1c18", "#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"];
  const SK = ["#c9765a", "#eaa07a", "#fcc59b", "#ffdfbd"];
  const BL = ["#1e2a5e", "#2c4a94", "#3d72c8", "#5ea4ea", "#a8d8ff"];
  const DK = ["#1c1424", "#2e2238", "#453452", "#635070"];

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  // 色は文字列ならベタ塗り、配列なら暗→明の陰影段階
  function pick(c, v) {
    if (typeof c === "string") return c;
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        put(x, y, pick(c, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, pick(c, 0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - ux * t) / r, ny = (y - y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 別レイヤーに描いてから、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = K) {
    const prev = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = ol;
    }
  }
  // すでに塗られた場所にだけ模様を描く
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  // 輪郭を付けない効果（湯気・きらめきなど）
  function fx(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c = "#ffb52e", core = "#fff6c2") {
    if (r < 0) return;
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      for (let k = 0; k < len; k++) {
        const yy = top - k, xx = x + Math.round(2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24));
        if (yy < 3) continue;
        fx(xx, yy, "#ffffff"); fx(xx + 1, yy, "#aebbd6");
      }
    }
  }

  function scene(f, t) {
    const TAN = ["#8a5014", "#b4741e", "#d89830", "#f0bc50"];
    const BK = ["#1c1218", "#2e2028", "#46323a", "#624a50"];
    const WT = ["#b8b4c4", "#dcdae6", "#ffffff"];
    const wag = Math.sin(t * 3);
    part(() => {
      const p = bez([14, 33], [4, 36], [8 + wag * 3, 49], 10);
      path(p.slice(0, 7), 3.5, 4.2, TAN);
      path(p.slice(6), 4.2, 2, WT);
      path(p.slice(3, 6), 4, 4.2, BK);
    });
    const leg = (x, y, fx2, c, spot) => part(() => {
      path([[x, y], [fx2 - 1, 51], [fx2, 59]], 3.6, 2.3, c);
      ell(fx2 + 1.5, 60, 3.6, 2.2, c);
      clip(() => { ell(fx2, 50, 4, 3, spot); ell(x + 1, 43, 3, 2.5, WT); });
    });
    leg(19, 40, 23, ["#5a3810", "#7a5016", "#9a6a20"], "#2e2028");
    leg(40, 40, 37, ["#5a3810", "#7a5016", "#9a6a20"], "#2e2028");
    const bob = Math.round(Math.sin(t * 2) * 0.8);
    part(() => {
      ell(29, 38 + bob * 0.5, 18, 11.5, TAN);
      ell(40, 37 + bob * 0.5, 10, 12, TAN);
      clip(() => {
        ell(20, 33, 8, 6, BK, 0.4); ell(35, 41, 7, 5, BK, -0.5); ell(42, 30, 5, 6, BK);
        ell(29, 33, 4, 3, WT); ell(15, 42, 4, 3, "#e8e6f0"); ell(44, 43, 4, 4, "#ffffff"); ell(27, 47, 6, 2.5, "#2e2028");
      });
    });
    leg(14, 41, 13, TAN, "#2e2028");
    leg(44, 41, 47, TAN, "#2e2028");
    part(() => { seg(41, 36, 48, 27 + bob, 8, 7.5, TAN); clip(() => { ell(41, 31, 5, 6, BK, 0.6); ell(48, 36, 4, 4, "#ffffff"); }); });
    const ear = (x, y, a) => {
      part(() => ell(x + Math.sin(a) * 6, y - Math.cos(a) * 6, 6.5, 9, BK, a));
      part(() => ell(x + Math.sin(a) * 6, y - Math.cos(a) * 6 + 1, 3.4, 5.8, ["#7a4a40", "#b07868", "#dca890"], a));
    };
    const q = f % 24;
    ear(44, 21 + bob, -0.5 - (q < 8 ? Math.sin(q / 8 * Math.PI) * 0.35 : 0));
    ear(54, 21 + bob, 0.45 + (q >= 12 && q < 20 ? Math.sin((q - 12) / 8 * Math.PI) * 0.35 : 0));
    part(() => {
      ell(49, 27 + bob, 10.5, 9.5, TAN);
      clip(() => { line(49, 17 + bob, 49, 27 + bob, "#2e2028"); line(48, 17 + bob, 48, 26 + bob, "#2e2028"); ell(43, 32 + bob, 4, 3, WT); });
    });
    part(() => ell(56, 32 + bob, 7.5, 5.5, BK, 0.25));
    part(() => ell(62, 31 + bob, 2.2, 2, ["#000000", "#1c1218", "#8a7a88"]));
    line(55, 35 + bob, 61, 35 + bob, "#000000");
    part(() => { ell(52, 26 + bob, 2.8, 2.6, ["#e8a020", "#ffc840", "#ffe070"]); rect(52, 25 + bob, 2, 3, "#1c1014"); put(51, 25 + bob, "#ffffff"); });
    if (q > 14) part(() => ell(57, 37.5 + bob, 1.8, 2.2, ["#d04868", "#ff80a0"]), "#7a1c3a");
  }

  function color(hex) {
    let v = rgb[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = rgb[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return v;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "#251728";
        if (!c) continue;
        const p = color(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return african_wild_dog_16bit;
},
function(){
const flying_fox_bat_16bit = (() => {
  const S = 76, OX = 4, OY = 3, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const post = [], rgb = {};
  let g = base, clipOn = false;

  const WH = ["#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff"];
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"];
  const OR = ["#8a3a14", "#bd4825", "#f47a24", "#ff9c32", "#ffcf6a"];
  const YE = ["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"];
  const GR = ["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"];
  const BR = ["#3a1c18", "#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"];
  const SK = ["#c9765a", "#eaa07a", "#fcc59b", "#ffdfbd"];
  const BL = ["#1e2a5e", "#2c4a94", "#3d72c8", "#5ea4ea", "#a8d8ff"];
  const DK = ["#1c1424", "#2e2238", "#453452", "#635070"];

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  // 色は文字列ならベタ塗り、配列なら暗→明の陰影段階
  function pick(c, v) {
    if (typeof c === "string") return c;
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        put(x, y, pick(c, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, pick(c, 0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - ux * t) / r, ny = (y - y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 別レイヤーに描いてから、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = K) {
    const prev = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = ol;
    }
  }
  // すでに塗られた場所にだけ模様を描く
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  // 輪郭を付けない効果（湯気・きらめきなど）
  function fx(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c = "#ffb52e", core = "#fff6c2") {
    if (r < 0) return;
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      for (let k = 0; k < len; k++) {
        const yy = top - k, xx = x + Math.round(2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24));
        if (yy < 3) continue;
        fx(xx, yy, "#ffffff"); fx(xx + 1, yy, "#aebbd6");
      }
    }
  }

  function scene(f, t) {
    const BF = ["#2a1618", "#452624", "#633a30", "#82503c"];
    const OF = ["#a84808", "#d86c10", "#fa9422", "#ffb844", "#ffd878"];
    const WG = ["#241a2c", "#3a2c46", "#53405e", "#6c567a"];
    const o = (1 - Math.cos(t)) / 2;
    part(() => {
      seg(4, 8, 63, 11, 3.5, 3.5, BR);
      clip(() => { line(7, 8, 22, 9, "#3a1c18"); line(44, 11, 60, 12, "#3a1c18"); });
    });
    for (const x of [8, 58]) part(() => ell(x, x < 30 ? 14 : 17, 3, 6, GR, x < 30 ? 0.6 : -0.6));
    const wing = (d) => {
      const X = (v) => 34 + d * v;
      const wx = 14 + 15 * o, tx = 10 + 19 * o;
      const pts = [[X(5), 20], [X(wx), 25 - 6 * o], [X(tx + 2), 37 - 3 * o], [X(tx), 51 - 5 * o], [X(tx * 0.74), 45 - 2 * o], [X(tx * 0.55), 54 - 4 * o], [X(tx * 0.33), 46], [X(4), 52]];
      part(() => {
        poly(pts, WG);
        clip(() => { for (const k of [2, 3, 5]) line(X(wx), 25 - 6 * o, pts[k][0], pts[k][1], "#8a72a0"); });
      });
      part(() => { path([[X(6), 22], [X(wx), 25 - 6 * o]], 2.4, 1.8, BF); put(X(wx + 1), 23 - 6 * o, "#ffd878"); });
    };
    if (o >= 0.25) { wing(-1); wing(1); }
    for (const d of [-1, 1]) part(() => { seg(34 + d * 6, 23, 34 + d * 7, 12, 3, 2.2, BF); for (let k = -1; k <= 1; k++) rect(34 + d * 7 + k * 2, 7, 1, 5, k ? "#1c1014" : "#633a30"); });
    part(() => ell(34, 27, 11, 13, BF));
    part(() => {
      ell(34, 34, 13, 9, OF);
      for (let i = 0; i < 7; i++) ell(22 + i * 4, 39 - Math.abs(i - 3) * 1.2, 3, 4, OF);
    });
    if (o < 0.25) {
      for (const d of [-1, 1]) {
        part(() => {
          poly([[34 + d * 6, 17], [34 + d * 17, 27], [34 + d * 16, 46], [34 + d * 11, 55], [34 + d * 6, 46], [34 + d * 9, 30]], WG);
          clip(() => line(34 + d * 8, 20, 34 + d * 12, 52, "#8a72a0"));
        });
      }
    }
    const bite = f % 12 < 6 ? 0 : 1;
    for (const d of [-1, 1]) {
      part(() => poly([[34 + d * 4, 40], [34 + d * 13, 34], [34 + d * 11, 46]], BF));
      part(() => poly([[34 + d * 6, 41], [34 + d * 11, 37], [34 + d * 10, 43]], ["#a05050", "#d88070"]));
    }
    part(() => ell(34, 46 + bite, 10.5, 9, OF));
    part(() => ell(34, 50 + bite, 5.5, 5, ["#2a1618", "#452624", "#633a30", "#82503c", "#a87058"]));
    for (const d of [-1, 1]) part(() => { ell(34 + d * 5.5, 45 + bite, 2.8, 3, K); put(33 + d * 5.5, 44 + bite, "#ffffff"); });
    part(() => ell(34, 50 + bite, 2.6, 1.8, ["#000000", "#1c1014", "#6a4a50"]));
    part(() => {
      ell(34, 59, 7.5, 5.5, ["#7a1038", "#b01c48", "#e03458", "#ff6a7a", "#ffa0a0"]);
      if (f >= 6) { ell(31, 53.5, 3, 2.2, "#ffe8a0"); }
      put(31, 58, "#ffffff"); put(32, 57, "#ffffff");
    });
    for (const d of [-1, 1]) part(() => ell(34 + d * 8, 57, 2.6, 2.2, BF));
    if (bite) { fx(24, 56, "#ffb844"); fx(44, 55, "#ffb844"); fx(22, 60, "#e03458"); fx(46, 60, "#e03458"); }
  }

  function color(hex) {
    let v = rgb[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = rgb[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return v;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "#251728";
        if (!c) continue;
        const p = color(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return flying_fox_bat_16bit;
},
function(){
const cassowary_16bit = (() => {
  const S = 74, OX = 2, OY = 3, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const post = [], rgb = {};
  let g = base, clipOn = false;

  const WH = ["#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff"];
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"];
  const OR = ["#8a3a14", "#bd4825", "#f47a24", "#ff9c32", "#ffcf6a"];
  const YE = ["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"];
  const GR = ["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"];
  const BR = ["#3a1c18", "#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"];
  const SK = ["#c9765a", "#eaa07a", "#fcc59b", "#ffdfbd"];
  const BL = ["#1e2a5e", "#2c4a94", "#3d72c8", "#5ea4ea", "#a8d8ff"];
  const DK = ["#1c1424", "#2e2238", "#453452", "#635070"];

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  // 色は文字列ならベタ塗り、配列なら暗→明の陰影段階
  function pick(c, v) {
    if (typeof c === "string") return c;
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        put(x, y, pick(c, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, pick(c, 0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - ux * t) / r, ny = (y - y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 別レイヤーに描いてから、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = K) {
    const prev = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = ol;
    }
  }
  // すでに塗られた場所にだけ模様を描く
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  // 輪郭を付けない効果（湯気・きらめきなど）
  function fx(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c = "#ffb52e", core = "#fff6c2") {
    if (r < 0) return;
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      for (let k = 0; k < len; k++) {
        const yy = top - k, xx = x + Math.round(2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24));
        if (yy < 3) continue;
        fx(xx, yy, "#ffffff"); fx(xx + 1, yy, "#aebbd6");
      }
    }
  }

  function scene(f, t) {
    const BK = ["#100c18", "#1e1a2c", "#302c44", "#48445e", "#66627e"];
    const NB = ["#14328a", "#1c58c0", "#2a86e8", "#54b4ff", "#a0dcff"];
    const LG = ["#4a4038", "#6a5e50", "#8e8070", "#b4a490"];
    const dx = Math.round(3 * Math.sin(t));
    const step = Math.max(0, Math.sin(t * 2));
    const leg = (hx, fx2, fy, c) => part(() => {
      path([[hx, 45], [hx - 3, 52], [fx2, fy]], 3.8, 2.8, c);
      for (const e of [[8, 2], [5, 3], [-4, 2]]) seg(fx2, fy, fx2 + e[0], fy + e[1], 2.2, 1, c);
      put(fx2 + 9, fy + 2, "#241a14"); put(fx2 + 6, fy + 3, "#241a14"); put(fx2 - 5, fy + 2, "#241a14");
    });
    leg(34, 36 + step * 6, 59 - step * 5, ["#383028", "#4e4438", "#6a5e50"]);
    leg(24, 22, 59, LG);
    part(() => {
      ell(25, 37, 20, 14, BK, -0.12);
      for (let i = 0; i < 9; i++) ell(8 + i * 4.4, 45 + Math.sin(i * 1.4) * 2 + (i < 2 ? -5 : 0), 3.2, 5.5, BK, 0.5);
      clip(() => {
        for (let i = 0; i < 34; i++) {
          const x = 7 + (i * 13) % 36, y = 26 + (i * 7) % 22;
          line(x, y, x - 3, y + 3, i % 3 ? "#48445e" : "#66627e");
        }
      });
    });
    const hx = 50 + dx, hy = 17 + Math.round(Math.abs(dx) * 0.3);
    part(() => path(bez([44, 30], [51, 28], [hx - 1, hy + 2], 10), 4.6, 3.6, NB));
    clip(() => { line(34, 32, 40, 41, "#66627e"); line(38, 31, 43, 39, "#48445e"); });
    const wsw = Math.sin(t * 2) * 1.5;
    part(() => { path([[hx + 1, hy + 9], [hx + 2 + wsw, hy + 17]], 2, 2.8, RD); });
    part(() => { path([[hx - 3, hy + 10], [hx - 2 + wsw * 0.7, hy + 15]], 1.6, 2.3, RD); });
    part(() => poly([[hx - 6, hy - 2], [hx - 4, hy - 10], [hx + 1, hy - 13], [hx + 4, hy - 9], [hx + 4, hy - 3]], ["#4a2a14", "#7a4a20", "#a87034", "#d09c54"]));
    part(() => ell(hx, hy, 7, 6, NB));
    part(() => { poly([[hx + 4, hy - 2], [hx + 13, hy + 2], [hx + 11, hy + 4], [hx + 4, hy + 3]], ["#3a3238", "#5e545a", "#8a8088", "#b8b0b4"]); line(hx + 5, hy + 1, hx + 11, hy + 3, "#241a20"); });
    part(() => { ell(hx + 1, hy - 1, 2.6, 2.6, "#ffb52e"); rect(hx + 1, hy - 2, 2, 2, K); put(hx, hy - 2, "#ffffff"); });
    if (step > 0.1 && step < 0.5) { fx(46, 62, "#c4ac88"); fx(49, 60, "#c4ac88"); fx(30, 63, "#c4ac88"); }
  }

  function color(hex) {
    let v = rgb[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = rgb[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return v;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "#251728";
        if (!c) continue;
        const p = color(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return cassowary_16bit;
},
function(){
const albatross_16bit = (() => {
  const S = 76, OX = 2, OY = 2, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const post = [], rgb = {};
  let g = base, clipOn = false;

  const WH = ["#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff"];
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"];
  const OR = ["#8a3a14", "#bd4825", "#f47a24", "#ff9c32", "#ffcf6a"];
  const YE = ["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"];
  const GR = ["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"];
  const BR = ["#3a1c18", "#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"];
  const SK = ["#c9765a", "#eaa07a", "#fcc59b", "#ffdfbd"];
  const BL = ["#1e2a5e", "#2c4a94", "#3d72c8", "#5ea4ea", "#a8d8ff"];
  const DK = ["#1c1424", "#2e2238", "#453452", "#635070"];

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  // 色は文字列ならベタ塗り、配列なら暗→明の陰影段階
  function pick(c, v) {
    if (typeof c === "string") return c;
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        put(x, y, pick(c, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, pick(c, 0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - ux * t) / r, ny = (y - y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 別レイヤーに描いてから、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = K) {
    const prev = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = ol;
    }
  }
  // すでに塗られた場所にだけ模様を描く
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  // 輪郭を付けない効果（湯気・きらめきなど）
  function fx(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c = "#ffb52e", core = "#fff6c2") {
    if (r < 0) return;
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      for (let k = 0; k < len; k++) {
        const yy = top - k, xx = x + Math.round(2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24));
        if (yy < 3) continue;
        fx(xx, yy, "#ffffff"); fx(xx + 1, yy, "#aebbd6");
      }
    }
  }

  function scene(f, t) {
    const bob = 3 * Math.sin(t), a = 0.11 * Math.sin(t + 1);
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (x, y) => [34 + (x - 34) * ca - (y - 36) * sa, 36 + bob + (x - 34) * sa + (y - 36) * ca];
    const PL = (list) => list.map(q => P(q[0], q[1]));
    const WT = ["#9aa6c6", "#c4cee6", "#e6ecfa", "#ffffff", "#ffffff"];
    const BT = ["#14101c", "#262032", "#3c344a", "#564c66"];
    const tip = 2.5 * Math.sin(t * 2);
    part(() => poly(PL([[28, 42], [40, 42], [42, 53], [34, 50], [26, 53]]), WT));
    part(() => poly(PL([[27, 50], [34, 48], [41, 50], [42, 54], [34, 51], [26, 54]]), BT));
    for (const d of [-1, 1]) {
      const X = (v) => 34 + d * v;
      part(() => {
        poly(PL([[X(5), 32], [X(14), 25], [X(24), 26 + tip * 0.4], [X(31), 36 + tip], [X(25), 35 + tip * 0.6], [X(19), 39], [X(14), 38], [X(6), 44]]), WT);
        clip(() => {
          poly(PL([[X(21), 20], [X(35), 32 + tip], [X(35), 40 + tip], [X(23), 34], [X(22), 29]]), BT);
          const e = PL([[X(6), 39], [X(19), 34], [X(8), 35], [X(18), 30]]);
          line(e[0][0], e[0][1], e[1][0], e[1][1], "#9aa6c6"); line(e[2][0], e[2][1], e[3][0], e[3][1], "#c4cee6");
        });
      });
    }
    const body = P(34, 38), head = P(35, 27);
    part(() => ell(body[0], body[1], 9, 12, WT, a));
    part(() => ell(head[0], head[1], 8.5, 8, WT, a));
    part(() => {
      const b = PL([[37, 29], [42, 31], [46, 34]]);
      path(b, 2.3, 1.4, ["#b84a68", "#e87890", "#ffa8b4", "#ffd0d4"]);
      const h = PL([[46, 34], [46, 36]]);
      path(h, 1.5, 0.8, ["#c8a070", "#f0d0a0"]);
      const m = PL([[39, 30], [45, 33]]);
      line(m[0][0], m[0][1], m[1][0], m[1][1], "#8a2c4a");
    }, "#6a2038");
    for (const d of [31, 39]) {
      const e = P(d, 25.5);
      part(() => { ell(e[0], e[1], 1.8, 2, K); put(e[0] - 1, e[1] - 1, "#ffffff"); });
      line(e[0] - 2, e[1] - 4, e[0] + 2, e[1] - 3, "#8a94b4");
    }
    for (let i = 0; i < 4; i++) {
      const x = 62 - ((f * 2 + i * 27) % 58), y = [9, 58, 14, 62][i];
      for (let k = 0; k < 7; k++) fx(x + k, y + (k > 4 ? 1 : 0), k < 4 ? "#7fb4e8" : "#b8d8f8");
    }
  }

  function color(hex) {
    let v = rgb[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = rgb[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return v;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "#251728";
        if (!c) continue;
        const p = color(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return albatross_16bit;
},
function(){
const rock_ptarmigan_16bit = (() => {
  const S = 76, OX = 4, OY = 3, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const post = [], rgb = {};
  let g = base, clipOn = false;

  const WH = ["#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff"];
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"];
  const OR = ["#8a3a14", "#bd4825", "#f47a24", "#ff9c32", "#ffcf6a"];
  const YE = ["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"];
  const GR = ["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"];
  const BR = ["#3a1c18", "#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"];
  const SK = ["#c9765a", "#eaa07a", "#fcc59b", "#ffdfbd"];
  const BL = ["#1e2a5e", "#2c4a94", "#3d72c8", "#5ea4ea", "#a8d8ff"];
  const DK = ["#1c1424", "#2e2238", "#453452", "#635070"];

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  // 色は文字列ならベタ塗り、配列なら暗→明の陰影段階
  function pick(c, v) {
    if (typeof c === "string") return c;
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        put(x, y, pick(c, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, pick(c, 0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - ux * t) / r, ny = (y - y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 別レイヤーに描いてから、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = K) {
    const prev = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = ol;
    }
  }
  // すでに塗られた場所にだけ模様を描く
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  // 輪郭を付けない効果（湯気・きらめきなど）
  function fx(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c = "#ffb52e", core = "#fff6c2") {
    if (r < 0) return;
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      for (let k = 0; k < len; k++) {
        const yy = top - k, xx = x + Math.round(2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24));
        if (yy < 3) continue;
        fx(xx, yy, "#ffffff"); fx(xx + 1, yy, "#aebbd6");
      }
    }
  }

  function scene(f, t) {
    const SN = ["#8fa8d4", "#b4c8ea", "#d8e6fa", "#f4f9ff", "#ffffff"];
    const PW = ["#a4a8c4", "#cacee2", "#ecedf8", "#ffffff", "#ffffff"];
    const q = f % 24, shk = q < 12 ? (q % 2 ? 1 : -1) : 0, puff = q < 16 ? Math.sin(q / 16 * Math.PI) * 1.8 : 0;
    part(() => { ell(34, 57, 30, 8, SN); ell(18, 54, 12, 6, SN); ell(50, 55, 12, 6, SN); }, "#5c74a8");
    part(() => { for (const a of [3.45, 3.75, 4.05]) seg(17, 40, 17 + Math.cos(a) * 11, 40 + Math.sin(a) * 11, 3, 2.2, DK); });
    part(() => {
      ell(29 + shk, 39 - puff * 0.5, 20 + puff, 16 + puff, PW);
      ell(39 + shk, 38 - puff * 0.5, 13 + puff, 15 + puff, PW);
      clip(() => {
        for (let i = 0; i < 12; i++) { const x = 14 + (i * 11) % 32, y = 34 + (i * 7) % 16; line(x, y, x + 1, y + 1, "#cacee2"); line(x + 1, y + 1, x + 2, y, "#cacee2"); }
      });
    });
    part(() => { ell(24 + shk, 40, 12 + puff * 0.5, 8, PW, 0.25); clip(() => { line(14, 40, 30, 45, "#a4a8c4"); line(16, 44, 28, 48, "#a4a8c4"); }); }, "#8a8eac");
    part(() => ell(43 + shk, 23 - puff, 11 + puff * 0.4, 10.5 + puff * 0.4, PW));
    const ey = Math.round(23 - puff), ex = 46 + shk;
    part(() => { poly([[ex + 6, ey], [ex + 14, ey + 3], [ex + 6, ey + 5]], DK); }, "#14101c");
    line(ex - 4, ey + 1, ex + 6, ey + 2, "#453452"); line(ex - 3, ey + 2, ex + 4, ey + 2, "#453452");
    part(() => { ell(ex, ey, 2.4, 2.5, K); put(ex - 1, ey - 1, "#ffffff"); });
    part(() => { for (let i = 0; i < 4; i++) ell(ex - 3 + i * 2.2, ey - 4.5 - (i === 1 || i === 2 ? 1 : 0), 1.7, 1.8, RD); }, "#8a1020");
    for (const x of [28, 40]) part(() => { ell(x + shk, 54, 5, 3.2, PW); });
    part(() => { ell(22, 58, 9, 3, SN); ell(46, 58.5, 11, 3, SN); }, "#8fa8d4");
    for (let i = 0; i < 12; i++) {
      const p = (f + i * 5) % 24 / 24;
      const d = i % 2 ? 1 : -1;
      const x = 33 + d * (18 + p * 11 + (i % 3) * 2), y = 46 - Math.sin(p * Math.PI) * (10 + i) + p * 8;
      fx(x, y, "#ffffff"); fx(x + 1, y, "#7f9cd0"); fx(x, y + 1, "#7f9cd0"); if (i % 3 === 0) fx(x + 1, y + 1, "#b4c8ea");
    }
    for (let i = 0; i < 5; i++) {
      const y = 4 + (f + i * 19) % 48 * 0.5, x = 9 + i * 12 + Math.round(Math.sin(t * 2 + i) * 2);
      if (x < 30 || x > 56) { fx(x, y, "#8fa8d4"); fx(x + 1, y, "#b4c8ea"); }
    }
    sparkle(10, 55, Math.round(3 * Math.sin(t * 2) - 1), "#5ea4ea", "#ffffff");
  }

  function color(hex) {
    let v = rgb[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = rgb[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return v;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "#251728";
        if (!c) continue;
        const p = color(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return rock_ptarmigan_16bit;
},
function(){
const comb_jelly_16bit = (() => {
  const S = 74, OX = 3, OY = 3, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const post = [], rgb = {};
  let g = base, clipOn = false;

  const WH = ["#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff"];
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"];
  const OR = ["#8a3a14", "#bd4825", "#f47a24", "#ff9c32", "#ffcf6a"];
  const YE = ["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"];
  const GR = ["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"];
  const BR = ["#3a1c18", "#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"];
  const SK = ["#c9765a", "#eaa07a", "#fcc59b", "#ffdfbd"];
  const BL = ["#1e2a5e", "#2c4a94", "#3d72c8", "#5ea4ea", "#a8d8ff"];
  const DK = ["#1c1424", "#2e2238", "#453452", "#635070"];

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  // 色は文字列ならベタ塗り、配列なら暗→明の陰影段階
  function pick(c, v) {
    if (typeof c === "string") return c;
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        put(x, y, pick(c, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, pick(c, 0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - ux * t) / r, ny = (y - y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 別レイヤーに描いてから、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = K) {
    const prev = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = ol;
    }
  }
  // すでに塗られた場所にだけ模様を描く
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  // 輪郭を付けない効果（湯気・きらめきなど）
  function fx(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c = "#ffb52e", core = "#fff6c2") {
    if (r < 0) return;
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      for (let k = 0; k < len; k++) {
        const yy = top - k, xx = x + Math.round(2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24));
        if (yy < 3) continue;
        fx(xx, yy, "#ffffff"); fx(xx + 1, yy, "#aebbd6");
      }
    }
  }

  function scene(f, t) {
    const by = Math.round(2.2 * Math.sin(t));
    const pulse = Math.sin(t * 2) * 1;
    const cy = 30 + by, rx = 19 + pulse, ry = 24 - pulse;
    for (const d of [-1, 1]) {
      const s = Math.sin(t + d) * 4;
      path(bez([34 + d * 7, cy + 18], [34 + d * 20 + s, cy + 28], [34 + d * 17 - s, cy + 32], 12), 1.3, 0.6, "#9cc8f0");
    }
    part(() => ell(34, cy, rx, ry, ["#5f9ccc", "#7cbcdc", "#98d6e8", "#b8ecf2", "#dcfafa"]), "#2c4f8c");
    part(() => ell(34, cy + 3, rx * 0.52, ry * 0.58, ["#8cc0e4", "#b0def0", "#d4f4f8"]), "#6ea8d0");
    part(() => { ell(34, cy + 5, 4, 9, ["#d06a9c", "#f298b8", "#ffc4d4"]); ell(34, cy + 16, 3, 4, ["#f298b8", "#ffd8e0"]); }, "#8a5c94");
    const hue = ["#ff4a6a", "#ff9a28", "#ffe438", "#58e060", "#28d8e8", "#4a80ff", "#b060ff", "#ff60c8"];
    const rows = [-0.92, -0.58, 0.58, 0.92];
    for (let r = 0; r < 4; r++) {
      for (let i = 0; i < 17; i++) {
        const v = -0.88 + i * 0.11;
        const w = Math.sqrt(1 - v * v);
        const x = Math.round(34 + rows[r] * w * (rx - 2)), y = Math.round(cy + v * (ry - 1));
        const k = (i + Math.floor(f / 2) + r * 2) % 8;
        const lit = (i * 2 + f + r * 3) % 12 < 5;
        rect(x - 1, y, lit ? 3 : 2, 1, hue[k]);
        if (lit) put(x, y - 1, "#ffffff");
      }
    }
    path(bez([22, cy - 4], [22, cy - 17], [31, cy - 20], 8), 1.2, 0.8, "#ffffff");
    put(22, cy + 1, "#ffffff"); put(22, cy + 2, "#ffffff");
    part(() => ell(34, cy - ry + 2, 3, 2, ["#7cbcdc", "#dcfafa"]), "#2c4f8c");
    const gl = [[9, 16], [59, 22], [12, 48], [57, 50]];
    for (let i = 0; i < gl.length; i++) sparkle(gl[i][0], gl[i][1], Math.round(3 * Math.sin(t * 2 + i * 1.6) - 0.5), hue[(i * 2 + Math.floor(f / 6)) % 8], "#dcfafa");
  }

  function color(hex) {
    let v = rgb[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = rgb[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return v;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "#2c4f8c";
        if (!c) continue;
        const p = color(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return comb_jelly_16bit;
},
function(){
const orchid_mantis_16bit = (() => {
  const S = 76, OX = 4, OY = 0, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill("");
  const post = [], rgb = {};
  let g = base, clipOn = false;

  const WH = ["#9fa9c4", "#c8d0e2", "#e8edf7", "#ffffff"];
  const RD = ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff6a58"];
  const OR = ["#8a3a14", "#bd4825", "#f47a24", "#ff9c32", "#ffcf6a"];
  const YE = ["#a86a12", "#d8971c", "#ffc531", "#ffe466", "#fff6b0"];
  const GR = ["#184a30", "#23713a", "#3a9a44", "#67c24e", "#b0e56c"];
  const BR = ["#3a1c18", "#5e2e1e", "#8a4a24", "#b46e34", "#d99a52"];
  const SK = ["#c9765a", "#eaa07a", "#fcc59b", "#ffdfbd"];
  const BL = ["#1e2a5e", "#2c4a94", "#3d72c8", "#5ea4ea", "#a8d8ff"];
  const DK = ["#1c1424", "#2e2238", "#453452", "#635070"];

  function put(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    const i = y * S + x;
    if (clipOn && !g[i]) return;
    g[i] = c;
  }
  // 色は文字列ならベタ塗り、配列なら暗→明の陰影段階
  function pick(c, v) {
    if (typeof c === "string") return c;
    const k = Math.floor(v * c.length);
    return c[k < 0 ? 0 : k >= c.length ? c.length - 1 : k];
  }
  function ell(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const nx = (dx * ca + dy * sa) / rx, ny = (dy * ca - dx * sa) / ry, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        put(x, y, pick(c, -0.45 * (nx * ca - ny * sa) - 0.55 * (nx * sa + ny * ca) + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, pick(c, 0.55 - 0.28 * (x - mx) / hw - 0.38 * (y - my) / hh));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let t = ((x - x0) * ux + (y - y0) * uy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = r0 + (r1 - r0) * t, nx = (x - x0 - ux * t) / r, ny = (y - y0 - uy * t) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        put(x, y, pick(c, -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)));
      }
    }
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function bez(a, b, c, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 別レイヤーに描いてから、下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = K) {
    const prev = g, layer = new Array(S * S).fill("");
    g = layer; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) prev[i] = layer[i];
      else if (prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = ol;
    }
  }
  // すでに塗られた場所にだけ模様を描く
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  // 輪郭を付けない効果（湯気・きらめきなど）
  function fx(x, y, c) { post.push([Math.round(x) + OX, Math.round(y) + OY, c]); }
  function sparkle(x, y, r, c = "#ffb52e", core = "#fff6c2") {
    if (r < 0) return;
    fx(x, y, core);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : core;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function steam(x, y, h, f, off) {
    for (let p = 0; p < 2; p++) {
      const q = ((f + off + p * 12) % 24) / 24;
      const top = y - q * h, len = q < 0.7 ? 6 : 3;
      for (let k = 0; k < len; k++) {
        const yy = top - k, xx = x + Math.round(2 * Math.sin((yy + p * 5) * 0.55 + f * TAU / 24));
        if (yy < 3) continue;
        fx(xx, yy, "#ffffff"); fx(xx + 1, yy, "#aebbd6");
      }
    }
  }

  function scene(f, t) {
    const PT = ["#c8507c", "#ec80a4", "#ffaec6", "#ffd8e4", "#fff4f7"];
    const WP = ["#d49ab4", "#f0c4d4", "#fde4ec", "#ffffff", "#ffffff"];
    const sw = Math.round(3 * Math.sin(t));
    part(() => path(bez([34, 62], [30, 58], [34, 52], 6), 2.2, 2.2, GR));
    part(() => ell(46, 60, 9, 3, GR, -0.25));
    const petal = (a, len, w, c) => part(() => {
      const cx = 34 + Math.cos(a) * len * 0.62, cy = 52 + Math.sin(a) * len * 0.34;
      ell(cx, cy, len * 0.58, w, c, Math.atan2(Math.sin(a) * 0.55, Math.cos(a)));
      clip(() => line(34, 52, cx + Math.cos(a) * len * 0.2, cy + Math.sin(a) * len * 0.1, "#ec80a4"));
    }, "#8a2c58");
    for (const a of [3.55, 5.87, 3.14, 0, 2.3, 0.84]) petal(a, 27, 6.5, PT);
    petal(1.57, 20, 5, PT);
    part(() => ell(34, 52, 6, 3.5, YE), "#a86a12");
    const bx = 34 + sw * 0.5, hx = 34 + sw;
    part(() => path(bez([bx, 42], [bx - 14, 40], [15 + sw * 0.3, 27], 10), 5.5, 2, PT));
    for (const d of [-1, 1]) {
      part(() => { path([[bx + d * 3, 41], [bx + d * 13, 37]], 1.6, 1.6, WP); ell(bx + d * 14, 40, 6.5, 3.4, WP, d * 0.75); path([[bx + d * 16, 41], [34 + d * 19, 51]], 1.6, 1, WP); }, "#96406a");
    }
    part(() => { seg(bx - 3, 46, hx, 29, 6, 3.6, WP); clip(() => { line(bx - 4, 45, hx - 2, 32, "#ffaec6"); }); }, "#96406a");
    for (const d of [-1, 1]) {
      part(() => {
        path([[hx + d * 3, 32], [hx + d * 13, 34]], 2.2, 2.6, WP);
        ell(hx + d * 12, 33, 4.5, 5.5, WP, -d * 0.5);
        path([[hx + d * 13, 30], [hx + d * 5, 41], [hx + d * 3, 37]], 2.4, 1, PT);
        for (let k = 0; k < 4; k++) put(hx + d * (10 - k * 1.5), 36 + k * 2, "#8a2c58");
      }, "#96406a");
    }
    for (const d of [-1, 1]) line(hx + d * 3, 15, hx + d * 9 + Math.sin(t * 2 + d) * 2, 5, "#96406a");
    part(() => poly([[hx - 12, 17], [hx - 3, 14], [hx + 3, 14], [hx + 12, 17], [hx + 3, 29], [hx - 3, 29]], WP), "#96406a");
    part(() => poly([[hx - 2, 15], [hx, 8], [hx + 2, 15]], PT), "#96406a");
    for (const d of [-1, 1]) part(() => { ell(hx + d * 8.5, 19, 4.6, 4.4, ["#8a1c50", "#c23c74", "#f06c9c", "#ffa4c0"]); rect(hx + d * 8 - 1, 17, 2, 2, "#ffffff"); put(hx + d * 8 + 1, 20, "#4a0c2c"); }, "#6a1c48");
    put(hx - 1, 25, "#96406a"); put(hx + 1, 25, "#96406a"); line(hx - 1, 27, hx + 1, 27, "#6a1c48");
    sparkle(9, 12, Math.round(3 * Math.sin(t * 2) - 0.6), "#ec80a4", "#ffd8e4");
    sparkle(58, 24, Math.round(3 * Math.sin(t * 2 + 2.6) - 0.6), "#ec80a4", "#ffd8e4");
  }

  function color(hex) {
    let v = rgb[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = rgb[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return v;
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c && ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (y > 0 && base[i - S]) || (y < S - 1 && base[i + S]))) c = "#251728";
        if (!c) continue;
        const p = color(c), o = i * 4;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      const p = color(q[2]), o = (q[1] * S + q[0]) * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill("");
    post.length = 0;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return orchid_mantis_16bit;
}
]);
