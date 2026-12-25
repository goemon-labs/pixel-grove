window.pixelBatch("4491-mono",[
function(){
const guiro_mono = (() => {
  // ギロ　1bit 12fps 60コマ
  const canvas = document.createElement("canvas");
  const S = 156, K = S / 72, TAU = Math.PI * 2;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tone = (x, y, d) => (d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = c; }
  function dot(x, y, c, w = 2) {
    const a = Math.round(x * K - w / 2), b = Math.round(y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(a + i, b + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function shape(x0, y0, x1, y1, test, fill, lw = 2, ink = 1) {
    const xa = Math.max(2, Math.floor(x0 * K) - 1), xb = Math.min(S - 3, Math.ceil(x1 * K) + 1);
    const ya = Math.max(2, Math.floor(y0 * K) - 1), yb = Math.min(S - 3, Math.ceil(y1 * K) + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x / K, y / K)) M[y * S + x] = 1;
    if (lw) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i] || (M[i - 1] && M[i + 1] && M[i - S] && M[i + S])) continue;
      for (let b = -lw; b <= lw; b++) for (let a = -lw; a <= lw; a++)
        if (a * a + b * b <= lw * lw + 1 && !M[i + b * S + a]) px(x + a, y + b, ink);
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      M[i] = 0;
      const d = fn ? fill(x / K, y / K, x, y) : fill;
      if (d !== null) G[i] = tone(x, y, d);
    }
  }
  const inEll = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.03;
  function E(cx, cy, rx, ry, fill, lw, ink) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => inEll(x, y, cx, cy, rx, ry), fill, lw, ink);
  }
  function inPoly(x, y, p) {
    let inside = false;
    x += 0.013; y += 0.021;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function P(p, fill, lw, ink) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    shape(a, b, c, d, (x, y) => inPoly(x, y, p), fill, lw, ink);
  }
  function L(x0, y0, x1, y1, w, fill, lw, ink) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1, h = w / 2;
    shape(Math.min(x0, x1) - h, Math.min(y0, y1) - h, Math.max(x0, x1) + h, Math.max(y0, y1) + h, (x, y) => {
      const u = clamp(((x - x0) * vx + (y - y0) * vy) / len);
      const a = x - x0 - vx * u, b = y - y0 - vy * u;
      return a * a + b * b <= h * h;
    }, fill, lw, ink);
  }
  const ball = (cx, cy, rx, ry, base) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return l > 0.9 ? 0 : clamp(base + (0.4 - l) * 0.6);
  };
  function outer(r = 2) {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= r * r + 1 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !s[Y * S + X]) G[Y * S + X] = 1;
      }
    }
  }

  function paint(t) {
    P([50, 42, 64, 29, 61, 43, 65, 57, 50, 48], 0.6);
    for (const [x, y] of [[62, 33], [60, 43], [62, 52]]) line(52, 45, x - 1, y, 1, 1);
    P([22, 36, 33, 26, 42, 35], 0.6);
    P([28, 54, 34, 63, 40, 55], 0.6);
    E(31, 45, 25, 13, ball(31, 45, 25, 13, 0.55));
    for (let x = 24; x <= 47; x += 4) {
      const h = Math.sqrt(Math.max(0, 1 - ((x - 31) / 25) ** 2));
      const top = 46 - 13 * h;
      line(x, top, x, top + 10, 1, 3);
      line(x + 1.5, top, x + 1.5, top + 10, 2, 2);
    }
    E(15, 41, 4.5, 4.5, 0);
    E(15, 41, 2, 2.4, 1, 0);
    dot(14.2, 40, 2);
    line(7, 48, 14, 50.5, 1, 4);
    E(18.5, 49, 1.8, 1.2, 0.15, 0);
    line(20, 37, 21, 52, 1, 2);
    line(21, 58.4, 40, 56, 2, 1);
    line(14, 36, 24, 33.6, 2, 2);
    const sx = 36 + 11 * Math.sin(TAU * t / 20);
    L(sx - 3, 34, sx + 14, 10, 3.4, 0.1);
    L(sx + 9, 17, sx + 14, 10, 5, 0.7);
    line(sx + 10.6, 14.8, sx + 12.6, 12, 2, 1);
    outer();
    if (Math.abs(Math.cos(TAU * t / 20)) > 0.3) {
      const j = t % 2;
      for (const [a, b, c, d] of [[-8, 30, -12, 27], [-7, 24, -10, 19], [-3, 21, -4, 16]]) L(sx + a - j, b - j, sx + c - j, d - j, 1.3, 1, 0);
      L(sx + 4, 32, sx + 8, 31 - j, 1.3, 1, 0);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(0);
    paint(t);
    for (let i = 0; i < out.length; i++) out[i] = G[i] === 1 ? 0xff1a1010 : G[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return guiro_mono;
},
function(){
const tin_whistle_mono = (() => {
  // ティンホイッスル　1bit 12fps 60コマ
  const canvas = document.createElement("canvas");
  const S = 156, K = S / 72, TAU = Math.PI * 2;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tone = (x, y, d) => (d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = c; }
  function dot(x, y, c, w = 2) {
    const a = Math.round(x * K - w / 2), b = Math.round(y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(a + i, b + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function shape(x0, y0, x1, y1, test, fill, lw = 2, ink = 1) {
    const xa = Math.max(2, Math.floor(x0 * K) - 1), xb = Math.min(S - 3, Math.ceil(x1 * K) + 1);
    const ya = Math.max(2, Math.floor(y0 * K) - 1), yb = Math.min(S - 3, Math.ceil(y1 * K) + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x / K, y / K)) M[y * S + x] = 1;
    if (lw) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i] || (M[i - 1] && M[i + 1] && M[i - S] && M[i + S])) continue;
      for (let b = -lw; b <= lw; b++) for (let a = -lw; a <= lw; a++)
        if (a * a + b * b <= lw * lw + 1 && !M[i + b * S + a]) px(x + a, y + b, ink);
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      M[i] = 0;
      const d = fn ? fill(x / K, y / K, x, y) : fill;
      if (d !== null) G[i] = tone(x, y, d);
    }
  }
  const inEll = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.03;
  function E(cx, cy, rx, ry, fill, lw, ink) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => inEll(x, y, cx, cy, rx, ry), fill, lw, ink);
  }
  function R(x0, y0, w, h, r, fill, lw, ink) {
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return false;
      const dx = Math.max(x0 + r - x, x - (x0 + w - r), 0), dy = Math.max(y0 + r - y, y - (y0 + h - r), 0);
      return dx * dx + dy * dy <= r * r + 0.3;
    }, fill, lw, ink);
  }
  function L(x0, y0, x1, y1, w, fill, lw, ink) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1, h = w / 2;
    shape(Math.min(x0, x1) - h, Math.min(y0, y1) - h, Math.max(x0, x1) + h, Math.max(y0, y1) + h, (x, y) => {
      const u = clamp(((x - x0) * vx + (y - y0) * vy) / len);
      const a = x - x0 - vx * u, b = y - y0 - vy * u;
      return a * a + b * b <= h * h;
    }, fill, lw, ink);
  }
  const ball = (cx, cy, rx, ry, base) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return l > 0.9 ? 0 : clamp(base + (0.4 - l) * 0.6);
  };
  function outer(r = 2) {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= r * r + 1 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !s[Y * S + X]) G[Y * S + X] = 1;
      }
    }
  }

  function paint(t) {
    const at = (u) => [12 + u * 0.64, 61 - u * 0.768];
    const side = (x, y) => (x - 12) * 0.768 + (y - 61) * 0.64;
    const tube = (u0, u1, w, fill) => { const a = at(u0), b = at(u1); L(a[0], a[1], b[0], b[1], w, fill); };
    tube(0, 54, 8.4, (x, y) => { const s = side(x, y); return s < -2.6 ? 0.25 : s < -0.8 ? 0 : s < 1.6 ? 0.25 : 0.65; });
    tube(-1, 1, 9, 0.35);
    tube(52, 64, 9.6, (x, y) => (side(x, y) < -2 ? 0.35 : side(x, y) < 0 ? 0.5 : 0.85));
    tube(64, 68, 6, 0.75);
    const notch = at(52);
    R(notch[0] - 1.6, notch[1] - 1.4, 3.2, 3, 0, 1, 0);
    const hl = at(56), hr = at(61);
    line(hl[0] - 2.2, hl[1] - 1.8, hr[0] - 2.2, hr[1] - 1.8, 2);
    const closed = (Math.floor(t / 5) + 3) % 12;
    const count = closed <= 6 ? closed : 12 - closed;
    for (let i = 0; i < 6; i++) {
      const p = at(40 - i * 6);
      E(p[0], p[1], 1.6, 1.6, 1, 0);
      if (i < count) {
        E(p[0] + 2, p[1] + 1, 3.6, 3, ball(p[0] + 2, p[1] + 1, 3.6, 3, 0.15));
        line(p[0] + 3.4, p[1] + 0.4, p[0] + 4.4, p[1] + 1.8, 1, 1);
      }
    }
    outer();
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 20) % 60) / 60;
      const x = [54, 59, 49][i] + Math.sin(p * TAU * 2 + i) * 2;
      const y = 62 - p * 34;
      E(x, y, 3, 2.4, 0.85, 2);
      dot(x - 1, y - 0.8, 2);
      line(x + 2.8, y, x + 2.8, y - 9, 1, 3);
      line(x + 3, y - 9, x + 6.6, y - 5.8, 1, 4);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(0);
    paint(t);
    for (let i = 0; i < out.length; i++) out[i] = G[i] === 1 ? 0xff1a1010 : G[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tin_whistle_mono;
},
function(){
const handheld_dictionary_mono = (() => {
  // 電子辞書　1bit 12fps 60コマ
  const canvas = document.createElement("canvas");
  const S = 156, K = S / 72, TAU = Math.PI * 2;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const tone = (x, y, d) => (d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = c; }
  function dot(x, y, c, w = 2) {
    const a = Math.round(x * K - w / 2), b = Math.round(y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(a + i, b + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function shape(x0, y0, x1, y1, test, fill, lw = 2, ink = 1) {
    const xa = Math.max(2, Math.floor(x0 * K) - 1), xb = Math.min(S - 3, Math.ceil(x1 * K) + 1);
    const ya = Math.max(2, Math.floor(y0 * K) - 1), yb = Math.min(S - 3, Math.ceil(y1 * K) + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x / K, y / K)) M[y * S + x] = 1;
    if (lw) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i] || (M[i - 1] && M[i + 1] && M[i - S] && M[i + S])) continue;
      for (let b = -lw; b <= lw; b++) for (let a = -lw; a <= lw; a++)
        if (a * a + b * b <= lw * lw + 1 && !M[i + b * S + a]) px(x + a, y + b, ink);
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      M[i] = 0;
      const d = fn ? fill(x / K, y / K, x, y) : fill;
      if (d !== null) G[i] = tone(x, y, d);
    }
  }
  function R(x0, y0, w, h, r, fill, lw, ink) {
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return false;
      const dx = Math.max(x0 + r - x, x - (x0 + w - r), 0), dy = Math.max(y0 + r - y, y - (y0 + h - r), 0);
      return dx * dx + dy * dy <= r * r + 0.3;
    }, fill, lw, ink);
  }
  function inPoly(x, y, p) {
    let inside = false;
    x += 0.013; y += 0.021;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function P(p, fill, lw, ink) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    shape(a, b, c, d, (x, y) => inPoly(x, y, p), fill, lw, ink);
  }
  function outer(r = 2) {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= r * r + 1 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !s[Y * S + X]) G[Y * S + X] = 1;
      }
    }
  }
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    for (let i = -r - 1; i <= r + 1; i++) for (let a = -1; a <= 1; a++) { px(X + i, Y + a, 1); px(X + a, Y + i, 1); }
    for (let i = -r; i <= r; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2);
  }

  function paint(t) {
    const u = (t + 24) % 60;
    const open = u < 4 ? 0 : Math.min(1, (u - 4) / 10);
    const h = open * 31;
    P([10, 40, 62, 40, 66, 59, 6, 59], 0.8);
    R(6, 58, 60, 7, 2, (x, y) => (y < 59.6 ? 0.2 : 0.92));
    P([14, 43, 58, 43, 61, 57, 11, 57], 0.55);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 9 - (r === 2 ? 2 : 0); c++) {
      const x = 16 - r + c * 4.6 + (r === 2 ? 4 : 0), y = 45 + r * 4;
      const hot = u > 18 && (c * 3 + r * 7) % 13 === Math.floor(u / 3) % 13;
      R(x, y, 3, 2.4, 0, hot ? 1 : 0, 1);
    }
    if (open === 0) {
      P([10, 39, 62, 39, 66, 57, 6, 57], (x, y) => (y < 41 ? 0.3 : 0.75));
      R(30, 46, 12, 3, 1, 0, 1);
    } else {
      R(10, 40 - h, 52, h + 1, 3, (x) => (x > 58 ? 0.92 : 0.75));
      if (h > 8) {
        R(14, 43 - h, 44, h - 6, 1, 0, 2);
        if (open === 1) {
          const shown = u < 14 ? 0 : Math.min(6, Math.floor((u - 12) / 2));
          const scroll = u > 26 ? Math.floor((u - 26) / 4) : 0;
          R(14, 12, 44, 4, 0, 0.8, 0);
          line(17, 14, 29, 14, 2, 3);
          for (let i = 0; i < shown; i++) {
            const k = (i + scroll) % 7;
            const y = 19.5 + i * 3;
            R(17, y - 0.9, 3.6, 1.9, 0, 0.55, 0);
            line(23, y, 23 + [27, 19, 30, 15, 24, 29, 11][k], y, 1, 2);
          }
          line(55.5, 17.5, 55.5, 34, 1, 1);
          R(54.4, 17 + (scroll * 2) % 14, 2.4, 4, 0, 1, 0);
        }
      }
      R(12, 39, 48, 3, 1, (x, y) => (y < 40.4 ? 0 : 0.5), 1);
    }
    outer();
    if (u >= 12 && u < 20) { spark(8, 14, 5); spark(65, 24, 3); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(0);
    paint(t);
    for (let i = 0; i < out.length; i++) out[i] = G[i] === 1 ? 0xff1a1010 : G[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return handheld_dictionary_mono;
},
function(){
const film_projector_mono = (() => {
  // 映写機　1bit 12fps 60コマ
  const canvas = document.createElement("canvas");
  const S = 156, K = S / 72, TAU = Math.PI * 2;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tone = (x, y, d) => (d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = c; }
  function dot(x, y, c, w = 2) {
    const a = Math.round(x * K - w / 2), b = Math.round(y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(a + i, b + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function shape(x0, y0, x1, y1, test, fill, lw = 2, ink = 1) {
    const xa = Math.max(2, Math.floor(x0 * K) - 1), xb = Math.min(S - 3, Math.ceil(x1 * K) + 1);
    const ya = Math.max(2, Math.floor(y0 * K) - 1), yb = Math.min(S - 3, Math.ceil(y1 * K) + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x / K, y / K)) M[y * S + x] = 1;
    if (lw) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i] || (M[i - 1] && M[i + 1] && M[i - S] && M[i + S])) continue;
      for (let b = -lw; b <= lw; b++) for (let a = -lw; a <= lw; a++)
        if (a * a + b * b <= lw * lw + 1 && !M[i + b * S + a]) px(x + a, y + b, ink);
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      M[i] = 0;
      const d = fn ? fill(x / K, y / K, x, y) : fill;
      if (d !== null) G[i] = tone(x, y, d);
    }
  }
  const inEll = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.03;
  function E(cx, cy, rx, ry, fill, lw, ink) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => inEll(x, y, cx, cy, rx, ry), fill, lw, ink);
  }
  function R(x0, y0, w, h, r, fill, lw, ink) {
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return false;
      const dx = Math.max(x0 + r - x, x - (x0 + w - r), 0), dy = Math.max(y0 + r - y, y - (y0 + h - r), 0);
      return dx * dx + dy * dy <= r * r + 0.3;
    }, fill, lw, ink);
  }
  function inPoly(x, y, p) {
    let inside = false;
    x += 0.013; y += 0.021;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function P(p, fill, lw, ink) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    shape(a, b, c, d, (x, y) => inPoly(x, y, p), fill, lw, ink);
  }
  function L(x0, y0, x1, y1, w, fill, lw, ink) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1, h = w / 2;
    shape(Math.min(x0, x1) - h, Math.min(y0, y1) - h, Math.max(x0, x1) + h, Math.max(y0, y1) + h, (x, y) => {
      const u = clamp(((x - x0) * vx + (y - y0) * vy) / len);
      const a = x - x0 - vx * u, b = y - y0 - vy * u;
      return a * a + b * b <= h * h;
    }, fill, lw, ink);
  }
  const ball = (cx, cy, rx, ry, base) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return l > 0.9 ? 0 : clamp(base + (0.4 - l) * 0.6);
  };
  function outer(r = 2) {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= r * r + 1 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !s[Y * S + X]) G[Y * S + X] = 1;
      }
    }
  }

  function paint(t) {
    P([18, 53, 24, 53, 19, 65, 12, 65], 0.85);
    P([34, 53, 40, 53, 46, 65, 39, 65], 0.85);
    L(18, 24, 25, 38, 4, 0.85);
    L(39, 22, 34, 38, 4, 0.85);
    const reel = (cx, cy, r) => {
      E(cx, cy, r, r, ball(cx, cy, r, r, 0.15));
      E(cx, cy, r - 2.4, r - 2.4, 0.75, 1);
      for (let k = 0; k < 3; k++) {
        const a = TAU * t / 30 + k * TAU / 3;
        E(cx + Math.cos(a) * r * 0.45, cy + Math.sin(a) * r * 0.45, r * 0.23, r * 0.23, 1, 1, 2);
        const b = a + TAU / 6;
        line(cx, cy, cx + Math.cos(b) * (r - 2), cy + Math.sin(b) * (r - 2), 2, 3);
      }
      E(cx, cy, 2.4, 2.4, 0, 1);
      dot(cx, cy, 1);
    };
    reel(16, 19, 11);
    reel(40, 18, 10);
    R(10, 34, 35, 21, 4, (x, y) => (y < 36 ? 0.3 : x > 41 ? 1 : 0.85));
    R(14, 39, 16, 11, 2, 0.6, 1, 2);
    for (let y = 41.6; y < 49; y += 2.8) line(16, y, 28, y, 1, 2);
    E(37, 45, 4, 4, 0, 1);
    const a = TAU * t / 15;
    line(37, 45, 37 + Math.cos(a) * 3, 45 + Math.sin(a) * 3, 1);
    R(32, 37, 3, 2.4, 0, t % 10 < 5 ? 0 : 0.6, 1);
    R(45, 39, 7, 12, 1, (x, y) => (y < 42 ? 0 : y < 47 ? 0.25 : 0.6));
    R(51, 37, 6, 16, 2, (x, y) => (y > 40 && y < 42 ? 0.2 : 0.9));
    E(56, 45, 2.6, 6.5, (x, y) => (y < 43 ? 0 : 0.3), 2);
    outer();
    const flick = [0, 1, 0, 2, 1, 0][t % 6];
    const half = (x) => 5 + (x - 59) * (1.35 + flick * 0.18);
    shape(59.6, 30, 67, 60, (x, y) => x >= 59.6 && x <= 67 && Math.abs(y - 45) <= half(x), (x, y, i, j) => {
      const d = Math.abs(y - 45) / half(x);
      if (d < 0.3) return flick === 2 && (i + j) % 4 === 0 ? 1 : 0;
      if (d < 0.68) return (i + j + t * 2) % 6 === 0 ? 1 : 0;
      return (i + 2 * j + t * 3) % 5 < 2 ? 1 : 0;
    }, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(0);
    paint(t);
    for (let i = 0; i < out.length; i++) out[i] = G[i] === 1 ? 0xff1a1010 : G[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return film_projector_mono;
},
function(){
const meteoric_iron_mono = (() => {
  // 隕鉄　1bit 12fps 60コマ
  const canvas = document.createElement("canvas");
  const S = 156, K = S / 72, TAU = Math.PI * 2;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tone = (x, y, d) => (d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = c; }
  function dot(x, y, c, w = 2) {
    const a = Math.round(x * K - w / 2), b = Math.round(y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(a + i, b + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function shape(x0, y0, x1, y1, test, fill, lw = 2, ink = 1) {
    const xa = Math.max(2, Math.floor(x0 * K) - 1), xb = Math.min(S - 3, Math.ceil(x1 * K) + 1);
    const ya = Math.max(2, Math.floor(y0 * K) - 1), yb = Math.min(S - 3, Math.ceil(y1 * K) + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x / K, y / K)) M[y * S + x] = 1;
    if (lw) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i] || (M[i - 1] && M[i + 1] && M[i - S] && M[i + S])) continue;
      for (let b = -lw; b <= lw; b++) for (let a = -lw; a <= lw; a++)
        if (a * a + b * b <= lw * lw + 1 && !M[i + b * S + a]) px(x + a, y + b, ink);
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      M[i] = 0;
      const d = fn ? fill(x / K, y / K, x, y) : fill;
      if (d !== null) G[i] = tone(x, y, d);
    }
  }
  const inEll = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.03;
  function E(cx, cy, rx, ry, fill, lw, ink) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => inEll(x, y, cx, cy, rx, ry), fill, lw, ink);
  }
  function inPoly(x, y, p) {
    let inside = false;
    x += 0.013; y += 0.021;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function P(p, fill, lw, ink) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    shape(a, b, c, d, (x, y) => inPoly(x, y, p), fill, lw, ink);
  }
  function L(x0, y0, x1, y1, w, fill, lw, ink) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1, h = w / 2;
    shape(Math.min(x0, x1) - h, Math.min(y0, y1) - h, Math.max(x0, x1) + h, Math.max(y0, y1) + h, (x, y) => {
      const u = clamp(((x - x0) * vx + (y - y0) * vy) / len);
      const a = x - x0 - vx * u, b = y - y0 - vy * u;
      return a * a + b * b <= h * h;
    }, fill, lw, ink);
  }
  const ball = (cx, cy, rx, ry, base) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return l > 0.9 ? 0 : clamp(base + (0.4 - l) * 0.6);
  };
  function outer(r = 2) {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= r * r + 1 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !s[Y * S + X]) G[Y * S + X] = 1;
      }
    }
  }
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    for (let i = -r - 1; i <= r + 1; i++) for (let a = -1; a <= 1; a++) { px(X + i, Y + a, 1); px(X + a, Y + i, 1); }
    for (let i = -r; i <= r; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2);
  }

  function paint(t) {
    P([8, 45, 10, 29, 19, 16, 33, 9, 45, 13, 57, 17, 65, 32, 63, 49, 53, 61, 37, 65, 20, 60], ball(36, 37, 31, 30, 0.75), 2);
    for (const [x, y, r] of [[18, 25, 3], [30, 15, 2.5], [14, 40, 2.5], [22, 52, 3], [44, 17, 2], [58, 29, 2], [34, 60, 2], [15, 32, 1.5]]) {
      E(x, y, r, r * 0.8, 1, 1);
      line(x - r + 1, y + r * 0.8 + 0.6, x + r - 1, y + r * 0.8 + 0.6, 2, 1);
    }
    const sweep = -20 + (t % 30) * 3.2;
    P([27, 24, 45, 20, 58, 31, 57, 47, 46, 56, 29, 52, 22, 38], (x, y, i, j) => {
      const d = x - y * 0.5 - sweep + 8;
      const a = (i + j + 400) % 17, b = (i * 2 - j + 400) % 23, c = (j * 2 - i + 402) % 37;
      if (d >= 0 && d < 9) return d > 2 && d < 6 ? 0 : a < 2 ? 0.5 : 0;
      if (a < 2 || c < 2) return 1;
      if (b < 2) return 0;
      return b < 5 ? 0.75 : 0.35;
    }, 3, 2);
    const heat = 0.5 + 0.5 * Math.sin(TAU * t / 30);
    for (let y = 95; y < S - 2; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (!G[i]) continue;
      for (let k = 2; k <= 3 + Math.round(heat * 4); k++) {
        if (y + k < S && !G[i + k * S]) { if (k < 4 || (x + y) % 2 === 0) G[i] = 2; break; }
      }
    }
    outer();
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 15) % 30) / 30;
      const x = [8, 64, 57, 14][i] + Math.sin(p * TAU) * 1.5;
      const y = [24, 24, 13, 14][i] - p * 7;
      if (p < 0.75) L(x, y, x + 1, y - 2.4, p < 0.4 ? 1.6 : 1.1, 0, 1);
    }
    if (t % 30 > 8 && t % 30 < 22) spark(49, 26, t % 30 > 11 && t % 30 < 19 ? 6 : 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(0);
    paint(t);
    for (let i = 0; i < out.length; i++) out[i] = G[i] === 1 ? 0xff1a1010 : G[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return meteoric_iron_mono;
},
function(){
const indigo_dye_ball_mono = (() => {
  // 藍玉　1bit 12fps 60コマ
  const canvas = document.createElement("canvas");
  const S = 156, K = S / 72, TAU = Math.PI * 2;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rnd = (n) => { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); };
  const tone = (x, y, d) => (d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = c; }
  function dot(x, y, c, w = 2) {
    const a = Math.round(x * K - w / 2), b = Math.round(y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(a + i, b + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function shape(x0, y0, x1, y1, test, fill, lw = 2, ink = 1) {
    const xa = Math.max(2, Math.floor(x0 * K) - 1), xb = Math.min(S - 3, Math.ceil(x1 * K) + 1);
    const ya = Math.max(2, Math.floor(y0 * K) - 1), yb = Math.min(S - 3, Math.ceil(y1 * K) + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x / K, y / K)) M[y * S + x] = 1;
    if (lw) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i] || (M[i - 1] && M[i + 1] && M[i - S] && M[i + S])) continue;
      for (let b = -lw; b <= lw; b++) for (let a = -lw; a <= lw; a++)
        if (a * a + b * b <= lw * lw + 1 && !M[i + b * S + a]) px(x + a, y + b, ink);
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      M[i] = 0;
      const d = fn ? fill(x / K, y / K, x, y) : fill;
      if (d !== null) G[i] = tone(x, y, d);
    }
  }
  const inEll = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.03;
  function E(cx, cy, rx, ry, fill, lw, ink) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => inEll(x, y, cx, cy, rx, ry), fill, lw, ink);
  }
  function R(x0, y0, w, h, r, fill, lw, ink) {
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return false;
      const dx = Math.max(x0 + r - x, x - (x0 + w - r), 0), dy = Math.max(y0 + r - y, y - (y0 + h - r), 0);
      return dx * dx + dy * dy <= r * r + 0.3;
    }, fill, lw, ink);
  }
  function inPoly(x, y, p) {
    let inside = false;
    x += 0.013; y += 0.021;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function P(p, fill, lw, ink) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    shape(a, b, c, d, (x, y) => inPoly(x, y, p), fill, lw, ink);
  }
  const ball = (cx, cy, rx, ry, base) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return l > 0.9 ? 0 : clamp(base + (0.4 - l) * 0.6);
  };
  const cyl = (x0, w, base) => (x) => {
    const u = (x - x0) / w;
    return clamp(u < 0.14 ? base : u < 0.3 ? base - 0.45 : u < 0.66 ? base : base + 0.3);
  };
  function outer(r = 2) {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= r * r + 1 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !s[Y * S + X]) G[Y * S + X] = 1;
      }
    }
  }

  function paint(t) {
    P([27, 49, 63, 49, 58, 61, 52, 64, 39, 64, 32, 61], cyl(27, 36, 0.5));
    E(45, 49, 18, 7, 0.25);
    E(45, 49, 15, 5, 0.95);
    const r = (t % 20) / 20;
    for (const k of [r, (r + 0.5) % 1]) {
      for (let a = 0; a < 90; a++) {
        if (k >= 0.5 && a % 3 === 0) continue;
        dot(45 + Math.cos(a / 90 * TAU) * (6 + k * 8), 49 + Math.sin(a / 90 * TAU) * (1.6 + k * 3), 2, 1);
      }
    }
    const level = t < 45 ? 46 - t * 0.62 : 18 + (t - 45) * 1.9;
    const sway = Math.sin(TAU * t / 30);
    [-2, -1, 0, 1, 2].forEach((o, i) => {
      const mid = (y) => {
        const q = (y - 15) / 34;
        return 45 + o * (3 + 3.2 * Math.sin(Math.PI * q * 0.9)) + sway * q * (1 - q) * 5;
      };
      shape(30, 15, 62, 49.5, (x, y) => y >= 15 && y <= 49 && Math.abs(x - mid(y)) <= 1.25, (x, y) => {
        const twist = ((Math.floor((x - mid(y) + y) * K) + i * 3) % 6 + 6) % 6;
        const dyed = y >= level + Math.sin(x) * 1.5;
        if (dyed) return twist === 0 ? 0.2 : 0.85;
        if (y >= level - 4) return 0.4;
        return twist < 2 ? 0.35 : 0;
      }, 2);
    });
    R(29, 13, 36, 5, 2, (x, y) => (y < 14.6 ? 0.2 : 0.65));
    for (let o = -2; o <= 2; o++) { R(44 + o * 3, 12, 2, 6, 0, 0, 1); line(44.4 + o * 3, 17, 45.6 + o * 3, 17, 1, 1); }
    [[17, 40, 8], [25, 53, 9], [13, 55, 7]].forEach(([x, y, rad], i) => {
      shape(x - rad - 2, y - rad - 2, x + rad + 2, y + rad + 2, (a, b) => {
        const g = Math.atan2(b - y, a - x);
        return Math.hypot(a - x, b - y) <= rad + Math.sin(g * 5 + i * 2) * 0.9 + Math.sin(g * 3 + i) * 0.6;
      }, ball(x, y, rad + 1, rad + 1, 0.8), 2);
      for (let k = 0; k < 7; k++) {
        const g = rnd(i * 20 + k) * TAU, d = rnd(i * 33 + k) * (rad - 2);
        const bx = x + Math.cos(g) * d, by = y + Math.sin(g) * d;
        line(bx, by, bx + 1, by, 1, 2);
        line(bx, by + 0.9, bx + 1, by + 0.9, 2, 1);
      }
      line(x - rad * 0.6, y - rad * 0.2, x - rad * 0.2, y - rad * 0.62, 2, 2);
    });
    outer();
    const p = (t % 15) / 15;
    if (p < 0.8) E(37, 40 + p * 10, 1, 1.6, 1, 1, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(0);
    paint(t);
    for (let i = 0; i < out.length; i++) out[i] = G[i] === 1 ? 0xff1a1010 : G[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return indigo_dye_ball_mono;
},
function(){
const day_night_cycle_dial_mono = (() => {
  // 昼夜サイクル時計　1bit 12fps 60コマ
  const canvas = document.createElement("canvas");
  const S = 156, K = S / 72, TAU = Math.PI * 2;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tone = (x, y, d) => (d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = c; }
  function dot(x, y, c, w = 2) {
    const a = Math.round(x * K - w / 2), b = Math.round(y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(a + i, b + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function shape(x0, y0, x1, y1, test, fill, lw = 2, ink = 1) {
    const xa = Math.max(2, Math.floor(x0 * K) - 1), xb = Math.min(S - 3, Math.ceil(x1 * K) + 1);
    const ya = Math.max(2, Math.floor(y0 * K) - 1), yb = Math.min(S - 3, Math.ceil(y1 * K) + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x / K, y / K)) M[y * S + x] = 1;
    if (lw) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i] || (M[i - 1] && M[i + 1] && M[i - S] && M[i + S])) continue;
      for (let b = -lw; b <= lw; b++) for (let a = -lw; a <= lw; a++)
        if (a * a + b * b <= lw * lw + 1 && !M[i + b * S + a]) px(x + a, y + b, ink);
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      M[i] = 0;
      const d = fn ? fill(x / K, y / K, x, y) : fill;
      if (d !== null) G[i] = tone(x, y, d);
    }
  }
  const inEll = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.03;
  function E(cx, cy, rx, ry, fill, lw, ink) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => inEll(x, y, cx, cy, rx, ry), fill, lw, ink);
  }
  function inPoly(x, y, p) {
    let inside = false;
    x += 0.013; y += 0.021;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function P(p, fill, lw, ink) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    shape(a, b, c, d, (x, y) => inPoly(x, y, p), fill, lw, ink);
  }
  const ball = (cx, cy, rx, ry, base) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return l > 0.9 ? 0 : clamp(base + (0.4 - l) * 0.6);
  };
  function outer(r = 2) {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= r * r + 1 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !s[Y * S + X]) G[Y * S + X] = 1;
      }
    }
  }

  function paint(t) {
    const cx = 36, cy = 39, rot = TAU * t / 60;
    E(cx, cy, 27, 27, ball(cx, cy, 27, 27, 0.35));
    const nx = -Math.sin(rot), ny = Math.cos(rot);
    E(cx, cy, 22.5, 22.5, (x, y) => {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), side = dx * nx + dy * ny;
      if (Math.abs(side) < 0.5) return 1;
      if (side < 0) return d > 19.5 ? 0.3 : side > -3 ? 0.3 : side > -7 ? 0.12 : 0;
      return side < 1.4 ? 0 : side < 4 ? 0.7 : d > 19.5 ? 1 : 0.9;
    }, 3);
    const at = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    const sun = at(rot - Math.PI / 2, 12);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + rot;
      line(sun[0] + Math.cos(a) * 7.2, sun[1] + Math.sin(a) * 7.2, sun[0] + Math.cos(a) * 9.4, sun[1] + Math.sin(a) * 9.4, 1, 3);
    }
    E(sun[0], sun[1], 5.4, 5.4, ball(sun[0], sun[1], 5.4, 5.4, 0.1), 3);
    const moon = at(rot + Math.PI / 2, 12);
    shape(moon[0] - 7, moon[1] - 7, moon[0] + 7, moon[1] + 7,
      (x, y) => inEll(x, y, moon[0], moon[1], 6.2, 6.2) && !inEll(x, y, moon[0] + 3, moon[1] - 2, 5, 5), 0, 1);
    for (const [a, r] of [[0.9, 16], [2.3, 17], [1.1, 5], [2.0, 5], [0.45, 11], [2.7, 10]]) {
      const p = at(rot + a, r);
      dot(p[0], p[1], 2);
      if ((t + r) % 12 < 6) { line(p[0] - 1, p[1], p[0] + 1, p[1], 2, 1); line(p[0], p[1] - 1, p[0], p[1] + 1, 2, 1); }
    }
    for (let k = 0; k < 12; k++) {
      const p = at(k * TAU / 12, 24.8);
      E(p[0], p[1], k % 3 === 0 ? 1.4 : 0.9, k % 3 === 0 ? 1.4 : 0.9, k % 3 === 0 ? 0 : 1, 1);
    }
    E(cx, cy, 3, 3, ball(cx, cy, 3, 3, 0.3));
    P([29, 7, 43, 7, 36, 21], (x, y) => (x + (y - 7) * 0.5 > 39 ? 0.9 : 0.65), 3);
    line(31.6, 8.4, 35, 15, 2, 1);
    E(36, 9, 3, 3, ball(36, 9, 3, 3, 0.15));
    outer();
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(0);
    paint(t);
    for (let i = 0; i < out.length; i++) out[i] = G[i] === 1 ? 0xff1a1010 : G[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return day_night_cycle_dial_mono;
},
function(){
const spatial_rift_mono = (() => {
  // 空間の裂け目　1bit 12fps 60コマ
  const canvas = document.createElement("canvas");
  const S = 156, K = S / 72, TAU = Math.PI * 2;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const rnd = (n) => { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); };
  const tone = (x, y, d) => (d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = c; }
  function dot(x, y, c, w = 2) {
    const a = Math.round(x * K - w / 2), b = Math.round(y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(a + i, b + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function shape(x0, y0, x1, y1, test, fill, lw = 2, ink = 1) {
    const xa = Math.max(2, Math.floor(x0 * K) - 1), xb = Math.min(S - 3, Math.ceil(x1 * K) + 1);
    const ya = Math.max(2, Math.floor(y0 * K) - 1), yb = Math.min(S - 3, Math.ceil(y1 * K) + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x / K, y / K)) M[y * S + x] = 1;
    if (lw) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i] || (M[i - 1] && M[i + 1] && M[i - S] && M[i + S])) continue;
      for (let b = -lw; b <= lw; b++) for (let a = -lw; a <= lw; a++)
        if (a * a + b * b <= lw * lw + 1 && !M[i + b * S + a]) px(x + a, y + b, ink);
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      M[i] = 0;
      const d = fn ? fill(x / K, y / K, x, y) : fill;
      if (d !== null) G[i] = tone(x, y, d);
    }
  }
  function inPoly(x, y, p) {
    let inside = false;
    x += 0.013; y += 0.021;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function P(p, fill, lw, ink) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    shape(a, b, c, d, (x, y) => inPoly(x, y, p), fill, lw, ink);
  }
  function outer(r = 2) {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= r * r + 1 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !s[Y * S + X]) G[Y * S + X] = 1;
      }
    }
  }

  function paint(t) {
    const pulse = 0.5 - 0.5 * Math.cos(TAU * t / 30);
    const w = 6 + pulse * 8;
    const right = [[36, 8, 0], [39, 16, 0.55], [37, 21, 0.45], [42, 30, 1], [38, 37, 0.8], [41, 46, 0.85], [36, 55, 0.4], [37, 64, 0]];
    const left = [[33, 14, 0.4], [35, 22, 0.75], [30, 31, 0.9], [34, 38, 0.8], [31, 47, 0.75], [35, 55, 0.4]];
    const poly = (k) => {
      const p = [];
      for (const [x, y, q] of right) p.push(x + q * (w + k) - 1, y);
      for (let i = left.length - 1; i >= 0; i--) p.push(left[i][0] - left[i][2] * (w + k) + 1, left[i][1]);
      return p;
    };
    const core = poly(0);
    // 縁の光: 黒い外周の内側に白い帯を全周へ重ねる
    for (const [c, lw] of [[1, 13], [2, 9]]) {
      for (let i = 0, j = core.length - 2; i < core.length; j = i, i += 2) line(core[j], core[j + 1], core[i], core[i + 1], c, lw);
    }
    P(core, (x, y) => {
      const v = Math.sin(x * 0.21 + y * 0.13 + TAU * t / 60) + Math.sin(y * 0.19 - x * 0.08);
      return v > 1.2 ? 0.75 : v > 0.7 ? 0.9 : 1;
    }, 2);
    for (let i = 0; i < 24; i++) {
      const x = 24 + rnd(i) * 24, y = 12 + rnd(i + 40) * 46;
      if (!inPoly(x, y, core) || !inPoly(x - 1.5, y, core) || !inPoly(x + 1.5, y, core)) continue;
      const on = (t + i * 7) % 20 < 10;
      dot(x, y, 2, on ? 2 : 1);
      if (i % 3 === 0 && on) { line(x - 1.4, y, x + 1.4, y, 2, 1); line(x, y - 1.4, x, y + 1.4, 2, 1); }
    }
    outer();
    for (let i = 0; i < 9; i++) {
      const side = i % 2 ? 1 : -1;
      const p = ((t + i * 3) % 30) / 30;
      const x = 36 + side * (11 + pulse * 7 + rnd(i) * 6 + p * 4);
      const y = 10 + rnd(i + 3) * 50 - p * 3;
      const r = 1.6 + rnd(i + 8) * 2;
      P([x - r, y, x + 1, y - r, x + r, y + 1, x - 1, y + r], (a, b) => (a + b < x + y ? 0.2 : 0.75), 2);
    }
    if (t % 10 < 5) {
      const k = Math.floor(t / 5);
      for (const side of [-1, 1]) {
        let x = 36 + side * (w + 5), y = 16 + rnd(k + side + 3) * 36;
        for (let i = 0; i < 3; i++) {
          const nx = x + side * 3.2, ny = y + (i % 2 ? -5 : 4);
          line(x, y, nx, ny, 1, 4);
          if (i < 2) line(x, y, nx, ny, 2, 1);
          x = nx; y = ny;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(0);
    paint(t);
    for (let i = 0; i < out.length; i++) out[i] = G[i] === 1 ? 0xff1a1010 : G[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spatial_rift_mono;
},
function(){
const hagoromo_robe_mono = (() => {
  // 天女の羽衣　1bit 12fps 60コマ
  const canvas = document.createElement("canvas");
  const S = 156, K = S / 72, TAU = Math.PI * 2;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const tone = (x, y, d) => (d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = c; }
  function shape(x0, y0, x1, y1, test, fill, lw = 2, ink = 1) {
    const xa = Math.max(2, Math.floor(x0 * K) - 1), xb = Math.min(S - 3, Math.ceil(x1 * K) + 1);
    const ya = Math.max(2, Math.floor(y0 * K) - 1), yb = Math.min(S - 3, Math.ceil(y1 * K) + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x / K, y / K)) M[y * S + x] = 1;
    if (lw) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i] || (M[i - 1] && M[i + 1] && M[i - S] && M[i + S])) continue;
      for (let b = -lw; b <= lw; b++) for (let a = -lw; a <= lw; a++)
        if (a * a + b * b <= lw * lw + 1 && !M[i + b * S + a]) px(x + a, y + b, ink);
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      M[i] = 0;
      const d = fn ? fill(x / K, y / K, x, y) : fill;
      if (d !== null) G[i] = tone(x, y, d);
    }
  }
  function outer(r = 2) {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= r * r + 1 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !s[Y * S + X]) G[Y * S + X] = 1;
      }
    }
  }
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    for (let i = -r - 1; i <= r + 1; i++) for (let a = -1; a <= 1; a++) { px(X + i, Y + a, 1); px(X + a, Y + i, 1); }
    for (let i = -r; i <= r; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2);
  }

  function paint(t) {
    const ph = TAU * t / 30;
    const base = [[8, 57], [17, 60], [20, 48], [13, 32], [22, 17], [36, 12], [50, 17], [59, 32], [52, 48], [55, 58], [64, 54]];
    const pos = (q) => {
      const n = base.length - 1;
      const i = Math.min(n - 1, Math.floor(q * n)), f = q * n - i;
      const p0 = base[Math.max(0, i - 1)], p1 = base[i], p2 = base[i + 1], p3 = base[Math.min(n, i + 2)];
      const cr = (a, b, c, d) => 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
      const end = Math.pow(Math.abs(q - 0.5) * 2, 1.6);
      return [36 + (cr(p0[0], p1[0], p2[0], p3[0]) - 36) * 0.97 + Math.sin(q * 13 - ph) * end * 1.6,
        cr(p0[1], p1[1], p2[1], p3[1]) + Math.sin(q * 9 - ph + 1) * (0.8 + end * 1.6)];
    };
    // 帯を曲線に沿って塗り、濃淡は別バッファに記録する
    const D = new Float32Array(S * S).fill(-1);
    for (let k = 0; k <= 320; k++) {
      const q = k / 320;
      const a = pos(q), b = pos(Math.min(1, q + 0.004)), c = pos(Math.max(0, q - 0.004));
      const len = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1;
      const nx = -(b[1] - c[1]) / len, ny = (b[0] - c[0]) / len;
      const tw = Math.cos(q * 14 - ph);
      const half = (1.5 + 3.7 * Math.sin(Math.PI * (0.08 + q * 0.84))) * (0.4 + 0.6 * Math.abs(tw));
      for (let o = -half; o <= half; o += 0.35) {
        const x = Math.round((a[0] + nx * o) * K), y = Math.round((a[1] + ny * o) * K);
        if (x < 4 || y < 4 || x > S - 5 || y > S - 5) continue;
        const v = (o / half + 1) / 2;
        const band = Math.floor(((q * 3 + v * 0.8 - t / 30) % 1 + 1) % 1 * 5);
        const edge = tw < 0 ? v < 0.2 : v > 0.8;
        const d = edge ? 0.55 : [0, 0.2, 0, 0.35, 0.08][band] + (tw < -0.3 ? 0.15 : 0);
        D[y * S + x] = d;
        if (x < S - 5) D[y * S + x + 1] = d;
      }
    }
    shape(2, 2, 70, 70, (x, y) => D[Math.round(y * K) * S + Math.round(x * K)] >= 0,
      (x, y, i, j) => D[j * S + i], 3);
    outer(1);
    for (let i = 0; i < 10; i++) {
      const p = ((t + i * 6) % 30) / 30;
      const x = [28, 45, 37, 14, 61, 33, 41, 24, 50, 18][i] + Math.sin(p * TAU + i) * 1.5;
      const y = [26, 29, 45, 58, 20, 55, 62, 38, 57, 8][i] + p * 6;
      if (p < 0.7) spark(x, Math.min(65, y), p > 0.2 && p < 0.45 ? 4 : 2);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(0);
    paint(t);
    for (let i = 0; i < out.length; i++) out[i] = G[i] === 1 ? 0xff1a1010 : G[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hagoromo_robe_mono;
},
function(){
const tea_canister_chazutsu_mono = (() => {
  // 茶筒　1bit 12fps 60コマ
  const canvas = document.createElement("canvas");
  const S = 156, K = S / 72, TAU = Math.PI * 2;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const G = new Uint8Array(S * S), M = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rnd = (n) => { const v = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); };
  const tone = (x, y, d) => (d * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2);
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = c; }
  function dot(x, y, c, w = 2) {
    const a = Math.round(x * K - w / 2), b = Math.round(y * K - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) px(a + i, b + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w);
  }
  function shape(x0, y0, x1, y1, test, fill, lw = 2, ink = 1) {
    const xa = Math.max(2, Math.floor(x0 * K) - 1), xb = Math.min(S - 3, Math.ceil(x1 * K) + 1);
    const ya = Math.max(2, Math.floor(y0 * K) - 1), yb = Math.min(S - 3, Math.ceil(y1 * K) + 1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x / K, y / K)) M[y * S + x] = 1;
    if (lw) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i] || (M[i - 1] && M[i + 1] && M[i - S] && M[i + S])) continue;
      for (let b = -lw; b <= lw; b++) for (let a = -lw; a <= lw; a++)
        if (a * a + b * b <= lw * lw + 1 && !M[i + b * S + a]) px(x + a, y + b, ink);
    }
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      M[i] = 0;
      const d = fn ? fill(x / K, y / K, x, y) : fill;
      if (d !== null) G[i] = tone(x, y, d);
    }
  }
  const inEll = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.03;
  function E(cx, cy, rx, ry, fill, lw, ink) {
    shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => inEll(x, y, cx, cy, rx, ry), fill, lw, ink);
  }
  function R(x0, y0, w, h, r, fill, lw, ink) {
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return false;
      const dx = Math.max(x0 + r - x, x - (x0 + w - r), 0), dy = Math.max(y0 + r - y, y - (y0 + h - r), 0);
      return dx * dx + dy * dy <= r * r + 0.3;
    }, fill, lw, ink);
  }
  function inPoly(x, y, p) {
    let inside = false;
    x += 0.013; y += 0.021;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function P(p, fill, lw, ink) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    shape(a, b, c, d, (x, y) => inPoly(x, y, p), fill, lw, ink);
  }
  function L(x0, y0, x1, y1, w, fill, lw, ink) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1, h = w / 2;
    shape(Math.min(x0, x1) - h, Math.min(y0, y1) - h, Math.max(x0, x1) + h, Math.max(y0, y1) + h, (x, y) => {
      const u = clamp(((x - x0) * vx + (y - y0) * vy) / len);
      const a = x - x0 - vx * u, b = y - y0 - vy * u;
      return a * a + b * b <= h * h;
    }, fill, lw, ink);
  }
  const ball = (cx, cy, rx, ry, base) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const l = -0.5 * nx - 0.62 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return l > 0.9 ? 0 : clamp(base + (0.4 - l) * 0.6);
  };
  const cyl = (x0, w, base) => (x) => {
    const u = (x - x0) / w;
    return clamp(u < 0.14 ? base : u < 0.3 ? base - 0.45 : u < 0.66 ? base : base + 0.3);
  };
  function outer(r = 2) {
    const s = G.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= r * r + 1 && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !s[Y * S + X]) G[Y * S + X] = 1;
      }
    }
  }
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    for (let i = -r - 1; i <= r + 1; i++) for (let a = -1; a <= 1; a++) { px(X + i, Y + a, 1); px(X + a, Y + i, 1); }
    for (let i = -r; i <= r; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2);
  }

  function paint(t) {
    const u = (t + 6) % 60;
    const down = u < 40 ? clamp((u - 14) / 20) : 1 - clamp((u - 46) / 12);
    const curve = (x) => Math.sqrt(Math.max(0, 1 - ((x - 26) / 17) ** 2));
    shape(9, 30, 43, 65, (x, y) => x >= 9 && x <= 43 && y >= 30 && y <= 59 + 5 * curve(x), cyl(9, 34, 0.7));
    for (let i = 0; i < 26; i++) {
      const x = 11 + rnd(i) * 28, y = 37 + rnd(i + 11) * 23;
      line(x, y, x + 2 + (i % 3), y, i % 2 ? 1 : 2, 1);
    }
    for (const y of [33, 60]) shape(9, y - 1, 43, y + 6, (x, b) => x >= 9 && x <= 43 && b >= y + 3 * curve(x) && b <= y + 3 * curve(x) + 1.8,
      (x) => (x < 12 ? 0.5 : x < 25 ? 0 : x < 34 ? 0.25 : 0.6), 1);
    E(26, 30, 17, 5, cyl(9, 34, 0.2));
    E(26, 30, 14, 3.5, 0.9, 1);
    for (let i = 0; i < 30; i++) {
      const x = 16 + rnd(i + 5) * 19, y = 28.6 + rnd(i + 25) * 3.4;
      line(x, y, x + 1.4, y - 0.5, i % 3 ? 2 : 1, 1);
    }
    const ly = 10 + down * 19;
    if (down < 0.95) shape(12, ly, 40, ly + 8, (x, y) => {
      const h = Math.sqrt(Math.max(0, 1 - ((x - 26) / 14) ** 2));
      return Math.abs(x - 26) <= 14 && y >= ly && y <= ly + 4 + 3 * h;
    }, cyl(12, 28, 0.45));
    E(26, ly + 1, 14, 3.5, (x, y) => (inEll(x, y, 26, ly + 1, 10, 2.2) && !inEll(x, y, 26, ly + 1.6, 10, 2.2) ? 1 : x > 34 ? 0.3 : 0));
    R(21.5, ly - 3, 9, 4, 2, (x) => (x > 27.5 ? 0.6 : x < 24 ? 0 : 0.3));
    P([58, 36, 63, 35, 60, 55, 54, 55], (x, y) => (x + (y - 45) * 0.28 > 60.4 ? 0.45 : 0.15));
    line(58, 44, 62, 44, 1, 3);
    E(54, 58, 10, 7, ball(54, 58, 10, 7, 0.3));
    E(54, 56, 7.5, 4, 0.9, 1);
    for (let i = 0; i < 20; i++) {
      const a = rnd(i) * TAU, d = Math.sqrt(rnd(i + 60));
      const x = 53 + Math.cos(a) * d * 6, y = 55.5 + Math.sin(a) * d * 2.8;
      line(x, y, x + 1.8, y - 1, 2, i % 3 ? 1 : 2);
    }
    outer();
    if (down > 0.98) { L(4.6, 27, 8, 29, 1.2, 1, 0); L(44.6, 27, 48, 25, 1.2, 1, 0); }
    else if (u % 12 < 6) spark(47, ly + 1, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 60) + 60) % 60;
    G.fill(0);
    paint(t);
    for (let i = 0; i < out.length; i++) out[i] = G[i] === 1 ? 0xff1a1010 : G[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tea_canister_chazutsu_mono;
}
]);
