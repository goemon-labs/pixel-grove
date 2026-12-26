window.pixelBatch("5721-mono",[
function(){
const beach_shower_mono = (() => {
  // 浜辺の屋外シャワー　1bit 12fps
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
    // 虹（白黒の帯を交互に）
    const sweep = Math.PI * (1.36 + 0.03 * Math.sin(ph));
    shape(2, 14, 34, 45, (x, y) => {
      const r = Math.hypot(x - 33, y - 45);
      if (r < 21.5 || r > 30) return null;
      let a = Math.atan2(y - 45, x - 33);
      if (a < 0) a += TAU;
      if (a < Math.PI * 1.03 || a > sweep) return null;
      return [1, 0.15, 0.85, 0.35, 0.6, 0.05][Math.min(5, Math.floor((30 - r) / 1.42))];
    }, { ol: 2 });
    // 砂
    ell(34, 59, 30, 5, (x, y) => (rnd(x * 1.6, y * 1.6) > 0.85 ? 0.3 : 0.85));
    for (let i = 0; i < 24; i++) {
      const x = 7 + (i * 13 + (f >> 1)) % 55, y = 57 + (i * 5) % 6;
      dot(x, y, i % 3 ? 0 : 1, 2);
    }
    // すのこ
    for (let i = 0; i < 6; i++) {
      const x0 = 11 + i * 8;
      rect(x0, 52, 6, 6, (x, y) => (y < 53.2 ? 1 : x > x0 + 4.4 ? 0.25 : Math.abs(x - x0 - 2.5 - Math.sin(y)) < 0.45 ? 0.15 : 0.6));
    }
    // 青い柱
    const pole = x => clamp(0.95 - Math.abs(x - 45.6) * 0.24, 0.1, 1);
    rect(44, 14, 6, 40, pole);
    tube([[46, 15], [44, 9], [37, 8], [33, 12]], 2.6, 2.6, [0.2, 0.95]);
    rect(42, 52, 10, 4, [0.3, 0.9]);
    ell(47, 33, 4, 4, [0.4, 1]);
    rect(48, 32, 6, 2.2, 0.1, { ol: 1 });
    // 丸いシャワー口
    poly([[29, 11], [37, 11], [42, 18], [24, 18]], x => (x < 30 ? 1 : x > 37 ? 0.3 : 0.6));
    ell(33, 18, 9.5, 2.5, [0.4, 1]);
    for (let x = 27; x <= 39; x += 3) dot(x, 19, 0, 2);
    // 降る水
    for (let i = 0; i < 7; i++) {
      const x0 = 25 + i * 2.7, spread = (i - 3) * 1.6;
      for (let k = 0; k < 4; k++) {
        const t = ((f % 12) / 12 + k / 4 + i * 0.37) % 1;
        const x = x0 + spread * t, y = 21 + 29 * t * (0.6 + 0.4 * t);
        beam([[x, y], [x + spread * 0.04, y + 2.4]], 2);
      }
    }
    // はね
    for (let i = 0; i < 10; i++) {
      const t = ((f + i * 5) % 12) / 12;
      const d = i % 2 ? 1 : -1;
      const x = 33 + d * (3 + (i % 5) * 2 + t * 9), y = 52 - Math.sin(t * Math.PI) * (4 + i % 4);
      spark(x, y, 1);
    }
    for (let x = 22; x <= 44; x++) {
      if ((x + f) % 5 < 3) dot(x, 51 + ((x + (f >> 1)) % 2), 1, 2);
    }
    // ひとで
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? 2.2 : 5.4;
      p.push([11 + r * Math.cos(a), 48 + r * Math.sin(a)]);
    }
    poly(p, [0.35, 0.9]);
    for (const [x, y] of [[11, 47], [10, 49], [12, 49]]) dot(x, y, 0, 2);
    if (f % 24 < 8) spark(14, 24, 5);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return beach_shower_mono;
},
function(){
const bake_zori_mono = (() => {
  // 化け草履　1bit 12fps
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
    const h = Math.abs(Math.sin(ph * 2));
    const lift = 8 * h;
    const squash = h < 0.3 ? 1 : 0;
    const lean = 3 * Math.sin(ph);
    const cy = 34 - lift + squash * 2;
    const rx = 15 + squash * 2, ry = 21 - squash * 2;
    // 影
    ell(34, 62, 16 - lift / 2, 1.8, 0.3, { ol: 0 });
    // 脚
    for (const d of [-1, 1]) {
      const hipx = 34 + d * 6 + lean / 2;
      const fx = 34 + d * (10 + (lift > 4 ? 2 : 0)), fy = 60 - lift * (d * Math.sin(ph * 2) > 0 ? 0.8 : 0.35);
      tube([[hipx, cy + ry - 4], [34 + d * 12, (cy + ry + fy) / 2], [fx, fy]], 1.8, 1.5, [0.2, 0.75]);
      ell(fx + d * 2, fy + 0.5, 4, 2, [0.2, 0.85]);
    }
    // 腕
    for (const d of [-1, 1]) {
      const wave = 7 * Math.sin(ph * 4 + (d > 0 ? Math.PI : 0));
      const hx = 34 + d * 26, hy = cy - 2 + wave;
      tube(curve([34 + d * 12, cy + 4], [34 + d * 21, cy + 10], [hx, hy], 10), 1.8, 1.4, [0.25, 0.8]);
      ell(hx, hy, 2.4, 2.4, [0.3, 0.9]);
      for (const [a, b] of [[3, -2], [1, -4], [-2, -4]]) tube([[hx, hy], [hx + d * a, hy + b]], 0.8, 0.6, 0.6, { ol: 1 });
    }
    // わらの胴（編み目）
    const off = y => lean * (cy - y) / ry;
    shape(34 - rx - 4, cy - ry, 34 + rx + 4, cy + ry, (x, y) => {
      const v = (y - cy) / ry;
      if (v * v > 1) return null;
      const w = rx * Math.pow(1 - v * v, 0.38);
      const u = x - 34 - off(y);
      if (Math.abs(u) > w) return null;
      const weave = ((y - cy) * 1.1 + Math.abs(((u + 40) % 8) - 4) + 80) % 4;
      if (Math.abs(u) > w - 2.2) return (y - cy + 80) % 3 < 1 ? 0 : 0.35;
      if (weave < 0.8) return 0.12;
      const shade = u > w - 5 || v > 0.78 ? 0.55 : 0.9;
      return weave < 2 ? Math.min(1, shade + 0.2) : shade - 0.1;
    });
    // ほつれ
    for (let i = 0; i < 5; i++) {
      const x = 26 + i * 4 + off(cy - ry);
      tube([[x, cy - ry + 1], [x + (i - 2) * 2, cy - ry - 2.5 - (i % 2)]], 0.8, 0.5, 0.8, { ol: 1 });
    }
    // 鼻緒
    const sw = 2 * Math.sin(ph * 4);
    const top = cy - ry + 4;
    const strap = (x, y) => ((Math.floor(x + y) % 4 === 0) ? 0.7 : 0.05);
    tube(curve([34 + off(top), top], [26, cy - 10], [34 - rx + 2 + sw, cy - 1], 10), 2, 2, strap);
    tube(curve([34 + off(top), top], [42, cy - 10], [34 + rx - 2 + sw, cy - 1], 10), 2, 2, strap);
    ell(34 + off(top), top, 3, 2.6, [0.05, 0.6]);
    // 一つ目
    const ex = 34 + off(cy + 1), ey = cy;
    ell(ex, ey, 8, 7.5, [0.85, 1]);
    if (f % 24 >= 21) {
      line(ex - 7, ey + 1, ex + 7, ey + 1, 0, 3);
    } else {
      const look = 2 * Math.sin(ph);
      ell(ex + look, ey + 1, 4.2, 4.6, [0.05, 0.6], { ol: 1 });
      ell(ex + look, ey + 1, 2, 2.4, 0, { ol: 0 });
      dot(ex + look - 1.2, ey - 0.8, 1, 3);
    }
    // 口と舌
    const my = cy + 11, mx = 34 + off(my);
    ell(mx, my, 7, 3, 0.02);
    tube([[mx + 1, my + 1], [mx + 3, my + 6], [mx + 6 + sw, my + 9]], 3, 2.4, [0.4, 0.95]);
    line(mx + 1, my + 2, mx + 4 + sw / 2, my + 7, 0, 1);
    for (const d of [-4, 4]) rect(mx + d - 0.8, my - 2.6, 1.8, 2, 1, { ol: 1 });
    // ぺたんの衝撃
    if (lift < 3) {
      for (const d of [-1, 1]) {
        beam([[34 + d * 20, 61], [34 + d * 26, 59]], 2);
        beam([[34 + d * 18, 57], [34 + d * 21, 53]], 2);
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
return bake_zori_mono;
},
function(){
const bookbinder_mono = (() => {
  // 製本職人　1bit 12fps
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
    const pull = 0.5 - 0.5 * Math.cos(ph * 2);
    const nod = pull > 0.6 ? 1 : 0;
    // 胴と前掛け
    poly([[18, 30], [26, 26], [42, 26], [50, 30], [51, 48], [17, 48]], x => (x < 24 ? 1 : x > 44 ? 0.65 : 0.9));
    poly([[27, 31], [41, 31], [42, 36], [46, 37], [46, 48], [22, 48], [22, 37], [26, 36]], x => (x < 29 ? 0.5 : x > 39 ? 0.15 : 0.3));
    line(27, 31, 29, 26, 0, 3); line(41, 31, 39, 26, 0, 3);
    rect(29, 36, 11, 4, 0.4, { ol: 1 });
    // 頭
    ell(34, 16 + nod, 11, 11, [0, 0.35]);
    ell(34, 18 + nod, 9, 8.5, [0.8, 1], { ol: 1 });
    poly([[24, 17 + nod], [25, 10 + nod], [31, 8 + nod], [39, 8 + nod], [44, 12 + nod], [44, 17 + nod], [38, 13 + nod], [30, 14 + nod]], 0.1, { ol: 1 });
    ell(34, 6 + nod, 4, 3, [0, 0.4]);
    path(arcP(33, 15 + nod, 7, Math.PI * 1.15, Math.PI * 1.45), 1, 1);
    // 丸眼鏡と顔
    for (const x of [30, 38.5]) {
      path(arcP(x, 18.5 + nod, 3.2, 0, TAU), 0, 1);
      if (f % 24 >= 22) line(x - 1, 19 + nod, x + 1, 19 + nod, 0, 1);
      else dot(x, 18.5 + nod, 0, 3);
    }
    line(33.2, 18 + nod, 35.3, 18 + nod, 0, 1);
    for (const x of [26.5, 41.5]) { dot(x, 22.5 + nod, 0, 1); dot(x + 1, 22 + nod, 0, 1); }
    line(33, 23.5 + nod, 36, 23.5 + nod, 0, 2);
    // 作業台
    rect(3, 50, 62, 7, (x, y) => (y < 51.3 ? 1 : y > 55.5 ? 0.3 : (x - 7 + 130) % 13 < 7 && Math.abs(y - 53.5) < 0.45 ? 0.1 : 0.6));
    rect(7, 57, 6, 7, [0.2, 0.7]);
    rect(55, 57, 6, 7, [0.2, 0.7]);
    // 紙束と背
    rect(19, 42, 24, 9, (x, y) => ((y - 43 + 40) % 2 < 0.55 ? 0.55 : 1));
    rect(19, 40, 24, 3, (x, y) => (y < 41 ? 0.6 : 0.15));
    const stitches = 1 + Math.floor((f % 48) / 12);
    for (let i = 0; i < 4; i++) {
      const x = 22 + i * 5;
      line(x, 43.5, x, 49.5, 0, i < stitches ? 3 : 1);
    }
    // 締め具
    rect(45, 41, 16, 4, [0.3, 0.85]);
    rect(45, 47, 16, 4, [0.3, 0.85]);
    rect(51, 30, 4, 11, (x, y) => (Math.floor((y + (f >> 2) % 2) / 1.4) % 2 ? 0.2 : 0.95));
    rect(47, 45, 2, 2, 0.6, { ol: 1 }); rect(57, 45, 2, 2, 0.6, { ol: 1 });
    const a = f * TAU / 24;
    const ex = 9 * Math.cos(a), ey = 2 * Math.sin(a);
    tube([[53 - ex, 30 - ey], [53 + ex, 30 + ey]], 1.4, 1.4, 0.3);
    ell(53 - ex, 30 - ey, 2.4, 2.4, [0.4, 1]);
    ell(53 + ex, 30 + ey, 2.4, 2.4, [0.4, 1]);
    // 押さえる手と腕抜き
    tube([[20, 31], [11, 40], [17, 44]], 4, 3, [0.65, 1]);
    tube([[12, 40], [17, 44]], 3.4, 3, (x, y) => (Math.floor(x + y) % 3 ? 0.15 : 0.6));
    ell(19.5, 45, 3.3, 3.1, [0.8, 1]);
    // 針を引く手
    const hx = 43 + 4 * pull, hy = 40 - 12 * pull;
    tube([[48, 31], [56 - 2 * pull, 41 - 6 * pull], [hx + 3, hy + 1]], 4, 2.8, [0.65, 1]);
    tube([[55 - 2 * pull, 40 - 6 * pull], [hx + 3, hy + 1]], 3.4, 2.8, (x, y) => (Math.floor(x + y) % 3 ? 0.15 : 0.6));
    ell(hx, hy, 3.3, 3.1, [0.8, 1]);
    // 針と糸
    const nx = hx - 7, ny = hy - 3;
    beam([[hx - 2, hy - 1], [nx, ny]], 1);
    const sx = 22 + (stitches - 1) * 5;
    const sag = 7 * (1 - pull);
    path(curve([sx, 43], [(sx + nx) / 2, (43 + ny) / 2 + sag], [nx + 3, ny + 2], 16), 0, 2);
    if (pull > 0.9) spark(nx - 1, ny - 1, 5);
    // 糸巻き
    rect(5, 43, 8, 7, (x, y) => (Math.floor(y * 1.2) % 2 ? 0.1 : 0.55));
    rect(4, 42, 10, 2, 0.95);
    rect(4, 49, 10, 2, 0.8);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return bookbinder_mono;
},
function(){
const evaporating_dish_mono = (() => {
  // 蒸発皿の食塩結晶　1bit 12fps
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
    const lv = f < 40 ? 1 - f / 40 * 0.85 : 0.15 + (f - 40) / 8 * 0.85;
    // 白磁の皿の外側
    shape(5, 36, 63, 59, (x, y) => {
      const u = (x - 34) / 29, k = 1 - u * u;
      if (k < 0 || y < 40 - 4 * Math.sqrt(k) || y > 40 + 19 * Math.sqrt(k)) return null;
      return u < -0.75 ? 0.85 : u < -0.3 ? 1 : u < 0.45 ? 0.86 : u < 0.78 ? 0.62 : 0.4;
    });
    rect(24, 59, 21, 3, x => (x < 32 ? 0.85 : 0.55));
    // 絵付けの帯
    const band = [];
    for (let x = 8; x <= 60; x += 2) band.push([x, 40 + 14 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 29, 2)))]);
    path(band, 0, 3);
    // 内側
    ell(34, 40, 29, 11, 1);
    ell(34, 40, 26.5, 9, 0.7, { ol: 1 });
    ell(34, 41.5, 25, 7.5, 0.9, { ol: 0 });
    // 水
    const wr = 12 + 13 * lv, wh = 3 + 4.5 * lv;
    ell(34, 49 - wh - 0.5, wr, wh, (x, y) => (y > 49 - wh ? 0.4 : 0.55), { ol: 1 });
    for (let i = 0; i < 3; i++) {
      const x = 34 - wr * 0.6 + ((i * 11 + (f >> 1)) % Math.round(wr * 1.1));
      line(x, 46.5 - wh + i * 2, x + 3, 46.5 - wh + i * 2, 1, 2);
    }
    // 四角い結晶
    const cr = [[34, 45, 4], [22, 42, 3], [45, 43, 4], [28, 40, 3], [53, 40, 3], [15, 39, 3], [40, 39, 2], [28, 46, 3], [50, 45, 2], [39, 46, 3]];
    const count = f < 6 ? 0 : f < 42 ? Math.min(cr.length, 1 + Math.floor((f - 6) / 3.2)) : Math.max(0, cr.length - (f - 41) * 2);
    cr.slice(0, count).map((c, i) => [c, i]).sort((a, b) => a[0][1] - b[0][1]).forEach(e => {
      const x = e[0][0], y = e[0][1], s = e[0][2];
      rect(x - 2, y - s + 2, s + 1, s, 0.93);
      poly([[x - 2, y - s + 2], [x, y - s], [x + s + 1, y - s], [x + s - 1, y - s + 2]], 1, { ol: 1 });
      poly([[x + s - 1, y - s + 2], [x + s + 1, y - s], [x + s + 1, y], [x + s - 1, y + 2]], 0.3, { ol: 1 });
      const u = (f + e[1] * 7) % 20;
      if (u < 6) spark(x + 1, y - s, u < 2 || u > 3 ? 3 : 5);
    });
    // 湯気
    for (let j = 0; j < 4; j++) {
      const bx = 16 + j * 12;
      for (let k = 0; k < 20; k++) {
        const at = i => [bx + 3 * Math.sin(i / 3 - ph * 3 + j * 1.7), 30 - i - (j % 2) * 3];
        if (at(k)[1] > 5 && (k - (f >> 1) + 48 + j * 3) % 12 < 8) beam([at(k), at(k + 1)], 2);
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
return evaporating_dish_mono;
},
function(){
const tap_shoes_mono = (() => {
  // 鳴らすタップシューズ　1bit 12fps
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
    const beat = Math.floor(f / 6) % 4;
    const air = [0.6, 0, 0, 0.35, 0.8, 1][f % 6];
    function shoe(ox, oy, mode, bright) {
      // mode: 0=つま先で打つ, 1=かかとで打つ, -1=休み
      let ang = 0, lift = 0;
      if (mode === 0) { ang = 0.26 * (1 - air); lift = 5 * air; }
      if (mode === 1) { ang = -0.26 * (1 - air); lift = 5 * air; }
      const pvx = mode === 1 ? ox - 14 : ox + 15, pvy = oy + 6;
      const c = Math.cos(ang), s = Math.sin(ang);
      const T = (x, y) => {
        const dx = ox + x - pvx, dy = oy + y - pvy;
        return [pvx + dx * c - dy * s, pvy + dx * s + dy * c - lift];
      };
      const P = list => list.map(p => T(p[0], p[1]));
      // 足首の靴下
      poly(P([[-13, -19], [-2, -19], [-2, -8], [-13, -8]]), bright ? 1 : 0.85);
      tube(P([[-12, -17], [-3, -17]]), 1.2, 1.2, 0.2, { ol: 1 });
      // 黒革の靴
      poly(P([[-16, -11], [-12, -13], [-8, -9], [-2, -11], [1, -8], [7, -5], [13, -3], [17, 0], [17, 3], [-16, 3]]), 0.04, { ol: 2 });
      tube(P([[-13, -7], [-13, 0]]), 3.6, 3.6, 0.04, { ol: 1 });
      tube(P([[4, 0], [13, 0]]), 3.8, 3.4, [0, 0.4], { ol: 1 });
      // つや
      path(P([[7, -3.4], [11, -3], [14.5, -1]]), 1, 2);
      path(P([[-15, -8], [-15, -2]]), 1, 2);
      path(P([[-8, 0.5], [3, 1]]), 1, 1);
      const gl = T(-6 + ((f >> 1) % 12), -3);
      spark(gl[0], gl[1], 3);
      // ひも
      for (let i = 0; i < 3; i++) path([T(-6 + i * 3, -9 + i * 1.3), T(-3 + i * 3, -7 + i * 1.3)], 1, 2);
      const k = T(-6, -10);
      ell(k[0] - 2, k[1] - 1, 2.4, 1.6, 0.15, { ol: 1, w: 1 });
      ell(k[0] + 2, k[1], 2.4, 1.6, 0.15, { ol: 1, w: 1 });
      // 底と銀の金具
      poly(P([[-16, 3], [17, 3], [16, 5], [-16, 5]]), 0.6, { ol: 1 });
      poly(P([[-16, 5], [-8, 5], [-8, 7], [-16, 7]]), 0.05, { ol: 1 });
      poly(P([[-16, 7], [-8, 7], [-9, 9], [-15, 9]]), 0.95, { ol: 1 });
      poly(P([[8, 5], [17, 4], [16, 7], [9, 7]]), 0.95, { ol: 1 });
      return mode === 1 ? T(-12, 9) : T(12, 7);
    }
    // 舞台の板床
    poly([[13, 33], [63, 33], [66, 60], [2, 60]], (x, y) => {
      if (y < 34.4) return 0.6;
      if ((y - 39 + 60) % 6 < 0.6) return 0.2;
      const row = 39 + Math.floor((y - 39) / 6) * 6;
      if ((x - 10 - ((row % 4) + 4) % 4 * 5 + 190) % 19 < 0.6) return 0.2;
      return 0.95;
    });
    rect(2, 59, 64, 5, [0.1, 0.5]);
    ell(43, 41, 16, 1.8, 0.5, { ol: 0 });
    ell(24, 58, 16, 1.8, 0.5, { ol: 0 });
    const back = beat >= 2 ? beat - 2 : -1;
    const front = beat < 2 ? beat : -1;
    const a = shoe(43, 31, back, false);
    const b = shoe(24, 49, front, true);
    // 音の輪
    const hit = front >= 0 ? b : a;
    const t = f % 6;
    if (t >= 1 && t <= 4) {
      const r = 3 + t * 1.5;
      beam(arcP(hit[0], hit[1], r, Math.PI * 1.06, Math.PI * 1.32), 2);
      beam(arcP(hit[0], hit[1], r, -Math.PI * 0.32, -Math.PI * 0.06), 2);
      if (t < 3) spark(hit[0], Math.min(61, hit[1] + 1), 5);
    }
    // 音の粒
    for (const n of [[9, 22, 0], [20, 17, 8], [59, 53, 16]]) {
      const k = (f + n[2]) % 24;
      const y = n[1] - (k >> 2);
      beam([[n[0] + 2, y], [n[0] + 2, y - 5], [n[0] + 4, y - 3.5]], 2);
      ell(n[0] + 0.8, y + 0.4, 1.7, 1.4, 0, { ol: 1, w: 1 });
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return tap_shoes_mono;
},
function(){
const gulper_eel_mono = (() => {
  // 大口のフウセンウナギ　1bit 12fps 48コマ
  const N = 48, K = 2.33, OX = 78 - 34 * K, OY = 78 - 35 * K;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0=透明 1=黒 2=白。階調は 0(黒)〜1(白) を組織的ディザで2色化
  const g = new Uint8Array(S * S), msk = new Uint8Array(S * S), val = new Float32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const LO = 3, HI = S - 4;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const DX = (x) => Math.round(OX + x * K), DY = (y) => Math.round(OY + y * K);
  function put(X, Y, c, clip) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * S + X;
    if (clip && !g[i]) return;
    g[i] = c > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
  }
  // fn(x, y) が階調を返した画素を塗る。o は外側の黒い縁取り(px)、clip は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, o, clip) {
    const xa = Math.max(LO, Math.floor(OX + x0 * K)), xb = Math.min(HI, Math.ceil(OX + x1 * K));
    const ya = Math.max(LO, Math.floor(OY + y0 * K)), yb = Math.min(HI, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - OX) / K, (Y - OY) / K, X, Y);
        if (v === null) continue;
        msk[i] = 1; val[i] = v;
      }
    }
    if (o) {
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let dy = -o; dy <= o; dy++) {
            for (let dx = -o; dx <= o; dx++) {
              const x = X + dx, y = Y + dy;
              if (dx * dx + dy * dy > o * o + 1 || x < LO || y < LO || x > HI || y > HI) continue;
              if (!msk[y * S + x]) g[y * S + x] = 1;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        msk[i] = 0;
        g[i] = val[i] > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
      }
    }
  }
  const tone = (c, x, y, X, Y, a, b) => (typeof c === "function" ? c(x, y, X, Y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b > 1 ? null : tone(c, x, y, X, Y, a, b);
    }, o, clip);
  }
  // 左上から光が当たる球の階調
  const ball = (lo, hi) => (x, y, X, Y, a, b) =>
    lo + (hi - lo) * clamp((-0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) + 0.25) / 1.15);
  function rect(x, y, w, h, c, o, clip) {
    shape(x, y, x + w, y + h, (px, py, X, Y) => (px < x || px >= x + w || py < y || py >= y + h ? null : tone(c, px, py, X, Y)), o, clip);
  }
  function poly(p, c, o, clip) {
    let a = 999, b = 999, e = -999, f = -999, row = null, xs = [];
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, X, Y) => {
      if (y !== row) {
        row = y; xs = [];
        const sy = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((xj - xi) * (sy - yi) / (yj - yi) + xi);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      return inside ? tone(c, x, y, X, Y) : null;
    }, o, clip);
  }
  // 太さが r0→r1 の丸棒。c には (x, y, X, Y, 長さ方向0..1, 横方向-1..1)
  function seg(x0, y0, x1, y1, r0, r1, c, o, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return tone(c, x, y, X, Y, t, (dx * py - dy * px) / (L * r));
    }, o, clip);
  }
  // 画素幅 w の線（座標は設計単位）
  function line(x0, y0, x1, y1, w, c, clip) {
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (bx - ax) * k / n - h), Y = Math.round(ay + (by - ay) * k / n - h);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, c, clip);
    }
  }
  function path(pts, w, c, clip) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], w, c, clip);
  }
  // 楕円の弧
  function arc(cx, cy, rx, ry, a0, a1, w, c, clip) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * K / 4));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, c, clip);
  }
  // 半径 r 画素の点
  function dot(x, y, r, c, clip) {
    const X = DX(x), Y = DY(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(X + i, Y + j, c, clip);
  }
  // 黒縁つきの十字の輝き（腕の長さ r 画素）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (const s of [-1, 1]) { put(X + i, Y + s, 0); put(X + s, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) if (r > 3) put(X + a, Y + b, 1);
  }
  function flush() {
    // 全体を2画素の黒い外周線で締める
    for (let pass = 0; pass < 2; pass++) {
      for (let i = S; i < S * S - S; i++) {
        if (g[i]) continue;
        const a = g[i - 1], b = g[i + 1], c = g[i - S], d = g[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) g[i] = 3;
      }
      for (let i = 0; i < S * S; i++) if (g[i] === 3) g[i] = 1;
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    const o = 0.5 - 0.5 * Math.cos(ph);
    const bob = Math.sin(ph) * 1.2;
    // 糸のように細い尾
    const pts = [];
    for (let k = 0; k <= 30; k++) {
      const u = k / 30;
      pts.push([34 + 25 * Math.sin(u * 2.35), 25 + bob + 34 * u * u - 4 * u + Math.sin(u * 7 - ph * 2) * 2.2 * u]);
    }
    pts.push([pts[30][0] - 6, pts[30][1] - 1 + Math.sin(ph * 2)]);
    for (let k = 30; k >= 0; k--) {
      const r = Math.max(0.55, 5.2 * Math.pow(1 - Math.min(k, 24) / 24, 1.3));
      seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r, r, (x, y, X, Y, u, v) => (v < -0.55 && r > 1.6 ? 0.55 : 0.06));
    }
    for (let k = 2; k < 14; k++) line(pts[k][0], pts[k][1] - 1.6, pts[k + 1][0], pts[k + 1][1] - 1.6, 1, 1, true);
    // 袋状の下あご
    const top = 17 - 7 * o + bob, low = 40 + 3 * o + bob, belly = 42 + 13 * o + bob;
    poly([[42, 27 + bob], [30, 31 + bob], [8, low - 3], [7, low], [12, belly - 3], [20, belly], [30, belly - 2], [38, belly - 9], [44, 32 + bob]], (x, y) => {
      const v = (y - 30) / (belly - 30) + (x - 26) / 60;
      return v > 0.85 ? 0.04 : v > 0.6 ? 0.13 : v > 0.35 ? 0.25 : 0.4;
    }, 3);
    for (let k = 0; k < 4; k++) {
      const a = [14 + k * 7, low + 1], b = [18 + k * 6, belly - 2];
      path([a, [(a[0] + b[0]) / 2 - 1.2, (a[1] + b[1]) / 2], b], 2, 0, true);
      line(a[0] + 1, a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1, 1, true);
    }
    // ぶわっと開く口の中
    poly([[8, top + 3], [30, 24 + bob], [38, 29 + bob], [30, 32 + bob + o * 2], [9, low - 2]], (x, y) => x < 18 ? 0.72 : x < 25 ? 0.45 : x < 31 ? 0.18 : 0, 2);
    seg(15, low - 7, 29, 31 + bob + o * 3, 1.4 + o, 2.4, (x, y, X, Y, u, v) => (v < -0.3 ? 0.95 : 0.6 - u * 0.4), 1);
    // 上あごと頭
    poly([[6, top + 2], [10, top - 1], [24, top + 1], [36, 19 + bob], [46, 24 + bob], [45, 31 + bob], [36, 31 + bob], [24, 22 + bob - 2 * o], [8, top + 5]], (x, y) => y < 21 + bob - 3 * o ? 0.3 : y < 26 + bob ? 0.13 : 0.03, 3);
    path([[10, top + 0.6], [23, top + 2], [35, 20 + bob], [43, 23.5 + bob]], 2, 1);
    // 歯
    for (let k = 0; k < 5; k++) {
      const u = k / 4;
      const x = 11 + u * 17, y = top + 5.2 + u * (18 + bob - 2 * o - top);
      line(x, y, x - 0.3, y + 1.6, 2, 1);
      const x2 = 11 + u * 17, y2 = low - 3.4 - u * (low - 33 - bob - 2 * o);
      line(x2, y2, x2 - 0.3, y2 - 1.4, 2, 1);
    }
    // 目
    ell(33, 23 + bob - o, 3.4, 3.4, 1, 2);
    ell(32.4, 23 + bob - o, 1.7, 1.9, 0);
    dot(31.8, 22.2 + bob - o, 1.3, 1);
    // えら
    arc(39, 27 + bob, 3.5, 5, -0.8, 1.2, 1, 1, true);
    // 尾の先の灯
    const tip = pts[31];
    const glow = 0.5 + 0.5 * Math.sin(ph * 4);
    ell(tip[0], tip[1], 3 + glow * 1.4, 3 + glow * 1.4, 0.5, 2);
    ell(tip[0], tip[1], 2 + glow * 0.6, 2 + glow * 0.6, 1);
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      if (glow > 0.5 || k % 2 === 0) line(tip[0] + Math.cos(a) * 5.2, tip[1] + Math.sin(a) * 5.2, tip[0] + Math.cos(a) * (6 + glow * 1.6), tip[1] + Math.sin(a) * (6 + glow * 1.6), 2, 1);
    }
    for (let k = 0; k < 3; k++) {
      const a = (t * 2 + k / 3) % 1;
      const x = 46 + k * 6 + Math.sin(a * 9) * 1.5, y = 26 - a * 18;
      ell(x, y, 1.4 + k * 0.25, 1.4 + k * 0.25, 1, 2);
      dot(x + 0.3, y + 0.3, 0.8, 0);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return gulper_eel_mono;
},
function(){
const plaster_trowel_mono = (() => {
  // 左官のこて板　1bit 12fps 48コマ
  const N = 48, K = 2.2, OX = 78 - 34 * K, OY = 78 - 38 * K;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0=透明 1=黒 2=白。階調は 0(黒)〜1(白) を組織的ディザで2色化
  const g = new Uint8Array(S * S), msk = new Uint8Array(S * S), val = new Float32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const LO = 3, HI = S - 4;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const DX = (x) => Math.round(OX + x * K), DY = (y) => Math.round(OY + y * K);
  function put(X, Y, c, clip) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * S + X;
    if (clip && !g[i]) return;
    g[i] = c > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
  }
  // fn(x, y) が階調を返した画素を塗る。o は外側の黒い縁取り(px)、clip は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, o, clip) {
    const xa = Math.max(LO, Math.floor(OX + x0 * K)), xb = Math.min(HI, Math.ceil(OX + x1 * K));
    const ya = Math.max(LO, Math.floor(OY + y0 * K)), yb = Math.min(HI, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - OX) / K, (Y - OY) / K, X, Y);
        if (v === null) continue;
        msk[i] = 1; val[i] = v;
      }
    }
    if (o) {
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let dy = -o; dy <= o; dy++) {
            for (let dx = -o; dx <= o; dx++) {
              const x = X + dx, y = Y + dy;
              if (dx * dx + dy * dy > o * o + 1 || x < LO || y < LO || x > HI || y > HI) continue;
              if (!msk[y * S + x]) g[y * S + x] = 1;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        msk[i] = 0;
        g[i] = val[i] > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
      }
    }
  }
  const tone = (c, x, y, X, Y, a, b) => (typeof c === "function" ? c(x, y, X, Y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b > 1 ? null : tone(c, x, y, X, Y, a, b);
    }, o, clip);
  }
  // 左上から光が当たる球の階調
  const ball = (lo, hi) => (x, y, X, Y, a, b) =>
    lo + (hi - lo) * clamp((-0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) + 0.25) / 1.15);
  function rect(x, y, w, h, c, o, clip) {
    shape(x, y, x + w, y + h, (px, py, X, Y) => (px < x || px >= x + w || py < y || py >= y + h ? null : tone(c, px, py, X, Y)), o, clip);
  }
  function poly(p, c, o, clip) {
    let a = 999, b = 999, e = -999, f = -999, row = null, xs = [];
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, X, Y) => {
      if (y !== row) {
        row = y; xs = [];
        const sy = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((xj - xi) * (sy - yi) / (yj - yi) + xi);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      return inside ? tone(c, x, y, X, Y) : null;
    }, o, clip);
  }
  // 太さが r0→r1 の丸棒。c には (x, y, X, Y, 長さ方向0..1, 横方向-1..1)
  function seg(x0, y0, x1, y1, r0, r1, c, o, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return tone(c, x, y, X, Y, t, (dx * py - dy * px) / (L * r));
    }, o, clip);
  }
  // 画素幅 w の線（座標は設計単位）
  function line(x0, y0, x1, y1, w, c, clip) {
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (bx - ax) * k / n - h), Y = Math.round(ay + (by - ay) * k / n - h);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, c, clip);
    }
  }
  function path(pts, w, c, clip) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], w, c, clip);
  }
  // 楕円の弧
  function arc(cx, cy, rx, ry, a0, a1, w, c, clip) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * K / 4));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, c, clip);
  }
  // 半径 r 画素の点
  function dot(x, y, r, c, clip) {
    const X = DX(x), Y = DY(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(X + i, Y + j, c, clip);
  }
  // 黒縁つきの十字の輝き（腕の長さ r 画素）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (const s of [-1, 1]) { put(X + i, Y + s, 0); put(X + s, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) if (r > 3) put(X + a, Y + b, 1);
  }
  function flush() {
    // 全体を2画素の黒い外周線で締める
    for (let pass = 0; pass < 2; pass++) {
      for (let i = S; i < S * S - S; i++) {
        if (g[i]) continue;
        const a = g[i - 1], b = g[i + 1], c = g[i - S], d = g[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) g[i] = 3;
      }
      for (let i = 0; i < S * S; i++) if (g[i] === 3) g[i] = 1;
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    const s = Math.sin(ph);
    const tx = 34 + 13 * s, ty = 42 - 8 * Math.cos(s * 1.45);
    // 壁片（れんが下地）
    poly([[8, 22], [20, 18], [34, 20], [50, 16], [61, 23], [58, 34], [61, 46], [55, 60], [40, 58], [26, 61], [9, 57], [12, 44], [7, 34]], (x, y, X, Y) => {
      const row = Math.floor(y / 6), bx = (x + (row & 1) * 6) % 12;
      if (y % 6 < 0.8 || bx < 0.8) return 0;
      if (y % 6 < 1.5 || bx < 1.5) return 0.85;
      return hash(X >> 1, Y >> 1) > 0.82 ? 0.2 : 0.45;
    }, 3);
    // 白い漆喰（扇形の塗り跡）
    poly([[11, 34], [17, 27], [30, 24], [45, 24], [56, 29], [55, 42], [58, 50], [50, 54], [36, 52], [22, 55], [13, 50], [15, 42]], (x, y) => {
      const r = Math.hypot(x - 34, y - 66);
      const band = (r + 100) % 8;
      if (band < 0.55) return 0.45;
      if (band < 2.2) return 0.82;
      return y > 48 ? 0.86 : 1;
    }, 2);
    // なめらかな弧のつや
    const a0 = Math.atan2(ty - 66, tx - 34);
    for (const r of [27, 35]) {
      arc(34, 66, r + 0.7, r + 0.7, a0 - 0.32, a0 + 0.32, 2, 0.4, true);
      arc(34, 66, r, r, a0 - 0.3, a0 + 0.3, 2, 1, true);
    }
    // こて板
    const tilt = s * 0.45;
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const R = (x, y) => [tx + x * cs - y * sn, ty + x * sn + y * cs];
    poly([R(-15, -4), R(13, -5), R(17, 1), R(13, 5), R(-15, 6)], (x, y) => {
      const v = (x - tx) * -sn + (y - ty) * cs;
      const u = (x - tx) * cs + (y - ty) * sn;
      if (v < -3) return 0.95;
      if (Math.abs(u + v - 2) < 1.6) return 0.92;
      if (Math.abs(u + v + 4) < 0.6) return 1;
      return v > 3.4 ? 0.15 : u > 6 ? 0.38 : 0.58;
    }, 3);
    const p = R(-3, -4), q = R(-3, -10), r = R(8, -10), w = R(8, -4);
    seg(p[0], p[1], q[0], q[1], 1.4, 1.4, 0.7, 2);
    seg(w[0], w[1], r[0], r[1], 1.4, 1.4, 0.4, 2);
    const a = R(-7, -11), b = R(11, -11);
    seg(a[0], a[1], b[0], b[1], 3.1, 2.7, (x, y, X, Y, u, v) => v < -0.35 ? 0.85 : v > 0.45 ? 0.1 : 0.35, 2);
    for (const k of [-0.2, 0.35]) path([R(-5, -11 + k * 3), R(9, -11 + k * 2)], 1, 0, true);
    // こてにのる漆喰
    for (const [u, rx, ry] of [[-12, 3.6, 2.6], [2, 3.2, 2.1], [-6, 4.8, 3.2]]) {
      const c = R(u, 6.2);
      ell(c[0], c[1], rx, ry, ball(0.45, 1.1), 2);
    }
    if (f % 12 < 6) { const c = R(9, -2); spark(c[0], c[1], f % 12 < 3 ? 4 : 6); }
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return plaster_trowel_mono;
},
function(){
const filter_pitcher_mono = (() => {
  // 浄水ポット　1bit 12fps 48コマ
  const N = 48, K = 2.36, OX = 78 - 34.5 * K, OY = 78 - 34 * K;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0=透明 1=黒 2=白。階調は 0(黒)〜1(白) を組織的ディザで2色化
  const g = new Uint8Array(S * S), msk = new Uint8Array(S * S), val = new Float32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const LO = 3, HI = S - 4;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const DX = (x) => Math.round(OX + x * K), DY = (y) => Math.round(OY + y * K);
  function put(X, Y, c, clip) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * S + X;
    if (clip && !g[i]) return;
    g[i] = c > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
  }
  // fn(x, y) が階調を返した画素を塗る。o は外側の黒い縁取り(px)、clip は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, o, clip) {
    const xa = Math.max(LO, Math.floor(OX + x0 * K)), xb = Math.min(HI, Math.ceil(OX + x1 * K));
    const ya = Math.max(LO, Math.floor(OY + y0 * K)), yb = Math.min(HI, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - OX) / K, (Y - OY) / K, X, Y);
        if (v === null) continue;
        msk[i] = 1; val[i] = v;
      }
    }
    if (o) {
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let dy = -o; dy <= o; dy++) {
            for (let dx = -o; dx <= o; dx++) {
              const x = X + dx, y = Y + dy;
              if (dx * dx + dy * dy > o * o + 1 || x < LO || y < LO || x > HI || y > HI) continue;
              if (!msk[y * S + x]) g[y * S + x] = 1;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        msk[i] = 0;
        g[i] = val[i] > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
      }
    }
  }
  const tone = (c, x, y, X, Y, a, b) => (typeof c === "function" ? c(x, y, X, Y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b > 1 ? null : tone(c, x, y, X, Y, a, b);
    }, o, clip);
  }
  // 左上から光が当たる球の階調
  const ball = (lo, hi) => (x, y, X, Y, a, b) =>
    lo + (hi - lo) * clamp((-0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) + 0.25) / 1.15);
  function rect(x, y, w, h, c, o, clip) {
    shape(x, y, x + w, y + h, (px, py, X, Y) => (px < x || px >= x + w || py < y || py >= y + h ? null : tone(c, px, py, X, Y)), o, clip);
  }
  function poly(p, c, o, clip) {
    let a = 999, b = 999, e = -999, f = -999, row = null, xs = [];
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, X, Y) => {
      if (y !== row) {
        row = y; xs = [];
        const sy = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((xj - xi) * (sy - yi) / (yj - yi) + xi);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      return inside ? tone(c, x, y, X, Y) : null;
    }, o, clip);
  }
  // 太さが r0→r1 の丸棒。c には (x, y, X, Y, 長さ方向0..1, 横方向-1..1)
  function seg(x0, y0, x1, y1, r0, r1, c, o, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return tone(c, x, y, X, Y, t, (dx * py - dy * px) / (L * r));
    }, o, clip);
  }
  // 画素幅 w の線（座標は設計単位）
  function line(x0, y0, x1, y1, w, c, clip) {
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (bx - ax) * k / n - h), Y = Math.round(ay + (by - ay) * k / n - h);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, c, clip);
    }
  }
  function path(pts, w, c, clip) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], w, c, clip);
  }
  // 楕円の弧
  function arc(cx, cy, rx, ry, a0, a1, w, c, clip) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * K / 4));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, c, clip);
  }
  // 半径 r 画素の点
  function dot(x, y, r, c, clip) {
    const X = DX(x), Y = DY(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(X + i, Y + j, c, clip);
  }
  // 黒縁つきの十字の輝き（腕の長さ r 画素）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (const s of [-1, 1]) { put(X + i, Y + s, 0); put(X + s, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) if (r > 3) put(X + a, Y + b, 1);
  }
  function flush() {
    // 全体を2画素の黒い外周線で締める
    for (let pass = 0; pass < 2; pass++) {
      for (let i = S; i < S * S - S; i++) {
        if (g[i]) continue;
        const a = g[i - 1], b = g[i + 1], c = g[i - S], d = g[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) g[i] = 3;
      }
      for (let i = 0; i < S * S; i++) if (g[i] === 3) g[i] = 1;
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    const rise = 0.5 - 0.5 * Math.cos(ph);
    const lower = 49 - 6 * rise;
    const upper = 20 + 5 * rise;
    // 取っ手
    const grip = (x, y, X, Y, u, v) => (v < -0.35 ? 0.95 : v > 0.4 ? 0.25 : 0.6);
    seg(46, 19, 58, 21, 3, 3, grip, 3);
    seg(58, 21, 58, 40, 3, 3, grip, 3);
    seg(58, 40, 47, 46, 3, 2.5, grip, 3);
    // 透明な本体
    poly([[8, 13], [17, 15], [49, 15], [48, 40], [46, 58], [43, 61], [19, 61], [16, 58], [15, 24]], (x) => x < 19 ? 1 : x > 44 ? 0.8 : 0.96, 3);
    // 下にたまる澄んだ水
    poly([[16.6, lower - 1], [47.4, lower - 1], [46, 58], [43, 60], [19, 60], [16.6, 57]], (x, y) => {
      const w = lower + Math.sin(x * 0.5 + ph * 4) * 0.7;
      if (y < w) return null;
      if (y < w + 0.9) return 0;
      if (y < w + 2) return 1;
      return x < 21 ? 0.72 : x > 42 || y > 56 ? 0.28 : 0.55;
    });
    // 上の水（ろ過前）
    poly([[16.6, upper], [47.4, upper], [46.6, 32], [40, 35], [24, 35], [16.6, 32]], (x, y) => y < upper + 1 ? 0 : y < upper + 2 ? 1 : x < 21 ? 0.88 : x > 42 ? 0.5 : 0.7);
    // 白いろ過筒
    rect(23, 18, 18, 4, (x) => x > 36 ? 0.55 : 1, 2);
    poly([[26, 22], [38, 22], [37, 39], [34, 42], [30, 42], [27, 39]], (x) => x < 29 ? 1 : x > 34.5 ? 0.6 : 0.92, 2);
    for (let y = 26; y < 39; y += 3) line(27.5, y, 36.5, y, 1, 0.1);
    // 青帯
    rect(27, 30, 10.5, 3, (x) => x > 34 ? 0.1 : 0.3, 1);
    // ふた
    poly([[10, 11], [20, 9], [46, 9], [51, 13], [51, 16], [14, 16]], (x, y) => y < 11 ? 0.75 : y > 14 ? 0.05 : x < 24 ? 0.45 : 0.22, 2);
    rect(27, 6, 12, 3, (x) => x < 31 ? 0.9 : x > 35 ? 0.2 : 0.5, 2);
    // つや
    line(19, 19, 19, 44, 2, 1); line(20.8, 19, 20.8, 29, 1, 1); line(19, 48, 19, 55, 2, 1);
    for (let y = 46; y < 58; y += 4) line(43.5, y, 46, y, 1, 1);
    line(22, 60, 40, 60, 1, 1);
    // しずく
    for (let k = 0; k < 2; k++) {
      const a = (t * 4 + k * 0.5) % 1;
      const y = 43 + (lower - 43) * a * a;
      if (a < 0.85) { seg(32, y - 1.6, 32, y, 0.3, 1.3, 0.15); dot(31.6, y - 0.2, 0.6, 1); }
      else {
        arc(32, lower, 3.5 + (a - 0.85) * 20, 1.2, Math.PI, Math.PI * 2, 2, 0);
        for (const d of [-3.5, 3.5]) dot(32 + d, lower - 2 - (a - 0.85) * 8, 1.2, 0);
      }
    }
    for (let k = 0; k < 3; k++) {
      const a = (t * 2 + k / 3) % 1;
      const y = 58 - a * (56 - lower);
      dot(24 + k * 8, y, 1.7, 1); dot(24 + k * 8, y, 0.5, 0);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return filter_pitcher_mono;
},
function(){
const steam_burst_mono = (() => {
  // 噴き出す蒸気の一撃　1bit 12fps 24コマ
  const N = 24, K = 2.2, OX = 78 - 34 * K, OY = 78 - 36 * K;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0=透明 1=黒 2=白。階調は 0(黒)〜1(白) を組織的ディザで2色化
  const g = new Uint8Array(S * S), msk = new Uint8Array(S * S), val = new Float32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const LO = 3, HI = S - 4;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const DX = (x) => Math.round(OX + x * K), DY = (y) => Math.round(OY + y * K);
  function put(X, Y, c, clip) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * S + X;
    if (clip && !g[i]) return;
    g[i] = c > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
  }
  // fn(x, y) が階調を返した画素を塗る。o は外側の黒い縁取り(px)、clip は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, o, clip) {
    const xa = Math.max(LO, Math.floor(OX + x0 * K)), xb = Math.min(HI, Math.ceil(OX + x1 * K));
    const ya = Math.max(LO, Math.floor(OY + y0 * K)), yb = Math.min(HI, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - OX) / K, (Y - OY) / K, X, Y);
        if (v === null) continue;
        msk[i] = 1; val[i] = v;
      }
    }
    if (o) {
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let dy = -o; dy <= o; dy++) {
            for (let dx = -o; dx <= o; dx++) {
              const x = X + dx, y = Y + dy;
              if (dx * dx + dy * dy > o * o + 1 || x < LO || y < LO || x > HI || y > HI) continue;
              if (!msk[y * S + x]) g[y * S + x] = 1;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        msk[i] = 0;
        g[i] = val[i] > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
      }
    }
  }
  const tone = (c, x, y, X, Y, a, b) => (typeof c === "function" ? c(x, y, X, Y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b > 1 ? null : tone(c, x, y, X, Y, a, b);
    }, o, clip);
  }
  // 左上から光が当たる球の階調
  const ball = (lo, hi) => (x, y, X, Y, a, b) =>
    lo + (hi - lo) * clamp((-0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) + 0.25) / 1.15);
  function rect(x, y, w, h, c, o, clip) {
    shape(x, y, x + w, y + h, (px, py, X, Y) => (px < x || px >= x + w || py < y || py >= y + h ? null : tone(c, px, py, X, Y)), o, clip);
  }
  function poly(p, c, o, clip) {
    let a = 999, b = 999, e = -999, f = -999, row = null, xs = [];
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, X, Y) => {
      if (y !== row) {
        row = y; xs = [];
        const sy = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((xj - xi) * (sy - yi) / (yj - yi) + xi);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      return inside ? tone(c, x, y, X, Y) : null;
    }, o, clip);
  }
  // 太さが r0→r1 の丸棒。c には (x, y, X, Y, 長さ方向0..1, 横方向-1..1)
  function seg(x0, y0, x1, y1, r0, r1, c, o, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return tone(c, x, y, X, Y, t, (dx * py - dy * px) / (L * r));
    }, o, clip);
  }
  // 画素幅 w の線（座標は設計単位）
  function line(x0, y0, x1, y1, w, c, clip) {
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (bx - ax) * k / n - h), Y = Math.round(ay + (by - ay) * k / n - h);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, c, clip);
    }
  }
  function path(pts, w, c, clip) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], w, c, clip);
  }
  // 楕円の弧
  function arc(cx, cy, rx, ry, a0, a1, w, c, clip) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * K / 4));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, c, clip);
  }
  // 半径 r 画素の点
  function dot(x, y, r, c, clip) {
    const X = DX(x), Y = DY(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(X + i, Y + j, c, clip);
  }
  // 黒縁つきの十字の輝き（腕の長さ r 画素）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (const s of [-1, 1]) { put(X + i, Y + s, 0); put(X + s, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) if (r > 3) put(X + a, Y + b, 1);
  }
  function flush() {
    // 全体を2画素の黒い外周線で締める
    for (let pass = 0; pass < 2; pass++) {
      for (let i = S; i < S * S - S; i++) {
        if (g[i]) continue;
        const a = g[i - 1], b = g[i + 1], c = g[i - S], d = g[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) g[i] = 3;
      }
      for (let i = 0; i < S * S; i++) if (g[i] === 3) g[i] = 1;
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    const puffs = [];
    for (let k = 0; k < 15; k++) {
      const age = (t + k / 15) % 1;
      const lane = (k * 7) % 5 - 2;
      const ang = -Math.PI / 2 + lane * 0.4 + Math.sin(k * 3.1) * 0.12;
      const dist = 4 + 33 * Math.pow(age, 0.75);
      const r = age < 0.7 ? 2.5 + age * 8.5 : 8.4 * (1 - age) / 0.3;
      puffs.push({ age, k, x: 34 + Math.cos(ang) * dist * 0.92, y: 47 + Math.sin(ang) * dist, r });
    }
    puffs.sort((a, b) => b.age - a.age);
    // もくもく膨らむ蒸気
    for (const p of puffs) {
      if (p.r < 1.2) continue;
      const thin = p.age > 0.72;
      ell(p.x, p.y, p.r, p.r * 0.9, (x, y, X, Y, a, b) => {
        const d = a * 0.5 + b * 0.8;
        if (thin) return d > 0.3 ? 0.55 : 0.85;
        return d > 0.62 ? 0.45 : d > 0.34 ? 0.72 : 1;
      }, 2);
      if (p.r > 4 && !thin) arc(p.x, p.y, p.r * 0.55, p.r * 0.5, 0.3 + p.k, 1.7 + p.k, 1, 0.1, true);
    }
    // 根元の勢い
    poly([[29, 49], [25, 36], [31, 39], [34, 31], [37, 39], [43, 36], [39, 49]], (x, y) => y > 42 || Math.abs(x - 34) < 3 ? 1 : 0.75, 2);
    for (const d of [-1, 0, 1]) line(34 + d * 2, 47, 34 + d * 6, 39 - (d === 0 ? 3 : 0) + (f % 3), 1, 0);
    // 残る水滴
    for (const p of puffs) {
      if (p.age > 0.72) {
        const x = p.x + (p.x - 34) * 0.15, y = p.y + (p.age - 0.72) * 24;
        seg(x, y - 1.8, x, y, 0.3, 1.3, 0.4, 2);
        dot(x - 0.3, y - 0.2, 0.7, 1);
      }
    }
    // 丸い金具
    const shake = (f % 2) * 0.5;
    const metal = (x) => { const u = clamp((x - 22) / 24); return u < 0.12 ? 0.5 : u < 0.36 ? 1 : u < 0.62 ? 0.6 : u < 0.86 ? 0.3 : 0.55; };
    rect(24, 53, 20, 9, metal, 3);
    line(30, 54, 30, 61, 2, 0); line(38, 54, 38, 61, 2, 0); line(24, 58, 44, 58, 1, 0);
    poly([[21, 49 + shake], [47, 49 + shake], [45, 54 + shake], [23, 54 + shake]], metal, 3);
    ell(34, 49 + shake, 13, 3.6, ball(0.5, 1.2), 2);
    ell(34, 49 + shake, 6.2, 2, 0, 1);
    ell(34, 48.6 + shake, 3.6, 0.9, 1);
    for (const x of [25, 29, 39, 43]) dot(x, 52 + shake, 1.6, x < 34 ? 1 : 0);
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return steam_burst_mono;
},
function(){
const ball_lightning_mono = (() => {
  // 漂う球電　1bit 12fps 48コマ
  const N = 48, K = 2.3, OX = 78 - 34 * K, OY = 78 - 34 * K;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // g: 0=透明 1=黒 2=白。階調は 0(黒)〜1(白) を組織的ディザで2色化
  const g = new Uint8Array(S * S), msk = new Uint8Array(S * S), val = new Float32Array(S * S);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const LO = 3, HI = S - 4;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  const DX = (x) => Math.round(OX + x * K), DY = (y) => Math.round(OY + y * K);
  function put(X, Y, c, clip) {
    if (X < LO || Y < LO || X > HI || Y > HI) return;
    const i = Y * S + X;
    if (clip && !g[i]) return;
    g[i] = c > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
  }
  // fn(x, y) が階調を返した画素を塗る。o は外側の黒い縁取り(px)、clip は描画済みの上だけ
  function shape(x0, y0, x1, y1, fn, o, clip) {
    const xa = Math.max(LO, Math.floor(OX + x0 * K)), xb = Math.min(HI, Math.ceil(OX + x1 * K));
    const ya = Math.max(LO, Math.floor(OY + y0 * K)), yb = Math.min(HI, Math.ceil(OY + y1 * K));
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (clip && !g[i]) continue;
        const v = fn((X - OX) / K, (Y - OY) / K, X, Y);
        if (v === null) continue;
        msk[i] = 1; val[i] = v;
      }
    }
    if (o) {
      for (let Y = ya; Y <= yb; Y++) {
        for (let X = xa; X <= xb; X++) {
          const i = Y * S + X;
          if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
          for (let dy = -o; dy <= o; dy++) {
            for (let dx = -o; dx <= o; dx++) {
              const x = X + dx, y = Y + dy;
              if (dx * dx + dy * dy > o * o + 1 || x < LO || y < LO || x > HI || y > HI) continue;
              if (!msk[y * S + x]) g[y * S + x] = 1;
            }
          }
        }
      }
    }
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (!msk[i]) continue;
        msk[i] = 0;
        g[i] = val[i] > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1;
      }
    }
  }
  const tone = (c, x, y, X, Y, a, b) => (typeof c === "function" ? c(x, y, X, Y, a, b) : c);
  function ell(cx, cy, rx, ry, c, o, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      return a * a + b * b > 1 ? null : tone(c, x, y, X, Y, a, b);
    }, o, clip);
  }
  // 左上から光が当たる球の階調
  const ball = (lo, hi) => (x, y, X, Y, a, b) =>
    lo + (hi - lo) * clamp((-0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) + 0.25) / 1.15);
  function rect(x, y, w, h, c, o, clip) {
    shape(x, y, x + w, y + h, (px, py, X, Y) => (px < x || px >= x + w || py < y || py >= y + h ? null : tone(c, px, py, X, Y)), o, clip);
  }
  function poly(p, c, o, clip) {
    let a = 999, b = 999, e = -999, f = -999, row = null, xs = [];
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y, X, Y) => {
      if (y !== row) {
        row = y; xs = [];
        const sy = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push((xj - xi) * (sy - yi) / (yj - yi) + xi);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      return inside ? tone(c, x, y, X, Y) : null;
    }, o, clip);
  }
  // 太さが r0→r1 の丸棒。c には (x, y, X, Y, 長さ方向0..1, 横方向-1..1)
  function seg(x0, y0, x1, y1, r0, r1, c, o, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r) return null;
      return tone(c, x, y, X, Y, t, (dx * py - dy * px) / (L * r));
    }, o, clip);
  }
  // 画素幅 w の線（座標は設計単位）
  function line(x0, y0, x1, y1, w, c, clip) {
    const ax = OX + x0 * K, ay = OY + y0 * K, bx = OX + x1 * K, by = OY + y1 * K;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(ax + (bx - ax) * k / n - h), Y = Math.round(ay + (by - ay) * k / n - h);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, c, clip);
    }
  }
  function path(pts, w, c, clip) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], w, c, clip);
  }
  // 楕円の弧
  function arc(cx, cy, rx, ry, a0, a1, w, c, clip) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * K / 4));
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const a = a0 + (a1 - a0) * k / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, c, clip);
  }
  // 半径 r 画素の点
  function dot(x, y, r, c, clip) {
    const X = DX(x), Y = DY(y), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.5) put(X + i, Y + j, c, clip);
  }
  // 黒縁つきの十字の輝き（腕の長さ r 画素）
  function spark(x, y, r) {
    if (r < 1) return;
    const X = DX(x), Y = DY(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (const s of [-1, 1]) { put(X + i, Y + s, 0); put(X + s, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) if (r > 3) put(X + a, Y + b, 1);
  }
  function flush() {
    // 全体を2画素の黒い外周線で締める
    for (let pass = 0; pass < 2; pass++) {
      for (let i = S; i < S * S - S; i++) {
        if (g[i]) continue;
        const a = g[i - 1], b = g[i + 1], c = g[i - S], d = g[i + S];
        if (a === 1 || a === 2 || b === 1 || b === 2 || c === 1 || c === 2 || d === 1 || d === 2) g[i] = 3;
      }
      for (let i = 0; i < S * S; i++) if (g[i] === 3) g[i] = 1;
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t, ph) {
    const cx = 34 + 3 * Math.sin(ph), cy = 34 + 2.5 * Math.sin(ph * 2);
    let R = 14 + Math.sin(ph * 6) * 0.8;
    const pop = f >= 36 && f < 42;
    if (pop) R = 0;
    else if (f >= 42) R = 4 + (f - 42) * 1.7;
    const seed = f >> 1;
    // 四方へ伸びる放電
    function bolt(a, r0, r1, k) {
      const pts = [[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0]];
      let fork = null;
      for (let i = 1; i <= 4; i++) {
        const r = r0 + (r1 - r0) * i / 4;
        const off = (hash(seed + k * 17, i) - 0.5) * 9 * (i < 4 ? 1 : 0.4);
        const p = [cx + Math.cos(a) * r - Math.sin(a) * off, cy + Math.sin(a) * r + Math.cos(a) * off];
        pts.push(p);
        if (i === 2) fork = [p, [p[0] + Math.cos(a + 1) * 5, p[1] + Math.sin(a + 1) * 5]];
      }
      path(pts, 6, 0); path(fork, 4, 0);
      path(pts, 2, 1); path(fork, 1, 1);
      dot(pts[4][0], pts[4][1], 2.6, 0); dot(pts[4][0], pts[4][1], 1.2, 1);
    }
    if (!pop) {
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 + ph + (hash(seed, k) - 0.5) * 0.5;
        bolt(a, R - 1, Math.min(26, R + 9 + hash(k, seed) * 6), k);
      }
      // 光球
      ell(cx, cy, R, R, (x, y, X, Y) => {
        const d = Math.hypot(x - cx + R * 0.14, y - cy + R * 0.14) / R;
        return d < 0.5 ? 1 : d < 0.68 ? 0.82 : d < 0.86 ? 0.6 : d < 1.02 ? 0.34 : 0.12;
      }, 3);
      arc(cx, cy, R * 0.9, R * 0.9, 0.2, 1.5, 2, 1);
      for (let k = 0; k < 4; k++) {
        const a = ph * 2 + k * 1.6;
        const p0 = [cx + Math.cos(a) * R * 0.2, cy + Math.sin(a) * R * 0.2];
        const p1 = [cx + Math.cos(a + 0.45) * R * 0.55 + Math.sin(k + seed) * 1.2, cy + Math.sin(a + 0.45) * R * 0.55];
        const p2 = [cx + Math.cos(a + 0.9) * R * 0.8, cy + Math.sin(a + 0.9) * R * 0.8];
        path([p0, p1, p2], 1, 0.1, true);
      }
      if (R > 8) spark(cx - 6, cy - 6, 5);
    } else {
      // ぱちんと弾ける
      const u = (f - 36) / 6;
      for (let k = 0; k < 24; k++) {
        const a = k * Math.PI / 12;
        const r = 7 + u * 16 + (k % 2) * 3;
        line(cx + Math.cos(a) * r * 0.68, cy + Math.sin(a) * r * 0.68, cx + Math.cos(a) * r, cy + Math.sin(a) * r, k % 2 ? 3 : 4, 0);
        dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3, 0);
        dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.5, 1);
      }
      if (f < 39) {
        ell(cx, cy, 9 - (f - 36) * 2, 9 - (f - 36) * 2, 1, 3);
        arc(cx, cy, 12 + (f - 36) * 4, 12 + (f - 36) * 4, 0, Math.PI * 2, 2, 0);
      } else for (let k = 0; k < 4; k++) spark(cx + (k % 2 ? 5 : -5), cy + (k < 2 ? -4 : 4), 4);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    const f = ((frame % N) + N) % N;
    scene(f, f / N, f / N * Math.PI * 2);
    flush();
    return canvas;
  };
})();
return ball_lightning_mono;
}
]);
