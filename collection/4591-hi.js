window.pixelBatch("4591-hi",[
function(){
const puppy_ears_hi = (() => {
  // しょんぼり垂れ犬耳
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

  const fur = R("42200c 6a3418 8c4a22 b06a30 cc8a44 e4ac64 ffd498", 24);
  const inner = R("a45850 c87868 e89c88 f8bca8 ffdccc", 14);
  const pink = R("8c2040 c83c60 e86a80 ff9cac ffd0d8", 16);
  const hairs = (x, y, v, s) => {
    const n = vn(x * 2.4 + y * s * 0.5, y * 0.55);
    return tone(fur, v + (n - 0.5) * 0.36 + (h2(PX, PY) > 0.95 ? 0.12 : 0));
  };
  const tuft = (v, s) => (x, y, nx, ny, nz) => hairs(x, y, v + (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.5 - 0.3, s);
  const bandL = layer(() => {
    part(() => {
      for (let a = 0; a <= 90; a++) {
        const an = Math.PI + a * Math.PI / 90;
        const cx = 34 + Math.cos(an) * 19, cy = 34 + Math.sin(an) * 19;
        ell(cx, cy, 2.8, 2.8, (x, y) => {
          const r = Math.hypot(x - 34, y - 34) - 19, q = Math.atan2(y - 34, x - 34);
          return tone(pink, 0.52 + r * 0.14 - (x - 34) * 0.006 + (wrap(q * 11 + r * 0.5, 1) < 0.28 ? -0.16 : 0));
        });
      }
      for (let a = 8; a <= 82; a += 4) { const an = Math.PI + a * Math.PI / 90; dot(34 + Math.cos(an) * 20.4, 34 + Math.sin(an) * 20.4, pink[14], 2); }
    });
  });
  // 耳は下がり具合ごとに形が変わるので段階ごとに描き置く
  function makeEar(s, u) {
    return layer(() => {
      const px = 34 + s * 11, py = 23;
      const drop = (1 - u) * 3, base = s < 0 ? 0.66 : 0.52;
      part(() => {
        ell(px + s * 1, py + 6, 8, 9, tuft(base, s));
        ell(px + s * 2, py + 17 + drop, 8, 13.5, tuft(base, s));
        for (let k = 0; k < 6; k++) {
          const x = px + s * 2 + (k - 2.5) * 2.6, y = py + 28 + drop - Math.abs(k - 2.5) * 1.4;
          poly([[x - 2.4, y - 2], [x + 2.4, y - 2], [x + s * 0.8, y + 4]], (lx, ly) => hairs(lx, ly, (k < 3 ? base - 0.14 : base - 0.28), s));
        }
        for (let k = 0; k < 4; k++) ell(px + s * 9, py + 10 + k * 5 + drop, 2.2, 3, tuft(base - 0.1, s));
        for (let k = 0; k < 16; k++) {
          const x = px + s * 2 + (h2(k, 3) - 0.5) * 12, y = py + 5 + h2(k, 7) * 20 + drop;
          line(x, y, x + s * 0.8, y + 3.4, fur[k % 2 ? 20 : 6]);
        }
      });
      part(() => {
        ell(px + s * 1, py + 18 + drop, 4, 9.5, (x, y, nx, ny, nz) => tone(inner, (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.6 + 0.3 + (vn(x * 2, y * 0.6) - 0.5) * 0.3));
        for (let k = -4; k <= 4; k++) line(px + s * 1 + (k % 2 ? 3.6 : -3.6), py + 18 + drop + k * 1.9, px + s * 1 + (k % 2 ? 2 : -2), py + 20 + drop + k * 1.9, fur[14]);
      }, fur[4]);
      for (let k = 0; k < 4; k++) {
        line(px + s * 5, py + 8 + k * 5, px + s * 7, py + 12 + k * 6, fur[21], 2);
        line(px - s * 3, py + 12 + k * 5, px - s * 4, py + 15 + k * 5, fur[3]);
      }
      line(px - 3, py + 2, px + 2, py, fur[22], 2);
    });
  }
  const ears = {};
  const clipL = layer(() => {
    part(() => {
      ell(34, 24, 4, 3.3, pink);
      line(32, 23, 34, 22, C("#ffffff"));
      dot(34, 24.6, pink[2], 3);
    });
  });
  function uAt(t) {
    if (t < 16) return 0.12 - 0.12 * Math.sin(t / 16 * Math.PI);
    if (t < 22) return 0.12 + (t - 16) / 6 * 1.03;
    if (t < 32) return 1 + 0.15 * Math.cos((t - 22) * 1.3) * (1 - (t - 22) / 10);
    return 1 - (t - 32) / 16 * 0.88;
  }
  for (let k = 0; k <= 4; k++) ears[k] = [makeEar(-1, k / 4), makeEar(1, k / 4)];
  function scene(t) {
    const u = uAt(t);
    const rise = Math.round(u * 2) - (t < 16 ? -1 : 0);
    draw(bandL);
    [-1, 1].forEach((s, n) => {
      const ang = 0.02 + u * 0.25;
      const px = 34 + s * 11, py = 23;
      rot(ears[clamp(Math.round(u * 4), 0, 4)][n], -s * ang, px, py, 0, -rise);
      draw(clipL, s * 11, -rise);
    });
    if (t >= 20 && t < 32) {
      const k = Math.floor((t - 20) / 3);
      spark(30, 34 - k, 2, C("#ffb020"), C("#fff4a0"));
      spark(39, 38 - k, 1.2, C("#ffb020"), C("#fff4a0"));
      const c = C("#ff7030");
      line(34, 25 - k, 34, 29 - k, c, 3); line(29, 26 - k, 31, 29 - k, c, 3); line(39, 26 - k, 37, 29 - k, c, 3);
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
return puppy_ears_hi;
},
function(){
const hedge_maze_hi = (() => {
  // 生け垣の巨大迷路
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

  const soil = R("7a5830 a87c48 d0ac70 e8cc8c f8e4ac fff4cc", 18);
  const hedge = R("143020 1c4830 2c6c38 3c8c40 5cb048 88d058 a8e468 d4f890", 24);
  const gold = R("8a5c10 c88c20 ffcc30 fff4a0", 8);
  const redR = R("8c1424 d42c38 ff6450 ffa890", 12);
  const map = [
    "#############",
    "#.....#.....#",
    "#.###.#.###.#",
    "#.#.......#.#",
    "#.#.##.##.#.#",
    "#...#...#...#",
    "###.#...#.###",
    "#...#...#...#",
    "#.#.#####.#.#",
    "#.#.......#.#",
    "#.####.####.#",
    "#...........#",
    "######.######"
  ];
  const W = (i, j) => j >= 0 && j < 13 && i >= 0 && i < 13 && map[j][i] === "#";
  const X = i => 8 + i * 4, Y = j => 9 + j * 4;
  const garden = layer(() => {
    part(() => {
      rect(6, 7, 56, 56, (x, y) => {
        const tile = wrap(x - 8, 4) < 0.4 || wrap(y - 9, 4) < 0.4;
        return tone(soil, 0.62 + (vn(x * 0.9, y * 0.9) - 0.5) * 0.3 - (tile ? 0.07 : 0) + (h2(PX, PY) > 0.93 ? 0.18 : 0));
      });
      rect(6, 63, 56, 2, (x, y) => tone(soil, 0.18 + (wrap(x, 4) < 0.4 ? -0.14 : 0.04)));
      for (let k = 0; k < 90; k++) dot(9 + (k * 29) % 50, 10 + (k * 17) % 50, soil[k % 2 ? 16 : 6]);
    });
    part(() => {
      for (let j = 0; j < 13; j++) for (let i = 0; i < 13; i++) {
        if (!W(i, j)) continue;
        const x = X(i), y = Y(j) - 3;
        rect(x, y, 4, 4, (lx, ly) => {
          const du = lx - x + 0.5, dv = ly - y + 0.5;
          let v = 0.6 + (vn(lx * 1.5, ly * 1.5) - 0.5) * 0.44;
          if (!W(i, j - 1) && dv < 1) v += 0.3 - dv * 0.14;
          if (!W(i - 1, j) && du < 1) v += 0.16;
          if (!W(i + 1, j) && du > 3) v -= 0.2;
          const h = h2(PX >> 1, PY >> 1);
          return tone(hedge, v + (h > 0.86 ? 0.2 : h < 0.14 ? -0.18 : 0));
        });
        if (!W(i, j + 1)) {
          rect(x, y + 4, 4, 3, (lx, ly) => {
            const h = h2(PX >> 1, PY >> 1);
            return tone(hedge, 0.3 - (ly - y - 3.5) * 0.08 + (vn(lx * 2, ly * 1.2) - 0.5) * 0.3 + (h > 0.85 ? 0.18 : 0));
          });
        }
      }
    }, hedge[0]);
  });
  const start = [6, 12], goal = [6, 6];
  const prev = {}, q = [start];
  prev[start] = null;
  while (q.length) {
    const c = q.shift();
    for (const d of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
      const n = [c[0] + d[0], c[1] + d[1]];
      if (n[0] < 0 || n[0] > 12 || n[1] < 0 || n[1] > 12 || W(n[0], n[1]) || n in prev) continue;
      prev[n] = c; q.push(n);
    }
  }
  const route = [];
  for (let c = goal; c; c = prev[c]) route.unshift([X(c[0]) + 1, Y(c[1])]);
  const at = s => {
    const i = Math.min(route.length - 2, Math.floor(s)), f = Math.min(1, s - i);
    return [route[i][0] + (route[i + 1][0] - route[i][0]) * f, route[i][1] + (route[i + 1][1] - route[i][1]) * f];
  };
  function scene(t, p) {
    draw(garden);
    const s = Math.min(1, t / 40) * (route.length - 1);
    for (let k = 20; k >= 1; k--) {
      const b = s - k * 0.22;
      if (b < 0) continue;
      const c = at(b);
      fx(c[0] + 0.5, c[1], C(k > 10 ? "#ff9c30" : "#ffd838"), k > 14 ? 2 : 3);
    }
    const fy = Y(6);
    part(() => {
      rect(33, fy - 16, 2, 18, (x, y, u) => tone(soil, 1 - u * 0.4));
      scan(34.5, fy - 18, 47, fy - 4, (x, y) => {
        const i = x - 34.5;
        if (i < 0 || i >= 12) return 0;
        const wave = p * 3 - i * 0.6;
        const top = fy - 16.5 + i / 4 + Math.sin(wave) * i / 8, h = 8 - i / 2;
        if (y < top || y >= top + h) return 0;
        const v = (y - top) / h;
        return tone(redR, 0.56 + Math.sin(wave) * 0.28 - v * 0.2 + (v < 0.12 ? 0.2 : 0));
      });
      part(() => ell(34, fy - 17, 2, 2, gold), gold[0]);
      dot(33.4, fy - 17.6, C("#ffffff"));
    });
    const c = at(s);
    part(() => {
      ell(c[0] + 0.5, c[1] + 0.5, 1.2, 2.3, C("#fff8b0"));
      ell(c[0] + 0.5, c[1] + 0.5, 2.3, 1.2, C("#fff8b0"));
      ell(c[0] + 0.5, c[1] + 0.5, 1.1, 1.1, C("#ffffff"));
    }, C("#d87810"));
    if (t >= 40) spark(c[0], c[1], 2 + (t % 4 < 2 ? 3 : 1), C("#ffe040"));
    for (let k = 0; k < 4; k++) if ((t + k * 12) % 48 < 6) spark([12, 56, 20, 48][k], [10, 22, 46, 54][k], 1, C("#d4f890"));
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
return hedge_maze_hi;
},
function(){
const pressure_washer_hi = (() => {
  // 高圧洗浄機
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

  const yel = R("7a4404 a86408 dc9410 ffc41c ffe050 fff6a8", 20);
  const dark = R("14101e 1c1a2c 3c3a50 56546e 8886a8 c0bed4", 18);
  const metal = R("5c6480 8c94ac b4bcd0 d8dee8 ffffff", 14);
  const redR = R("5c0c18 8c1c28 d8343c ff7a68 ffc0b0", 12);
  const tileR = R("6c7894 8894ac b8c4d8 e4ecf4 ffffff", 14);
  const dirtR = R("4a3420 6c5034 8a6a48 b09478", 10);
  const floor = layer(() => {
    part(() => {
      rect(30, 55, 34, 8, (x, y) => {
        if (wrap(x - 38, 8) < 0.7) return tileR[2];
        let v = y < 57 ? 0.82 : 0.56 - (y - 57) * 0.02;
        if (x > 46 && Math.abs(wrap(x - y * 0.9, 13) - 3) < 0.8) v += 0.3;
        const dirt = vn(x * 0.55, y * 0.7) - (x - 30) * 0.028;
        if (x < 46 && dirt > 0.3) return tone(dirtR, 0.95 - dirt + (h2(PX, PY) - 0.5) * 0.3);
        return tone(tileR, v + (h2(PX, PY) - 0.5) * 0.06);
      });
      line(30, 55, 63, 55, tileR[13]);
    });
  });
  const handle = layer(() => {
    part(() => {
      seg(8, 34, 8, 17, 1.6, 1.6, dark); seg(22, 34, 22, 17, 1.6, 1.6, dark);
      seg(8, 17, 22, 17, 2, 2, (x, y, q, s) => tone(dark, 0.48 - s * 0.3 + (wrap(x, 1.8) < 0.5 ? -0.14 : 0)));
      line(10, 16, 20, 16, dark[15]);
    });
  });
  const unit = layer(() => {
    part(() => {
      poly([[8, 29], [22, 29], [27, 37], [27, 55], [4, 55], [4, 35]], (x, y) => {
        let v = x < 7 ? 0.82 : x > 23 ? 0.36 : y < 33 ? 0.78 : 0.64;
        v -= (x - 4) * 0.004 + (y - 29) * 0.004;
        if (Math.abs(y - 53) < 0.4) v -= 0.22;
        return tone(yel, v);
      });
      line(9, 29, 21, 29, yel[19], 2); line(5, 36, 5, 52, yel[18]);
      for (const x of [6, 25]) { ell(x, 52, 0.9, 0.9, metal); dot(x, 52, yel[0], 1); }
    });
  });
  const panel = layer(() => {
    part(() => {
      rect(8, 39, 15, 12, (x, y, u, v) => tone(dark, 0.36 - v * 0.1 - u * 0.08));
      line(8, 39, 22, 39, dark[11]);
      for (let k = 0; k < 4; k++) { line(10, 43 + k * 2, 20, 43 + k * 2, dark[0], 3); line(10, 44 + k * 2, 20, 44 + k * 2, dark[9]); }
      rect(10, 40, 3, 2, C("#2c9c50"));
      ell(19, 40.6, 1.3, 1.3, metal); line(19, 40.6, 19.6, 39.8, dark[1]);
    });
    part(() => { ell(15.5, 34, 4, 3, redR); line(13.4, 32.4, 16, 31.8, redR[10]); }, redR[0]);
  });
  const wheels = layer(() => {
    for (const x of [8, 24]) part(() => {
      ell(x, 57, 6, 6, (lx, ly, nx, ny, nz) => {
        const d = Math.hypot(nx, ny);
        return tone(dark, (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.34 + (d > 0.74 && Math.sin(Math.atan2(ny, nx) * 14) > 0.3 ? 0.18 : 0.02));
      });
      ell(x, 57, 2.8, 2.8, metal);
      for (let k = 0; k < 5; k++) dot(x + Math.cos(k * 1.256) * 1.6, 57 + Math.sin(k * 1.256) * 1.6, dark[4], 2);
      dot(x, 57, redR[6], 3);
    });
  });
  const hose = layer(() => {
    part(() => {
      const pts = [[26, 45], [30, 46.4], [33, 45], [34, 40], [30, 32], [28, 26], [28.4, 21], [31, 17], [36, 16.6]];
      const skinH = (x, y, q, s) => tone(dark, 0.46 - s * 0.26 + (wrap((x + y) * 0.9, 1) < 0.28 ? -0.12 : 0));
      for (let i = 0; i < pts.length - 1; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1.7, 1.7, skinH);
      for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1] - 0.8, pts[i + 1][0], pts[i + 1][1] - 0.8, dark[13]);
    });
  });
  const gun = layer(() => {
    part(() => {
      seg(38, 18, 36, 26, 2.8, 2.4, (x, y, q, s) => tone(dark, 0.4 - s * 0.2 + (wrap(y, 2) < 0.6 ? -0.14 : 0)));
      seg(42, 19, 41, 23, 0.9, 0.9, redR);
      line(40, 24, 43.4, 23, dark[5], 2);
      poly([[33, 13], [46, 14], [47, 20], [35, 19]], (x, y) => tone(yel, y < 15.4 ? 0.86 : y > 18 ? 0.34 : 0.62));
      line(34, 14, 45, 15, yel[19], 2);
      for (let k = 0; k < 3; k++) line(36 + k * 2.4, 16, 37 + k * 2.4, 18, yel[5], 2);
    });
    part(() => {
      seg(46, 17, 55, 27, 1.6, 1.6, metal);
      line(46.4, 16.2, 55, 25.6, metal[13]);
      seg(54, 26, 57, 29, 2.7, 2.7, dark);
      seg(56.6, 28.6, 57.6, 29.6, 2, 2, yel);
    });
  });
  function scene(t, p) {
    const jit = t % 4 < 2 ? 0 : 0.5;
    draw(floor);
    draw(handle, 0, jit, 0);
    draw(unit);
    draw(panel, 0, jit);
    fx(10.6, 40.4 + jit, C(t % 12 < 6 ? "#c8ffd4" : "#2c9c50"), 3);
    draw(wheels);
    draw(hose);
    draw(gun, jit, 0);
    const nx = 57 + jit, ny = 31;
    for (let i = 0; i < 17; i++) {
      const ex = 40 + i * 1.5, ey = 55;
      const len = Math.max(Math.abs(ex - nx), ey - ny);
      for (let k = 1; k <= len; k += 0.45) {
        const x = nx + (ex - nx) * k / len, y = ny + (ey - ny) * k / len;
        const q = wrap(k - t * 2 + i * 5.3, 12);
        if (q < (i % 2 ? 5 : 7)) fx(x, y, C(q < 1.6 ? "#ffffff" : i % 3 === 0 ? "#c4ecff" : i % 2 ? "#8cd4fa" : "#48a8ec"), i % 2 ? 1 : 2);
      }
    }
    for (let i = 0; i < 18; i++) {
      const k = ((t + i * 5) % 12) / 12, dir = i % 2 ? 1 : -1;
      const x = 52 + dir * (4 + k * 9) + (i % 3) * 2 - 4, y = 55 - Math.sin(k * Math.PI) * (3 + i % 5);
      fx(x, y, C("#dff4ff"), 3); fx(x + dir * 0.9, y + 0.5, C("#68c0f4"), 2);
      if (i % 3 === 0) fx(x, y - 1, C("#ffffff"), 2);
    }
    if (t % 24 < 10) spark(58, 50, t % 24 < 5 ? 3 : 2, C("#ffe860"));
    if ((t + 12) % 24 < 10) spark(61.5, 44, 2, C("#ffe860"));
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
return pressure_washer_hi;
},
function(){
const mix_juice_hi = (() => {
  // 喫茶店のミックスジュース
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

  const wood = R("4a2414 8a4a28 c87c40 d89050 eaa862 ffd090", 16);
  const glass = R("5c90a8 8cb8cc c4e4f0 e4f6fc ffffff", 14);
  const juice = R("c86c20 e89430 f0a838 fcbc48 ffd264 ffe08a ffe9a8 fff6cc", 24);
  const foam = R("d8a058 f0cc80 ffe6b0 fff4d8 ffffff", 16);
  const redR = R("8c1828 c82838 e8404c ff808c", 8);
  const paper = R("a8a0bc d0cce0 f4f2fa ffffff", 8);
  const orange = R("d06008 f08a18 ffb428 ffc848 ffe070", 12);
  const banana = R("b08020 d8a830 f4d060 fff0a0 fffad0", 14);
  const base = layer(() => {
    part(() => {
      ell(34, 58, 22, 5.5, (x, y, nx) => tone(wood, 0.18 - nx * 0.12));
      ell(34, 56.5, 22, 5, (x, y, nx, ny) => {
        const d = nx * nx + ny * ny, grain = Math.sin(Math.sqrt(d) * 22 + vn(x * 0.3, y) * 4);
        if (d > 0.66) return tone(wood, 0.52 - (nx + ny) * 0.16 + (d > 0.9 ? 0.14 : 0));
        return tone(wood, 0.74 - nx * 0.08 + grain * 0.09);
      });
    });
    part(() => {
      ell(34, 55, 11, 3, (x, y, nx, ny) => tone(glass, 0.66 - nx * 0.34 - ny * 0.2));
      rect(31, 48, 7, 7, (x) => tone(glass, x < 32 ? 0.95 : x < 33.4 ? 0.72 : x < 35.5 ? 0.5 : 0.24));
      ell(34, 48.6, 5, 1.4, glass);
    });
  });
  const cup = layer(() => {
    part(() => {
      poly([[15, 22], [53, 22], [52, 34], [47, 43], [40, 49], [28, 49], [21, 43], [16, 34]], (x, y) => {
        const edge = Math.abs(x - 34) / 19 + Math.max(0, y - 36) * 0.02;
        let v = 0.78 - (x - 15) * 0.011 - (y - 22) * 0.008 + (vn(x * 0.7, y * 0.7) - 0.5) * 0.14;
        if (edge > 0.92) v = x < 34 ? 0.96 : 0.14;
        return tone(juice, v);
      });
      for (let i = 0; i < 26; i++) {
        const x = 20 + h2(i, 11) * 28, y = 29 + h2(i, 12) * 16;
        dot(x, y, juice[h2(i, 13) > 0.5 ? 21 : 4], h2(i, 14) > 0.7 ? 2 : 1);
      }
      line(17.6, 27, 19.6, 38, C("#ffffff"), 3); line(20.4, 27, 21.6, 32, foam[14]);
      line(22, 41, 25.4, 44.4, C("#ffffff"), 2); line(50.4, 26, 49.4, 34, juice[21], 2); line(48.4, 37, 45, 42, juice[19]);
    }, C("#8c5420"));
  });
  const slicesL = layer(() => {
    part(() => {
      ell(15, 20, 9, 9, (x, y, nx, ny) => {
        const d = Math.sqrt(nx * nx + ny * ny), a = Math.atan2(ny, nx);
        if (d > 0.82) return tone(orange, 0.34 - (nx + ny) * 0.18 + (h2(PX, PY) > 0.8 ? 0.18 : 0));
        if (d > 0.68) return foam[13];
        if (d < 0.14 || Math.abs(wrap(a * 4 / Math.PI, 1) - 0.5) > 0.42) return foam[12];
        const pulp = Math.sin(d * 14 + vn(x * 2, y * 2) * 7);
        return tone(orange, 0.68 - d * 0.12 + pulp * 0.14 - (nx + ny) * 0.08);
      });
    }, orange[0]);
    part(() => {
      ell(53, 24, 6, 5.5, (x, y, nx, ny) => {
        const d = Math.sqrt(nx * nx + ny * ny);
        if (d > 0.82) return tone(banana, 0.3 - (nx + ny) * 0.2);
        return tone(banana, 0.84 - d * 0.14 - (nx + ny) * 0.14 + (Math.sin(Math.atan2(ny, nx) * 3) > 0.9 && d > 0.3 ? -0.2 : 0));
      });
      for (const [x, y] of [[52, 23], [55, 25], [52, 26.4]]) { ell(x, y, 0.7, 0.9, C("#a87820")); dot(x - 0.3, y - 0.3, C("#d8a830"), 1); }
    }, banana[0]);
  });
  const froth = [[18.6, 25, 1.3], [31, 24, 0.8], [40, 26, 1.1], [46, 24, 0.9], [26, 25.6, 0.7], [35, 25.4, 0.9], [50, 25, 0.7]];
  function scene(t, p) {
    const sw = Math.sin(p) * 2;
    draw(base);
    part(() => {
      const stripe = (x, y, q, s) => tone(paper, 0.72 - s * 0.3);
      seg(36, 34, 45 + sw * 0.5, 14, 1.7, 1.7, stripe);
      seg(45 + sw * 0.5, 14, 55 + sw, 9, 1.7, 1.7, stripe);
      for (let k = 1; k < 9; k += 2) {
        const at = q => (q < 6 ? [36 + (9 + sw * 0.5) * q / 6, 34 - 20 * q / 6] : [45 + sw * 0.5 + (10 + sw * 0.5) * (q - 6) / 3, 14 - 5 * (q - 6) / 3]);
        const a = at(k - 0.4), b = at(k + 0.4);
        seg(a[0], a[1], b[0], b[1], 1.7, 1.7, redR);
      }
      for (let k = -1; k <= 1; k++) line(43.4 + sw * 0.5 + k, 12.6 + Math.abs(k) * 0.2 + k * 0.8, 46.4 + sw * 0.5 + k, 15.4 + k * 0.4, paper[1]);
    });
    draw(cup, 0, 0, C("#8c5420"));
    scan(17, 28, 51, 30.5, (x, y) => (Math.abs(y - 29 - Math.sin(x * 0.35 + p * 2) * 0.8) < 0.35 ? juice[22] : 0));
    part(() => {
      for (let i = 0; i < 7; i++) {
        const r = 4 + Math.max(0, Math.sin(p * 2 + i * 1.7)) * 1.3 + (i % 2) * 0.6;
        ell(19 + i * 5, 23 - (i % 2), r, r * 0.85, foam);
      }
      rect(17, 23, 35, 4, (x, y) => tone(foam, 0.7 - (y - 23) * 0.09 + (vn(x * 1.3, y * 1.3) - 0.5) * 0.4));
      for (const [x, y, r] of froth) {
        ell(x, y, r, r * 0.9, (lx, ly, nx, ny) => tone(foam, 0.56 + (nx + ny) * 0.34));
        dot(x - r * 0.4, y - r * 0.4, C("#ffffff"), 1);
      }
    }, C("#c88c40"));
    part(() => {
      seg(38, 23, 40, 18, 1.7, 1.7, paper);
      seg(38.7, 21.4, 39.3, 19.8, 1.7, 1.7, redR);
    });
    for (const b of [[25, 17, 0], [33, 15, 16], [29, 19, 32]]) {
      const k = (t + b[2]) % 24, r = 1 + k / 8;
      if (k < 19) part(() => {
        ell(b[0], b[1] - k / 6, r + 0.5, r + 0.5, (lx, ly, nx, ny) => tone(foam, 0.78 - (nx + ny) * 0.16 + (nx * nx + ny * ny > 0.55 ? -0.2 : 0)));
        dot(b[0] - r * 0.4, b[1] - k / 6 - r * 0.4, C("#ffffff"), 3);
      }, C("#c88c40"));
      else spark(b[0], b[1] - 3, 2, C("#ffffff"), C("#ffe6b0"));
    }
    draw(slicesL, 0, 0, C("#8c5420"));
    for (const [x, y] of [[20, 31 + (t % 24) / 3], [47, 29 + ((t + 12) % 24) / 3]]) {
      ell(x, y + 0.4, 0.8, 1.2, C("#c4ecff")); dot(x - 0.3, y, C("#ffffff"));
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
return mix_juice_hi;
},
function(){
const balloon_arch_hi = (() => {
  // バルーンアーチ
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

  const sets = [
    R("8c2458 c8487c f078a0 ffa8c4 ffd4e4 fff4f8", 20),
    R("14587c 2c90b0 4cbcd8 8ce0f0 d0f8fc f4ffff", 20),
    R("7c4c08 b87c18 e8ac28 ffd458 fff2a8 fffce0", 20)
  ];
  const white = R("8c80a4 a89cbc d0c8dc f4f0f8 ffffff", 14);
  const made = {};
  function balloon(x, y, r, c) {
    const key = r + "/" + c;
    if (!made[key]) made[key] = layer(() => {
      const cx = 30, cy = 30, set = sets[c];
      part(() => {
        poly([[cx - 1.2, cy + r * 1.07 + 1.2], [cx, cy + r * 1.07 - 0.6], [cx + 1.2, cy + r * 1.07 + 1.2]], set[5]);
      }, set[0]);
      part(() => {
        ell(cx, cy, r, r * 1.07, (lx, ly, nx, ny, nz) => {
          let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.18;
          if (nx * 0.55 + ny * 0.75 > 0.74 && nx * nx + ny * ny < 0.86) v += 0.26;
          return tone(set, v);
        });
        ell(cx - r * 0.42, cy - r * 0.48, r * 0.17, r * 0.26, C("#ffffff"));
        dot(cx - r * 0.55, cy - r * 0.08, C("#ffffff"), r > 4 ? 2 : 1);
      }, set[0]);
    });
    draw(made[key], x - 30, y - 30, sets[c][0]);
  }
  const feet = layer(() => {
    for (const x of [11, 57]) part(() => {
      poly([[x - 6, 58], [x + 6, 58], [x + 5, 63], [x - 5, 63]], (xx, yy) => tone(white, 0.95 - (xx - x + 6) * 0.055 + (wrap(xx - x, 2.4) < 0.4 ? -0.14 : 0)));
      rect(x - 6, 57, 13, 2, (xx, yy, u, v) => tone(sets[2], (v < 0.5 ? 0.8 : 0.45) - u * 0.2));
    });
  });
  const order = [0, 14, 1, 13, 2, 12, 3, 11, 4, 10, 5, 9, 6, 8, 7];
  function scene(t, p) {
    draw(feet);
    for (const i of order) {
      const a = Math.PI + i * Math.PI / 14;
      const bx = 34 + Math.cos(a) * 23, by = 36 + Math.sin(a) * 25;
      const o = Math.sin(p * 2 + i * 0.9);
      const yy = i === 0 || i === 14 ? 49 : by;
      balloon(bx + Math.cos(a) * (i % 2 ? 2 : -1), yy + o + (i % 2 ? -1 : 1), 6.2, i % 3);
    }
    for (const b of [[11, 53, 1, 1], [57, 53, 0, 4], [13, 43, 2, 2], [55, 43, 1, 3]]) balloon(b[0], b[1] + Math.sin(p * 2 + b[3]), 5, b[2]);
    for (const b of [[18, 26, 2, 0], [50, 26, 0, 2], [28, 16, 0, 4], [41, 15, 1, 5], [11, 35, 0, 1], [57, 35, 2, 3]]) balloon(b[0] + (b[0] < 34 ? 2 : -2), b[1] + 2 + Math.sin(p * 2 + b[3] * 1.3), 3, b[2]);
    const cols = ["#ff5c94", "#30b8dc", "#ffbc20", "#a878f0"].map(h => C(h));
    for (let i = 0; i < 30; i++) {
      const y = 6 + ((i * 29) % 52 + t * 52 / N) % 52;
      const x = 6 + (i * 37) % 56 + Math.sin(p * 2 + i) * 2;
      const c = cols[i % 4];
      const flip = (Math.floor(t / 4) + i) % 3;
      if (flip === 0) { fx(x, y, c); fx(x + 0.8, y, c); }
      else if (flip === 1) { fx(x, y, c); fx(x, y + 0.8, c); }
      else { fx(x, y, c); fx(x + 0.6, y + 0.6, c); fx(x + 1.2, y + 1.2, c, 1); }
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
return balloon_arch_hi;
},
function(){
const luge_sled_hi = (() => {
  // リュージュ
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

  const ice = R("28508c 3c6aa8 5484c0 80b4e4 b0d8f4 d0ecfc ffffff", 24);
  const red = R("5c0c20 8c1c30 b01c30 d8343c ee4444 ff8c6c ffc4a8", 20);
  const blue = R("0c1c50 1c3480 2450ac 3068d8 4c88ec 80b0ff c4dcff", 20);
  const steel = R("4a5070 6a7090 98a2bc c4ccdc e8ecf8 ffffff", 14);
  const visor = R("0c1430 203c6c 3c70a8 58a8e0 a8ecff", 12);
  const skin = R("b87858 e8aa7c f8c89c ffe4cc", 8);
  const stripe = R("b08010 ffd838 fff4a0", 6);
  const racer = layer(() => {
    part(() => {
      seg(16, 49, 54, 49, 1.3, 1.3, steel);
      seg(16, 49, 10, 44, 1.3, 0.8, steel);
      line(18, 48.3, 52, 48.3, steel[13]);
      rect(22, 45, 3, 4, steel); rect(44, 45, 3, 4, steel);
    });
    part(() => {
      poly([[15, 41], [52, 41], [55, 44], [52, 46], [18, 46]], (x, y) => tone(red, (y < 43 ? 0.62 : 0.28) - (x - 15) * 0.003 + (Math.abs(y - 42.4) < 0.35 ? 0.18 : 0)));
      line(17, 41, 51, 41, red[17], 2);
      for (let x = 22; x < 50; x += 6) dot(x, 44.4, steel[11], 2);
    });
    const suit = (base, q0) => (x, y, q, s) => tone(blue, base - s * q0 + (vn(x * 1.2, y * 1.2) - 0.5) * 0.08 - (Math.abs(wrap(q * 4, 1) - 0.5) < 0.07 ? 0.1 : 0));
    part(() => {
      seg(34, 37, 23, 37, 4.4, 3.4, suit(0.5, 0.26)); seg(23, 37, 13, 36, 3.4, 2.6, suit(0.5, 0.26));
      line(32, 34.2, 15, 34.2, blue[16], 2); line(32, 39, 16, 39, blue[3], 2);
      line(31, 36, 16, 35.6, stripe[3]);
    });
    part(() => {
      poly([[9, 30], [14, 32], [15, 39], [10, 39]], (x, y) => tone(steel, 1 - (x - 9) * 0.07));
      rect(9, 35, 5, 2, red);
      line(10, 31, 14, 39, steel[1]);
    });
    part(() => {
      seg(33, 37, 46, 33, 5, 5.6, suit(0.58, 0.3));
      line(32, 33, 45, 29, blue[18], 2);
      line(33, 36, 45, 33, stripe[3], 2); line(33, 37.2, 45, 34.2, stripe[1]);
      line(34, 41, 47, 38, blue[3]);
    });
    part(() => {
      seg(45, 34, 39, 41, 2.8, 2.2, suit(0.42, 0.28));
      ell(38, 41.5, 2.5, 2.1, red);
      for (let k = -1; k <= 1; k++) line(36.4 + k, 41.8 + k * 0.4, 37.2 + k, 43, red[2]);
    });
    part(() => {
      ell(52, 27, 9, 8.5, (x, y, nx, ny, nz) => tone(red, (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.14 + (nx * 0.7 + ny * 0.7 > 0.74 ? 0.2 : 0)));
      line(46, 22, 57, 23, C("#ffffff"), 2); line(45, 23.4, 57, 24.4, stripe[3], 2);
      ell(49, 21, 2, 1.1, C("#ffffff"));
      ell(55, 29, 1.6, 1.6, steel); dot(55, 29, steel[1], 2);
    });
    part(() => {
      poly([[43, 25], [50, 24], [52, 29], [44, 31]], (x, y) => tone(visor, 0.5 - (y - 25) * 0.07 + (Math.abs(wrap(x + y * 0.8, 6) - 2) < 0.6 ? 0.45 : 0)));
      line(44, 26, 49, 25, visor[11], 2);
    });
    part(() => { ell(46, 33, 3, 2, skin); line(44.6, 33.4, 46.4, 33.6, C("#8c3448")); });
  });
  const trackBase = (x, y) => y - (48 - Math.pow((x - 36) / 31, 2) * 11);
  function scene(t, p) {
    const lean = Math.sin(p) * 0.09;
    const bob = t % 6 < 3 ? 0 : 0.5;
    const flow = t * 4;
    part(() => {
      poly([[5, 38], [18, 45], [34, 48], [50, 47], [63, 41], [63, 58], [52, 63], [16, 63], [5, 56]], (x, y) => {
        const d = trackBase(x, y);
        if (d < 2) return ice[d < 1 ? 23 : 21];
        const s = wrap(x - flow + y * 2, 16);
        let v = d < 5 ? 0.82 : d < 8 ? 0.7 : d < 12 ? 0.48 : 0.3 - (d - 12) * 0.008;
        if (d < 8 && s < 5 && wrap(y, 3) < 0.7) v = 1;
        else if (d >= 8 && d < 12 && s < 3 && wrap(y, 2) < 0.6) v += 0.2;
        if (h2(PX, PY) > 0.985) v += 0.3;
        return tone(ice, v);
      });
    });
    rot(racer, lean, 36, 46, 0, bob);
    part(() => {
      poly([[5, 53], [20, 57], [48, 57], [63, 52], [63, 58], [52, 63], [16, 63], [5, 58]], (x, y) => {
        if (y > 60) return tone(ice, 0.52 - (y - 60) * 0.06 + (wrap(x, 7) < 0.7 ? 0.2 : 0));
        if (wrap(x - flow, 12) < 2) return ice[23];
        return tone(ice, 0.82 - (y - 54) * 0.03 + (vn(x * 0.8, y * 1.6) - 0.5) * 0.14);
      });
    });
    for (let i = 0; i < 16; i++) {
      const k = ((t + i * 2) % 12) / 12;
      const x = 51 + k * 11 + (i % 3), y = 50 - Math.sin(k * 2.6) * (3 + (i % 5) * 2);
      fx(x, y, C("#ffffff"), 3);
      if (i % 2) { fx(x + 0.9, y, C("#90ccf4"), 2); fx(x, y - 0.9, C("#90ccf4"), 2); fx(x - 1, y + 0.7, C("#c4e4fa"), 1); }
    }
    for (const l of [[58, 20, 0], [56, 14, 5], [46, 10, 9], [62, 32, 3], [30, 20, 7]]) {
      const o = (t * 2 + l[2]) % 12;
      for (let k = 0; k < 6.5; k += 0.45) fx(l[0] - 6 + o / 2 + k, l[1], C(k < 3 ? "#68b0ec" : "#c4e4fa"), k < 1.5 ? 1 : 2);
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
return luge_sled_hi;
},
function(){
const ittan_momen_hi = (() => {
  // 一反木綿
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

  const cloth = R("8478a0 b0a4be d4cbd6 e4ded8 f2eee6 fffdf6 ffffff", 26);
  const blush = C("#f8a8a8"), dk = C("#251728"), lip = C("#8c3448");
  const weave = (x, y, v) => tone(cloth, v + (((PX & 3) === 0) !== ((PY & 3) === 0) ? -0.055 : 0) + (vn(x * 1.4, y * 0.35) - 0.5) * 0.08);
  function scene(t, p) {
    const mid = x => 32 + Math.sin(x * 0.17 - p * 2) * (2 + Math.max(0, x - 14) * 0.13);
    const slope = x => Math.cos(x * 0.17 - p * 2);
    const half = x => (x < 26 ? 10 : 10 - (x - 26) * 0.14);
    const hb = Math.sin(p * 2) * 1.5;
    const tx = 55, ty = mid(55);
    part(() => {
      const spin = Math.sin(p * 2) * 0.5;
      for (let k = 0; k <= 36; k++) {
        const u = k / 36;
        const a = Math.PI / 2 - u * (Math.PI * 1.55 + spin);
        const r = 8 - u * 4.6, rr = 3.4 - u * 1.6;
        ell(tx + Math.cos(a) * r, ty - 4 + Math.sin(a) * r, rr, rr, (x, y, nx, ny) => weave(x, y, 0.76 - (nx + ny) * 0.14 - (u > 0.3 && u < 0.7 ? 0.2 : 0)));
      }
    });
    const hand = (x0, y0, x1, y1, base) => {
      seg(x0, y0, x1, y1, 2.7, 1.9, (x, y, q, s) => weave(x, y, base - s * 0.16));
      ell(x1, y1, 3, 2.9, (x, y, nx, ny, nz) => weave(x, y, base + (nz - 0.6) * 0.3 - (nx + ny) * 0.14));
      for (let k = -1; k <= 1; k++) {
        const a = Math.atan2(y1 - y0, x1 - x0) + k * 0.6;
        seg(x1 + Math.cos(a) * 1.6, y1 + Math.sin(a) * 1.6, x1 + Math.cos(a) * 4, y1 + Math.sin(a) * 4, 1.1, 0.7, (x, y, q, s) => weave(x, y, base - s * 0.14));
      }
    };
    part(() => hand(24, mid(24) - 6, 30, mid(24) - 15 + hb, 0.48), cloth[2]);
    part(() => {
      scan(6, 16, 56.5, 48, (x, y) => {
        if (x < 6.5 || x > 56.5) return 0;
        const h = half(x) * (x < 14 ? Math.sqrt(Math.max(0.05, 1 - Math.pow((14 - x) / 8, 2))) : 1);
        const d = (y - mid(x)) / (h + 0.4);
        if (d < -1 || d > 1) return 0;
        const s = slope(x), flat = clamp((x - 16) / 14, 0, 1);
        let v = 0.8 + s * 0.2 * flat - d * 0.1 - (1 - flat) * 0.01;
        if (d > 0.55) v -= 0.18 + (d - 0.55) * 0.2;
        else if (d < -0.72) v += 0.16;
        const fold = Math.sin(x * 0.45 - p * 4 + d * 2.4);
        if (x > 24 && fold > 0.86) v -= 0.12;
        if (x > 30 && Math.abs(Math.abs(d) - 0.82) < 0.04 && wrap(x, 2.4) < 1.4) v -= 0.16;
        return weave(x, y, v);
      });
    });
    const ey = mid(16) - 3;
    const blink = t > 30 && t < 34;
    for (const x of [13, 23]) {
      if (blink) { line(x - 2.4, ey, x, ey + 0.8, dk, 2); line(x, ey + 0.8, x + 2.4, ey, dk, 2); continue; }
      ell(x, ey, 3, 3.8, (lx, ly, nx, ny) => (ny > 0.45 && Math.abs(nx) < 0.7 ? C("#5c3050") : dk));
      ell(x - 0.7, ey - 1.6, 1.2, 1.4, C("#ffffff"));
      dot(x + 1.2, ey + 2, C("#ff9c50"), 3);
      line(x - 2.4, ey - 5, x + 2, ey - 5.4, cloth[4]);
    }
    for (const x of [10, 26]) ell(x, ey + 6, 2.3, 1.5, (lx, ly, nx, ny) => (nx * nx + ny * ny > 0.4 && ((PX + PY) & 1) ? 0 : blush));
    line(16, ey + 5, 17.2, ey + 6, lip, 2); line(17.2, ey + 6, 18.8, ey + 6, lip, 2); line(18.8, ey + 6, 20, ey + 5, lip, 2);
    part(() => hand(27, mid(27) + 3, 35, mid(27) + 13 - hb, 0.76), cloth[2]);
    for (const w of [[6, 13, 0], [30, 9, 11], [10, 54, 19], [38, 56, 5]]) {
      const o = (t + w[2]) % 24;
      if (o > 18) continue;
      for (let k = 0; k < 6.6; k += 0.45) fx(w[0] + o + k, w[1] + Math.sin((k + o) * 0.6), C(k < 3 ? "#8ccce8" : "#c8ecfa"), k < 1.2 ? 1 : 2);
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
return ittan_momen_hi;
},
function(){
const sombrero_hi = (() => {
  // ソンブレロ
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

  const straw = R("5c3408 96601c bc842c dcac48 f0cc6c fce898 fff8c8", 24);
  const red = R("5c0c18 8c1c30 d8343c ff7a68 ffc0a8", 12);
  const green = R("0c3c28 14643c 2ca054 70dc80 c4f8b8", 12);
  const gold = R("a87410 e8a820 ffd838 fff6c0", 8);
  const step = Math.PI * 2 / 8;
  // つばと山の藁の編み目（q は放射方向、r は同心円方向）
  const braid = (q, r, v) => {
    const row = Math.floor(r), f = r - row, g = wrap(q + (row & 1) * 0.5, 1);
    let k = v + Math.sin(f * Math.PI) * 0.12 - 0.08;
    if (f < 0.18) k -= 0.14;
    else if (g < 0.22) k -= 0.1;
    return tone(straw, k + (h2(PX, PY) - 0.5) * 0.07);
  };
  const made = [];
  const hat = n => made[n] || (made[n] = layer(() => {
    const spin = n / 24 * step * 2, cy = 40;
    part(() => {
      ell(34, cy + 1.4, 29, 13, (x, y, nx, ny) => tone(straw, 0.2 - nx * 0.1 + (wrap(x, 1.6) < 0.5 ? -0.08 : 0)));
      ell(34, cy - 1, 29, 13, (x, y, nx, ny) => {
        const d = Math.sqrt(nx * nx + ny * ny), a = Math.atan2(ny, nx);
        const shade = 0.66 - nx * 0.16 - ny * 0.06;
        if (d > 0.93) return tone(straw, shade + (ny < 0 ? 0.28 : 0.14) + Math.sin((a - spin) * 64) * 0.09);
        if (d > 0.72) {
          const u = wrap((a - spin) / step * 2, 1);
          const zig = 0.825 + (Math.abs(u - 0.5) - 0.25) * 0.3;
          if (Math.abs(d - zig) < 0.045) return tone(red, shade - 0.08 + (Math.abs(d - zig) < 0.015 ? 0.22 : 0));
          if (Math.abs(d - zig + 0.09) < 0.03) return tone(green, shade - 0.04);
          if (Math.abs(u - 0.5) < 0.1 && Math.abs(d - 0.895) < 0.018) return tone(gold, shade + 0.1);
          return braid((a - spin) * 12, d * 20, shade + (ny < 0 ? 0.1 : 0));
        }
        if (d > 0.66) return tone(straw, 0.22 - nx * 0.1);
        return braid((a - spin) * 9, d * 17, shade - 0.04 - (d < 0.5 && ny > 0 ? 0.14 : 0));
      });
    });
    part(() => {
      poly([[22, cy - 2], [25, 17], [28, 10], [34, 7], [40, 10], [43, 17], [46, cy - 2]], (x, y) => {
        const u = (x - 34) / 12;
        const a = Math.asin(clamp(u, -1, 1));
        return braid((a - spin) * 6, y / 1.8 - Math.cos(a) * 0.8, 0.64 - u * 0.34);
      });
      ell(34, cy - 2, 12, 4, (x, y) => braid(x * 0.6, y, 0.52 - (x - 34) / 30));
      ell(34, 10, 5, 3, (x, y, nx, ny) => braid(Math.atan2(ny, nx) * 3, Math.hypot(nx, ny) * 3, 0.74 - (nx + ny) * 0.16));
    });
    scan(22, cy - 11, 46, cy + 1, (x, y) => {
      const s = (x - 34) / 12.2;
      if (Math.abs(s) > 1) return 0;
      const a = Math.asin(s);
      const u = wrap((a - spin) / step, 1);
      const d = y - (cy - 7 + Math.cos(a) * 2);
      const shade = 0.64 - s * 0.3;
      if (d < -3 || d >= 4.6) return 0;
      if (d < -2 || d >= 3.6) return tone(gold, shade + (wrap((a - spin) * 14, 1) < 0.4 ? -0.3 : 0.12));
      const z = -1 + Math.abs(u - 0.5) * 6;
      if (d >= z && d < z + 1.6) return tone(red, shade);
      if (Math.abs(u - 0.5) < 0.1 && d > 1.4 && d < 2.8) return gold[7];
      return tone(green, shade + (d < z ? -0.06 : 0));
    });
  }));
  function scene(t, p) {
    const spin = t / N * step * 2;
    const bob = Math.sin(p * 2);
    const cy = 40 + bob;
    const tassel = a => {
      const x = 34 + Math.cos(a) * 25, y = cy + 2 + Math.sin(a) * 11;
      const s = Math.sin(p * 4 + a * 2) * 2 + Math.cos(a) * 1.5;
      const col = wrap(Math.floor((a - spin) / step + 0.5), 2) ? red : green;
      part(() => {
        line(x, y, x + s, y + 4, straw[3], 2);
        ell(x + s, y + 5, 2.4, 2.4, col);
        dot(x + s - 0.8, y + 4.2, col[11]);
        line(x + s - 1.2, y + 7, x + s - 1.6, y + 9.4, col[6], 2);
        line(x + s, y + 7, x + s, y + 9, col[8], 2);
        line(x + s + 1.2, y + 7, x + s + 1.6, y + 8.4, col[9], 2);
        line(x + s - 1.4, y + 6.6, x + s + 1.4, y + 6.6, gold[5]);
      }, col[0]);
    };
    const angles = [];
    for (let i = 0; i < 8; i++) angles.push((i * step + spin) % (Math.PI * 2));
    for (const a of angles) if (Math.sin(a) < 0) tassel(a);
    draw(hat(t % 24), 0, bob);
    for (const a of angles) if (Math.sin(a) >= 0) tassel(a);
    if (t % 24 < 8) spark(27, 14 + bob, t % 24 < 4 ? 2 : 1, C("#fff6b0"));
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
return sombrero_hi;
},
function(){
const warthog_hi = (() => {
  // イボイノシシ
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

  const skin = R("2c2028 4c3c40 6e5a58 8c7670 a89088 c4aca0 e0ccc0", 24);
  const mane = R("10090e 1c1218 33222c 543c44 7c5c60", 12);
  const snout = R("6c3c48 8c5c64 b07c7c d09c94 ecc0b0 ffe0d0", 16);
  const tusk = R("a89070 c8b490 e0d0ac f4ead0 fff8e4 ffffff", 14);
  const wart = R("4c3c40 6e5a58 a89088 d8c4b4 f4e4d8", 12);
  const hide = (x, y, v) => tone(skin, v + (vn(x * 0.9, y * 0.9) - 0.5) * 0.18 + (h2(PX, PY) > 0.95 ? -0.12 : h2(PX, PY) < 0.03 ? 0.14 : 0));
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.64 + 0.22;
  const round = add => (x, y, nx, ny, nz) => hide(x, y, lit(nx, ny, nz) + add);
  const trunk = layer(() => {
    part(() => {
      ell(43, 39, 16, 12, round(0));
      for (let k = 0; k < 18; k++) {
        const x = 34 + h2(k, 21) * 21, y = 32 + h2(k, 22) * 14;
        line(x, y, x + 1.6, y + 0.8, skin[k % 3 ? 6 : 15]);
      }
      for (const k of [0, 1, 2]) line(52 - k * 2, 33 + k * 2, 55 - k * 2, 40 + k * 2, skin[7]);
    });
  });
  const head = layer(() => {
    part(() => { poly([[29, 26], [35, 13], [36, 27]], (x, y) => hide(x, y, 0.3 - (x - 32) * 0.02)); });
    part(() => {
      ell(24, 35, 13, 13, round(0.04));
      poly([[14, 31], [27, 30], [20, 52], [7, 50]], (x, y) => hide(x, y, 0.8 - (x - 7) * 0.022 - (y - 30) * 0.006));
      ell(14, 37, 6, 9, round(0.08));
      for (let k = 0; k < 3; k++) { line(11 + k, 40 + k * 2, 18 + k, 39 + k * 2.4, skin[8]); }
    });
    part(() => {
      ell(12, 49, 7, 5.5, (x, y, nx, ny, nz) => tone(snout, (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.7 + 0.22 + (vn(x * 1.6, y * 1.6) - 0.5) * 0.14));
      for (const [x, y] of [[9, 49], [14, 50]]) { ell(x, y, 1.3, 1.7, C("#3c2030")); dot(x - 0.3, y + 0.8, snout[5], 1); }
    }, snout[0]);
    part(() => { ell(26, 41, 3.7, 3.1, wart); dot(25, 39.8, wart[11]); }, skin[2]);
    part(() => { ell(14, 35, 2.5, 2.3, wart); dot(13.4, 34.4, wart[11]); }, skin[2]);
    line(17, 28, 23, 30, mane[2], 4);
    line(17, 26.4, 22.6, 28.2, skin[17]);
    part(() => {
      seg(18, 47, 24, 48, 2.4, 1.9, tusk);
      seg(24, 48, 27, 44, 1.9, 1.3, tusk);
      seg(27, 44, 26, 39, 1.3, 0.45, tusk);
      line(19, 49, 24, 49, tusk[2]);
      line(19, 46, 24, 47, tusk[13]);
    }, tusk[0]);
    part(() => {
      seg(7, 46, 4, 42, 1.6, 1.1, tusk);
      seg(4, 42, 7, 38, 1.1, 0.45, tusk);
    }, tusk[0]);
  });
  function scene(t, p) {
    const bob = Math.abs(Math.sin(p * 4)) * 2 - 1;
    const sw = Math.sin(p * 4);
    const leg = (x, ph, base) => {
      const s = Math.sin(p * 4 + ph), lift = Math.max(0, Math.cos(p * 4 + ph)) * 4;
      part(() => {
        const fx0 = x + s * 4, fy = 58 - lift;
        seg(x, 45 + bob, fx0, fy, 3.6, 2.2, (lx, ly, q, c) => hide(lx, ly, base - (lx - x - s * 4 * q) * 0.06 - (q > 0.8 ? 0.08 : 0)));
        rect(fx0 - 3, fy, 6, 3, (lx, ly, u, v) => tone(mane, 0.6 - u * 0.3 - v * 0.2));
        line(fx0, fy + 1, fx0, fy + 2.4, mane[0], 2);
        line(x - 1.4, 46 + bob, fx0 - 1.2, fy - 2, skin[base > 0.4 ? 17 : 9]);
      });
    };
    leg(30, Math.PI, 0.26);
    leg(52, 0, 0.26);
    const tx = 59 + sw * 1.5;
    part(() => {
      seg(55, 35 + bob, 60, 29 + bob, 1.4, 1.2, (x, y) => hide(x, y, 0.42));
      seg(60, 29 + bob, tx, 17 + bob, 1.2, 1, (x, y, q, s) => hide(x, y, 0.42 - s * 0.2));
    });
    part(() => {
      ell(tx, 14 + bob, 3, 4.6, (x, y, nx, ny) => tone(mane, 0.44 - (nx + ny) * 0.24 + (Math.sin((x - tx) * 4) > 0.5 ? 0.2 : 0)));
      for (let k = -1; k <= 1; k++) line(tx + k * 1.4, 11 + bob, tx + k * 2.4, 8 + bob + Math.abs(k), mane[3]);
    }, mane[0]);
    draw(trunk, 0, bob);
    leg(36, 0, 0.54);
    leg(49, Math.PI, 0.54);
    part(() => {
      for (let i = 0; i < 11; i++) {
        const x = 22 + i * 2.9, y = 21 + Math.max(0, i - 3) * 1.1 + bob;
        const o = Math.sin(p * 4 - i * 0.6) * 1.2;
        const ty = y - 5 + (i > 7 ? 2 : 0);
        poly([[x - 3, y + 8], [x + 3 + o, ty], [x + 4, y + 8]], (lx, ly) => tone(mane, (i % 2 ? 0.36 : 0.18) + (ly < y ? 0.12 : 0) + (wrap(lx * 1.4 - ly * 0.6, 2) < 0.5 ? 0.18 : 0)));
        line(x, y + 4, x + 2.4 + o, ty + 1, mane[i % 2 ? 9 : 6]);
      }
    });
    draw(head, 0, bob);
    ell(20.5, 32 + bob, 2.5, 2.5, C("#1c1018"));
    ell(19.8, 31.2 + bob, 0.9, 0.9, C("#ffffff")); dot(21.6, 33.2 + bob, C("#a86c30"), 2);
    const ey = 13 + bob + sw;
    part(() => {
      poly([[26, 26 + bob], [23, ey], [34, 24 + bob]], (x, y) => hide(x, y, 0.66 - (x - 26) * 0.02));
      poly([[27, 24 + bob], [25, ey + 4], [31, 23 + bob]], (x, y) => tone(snout, 0.72 - (x - 27) * 0.08));
      line(27, 23 + bob, 25.6, ey + 6, snout[13]);
    }, skin[1]);
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 4) % 12) / 12;
      const x = 55 + k * 7, y = 59 - k * 4, r = 2.4 - k * 1.3;
      for (let yy = -r; yy <= r; yy += 0.45) for (let xx = -r * 1.4; xx <= r * 1.4; xx += 0.45) {
        if (xx * xx / 1.96 + yy * yy > r * r || h2(Math.round(xx * 5) + i, Math.round(yy * 5)) < k * 0.9) continue;
        fx(x + xx, y + yy, C(yy < -0.3 ? "#f0dcb4" : "#c8a878"), 1);
      }
    }
    for (let q = 0; q < 3; q++) {
      const x = 16 + q * 18 + (48 - t) % 12;
      for (let k = 0; k < 2.4; k += 0.45) fx(x + k, 62.4, C("#a88c68"), 1);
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
return warthog_hi;
},
function(){
const kushikatsu_hi = (() => {
  // 串カツの盛り合わせ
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

  const batter = R("5c2808 8a4410 b86a14 dc9420 f4bc38 ffe070 fff2a8", 24);
  const sauce = R("140604 3c1408 5c200c 8a3418 b85828 e89058", 16);
  const silver = R("4a5070 6a7494 8892b0 a4aec8 d0d8e8 f4f8ff", 20);
  const pot = R("241008 3c1c18 5c2c20 8a442c b86840 e09868 ffd0a8", 20);
  const bamboo = R("8c6428 c49850 ecd098 fff0c8", 10);
  const paper = R("c8b898 f4e8d0 fffcf0", 8);
  const mark = C("#c8343c");
  // 衣のざくざくした表面
  const fry = (x, y, v) => {
    const n = vn(x * 1.3, y * 1.3), m = vn(x * 2.6 + 9, y * 2.6 + 4);
    return tone(batter, v + (n - 0.5) * 0.42 + (m > 0.7 ? 0.18 : m < 0.28 ? -0.16 : 0));
  };
  function stick(x0, y0, x1, y1) {
    part(() => seg(x0, y0, x1, y1, 0.9, 0.9, bamboo), bamboo[0]);
  }
  function katsu(x0, y0, x1, y1, r) {
    part(() => {
      for (let i = 0; i <= 5; i++) {
        const u = i / 5, rr = r + (i % 2) * 0.7;
        ell(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, rr, rr, (x, y, nx, ny, nz) => fry(x, y, (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.52 + 0.32));
      }
      for (let i = 0; i < 16; i++) {
        const u = (i + 0.5) / 16;
        const ox = ((i * 5) % 7) - 3, oy = ((i * 3) % 5) - 2;
        const x = x0 + (x1 - x0) * u + ox * 0.9, y = y0 + (y1 - y0) * u + oy * 0.9;
        dot(x, y, batter[i % 3 === 0 ? 22 : i % 3 === 1 ? 7 : 18]);
        dot(x + 0.5, y + 0.7, batter[6], 1);
      }
    }, C("#6a300c"));
  }
  const tray = layer(() => {
    part(() => {
      poly([[11, 34], [52, 34], [46, 60], [4, 60]], silver);
      poly([[13, 36], [49, 36], [44, 57], [7, 57]], (x, y) => tone(silver, y < 39 ? 0.22 : 0.56 - (x - 13) * 0.003 + (y - 39) * 0.006 + (wrap(x * 3 + y * 0.2, 2) < 0.5 ? 0.06 : 0)));
      line(11, 34, 52, 34, silver[19], 2);
      poly([[4, 60], [46, 60], [46, 63], [5, 63]], (x, y) => tone(silver, 0.34 - (y - 60) * 0.05 + (wrap(x, 14) < 1.4 ? 0.3 : 0)));
      poly([[46, 60], [52, 34], [52, 37], [46, 63]], silver[3]);
      line(4, 60, 46, 60, silver[18]);
    });
  });
  const skewers = layer(() => {
    [0, 9, 18].forEach((o, i) => {
      const x = 13 + o;
      stick(x - 4, 59 - i, x + 1, 52);
      stick(x + 14, 33, x + 19, 27);
      katsu(x + 1, 52 - i, x + 13, 36, 3.8);
    });
  });
  const jar = layer(() => {
    part(() => {
      ell(52, 50, 11, 12, (x, y, nx, ny, nz) => tone(pot, (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.68 + 0.2 + (vn(x * 0.6, y * 0.6) - 0.5) * 0.14));
      rect(43, 40, 19, 4, (x, y, u) => tone(pot, 0.5 - u * 0.3));
      ell(46, 46, 1.2, 3, pot[17]);
    });
    part(() => {
      ell(52, 40, 11, 4, (x, y, nx, ny) => tone(pot, 0.66 - nx * 0.2 - ny * 0.16));
      ell(52, 40, 8.5, 2.8, (x, y, nx, ny) => tone(sauce, ny < -0.3 ? 0.02 : 0.2 + (Math.abs(Math.hypot(nx, ny) - 0.55) < 0.1 && nx < 0 ? 0.3 : 0)));
    });
    part(() => {
      rect(46, 48, 12, 8, (x, y, u, v) => tone(paper, 0.85 - u * 0.4 - v * 0.15));
      line(48, 49.6, 55, 49.6, mark, 2); line(48, 53.6, 55, 53.6, mark, 2);
      ell(51.6, 51.6, 1.3, 1.3, mark); dot(51.6, 51.6, paper[7]);
    }, C("#6a300c"));
  });
  function scene(t, p) {
    draw(tray, 0, 0, 0);
    const s = wrap(t * 2, 48);
    scan(13, 36, 49, 57, (x, y) => {
      const i = PY * D + PX;
      if (T.d[i] !== tray.d[i] || !tray.d[i]) return 0;
      const q = wrap(x + y - s, 48);
      return q < 2.5 && y >= 36.5 ? silver[19] : q < 4 && ((PX + PY) & 1) ? silver[17] : 0;
    });
    draw(skewers, 0, 0, C("#6a300c"));
    draw(jar);
    const lift = (0.5 - 0.5 * Math.cos(p)) * 15;
    const bx = 52, by = 40 - lift;
    stick(bx + 3, by - 16, bx + 7, Math.max(4, by - 24));
    part(() => {
      for (let i = 0; i <= 5; i++) {
        const u = i / 5, rr = 4 + (i % 2) * 0.6;
        ell(bx + 3 - u * 3, by - 14 + u * 15, rr, rr, (x, y, nx, ny, nz) => {
          if (y > by - 7 + Math.sin(x * 1.3) * 1.5) {
            const gl = nx < -0.35 && nx > -0.62 && nz > 0.5 ? 0.34 : 0;
            return tone(sauce, 0.42 - (x - bx) * 0.07 + gl);
          }
          return fry(x, y, 0.68 - (x - bx) * 0.075);
        });
      }
      dot(bx + 1, by - 14, batter[23]); dot(bx + 4, by - 11, batter[23]);
      line(bx - 1.4, by - 3.4, bx - 1.4, by - 0.6, sauce[14], 2); dot(bx - 1.4, by - 4.6, C("#fff0d0"));
    }, C("#4a1c08"));
    if (lift < 5) {
      part(() => {
        ell(52, 40, 11, 4, (x, y, nx, ny) => (y >= 41 ? tone(pot, (y >= 43 ? 0.5 : 0.72) - nx * 0.2) : 0));
        rect(43, 43, 19, 3, (x, y, u) => tone(pot, 0.5 - u * 0.3));
      });
    }
    if (lift > 4) {
      const d = (t % 8) / 8;
      const y = by + 4 + d * d * (33 - by);
      if (y < 39) {
        part(() => {
          ell(bx, y + 0.6, 1.1, 1.3, sauce[6]);
          poly([[bx - 0.9, y + 0.4], [bx, y - 1.8], [bx + 0.9, y + 0.4]], sauce[6]);
        }, sauce[1]);
        dot(bx - 0.4, y + 0.2, sauce[14], 1);
      }
    } else {
      const k = t % 6;
      fx(44 - k / 2, 37 - k / 3, sauce[9], 3); fx(61 + k / 3, 37 - k / 3, sauce[9], 3);
    }
    if (t % 24 < 8) spark(22, 40, t % 24 < 4 ? 2 : 1, C("#fff6b0"));
    if ((t + 12) % 24 < 8) spark(38, 39, 1, C("#fff6b0"));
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
return kushikatsu_hi;
}
]);
