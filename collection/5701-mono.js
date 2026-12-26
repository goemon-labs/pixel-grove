window.pixelBatch("5701-mono",[
function(){
const laser_level_mono = (() => {
  // 墨出しレーザー器　1bit 12fps
  const TAU = Math.PI * 2, S = 156, K = 2.1, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S), msk = new Uint8Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const D = v => Math.round((v + 3) * K);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rnd = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  // 形を一度マスクに描き、黒（または白）の主線を外側に付けて重ねる
  function shape(x0, y0, x1, y1, fn, o) {
    const xa = Math.max(1, D(x0) - 1), xb = Math.min(S - 2, D(x1) + 1);
    const ya = Math.max(1, D(y0) - 1), yb = Math.min(S - 2, D(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const v = fn(X / K - 3, Y / K - 3);
        if (v !== null) msk[Y * S + X] = v > (BM[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 ? 2 : 1;
      }
    }
    const ol = o && o.ol !== undefined ? o.ol : 2, cl = o && o.cl, oc = o && o.w ? 2 : 1;
    if (ol > 0 && !cl) {
      const n = Math.floor(ol), rr = ol * ol + 0.5;
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let b = -n; b <= n; b++) {
            for (let a = -n; a <= n; a++) {
              if (a * a + b * b > rr || X + a < 1 || X + a > S - 2 || Y + b < 1 || Y + b > S - 2) continue;
              if (!msk[i + b * S + a]) buf[i + b * S + a] = oc;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        if (!cl || buf[i]) buf[i] = msk[i];
        msk[i] = 0;
      }
    }
  }
  // c: 明るさ0(黒)～1(白) / [影, 光] の立体陰影 / 関数(x, y)
  function tn(c, x, y, nx, ny, d) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((v + 0.55) / 1.5, 0, 1);
  }
  function ell(cx, cy, rx, ry, c, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? null : tn(c, x, y, nx, ny, d);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return null;
      const nx = (x - x0) / w * 2 - 1, ny = (y - y0) / h * 2 - 1;
      return tn(c, x, y, nx, ny * 0.6, 0.5);
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tn(c, x, y, (x - a) / (e - a || 1) * 2 - 1, (y - b) / (f - b || 1) * 2 - 1, 0.5) : null;
    }, o);
  }
  // 太さが変わる管
  function tube(p, r0, r1, c, o) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < p.length - 1; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ox = x - ax - dx * t, oy = y - ay - dy * t;
        const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
        const d = (ox * ox + oy * oy) / (r * r);
        if (d < best) { best = d; nx = ox / r; ny = oy / r; }
      }
      return best > 1.02 ? null : tn(c, x, y, nx, ny, Math.min(1, best));
    }, o);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arcP(cx, cy, r, a0, a1, ry) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + r * Math.cos(a), cy + (ry === undefined ? r : ry) * Math.sin(a)]);
    }
    return p;
  }
  // 実ピクセルの点と線（col: 0=黒 1=白、w: 太さpx）
  function dab(X, Y, col, w) {
    const h = w >> 1;
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        const x = X - h + a, y = Y - h + b;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) buf[y * S + x] = col ? 2 : 1;
      }
    }
  }
  function path(p, col, w) {
    for (let k = 0; k < p.length - 1; k++) {
      const x0 = D(p[k][0]), y0 = D(p[k][1]), x1 = D(p[k + 1][0]), y1 = D(p[k + 1][1]);
      const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) dab(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col, w || 1);
    }
  }
  function line(x0, y0, x1, y1, col, w) { path([[x0, y0], [x1, y1]], col, w); }
  // 黒ふち付きの白い光線
  function beam(p, w) { path(p, 0, (w || 1) + 2); path(p, 1, w || 1); }
  function dot(x, y, col, w) { dab(D(x), D(y), col, w || 2); }
  // 黒ふち付きのきらめき（r: 腕の長さpx）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = D(x), Y = D(y);
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 0, 3); dab(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 1, 1); dab(X, Y + i, 1, 1); }
    if (r > 3) dab(X, Y, 1, 3);
  }
  function present() {
    for (let i = 0; i < buf.length; i++) out[i] = buf[i] === 2 ? WHITE : buf[i] ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f, ph) {
    const o = 3 * Math.sin(ph);
    // 三脚
    tube([[34, 45], [33, 62]], 1.6, 1.2, [0.1, 0.55]);
    tube([[31, 45], [16, 61]], 2.2, 1.4, [0.35, 1]);
    tube([[37, 45], [52, 61]], 2.2, 1.4, [0.35, 1]);
    for (const [x, y] of [[14, 61], [50, 61], [31, 62]]) rect(x, y, 5, 2.6, 0.1);
    rect(26, 42, 17, 5, [0.15, 0.7]);
    // 黄色い本体（明るい網点）
    rect(23 + o, 20, 22, 21, [0.6, 1]);
    if (o > 0.4) rect(23, 22, o + 1, 18, 0.35);
    if (o < -0.4) rect(44 + o, 22, 1 - o, 18, 0.25);
    line(24 + o, 21.5, 43 + o, 21.5, 1, 2);
    rect(26 + o, 16, 16, 4, [0.1, 0.6]);
    ell(34 + o, 13, 4, 3, [0.2, 0.9]);
    rect(23 + o, 35.5, 22, 3.5, 0.12, { ol: 1 });
    // レンズ
    const cx = 34 + 2 * o, cy = 28;
    ell(cx, cy, 6, 6, [0, 0.45]);
    ell(cx, cy, 3.4, 3.4, 0.6, { ol: 1 });
    rect(26 + o, 22, 3, 2.4, 1, { ol: 1 });
    rect(38 + o, 22, 5, 3, 0.9, { ol: 1 });
    dot(40 + o, 23.5, 0, 3);
    // 十字の光
    const t = f < 16 ? f / 15 : f < 38 ? 1 : 1 - (f - 38) / 12;
    const L = 6 + 25 * t, V = 5 + 19 * t;
    const w = f % 4 < 2 ? 2 : 1;
    beam([[cx - 2, cy], [Math.max(3, cx - L), cy]], w);
    beam([[cx + 2, cy], [Math.min(64, cx + L), cy]], w);
    beam([[cx, cy - 2], [cx, cy - V]], w);
    beam([[cx, cy + 2], [cx, cy + 3 + 10 * t]], w);
    for (let k = 8; k < L; k += 6) {
      if ((k + f) % 12 < 3) { spark(cx - k, cy, 2); spark(cx + k, cy, 2); }
    }
    spark(cx, cy, f % 12 < 6 ? 5 : 7);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return laser_level_mono;
},
function(){
const gearwork_room_mono = (() => {
  // 時計塔の歯車部屋　1bit 12fps
  const TAU = Math.PI * 2, S = 156, K = 2.1, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S), msk = new Uint8Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const D = v => Math.round((v + 3) * K);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rnd = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  // 形を一度マスクに描き、黒（または白）の主線を外側に付けて重ねる
  function shape(x0, y0, x1, y1, fn, o) {
    const xa = Math.max(1, D(x0) - 1), xb = Math.min(S - 2, D(x1) + 1);
    const ya = Math.max(1, D(y0) - 1), yb = Math.min(S - 2, D(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const v = fn(X / K - 3, Y / K - 3);
        if (v !== null) msk[Y * S + X] = v > (BM[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 ? 2 : 1;
      }
    }
    const ol = o && o.ol !== undefined ? o.ol : 2, cl = o && o.cl, oc = o && o.w ? 2 : 1;
    if (ol > 0 && !cl) {
      const n = Math.floor(ol), rr = ol * ol + 0.5;
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let b = -n; b <= n; b++) {
            for (let a = -n; a <= n; a++) {
              if (a * a + b * b > rr || X + a < 1 || X + a > S - 2 || Y + b < 1 || Y + b > S - 2) continue;
              if (!msk[i + b * S + a]) buf[i + b * S + a] = oc;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        if (!cl || buf[i]) buf[i] = msk[i];
        msk[i] = 0;
      }
    }
  }
  // c: 明るさ0(黒)～1(白) / [影, 光] の立体陰影 / 関数(x, y)
  function tn(c, x, y, nx, ny, d) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((v + 0.55) / 1.5, 0, 1);
  }
  function ell(cx, cy, rx, ry, c, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? null : tn(c, x, y, nx, ny, d);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return null;
      const nx = (x - x0) / w * 2 - 1, ny = (y - y0) / h * 2 - 1;
      return tn(c, x, y, nx, ny * 0.6, 0.5);
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tn(c, x, y, (x - a) / (e - a || 1) * 2 - 1, (y - b) / (f - b || 1) * 2 - 1, 0.5) : null;
    }, o);
  }
  // 太さが変わる管
  function tube(p, r0, r1, c, o) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < p.length - 1; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ox = x - ax - dx * t, oy = y - ay - dy * t;
        const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
        const d = (ox * ox + oy * oy) / (r * r);
        if (d < best) { best = d; nx = ox / r; ny = oy / r; }
      }
      return best > 1.02 ? null : tn(c, x, y, nx, ny, Math.min(1, best));
    }, o);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arcP(cx, cy, r, a0, a1, ry) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + r * Math.cos(a), cy + (ry === undefined ? r : ry) * Math.sin(a)]);
    }
    return p;
  }
  // 実ピクセルの点と線（col: 0=黒 1=白、w: 太さpx）
  function dab(X, Y, col, w) {
    const h = w >> 1;
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        const x = X - h + a, y = Y - h + b;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) buf[y * S + x] = col ? 2 : 1;
      }
    }
  }
  function path(p, col, w) {
    for (let k = 0; k < p.length - 1; k++) {
      const x0 = D(p[k][0]), y0 = D(p[k][1]), x1 = D(p[k + 1][0]), y1 = D(p[k + 1][1]);
      const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) dab(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col, w || 1);
    }
  }
  function line(x0, y0, x1, y1, col, w) { path([[x0, y0], [x1, y1]], col, w); }
  // 黒ふち付きの白い光線
  function beam(p, w) { path(p, 0, (w || 1) + 2); path(p, 1, w || 1); }
  function dot(x, y, col, w) { dab(D(x), D(y), col, w || 2); }
  // 黒ふち付きのきらめき（r: 腕の長さpx）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = D(x), Y = D(y);
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 0, 3); dab(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 1, 1); dab(X, Y + i, 1, 1); }
    if (r > 3) dab(X, Y, 1, 3);
  }
  function present() {
    for (let i = 0; i < buf.length; i++) out[i] = buf[i] === 2 ? WHITE : buf[i] ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  // 暗いれんが壁（静止部分）
  rect(4, 4, 60, 56, (x, y) => {
    const row = Math.floor((y - 4) / 5);
    if ((y - 4) % 5 < 0.6 || (x + (row % 2 ? 4.5 : 0)) % 9 < 0.6) return 0;
    return (y - 4) % 5 < 1.4 ? 0.45 : 0.22;
  }, { ol: 3 });
  const wall = buf.slice();
  function gear(cx, cy, R, teeth, spokes, rot, lo, hi) {
    shape(cx - R - 2.4, cy - R - 2.4, cx + R + 2.4, cy + R + 2.4, (x, y) => {
      if (x < 4 || x > 64 || y < 4 || y > 59) return null;
      const dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy);
      const a = Math.atan2(dy, dx) - rot;
      if (d > R + (Math.cos(a * teeth) > 0 ? 2.3 : 0)) return null;
      const spoke = Math.abs(Math.sin(a * spokes / 2)) * d < 1.4;
      if (d < R - 2.8 && d > R * 0.34 && !spoke) return null;
      if (d > R - 2.8 && d < R - 2.1) return 0;
      return clamp((lo + hi) / 2 + (hi - lo) * (-dx - dy) / (R * 1.6), 0, 1);
    });
    ell(cx, cy, Math.max(2, R * 0.22), Math.max(2, R * 0.22), [0.2, 1], { ol: 1 });
    dot(cx, cy, 0, 2);
  }
  function scene(f, ph) {
    buf.set(wall);
    // 裏返しの文字盤の光窓
    ell(34, 21, 17, 17, [0.1, 0.75]);
    ell(34, 21, 14.2, 14.2, (x, y) => {
      const d = Math.hypot(x - 32, y - 19);
      return d < (f % 24 < 12 ? 9 : 10) ? 1 : clamp(1.18 - d / 40, 0.75, 0.95);
    });
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12, r0 = i % 3 ? 11.5 : 9.5;
      line(34 + r0 * Math.cos(a), 21 + r0 * Math.sin(a), 34 + 13 * Math.cos(a), 21 + 13 * Math.sin(a), 0, i % 3 ? 1 : 3);
    }
    line(34, 21, 26, 17, 0, 3);
    line(34, 21, 34, 11, 0, 2);
    ell(34, 21, 1.7, 1.7, 0);
    const t = f / N;
    gear(14, 41, 11, 12, 4, t * TAU / 4, 0.4, 0.95);
    gear(27, 51, 6, 8, 4, -t * TAU / 4, 0.2, 0.7);
    gear(53, 40, 10, 12, 6, -t * TAU / 3, 0.3, 0.8);
    gear(56, 15, 6, 8, 4, t * TAU / 4, 0.4, 0.95);
    gear(11, 13, 5, 8, 4, -t * TAU / 4, 0.25, 0.75);
    // 振り子
    const sw = 0.42 * Math.sin(ph * 2);
    const bx = 39 + 17 * Math.sin(sw), by = 36 + 17 * Math.cos(sw);
    tube([[39, 36], [bx, by]], 1.1, 1.1, 1);
    ell(bx, by, 5.2, 5.2, [0.35, 1]);
    ell(bx, by, 2.2, 2.2, 0.25, { ol: 1 });
    rect(36, 34, 7, 4, [0.3, 1]);
    // 床の梁
    rect(4, 59, 60, 5, (x, y) => (y < 60.2 ? 1 : (x * 0.5 + y * 2.6) % 4 < 0.7 ? 0.1 : 0.55));
    for (let x = 10; x < 62; x += 12) dot(x, 61.5, 0, 3);
    for (let i = 0; i < 5; i++) {
      const y = 8 + ((f + i * 11) % 48);
      spark(22 + i * 6 + 2 * Math.sin(ph + i), y, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return gearwork_room_mono;
},
function(){
const glowworm_cave_mono = (() => {
  // 土ボタルの光る洞窟　1bit 12fps
  const TAU = Math.PI * 2, S = 156, K = 2.1, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S), msk = new Uint8Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const D = v => Math.round((v + 3) * K);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rnd = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  // 形を一度マスクに描き、黒（または白）の主線を外側に付けて重ねる
  function shape(x0, y0, x1, y1, fn, o) {
    const xa = Math.max(1, D(x0) - 1), xb = Math.min(S - 2, D(x1) + 1);
    const ya = Math.max(1, D(y0) - 1), yb = Math.min(S - 2, D(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const v = fn(X / K - 3, Y / K - 3);
        if (v !== null) msk[Y * S + X] = v > (BM[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 ? 2 : 1;
      }
    }
    const ol = o && o.ol !== undefined ? o.ol : 2, cl = o && o.cl, oc = o && o.w ? 2 : 1;
    if (ol > 0 && !cl) {
      const n = Math.floor(ol), rr = ol * ol + 0.5;
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let b = -n; b <= n; b++) {
            for (let a = -n; a <= n; a++) {
              if (a * a + b * b > rr || X + a < 1 || X + a > S - 2 || Y + b < 1 || Y + b > S - 2) continue;
              if (!msk[i + b * S + a]) buf[i + b * S + a] = oc;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        if (!cl || buf[i]) buf[i] = msk[i];
        msk[i] = 0;
      }
    }
  }
  // c: 明るさ0(黒)～1(白) / [影, 光] の立体陰影 / 関数(x, y)
  function tn(c, x, y, nx, ny, d) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((v + 0.55) / 1.5, 0, 1);
  }
  function ell(cx, cy, rx, ry, c, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? null : tn(c, x, y, nx, ny, d);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return null;
      const nx = (x - x0) / w * 2 - 1, ny = (y - y0) / h * 2 - 1;
      return tn(c, x, y, nx, ny * 0.6, 0.5);
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tn(c, x, y, (x - a) / (e - a || 1) * 2 - 1, (y - b) / (f - b || 1) * 2 - 1, 0.5) : null;
    }, o);
  }
  // 太さが変わる管
  function tube(p, r0, r1, c, o) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < p.length - 1; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ox = x - ax - dx * t, oy = y - ay - dy * t;
        const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
        const d = (ox * ox + oy * oy) / (r * r);
        if (d < best) { best = d; nx = ox / r; ny = oy / r; }
      }
      return best > 1.02 ? null : tn(c, x, y, nx, ny, Math.min(1, best));
    }, o);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arcP(cx, cy, r, a0, a1, ry) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + r * Math.cos(a), cy + (ry === undefined ? r : ry) * Math.sin(a)]);
    }
    return p;
  }
  // 実ピクセルの点と線（col: 0=黒 1=白、w: 太さpx）
  function dab(X, Y, col, w) {
    const h = w >> 1;
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        const x = X - h + a, y = Y - h + b;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) buf[y * S + x] = col ? 2 : 1;
      }
    }
  }
  function path(p, col, w) {
    for (let k = 0; k < p.length - 1; k++) {
      const x0 = D(p[k][0]), y0 = D(p[k][1]), x1 = D(p[k + 1][0]), y1 = D(p[k + 1][1]);
      const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) dab(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col, w || 1);
    }
  }
  function line(x0, y0, x1, y1, col, w) { path([[x0, y0], [x1, y1]], col, w); }
  // 黒ふち付きの白い光線
  function beam(p, w) { path(p, 0, (w || 1) + 2); path(p, 1, w || 1); }
  function dot(x, y, col, w) { dab(D(x), D(y), col, w || 2); }
  // 黒ふち付きのきらめき（r: 腕の長さpx）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = D(x), Y = D(y);
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 0, 3); dab(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 1, 1); dab(X, Y + i, 1, 1); }
    if (r > 3) dab(X, Y, 1, 3);
  }
  function present() {
    for (let i = 0; i < buf.length; i++) out[i] = buf[i] === 2 ? WHITE : buf[i] ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  const rock = base => (x, y) => {
    const n = rnd(x / 3.2 + y / 9, y / 2.6);
    return clamp(base + (n - 0.5) * 0.5, 0, 1);
  };
  // 洞窟の奥と水面（静止部分）
  ell(34, 33, 30, 29, (x, y) => clamp(0.2 - Math.hypot(x - 34, y - 34) * 0.012 + (Math.hypot(x - 34, y - 34) > 26 ? 0.2 : 0), 0, 1), { ol: 3 });
  ell(34, 54, 28, 9.5, 0.12, { ol: 1, w: 1 });
  const back = buf.slice();
  const th = [[13, 20, 17], [18, 14, 14], [22, 17, 22], [26, 12, 14], [30, 11, 26], [34, 12, 17], [38, 12, 28], [42, 14, 15], [46, 14, 23], [50, 18, 12], [55, 18, 20]];
  function scene(f, ph) {
    buf.set(back);
    // 天井と左右の岩
    poly([[4, 26], [5, 14], [11, 8], [20, 5], [31, 3], [45, 4], [55, 8], [62, 15], [64, 27], [58, 22], [55, 16], [51, 19], [48, 12], [43, 14], [40, 9], [36, 16], [33, 10], [27, 12], [23, 19], [20, 12], [15, 15], [12, 24], [9, 20]], rock(0.5));
    tube([[12, 9], [34, 5], [56, 10]], 2.4, 2.4, [0.3, 0.95]);
    poly([[3, 30], [8, 24], [10, 36], [13, 44], [15, 52], [9, 55], [4, 46]], rock(0.55));
    poly([[65, 28], [59, 24], [58, 34], [54, 45], [52, 52], [60, 55], [64, 45]], rock(0.34));
    ell(10, 56, 7, 5, [0.2, 0.9]);
    ell(60, 57, 6, 4.5, [0.15, 0.75]);
    ell(19, 60, 5, 3, [0.25, 0.85]);
    // さざ波
    for (let i = 0; i < 4; i++) {
      const y = 49 + i * 3, x = 14 + ((i * 13 + Math.round(f * 0.5)) % 24);
      line(x, y, x + 5, y, 1, 1);
      line(x + 22, y + 1, x + 25, y + 1, 1, 1);
    }
    th.forEach((t, i) => {
      const x = t[0], y0 = t[1], len = t[2];
      const sx = k => x + Math.sin(ph + i + k * 0.1) * k / len;
      // 糸（点線）
      for (let k = 0; k < len; k += 1.45) dot(sx(k), y0 + k, 1, 1);
      for (let j = 0; j < 3; j++) {
        const k = j === 0 ? len : len * (j === 1 ? 0.6 : 0.2);
        const y = y0 + k;
        const w = Math.sin(ph * 2 - x * 0.19 - j);
        if (w > 0.5 && j === 0) { ell(sx(k), y, 1.5, 1.5, 1, { ol: 1 }); spark(sx(k), y, 4); }
        else if (w > -0.3) ell(sx(k), y, 1.1, 1.1, 1, { ol: 1 });
        else dot(sx(k), y, 1, 2);
        // 水面の映り込み
        const ry = 63 - (y - 8) * 0.34;
        const rx = sx(k) + Math.sin(ph * 2 + ry * 0.9);
        if (j < 2) line(rx - (w > 0.5 ? 1 : 0), ry, rx + (w > 0 ? 1 : 0), ry, 1, w > 0.5 ? 2 : 1);
      }
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return glowworm_cave_mono;
},
function(){
const lucky_rake_mono = (() => {
  // 酉の市の縁起熊手　1bit 12fps
  const TAU = Math.PI * 2, S = 156, K = 2.1, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S), msk = new Uint8Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const D = v => Math.round((v + 3) * K);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rnd = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  // 形を一度マスクに描き、黒（または白）の主線を外側に付けて重ねる
  function shape(x0, y0, x1, y1, fn, o) {
    const xa = Math.max(1, D(x0) - 1), xb = Math.min(S - 2, D(x1) + 1);
    const ya = Math.max(1, D(y0) - 1), yb = Math.min(S - 2, D(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const v = fn(X / K - 3, Y / K - 3);
        if (v !== null) msk[Y * S + X] = v > (BM[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 ? 2 : 1;
      }
    }
    const ol = o && o.ol !== undefined ? o.ol : 2, cl = o && o.cl, oc = o && o.w ? 2 : 1;
    if (ol > 0 && !cl) {
      const n = Math.floor(ol), rr = ol * ol + 0.5;
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let b = -n; b <= n; b++) {
            for (let a = -n; a <= n; a++) {
              if (a * a + b * b > rr || X + a < 1 || X + a > S - 2 || Y + b < 1 || Y + b > S - 2) continue;
              if (!msk[i + b * S + a]) buf[i + b * S + a] = oc;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        if (!cl || buf[i]) buf[i] = msk[i];
        msk[i] = 0;
      }
    }
  }
  // c: 明るさ0(黒)～1(白) / [影, 光] の立体陰影 / 関数(x, y)
  function tn(c, x, y, nx, ny, d) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((v + 0.55) / 1.5, 0, 1);
  }
  function ell(cx, cy, rx, ry, c, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? null : tn(c, x, y, nx, ny, d);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return null;
      const nx = (x - x0) / w * 2 - 1, ny = (y - y0) / h * 2 - 1;
      return tn(c, x, y, nx, ny * 0.6, 0.5);
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tn(c, x, y, (x - a) / (e - a || 1) * 2 - 1, (y - b) / (f - b || 1) * 2 - 1, 0.5) : null;
    }, o);
  }
  // 太さが変わる管
  function tube(p, r0, r1, c, o) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < p.length - 1; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ox = x - ax - dx * t, oy = y - ay - dy * t;
        const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
        const d = (ox * ox + oy * oy) / (r * r);
        if (d < best) { best = d; nx = ox / r; ny = oy / r; }
      }
      return best > 1.02 ? null : tn(c, x, y, nx, ny, Math.min(1, best));
    }, o);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arcP(cx, cy, r, a0, a1, ry) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + r * Math.cos(a), cy + (ry === undefined ? r : ry) * Math.sin(a)]);
    }
    return p;
  }
  // 実ピクセルの点と線（col: 0=黒 1=白、w: 太さpx）
  function dab(X, Y, col, w) {
    const h = w >> 1;
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        const x = X - h + a, y = Y - h + b;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) buf[y * S + x] = col ? 2 : 1;
      }
    }
  }
  function path(p, col, w) {
    for (let k = 0; k < p.length - 1; k++) {
      const x0 = D(p[k][0]), y0 = D(p[k][1]), x1 = D(p[k + 1][0]), y1 = D(p[k + 1][1]);
      const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) dab(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col, w || 1);
    }
  }
  function line(x0, y0, x1, y1, col, w) { path([[x0, y0], [x1, y1]], col, w); }
  // 黒ふち付きの白い光線
  function beam(p, w) { path(p, 0, (w || 1) + 2); path(p, 1, w || 1); }
  function dot(x, y, col, w) { dab(D(x), D(y), col, w || 2); }
  // 黒ふち付きのきらめき（r: 腕の長さpx）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = D(x), Y = D(y);
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 0, 3); dab(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 1, 1); dab(X, Y + i, 1, 1); }
    if (r > 3) dab(X, Y, 1, 3);
  }
  function present() {
    for (let i = 0; i < buf.length; i++) out[i] = buf[i] === 2 ? WHITE : buf[i] ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  const rim = [];
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * (1 + i / 10);
    rim.push([34 + 26 * Math.cos(a), 35 + 23 * Math.sin(a)]);
  }
  function scene(f, ph) {
    // 柄と扇形の竹かご
    tube([[34, 50], [34, 63]], 2.6, 2.6, [0.3, 1]);
    for (const y of [57, 61]) line(31.5, y, 36.5, y, 0, 2);
    poly([[34, 55]].concat(rim), (x, y) => (Math.floor(Math.atan2(55 - y, x - 34) * 11) % 2 ? 0.3 : 0.62));
    for (let i = 1; i < 10; i++) line(34, 54, rim[i][0], rim[i][1], 0, 2);
    tube(rim, 1.8, 1.8, [0.55, 1]);
    rim.forEach(t => {
      const s = t[0] < 33 ? -1 : t[0] > 35 ? 1 : 0;
      const hx = t[0] + s * 2, hy = t[1] - (s ? 3 : 4);
      tube([t, [hx, hy], [hx + s * 2, hy + 2], [hx + s, hy + 4]], 1.2, 1, [0.6, 1]);
    });
    // 松
    for (const [x, y, rx, ry] of [[20, 31, 6, 5], [48, 31, 6, 5], [23, 24, 4.5, 4], [45, 24, 4.5, 4]]) {
      ell(x, y, rx, ry, (px, py) => (((Math.floor(px * 1.4) + Math.floor(py * 1.4)) % 3 === 0) ? 0.7 : 0.1));
    }
    // 紅白の扇
    poly([[34, 27], [20, 18], [25, 13], [32, 11]], x => (Math.floor((x + 40) / 3) % 2 ? 0.12 : 1));
    poly([[34, 27], [48, 18], [43, 13], [36, 11]], x => (Math.floor(x / 3) % 2 ? 1 : 0.12));
    // 鶴
    const wing = Math.sin(ph * 2);
    poly([[32, 16], [23, 11 - wing], [25, 18], [30, 21]], [0.75, 1]);
    poly([[36, 16], [45, 11 - wing], [43, 18], [38, 21]], [0.75, 1]);
    ell(34, 18, 5, 5, [0.7, 1]);
    tube([[34, 15], [33, 10], [35, 7]], 1.6, 1.4, 1);
    ell(36, 7, 2.6, 2.4, 1);
    rect(34.5, 4, 3, 1.8, 0.1, { ol: 1 });
    dot(37, 7, 0, 2);
    line(38.5, 7.5, 42.5, 9, 0, 3);
    for (const [x, d] of [[23, 1], [45, -1]]) line(x, 11 - wing, x + 2 * d, 13 - wing, 0, 3);
    // お多福
    ell(34, 32, 9.8, 10.2, [0.85, 1]);
    poly([[25, 32], [25, 26], [29, 22], [34, 21], [39, 22], [43, 26], [43, 32], [40, 27], [36, 25], [34, 26], [32, 25], [28, 27]], 0.05, { ol: 1 });
    path([[28, 31], [29.5, 29.5], [31, 31]], 0, 2);
    path([[37, 31], [38.5, 29.5], [40, 31]], 0, 2);
    ell(28.3, 35, 2, 1.6, 0.55, { ol: 0 });
    ell(39.7, 35, 2, 1.6, 0.55, { ol: 0 });
    ell(34, 38, 2.4, 1.6, 0.1, { ol: 0 });
    dot(34, 33.5, 0, 2);
    // 小判
    const koban = (x, y, s) => {
      const d = 1.6 * Math.sin(ph * 2 + s);
      line(x, y - 7, x + d, y - 4, 0, 2);
      ell(x + d, y + 1, 4.2, 5.6, [0.45, 1]);
      ell(x + d, y + 1, 2.8, 4.1, [0.75, 1], { ol: 1 });
      for (const k of [-1.5, 1, 3.3]) line(x + d - 1.5, y + k, x + d + 1.5, y + k, 0, 1);
    };
    koban(17, 41, 0);
    koban(51, 41, 1.6);
    koban(25, 46, 3);
    koban(43, 46, 4.4);
    // 俵と紅白ひも
    ell(34, 48, 7.8, 5.2, [0.35, 0.95]);
    rect(29.5, 43.8, 2, 8.6, 0.05, { ol: 1, w: 1 });
    rect(36.5, 43.8, 2, 8.6, 0.05, { ol: 1, w: 1 });
    ell(34, 48, 2.8, 2.8, 1);
    ell(34, 48, 1, 1, 0, { ol: 0 });
    [[8, 9], [60, 9], [26, 28], [56, 54], [13, 54], [47, 6]].forEach((s, i) => {
      const t = (f + i * 8) % 24;
      if (t < 8) spark(s[0], s[1], t < 2 || t > 5 ? 3 : 5);
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return lucky_rake_mono;
},
function(){
const shofar_mono = (() => {
  // 羊の角笛ショファル　1bit 12fps
  const TAU = Math.PI * 2, S = 156, K = 2.1, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S), msk = new Uint8Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const D = v => Math.round((v + 3) * K);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rnd = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  // 形を一度マスクに描き、黒（または白）の主線を外側に付けて重ねる
  function shape(x0, y0, x1, y1, fn, o) {
    const xa = Math.max(1, D(x0) - 1), xb = Math.min(S - 2, D(x1) + 1);
    const ya = Math.max(1, D(y0) - 1), yb = Math.min(S - 2, D(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const v = fn(X / K - 3, Y / K - 3);
        if (v !== null) msk[Y * S + X] = v > (BM[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 ? 2 : 1;
      }
    }
    const ol = o && o.ol !== undefined ? o.ol : 2, cl = o && o.cl, oc = o && o.w ? 2 : 1;
    if (ol > 0 && !cl) {
      const n = Math.floor(ol), rr = ol * ol + 0.5;
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let b = -n; b <= n; b++) {
            for (let a = -n; a <= n; a++) {
              if (a * a + b * b > rr || X + a < 1 || X + a > S - 2 || Y + b < 1 || Y + b > S - 2) continue;
              if (!msk[i + b * S + a]) buf[i + b * S + a] = oc;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        if (!cl || buf[i]) buf[i] = msk[i];
        msk[i] = 0;
      }
    }
  }
  // c: 明るさ0(黒)～1(白) / [影, 光] の立体陰影 / 関数(x, y)
  function tn(c, x, y, nx, ny, d) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((v + 0.55) / 1.5, 0, 1);
  }
  function ell(cx, cy, rx, ry, c, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? null : tn(c, x, y, nx, ny, d);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return null;
      const nx = (x - x0) / w * 2 - 1, ny = (y - y0) / h * 2 - 1;
      return tn(c, x, y, nx, ny * 0.6, 0.5);
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tn(c, x, y, (x - a) / (e - a || 1) * 2 - 1, (y - b) / (f - b || 1) * 2 - 1, 0.5) : null;
    }, o);
  }
  // 太さが変わる管
  function tube(p, r0, r1, c, o) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < p.length - 1; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ox = x - ax - dx * t, oy = y - ay - dy * t;
        const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
        const d = (ox * ox + oy * oy) / (r * r);
        if (d < best) { best = d; nx = ox / r; ny = oy / r; }
      }
      return best > 1.02 ? null : tn(c, x, y, nx, ny, Math.min(1, best));
    }, o);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arcP(cx, cy, r, a0, a1, ry) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + r * Math.cos(a), cy + (ry === undefined ? r : ry) * Math.sin(a)]);
    }
    return p;
  }
  // 実ピクセルの点と線（col: 0=黒 1=白、w: 太さpx）
  function dab(X, Y, col, w) {
    const h = w >> 1;
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        const x = X - h + a, y = Y - h + b;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) buf[y * S + x] = col ? 2 : 1;
      }
    }
  }
  function path(p, col, w) {
    for (let k = 0; k < p.length - 1; k++) {
      const x0 = D(p[k][0]), y0 = D(p[k][1]), x1 = D(p[k + 1][0]), y1 = D(p[k + 1][1]);
      const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) dab(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col, w || 1);
    }
  }
  function line(x0, y0, x1, y1, col, w) { path([[x0, y0], [x1, y1]], col, w); }
  // 黒ふち付きの白い光線
  function beam(p, w) { path(p, 0, (w || 1) + 2); path(p, 1, w || 1); }
  function dot(x, y, col, w) { dab(D(x), D(y), col, w || 2); }
  // 黒ふち付きのきらめき（r: 腕の長さpx）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = D(x), Y = D(y);
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 0, 3); dab(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 1, 1); dab(X, Y + i, 1, 1); }
    if (r > 3) dab(X, Y, 1, 3);
  }
  function present() {
    for (let i = 0; i < buf.length; i++) out[i] = buf[i] === 2 ? WHITE : buf[i] ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f, ph) {
    const bob = Math.sin(ph);
    const pts = curve([21, 27 + bob], [20, 46 + bob], [34, 52 + bob], 10)
      .concat(curve([34, 52 + bob], [52, 60 + bob], [55, 28 + bob], 12).slice(1));
    // 角（琥珀色の網点）
    tube(pts, 2.2, 8.5, [0.18, 0.95]);
    // ねじれの節
    const hi = Math.floor((f % 24) / 2);
    for (let i = 3, n = 0; i < pts.length - 2; i += 2, n++) {
      const a = pts[i - 1], b = pts[i + 1], c = pts[i];
      let dx = b[0] - a[0], dy = b[1] - a[1];
      const l = Math.sqrt(dx * dx + dy * dy) || 1;
      dx /= l; dy /= l;
      const r = 2.2 + 6.3 * i / (pts.length - 1);
      const rib = [], lip = [];
      for (let k = -r + 0.6; k <= r - 0.6; k += 0.8) {
        const s = k / r;
        const x = c[0] - dy * k + dx * 2 * (1 - s * s), y = c[1] + dx * k + dy * 2 * (1 - s * s);
        rib.push([x, y]);
        lip.push([x + dx, y + dy]);
      }
      path(rib, 0, 2);
      path(lip, 1, hi === n ? 3 : 1);
      if (hi === n) spark(c[0] - 1, c[1] - 1, 4);
    }
    // 開口部
    ell(55, 27 + bob, 9.5, 5, [0.45, 1]);
    ell(55, 27 + bob, 7, 3, 0, { ol: 1 });
    ell(56, 28.3 + bob, 4.4, 1.5, 0.3, { ol: 0 });
    // 吹き口
    ell(21, 26 + bob, 3.8, 2.4, [0.5, 1]);
    line(19.8, 25.6 + bob, 22.2, 25.6 + bob, 0, 3);
    // 音の扇形
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 4) % 12) / 12;
      const r = 6 + (i + t) * 4.6;
      beam(arcP(21, 25 + bob, r, Math.PI * 1.08, Math.PI * 1.58), i === 2 ? 1 : 2);
    }
    beam([[14, 21], [11, 20]], 1);
    beam([[18, 17], [17, 14]], 1);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return shofar_mono;
},
function(){
const blinking_lashes_mono = (() => {
  // ぱちぱちまつげ　1bit 12fps
  const TAU = Math.PI * 2, S = 156, K = 2.1, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S), msk = new Uint8Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const D = v => Math.round((v + 3) * K);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rnd = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  // 形を一度マスクに描き、黒（または白）の主線を外側に付けて重ねる
  function shape(x0, y0, x1, y1, fn, o) {
    const xa = Math.max(1, D(x0) - 1), xb = Math.min(S - 2, D(x1) + 1);
    const ya = Math.max(1, D(y0) - 1), yb = Math.min(S - 2, D(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const v = fn(X / K - 3, Y / K - 3);
        if (v !== null) msk[Y * S + X] = v > (BM[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 ? 2 : 1;
      }
    }
    const ol = o && o.ol !== undefined ? o.ol : 2, cl = o && o.cl, oc = o && o.w ? 2 : 1;
    if (ol > 0 && !cl) {
      const n = Math.floor(ol), rr = ol * ol + 0.5;
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let b = -n; b <= n; b++) {
            for (let a = -n; a <= n; a++) {
              if (a * a + b * b > rr || X + a < 1 || X + a > S - 2 || Y + b < 1 || Y + b > S - 2) continue;
              if (!msk[i + b * S + a]) buf[i + b * S + a] = oc;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        if (!cl || buf[i]) buf[i] = msk[i];
        msk[i] = 0;
      }
    }
  }
  // c: 明るさ0(黒)～1(白) / [影, 光] の立体陰影 / 関数(x, y)
  function tn(c, x, y, nx, ny, d) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((v + 0.55) / 1.5, 0, 1);
  }
  function ell(cx, cy, rx, ry, c, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? null : tn(c, x, y, nx, ny, d);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return null;
      const nx = (x - x0) / w * 2 - 1, ny = (y - y0) / h * 2 - 1;
      return tn(c, x, y, nx, ny * 0.6, 0.5);
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tn(c, x, y, (x - a) / (e - a || 1) * 2 - 1, (y - b) / (f - b || 1) * 2 - 1, 0.5) : null;
    }, o);
  }
  // 太さが変わる管
  function tube(p, r0, r1, c, o) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < p.length - 1; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ox = x - ax - dx * t, oy = y - ay - dy * t;
        const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
        const d = (ox * ox + oy * oy) / (r * r);
        if (d < best) { best = d; nx = ox / r; ny = oy / r; }
      }
      return best > 1.02 ? null : tn(c, x, y, nx, ny, Math.min(1, best));
    }, o);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arcP(cx, cy, r, a0, a1, ry) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + r * Math.cos(a), cy + (ry === undefined ? r : ry) * Math.sin(a)]);
    }
    return p;
  }
  // 実ピクセルの点と線（col: 0=黒 1=白、w: 太さpx）
  function dab(X, Y, col, w) {
    const h = w >> 1;
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        const x = X - h + a, y = Y - h + b;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) buf[y * S + x] = col ? 2 : 1;
      }
    }
  }
  function path(p, col, w) {
    for (let k = 0; k < p.length - 1; k++) {
      const x0 = D(p[k][0]), y0 = D(p[k][1]), x1 = D(p[k + 1][0]), y1 = D(p[k + 1][1]);
      const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) dab(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col, w || 1);
    }
  }
  function line(x0, y0, x1, y1, col, w) { path([[x0, y0], [x1, y1]], col, w); }
  // 黒ふち付きの白い光線
  function beam(p, w) { path(p, 0, (w || 1) + 2); path(p, 1, w || 1); }
  function dot(x, y, col, w) { dab(D(x), D(y), col, w || 2); }
  // 黒ふち付きのきらめき（r: 腕の長さpx）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = D(x), Y = D(y);
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 0, 3); dab(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 1, 1); dab(X, Y + i, 1, 1); }
    if (r > 3) dab(X, Y, 1, 3);
  }
  function present() {
    for (let i = 0; i < buf.length; i++) out[i] = buf[i] === 2 ? WHITE : buf[i] ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f, ph) {
    let shut = 0;
    for (const s of [14, 32]) {
      const t = f - s;
      if (t >= 0 && t < 6) shut = [0.55, 1, 1, 1, 0.6, 0.25][t];
    }
    const cy = 36;
    for (const side of [-1, 1]) {
      const cx = 34 + side * 12.5;
      const top = cy - 10 + shut * 15;
      // 白目と瞳
      if (shut < 1) {
        shape(cx - 11, cy - 11, cx + 11, cy + 9, (x, y) => {
          const u = (x - cx) / 10.5, k = 1 - u * u;
          if (k < 0) return null;
          const a = top + (cy - 1 - top) * (1 - k), b = cy - 1 + 9 * Math.sqrt(k);
          if (y < a || y > b) return null;
          const dx = x - cx, dy = y - (cy - 1);
          if (dx * dx / 8 + (dy + 0.5) * (dy + 0.5) / 12 <= 1) return 0;
          const d = dx * dx / 40 + dy * dy / 58;
          if (d <= 1) return d > 0.8 ? 0 : clamp((dy + 4) / 10, 0.05, 0.8);
          return y < a + 2.5 ? 0.72 : 1;
        });
        if (shut < 0.5) {
          ell(cx - 2.5, cy - 3.5, 2, 2, 1, { ol: 0 });
          rect(cx + 2, cy + 3, 2, 2, 1, { ol: 0 });
        }
      }
      // まぶた
      if (shut > 0 && shut < 1) {
        const p = [];
        for (let i = 0; i <= 12; i++) {
          const u = -1 + i / 6;
          p.push([cx + u * 10.5, cy - 1 - 9 * Math.sqrt(Math.max(0, 1 - u * u))]);
        }
        for (let i = 12; i >= 0; i--) {
          const u = -1 + i / 6;
          p.push([cx + u * 10.5, top + (cy - 1 - top) * u * u]);
        }
        poly(p, (x, y) => (y < cy - 5 ? 1 : y < cy ? 0.9 : 0.75), { ol: 1 });
      }
      // 上まぶたの線
      const lid = [];
      for (let i = 0; i <= 12; i++) {
        const u = -1 + i / 6;
        lid.push([cx + u * 10.5, shut < 1 ? top + (cy - 1 - top) * u * u : cy + 4 - u * u * 4]);
      }
      tube(lid, 1.8, 1.8, 0, { ol: 1, w: 1 });
      // まつげ
      const tips = [];
      for (let i = 0; i < 4; i++) {
        const root = lid[side < 0 ? 1 + i * 3 : 11 - i * 3];
        const flick = f % 24 < 12 ? 0 : 1;
        const open = shut < 0.8;
        const end = open
          ? [root[0] + side * [8, 5, 3, 1][i], root[1] - [6, 9, 10, 9][i] - flick * (i % 2)]
          : [root[0] + side * [5, 3, 1, 0][i], root[1] + [5, 7, 7, 6][i]];
        const mid = open ? [root[0] + side, root[1] - 5] : [root[0], root[1] + 5];
        tube(curve(root, mid, end, 7), 1.3, 0.5, 0, { ol: 1, w: 1 });
        tips.push(end);
      }
      // 下まつげ
      if (shut < 0.8) {
        for (let i = 0; i < 3; i++) {
          const x = cx + side * (2 + i * 3);
          const y = cy - 1 + 9 * Math.sqrt(1 - Math.pow((x - cx) / 10.5, 2));
          tube([[x, y + 0.5], [x + side * 2, y + 4]], 0.8, 0.4, 0, { ol: 1, w: 1 });
        }
      }
      // 眉
      const up = shut > 0 ? 1 : 0;
      tube(curve([cx - 9, 12 + up + (side < 0 ? 2 : 0)], [cx, 6 + up], [cx + 9, 12 + up + (side > 0 ? 2 : 0)], 8), 1.5, 1.5, 0.15, { ol: 1 });
      // 星の光
      [0, 2].forEach((i, j) => {
        const t = (f + j * 9 + (side > 0 ? 5 : 0)) % 16;
        const hop = 3 * Math.sin(Math.PI * t / 16);
        spark(tips[i][0] + side, tips[i][1] - 2 - hop, t > 3 && t < 12 ? 5 : 3);
      });
      // ほお
      ell(cx + side * 4, 53, 5.2, 2.6, 0.72, { ol: 0 });
      for (const k of [-3, 0, 3]) line(cx + side * 4 + k, 54, cx + side * 4 + k + 1.5, 52, 0, 1);
    }
    if (f % 24 < 14) spark(34, 58 - (f % 24) / 4, 3);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return blinking_lashes_mono;
},
function(){
const kagome_circle_mono = (() => {
  // かごめかごめの輪　1bit 12fps
  const TAU = Math.PI * 2, S = 156, K = 2.1, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S), msk = new Uint8Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const D = v => Math.round((v + 3) * K);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rnd = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  // 形を一度マスクに描き、黒（または白）の主線を外側に付けて重ねる
  function shape(x0, y0, x1, y1, fn, o) {
    const xa = Math.max(1, D(x0) - 1), xb = Math.min(S - 2, D(x1) + 1);
    const ya = Math.max(1, D(y0) - 1), yb = Math.min(S - 2, D(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const v = fn(X / K - 3, Y / K - 3);
        if (v !== null) msk[Y * S + X] = v > (BM[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 ? 2 : 1;
      }
    }
    const ol = o && o.ol !== undefined ? o.ol : 2, cl = o && o.cl, oc = o && o.w ? 2 : 1;
    if (ol > 0 && !cl) {
      const n = Math.floor(ol), rr = ol * ol + 0.5;
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let b = -n; b <= n; b++) {
            for (let a = -n; a <= n; a++) {
              if (a * a + b * b > rr || X + a < 1 || X + a > S - 2 || Y + b < 1 || Y + b > S - 2) continue;
              if (!msk[i + b * S + a]) buf[i + b * S + a] = oc;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        if (!cl || buf[i]) buf[i] = msk[i];
        msk[i] = 0;
      }
    }
  }
  // c: 明るさ0(黒)～1(白) / [影, 光] の立体陰影 / 関数(x, y)
  function tn(c, x, y, nx, ny, d) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((v + 0.55) / 1.5, 0, 1);
  }
  function ell(cx, cy, rx, ry, c, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? null : tn(c, x, y, nx, ny, d);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return null;
      const nx = (x - x0) / w * 2 - 1, ny = (y - y0) / h * 2 - 1;
      return tn(c, x, y, nx, ny * 0.6, 0.5);
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tn(c, x, y, (x - a) / (e - a || 1) * 2 - 1, (y - b) / (f - b || 1) * 2 - 1, 0.5) : null;
    }, o);
  }
  // 太さが変わる管
  function tube(p, r0, r1, c, o) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < p.length - 1; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ox = x - ax - dx * t, oy = y - ay - dy * t;
        const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
        const d = (ox * ox + oy * oy) / (r * r);
        if (d < best) { best = d; nx = ox / r; ny = oy / r; }
      }
      return best > 1.02 ? null : tn(c, x, y, nx, ny, Math.min(1, best));
    }, o);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arcP(cx, cy, r, a0, a1, ry) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + r * Math.cos(a), cy + (ry === undefined ? r : ry) * Math.sin(a)]);
    }
    return p;
  }
  // 実ピクセルの点と線（col: 0=黒 1=白、w: 太さpx）
  function dab(X, Y, col, w) {
    const h = w >> 1;
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        const x = X - h + a, y = Y - h + b;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) buf[y * S + x] = col ? 2 : 1;
      }
    }
  }
  function path(p, col, w) {
    for (let k = 0; k < p.length - 1; k++) {
      const x0 = D(p[k][0]), y0 = D(p[k][1]), x1 = D(p[k + 1][0]), y1 = D(p[k + 1][1]);
      const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) dab(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col, w || 1);
    }
  }
  function line(x0, y0, x1, y1, col, w) { path([[x0, y0], [x1, y1]], col, w); }
  // 黒ふち付きの白い光線
  function beam(p, w) { path(p, 0, (w || 1) + 2); path(p, 1, w || 1); }
  function dot(x, y, col, w) { dab(D(x), D(y), col, w || 2); }
  // 黒ふち付きのきらめき（r: 腕の長さpx）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = D(x), Y = D(y);
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 0, 3); dab(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 1, 1); dab(X, Y + i, 1, 1); }
    if (r > 3) dab(X, Y, 1, 3);
  }
  function present() {
    for (let i = 0; i < buf.length; i++) out[i] = buf[i] === 2 ? WHITE : buf[i] ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  // 着物の柄（子どもごと）
  const KIM = [
    (x, y) => ((Math.floor(x * 0.7) + Math.floor(y * 0.7)) % 2 ? 0.05 : 0.6),
    () => 0.95,
    () => 0.25,
    (x) => (Math.floor(x * 0.8) % 2 ? 0.2 : 1),
    (x, y) => (rnd(x / 1.2, y / 1.2) > 0.7 ? 1 : 0.1),
    () => 0.62
  ];
  function scene(f, ph) {
    const moving = f < 36;
    const rot = moving ? f / 36 * TAU : 0;
    const list = [];
    for (let i = 0; i < 6; i++) {
      const a = rot + i * TAU / 6 + 0.02;
      list.push({ i, a, x: 34 + 25 * Math.cos(a), y: 40 + 17 * Math.sin(a) });
    }
    function kid(k) {
      const x = k.x, hop = moving && ((f >> 1) + k.i) % 2 ? 1 : 0;
      const y = k.y - hop;
      for (const dx of [-3, 1.5]) {
        rect(x + dx, y + 6, 2, 3 + hop, 0.9, { ol: 1 });
        rect(x + dx - 0.3, y + 8.3 + hop, 3, 1.2, 0, { ol: 1 });
      }
      const r = KIM[k.i];
      poly([[x - 3, y - 3], [x + 3.5, y - 3], [x + 6, y + 7], [x - 5.5, y + 7]], (px, py) => r(px - x, py - y));
      rect(x - 4, y + 1, 8.5, 2.4, k.i === 1 || k.i === 3 ? 0 : 1, { ol: 1 });
      ell(x, y - 8, 5.7, 5.7, [0, 0.3]);
      if (Math.sin(k.a) < 0.5) {
        ell(x, y - 7, 4.3, 4.1, 1, { ol: 1 });
        rect(x - 4, y - 11.3, 8, 2.2, 0, { ol: 0 });
        dot(x - 2, y - 7, 0, 2); dot(x + 2, y - 7, 0, 2);
        dot(x - 3, y - 5, 0, 1); dot(x + 3, y - 5, 0, 1);
        line(x - 0.5, y - 4.2, x + 0.5, y - 4.2, 0, 1);
      } else {
        rect(x - 2, y - 3, 4, 1.2, 1, { ol: 0 });
        line(x - 3, y - 11, x + 1, y - 12.5, 1, 1);
      }
      if (k.i % 2) rect(x + 1.5, y - 13.5, 3.5, 2.2, 1, { ol: 1 });
    }
    // つないだ手
    for (let i = 0; i < 6; i++) {
      const a = list[i], b = list[(i + 1) % 6];
      tube([[a.x, a.y], [(a.x + b.x) / 2, (a.y + b.y) / 2 + 2.5], [b.x, b.y]], 1.2, 1.2, 1, { ol: 2 });
    }
    const sorted = list.slice().sort((a, b) => a.y - b.y);
    sorted.filter(k => k.y < 42).forEach(kid);
    // 中央のしゃがんだ子
    ell(34, 42, 8.2, 6.2, [0.3, 0.9]);
    for (const x of [30, 34, 38]) dot(x, 41, 0, 3);
    rect(29, 45, 10, 2, 0.05, { ol: 1 });
    ell(34, 34, 6.7, 6.2, [0, 0.35]);
    path(arcP(34, 33, 4.2, Math.PI * 1.15, Math.PI * 1.55), 1, 1);
    ell(30, 37, 2.6, 2.6, 1, { ol: 1 });
    ell(38, 37, 2.6, 2.6, 1, { ol: 1 });
    rect(31.5, 27.5, 5, 2, 0.9, { ol: 1 });
    ell(29, 48, 3, 1.7, 1, { ol: 1 });
    ell(39, 48, 3, 1.7, 1, { ol: 1 });
    sorted.filter(k => k.y >= 42).forEach(kid);
    if (!moving) {
      const t = f - 36;
      [[11, 12], [57, 12], [21, 33], [47, 33], [8, 60], [60, 60]].forEach((s, i) => {
        const u = (t + i * 2) % 8;
        spark(s[0], s[1], u < 2 ? 3 : u < 6 ? 6 : 4);
      });
    } else {
      for (let k = 0; k < 2; k++) beam(arcP(34, 37, 29, rot + k * Math.PI - 0.25, rot + k * Math.PI + 0.2), 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return kagome_circle_mono;
},
function(){
const standing_desk_mono = (() => {
  // 昇降式の立ち机　1bit 12fps
  const TAU = Math.PI * 2, S = 156, K = 2.1, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S), msk = new Uint8Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const D = v => Math.round((v + 3) * K);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rnd = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  // 形を一度マスクに描き、黒（または白）の主線を外側に付けて重ねる
  function shape(x0, y0, x1, y1, fn, o) {
    const xa = Math.max(1, D(x0) - 1), xb = Math.min(S - 2, D(x1) + 1);
    const ya = Math.max(1, D(y0) - 1), yb = Math.min(S - 2, D(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const v = fn(X / K - 3, Y / K - 3);
        if (v !== null) msk[Y * S + X] = v > (BM[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 ? 2 : 1;
      }
    }
    const ol = o && o.ol !== undefined ? o.ol : 2, cl = o && o.cl, oc = o && o.w ? 2 : 1;
    if (ol > 0 && !cl) {
      const n = Math.floor(ol), rr = ol * ol + 0.5;
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let b = -n; b <= n; b++) {
            for (let a = -n; a <= n; a++) {
              if (a * a + b * b > rr || X + a < 1 || X + a > S - 2 || Y + b < 1 || Y + b > S - 2) continue;
              if (!msk[i + b * S + a]) buf[i + b * S + a] = oc;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        if (!cl || buf[i]) buf[i] = msk[i];
        msk[i] = 0;
      }
    }
  }
  // c: 明るさ0(黒)～1(白) / [影, 光] の立体陰影 / 関数(x, y)
  function tn(c, x, y, nx, ny, d) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((v + 0.55) / 1.5, 0, 1);
  }
  function ell(cx, cy, rx, ry, c, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? null : tn(c, x, y, nx, ny, d);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return null;
      const nx = (x - x0) / w * 2 - 1, ny = (y - y0) / h * 2 - 1;
      return tn(c, x, y, nx, ny * 0.6, 0.5);
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tn(c, x, y, (x - a) / (e - a || 1) * 2 - 1, (y - b) / (f - b || 1) * 2 - 1, 0.5) : null;
    }, o);
  }
  // 太さが変わる管
  function tube(p, r0, r1, c, o) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < p.length - 1; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ox = x - ax - dx * t, oy = y - ay - dy * t;
        const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
        const d = (ox * ox + oy * oy) / (r * r);
        if (d < best) { best = d; nx = ox / r; ny = oy / r; }
      }
      return best > 1.02 ? null : tn(c, x, y, nx, ny, Math.min(1, best));
    }, o);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arcP(cx, cy, r, a0, a1, ry) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + r * Math.cos(a), cy + (ry === undefined ? r : ry) * Math.sin(a)]);
    }
    return p;
  }
  // 実ピクセルの点と線（col: 0=黒 1=白、w: 太さpx）
  function dab(X, Y, col, w) {
    const h = w >> 1;
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        const x = X - h + a, y = Y - h + b;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) buf[y * S + x] = col ? 2 : 1;
      }
    }
  }
  function path(p, col, w) {
    for (let k = 0; k < p.length - 1; k++) {
      const x0 = D(p[k][0]), y0 = D(p[k][1]), x1 = D(p[k + 1][0]), y1 = D(p[k + 1][1]);
      const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) dab(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col, w || 1);
    }
  }
  function line(x0, y0, x1, y1, col, w) { path([[x0, y0], [x1, y1]], col, w); }
  // 黒ふち付きの白い光線
  function beam(p, w) { path(p, 0, (w || 1) + 2); path(p, 1, w || 1); }
  function dot(x, y, col, w) { dab(D(x), D(y), col, w || 2); }
  // 黒ふち付きのきらめき（r: 腕の長さpx）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = D(x), Y = D(y);
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 0, 3); dab(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 1, 1); dab(X, Y + i, 1, 1); }
    if (r > 3) dab(X, Y, 1, 3);
  }
  function present() {
    for (let i = 0; i < buf.length; i++) out[i] = buf[i] === 2 ? WHITE : buf[i] ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f, ph) {
    const ease = t => t * t * (3 - 2 * t);
    const up = f < 6 ? 0 : f < 20 ? ease((f - 6) / 14) : f < 30 ? 1 : f < 44 ? 1 - ease((f - 30) / 14) : 0;
    const top = 40 - 14 * up;
    const cyl = x0 => (x, y) => clamp(1 - Math.abs((x - x0) / 6 - 0.3) * 1.5, 0, 1);
    // 脚
    for (const x of [13, 49]) {
      rect(x + 1, top + 4, 4, 53 - top, cyl(x));
      rect(x, 48, 6, 11, (px, py) => clamp(0.65 - (px - x) * 0.11, 0, 1));
      rect(x - 6, 58, 18, 4, [0.1, 0.65]);
    }
    rect(19, 51, 30, 2.4, 0.2, { ol: 1 });
    // 天板（木目）
    rect(5, top, 58, 6, (x, y) => (y < top + 1.3 ? 1 : (y > top + 4.6 ? 0.3 : Math.abs(y - top - 3 - Math.sin(x / 5)) < 0.45 ? 0.15 : 0.72)));
    // 操作部
    rect(43, top + 6, 15, 5, 0.1);
    const moving = (f >= 6 && f < 20) || (f >= 30 && f < 44);
    rect(45, top + 7.2, 6, 2.4, moving && f % 4 < 2 ? 1 : 0.75, { ol: 0 });
    dot(53.3, top + 8.5, 1, f >= 6 && f < 20 ? 4 : 2);
    dot(56, top + 8.5, 1, f >= 30 && f < 44 ? 4 : 2);
    if (moving && f % 4 < 2) spark(48, top + 9, 4);
    // 植物
    const s = Math.sin(ph * 2);
    for (const [ex, ey] of [[11 + s, top - 17], [22 + s, top - 16], [16 + s, top - 21]]) {
      tube([[16, top - 9], [(16 + ex) / 2 + (ex - 16) * 0.15, (top - 9 + ey) / 2], [ex, ey]], 3, 0.9, [0.1, 0.8]);
      line(16, top - 9, ex, ey + 1, 1, 1);
    }
    poly([[10, top - 9], [23, top - 9], [20, top - 0.5], [13, top - 0.5]], [0.25, 0.85]);
    rect(9.5, top - 10.5, 14, 2.4, [0.6, 1]);
    // マグ
    ell(52, top - 5, 3.6, 3.6, [0.4, 1]);
    ell(51, top - 5, 1.4, 1.6, 0, { ol: 0 });
    rect(41, top - 9, 10, 9, (x, y) => (x < 43 ? 0.85 : x < 46 ? 1 : x < 49 ? 0.75 : 0.45));
    rect(41.5, top - 9, 9, 1.8, 0.05, { ol: 1 });
    ell(45.5, top - 4, 2, 2, 0.1, { ol: 0 });
    for (let k = 0; k < 6; k++) {
      const y = top - 11 - ((k * 2 + (f >> 1)) % 11);
      beam([[45 + 1.5 * Math.sin(k + ph * 3), y], [45 + 1.5 * Math.sin(k + ph * 3 + 0.6), y - 0.8]], 1);
    }
    // 昇降の矢印
    if (moving) {
      const dir = f < 20 ? -1 : 1;
      const o = (f % 6) >> 1;
      for (const x of [30, 35]) {
        const y = top - 9 + dir * o - (x === 35 ? 5 : 0);
        path([[x - 2.5, y - dir * 2.5], [x, y], [x + 2.5, y - dir * 2.5]], 0, 4);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return standing_desk_mono;
},
function(){
const sbiten_mono = (() => {
  // 蜂蜜香るスビテン　1bit 12fps
  const TAU = Math.PI * 2, S = 156, K = 2.1, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S), msk = new Uint8Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const D = v => Math.round((v + 3) * K);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rnd = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  // 形を一度マスクに描き、黒（または白）の主線を外側に付けて重ねる
  function shape(x0, y0, x1, y1, fn, o) {
    const xa = Math.max(1, D(x0) - 1), xb = Math.min(S - 2, D(x1) + 1);
    const ya = Math.max(1, D(y0) - 1), yb = Math.min(S - 2, D(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const v = fn(X / K - 3, Y / K - 3);
        if (v !== null) msk[Y * S + X] = v > (BM[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 ? 2 : 1;
      }
    }
    const ol = o && o.ol !== undefined ? o.ol : 2, cl = o && o.cl, oc = o && o.w ? 2 : 1;
    if (ol > 0 && !cl) {
      const n = Math.floor(ol), rr = ol * ol + 0.5;
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let b = -n; b <= n; b++) {
            for (let a = -n; a <= n; a++) {
              if (a * a + b * b > rr || X + a < 1 || X + a > S - 2 || Y + b < 1 || Y + b > S - 2) continue;
              if (!msk[i + b * S + a]) buf[i + b * S + a] = oc;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        if (!cl || buf[i]) buf[i] = msk[i];
        msk[i] = 0;
      }
    }
  }
  // c: 明るさ0(黒)～1(白) / [影, 光] の立体陰影 / 関数(x, y)
  function tn(c, x, y, nx, ny, d) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((v + 0.55) / 1.5, 0, 1);
  }
  function ell(cx, cy, rx, ry, c, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? null : tn(c, x, y, nx, ny, d);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return null;
      const nx = (x - x0) / w * 2 - 1, ny = (y - y0) / h * 2 - 1;
      return tn(c, x, y, nx, ny * 0.6, 0.5);
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tn(c, x, y, (x - a) / (e - a || 1) * 2 - 1, (y - b) / (f - b || 1) * 2 - 1, 0.5) : null;
    }, o);
  }
  // 太さが変わる管
  function tube(p, r0, r1, c, o) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < p.length - 1; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ox = x - ax - dx * t, oy = y - ay - dy * t;
        const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
        const d = (ox * ox + oy * oy) / (r * r);
        if (d < best) { best = d; nx = ox / r; ny = oy / r; }
      }
      return best > 1.02 ? null : tn(c, x, y, nx, ny, Math.min(1, best));
    }, o);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arcP(cx, cy, r, a0, a1, ry) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + r * Math.cos(a), cy + (ry === undefined ? r : ry) * Math.sin(a)]);
    }
    return p;
  }
  // 実ピクセルの点と線（col: 0=黒 1=白、w: 太さpx）
  function dab(X, Y, col, w) {
    const h = w >> 1;
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        const x = X - h + a, y = Y - h + b;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) buf[y * S + x] = col ? 2 : 1;
      }
    }
  }
  function path(p, col, w) {
    for (let k = 0; k < p.length - 1; k++) {
      const x0 = D(p[k][0]), y0 = D(p[k][1]), x1 = D(p[k + 1][0]), y1 = D(p[k + 1][1]);
      const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) dab(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col, w || 1);
    }
  }
  function line(x0, y0, x1, y1, col, w) { path([[x0, y0], [x1, y1]], col, w); }
  // 黒ふち付きの白い光線
  function beam(p, w) { path(p, 0, (w || 1) + 2); path(p, 1, w || 1); }
  function dot(x, y, col, w) { dab(D(x), D(y), col, w || 2); }
  // 黒ふち付きのきらめき（r: 腕の長さpx）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = D(x), Y = D(y);
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 0, 3); dab(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 1, 1); dab(X, Y + i, 1, 1); }
    if (r > 3) dab(X, Y, 1, 3);
  }
  function present() {
    for (let i = 0; i < buf.length; i++) out[i] = buf[i] === 2 ? WHITE : buf[i] ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f, ph) {
    // 脚と台
    rect(14, 57, 28, 6, [0.15, 0.85]);
    rect(21, 50, 14, 8, x => clamp(1 - Math.abs((x - 21) / 14 - 0.3) * 1.5, 0, 1));
    // 取っ手
    tube(curve([13, 27], [2, 34], [13, 43], 8), 1.8, 1.8, [0.5, 1]);
    // 銅の胴
    ell(28, 37, 18, 16, [0.02, 0.92]);
    for (const y of [29, 46]) rect(13.5, y, 29, 2.2, [0.5, 1], { ol: 1 });
    ell(28, 38, 5.2, 5.2, [0.55, 1]);
    ell(28, 38, 2, 2, 0.15, { ol: 1 });
    path(arcP(28, 37, 14, Math.PI * 0.98, Math.PI * 1.28, 13), 1, 3);
    // ふた
    ell(28, 21, 12, 4.5, [0.25, 1]);
    ell(28, 17, 5, 3.5, [0.2, 0.9]);
    ell(28, 12, 3.2, 3.2, [0.4, 1]);
    // 蛇口
    tube([[43, 39], [51, 39], [52, 43]], 2.4, 2, [0.45, 1]);
    rect(47, 33, 3, 5, 0.7, { ol: 1 });
    rect(45, 31.5, 7, 2.4, [0.5, 1]);
    // 杯
    tube(curve([59, 55], [66, 56], [58, 61], 8), 1.4, 1.4, [0.5, 1]);
    poly([[43, 54], [61, 54], [58, 64], [46, 64]], x => (x < 47 ? 1 : x > 55 ? 0.4 : 0.8));
    rect(45.5, 58, 13, 2.6, (x, y) => ((Math.floor(x * 0.9) + Math.floor(y * 0.9)) % 2 ? 0 : 1), { ol: 1 });
    ell(52, 54, 9, 2.6, 1);
    ell(52, 54, 7.4, 1.6, 0.4, { ol: 1 });
    // 注がれる流れ
    const stream = [];
    for (let y = 44; y <= 54; y++) stream.push([52 + 0.5 * Math.sin(y * 1.3 - f * TAU / 8), y]);
    beam(stream, 2);
    for (let y = 45 + (f % 4); y < 54; y += 4) dot(52, y, 0, 1);
    const sp = f % 8;
    spark(47 - sp / 4, 52 - sp / 2, 1);
    spark(57 + sp / 4, 52 - sp / 2, 1);
    // 香辛料の星
    for (const s of [[48, 0], [57, 2.6]]) {
      const x = s[0] + Math.sin(ph * 2 + s[1]), y = 54 - 0.6 - 0.6 * Math.sin(ph * 4 + s[1]);
      spark(x, y, 2);
    }
    for (const s of [[58, 24, 0], [53, 13, 16], [62, 37, 32]]) {
      const t = (f + s[2]) % 48;
      if (t < 30) spark(s[0] + Math.sin(t / 5), s[1] - (t >> 3), t % 10 < 5 ? 5 : 3);
    }
    // 湯気
    for (const s of [[12, 0], [44, 5], [59, 9]]) {
      const base = s[0] > 50 ? 50 : 24;
      for (let k = 0; k < 14; k++) {
        if ((k - (f >> 1) + 48 + s[1]) % 12 >= 8) continue;
        const at = j => [s[0] + 2 * Math.sin(j / 2.5 - ph * 3 + s[1]), base - j];
        beam([at(k), at(k + 1)], 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return sbiten_mono;
},
function(){
const sock_monkey_mono = (() => {
  // 靴下で作ったおさるさん　1bit 12fps
  const TAU = Math.PI * 2, S = 156, K = 2.1, BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S), msk = new Uint8Array(S * S);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const D = v => Math.round((v + 3) * K);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rnd = (x, y) => {
    let h = Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  // 形を一度マスクに描き、黒（または白）の主線を外側に付けて重ねる
  function shape(x0, y0, x1, y1, fn, o) {
    const xa = Math.max(1, D(x0) - 1), xb = Math.min(S - 2, D(x1) + 1);
    const ya = Math.max(1, D(y0) - 1), yb = Math.min(S - 2, D(y1) + 1);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const v = fn(X / K - 3, Y / K - 3);
        if (v !== null) msk[Y * S + X] = v > (BM[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 ? 2 : 1;
      }
    }
    const ol = o && o.ol !== undefined ? o.ol : 2, cl = o && o.cl, oc = o && o.w ? 2 : 1;
    if (ol > 0 && !cl) {
      const n = Math.floor(ol), rr = ol * ol + 0.5;
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let b = -n; b <= n; b++) {
            for (let a = -n; a <= n; a++) {
              if (a * a + b * b > rr || X + a < 1 || X + a > S - 2 || Y + b < 1 || Y + b > S - 2) continue;
              if (!msk[i + b * S + a]) buf[i + b * S + a] = oc;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        if (!cl || buf[i]) buf[i] = msk[i];
        msk[i] = 0;
      }
    }
  }
  // c: 明るさ0(黒)～1(白) / [影, 光] の立体陰影 / 関数(x, y)
  function tn(c, x, y, nx, ny, d) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(x, y);
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
    return c[0] + (c[1] - c[0]) * clamp((v + 0.55) / 1.5, 0, 1);
  }
  function ell(cx, cy, rx, ry, c, o) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? null : tn(c, x, y, nx, ny, d);
    }, o);
  }
  function rect(x0, y0, w, h, c, o) {
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return null;
      const nx = (x - x0) / w * 2 - 1, ny = (y - y0) / h * 2 - 1;
      return tn(c, x, y, nx, ny * 0.6, 0.5);
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tn(c, x, y, (x - a) / (e - a || 1) * 2 - 1, (y - b) / (f - b || 1) * 2 - 1, 0.5) : null;
    }, o);
  }
  // 太さが変わる管
  function tube(p, r0, r1, c, o) {
    const R = Math.max(r0, r1);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a - R, b - R, e + R, f + R, (x, y) => {
      let best = 9, nx = 0, ny = 0;
      for (let i = 0; i < p.length - 1; i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ox = x - ax - dx * t, oy = y - ay - dy * t;
        const r = r0 + (r1 - r0) * (i + t) / (p.length - 1);
        const d = (ox * ox + oy * oy) / (r * r);
        if (d < best) { best = d; nx = ox / r; ny = oy / r; }
      }
      return best > 1.02 ? null : tn(c, x, y, nx, ny, Math.min(1, best));
    }, o);
  }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function arcP(cx, cy, r, a0, a1, ry) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + r * Math.cos(a), cy + (ry === undefined ? r : ry) * Math.sin(a)]);
    }
    return p;
  }
  // 実ピクセルの点と線（col: 0=黒 1=白、w: 太さpx）
  function dab(X, Y, col, w) {
    const h = w >> 1;
    for (let b = 0; b < w; b++) {
      for (let a = 0; a < w; a++) {
        const x = X - h + a, y = Y - h + b;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) buf[y * S + x] = col ? 2 : 1;
      }
    }
  }
  function path(p, col, w) {
    for (let k = 0; k < p.length - 1; k++) {
      const x0 = D(p[k][0]), y0 = D(p[k][1]), x1 = D(p[k + 1][0]), y1 = D(p[k + 1][1]);
      const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) dab(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col, w || 1);
    }
  }
  function line(x0, y0, x1, y1, col, w) { path([[x0, y0], [x1, y1]], col, w); }
  // 黒ふち付きの白い光線
  function beam(p, w) { path(p, 0, (w || 1) + 2); path(p, 1, w || 1); }
  function dot(x, y, col, w) { dab(D(x), D(y), col, w || 2); }
  // 黒ふち付きのきらめき（r: 腕の長さpx）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = D(x), Y = D(y);
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 0, 3); dab(X, Y + i, 0, 3); }
    for (let i = -r; i <= r; i++) { dab(X + i, Y, 1, 1); dab(X, Y + i, 1, 1); }
    if (r > 3) dab(X, Y, 1, 3);
  }
  function present() {
    for (let i = 0; i < buf.length; i++) out[i] = buf[i] === 2 ? WHITE : buf[i] ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f, ph) {
    const s = Math.sin(ph), s2 = Math.sin(ph * 2);
    const bob = s2;
    const sway = 3 * s;
    // 靴下の霜降り地（影つきの網点に白黒の糸くず）
    const sock = (x, y) => {
      const n = rnd(x * 1.5, (y - bob) * 1.5);
      return n < 0.1 ? 1 : n < 0.2 ? 0 : clamp(0.5 - (x - 34) * 0.006 - (y - 36) * 0.006, 0.2, 0.68);
    };
    const red = (x, y) => (Math.floor(x + y - bob) % 4 === 0 ? 0.45 : 0.08);
    const paw = (x, y) => {
      ell(x, y, 4, 3.6, [0.75, 1]);
      rect(x - 3.8, y - 4, 7.8, 2.2, 0.05, { ol: 1 });
    };
    // しっぽ
    tube(curve([43, 48 + bob], [62 + sway, 52], [57 + sway, 28 + bob], 12), 2.6, 2, sock);
    ell(57 + sway, 28 + bob, 3, 3, red);
    // 脚
    for (const d of [-1, 1]) {
      const fx = 34 + d * 12 + 2.6 * Math.sin(ph + d), fy = 58 + (d > 0 ? s2 : -s2);
      tube(curve([34 + d * 6, 49 + bob], [34 + d * 12, 50], [fx, fy], 8), 3.4, 3, sock);
      paw(fx, fy + 2);
    }
    // 胴
    ell(34, 43 + bob, 11, 11.5, sock);
    ell(34, 46 + bob, 6, 6.5, [0.8, 1], { ol: 1 });
    dot(34, 43.5 + bob, 0, 3); dot(34, 47.5 + bob, 0, 3);
    // 腕
    for (const d of [-1, 1]) {
      const hx = 34 + d * 23 + 2 * Math.sin(ph * 2 + d), hy = 46 + 4 * Math.sin(ph + (d > 0 ? Math.PI : 0));
      tube(curve([34 + d * 8, 38 + bob], [34 + d * 19, 35 + bob], [hx, hy], 10), 3, 2.6, sock);
      paw(hx, hy + 2);
    }
    // 耳
    for (const d of [-1, 1]) {
      ell(34 + d * 16, 22 + bob, 6, 6.5, sock);
      ell(34 + d * 16, 22 + bob, 3, 3.5, [0.75, 1], { ol: 1 });
    }
    // 頭と帽子
    ell(34, 23 + bob, 14, 13, sock);
    poly([[24, 15 + bob], [27, 9 + bob], [34, 6 + bob], [42, 9 + bob], [44, 15 + bob]], (x, y) => (Math.floor((y - bob) / 2.2) % 2 ? 0.1 : 1));
    ell(34, 6 + bob, 3, 3, red);
    // 口元（赤いかかと）
    ell(34, 31 + bob, 11, 7, [0.75, 1]);
    ell(34, 33 + bob, 8.5, 4.6, red);
    line(28, 33.3 + bob, 40, 33.3 + bob, 1, 2);
    dot(27.3, 32.5 + bob, 1, 2); dot(40.7, 32.5 + bob, 1, 2);
    dot(31.5, 28 + bob, 0, 3); dot(36.5, 28 + bob, 0, 3);
    // ボタンの目
    const blink = f % 24 > 21;
    for (const x of [28, 40]) {
      ell(x, 22 + bob, 3.8, 3.8, 1);
      if (blink) line(x - 2, 22 + bob, x + 2, 22 + bob, 0, 2);
      else {
        ell(x, 22 + bob, 2.2, 2.2, 0, { ol: 0 });
        dot(x - 0.8, 21.2 + bob, 1, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return sock_monkey_mono;
}
]);
