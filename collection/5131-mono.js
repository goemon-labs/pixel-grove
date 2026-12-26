window.pixelBatch("5131-mono",[
function(){
const kente_robe_mono = (() => {
  // ケンテ織の礼装 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3.2, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const layers = [0, 1, 2].map(() => new Float32Array(N).fill(-1));
  let depth = 0, cur = layers[0], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const mod = (a, n) => ((a % n) + n) % n;

  function dot(i, j, v) {
    if (i < 2 || j < 2 || i > S - 3 || j > S - 3) return;
    cur[j * S + i] = v;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  function area(x0, y0, x1, y1, inside, tone) {
    const i0 = Math.max(2, Math.floor(O + x0 * K)), i1 = Math.min(S - 3, Math.ceil(O + x1 * K));
    const j0 = Math.max(2, Math.floor(O + y0 * K)), j1 = Math.min(S - 3, Math.ceil(O + y1 * K));
    const fn = typeof tone === "function";
    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5 - O) / K;
        if (!inside(x, y)) continue;
        const v = fn ? tone(x, y, i, j) : tone;
        if (v !== null) dot(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.45) / 1.35));
    });
  }
  function ring(cx, cy, rx, ry, w, tone, keep) {
    const ax = Math.max(0.1, rx - w / K), ay = Math.max(0.1, ry - w / K);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 &&
      ((x - cx) / ax) ** 2 + ((y - cy) / ay) ** 2 > 1 && (!keep || keep(x, y)), tone);
  }
  function rect(x, y, w, h, tone) {
    area(x, y, x + w, y + h, (a, b) => a >= x && a < x + w && b >= y && b < y + h, tone);
  }
  function poly(p, tone) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
      }
      return c;
    }, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const ux = x1 - x0, uy = y1 - y0, len = ux * ux + uy * uy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * ux + (y - y0) * uy) / len));
      return (x0 + k * ux - x) ** 2 + (y0 + k * uy - y) ** 2 <= r * r;
    }, tone);
  }
  function line(x0, y0, x1, y1, tone, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, tone);
  }
  function obj(fn, th = 2, ink = 0) {
    const under = cur, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const top = layers[++depth];
    cur = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = under; bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    depth--;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] < 0 || (top[k - 1] >= 0 && top[k + 1] >= 0 && top[k - S] >= 0 && top[k + S] >= 0)) continue;
        for (let b = -th; b <= th; b++) {
          for (let a = -th; a <= th; a++) {
            if (a * a + b * b <= th * th + 1 && top[k + b * S + a] < 0) dot(i + a, j + b, ink);
          }
        }
      }
    }
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] >= 0) { dot(i, j, top[k]); top[k] = -1; }
      }
    }
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1 - Math.abs((x - x0) / (x1 - x0) - 0.33) * 1.45));
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(O + x * K), Y = Math.round(O + y * K);
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let e = -1; e <= 1; e++) { dot(X + k, Y + e, 0); dot(X + e, Y + k, 0); }
    }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }

  function scene(t) {
    const ph = t / 48 * TAU;
    const shine = Math.floor(t / 4) % 12;
    const weave = (x, y, i, j) => {
      const sx = x + (y - 20) / 9;
      const band = Math.floor(sx / 6.4), col = mod(sx, 6.4);
      if (col < 0.9) return 0;
      const row = mod(y + band * 4, 12), kind = mod(band, 3);
      const lit = mod(band, 12) === shine;
      let v;
      if (kind === 0) v = row < 4 ? (mod(row, 2) < 1 ? 0.1 : 0.85) : row < 8 ? (mod(Math.floor(col / 1.4) + Math.floor(row / 1.4), 2) ? 0.95 : 0.15) : (col > 2.8 && col < 4.4 ? 0 : 0.5);
      else if (kind === 1) {
        const d = Math.abs(col - 3.6) + Math.abs(mod(row, 6) - 3);
        v = d < 1.3 ? 0 : d < 2.6 ? 1 : 0.6;
      } else v = row < 3 ? 0.2 : row < 6 ? (mod(col, 2) < 1 ? 0.95 : 0.2) : row < 9 ? 0.4 : (mod(row, 1.5) < 0.7 ? 0 : 0.85);
      const fold = mod(x * 0.8 + y * 0.45, 15);
      if (lit) v = v > 0.5 ? 1 : v + 0.35;
      else if (fold < 2.2) v *= 0.55;
      return v;
    };
    obj(() => {
      rect(31, 17, 7, 7, x => x < 34 ? 0.55 : 0.3);
      ball(34, 12.5, 7, 8, 0.4, 0.85);
      ell(34, 8, 8, 5.2, (x, y) => mod(x * 5 + y * 7, 6) < 1 ? 0.6 : 0.05);
      rect(26.6, 8, 2.2, 5, 0.05);
      rect(39.4, 8, 2.2, 5, 0.05);
    });
    for (const ex of [31, 37]) {
      ell(ex, 13, 1.3, 1.3, 0);
      ell(ex - 0.4, 12.6, 0.45, 0.45, 1);
    }
    line(31.6, 16.6, 34, 17.6, 0, 2);
    line(34, 17.6, 36.4, 16.6, 0, 2);
    obj(() => {
      ball(22, 30, 9, 8, 0.3, 0.85);
      seg(17, 30, 13, 46, 3.6, x => x < 13.5 ? 0.85 : x > 17 ? 0.35 : 0.6);
      ball(12.5, 49, 3.2, 3.8, 0.35, 0.85);
      poly([[24, 22], [44, 22], [44, 40], [22, 40]], 0.55);
    });
    obj(() => rect(10, 41, 6.5, 2.4, 0.95), 1);
    obj(() => {
      const sw = i => 1.8 * Math.sin(ph * 2 + i * 1.3);
      const hem = [];
      for (let i = 0; i <= 8; i++) hem.push([56 - i * 5.25 + sw(i), 60.5 + 1.4 * Math.sin(ph * 2 + i * 1.8)]);
      poly([[39, 21], [50, 25], [55, 36]].concat(hem, [[20, 42], [27, 35], [34, 27]]), weave);
    });
    obj(() => poly([[41, 20], [49, 22], [55, 30], [58, 47], [52, 50], [49, 36], [31, 40], [22, 45], [21, 40], [33, 30]], (x, y, i, j) => weave(y + 3, x, i, j)));
    for (let k = 0; k < 2; k++) {
      const u = (t + k * 24) % 48;
      if (u % 12 < 4) spark([46, 27, 38, 49][Math.floor(u / 12)], [28, 47, 36, 54][Math.floor(u / 12)], u % 12 < 2 ? 5 : 3);
    }
  }

  return function(frame = 0) {
    layers[0].fill(-1);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    scene(mod(Math.floor(frame), 48));
    const L = layers[0];
    for (let j = 0, k = 0; j < S; j++) {
      for (let i = 0; i < S; i++, k++) {
        const v = L[k];
        out[k] = v < 0 ? 0 : v > BAYER[(j & 3) * 4 + (i & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kente_robe_mono;
},
function(){
const huipil_mono = (() => {
  // 刺繍の貫頭衣ウィピル 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3.2, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const layers = [0, 1, 2].map(() => new Float32Array(N).fill(-1));
  let depth = 0, cur = layers[0], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const mod = (a, n) => ((a % n) + n) % n;

  function dot(i, j, v) {
    if (i < 2 || j < 2 || i > S - 3 || j > S - 3) return;
    cur[j * S + i] = v;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  function area(x0, y0, x1, y1, inside, tone) {
    const i0 = Math.max(2, Math.floor(O + x0 * K)), i1 = Math.min(S - 3, Math.ceil(O + x1 * K));
    const j0 = Math.max(2, Math.floor(O + y0 * K)), j1 = Math.min(S - 3, Math.ceil(O + y1 * K));
    const fn = typeof tone === "function";
    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5 - O) / K;
        if (!inside(x, y)) continue;
        const v = fn ? tone(x, y, i, j) : tone;
        if (v !== null) dot(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.45) / 1.35));
    });
  }
  function ring(cx, cy, rx, ry, w, tone, keep) {
    const ax = Math.max(0.1, rx - w / K), ay = Math.max(0.1, ry - w / K);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 &&
      ((x - cx) / ax) ** 2 + ((y - cy) / ay) ** 2 > 1 && (!keep || keep(x, y)), tone);
  }
  function rect(x, y, w, h, tone) {
    area(x, y, x + w, y + h, (a, b) => a >= x && a < x + w && b >= y && b < y + h, tone);
  }
  function poly(p, tone) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
      }
      return c;
    }, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const ux = x1 - x0, uy = y1 - y0, len = ux * ux + uy * uy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * ux + (y - y0) * uy) / len));
      return (x0 + k * ux - x) ** 2 + (y0 + k * uy - y) ** 2 <= r * r;
    }, tone);
  }
  function line(x0, y0, x1, y1, tone, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, tone);
  }
  function obj(fn, th = 2, ink = 0) {
    const under = cur, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const top = layers[++depth];
    cur = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = under; bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    depth--;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] < 0 || (top[k - 1] >= 0 && top[k + 1] >= 0 && top[k - S] >= 0 && top[k + S] >= 0)) continue;
        for (let b = -th; b <= th; b++) {
          for (let a = -th; a <= th; a++) {
            if (a * a + b * b <= th * th + 1 && top[k + b * S + a] < 0) dot(i + a, j + b, ink);
          }
        }
      }
    }
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] >= 0) { dot(i, j, top[k]); top[k] = -1; }
      }
    }
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1 - Math.abs((x - x0) / (x1 - x0) - 0.33) * 1.45));
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(O + x * K), Y = Math.round(O + y * K);
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let e = -1; e <= 1; e++) { dot(X + k, Y + e, 0); dot(X + e, Y + k, 0); }
    }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }

  function scene(t) {
    const ph = t / 48 * TAU;
    obj(() => poly([[11, 9], [57, 9], [60, 51], [8, 51]], (x, y) => x > 53 ? 0.82 : y > 36 && mod(x + Math.floor(y / 9), 9) < 0.7 ? 0.8 : 1));
    for (const x of [13.5, 52]) {
      rect(x, 10, 2.6, 34, (a, b) => mod(b, 6) < 3 ? 0.15 : 0.7);
      line(x - 0.5, 10, x - 0.5, 44, 0, 1.5);
      line(x + 3, 10, x + 3, 44, 0, 1.5);
    }
    rect(9, 43.5, 50, 4.5, (x, y) => y < 44.4 || y > 47.1 ? 0 : (mod(x, 4) < 2) === (y < 45.8) ? 0.15 : 0.9);
    ell(34, 10, 12, 10, (x, y) => y < 10 ? null : 0.1);
    ell(34, 10, 10.2, 8.2, (x, y) => y < 10 ? null : mod(x + y, 3) < 1.5 ? 1 : 0.45);
    ell(34, 10, 7.8, 5.8, (x, y) => y < 9 ? null : 0);
    ell(34, 9.6, 6.6, 3, (x, y) => y < 9.4 ? null : 0.3);
    const flowers = [[22.5, 19, 0], [22.5, 30, 1], [34, 27.5, 2], [45.5, 30, 3], [45.5, 19, 4], [28, 38, 5], [40.5, 38, 6]];
    const bloom = Math.floor(t / 6) % 8;
    for (const [fx, fy, i] of flowers) {
      const on = bloom === i, big = i === 2 ? 1.2 : 0;
      for (const s of [-1, 1]) ell(fx + s * (4.6 + big), fy + 3, 2.6, 1.4, 0.3);
      const r = 3 + big + (on ? 0.9 : 0);
      const tone = on ? 1 : [0.25, 0.55, 0.4][i % 3];
      for (let k = 0; k < 5; k++) {
        const a = k / 5 * TAU - Math.PI / 2 + (on ? 0.35 : 0);
        obj(() => ell(fx + Math.cos(a) * r * 0.8, fy + Math.sin(a) * r * 0.8, 1.8 + big * 0.4, 1.8 + big * 0.4, tone), 1);
      }
      obj(() => ell(fx, fy, 1.5, 1.5, on ? 0.15 : 1), 1);
      if (on) spark(fx + 4.5, fy - 4.5, t % 6 < 3 ? 5 : 3);
    }
    for (const q of [[29.5, 21], [38.5, 21], [18, 37], [50, 37], [34, 41]]) {
      line(q[0], q[1], q[0] - 1.8, q[1] - 1.5, 0, 2.5);
      line(q[0], q[1], q[0] + 1.8, q[1] - 1.5, 0, 2.5);
      line(q[0], q[1], q[0], q[1] + 1.6, 0, 1.5);
    }
    for (let i = 0; i < 10; i++) {
      const x = 11 + i * 5.1, s = 1.7 * Math.sin(ph * 2 - i * 0.7);
      line(x, 52, x + s * 0.4, 55.5, 0.6, 2);
      obj(() => {
        ell(x + s * 0.5, 56, 1.3, 1.3, 1);
        poly([[x - 0.7 + s * 0.6, 57], [x + 0.7 + s * 0.6, 57], [x + 1.7 + s, 62], [x - 1.7 + s, 62]], a => i % 2 ? 0.45 : 0.95);
      }, 1);
    }
  }

  return function(frame = 0) {
    layers[0].fill(-1);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    scene(mod(Math.floor(frame), 48));
    const L = layers[0];
    for (let j = 0, k = 0; j < S; j++) {
      for (let i = 0; i < S; i++, k++) {
        const v = L[k];
        out[k] = v < 0 ? 0 : v > BAYER[(j & 3) * 4 + (i & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return huipil_mono;
},
function(){
const straw_mino_mono = (() => {
  // 藁の雨蓑 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3.2, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const layers = [0, 1, 2].map(() => new Float32Array(N).fill(-1));
  let depth = 0, cur = layers[0], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const mod = (a, n) => ((a % n) + n) % n;

  function dot(i, j, v) {
    if (i < 2 || j < 2 || i > S - 3 || j > S - 3) return;
    cur[j * S + i] = v;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  function area(x0, y0, x1, y1, inside, tone) {
    const i0 = Math.max(2, Math.floor(O + x0 * K)), i1 = Math.min(S - 3, Math.ceil(O + x1 * K));
    const j0 = Math.max(2, Math.floor(O + y0 * K)), j1 = Math.min(S - 3, Math.ceil(O + y1 * K));
    const fn = typeof tone === "function";
    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5 - O) / K;
        if (!inside(x, y)) continue;
        const v = fn ? tone(x, y, i, j) : tone;
        if (v !== null) dot(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.45) / 1.35));
    });
  }
  function ring(cx, cy, rx, ry, w, tone, keep) {
    const ax = Math.max(0.1, rx - w / K), ay = Math.max(0.1, ry - w / K);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 &&
      ((x - cx) / ax) ** 2 + ((y - cy) / ay) ** 2 > 1 && (!keep || keep(x, y)), tone);
  }
  function rect(x, y, w, h, tone) {
    area(x, y, x + w, y + h, (a, b) => a >= x && a < x + w && b >= y && b < y + h, tone);
  }
  function poly(p, tone) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
      }
      return c;
    }, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const ux = x1 - x0, uy = y1 - y0, len = ux * ux + uy * uy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * ux + (y - y0) * uy) / len));
      return (x0 + k * ux - x) ** 2 + (y0 + k * uy - y) ** 2 <= r * r;
    }, tone);
  }
  function line(x0, y0, x1, y1, tone, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, tone);
  }
  function obj(fn, th = 2, ink = 0) {
    const under = cur, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const top = layers[++depth];
    cur = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = under; bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    depth--;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] < 0 || (top[k - 1] >= 0 && top[k + 1] >= 0 && top[k - S] >= 0 && top[k + S] >= 0)) continue;
        for (let b = -th; b <= th; b++) {
          for (let a = -th; a <= th; a++) {
            if (a * a + b * b <= th * th + 1 && top[k + b * S + a] < 0) dot(i + a, j + b, ink);
          }
        }
      }
    }
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] >= 0) { dot(i, j, top[k]); top[k] = -1; }
      }
    }
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1 - Math.abs((x - x0) / (x1 - x0) - 0.33) * 1.45));
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(O + x * K), Y = Math.round(O + y * K);
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let e = -1; e <= 1; e++) { dot(X + k, Y + e, 0); dot(X + e, Y + k, 0); }
    }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }

  function scene(t) {
    const ph = t / 48 * TAU;
    const layer = (top, bot, tw, bw, seed) => {
      const info = (x, y) => {
        const u = Math.max(0, Math.min(1, (y - top) / (bot - top)));
        const half = tw + (bw - tw) * u;
        const sx = x - u * u * 1.3 * Math.sin(ph * 3 + seed + x * 0.12);
        const s = (sx - 34) * (1 - u * 0.25) * 0.75 + 60 + seed * 3;
        return { half, sx, strand: Math.floor(s), f: s - Math.floor(s) };
      };
      obj(() => area(34 - bw - 2, top, 34 + bw + 2, bot + 5, (x, y) => {
        const q = info(x, y);
        return Math.abs(q.sx - 34) <= q.half && y >= top && y <= bot + [0, 3, 1, 4.2, 2, 0.4, 3][mod(q.strand, 7)];
      }, (x, y) => {
        const q = info(x, y);
        if (y < top + 2) return 0.3;
        if (q.f < 0.24) return 0.05;
        const base = [0.7, 0.55, 0.95, 0.8, 0.65, 0.9, 0.45][mod(q.strand, 7)];
        return x > 34 + q.half - 6 ? base * 0.5 : base;
      }));
    };
    layer(40, 56, 14, 24, 2);
    layer(31, 44, 12, 21, 1);
    layer(23, 34, 8, 17, 0);
    obj(() => {
      rect(22, 23, 24, 3.2, x => mod(x, 3) < 1 ? 0.05 : 0.6);
      seg(29, 25, 27, 34, 0.9, 0.25);
      seg(39, 25, 41, 34, 0.9, 0.25);
      ball(34, 27, 2.6, 2.6, 0.3, 1);
    });
    obj(() => {
      poly([[34, 6], [44, 11], [58, 21], [50, 24], [34, 25.5], [18, 24], [10, 21], [24, 11]], (x, y) => {
        const a = Math.atan2(y - 3, x - 34);
        if (mod(a * 7, 1) < 0.2) return 0.1;
        return y > 21 ? 0.4 : x > 41 ? 0.65 : x < 28 ? 0.97 : 0.85;
      });
      ball(34, 7, 3.2, 2.2, 0.3, 0.9);
    });
    for (let x = 17; x <= 50; x += 1.5) line(x, 17 + 2.5 * (1 - ((x - 34) / 17) ** 2), x + 1.5, 17 + 2.5 * (1 - ((x + 1.5 - 34) / 17) ** 2), 0.1, 2);
    const drops = [[8, 0], [15, 20], [23, 9], [45, 31], [53, 15], [60, 38], [31, 27], [39, 3], [6, 34], [62, 5]];
    drops.forEach(([x, o], i) => {
      const u = (t + o) % 16;
      const floor = x >= 14 && x <= 54 ? 6 + Math.abs(x - 34) * 0.6 : 56 - (i % 3) * 5;
      const y = 4 + u * 4.4, bx = x - u / 4;
      if (y < floor) {
        obj(() => line(bx + 0.5, y - 2.5, bx, y, 1, 2.5), 1);
      } else if (y < floor + 14) {
        const k = Math.floor((y - floor) / 4.4);
        const by = floor - 1.5 - (k < 2 ? k : 1);
        obj(() => {
          ell(bx - 1.5 - k, by, 0.8, 0.8, 1);
          ell(bx + 1.5 + k, by, 0.8, 0.8, 1);
          if (!k) ell(bx, by - 1, 0.8, 0.8, 1);
        }, 1);
      }
    });
  }

  return function(frame = 0) {
    layers[0].fill(-1);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    scene(mod(Math.floor(frame), 48));
    const L = layers[0];
    for (let j = 0, k = 0; j < S; j++) {
      for (let i = 0; i < S; i++, k++) {
        const v = L[k];
        out[k] = v < 0 ? 0 : v > BAYER[(j & 3) * 4 + (i & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return straw_mino_mono;
},
function(){
const pointe_shoes_mono = (() => {
  // トウシューズ 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3.2, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const layers = [0, 1, 2].map(() => new Float32Array(N).fill(-1));
  let depth = 0, cur = layers[0], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const mod = (a, n) => ((a % n) + n) % n;

  function dot(i, j, v) {
    if (i < 2 || j < 2 || i > S - 3 || j > S - 3) return;
    cur[j * S + i] = v;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  function area(x0, y0, x1, y1, inside, tone) {
    const i0 = Math.max(2, Math.floor(O + x0 * K)), i1 = Math.min(S - 3, Math.ceil(O + x1 * K));
    const j0 = Math.max(2, Math.floor(O + y0 * K)), j1 = Math.min(S - 3, Math.ceil(O + y1 * K));
    const fn = typeof tone === "function";
    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5 - O) / K;
        if (!inside(x, y)) continue;
        const v = fn ? tone(x, y, i, j) : tone;
        if (v !== null) dot(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.45) / 1.35));
    });
  }
  function ring(cx, cy, rx, ry, w, tone, keep) {
    const ax = Math.max(0.1, rx - w / K), ay = Math.max(0.1, ry - w / K);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 &&
      ((x - cx) / ax) ** 2 + ((y - cy) / ay) ** 2 > 1 && (!keep || keep(x, y)), tone);
  }
  function rect(x, y, w, h, tone) {
    area(x, y, x + w, y + h, (a, b) => a >= x && a < x + w && b >= y && b < y + h, tone);
  }
  function poly(p, tone) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
      }
      return c;
    }, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const ux = x1 - x0, uy = y1 - y0, len = ux * ux + uy * uy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * ux + (y - y0) * uy) / len));
      return (x0 + k * ux - x) ** 2 + (y0 + k * uy - y) ** 2 <= r * r;
    }, tone);
  }
  function line(x0, y0, x1, y1, tone, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, tone);
  }
  function obj(fn, th = 2, ink = 0) {
    const under = cur, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const top = layers[++depth];
    cur = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = under; bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    depth--;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] < 0 || (top[k - 1] >= 0 && top[k + 1] >= 0 && top[k - S] >= 0 && top[k + S] >= 0)) continue;
        for (let b = -th; b <= th; b++) {
          for (let a = -th; a <= th; a++) {
            if (a * a + b * b <= th * th + 1 && top[k + b * S + a] < 0) dot(i + a, j + b, ink);
          }
        }
      }
    }
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] >= 0) { dot(i, j, top[k]); top[k] = -1; }
      }
    }
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1 - Math.abs((x - x0) / (x1 - x0) - 0.33) * 1.45));
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(O + x * K), Y = Math.round(O + y * K);
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let e = -1; e <= 1; e++) { dot(X + k, Y + e, 0); dot(X + e, Y + k, 0); }
    }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }

  function scene(t) {
    const ph = t / 48 * TAU;
    const swing = Math.cos(ph), depthZ = Math.sin(ph);
    const ribbon = (cx, top, dir) => {
      obj(() => {
        let px0 = cx - 4 * dir, py0 = top;
        for (let k = 1; k <= 30; k++) {
          const u = k / 30;
          const a = u * Math.PI * 3.6 - ph * 2 + (dir > 0 ? 0 : Math.PI);
          const x = cx - dir * (4 + u * 7) + Math.sin(a) * u * 5;
          const y = top + u * (dir > 0 ? 31 : 27) + Math.cos(a) * u * 3;
          seg(px0, py0, x, y, 1, Math.cos(a) > 0.3 ? 1 : Math.cos(a) > -0.4 ? 0.7 : 0.3);
          px0 = x; py0 = y;
        }
      });
    };
    const shoe = (cx, y, dir) => {
      const P = list => list.map(q => [cx + q[0] * dir, y + q[1]]);
      ribbon(cx, y + 18, dir);
      obj(() => poly(P([[-7, 9], [-2, 8], [-1, 15], [2, 22], [6, 28], [9, 35], [9, 40], [6, 46], [5, 52], [-4, 52], [-4, 45], [-1, 38], [0, 31], [-3, 25], [-7, 19], [-9, 13]]), (x, yy) => {
        const d = (x - cx) * dir;
        if (yy > y + 45) return d < -1 ? 0.85 : d > 2 ? 0.3 : 0.55;
        const edge = yy < y + 24 ? d + 3 : yy < y + 34 ? d - 1 : d - 3;
        return edge < -2 ? 0.55 : edge < 2 ? 0.82 : edge < 4 ? 1 : 0.45;
      }));
      poly(P([[-6, 11], [-3, 10], [-2, 16], [1, 23], [6, 31], [1, 28], [-3, 21], [-7, 15]]), 0.12);
      const sole = P([[-7, 13], [-6, 19], [-1, 26], [1, 31], [0, 38], [-3, 45], [-3, 51]]);
      for (let i = 1; i < sole.length; i++) line(sole[i - 1][0], sole[i - 1][1], sole[i][0], sole[i][1], 0, 2);
      line(cx + 7 * dir, y + 36, cx + 4 * dir, y + 45, 1, 3);
      line(cx - 4, y + 46, cx + 4, y + 46, 0, 2);
      line(cx - 4, y + 51, cx + 5, y + 51, 0, 2);
      obj(() => seg(cx - 6 * dir, y + 17, cx + 4 * dir, y + 27, 1, 0.9), 1);
    };
    const a = 34 - 12 * swing, b = 34 + 12 * swing;
    const ya = 5 + 2 * depthZ, yb = 5 - 2 * depthZ;
    if (depthZ >= 0) { shoe(b, yb, -1); shoe(a, ya, 1); }
    else { shoe(a, ya, 1); shoe(b, yb, -1); }
    for (let i = 0; i < 3; i++) {
      const u = (t + i * 16) % 48;
      if (u < 8) spark([9, 58, 34][i], [16, 30, 62][i], u < 2 || u > 5 ? 3 : 5);
    }
  }

  return function(frame = 0) {
    layers[0].fill(-1);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    scene(mod(Math.floor(frame), 48));
    const L = layers[0];
    for (let j = 0, k = 0; j < S; j++) {
      for (let i = 0; i < S; i++, k++) {
        const v = L[k];
        out[k] = v < 0 ? 0 : v > BAYER[(j & 3) * 4 + (i & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pointe_shoes_mono;
},
function(){
const caipirinha_mono = (() => {
  // ライムのカイピリーニャ 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3.2, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const layers = [0, 1, 2].map(() => new Float32Array(N).fill(-1));
  let depth = 0, cur = layers[0], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const mod = (a, n) => ((a % n) + n) % n;

  function dot(i, j, v) {
    if (i < 2 || j < 2 || i > S - 3 || j > S - 3) return;
    cur[j * S + i] = v;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  function area(x0, y0, x1, y1, inside, tone) {
    const i0 = Math.max(2, Math.floor(O + x0 * K)), i1 = Math.min(S - 3, Math.ceil(O + x1 * K));
    const j0 = Math.max(2, Math.floor(O + y0 * K)), j1 = Math.min(S - 3, Math.ceil(O + y1 * K));
    const fn = typeof tone === "function";
    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5 - O) / K;
        if (!inside(x, y)) continue;
        const v = fn ? tone(x, y, i, j) : tone;
        if (v !== null) dot(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.45) / 1.35));
    });
  }
  function ring(cx, cy, rx, ry, w, tone, keep) {
    const ax = Math.max(0.1, rx - w / K), ay = Math.max(0.1, ry - w / K);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 &&
      ((x - cx) / ax) ** 2 + ((y - cy) / ay) ** 2 > 1 && (!keep || keep(x, y)), tone);
  }
  function rect(x, y, w, h, tone) {
    area(x, y, x + w, y + h, (a, b) => a >= x && a < x + w && b >= y && b < y + h, tone);
  }
  function poly(p, tone) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
      }
      return c;
    }, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const ux = x1 - x0, uy = y1 - y0, len = ux * ux + uy * uy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * ux + (y - y0) * uy) / len));
      return (x0 + k * ux - x) ** 2 + (y0 + k * uy - y) ** 2 <= r * r;
    }, tone);
  }
  function line(x0, y0, x1, y1, tone, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, tone);
  }
  function obj(fn, th = 2, ink = 0) {
    const under = cur, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const top = layers[++depth];
    cur = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = under; bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    depth--;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] < 0 || (top[k - 1] >= 0 && top[k + 1] >= 0 && top[k - S] >= 0 && top[k + S] >= 0)) continue;
        for (let b = -th; b <= th; b++) {
          for (let a = -th; a <= th; a++) {
            if (a * a + b * b <= th * th + 1 && top[k + b * S + a] < 0) dot(i + a, j + b, ink);
          }
        }
      }
    }
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] >= 0) { dot(i, j, top[k]); top[k] = -1; }
      }
    }
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1 - Math.abs((x - x0) / (x1 - x0) - 0.33) * 1.45));
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(O + x * K), Y = Math.round(O + y * K);
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let e = -1; e <= 1; e++) { dot(X + k, Y + e, 0); dot(X + e, Y + k, 0); }
    }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }

  function scene(t) {
    const u = t % 16;
    const down = u < 4 ? u * 2 : u < 8 ? 8 : u < 12 ? 8 - (u - 7) * 2 : 0;
    const crush = u >= 3 && u < 9;
    const wedge = (cx, cy, r, a) => {
      const side = (x, y) => (x - cx) * Math.sin(a) - (y - cy) * Math.cos(a);
      obj(() => ell(cx, cy, r, r, (x, y) => {
        const s = side(x, y);
        if (s < -1) return null;
        const d = Math.hypot(x - cx, y - cy);
        if (d > r - 1.5) return mod(x * 7 + y * 5, 3) < 1 ? 0.55 : 0.12;
        if (d > r - 2.8 || s < 0.2) return 1;
        return mod(Math.atan2(y - cy, x - cx) * 2.2, 1) < 0.18 || d < 1 ? 1 : 0.5;
      }));
    };
    obj(() => {
      poly([[11, 29], [57, 29], [52.5, 62], [15.5, 62]], (x, y) => y > 56.5 ? (mod(x, 6) < 2 ? 1 : x > 42 ? 0.3 : 0.65) : x < 15.5 ? 1 : x > 50 ? 0.55 : 0.93);
    });
    poly([[15, 36], [53, 36], [50, 56], [18, 56]], (x, y) => x > 44 ? 0.3 : mod(x * 3 + y * 5, 23) < 3 ? 0.9 : y > 50 ? 0.38 : 0.55);
    line(15, 36, 53, 36, 0, 2);
    const ice = [[20, 44], [29, 49], [40, 48], [46.5, 41], [35, 41], [23, 52], [44, 52]];
    ice.forEach(([x, y], i) => {
      const dy = crush && i % 2 ? 1 : 0;
      obj(() => poly([[x - 4, y - 2 + dy], [x + 1, y - 4 + dy], [x + 5, y + dy], [x, y + 3 + dy]], (a, b) => a + b < x + y - 2 ? 1 : a > x + 2 ? 0.55 : 0.85), 1);
    });
    wedge(22, 39 + (crush ? 2 : 0), 8.5, -0.5 + (crush ? 0.25 : 0));
    wedge(45, 46 - (crush ? 1 : 0), 7.2, 0.7);
    wedge(31, 49 + (crush ? 1 : 0), 6.8, 3.3);
    obj(() => {
      const y = 6 + down;
      seg(48, y, 36, y + 24, 3.6, (x, yy) => x + (yy - y) * 0.5 < 47 ? 0.9 : x + (yy - y) * 0.5 > 50 ? 0.25 : 0.6);
      seg(37.5, y + 21, 34.5, y + 27, 4.8, (x, yy) => mod((yy - y) * 1 - x * 0.5, 3) < 0.8 ? 0.1 : x + (yy - y) * 0.5 < 48 ? 0.8 : 0.4);
      ball(48, y + 1, 4.2, 3.7, 0.25, 1);
    });
    line(14, 32, 16.5, 53, 1, 2.5);
    obj(() => rect(11, 28, 46, 2, x => x < 30 ? 1 : 0.7), 1);
    wedge(14, 27, 8.2, -0.9);
    if (u >= 4 && u < 14) {
      const k = u - 4;
      for (const [vx, vy, x0] of [[-1.9, -2.6, 33], [-1.1, -3.2, 34], [1.2, -3.0, 38], [2.0, -2.2, 40], [0.5, -3.4, 37], [-0.5, -2.4, 31]]) {
        const x = x0 + vx * k * 1.2, y = 31 + vy * k + 0.35 * k * k;
        if (y < 29 && y > 3) obj(() => ell(x, y, 1.2, 1.3, 1), 1);
      }
    }
  }

  return function(frame = 0) {
    layers[0].fill(-1);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    scene(mod(Math.floor(frame), 48));
    const L = layers[0];
    for (let j = 0, k = 0; j < S; j++) {
      for (let i = 0; i < S; i++, k++) {
        const v = L[k];
        out[k] = v < 0 ? 0 : v > BAYER[(j & 3) * 4 + (i & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return caipirinha_mono;
},
function(){
const moscow_mule_mono = (() => {
  // 銅マグのモスコミュール 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3.2, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const layers = [0, 1, 2].map(() => new Float32Array(N).fill(-1));
  let depth = 0, cur = layers[0], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const mod = (a, n) => ((a % n) + n) % n;

  function dot(i, j, v) {
    if (i < 2 || j < 2 || i > S - 3 || j > S - 3) return;
    cur[j * S + i] = v;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  function area(x0, y0, x1, y1, inside, tone) {
    const i0 = Math.max(2, Math.floor(O + x0 * K)), i1 = Math.min(S - 3, Math.ceil(O + x1 * K));
    const j0 = Math.max(2, Math.floor(O + y0 * K)), j1 = Math.min(S - 3, Math.ceil(O + y1 * K));
    const fn = typeof tone === "function";
    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5 - O) / K;
        if (!inside(x, y)) continue;
        const v = fn ? tone(x, y, i, j) : tone;
        if (v !== null) dot(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.45) / 1.35));
    });
  }
  function ring(cx, cy, rx, ry, w, tone, keep) {
    const ax = Math.max(0.1, rx - w / K), ay = Math.max(0.1, ry - w / K);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 &&
      ((x - cx) / ax) ** 2 + ((y - cy) / ay) ** 2 > 1 && (!keep || keep(x, y)), tone);
  }
  function rect(x, y, w, h, tone) {
    area(x, y, x + w, y + h, (a, b) => a >= x && a < x + w && b >= y && b < y + h, tone);
  }
  function poly(p, tone) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
      }
      return c;
    }, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const ux = x1 - x0, uy = y1 - y0, len = ux * ux + uy * uy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * ux + (y - y0) * uy) / len));
      return (x0 + k * ux - x) ** 2 + (y0 + k * uy - y) ** 2 <= r * r;
    }, tone);
  }
  function line(x0, y0, x1, y1, tone, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, tone);
  }
  function obj(fn, th = 2, ink = 0) {
    const under = cur, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const top = layers[++depth];
    cur = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = under; bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    depth--;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] < 0 || (top[k - 1] >= 0 && top[k + 1] >= 0 && top[k - S] >= 0 && top[k + S] >= 0)) continue;
        for (let b = -th; b <= th; b++) {
          for (let a = -th; a <= th; a++) {
            if (a * a + b * b <= th * th + 1 && top[k + b * S + a] < 0) dot(i + a, j + b, ink);
          }
        }
      }
    }
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] >= 0) { dot(i, j, top[k]); top[k] = -1; }
      }
    }
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1 - Math.abs((x - x0) / (x1 - x0) - 0.33) * 1.45));
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(O + x * K), Y = Math.round(O + y * K);
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let e = -1; e <= 1; e++) { dot(X + k, Y + e, 0); dot(X + e, Y + k, 0); }
    }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }

  function scene(t) {
    obj(() => {
      seg(44, 29, 55, 31, 3, (x, y) => y < 29.5 ? 1 : 0.6);
      seg(55, 31, 57, 44, 3, x => x < 56 ? 0.85 : 0.35);
      seg(57, 44, 44, 54, 3, (x, y) => y > 49 ? 0.3 : 0.55);
    });
    obj(() => poly([[11, 24], [47, 24], [47, 56], [43, 61.5], [15, 61.5], [11, 56]], (x, y) => {
      const facet = Math.floor((x - 11) / 6);
      const row = mod(Math.floor((y - 24 + (facet % 2) * 5) / 10), 2);
      if (mod(x - 11, 6) < 0.7) return facet < 2 ? 1 : 0.1;
      if (y > 56) return y < 57.2 ? 0 : 0.6;
      return [[0.7, 0.85], [0.95, 1], [0.75, 0.85], [0.55, 0.65], [0.4, 0.5], [0.22, 0.32], [0.15, 0.2]][facet][row];
    }));
    obj(() => ell(29, 23, 19, 5.2, 1), 1);
    ell(29, 23, 15.5, 3.6, 0.08);
    const cube = (x, y) => obj(() => poly([[x - 5, y - 4], [x + 3, y - 6], [x + 6, y + 1], [x - 2, y + 4]], (a, b) => a + b < x + y - 4 ? 1 : a - b > x - y + 5 ? 0.45 : 0.8));
    const bob = t % 24 < 12 ? 0 : 1;
    cube(22, 20 + bob);
    cube(34, 19 - bob);
    obj(() => ell(43, 17, 9, 9, (x, y) => {
      const d = Math.hypot(x - 43, y - 17);
      if (d > 7.4) return mod(x * 7 + y * 5, 3) < 1 ? 0.6 : 0.1;
      if (d > 6.1) return 1;
      const a = Math.atan2(y - 17, x - 43);
      return d < 1.2 || Math.abs(mod(a + 6.3, 1.047) - 0.52) > 0.38 ? 1 : 0.55;
    }));
    const leaf = (x, y) => mod(x + y, 3) < 1 ? 0.8 : 0.2;
    obj(() => ell(14, 17, 5.2, 3, leaf));
    obj(() => ell(18, 13.5, 3, 5, leaf));
    line(10, 17, 18, 17, 1, 1.5);
    line(18, 10, 18, 17, 1, 1.5);
    obj(() => ring(29, 24, 19, 4.6, 2.5, x => x < 28 ? 1 : 0.7, (x, y) => y > 24), 1);
    for (const [x, y, o] of [[16, 31, 0], [28, 37, 17], [37, 30, 31], [22, 44, 40], [41, 41, 9]]) {
      const u = (t + o) % 48;
      const fall = u < 16 ? 0 : Math.pow((u - 16) / 32, 1.6) * (57 - y);
      if (fall > 3) line(x, y, x, y + Math.min(fall, 9) - (fall > 9 ? 0 : 2), 1, 1.5);
      obj(() => {
        ell(x, y + fall + 0.5, 1.4, 1.6, 1);
      }, 1);
    }
    for (const q of [[19, 50], [33, 52], [26, 31], [38, 50], [14, 41]]) {
      ell(q[0] + 0.5, q[1] + 0.6, 1.1, 1.1, 0);
      ell(q[0], q[1], 0.8, 0.8, 1);
    }
    for (const [x, y, o] of [[20, 12, 0], [29, 10, 7], [36, 12, 3], [25, 8, 12], [55, 21, 9], [9, 24, 5]]) {
      const u = (t + o) % 16;
      const by = y - u / 3;
      if (u < 9) obj(() => ell(x, by, u < 4 ? 0.9 : 1.3, u < 4 ? 0.9 : 1.3, 1), 1);
      else if (u < 12) obj(() => {
        for (const [dx, dy] of [[-2.2, 0], [2.2, 0], [0, -2.2], [-1.5, -1.5], [1.5, -1.5]]) ell(x + dx, by + dy, 0.55, 0.55, 1);
      }, 1);
    }
  }

  return function(frame = 0) {
    layers[0].fill(-1);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    scene(mod(Math.floor(frame), 48));
    const L = layers[0];
    for (let j = 0, k = 0; j < S; j++) {
      for (let i = 0; i < S; i++, k++) {
        const v = L[k];
        out[k] = v < 0 ? 0 : v > BAYER[(j & 3) * 4 + (i & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moscow_mule_mono;
},
function(){
const cendol_mono = (() => {
  // 緑麺のチェンドル 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3.2, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const layers = [0, 1, 2].map(() => new Float32Array(N).fill(-1));
  let depth = 0, cur = layers[0], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const mod = (a, n) => ((a % n) + n) % n;

  function dot(i, j, v) {
    if (i < 2 || j < 2 || i > S - 3 || j > S - 3) return;
    cur[j * S + i] = v;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  function area(x0, y0, x1, y1, inside, tone) {
    const i0 = Math.max(2, Math.floor(O + x0 * K)), i1 = Math.min(S - 3, Math.ceil(O + x1 * K));
    const j0 = Math.max(2, Math.floor(O + y0 * K)), j1 = Math.min(S - 3, Math.ceil(O + y1 * K));
    const fn = typeof tone === "function";
    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5 - O) / K;
        if (!inside(x, y)) continue;
        const v = fn ? tone(x, y, i, j) : tone;
        if (v !== null) dot(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.45) / 1.35));
    });
  }
  function ring(cx, cy, rx, ry, w, tone, keep) {
    const ax = Math.max(0.1, rx - w / K), ay = Math.max(0.1, ry - w / K);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 &&
      ((x - cx) / ax) ** 2 + ((y - cy) / ay) ** 2 > 1 && (!keep || keep(x, y)), tone);
  }
  function rect(x, y, w, h, tone) {
    area(x, y, x + w, y + h, (a, b) => a >= x && a < x + w && b >= y && b < y + h, tone);
  }
  function poly(p, tone) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
      }
      return c;
    }, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const ux = x1 - x0, uy = y1 - y0, len = ux * ux + uy * uy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * ux + (y - y0) * uy) / len));
      return (x0 + k * ux - x) ** 2 + (y0 + k * uy - y) ** 2 <= r * r;
    }, tone);
  }
  function line(x0, y0, x1, y1, tone, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, tone);
  }
  function obj(fn, th = 2, ink = 0) {
    const under = cur, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const top = layers[++depth];
    cur = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = under; bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    depth--;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] < 0 || (top[k - 1] >= 0 && top[k + 1] >= 0 && top[k - S] >= 0 && top[k + S] >= 0)) continue;
        for (let b = -th; b <= th; b++) {
          for (let a = -th; a <= th; a++) {
            if (a * a + b * b <= th * th + 1 && top[k + b * S + a] < 0) dot(i + a, j + b, ink);
          }
        }
      }
    }
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] >= 0) { dot(i, j, top[k]); top[k] = -1; }
      }
    }
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1 - Math.abs((x - x0) / (x1 - x0) - 0.33) * 1.45));
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(O + x * K), Y = Math.round(O + y * K);
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let e = -1; e <= 1; e++) { dot(X + k, Y + e, 0); dot(X + e, Y + k, 0); }
    }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }

  function scene(t) {
    const ph = t / 48 * TAU;
    obj(() => {
      ell(33.5, 60.2, 14, 2.4, 0.8);
      rect(29, 56, 9, 4, x => x < 32 ? 1 : 0.45);
    });
    obj(() => poly([[15, 14], [51, 14], [46, 58], [20, 58]], (x, y) => x < 19 ? 1 : x > 45 ? 0.55 : 0.92));
    poly([[17.5, 19], [49.5, 19], [46, 55.5], [21, 55.5]], (x, y) => {
      const dx = (x - 33.5) / 16, dy = (y - 41) / 14;
      const r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const swirl = Math.sin(a * 2 + r * 8 - ph * 3);
      if (y > 47 + 2 * Math.sin(x * 0.3 + ph * 2)) return y > 51 ? 0 : swirl > 0.4 ? 0.4 : 0.1;
      if (r < 1 && swirl > 0.72 && y > 27) return r < 0.55 ? 0.3 : 0.5;
      return x > 43 ? 0.85 : 1;
    });
    for (let i = 0; i < 6; i++) {
      const y0 = 29 + i * 3.7;
      const from = 21 + (i * 5) % 7, to = 47 - (i * 3) % 6;
      const wav = x => y0 + Math.sin(x * 0.5 + i * 2 - ph * 2) * 1.7;
      for (const [r, tone] of [[1.5, 0], [0.7, i % 2 ? 0.55 : 0.75]]) {
        for (let x = from; x < to; x += 2) {
          const nx = Math.min(to, x + 2);
          seg(x, wav(x), nx, wav(nx), r, tone);
        }
      }
    }
    [[24, 19], [33, 17], [43, 20]].forEach(([x, y], i) => {
      const d = Math.sin(ph * 2 + i * 2);
      obj(() => poly([[x - 4, y - 2 + d], [x + 2, y - 4 + d], [x + 5, y + 1 + d], [x - 1, y + 3 + d]], (a, b) => a + b < x + y - 3 ? 1 : a > x + 2 ? 0.45 : 0.82));
    });
    const sx = 33 + 9 * Math.sin(ph * 2), hx = 44 + 5.4 * Math.sin(ph * 2);
    obj(() => {
      seg(hx, 8, sx, 34, 1.6, x => x < hx - 5 ? 0.85 : 0.6);
      ball(hx, 8, 3.2, 3.7, 0.25, 1);
      ball(sx, 37, 3.8, 5.2, 0.25, 1);
    });
    line(19, 18, 22.5, 50, 1, 2.5);
    obj(() => rect(15, 13, 36, 2, x => x < 30 ? 1 : 0.6), 1);
    for (let i = 0; i < 4; i++) {
      const u = (t + i * 12) % 48;
      const x = [18.5, 48, 45, 22][i], y = 20 + u / 2;
      if (y < 44) obj(() => ell(x, y, 0.9, 1.4, 1), 1);
    }
  }

  return function(frame = 0) {
    layers[0].fill(-1);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    scene(mod(Math.floor(frame), 48));
    const L = layers[0];
    for (let j = 0, k = 0; j < S; j++) {
      for (let i = 0; i < S; i++, k++) {
        const v = L[k];
        out[k] = v < 0 ? 0 : v > BAYER[(j & 3) * 4 + (i & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cendol_mono;
},
function(){
const siphon_coffee_mono = (() => {
  // サイフォンで淹れる珈琲 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3.2, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const layers = [0, 1, 2].map(() => new Float32Array(N).fill(-1));
  let depth = 0, cur = layers[0], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const mod = (a, n) => ((a % n) + n) % n;

  function dot(i, j, v) {
    if (i < 2 || j < 2 || i > S - 3 || j > S - 3) return;
    cur[j * S + i] = v;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  function area(x0, y0, x1, y1, inside, tone) {
    const i0 = Math.max(2, Math.floor(O + x0 * K)), i1 = Math.min(S - 3, Math.ceil(O + x1 * K));
    const j0 = Math.max(2, Math.floor(O + y0 * K)), j1 = Math.min(S - 3, Math.ceil(O + y1 * K));
    const fn = typeof tone === "function";
    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5 - O) / K;
        if (!inside(x, y)) continue;
        const v = fn ? tone(x, y, i, j) : tone;
        if (v !== null) dot(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.45) / 1.35));
    });
  }
  function ring(cx, cy, rx, ry, w, tone, keep) {
    const ax = Math.max(0.1, rx - w / K), ay = Math.max(0.1, ry - w / K);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 &&
      ((x - cx) / ax) ** 2 + ((y - cy) / ay) ** 2 > 1 && (!keep || keep(x, y)), tone);
  }
  function rect(x, y, w, h, tone) {
    area(x, y, x + w, y + h, (a, b) => a >= x && a < x + w && b >= y && b < y + h, tone);
  }
  function poly(p, tone) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
      }
      return c;
    }, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const ux = x1 - x0, uy = y1 - y0, len = ux * ux + uy * uy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * ux + (y - y0) * uy) / len));
      return (x0 + k * ux - x) ** 2 + (y0 + k * uy - y) ** 2 <= r * r;
    }, tone);
  }
  function line(x0, y0, x1, y1, tone, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, tone);
  }
  function obj(fn, th = 2, ink = 0) {
    const under = cur, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const top = layers[++depth];
    cur = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = under; bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    depth--;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] < 0 || (top[k - 1] >= 0 && top[k + 1] >= 0 && top[k - S] >= 0 && top[k + S] >= 0)) continue;
        for (let b = -th; b <= th; b++) {
          for (let a = -th; a <= th; a++) {
            if (a * a + b * b <= th * th + 1 && top[k + b * S + a] < 0) dot(i + a, j + b, ink);
          }
        }
      }
    }
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] >= 0) { dot(i, j, top[k]); top[k] = -1; }
      }
    }
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1 - Math.abs((x - x0) / (x1 - x0) - 0.33) * 1.45));
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(O + x * K), Y = Math.round(O + y * K);
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let e = -1; e <= 1; e++) { dot(X + k, Y + e, 0); dot(X + e, Y + k, 0); }
    }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }

  function scene(t) {
    const up = t < 16 ? t / 15 : t < 32 ? 1 : 1 - (t - 32) / 15;
    obj(() => {
      rect(50, 14, 5, 45, x => cyl(50, 55, 0.15, 1)(x));
      rect(40, 23, 12, 3, (x, y) => y < 24.2 ? 0.95 : 0.3);
      rect(12, 58.5, 45, 4.5, (x, y) => y < 60 ? 0.9 : x > 40 ? 0.2 : 0.5);
    });
    const amber = t >= 32 || t < 3;
    obj(() => ell(29, 39, 13, 12, (x, y) => x < 24 ? 1 : 0.88));
    const level = 33 + up * 16;
    ell(29, 39, 11.3, 10.3, (x, y) => {
      if (y < level) return null;
      if (y < level + 1.2) return 1;
      if (amber) return x > 35 || y > 46 ? 0.1 : 0.28;
      return x > 35 ? 0.5 : 0.7;
    });
    if (level < 49) line(29 - 9, level, 29 + 9, level, 0, 1.5);
    obj(() => {
      rect(19, 7, 21, 20, x => x < 22.5 ? 1 : x > 36 ? 0.55 : 0.92);
      ell(29.5, 7, 11.5, 2.6, 1);
      poly([[19, 26], [40, 26], [33, 29.5], [26, 29.5]], 0.6);
      rect(25, 28.5, 10, 3, x => x < 28 ? 0.6 : 0.2);
    });
    ell(29.5, 7, 9, 1.3, 0.4);
    const h = up * 14;
    if (h > 0.5) {
      rect(21, 26 - h, 17.5, h, (x, y) => {
        if (y < 27.2 - h) return 1;
        if (t >= 22) return x > 33 ? 0.05 : 0.2;
        return mod(x + y + t, 9) < 2 ? 0.7 : x > 33 ? 0.15 : 0.32;
      });
      line(21, 26 - h, 38.5, 26 - h, 0, 1.5);
    }
    const moving = t < 16 || t >= 32;
    rect(27.6, 25, 3.8, 22, (x, y) => x < 28.4 || x > 30.6 ? 0 : moving && mod(y + (t < 16 ? t : -t) * 2, 5) < 2.5 ? 0.15 : 0.95);
    line(21.5, 9, 21.5, 23, 1, 2.5);
    line(20, 34, 18, 41, 1, 2.5);
    if (t >= 12 && t < 32) {
      for (let i = 0; i < 6; i++) {
        const y = 24 - ((t * 2 + i * 5) % 12);
        if (y > 27.5 - h) ring(23 + (i * 5) % 14, y, 1.3, 1.3, 1.5, 1);
      }
    }
    obj(() => {
      rect(21, 57, 17, 2.6, (x, y) => y < 58 ? 0.9 : 0.35);
      ell(29.5, 57, 6, 2, 0.7);
    });
    const fh = t < 32 ? 6 + (t % 4 < 2 ? 1 : 0) : 3.4 + (t % 4 < 2 ? 1 : 0);
    const sway = [0, 1, 0, -1][Math.floor(t / 2) % 4];
    obj(() => {
      poly([[26, 54.5], [29.5 + sway, 54 - fh], [33, 54.5]], 0.75);
      ell(29.5, 54.5, 3.5, 2, 0.75);
    });
    poly([[28, 55], [29.5 + sway, 57 - fh], [31, 55]], 1);
    if (t >= 16) {
      for (let i = 0; i < 2; i++) {
        const u = (t + i * 8) % 16;
        const x = 14 - i * 4 + Math.sin(u / 2);
        const y = 20 - u;
        if (y > 3) obj(() => {
          line(x, y + 1.5, x + 1, y, 1, 2.5);
          line(x + 1, y, x, y - 1.5, 1, 2.5);
        }, 1);
      }
    }
  }

  return function(frame = 0) {
    layers[0].fill(-1);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    scene(mod(Math.floor(frame), 48));
    const L = layers[0];
    for (let j = 0, k = 0; j < S; j++) {
      for (let i = 0; i < S; i++, k++) {
        const v = L[k];
        out[k] = v < 0 ? 0 : v > BAYER[(j & 3) * 4 + (i & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return siphon_coffee_mono;
},
function(){
const steppe_ger_view_mono = (() => {
  // 草原と白い天幕の朝 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3.2, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const layers = [0, 1, 2].map(() => new Float32Array(N).fill(-1));
  let depth = 0, cur = layers[0], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const mod = (a, n) => ((a % n) + n) % n;

  function dot(i, j, v) {
    if (i < 2 || j < 2 || i > S - 3 || j > S - 3) return;
    cur[j * S + i] = v;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  function area(x0, y0, x1, y1, inside, tone) {
    const i0 = Math.max(2, Math.floor(O + x0 * K)), i1 = Math.min(S - 3, Math.ceil(O + x1 * K));
    const j0 = Math.max(2, Math.floor(O + y0 * K)), j1 = Math.min(S - 3, Math.ceil(O + y1 * K));
    const fn = typeof tone === "function";
    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5 - O) / K;
        if (!inside(x, y)) continue;
        const v = fn ? tone(x, y, i, j) : tone;
        if (v !== null) dot(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.45) / 1.35));
    });
  }
  function ring(cx, cy, rx, ry, w, tone, keep) {
    const ax = Math.max(0.1, rx - w / K), ay = Math.max(0.1, ry - w / K);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 &&
      ((x - cx) / ax) ** 2 + ((y - cy) / ay) ** 2 > 1 && (!keep || keep(x, y)), tone);
  }
  function rect(x, y, w, h, tone) {
    area(x, y, x + w, y + h, (a, b) => a >= x && a < x + w && b >= y && b < y + h, tone);
  }
  function poly(p, tone) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
      }
      return c;
    }, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const ux = x1 - x0, uy = y1 - y0, len = ux * ux + uy * uy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * ux + (y - y0) * uy) / len));
      return (x0 + k * ux - x) ** 2 + (y0 + k * uy - y) ** 2 <= r * r;
    }, tone);
  }
  function line(x0, y0, x1, y1, tone, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, tone);
  }
  function obj(fn, th = 2, ink = 0) {
    const under = cur, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const top = layers[++depth];
    cur = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = under; bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    depth--;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] < 0 || (top[k - 1] >= 0 && top[k + 1] >= 0 && top[k - S] >= 0 && top[k + S] >= 0)) continue;
        for (let b = -th; b <= th; b++) {
          for (let a = -th; a <= th; a++) {
            if (a * a + b * b <= th * th + 1 && top[k + b * S + a] < 0) dot(i + a, j + b, ink);
          }
        }
      }
    }
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] >= 0) { dot(i, j, top[k]); top[k] = -1; }
      }
    }
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1 - Math.abs((x - x0) / (x1 - x0) - 0.33) * 1.45));
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(O + x * K), Y = Math.round(O + y * K);
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let e = -1; e <= 1; e++) { dot(X + k, Y + e, 0); dot(X + e, Y + k, 0); }
    }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }

  function scene(t) {
    const ph = t / 48 * TAU;
    const inPanel = (x, y) => x >= 5 && x <= 64 && y >= 8 && y <= 62 && !((x < 8 || x > 61) && (y < 11 || y > 59) && Math.hypot(x - (x < 35 ? 8 : 61), y - (y < 35 ? 11 : 59)) > 3);
    obj(() => area(5, 8, 64, 62, inPanel, (x, y) => y < 16 ? 0.45 : y < 22 ? 0.62 : y < 28 ? 0.78 : 0.9));
    ell(55, 15, 4.4, 4.4, 0);
    ell(55, 15, 3.4, 3.4, 1);
    const cloud = (bx, y, k) => {
      const x = mod(bx + t * 60 / 48 * k, 60) + 5;
      for (const o of [-60, 0, 60]) {
        const clip = (a, b) => inPanel(a, b) && b <= y + 1.4 ? (b >= y ? 0.82 : 1) : null;
        ell(x + o, y, 7.5, 2.7, clip); ell(x + o - 2, y - 2, 3.7, 3.2, clip); ell(x + o + 3, y - 1, 3.2, 2.7, clip);
      }
    };
    cloud(8, 17, 1);
    cloud(36, 26, 1);
    const hill = x => 33 - 3 * Math.sin((x - 5) / 13) - 1.2 * Math.sin(x / 5);
    area(5, 27, 64, 37, (x, y) => inPanel(x, y) && y > hill(x), (x, y) => y < hill(x) + 1 ? 0 : 0.35);
    area(5, 36, 64, 62, inPanel, (x, y) => {
      if (y < 37) return 0.05;
      const wave = Math.sin(x * 0.28 + y * 0.55 - ph * 3);
      return wave > 0.8 ? 0.95 : wave < -0.85 ? 0.3 : y < 46 ? 0.75 : 0.55;
    });
    obj(() => {
      poly([[10, 39.5], [16, 33], [24, 29.5], [32, 33], [38.5, 39.5]], x => x > 30 ? 0.75 : 1);
      rect(11, 39, 27, 11.5, x => x > 31 ? 0.75 : 1);
    });
    rect(11, 39, 27, 2.6, x => mod(x, 3.6) < 1.8 ? 0 : 0.55);
    line(11, 39, 38, 39, 0, 1.5);
    line(11, 47, 38, 47, 0, 1.5);
    obj(() => rect(20.5, 42, 8, 8.5, 0.12), 1);
    line(24.5, 42.5, 24.5, 50, 0.9, 1.5);
    obj(() => rect(21.5, 28, 5.5, 2.4, 0.4), 1);
    line(24, 31, 15, 38.5, 0.25, 1.5);
    line(24, 31, 33, 38.5, 0.25, 1.5);
    for (let i = 0; i < 4; i++) {
      const u = (t + i * 12) % 48;
      const x = 25 + u / 6 + (i % 2), y = 26.5 - u / 4;
      if (y > 15) obj(() => ell(x, y, 1 + u / 40, 1 + u / 50, 1), 1);
    }
    const horse = (x, y, graze) => {
      const hx = x - 7, hy = graze ? y + 3.5 : y - 6.5;
      obj(() => {
        ell(x, y, 5.4, 2.9, 0.08);
        seg(x - 3.5, y - 1, hx + 1, hy, 1.5, 0.08);
        seg(hx, hy, hx - 2.4, hy + 2.2, 1.2, 0.08);
        poly([[hx, hy - 0.5], [hx + 1.2, hy - 3], [hx + 2, hy]], 0.08);
        for (const lx of [-4, -2, 2, 4]) line(x + lx, y + 1.5, x + lx, y + 6.5, 0.08, 2.5);
        seg(x + 5, y - 1, x + 7.5, y + 3 + Math.sin(ph * 4 + x), 0.9, 0.08);
      }, 1, 1);
    };
    horse(52, 39, t < 24);
    horse(50.5, 52, t >= 16 && t < 40);
    for (const q of [[9, 56], [18, 58], [29, 55], [36, 58.5], [59, 58], [13, 51]]) {
      const s = Math.sin(ph * 3 + q[0]);
      line(q[0], q[1] + 2.5, q[0] + s, q[1], 0, 1.5);
      obj(() => ell(q[0] + s, q[1], 0.9, 0.9, 1), 1);
    }
  }

  return function(frame = 0) {
    layers[0].fill(-1);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    scene(mod(Math.floor(frame), 48));
    const L = layers[0];
    for (let j = 0, k = 0; j < S; j++) {
      for (let i = 0; i < S; i++, k++) {
        const v = L[k];
        out[k] = v < 0 ? 0 : v > BAYER[(j & 3) * 4 + (i & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return steppe_ger_view_mono;
},
function(){
const sky_whale_night_mono = (() => {
  // 夜空を泳ぐ大鯨 1bit 12fps 48コマ
  const S = 156, K = 2.2, O = 3.2, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const layers = [0, 1, 2].map(() => new Float32Array(N).fill(-1));
  let depth = 0, cur = layers[0], bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const mod = (a, n) => ((a % n) + n) % n;

  function dot(i, j, v) {
    if (i < 2 || j < 2 || i > S - 3 || j > S - 3) return;
    cur[j * S + i] = v;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  function area(x0, y0, x1, y1, inside, tone) {
    const i0 = Math.max(2, Math.floor(O + x0 * K)), i1 = Math.min(S - 3, Math.ceil(O + x1 * K));
    const j0 = Math.max(2, Math.floor(O + y0 * K)), j1 = Math.min(S - 3, Math.ceil(O + y1 * K));
    const fn = typeof tone === "function";
    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5 - O) / K;
        if (!inside(x, y)) continue;
        const v = fn ? tone(x, y, i, j) : tone;
        if (v !== null) dot(i, j, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, tone) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, tone);
  }
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.45) / 1.35));
    });
  }
  function ring(cx, cy, rx, ry, w, tone, keep) {
    const ax = Math.max(0.1, rx - w / K), ay = Math.max(0.1, ry - w / K);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 &&
      ((x - cx) / ax) ** 2 + ((y - cy) / ay) ** 2 > 1 && (!keep || keep(x, y)), tone);
  }
  function rect(x, y, w, h, tone) {
    area(x, y, x + w, y + h, (a, b) => a >= x && a < x + w && b >= y && b < y + h, tone);
  }
  function poly(p, tone) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    area(x0, y0, x1, y1, (x, y) => {
      let c = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
      }
      return c;
    }, tone);
  }
  function seg(x0, y0, x1, y1, r, tone) {
    const ux = x1 - x0, uy = y1 - y0, len = ux * ux + uy * uy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * ux + (y - y0) * uy) / len));
      return (x0 + k * ux - x) ** 2 + (y0 + k * uy - y) ** 2 <= r * r;
    }, tone);
  }
  function line(x0, y0, x1, y1, tone, w = 2) {
    seg(x0, y0, x1, y1, w / 2 / K, tone);
  }
  function obj(fn, th = 2, ink = 0) {
    const under = cur, ox0 = bx0, oy0 = by0, ox1 = bx1, oy1 = by1;
    const top = layers[++depth];
    cur = top; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = under; bx0 = ox0; by0 = oy0; bx1 = ox1; by1 = oy1;
    depth--;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] < 0 || (top[k - 1] >= 0 && top[k + 1] >= 0 && top[k - S] >= 0 && top[k + S] >= 0)) continue;
        for (let b = -th; b <= th; b++) {
          for (let a = -th; a <= th; a++) {
            if (a * a + b * b <= th * th + 1 && top[k + b * S + a] < 0) dot(i + a, j + b, ink);
          }
        }
      }
    }
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * S + i;
        if (top[k] >= 0) { dot(i, j, top[k]); top[k] = -1; }
      }
    }
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * Math.max(0, Math.min(1, 1 - Math.abs((x - x0) / (x1 - x0) - 0.33) * 1.45));
  }
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(O + x * K), Y = Math.round(O + y * K);
    for (let k = -r - 1; k <= r + 1; k++) {
      for (let e = -1; e <= 1; e++) { dot(X + k, Y + e, 0); dot(X + e, Y + k, 0); }
    }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1); dot(X, Y + k, 1); }
    if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }

  function scene(t) {
    const ph = t / 48 * TAU;
    const inPanel = (x, y) => x >= 5 && x <= 64 && y >= 6 && y <= 63 && !((x < 9 || x > 60) && (y < 10 || y > 59) && Math.hypot(x - (x < 35 ? 9 : 60), y - (y < 35 ? 10 : 59)) > 4);
    obj(() => area(5, 6, 64, 63, inPanel, (x, y) => {
      const band = y + Math.sin(x * 0.14) * 4;
      return band < 22 ? 0 : band < 40 ? 0.07 : 0.13;
    }));
    for (let i = 0; i < 26; i++) {
      const x = 7 + (i * 37) % 56, y = 8 + (i * 23) % 40;
      const tw = (t + i * 7) % 24;
      ell(x, y, tw < 6 ? 0.8 : 0.45, tw < 6 ? 0.8 : 0.45, 1);
      if (tw < 3 && i % 4 === 0) spark(x, y, 4);
    }
    ell(55, 14, 4.8, 4.8, 1);
    ell(52.8, 12.8, 4, 4, 0);
    const bob = 1.6 * Math.sin(ph);
    const flap = Math.sin(ph * 2);
    const ty = 26 + bob + flap * 5;
    obj(() => obj(() => {
      poly([[37, 24 + bob], [50, 27 + bob + flap * 2], [57, ty - 1], [57, ty + 3], [48, 34 + bob + flap * 2], [37, 39 + bob]], (x, y) => y < ty + 1 ? 0.55 : 0.35);
      poly([[54, ty], [57.5, ty - 8], [63, ty - 9.5], [60.5, ty - 2], [59, ty + 1]], 0.75);
      poly([[54, ty + 1], [59, ty], [63, ty + 5], [62, ty + 8.5], [57, ty + 5]], 0.5);
    }), 1, 1);
    obj(() => obj(() => {
      ell(27, 30 + bob, 19, 12, (x, y) => y < 24 + bob ? 0.75 : y < 31 + bob ? 0.55 : 0.35);
      ell(26, 37 + bob, 17, 6, (x, y) => y < 36 + bob ? null : mod(y - bob, 2) < 1 ? 0.45 : 1);
    }), 1, 1);
    line(10, 35.5 + bob, 29, 35 + bob, 0, 2);
    ell(17, 30 + bob, 2.4, 2.4, 1);
    ell(17.2, 30.2 + bob, 1.5, 1.5, 0);
    for (let k = 0; k < 6; k++) ell(20 + k * 4, 21.5 + bob + Math.abs(k - 2) * 0.8, 1, 0.8, 1);
    const f = 3 * Math.sin(ph * 2 - 1);
    obj(() => obj(() => poly([[27, 36 + bob], [34, 35 + bob], [40.5, 45.5 + bob + f], [35, 46.5 + bob + f]], (x, y) => y > 41 + bob ? 0.4 : 0.65)), 1, 1);
    for (let i = 0; i < 9; i++) {
      const u = (t + i * 16 / 3) % 24;
      const x = 40 + u + (i % 3) * 2;
      const y = 40 + bob + Math.sin(u * 0.4 + i) * 3 + (i % 3) * 3 - 2;
      if (x < 62) {
        const r = u < 8 ? 1.1 : u < 16 ? 0.8 : 0.5;
        ell(x, y, r, r, 1);
      }
    }
    if (t < 12) for (let k = 0; k < 3; k++) {
      ell(23 - k * 2, 15 + bob - (t % 4) * 0.8 - k, 0.8, 0.8, 1);
      ell(27 + k * 2, 15 + bob - (t % 4) * 0.8 - k, 0.8, 0.8, 1);
    }
    [[5, 56, 8], [13, 53, 7], [20, 57, 9], [29, 54, 6], [35, 58, 8], [43, 52, 7], [50, 56, 8], [58, 54, 6]].forEach(([x, y, w], i) => {
      obj(() => {
        area(x, y, x + w, 63, (a, b) => a >= x && a < x + w && b >= y && inPanel(a, b), 0);
        poly([[x, y], [x + w / 2, y - 4], [x + w, y]], 0.3);
      }, 1, 0.7);
      for (let k = 0; k < 2; k++) {
        const wx = x + 1 + k * 3.2, wy = y + 1.5 + ((i + k) % 2) * 2;
        const on = (t + i * 11 + k * 17) % 48 < 40;
        area(wx, wy, wx + 2, wy + 2, (a, b) => inPanel(a, b) && a >= wx && a < wx + 2 && b >= wy && b < wy + 2, on ? 1 : 0.25);
      }
    });
  }

  return function(frame = 0) {
    layers[0].fill(-1);
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    scene(mod(Math.floor(frame), 48));
    const L = layers[0];
    for (let j = 0, k = 0; j < S; j++) {
      for (let i = 0; i < S; i++, k++) {
        const v = L[k];
        out[k] = v < 0 ? 0 : v > BAYER[(j & 3) * 4 + (i & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sky_whale_night_mono;
}
]);
