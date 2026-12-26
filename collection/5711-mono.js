window.pixelBatch("5711-mono",[
function(){
const steeplechase_mono = (() => {
  // 水濠を跳ぶ障害走　1bit 12fps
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
    const lerp = (a, b, t) => a + (b - a) * t;
    // 水濠
    const surf = [];
    for (let x = 28; x <= 63; x += 2.5) surf.push([x, 52.6 + 1.1 * Math.sin(x * 0.9 - f * TAU / 12)]);
    poly(surf.concat([[60, 63], [28, 63]]), (x, y) => {
      const w = (y - 52 + 1.1 * Math.sin(x * 0.7 + f * TAU / 16 + Math.floor((y - 52) / 3.2) * 2)) % 3.2;
      return w < 0.9 ? 0.1 : y > 59.5 ? 0.6 : 1;
    });
    for (let i = 0; i < 5; i++) {
      const x = 33 + ((i * 11 + (f >> 1)) % 26), y = 55.5 + (i % 3) * 2.4;
      spark(x + 1, y, 2);
    }
    // 地面
    rect(6, 56, 16, 7, (x, y) => (y < 57.3 ? 0.9 : rnd(x, y) > 0.8 ? 0.8 : 0.35));
    // 障害（丸太）
    rect(23, 46, 5, 17, x => (x < 24.5 ? 0.75 : x > 26.5 ? 0.15 : 0.45));
    rect(18, 40, 15, 7, (x, y) => (y < 41.5 ? 0.9 : Math.abs(y - 43.5) < 0.4 ? 0 : y > 45 ? 0.2 : 0.55));
    ell(31.5, 43.5, 2.2, 3, 0.95);
    ell(31.5, 43.5, 0.9, 1.3, 0.2, { ol: 0 });
    // 走者の位置と姿勢
    let x, y, pose;
    if (f < 10) { x = lerp(14, 19, f / 10); y = lerp(37, 30, f / 10); pose = "run"; }
    else if (f < 18) { x = lerp(18, 28, (f - 10) / 8); y = lerp(27, 23, (f - 10) / 8); pose = "step"; }
    else if (f < 30) { const t = (f - 18) / 12; x = lerp(28, 45, t); y = lerp(23, 39, t) - 12 * Math.sin(Math.PI * t); pose = "air"; }
    else if (f < 42) { x = lerp(45, 49, (f - 30) / 12); y = 40 - (f - 30) / 4; pose = "land"; }
    else { const t = (f - 42) / 6; x = lerp(49, 14, t); y = 37 - 12 * Math.sin(Math.PI * t); pose = "air"; }
    const sw = Math.sin(f * TAU / 8);
    let legF, legB, armF, armB;
    if (pose === "run") {
      legF = [[x, y + 6], [x + 4 + 3 * sw, y + 11], [x + 2 + 7 * sw, y + 18]];
      legB = [[x - 1, y + 6], [x - 3 - 3 * sw, y + 12], [x - 6 - 5 * sw, y + 16]];
      armF = [[x + 2, y - 5], [x - 3 * sw, y], [x + 4 - 6 * sw, y + 1]];
      armB = [[x + 2, y - 5], [x + 4 + 3 * sw, y - 1], [x + 6 + 5 * sw, y - 4]];
    } else if (pose === "step") {
      legF = [[x, y + 6], [x + 7, y + 7], [26, 38]];
      legB = [[x - 1, y + 6], [x - 6, y + 12], [x - 12, y + 12]];
      armF = [[x + 2, y - 5], [x + 7, y - 2], [x + 10, y - 6]];
      armB = [[x + 2, y - 5], [x - 4, y - 4], [x - 7, y]];
    } else if (pose === "air") {
      legF = [[x, y + 6], [x + 8, y + 8], [x + 13, y + 13]];
      legB = [[x - 1, y + 6], [x - 7, y + 10], [x - 12, y + 7]];
      armF = [[x + 2, y - 5], [x + 8, y - 6], [x + 12, y - 11]];
      armB = [[x + 2, y - 5], [x - 5, y - 6], [x - 8, y - 2]];
    } else {
      legF = [[x, y + 6], [x + 6, y + 10], [x + 4, y + 18]];
      legB = [[x - 1, y + 6], [x - 6, y + 11], [x - 7, y + 17]];
      armF = [[x + 2, y - 5], [x + 8, y - 2], [x + 11, y + 2]];
      armB = [[x + 2, y - 5], [x - 4, y - 8], [x - 6, y - 12]];
    }
    const leg = (l, tone) => {
      tube(l, 2.7, 1.8, tone);
      ell(l[2][0] + 1, l[2][1], 3.2, 2.1, 1);
      line(l[2][0] - 1, l[2][1] + 1, l[2][0] + 3, l[2][1] + 1, 0, 1);
    };
    tube(armB, 1.9, 1.5, 0.4);
    leg(legB, 0.4);
    tube([[x + 3, y - 6], [x, y + 3]], 4.6, 3.8, [0.02, 0.45]);
    ell(x - 0.5, y + 5, 4.4, 3.4, 0.05);
    rect(x - 1, y - 3, 4.2, 4.2, 1, { ol: 1 });
    line(x + 1, y - 2, x + 1, y, 0, 2);
    leg(legF, [0.6, 1]);
    tube(armF, 1.9, 1.5, [0.65, 1]);
    ell(x + 5, y - 13, 4.9, 4.9, [0.75, 1]);
    ell(x + 3.5, y - 15.6, 4.9, 3, [0, 0.3]);
    rect(x + 0.5, y - 15, 9.5, 1.6, 1, { ol: 1 });
    dot(x + 7.3, y - 12.5, 0, 2);
    line(x + 7, y - 10.3, x + 8.5, y - 10.5, 0, 1);
    // しぶき
    if (f >= 28 && f < 46) {
      const t = (f - 28) / 17;
      const h = Math.sin(Math.PI * Math.min(1, t * 1.15));
      if (h > 0.15) {
        for (const d of [-2, -1, 1, 2]) {
          tube([[47 + d * 3, 55], [47 + d * (4 + 4 * t), 55 - h * (Math.abs(d) === 1 ? 19 : 12)]], 2.2 * h + 0.6, 0.6, [0.7, 1]);
        }
        ell(47, 55, 11 * h + 2, 3 * h + 1, [0.7, 1]);
      }
      for (let i = 0; i < 9; i++) {
        const vx = (i - 4) * 3.4, vy = 26 + (i * 7) % 11;
        ell(Math.min(62, 47 + vx * t), 52 - vy * t + 26 * t * t, 1, 1.3, 1, { ol: 1 });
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
return steeplechase_mono;
},
function(){
const yorkshire_pudding_mono = (() => {
  // ふくらむヨークシャープディング　1bit 12fps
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
    const rise = f < 18 ? ease(f / 18) : f < 40 ? 1 : 1 - ease((f - 40) / 8);
    const top = 38 - 11 * rise;
    const w = 19 + 2 * rise;
    // 型の皿
    poly([[5, 47], [63, 47], [59, 55], [9, 55]], (x, y) => (y < 49 ? 0.95 : y > 53 ? 0.15 : 0.5));
    poly([[13, 48], [55, 48], [49, 63], [19, 63]], (x, y) => (y < 50 ? 1 : y > 61 ? 0.05 : (x + (y >> 3)) % 7 < 1 ? 0.05 : x < 24 ? 0.85 : x > 42 ? 0.2 : 0.45));
    // 生地（きつね色）
    const crust = base => (x, y) => {
      const n = rnd(x / 1.6, y / 1.6);
      return clamp(base + (n > 0.88 ? 0.35 : n < 0.1 ? -0.35 : 0), 0, 1);
    };
    poly([[18, 49], [34 - w, top + 4], [34 + w, top + 4], [50, 49]], x => (x < 24 ? 0.8 : x > 45 ? 0.3 : 0.55));
    for (const [x, y, rx, ry] of [[34 - w + 5, top + 6, 8, 8], [34 + w - 5, top + 6, 8, 8], [23, top + 14, 8, 7], [45, top + 15, 8, 7], [34, top + 16, 9, 7]]) {
      ell(x, y, rx, ry, [0.2, 0.98], { ol: 1 });
    }
    ell(34, 47, 15, 4, crust(0.55), { ol: 1 });
    // 中空のくぼみ
    ell(34, top + 3, w - 6, 5.5, 0.35);
    ell(34, top + 4, w - 8, 4.2, 0.02, { ol: 0 });
    const lv = Math.max(0, Math.min(1, (f - 12) / 24)) * (f < 42 ? 1 : (48 - f) / 6);
    if (lv > 0.05) {
      ell(34, top + 5.5, (w - 9) * (0.4 + 0.6 * lv), 2.8 * (0.4 + 0.6 * lv), 0.3, { ol: 1, w: 1 });
      line(29, top + 5, 33, top + 4.6, 1, 2);
    }
    for (let i = 0; i < 12; i++) {
      const x = 17 + (i * 17) % 34, y = top + 11 + (i * 7) % 14;
      dot(x, y, 1, 2); dot(x + 1, y + 1, 0, 2);
    }
    // 肉汁の器と流れ
    const pour = f >= 12 && f < 36;
    const x = 50 + (pour ? 0 : 3), y = 13 + (pour ? 0 : -2);
    tube(curve([x + 8, y - 4], [x + 15, y - 3], [x + 10, y + 4], 8), 1.5, 1.5, 1);
    poly(pour ? [[x - 8, y + 3], [x + 4, y - 8], [x + 12, y], [x + 4, y + 8]] : [[x - 6, y - 3], [x + 11, y - 5], [x + 9, y + 6], [x, y + 7]],
      (px, py) => (px + py < x + y - 4 ? 1 : px + py > x + y + 6 ? 0.55 : 0.92));
    line(x, y + 2, x + 8, y - 2, 0, 3);
    if (pour) {
      const end = top + 5;
      const stream = [];
      for (let py = 16; py <= end; py++) {
        const t = (py - 16) / Math.max(1, end - 16);
        stream.push([41 - 4 * Math.sqrt(t) + (Math.sin(py * 0.9 - f * TAU / 6) > 0.6 ? 0.6 : 0), py]);
      }
      path(stream, 1, 5);
      path(stream, 0, 3);
      spark(33 - (f % 3), end - 2 - (f % 3), 1);
      spark(41 + (f % 3), end - 2 - (f % 2), 1);
    }
    // 湯気
    for (let j = 0; j < 3; j++) {
      for (let k = 0; k < 9; k++) {
        const at = i => [11 + j * 9 + 2 * Math.sin(i / 2 - ph * 3 + j * 2), top - 2 - i - j * 2];
        if (at(k)[1] > 4 && (k + (f >> 1)) % 7 < 5) beam([at(k), at(k + 1)], 2);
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
return yorkshire_pudding_mono;
},
function(){
const season_reward_track_mono = (() => {
  // 段階報酬の季節道　1bit 12fps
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
    // 盤面
    rect(3, 13, 62, 42, (x, y) => (y < 14.3 || x < 4.3 ? 0.9 : x > 63.5 || y > 53.5 ? 0.45 : 0.18), { ol: 3 });
    // 見出しの飾り旗
    poly([[14, 7], [54, 7], [50, 12], [54, 18], [14, 18], [18, 12]], (x, y) => (y < 9 ? 1 : y > 15 ? 0.4 : 0.75));
    poly([[34, 5], [37, 11], [43, 12], [38, 15], [40, 20], [34, 17], [28, 20], [30, 15], [25, 12], [31, 11]], 1);
    ell(34, 12.5, 3, 3, 0.3, { ol: 1 });
    const prog = Math.min(1, f / 32);
    const end = 9 + 40 * prog;
    // 進み具合の線
    rect(8, 38, 42, 6, 0.3);
    if (end > 9.5) rect(9, 39, end - 9, 4, 1, { ol: 0 });
    if (prog < 1) spark(end, 41, 5);
    [11, 24, 37].forEach((x, i) => {
      const lit = end >= x;
      const t = f - Math.ceil((x - 9) / 40 * 32);
      const pop = lit && t < 4 ? 1 : 0;
      ell(x, 41, 6 + pop, 6 + pop, lit ? [0.75, 1] : [0.15, 0.7]);
      ell(x, 41, 3.6, 3.6, lit ? 0 : 0.25, { ol: 1 });
      if (lit) path([[x - 2, 41], [x - 0.5, 42.5], [x + 2.2, 39.5]], 1, 2);
      if (lit && t < 8) {
        for (let k = 0; k < 8; k++) {
          const a = k * TAU / 8, r = 7 + t * 0.3;
          spark(x + r * Math.cos(a), 41 + r * Math.sin(a), 1);
        }
      }
      // 報酬の印
      const y = 27 - (lit ? Math.abs(Math.sin(ph * 2 + i)) : 0);
      if (i === 0) {
        ell(x, y, 4.6, 4.6, [0.6, 1]);
        line(x, y - 2, x, y + 2, 0, 3);
      }
      if (i === 1) {
        poly([[x - 5, y - 2], [x - 2, y - 5], [x + 3, y - 5], [x + 6, y - 2], [x, y + 5]], (px, py) => (py < y - 2 ? 1 : px < x ? 0.7 : 0.4));
        line(x - 5, y - 2, x + 6, y - 2, 0, 1);
      }
      if (i === 2) {
        ell(x, y + 1, 3.6, 4.1, [0.35, 1]);
        rect(x - 2, y - 4.6, 4.4, 2.6, 0.95, { ol: 1 });
        rect(x - 1, y - 6, 2.6, 1.6, 0.4, { ol: 1 });
      }
      line(x, 33, x, 34.5, lit ? 1 : 0, 2);
    });
    // 宝箱
    const open = f >= 33;
    const wood = (x, y) => (Math.floor(y * 0.9) % 3 === 0 ? 0.12 : 0.5);
    rect(46, 36, 17, 14, wood);
    rect(46, 39, 17, 2.2, 1, { ol: 1 });
    rect(49, 36, 2.2, 14, 0.9, { ol: 1 });
    rect(58, 36, 2.2, 14, 0.9, { ol: 1 });
    if (open) {
      rect(47, 33, 15, 4, 0.05);
      ell(54, 36, 6.5, 2.5, (x, y) => (rnd(x, y) > 0.6 ? 0.3 : 1), { ol: 1 });
      const lift = f < 35 ? 2 : 0;
      rect(46, 22 + lift, 17, 7, wood);
      rect(49, 22 + lift, 2.2, 7, 0.9, { ol: 1 });
      rect(58, 22 + lift, 2.2, 7, 0.9, { ol: 1 });
      rect(46, 27 + lift, 17, 2, 1);
    } else {
      const shake = f >= 27 ? (f % 2 ? 0.6 : -0.6) : 0;
      ell(54.5 + shake, 36, 8.6, 5, wood);
      rect(46 + shake, 35, 17, 3, 1);
      rect(52 + shake, 35, 5, 6, 0.95);
      line(54.5 + shake, 37, 54.5 + shake, 39, 0, 3);
    }
    if (open) {
      rect(52, 41, 5, 4, 0.95, { ol: 1 });
      const t = f - 33;
      for (let k = 0; k < 7; k++) {
        const a = Math.PI + (k + 0.5) * Math.PI / 7, r = 4 + (t % 8) * 0.8;
        spark(54 + r * Math.cos(a), 34 + r * Math.sin(a) * 0.7, k % 3 === 0 ? 4 : 2);
      }
    }
    // 下段の点
    for (let i = 0; i < 7; i++) rect(14 + i * 6, 49, 3, 2.4, i <= prog * 6 ? 1 : 0, { ol: 1 });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return season_reward_track_mono;
},
function(){
const golden_spurs_mono = (() => {
  // 金の拍車　1bit 12fps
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
    const t = f / N;
    function spur(ox, oy, dir) {
      // 革帯（縫い目つき）
      const belt = curve([ox - 1, oy - 14], [ox + 12, oy - 4], [ox + 2, oy + 10], 10);
      tube(belt, 2.8, 2.8, [0.02, 0.35]);
      for (let i = 1; i < belt.length - 1; i++) dot(belt[i][0] - 0.8, belt[i][1], 1, 1);
      // かかと金具
      tube(curve([ox - 9, oy - 10], [ox + 15, oy - 6], [ox + 14, oy + 1], 10), 2, 3, [0.25, 1]);
      tube(curve([ox + 14, oy + 1], [ox + 13, oy + 9], [ox - 7, oy + 9], 10), 3, 2, [0.25, 1]);
      for (const [x, y] of [[ox - 9, oy - 10], [ox - 7, oy + 9]]) {
        ell(x, y, 3, 3, [0.4, 1]);
        dot(x, y, 0, 3);
      }
      // 尾錠
      rect(ox + 2, oy - 13, 6, 6, [0.5, 1]);
      rect(ox + 4, oy - 11, 2, 2, 0, { ol: 0 });
      // 軸と星形の歯車
      const cx = ox + 25, cy = oy + 3;
      tube([[ox + 14, oy + 1], [ox + 20, oy + 1], [cx, cy]], 2.4, 1.6, [0.3, 1]);
      const p = [];
      const rot = dir * t * TAU / 3;
      for (let i = 0; i < 16; i++) {
        const a = rot + i * TAU / 16, r = i % 2 ? 4 : 8.8;
        p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
      }
      poly(p, (x, y) => {
        const v = (x - cx) + (y - cy);
        return v < -5 ? 1 : v < 1 ? 0.82 : v < 6 ? 0.55 : 0.3;
      });
      for (let i = 0; i < 16; i += 2) line(cx, cy, p[i][0], p[i][1], 0, 1);
      ell(cx, cy, 2.6, 2.6, [0.2, 1], { ol: 1 });
      dot(cx, cy, 0, 2);
    }
    spur(16, 19, 1);
    spur(23, 45, -1);
    // 音と光
    const k = f % 12;
    if (k < 6) {
      beam(arcP(41, 22, 11 + k * 0.6, -0.9, -0.3), 1);
      beam(arcP(48, 48, 11 + k * 0.6, 0.3, 0.9), 1);
    }
    [[41, 17, 0], [52, 43, 12], [13, 13, 24], [18, 55, 36], [57, 17, 30], [8, 37, 6]].forEach(s => {
      const u = (f + s[2]) % 24;
      if (u < 8) spark(s[0], s[1], u < 2 || u > 5 ? 3 : 6);
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return golden_spurs_mono;
},
function(){
const cochlear_implant_mono = (() => {
  // 人工内耳の体外機　1bit 12fps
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
    const b = Math.sin(ph);
    // ケーブル
    tube(curve([26, 22 + b], [34, 3], [46, 17], 14), 1.4, 1.4, 0.1);
    tube(curve([46, 17], [52, 24], [49, 34], 8), 1.4, 1.4, 0.1);
    // 耳かけフック
    tube(curve([25, 24 + b], [9, 12 + b], [8, 30 + b], 14), 2.6, 1.3, [0.55, 1]);
    // 本体
    tube(curve([24, 26 + b], [39, 34 + b], [28, 52 + b], 14), 7, 6.4, [0.28, 1]);
    tube([[28, 52 + b], [23, 57 + b]], 6, 5, [0, 0.45]);
    line(25, 27 + b, 34, 33 + b, 0, 2);
    line(24, 47 + b, 33, 52 + b, 0, 2);
    rect(29.5, 37 + b, 3.4, 6.5, 0.05, { ol: 1 });
    rect(30, 37.5 + b, 2.4, 2.2, f % 16 < 8 ? 1 : 0.55, { ol: 0 });
    ell(23, 25 + b, 1.6, 1.6, 0, { ol: 1, w: 1 });
    dot(22, 57 + b, 1, 3);
    // 送信コイル
    ell(49, 44, 13, 13, [0.3, 1]);
    ell(49, 44, 9.5, 9.5, 0.05, { ol: 1 });
    ell(49, 44, 4.6, 4.6, [0.4, 1], { ol: 1 });
    rect(46, 30, 7, 5, [0.05, 0.55]);
    // 点が順に光る
    const step = Math.floor((f % 24) / 3);
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + i * TAU / 8;
      const x = 49 + 7.2 * Math.cos(a), y = 44 + 7.2 * Math.sin(a);
      const on = i === step, near = i === (step + 7) % 8;
      if (on) { ell(x, y, 1.9, 1.9, 1, { ol: 0 }); spark(x, y, 6); }
      else ell(x, y, 1.1, 1.1, near ? 1 : 0.45, { ol: 0 });
    }
    ell(49, 44, 2, 2, step < 4 ? 0 : 0.5, { ol: 1 });
    // 音の波
    for (let i = 0; i < 3; i++) {
      const t = ((f % 16) / 16 + i / 3) % 1;
      const r = 15 - t * 11;
      beam(arcP(6 + r * 0.2, 45, r, -0.75, 0.75), t > 0.6 ? 2 : 1);
    }
    // 信号の点
    const cable = curve([26, 22 + b], [34, 3], [46, 17], 24).concat(curve([46, 17], [52, 24], [49, 30], 8));
    const k = Math.floor((f % 16) / 16 * cable.length);
    ell(cable[k][0], cable[k][1], 1.3, 1.3, 1, { ol: 1 });
    spark(cable[k][0], cable[k][1], 3);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return cochlear_implant_mono;
},
function(){
const peat_block_mono = (() => {
  // 切り出した泥炭の塊　1bit 12fps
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
  function block(x, y, w, h, d, seed) {
    // 上面・側面・正面（繊維の筋）
    poly([[x, y], [x + d, y - d], [x + w + d, y - d], [x + w, y]], (a, b) => {
      const n = rnd(a + seed, b * 1.6);
      return n < 0.18 ? 0.2 : n < 0.88 ? 0.55 : 0.95;
    });
    poly([[x + w, y], [x + w + d, y - d], [x + w + d, y + h - d], [x + w, y + h]], (a, b) => (rnd(a / 2 + seed, b) < 0.5 ? 0.04 : 0.16));
    rect(x, y, w, h, (a, b) => {
      if (b < y + 1) return 0.95;
      const n = rnd((a - x + seed * 3 + Math.floor(b) % 3) / 3.5, b * 1.4 + seed);
      if (n > 0.9) return 0.85;
      if (n < 0.26) return 0;
      return b > y + h - 2.2 ? 0.1 : 0.27;
    });
  }
  function moss(x, y, rx, ry) {
    ell(x, y, rx, ry, (a, b) => {
      const n = rnd(a * 1.7, b * 1.7);
      return n < 0.22 ? 0.1 : n > 0.78 ? 1 : 0.6;
    });
  }
  function scene(f, ph) {
    block(5, 49, 27, 13, 6, 3);
    block(33, 50, 23, 12, 6, 11);
    block(16, 34, 30, 14, 8, 23);
    // 苔
    const s = Math.sin(ph);
    for (const [x, y, rx, ry] of [[26, 30, 6, 3.4], [33, 29, 5, 4], [40, 28, 4, 2.6], [20, 33, 3.5, 2.5], [10, 46, 4, 2.4], [53, 46, 3.5, 2]]) moss(x, y, rx, ry);
    for (const m of [[23, 34, 3], [30, 33, 2], [37, 32, 4], [9, 48, 2]]) rect(m[0], m[1], 1.6, m[2], 0.8, { ol: 1 });
    // 芽
    tube([[33, 27], [34 + s, 19]], 1, 1, 0.75, { ol: 1 });
    ell(31 + s, 18, 3.2, 2.1, [0.5, 1]);
    ell(37 + s, 16, 3.6, 2.3, [0.5, 1]);
    line(29.5 + s, 18, 32.5 + s, 18, 0, 1);
    line(35.5 + s, 16, 38.5 + s, 16, 0, 1);
    // 根
    const root = p => beam(p, 1);
    root([[44, 40], [50, 43 + s], [54, 42 + s]]); root([[50, 43 + s], [52, 47 + s]]);
    root([[16, 41], [11, 39 + s], [8, 41 + s]]);
    root([[28, 47], [30, 52], [27, 55]]);
    // 水滴
    function drop(x, y, floor, off) {
      const t = (f + off) % 24;
      if (t < 12) {
        const r = 1.3 + (t > 5 ? 0.5 : 0);
        ell(x + 0.5, y + r, r, r + 0.4, 1);
      } else if (t < 19) {
        const k = t - 12;
        const dy = y + 2 + k * k * (floor - y - 2) / 36;
        ell(x + 0.5, dy, 1.3, 2, 1);
      } else {
        const k = t - 19;
        spark(x - 1 - k, floor - (k < 2 ? k : 1), 1);
        spark(x + 2 + k, floor - (k < 2 ? k : 1), 1);
        line(x - 0.5, floor, x + 1.5, floor, 1, 2);
      }
    }
    drop(48, 38, 43, 0);
    drop(61, 47, 62, 9);
    drop(11, 52, 62, 17);
    [[22, 40], [40, 55], [29, 38]].forEach((p, i) => {
      if ((f + i * 16) % 48 < 8) spark(p[0], p[1], 4);
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return peat_block_mono;
},
function(){
const traction_engine_mono = (() => {
  // 蒸気のけん引自動車　1bit 12fps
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
  function wheel(cx, cy, R, spokes, rot, rimR, lugs) {
    shape(cx - R - 1.5, cy - R - 1.5, cx + R + 1.5, cy + R + 1.5, (x, y) => {
      const dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy);
      const a = Math.atan2(dy, dx) - rot;
      if (d > R + (lugs && Math.cos(a * lugs) > 0.4 ? 1.1 : 0)) return null;
      const li = (-dx - dy) / (R * 1.4);
      if (d > R - rimR) return clamp(0.5 + li * 0.6, 0.06, 0.95);
      if (d > R - rimR - 1) return 0;
      if (Math.abs(Math.sin(a * spokes / 2)) * d < 1.2) return 1;
      return 0.07;
    });
    ell(cx, cy, R * 0.24, R * 0.24, [0.4, 1], { ol: 1 });
    dot(cx, cy, 0, 2);
  }
  function scene(f, ph) {
    const vib = ((f >> 1) % 2) * 0.6;
    // 煙
    for (let i = 0; i < 3; i++) {
      const t = ((f % 24) / 24 + i / 3) % 1;
      const x = 53 - t * 24, y = 14 - 6 * t;
      const r = 2.5 + t * 3;
      ell(x, y, r, r * 0.85, [0.55, 1]);
      ell(x + r * 0.7, y + 1, r * 0.6, r * 0.6, [0.55, 1], { ol: 1 });
    }
    // 煙突
    rect(50, 18 - vib, 7, 16, x => (x < 52 ? 0.55 : x < 53.5 ? 0.2 : 0.02));
    rect(48, 15 - vib, 11, 4, [0.45, 1]);
    // 屋根と柱
    rect(9, 21 - vib, 2, 20, 0.8, { ol: 1 });
    rect(24, 21 - vib, 2, 16, 0.5, { ol: 1 });
    rect(4, 17 - vib, 26, 5, (x, y) => (y < 18.2 ? 1 : Math.floor(x / 2.6) % 2 ? 0.12 : 0.65));
    line(6, 23 - vib, 28, 23 - vib, 1, 1);
    // 黒いボイラー（上の照り返し）
    rect(20, 32 - vib, 39, 17, (x, y) => {
      const v = (y - 32 + vib) / 17;
      if (Math.abs(v - 0.22) < 0.07) return 0.85;
      return clamp(0.5 - Math.abs(v - 0.25) * 1.2, 0, 1);
    });
    for (const x of [28, 37, 46]) rect(x, 32 - vib, 2, 17, [0.6, 1], { ol: 1 });
    rect(53, 31 - vib, 8, 19, x => clamp(0.95 - Math.abs(x - 55) * 0.18, 0.1, 1));
    ell(60, 40 - vib, 3, 9, 0.12);
    rect(6, 37 - vib, 19, 14, [0.3, 0.8]);
    line(8, 40.5 - vib, 22, 40.5 - vib, 1, 2);
    line(8, 47.5 - vib, 22, 47.5 - vib, 1, 2);
    ell(33, 30 - vib, 5, 4, [0.3, 1]);
    rect(31, 26 - vib, 5, 2, 0.8, { ol: 1 });
    const t = f / N;
    wheel(51, 53, 9, 6, t * TAU * 8 / 6, 2.6, 10);
    wheel(19, 48, 14, 8, t * TAU * 5 / 8, 3.4, 15);
    // はずみ車
    wheel(42, 27 - vib, 8, 4, t * TAU * 8 / 4, 2, 0);
    const a = t * TAU * 8;
    tube([[42 + 3 * Math.cos(a), 27 - vib + 3 * Math.sin(a)], [55, 33 - vib]], 1.2, 1.2, [0.5, 1]);
    // 蒸気
    for (let i = 0; i < 4; i++) {
      const u = (f + i * 3) % 12;
      if (u < 8) ell(61 + u * 0.25, 50 - u * 0.2 + i, 1.2, 1.2, 1, { ol: 1 });
      if (u < 7 && f % 24 < 14) ell(30 - u * 0.5 + i, 27 - u - vib, 1 + u * 0.12, 1 + u * 0.12, 1, { ol: 1 });
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return traction_engine_mono;
},
function(){
const maple_sugar_shack_mono = (() => {
  // 楓蜜の煮詰め小屋　1bit 12fps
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
    // 雪の地面
    ell(34, 57, 30, 7, (x, y) => (y > 59 ? 0.75 : 1));
    // 丸太壁
    rect(9, 35, 36, 21, (x, y) => {
      const r = (y - 37 + 400) % 4;
      if (y < 37.5 || x > 42) return 0.15;
      return r < 0.7 ? 0.05 : r < 1.6 ? 0.8 : 0.42;
    });
    // 戸と窓
    rect(14, 42, 10, 14, x => (Math.abs((x - 14) % 3.3) < 0.5 ? 0.05 : 0.65));
    dot(21.5, 49, 0, 3);
    const glow = f % 16 < 8;
    rect(29, 41, 11, 9, 0.25);
    rect(31, 43, 7, 5, glow ? 1 : 0.88, { ol: 1 });
    line(34.5, 43, 34.5, 48, 0, 2);
    line(31, 45.5, 38, 45.5, 0, 2);
    rect(28, 50, 13, 2, 1, { ol: 1 });
    // 屋根（雪）
    poly([[10, 37], [27, 25], [44, 37]], (x, y) => ((y - 25) % 4 < 0.8 ? 0.05 : 0.3));
    poly([[3, 38], [27, 20], [51, 38], [47, 40], [27, 26], [7, 40]], (x, y) => (y > 36 ? 0.7 : x < 27 ? 1 : 0.85));
    // つらら
    for (const i of [[8, 40, 3.5], [12, 37.5, 2.5], [43, 38, 3.5], [47, 40, 2.5]]) poly([[i[0] - 0.7, i[1] - 0.5], [i[0] + 1.3, i[1] - 0.5], [i[0] + 0.3, i[1] + i[2]]], 0.95, { ol: 1 });
    // 換気窓
    rect(20, 15, 14, 10, 0.4);
    for (const y of [18.5, 20.5, 22.5]) line(23, y, 31, y, 0, 2);
    poly([[17, 16], [27, 10], [37, 16]], x => (x < 27 ? 1 : 0.8));
    // 湯気
    for (let i = 0; i < 4; i++) {
      const t = ((f % 24) / 24 + i / 4) % 1;
      const x = 27 + t * 17 + 2 * Math.sin(t * 6), y = 13 - t * 5;
      const r = 2 + t * 4;
      ell(x, y, r, r * 0.8, [0.6, 1]);
      ell(x - r * 0.6, y + 1.5, r * 0.6, r * 0.55, [0.6, 1], { ol: 1 });
    }
    // 楓の幹と葉
    rect(57, 24, 7, 34, (x, y) => (rnd(x, y / 3) < 0.3 ? 0.05 : x < 59 ? 0.75 : x > 62 ? 0.2 : 0.45));
    const leaf = (x, y, r) => {
      const p = [];
      for (let i = 0; i < 14; i++) {
        const a = -Math.PI / 2 + i * TAU / 14, rr = i % 2 ? r * 0.6 : r * 1.15;
        p.push([x + rr * Math.cos(a), y + rr * 0.9 * Math.sin(a)]);
      }
      poly(p, [0.2, 0.9]);
      line(x, y - r * 0.6, x, y + r * 0.6, 0, 1);
    };
    leaf(59, 23, 5.6);
    leaf(54, 28, 3.6);
    rect(52, 36, 6, 2, 0.95, { ol: 1 });
    rect(52, 38, 2, 2, 0.6, { ol: 1 });
    // 桶
    poly([[46, 49], [60, 49], [58, 61], [48, 61]], x => (Math.abs((x - 46) % 3.4) < 0.5 ? 0.1 : x < 50 ? 0.9 : x > 55 ? 0.4 : 0.65));
    line(47, 52.5, 59, 52.5, 0, 3);
    line(48.5, 58.5, 57.5, 58.5, 0, 3);
    ell(53, 49, 7, 2, 0.8, { ol: 1 });
    ell(53, 49, 5.5, 1.2, 0.3, { ol: 1 });
    // 蜜の雫
    const t = f % 12;
    if (t < 9) ell(53, 40.5 + t * t * 0.11, 1.2, 1.9, 0.75);
    else {
      spark(49 - (t - 9), 47, 2);
      spark(56 + (t - 9), 47, 2);
      line(51.5, 49, 54.5, 49, 1, 2);
    }
    // 降る雪
    for (let i = 0; i < 9; i++) {
      const y = 4 + ((i * 17 + f) % 48);
      const x = 4 + (i * 23) % 60 + Math.sin(ph * 2 + i);
      spark(x, y, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return maple_sugar_shack_mono;
},
function(){
const ems_ab_belt_mono = (() => {
  // 腹筋を刺激する電気ベルト　1bit 12fps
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
  const half = [[34, 15], [44, 6], [58, 5], [65, 13], [61, 21], [52, 24], [66, 28], [66, 39], [52, 42], [60, 48], [62, 58], [54, 63], [42, 60], [34, 51]];
  function scene(f, ph) {
    const step = Math.floor((f % 24) / 4);
    const row = step % 3;
    const tw = f % 4 < 2 ? 1 : -1;
    // 蝶形の黒いシート
    const full = half.concat(half.slice().reverse().map(p => [68 - p[0], p[1]]));
    poly(full, (x, y) => {
      if (Math.abs(x - 34) < 0.6) return 0.55;
      return rnd(x * 2, y * 2) > 0.9 ? 0.5 : x < 34 ? 0.12 : 0.02;
    }, { ol: 2 });
    // パッドへ伝う波
    for (let r = 0; r < 3; r++) {
      const y1 = [14, 33, 53][r], x1 = [18, 23, 17][r] - 7, y0 = [27, 33, 39][r];
      for (const d of [-1, 1]) {
        const n = x1 - 7;
        for (let i = 0; i <= n; i += 0.5) {
          const x = 34 + d * (7 + i), y = y0 + (y1 - y0) * i / n + Math.sin(i * 1.4);
          const w = ((Math.floor(i) - f) % 8 + 8) % 8;
          if (r === row && w < 5) dot(x, y, 1, 3);
          else if (Math.floor(i * 2) % 3 === 0) dot(x, y, 1, 1);
        }
      }
    }
    // 六つのパッド
    for (let r = 0; r < 3; r++) {
      for (const d of [-1, 1]) {
        const on = r === row;
        const x = 34 + d * [18, 23, 17][r] + (on ? tw * 0.8 : 0);
        const y = [14, 33, 53][r];
        ell(x, y, 7.6, 5.6, on ? [0.75, 1] : [0.25, 0.75], { ol: 2, w: 1 });
        ell(x, y, 4, 2.7, on ? 1 : 0.2, { ol: 1 });
        line(x - 2, y, x + 2, y, on ? 0 : 1, 2);
        if (on) {
          const e = (f % 4) >> 1;
          for (const k of [-1, 1]) beam([[Math.max(4.5, Math.min(63.5, x + d * 6.5)), y + k * 6], [Math.max(3.5, Math.min(64.5, x + d * (8 + e))), y + k * (8 + e)]], 2);
        }
      }
    }
    // 中央の操作器
    ell(34, 33, 8, 10, [0.45, 1]);
    ell(34, 33, 5.6, 7.6, 0.08, { ol: 1 });
    line(32, 29, 36, 29, 1, 2);
    line(34, 27, 34, 31, 1, 2);
    line(32, 38.5, 36, 38.5, 1, 2);
    rect(32.6, 32, 3, 3, f % 8 < 4 ? 1 : 0.5, { ol: 1, w: 1 });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return ems_ab_belt_mono;
},
function(){
const glitter_glue_mono = (() => {
  // きらきらラメのり　1bit 12fps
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
  const trail = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    trail.push([9 + 48 * t, 52 + 6 * Math.sin(t * TAU * 1.5) - 2 * t]);
  }
  function scene(f, ph) {
    const prog = f < 36 ? f / 35 : 1;
    const n = Math.max(2, Math.round(prog * 60));
    const tip = trail[n];
    // のりの太い線
    tube(trail.slice(0, n + 1), 3.6, 3.6, [0.12, 0.85]);
    path(trail.slice(0, n + 1).map(p => [p[0] - 0.6, p[1] - 2]), 1, 1);
    for (let i = 3; i < n; i += 5) {
      const p = trail[i];
      const k = (i + (f >> 2)) % 3;
      const x = p[0] + (i % 3) - 1, y = p[1] + (i % 2) * 2 - 1;
      if (k === 0) spark(x, y, 2); else dot(x, y, k === 1 ? 1 : 0, 3);
      if ((i * 7 + f) % 24 < 6) spark(p[0], p[1] - 1, 5);
    }
    // 透明チューブ（先端を線の先に合わせる）
    const tx = tip[0], ty = tip[1] - 3;
    const lean = 1 - 0.9 * prog;
    const ux = 0.62 * (2 * lean - 1), uy = -1;
    const len = Math.sqrt(ux * ux + uy * uy);
    const dx = ux / len, dy = uy / len;
    const at = (d, s) => [tx + dx * d - dy * (s || 0), ty + dy * d + dx * (s || 0)];
    const squeeze = f < 36 ? (f % 8 < 4 ? 0 : 1.2) : 0;
    poly([at(9, -4), at(14, -8 + squeeze), at(33, -7.5), at(33, 7.5), at(14, 8 - squeeze), at(9, 4)], (x, y) => {
      const s = -(x - tx) * dy + (y - ty) * dx;
      return s < -4 ? 1 : s > 4 ? 0.72 : 0.92;
    });
    poly([at(33, -7.5), at(37, -8.5), at(37, 8.5), at(33, 7.5)], 0.2);
    tube([at(37, -7.5), at(37, 7.5)], 1.6, 1.6, [0.2, 0.8]);
    tube([at(1), at(9)], 1.2, 2.6, [0.3, 0.9]);
    // 中の金銀の粒
    for (let i = 0; i < 16; i++) {
      const d = 12 + ((i * 13) % 20) - (f < 36 ? ((f + i * 3) % 12) / 4 : 0);
      const s = ((i * 7) % 11) - 5 + Math.sin(ph + i);
      const p = at(d, s);
      if (i % 2 === 0) dot(p[0], p[1], 0, 3);
      else { dot(p[0], p[1], 0, 3); dot(p[0], p[1], 1, 1); }
      if ((i * 5 + f) % 24 < 4) spark(p[0], p[1], 3);
    }
    const l0 = at(14, -5.6), l1 = at(29, -5.6);
    line(l0[0], l0[1], l1[0], l1[1], 1, 2);
    if (f < 36) spark(tip[0], tip[1] - 1, 3);
    else {
      [[14, 40], [36, 40], [59, 41], [24, 61], [50, 62]].forEach((s, i) => {
        const u = (f + i * 3) % 12;
        spark(s[0], s[1], u < 4 ? 3 : u < 8 ? 6 : 1);
      });
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    buf.fill(0);
    scene(f, f * TAU / N);
    return present();
  };
})();
return glitter_glue_mono;
}
]);
