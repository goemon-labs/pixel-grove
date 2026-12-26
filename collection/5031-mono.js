window.pixelBatch("5031-mono",[
function(){
const speed_camera_mono = (() => {
  // 速度取締カメラ　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function rect(x, y, w, h, t, clip) { area(x, y, x + w, y + h, t, clip); }
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function bake(fn) { base.fill(-1); G = base; fn(); return base.slice(); }
  function spark(x, y, r) {
    const i = dev(x), j = dev(y);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) post.push([i + k, j - 1, BK], [i + k, j + 1, BK], [i - 1, j + k, BK], [i + 1, j + k, BK]);
    post.push([i - r - 1, j, BK], [i + r + 1, j, BK], [i, j - r - 1, BK], [i, j + r + 1, BK]);
    for (let k = -r; k <= r; k++) post.push([i + k, j, WH], [i, j + k, WH]);
  }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  const road = bake(() => {
    part(() => {
      rect(5, 60, 62, 6, (x, y) => (y < 61 ? W : (x + 4) % 14 < 7 && y > 62.4 && y < 64 ? W : 0.18));
    });
    part(() => {
      rect(22, 36, 9, 25, (x) => (x < 23 ? 0.55 : x < 25 ? W : x < 28 ? 0.6 : 0.22));
      rect(18, 57, 17, 4, (x, y) => (y < 58.2 ? W : x < 28 ? 0.5 : 0.2));
      rect(20, 40, 13, 3.4, (x, y) => (y < 41 ? W : x < 29 ? 0.6 : 0.25));
    });
    part(() => {
      poly([[9, 13], [46, 13], [52, 9], [15, 9]], 0.92);
      poly([[46, 13], [52, 9], [52, 33], [46, 38]], (x, y) => (y % 4 < 1 && x > 47.5 ? 0.6 : 0.22));
      rect(9, 13, 37, 26, (x, y) => (y < 15 ? W : x < 11 ? 0.85 : y > 35 ? 0.34 : 0.66));
    });
    part(() => {
      poly([[7, 12], [46, 12], [48, 16.5], [7, 17.5]], (x, y) => (y < 13.4 ? W : 0.82));
    });
    const lens = (cx, cy, r) => {
      part(() => {
        ell(cx, cy, r, r, [0.15, 1]);
        ell(cx, cy, r - 2, r - 2, B);
        ell(cx, cy, r - 3.2, r - 3.2, [0.02, 0.62]);
        ell(cx - 1.8, cy - 1.8, 1.4, 1.4, W);
        ell(cx + 2, cy + 2, 0.7, 0.7, W);
      });
    };
    lens(19, 27, 8.2);
    lens(36, 27, 7.2);
    rect(26.5, 35.5, 3, 2, B);
    for (const q of [[12, 36], [43, 36], [43, 19]]) ell(q[0], q[1], 1, 1, B);
  });
  function scene(f) {
    base.set(road);
    const p = (f + 14) % 48;
    const flash = p >= 22 && p <= 26;
    if (flash) {
      const k = p - 22, R = [11, 14, 12, 9, 6][k];
      for (const a of [0, Math.PI, -2.75, -0.4, 0.55, 2.6]) {
        const c = Math.cos(a), s = Math.sin(a) * 0.7;
        seg(34.5 + c * 9, 8 + s * 9, 34.5 + c * (R + 9), 8 + s * (R + 9), 1.1, 0.4, W);
      }
    }
    part(() => {
      rect(27, 4, 15, 8.5, (x, y) => (y < 5 ? 0.8 : 0.2));
      rect(29, 5.8, 11, 4.8, flash ? W : 0.34);
      line(30, 6.6, 37, 6.6, W);
      if (!flash) line(31, 9, 38, 9, B);
    });
    if (flash && p - 22 < 3) {
      spark(34.5, 8, 11 - (p - 22) * 2);
      spark(55, 22, 4);
      spark(59, 40, 3);
    }
    const cx = Math.round(94 - p * 2.5);
    const clip = (pts, t) => poly(pts.map((q) => [clamp(q[0], 5, 66), q[1]]), t);
    if (cx > -10 && cx < 82) {
      part(() => {
        clip([[cx - 16, 52], [cx - 9, 51], [cx - 4, 44], [cx + 8, 44], [cx + 13, 51], [cx + 17, 53], [cx + 17, 60], [cx - 17, 60], [cx - 17, 55]], (x, y) => (y < 45.5 ? 0.7 : y < 52.5 ? 0.3 : y > 57 ? 0.08 : 0.2));
        clip([[cx - 7, 51], [cx - 3, 46], [cx + 1, 46], [cx + 1, 51]], (x, y) => (x - cx + y < 46 ? W : 0.8));
        clip([[cx + 3, 46], [cx + 7, 46], [cx + 10, 51], [cx + 3, 51]], (x, y) => (x - cx + y < 54 ? W : 0.8));
        clip([[cx - 16, 53], [cx + 16, 53], [cx + 16, 54.6], [cx - 16, 54.6]], W);
        for (const w of [cx - 10, cx + 10]) if (w > 9 && w < 62) { ell(w, 60, 4.8, 4.8, B); ell(w, 60, 2.6, 2.6, W); ell(w, 60, 1, 1, B); }
        if (cx - 16 >= 5 && cx - 16 < 64) rect(cx - 16.5, 55.4, 2.4, 2, W);
      });
      for (let k = 0; k < 3; k++) {
        const x = cx + 20 + k * 2, y = 47 + k * 5;
        if (x < 64) line(x, y, Math.min(66, x + 6 - k), y, B, 3);
      }
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return speed_camera_mono;
},
function(){
const tetrapod_mono = (() => {
  // 消波ブロック　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function bake(fn) { base.fill(-1); G = base; fn(); return base.slice(); }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  const pods = bake(() => {
    const pod = (cx, cy, s, tilt) => {
      const speck = (t) => (x, y, i, j, u, side) => {
        const n = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453;
        const r = n - Math.floor(n);
        const v = typeof t === "function" ? t(side) : t;
        return r > 0.95 ? B : r < 0.04 ? W : v;
      };
      const leg = (a, len) => {
        const c = Math.cos(a), q = Math.sin(a);
        const x = cx + c * len * s, y = cy + q * len * s;
        const flip = q - c > 0 ? 1 : -1;
        part(() => {
          seg(cx, cy, x, y, 7.6 * s, 4.6 * s, speck((side) => clamp(1 - Math.abs(side * flip - 0.45) / 1.35, 0.14, 0.95)));
          ell(x + c * 1.6, y + q * 1.6, 4 * s, 4 * s, [0.4, 1]);
        });
      };
      leg(-Math.PI / 2 + tilt, 17);
      leg(Math.PI * 0.86 + tilt, 16);
      leg(Math.PI * 0.14 + tilt, 16);
      part(() => {
        ell(cx, cy + 1, 7.5 * s, 7.5 * s, [0.2, 0.95]);
        seg(cx, cy + 1, cx + 2 * s, cy + 9 * s, 6 * s, 5.2 * s, speck((side) => clamp(1 - Math.abs(side + 0.4) / 1.3, 0.15, 0.9)));
        ell(cx + 2 * s, cy + 9.5 * s, 5 * s, 4.4 * s, [0.35, 1]);
      });
    };
    pod(36, 27, 0.9, 0.04);
    pod(22, 41, 0.84, -0.25);
    pod(50, 41, 0.84, 0.28);
  });
  function scene(f) {
    base.set(pods);
    const ph = f * TAU / 48;
    const surf = (x) => 52 + 2.6 * Math.sin(x * 0.24 + ph * 2) + 1.2 * Math.sin(x * 0.55 - ph);
    part(() => {
      area(5, 46, 67, 66, (x, y) => {
        const edge = x < 9 ? 9 - x : x > 62 ? x - 62 : 0;
        const d = y - surf(x) - edge;
        if (d < 0 || y > 65.5 - edge) return null;
        if (d < 1.5) return W;
        if (d < 2.4) return B;
        const curl = Math.sin(x * 0.7 + Math.sin(y * 0.9) * 1.4 - f * TAU / 24);
        if (d > 3.4 && d < 9.5 && curl > 0.86) return d < 6.5 ? W : 0.6;
        return d < 5 ? 0.55 : d < 9 ? 0.32 : 0.12;
      });
    });
    const splash = (sx, sy, off) => {
      const t = ((f + off) % 24) / 24;
      if (t > 0.75) return;
      part(() => {
        if (t < 0.4) { ell(sx, sy, 3 + t * 8, 2 + t * 4, W); ell(sx + 3, sy - 1, 2.2, 2.2, W); }
        for (let k = 0; k < 11; k += 2) {
          const a = -Math.PI / 2 + (k - 5) * 0.23, v = 12 + (k * 5) % 9;
          const x = sx + Math.cos(a) * v * t * 0.8, y = sy + Math.sin(a) * v * t * 1.6 + 14 * t * t;
          ell(x, y, t < 0.4 ? 1.4 : 0.9, t < 0.4 ? 1.4 : 0.9, W);
        }
      }, 1);
    };
    splash(31, 51, 4);
    splash(56, 51, 16);
    splash(15, 52, 13);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return tetrapod_mono;
},
function(){
const toll_gate_mono = (() => {
  // 料金所のゲート　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function rect(x, y, w, h, t, clip) { area(x, y, x + w, y + h, t, clip); }
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function bake(fn) { base.fill(-1); G = base; fn(); return base.slice(); }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  const booth = bake(() => {
    part(() => {
      rect(5, 59, 62, 6, (x, y) => (y < 60 ? W : y > 61.6 && y < 63 && x > 36 && x % 8 < 4 ? W : 0.2));
    });
    part(() => {
      rect(9, 20, 24, 40, (x) => (x < 11 ? W : x > 29 ? 0.6 : 0.9));
      rect(9, 47, 24, 13, (x) => (x < 11 ? 0.55 : x > 29 ? 0.15 : 0.32));
      rect(9, 47, 24, 2, W);
      line(9, 49.4, 33, 49.4, B);
    });
    part(() => {
      rect(12, 25, 18, 18, W);
      rect(13, 26, 16, 16, (x, y) => ((x + y) % 19 < 2.6 ? W : (x + y) % 19 < 6 && (x + y) % 19 > 4.4 ? 0.8 : y > 36 ? 0.06 : 0.22));
      line(21, 26, 21, 42, W, 3);
      rect(12, 43, 18, 2.4, (x, y) => (y < 44 ? W : 0.4));
    });
    rect(14, 52, 12, 5, B); rect(15, 53, 10, 1.2, W);
    part(() => {
      poly([[9, 9], [34, 9], [39, 18], [5, 18]], (x, y) => ((x - 22) / (1 + (y - 9) / 30) % 6 < -3 || ((x - 22) / (1 + (y - 9) / 30) % 6 > 0 && (x - 22) / (1 + (y - 9) / 30) % 6 < 3) ? 0.45 : 0.14));
      rect(5, 18, 35, 3, 0.1);
      rect(5, 18, 35, 1.1, W);
      line(9, 9.4, 34, 9.4, W);
    });
  });
  function scene(f) {
    base.set(booth);
    const k = f < 10 ? 0 : f < 22 ? (f - 10) / 12 : f < 32 ? 1 : f < 44 ? 1 - (f - 32) / 12 : 0;
    const go = f >= 7 && f < 34;
    const ang = -1.15 * (k * k * (3 - 2 * k));
    part(() => {
      rect(33, 23.5, 9.5, 17.5, (x) => (x < 34.2 ? 0.5 : 0.08));
      for (const s of [[28.5, !go], [36, go]]) {
        ell(37.7, s[0], 3.2, 3.2, W);
        ell(37.7, s[0], 2.4, 2.4, s[1] ? W : 0.1);
        if (s[1]) ell(37.7, s[0], 1, 1, 0.75); else ell(36.8, s[0] - 0.9, 0.6, 0.6, W);
      }
    });
    const gy = go ? 36 : 28.5;
    for (const a of [-0.55, 0, 0.55]) line(37.7 + Math.cos(a) * 6.8, gy + Math.sin(a) * 6.8, 37.7 + Math.cos(a) * 9.6, gy + Math.sin(a) * 9.6, B, 2);
    const px = 39, py = 48, len = 26;
    const ex = px + Math.cos(ang) * len, ey = py + Math.sin(ang) * len;
    part(() => {
      seg(px, py, ex, ey, 2.5, 2.1, (x, y, i, j, u, s) => (Math.floor(u * 6) % 2 === 0 ? (s < -0.4 ? 0.5 : 0.14) : (s > 0.45 ? 0.7 : W)));
    });
    part(() => {
      rect(34, 46, 10, 15, (x) => (x < 35.4 ? W : x > 41 ? 0.45 : 0.82));
      for (let y = 50; y < 60; y += 5) seg(34, y + 2.5, 44, y - 1.5, 1, 1, B);
      rect(33, 59, 12, 2.4, 0.2);
      ell(39, 48, 3.2, 3.2, [0.15, 1]);
      ell(39, 48, 1, 1, B);
    });
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return toll_gate_mono;
},
function(){
const exit_light_mono = (() => {
  // 緑の避難誘導灯　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function rect(x, y, w, h, t, clip) { area(x, y, x + w, y + h, t, clip); }
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function bake(fn) { base.fill(-1); G = base; fn(); return base.slice(); }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  const lamp = bake(() => {
    part(() => {
      for (const x of [21, 47]) rect(x, 8, 4, 12, (px) => (px < x + 1.4 ? W : 0.35));
      rect(17, 6, 38, 4, (x, y) => (y < 7.2 ? W : 0.45));
    });
    part(() => {
      rect(7, 18, 58, 39, (x, y) => (y < 20 ? W : y > 53.5 ? 0.3 : x < 9 ? 0.85 : 0.6));
    });
  });
  function scene(f) {
    base.set(lamp);
    const glow = Math.sin(f * TAU / 24);
    part(() => {
      rect(11, 22, 50, 31, (x, y) => {
        const dx = (x - 36) / 27, dy = (y - 37) / 18;
        return clamp(1.32 - (dx * dx + dy * dy) * 0.5 + glow * 0.22, 0, 1);
      });
    });
    rect(44.5, 25, 14, 28, B);
    rect(47, 27.5, 9, 25.5, W);
    poly([[47, 27.5], [50.5, 30], [50.5, 51], [47, 53]], 0.45);
    line(50.5, 30, 50.5, 51, B);
    rect(49, 40, 1, 2, B);
    const x0 = 17 + Math.floor(f / 8) * 5;
    const pose = Math.floor(f / 4) % 2;
    const limb = (ax, ay, bx, by, r) => seg(x0 + ax, ay, x0 + bx, by, r, r, (x) => (x < 57.5 ? B : null));
    area(x0, 24, Math.min(57.5, x0 + 10), 32, (x, y) => ((x - x0 - 5) * (x - x0 - 5) + (y - 28) * (y - 28) < 11 ? B : null));
    limb(3, 33, 0, 41, 2.6);
    if (pose === 0) {
      limb(3, 33, 8, 36, 1.4); limb(8, 36, 11, 34, 1.3);
      limb(2, 33, -3, 34, 1.4); limb(-3, 34, -5, 38, 1.3);
      limb(1, 41, 7, 44, 1.9); limb(7, 44, 7, 50, 1.6);
      limb(0, 41, -3, 46, 1.9); limb(-3, 46, -8, 48, 1.6);
    } else {
      limb(3, 33, 6, 37, 1.4); limb(6, 37, 9, 38, 1.3);
      limb(2, 33, -1, 36, 1.4); limb(-1, 36, -1, 39, 1.3);
      limb(1, 41, 3, 46, 1.9); limb(3, 46, 1, 50, 1.6);
      limb(0, 41, 0, 46, 1.9); limb(0, 46, -4, 46, 1.6);
    }
    for (let i = 0; i < 3; i++) if (x0 - 14 + i * 2 > 11) line(x0 - 14 + i * 2, 33 + i * 5, x0 - 10 + i * 2, 33 + i * 5, B, 2);
    for (let x = 12.5; x < 44; x += 3) line(x, 52, x + 1, 52, B);
    if (glow > 0.3) {
      const e = glow > 0.8 ? 1.2 : 0;
      for (let i = 0; i < 4; i++) line(12 + i * 15, 59.5, 10.5 + i * 15, 62.5 + e, B, 3);
      for (const y of [30, 45]) { line(5.2, y, 4 - e * 0.3, y, B, 3); line(66.8, y, 67.8, y, B, 3); }
    }
    ell(14.5, 55.2, 1.3, 1.1, glow > 0 ? W : B);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return exit_light_mono;
},
function(){
const hanfu_robe_mono = (() => {
  // 漢服の襦裙　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function rect(x, y, w, h, t, clip) { area(x, y, x + w, y + h, t, clip); }
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  function path(p, t, w, clip) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], t, w, clip); }
  function spline(p, closed, step) {
    const n = p.length, res = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[n - 1]);
    return res;
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  function scene(f) {
    const ph = f * TAU / 48;
    const w = Math.sin(ph * 2), w2 = Math.sin(ph * 2 - 1.2);
    const hem = [];
    for (let i = 0; i <= 12; i++) {
      hem.push([15 + i * 3.5 + w * 2 * (i / 12) + w2 * 1.2, 62 + 1.8 * Math.sin(i * 1.5 - ph * 3)]);
    }
    part(() => {
      poly([[27, 31], [45, 31]].concat(hem.slice().reverse()), (x, y) => {
        const u = (x - 36) / (9 + (y - 31) * 0.4);
        const s = Math.sin(u * 11 + Math.sin(y * 0.12 - ph * 2) * 1.2);
        return s > 0.45 ? W : s > -0.45 ? 0.8 : s > -0.85 ? 0.5 : B;
      });
      path(hem.map((q) => [q[0], q[1] - 3]), B, 2, true);
      path(hem.map((q) => [q[0], q[1] - 1.6]), 0.3, 2, true);
    });
    const sleeve = (dir, sw) => {
      const X = (d) => 36 + dir * d;
      part(() => {
        const pts = spline([[X(6), 14], [X(16), 18], [X(24), 26], [X(27) + sw * 0.8, 35], [X(27) + sw * 1.3, 47], [X(21) + sw * 1.3, 50], [X(15) + sw, 45], [X(13), 35], [X(8), 27]], true, 5);
        poly(pts, (x, y) => {
          const s = Math.sin((x * dir) * 0.55 - y * 0.35 + sw * 0.4);
          return s > 0.35 ? W : s > -0.55 ? (dir < 0 ? 0.86 : 0.74) : 0.46;
        });
        seg(X(26) + sw * 1.2, 41.5, X(20) + sw * 1.4, 47, 2.4, 2.4, B, true);
        seg(X(25.4) + sw * 1.2, 41, X(20) + sw * 1.4, 46, 0.6, 0.6, W, true);
      });
    };
    sleeve(-1, w * 2.2);
    sleeve(1, w2 * 2.2);
    part(() => {
      poly([[28, 10], [44, 10], [51, 16], [46, 25], [45, 32], [27, 32], [26, 25], [21, 16]], (x) => (x < 30 ? W : x > 42 ? 0.58 : 0.84));
    });
    poly([[31, 9], [41, 9], [36, 19]], W);
    seg(42, 10, 29, 27, 2.5, 2.5, B);
    line(41.4, 9.6, 29, 25.6, W, 2);
    seg(30, 10, 36, 18, 2.5, 2.5, B);
    line(30.6, 9.6, 36.2, 17, W, 2);
    line(33, 9, 36, 14, B); line(39, 9, 36, 14, B);
    part(() => {
      rect(25.6, 26, 21, 6.4, (x, y) => (y < 27.2 ? 0.55 : y > 30.8 ? 0.06 : x > 42 ? 0.12 : 0.24));
      for (let x = 27; x < 46; x += 2.6) line(x, 29.4, x + 0.8, 29.4, W, 2);
    });
    part(() => {
      seg(34, 31, 31 + w * 2, 50, 1.5, 2.1, 0.22);
      seg(37, 31, 40 + w2 * 2.5, 53, 1.5, 2.1, 0.22);
      line(33.4, 33, 30.4 + w * 2, 48, W);
      line(36.6, 33, 39.4 + w2 * 2.5, 51, W);
      seg(30.8 + w * 2, 50, 31.3 + w * 2, 52, 2, 2, W);
      seg(40 + w2 * 2.5, 53, 40.6 + w2 * 2.5, 55, 2, 2, W);
    });
    part(() => {
      ell(31, 28, 3.6, 2.6, [0.05, 0.6]);
      ell(40, 28, 3.6, 2.6, [0.05, 0.6]);
      ell(35.5, 29, 2.2, 2.2, [0.5, 1]);
    });
    const petal = (x, off) => {
      const t = ((f + off) % 48) / 48;
      const px = x + Math.sin(t * TAU * 2) * 2, py = 9 + t * 50;
      part(() => { ell(px, py, 1.9, 1.3, W); ell(px + 0.7, py + 0.2, 0.8, 0.7, 0.4); }, 1);
    };
    petal(9, 5); petal(62, 28); petal(59, 44);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return hanfu_robe_mono;
},
function(){
const toga_drape_mono = (() => {
  // 古代のトーガ　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function rect(x, y, w, h, t, clip) { area(x, y, x + w, y + h, t, clip); }
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  function path(p, t, w, clip) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], t, w, clip); }
  function spline(p, closed, step) {
    const n = p.length, res = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[n - 1]);
    return res;
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function spark(x, y, r) {
    const i = dev(x), j = dev(y);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) post.push([i + k, j - 1, BK], [i + k, j + 1, BK], [i - 1, j + k, BK], [i + 1, j + k, BK]);
    post.push([i - r - 1, j, BK], [i + r + 1, j, BK], [i, j - r - 1, BK], [i, j + r + 1, BK]);
    for (let k = -r; k <= r; k++) post.push([i + k, j, WH], [i, j + k, WH]);
  }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  const hemLine = (ph, w) => {
    const hem = [];
    for (let i = 0; i <= 10; i++) hem.push([16 + i * 4 + w(i * 0.4) * 1.3, 63 + 1.6 * Math.sin(i * 1.7 - ph * 3)]);
    return hem;
  };
  function scene(f) {
    const ph = f * TAU / 48;
    const w = (k) => Math.sin(ph * 2 - k);
    part(() => {
      rect(32, 6, 9, 8.5, (x) => (x < 34 ? 0.9 : x < 38 ? 0.68 : 0.36));
      ell(36, 6.2, 6, 2.6, [0.1, 0.7]);
    });
    part(() => {
      poly([[30, 11], [33, 14], [39, 14], [42, 11], [53, 14], [62, 27], [54, 32], [50, 24], [51, 60], [21, 60], [22, 24], [18, 29], [11, 25], [19, 14]], (x) => (x < 27 ? 0.88 : x < 46 ? 0.7 : 0.45));
      path([[30, 12], [33, 15], [39, 15], [42, 12]], B, 2);
      line(55, 30, 61, 26, B, 2); line(51, 18, 50, 26, B); line(45, 17, 47, 24, B);
    });
    const hem = hemLine(ph, w);
    part(() => {
      poly([[17, 14], [27, 12], [34, 23], [43, 29], [52, 30], [54 + w(1) * 1.5, 45]].concat(hem.slice().reverse()).concat([[18 + w(2) * 1.5, 44], [18, 27]]), (x, y) => {
        const s = Math.sin((x - 22) * 0.62 - (y - 10) * 0.08 + Math.sin(y * 0.14 - ph * 2) * 1.2);
        return s > 0.35 ? W : s > -0.5 ? 0.83 : s > -0.88 ? 0.55 : B;
      });
      path(hem.map((q) => [q[0], q[1] - 3.4]), B, 2, true);
      path(hem.map((q) => [q[0], q[1] - 1.8]), 0.25, 3, true);
    });
    const fold = (pts, thick) => {
      const s = spline(pts, false, 10);
      part(() => {
        for (let i = 1; i < s.length; i++) seg(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], thick, thick, 0.8);
        for (let i = 1; i < s.length; i++) {
          line(s[i - 1][0], s[i - 1][1] - thick + 1.3, s[i][0], s[i][1] - thick + 1.3, W, 3, true);
          line(s[i - 1][0], s[i - 1][1] + thick - 1.3, s[i][0], s[i][1] + thick - 1.3, 0.22, 3, true);
        }
      }, 2);
    };
    fold([[21, 17], [24, 34], [34, 45 + w(2) * 1.5], [52, 37]], 3.6);
    fold([[22, 16], [28, 28], [39, 36 + w(1)], [53, 29]], 4);
    fold([[23, 14], [30, 22], [39, 28], [51, 25]], 3);
    const sw = w(0.5) * 2;
    part(() => {
      poly([[15, 16], [26, 11], [27, 22], [23 + sw, 40], [24 + sw * 1.4, 54], [11 + sw * 1.4, 51], [13 + sw, 36]], (x) => {
        const s = Math.sin(x * 0.8 - sw * 0.6);
        return s > 0.3 ? W : s > -0.5 ? 0.82 : 0.56;
      });
      seg(16, 18, 13 + sw, 36, 1.4, 1.4, 0.2);
      seg(13 + sw, 36, 11 + sw * 1.4, 50, 1.4, 1.4, 0.2);
      seg(11 + sw * 1.4, 50, 24 + sw * 1.4, 53, 1.4, 1.4, 0.2);
      line(14 + sw * 1.4, 48.6, 22 + sw * 1.4, 50, B);
      line(16 + sw, 36, 14 + sw * 1.4, 47, B);
    });
    part(() => { line(12, 18, 30, 9, B, 2); }, 1);
    const leaf = (x, y, dx, dy) => {
      part(() => {
        seg(x + dx * 0.15, y + dy * 0.15, x + dx * 0.55, y + dy * 0.55, 1.4, 2.2, 0.3);
        seg(x + dx * 0.55, y + dy * 0.55, x + dx, y + dy, 2.2, 0.5, 0.3);
        line(x + dx * 0.2, y + dy * 0.2, x + dx * 0.8, y + dy * 0.8, W);
      }, 2);
    };
    leaf(15, 16, -7, -2); leaf(16, 17, -2, 7); leaf(19, 15, -3, -8); leaf(24, 12, -1, -7); leaf(25, 13, 6, 3); leaf(27, 11, 5, -5);
    part(() => {
      ell(21, 14, 3.8, 3.8, [0.2, 1]);
      ell(21, 14, 1.4, 1.4, B);
      ell(20.4, 13.4, 0.6, 0.6, W);
    });
    const k = Math.floor(f / 8) % 3, sp = [[11, 9], [30, 6], [34, 17]][k];
    if (f % 8 < 5) spark(sp[0], sp[1], f % 8 === 2 ? 6 : 4);
    if (f % 24 < 8) spark(60, 11, 3 + (f % 2) * 2);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return toga_drape_mono;
},
function(){
const cowboy_boots_mono = (() => {
  // ウエスタンブーツ　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  function path(p, t, w, clip) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], t, w, clip); }
  function spline(p, closed, step) {
    const n = p.length, res = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[n - 1]);
    return res;
  }
  function rot(p, cx, cy, a, dx, dy) {
    const C = Math.cos(a), Q = Math.sin(a);
    return p.map((q) => [cx + (q[0] - cx) * C - (q[1] - cy) * Q + (dx || 0), cy + (q[0] - cx) * Q + (q[1] - cy) * C + (dy || 0)]);
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function spark(x, y, r) {
    const i = dev(x), j = dev(y);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) post.push([i + k, j - 1, BK], [i + k, j + 1, BK], [i - 1, j + k, BK], [i + 1, j + k, BK]);
    post.push([i - r - 1, j, BK], [i + r + 1, j, BK], [i, j - r - 1, BK], [i, j + r + 1, BK]);
    for (let k = -r; k <= r; k++) post.push([i + k, j, WH], [i, j + k, WH]);
  }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  function scene(f) {
    const p = f % 24;
    const lift = p < 10 ? Math.round(3.5 * Math.sin(p / 10 * Math.PI)) : 0;
    const boot = (dx, dy, tilt, dark, spur) => {
      const R = (pts) => rot(pts, 16, 60, tilt, dx, dy);
      part(() => {
        poly(R([[43, 55], [55, 54], [54, 64], [45, 64]]), 0.12);
        poly(R([[45, 62], [54, 62], [54, 65], [45, 65]]), 0.5);
        path(R([[45, 57], [53, 56]]), W);
      });
      part(() => {
        const outline = R([[31, 9], [37, 13], [43, 10], [49, 13], [55, 9], [54, 24], [52, 37], [55, 48], [55, 56], [43, 57], [37, 61], [27, 62], [15, 62], [7, 60], [12, 56], [22, 51], [31, 45], [33, 36], [33, 24]]);
        poly(outline, (x, y) => {
          const u = x - dx;
          if (y > 59 + dy) return 0.08;
          const t = u > 50 ? 0.2 : u > 45 ? 0.4 : u > 40 ? 0.68 : u > 36 ? 0.82 : u > 33 ? 0.45 : y > 50 + dy && u > 24 ? 0.45 : 0.66;
          return dark ? t * 0.36 : Math.min(1, t + 0.08);
        });
      });
      const P = (pts, t) => path(spline(R(pts), false, 8), t, 1);
      const stitch = (pts) => {
        const s = spline(R(pts), false, 8);
        path(s.map((q) => [q[0] + 0.5, q[1] + 0.6]), B, 2, true);
        path(s, W, 2, true);
      };
      stitch([[32, 11], [37, 15], [43, 12], [49, 15], [54, 11]]);
      stitch([[43, 18], [38, 22], [37, 28], [41, 30], [43, 27], [40, 25]]);
      stitch([[43, 18], [48, 22], [49, 28], [45, 30], [43, 27], [46, 25]]);
      stitch([[36, 33], [40, 37], [43, 41], [46, 37], [50, 33]]);
      stitch([[43, 31], [43, 36]]);
      P([[33, 43], [38, 47], [43, 50], [49, 47], [54, 43]], B);
      stitch([[13, 58], [20, 55], [25, 56], [31, 53], [37, 55]]);
      P([[9, 61], [27, 61], [37, 59], [43, 55], [55, 55]], B);
      P([[36, 40], [35, 46], [25, 53], [16, 58]], W);
      if (!spur) return;
      const s = R([[52, 52], [58, 54], [44, 52]]);
      part(() => {
        seg(s[2][0], s[2][1], s[0][0] + 2, s[0][1], 1.4, 1.4, 0.8);
        seg(s[0][0] + 1, s[0][1], s[1][0], s[1][1], 1.6, 1.3, 0.6);
      });
      const cx = s[1][0], cy = s[1][1] + 1, a0 = f * TAU / 24;
      part(() => {
        for (let i = 0; i < 6; i++) {
          const a = a0 + i * TAU / 6;
          seg(cx, cy, cx + Math.cos(a) * 5.8, cy + Math.sin(a) * 5.8, 1.5, 0.5, i % 2 ? 0.62 : W);
        }
        ell(cx, cy, 2.4, 2.4, [0.4, 1]);
        ell(cx, cy, 0.8, 0.8, B);
      });
    };
    boot(-2, -6, 0.0, true, false);
    boot(2, -2, -lift * 0.028, false, true);
    if (p >= 10 && p < 15) {
      const k = p - 10;
      spark(46 - k, 63.5, 4);
      for (const d of [[61 + k / 2, 63 - k], [39 - k, 65], [55 + k, 65], [64, 61 - k]]) line(d[0], d[1], d[0] + 1.4, d[1] - 0.8, B, 3);
    }
    if (f % 16 < 4) spark(40, 17, 3 + (f % 2) * 2);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return cowboy_boots_mono;
},
function(){
const tricorne_hat_mono = (() => {
  // 三角帽子　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  function path(p, t, w, clip) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], t, w, clip); }
  function spline(p, closed, step) {
    const n = p.length, res = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[n - 1]);
    return res;
  }
  function rot(p, cx, cy, a, dx, dy) {
    const C = Math.cos(a), Q = Math.sin(a);
    return p.map((q) => [cx + (q[0] - cx) * C - (q[1] - cy) * Q + (dx || 0), cy + (q[0] - cx) * Q + (q[1] - cy) * C + (dy || 0)]);
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function spark(x, y, r) {
    const i = dev(x), j = dev(y);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) post.push([i + k, j - 1, BK], [i + k, j + 1, BK], [i - 1, j + k, BK], [i + 1, j + k, BK]);
    post.push([i - r - 1, j, BK], [i + r + 1, j, BK], [i, j - r - 1, BK], [i, j + r + 1, BK]);
    for (let k = -r; k <= r; k++) post.push([i + k, j, WH], [i, j + k, WH]);
  }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  function scene(f) {
    const ph = f * TAU / 48;
    const tilt = 0.1 * Math.sin(ph);
    const sway = Math.sin(ph * 2 - 0.8);
    const R = (pts) => rot(pts, 36, 48, tilt);
    const gold = (pts, thick) => {
      const s = R(spline(pts, false, 10));
      part(() => {
        for (let i = 1; i < s.length; i++) seg(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], thick, thick, W);
        path(s.map((q) => [q[0], q[1] + thick * 0.5]), 0.45, 2, true);
        for (let i = 3; i < s.length; i += 5) ell(s[i][0], s[i][1] - 0.3, 0.5, 0.5, B);
      }, 2);
    };
    part(() => {
      poly(R(spline([[17, 42], [18, 30], [25, 23], [36, 21], [47, 23], [54, 30], [55, 42], [36, 46]], true, 6)), (x, y) => {
        const nx = (x - 31) / 22, ny = (y - 24) / 15, d = nx * nx + ny * ny;
        return d < 0.1 ? 0.62 : d < 0.35 ? 0.4 : d < 0.9 ? 0.22 : 0.08;
      });
      path(R(spline([[19, 33], [27, 30], [36, 29], [45, 30], [53, 33]], false, 8)), B, 3);
      path(R(spline([[19, 35], [27, 32], [36, 31], [45, 32], [53, 35]], false, 8)), 0.6, 2);
      path(R(spline([[24, 27], [30, 24], [38, 23.4]], false, 8)), W, 2);
    });
    const quill = R(spline([[23, 46], [18, 35], [18 + sway, 24], [25 + sway * 2, 14], [38 + sway * 3, 9]], false, 8));
    part(() => {
      for (let i = 3; i < quill.length; i++) {
        const t = i / (quill.length - 1), q = quill[i];
        const len = 9 * Math.sin(Math.min(1, t * 0.9 + 0.08) * Math.PI) + 1;
        const n = quill[Math.min(quill.length - 1, i + 1)], m = quill[i - 1];
        const d = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1;
        const ux = (n[0] - m[0]) / d, uy = (n[1] - m[1]) / d;
        if (i % 4 !== 0) {
          seg(q[0], q[1], q[0] + (uy - ux * 0.5) * len, q[1] + (-ux - uy * 0.5) * len, 1.4, 0.6, i % 4 === 1 ? 0.72 : W);
          seg(q[0], q[1], q[0] - (uy + ux * 0.5) * len * 0.6, q[1] + (ux - uy * 0.5) * len * 0.6, 1.3, 0.6, i % 4 === 3 ? W : 0.86);
        }
        ell(q[0], q[1], 2, 2, W);
      }
      path(quill, B, 2);
    }, 2);
    part(() => {
      poly(R(spline([[8, 31], [17, 35], [28, 41], [36, 47], [44, 41], [55, 35], [64, 31], [56, 46], [46, 53], [36, 58], [26, 53], [16, 46]], true, 6)), (x, y) => (x < 30 ? (y < 44 ? 0.4 : 0.24) : x < 44 ? 0.24 : y < 44 ? 0.18 : 0.07));
      path(R([[36, 49], [36, 56]]), B, 2);
      path(R(spline([[14, 39], [23, 47], [33, 53]], false, 8)), 0.65, 1);
      path(R(spline([[58, 39], [49, 47], [39, 53]], false, 8)), 0.45, 1);
    });
    gold([[9, 31], [18, 35], [28, 41], [36, 47], [44, 41], [54, 35], [63, 31]], 1.6);
    gold([[9, 33], [17, 46], [27, 54], [36, 58], [45, 54], [55, 46], [63, 33]], 1.1);
    const c = R([[22, 45]])[0];
    part(() => {
      ell(c[0], c[1], 5.2, 5.2, (x, y) => (Math.floor(Math.atan2(y - c[1], x - c[0]) * 12 / TAU + 12) % 2 ? W : 0.55));
      ell(c[0], c[1], 2.8, 2.8, [0.05, 0.6]);
      ell(c[0] - 0.8, c[1] - 0.8, 0.8, 0.8, W);
    });
    const g0 = R([[55, 35], [36, 58], [17, 35]])[Math.floor(f / 16) % 3];
    if (f % 16 < 5) spark(g0[0], g0[1], f % 16 === 2 ? 6 : 4);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return tricorne_hat_mono;
},
function(){
const gaiwan_tea_mono = (() => {
  // 蓋碗の工夫茶　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function rect(x, y, w, h, t, clip) { area(x, y, x + w, y + h, t, clip); }
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  function path(p, t, w, clip) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], t, w, clip); }
  function spline(p, closed, step) {
    const n = p.length, res = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[n - 1]);
    return res;
  }
  function rot(p, cx, cy, a, dx, dy) {
    const C = Math.cos(a), Q = Math.sin(a);
    return p.map((q) => [cx + (q[0] - cx) * C - (q[1] - cy) * Q + (dx || 0), cy + (q[0] - cx) * Q + (q[1] - cy) * C + (dy || 0)]);
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  function scene(f) {
    const ph = f * TAU / 48;
    const tilt = 0.46 + 0.035 * Math.sin(ph * 2);
    const CX = 27, CY = 29;
    const R = (pts) => rot(pts.map((q) => [q[0] + CX, q[1] + CY]), CX, CY, tilt);
    const porcelain = (x, y) => {
      const u = (x - CX) * Math.cos(tilt) + (y - CY) * Math.sin(tilt);
      return u < -13 ? 0.82 : u < 5 ? W : u < 11 ? 0.82 : 0.6;
    };
    const curve = (pts, t, w) => path(R(spline(pts, false, 8)), t, w);
    part(() => {
      poly(R(spline([[-19, 12], [-10, 10], [10, 10], [19, 12], [12, 18], [0, 19], [-12, 18]], true, 6)), porcelain);
      curve([[-16, 13], [-8, 16], [0, 17], [8, 16], [16, 13]], B, 2);
    });
    part(() => {
      poly(R(spline([[-18, -7], [-6, -8], [6, -8], [18, -7], [15, 2], [10, 10], [6, 13], [-6, 13], [-10, 10], [-15, 2]], true, 6)), porcelain);
      path(R([[-16, -4], [-6, -3], [6, -3], [16, -4]]), B, 2);
      curve([[-12, 3], [-8, 0], [-4, 4], [0, 1], [4, 5], [8, 1], [12, 3]], B, 2);
      curve([[-10, 6], [-5, 8], [0, 5], [5, 8], [10, 6]], 0.35, 2);
      for (const q of R([[-8, 3], [0, 4], [8, 4], [-4, 0], [4, 1]])) { ell(q[0], q[1], 1.7, 1.7, B); ell(q[0], q[1], 0.5, 0.5, W); }
      path(R([[-7, 11], [7, 11]]), B, 2);
    });
    part(() => {
      poly(R(spline([[-19, -9], [-16, -13], [-8, -16], [0, -16], [8, -13], [11, -9], [-4, -8]], true, 6)), porcelain);
      path(R([[-16, -11], [-4, -10], [9, -11]]), B, 2);
      for (const q of R([[-10, -13.4], [-2, -13.4], [5, -12.4]])) ell(q[0], q[1], 1.3, 1.3, 0.2);
    });
    part(() => {
      poly(R([[-9, -20], [0, -20], [-2, -16], [-7, -16]]), W);
      path(R([[-9, -19], [0, -19]]), B, 2);
    });
    const lip = R([[17, -6]])[0];
    part(() => {
      poly(spline([[41, 49], [53, 47], [65, 49], [62, 59], [58, 63], [48, 63], [44, 59]], true, 6), (x) => (x < 45 ? 0.82 : x < 57 ? W : x < 61 ? 0.82 : 0.58));
      rect(49, 62.5, 9, 3.2, 0.72);
      ell(53, 49, 11.4, 3.8, W);
      ell(53, 49.4, 9.2, 2.6, B);
      ell(52.6, 49.6, 8, 1.9, 0.66);
      ell(50, 49.4, 2.6, 0.8, W);
      path(spline([[44, 55], [48, 58], [53, 55], [58, 58], [62, 54]], false, 8), B, 2);
      ell(53, 58.4, 1.6, 1.6, B);
    });
    const stream = spline([[lip[0] - 1, lip[1]], [lip[0] + 4, lip[1] + 1], [lip[0] + 7, lip[1] + 7], [52, 49]], false, 12);
    part(() => {
      for (let i = 1; i < stream.length; i++) seg(stream[i - 1][0], stream[i - 1][1], stream[i][0], stream[i][1], 1.3, 1.3, 0.66);
      for (let i = 0; i < stream.length; i++) if ((i - f * 3 + 480) % 10 < 4) ell(stream[i][0], stream[i][1], 0.8, 0.8, W);
    }, 2);
    const rip = f % 8;
    if (rip < 4) for (const s of [-1, 1]) part(() => { ell(53 + s * (5 + rip), 46 - rip, 1.1, 1.1, W); }, 1);
    const steam = (x, y0, off, h) => {
      part(() => {
        for (let k = 0; k < h; k++) {
          const t = (k + f / 2) % h;
          if (t % 9 < 5.5) ell(x + Math.sin(t * 0.45 + off) * 2.2, y0 - t, 0.8, 0.8, W);
        }
      }, 1);
    };
    steam(52, 41, 0, 17);
    steam(61, 43, 2.5, 13);
    steam(44, 17, 4, 11);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return gaiwan_tea_mono;
},
function(){
const kvass_mono = (() => {
  // ライ麦の微発泡クワス　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function rect(x, y, w, h, t, clip) { area(x, y, x + w, y + h, t, clip); }
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  function path(p, t, w, clip) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], t, w, clip); }
  function spline(p, closed, step) {
    const n = p.length, res = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[n - 1]);
    return res;
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function bake(fn) { base.fill(-1); G = base; fn(); return base.slice(); }
  function dot(x, y, c, w) {
    const i = dev(x), j = dev(y), k = w || 1;
    for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) post.push([i + a, j + b, c]);
  }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  const mug = bake(() => {
    part(() => {
      for (let a = 0; a < 40; a++) {
        const t = -1.9 + a * 0.1;
        ell(12.5 - Math.cos(t) * 5.5, 43 + Math.sin(t) * 10, 3, 3, [0.08, 0.82]);
      }
    });
    part(() => {
      poly(spline([[10, 28], [30, 26], [50, 28], [53, 40], [50, 54], [42, 63], [30, 65], [18, 63], [10, 54], [7, 40]], true, 8), (x, y) => {
        const nx = (x - 30) / 24, ny = (y - 42) / 25;
        return clamp(0.56 - nx * 0.45 - ny * 0.3 - nx * nx * 0.3, 0.06, 0.95);
      });
      for (let x = 8; x <= 53; x += 0.45) {
        const yy = 42.5 + 3 * Math.sin((x - 30) / 14 + 1.57);
        rect(x, yy - 0.4, 0.5, 1.6, W);
        rect(x, yy + 1.2, 0.5, 0.9, B);
        rect(x, yy + 7, 0.5, 1, B);
        if (x % 6 < 3) rect(x, yy + 3.6 + Math.sin(x % 6 / 3 * Math.PI) * 1.2, 0.5, 1.1, B);
      }
      ell(16, 36, 2, 4.4, W, true);
    });
    part(() => {
      ell(30, 28, 22, 8, [0.3, 1]);
      ell(30, 28.5, 18.8, 6, B);
      ell(30, 29.2, 17.6, 5, 0.14);
      ell(26, 30, 9, 2.6, 0.32);
      ell(22, 30, 4, 1.1, 0.8);
    });
  });
  function scene(f) {
    base.set(mug);
    const bubble = (x, y, r) => {
      ell(x, y, r, r, W);
      if (r >= 1.6) { ell(x + 0.2, y + 0.2, r - 0.8, r - 0.8, 0.35); ell(x - 0.5, y - 0.5, 0.45, 0.45, W); }
    };
    for (let k = 0; k < 9; k++) {
      const x = 15 + k * 3.8, y = 25.5 + (k * 5) % 7 * 0.9;
      const t = (f + k * 7) % 24;
      if (t < 16) bubble(x, y, t < 6 ? 1.1 : 2);
    }
    for (let k = 0; k < 7; k++) {
      const t = ((f + k * 11) % 24) / 24;
      const x = 14 + (k * 13) % 33 + Math.sin(t * 7 + k) * 1.6;
      const y = 27 - t * 18;
      if (t < 0.72) {
        part(() => { ell(x, y, k % 2 ? 1.6 : 1, k % 2 ? 1.6 : 1, W); }, 1);
      } else {
        for (const d of [[-2.2, 0], [2.2, 0], [0, -2.2], [-1.5, -1.5], [1.5, 1.5]]) dot(x + d[0] * (t < 0.86 ? 1 : 1.4), y + d[1] * (t < 0.86 ? 1 : 1.4), BK, 2);
      }
    }
    part(() => {
      poly(spline([[41, 48], [45, 40], [54, 38], [62, 41], [65, 48], [62, 52], [63, 64], [53, 66], [43, 64], [44, 52]], true, 6), (x, y) => (x + y < 100 ? 0.3 : 0.14));
      poly(spline([[44, 47], [47, 43], [54, 41], [61, 43], [63, 48], [59, 50], [60, 62], [53, 63], [46, 62], [47, 50]], true, 6), (x, y, i, j) => ((i * 7 + j * 3) % 19 === 0 ? 0.2 : (i * 3 + j * 5) % 23 === 0 ? W : 0.72));
      for (const q of [[49, 46.5], [56, 48.5], [52, 55], [57, 59], [49, 59]]) { ell(q[0], q[1], 1.4, 1.1, B); line(q[0] - 0.6, q[1] + 1.5, q[0] + 1, q[1] + 1.3, W, 2); }
      path([[45, 41.6], [54, 39.6], [62, 41.6]], 0.7, 2);
    });
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return kvass_mono;
}
]);
