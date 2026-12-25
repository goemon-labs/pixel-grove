window.pixelBatch("4581-hi",[
function(){
const hammered_dulcimer_hi = (() => {
  // ハンマーダルシマー
  const S = 68, PAD = 0;
  const D = 164, N = 48, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; }
  function mix(a, b, t) {
    const u = 1 - t;
    const r = (a & 255) * u + (b & 255) * t, g = ((a >> 8) & 255) * u + ((b >> 8) & 255) * t, bl = ((a >> 16) & 255) * u + ((b >> 16) & 255) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function R(s, n = 14) {
    const src = s.split(" ").map(h => C("#" + h)), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let PX = 0, PY = 0;
  function tone(r, v) {
    const k = Math.floor(v * (r.length - 1) + (B4[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(v, m) { return ((v % m) + m) % m; }
  const K = C("#251728");

  function newLayer() { return { d: new Uint32Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  const FB = newLayer();
  let T = FB;
  const pool = [];
  const post = [];
  function grow(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0;
    if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1;
    if (y1 > T.y1) T.y1 = y1;
  }
  function hx(x) { return Math.round((x + PAD + 0.5) * Z); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + PAD + 0.5) * Z)), xb = Math.min(D - 2, Math.ceil((x1 + PAD + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + PAD + 0.5) * Z)), yb = Math.min(D - 2, Math.ceil((y1 + PAD + 0.5) * Z));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5 - PAD;
      for (let x = xa; x <= xb; x++) {
        PX = x; PY = y;
        const c = fn((x + 0.5) / Z - 0.5 - PAD, ly);
        if (c) d[y * D + x] = c;
      }
    }
  }
  // fill は 単色(数値) / 濃淡の列 / 関数 のいずれか
  function rect(x, y, w, h, f) {
    const ax = x - 0.5, ay = y - 0.5, bx = ax + w, by = ay + h;
    scan(ax, ay, bx, by, (lx, ly) => {
      if (lx < ax || lx >= bx || ly < ay || ly >= by) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - ax) / w, (ly - ay) / h);
      return tone(f, 0.92 - 0.45 * (lx - ax) / w - 0.4 * (ly - ay) / h);
    });
  }
  function ell(cx, cy, rx, ry, f) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, nx, ny, Math.sqrt(1 - q));
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * 0.82 + 0.17);
    });
  }
  function poly(p, f) {
    let a = 999, b = 999, e = -999, g = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    scan(a, b, e, g, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - a) / (e - a || 1), (ly - b) / (g - b || 1));
      return tone(f, 0.92 - 0.45 * (lx - a) / (e - a || 1) - 0.4 * (ly - b) / (g - b || 1));
    });
  }
  // 太さの変わる棒。関数には (lx, ly, t:線上の位置, s:断面の位置-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, f) {
    const Rm = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof f === "number") return f;
      let s = Math.sqrt(d2) / r;
      if ((lx - x0) * -dy + (ly - y0) * dx < 0) s = -s;
      if (typeof f === "function") return f(lx, ly, t, s);
      const nx = -dy / len * s, ny = dx / len * s;
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - s * s)) * 0.82 + 0.17);
    });
  }
  function block(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) { T.d[y * D + x] = c; grow(x, y, x, y); }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    let x = hx(x0), y = hx(y0);
    const ex = hx(x1), ey = hx(y1);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      block(x - (w >> 1), y - (w >> 1), c, w);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  function dot(x, y, c, w = 2) { block(hx(x) - (w >> 1), hx(y) - (w >> 1), c, w); }
  // 層を重ねる。ol があれば下の絵との境目に輪郭を引く
  function comp(L, ox, oy, ol) {
    if (L.x1 < 0) return;
    const s = L.d, d = T.d;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(D - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(D - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx, c = s[j];
        if (c) d[i] = c;
        else if (ol && d[i] && (s[j - 1] || s[j + 1] || s[j - D] || s[j + D])) d[i] = ol;
      }
    }
  }
  function layer(fn) {
    const prev = T, L = newLayer();
    T = L; fn(); T = prev;
    return L;
  }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function part(fn, ol = K) {
    const prev = T, L = pool.pop() || newLayer();
    T = L; fn(); T = prev;
    comp(L, 0, 0, ol);
    clearLayer(L);
    pool.push(L);
  }
  function draw(L, dx = 0, dy = 0, ol = K) { comp(L, Math.round(dx * Z), Math.round(dy * Z), ol); }
  function rot(L, a, cx, cy, dx = 0, dy = 0, ol = K) {
    part(() => {
      const ca = Math.cos(a), sa = Math.sin(a), ox = (cx + PAD + 0.5) * Z, oy = (cy + PAD + 0.5) * Z;
      const tx = Math.round(dx * Z), ty = Math.round(dy * Z);
      let x0 = D, y0 = D, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const px = (k & 1 ? L.x1 + 1 : L.x0) - ox, py = (k & 2 ? L.y1 + 1 : L.y0) - oy;
        const qx = ox + tx + px * ca - py * sa, qy = oy + ty + px * sa + py * ca;
        x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
      }
      x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
      x1 = Math.min(D - 2, Math.ceil(x1)); y1 = Math.min(D - 2, Math.ceil(y1));
      grow(x0, y0, x1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const qx = x + 0.5 - ox - tx, qy = y + 0.5 - oy - ty;
          const sx = Math.floor(ox + qx * ca + qy * sa), sy = Math.floor(oy - qx * sa + qy * ca);
          if (sx >= 0 && sy >= 0 && sx < D && sy < D && L.d[sy * D + sx]) T.d[y * D + x] = L.d[sy * D + sx];
        }
      }
    }, ol);
  }
  // 輪郭の付かない光や粒
  function fx(x, y, c, w = 2) { post.push([hx(x) - (w >> 1), hx(y) - (w >> 1), c, w]); }
  function spark(x, y, r, c, c2 = C("#ffffff")) {
    const px = hx(x), py = hx(y), n = Math.round(r * Z);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? c2 : c;
      post.push([px - k, py, col, 1], [px + k, py, col, 1], [px, py - k, col, 1], [px, py + k, col, 1]);
    }
    post.push([px - 1, py - 1, c2, 3]);
  }
  function ink(c) { return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.2)) >>> 0; }
  function finish() {
    const s = FB.d;
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = s[i];
        if (c) { out[i] = c; continue; }
        const n = s[i - D] || s[i - 1] || s[i + 1] || s[i + D];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = R("2c100c 4a2016 7a3a1e a85a28 cd7e38 eaa656 ffd08a", 22);
  const red = R("4a0c18 7a1f30 b9303c e65a52 ff9a80 ffd0c0", 14);
  const felt = R("b89868 e8cc98 fff0cc ffffff", 10);
  const brass = R("7a5a24 b8902c e8c250 ffe39a fffbe0", 10);
  const steel = R("6a7088 a8aec4 e8e4f4 ffffff", 10);
  function grain(x, y, base) {
    const g = Math.sin(y * 3.1 + Math.sin(x * 0.16) * 2.2 + vn(x * 0.14, y * 0.6) * 5);
    return tone(wood, base + g * 0.07 + (vn(x * 0.5, y * 3) - 0.5) * 0.14 + (g > 0.88 ? -0.14 : 0));
  }
  const body = layer(() => {
    part(() => {
      poly([[5, 50], [63, 50], [61, 58], [7, 58]], (x, y) => grain(x, y, y < 51.5 ? 0.62 : x < 34 ? 0.34 - (y - 52) * 0.02 : 0.24 - (y - 52) * 0.02));
      for (let x = 10; x <= 58; x += 4) { dot(x, 54.5, wood[13], 3); dot(x, 54.2, brass[7], 1); }
      rect(9, 58, 6, 3, wood); rect(53, 58, 6, 3, wood);
    });
    part(() => {
      poly([[17, 24], [51, 24], [63, 51], [5, 51]], (x, y) => grain(x, y, 0.76 - (x - 34) * 0.0042 - (y - 37) * 0.004));
      line(17, 24, 51, 24, wood[21], 2);
      line(17, 25, 6, 50, wood[20], 2);
      line(51, 25, 62, 50, wood[7], 2);
      line(6, 50, 62, 50, wood[21], 2);
      line(19, 26, 9, 48, wood[5]); line(49, 26, 59, 48, wood[5]); line(9, 48, 59, 48, wood[5]); line(19, 26, 49, 26, wood[5]);
    });
    for (const h of [[24, 38], [45, 38]]) {
      ell(h[0], h[1], 4.6, 3.6, (x, y, nx, ny) => {
        const d = Math.sqrt(nx * nx + ny * ny);
        if (d > 0.68) return tone(brass, 0.62 - (nx + ny) * 0.3 + (Math.sin(Math.atan2(ny, nx) * 14) > 0.4 ? 0.2 : 0));
        const rose = Math.abs(Math.sin(Math.atan2(ny, nx) * 3)) * 0.55 + 0.1;
        if (d < 0.16 || Math.abs(d - rose) < 0.09) return tone(wood, 0.8 - ny * 0.2);
        return tone(wood, 0.04 + (ny > 0.2 ? 0.1 : 0));
      });
    }
    for (let i = 0; i < 6; i++) {
      const y = 28 + i * 4;
      const l = 17 - (y - 24) * 12 / 27 + 3, r = 51 + (y - 24) * 12 / 27 - 3;
      line(l, y + 0.6, r, y + 0.6, wood[5]);
      line(l, y, r, y, i % 2 ? steel[7] : brass[7]);
      for (const x of [l - 1, r + 1]) { ell(x, y, 1, 1, steel); dot(x - 0.3, y - 0.3, steel[9], 1); }
    }
    for (const [n, b] of [[0, [31, 33]], [1, [41, 46]]]) {
      for (let i = 0; i < 6; i++) {
        const y = 28 + i * 4, x = b[0] + (b[1] - b[0]) * i / 5;
        part(() => {
          poly([[x - 1.6, y + 1.6], [x - 0.7, y - 1.2], [x + 0.7, y - 1.2], [x + 1.6, y + 1.6]], (lx) => tone(wood, lx < x ? 0.3 : 0.12));
          ell(x, y - 1, 1, 0.6, felt);
        }, 0);
      }
    }
  });
  function scene(t, p) {
    draw(body);
    for (let i = 0; i < 6; i++) {
      const y = 28 + i * 4;
      const l = 17 - (y - 24) * 12 / 27 + 3, r = 51 + (y - 24) * 12 / 27 - 3;
      const gx = l + ((t * 2 + i * 11) % N) * (r - l) / N;
      for (let k = -4; k <= 4; k++) if (gx + k * 0.45 > l && gx + k * 0.45 < r) fx(gx + k * 0.45, y, C(Math.abs(k) < 3 ? "#ffffff" : "#fff3b8"), Math.abs(k) < 2 ? 2 : 1);
    }
    const mallet = (s, phase) => {
      const lift = (0.5 - 0.5 * Math.cos(p * 4 + phase)) * 11;
      const x = 34 + s * 7, y = 37 - lift;
      part(() => {
        seg(34 + s * 27, 10 - lift * 0.3, x, y - 1, 1.3, 0.85, (lx, ly, q, c) => tone(wood, 0.78 - c * s * 0.2 + (Math.sin(q * 60) > 0.8 ? -0.1 : 0)));
        line(34 + s * 27, 9.2 - lift * 0.3, x, y - 1.8, wood[21]);
        ell(34 + s * 27, 10 - lift * 0.3, 2.7, 2.7, red);
        dot(34 + s * 27 - 1, 9 - lift * 0.3, C("#ffffff"), 3);
        seg(x, y - 1, x - s * 4, y + 1, 1.7, 1.25, felt);
        dot(x - s * 1, y - 0.6, red[6], 3);
      });
      if (lift < 1.6) {
        spark(x - s * 4, 33, 2.2, C("#fff3a0"));
        fx(x - s * 8, 35, C("#fff3a0"), 3); fx(x + s, 33, C("#fff3a0"), 3);
      }
    };
    mallet(-1, 0);
    mallet(1, Math.PI);
  }

  return function(frame = 0) {
    FB.d.fill(0);
    post.length = 0;
    T = FB;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    finish();
    return canvas;
  };
})();
return hammered_dulcimer_hi;
},
function(){
const toy_train_track_hi = (() => {
  // ぐるぐるレール汽車
  const S = 72, PAD = 2;
  const D = 164, N = 48, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; }
  function mix(a, b, t) {
    const u = 1 - t;
    const r = (a & 255) * u + (b & 255) * t, g = ((a >> 8) & 255) * u + ((b >> 8) & 255) * t, bl = ((a >> 16) & 255) * u + ((b >> 16) & 255) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function R(s, n = 14) {
    const src = s.split(" ").map(h => C("#" + h)), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let PX = 0, PY = 0;
  function tone(r, v) {
    const k = Math.floor(v * (r.length - 1) + (B4[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(v, m) { return ((v % m) + m) % m; }
  const K = C("#251728");

  function newLayer() { return { d: new Uint32Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  const FB = newLayer();
  let T = FB;
  const pool = [];
  const post = [];
  function grow(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0;
    if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1;
    if (y1 > T.y1) T.y1 = y1;
  }
  function hx(x) { return Math.round((x + PAD + 0.5) * Z); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + PAD + 0.5) * Z)), xb = Math.min(D - 2, Math.ceil((x1 + PAD + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + PAD + 0.5) * Z)), yb = Math.min(D - 2, Math.ceil((y1 + PAD + 0.5) * Z));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5 - PAD;
      for (let x = xa; x <= xb; x++) {
        PX = x; PY = y;
        const c = fn((x + 0.5) / Z - 0.5 - PAD, ly);
        if (c) d[y * D + x] = c;
      }
    }
  }
  // fill は 単色(数値) / 濃淡の列 / 関数 のいずれか
  function rect(x, y, w, h, f) {
    const ax = x - 0.5, ay = y - 0.5, bx = ax + w, by = ay + h;
    scan(ax, ay, bx, by, (lx, ly) => {
      if (lx < ax || lx >= bx || ly < ay || ly >= by) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - ax) / w, (ly - ay) / h);
      return tone(f, 0.92 - 0.45 * (lx - ax) / w - 0.4 * (ly - ay) / h);
    });
  }
  function ell(cx, cy, rx, ry, f) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, nx, ny, Math.sqrt(1 - q));
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * 0.82 + 0.17);
    });
  }
  function poly(p, f) {
    let a = 999, b = 999, e = -999, g = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    scan(a, b, e, g, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - a) / (e - a || 1), (ly - b) / (g - b || 1));
      return tone(f, 0.92 - 0.45 * (lx - a) / (e - a || 1) - 0.4 * (ly - b) / (g - b || 1));
    });
  }
  // 太さの変わる棒。関数には (lx, ly, t:線上の位置, s:断面の位置-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, f) {
    const Rm = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof f === "number") return f;
      let s = Math.sqrt(d2) / r;
      if ((lx - x0) * -dy + (ly - y0) * dx < 0) s = -s;
      if (typeof f === "function") return f(lx, ly, t, s);
      const nx = -dy / len * s, ny = dx / len * s;
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - s * s)) * 0.82 + 0.17);
    });
  }
  function block(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) { T.d[y * D + x] = c; grow(x, y, x, y); }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    let x = hx(x0), y = hx(y0);
    const ex = hx(x1), ey = hx(y1);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      block(x - (w >> 1), y - (w >> 1), c, w);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  function dot(x, y, c, w = 2) { block(hx(x) - (w >> 1), hx(y) - (w >> 1), c, w); }
  // 層を重ねる。ol があれば下の絵との境目に輪郭を引く
  function comp(L, ox, oy, ol) {
    if (L.x1 < 0) return;
    const s = L.d, d = T.d;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(D - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(D - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx, c = s[j];
        if (c) d[i] = c;
        else if (ol && d[i] && (s[j - 1] || s[j + 1] || s[j - D] || s[j + D])) d[i] = ol;
      }
    }
  }
  function layer(fn) {
    const prev = T, L = newLayer();
    T = L; fn(); T = prev;
    return L;
  }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function part(fn, ol = K) {
    const prev = T, L = pool.pop() || newLayer();
    T = L; fn(); T = prev;
    comp(L, 0, 0, ol);
    clearLayer(L);
    pool.push(L);
  }
  function draw(L, dx = 0, dy = 0, ol = K) { comp(L, Math.round(dx * Z), Math.round(dy * Z), ol); }
  function rot(L, a, cx, cy, dx = 0, dy = 0, ol = K) {
    part(() => {
      const ca = Math.cos(a), sa = Math.sin(a), ox = (cx + PAD + 0.5) * Z, oy = (cy + PAD + 0.5) * Z;
      const tx = Math.round(dx * Z), ty = Math.round(dy * Z);
      let x0 = D, y0 = D, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const px = (k & 1 ? L.x1 + 1 : L.x0) - ox, py = (k & 2 ? L.y1 + 1 : L.y0) - oy;
        const qx = ox + tx + px * ca - py * sa, qy = oy + ty + px * sa + py * ca;
        x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
      }
      x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
      x1 = Math.min(D - 2, Math.ceil(x1)); y1 = Math.min(D - 2, Math.ceil(y1));
      grow(x0, y0, x1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const qx = x + 0.5 - ox - tx, qy = y + 0.5 - oy - ty;
          const sx = Math.floor(ox + qx * ca + qy * sa), sy = Math.floor(oy - qx * sa + qy * ca);
          if (sx >= 0 && sy >= 0 && sx < D && sy < D && L.d[sy * D + sx]) T.d[y * D + x] = L.d[sy * D + sx];
        }
      }
    }, ol);
  }
  // 輪郭の付かない光や粒
  function fx(x, y, c, w = 2) { post.push([hx(x) - (w >> 1), hx(y) - (w >> 1), c, w]); }
  function spark(x, y, r, c, c2 = C("#ffffff")) {
    const px = hx(x), py = hx(y), n = Math.round(r * Z);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? c2 : c;
      post.push([px - k, py, col, 1], [px + k, py, col, 1], [px, py - k, col, 1], [px, py + k, col, 1]);
    }
    post.push([px - 1, py - 1, c2, 3]);
  }
  function ink(c) { return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.2)) >>> 0; }
  function finish() {
    const s = FB.d;
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = s[i];
        if (c) { out[i] = c; continue; }
        const n = s[i - D] || s[i - 1] || s[i + 1] || s[i + D];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const grass = R("23542c 3f7a38 56993f 74b84a 97d25c c4ec80", 16);
  const rail = R("5c2e14 8a5024 a86a30 c88a44 e8b468 ffd898 ffeec0", 18);
  const brick = R("6a2418 a84428 d46434 f08a48 ffb470", 12);
  const water = R("2a6aa8 4aa0d8 7cc8f0 c8f0ff", 10);
  const leafD = R("17402a 2f7a3a 3f9040 5cae48 8ad058 b4e870", 14);
  const red = R("5c0c1c 8c1c30 c4262f ee4438 ff8a6a ffc8b0", 16);
  const blue = R("18386c 2f6fc0 4c9ae4 8accff d0ecff", 14);
  const green = R("18502e 2f8a50 48b466 8ce090 d0f8c8", 14);
  const cream = R("b89c70 d8c098 f4e4c0 fffbe8", 8);
  const iron = R("14101c 2a2438 3c3450 6a6284 a8a0c0", 12);
  const gold = R("a86c14 e8a82c ffd24a fff0a0", 8);
  const glass = R("e8b848 ffd870 fff2a8 fffde8", 8);
  const cx = 34, cy = 38, rx = 23, ry = 16;
  const lift = a => { const d = Math.cos(a - Math.PI / 2); return d > 0.7 ? Math.sin((d - 0.7) / 0.3 * Math.PI / 2) * 6 : 0; };
  const pos = a => [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry - lift(a)];
  const track = layer(() => {
    part(() => {
      ell(34, 39, 15, 8.6, (x, y, nx, ny) => tone(grass, 0.56 - nx * 0.2 - ny * 0.22 + (vn(x * 1.3, y * 2) - 0.5) * 0.3 + (h2(PX, PY) > 0.93 ? 0.2 : 0)));
      for (let i = 0; i < 9; i++) {
        const x = 24 + h2(i, 2) * 20, y = 36 + h2(i, 4) * 8;
        dot(x, y, C(i % 3 === 0 ? "#ff9ab0" : i % 3 === 1 ? "#fff0a0" : "#ffffff"), 2);
      }
    });
    part(() => {
      scan(18.5, 46, 49.5, 59.5, (x, yy) => {
        const a = Math.acos(clamp((x - cx) / rx, -1, 1));
        const y = pos(a)[1] + 3;
        if (lift(a) <= 1.2 || yy < y || yy > 59) return 0;
        const q = Math.abs(x - 34) < 8 ? 59 - Math.sqrt(64 - (x - 34) * (x - 34)) * 0.9 : 99;
        if (yy >= q) return tone(water, 0.45 + Math.sin(yy * 3.4 + x * 0.9) * 0.28);
        if (yy > q - 1.1) return brick[11];
        const row = Math.floor(yy / 1.8), mortar = wrap(yy, 1.8) < 0.35 || wrap(x + (row & 1) * 1.8, 3.6) < 0.4;
        return tone(brick, (x < 27 ? 0.82 : x > 42 ? 0.34 : 0.6) - (mortar ? 0.26 : 0) + (h2(row, Math.floor(x / 3.6)) - 0.5) * 0.14);
      });
      line(27, 59, 41, 59, water[9]);
    });
    part(() => {
      for (let i = 0; i < 200; i++) { const q = pos(i * Math.PI * 2 / 200); ell(q[0], q[1] + 2, 3.6, 3.2, rail[3]); }
      for (let i = 0; i < 200; i++) {
        const q = pos(i * Math.PI * 2 / 200);
        ell(q[0], q[1] + 1, 3.4, 2.8, (x, y) => tone(rail, 0.76 + (vn(x * 0.4, y * 2.4) - 0.5) * 0.26));
      }
      for (let i = 0; i < 40; i++) {
        const a = i * Math.PI * 2 / 40, c = Math.cos(a), s = Math.sin(a);
        line(cx + c * (rx - 3), cy + s * (ry - 2.6) - lift(a) + 1, cx + c * (rx + 3), cy + s * (ry + 2.6) - lift(a) + 1, rail[7]);
      }
      for (let i = 0; i < 500; i++) {
        const a = i * Math.PI * 2 / 500, c = Math.cos(a), s = Math.sin(a);
        for (const k of [1.6, -1.6]) {
          const x = cx + c * (rx + k), y = cy + s * (ry + k * 0.9) - lift(a) + 1;
          dot(x, y + 0.45, rail[1], 2); dot(x, y, rail[6], 1);
        }
      }
    });
    for (const q of [[29, 34], [41, 37]]) {
      part(() => {
        rect(q[0] - 1, q[1] + 3, 2, 4, rail);
        for (let k = 0; k < 3; k++) {
          const w = 5.4 - k * 1.1, by = q[1] + 4.4 - k * 2.8;
          part(() => poly([[q[0] - w, by], [q[0], by - 5], [q[0] + w, by]], (x, y) => tone(leafD, (x < q[0] ? 0.72 : 0.3) - (y - by + 2) * 0.07 + (h2(PX, PY) - 0.5) * 0.24)), leafD[0]);
        }
        dot(q[0] - 1, q[1] - 4, leafD[13], 3);
      });
    }
  });
  function car(i, a, t) {
    const q = pos(a);
    const d = -Math.sin(a) >= 0 ? 1 : -1;
    const x = q[0], y = q[1] - 1;
    part(() => {
      if (i === 0) {
        rect(x - 6, y - 3, 13, 3, iron);
        const bx = d > 0 ? x - 6 : x + 1;
        rect(bx, y - 12, 6, 10, (lx, ly, u, v) => tone(red, 0.66 - u * 0.36 - v * 0.1));
        part(() => rect(d > 0 ? x - 7 : x, y - 13, 8, 2, (lx, ly, u, v) => tone(gold, v < 0.5 ? 0.9 : 0.35)));
        const mx = d > 0 ? x - 4 : x + 3;
        rect(mx - 0.4, y - 10.4, 3.8, 3.8, gold[1]);
        rect(mx, y - 10, 3, 3, (lx, ly, u, v) => (u + v < 0.7 ? C("#ffffff") : C("#aee4ff")));
        part(() => {
          ell(x + d * 3, y - 5, 4.5, 3.6, red);
          line(x + d * 1.6, y - 8, x + d * 1.6, y - 2, gold[4]);
          line(x + d * 5, y - 8, x + d * 5, y - 2, gold[4]);
        }, red[0]);
        rect(x + d * 4 - 1, y - 12, 3, 4, iron);
        rect(x + d * 4 - 2, y - 13, 5, 2, (lx, ly, u, v) => tone(iron, v < 0.5 ? 0.85 : 0.5));
        ell(x + d * 7, y - 5, 1.3, 1.3, gold);
        poly([[x + d * 6, y - 2.6], [x + d * 9, y], [x + d * 6, y]], gold[4]);
      } else {
        const body = i === 1 ? blue : green;
        rect(x - 6, y - 9, 12, 7, (lx, ly, u, v) => tone(body, 0.68 - u * 0.24 - v * 0.2 + (wrap(lx - x, 2) < 0.35 ? -0.14 : 0)));
        line(x - 6, y - 3.5, x + 5, y - 3.5, gold[5]);
        part(() => {
          rect(x - 7, y - 11, 14, 2, (lx, ly, u, v) => tone(cream, v < 0.5 ? 0.92 : 0.45));
          rect(x - 5, y - 12, 10, 1, body);
        }, body[0]);
        for (const wx of [x - 4, x + 1]) {
          rect(wx - 0.4, y - 8.4, 3.8, 3.8, body[1]);
          rect(wx, y - 8, 3, 3, (lx, ly, u, v) => (Math.abs(u - 0.5) < 0.09 ? glass[0] : tone(glass, 1 - v * 0.55)));
        }
        rect(x - 6, y - 2, 12, 1, iron);
      }
      for (const w of [-4, 3]) {
        part(() => {
          ell(x + w + 0.5, y, 2.5, 2.5, iron);
          const sp = t * Math.PI / 4;
          ell(x + w + 0.5, y, 1.3, 1.3, gold);
          line(x + w + 0.5, y, x + w + 0.5 + Math.cos(sp) * 1.9, y + Math.sin(sp) * 1.9, gold[6]);
        }, iron[0]);
      }
    });
    if (i === 0) {
      for (let k = 0; k < 3; k++) {
        const u = ((t + k * 5) % 15) / 15;
        const sx = x + d * 4 - d * u * 9, sy = y - 16 - u * 6, r = 1.1 + u * 1.7;
        part(() => ell(sx, sy, r, r, (lx, ly, nx, ny) => {
          if (u > 0.6 && B4[(PY & 3) * 4 + (PX & 3)] < (u - 0.6) * 30) return 0;
          return C(nx + ny > 0.5 ? "#c8c4dc" : nx + ny > -0.4 ? "#eceaf6" : "#ffffff");
        }), C("#8a86a8"));
      }
    }
  }
  function scene(t, p) {
    draw(track);
    const cars = [0, 1, 2].map(i => ({ i, a: p - i * 0.56 })).sort((m, n) => pos(m.a)[1] - pos(n.a)[1]);
    for (const c of cars) car(c.i, c.a, t);
    for (let k = 0; k < 3; k++) {
      const gx = 28 + ((t + k * 17) % N) * 12 / N;
      fx(gx, 59, C("#ffffff"), 2); fx(gx + 0.8, 59, C("#c8f0ff"), 1);
    }
  }

  return function(frame = 0) {
    FB.d.fill(0);
    post.length = 0;
    T = FB;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    finish();
    return canvas;
  };
})();
return toy_train_track_hi;
},
function(){
const monster_truck_hi = (() => {
  // モンスタートラック
  const S = 72, PAD = 2;
  const D = 164, N = 48, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; }
  function mix(a, b, t) {
    const u = 1 - t;
    const r = (a & 255) * u + (b & 255) * t, g = ((a >> 8) & 255) * u + ((b >> 8) & 255) * t, bl = ((a >> 16) & 255) * u + ((b >> 16) & 255) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function R(s, n = 14) {
    const src = s.split(" ").map(h => C("#" + h)), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let PX = 0, PY = 0;
  function tone(r, v) {
    const k = Math.floor(v * (r.length - 1) + (B4[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(v, m) { return ((v % m) + m) % m; }
  const K = C("#251728");

  function newLayer() { return { d: new Uint32Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  const FB = newLayer();
  let T = FB;
  const pool = [];
  const post = [];
  function grow(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0;
    if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1;
    if (y1 > T.y1) T.y1 = y1;
  }
  function hx(x) { return Math.round((x + PAD + 0.5) * Z); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + PAD + 0.5) * Z)), xb = Math.min(D - 2, Math.ceil((x1 + PAD + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + PAD + 0.5) * Z)), yb = Math.min(D - 2, Math.ceil((y1 + PAD + 0.5) * Z));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5 - PAD;
      for (let x = xa; x <= xb; x++) {
        PX = x; PY = y;
        const c = fn((x + 0.5) / Z - 0.5 - PAD, ly);
        if (c) d[y * D + x] = c;
      }
    }
  }
  // fill は 単色(数値) / 濃淡の列 / 関数 のいずれか
  function rect(x, y, w, h, f) {
    const ax = x - 0.5, ay = y - 0.5, bx = ax + w, by = ay + h;
    scan(ax, ay, bx, by, (lx, ly) => {
      if (lx < ax || lx >= bx || ly < ay || ly >= by) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - ax) / w, (ly - ay) / h);
      return tone(f, 0.92 - 0.45 * (lx - ax) / w - 0.4 * (ly - ay) / h);
    });
  }
  function ell(cx, cy, rx, ry, f) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, nx, ny, Math.sqrt(1 - q));
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * 0.82 + 0.17);
    });
  }
  function poly(p, f) {
    let a = 999, b = 999, e = -999, g = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    scan(a, b, e, g, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - a) / (e - a || 1), (ly - b) / (g - b || 1));
      return tone(f, 0.92 - 0.45 * (lx - a) / (e - a || 1) - 0.4 * (ly - b) / (g - b || 1));
    });
  }
  // 太さの変わる棒。関数には (lx, ly, t:線上の位置, s:断面の位置-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, f) {
    const Rm = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof f === "number") return f;
      let s = Math.sqrt(d2) / r;
      if ((lx - x0) * -dy + (ly - y0) * dx < 0) s = -s;
      if (typeof f === "function") return f(lx, ly, t, s);
      const nx = -dy / len * s, ny = dx / len * s;
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - s * s)) * 0.82 + 0.17);
    });
  }
  function block(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) { T.d[y * D + x] = c; grow(x, y, x, y); }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    let x = hx(x0), y = hx(y0);
    const ex = hx(x1), ey = hx(y1);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      block(x - (w >> 1), y - (w >> 1), c, w);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  function dot(x, y, c, w = 2) { block(hx(x) - (w >> 1), hx(y) - (w >> 1), c, w); }
  // 層を重ねる。ol があれば下の絵との境目に輪郭を引く
  function comp(L, ox, oy, ol) {
    if (L.x1 < 0) return;
    const s = L.d, d = T.d;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(D - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(D - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx, c = s[j];
        if (c) d[i] = c;
        else if (ol && d[i] && (s[j - 1] || s[j + 1] || s[j - D] || s[j + D])) d[i] = ol;
      }
    }
  }
  function layer(fn) {
    const prev = T, L = newLayer();
    T = L; fn(); T = prev;
    return L;
  }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function part(fn, ol = K) {
    const prev = T, L = pool.pop() || newLayer();
    T = L; fn(); T = prev;
    comp(L, 0, 0, ol);
    clearLayer(L);
    pool.push(L);
  }
  function draw(L, dx = 0, dy = 0, ol = K) { comp(L, Math.round(dx * Z), Math.round(dy * Z), ol); }
  function rot(L, a, cx, cy, dx = 0, dy = 0, ol = K) {
    part(() => {
      const ca = Math.cos(a), sa = Math.sin(a), ox = (cx + PAD + 0.5) * Z, oy = (cy + PAD + 0.5) * Z;
      const tx = Math.round(dx * Z), ty = Math.round(dy * Z);
      let x0 = D, y0 = D, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const px = (k & 1 ? L.x1 + 1 : L.x0) - ox, py = (k & 2 ? L.y1 + 1 : L.y0) - oy;
        const qx = ox + tx + px * ca - py * sa, qy = oy + ty + px * sa + py * ca;
        x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
      }
      x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
      x1 = Math.min(D - 2, Math.ceil(x1)); y1 = Math.min(D - 2, Math.ceil(y1));
      grow(x0, y0, x1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const qx = x + 0.5 - ox - tx, qy = y + 0.5 - oy - ty;
          const sx = Math.floor(ox + qx * ca + qy * sa), sy = Math.floor(oy - qx * sa + qy * ca);
          if (sx >= 0 && sy >= 0 && sx < D && sy < D && L.d[sy * D + sx]) T.d[y * D + x] = L.d[sy * D + sx];
        }
      }
    }, ol);
  }
  // 輪郭の付かない光や粒
  function fx(x, y, c, w = 2) { post.push([hx(x) - (w >> 1), hx(y) - (w >> 1), c, w]); }
  function spark(x, y, r, c, c2 = C("#ffffff")) {
    const px = hx(x), py = hx(y), n = Math.round(r * Z);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? c2 : c;
      post.push([px - k, py, col, 1], [px + k, py, col, 1], [px, py - k, col, 1], [px, py + k, col, 1]);
    }
    post.push([px - 1, py - 1, c2, 3]);
  }
  function ink(c) { return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.2)) >>> 0; }
  function finish() {
    const s = FB.d;
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = s[i];
        if (c) { out[i] = c; continue; }
        const n = s[i - D] || s[i - 1] || s[i + 1] || s[i + D];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const paint = R("4a0a1c 8a1830 b8202e d62c34 f2503a ff9a70 ffd0b0", 20);
  const flame = R("d63a14 ff6a18 ff8a20 ffb428 ffd63a fff6a0", 14);
  const tire = R("0c0912 17121f 2a2234 3e3650 5a5270 7e76a0", 16);
  const chrome = R("4a4c64 7a809a aab0c4 d8dcea ffffff", 14);
  const glass = R("24588c 4a98d0 7ac8f0 c8ecff ffffff", 14);
  const dust = R("7a5a40 a07a58 c8a47c e8d0a8 fff0d4", 12);
  const cab = layer(() => {
    part(() => {
      poly([[8, 31], [12, 26], [23, 24], [27, 15], [45, 15], [49, 25], [60, 26], [60, 36], [8, 38]], (x, y) => {
        let v = y < 27 ? 0.66 : y > 35 ? 0.2 : 0.5;
        v += (34 - x) * 0.004 - (y - 28) * 0.008;
        if (Math.abs(y - 26.4 - (x - 30) * 0.01) < 0.5) v += 0.28;
        return tone(paint, v + (h2(PX, PY) > 0.97 ? 0.1 : 0));
      });
      line(27, 15.5, 45, 15.5, paint[17]); line(12, 27, 23, 25, paint[17]); line(50, 26.5, 59, 27, paint[17]);
      const tongue = (x, y) => tone(flame, 1 - (x - 8) / 38 - Math.abs(y - 33) * 0.02);
      poly([[8, 31], [16, 28], [15, 31], [27, 29], [23, 32], [37, 31], [29, 34], [40, 36], [8, 37]], tongue);
      poly([[8, 32], [15, 31], [13, 33], [23, 33], [19, 35], [27, 36], [8, 36]], (x, y) => tone(flame, 1.06 - (x - 8) / 60));
      for (const [pts, base] of [[[[28, 17], [35, 17], [35, 24], [25, 24]], 0.56], [[[37, 17], [44, 17], [47, 24], [37, 24]], 0.34]]) {
        part(() => poly(pts, (x, y) => tone(glass, base - (y - 20) * 0.03 + (Math.abs(wrap(x + y * 0.8, 9) - 3) < 0.7 ? 0.34 : 0))), chrome[1]);
      }
      line(28, 22, 31, 18, glass[13], 2); line(39, 22, 41, 19, glass[11]);
      line(36, 17, 36, 36, paint[2]); line(24, 25, 24, 37, paint[2]); line(48, 25, 48, 36, paint[2]);
      rect(39, 27, 4, 1, chrome);
      ell(58.4, 30, 1.8, 1.8, flame); dot(58, 29.5, C("#ffffff"));
      rect(8, 33, 2, 3, flame);
      rect(57, 34, 4, 2, chrome); rect(7, 37, 6, 2, chrome);
      for (const x of [17, 50]) part(() => ell(x, 38, 12, 4.5, (lx, ly, nx, ny) => (ly < 38.6 ? tone(tire, 0.32 - ny * 0.2 - nx * 0.1) : 0)), paint[0]);
    });
    part(() => {
      rect(29, 12, 14, 2, tire);
      rect(50, 18, 3, 8, (x, y, u) => tone(chrome, u < 0.35 ? 0.9 : u < 0.7 ? 0.6 : 0.3));
      rect(49, 17, 5, 2, chrome);
    });
  });
  const wheel = layer(() => {
    part(() => {
      ell(17, 48, 11.2, 11.2, (x, y, nx, ny, nz) => {
        const d = Math.sqrt(nx * nx + ny * ny);
        let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.45 + 0.1 + (h2(PX, PY) > 0.9 ? 0.12 : 0);
        if (Math.abs(d - 0.66) < 0.03) v += 0.3;
        return tone(tire, v);
      });
      ell(17, 48, 6.2, 6.2, (x, y, nx, ny) => {
        const d = Math.sqrt(nx * nx + ny * ny);
        if (d > 0.78) return tone(chrome, 0.6 - (nx + ny) * 0.34);
        return tone(chrome, 0.3 + (nx + ny) * 0.22);
      });
    });
  });
  function scene(t, p) {
    let h = 0, sq = 0;
    if (t < 24) h = Math.sin(t / 24 * Math.PI) * 11;
    else if (t < 30) sq = [2, 3, 2, 1, 0, -1][t - 24];
    else sq = t % 4 < 2 ? 0 : 0.5;
    const by = -h + sq, wy = -h + (h > 2 ? 2 : 0);
    const spin = t * Math.PI / 6;
    part(() => {
      for (const x of [25, 55]) ell(x, 46 + wy, x < 40 ? 8 : 7, 9, (lx, ly, nx, ny) => tone(tire, 0.16 - (nx + ny) * 0.08 + (Math.sin(Math.atan2(ny, nx) * 10 + spin) > 0.6 ? 0.14 : 0)));
    });
    part(() => {
      seg(18, 48 + wy, 49, 48 + wy, 1.3, 1.3, tire);
      for (const [x0, x1] of [[18, 30], [49, 38]]) {
        seg(x0, 48 + wy, x1, 39 + by, 1.5, 1.5, chrome);
        for (let k = 1; k < 8; k++) {
          const q = k / 8, x = x0 + (x1 - x0) * q, y = 48 + wy + (39 + by - 48 - wy) * q;
          seg(x - 1.6, y - 1.2, x + 1.6, y + 1.2, 0.6, 0.6, flame[x1 > x0 ? 10 : 8]);
        }
      }
    });
    draw(cab, 0, by);
    for (let k = 0; k < 4; k++) {
      const x = 30 + k * 3 + (k > 1 ? 1 : 0), on = (t + k * 3) % 12 < 6;
      part(() => ell(x + 0.5, 11.4 + by, 1.3, 1.3, on ? C("#fff6a0") : C("#e89018")), tire[1]);
      if (on) fx(x + 0.1, 11 + by, C("#ffffff"), 2);
    }
    for (const w of [17, 50]) {
      const y = 48 + wy;
      part(() => {
        for (let k = 0; k < 10; k++) {
          const a = spin + k * Math.PI / 5, c = Math.cos(a), s = Math.sin(a);
          seg(w + c * 9.5 - s * 1.2, y + s * 9.5 + c * 1.2, w + c * 11.6 + s * 0.4, y + s * 11.6 - c * 0.4, 1.9, 1.5, tire[c + s < -0.4 ? 8 : 5]);
        }
        draw(wheel, w - 17, wy, 0);
        for (let k = 0; k < 10; k++) {
          const a = spin + k * Math.PI / 5;
          line(w + Math.cos(a) * 8, y + Math.sin(a) * 8, w + Math.cos(a + 0.25) * 10.6, y + Math.sin(a + 0.25) * 10.6, tire[1], 2);
        }
        for (let k = 0; k < 5; k++) {
          const a = spin + k * Math.PI * 2 / 5;
          ell(w + Math.cos(a) * 3.7, y + Math.sin(a) * 3.7, 1.1, 1.1, tire[2]);
          dot(w + Math.cos(a + 0.62) * 4.6, y + Math.sin(a + 0.62) * 4.6, chrome[13]);
        }
        ell(w, y, 2.1, 2.1, paint);
        dot(w - 0.6, y - 0.6, C("#ffffff"));
      });
    }
    if (t >= 24 && t < 36) {
      const u = (t - 24) / 12;
      [[-1, 11], [1, 57], [-1, 26], [1, 42]].forEach((d, i) => {
        const x = d[1] + d[0] * u * (i < 2 ? 3 : 6), y = 58 - u * (i < 2 ? 5 : 3);
        const r = (i < 2 ? 5 : 4) * (1 - u * 0.6);
        part(() => {
          ell(x, y, r, r * 0.8, dust);
          ell(x + d[0] * r * 0.7, y + r * 0.2, r * 0.6, r * 0.5, dust);
          ell(x - d[0] * r * 0.5, y - r * 0.4, r * 0.55, r * 0.5, dust);
        }, dust[1]);
      });
    }
    if (h > 6) {
      for (const x of [12, 34, 55]) line(x, 61, x + 3, 61, C("#8a6a50"), 2);
    } else if (t < 24 || t >= 36) {
      for (let x = 8; x < 60; x += 6) { fx(x + (t % 3), 60.6, C("#8a6a50"), 2); fx(x + 1.2 + (t % 3), 60, C("#c8a47c"), 2); }
    }
  }

  return function(frame = 0) {
    FB.d.fill(0);
    post.length = 0;
    T = FB;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    finish();
    return canvas;
  };
})();
return monster_truck_hi;
},
function(){
const dagashiya_hi = (() => {
  // 駄菓子屋
  const S = 72, PAD = 2;
  const D = 164, N = 48, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; }
  function mix(a, b, t) {
    const u = 1 - t;
    const r = (a & 255) * u + (b & 255) * t, g = ((a >> 8) & 255) * u + ((b >> 8) & 255) * t, bl = ((a >> 16) & 255) * u + ((b >> 16) & 255) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function R(s, n = 14) {
    const src = s.split(" ").map(h => C("#" + h)), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let PX = 0, PY = 0;
  function tone(r, v) {
    const k = Math.floor(v * (r.length - 1) + (B4[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(v, m) { return ((v % m) + m) % m; }
  const K = C("#251728");

  function newLayer() { return { d: new Uint32Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  const FB = newLayer();
  let T = FB;
  const pool = [];
  const post = [];
  function grow(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0;
    if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1;
    if (y1 > T.y1) T.y1 = y1;
  }
  function hx(x) { return Math.round((x + PAD + 0.5) * Z); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + PAD + 0.5) * Z)), xb = Math.min(D - 2, Math.ceil((x1 + PAD + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + PAD + 0.5) * Z)), yb = Math.min(D - 2, Math.ceil((y1 + PAD + 0.5) * Z));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5 - PAD;
      for (let x = xa; x <= xb; x++) {
        PX = x; PY = y;
        const c = fn((x + 0.5) / Z - 0.5 - PAD, ly);
        if (c) d[y * D + x] = c;
      }
    }
  }
  // fill は 単色(数値) / 濃淡の列 / 関数 のいずれか
  function rect(x, y, w, h, f) {
    const ax = x - 0.5, ay = y - 0.5, bx = ax + w, by = ay + h;
    scan(ax, ay, bx, by, (lx, ly) => {
      if (lx < ax || lx >= bx || ly < ay || ly >= by) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - ax) / w, (ly - ay) / h);
      return tone(f, 0.92 - 0.45 * (lx - ax) / w - 0.4 * (ly - ay) / h);
    });
  }
  function ell(cx, cy, rx, ry, f) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, nx, ny, Math.sqrt(1 - q));
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * 0.82 + 0.17);
    });
  }
  function poly(p, f) {
    let a = 999, b = 999, e = -999, g = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    scan(a, b, e, g, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - a) / (e - a || 1), (ly - b) / (g - b || 1));
      return tone(f, 0.92 - 0.45 * (lx - a) / (e - a || 1) - 0.4 * (ly - b) / (g - b || 1));
    });
  }
  // 太さの変わる棒。関数には (lx, ly, t:線上の位置, s:断面の位置-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, f) {
    const Rm = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof f === "number") return f;
      let s = Math.sqrt(d2) / r;
      if ((lx - x0) * -dy + (ly - y0) * dx < 0) s = -s;
      if (typeof f === "function") return f(lx, ly, t, s);
      const nx = -dy / len * s, ny = dx / len * s;
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - s * s)) * 0.82 + 0.17);
    });
  }
  function block(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) { T.d[y * D + x] = c; grow(x, y, x, y); }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    let x = hx(x0), y = hx(y0);
    const ex = hx(x1), ey = hx(y1);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      block(x - (w >> 1), y - (w >> 1), c, w);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  function dot(x, y, c, w = 2) { block(hx(x) - (w >> 1), hx(y) - (w >> 1), c, w); }
  // 層を重ねる。ol があれば下の絵との境目に輪郭を引く
  function comp(L, ox, oy, ol) {
    if (L.x1 < 0) return;
    const s = L.d, d = T.d;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(D - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(D - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx, c = s[j];
        if (c) d[i] = c;
        else if (ol && d[i] && (s[j - 1] || s[j + 1] || s[j - D] || s[j + D])) d[i] = ol;
      }
    }
  }
  function layer(fn) {
    const prev = T, L = newLayer();
    T = L; fn(); T = prev;
    return L;
  }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function part(fn, ol = K) {
    const prev = T, L = pool.pop() || newLayer();
    T = L; fn(); T = prev;
    comp(L, 0, 0, ol);
    clearLayer(L);
    pool.push(L);
  }
  function draw(L, dx = 0, dy = 0, ol = K) { comp(L, Math.round(dx * Z), Math.round(dy * Z), ol); }
  function rot(L, a, cx, cy, dx = 0, dy = 0, ol = K) {
    part(() => {
      const ca = Math.cos(a), sa = Math.sin(a), ox = (cx + PAD + 0.5) * Z, oy = (cy + PAD + 0.5) * Z;
      const tx = Math.round(dx * Z), ty = Math.round(dy * Z);
      let x0 = D, y0 = D, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const px = (k & 1 ? L.x1 + 1 : L.x0) - ox, py = (k & 2 ? L.y1 + 1 : L.y0) - oy;
        const qx = ox + tx + px * ca - py * sa, qy = oy + ty + px * sa + py * ca;
        x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
      }
      x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
      x1 = Math.min(D - 2, Math.ceil(x1)); y1 = Math.min(D - 2, Math.ceil(y1));
      grow(x0, y0, x1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const qx = x + 0.5 - ox - tx, qy = y + 0.5 - oy - ty;
          const sx = Math.floor(ox + qx * ca + qy * sa), sy = Math.floor(oy - qx * sa + qy * ca);
          if (sx >= 0 && sy >= 0 && sx < D && sy < D && L.d[sy * D + sx]) T.d[y * D + x] = L.d[sy * D + sx];
        }
      }
    }, ol);
  }
  // 輪郭の付かない光や粒
  function fx(x, y, c, w = 2) { post.push([hx(x) - (w >> 1), hx(y) - (w >> 1), c, w]); }
  function spark(x, y, r, c, c2 = C("#ffffff")) {
    const px = hx(x), py = hx(y), n = Math.round(r * Z);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? c2 : c;
      post.push([px - k, py, col, 1], [px + k, py, col, 1], [px, py - k, col, 1], [px, py + k, col, 1]);
    }
    post.push([px - 1, py - 1, c2, 3]);
  }
  function ink(c) { return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.2)) >>> 0; }
  function finish() {
    const s = FB.d;
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = s[i];
        if (c) { out[i] = c; continue; }
        const n = s[i - D] || s[i - 1] || s[i + 1] || s[i + D];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const plank = R("2c161a 5a3028 7a4428 a8683a c8884a e8b468 ffd898", 20);
  const stone = R("5c5668 8a8490 c4bec8 eae6ee", 10);
  const tile = R("232840 323a58 3e486a 5c6890 8490b4 a8b4d4 d0d8f0", 18);
  const red = R("701822 a82830 e8443c ff7a68 ffc0b0", 12);
  const cream = R("a89480 d8c4b0 fff0d8 ffffff", 10);
  const green = R("184a30 2c7448 48a860 80d088 c8f0c0", 12);
  const indigo = R("1c2456 2a3470 3c4a94 5a70c0 8ca0e0", 12);
  const glass = R("7ab0c8 a8d4e4 cdeaf6 eefaff", 10);
  const pinkB = R("781838 a82850 e04870 ff7a98 ffc0d0 ffeef2", 16);
  const blueB = R("104a74 1c6a9c 2c98d0 5cc4f0 c0ecff eefbff", 16);
  const sweets = [R("a82838 ff6a70 ffc0c0", 8), R("b88410 ffd44a fff4b0", 8), R("1878a8 62c8f0 c8f0ff", 8), R("3c8c30 8ae070 d0ffc0", 8), R("b84888 ff9ad0 ffdcee", 8), R("b05410 ffa040 ffdcb0", 8)];
  const shop = layer(() => {
    part(() => {
      rect(10, 22, 48, 40, (x, y) => {
        const v = x < 13 ? 0.7 : x > 54 ? 0.3 : 0.52;
        return tone(plank, v + (wrap(x, 3) < 0.4 ? -0.16 : 0) + (vn(x * 2, y * 0.3) - 0.5) * 0.18);
      });
      rect(14, 29, 40, 29, (x, y) => tone(plank, 0.02 + (y - 29) * 0.006 + (wrap(y, 4) < 0.4 ? -0.02 : 0.05)));
      for (const y of [37, 45]) rect(15, y, 38, 2, (lx, ly, u, v) => tone(plank, v < 0.4 ? 0.8 : 0.45));
      for (let i = 0; i < 12; i++) {
        const x = 16 + i * 3, top = 41 + (i % 2), h = 4 - (i % 2), c = sweets[(i * 5 + 1) % 6];
        rect(x, top, 2, h, (lx, ly, u) => tone(c, 0.75 - u * 0.5));
        rect(x, top, 2, 1, cream);
      }
      for (let i = 0; i < 9; i++) {
        const x = 17 + i * 4.2, c = sweets[(i * 7 + 2) % 6];
        ell(x, 35.6, 1.7, 1.4, c); dot(x - 0.6, 35, C("#ffffff"), 1);
      }
      rect(10, 58, 48, 4, (x, y) => tone(stone, y < 58.5 ? 0.95 : 0.5 - (wrap(x + Math.floor(y / 2) * 3, 7) < 0.6 ? 0.3 : 0) + (vn(x, y) - 0.5) * 0.3));
    });
    part(() => {
      rect(13, 53, 42, 7, (x, y) => tone(plank, y < 54.5 ? 0.86 : 0.55 + (vn(x * 0.3, y * 3) - 0.5) * 0.24));
      for (let x = 18; x < 54; x += 8) rect(x, 55, 1, 5, plank[5]);
      line(13, 53, 54, 53, plank[19]);
    });
    [[20, [0, 1, 4]], [34, [2, 5, 3]], [48, [5, 1, 0]]].forEach((j, n) => {
      const x = j[0];
      part(() => {
        ell(x, 49, 6.1, 5.6, (lx, ly, nx, ny) => tone(glass, 0.7 - nx * 0.3 - ny * 0.25 + (nx * nx + ny * ny > 0.7 ? -0.25 : 0)));
        for (let k = 0; k < 11; k++) {
          const ox = (k % 4) * 2.5 - 3.8 + (Math.floor(k / 4) & 1) * 1.1, oy = Math.floor(k / 4) * 2.3 - 0.6;
          const c = sweets[j[1][(k + n) % 3]];
          part(() => ell(x + ox, 49.6 + oy, 1.3, 1.2, c), c[1]);
          dot(x + ox - 0.4, 49.2 + oy, C("#ffffff"), 1);
        }
        line(x - 4.4, 47, x - 4.4, 50.5, C("#ffffff"), 2); line(x - 3.6, 45.4, x - 2, 44.6, C("#ffffff"));
        rect(x - 3, 42, 7, 3, (lx, ly, u, v) => tone(red, 0.75 - u * 0.4 + (v < 0.3 ? 0.25 : 0) + (wrap(lx, 1.2) < 0.3 ? -0.14 : 0)));
      });
    });
  });
  const eaves = layer(() => {
    part(() => {
      scan(6.5, 23.5, 60.5, 32, (x, y) => {
        if (x < 6.5 || x >= 60.5) return 0;
        const s = Math.floor((x - 6.5) / 6) % 3, f = wrap((x - 6.5) / 6, 1);
        const c = [red, cream, green][s];
        const low = 29.5 + Math.sin(f * Math.PI) * 2.3;
        if (y > low) return 0;
        const weave = ((PX + PY) & 2) ? 0.02 : -0.04;
        if (y > 29) return tone(c, 0.3 + Math.sin(f * Math.PI) * 0.16 + weave);
        return tone(c, 0.68 - (y - 24) * 0.03 - (f < 0.1 || f > 0.9 ? 0.2 : 0) + weave);
      });
      line(6.5, 29, 60, 29, plank[1]);
    });
    part(() => {
      poly([[12, 8], [56, 8], [63, 23], [5, 23]], (x, y) => {
        const u = wrap((x + (x - 34) * (16 - y) / 30) / 5.4, 1), row = wrap((y - 8) / 3.7, 1);
        let v = 0.5 + Math.sin(u * Math.PI) * 0.3 - u * 0.12 - (x - 34) * 0.003;
        if (row < 0.16) v += 0.18; else if (row > 0.82) v -= 0.26;
        if (u < 0.14) v -= 0.28;
        return tone(tile, v + (vn(x * 0.6, y * 0.6) - 0.5) * 0.1);
      });
      rect(11, 6, 46, 3, (x, y) => tone(tile, y < 6.4 ? 0.9 : y > 8 ? 0.2 : 0.45 + (wrap(x, 3) < 0.6 ? -0.2 : 0.1)));
      for (let x = 7; x < 62; x += 5.4) {
        part(() => ell(x + 0.6, 22.4, 2.2, 2.1, tile), tile[1]);
        dot(x + 0.6, 22.4, tile[3], 3);
      }
      for (const x of [10, 57]) { part(() => ell(x, 6.4, 3, 2.9, tile)); dot(x, 6.4, tile[1], 4); dot(x - 0.3, 6, tile[14], 2); }
    });
  });
  function scene(t, p) {
    draw(shop);
    part(() => {
      for (let i = 0; i < 4; i++) {
        const x = 15 + i * 10;
        scan(x - 3, 30.5, x + 11, 39.5, (lx, ly) => {
          const y = ly - 31;
          if (y < -0.5 || y >= 8.5) return 0;
          const o = Math.sin(p * 2 - i * 1.1 - y * 0.25) * Math.max(0, y) / 6;
          const u = lx - x - o + 0.5;
          if (u < 0 || u >= 8) return 0;
          let v = 0.54 + Math.sin(u * 1.4 + p * 2) * 0.1 - (y > 6.5 ? 0.18 : 0) + (y < 1.5 ? 0.22 : 0);
          v += ((PX + PY) & 1) ? 0.03 : -0.03;
          const du = u - 4, dv = y - 4, d = du * du + dv * dv;
          if (d < 5.6 && (d > 2.6 || d < 0.6)) return tone(cream, 0.72 - dv * 0.05);
          return tone(indigo, v);
        });
      }
    });
    draw(eaves);
    const sw = Math.sin(p) * 1.5;
    line(12, 24, 11 + sw, 32, cream[6]); line(12, 24, 8 + sw, 41, cream[6]);
    for (const [bx, by, c] of [[11, 36, pinkB], [8, 45, blueB]]) {
      part(() => {
        ell(bx + sw, by, 4.3, 5.1, c);
        poly([[bx + sw - 1, by + 6], [bx + sw, by + 4.6], [bx + sw + 1, by + 6]], c[5]);
        ell(bx + sw - 1.6, by - 2, 1, 1.4, C("#ffffff"));
        seg(bx + sw - 3.4, by + 1, bx + sw + 3.4, by + 1.6, 0.35, 0.35, c[13]);
      });
    }
    part(() => rect(58, 39, 2, 22, (x, y, u) => tone(plank, 0.95 - u * 0.5)));
    part(() => {
      const cols = [sweets[0], sweets[1], sweets[2], sweets[3]];
      for (let k = 0; k < 4; k++) {
        const a = p * 2 + k * Math.PI / 2;
        part(() => {
          poly([[58.5, 38], [58.5 + Math.cos(a) * 7.2, 38 + Math.sin(a) * 7.2], [58.5 + Math.cos(a + 1.1) * 5.2, 38 + Math.sin(a + 1.1) * 5.2]], cols[k][4]);
          poly([[58.5, 38], [58.5 + Math.cos(a) * 7.2, 38 + Math.sin(a) * 7.2], [58.5 + Math.cos(a + 0.4) * 4, 38 + Math.sin(a + 0.4) * 4]], cols[k][6]);
        }, cols[k][0]);
      }
      ell(58.5, 38, 1.6, 1.6, cream);
      dot(58.5, 38, plank[8], 2);
    });
  }

  return function(frame = 0) {
    FB.d.fill(0);
    post.length = 0;
    T = FB;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    finish();
    return canvas;
  };
})();
return dagashiya_hi;
},
function(){
const halo_sundog_hi = (() => {
  // 幻日と光の輪
  const S = 72, PAD = 2;
  const D = 164, N = 48, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; }
  function mix(a, b, t) {
    const u = 1 - t;
    const r = (a & 255) * u + (b & 255) * t, g = ((a >> 8) & 255) * u + ((b >> 8) & 255) * t, bl = ((a >> 16) & 255) * u + ((b >> 16) & 255) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function R(s, n = 14) {
    const src = s.split(" ").map(h => C("#" + h)), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let PX = 0, PY = 0;
  function tone(r, v) {
    const k = Math.floor(v * (r.length - 1) + (B4[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(v, m) { return ((v % m) + m) % m; }
  const K = C("#251728");

  function newLayer() { return { d: new Uint32Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  const FB = newLayer();
  let T = FB;
  const pool = [];
  const post = [];
  function grow(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0;
    if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1;
    if (y1 > T.y1) T.y1 = y1;
  }
  function hx(x) { return Math.round((x + PAD + 0.5) * Z); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + PAD + 0.5) * Z)), xb = Math.min(D - 2, Math.ceil((x1 + PAD + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + PAD + 0.5) * Z)), yb = Math.min(D - 2, Math.ceil((y1 + PAD + 0.5) * Z));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5 - PAD;
      for (let x = xa; x <= xb; x++) {
        PX = x; PY = y;
        const c = fn((x + 0.5) / Z - 0.5 - PAD, ly);
        if (c) d[y * D + x] = c;
      }
    }
  }
  // fill は 単色(数値) / 濃淡の列 / 関数 のいずれか
  function rect(x, y, w, h, f) {
    const ax = x - 0.5, ay = y - 0.5, bx = ax + w, by = ay + h;
    scan(ax, ay, bx, by, (lx, ly) => {
      if (lx < ax || lx >= bx || ly < ay || ly >= by) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - ax) / w, (ly - ay) / h);
      return tone(f, 0.92 - 0.45 * (lx - ax) / w - 0.4 * (ly - ay) / h);
    });
  }
  function ell(cx, cy, rx, ry, f) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, nx, ny, Math.sqrt(1 - q));
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * 0.82 + 0.17);
    });
  }
  function poly(p, f) {
    let a = 999, b = 999, e = -999, g = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    scan(a, b, e, g, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - a) / (e - a || 1), (ly - b) / (g - b || 1));
      return tone(f, 0.92 - 0.45 * (lx - a) / (e - a || 1) - 0.4 * (ly - b) / (g - b || 1));
    });
  }
  // 太さの変わる棒。関数には (lx, ly, t:線上の位置, s:断面の位置-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, f) {
    const Rm = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof f === "number") return f;
      let s = Math.sqrt(d2) / r;
      if ((lx - x0) * -dy + (ly - y0) * dx < 0) s = -s;
      if (typeof f === "function") return f(lx, ly, t, s);
      const nx = -dy / len * s, ny = dx / len * s;
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - s * s)) * 0.82 + 0.17);
    });
  }
  function block(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) { T.d[y * D + x] = c; grow(x, y, x, y); }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    let x = hx(x0), y = hx(y0);
    const ex = hx(x1), ey = hx(y1);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      block(x - (w >> 1), y - (w >> 1), c, w);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  function dot(x, y, c, w = 2) { block(hx(x) - (w >> 1), hx(y) - (w >> 1), c, w); }
  // 層を重ねる。ol があれば下の絵との境目に輪郭を引く
  function comp(L, ox, oy, ol) {
    if (L.x1 < 0) return;
    const s = L.d, d = T.d;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(D - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(D - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx, c = s[j];
        if (c) d[i] = c;
        else if (ol && d[i] && (s[j - 1] || s[j + 1] || s[j - D] || s[j + D])) d[i] = ol;
      }
    }
  }
  function layer(fn) {
    const prev = T, L = newLayer();
    T = L; fn(); T = prev;
    return L;
  }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function part(fn, ol = K) {
    const prev = T, L = pool.pop() || newLayer();
    T = L; fn(); T = prev;
    comp(L, 0, 0, ol);
    clearLayer(L);
    pool.push(L);
  }
  function draw(L, dx = 0, dy = 0, ol = K) { comp(L, Math.round(dx * Z), Math.round(dy * Z), ol); }
  function rot(L, a, cx, cy, dx = 0, dy = 0, ol = K) {
    part(() => {
      const ca = Math.cos(a), sa = Math.sin(a), ox = (cx + PAD + 0.5) * Z, oy = (cy + PAD + 0.5) * Z;
      const tx = Math.round(dx * Z), ty = Math.round(dy * Z);
      let x0 = D, y0 = D, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const px = (k & 1 ? L.x1 + 1 : L.x0) - ox, py = (k & 2 ? L.y1 + 1 : L.y0) - oy;
        const qx = ox + tx + px * ca - py * sa, qy = oy + ty + px * sa + py * ca;
        x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
      }
      x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
      x1 = Math.min(D - 2, Math.ceil(x1)); y1 = Math.min(D - 2, Math.ceil(y1));
      grow(x0, y0, x1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const qx = x + 0.5 - ox - tx, qy = y + 0.5 - oy - ty;
          const sx = Math.floor(ox + qx * ca + qy * sa), sy = Math.floor(oy - qx * sa + qy * ca);
          if (sx >= 0 && sy >= 0 && sx < D && sy < D && L.d[sy * D + sx]) T.d[y * D + x] = L.d[sy * D + sx];
        }
      }
    }, ol);
  }
  // 輪郭の付かない光や粒
  function fx(x, y, c, w = 2) { post.push([hx(x) - (w >> 1), hx(y) - (w >> 1), c, w]); }
  function spark(x, y, r, c, c2 = C("#ffffff")) {
    const px = hx(x), py = hx(y), n = Math.round(r * Z);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? c2 : c;
      post.push([px - k, py, col, 1], [px + k, py, col, 1], [px, py - k, col, 1], [px, py + k, col, 1]);
    }
    post.push([px - 1, py - 1, c2, 3]);
  }
  function ink(c) { return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.2)) >>> 0; }
  function finish() {
    const s = FB.d;
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = s[i];
        if (c) { out[i] = c; continue; }
        const n = s[i - D] || s[i - 1] || s[i + 1] || s[i + D];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const sky = R("5c98d8 6fa8e0 8ac0ec a8d6f4 c8e8fa e8f4fa fdfaf0", 32);
  const bow = ["#f0707a", "#ffab58", "#ffe766", "#8ee8a0", "#62b8f4", "#a898ec"].map(c => C(c));
  const sun = R("f0a028 ffc83c ffe668 fff6b0 ffffff", 16);
  const dog = R("f08838 ffbc48 ffea80 fff8c8 ffffff", 14);
  const base = layer(() => {
    ell(34, 34, 29, 29, (x, y) => {
      let v = (y - 6) / 54;
      const c = vn(x * 0.09, y * 0.3) * 0.65 + vn(x * 0.22, y * 0.65) * 0.35;
      if (c > 0.54) v += (c - 0.54) * 1.1;
      v += Math.max(0, 1 - Math.hypot(x - 34, y - 34) / 17) * 0.24;
      return tone(sky, v);
    });
  });
  function scene(t, p) {
    const pulse = 0.5 + 0.5 * Math.sin(p * 2);
    draw(base, 0, 0, 0);
    scan(6, 33, 62, 35, (x, y) => {
      const d = Math.abs(y - 34), e = Math.abs(x - 34);
      if (e <= 4 || d > 0.9) return 0;
      if (d > 0.35 && ((PX + PY) & 1)) return 0;
      return wrap(x + t / 3, 4) < 1 ? C("#ffffff") : C("#e8f6ff");
    });
    scan(9, 9, 59, 59, (x, y) => {
      const r = Math.hypot(x - 34, y - 34), w = pulse * 0.6, d = r - 17;
      if (d < -0.8 - w || d > 5.6 + w) return 0;
      const b = B4[(PY & 3) * 4 + (PX & 3)] / 16;
      if (d < -0.2) return b < (d + 0.8 + w) / (0.6 + w) * 0.8 ? bow[0] : 0;
      if (d > 4.8) return b < 1 - (d - 4.8) / (0.8 + w) ? bow[5] : 0;
      const k = clamp(Math.floor(d / 0.85 + b * 0.7 - 0.35), 0, 5);
      const tw = Math.sin(Math.atan2(y - 34, x - 34) * 3 - p * 2);
      return tw > 0.86 && b > 0.5 ? C("#ffffff") : bow[k];
    });
    const sr = 7 + pulse;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + p / 8, c = Math.cos(a), s = Math.sin(a);
      const len = (k % 2 ? 11 : 13) + pulse * 2;
      seg(34 + c * sr, 34 + s * sr, 34 + c * len, 34 + s * len, 1.2, 0.25, (x, y, q) => sun[q < 0.4 ? 13 : 10]);
    }
    ell(34, 34, sr + 2.6, sr + 2.6, (x, y, nx, ny) => {
      const d = nx * nx + ny * ny;
      if (d > 0.72 && ((PX + PY) & 1)) return 0;
      return sun[d > 0.72 ? 12 : 10];
    });
    part(() => ell(34, 34, sr, sr, (x, y, nx, ny, nz) => tone(sun, (-0.3 * nx - 0.4 * ny + 0.86 * nz) * 0.85 + 0.12 + (vn(x * 0.8 + p, y * 0.8) - 0.5) * 0.16)), C("#e8982c"));
    for (const s of [-1, 1]) {
      const x = 34 + s * 20, q = 0.5 + 0.5 * Math.sin(p * 2 + s * 1.3);
      seg(x, 34, x + s * (8 + q * 2), 34, 2, 0.25, C("#ffffff"));
      part(() => ell(x, 34, 4 + q * 0.8, 4.4 + q, (lx, ly, nx, ny, nz) => tone(dog, nz * 0.85 + 0.1 - nx * s * 0.3)), C("#e8784c"));
      spark(x, 34, q > 0.6 ? 6 : 4, C("#fffbe0"));
    }
    [[20, 14], [46, 11], [55, 24], [14, 26], [23, 54], [48, 52], [34, 59], [12, 43], [56, 45], [34, 9], [42, 24], [26, 45]].forEach((c, i) => {
      const k = (t + i * 7) % 24;
      if (k < 10) spark(c[0], c[1], k < 3 || k > 6 ? 0.9 : 2, C("#ffffff"));
      else { fx(c[0], c[1], C("#dff2ff"), 2); fx(c[0] + 2.4, c[1] + 1.8, C("#ffffff"), 1); }
    });
  }

  return function(frame = 0) {
    FB.d.fill(0);
    post.length = 0;
    T = FB;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    finish();
    return canvas;
  };
})();
return halo_sundog_hi;
},
function(){
const dugong_hi = (() => {
  // ジュゴン
  const S = 72, PAD = 2;
  const D = 164, N = 48, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; }
  function mix(a, b, t) {
    const u = 1 - t;
    const r = (a & 255) * u + (b & 255) * t, g = ((a >> 8) & 255) * u + ((b >> 8) & 255) * t, bl = ((a >> 16) & 255) * u + ((b >> 16) & 255) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function R(s, n = 14) {
    const src = s.split(" ").map(h => C("#" + h)), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let PX = 0, PY = 0;
  function tone(r, v) {
    const k = Math.floor(v * (r.length - 1) + (B4[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(v, m) { return ((v % m) + m) % m; }
  const K = C("#251728");

  function newLayer() { return { d: new Uint32Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  const FB = newLayer();
  let T = FB;
  const pool = [];
  const post = [];
  function grow(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0;
    if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1;
    if (y1 > T.y1) T.y1 = y1;
  }
  function hx(x) { return Math.round((x + PAD + 0.5) * Z); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + PAD + 0.5) * Z)), xb = Math.min(D - 2, Math.ceil((x1 + PAD + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + PAD + 0.5) * Z)), yb = Math.min(D - 2, Math.ceil((y1 + PAD + 0.5) * Z));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5 - PAD;
      for (let x = xa; x <= xb; x++) {
        PX = x; PY = y;
        const c = fn((x + 0.5) / Z - 0.5 - PAD, ly);
        if (c) d[y * D + x] = c;
      }
    }
  }
  // fill は 単色(数値) / 濃淡の列 / 関数 のいずれか
  function rect(x, y, w, h, f) {
    const ax = x - 0.5, ay = y - 0.5, bx = ax + w, by = ay + h;
    scan(ax, ay, bx, by, (lx, ly) => {
      if (lx < ax || lx >= bx || ly < ay || ly >= by) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - ax) / w, (ly - ay) / h);
      return tone(f, 0.92 - 0.45 * (lx - ax) / w - 0.4 * (ly - ay) / h);
    });
  }
  function ell(cx, cy, rx, ry, f) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, nx, ny, Math.sqrt(1 - q));
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * 0.82 + 0.17);
    });
  }
  function poly(p, f) {
    let a = 999, b = 999, e = -999, g = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    scan(a, b, e, g, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - a) / (e - a || 1), (ly - b) / (g - b || 1));
      return tone(f, 0.92 - 0.45 * (lx - a) / (e - a || 1) - 0.4 * (ly - b) / (g - b || 1));
    });
  }
  // 太さの変わる棒。関数には (lx, ly, t:線上の位置, s:断面の位置-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, f) {
    const Rm = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof f === "number") return f;
      let s = Math.sqrt(d2) / r;
      if ((lx - x0) * -dy + (ly - y0) * dx < 0) s = -s;
      if (typeof f === "function") return f(lx, ly, t, s);
      const nx = -dy / len * s, ny = dx / len * s;
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - s * s)) * 0.82 + 0.17);
    });
  }
  function block(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) { T.d[y * D + x] = c; grow(x, y, x, y); }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    let x = hx(x0), y = hx(y0);
    const ex = hx(x1), ey = hx(y1);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      block(x - (w >> 1), y - (w >> 1), c, w);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  function dot(x, y, c, w = 2) { block(hx(x) - (w >> 1), hx(y) - (w >> 1), c, w); }
  // 層を重ねる。ol があれば下の絵との境目に輪郭を引く
  function comp(L, ox, oy, ol) {
    if (L.x1 < 0) return;
    const s = L.d, d = T.d;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(D - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(D - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx, c = s[j];
        if (c) d[i] = c;
        else if (ol && d[i] && (s[j - 1] || s[j + 1] || s[j - D] || s[j + D])) d[i] = ol;
      }
    }
  }
  function layer(fn) {
    const prev = T, L = newLayer();
    T = L; fn(); T = prev;
    return L;
  }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function part(fn, ol = K) {
    const prev = T, L = pool.pop() || newLayer();
    T = L; fn(); T = prev;
    comp(L, 0, 0, ol);
    clearLayer(L);
    pool.push(L);
  }
  function draw(L, dx = 0, dy = 0, ol = K) { comp(L, Math.round(dx * Z), Math.round(dy * Z), ol); }
  function rot(L, a, cx, cy, dx = 0, dy = 0, ol = K) {
    part(() => {
      const ca = Math.cos(a), sa = Math.sin(a), ox = (cx + PAD + 0.5) * Z, oy = (cy + PAD + 0.5) * Z;
      const tx = Math.round(dx * Z), ty = Math.round(dy * Z);
      let x0 = D, y0 = D, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const px = (k & 1 ? L.x1 + 1 : L.x0) - ox, py = (k & 2 ? L.y1 + 1 : L.y0) - oy;
        const qx = ox + tx + px * ca - py * sa, qy = oy + ty + px * sa + py * ca;
        x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
      }
      x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
      x1 = Math.min(D - 2, Math.ceil(x1)); y1 = Math.min(D - 2, Math.ceil(y1));
      grow(x0, y0, x1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const qx = x + 0.5 - ox - tx, qy = y + 0.5 - oy - ty;
          const sx = Math.floor(ox + qx * ca + qy * sa), sy = Math.floor(oy - qx * sa + qy * ca);
          if (sx >= 0 && sy >= 0 && sx < D && sy < D && L.d[sy * D + sx]) T.d[y * D + x] = L.d[sy * D + sx];
        }
      }
    }, ol);
  }
  // 輪郭の付かない光や粒
  function fx(x, y, c, w = 2) { post.push([hx(x) - (w >> 1), hx(y) - (w >> 1), c, w]); }
  function spark(x, y, r, c, c2 = C("#ffffff")) {
    const px = hx(x), py = hx(y), n = Math.round(r * Z);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? c2 : c;
      post.push([px - k, py, col, 1], [px + k, py, col, 1], [px, py - k, col, 1], [px, py + k, col, 1]);
    }
    post.push([px - 1, py - 1, c2, 3]);
  }
  function ink(c) { return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.2)) >>> 0; }
  function finish() {
    const s = FB.d;
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = s[i];
        if (c) { out[i] = c; continue; }
        const n = s[i - D] || s[i - 1] || s[i + 1] || s[i + D];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const skin = R("3c3e58 5c6078 7b8098 9ca2b6 bcc2d2 d8dce8 eef0f8", 24);
  const belly = R("9c8c9c b4aab8 d8ccd4 eee4ea", 10);
  const muzzle = R("5c6078 7b8098 9ca2b6 bcc2d2 dcdde8 f8f6fa", 18);
  const sandR = R("8a6438 a8804c c8a464 e8cc88 fae4aa", 14);
  const weedA = R("12482c 1f6c3c 2f8a4c 56bc6c a8ec88", 12);
  const weedB = R("20602c 2f8a3c 46a850 94dc68 d8fc98", 12);
  const hide = (x, y, v) => tone(skin, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.14 + (h2(PX, PY) > 0.96 ? -0.1 : 0));
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.2;
  const sandBed = layer(() => {
    part(() => {
      ell(14, 59, 11, 3.5, (x, y, nx, ny) => tone(sandR, 0.62 - nx * 0.2 - ny * 0.3 + (h2(PX, PY) - 0.5) * 0.3));
      for (const [x, y] of [[7, 60], [19, 60.4], [23, 59]]) ell(x, y, 1.1, 0.8, skin);
    });
  });
  const trunk = layer(() => {
    part(() => {
      ell(33, 31, 19, 14, (x, y, nx, ny, nz) => {
        if (ny > 0.55 && nx < 0.5) return tone(belly, 0.95 - (ny - 0.55) * 1.6 - nx * 0.2);
        return hide(x, y, lit(nx, ny, nz));
      });
      for (let k = 0; k < 3; k++) line(36 + k * 4, 40 - k, 38 + k * 4, 42 - k * 1.4, skin[5]);
      line(31, 19.5, 37, 19, skin[23], 2); dot(29, 20.6, skin[23]);
    });
    part(() => ell(19, 31, 12, 11.5, (x, y, nx, ny, nz) => hide(x, y, lit(nx, ny, nz))), skin[2]);
  });
  function scene(t, p) {
    const tail = Math.sin(p) * 4, bob = Math.sin(p);
    const chew = Math.floor(t / 4) % 2;
    draw(sandBed);
    part(() => {
      seg(45, 32 + bob, 55, 30 + bob + tail * 0.5, 7, 3, (x, y, q, s) => hide(x, y, 0.55 - s * 0.34 - q * 0.08));
    });
    part(() => {
      const y = 30 + bob + tail;
      poly([[53, y - 2], [57, y - 6], [63, y - 13], [61, y - 5], [59, y], [61, y + 5], [63, y + 12], [57, y + 6], [53, y + 2]], (x, yy) => {
        const d = yy - y;
        return hide(x, yy, 0.52 - d * 0.024 + (Math.abs(Math.sin(Math.atan2(d, x - 50) * 11)) < 0.25 ? -0.12 : 0));
      });
      line(57, y - 6, 62.4, y - 12, skin[21]);
    });
    draw(trunk, 0, bob);
    part(() => {
      ell(12, 39 + bob, 8.5, 6.5, (x, y, nx, ny, nz) => tone(muzzle, lit(nx, ny, nz) + 0.06 + (vn(x * 1.2, y * 1.2) - 0.5) * 0.12));
      for (const d of [[8, 40], [11, 41], [14, 40], [9, 37], [13, 37], [6.4, 38.4], [11, 38.6], [15.4, 38]]) {
        dot(d[0], d[1] + bob, skin[6], 2);
        line(d[0], d[1] + bob, d[0] - 1, d[1] + 1 + bob, muzzle[17]);
      }
      ell(8, 35.2 + bob, 1.1, 0.8, skin[0]); ell(12, 34.2 + bob, 1.1, 0.8, skin[0]);
      ell(11, 43.6 + bob, 3.4, 0.8 + chew * 0.7, C("#6a3450"));
    });
    const blinkNow = t > 40 && t < 44;
    if (blinkNow) line(17.4, 28.4 + bob, 21.6, 28.4 + bob, C("#1c1428"), 2);
    else {
      ell(19.5, 28 + bob, 2.3, 2.5, C("#1c1428"));
      ell(19, 27.2 + bob, 0.9, 0.9, C("#ffffff")); dot(20.4, 29.2 + bob, C("#8884b0"), 1);
      line(17.4, 24.8 + bob, 21, 24.4 + bob, skin[6]);
    }
    ell(22.5, 33.5 + bob, 2.6, 1.6, (x, y, nx, ny) => (nx * nx + ny * ny > 0.5 && ((PX + PY) & 1) ? 0 : C("#f0a0a8")));
    const fl = Math.sin(p * 2) * 2;
    part(() => {
      seg(27, 39 + bob, 31 + fl, 49 + bob, 3.6, 2.8, (x, y, q, s) => hide(x, y, 0.5 + s * 0.3 - q * 0.1));
      line(28, 38.4 + bob, 33.6 + fl, 47 + bob, skin[18]);
      for (let k = -1; k <= 1; k++) line(30.6 + fl + k * 1.4, 49.4 + bob, 30.9 + fl + k * 1.6, 51.4 + bob, skin[4]);
    });
    [[6, 14, 0], [10, 20, 1.4], [15, 13, 2.6], [20, 17, 3.9], [24, 10, 5]].forEach((g, i) => {
      part(() => {
        const n = g[1], r = i % 2 ? weedA : weedB;
        const at = k => g[0] + Math.sin(p * 2 + g[2] - k / n * 3) * k / n * 2.4;
        for (let k = 0; k < n; k++) {
          const u = k / n;
          seg(at(k), 58 - k, at(k + 1), 57 - k, 1.4 - u * 0.5, 1.4 - (u + 1 / n) * 0.5, (x, y, q, s) => tone(r, 0.5 - s * 0.36 + u * 0.3));
        }
        for (let k = 0; k < n; k++) dot(at(k + 0.5), 57.5 - k, r[2], 1);
      }, weedA[0]);
    });
    part(() => {
      seg(8, 45 + bob, 5 + chew, 50 + bob, 1.2, 0.7, weedB);
      seg(12, 45 + bob, 14 - chew, 49 + bob, 1.2, 0.5, weedA);
      seg(10, 44.4 + bob, 9.4 - chew, 52 + bob, 0.9, 0.4, weedB);
    }, weedA[0]);
    [[8, 30, 0], [13, 22, 17], [44, 18, 31], [52, 50, 9], [38, 54, 25]].forEach((b, i) => {
      const k = (t + b[2]) % N;
      const y = b[1] - k * 16 / N, x = b[0] + Math.sin(k * Math.PI * 4 / N);
      if (y < 4) return;
      const r = i % 2 ? 1.2 : 2;
      for (let a = 0; a < 20; a++) {
        const q = a * Math.PI / 10;
        fx(x + Math.cos(q) * r, y + Math.sin(q) * r, C(a > 9 && a < 16 ? "#e8fbff" : "#6cc0ec"), 1);
      }
      fx(x - r * 0.35, y - r * 0.35, C("#ffffff"), 2);
    });
  }

  return function(frame = 0) {
    FB.d.fill(0);
    post.length = 0;
    T = FB;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    finish();
    return canvas;
  };
})();
return dugong_hi;
},
function(){
const mango_sticky_rice_hi = (() => {
  // マンゴーともち米の甘味
  const S = 72, PAD = 2;
  const D = 164, N = 48, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; }
  function mix(a, b, t) {
    const u = 1 - t;
    const r = (a & 255) * u + (b & 255) * t, g = ((a >> 8) & 255) * u + ((b >> 8) & 255) * t, bl = ((a >> 16) & 255) * u + ((b >> 16) & 255) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function R(s, n = 14) {
    const src = s.split(" ").map(h => C("#" + h)), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let PX = 0, PY = 0;
  function tone(r, v) {
    const k = Math.floor(v * (r.length - 1) + (B4[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(v, m) { return ((v % m) + m) % m; }
  const K = C("#251728");

  function newLayer() { return { d: new Uint32Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  const FB = newLayer();
  let T = FB;
  const pool = [];
  const post = [];
  function grow(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0;
    if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1;
    if (y1 > T.y1) T.y1 = y1;
  }
  function hx(x) { return Math.round((x + PAD + 0.5) * Z); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + PAD + 0.5) * Z)), xb = Math.min(D - 2, Math.ceil((x1 + PAD + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + PAD + 0.5) * Z)), yb = Math.min(D - 2, Math.ceil((y1 + PAD + 0.5) * Z));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5 - PAD;
      for (let x = xa; x <= xb; x++) {
        PX = x; PY = y;
        const c = fn((x + 0.5) / Z - 0.5 - PAD, ly);
        if (c) d[y * D + x] = c;
      }
    }
  }
  // fill は 単色(数値) / 濃淡の列 / 関数 のいずれか
  function rect(x, y, w, h, f) {
    const ax = x - 0.5, ay = y - 0.5, bx = ax + w, by = ay + h;
    scan(ax, ay, bx, by, (lx, ly) => {
      if (lx < ax || lx >= bx || ly < ay || ly >= by) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - ax) / w, (ly - ay) / h);
      return tone(f, 0.92 - 0.45 * (lx - ax) / w - 0.4 * (ly - ay) / h);
    });
  }
  function ell(cx, cy, rx, ry, f) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, nx, ny, Math.sqrt(1 - q));
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * 0.82 + 0.17);
    });
  }
  function poly(p, f) {
    let a = 999, b = 999, e = -999, g = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    scan(a, b, e, g, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - a) / (e - a || 1), (ly - b) / (g - b || 1));
      return tone(f, 0.92 - 0.45 * (lx - a) / (e - a || 1) - 0.4 * (ly - b) / (g - b || 1));
    });
  }
  // 太さの変わる棒。関数には (lx, ly, t:線上の位置, s:断面の位置-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, f) {
    const Rm = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof f === "number") return f;
      let s = Math.sqrt(d2) / r;
      if ((lx - x0) * -dy + (ly - y0) * dx < 0) s = -s;
      if (typeof f === "function") return f(lx, ly, t, s);
      const nx = -dy / len * s, ny = dx / len * s;
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - s * s)) * 0.82 + 0.17);
    });
  }
  function block(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) { T.d[y * D + x] = c; grow(x, y, x, y); }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    let x = hx(x0), y = hx(y0);
    const ex = hx(x1), ey = hx(y1);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      block(x - (w >> 1), y - (w >> 1), c, w);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  function dot(x, y, c, w = 2) { block(hx(x) - (w >> 1), hx(y) - (w >> 1), c, w); }
  // 層を重ねる。ol があれば下の絵との境目に輪郭を引く
  function comp(L, ox, oy, ol) {
    if (L.x1 < 0) return;
    const s = L.d, d = T.d;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(D - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(D - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx, c = s[j];
        if (c) d[i] = c;
        else if (ol && d[i] && (s[j - 1] || s[j + 1] || s[j - D] || s[j + D])) d[i] = ol;
      }
    }
  }
  function layer(fn) {
    const prev = T, L = newLayer();
    T = L; fn(); T = prev;
    return L;
  }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function part(fn, ol = K) {
    const prev = T, L = pool.pop() || newLayer();
    T = L; fn(); T = prev;
    comp(L, 0, 0, ol);
    clearLayer(L);
    pool.push(L);
  }
  function draw(L, dx = 0, dy = 0, ol = K) { comp(L, Math.round(dx * Z), Math.round(dy * Z), ol); }
  function rot(L, a, cx, cy, dx = 0, dy = 0, ol = K) {
    part(() => {
      const ca = Math.cos(a), sa = Math.sin(a), ox = (cx + PAD + 0.5) * Z, oy = (cy + PAD + 0.5) * Z;
      const tx = Math.round(dx * Z), ty = Math.round(dy * Z);
      let x0 = D, y0 = D, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const px = (k & 1 ? L.x1 + 1 : L.x0) - ox, py = (k & 2 ? L.y1 + 1 : L.y0) - oy;
        const qx = ox + tx + px * ca - py * sa, qy = oy + ty + px * sa + py * ca;
        x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
      }
      x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
      x1 = Math.min(D - 2, Math.ceil(x1)); y1 = Math.min(D - 2, Math.ceil(y1));
      grow(x0, y0, x1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const qx = x + 0.5 - ox - tx, qy = y + 0.5 - oy - ty;
          const sx = Math.floor(ox + qx * ca + qy * sa), sy = Math.floor(oy - qx * sa + qy * ca);
          if (sx >= 0 && sy >= 0 && sx < D && sy < D && L.d[sy * D + sx]) T.d[y * D + x] = L.d[sy * D + sx];
        }
      }
    }, ol);
  }
  // 輪郭の付かない光や粒
  function fx(x, y, c, w = 2) { post.push([hx(x) - (w >> 1), hx(y) - (w >> 1), c, w]); }
  function spark(x, y, r, c, c2 = C("#ffffff")) {
    const px = hx(x), py = hx(y), n = Math.round(r * Z);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? c2 : c;
      post.push([px - k, py, col, 1], [px + k, py, col, 1], [px, py - k, col, 1], [px, py + k, col, 1]);
    }
    post.push([px - 1, py - 1, c2, 3]);
  }
  function ink(c) { return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.2)) >>> 0; }
  function finish() {
    const s = FB.d;
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = s[i];
        if (c) { out[i] = c; continue; }
        const n = s[i - D] || s[i - 1] || s[i + 1] || s[i + D];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const rim = R("24487c 3a6ca8 4f8cc8 74b0e0 a8d4f0 e0f4ff", 18);
  const china = R("9ca8c4 b8c4dc e4e8f4 f8f8fc ffffff", 14);
  const banana = R("1a5028 2c7a3c 46984a 62b44c 94d868", 16);
  const rice = R("a8a4b8 c8c2d0 e8e4ea f8f6f4 ffffff", 14);
  const mango = R("a85408 d87a10 f4a018 ffc42c ffe05c fff6a8 fffdd8", 24);
  const sauce = R("d8b878 eed8a0 fff0c8 fff7dc ffffff", 12);
  const leaf = R("1c5c30 2c7a3c 46a848 74d058 b0ee80 e0ffb8", 16);
  const base = layer(() => {
    part(() => {
      ell(34, 51, 30, 12, (x, y, nx, ny, nz) => tone(rim, 0.55 - nx * 0.28 - ny * 0.3 + (vn(x * 0.5, y * 0.5) - 0.5) * 0.14));
      ell(34, 49, 27, 10, (x, y, nx, ny) => {
        const d = nx * nx + ny * ny;
        if (d > 0.72) return tone(china, ny < 0 ? 0.2 - nx * 0.1 : 0.98);
        return tone(china, 0.68 + ny * 0.22 + nx * 0.06);
      });
      for (let a = 0.25; a < 6.28; a += 0.314) dot(34 + Math.cos(a) * 28.6, 49.8 + Math.sin(a) * 11, rim[15], 2);
    });
    part(() => {
      poly([[9, 50], [20, 38], [40, 43], [46, 53], [24, 57]], (x, y) => {
        const mid = 45.5 + (x - 27) * 0.2;
        const vein = wrap(x * 0.8 + Math.abs(y - mid) * 0.9, 3.4) < 0.5;
        return tone(banana, (y < mid ? 0.72 : 0.46) - (x - 27) * 0.006 + (vein ? -0.2 : 0));
      });
      line(10, 49.6, 45, 52.6, banana[14], 2);
    });
    part(() => {
      ell(46, 44, 14, 11, (x, y, nx, ny, nz) => tone(rice, (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.7 + 0.25));
      for (let i = 0; i < 90; i++) {
        const x = 33 + h2(i, 1) * 26, y = 35 + h2(i, 2) * 18;
        const nx = (x - 46) / 12.4, ny = (y - 44) / 9.4;
        if (nx * nx + ny * ny >= 1) continue;
        const a = h2(i, 3) * 3.14, c = Math.cos(a) * 0.9, s = Math.sin(a) * 0.55;
        part(() => seg(x - c, y - s, x + c, y + s, 0.75, 0.75, rice[clamp(Math.round(11 - nx * 2 - ny * 3), 6, 13)]), rice[3]);
        dot(x - 0.3, y - 0.3, rice[13], 1);
      }
    });
  });
  const slices = layer(() => {
    [[13, 43], [19, 45], [25, 46], [31, 47]].forEach(m => {
      part(() => {
        const x = m[0], y = m[1];
        poly([[x - 4, y - 7], [x + 1, y - 10], [x + 6, y - 6], [x + 8, y + 3], [x + 5, y + 9], [x + 1, y + 8], [x - 3, y]], (xx, yy) => {
          const d = (xx - x) - (yy - y) * 0.35;
          const fiber = Math.sin((yy - y) * 0.7 - (xx - x) * 2.6 + vn(xx * 0.6, yy * 0.4) * 3);
          return tone(mango, 0.72 - d * 0.085 + (fiber > 0.75 ? 0.09 : 0) - (yy - y > 6 ? 0.16 : 0));
        });
        line(x - 1, y - 6, x + 2, y + 4, mango[21], 2);
        line(x - 3, y - 7, x + 1, y - 9, mango[23]);
        dot(x - 1.4, y - 7, C("#ffffff"), 2);
      }, mango[0]);
    });
  });
  const pitcher = layer(() => {
    part(() => {
      seg(39, 11, 45, 13, 1.7, 1.7, china);
      seg(44.6, 12.6, 39, 18, 1.5, 1.4, china);
      poly([[23, 9], [39, 9], [36, 20], [28, 20]], (x, y) => tone(china, 1.08 - (x - 23) / 20 - (y - 9) * 0.012));
      ell(32, 20, 4.4, 1.2, china[3]);
      ell(31, 9, 8.2, 2.5, china[13]);
      ell(31, 9, 7, 1.7, sauce);
      poly([[24, 8], [20, 11], [25, 13]], china[10]);
      rect(26, 13, 11, 2, (x, y, u, v) => tone(rim, 0.6 - u * 0.4 + (wrap(x, 2) < 0.7 ? 0.25 : 0)));
      line(25.5, 11, 29, 18.6, C("#ffffff"), 2);
    }, C("#5c6488"));
  });
  function scene(t, p) {
    draw(base);
    const flow = (t % 24) / 24;
    part(() => {
      ell(45, 36, 9, 4, sauce);
      seg(39, 36, 38, 42 + flow * 3, 2, 1.5, sauce);
      seg(48, 37, 49, 45 + Math.sin(p) * 2, 1.8, 1.3, sauce);
      seg(53, 38, 56, 43, 1.8, 1, sauce);
      line(41, 34, 46, 34, C("#ffffff"), 2); dot(38, 37, C("#ffffff")); dot(47.6, 40 + Math.sin(p), C("#ffffff"));
    }, sauce[0]);
    draw(slices, 0, 0, C("#a85408"));
    for (const c of [[42, 36], [50, 35], [46, 38], [53, 40], [40, 39], [48, 34]]) { ell(c[0], c[1], 0.9, 0.6, C("#8a5a20")); dot(c[0] - 0.3, c[1] - 0.3, C("#d8a850"), 1); }
    const sw = Math.sin(p) * 2;
    part(() => {
      seg(54, 37, 56 + sw, 27, 0.7, 0.7, leaf[2]);
      for (const [cx, cy, rx, ry, dir] of [[52, 27, 5, 2.8, 1], [60, 30, 4, 2.4, -1]]) {
        part(() => {
          ell(cx + sw, cy, rx, ry, (x, y, nx, ny) => tone(leaf, 0.56 - nx * 0.2 - ny * 0.34 + (wrap(x * 0.8 + Math.abs(y - cy) * dir, 1.8) < 0.35 ? 0.14 : 0)));
          line(cx + sw - rx + 1, cy + 0.6 * dir, cx + sw + rx - 1, cy - 0.6 * dir, leaf[14]);
        }, leaf[0]);
      }
    });
    rot(pitcher, -0.55 + Math.sin(p) * 0.06, 34, 14, 0, 0, C("#5c6488"));
    for (let y = 17; y <= 34; y += 0.5) {
      const w = wrap(y + 48 - t * 2, 8) < 2 ? 0.8 : 0;
      const x = 27 + Math.sin(y * 0.3 - p * 2) * 0.8 + (y - 17) * 0.55;
      seg(x + 0.5, y, x + 0.8, y + 0.5, 1.15 + w * 0.5, 1.15 + w * 0.5, sauce[9]);
      dot(x - 0.7, y, sauce[0], 1); dot(x + 1.9 + w, y, sauce[0], 1);
      dot(x + 0.1, y, C("#ffffff"), 2);
    }
    if (t % 12 < 6) { fx(33, 33, C("#ffffff"), 3); fx(48, 31, sauce[10], 3); fx(31, 35.4, sauce[11]); }
    if (t % 24 < 6) spark(17, 37, 2.2, C("#fffbd0"));
  }

  return function(frame = 0) {
    FB.d.fill(0);
    post.length = 0;
    T = FB;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    finish();
    return canvas;
  };
})();
return mango_sticky_rice_hi;
},
function(){
const rakugo_teller_hi = (() => {
  // 落語家
  const S = 72, PAD = 2;
  const D = 164, N = 48, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; }
  function mix(a, b, t) {
    const u = 1 - t;
    const r = (a & 255) * u + (b & 255) * t, g = ((a >> 8) & 255) * u + ((b >> 8) & 255) * t, bl = ((a >> 16) & 255) * u + ((b >> 16) & 255) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function R(s, n = 14) {
    const src = s.split(" ").map(h => C("#" + h)), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let PX = 0, PY = 0;
  function tone(r, v) {
    const k = Math.floor(v * (r.length - 1) + (B4[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(v, m) { return ((v % m) + m) % m; }
  const K = C("#251728");

  function newLayer() { return { d: new Uint32Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  const FB = newLayer();
  let T = FB;
  const pool = [];
  const post = [];
  function grow(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0;
    if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1;
    if (y1 > T.y1) T.y1 = y1;
  }
  function hx(x) { return Math.round((x + PAD + 0.5) * Z); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + PAD + 0.5) * Z)), xb = Math.min(D - 2, Math.ceil((x1 + PAD + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + PAD + 0.5) * Z)), yb = Math.min(D - 2, Math.ceil((y1 + PAD + 0.5) * Z));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5 - PAD;
      for (let x = xa; x <= xb; x++) {
        PX = x; PY = y;
        const c = fn((x + 0.5) / Z - 0.5 - PAD, ly);
        if (c) d[y * D + x] = c;
      }
    }
  }
  // fill は 単色(数値) / 濃淡の列 / 関数 のいずれか
  function rect(x, y, w, h, f) {
    const ax = x - 0.5, ay = y - 0.5, bx = ax + w, by = ay + h;
    scan(ax, ay, bx, by, (lx, ly) => {
      if (lx < ax || lx >= bx || ly < ay || ly >= by) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - ax) / w, (ly - ay) / h);
      return tone(f, 0.92 - 0.45 * (lx - ax) / w - 0.4 * (ly - ay) / h);
    });
  }
  function ell(cx, cy, rx, ry, f) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, nx, ny, Math.sqrt(1 - q));
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * 0.82 + 0.17);
    });
  }
  function poly(p, f) {
    let a = 999, b = 999, e = -999, g = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    scan(a, b, e, g, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - a) / (e - a || 1), (ly - b) / (g - b || 1));
      return tone(f, 0.92 - 0.45 * (lx - a) / (e - a || 1) - 0.4 * (ly - b) / (g - b || 1));
    });
  }
  // 太さの変わる棒。関数には (lx, ly, t:線上の位置, s:断面の位置-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, f) {
    const Rm = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof f === "number") return f;
      let s = Math.sqrt(d2) / r;
      if ((lx - x0) * -dy + (ly - y0) * dx < 0) s = -s;
      if (typeof f === "function") return f(lx, ly, t, s);
      const nx = -dy / len * s, ny = dx / len * s;
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - s * s)) * 0.82 + 0.17);
    });
  }
  function block(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) { T.d[y * D + x] = c; grow(x, y, x, y); }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    let x = hx(x0), y = hx(y0);
    const ex = hx(x1), ey = hx(y1);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      block(x - (w >> 1), y - (w >> 1), c, w);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  function dot(x, y, c, w = 2) { block(hx(x) - (w >> 1), hx(y) - (w >> 1), c, w); }
  // 層を重ねる。ol があれば下の絵との境目に輪郭を引く
  function comp(L, ox, oy, ol) {
    if (L.x1 < 0) return;
    const s = L.d, d = T.d;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(D - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(D - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx, c = s[j];
        if (c) d[i] = c;
        else if (ol && d[i] && (s[j - 1] || s[j + 1] || s[j - D] || s[j + D])) d[i] = ol;
      }
    }
  }
  function layer(fn) {
    const prev = T, L = newLayer();
    T = L; fn(); T = prev;
    return L;
  }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function part(fn, ol = K) {
    const prev = T, L = pool.pop() || newLayer();
    T = L; fn(); T = prev;
    comp(L, 0, 0, ol);
    clearLayer(L);
    pool.push(L);
  }
  function draw(L, dx = 0, dy = 0, ol = K) { comp(L, Math.round(dx * Z), Math.round(dy * Z), ol); }
  function rot(L, a, cx, cy, dx = 0, dy = 0, ol = K) {
    part(() => {
      const ca = Math.cos(a), sa = Math.sin(a), ox = (cx + PAD + 0.5) * Z, oy = (cy + PAD + 0.5) * Z;
      const tx = Math.round(dx * Z), ty = Math.round(dy * Z);
      let x0 = D, y0 = D, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const px = (k & 1 ? L.x1 + 1 : L.x0) - ox, py = (k & 2 ? L.y1 + 1 : L.y0) - oy;
        const qx = ox + tx + px * ca - py * sa, qy = oy + ty + px * sa + py * ca;
        x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
      }
      x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
      x1 = Math.min(D - 2, Math.ceil(x1)); y1 = Math.min(D - 2, Math.ceil(y1));
      grow(x0, y0, x1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const qx = x + 0.5 - ox - tx, qy = y + 0.5 - oy - ty;
          const sx = Math.floor(ox + qx * ca + qy * sa), sy = Math.floor(oy - qx * sa + qy * ca);
          if (sx >= 0 && sy >= 0 && sx < D && sy < D && L.d[sy * D + sx]) T.d[y * D + x] = L.d[sy * D + sx];
        }
      }
    }, ol);
  }
  // 輪郭の付かない光や粒
  function fx(x, y, c, w = 2) { post.push([hx(x) - (w >> 1), hx(y) - (w >> 1), c, w]); }
  function spark(x, y, r, c, c2 = C("#ffffff")) {
    const px = hx(x), py = hx(y), n = Math.round(r * Z);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? c2 : c;
      post.push([px - k, py, col, 1], [px + k, py, col, 1], [px, py - k, col, 1], [px, py + k, col, 1]);
    }
    post.push([px - 1, py - 1, c2, 3]);
  }
  function ink(c) { return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.2)) >>> 0; }
  function finish() {
    const s = FB.d;
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = s[i];
        if (c) { out[i] = c; continue; }
        const n = s[i - D] || s[i - 1] || s[i + 1] || s[i + D];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const kimono = R("101534 1c2450 2c3a74 40529a 5c72c0 8098dc", 20);
  const zab = R("4c1028 7a1c38 b83446 d04a58 ff8a84 ffc0b0", 16);
  const skin = R("a86448 c8845c e8aa7c f8c89c ffe0bc fff0d8", 18);
  const hair = R("140e1c 241a30 3c3048 6a5c78 988cac", 14);
  const white = R("a8a4bc c8c4d4 eeeaf0 ffffff", 10);
  const gold = R("8a5c18 c89a3c ffd24a ffdc7a fff4c0", 12);
  const fan = R("8a5a2c c09050 e8c47c fff0c4", 10);
  const stripe = R("28508c 4f8cc8 8cc0f0", 8);
  const cloth = (x, y, v) => tone(kimono, v + (wrap(x, 2.6) < 0.5 ? -0.07 : 0) + (((PX + PY * 2) & 3) === 0 ? 0.05 : 0));
  const seat = layer(() => {
    part(() => {
      poly([[10, 49], [58, 49], [64, 59], [4, 59]], (x, y) => {
        const d = wrap(x + (y - 49) * 0.4, 6) - 3, e = wrap(y, 4) - 2;
        if (y > 52 && Math.abs(d) + Math.abs(e) * 1.4 < 1.1) return zab[13];
        return tone(zab, (y < 52 ? 0.68 : 0.52) - (x - 34) * 0.004);
      });
      poly([[4, 59], [64, 59], [62, 63], [6, 63]], (x, y) => tone(zab, 0.24 - (y - 59) * 0.04));
      line(10, 49, 58, 49, zab[13], 2); line(4, 59, 64, 59, zab[12]);
      rect(32, 59, 4, 2, gold);
    });
    part(() => {
      for (const x of [6, 62]) {
        ell(x, 61, 2, 2.4, gold);
        for (let k = -1; k <= 1; k++) line(x + k, 61.6, x + k * 1.6, 63.6, gold[k < 0 ? 9 : 5]);
      }
    });
    part(() => {
      ell(34, 51, 23, 8, (x, y, nx, ny, nz) => cloth(x, y, (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.66 + 0.18));
      line(34, 46, 34, 58, kimono[1], 2);
      line(19, 53, 30, 56, kimono[3]); line(49, 53, 38, 56, kimono[2]);
      line(16, 48, 24, 45, kimono[15]);
    });
    part(() => {
      poly([[24, 28], [44, 28], [50, 49], [18, 49]], (x, y) => cloth(x, y, 0.72 - (x - 22) * 0.017 - (Math.abs(Math.sin(x * 0.45 + (y - 28) * 0.1)) < 0.14 && y > 34 ? 0.12 : 0)));
      poly([[28, 28], [40, 28], [34, 40]], white[9]);
      poly([[31, 28], [37, 28], [34, 34]], skin[10]);
      line(31, 28, 34, 34.6, white[1]); line(37, 28, 34, 34.6, white[3]);
      line(27, 28, 34, 41, kimono[1], 3); line(41, 28, 34, 41, kimono[1], 3);
      rect(21, 43, 27, 4, (x, y, u, v) => {
        const pat = Math.abs(wrap(x, 3) - 1.5) + Math.abs(y - 45) < 1.4;
        return tone(gold, 0.55 - u * 0.2 + (v < 0.25 ? 0.3 : 0) + (pat ? -0.25 : 0));
      });
    });
  });
  const head = layer(() => {
    part(() => {
      for (const x of [21.5, 46.5]) {
        ell(x, 19, 2.6, 3.1, skin);
        ell(x, 19.3, 1.1, 1.6, skin[6]);
      }
      ell(34, 17, 13, 12.5, (x, y, nx, ny, nz) => tone(skin, (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.6 + 0.36));
    });
    part(() => {
      ell(34, 11, 13.5, 8.5, (x, y, nx, ny) => {
        if (y > 12 + Math.sin(x * 1.3) * 0.5 && Math.abs(x - 34) < 10) return 0;
        const strand = Math.sin((x - 30) * 3.2 + (y - 4) * (x - 30) * 0.25);
        let v = 0.4 - nx * 0.25 - ny * 0.22 + (strand > 0.6 ? 0.14 : strand < -0.7 ? -0.12 : 0);
        if (Math.abs(Math.hypot(nx * 1.1, ny + 0.2) - 0.68) < 0.07 && nx < 0.3) v += 0.26;
        return tone(hair, v);
      });
      rect(21, 12, 3, 6, (x, y, u, v) => tone(hair, 0.45 - u * 0.2 - v * 0.1));
      rect(44, 12, 3, 6, (x, y, u, v) => tone(hair, 0.22 - u * 0.1));
      line(30, 4.4, 27, 11.4, hair[11]);
    });
  });
  function scene(t, p) {
    const c = t % 24;
    const up = c < 8 ? c / 8 : c < 18 ? 1 : (24 - c) / 6;
    const slurp = c >= 8 && c < 18;
    const lean = up * 2;
    draw(seat);
    draw(head, 0, lean);
    const ey = 17 + Math.round(lean), dk = C("#1c1428");
    line(26, ey - 3, 30, ey - 3.6, hair[2], 3); line(38, ey - 3.6, 42, ey - 3, hair[2], 3);
    for (const x of [28.2, 39.8]) {
      if (slurp) { line(x - 2, ey + 0.8, x, ey - 0.4, dk, 2); line(x, ey - 0.4, x + 2, ey + 0.8, dk, 2); }
      else {
        ell(x, ey, 1.6, 1.9, dk);
        dot(x - 0.5, ey - 0.8, C("#ffffff")); dot(x + 0.5, ey + 0.8, C("#705880"), 1);
        line(x - 2, ey - 1.8, x + 2, ey - 1.8, dk);
      }
    }
    for (const x of [25, 43.5]) ell(x, ey + 5, 2.5, 1.6, (lx, ly, nx, ny) => (nx * nx + ny * ny > 0.45 && ((PX + PY) & 1) ? 0 : C("#f49088")));
    line(33.4, ey + 3, 34.6, ey + 3.2, skin[4], 2);
    if (slurp) {
      ell(34, ey + 7, 2.3, 2.3, C("#7a2030"));
      ell(34, ey + 8, 1.4, 0.9, C("#f07080"));
    } else {
      line(30, ey + 5.4, 32, ey + 6.4, C("#7a2030"), 2);
      line(32, ey + 6.4, 36, ey + 6.4, C("#7a2030"), 2);
      line(36, ey + 6.4, 38, ey + 5.4, C("#7a2030"), 2);
    }
    const sleeve = base => (x, y, q, s) => cloth(x, y, base - s * 0.18 - (Math.abs(wrap(q * 3, 1) - 0.5) < 0.08 ? 0.1 : 0));
    part(() => {
      seg(23, 32, 14, 41, 4.5, 4.5, sleeve(0.6));
      seg(14, 41, 22, 43, 4, 3.5, sleeve(0.4));
      line(21, 29, 11, 39, kimono[16]);
    });
    part(() => {
      poly([[17, 36], [30, 36], [29, 44], [18, 44]], (x, y) => tone(white, (y < 38 ? 1 : 0.82) - (x - 17) * 0.028 + (((PX + PY) & 3) === 0 ? -0.1 : 0)));
      line(17, 38, 30, 38, white[2]);
      rect(19, 40, 10, 2, (x, y) => tone(stripe, wrap(x, 2.4) < 1.2 ? 0.55 : 0.95));
    });
    part(() => {
      ell(23, 44, 4, 2.8, skin);
      for (let k = -1; k <= 1; k++) line(21.6 + k * 1.6, 43.6, 21.2 + k * 1.6, 45.8, skin[4]);
    }, skin[1]);
    const hxx = 42 - up * 2, hyy = 39 - up * 8;
    part(() => {
      seg(45, 32, 53, 42, 4.5, 4.5, sleeve(0.38));
      seg(53, 42, hxx + 3, hyy + 2, 3.8, 3, sleeve(0.58));
    });
    const tx = 27 + up * 7, ty = 36 - up * 12 + (up > 0.9 ? lean : 0);
    part(() => {
      seg(hxx + 1, hyy, tx, ty, 1.6, 1.2, fan);
      line(hxx, hyy - 1, tx, ty - 1, fan[9]);
      line(hxx + 0.6, hyy + 0.4, tx + 0.4, ty + 0.4, fan[1]);
      dot(tx, ty, fan[0], 3);
    }, fan[0]);
    part(() => {
      ell(hxx, hyy + 1, 3.4, 3, skin);
      for (let k = 0; k < 3; k++) line(hxx - 2.6, hyy - 0.4 + k * 1.3, hxx - 0.6, hyy - 0.2 + k * 1.3, skin[4]);
    }, skin[1]);
    if (slurp) {
      const o = (c % 4 < 2) ? 0 : 1;
      for (let k = 0; k < 9; k++) {
        const q = k * 0.45;
        fx(52 + q, 17 - q + o, C("#ffb84a")); fx(53 + q, 23 + o, C("#ffb84a")); fx(52 + q, 28 + q * 0.5 - o, C("#ffb84a"));
      }
      for (let y = 0; y < 6; y += 0.45) {
        fx(30 + Math.sin((y + c) * 1.4), ty + 2 + y, C("#f8e0a0"));
        fx(31.4 + Math.sin((y + c) * 1.4 + 2), ty + 2 + y, C("#fff4cc"), 1);
      }
    } else {
      for (let k = 0; k < 3; k++) {
        const u = (t + k * 8) % 24;
        for (let q = 0; q < 2.4; q += 0.45) fx(12 + k * 3 + Math.sin((u + q * 2) / 3), 34 - u / 2 - q, C(q < 1.2 ? "#d8e0f4" : "#b8c4e8"));
      }
    }
  }

  return function(frame = 0) {
    FB.d.fill(0);
    post.length = 0;
    T = FB;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    finish();
    return canvas;
  };
})();
return rakugo_teller_hi;
},
function(){
const daphnia_hi = (() => {
  // ミジンコ
  const S = 68, PAD = 0;
  const D = 164, N = 48, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; }
  function mix(a, b, t) {
    const u = 1 - t;
    const r = (a & 255) * u + (b & 255) * t, g = ((a >> 8) & 255) * u + ((b >> 8) & 255) * t, bl = ((a >> 16) & 255) * u + ((b >> 16) & 255) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function R(s, n = 14) {
    const src = s.split(" ").map(h => C("#" + h)), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let PX = 0, PY = 0;
  function tone(r, v) {
    const k = Math.floor(v * (r.length - 1) + (B4[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(v, m) { return ((v % m) + m) % m; }
  const K = C("#251728");

  function newLayer() { return { d: new Uint32Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  const FB = newLayer();
  let T = FB;
  const pool = [];
  const post = [];
  function grow(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0;
    if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1;
    if (y1 > T.y1) T.y1 = y1;
  }
  function hx(x) { return Math.round((x + PAD + 0.5) * Z); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + PAD + 0.5) * Z)), xb = Math.min(D - 2, Math.ceil((x1 + PAD + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + PAD + 0.5) * Z)), yb = Math.min(D - 2, Math.ceil((y1 + PAD + 0.5) * Z));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5 - PAD;
      for (let x = xa; x <= xb; x++) {
        PX = x; PY = y;
        const c = fn((x + 0.5) / Z - 0.5 - PAD, ly);
        if (c) d[y * D + x] = c;
      }
    }
  }
  // fill は 単色(数値) / 濃淡の列 / 関数 のいずれか
  function rect(x, y, w, h, f) {
    const ax = x - 0.5, ay = y - 0.5, bx = ax + w, by = ay + h;
    scan(ax, ay, bx, by, (lx, ly) => {
      if (lx < ax || lx >= bx || ly < ay || ly >= by) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - ax) / w, (ly - ay) / h);
      return tone(f, 0.92 - 0.45 * (lx - ax) / w - 0.4 * (ly - ay) / h);
    });
  }
  function ell(cx, cy, rx, ry, f) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, nx, ny, Math.sqrt(1 - q));
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * 0.82 + 0.17);
    });
  }
  function poly(p, f) {
    let a = 999, b = 999, e = -999, g = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    scan(a, b, e, g, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - a) / (e - a || 1), (ly - b) / (g - b || 1));
      return tone(f, 0.92 - 0.45 * (lx - a) / (e - a || 1) - 0.4 * (ly - b) / (g - b || 1));
    });
  }
  // 太さの変わる棒。関数には (lx, ly, t:線上の位置, s:断面の位置-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, f) {
    const Rm = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof f === "number") return f;
      let s = Math.sqrt(d2) / r;
      if ((lx - x0) * -dy + (ly - y0) * dx < 0) s = -s;
      if (typeof f === "function") return f(lx, ly, t, s);
      const nx = -dy / len * s, ny = dx / len * s;
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - s * s)) * 0.82 + 0.17);
    });
  }
  function block(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) { T.d[y * D + x] = c; grow(x, y, x, y); }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    let x = hx(x0), y = hx(y0);
    const ex = hx(x1), ey = hx(y1);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      block(x - (w >> 1), y - (w >> 1), c, w);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  function dot(x, y, c, w = 2) { block(hx(x) - (w >> 1), hx(y) - (w >> 1), c, w); }
  // 層を重ねる。ol があれば下の絵との境目に輪郭を引く
  function comp(L, ox, oy, ol) {
    if (L.x1 < 0) return;
    const s = L.d, d = T.d;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(D - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(D - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx, c = s[j];
        if (c) d[i] = c;
        else if (ol && d[i] && (s[j - 1] || s[j + 1] || s[j - D] || s[j + D])) d[i] = ol;
      }
    }
  }
  function layer(fn) {
    const prev = T, L = newLayer();
    T = L; fn(); T = prev;
    return L;
  }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function part(fn, ol = K) {
    const prev = T, L = pool.pop() || newLayer();
    T = L; fn(); T = prev;
    comp(L, 0, 0, ol);
    clearLayer(L);
    pool.push(L);
  }
  function draw(L, dx = 0, dy = 0, ol = K) { comp(L, Math.round(dx * Z), Math.round(dy * Z), ol); }
  function rot(L, a, cx, cy, dx = 0, dy = 0, ol = K) {
    part(() => {
      const ca = Math.cos(a), sa = Math.sin(a), ox = (cx + PAD + 0.5) * Z, oy = (cy + PAD + 0.5) * Z;
      const tx = Math.round(dx * Z), ty = Math.round(dy * Z);
      let x0 = D, y0 = D, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const px = (k & 1 ? L.x1 + 1 : L.x0) - ox, py = (k & 2 ? L.y1 + 1 : L.y0) - oy;
        const qx = ox + tx + px * ca - py * sa, qy = oy + ty + px * sa + py * ca;
        x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
      }
      x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
      x1 = Math.min(D - 2, Math.ceil(x1)); y1 = Math.min(D - 2, Math.ceil(y1));
      grow(x0, y0, x1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const qx = x + 0.5 - ox - tx, qy = y + 0.5 - oy - ty;
          const sx = Math.floor(ox + qx * ca + qy * sa), sy = Math.floor(oy - qx * sa + qy * ca);
          if (sx >= 0 && sy >= 0 && sx < D && sy < D && L.d[sy * D + sx]) T.d[y * D + x] = L.d[sy * D + sx];
        }
      }
    }, ol);
  }
  // 輪郭の付かない光や粒
  function fx(x, y, c, w = 2) { post.push([hx(x) - (w >> 1), hx(y) - (w >> 1), c, w]); }
  function spark(x, y, r, c, c2 = C("#ffffff")) {
    const px = hx(x), py = hx(y), n = Math.round(r * Z);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? c2 : c;
      post.push([px - k, py, col, 1], [px + k, py, col, 1], [px, py - k, col, 1], [px, py + k, col, 1]);
    }
    post.push([px - 1, py - 1, c2, 3]);
  }
  function ink(c) { return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.2)) >>> 0; }
  function finish() {
    const s = FB.d;
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = s[i];
        if (c) { out[i] = c; continue; }
        const n = s[i - D] || s[i - 1] || s[i + 1] || s[i + D];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const glass = R("2c6c8c 5aa8c0 84ccd8 aee6e8 d4f6f2 f4ffff", 20);
  const gut = R("1c4c30 2c6c48 4c9448 64b450 9cd858 c8ec70", 14);
  const eyeR = R("100c1c 1c1430 3c3460 645c90 a098d0", 12);
  const egg = R("a86c20 d8a040 f8cc60 fff0a0 fffce0", 12);
  const heart = R("90203c c83850 f0606c ff9ca4 ffd8d8", 10);
  const bodyL = layer(() => {
    part(() => {
      seg(43, 46, 56, 57, 2.2, 0.45, (x, y, q, s) => tone(glass, 0.42 - s * 0.3 + q * 0.2));
      line(43, 45, 54, 54, glass[17]);
      for (let k = 1; k < 5; k++) line(43 + k * 2.6, 47.4 + k * 2.2, 42.4 + k * 2.6, 49.6 + k * 2.1, glass[5]);
    }, glass[0]);
    part(() => {
      ell(36, 34, 16, 18, (x, y, nx, ny) => {
        const d = Math.sqrt(nx * nx + ny * ny);
        if (d > 0.84) return tone(glass, 0.46 - (nx + ny) * 0.28);
        let v = 0.66 - nx * 0.08 - ny * 0.12 + (d > 0.72 ? -0.1 : 0) + (vn(x * 0.5, y * 0.5) - 0.5) * 0.18;
        const rib = wrap((x + y * 0.55) / 4.2, 1), rib2 = wrap((x - y * 0.9) / 5.4, 1);
        if (nx > 0.1 && (rib < 0.11 || rib2 < 0.09)) v -= 0.14;
        if (nx + ny < -0.85) v += 0.3;
        return tone(glass, v);
      });
    }, glass[0]);
    part(() => {
      ell(24, 25, 11, 10, (x, y, nx, ny, nz) => tone(glass, 0.62 - nx * 0.2 - ny * 0.24 + (nz < 0.4 ? -0.18 : 0)));
      poly([[14, 26], [22, 30], [13, 39], [17, 32]], (x, y, u, v) => tone(glass, 0.72 - v * 0.3));
      line(22, 30, 13.6, 38.4, glass[4]);
    }, glass[0]);
  });
  function antenna(ox, oy, ang, base) {
    part(() => {
      const ex = ox + Math.cos(ang) * 13, ey = oy + Math.sin(ang) * 13;
      const shade = (x, y, q, s) => tone(glass, base - s * 0.24 + (wrap(q * 5, 1) < 0.18 ? -0.16 : 0));
      seg(ox, oy, ex, ey, 2.6, 1.8, shade);
      for (const d of [-0.55, 0.05, 0.6]) {
        const bx = ex + Math.cos(ang + d) * 10, by = ey + Math.sin(ang + d) * 10;
        seg(ex, ey, bx, by, 1.2, 0.45, shade);
        for (const q of [0.35, 0.65, 0.92]) {
          const mx = ex + (bx - ex) * q, my = ey + (by - ey) * q;
          line(mx, my, mx + Math.cos(ang + d + 0.8) * 4.4, my + Math.sin(ang + d + 0.8) * 4.4, glass[base > 0.5 ? 18 : 13]);
        }
      }
      line(ox, oy - 1, ex, ey - 1, glass[19]);
    }, glass[0]);
  }
  const pts = [[25, 31], [31, 28], [38, 29], [43, 34], [44, 41], [40, 46], [36, 45]];
  const gutL = layer(() => {
    for (let i = 0; i < pts.length - 1; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 3, 3, gut[1]);
    for (let i = 0; i < pts.length - 1; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2, 2, (x, y, q, s) => tone(gut, 0.56 - s * 0.14 + (vn(x * 1.1, y * 1.1) - 0.5) * 0.6));
  });
  function scene(t, p) {
    const c = t % 24;
    const hop = c < 6 ? -c : -6 + (c - 6) / 3;
    const dy = hop + 3;
    const beat = c < 6 ? c / 6 : 1 - (c - 6) / 18;
    antenna(34, 25 + dy, -1.9 + beat * 2.0, 0.34);
    draw(bodyL, 0, dy, 0);
    draw(gutL, 0, dy, 0);
    for (let i = 0; i < pts.length - 1; i++) {
      const u = (t / 8) % 1;
      dot(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u + dy - 0.8, gut[13], 3);
    }
    const hb = t % 6 < 3 ? 3 : 2.3;
    part(() => ell(41, 24 + dy, hb, hb, heart), heart[0]);
    dot(40, 23 + dy, heart[9]);
    for (const e of [[30, 39], [34, 41], [31, 44]]) {
      part(() => ell(e[0], e[1] + dy, 2.2, 2.2, egg), egg[0]);
      dot(e[0] - 0.8, e[1] - 0.8 + dy, C("#ffffff"));
    }
    for (let i = 0; i < 5; i++) {
      const o = Math.sin(p * 6 + i * 1.3) * 2;
      const x = 22 + i * 2, y = 35 + i * 2.6 + dy;
      line(x, y, x + 2 + o * 0.4, y + 2.4, glass[2], 2);
      line(x + 2 + o * 0.4, y + 2.4, x + 3.4 + o, y + 5, glass[4]);
      line(x + 2 + o * 0.4, y + 2.4, x + 4.6 + o * 0.8, y + 3.6, glass[6]);
    }
    part(() => {
      ell(20, 22 + dy, 5.6, 5.6, (x, y, nx, ny) => {
        const d = Math.sqrt(nx * nx + ny * ny);
        if (d > 0.74) return tone(eyeR, 0.62 + (Math.sin(Math.atan2(ny, nx) * 11) > 0.2 ? 0.2 : -0.14));
        return tone(eyeR, 0.14 + (nx + ny) * 0.14 - (d < 0.4 ? 0.12 : 0));
      });
    }, glass[0]);
    ell(18.4, 20.4 + dy, 1.5, 1.5, C("#ffffff")); dot(22, 24.2 + dy, eyeR[11]);
    line(46, 25 + dy, 49, 31 + dy, C("#ffffff"), 2); dot(49, 34 + dy, C("#ffffff")); line(20, 16.6 + dy, 27, 16.4 + dy, C("#ffffff"));
    antenna(30, 28 + dy, -0.75 + beat * 1.5, 0.6);
    [[8, 50], [56, 14], [11, 10], [58, 40], [24, 60]].forEach((b, i) => {
      const y = b[1] - ((t + i * 11) % 24) / 4;
      for (let a = 0; a < 12; a++) fx(b[0] + 0.5 + Math.cos(a * Math.PI / 6) * 1.1, y + 0.5 + Math.sin(a * Math.PI / 6) * 1.1, C(a > 5 && a < 10 ? "#d8f4ff" : "#8cd0f0"), 1);
      fx(b[0] + 0.1, y + 0.1, C("#ffffff"), 2);
    });
    if (c > 1 && c < 8) for (let k = 0; k < 3; k++) line(30 + k * 7, 57 - k, 30 + k * 7, 60 - k, C("#a8e0f4"), 2);
  }

  return function(frame = 0) {
    FB.d.fill(0);
    post.length = 0;
    T = FB;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    finish();
    return canvas;
  };
})();
return daphnia_hi;
},
function(){
const height_meter_hi = (() => {
  // 身長計
  const S = 72, PAD = 2;
  const D = 164, N = 48, Z = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; }
  function mix(a, b, t) {
    const u = 1 - t;
    const r = (a & 255) * u + (b & 255) * t, g = ((a >> 8) & 255) * u + ((b >> 8) & 255) * t, bl = ((a >> 16) & 255) * u + ((b >> 16) & 255) * t;
    return (0xff000000 | ((bl + 0.5) << 16) | ((g + 0.5) << 8) | (r + 0.5)) >>> 0;
  }
  function R(s, n = 14) {
    const src = s.split(" ").map(h => C("#" + h)), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let PX = 0, PY = 0;
  function tone(r, v) {
    const k = Math.floor(v * (r.length - 1) + (B4[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(v, m) { return ((v % m) + m) % m; }
  const K = C("#251728");

  function newLayer() { return { d: new Uint32Array(D * D), x0: D, y0: D, x1: -1, y1: -1 }; }
  const FB = newLayer();
  let T = FB;
  const pool = [];
  const post = [];
  function grow(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0;
    if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1;
    if (y1 > T.y1) T.y1 = y1;
  }
  function hx(x) { return Math.round((x + PAD + 0.5) * Z); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + PAD + 0.5) * Z)), xb = Math.min(D - 2, Math.ceil((x1 + PAD + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + PAD + 0.5) * Z)), yb = Math.min(D - 2, Math.ceil((y1 + PAD + 0.5) * Z));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5 - PAD;
      for (let x = xa; x <= xb; x++) {
        PX = x; PY = y;
        const c = fn((x + 0.5) / Z - 0.5 - PAD, ly);
        if (c) d[y * D + x] = c;
      }
    }
  }
  // fill は 単色(数値) / 濃淡の列 / 関数 のいずれか
  function rect(x, y, w, h, f) {
    const ax = x - 0.5, ay = y - 0.5, bx = ax + w, by = ay + h;
    scan(ax, ay, bx, by, (lx, ly) => {
      if (lx < ax || lx >= bx || ly < ay || ly >= by) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - ax) / w, (ly - ay) / h);
      return tone(f, 0.92 - 0.45 * (lx - ax) / w - 0.4 * (ly - ay) / h);
    });
  }
  function ell(cx, cy, rx, ry, f) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q >= 1) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, nx, ny, Math.sqrt(1 - q));
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q)) * 0.82 + 0.17);
    });
  }
  function poly(p, f) {
    let a = 999, b = 999, e = -999, g = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]); }
    scan(a, b, e, g, (lx, ly) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof f === "number") return f;
      if (typeof f === "function") return f(lx, ly, (lx - a) / (e - a || 1), (ly - b) / (g - b || 1));
      return tone(f, 0.92 - 0.45 * (lx - a) / (e - a || 1) - 0.4 * (ly - b) / (g - b || 1));
    });
  }
  // 太さの変わる棒。関数には (lx, ly, t:線上の位置, s:断面の位置-1〜1)
  function seg(x0, y0, x1, y1, r0, r1, f) {
    const Rm = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    scan(Math.min(x0, x1) - Rm, Math.min(y0, y1) - Rm, Math.max(x0, x1) + Rm, Math.max(y0, y1) + Rm, (lx, ly) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof f === "number") return f;
      let s = Math.sqrt(d2) / r;
      if ((lx - x0) * -dy + (ly - y0) * dx < 0) s = -s;
      if (typeof f === "function") return f(lx, ly, t, s);
      const nx = -dy / len * s, ny = dx / len * s;
      return tone(f, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - s * s)) * 0.82 + 0.17);
    });
  }
  function block(px, py, c, w) {
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = px + i, y = py + j;
      if (x > 0 && y > 0 && x < D - 1 && y < D - 1) { T.d[y * D + x] = c; grow(x, y, x, y); }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    let x = hx(x0), y = hx(y0);
    const ex = hx(x1), ey = hx(y1);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      block(x - (w >> 1), y - (w >> 1), c, w);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }
  function dot(x, y, c, w = 2) { block(hx(x) - (w >> 1), hx(y) - (w >> 1), c, w); }
  // 層を重ねる。ol があれば下の絵との境目に輪郭を引く
  function comp(L, ox, oy, ol) {
    if (L.x1 < 0) return;
    const s = L.d, d = T.d;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(D - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(D - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * D + x, sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= D || sy >= D) continue;
        const j = sy * D + sx, c = s[j];
        if (c) d[i] = c;
        else if (ol && d[i] && (s[j - 1] || s[j + 1] || s[j - D] || s[j + D])) d[i] = ol;
      }
    }
  }
  function layer(fn) {
    const prev = T, L = newLayer();
    T = L; fn(); T = prev;
    return L;
  }
  function clearLayer(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
    L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1;
  }
  function part(fn, ol = K) {
    const prev = T, L = pool.pop() || newLayer();
    T = L; fn(); T = prev;
    comp(L, 0, 0, ol);
    clearLayer(L);
    pool.push(L);
  }
  function draw(L, dx = 0, dy = 0, ol = K) { comp(L, Math.round(dx * Z), Math.round(dy * Z), ol); }
  function rot(L, a, cx, cy, dx = 0, dy = 0, ol = K) {
    part(() => {
      const ca = Math.cos(a), sa = Math.sin(a), ox = (cx + PAD + 0.5) * Z, oy = (cy + PAD + 0.5) * Z;
      const tx = Math.round(dx * Z), ty = Math.round(dy * Z);
      let x0 = D, y0 = D, x1 = 0, y1 = 0;
      for (let k = 0; k < 4; k++) {
        const px = (k & 1 ? L.x1 + 1 : L.x0) - ox, py = (k & 2 ? L.y1 + 1 : L.y0) - oy;
        const qx = ox + tx + px * ca - py * sa, qy = oy + ty + px * sa + py * ca;
        x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
      }
      x0 = Math.max(1, Math.floor(x0)); y0 = Math.max(1, Math.floor(y0));
      x1 = Math.min(D - 2, Math.ceil(x1)); y1 = Math.min(D - 2, Math.ceil(y1));
      grow(x0, y0, x1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const qx = x + 0.5 - ox - tx, qy = y + 0.5 - oy - ty;
          const sx = Math.floor(ox + qx * ca + qy * sa), sy = Math.floor(oy - qx * sa + qy * ca);
          if (sx >= 0 && sy >= 0 && sx < D && sy < D && L.d[sy * D + sx]) T.d[y * D + x] = L.d[sy * D + sx];
        }
      }
    }, ol);
  }
  // 輪郭の付かない光や粒
  function fx(x, y, c, w = 2) { post.push([hx(x) - (w >> 1), hx(y) - (w >> 1), c, w]); }
  function spark(x, y, r, c, c2 = C("#ffffff")) {
    const px = hx(x), py = hx(y), n = Math.round(r * Z);
    for (let k = 1; k <= n; k++) {
      const col = k <= n / 2 ? c2 : c;
      post.push([px - k, py, col, 1], [px + k, py, col, 1], [px, py - k, col, 1], [px, py + k, col, 1]);
    }
    post.push([px - 1, py - 1, c2, 3]);
  }
  function ink(c) { return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.2)) >>> 0; }
  function finish() {
    const s = FB.d;
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x, c = s[i];
        if (c) { out[i] = c; continue; }
        const n = s[i - D] || s[i - 1] || s[i + 1] || s[i + D];
        if (n) out[i] = ink(n);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const steel = R("5c6480 8c94ac b4bcd0 d8dee8 ffffff", 18);
  const ivory = R("b08c40 e8c468 fff0b8 fffbe4 ffffff", 16);
  const blue = R("18486c 2c78a8 48a8d8 8cd4f4 d8f4ff", 14);
  const teal = R("1c645c 2c8c84 62c4b4 a8ecdc", 10);
  const coral = R("701828 a82838 e8484c ff8a70 ffc4a8 fff0e4", 18);
  const scr = C("#8ce8a0");
  const stand = layer(() => {
    part(() => {
      poly([[10, 52], [54, 52], [60, 58], [5, 58]], (x, y) => tone(steel, (y < 54 ? 0.98 : 0.86) - (x - 10) * 0.0028));
      poly([[5, 58], [60, 58], [59, 63], [6, 63]], (x, y) => tone(steel, (y < 60 ? 0.52 : 0.28) - (x - 5) * 0.002));
      line(5, 58, 60, 58, steel[17]);
      for (const x of [9, 55]) { ell(x, 60.6, 1.3, 1.3, steel); dot(x, 60.6, steel[0]); }
    });
    ell(28, 55, 13, 2.7, (x, y, nx, ny) => tone(teal, 0.66 - ny * 0.2 - nx * 0.1 + (((PX + PY) & 3) === 0 ? -0.2 : 0)));
    for (const x of [23, 33]) { ell(x, 55, 4, 1.4, teal[2]); ell(x - 0.4, 54.8, 3, 0.8, teal[3]); }
    dot(19, 54, teal[2], 3); dot(37, 54, teal[2], 3);
    part(() => {
      rect(41, 7, 12, 47, (x, y) => tone(ivory, (x < 42.4 ? 1 : x < 49 ? 0.62 : 0.3) - (y - 7) * 0.002 + (Math.abs(x - 50.6) < 0.35 ? 0.3 : 0)));
      for (let k = 11; k < 52; k += 3) {
        const long = (k - 11) % 9 === 0;
        line(41, k, 41 + (long ? 6.6 : 3.8), k, C("#3c3450"), 2);
        line(41, k + 1.5, 42.6, k + 1.5, C("#7c6c70"));
        if (long) rect(49, k - 1, 2, 3, coral);
      }
    });
    part(() => {
      rect(40, 3, 14, 5, (x, y, u, v) => tone(blue, (v < 0.36 ? 0.82 : 0.56) - u * 0.24));
      line(41, 3, 49, 3, blue[13]);
    });
    part(() => {
      rect(39, 50, 16, 5, (x, y, u, v) => tone(blue, (v < 0.2 ? 0.85 : 0.55) - u * 0.2 - (x > 50 ? 0.22 : 0)));
      for (const x of [41.4, 47.6]) { ell(x, 52.6, 1, 1, steel); dot(x, 52.6, steel[0], 1); }
    });
  });
  const slider = layer(() => {
    part(() => {
      rect(13, 12, 28, 5, (x, y, u, v) => tone(coral, (v < 0.4 ? 0.62 : v < 0.8 ? 0.42 : 0.2) - u * 0.08));
      line(14, 12, 37, 12, coral[15], 2);
      rect(10, 13, 4, 3, (x, y, u, v) => tone(coral, 0.56 - v * 0.3));
      for (let x = 17; x < 38; x += 4) line(x, 15.4, x + 1.8, 15.4, coral[5]);
    });
    part(() => {
      rect(38, 9, 17, 11, (x, y, u, v) => tone(steel, (x < 40 ? 0.98 : x < 49 ? 0.76 : 0.52) - v * 0.12));
      rect(40, 12, 9, 5, C("#2c3450"));
      line(40, 12, 48, 12, C("#141828"));
      for (let k = 0; k < 3; k++) {
        const x = 41 + k * 2.4;
        line(x, 13.2, x + 1.2, 13.2, scr); line(x + 1.2, 13.2, x + 1.2, 15.6, scr); line(x, 15.6, x + 1.2, 15.6, scr); line(x, 13.2, x, 15.6, scr);
      }
      ell(52, 14, 2, 2, coral); dot(51.4, 13.4, C("#ffffff"));
      for (const y of [10, 18.4]) { dot(39.6, y, steel[1]); dot(53.4, y, steel[1]); }
    });
  });
  function scene(t, p) {
    const top = 10, low = 31;
    let y;
    if (t < 6) y = top;
    else if (t < 20) { const u = (t - 6) / 14; y = top + (low - top) * u * u; }
    else if (t < 24) y = low - [2, 1, 0, 0][t - 20];
    else if (t < 32) y = low;
    else { const u = (t - 32) / 16; y = low - (low - top) * (0.5 - 0.5 * Math.cos(u * Math.PI)); }
    draw(stand);
    draw(slider, 0, y - 10);
    if (t >= 20 && t < 28) {
      const r = (t - 20) >> 1, yy = low + 9;
      for (const q of [[14 - r, yy + r], [22, yy + 2 + r], [31 + r, yy + r]]) spark(q[0], q[1], t < 24 ? 2.2 : 1, C("#ffc828"), C("#fff4a0"));
      for (let k = 0; k < 9; k++) { const q = k * 0.45; fx(8 - r, low + 2 - q - r, C("#ffc828")); fx(9 - r - q, low + 6, C("#ffc828")); }
    }
    if (t >= 6 && t < 20) {
      for (let k = 0; k < 9; k++) { const q = k * 0.45; fx(16, y - 3 - q, C("#9cc8f0")); fx(26, y - 5 - q, C("#9cc8f0")); fx(36, y - 3 - q, C("#9cc8f0")); }
    }
    const gl = (t * 2) % N;
    if (t < 6 || t >= 32) fx(43 + gl * 0.02, 20 + gl * 0.6, C("#ffffff"));
  }

  return function(frame = 0) {
    FB.d.fill(0);
    post.length = 0;
    T = FB;
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    finish();
    return canvas;
  };
})();
return height_meter_hi;
}
]);
