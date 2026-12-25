window.pixelBatch("4481-mono",[
function(){
const ball_pit_mono = (() => {
  // ボールプール　1bit 12fps 60コマ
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
    const tones = [0.65, 0.05, 0.4, 0.9];
    const orb = (x, y, r, k) => {
      E(x, y, r, r, ball(x, y, r, r, tones[k]), 2);
      dot(x - r * 0.35, y - r * 0.4, 2);
    };
    E(36, 39, 30, 14, 0.25);
    E(36, 39, 25, 10.5, 0.85);
    let n = 0;
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 9; col++) {
        const x = 14 + col * 5.6 + (row % 2) * 2.8, y = 32 + row * 4;
        if (((x - 36) / 24) ** 2 + ((y - 40) / 11) ** 2 > 1) continue;
        n++;
        orb(x, y + 1.4 * Math.sin(TAU * t / 15 + n * 2.1), 3.5, (n * 3 + row) % 4);
      }
    }
    shape(6, 39, 66, 65, (x, y) => {
      const q = ((x - 36) / 30) ** 2;
      if (q > 1) return false;
      const h = Math.sqrt(1 - q);
      return y >= 39 + 11.5 * h && y <= 50 + 14.5 * h;
    }, (x, y) => {
      const u = (x - 36) / 30, h = Math.sqrt(Math.max(0, 1 - u * u));
      if (y < 41.5 + 11.5 * h) return 0;
      return u < -0.7 ? 0.3 : u < -0.35 ? 0.1 : u < 0.4 ? 0.3 : u < 0.75 ? 0.55 : 0.75;
    });
    for (let x = 12; x <= 60; x += 8) {
      const h = Math.sqrt(1 - ((x - 36) / 30) ** 2);
      E(x, 46 + 13 * h, 2, 2, 0, 1);
    }
    outer();
    for (let i = 0; i < 9; i++) {
      const p = ((t + i * 7) % 30) / 30;
      const x = 36 + (i - 4) * 5.4 * (0.45 + p * 0.55);
      const y = 40 - Math.sin(p * Math.PI) * (20 + rnd(i) * 9);
      if (p > 0.06 && p < 0.94) orb(x, y, 3.8, i % 4);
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
return ball_pit_mono;
},
function(){
const floating_balloons_sky_mono = (() => {
  // 気球舞う朝空　1bit 12fps 60コマ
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
    R(6, 6, 60, 60, 6, (x, y) => (y < 16 ? 0.3 : y < 28 ? 0.19 : y < 40 ? 0.07 : 0), 3);
    const inCard = (x, y) => x >= 6.5 && x <= 65.5 && y >= 6.5 && y <= 65.5;
    for (const [bx, by] of [[10, 17], [44, 34], [30, 9]]) {
      const x = (bx + t) % 60;
      const puffs = [[0, 0, 3], [5, -1, 4], [10, 0, 3]];
      for (const wrap of [0, -60]) {
        const ox = 6 + x + wrap;
        shape(Math.max(6.5, ox - 4), by - 6, Math.min(65.5, ox + 14), by + 3, (a, b) =>
          inCard(a, b) && b <= by + 2 && puffs.some(([px0, py0, r]) => (a - ox - px0) ** 2 + (b - by - py0) ** 2 <= r * r), 0, 1);
      }
    }
    const h1 = (x) => 50 - 5 * Math.sin((x - 2) / 9);
    const h2 = (x) => 57 - 4 * Math.sin((x + 17) / 7);
    shape(6, 43, 66, 66, (x, y) => inCard(x, y) && y >= h1(x), (x, y) => (y < h1(x) + 1 ? 0 : 0.4), 2);
    shape(6, 51, 66, 66, (x, y) => inCard(x, y) && y >= h2(x), (x, y) => (y < h2(x) + 1 ? 0 : 0.75), 2);
    for (const [x, y] of [[14, 55], [20, 61], [50, 62], [58, 54]]) {
      E(x, y, 2.4, 3, 1, 1, 2);
      dot(x - 0.8, y - 1.2, 2);
    }
    const balloon = (x, y, r, a, b) => {
      const hull = [x - r * 0.92, y + r * 0.4, x + r * 0.92, y + r * 0.4, x + r * 0.28, y + r * 1.4, x - r * 0.28, y + r * 1.4];
      shape(x - r - 1, y - r - 1, x + r + 1, y + r * 1.4 + 1, (i, j) => (i - x) ** 2 + (j - y) ** 2 <= r * r || inPoly(i, j, hull), (i, j) => {
        const half = j <= y ? Math.sqrt(Math.max(1, r * r - (j - y) ** 2)) : r * Math.max(0.3, 1 - (j - y) / (r * 1.55));
        const u = Math.max(-1, Math.min(1, (i - x) / half));
        const band = Math.floor((Math.asin(u) / Math.PI + 0.5) * 5);
        const c = band % 2 ? b : a;
        return clamp(c + (u > 0.55 ? 0.2 : u < -0.3 && u > -0.75 && j < y ? -0.3 : 0));
      }, 2);
      const by = y + r * 1.4 + 3;
      line(x - 1.8, by - 3, x - 1.8, by, 1, 1);
      line(x + 1.8, by - 3, x + 1.8, by, 1, 1);
      R(x - 2.5, by, 5, 4, 1, 0.65);
    };
    const bob = (ph, amp) => amp * Math.sin(TAU * t / 60 + ph);
    balloon(53, 17 + bob(2, 3), 6, 0.5, 0);
    balloon(17, 33 + bob(4, 3), 5, 0.9, 0.1);
    balloon(31, 22 + bob(0, 4), 11, 0.8, 0);
    balloon(52, 41 + bob(3.6, 2), 4, 0.9, 0.2);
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
return floating_balloons_sky_mono;
},
function(){
const rainy_window_city_crossing_mono = (() => {
  // 雨の交差点夜景　1bit 12fps 60コマ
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

  function paint(t) {
    R(6, 6, 60, 60, 4, (x, y) => (y < 12 ? 1 : y < 18 ? 0.93 : 0.82), 3);
    const box = (x, y, w, h, d) => R(x, y, w, h, 0, d, 0);
    const towers = [[7, 14, 10, 0.92], [17, 21, 9, 0.75], [26, 10, 13, 0.95], [39, 18, 10, 0.8], [49, 12, 16, 0.93]];
    towers.forEach(([x, y, w, d], k) => {
      box(x, y, w, 40 - y, d);
      line(x, y, x + w - 0.5, y, 2, 1);
      line(x, y, x, 39, 2, 1);
      for (let j = y + 3; j < 36; j += 4) for (let i = x + 2; i < x + w - 2; i += 4) {
        const v = rnd(i * 7 + j + k);
        if (v > 0.45) box(i, j, 1.8, 1.8, v > 0.62 ? 0 : 0.4);
      }
    });
    const blink = Math.floor(t / 15) % 2;
    R(28, 24, 9, 5, 0, blink ? 0 : 0.35, 2);
    line(30, 26.5, 35, 26.5, 1);
    R(52, 20, 5, 11, 0, blink ? 0.3 : 0, 2);
    for (const y of [23, 26, 29]) line(53.6, y, 55.4, y, 1);
    box(6.3, 40, 59.4, 25.6, 1);
    line(6.5, 40, 65.5, 40, 2);
    for (const [lx, d] of [[11, 2], [22, 1], [32, 2], [44, 1], [54, 2], [61, 1]]) {
      for (let y = 41.5; y < 64; y += 1) {
        const wob = Math.sin(y * 0.9 + TAU * t / 12 + lx);
        if ((Math.floor(y) + lx) % 3 === 0) continue;
        if (d === 1 && Math.floor(y) % 2) continue;
        line(lx + wob - 1, y, lx + wob + (y < 50 ? 1.2 : 0.2), y, 2, 1);
      }
    }
    for (let i = 0; i < 6; i += 2) {
      const y = 46 + i * 3.4, w = 7 + i;
      for (let x = 12; x < 62; x += 14) {
        const xx = x + (x - 36) * i * 0.09;
        const a = Math.max(8, xx - w / 2), b = Math.min(64, xx + w / 2);
        R(a, y, b - a, 2, 0, (p, q) => (q < y + 1 ? 0 : 0.3), 1);
      }
    }
    line(9.5, 13, 9.5, 39, 2, 3);
    R(7, 12, 6, 10, 1, 1, 1, 2);
    const red = Math.floor(t / 30) % 2 === 0;
    E(10, 14.6, 1.7, 1.7, red ? 0 : 0.85, 0);
    E(10, 19.4, 1.7, 1.7, red ? 0.85 : 0, 0);
    const person = (x, y, u, coat) => {
      line(x - 1.8, y + 11, x - 1.8, y + 15, 2, 4);
      line(x + 1.8, y + 11, x + 1.8, y + 15, 2, 4);
      R(x - 3.5, y + 2, 7, 10, 3, coat, 2, 2);
      E(x, y, 2.7, 2.7, 1, 1, 2);
      line(x + 3, y + 4, x + 3, y - 4, 2);
      shape(x - 8, y - 11, x + 10, y - 2, (a, b) => b <= y - 2.6 && inEll(a, b, x + 1, y - 3, 8.4, 7.2), (a, b) => {
        if (Math.abs(a - x - 1 - (b - y + 10) * 0.5) < 0.5 || Math.abs(a - x - 1 + (b - y + 10) * 0.5) < 0.5) return u > 0.5 ? 0 : 1;
        return a > x + 4 ? u + 0.2 : u;
      }, 2, 2);
      line(x + 1, y - 11.6, x + 1, y - 10.4, 2);
    };
    const sway = Math.floor(t / 6) % 2;
    person(20 + 3 * Math.sin(TAU * t / 60), 45 - sway, 0, 0.55);
    person(46 - 3 * Math.sin(TAU * t / 60), 46 + sway, 0.5, 0.3);
    for (let i = 0; i < 4; i++) {
      const p = (t + i * 8) % 15;
      const x = [13, 34, 58, 28][i], y = [60, 55, 57, 63][i], r = 1 + p * 0.4;
      if (p < 12) for (let a = 0; a < 40; a++) {
        const X = x + Math.cos(a / 40 * TAU) * r, Y = y + Math.sin(a / 40 * TAU) * r * 0.4;
        if (X > 7 && X < 65 && Y < 65) dot(X, Y, 2, 1);
      }
    }
    for (let i = 0; i < 30; i++) {
      const y = 7 + ((rnd(i) * 56 + t * 4) % 56);
      const x = 8 + ((rnd(i + 50) * 56 - (y - 6) * 0.3 + 56) % 56);
      line(x, y, x - 0.7, y + 2.1, 2, 1);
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
return rainy_window_city_crossing_mono;
},
function(){
const moon_pampas_field_mono = (() => {
  // 名月とすすき野　1bit 12fps 60コマ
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

  function paint(t) {
    const mx = 39, my = 24;
    R(6, 6, 60, 60, 6, (x, y) => {
      const d = Math.hypot(x - mx, y - my);
      if (d < 16.5) return 0.55;
      if (d < 18.5) return 0.75;
      return y < 20 ? 1 : y < 30 ? 0.93 : y < 40 ? 0.85 : 0.75;
    }, 3);
    for (let i = 0; i < 14; i++) {
      const x = 9 + rnd(i) * 54, y = 9 + rnd(i + 30) * 28;
      if (Math.hypot(x - mx, y - my) < 19) continue;
      if ((t + i * 5) % 20 < 10) { line(x - 0.8, y, x + 0.8, y, 2, 1); line(x, y - 0.8, x, y + 0.8, 2, 1); }
      else dot(x, y, 2, 1);
    }
    E(mx, my, 14.3, 14.3, (x, y) => {
      const l = (x - mx) * 0.6 + (y - my) * 0.8, d = Math.hypot(x - mx, y - my);
      return d > 12.6 && l > 4 ? 0.4 : 0;
    }, 2);
    for (const [x, y, rx, ry] of [[34, 19, 3, 2.2], [44, 27, 4, 3], [37, 31, 2.2, 1.7], [46, 18, 2, 1.6]]) E(x, y, rx, ry, 0.22, 0);
    const c0 = (t + 14) % 60;
    for (const wrap of [0, -60]) for (const [ox, oy, rx, ry] of [[0, 0, 9, 2.6], [7, -2, 7, 2.6], [-8, 2, 7, 2], [16, 1, 5, 2]]) {
      const cx = 6 + c0 + ox + wrap;
      if (cx + rx < 8 || cx - rx > 64) continue;
      shape(cx - rx, 29 + oy - ry, cx + rx, 29 + oy + ry, (x, y) => x > 7 && x < 65 && inEll(x, y, cx, 29 + oy, rx, ry),
        (x, y) => (y < 29 + oy - 0.6 ? 0.2 : 0.6), 0);
    }
    const ridge = (x) => 45 - 9 * Math.max(0, 1 - Math.abs(x - 17) / 20) - 7 * Math.max(0, 1 - Math.abs(x - 54) / 18);
    shape(6, 35, 66, 66, (x, y) => x >= 6.5 && x <= 65.5 && y <= 65.5 && y >= ridge(x), (x, y) => (y < ridge(x) + 0.7 ? 0 : 1), 0);
    for (let i = 0; i < 11; i++) {
      const bx = 10 + i * 5.1 + rnd(i) * 2 - 1;
      const h = 12 + rnd(i + 9) * 9 + (i < 3 || i > 7 ? 4 : 0);
      const sw = 3 * Math.sin(TAU * t / 30 - i * 0.55);
      let ax = bx, ay = 65;
      for (let k = 1; k <= 5; k++) {
        const q = k / 5, x = bx + sw * q * q, y = 65 - h * q;
        line(ax, ay, x, y, 2, i % 2 ? 1 : 2);
        ax = x; ay = y;
      }
      for (let k = 0; k < 8; k++) {
        const x = ax + k * 0.65 + sw * k * 0.07, y = ay - 2 - k * 0.45 + k * k * 0.13;
        line(x, y, x - 0.4, y + 2.6 - k * 0.15, 2, 2);
      }
      if (i % 3 === 0) line(bx, 62, bx - 3.5, 57, 2, 1);
    }
    // 穂が枠の外へはみ出さないように切り取る
    for (let i = 0; i < G.length; i++) {
      const x = (i % S) / K, y = ((i / S) | 0) / K;
      if (x < 4.7 || x > 67.3 || y < 4.7 || y > 67.3) G[i] = 0;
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
return moon_pampas_field_mono;
},
function(){
const speed_arrow_floor_mono = (() => {
  // 加速の矢印床　1bit 12fps 60コマ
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
    P([7, 57, 65, 57, 65, 65, 7, 65], (x, y) => (y < 58.5 ? 0 : 0.85));
    P([19, 8, 53, 8, 65, 57, 7, 57], 0.3);
    P([22, 11, 50, 11, 61, 54, 11, 54], 0.92, 2);
    for (const [x, y] of [[21, 11], [51, 11], [12, 53], [60, 53]]) E(x, y, 1.5, 1.5, 0, 1);
    const phase = Math.floor(t / 5) % 4;
    [[43, 13], [30, 11], [17, 9]].forEach(([y, w], i) => {
      const lit = phase === i;
      const trail = (phase + 3) % 4 === i;
      const hh = 10 - i;
      P([36, y - hh, 36 + w + 2, y + 1, 36 + w - 2, y + 6, 36, y - 2, 36 - w + 2, y + 6, 36 - w - 2, y + 1],
        lit ? 0 : trail ? 0.25 : 0.65, lit ? 3 : 2, lit ? 2 : 1);
      if (lit) for (let k = -w; k <= w; k += 4) dot(36 + k, y + 9 - Math.abs(k) * 0.55, 2);
    });
    for (let k = 0; k < 5; k++) {
      const on = (Math.floor(t / 5) - k + 60) % 4 === 0;
      R(11 + k * 11.6, 59.8, 7, 2.6, 0, on ? 0 : 0.7, 1);
    }
    outer();
    for (let i = 0; i < 6; i++) {
      const p = ((t + i * 10) % 20) / 20;
      const side = i % 2 ? 1 : -1;
      const x = 36 + side * (13 + rnd(i) * 7), y = 50 - p * 36;
      L(x, y, x, y + (p < 0.5 ? 4 : 2.4), 1.2, 0, 1);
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
return speed_arrow_floor_mono;
},
function(){
const karst_pinnacles_mono = (() => {
  // 石灰岩の尖塔群　1bit 12fps 60コマ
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
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    for (let i = -r - 1; i <= r + 1; i++) for (let a = -1; a <= 1; a++) { px(X + i, Y + a, 1); px(X + a, Y + i, 1); }
    for (let i = -r; i <= r; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2);
  }

  function paint(t) {
    E(36, 53, 30, 12, (x, y) => (y > 60 ? 0.85 : x > 50 ? 0.7 : 0.55));
    E(36, 49, 30, 11, 0.3);
    for (let i = 0; i < 46; i++) {
      const x = 36 + (rnd(i) - 0.5) * 52, y = 49 + (rnd(i + 70) - 0.5) * 17;
      line(x, y, x + 1, y - 0.8, i % 2 ? 1 : 2, 1);
    }
    const spikes = [
      [23, 44, 6, 26], [46, 43, 6, 30], [35, 45, 8, 39], [14, 50, 5, 20], [57, 50, 5, 23],
      [27, 54, 6, 24], [47, 55, 7, 21], [37, 58, 5, 16], [18, 57, 4, 11], [56, 58, 4, 10]
    ];
    const step = Math.floor(t / 4) % 15;
    spikes.forEach(([x, y, w, h], i) => {
      const tip = y - h;
      P([x - w, y, x - w * 0.75, y - h * 0.34, x - w * 0.42, y - h * 0.46, x - w * 0.36, y - h * 0.72, x, tip,
        x + w * 0.3, y - h * 0.66, x + w * 0.5, y - h * 0.58, x + w * 0.66, y - h * 0.26, x + w, y, x + w * 0.2, y + 2],
      (a, b) => {
        const mid = x + w * 0.2 * clamp((b - tip) / (h * 0.6));
        return a > mid + w * 0.35 ? 0.7 : a > mid ? 0.45 : a < x - w * 0.55 ? 0.2 : 0;
      }, 2);
      line(x, tip + 2, x + w * 0.2, y - h * 0.4, 1, 1);
      line(x + w * 0.2, y - h * 0.4, x, y - 2, 1, 1);
      line(x - w * 0.5, y - h * 0.25, x - w * 0.4, y - 3, 1, 1);
      if (step === i) {
        spark(x, tip + 1, 4);
        line(x - w * 0.42, y - h * 0.46, x - w * 0.8, y - h * 0.2, 2, 3);
      }
      for (let k = -1; k <= 1; k++) {
        const bx = x + k * w * 0.7, by = y + 1 + (k ? 0 : 1);
        E(bx, by, 2.7, 2.1, ball(bx, by, 2.7, 2.1, 0.7), 1);
      }
    });
    const sx = -22 + t * 2;
    for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
      const d = x / K + y / K * 0.4 - sx;
      if (d > 0 && d < 15 && G[y * S + x] === 2 && !((x + y) & 1) && !(y & 1)) G[y * S + x] = 1;
      else if (d > 3 && d < 12 && G[y * S + x] === 2 && (x & 1) && (y & 1)) G[y * S + x] = 1;
    }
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
return karst_pinnacles_mono;
},
function(){
const bouncy_mushroom_pad_mono = (() => {
  // 跳ねるキノコ足場　1bit 12fps 60コマ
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
  function spark(x, y, r) {
    const X = Math.round(x * K), Y = Math.round(y * K);
    for (let i = -r - 1; i <= r + 1; i++) for (let a = -1; a <= 1; a++) { px(X + i, Y + a, 1); px(X + a, Y + i, 1); }
    for (let i = -r; i <= r; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2);
  }

  function paint(t) {
    const q = (t % 30) / 30;
    const sq = q < 0.3 ? Math.sin(q / 0.3 * Math.PI) : -0.45 * Math.sin((q - 0.3) / 0.7 * TAU) * (1 - (q - 0.3) / 0.7);
    const top = Math.round(sq * 8);
    const base = 39 + top, rx = 27 + sq * 3, ry = 21 - sq * 6;
    E(36, 62, 20, 4, 0.5);
    P([28, base, 44, base, 46 + sq * 3, 53 + top * 0.4, 48 + sq, 63, 24 - sq, 63, 26 - sq * 3, 53 + top * 0.4],
      (x) => (x > 43 ? 0.45 : x > 40 ? 0.2 : x < 27 ? 0.15 : 0));
    E(36, base, rx - 3, 6, 0.75);
    for (let k = -5; k <= 5; k++) line(36 + k * 2, base + 2, 36 + k * 4.3, base + 4.4 - Math.abs(k) * 0.5, 2, 1);
    const inCap = (x, y) => {
      const u = (x - 36) / rx;
      if (Math.abs(u) > 1) return false;
      return y <= base + 2 * Math.sqrt(1 - u * u) && y >= base - ry * Math.pow(Math.max(0, 1 - u * u), 0.55);
    };
    shape(3, base - ry - 2, 69, base + 3, inCap, ball(36, base - 6, rx + 3, ry, 0.72));
    const spots = [[-14, 0.52, 4.5, 3], [2, 0.76, 6, 3.4], [17, 0.46, 4, 3], [-4, 0.3, 3, 2], [-23, 0.18, 2.5, 2], [10, 0.14, 3.2, 2], [24, 0.14, 2, 1.6], [-13, 0.1, 2, 1.4]];
    for (const [dx, h, a, b] of spots) {
      const cx = 36 + dx, cy = base - ry * h, bb = b * (1 - sq * 0.2);
      shape(cx - a - 1, cy - bb - 1, cx + a + 1, cy + bb + 1, (x, y) => inCap(x, y) && inEll(x, y, cx, cy, a, bb),
        (x, y) => (y > cy + bb * 0.45 ? 0.2 : 0), 1);
    }
    for (const x of [32, 40]) {
      const y = base + 10;
      if (sq > 0.55) { line(x - 1.2, y, x + 0.8, y + 1.2, 1); line(x + 0.8, y + 1.2, x - 1.2, y + 2.4, 1); }
      else { E(x, y + 1.6, 1.2, 2, 1, 0); dot(x - 0.3, y + 0.8, 2, 1); }
    }
    E(29, base + 15.5, 1.8, 1.2, 0.45, 0);
    E(43, base + 15.5, 1.8, 1.2, 0.45, 0);
    E(36, base + 16, 1.6, 1.2, 1, 0);
    outer();
    for (let i = 0; i < 9; i++) {
      const p = ((t + i * 13) % 30) / 30;
      const x = 36 + (i - 4) * 6.6 + Math.sin(p * TAU + i) * 2;
      const y = 30 - p * 20 + rnd(i) * 7 - Math.max(0, 1 - Math.abs(i - 4) / 3) * 5;
      if (p < 0.8) spark(x, Math.max(7, y), p > 0.2 && p < 0.5 ? 4 : 2);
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
return bouncy_mushroom_pad_mono;
},
function(){
const business_card_holder_mono = (() => {
  // 名刺入れ　1bit 12fps 60コマ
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
    const u = (t + 24) % 60;
    const open = u < 50 ? clamp(u / 10) : 1 - clamp((u - 50) / 9);
    const rise = u < 30 ? clamp((u - 12) / 10) : 1 - clamp((u - 40) / 8);
    const fy = 36 - open * 34 + 17;
    if (fy < 36) {
      P([13, 37, 59, 37, 56, fy, 16, fy], 0.55);
      if (fy < 30) line(18, fy + 3, 54, fy + 3, 2, 1);
    }
    R(11, 34, 50, 30, 4, 0.8);
    P([16, 31, 52, 28, 54, 46, 18, 48], 0.15);
    P([19, 34, 56, 33, 56, 50, 19, 50], 0);
    const cy = 36 - rise * 17;
    R(18, cy, 36, 22, 1, 0);
    line(20, cy + 2.4, 52, cy + 2.4, 1, 1);
    R(11, 46, 50, 19, 4, (x, y) => (y < 47.4 ? 0.2 : x > 54 ? 0.92 : 0.8));
    for (let x = 15; x < 57; x += 4) { line(x, 50, x + 1.8, 50, 2, 1); line(x, 61.5, x + 1.8, 61.5, 2, 1); }
    for (let y = 53; y < 60; y += 3) { line(14, y, 14, y + 1.4, 2, 1); line(58, y, 58, y + 1.4, 2, 1); }
    shape(29, 46, 43, 50, (x, y) => y >= 46 && inEll(x, y, 36, 46, 7, 3.5), 0, 1);
    E(48, 56, 3, 3, ball(48, 56, 3, 3, 0.15));
    if (fy >= 36) {
      P([12, 35, 60, 35, 60, 37, 52, fy, 20, fy, 12, 37], 0.65);
      R(32.5, fy - 3.4, 7, 2.6, 1, 0, 1);
    }
    outer();
    if (rise > 0.95 && u % 10 < 6) spark(57, cy - 1, 5);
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
return business_card_holder_mono;
},
function(){
const awl_tool_stationery_mono = (() => {
  // 千枚通し　1bit 12fps 60コマ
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
    for (let i = 3; i >= 0; i--) {
      const y = 48 + i * 3;
      P([6, y + 3, 27, y - 3, 55, y + 2, 34, y + 9], i === 0 ? 0 : i % 2 ? 0.3 : 0.1);
    }
    line(14, 51, 24, 48.4, 1, 1);
    line(35, 54, 46, 51, 1, 1);
    const u = t % 30;
    const down = u < 5 ? u / 5 : u < 12 ? 1 : u < 17 ? 1 - (u - 12) / 5 : 0;
    const hx = 30, hy = 53;
    if (u >= 12 || u < 2) {
      E(hx, hy, 3, 1.8, 1, 1, 1);
      if (u >= 14 && u < 26) spark(hx + 1, hy - 1, u < 21 ? 5 : 3);
    }
    const tx = hx, ty = hy + down * 9 - 9;
    P([tx, ty + 1, tx + 1, ty - 4, tx + 4, ty - 15, tx + 8, ty - 14, tx + 3, ty - 3], (x, y) => ((x - tx - 1) * 2.6 + (y - ty + 4) > 4 ? 0.5 : 0));
    L(tx + 5.6, ty - 14, tx + 7.4, ty - 18.6, 7.6, cyl(tx + 2.6, 8, 0.25));
    const ax = tx + 11, ay = ty - 24;
    shape(ax - 9, ay - 11, ax + 10, ay + 8, (x, y) => {
      const vx = ax - tx - 7, vy = ay - ty + 18, k = clamp(((x - tx - 7) * vx + (y - ty + 18) * vy) / (vx * vx + vy * vy));
      return Math.hypot(x - tx - 7 - vx * k, y - ty + 18 - vy * k) <= 3.5 || inEll(x, y, ax + 1, ay - 2, 8, 8);
    }, ball(ax + 1, ay - 2, 9, 9, 0.6));
    line(ax - 4, ay - 4, ax - 1, ay - 8, 2, 3);
    line(ax - 2, ay + 3, ax + 6, ay - 7, 1, 1);
    line(ax + 2, ay + 4, ax + 8, ay - 2, 1, 1);
    P([46, 55, 61, 46, 65, 52, 50, 62], (x, y) => (y - 55 + (x - 46) * 0.6 > 4 ? 0.85 : 0.6));
    E(48, 59, 3.4, 4.2, 0.95);
    line(51, 54, 60, 48.6, 2);
    outer();
    if (u >= 5 && u < 9) for (const [a, b] of [[-7, -3], [6, -2], [-6, 3]]) L(hx + a, hy + b, hx + a * 1.4, hy + b * 1.4, 1.2, 1, 0);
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
return awl_tool_stationery_mono;
},
function(){
const charango_mono = (() => {
  // チャランゴ　1bit 12fps 60コマ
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
  function L(x0, y0, x1, y1, w, fill, lw, ink) {
    const vx = x1 - x0, vy = y1 - y0, len = vx * vx + vy * vy || 1, h = w / 2;
    shape(Math.min(x0, x1) - h, Math.min(y0, y1) - h, Math.max(x0, x1) + h, Math.max(y0, y1) + h, (x, y) => {
      const u = clamp(((x - x0) * vx + (y - y0) * vy) / len);
      const a = x - x0 - vx * u, b = y - y0 - vy * u;
      return a * a + b * b <= h * h;
    }, fill, lw, ink);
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

  let still = null;
  function paint(t) {
    const ang = 0.7, ca = Math.cos(ang), sa = Math.sin(ang);
    const at = (u, v) => [34 + u * sa + v * ca, 39 - u * ca + v * sa];
    const uv = (x, y) => [(x - 34) * sa - (y - 39) * ca, (x - 34) * ca + (y - 39) * sa];
    const part = (test, fill, lw) => shape(2, 2, 70, 68, (x, y) => { const q = uv(x, y); return test(q[0], q[1]); },
      typeof fill === "function" ? (x, y) => { const q = uv(x, y); return fill(q[0], q[1]); } : fill, lw);
    const oval = (u, v, cu, ru, rv) => ((u - cu) / ru) ** 2 + (v / rv) ** 2 <= 1;
    if (still) G.set(still);
    else {
    part((u, v) => oval(u, v, -17, 13, 14) || oval(u, v, -4, 9, 10), (u, v) => (v > 6 ? 0.85 : v < -7 ? 0.35 : 0.6));
    part((u, v) => oval(u, v, -17, 10.5, 11.5) || oval(u, v, -5, 7, 7.5), (u, v) => (v > 7 ? 0.25 : 0), 1);
    part((u, v) => oval(u, v, -9, 5.8, 5.8), (u, v) => (Math.floor((Math.atan2(v, u + 9) / TAU + 1) * 16) % 2 ? 1 : 0.2), 1);
    part((u, v) => oval(u, v, -9, 3.8, 3.8), 1, 1);
    part((u, v) => u >= -6 && u <= 24 && Math.abs(v) <= 3.8, 0.9);
    for (let u = 0; u < 23; u += 4) { const a = at(u, -3.2), b = at(u, 3.2); line(a[0], a[1], b[0], b[1], 2, 1); }
    part((u, v) => u >= 23 && u <= 33 && Math.abs(v) <= 3.6 + (u - 23) * 0.22, 0.55);
    for (const u of [25, 28, 31]) for (const d of [-1, 1]) {
      const p = at(u, d * (5.8 + (u - 23) * 0.22));
      E(p[0], p[1], 1.6, 1.6, 0, 1);
    }
    part((u, v) => u >= -22 && u <= -19 && Math.abs(v) <= 6, 1, 1);
    still = G.slice();
    }
    const amp = [1.5, 1.1, 0.6, 0.3][Math.floor((t % 20) / 5)];
    for (let k = -1; k <= 1; k++) {
      for (let u = -20; u <= 24; u += 0.45) {
        const w = u < 4 ? Math.sin((u + 20) / 24 * Math.PI) * amp * Math.sin(TAU * t / 4 + k) : 0;
        const p = at(u, k * 2 + w);
        const dark = u > -6 || Math.hypot(u + 9, k * 2 + w) < 4;
        dot(p[0], p[1], dark ? 2 : 1, 1);
      }
    }
    const h = at(30, 6.5);
    const rx = (q) => h[0] + 1 + Math.sin(q * 5 - TAU * t / 20) * 2.6 * q;
    shape(h[0] - 6, h[1], h[0] + 9, h[1] + 26, (x, y) => y >= h[1] && y <= h[1] + 26 && Math.abs(x - rx((y - h[1]) / 26)) <= 2.4, (x, y) => {
      const k = Math.floor((y - h[1]) / 3) % 4;
      const mid = Math.abs(x - rx((y - h[1]) / 26)) < 0.7 && Math.floor(y - h[1]) % 2;
      return mid ? (k === 1 ? 1 : 0) : [0.75, 0, 1, 0.35][k];
    });
    for (const d of [-1.6, 0, 1.6]) line(rx(1) + d, h[1] + 26, rx(1) + d * 1.3, h[1] + 29, 1, 1);
    outer();
    if (t % 20 < 10) for (const [u, v] of [[-10, 17], [-2, 15]]) {
      const a = at(u, v + (t % 20) * 0.3), b = at(u + 4, v + (t % 20) * 0.3);
      L(a[0], a[1], b[0], b[1], 1.2, 1, 0);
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
return charango_mono;
}
]);
