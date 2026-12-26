window.pixelBatch("5141-mono",[
function(){
const chapel_light_mono = (() => {
  // 光さす石の礼拝堂内 1bit 12fps 48コマ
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
      const wall = (x, y) => {
        const off = Math.floor(y / 6) % 2 * 5;
        return mod(y, 6) < 0.7 || mod(x + off, 10) < 0.7 ? 0 : mod(x * 3 + y, 19) < 3 ? 0.42 : 0.25;
      };
      ell(34.5, 32, 27, 26, (x, y) => y <= 32 ? wall(x, y) : null);
      rect(7.5, 32, 54, 32, wall);
    });
    rect(7.5, 49, 54, 15, (x, y) => {
      const d = (x - 35) / (y - 40);
      return mod(d * 2.2, 1) < 0.14 || mod(y - 49, 5.5) < 0.6 ? 0.05 : 0.38;
    });
    for (const x of [9, 54]) {
      obj(() => {
        rect(x, 22, 6, 33, a => cyl(x, x + 6, 0.2, 1)(a));
        rect(x - 1, 19.5, 8, 3.5, 0.9);
        rect(x - 1, 54, 8, 4.5, (a, b) => b < 55.5 ? 0.9 : 0.55);
      });
    }
    const cx = 31;
    obj(() => {
      ell(cx, 19, 11.5, 11.5, (x, y) => y <= 19 ? 0.9 : null);
      rect(cx - 11.5, 19, 23, 19, 0.9);
    });
    const pane = (x, y) => {
      if (Math.abs(x - cx) < 0.6 || Math.abs(Math.abs(x - cx) - 4.6) < 0.5 || mod(y - 19, 6) < 0.9) return 0;
      const col = x < cx - 4.6 ? 0 : x < cx ? 1 : x < cx + 4.6 ? 2 : 3;
      const row = Math.floor((y - 7) / 6);
      const base = [0.25, 0.75, 0.45, 0.9, 0.6, 0.15][mod(col + row * 2, 6)];
      const s = Math.sin(x * 0.4 + y * 0.3 - ph * 2);
      return s > 0.6 ? Math.min(1, base + 0.3) : s < -0.6 ? base * 0.6 : base;
    };
    ell(cx, 19, 9.4, 9.4, (x, y) => y <= 19 ? pane(x, y) : null);
    rect(cx - 9.4, 19, 18.8, 17, pane);
    ell(cx, 16, 4.6, 4.6, 0);
    ell(cx, 16, 3.4, 3.4, (x, y) => Math.abs(x - cx) < 0.5 || Math.abs(y - 16) < 0.5 ? 0 : 1);
    obj(() => rect(cx - 12.5, 37, 25, 3, (x, y) => y < 38 ? 1 : 0.6), 1);
    const shift = 2 * Math.sin(ph);
    area(18, 40.5, 60, 62, (x, y) => {
      const u = (y - 40) / 22;
      const left = cx - 9 + u * 7 + shift * u;
      return y > 40.5 && x >= left && x < left + 19 + u * 8;
    }, (x, y, i, j) => {
      const u = (y - 40) / 22;
      const left = cx - 9 + u * 7 + shift * u, width = 19 + u * 8;
      const s = (x - left) / width * 7, b = Math.floor(s);
      if (s - b > 0.62) return null;
      if (y >= 52) return Math.sin(y * 0.8 - ph * 3 + b) > 0.3 || (i + j) % 2 === 0 ? 1 : null;
      return (i + 2 * j) % 4 === 0 || (b % 2 && (i + 2 * j) % 4 === 2) ? 1 : null;
    });
    for (let i = 0; i < 14; i++) {
      const u = (t + i * 17) % 48;
      const x = 24 + (i * 7) % 24 + 2 * Math.sin(ph + i);
      const y = 56 - ((i * 5) % 16) - u / 4;
      if (u % 24 < 14) obj(() => ell(x, y, u % 24 < 6 ? 0.8 : 0.5, u % 24 < 6 ? 0.8 : 0.5, 1), 1);
      if (u % 24 < 3 && i % 3 === 0) spark(x, y, 4);
    }
    const flick = t % 6 < 3 ? 0 : 1;
    for (const x of [17, 50]) {
      obj(() => {
        rect(x, 42, 2.4, 8, 1);
        rect(x - 1, 50, 4.4, 2, 0.65);
      });
      obj(() => ell(x + 1.2, 38.8 - flick * 0.6, 1.4, 2.4 + flick * 0.5, 1));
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
return chapel_light_mono;
},
function(){
const switchback_road_mono = (() => {
  // つづら折りの峠道 1bit 12fps 48コマ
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
      poly([[5, 61], [9, 48], [16, 34], [25, 18], [33, 8], [39, 12], [45, 9], [52, 22], [58, 38], [63, 61]], (x, y, i, j) => {
        const ridge = 34 + (y - 8) * 0.12 + 3 * Math.sin(y * 0.35);
        if (y < 15) return x > ridge ? 0.6 : 1;
        const tuft = mod(i * 13 + j * 7, 31) < 4;
        if (x > ridge) return tuft ? 0 : 0.28;
        return tuft ? 0.2 : 0.62;
      });
      rect(5, 60.5, 58.5, 3, x => mod(x, 7) < 3 ? 0.15 : 0.45);
    });
    const path = [[14, 59], [52, 52], [17, 42], [49, 33], [23, 24], [43, 18], [34, 11]];
    obj(() => {
      for (let i = 1; i < path.length; i++) seg(path[i - 1][0], path[i - 1][1], path[i][0], path[i][1], 2.6 - i * 0.18, 1);
    }, 2);
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], b = path[i];
      for (let k = 0.08; k < 0.9; k += 0.14) line(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[0] + (b[0] - a[0]) * (k + 0.06), a[1] + (b[1] - a[1]) * (k + 0.06), 0.15, 1.5);
    }
    const tree = (x, y, s) => obj(() => {
      rect(x, y + s, 1.2, 2, 0.3);
      poly([[x - s - 0.3, y + s], [x + 0.6, y - s], [x + s + 1.5, y + s]], a => a <= x + 0.6 ? 0.45 : 0.05);
      poly([[x - s + 0.7, y], [x + 0.6, y - s - 2.2], [x + s + 0.5, y]], a => a <= x + 0.6 ? 0.7 : 0.15);
    }, 1);
    for (const q of [[14, 50, 3], [23, 34, 2], [51, 43, 3], [56, 56, 3], [39, 26.5, 2], [28, 52, 2], [33, 37.5, 2], [20, 55, 1.4], [44, 58, 2], [30, 15.5, 1.2], [47, 25, 2]]) tree(q[0], q[1], q[2]);
    obj(() => {
      rect(36, 4, 1.2, 8, 0.6);
      poly([[37, 4], [44, 6 + (t % 8 < 4 ? 0 : 1.2)], [37, 9]], 0.95);
    });
    const lens = [];
    let total = 0;
    for (let i = 1; i < path.length; i++) {
      const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
      lens.push(d); total += d;
    }
    for (let c = 0; c < 3; c++) {
      let d = mod(t / 48 + c / 3, 1) * total;
      let i = 0;
      while (i < lens.length - 1 && d > lens[i]) d -= lens[i++];
      const a = path[i], b = path[i + 1], u = Math.min(1, d / lens[i]);
      const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
      const dir = b[0] > a[0] ? 1 : -1;
      obj(() => {
        rect(x - 2.6, y - 2.4, 6.4, 3.2, [0.05, 0.4, 0.8][c]);
        rect(x - 1.4, y - 4.6, 4.2, 2.4, [0.2, 0.6, 1][c]);
      }, 2, 0);
      rect(x - 0.4 + (dir > 0 ? 1.4 : -0.6), y - 4, 1.6, 1.4, 1);
      for (const wx of [x - 1.2, x + 2.2]) {
        ell(wx, y + 1, 1.2, 1.2, 0);
        ell(wx, y + 1, 0.4, 0.4, 1);
      }
      const front = dir > 0 ? x + 5 : x - 3.8;
      obj(() => poly([[front, y - 1], [front + dir * 3.6, y - 2.8], [front + dir * 3.6, y + 0.8]], 1), 1);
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
return switchback_road_mono;
},
function(){
const ice_fishing_hole_mono = (() => {
  // 氷上の釣り穴 1bit 12fps 48コマ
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
      const side = (x, y) => mod(x + y * 2, 11) < 2 ? 0.9 : x > 44 ? 0.28 : 0.5;
      ell(34, 46, 29, 15, side);
      rect(5, 39, 58, 7, side);
      ell(34, 39, 29, 15, (x, y) => {
        const d = ((x - 34) / 29) ** 2 + ((y - 39) / 15) ** 2;
        return d > 0.86 ? 0.9 : y > 45 && x > 36 ? 0.85 : 1;
      });
    });
    ring(34, 39, 29, 15, 1.6, 0, (x, y) => y > 39);
    for (const [a, b, c, d] of [[10, 36, 15, 38], [15, 38, 17, 42], [48, 48, 55, 45], [39, 27, 44, 30], [12, 46, 18, 48]]) line(a, b, c, d, 0.3, 1.5);
    obj(() => ell(31, 41, 17, 9, 0.75));
    ell(31, 41.5, 15, 7.5, (x, y) => y < 37 ? 0.9 : y < 38.5 ? 0 : mod(y * 2 + Math.sin(x * 0.7 + ph * 2), 5) < 1 ? 0.55 : 0.25);
    const bite = t >= 28 && t < 38;
    const fx = ((t + 6) % 48) * 1.6, fy = 43 + Math.sin(ph * 3);
    const inWater = (x, y) => ((x - 31) / 14.5) ** 2 + ((y - 41.5) / 7) ** 2 < 1;
    const shadow = (x, y) => inWater(x, y) ? 0 : null;
    ell(fx, fy, 6.5, 2.8, shadow);
    poly([[fx - 5, fy], [fx - 11, fy - 3.4 + (t % 4 < 2 ? 0 : 1)], [fx - 11, fy + 3.4 - (t % 4 < 2 ? 1 : 0)]], shadow);
    if (inWater(fx + 3, fy - 1)) ell(fx + 3.4, fy - 0.8, 0.8, 0.8, 1);
    const bobY = bite ? 40 + (t % 4 < 2 ? 2 : 3) : 38 + Math.sin(ph * 4);
    for (let k = 0; k < 2; k++) {
      const u = (t + k * 8) % 16;
      const rx = 3 + u * (bite ? 0.65 : 0.4);
      ring(29.5, 41, rx, rx * 0.42, 1.5, 1, (x, y) => inWater(x, y) && (u < 10 || mod(x, 2) < 1));
    }
    obj(() => {
      rect(6, 49, 10.5, 7, (x, y) => y < 50 ? 1 : x > 12 ? 0.2 : 0.45);
      ell(11.2, 56, 5.2, 1.4, 0.3);
    });
    obj(() => ell(11.2, 48.6, 6, 1.6, 0.85), 1);
    ring(11.2, 47, 5, 4.5, 2, 0, (x, y) => y < 47);
    obj(() => {
      ball(12, 30, 4.2, 2.2, 0.35, 1);
      seg(12, 28, 14.5, 23, 1.3, 0.35);
    });
    const bend = bite ? 5 : 0;
    obj(() => {
      seg(57, 42, 50, 27, 1.7, (x, y) => mod(y, 3) < 1 ? 0.15 : 0.5);
      seg(50, 27, 41, 17 + bend * 0.4, 1.1, 0.7);
      seg(41, 17 + bend * 0.4, 30, 14 + bend, 0.7, 0.9);
    });
    obj(() => ball(53.5, 36, 3.4, 3.4, 0.3, 1));
    ell(53.5, 36, 1, 1, 0);
    obj(() => {
      seg(50, 40, 47, 47, 1.1, 0.6);
      seg(52, 39, 59, 45, 1.1, 0.4);
    }, 1);
    line(30, 14 + bend, 29.5, bobY - 4, 0, 2);
    obj(() => ell(29.5, bobY - 2.2, 2, 2.6, (x, y) => y < bobY - 2.2 ? 0.1 : 1), 1);
    line(29.5, bobY - 6, 29.5, bobY - 4.5, 0, 2);
    if (bite) {
      const k = (t - 28) % 5;
      obj(() => {
        ell(24 - k, 37 - k, 1, 1, 1);
        ell(35 + k, 37 - k, 1, 1, 1);
        ell(26, 33 - k, 0.8, 0.8, 1);
        ell(33, 33 - k, 0.8, 0.8, 1);
      }, 1);
      spark(36, 9, t % 4 < 2 ? 7 : 5);
    }
    for (const [x, o] of [[10, 2], [20, 20], [52, 7], [60, 31], [44, 40]]) {
      const u = (t + o) % 48;
      const sx = x + 2 * Math.sin(u / 6), sy = 4 + u * 0.5;
      obj(() => {
        line(sx - 1, sy, sx + 1, sy, 1);
        line(sx, sy - 1, sx, sy + 1, 1);
      }, 1);
    }
    for (const [x, y, o] of [[20, 29, 0], [50, 51, 18], [58, 36, 33]]) if ((t + o) % 48 < 8) spark(x, y, (t + o) % 48 < 4 ? 4 : 2);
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
return ice_fishing_hole_mono;
},
function(){
const blink_platform_mono = (() => {
  // 点滅して消える足場 1bit 12fps 48コマ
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
    const pads = [[19, 44, 32], [34, 28, 16], [48, 12, 0]];
    pads.forEach(([cx, y, off]) => {
      const p = (t + off) % 48;
      const x = cx - 12;
      const body = () => {
        obj(() => {
          poly([[x + 4, y], [x + 25, y], [x + 22, y + 5], [x, y + 5]], (a, b) => mod(a + b, 8) < 0.8 ? 0.7 : 1);
          rect(x, y + 5, 22, 9, (a, b) => a < x + 2 || a > x + 20 || b > y + 12 || b < y + 6.2 ? 0.85 : b > y + 10 ? 0.25 : 0.45);
          poly([[x + 22, y + 5], [x + 25, y], [x + 25, y + 9], [x + 22, y + 14]], 0.18);
        });
        line(x, y + 5, x + 22, y + 5, 0, 1.5);
        line(x + 22, y + 5, x + 25, y, 0, 1.5);
        line(x + 22, y + 5, x + 22, y + 14, 0, 1.5);
        obj(() => rect(x + 5, y + 8, 13, 3, 0), 1, 1);
        const run = mod(t * 2 + off, 26);
        rect(x + 6 + Math.min(8, run), y + 8.8, 3, 1.4, 1);
      };
      const outline = (step, len2) => {
        const pts = [[x + 4, y - 1.8], [x + 26.8, y - 1.8], [x + 26.8, y + 9.5], [x + 23, y + 15.8], [x - 1.8, y + 15.8], [x - 1.8, y + 4.5], [x + 4, y - 1.8]];
        let n = 0;
        for (let k = 1; k < pts.length; k++) {
          const a = pts[k - 1], b = pts[k];
          const len = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
          for (let j = 0; j < len; j++, n++) {
            if ((n + t) % step < len2) {
              const q = (j + 0.9) / len;
              obj(() => line(a[0] + (b[0] - a[0]) * j / len, a[1] + (b[1] - a[1]) * j / len, a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, 1), 1);
            }
          }
        }
      };
      const bits = (spread, keep) => {
        for (let k = 0; k < 54; k++) {
          if (k % 6 >= keep) continue;
          const bx = x + 1 + (k % 9) * 2.7, by = y + 1 + Math.floor(k / 9) * 2.4;
          const h = (k * 37) % 11;
          const gx = bx + (bx - cx) * spread * 0.04 + (h % 3 - 1) * spread * 0.4;
          const gy = by - spread * (h % 4) * 0.35 + (by - y - 7) * spread * 0.05;
          const qx = Math.max(6, Math.min(60, gx)), qy = Math.max(6, Math.min(59, gy));
          const s = spread < 4 ? 2 : 1.4;
          obj(() => rect(qx, qy, s, s, [1, 0.75, 0.45, 0.9][k % 4]), 1);
        }
      };
      if (p < 6) {
        outline(3, 2);
        if (p < 4) bits(7 - p, 3 + p);
        else { body(); spark(cx, y + 6, (8 - p) * 3); }
      } else if (p < 38) {
        body();
        outline(p > 33 && p % 2 ? 3 : 10, 2);
      } else if (p < 46) {
        outline(4, 2);
        bits(p - 37, Math.max(1, 6 - Math.floor((p - 38) / 1.5)));
      } else {
        outline(6, 2);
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
return blink_platform_mono;
},
function(){
const curta_calculator_mono = (() => {
  // 手回し筒形計算機 1bit 12fps 48コマ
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
      rect(17, 27, 34, 29, x => cyl(17, 51, 0, 0.6)(x));
      ell(34, 55, 17, 5.4, x => cyl(17, 51, 0, 0.6)(x));
    });
    ring(34, 55, 15, 4, 1.5, 0.8, (x, y) => y > 55);
    obj(() => rect(16, 45.5, 36, 9, (x, y) => {
      if (y < 46.7 || y > 53.3) return 0.6;
      return mod(x - 17, 3.4) < 1.6 ? cyl(17, 51, 0.1, 1)(x) : 0;
    }), 1);
    obj(() => rect(17, 32, 34, 11.5, x => cyl(17, 51, 0.15, 1)(x)), 1);
    const step = Math.floor(t / 4);
    for (let i = 0; i < 5; i++) {
      const x = 18.6 + i * 6.3;
      obj(() => rect(x, 34, 5, 7.6, 1), 1);
      const v = i === 4 ? step % 4 : i === 3 ? Math.floor(step / 3) % 4 : (i + Math.floor(step / 4)) % 4;
      const off = i === 4 && t % 4 === 0 ? 0.8 : 0;
      for (let k = 0; k <= v; k++) line(x + 1.2, 35.6 + off + k * 1.6, x + 3.8, 35.6 + off + k * 1.6, 0, 1.5);
    }
    for (const x of [20, 24]) rect(x, 27, 2.2, 4.5, 0.75);
    obj(() => ell(34, 26, 18, 6.2, (x, y) => y < 26 ? 0.95 : 0.6));
    ell(34, 25, 14.5, 4.4, 0.2);
    for (let k = 0; k < 14; k++) {
      const a = k / 14 * TAU + ph / 2;
      ell(34 + Math.cos(a) * 16, 26 + Math.sin(a) * 5, 0.9, 0.8, k % 2 ? 1 : 0);
    }
    obj(() => {
      rect(30, 16, 9, 9, x => cyl(30, 39, 0.15, 1)(x));
      ell(34.5, 16, 4.6, 2, 0.9);
    });
    const a = ph * 2;
    const kx = 34 + Math.cos(a) * 14, ky = 15 + Math.sin(a) * 3;
    obj(() => seg(34, 15, kx, ky, 1.8, (x, y) => y < 15 + (x - 34) * (ky - 15) / (kx - 34 || 1) ? 1 : 0.55));
    obj(() => {
      rect(kx - 2.4, ky - 7.5, 5, 7.5, x => cyl(kx - 2.4, kx + 2.6, 0.05, 0.75)(x));
      ell(kx, ky - 7.5, 3, 2, 0.8);
      rect(kx - 1.5, ky - 1, 3.2, 3, 0.85);
    });
    obj(() => ball(34, 14, 2.8, 2, 0.4, 1), 1);
    line(19.5, 28.5, 19.5, 31, 1, 2);
    if (t % 4 === 0) {
      obj(() => {
        line(54, 34, 58, 33, 1, 3);
        line(54, 39, 60, 39, 1, 3);
        line(54, 44, 58, 45, 1, 3);
      }, 1);
    }
    if (t % 24 < 6) spark(24, 24, t % 24 < 3 ? 5 : 3);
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
return curta_calculator_mono;
},
function(){
const fish_finder_mono = (() => {
  // 魚群探知機 1bit 12fps 48コマ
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
      rect(25, 51, 18, 7, x => cyl(25, 43, 0.15, 0.9)(x));
      rect(17, 57.5, 34, 4.5, (x, y) => y < 59 ? 0.95 : x > 40 ? 0.25 : 0.5);
    });
    obj(() => {
      rect(5.5, 24, 3.5, 14, 0.4);
      rect(59, 24, 3.5, 14, 0.25);
    });
    obj(() => area(8, 9, 60, 53, (x, y) => {
      const cx = Math.max(11, Math.min(57, x)), cy = Math.max(12, Math.min(50, y));
      return Math.hypot(x - cx, y - cy) <= 3;
    }, (x, y) => y < 11 ? 1 : x < 10 ? 0.85 : x > 56 || y > 50 ? 0.35 : 0.65));
    obj(() => rect(11, 12, 38, 36, 0), 1, 0);
    rect(12, 13, 36, 34, (x, y) => y < 17 ? 0.42 : y < 30 ? 0.2 : y < 40 ? 0.1 : 0);
    const bottom = x => 41 + 2 * Math.sin(x * 0.3) + Math.sin(x * 0.8);
    area(12, 37, 48, 47, (x, y) => x >= 12 && x < 48 && y >= bottom(x) && y < 47, (x, y, i, j) => y < bottom(x) + 1.1 ? 1 : mod(i + j * 2, 5) < 2 ? 0.8 : 0.25);
    rect(26, 13, 8, 2.4, 1);
    const sweep = (t % 16) * 2.2;
    area(12, 17, 48, 41, (x, y) => Math.abs(x - 30) <= (y - 15) * 0.55, (x, y, i, j) => {
      const d = Math.hypot(x - 30, y - 15);
      const w = Math.abs(d - sweep), w2 = Math.abs(d - (sweep + 17) % 35.2);
      if (w < 0.6 || w2 < 0.6) return 0.95;
      if (w < 1.8 && (i + j) % 2) return 1;
      if (Math.abs(Math.abs(x - 30) - (y - 15) * 0.55) < 0.5 && mod(y, 2) < 1.2) return 0.8;
      return null;
    });
    const fish = (x, y, dir, big) => {
      const hit = Math.abs(x - 30) < (y - 15) * 0.55;
      const tone = hit && t % 4 < 2 ? 0.7 : 1;
      const inS = (a, b) => a >= 12 && a < 48 ? tone : null;
      obj(() => {
        ell(x, y, 3.8 + big, 1.8 + big * 0.7, inS);
        poly([[x - dir * (3 + big), y], [x - dir * (6.4 + big), y - 2.4], [x - dir * (6.4 + big), y + 2.4]], inS);
      }, 1);
      const ex = x + dir * (1.8 + big);
      if (ex >= 12 && ex < 48) ell(ex, y - 0.4, 0.6, 0.6, 0);
    };
    fish(6 + ((t + 10) % 48), 26, 1, 1);
    fish(54 - ((t + 30) % 48), 35, -1, 0);
    fish(6 + ((t + 34) % 48), 37, 1, 0);
    obj(() => rect(51.5, 13.5, 5, 4, t % 16 < 8 ? 1 : 0.3), 1);
    for (let i = 0; i < 3; i++) obj(() => ball(54, 24.5 + i * 8, 2.8, 2.8, i === 0 ? 0 : 0.35, i === 0 ? 0.6 : 1), 1);
    line(12, 50.5, 22, 50.5, 0, 2);
    for (let k = 0; k < 4; k++) ell(31 + k * 4, 50.6, 1.1, 1.1, 0);
    line(13.5, 14, 13.5, 22, 1, 2);
    if (t % 24 < 4) spark(10.5, 11, 3);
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
return fish_finder_mono;
},
function(){
const smart_glasses_mono = (() => {
  // 拡張現実スマートグラス 1bit 12fps 48コマ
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
    const bob = Math.sin(ph);
    const top = 24 + bob;
    obj(() => {
      for (const s of [-1, 1]) {
        const X = v => 34 + s * v;
        seg(X(26), top + 3, X(18), top - 12, 1.7, 0.2);
        seg(X(18), top - 12, X(13), top - 13, 1.7, 0.55);
      }
    }, 2, 0.8);
    const lens = x0 => {
      const x1 = x0 + 24;
      obj(() => obj(() => poly([[x0 + 2, top], [x1 - 2, top], [x1 + 1, top + 4], [x1 - 2, top + 17], [x1 - 7, top + 21], [x0 + 7, top + 21], [x0 + 2, top + 17], [x0 - 1, top + 4]], 0.05)), 1, 0.85);
      poly([[x0 + 3, top + 3], [x1 - 3, top + 3], [x1 - 2, top + 5], [x1 - 4, top + 16], [x1 - 8, top + 19], [x0 + 8, top + 19], [x0 + 4, top + 16], [x0 + 2, top + 5]], (x, y) => {
        const d = (x - x0) + (y - top);
        return (d > 15 && d < 19) || (d > 21 && d < 23) ? 0.5 : y > top + 15 ? 0.3 : 0.14;
      });
      line(x0 + 3, top + 1.2, x1 - 4, top + 1.2, 0.8, 1.5);
    };
    lens(7);
    lens(37);
    obj(() => {
      rect(30, top + 3, 8, 2.4, 0.5);
      rect(4.5, top + 2, 4, 4, 0.7);
      rect(59.5, top + 2, 4, 4, 0.7);
    });
    ell(6.5, top + 4, 1, 1, t % 16 < 8 ? 1 : 0);
    const inLens = (x, y, x0) => x >= x0 + 4 && x <= x0 + 20 && y >= top + 4 && y <= top + 18;
    const u = t % 48;
    const ringR = u < 6 ? u : u < 40 ? 6 : Math.max(0, 6 - (u - 39));
    if (ringR > 0.5) {
      ring(19, top + 11, ringR + 0.5, ringR + 0.5, 2.5, 1, (x, y) => inLens(x, y, 7) && mod(Math.atan2(y - top - 11, x - 19) / TAU * 44 + t, 22) >= 5);
      if (ringR > 3) ring(19, top + 11, ringR - 2.4, ringR - 2.4, 1.5, 0.85, (x, y) => mod(Math.atan2(y - top - 11, x - 19) / TAU * 44 - t * 2, 11) < 6);
      if (ringR > 2) ell(19, top + 11, 1.3, 1.3, 1);
    }
    const v = (t + 36) % 48;
    if (v < 40) {
      for (let k = 0; k < 2; k++) {
        const x = 42 + (v % 8) * 0.5 + k * 5.4;
        const clip = (a, b) => inLens(a, b, 37) ? 1 : null;
        seg(x, top + 7.5, x + 4, top + 11, 1.1, clip);
        seg(x + 4, top + 11, x, top + 14.5, 1.1, clip);
      }
    }
    for (let i = 0; i < 4; i++) {
      const h = 2 + 2 + 2 * Math.sin(ph * 3 + i * 1.7);
      obj(() => rect(23 + i * 7, 56.5 - h, 2.6, h, (x, y) => y < 57.5 - h ? 1 : 0.55), 2);
    }
    obj(() => line(19, 59, 50, 59, (x, y) => mod(x, 3) < 1.5 ? 1 : 0.4, 3), 1);
    if (u >= 8 && u < 40) {
      const s = u % 8 < 4 ? 0 : 1;
      obj(() => {
        seg(30, 9 + s, 34, 13 + s, 1.2, 1);
        seg(34, 13 + s, 38, 9 + s, 1.2, 1);
      });
    }
    if (t % 24 < 6) spark(11, top + 6, t % 24 < 3 ? 5 : 3);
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
return smart_glasses_mono;
},
function(){
const sand_mandala_mono = (() => {
  // 彩色の砂曼荼羅 1bit 12fps 48コマ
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

  function scene(frame) {
    const t = (frame + 28) % 48;
    const reveal = t < 28 ? 2 + t * 1.05 : 40;
    const wave = t >= 24 ? (t - 24) * 1.5 : -9;
    obj(() => ell(34, 34, 29.5, 29.5, 0.8));
    ell(34, 34, 28, 28, (x, y, i, j) => {
      const dx = x - 34, dy = y - 34;
      const r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const k = Math.abs(mod(a / (Math.PI / 4), 1) - 0.5) * 2;
      let c;
      if (r < 2.5) c = 1;
      else if (r < 4) c = 0;
      else if (r < 6 + 4 * k) c = k > 0.5 ? 0.85 : 0.6;
      else if (r < 7.4 + 4 * k) c = 0;
      else if (r < 12.6) c = k < 0.3 ? 0.15 : 0.95;
      else if (r < 14) c = 0;
      else if (r < 15.2) c = 1;
      else if (r < 15.5 + 7 * (1 - k * k)) c = r > 16.4 + 7 * (1 - k * k) - 2.4 ? 0 : r < 15.5 + 3.5 * (1 - k) ? 0.95 : 0.55;
      else if (r < 22.4) c = k > 0.6 && Math.hypot(r - 20, (1 - k) * 12) < 2.2 ? 1 : 0.25;
      else if (r < 23.8) c = 0;
      else if (r < 26) c = mod(Math.floor(a / (Math.PI / 16)), 2) ? 0.1 : 1;
      else c = mod(Math.floor(a / (Math.PI / 24)), 2) ? 0.2 : 0.7;
      if (r > reveal) return mod(i * 7 + j * 13, 11) < 1 ? 0 : 0.92;
      if (Math.abs(r - reveal) < 1.4 && t < 28) return 1;
      if (Math.abs(r - wave) < 2.2 && c > 0) c = Math.min(1, c + 0.35);
      return c;
    });
    ring(34, 34, 28.4, 28.4, 1.5, 0);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + Math.PI / 8;
      const u = (t + i * 6) % 24;
      const r = Math.min(reveal, 27);
      if (t < 28) obj(() => ell(34 + Math.cos(a) * r, 34 + Math.sin(a) * r, 1, 1, 1), 1);
      else if (u < 6) spark(34 + Math.cos(a) * 19, 34 + Math.sin(a) * 19, u < 3 ? 4 : 2);
    }
    if (t % 16 < 8) spark(34, 34, t % 16 < 4 ? 7 : 4);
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
return sand_mandala_mono;
},
function(){
const flower_chozu_mono = (() => {
  // 花手水の水盤 1bit 12fps 48コマ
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
      const stone = (x, y) => mod(x * 7 + y * 5, 23) < 3 ? 0.15 : x > 46 ? 0.28 : x < 16 ? 0.8 : 0.5;
      ell(34, 46, 28, 16, stone);
      rect(6, 36, 56, 10, stone);
    });
    obj(() => ell(34, 34, 28.5, 18, (x, y) => mod(x * 5 + y * 9, 17) < 2 ? 0.5 : y > 42 ? 0.85 : 0.97));
    obj(() => ell(34, 34.5, 24, 14.5, (x, y) => y < 24 ? 0 : y < 28 ? 0.12 : 0.28), 1);
    const water = (x, y) => ((x - 34) / 23) ** 2 + ((y - 34.5) / 14) ** 2 < 1;
    for (let k = 0; k < 3; k++) {
      const r = 4 + ((t + k * 8) % 24) * 0.85;
      ring(34, 34.5, r, r * 0.6, 1.5, r < 15 ? 1 : 0.65, water);
    }
    const leaf = (x, y) => {
      obj(() => ell(x, y, 4.4, 2.6, 0.5), 1);
      line(x - 3.4, y, x + 3.4, y, 0.05, 1.5);
    };
    const hydrangea = (cx, cy, tone) => {
      leaf(cx - 6, cy + 2);
      obj(() => ell(cx, cy, 7.6, 6.2, tone));
      for (const [dx, dy] of [[-3.8, -2], [1, -3.4], [4, 0], [-2.4, 2], [2, 3]]) {
        for (const [ax, ay] of [[-1.1, 0], [1.1, 0], [0, -1.1], [0, 1.1]]) {
          ell(cx + dx + ax, cy + dy + ay, 1.05, 1.05, tone > 0.6 ? 0.25 : 1);
        }
        ell(cx + dx, cy + dy, 0.6, 0.6, tone > 0.6 ? 1 : 0);
      }
    };
    const mum = (cx, cy, tone) => {
      leaf(cx + 6, cy + 2.4);
      obj(() => {
        for (let k = 0; k < 12; k++) {
          const a = k / 12 * TAU;
          seg(cx, cy, cx + Math.cos(a) * 6.8, cy + Math.sin(a) * 5.2, 1.2, tone);
        }
      });
      for (let k = 0; k < 12; k++) {
        const a = (k + 0.5) / 12 * TAU;
        line(cx + Math.cos(a) * 2.5, cy + Math.sin(a) * 2, cx + Math.cos(a) * 6, cy + Math.sin(a) * 4.6, 0, 1.5);
      }
      obj(() => ell(cx, cy - 0.6, 3.4, 2.6, Math.min(1, tone + 0.2)), 1);
      ell(cx, cy - 0.8, 1.5, 1.1, 0.2);
    };
    const kinds = [[hydrangea, 0.55], [mum, 1], [hydrangea, 0.85], [mum, 0.55], [hydrangea, 0.4], [mum, 0.85]];
    const list = [];
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + Math.sin(ph) * 0.3;
      list.push([34 + Math.cos(a) * 17, 31.5 + Math.sin(a) * 10, i, i]);
    }
    list.push([34, 32 + Math.sin(ph * 2), 1, 6]);
    list.sort((a, b) => a[1] - b[1]);
    for (const [x, y, kind, i] of list) kinds[kind][0](x, y + Math.sin(ph * 2 + i * 1.8), kinds[kind][1]);
    const u = t % 24;
    if (u < 10) {
      const y = 6 + u * u * 0.22;
      obj(() => {
        ell(51, y + 0.5, 1.5, 1.8, 1);
        poly([[50, y], [51, y - 3], [52, y]], 1);
      });
    } else if (u < 15) {
      const k = u - 9;
      obj(() => {
        ell(51 - k, 27 - k, 0.9, 0.9, 1);
        ell(51 + k, 27 - k, 0.9, 0.9, 1);
        ell(51, 25.5 - k, 1, 1.2, 1);
      }, 1);
    }
    for (const [x, y, o] of [[19, 22, 0], [47, 40, 8], [27, 44, 16], [41, 21, 4]]) if ((t + o) % 24 < 6) spark(x, y, (t + o) % 24 < 3 ? 4 : 2);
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
return flower_chozu_mono;
},
function(){
const calavera_mono = (() => {
  // 花飾りの祝祭ドクロ 1bit 12fps 48コマ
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
      ell(34, 31, 23, 21, (x, y) => x > 51 && y > 24 ? 0.82 : 1);
      poly([[20, 40], [48, 40], [46, 56], [41, 61.5], [27, 61.5], [22, 56]], x => x > 43 ? 0.82 : 1);
    });
    line(16, 41, 20, 46, 0.2, 2);
    line(20, 46, 22.5, 46.5, 0.2, 2);
    line(52, 41, 48, 46, 0.2, 2);
    line(48, 46, 45.5, 46.5, 0.2, 2);
    for (const ex of [23, 45]) {
      const dir = ex < 34 ? 1 : -1;
      ell(ex, 34, 8.4, 8, 0);
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * TAU;
        ell(ex + Math.cos(a) * 10, 34 + Math.sin(a) * 9.5, 1.1, 1.1, k % 2 ? 0 : 0.35);
      }
      const spin = dir * t / 48 * TAU * 2 / 5;
      for (let k = 0; k < 5; k++) {
        const a = k / 5 * TAU + spin - Math.PI / 2;
        obj(() => ell(ex + Math.cos(a) * 4, 34 + Math.sin(a) * 3.8, 2.2, 2.2, dir > 0 ? 1 : 0.65), 1);
      }
      obj(() => ell(ex, 34, 2.2, 2.2, 0.4), 1);
      ell(ex, 34, 0.9, 0.9, 1);
    }
    poly([[34, 39], [38, 46], [35, 47], [34, 45], [33, 47], [30, 46]], 0);
    for (let x = 25; x < 43; x += 2) line(x, 52 + 1.5 * (1 - ((x - 34) / 9) ** 2), x + 2, 52 + 1.5 * (1 - ((x + 2 - 34) / 9) ** 2), 0, 2);
    for (let x = 27; x <= 41; x += 3.5) line(x, 50, x, 56, 0, 2);
    ring(34, 58.6, 3.4, 1.8, 1.5, 0);
    ell(34, 58.6, 1, 0.7, 0.3);
    for (const [dx, dir] of [[18, -1], [50, 1]]) {
      line(dx, 46, dx + dir, 44.5, 0, 2);
      for (const [ax, ay] of [[0, -1.4], [-1.4, 0], [1.4, 0], [0, 1.4]]) ell(dx + ax, 49 + ay, 1, 1, 0.3);
      ell(dx, 49, 0.7, 0.7, 0);
      line(dx - dir * 2.5, 52, dx - dir * 4.5, 53, 0, 2);
    }
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * TAU - Math.PI / 2;
      obj(() => ell(34 + Math.cos(a) * 3.2, 22.5 + Math.sin(a) * 3.2, 1.8, 1.8, 0.45), 1);
    }
    ell(34, 22.5, 1.5, 1.5, 0);
    line(24, 22.5, 28, 20.5, 0, 2.5);
    line(44, 22.5, 40, 20.5, 0, 2.5);
    for (const [x, y] of [[23, 24], [45, 24], [27.5, 24], [40.5, 24], [34, 28], [32, 27], [36, 27]]) ell(x, y, 0.8, 0.8, 0);
    const marigold = (cx, cy, r, pale) => obj(() => {
      ell(cx, cy, r, r * 0.85, pale ? 0.75 : 0.35);
      for (let k = 0; k < 9; k++) {
        const a = k / 9 * TAU;
        obj(() => ell(cx + Math.cos(a) * (r - 1.6), cy + Math.sin(a) * (r * 0.85 - 1.6), 1.8, 1.7, Math.sin(a) < 0.2 ? (pale ? 1 : 0.8) : (pale ? 0.8 : 0.5)), 1);
      }
      obj(() => ell(cx, cy - 0.5, r - 2.6, r - 3, pale ? 0.95 : 0.65), 1);
      ell(cx, cy - 0.5, 1.1, 0.9, pale ? 0.1 : 1);
    });
    obj(() => {
      for (const [x, y, rx] of [[8.5, 25, 4], [59.5, 25, 4], [18, 8.5, 3], [50, 8.5, 3]]) ell(x, y, rx, 2.6, 0.25);
    });
    marigold(12, 20, 6, false);
    marigold(56, 20, 6, false);
    marigold(17, 14, 6, true);
    marigold(51, 14, 6, true);
    marigold(25, 11, 7, false);
    marigold(43, 11, 7, false);
    marigold(34, 10.5, 7.5, true);
    for (let i = 0; i < 6; i++) {
      const u = (t + i * 8) % 48;
      const x = [8, 59, 11, 57, 7.5, 60][i] + 2 * Math.sin(u / 5 + i);
      const y = 18 + u * 0.86;
      const flip = Math.floor(u / 4) % 2;
      obj(() => seg(x, y, x + (flip ? 2 : 1), y + (flip ? 1 : 2), 1, i % 3 === 2 ? 1 : 0.7), 1);
    }
    if (t % 24 < 6) spark(19, 26, t % 24 < 3 ? 5 : 3);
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
return calavera_mono;
}
]);
