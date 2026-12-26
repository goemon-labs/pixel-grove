window.pixelBatch("5971-hi",[
function(){
const crab_pot_hi = (() => {
  // 沈めて捕るカニかご　12fps・24コマ
  const size = 164, N = 24, Z = 2.22, OFF = 82 - 34 * Z, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const screen = mk(), tmp = mk(), post = [];
  let T = screen;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sm(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  // 暗→明の色の並びを作る
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const C = h => hex("#" + h);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.5) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 模様の元になるざらつき表
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function h2(x, y) { return NT[((x & 63) | ((y & 63) << 6))]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す。X,Yは画素）
  const wood = (X, Y) => { const s = Math.sin(Y * 0.95 + vn(X * 0.05, Y * 0.16) * 9); return (s > 0.75 ? -0.14 : s < -0.85 ? 0.08 : 0) + (vn(X * 0.3, Y * 0.9) - 0.5) * 0.1; };
  const woodV = (X, Y) => wood(Y, X);
  const stone = (X, Y) => (vn(X * 0.16, Y * 0.16) - 0.5) * 0.16 + (h2(X, Y) > 0.9 ? 0.09 : h2(X, Y) < 0.08 ? -0.1 : 0);
  const cloth = (X, Y) => (((X >> 1) + (Y >> 1)) & 1 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.07;
  const metal = (X, Y) => { const s = Math.sin((X - Y * 0.5) * 0.16); return (s > 0.86 ? 0.14 : s < -0.9 ? -0.08 : 0) + (vn(X * 0.6, Y * 0.06) - 0.5) * 0.06; };
  const soft = (X, Y) => (vn(X * 0.12, Y * 0.12) - 0.5) * 0.09;
  const fur = (X, Y) => (vn((X + Y * 0.45) * 0.62, Y * 0.17) - 0.5) * 0.24;
  // 光は左上から
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.26, 0, 1); }
  // 丸い面の塗り
  function S(r, tx, bias) {
    bias = bias || 0;
    return (nx, ny, nz, lx, ly, X, Y) => pick(r, lt(nx, ny, nz) + bias + (tx ? tx(X, Y) : 0), X, Y);
  }
  // 平らな面の塗り（v0を基準に右と下へ向かって暗くする）
  function F(r, v0, gx, gy, tx) {
    return (lx, ly, X, Y) => pick(r, v0 - (lx - 34) * (gx || 0) - (ly - 34) * (gy || 0) + (tx ? tx(X, Y) : 0), X, Y);
  }

  const PX = v => OFF + v * Z, LX = X => (X + 0.5 - OFF) / Z;
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3 || !c) return;
    T.d[Y * size + X] = c;
    if (X < T.x0) T.x0 = X;
    if (X > T.x1) T.x1 = X;
    if (Y < T.y0) T.y0 = Y;
    if (Y > T.y1) T.y1 = Y;
  }
  function has(lx, ly) { return screen.d[Math.floor(PX(ly)) * size + Math.floor(PX(lx))] !== 0; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(size - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PX(y0))), yb = Math.min(size - 3, Math.ceil(PX(y1)));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = LX(Y);
      for (let X = xa; X <= xb; X++) {
        const c = fn(LX(X), ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function rect(x, y, w, h, fn) {
    const flat = typeof fn === "number";
    const xa = Math.round(PX(x)), xb = Math.max(xa + 1, Math.round(PX(x + w)));
    const ya = Math.round(PX(y)), yb = Math.max(ya + 1, Math.round(PX(y + h)));
    for (let Y = ya; Y < yb; Y++) for (let X = xa; X < xb; X++) put(X, Y, flat ? fn : fn(LX(X), LX(Y), X, Y));
  }
  // 楕円。fnが数値ならベタ塗り、rotは傾き
  function ell(cx, cy, rx, ry, fn, rot) {
    const flat = typeof fn === "number", co = rot ? Math.cos(rot) : 1, si = rot ? Math.sin(rot) : 0;
    const R = rot ? Math.max(rx, ry) : 0, ex = rot ? R : rx, ey = rot ? R : ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, X, Y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * co + dy * si) / rx, ny = (dy * co - dx * si) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return fn;
      return fn(nx * co - ny * si, nx * si + ny * co, Math.sqrt(1 - d), lx, ly, X, Y, d);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), lx, ly, X, Y, t, ss);
    });
  }
  function tube(pts, r0, r1, fn) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) cap(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, fn);
  }
  // 多角形（走査線で塗る）
  function poly(p, fn) {
    const flat = typeof fn === "number";
    const q = p.map(v => [PX(v[0]), PX(v[1])]);
    let a = 1e9, b = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); }
    for (let Y = Math.max(2, Math.floor(a)); Y <= Math.min(size - 3, Math.ceil(b)); Y++) {
      const yc = Y + 0.5, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yc) !== (v[1] > yc)) xs.push((v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X < xs[k + 1] - 0.5; X++) put(X, Y, flat ? fn : fn(LX(X), LX(Y), X, Y));
      }
    }
  }
  // 線（wは画素の太さ）
  function ln(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n - (w - 1) / 2), Y = Math.floor(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(X + k, Y + j, c);
    }
  }
  function path(pts, c, w) { for (let k = 0; k + 1 < pts.length; k++) ln(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], c, w); }
  function dot(lx, ly, c, w) {
    w = w || 1;
    const X = Math.floor(PX(lx) - (w - 1) / 2), Y = Math.floor(PX(ly) - (w - 1) / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(X + k, Y + j, c);
  }
  function ink(c, k) { return pack(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  const WHITE = pack(255, 252, 240), DARK = pack(30, 14, 46);
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 重なる部品：ふちに濃い線を付け、左上を明るく右下を暗くする。ol=false で線なし
  function part(fn, ol, bev) {
    const main = T;
    reset(tmp);
    T = tmp;
    fn();
    T = main;
    if (tmp.x1 < 0) return;
    const d = tmp.d, out = T.d, W = size, b = bev === undefined ? 1 : bev;
    const xa = Math.max(2, tmp.x0 - 1), xb = Math.min(W - 3, tmp.x1 + 1), ya = Math.max(2, tmp.y0 - 1), yb = Math.min(W - 3, tmp.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
        let c = d[i];
        if (c) {
          if (b) {
            if (!d[i - W - 1]) c = mix(c, WHITE, 0.3 * b);
            else if (!d[i + W + 1]) c = mix(c, DARK, 0.32 * b);
            else if (!d[i - 2 * W - 2]) c = mix(c, WHITE, 0.14 * b);
            else if (!d[i + 2 * W + 2]) c = mix(c, DARK, 0.16 * b);
          }
          out[i] = c;
        } else if (ol !== false) {
          const n = d[i - 1] || d[i + 1] || d[i - W] || d[i + W];
          if (n) out[i] = typeof ol === "number" ? ol : ink(n, 0.26);
        }
      }
    }
    if (xa < T.x0) T.x0 = xa;
    if (xb > T.x1) T.x1 = xb;
    if (ya < T.y0) T.y0 = ya;
    if (yb > T.y1) T.y1 = yb;
  }
  // 動かない絵は先に描いておく
  function cache(fn) {
    const L = mk(), main = T;
    T = L;
    fn();
    T = main;
    return L;
  }
  // 描いておいた層を重ねる。dx,dyは論理座標、angは(px,py)を中心にした回転
  function use(L, dx, dy, ang, px, py) {
    if (L.x1 < 0) return;
    const tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    if (!ang) {
      const xa = Math.max(L.x0, 2 - tx), xb = Math.min(L.x1, size - 3 - tx), ya = Math.max(L.y0, 2 - ty), yb = Math.min(L.y1, size - 3 - ty), out = T.d, src = L.d, sh = ty * size + tx;
      for (let y = ya; y <= yb; y++) for (let x = xa, i = y * size + xa; x <= xb; x++, i++) { const c = src[i]; if (c) out[i + sh] = c; }
      if (xa + tx < T.x0) T.x0 = xa + tx;
      if (xb + tx > T.x1) T.x1 = xb + tx;
      if (ya + ty < T.y0) T.y0 = ya + ty;
      if (yb + ty > T.y1) T.y1 = yb + ty;
      return;
    }
    const cx = PX(px), cy = PX(py), ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - cx, v = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const x = cx + tx + u * ca - v * sa, y = cy + ty + u * sa + v * ca;
      a = Math.min(a, x); e = Math.max(e, x); b = Math.min(b, y); f = Math.max(f, y);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const u = x + 0.5 - cx - tx, v = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + u * ca + v * sa), sy = Math.floor(cy - u * sa + v * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) put(x, y, c);
      }
    }
  }
  // 輪郭の外に載せる粒と光
  function gl(lx, ly, c, w) { post.push([Math.floor(PX(lx)), Math.floor(PX(ly)), c, w || 2]); }
  function spark(lx, ly, r, c1, c2) {
    const X = Math.floor(PX(lx)), Y = Math.floor(PX(ly)), R = Math.round(r * Z);
    c2 = c2 || WHITE;
    post.push([X - 1, Y - 1, c2, 3]);
    for (let k = 2; k <= R; k++) {
      const c = k <= R * 0.55 ? c2 : c1;
      post.push([X - k, Y, c, 1], [X + k, Y, c, 1], [X, Y - k, c, 1], [X, Y + k, c, 1]);
    }
    post.push([X - 2, Y - 2, c1, 1], [X + 2, Y - 2, c1, 1], [X - 2, Y + 2, c1, 1], [X + 2, Y + 2, c1, 1]);
  }
  function finish() {
    const d = screen.d, W = size;
    data.fill(0);
    for (let y = screen.y0 - 1; y <= screen.y1 + 1; y++) {
      for (let x = screen.x0 - 1, i = y * W + x; x <= screen.x1 + 1; x++, i++) {
        const c = d[i];
        if (c) { data[i] = c; continue; }
        const n = d[i - W] || d[i - 1] || d[i + 1] || d[i + W];
        if (n) data[i] = ink(n, 0.2);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let k = 0; k < q[3]; k++) {
        const x = q[0] + k, y = q[1] + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) data[y * W + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const iron = ramp("14101e 251728 4a4a68 77789a a9adc4 d4d9e6", 16), rope = ramp("4a2418 73381f a05a2c cc8447 eab676", 10), twine = ramp("8a6a5a c9a98f ecd2b8");
  const crab = ramp("4a0814 6e0f1e a3162a d02432 ec4a3c ff8a6a ffc0a0", 18), buoy = ramp("6e0f1e a3162a d02432 ec4a3c ff8a6a ffe0d0", 16), white = ramp("77789a a9adc4 d4d9e6 ffffff", 12);
  const deep = ramp("0a1030 14204a 1d2a5c 2b4d9c", 10), bubble = ramp("3d7fd6 8ed0f8 d8f4ff ffffff"), K = C("251728"), pink = C("f57aa0");
  const net = (X, Y) => (((X + Y) % 9 === 0) || ((X - Y + 900) % 9 === 0));
  const back = cache(() => {
    part(() => {
      const fill = (lx, ly, X, Y) => pick(deep, 0.3 + (ly - 32) * 0.008 - Math.abs(lx - 33) * 0.008 + soft(X, Y), X, Y);
      ell(33, 53, 29, 9, (nx, ny, nz, lx, ly, X, Y) => fill(lx, ly, X, Y));
      poly([[4, 53], [8, 32], [59, 32], [63, 53]], fill);
    }, false, 0);
    ell(33, 32, 25, 6, deep[5]);
    ell(33, 53, 25, 7, deep[5]);
    // 奥の網
    area(8, 28, 59, 55, (lx, ly, X, Y) => (screen.d[Y * size + X] && net(X + 4, Y) ? twine[0] : 0));
  });
  const front = cache(() => {
    // 手前の網
    area(4, 34, 63, 61, (lx, ly, X, Y) => {
      const half = 24 + (ly - 34) * 0.22;
      if (Math.abs(lx - 33) > half || ly > 53 + 8 * Math.sqrt(Math.max(0, 1 - Math.pow((lx - 33) / 29, 2)))) return 0;
      const a = (X + Math.round(Y * 0.6)) % 19, b = (X - Math.round(Y * 0.6) + 1900) % 19;
      return a === 0 || b === 0 ? twine[2] : a === 1 || b === 1 ? twine[0] : 0;
    });
    // 入口の漏斗
    part(() => {
      ell(13, 48, 7, 8, S(twine, cloth, 0));
      ell(13.5, 48, 5.4, 6.4, (nx, ny, nz, lx, ly, X, Y) => pick(rope, 0.34 + Math.sin(Math.atan2(ny, nx) * 14) * 0.24 - nx * 0.1, X, Y));
      ell(14, 48.5, 3.2, 4.2, K); ell(14.4, 49, 2.2, 3, deep[1]);
    });
    for (const [a, b, c, d] of [[9, 43, 12, 45], [9, 53, 12, 51], [17, 43, 15, 45], [17, 53, 15, 51]]) ln(a, b, c, d, rope[8], 2);
    // 鉄の枠
    function ring(x, y, rx, ry, frontOnly) {
      part(() => {
        const n = 90;
        for (let k = 0; k < n; k++) {
          const a = k * TAU / n, b = (k + 1) * TAU / n;
          if (frontOnly && Math.sin(a) < -0.01) continue;
          cap(x + Math.cos(a) * rx + 0.5, y + Math.sin(a) * ry + 0.5, x + Math.cos(b) * rx + 0.5, y + Math.sin(b) * ry + 0.5, 1.1, 1.1,
            (nx, ny, nz, lx, ly, X, Y) => pick(iron, lt(nx, ny, nz) * 0.8 + 0.08 + (h2(X, Y) > 0.9 ? -0.2 : 0), X, Y));
        }
      }, undefined, 0);
    }
    ring(33, 31, 25, 6, false);
    ring(33, 53, 29, 9, true);
    part(() => { cap(8, 32, 4, 53, 1.2, 1.2, S(iron, metal, 0.08)); cap(58, 32, 62, 53, 1.2, 1.2, S(iron, metal, -0.06)); });
    for (const x of [21, 49]) { part(() => cap(x + (x < 33 ? 0.8 : -0.8), 37, x, 61, 0.7, 0.7, S(iron, null, 0)), undefined, 0); }
    for (const [x, y] of [[8, 32], [58, 32], [4, 53], [62, 53]]) ell(x, y, 1.6, 1.6, S(rope, stone, 0.1));
  });
  function scene(f) {
    const ph = f * TAU / N, sway = Math.sin(ph);
    const fx = 52 + sway * 3, fy = 10 + Math.sin(ph * 2);
    const pts = [[30, 26], [31 + sway * 2, 18], [40 + sway * 3, 15], [fx - 4, fy + 4]];
    part(() => tube(pts, 1.1, 1.1, (nx, ny, nz, lx, ly, X, Y) => pick(rope, lt(nx, ny, nz) + (((X + Y) % 5 < 2) ? -0.28 : 0.06), X, Y)));
    use(back);
    // カニ
    const cy = 49 + (((f >> 2) & 1) ? 0.8 : 0), cx = 35, shell = (X, Y) => (h2(X, Y) > 0.92 ? 0.14 : 0) + soft(X * 2, Y * 2);
    for (const d of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        part(() => {
          const s = ((f >> 1) + k) & 1;
          cap(cx + d * 7, cy + 1 + k * 2, cx + d * (13 + k), cy + k * 3 - s, 1.4, 1.2, S(crab, shell, -0.04));
          cap(cx + d * (13 + k), cy + k * 3 - s, cx + d * (15 + k), cy + 4 + k * 2, 1.2, 0.5, S(crab, shell, -0.14));
        });
      }
      const snip = Math.abs(Math.sin(ph * 2 + (d > 0 ? 1.4 : 0))), hx = cx + d * 15, hy = cy - 9 - Math.sin(ph + d) * 2;
      part(() => cap(cx + d * 7, cy - 2, hx - d, hy + 2, 2.2, 2, S(crab, shell, -0.04)));
      part(() => {
        poly([[hx - 1, hy - 1], [hx + d * (2 + snip * 3), hy - 9], [hx + d * 4.4, hy - 4], [hx + d * 4, hy - 1]], F(crab, 0.62, 0, 0.02, shell));
        poly([[hx - d * 3, hy - 2], [hx - d * (2 + snip * 4), hy - 9], [hx + d * 0.4, hy - 5], [hx + d, hy - 3]], F(crab, 0.48, 0, 0.02, shell));
        ell(hx, hy, 4.8, 4.4, S(crab, shell, 0.04));
      });
      dot(hx + d * (2 + snip * 3), hy - 8.6, crab[16], 2); dot(hx - d * (2 + snip * 4), hy - 8.6, crab[14], 2);
    }
    part(() => ell(cx, cy + 1, 10.5, 7, S(crab, shell, 0.02)));
    for (const [x, y] of [[-6, -1], [6, -1], [0, -3], [-3, 1], [3, 1]]) { dot(cx + x, cy + y, crab[13], 2); dot(cx + x + 0.6, cy + y + 0.6, crab[4]); }
    for (const d of [-1, 1]) {
      part(() => { cap(cx + d * 3, cy - 4, cx + d * 3, cy - 7.4, 1, 1, S(crab, null, 0)); ell(cx + d * 3, cy - 8, 2, 2, S(white, null, 0.3)); });
      ell(cx + d * 3, cy - 7.8, 1, 1.1, K); dot(cx + d * 3 - 0.4, cy - 8.4, WHITE);
      ell(cx + d * 6, cy + 3, 1.4, 0.9, pink);
    }
    path([[cx - 2, cy + 3], [cx, cy + 4.4], [cx + 2, cy + 3]], crab[1], 2);
    use(front);
    // 浮き玉
    part(() => rect(fx - 1.2, fy - 10.4, 2.4, 3.4, F(iron, 0.55, 0.1, 0, metal)));
    part(() => {
      ell(fx, fy, 8, 7.5, (nx, ny, nz, lx, ly, X, Y) => pick(ly > fy + 0.6 ? white : buoy, lt(nx, ny, nz) + (ly > fy + 0.6 ? 0.08 : 0) + soft(X, Y) * 0.4, X, Y));
    });
    ln(fx - 7.6, fy + 0.6, fx + 7.6, fy + 0.6, iron[3], 2);
    ell(fx - 3.6, fy - 3.8, 1.8, 1.3, WHITE, -0.6); dot(fx - 5, fy - 1.4, buoy[14], 2);
    // 泡
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 8) % 24) / 24, x = 8 + k * 4 + Math.sin(u * 7) * 1.5, y = 30 - u * 22, r = 1.6 + k * 0.3;
      part(() => {
        ell(x, y, r, r, (nx, ny, nz, lx, ly, X, Y, d) => pick(bubble, d > 0.5 ? 0.3 + (nx + ny > 0 ? 0.4 : 0) : 0.75, X, Y));
        dot(x - r * 0.4, y - r * 0.4, WHITE, 2);
      }, bubble[0], 0);
    }
  }

  return function(frame = 0) {
    reset(screen);
    T = screen;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return crab_pot_hi;
},
function(){
const timing_ring_hi = (() => {
  // 縮む輪のタイミング合わせ　12fps・36コマ
  const size = 164, N = 36, Z = 2.2, OFF = 82 - 34 * Z, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const screen = mk(), tmp = mk(), post = [];
  let T = screen;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sm(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  // 暗→明の色の並びを作る
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const C = h => hex("#" + h);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.5) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 模様の元になるざらつき表
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function h2(x, y) { return NT[((x & 63) | ((y & 63) << 6))]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す。X,Yは画素）
  const wood = (X, Y) => { const s = Math.sin(Y * 0.95 + vn(X * 0.05, Y * 0.16) * 9); return (s > 0.75 ? -0.14 : s < -0.85 ? 0.08 : 0) + (vn(X * 0.3, Y * 0.9) - 0.5) * 0.1; };
  const woodV = (X, Y) => wood(Y, X);
  const stone = (X, Y) => (vn(X * 0.16, Y * 0.16) - 0.5) * 0.16 + (h2(X, Y) > 0.9 ? 0.09 : h2(X, Y) < 0.08 ? -0.1 : 0);
  const cloth = (X, Y) => (((X >> 1) + (Y >> 1)) & 1 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.07;
  const metal = (X, Y) => { const s = Math.sin((X - Y * 0.5) * 0.16); return (s > 0.86 ? 0.14 : s < -0.9 ? -0.08 : 0) + (vn(X * 0.6, Y * 0.06) - 0.5) * 0.06; };
  const soft = (X, Y) => (vn(X * 0.12, Y * 0.12) - 0.5) * 0.09;
  const fur = (X, Y) => (vn((X + Y * 0.45) * 0.62, Y * 0.17) - 0.5) * 0.24;
  // 光は左上から
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.26, 0, 1); }
  // 丸い面の塗り
  function S(r, tx, bias) {
    bias = bias || 0;
    return (nx, ny, nz, lx, ly, X, Y) => pick(r, lt(nx, ny, nz) + bias + (tx ? tx(X, Y) : 0), X, Y);
  }
  // 平らな面の塗り（v0を基準に右と下へ向かって暗くする）
  function F(r, v0, gx, gy, tx) {
    return (lx, ly, X, Y) => pick(r, v0 - (lx - 34) * (gx || 0) - (ly - 34) * (gy || 0) + (tx ? tx(X, Y) : 0), X, Y);
  }

  const PX = v => OFF + v * Z, LX = X => (X + 0.5 - OFF) / Z;
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3 || !c) return;
    T.d[Y * size + X] = c;
    if (X < T.x0) T.x0 = X;
    if (X > T.x1) T.x1 = X;
    if (Y < T.y0) T.y0 = Y;
    if (Y > T.y1) T.y1 = Y;
  }
  function has(lx, ly) { return screen.d[Math.floor(PX(ly)) * size + Math.floor(PX(lx))] !== 0; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(size - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PX(y0))), yb = Math.min(size - 3, Math.ceil(PX(y1)));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = LX(Y);
      for (let X = xa; X <= xb; X++) {
        const c = fn(LX(X), ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function rect(x, y, w, h, fn) {
    const flat = typeof fn === "number";
    const xa = Math.round(PX(x)), xb = Math.max(xa + 1, Math.round(PX(x + w)));
    const ya = Math.round(PX(y)), yb = Math.max(ya + 1, Math.round(PX(y + h)));
    for (let Y = ya; Y < yb; Y++) for (let X = xa; X < xb; X++) put(X, Y, flat ? fn : fn(LX(X), LX(Y), X, Y));
  }
  // 楕円。fnが数値ならベタ塗り、rotは傾き
  function ell(cx, cy, rx, ry, fn, rot) {
    const flat = typeof fn === "number", co = rot ? Math.cos(rot) : 1, si = rot ? Math.sin(rot) : 0;
    const R = rot ? Math.max(rx, ry) : 0, ex = rot ? R : rx, ey = rot ? R : ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, X, Y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * co + dy * si) / rx, ny = (dy * co - dx * si) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return fn;
      return fn(nx * co - ny * si, nx * si + ny * co, Math.sqrt(1 - d), lx, ly, X, Y, d);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), lx, ly, X, Y, t, ss);
    });
  }
  function tube(pts, r0, r1, fn) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) cap(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, fn);
  }
  // 多角形（走査線で塗る）
  function poly(p, fn) {
    const flat = typeof fn === "number";
    const q = p.map(v => [PX(v[0]), PX(v[1])]);
    let a = 1e9, b = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); }
    for (let Y = Math.max(2, Math.floor(a)); Y <= Math.min(size - 3, Math.ceil(b)); Y++) {
      const yc = Y + 0.5, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yc) !== (v[1] > yc)) xs.push((v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X < xs[k + 1] - 0.5; X++) put(X, Y, flat ? fn : fn(LX(X), LX(Y), X, Y));
      }
    }
  }
  // 線（wは画素の太さ）
  function ln(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n - (w - 1) / 2), Y = Math.floor(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(X + k, Y + j, c);
    }
  }
  function path(pts, c, w) { for (let k = 0; k + 1 < pts.length; k++) ln(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], c, w); }
  function dot(lx, ly, c, w) {
    w = w || 1;
    const X = Math.floor(PX(lx) - (w - 1) / 2), Y = Math.floor(PX(ly) - (w - 1) / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(X + k, Y + j, c);
  }
  function ink(c, k) { return pack(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  const WHITE = pack(255, 252, 240), DARK = pack(30, 14, 46);
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 重なる部品：ふちに濃い線を付け、左上を明るく右下を暗くする。ol=false で線なし
  function part(fn, ol, bev) {
    const main = T;
    reset(tmp);
    T = tmp;
    fn();
    T = main;
    if (tmp.x1 < 0) return;
    const d = tmp.d, out = T.d, W = size, b = bev === undefined ? 1 : bev;
    const xa = Math.max(2, tmp.x0 - 1), xb = Math.min(W - 3, tmp.x1 + 1), ya = Math.max(2, tmp.y0 - 1), yb = Math.min(W - 3, tmp.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
        let c = d[i];
        if (c) {
          if (b) {
            if (!d[i - W - 1]) c = mix(c, WHITE, 0.3 * b);
            else if (!d[i + W + 1]) c = mix(c, DARK, 0.32 * b);
            else if (!d[i - 2 * W - 2]) c = mix(c, WHITE, 0.14 * b);
            else if (!d[i + 2 * W + 2]) c = mix(c, DARK, 0.16 * b);
          }
          out[i] = c;
        } else if (ol !== false) {
          const n = d[i - 1] || d[i + 1] || d[i - W] || d[i + W];
          if (n) out[i] = typeof ol === "number" ? ol : ink(n, 0.26);
        }
      }
    }
    if (xa < T.x0) T.x0 = xa;
    if (xb > T.x1) T.x1 = xb;
    if (ya < T.y0) T.y0 = ya;
    if (yb > T.y1) T.y1 = yb;
  }
  // 動かない絵は先に描いておく
  function cache(fn) {
    const L = mk(), main = T;
    T = L;
    fn();
    T = main;
    return L;
  }
  // 描いておいた層を重ねる。dx,dyは論理座標、angは(px,py)を中心にした回転
  function use(L, dx, dy, ang, px, py) {
    if (L.x1 < 0) return;
    const tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    if (!ang) {
      const xa = Math.max(L.x0, 2 - tx), xb = Math.min(L.x1, size - 3 - tx), ya = Math.max(L.y0, 2 - ty), yb = Math.min(L.y1, size - 3 - ty), out = T.d, src = L.d, sh = ty * size + tx;
      for (let y = ya; y <= yb; y++) for (let x = xa, i = y * size + xa; x <= xb; x++, i++) { const c = src[i]; if (c) out[i + sh] = c; }
      if (xa + tx < T.x0) T.x0 = xa + tx;
      if (xb + tx > T.x1) T.x1 = xb + tx;
      if (ya + ty < T.y0) T.y0 = ya + ty;
      if (yb + ty > T.y1) T.y1 = yb + ty;
      return;
    }
    const cx = PX(px), cy = PX(py), ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - cx, v = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const x = cx + tx + u * ca - v * sa, y = cy + ty + u * sa + v * ca;
      a = Math.min(a, x); e = Math.max(e, x); b = Math.min(b, y); f = Math.max(f, y);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const u = x + 0.5 - cx - tx, v = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + u * ca + v * sa), sy = Math.floor(cy - u * sa + v * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) put(x, y, c);
      }
    }
  }
  // 輪郭の外に載せる粒と光
  function gl(lx, ly, c, w) { post.push([Math.floor(PX(lx)), Math.floor(PX(ly)), c, w || 2]); }
  function spark(lx, ly, r, c1, c2) {
    const X = Math.floor(PX(lx)), Y = Math.floor(PX(ly)), R = Math.round(r * Z);
    c2 = c2 || WHITE;
    post.push([X - 1, Y - 1, c2, 3]);
    for (let k = 2; k <= R; k++) {
      const c = k <= R * 0.55 ? c2 : c1;
      post.push([X - k, Y, c, 1], [X + k, Y, c, 1], [X, Y - k, c, 1], [X, Y + k, c, 1]);
    }
    post.push([X - 2, Y - 2, c1, 1], [X + 2, Y - 2, c1, 1], [X - 2, Y + 2, c1, 1], [X + 2, Y + 2, c1, 1]);
  }
  function finish() {
    const d = screen.d, W = size;
    data.fill(0);
    for (let y = screen.y0 - 1; y <= screen.y1 + 1; y++) {
      for (let x = screen.x0 - 1, i = y * W + x; x <= screen.x1 + 1; x++, i++) {
        const c = d[i];
        if (c) { data[i] = c; continue; }
        const n = d[i - W] || d[i - 1] || d[i + 1] || d[i + W];
        if (n) data[i] = ink(n, 0.2);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let k = 0; k < q[3]; k++) {
        const x = q[0] + k, y = q[1] + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) data[y * W + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const blue = ramp("101840 1d2a5c 2b4d9c 3d7fd6 6fbdf0 bdeeff ffffff", 20), gold = ramp("5a3408 8a5412 cf8d1e ffcb3d fff09a ffffff", 20);
  const rose = ramp("6a1844 c23d70 f57aa0 ffc0d0 ffffff", 14), white = ramp("8a8cac d4d9e6 ffffff"), grey = ramp("4a4a68 77789a a9adc4");
  const cx = 34, cy = 34;
  function starPts(x, y, big, small, rot) {
    const out = [];
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + rot + k * Math.PI / 5, r = k % 2 ? small : big; out.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
    return out;
  }
  // 面ごとに明暗を分けた星
  function star(x, y, big, small, rot, R, v0) {
    const p = starPts(x, y, big, small, rot);
    part(() => {
      for (let k = 0; k < 10; k++) {
        const a = p[k], b = p[(k + 1) % 10];
        const tone = v0 - ((a[0] + b[0]) / 2 - x + (a[1] + b[1]) / 2 - y) / big * 0.2 + (k % 2 ? -0.13 : 0.08);
        poly([[x, y], a, b], (lx, ly, X, Y) => pick(R, tone + soft(X, Y) * 0.5, X, Y));
      }
    }, R[2], 0.7);
  }
  function button(press, lit) {
    const R = lit ? gold : blue;
    part(() => ell(cx, cy + 2.4, 14, 14, (nx, ny, nz, lx, ly, X, Y) => pick(R, 0.14 - nx * 0.14 + metal(X, Y), X, Y)));
    part(() => ell(cx, cy + press, 13.5, 13.5, (nx, ny, nz, lx, ly, X, Y) => pick(R, lt(nx, ny, nz) * 0.72 + 0.04 + metal(X, Y), X, Y)));
    ell(cx, cy + press, 10.4, 10.4, (nx, ny, nz, lx, ly, X, Y) => pick(R, 0.26 + (nx + ny) * 0.14, X, Y));
    ell(cx, cy + press, 9.5, 9.5, (nx, ny, nz, lx, ly, X, Y) => pick(R, lt(nx, ny, nz) * 0.5 + (lit ? 0.46 : 0.26), X, Y));
    star(cx, cy + press, 8, 3.6, 0, lit ? gold : white, lit ? 0.88 : 0.78);
    ell(cx - 6.6, cy - 7 + press, 3, 1.5, WHITE, -0.7); dot(cx - 9.4, cy - 3 + press, WHITE, 2);
  }
  const idle = cache(() => button(0, false));
  function scene(f) {
    const hit = f >= 22, h = f - 22;
    // 目標の輪
    const lit = hit && h < 8;
    for (let k = 0; k < 12; k++) {
      for (let j = 0; j <= 12; j++) {
        const a = (k + f / 18 + j / 22) * TAU / 12;
        const c = Math.cos(a), s = Math.sin(a);
        ln(cx + c * 16.8, cy + s * 16.8, cx + c * 18.2, cy + s * 18.2, lit ? gold[j < 4 ? 17 : 13] : grey[j < 4 ? 2 : 1], 2);
      }
    }
    const press = hit && h < 3 ? 2 : 0;
    if (!press && !lit) use(idle);
    else button(press, lit);
    // 縮んでくる輪
    if (f <= 23) {
      const r = 29.5 - 12 * Math.min(1, f / 22);
      part(() => {
        area(cx - 32, cy - 32, cx + 32, cy + 32, (lx, ly, X, Y) => {
          const dx = lx - cx, dy = ly - cy, d = Math.sqrt(dx * dx + dy * dy);
          if (d > r + 1.6 || d < r - 1.8) return 0;
          if (f >= 22) return pick(gold, 0.9 - Math.abs(d - r) * 0.08, X, Y);
          const q = (d - r + 0.1) / 1.7, l = (-dx - dy) / (d * 1.414);
          return pick(rose, 0.55 + l * 0.22 - q * q * 0.34 + (Math.abs(q + 0.25) < 0.2 && l > 0.1 ? 0.34 : 0), X, Y);
        });
      }, rose[0], 0);
      if (r < 26) for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a), R = r + 6;
        part(() => poly([[cx + c * (R - 2.4), cy + s * (R - 2.4)], [cx + c * (R + 1) - s * 2.2, cy + s * (R + 1) + c * 2.2], [cx + c * (R + 1) + s * 2.2, cy + s * (R + 1) - c * 2.2]], rose[8]));
      }
    }
    if (hit) {
      // 金の閃光
      if (h < 7) {
        for (let k = 0; k < 12; k++) {
          const a = k * Math.PI / 6 + 0.13, c = Math.cos(a), s = Math.sin(a);
          const r0 = 17 + h * 1.6, r1 = Math.min(30, r0 + (k % 2 ? 5 : 9) - h * 0.6);
          part(() => cap(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, 1.8, 0.4, (nx, ny, nz, lx, ly, X, Y, t, ss) =>
            pick(gold, (k % 2 ? 0.7 : 0.9) - Math.abs(ss) * 0.24 - t * 0.12, X, Y)), gold[3], 0);
        }
      }
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 - Math.PI / 2 + h * 0.04, r = 14 + Math.min(14, h * 2.2);
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, sz = h < 8 ? 5 : Math.max(2, 5 - (h - 8) * 0.6);
        star(x, y, sz, sz * 0.45, 0, gold, 0.76);
        dot(x - 0.4, y - 0.4, WHITE, 2);
      }
      for (let k = 0; k < 10; k++) {
        const a = k * TAU / 10 + 0.3, r = 12 + h * (k % 2 ? 1.6 : 1.1);
        if (r < 29 && h < 11) dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, gold[k % 3 ? 16 : 19], h < 7 ? 3 : 2);
      }
    } else if (f % 8 < 4) {
      spark(10, 12, 1.6, gold[15]); spark(58, 56, 1.6, gold[15]);
    }
  }

  return function(frame = 0) {
    reset(screen);
    T = screen;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return timing_ring_hi;
},
function(){
const manriki_chain_hi = (() => {
  // 両端に分銅の万力鎖　12fps・48コマ
  const size = 164, N = 48, Z = 2.3, OFF = 82 - 34 * Z, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const screen = mk(), tmp = mk(), post = [];
  let T = screen;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sm(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  // 暗→明の色の並びを作る
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const C = h => hex("#" + h);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.5) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 模様の元になるざらつき表
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function h2(x, y) { return NT[((x & 63) | ((y & 63) << 6))]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す。X,Yは画素）
  const wood = (X, Y) => { const s = Math.sin(Y * 0.95 + vn(X * 0.05, Y * 0.16) * 9); return (s > 0.75 ? -0.14 : s < -0.85 ? 0.08 : 0) + (vn(X * 0.3, Y * 0.9) - 0.5) * 0.1; };
  const woodV = (X, Y) => wood(Y, X);
  const stone = (X, Y) => (vn(X * 0.16, Y * 0.16) - 0.5) * 0.16 + (h2(X, Y) > 0.9 ? 0.09 : h2(X, Y) < 0.08 ? -0.1 : 0);
  const cloth = (X, Y) => (((X >> 1) + (Y >> 1)) & 1 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.07;
  const metal = (X, Y) => { const s = Math.sin((X - Y * 0.5) * 0.16); return (s > 0.86 ? 0.14 : s < -0.9 ? -0.08 : 0) + (vn(X * 0.6, Y * 0.06) - 0.5) * 0.06; };
  const soft = (X, Y) => (vn(X * 0.12, Y * 0.12) - 0.5) * 0.09;
  const fur = (X, Y) => (vn((X + Y * 0.45) * 0.62, Y * 0.17) - 0.5) * 0.24;
  // 光は左上から
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.26, 0, 1); }
  // 丸い面の塗り
  function S(r, tx, bias) {
    bias = bias || 0;
    return (nx, ny, nz, lx, ly, X, Y) => pick(r, lt(nx, ny, nz) + bias + (tx ? tx(X, Y) : 0), X, Y);
  }
  // 平らな面の塗り（v0を基準に右と下へ向かって暗くする）
  function F(r, v0, gx, gy, tx) {
    return (lx, ly, X, Y) => pick(r, v0 - (lx - 34) * (gx || 0) - (ly - 34) * (gy || 0) + (tx ? tx(X, Y) : 0), X, Y);
  }

  const PX = v => OFF + v * Z, LX = X => (X + 0.5 - OFF) / Z;
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3 || !c) return;
    T.d[Y * size + X] = c;
    if (X < T.x0) T.x0 = X;
    if (X > T.x1) T.x1 = X;
    if (Y < T.y0) T.y0 = Y;
    if (Y > T.y1) T.y1 = Y;
  }
  function has(lx, ly) { return screen.d[Math.floor(PX(ly)) * size + Math.floor(PX(lx))] !== 0; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(size - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PX(y0))), yb = Math.min(size - 3, Math.ceil(PX(y1)));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = LX(Y);
      for (let X = xa; X <= xb; X++) {
        const c = fn(LX(X), ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function rect(x, y, w, h, fn) {
    const flat = typeof fn === "number";
    const xa = Math.round(PX(x)), xb = Math.max(xa + 1, Math.round(PX(x + w)));
    const ya = Math.round(PX(y)), yb = Math.max(ya + 1, Math.round(PX(y + h)));
    for (let Y = ya; Y < yb; Y++) for (let X = xa; X < xb; X++) put(X, Y, flat ? fn : fn(LX(X), LX(Y), X, Y));
  }
  // 楕円。fnが数値ならベタ塗り、rotは傾き
  function ell(cx, cy, rx, ry, fn, rot) {
    const flat = typeof fn === "number", co = rot ? Math.cos(rot) : 1, si = rot ? Math.sin(rot) : 0;
    const R = rot ? Math.max(rx, ry) : 0, ex = rot ? R : rx, ey = rot ? R : ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, X, Y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * co + dy * si) / rx, ny = (dy * co - dx * si) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return fn;
      return fn(nx * co - ny * si, nx * si + ny * co, Math.sqrt(1 - d), lx, ly, X, Y, d);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), lx, ly, X, Y, t, ss);
    });
  }
  function tube(pts, r0, r1, fn) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) cap(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, fn);
  }
  // 多角形（走査線で塗る）
  function poly(p, fn) {
    const flat = typeof fn === "number";
    const q = p.map(v => [PX(v[0]), PX(v[1])]);
    let a = 1e9, b = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); }
    for (let Y = Math.max(2, Math.floor(a)); Y <= Math.min(size - 3, Math.ceil(b)); Y++) {
      const yc = Y + 0.5, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yc) !== (v[1] > yc)) xs.push((v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X < xs[k + 1] - 0.5; X++) put(X, Y, flat ? fn : fn(LX(X), LX(Y), X, Y));
      }
    }
  }
  // 線（wは画素の太さ）
  function ln(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n - (w - 1) / 2), Y = Math.floor(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(X + k, Y + j, c);
    }
  }
  function path(pts, c, w) { for (let k = 0; k + 1 < pts.length; k++) ln(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], c, w); }
  function dot(lx, ly, c, w) {
    w = w || 1;
    const X = Math.floor(PX(lx) - (w - 1) / 2), Y = Math.floor(PX(ly) - (w - 1) / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(X + k, Y + j, c);
  }
  function ink(c, k) { return pack(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  const WHITE = pack(255, 252, 240), DARK = pack(30, 14, 46);
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 重なる部品：ふちに濃い線を付け、左上を明るく右下を暗くする。ol=false で線なし
  function part(fn, ol, bev) {
    const main = T;
    reset(tmp);
    T = tmp;
    fn();
    T = main;
    if (tmp.x1 < 0) return;
    const d = tmp.d, out = T.d, W = size, b = bev === undefined ? 1 : bev;
    const xa = Math.max(2, tmp.x0 - 1), xb = Math.min(W - 3, tmp.x1 + 1), ya = Math.max(2, tmp.y0 - 1), yb = Math.min(W - 3, tmp.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
        let c = d[i];
        if (c) {
          if (b) {
            if (!d[i - W - 1]) c = mix(c, WHITE, 0.3 * b);
            else if (!d[i + W + 1]) c = mix(c, DARK, 0.32 * b);
            else if (!d[i - 2 * W - 2]) c = mix(c, WHITE, 0.14 * b);
            else if (!d[i + 2 * W + 2]) c = mix(c, DARK, 0.16 * b);
          }
          out[i] = c;
        } else if (ol !== false) {
          const n = d[i - 1] || d[i + 1] || d[i - W] || d[i + W];
          if (n) out[i] = typeof ol === "number" ? ol : ink(n, 0.26);
        }
      }
    }
    if (xa < T.x0) T.x0 = xa;
    if (xb > T.x1) T.x1 = xb;
    if (ya < T.y0) T.y0 = ya;
    if (yb > T.y1) T.y1 = yb;
  }
  // 動かない絵は先に描いておく
  function cache(fn) {
    const L = mk(), main = T;
    T = L;
    fn();
    T = main;
    return L;
  }
  // 描いておいた層を重ねる。dx,dyは論理座標、angは(px,py)を中心にした回転
  function use(L, dx, dy, ang, px, py) {
    if (L.x1 < 0) return;
    const tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    if (!ang) {
      const xa = Math.max(L.x0, 2 - tx), xb = Math.min(L.x1, size - 3 - tx), ya = Math.max(L.y0, 2 - ty), yb = Math.min(L.y1, size - 3 - ty), out = T.d, src = L.d, sh = ty * size + tx;
      for (let y = ya; y <= yb; y++) for (let x = xa, i = y * size + xa; x <= xb; x++, i++) { const c = src[i]; if (c) out[i + sh] = c; }
      if (xa + tx < T.x0) T.x0 = xa + tx;
      if (xb + tx > T.x1) T.x1 = xb + tx;
      if (ya + ty < T.y0) T.y0 = ya + ty;
      if (yb + ty > T.y1) T.y1 = yb + ty;
      return;
    }
    const cx = PX(px), cy = PX(py), ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - cx, v = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const x = cx + tx + u * ca - v * sa, y = cy + ty + u * sa + v * ca;
      a = Math.min(a, x); e = Math.max(e, x); b = Math.min(b, y); f = Math.max(f, y);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const u = x + 0.5 - cx - tx, v = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + u * ca + v * sa), sy = Math.floor(cy - u * sa + v * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) put(x, y, c);
      }
    }
  }
  // 輪郭の外に載せる粒と光
  function gl(lx, ly, c, w) { post.push([Math.floor(PX(lx)), Math.floor(PX(ly)), c, w || 2]); }
  function spark(lx, ly, r, c1, c2) {
    const X = Math.floor(PX(lx)), Y = Math.floor(PX(ly)), R = Math.round(r * Z);
    c2 = c2 || WHITE;
    post.push([X - 1, Y - 1, c2, 3]);
    for (let k = 2; k <= R; k++) {
      const c = k <= R * 0.55 ? c2 : c1;
      post.push([X - k, Y, c, 1], [X + k, Y, c, 1], [X, Y - k, c, 1], [X, Y + k, c, 1]);
    }
    post.push([X - 2, Y - 2, c1, 1], [X + 2, Y - 2, c1, 1], [X - 2, Y + 2, c1, 1], [X + 2, Y + 2, c1, 1]);
  }
  function finish() {
    const d = screen.d, W = size;
    data.fill(0);
    for (let y = screen.y0 - 1; y <= screen.y1 + 1; y++) {
      for (let x = screen.x0 - 1, i = y * W + x; x <= screen.x1 + 1; x++, i++) {
        const c = d[i];
        if (c) { data[i] = c; continue; }
        const n = d[i - W] || d[i - 1] || d[i + 1] || d[i + W];
        if (n) data[i] = ink(n, 0.2);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let k = 0; k < q[3]; k++) {
        const x = q[0] + k, y = q[1] + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) data[y * W + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const steel = ramp("14101e 251728 4a4a68 77789a a9adc4 d4d9e6 ffffff", 20), brass = ramp("5a3408 8a5412 cf8d1e ffcb3d fff09a ffffff", 16);
  const red = ramp("6e0f1e a3162a d02432 ec4a3c ff8a6a"), K = C("251728");
  function key(list, t) {
    for (let i = 1; i < list.length; i++) {
      if (t <= list[i][0]) {
        const a = list[i - 1], b = list[i];
        return a[1] + (b[1] - a[1]) * sm((t - a[0]) / (b[0] - a[0]));
      }
    }
    return list[list.length - 1][1];
  }
  // 鎖の輪（正面向きは穴あき、横向きは板状に交互）
  function chain(x0, y0, x1, y1, sag) {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 4.2));
    for (let pass = 0; pass < 2; pass++) {
      for (let k = pass; k <= n; k += 2) {
        const u = k / n;
        const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag;
        const dx = x1 - x0, dy = y1 - y0 + Math.cos(u * Math.PI) * Math.PI * sag;
        const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, ang = Math.atan2(uy, ux);
        if (pass === 0) {
          const ca = Math.cos(ang), sa = Math.sin(ang);
          part(() => ell(x, y, 3.3, 2.4, (nx, ny, nz, lx, ly, X, Y) => {
            const a = ((lx - x) * ca + (ly - y) * sa) / 1.8, b = (-(lx - x) * sa + (ly - y) * ca) / 0.95;
            if (a * a + b * b < 1) return 0;
            return pick(steel, 0.58 - nx * 0.26 - ny * 0.34 + metal(X, Y), X, Y);
          }, ang), steel[1], 0.6);
        } else {
          part(() => cap(x - ux * 2.6, y - uy * 2.6, x + ux * 2.6, y + uy * 2.6, 1.1, 1.1, S(steel, metal, 0.04)), steel[1], 0.4);
        }
      }
    }
  }
  function weight(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [x + (u * c - v * s) * 0.9, y + u * s + v * c];
    const U = (lx, ly) => (lx - x) * c + (ly - y) * s, V = (lx, ly) => -(lx - x) * s + (ly - y) * c;
    part(() => cap(P(0, -9)[0], P(0, -9)[1], P(0, -7)[0], P(0, -7)[1], 2.6, 2.6, S(steel, metal, 0)));
    part(() => {
      poly([P(-4, -8), P(4, -8), P(8, -3), P(8, 6), P(4, 10), P(-4, 10), P(-8, 6), P(-8, -3)], (lx, ly, X, Y) => {
        const u = U(lx, ly), v = V(lx, ly);
        let t = u < -4 ? 0.62 : u < -2 ? 0.76 : u < 3 ? 0.42 : 0.24;
        if (v < -3 - (8 - Math.abs(u)) * 0.6 || v < -6.4) t += 0.18;
        if (v > 6.4) t -= 0.16;
        return pick(steel, t + stone(X - (x * Z | 0), Y - (y * Z | 0)) * 0.55, X, Y);
      });
      path([P(-4, -7.6), P(-4, 9.4)], steel[16]); path([P(3.4, -7.4), P(3.4, 9.4)], steel[3]);
    });
    part(() => poly([P(-8.2, -1), P(8.2, -1), P(8.2, 4), P(-8.2, 4)], (lx, ly, X, Y) => {
      const u = U(lx, ly), v = V(lx, ly);
      return pick(brass, (u < -4 ? 0.68 : u < -2 ? 0.92 : u < 3 ? 0.52 : 0.3) + (v < -0.2 ? 0.16 : v > 3.2 ? -0.16 : 0) + metal(X, Y), X, Y);
    }), brass[0], 0.6);
    const q = P(0, 1.5);
    part(() => ell(q[0], q[1], 1.9, 1.9, S(red, null, 0.08)), brass[1]);
    dot(q[0] - 0.6, q[1] - 0.6, WHITE, 2);
    for (const u of [-5.6, 5.6]) { const r = P(u, 1.5); ell(r[0], r[1], 0.7, 0.7, brass[3]); dot(r[0], r[1], brass[13]); }
    path([P(-5.6, -3), P(-5.6, -1.8)], WHITE, 2); path([P(-4.6, -5.4), P(-3.4, -6.6)], WHITE, 2);
  }
  function scene(f) {
    const ph = f * TAU / N;
    const L = key([[0, 0.34], [8, 0.52], [16, 0.12], [24, 0.28], [32, 0.42], [38, 0.04], [42, 0.2], [48, 0.34]], f);
    const R = key([[0, 0.2], [8, 0.12], [16, 0.34], [24, 0.52], [32, 0.42], [38, 0.04], [42, 0.2], [48, 0.2]], f);
    const ax = 28, bx = 40, ay = 14, len = 33;
    const lx = ax - Math.sin(L) * len, ly = ay + Math.cos(L) * len, rx = bx + Math.sin(R) * len, ry = ay + Math.cos(R) * len;
    // 振れの軌跡
    for (const [a0, d, t0, t1] of [[L, -1, 2, 14], [R, 1, 18, 28]]) {
      if (f >= t0 && f < t1) {
        const ox = d < 0 ? ax : bx, dir = f < (t0 + t1) / 2 ? 1 : -1;
        for (let k = 2; k < 8; k += 0.4) {
          const a = Math.min(a0 - dir * k * 0.05 - 0.1 * dir, 0.62);
          gl(ox + d * Math.sin(a) * 43, ay + Math.cos(a) * 43, steel[k < 4 ? 9 : k < 6 ? 12 : 15], k < 5 ? 2 : 1);
        }
      }
    }
    chain(ax, ay, bx, ay, -7);
    chain(ax, ay, lx + Math.sin(L) * 8, ly - Math.cos(L) * 8, 0);
    chain(bx, ay, rx - Math.sin(R) * 8, ry - Math.cos(R) * 8, 0);
    // 持ち手の輪
    for (const x of [ax, bx]) part(() => {
      ell(x, ay, 3.8, 3.8, (nx, ny, nz, px, py, X, Y, d) => (d < 0.14 ? 0 : pick(steel, 0.56 - nx * 0.3 - ny * 0.34 + metal(X, Y), X, Y)));
    });
    weight(lx, ly, L);
    weight(rx, ry, -R);
    if (f >= 37 && f < 45) {
      const u = f - 37;
      spark(34, 47, u < 3 ? (u === 0 ? 3 : 4) : 2.2, brass[9]);
      for (const [dx, dy] of [[-1, -1.4], [1, -1.4], [-0.5, 1.7], [0.6, 1.7], [0, -2]]) {
        for (let k = 3; k < 4.6; k += 0.5) gl(34 + dx * (k + u * 1.6), 47 + dy * (k + u * 1.6), brass[k < 4 ? 9 : 13], 2);
      }
    }
    if ((f + 10) % 24 < 6) spark(34, 9 + Math.sin(ph), 2.2, C("6fbdf0"));
  }

  return function(frame = 0) {
    reset(screen);
    T = screen;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return manriki_chain_hi;
},
function(){
const shaving_brush_hi = (() => {
  // 泡立つひげ剃りブラシ　12fps・24コマ
  const size = 164, N = 24, Z = 2.22, OFF = 82 - 34 * Z, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const screen = mk(), tmp = mk(), post = [];
  let T = screen;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sm(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  // 暗→明の色の並びを作る
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const C = h => hex("#" + h);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.5) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 模様の元になるざらつき表
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function h2(x, y) { return NT[((x & 63) | ((y & 63) << 6))]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す。X,Yは画素）
  const wood = (X, Y) => { const s = Math.sin(Y * 0.95 + vn(X * 0.05, Y * 0.16) * 9); return (s > 0.75 ? -0.14 : s < -0.85 ? 0.08 : 0) + (vn(X * 0.3, Y * 0.9) - 0.5) * 0.1; };
  const woodV = (X, Y) => wood(Y, X);
  const stone = (X, Y) => (vn(X * 0.16, Y * 0.16) - 0.5) * 0.16 + (h2(X, Y) > 0.9 ? 0.09 : h2(X, Y) < 0.08 ? -0.1 : 0);
  const cloth = (X, Y) => (((X >> 1) + (Y >> 1)) & 1 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.07;
  const metal = (X, Y) => { const s = Math.sin((X - Y * 0.5) * 0.16); return (s > 0.86 ? 0.14 : s < -0.9 ? -0.08 : 0) + (vn(X * 0.6, Y * 0.06) - 0.5) * 0.06; };
  const soft = (X, Y) => (vn(X * 0.12, Y * 0.12) - 0.5) * 0.09;
  const fur = (X, Y) => (vn((X + Y * 0.45) * 0.62, Y * 0.17) - 0.5) * 0.24;
  // 光は左上から
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.26, 0, 1); }
  // 丸い面の塗り
  function S(r, tx, bias) {
    bias = bias || 0;
    return (nx, ny, nz, lx, ly, X, Y) => pick(r, lt(nx, ny, nz) + bias + (tx ? tx(X, Y) : 0), X, Y);
  }
  // 平らな面の塗り（v0を基準に右と下へ向かって暗くする）
  function F(r, v0, gx, gy, tx) {
    return (lx, ly, X, Y) => pick(r, v0 - (lx - 34) * (gx || 0) - (ly - 34) * (gy || 0) + (tx ? tx(X, Y) : 0), X, Y);
  }

  const PX = v => OFF + v * Z, LX = X => (X + 0.5 - OFF) / Z;
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3 || !c) return;
    T.d[Y * size + X] = c;
    if (X < T.x0) T.x0 = X;
    if (X > T.x1) T.x1 = X;
    if (Y < T.y0) T.y0 = Y;
    if (Y > T.y1) T.y1 = Y;
  }
  function has(lx, ly) { return screen.d[Math.floor(PX(ly)) * size + Math.floor(PX(lx))] !== 0; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(size - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PX(y0))), yb = Math.min(size - 3, Math.ceil(PX(y1)));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = LX(Y);
      for (let X = xa; X <= xb; X++) {
        const c = fn(LX(X), ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function rect(x, y, w, h, fn) {
    const flat = typeof fn === "number";
    const xa = Math.round(PX(x)), xb = Math.max(xa + 1, Math.round(PX(x + w)));
    const ya = Math.round(PX(y)), yb = Math.max(ya + 1, Math.round(PX(y + h)));
    for (let Y = ya; Y < yb; Y++) for (let X = xa; X < xb; X++) put(X, Y, flat ? fn : fn(LX(X), LX(Y), X, Y));
  }
  // 楕円。fnが数値ならベタ塗り、rotは傾き
  function ell(cx, cy, rx, ry, fn, rot) {
    const flat = typeof fn === "number", co = rot ? Math.cos(rot) : 1, si = rot ? Math.sin(rot) : 0;
    const R = rot ? Math.max(rx, ry) : 0, ex = rot ? R : rx, ey = rot ? R : ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, X, Y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * co + dy * si) / rx, ny = (dy * co - dx * si) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return fn;
      return fn(nx * co - ny * si, nx * si + ny * co, Math.sqrt(1 - d), lx, ly, X, Y, d);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), lx, ly, X, Y, t, ss);
    });
  }
  function tube(pts, r0, r1, fn) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) cap(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, fn);
  }
  // 多角形（走査線で塗る）
  function poly(p, fn) {
    const flat = typeof fn === "number";
    const q = p.map(v => [PX(v[0]), PX(v[1])]);
    let a = 1e9, b = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); }
    for (let Y = Math.max(2, Math.floor(a)); Y <= Math.min(size - 3, Math.ceil(b)); Y++) {
      const yc = Y + 0.5, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yc) !== (v[1] > yc)) xs.push((v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X < xs[k + 1] - 0.5; X++) put(X, Y, flat ? fn : fn(LX(X), LX(Y), X, Y));
      }
    }
  }
  // 線（wは画素の太さ）
  function ln(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n - (w - 1) / 2), Y = Math.floor(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(X + k, Y + j, c);
    }
  }
  function path(pts, c, w) { for (let k = 0; k + 1 < pts.length; k++) ln(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], c, w); }
  function dot(lx, ly, c, w) {
    w = w || 1;
    const X = Math.floor(PX(lx) - (w - 1) / 2), Y = Math.floor(PX(ly) - (w - 1) / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(X + k, Y + j, c);
  }
  function ink(c, k) { return pack(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  const WHITE = pack(255, 252, 240), DARK = pack(30, 14, 46);
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 重なる部品：ふちに濃い線を付け、左上を明るく右下を暗くする。ol=false で線なし
  function part(fn, ol, bev) {
    const main = T;
    reset(tmp);
    T = tmp;
    fn();
    T = main;
    if (tmp.x1 < 0) return;
    const d = tmp.d, out = T.d, W = size, b = bev === undefined ? 1 : bev;
    const xa = Math.max(2, tmp.x0 - 1), xb = Math.min(W - 3, tmp.x1 + 1), ya = Math.max(2, tmp.y0 - 1), yb = Math.min(W - 3, tmp.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
        let c = d[i];
        if (c) {
          if (b) {
            if (!d[i - W - 1]) c = mix(c, WHITE, 0.3 * b);
            else if (!d[i + W + 1]) c = mix(c, DARK, 0.32 * b);
            else if (!d[i - 2 * W - 2]) c = mix(c, WHITE, 0.14 * b);
            else if (!d[i + 2 * W + 2]) c = mix(c, DARK, 0.16 * b);
          }
          out[i] = c;
        } else if (ol !== false) {
          const n = d[i - 1] || d[i + 1] || d[i - W] || d[i + W];
          if (n) out[i] = typeof ol === "number" ? ol : ink(n, 0.26);
        }
      }
    }
    if (xa < T.x0) T.x0 = xa;
    if (xb > T.x1) T.x1 = xb;
    if (ya < T.y0) T.y0 = ya;
    if (yb > T.y1) T.y1 = yb;
  }
  // 動かない絵は先に描いておく
  function cache(fn) {
    const L = mk(), main = T;
    T = L;
    fn();
    T = main;
    return L;
  }
  // 描いておいた層を重ねる。dx,dyは論理座標、angは(px,py)を中心にした回転
  function use(L, dx, dy, ang, px, py) {
    if (L.x1 < 0) return;
    const tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    if (!ang) {
      const xa = Math.max(L.x0, 2 - tx), xb = Math.min(L.x1, size - 3 - tx), ya = Math.max(L.y0, 2 - ty), yb = Math.min(L.y1, size - 3 - ty), out = T.d, src = L.d, sh = ty * size + tx;
      for (let y = ya; y <= yb; y++) for (let x = xa, i = y * size + xa; x <= xb; x++, i++) { const c = src[i]; if (c) out[i + sh] = c; }
      if (xa + tx < T.x0) T.x0 = xa + tx;
      if (xb + tx > T.x1) T.x1 = xb + tx;
      if (ya + ty < T.y0) T.y0 = ya + ty;
      if (yb + ty > T.y1) T.y1 = yb + ty;
      return;
    }
    const cx = PX(px), cy = PX(py), ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - cx, v = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const x = cx + tx + u * ca - v * sa, y = cy + ty + u * sa + v * ca;
      a = Math.min(a, x); e = Math.max(e, x); b = Math.min(b, y); f = Math.max(f, y);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const u = x + 0.5 - cx - tx, v = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + u * ca + v * sa), sy = Math.floor(cy - u * sa + v * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) put(x, y, c);
      }
    }
  }
  // 輪郭の外に載せる粒と光
  function gl(lx, ly, c, w) { post.push([Math.floor(PX(lx)), Math.floor(PX(ly)), c, w || 2]); }
  function spark(lx, ly, r, c1, c2) {
    const X = Math.floor(PX(lx)), Y = Math.floor(PX(ly)), R = Math.round(r * Z);
    c2 = c2 || WHITE;
    post.push([X - 1, Y - 1, c2, 3]);
    for (let k = 2; k <= R; k++) {
      const c = k <= R * 0.55 ? c2 : c1;
      post.push([X - k, Y, c, 1], [X + k, Y, c, 1], [X, Y - k, c, 1], [X, Y + k, c, 1]);
    }
    post.push([X - 2, Y - 2, c1, 1], [X + 2, Y - 2, c1, 1], [X - 2, Y + 2, c1, 1], [X + 2, Y + 2, c1, 1]);
  }
  function finish() {
    const d = screen.d, W = size;
    data.fill(0);
    for (let y = screen.y0 - 1; y <= screen.y1 + 1; y++) {
      for (let x = screen.x0 - 1, i = y * W + x; x <= screen.x1 + 1; x++, i++) {
        const c = d[i];
        if (c) { data[i] = c; continue; }
        const n = d[i - W] || d[i - 1] || d[i + 1] || d[i + W];
        if (n) data[i] = ink(n, 0.2);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let k = 0; k < q[3]; k++) {
        const x = q[0] + k, y = q[1] + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) data[y * W + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const cera = ramp("6a4a40 a88a74 c9a98f ecd2b8 f8ece0 ffffff", 20), band = ramp("14204a 2b4d9c 3d7fd6 6fbdf0"), foamR = ramp("8a9ac0 b4c4e0 d8e4f4 eef6ff ffffff", 16);
  const handle = ramp("2a0610 4a0814 6e0f1e a3162a d02432 ec4a3c ff8a6a", 18), gold = ramp("5a3408 8a5412 cf8d1e ffcb3d fff09a ffffff", 16);
  const bristle = ramp("4a2418 73381f a05a2c cc8447 eab676 f8d4a0 fff0de", 18), bubble = ramp("3d7fd6 8ed0f8 d8f4ff ffffff");
  const bowl = cache(() => {
    part(() => ell(34, 61, 17, 3.6, (nx, ny, nz, lx, ly, X, Y) => pick(cera, 0.52 - nx * 0.3 - ny * 0.1, X, Y)));
    part(() => {
      area(5, 45, 63, 62, (lx, ly, X, Y) => {
        const u = (lx - 34) / 29, v = (ly - 45) / 17, d = u * u + v * v;
        if (d > 1 || v < 0) return 0;
        const l = -0.6 * u - 0.3 * v + 0.45 * Math.sqrt(1 - d);
        const y = 51 + Math.sqrt(Math.max(0, 1 - u * u)) * 4, s = ly - y;
        if (s >= 0 && s < 2.4) {
          const k = ((Math.asin(cl(u, -1, 1)) * 12) % 1 + 1) % 1;
          const dia = Math.abs(k - 0.5) * 2 + Math.abs(s - 1.2) / 1.2 < 0.8;
          return pick(band, 0.42 + l * 0.5 + (dia ? 0.42 : 0), X, Y);
        }
        return pick(cera, 0.54 + l * 0.46 + (s >= -0.8 && s < 0 ? -0.2 : 0) + soft(X, Y) * 0.4, X, Y);
      });
    });
    ell(15, 52, 1.6, 3.4, WHITE, 0.5); dot(18, 57, WHITE, 3);
    part(() => ell(34, 45, 30, 7.5, (nx, ny, nz, lx, ly, X, Y, d) => pick(cera, 0.76 - nx * 0.14 - ny * 0.16 + (d > 0.9 ? -0.12 : 0), X, Y)));
    ell(34, 45, 26, 5.5, cera[7]); ell(34, 45.6, 25.4, 4.8, cera[10]);
  });
  function scene(f) {
    const ph = f * TAU / N, sx = Math.cos(ph) * 7, sy = Math.sin(ph) * 2, grow = 1 + 0.12 * Math.sin(ph - 1);
    use(bowl);
    // 泡のかたまり
    function foam(x, y, r, seed) {
      part(() => {
        ell(x, y, r, r * 0.85, S(foamR, null, 0.16));
        for (let k = 0; k < 4; k++) {
          const a = 3.6 + k * 0.75 + seed * 0.3, q = r * (0.42 + (k % 2) * 0.22);
          ell(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.85, r * 0.3, r * 0.27, (nx, ny, nz, lx, ly, X, Y) => pick(foamR, 0.9 - (nx + ny) * 0.2, X, Y));
        }
      }, foamR[1], 0.5);
      for (let k = 0; k < 3; k++) {
        const bx = x + Math.cos(k * 2.1 + seed) * r * 0.5, by = y + Math.sin(k * 2.1 + seed) * r * 0.35;
        dot(bx, by, foamR[5], 2); dot(bx - 0.4, by - 0.4, WHITE);
      }
    }
    [[15, 43, 7], [53, 43, 7], [22, 39, 7], [46, 38, 8], [34, 38, 9]].forEach(([x, y, r], i) => foam(x, y - (grow - 1) * 8, r * grow, i));
    // ブラシ
    const bx = 34 + sx, by = 31 + sy, tilt = sx * 0.6;
    part(() => {
      poly([[bx - 6, by - 2], [bx + 6, by - 2], [bx + 12 - sx * 0.3, by + 9], [bx + 9.6 - sx * 0.3, by + 10.6], [bx + 6 - sx * 0.3, by + 13], [bx + 2 - sx * 0.3, by + 11.8], [bx - 2 - sx * 0.3, by + 13.6], [bx - 8 - sx * 0.3, by + 12], [bx - 12 - sx * 0.3, by + 8]], (lx, ly, X, Y) => {
        const k = (lx - bx) / (6 + (ly - by + 2) * 0.42) * 9;
        const strand = vn(k * 2.4 + 20, ly * 0.12) - 0.5;
        let s = 0.54 - (lx - bx) * 0.018 + strand * 0.75;
        if (ly > by + 7 + Math.sin(k * 3)) s += 0.34;
        return pick(bristle, s, X, Y);
      });
    });
    part(() => {
      rect(bx - 7, by - 7, 15, 6, (lx, ly, X, Y) => {
        const u = (lx - bx) / 7.5;
        return pick(gold, (u < -0.55 ? 0.68 : u < -0.3 ? 0.95 : u < 0.5 ? 0.58 : 0.34) + metal(X * 2, Y) - (Math.abs(ly - by + 3.4) < 0.5 ? 0.3 : 0), X, Y);
      });
    });
    part(() => {
      cap(bx + tilt * 0.4, by - 11, bx + tilt, by - 19, 4, 6, S(handle, null, 0.02));
      ell(bx + tilt, by - 20, 8, 8, S(handle, soft, 0));
      ell(bx, by - 9, 7.5, 3.5, S(handle, null, 0.04));
    });
    ell(bx + tilt - 3.4, by - 23, 1.6, 2.8, handle[15], 0.5); dot(bx + tilt - 3.6, by - 24.4, WHITE, 3);
    ln(bx - 4.4, by - 10, bx - 2.6, by - 14, handle[14], 2); ln(bx + tilt + 4, by - 16.6, bx + tilt + 6, by - 19, handle[10], 2);
    // 手前の泡
    [[11, 46, 5.5], [19, 46, 6.5], [29, 45, 6], [40, 46, 6.5], [50, 45, 6.5], [58, 46, 4.5]].forEach(([x, y, r], i) => {
      const w = Math.sin(ph * 2 + i * 1.7);
      foam(x + (i - 2.5) * (grow - 1) * 4, y - w - (grow - 1) * 6, r * grow, i + 2);
    });
    const orb = (x, y, r) => {
      ell(x, y, r, r, (nx, ny, nz, lx, ly, X, Y, d) => pick(bubble, d > 0.55 ? 0.3 + (nx + ny > 0 ? 0.4 : 0) : 0.75, X, Y));
      dot(x - r * 0.4, y - r * 0.4, WHITE, 2);
    };
    for (const [x, y] of [[18, 43], [31, 43], [43, 46], [51, 41], [24, 47]]) orb(x, y, 1.6);
    // 舞う泡
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 6) % 24) / 24;
      const x = k % 2 ? 51 + u * 9 + k : 17 - u * 9 - k, y = 36 - u * 26 + k * 2;
      part(() => orb(x, y, 1.4 + (k % 3) * 0.7), bubble[0], 0);
    }
  }

  return function(frame = 0) {
    reset(screen);
    T = screen;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return shaving_brush_hi;
},
function(){
const stink_cloud_hi = (() => {
  // もわもわ悪臭の雲　12fps・48コマ
  const size = 164, N = 48, Z = 2.18, OFF = 82 - 34 * Z, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const screen = mk(), tmp = mk(), post = [];
  let T = screen;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sm(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
  }
  // 暗→明の色の並びを作る
  function ramp(str, steps) {
    const src = str.split(" ").map(h => hex("#" + h)), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const C = h => hex("#" + h);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.5) * 0.8);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 模様の元になるざらつき表
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function h2(x, y) { return NT[((x & 63) | ((y & 63) << 6))]; }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す。X,Yは画素）
  const wood = (X, Y) => { const s = Math.sin(Y * 0.95 + vn(X * 0.05, Y * 0.16) * 9); return (s > 0.75 ? -0.14 : s < -0.85 ? 0.08 : 0) + (vn(X * 0.3, Y * 0.9) - 0.5) * 0.1; };
  const woodV = (X, Y) => wood(Y, X);
  const stone = (X, Y) => (vn(X * 0.16, Y * 0.16) - 0.5) * 0.16 + (h2(X, Y) > 0.9 ? 0.09 : h2(X, Y) < 0.08 ? -0.1 : 0);
  const cloth = (X, Y) => (((X >> 1) + (Y >> 1)) & 1 ? 0.035 : -0.035) + (vn(X * 0.09, Y * 0.09) - 0.5) * 0.07;
  const metal = (X, Y) => { const s = Math.sin((X - Y * 0.5) * 0.16); return (s > 0.86 ? 0.14 : s < -0.9 ? -0.08 : 0) + (vn(X * 0.6, Y * 0.06) - 0.5) * 0.06; };
  const soft = (X, Y) => (vn(X * 0.12, Y * 0.12) - 0.5) * 0.09;
  const fur = (X, Y) => (vn((X + Y * 0.45) * 0.62, Y * 0.17) - 0.5) * 0.24;
  // 光は左上から
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.26, 0, 1); }
  // 丸い面の塗り
  function S(r, tx, bias) {
    bias = bias || 0;
    return (nx, ny, nz, lx, ly, X, Y) => pick(r, lt(nx, ny, nz) + bias + (tx ? tx(X, Y) : 0), X, Y);
  }
  // 平らな面の塗り（v0を基準に右と下へ向かって暗くする）
  function F(r, v0, gx, gy, tx) {
    return (lx, ly, X, Y) => pick(r, v0 - (lx - 34) * (gx || 0) - (ly - 34) * (gy || 0) + (tx ? tx(X, Y) : 0), X, Y);
  }

  const PX = v => OFF + v * Z, LX = X => (X + 0.5 - OFF) / Z;
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3 || !c) return;
    T.d[Y * size + X] = c;
    if (X < T.x0) T.x0 = X;
    if (X > T.x1) T.x1 = X;
    if (Y < T.y0) T.y0 = Y;
    if (Y > T.y1) T.y1 = Y;
  }
  function has(lx, ly) { return screen.d[Math.floor(PX(ly)) * size + Math.floor(PX(lx))] !== 0; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(size - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PX(y0))), yb = Math.min(size - 3, Math.ceil(PX(y1)));
    for (let Y = ya; Y <= yb; Y++) {
      const ly = LX(Y);
      for (let X = xa; X <= xb; X++) {
        const c = fn(LX(X), ly, X, Y);
        if (c) put(X, Y, c);
      }
    }
  }
  function rect(x, y, w, h, fn) {
    const flat = typeof fn === "number";
    const xa = Math.round(PX(x)), xb = Math.max(xa + 1, Math.round(PX(x + w)));
    const ya = Math.round(PX(y)), yb = Math.max(ya + 1, Math.round(PX(y + h)));
    for (let Y = ya; Y < yb; Y++) for (let X = xa; X < xb; X++) put(X, Y, flat ? fn : fn(LX(X), LX(Y), X, Y));
  }
  // 楕円。fnが数値ならベタ塗り、rotは傾き
  function ell(cx, cy, rx, ry, fn, rot) {
    const flat = typeof fn === "number", co = rot ? Math.cos(rot) : 1, si = rot ? Math.sin(rot) : 0;
    const R = rot ? Math.max(rx, ry) : 0, ex = rot ? R : rx, ey = rot ? R : ry;
    area(cx - ex, cy - ey, cx + ex, cy + ey, (lx, ly, X, Y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * co + dy * si) / rx, ny = (dy * co - dx * si) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return fn;
      return fn(nx * co - ny * si, nx * si + ny * co, Math.sqrt(1 - d), lx, ly, X, Y, d);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const flat = typeof fn === "number", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (flat) return fn;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), lx, ly, X, Y, t, ss);
    });
  }
  function tube(pts, r0, r1, fn) {
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) cap(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0 + (r1 - r0) * k / n, r0 + (r1 - r0) * (k + 1) / n, fn);
  }
  // 多角形（走査線で塗る）
  function poly(p, fn) {
    const flat = typeof fn === "number";
    const q = p.map(v => [PX(v[0]), PX(v[1])]);
    let a = 1e9, b = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); }
    for (let Y = Math.max(2, Math.floor(a)); Y <= Math.min(size - 3, Math.ceil(b)); Y++) {
      const yc = Y + 0.5, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yc) !== (v[1] > yc)) xs.push((v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X < xs[k + 1] - 0.5; X++) put(X, Y, flat ? fn : fn(LX(X), LX(Y), X, Y));
      }
    }
  }
  // 線（wは画素の太さ）
  function ln(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(ax + (bx - ax) * i / n - (w - 1) / 2), Y = Math.floor(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(X + k, Y + j, c);
    }
  }
  function path(pts, c, w) { for (let k = 0; k + 1 < pts.length; k++) ln(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], c, w); }
  function dot(lx, ly, c, w) {
    w = w || 1;
    const X = Math.floor(PX(lx) - (w - 1) / 2), Y = Math.floor(PX(ly) - (w - 1) / 2);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) put(X + k, Y + j, c);
  }
  function ink(c, k) { return pack(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k); }
  const WHITE = pack(255, 252, 240), DARK = pack(30, 14, 46);
  function reset(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 重なる部品：ふちに濃い線を付け、左上を明るく右下を暗くする。ol=false で線なし
  function part(fn, ol, bev) {
    const main = T;
    reset(tmp);
    T = tmp;
    fn();
    T = main;
    if (tmp.x1 < 0) return;
    const d = tmp.d, out = T.d, W = size, b = bev === undefined ? 1 : bev;
    const xa = Math.max(2, tmp.x0 - 1), xb = Math.min(W - 3, tmp.x1 + 1), ya = Math.max(2, tmp.y0 - 1), yb = Math.min(W - 3, tmp.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
        let c = d[i];
        if (c) {
          if (b) {
            if (!d[i - W - 1]) c = mix(c, WHITE, 0.3 * b);
            else if (!d[i + W + 1]) c = mix(c, DARK, 0.32 * b);
            else if (!d[i - 2 * W - 2]) c = mix(c, WHITE, 0.14 * b);
            else if (!d[i + 2 * W + 2]) c = mix(c, DARK, 0.16 * b);
          }
          out[i] = c;
        } else if (ol !== false) {
          const n = d[i - 1] || d[i + 1] || d[i - W] || d[i + W];
          if (n) out[i] = typeof ol === "number" ? ol : ink(n, 0.26);
        }
      }
    }
    if (xa < T.x0) T.x0 = xa;
    if (xb > T.x1) T.x1 = xb;
    if (ya < T.y0) T.y0 = ya;
    if (yb > T.y1) T.y1 = yb;
  }
  // 動かない絵は先に描いておく
  function cache(fn) {
    const L = mk(), main = T;
    T = L;
    fn();
    T = main;
    return L;
  }
  // 描いておいた層を重ねる。dx,dyは論理座標、angは(px,py)を中心にした回転
  function use(L, dx, dy, ang, px, py) {
    if (L.x1 < 0) return;
    const tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    if (!ang) {
      const xa = Math.max(L.x0, 2 - tx), xb = Math.min(L.x1, size - 3 - tx), ya = Math.max(L.y0, 2 - ty), yb = Math.min(L.y1, size - 3 - ty), out = T.d, src = L.d, sh = ty * size + tx;
      for (let y = ya; y <= yb; y++) for (let x = xa, i = y * size + xa; x <= xb; x++, i++) { const c = src[i]; if (c) out[i + sh] = c; }
      if (xa + tx < T.x0) T.x0 = xa + tx;
      if (xb + tx > T.x1) T.x1 = xb + tx;
      if (ya + ty < T.y0) T.y0 = ya + ty;
      if (yb + ty > T.y1) T.y1 = yb + ty;
      return;
    }
    const cx = PX(px), cy = PX(py), ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - cx, v = (k & 2 ? L.y1 + 1 : L.y0) - cy;
      const x = cx + tx + u * ca - v * sa, y = cy + ty + u * sa + v * ca;
      a = Math.min(a, x); e = Math.max(e, x); b = Math.min(b, y); f = Math.max(f, y);
    }
    for (let y = Math.floor(b); y <= Math.ceil(f); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(e); x++) {
        const u = x + 0.5 - cx - tx, v = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + u * ca + v * sa), sy = Math.floor(cy - u * sa + v * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) put(x, y, c);
      }
    }
  }
  // 輪郭の外に載せる粒と光
  function gl(lx, ly, c, w) { post.push([Math.floor(PX(lx)), Math.floor(PX(ly)), c, w || 2]); }
  function spark(lx, ly, r, c1, c2) {
    const X = Math.floor(PX(lx)), Y = Math.floor(PX(ly)), R = Math.round(r * Z);
    c2 = c2 || WHITE;
    post.push([X - 1, Y - 1, c2, 3]);
    for (let k = 2; k <= R; k++) {
      const c = k <= R * 0.55 ? c2 : c1;
      post.push([X - k, Y, c, 1], [X + k, Y, c, 1], [X, Y - k, c, 1], [X, Y + k, c, 1]);
    }
    post.push([X - 2, Y - 2, c1, 1], [X + 2, Y - 2, c1, 1], [X - 2, Y + 2, c1, 1], [X + 2, Y + 2, c1, 1]);
  }
  function finish() {
    const d = screen.d, W = size;
    data.fill(0);
    for (let y = screen.y0 - 1; y <= screen.y1 + 1; y++) {
      for (let x = screen.x0 - 1, i = y * W + x; x <= screen.x1 + 1; x++, i++) {
        const c = d[i];
        if (c) { data[i] = c; continue; }
        const n = d[i - W] || d[i - 1] || d[i + 1] || d[i + W];
        if (n) data[i] = ink(n, 0.2);
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let k = 0; k < q[3]; k++) {
        const x = q[0] + k, y = q[1] + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) data[y * W + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const gas = ramp("3e4a14 5a6818 6f7a1c 8c9c22 aebf2c cbdc44 e2ec62 f4fa9c", 24), line = ramp("6f7a1c aebf2c cbdc44 4aab45 8bd458");
  const fly = ramp("0e0a14 251728 4a4a68 77789a", 8), wingR = ramp("a9adc4 d4d9e6 ffffff"), K = C("251728");
  function scene(f) {
    const ph = f * TAU / N;
    // 立ちのぼる波線
    [[18, 0, 16], [34, 2.1, 6], [50, 4.2, 14]].forEach(([x0, off, top], i) => {
      for (let y = top - 4; y <= 21; y += 0.4) {
        if ((((y + Math.floor(f / 2)) % 11) + 11) % 11 < 2) continue;
        const x = x0 + Math.sin(y * 0.55 + ph * 3 + off) * 2.6;
        gl(x - 0.8, y, line[0], 2); gl(x + 0.8, y, line[0], 2); gl(x, y, i === 1 ? line[2] : line[4], 2);
      }
    });
    const puff = (x, y, r, k, bias) => {
      const s = 1 + 0.09 * Math.sin(ph * 2 + k);
      x = Math.round((x + Math.sin(ph + k) * 1.2) * Z) / Z; y = Math.round((y + Math.cos(ph * 2 + k) * 0.8) * Z) / Z;
      const ox = Math.round(x * Z), oy = Math.round(y * Z);
      part(() => ell(x, y, r * s, r * s, (nx, ny, nz, lx, ly, X, Y) =>
        pick(gas, lt(nx, ny, nz) * 0.74 + 0.1 + bias + (vn((X - ox) * 0.14 + k * 7, (Y - oy) * 0.14 + k * 3) - 0.5) * 0.22, X, Y)), gas[1], 0.5);
    };
    puff(14, 47, 10, 0, -0.02);
    puff(54, 47, 10, 2, -0.04);
    puff(23, 37, 11, 1, 0.07);
    puff(45, 36, 12, 3, 0.05);
    puff(34, 45, 17, 4, 0);
    puff(21, 53, 9, 5, -0.04);
    puff(46, 53, 9.5, 1.5, -0.08);
    puff(34, 56, 8, 3.5, -0.14);
    // もくもくの筋
    for (const [x, y, r, a] of [[23, 36, 6, 3.5], [45, 35, 7, 3.9], [14, 48, 6, 2.6], [54, 46, 5.4, 4.6]]) {
      for (let t = 0; t <= 1; t += 0.08) dot(x + Math.cos(a + t * 1.7) * r, y + Math.sin(a + t * 1.7) * r, gas[21], 2);
    }
    // 渋い顔
    const sq = f % 24 < 12 ? 0 : 1;
    for (const d of [-1, 1]) {
      const x = 34 + d * 7;
      path([[x - d * 3, 43 + sq], [x + d * 1.6, 45], [x - d * 3, 47 - sq]], K, 3);
      ell(34 + d * 11, 50, 2.6, 1.4, mix(gas[10], C("ec4a3c"), 0.25));
      path([[x - 3, 40.6 + sq * 0.6 - d * 0.9], [x + 3, 40.6 + sq * 0.6 + d * 0.9]], gas[3], 2);
    }
    path([[29, 53], [31, 51], [34, 53], [37, 51], [39, 53]], K, 3);
    for (const [x, y] of [[22, 33], [46, 31], [52, 45], [13, 45], [41, 56]]) {
      ell(x, y, 1.6, 1.6, gas[4]); ell(x + 0.3, y + 0.3, 1, 1, gas[9]); dot(x - 0.7, y - 0.7, gas[23], 2);
    }
    // 虫：周回してふらりと落ちる
    function bug(x, y, dead) {
      x = Math.round(x * Z) / Z; y = Math.round(y * Z) / Z;
      const up = dead ? -2 : (f & 1 ? 3 : 1);
      part(() => {
        for (const d of [-1, 1]) {
          ell(x + d * 3, y - up, 2.8, dead ? 1.6 : 2, S(wingR, null, 0.3), d * (dead ? 0.3 : -0.5));
          ln(x + d * 1.4, y - up + 0.4, x + d * 4.6, y - up - 0.4, wingR[0]);
        }
      }, fly[2], 0);
      part(() => ell(x, y, 3, 2.8, S(fly, fur, 0.06)));
      if (dead) {
        for (const d of [-1.2, 1.2]) { ln(x + d - 0.6, y - 0.8, x + d + 0.6, y + 0.4, WHITE); ln(x + d + 0.6, y - 0.8, x + d - 0.6, y + 0.4, WHITE); }
        for (const d of [-1.6, 0, 1.6]) ln(x + d, y + 2.6, x + d * 1.6, y + 4.4, fly[1]);
      } else {
        for (const d of [-1.2, 1.2]) { ell(x + d, y - 0.2, 0.9, 1, C("ec4a3c")); dot(x + d - 0.3, y - 0.6, C("ff8a6a")); }
        for (const d of [-1.6, 0, 1.6]) ln(x + d, y + 2.6, x + d * 1.4, y + 3.8, fly[1]);
      }
    }
    const orbit = a => [34 + Math.cos(a) * 27, 26 + Math.sin(a) * 13];
    if (f < 30) {
      const a = -2.9 + f / 30 * Math.PI * 2.1, p = orbit(a);
      for (let k = 2; k < 8; k += 1.4) { const q = orbit(a - k * 0.11); if (!has(q[0], q[1])) gl(q[0], q[1], fly[4], 2); }
      bug(p[0], p[1], false);
    } else if (f < 42) {
      const u = (f - 30) / 12, p = orbit(-2.9 + Math.PI * 2.1);
      bug(p[0] + Math.sin(u * 10) * 3 + u * 2, p[1] + u * u * 36, u > 0.25);
    } else {
      const u = (f - 42) / 6, p = orbit(-2.9);
      bug(p[0], p[1] + (1 - u) * 8, false);
    }
    const p2 = orbit(ph * 2 + 1.2), mx = p2[0], my = 34 + (p2[1] - 26) * 0.6 - 16;
    part(() => ell(mx + ((f & 1) ? 1.6 : -1.6), my - 1.8, 1.7, 1.2, S(wingR, null, 0.3)), fly[2], 0);
    part(() => ell(mx, my, 1.8, 1.6, S(fly, null, 0.1)));
  }

  return function(frame = 0) {
    reset(screen);
    T = screen;
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    finish();
    return canvas;
  };
})();
return stink_cloud_hi;
},
function(){
const rainbow_eucalyptus_hi = (() => {
  // 虹色の樹皮のユーカリ　12fps・48コマ
  const W = 72, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / W, O = (W - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const pool = [];
  const post = [];
  let T = fb, bb = [size, size, -1, -1], depth = 0, onlyOn = false;

  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const cache = {};
  function hex(h) {
    let c = cache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  const rgbc = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(128 * 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const a = x >> 2, b = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const p = hash(a, b), q = hash((a + 1) & 31, b), r = hash(a, (b + 1) & 31), s = hash((a + 1) & 31, (b + 1) & 31);
      NZ[y * 128 + x] = (p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v) * 0.72 + hash(x, y + 77) * 0.28;
    }
  }
  const nz = (u, v) => NZ[((v & 127) << 7) | (u & 127)];
  const TEX = {
    none: () => 0,
    soft: (u, v) => (nz(u, v) - 0.5) * 0.1,
    wood: (u, v) => Math.sin(v * 1.25 + nz(u >> 2, v >> 1) * 11) * 0.075 + (nz(u >> 3, v) - 0.5) * 0.12,
    woodv: (u, v) => Math.sin(u * 1.25 + nz(u >> 1, v >> 2) * 11) * 0.075 + (nz(u, v >> 3) - 0.5) * 0.12,
    metal: (u, v) => (hash(3, v) - 0.5) * 0.09 + (nz(u >> 2, v) - 0.5) * 0.06,
    metalv: (u, v) => (hash(u, 3) - 0.5) * 0.09 + (nz(u, v >> 2) - 0.5) * 0.06,
    cloth: (u, v) => (((u + v) & 1) ? 0.04 : -0.04) + ((u % 4 === 0) ? -0.035 : 0) + (nz(u, v) - 0.5) * 0.07,
    stone: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.22 + (hash(u, v) > 0.95 ? 0.13 : hash(v, u) > 0.95 ? -0.11 : 0),
    skin: (u, v) => (nz(u, v) - 0.5) * 0.05,
    fur: (u, v) => (hash(u, v >> 1) - 0.5) * 0.17 + (nz(u, v) - 0.5) * 0.07,
    card: (u, v) => (nz(u, v * 2) - 0.5) * 0.11 + (hash(u, v) > 0.93 ? -0.09 : 0) + (u % 5 === 0 ? 0.03 : 0),
    leaf: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.34
  };
  // 色の帯を12段に展開する
  function mat(colors, tex, o) {
    const src = colors.split(" ").map(c => parseInt(c, 16));
    const r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = rgbc(ch(16), ch(8), ch(0));
    }
    return { r, t: TEX[tex || "soft"], o: o || 0 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let SX = 0, SY = 0;
  function sh(m, v, u, w) {
    const k = Math.floor((v + m.t(u | 0, w | 0)) * 11 + 0.5 + (BAY[((SY & 3) << 2) | (SX & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  const resolve = (m, X, Y, v, u, w) => (typeof m === "string" ? hex(m) : typeof m === "function" ? m(X, Y, v, u, w) : sh(m, v, u, w));
  const lt = (nx, ny, nz1) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  const px = X => (X + O + 0.5) * Z - 0.5;
  const dX = p => (p + 0.5) / Z - O - 0.5;

  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (onlyOn && !T[i]) return;
    T[i] = c;
    if (x < bb[0]) bb[0] = x;
    if (y < bb[1]) bb[1] = y;
    if (x > bb[2]) bb[2] = x;
    if (y > bb[3]) bb[3] = y;
  }
  // fn(X, Y, 画素x, 画素y) を設計座標の範囲に適用
  function paint(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(px(x0))), xb = Math.min(size - 2, Math.ceil(px(x1)));
    const ya = Math.max(1, Math.floor(px(y0))), yb = Math.min(size - 2, Math.ceil(px(y1)));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        SX = x; SY = y;
        const c = fn(dX(x), dX(y), x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  function decal(fn) { const k = onlyOn; onlyOn = true; fn(); onlyOn = k; }

  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot);
    const R = rot ? Math.max(a, b) : 0, flat = o.flat === undefined ? 1 : o.flat, bias = o.bias || 0;
    const ox = Math.round(px(cx)), oy = Math.round(px(cy));
    paint(cx - (R || a), cy - (R || b), cx + (R || a), cy + (R || b), (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      const lx = (dx * ca + dy * sa) / a, ly = (dy * ca - dx * sa) / b, d = lx * lx + ly * ly;
      if (d > 1) return 0;
      const nx = lx * ca - ly * sa, ny = lx * sa + ly * ca;
      const v = 0.55 + (lt(nx, ny, Math.sqrt(1 - d)) - 0.55) * flat + bias;
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const R = Math.max(r0, r1) + 0.4, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const ux = -dy / len, uy = dx / len, bias = o.bias || 0;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = X - x0 - t * dx, qy = Y - y0 - t * dy, r = r0 + (r1 - r0) * t + 0.25, d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const v = lt(qx / r, qy / r, Math.sqrt(1 - d2 / (r * r))) + bias;
      return resolve(m, X, Y, v, t * len * Z, (qx * ux + qy * uy) * Z);
    });
  }
  // 多角形。縁に面取りの明暗が付く
  function poly(p, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const s = area > 0 ? 1 : -1, bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], len = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, len * len, (s * dy / len) * -0.55 + (-s * dx / len) * -0.7];
    });
    const ox = Math.round(px(a)), oy = Math.round(px(b)), gw = e - a || 1, gh = f - b || 1;
    paint(a, b, e, f, (X, Y, x, y) => {
      let inside = false, best = 1e9, bl = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y + 0.001) !== (yj > Y + 0.001) && X < (xj - xi) * (Y + 0.001 - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0; i < E.length; i++) {
        const q = E[i];
        const t = cl(((X - q[0]) * q[2] + (Y - q[1]) * q[3]) / (q[4] || 1), 0, 1);
        const ex = X - q[0] - q[2] * t, ey = Y - q[1] - q[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; bl = q[5]; }
      }
      let v = 0.6 - ((X - a) / gw - 0.5) * 0.14 - ((Y - b) / gh - 0.5) * 0.2 + bias;
      if (best < bev * bev) v += bl * 0.34 * (1 - Math.sqrt(best) / bev * 0.5);
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  // 角丸の面取り箱（座標は左上の画素と幅高さ）
  function box(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const r = Math.min(o.r === undefined ? 1 : o.r, w / 2, h / 2), bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const cx = cl(X, x0 + r, x1 - r), cy = cl(Y, y0 + r, y1 - r);
      if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) > r * r + 0.01) return 0;
      let v = 0.6 - ((X - x0) / w - 0.5) * 0.12 - ((Y - y0) / h - 0.5) * 0.18 + bias;
      if (Y - y0 < bev) v += 0.2; else if (y1 - Y < bev) v -= 0.24;
      if (X - x0 < bev) v += 0.12; else if (x1 - X < bev) v -= 0.2;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (X - x0) / w * 2 - 1;
      let v = lt(n, 0.15, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 横の円柱
  function hcyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (Y - y0) / h * 2 - 1;
      let v = lt(0.1, n, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  function ring(cx, cy, rx, ry, th, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, ia = Math.max(0.1, a - th), ib = Math.max(0.1, b - th);
    paint(cx - a, cy - b, cx + a, cy + b, (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      if (dx * dx / (a * a) + dy * dy / (b * b) > 1 || dx * dx / (ia * ia) + dy * dy / (ib * ib) < 1) return 0;
      const v = 0.55 - (dx / a) * 0.2 - (dy / b) * 0.3 + (o.bias || 0);
      return resolve(m, X, Y, v, x, y);
    });
  }
  // 線。wは画素の太さ
  function line(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = px(y0), bx = px(x1), by = px(y1), col = hex(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, col);
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 画素半径rの点
  function dot(X, Y, c, r) {
    const cx = Math.round(px(X)), cy = Math.round(px(Y)), col = hex(c);
    r = r || 0;
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) plot(cx + i, cy + j, col);
  }
  function rivet(X, Y, hi, lo) {
    dot(X, Y, lo, 1.4);
    const x = Math.round(px(X)), y = Math.round(px(Y));
    plot(x - 1, y - 1, hex(hi)); plot(x, y - 1, hex(hi)); plot(x - 1, y, hex(hi));
  }

  function layerBuf() { return { d: new Uint32Array(size * size), bb: null }; }
  function inkOf(c, k) {
    return rgbc(18 + ((c & 255) * k | 0), 9 + (((c >> 8) & 255) * k * 0.85 | 0), 28 + (((c >> 16) & 255) * k | 0));
  }
  // fnの描画を別の層にまとめ、縁取りを付けて重ねる
  function part(fn, ol) {
    const L = pool[depth] || (pool[depth] = layerBuf()), bt = T, bbb = bb, on = onlyOn;
    depth++; T = L.d; bb = [size, size, -1, -1]; onlyOn = false;
    fn();
    const top = bb, d = L.d;
    depth--; T = bt; bb = bbb; onlyOn = on;
    if (top[2] < 0) return;
    const col = ol ? hex(ol) : 0;
    for (let y = top[1] - 1; y <= top[3] + 1; y++) {
      for (let x = top[0] - 1; x <= top[2] + 1; x++) {
        const i = y * size + x;
        if (d[i]) { plot(x, y, d[i]); continue; }
        if (!T[i]) continue;
        const n = d[i - 1] || d[i + 1] || d[i - size] || d[i + size];
        if (n) T[i] = col || inkOf(n, 0.28);
      }
    }
    for (let y = top[1]; y <= top[3]; y++) d.fill(0, y * size + top[0], y * size + top[2] + 1);
  }
  // 動かない部分は初期化時に焼いておく
  function bake(fn) {
    const L = layerBuf(), bt = T, bbb = bb;
    T = L.d; bb = [size, size, -1, -1];
    fn();
    L.bb = bb; T = bt; bb = bbb;
    return L;
  }
  function stamp(L, dx, dy, ol) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), b = L.bb, d = L.d;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const c = d[y * size + x];
        if (c) { plot(x + ox, y + oy, c); continue; }
        if (ol === false) continue;
        const i = (y + oy) * size + x + ox;
        if (T[i]) {
          const n = d[y * size + x - 1] || d[y * size + x + 1] || d[(y - 1) * size + x] || d[(y + 1) * size + x];
          if (n) T[i] = inkOf(n, 0.28);
        }
      }
    }
  }
  function glint(X, Y, c, r) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), r || 0, 0]); }
  function spark(X, Y, r, c) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), Math.round(r * Z), 1]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size];
        if (n) { data[i] = inkOf(n, 0.18); continue; }
        const s = fb[i - 1] || fb[i + 1];
        if (s) { data[i] = inkOf(s, 0.22); continue; }
        const u = fb[i + size];
        data[i] = u ? inkOf(u, 0.3) : 0;
      }
    }
    const white = hex("#ffffff");
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2], r = q[3];
      if (!q[4]) {
        const R = Math.ceil(r);
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) put(x + i, y + j, c);
        continue;
      }
      put(x, y, white);
      for (let k = 1; k <= r; k++) {
        const col = k <= r * 0.55 ? white : c;
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      const h = Math.max(1, r >> 2);
      for (let k = 1; k <= h; k++) {
        const col = k === 1 ? white : c;
        put(x - k, y - k, col); put(x + k, y - k, col); put(x - k, y + k, col); put(x + k, y + k, col);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const barkC = [
    mat("153f2e 1f6b3c 329a48 6cc450 b4ea6c", "woodv"), mat("0d3f4c 125a60 1f9490 5cd0bc b8f0e0", "woodv"),
    mat("6a2c14 8a3a12 c85a18 f0862a ffc870", "woodv"), mat("1c2660 2b4a9c 3b7ad6 67b0f2 b4e2ff", "woodv"),
    mat("33205a 563a8c 8860bc bc96e4 e4d0fa", "woodv"), mat("5a0c1c a3162a d02432 ec3d3c ff9a80", "woodv"),
    mat("1f4a22 329a48 6cc450 b4ea6c e8ffb0", "woodv")];
  const root = mat("2a1410 4a2418 7a4224 a86a36 d09a58", "woodv");
  const leafM = mat("0f2f24 1f6b3c 329a48 6cc450 b4ea6c", "leaf");
  const peel = mat("4a2418 a86a36 d09a58 f2dcaa fff6dc", "woodv");
  const inner = mat("b87a18 eeb02c ffd84a fff3a0 ffffff", "woodv");
  const red = mat("6e0f1e a3162a ec3d3c ff7a64 ffc2ae", "woodv");
  const trunkPoly = [[26, 20], [42, 20], [43, 34], [44, 46], [47, 55], [51, 62], [42, 60], [38, 62], [34, 60], [30, 62], [26, 60], [18, 62], [22, 54], [24, 44], [25, 32]];
  const wood = bake(() => {
    part(() => {
      seg(26, 55, 14, 61, 3.6, 1.2, root);
      seg(42, 55, 55, 61, 3.6, 1.2, root);
      seg(30, 25, 18, 13, 3.2, 1.4, barkC[1]);
      seg(40, 25, 51, 12, 3.2, 1.4, barkC[2]);
      seg(34, 24, 33, 13, 2.6, 1.6, barkC[4]);
    });
    part(() => {
      poly(trunkPoly, (X, Y, v, u, w) => {
        const q = X + Math.sin(Y * 0.19) * 1.8 + (Y - 40) * 0.07 + (nz(w >> 2, 9) - 0.5) * 1.2;
        const s = (q - 20) / 3.7, k = ((Math.floor(s) % 7) + 7) % 7, fr = s - Math.floor(s);
        const edge = (X - 34) / 13;
        let b = 0.62 - edge * 0.42 - (edge > 0.55 ? 0.12 : 0) + (fr < 0.3 ? 0.1 : fr > 0.82 ? -0.16 : 0);
        const cut = nz(Math.floor(s) * 37 + 5, w >> 1);
        if (cut > 0.7) b += 0.14;
        if (fr > 0.9) b -= 0.16;
        if (hash(u >> 1, w >> 3) > 0.94) b -= 0.18;
        return sh(barkC[k], b, u, w);
      }, { bev: 1.6 });
      // はがれ目の下の鮮やかな面
      poly([[36, 33], [40, 36], [39.5, 47], [37, 45], [36, 45]], inner);
      poly([[27, 46], [29, 44], [29.5, 53], [28, 55]], red, { bev: 0.8 });
    });
    line(36, 33, 36, 45, "#8a3a12", 2);
    line(40, 36, 39.5, 47, "#fff6dc", 1);
    // 幹のふし
    for (const q of [[31, 39], [41, 52]]) {
      ell(q[0], q[1], 1.2, 1.8, "#4a2418");
      ell(q[0], q[1] - 0.3, 0.5, 0.9, "#d09a58");
    }
  });
  const leaves = [[14, 16, 9, 6], [54, 15, 9, 6], [23, 11, 10, 7], [45, 10, 10, 7], [34, 14, 11, 8]];
  const crowns = leaves.map((q, n) => bake(() => {
    part(() => {
      ell(q[0], q[1], q[2] - 1, q[3] - 1, leafM, { bias: -0.08 });
      // 葉の一枚ずつ
      for (let k = 0; k < 34; k++) {
        const a = k * 2.4 + n, r = Math.sqrt((k + 0.5) / 34);
        const x = q[0] + Math.cos(a) * r * (q[2] - 1.2), y = q[1] + Math.sin(a) * r * (q[3] - 1.2);
        const lit = -(x - q[0]) / q[2] * 0.25 - (y - q[1]) / q[3] * 0.3;
        part(() => ell(x, y, 2.2, 0.9, leafM, { rot: Math.cos(a) * 0.9 + 0.4, bias: lit }), "#153f2e");
      }
    }, "#0f2f24");
  }));
  function draw(f, ph) {
    const sway = Math.round(Math.sin(ph));
    stamp(wood);
    crowns.forEach((c, n) => stamp(c, n % 2 ? sway * 0.9 : -sway * 0.9, 0));
    const fall = f / 48;
    const x = 45 + fall * 11 + Math.sin(ph * 2) * 3, y = 30 + fall * 27, c = Math.cos(ph * 2);
    part(() => {
      seg(x - 3 * c, y - 3.5, x + 1, y, 1, 1.9, peel);
      seg(x + 1, y, x + 3 * c, y + 3.5, 1.9, 0.6, peel);
    });
    line(x - 2 * c, y - 2, x + 2 * c, y + 2, "#a86a36");
    const q = (f + 24) % 48 / 48, lx = 20 - q * 8, ly = 34 + q * 22, s = Math.sin(ph * 2) * 3;
    part(() => {
      seg(lx, ly, lx + s * 0.6 + 0.6, ly + 2.5, 0.8, 1.6, red);
      seg(lx + s * 0.6 + 0.6, ly + 2.5, lx + s, ly + 5, 1.6, 0.4, red);
    });
    if (f % 24 < 8) spark(38, 39, f % 24 < 3 ? 1.5 : 2.6, "#fff3a0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    bb = [size, size, -1, -1];
    draw(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return rainbow_eucalyptus_hi;
},
function(){
const rhodochrosite_hi = (() => {
  // 縞の菱マンガン鉱　12fps・48コマ
  const W = 68, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / W, O = (W - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const pool = [];
  const post = [];
  let T = fb, bb = [size, size, -1, -1], depth = 0, onlyOn = false;

  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const cache = {};
  function hex(h) {
    let c = cache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  const rgbc = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(128 * 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const a = x >> 2, b = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const p = hash(a, b), q = hash((a + 1) & 31, b), r = hash(a, (b + 1) & 31), s = hash((a + 1) & 31, (b + 1) & 31);
      NZ[y * 128 + x] = (p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v) * 0.72 + hash(x, y + 77) * 0.28;
    }
  }
  const nz = (u, v) => NZ[((v & 127) << 7) | (u & 127)];
  const TEX = {
    none: () => 0,
    soft: (u, v) => (nz(u, v) - 0.5) * 0.1,
    wood: (u, v) => Math.sin(v * 1.25 + nz(u >> 2, v >> 1) * 11) * 0.075 + (nz(u >> 3, v) - 0.5) * 0.12,
    woodv: (u, v) => Math.sin(u * 1.25 + nz(u >> 1, v >> 2) * 11) * 0.075 + (nz(u, v >> 3) - 0.5) * 0.12,
    metal: (u, v) => (hash(3, v) - 0.5) * 0.09 + (nz(u >> 2, v) - 0.5) * 0.06,
    metalv: (u, v) => (hash(u, 3) - 0.5) * 0.09 + (nz(u, v >> 2) - 0.5) * 0.06,
    cloth: (u, v) => (((u + v) & 1) ? 0.04 : -0.04) + ((u % 4 === 0) ? -0.035 : 0) + (nz(u, v) - 0.5) * 0.07,
    stone: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.22 + (hash(u, v) > 0.95 ? 0.13 : hash(v, u) > 0.95 ? -0.11 : 0),
    skin: (u, v) => (nz(u, v) - 0.5) * 0.05,
    fur: (u, v) => (hash(u, v >> 1) - 0.5) * 0.17 + (nz(u, v) - 0.5) * 0.07,
    card: (u, v) => (nz(u, v * 2) - 0.5) * 0.11 + (hash(u, v) > 0.93 ? -0.09 : 0) + (u % 5 === 0 ? 0.03 : 0),
    leaf: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.34
  };
  // 色の帯を12段に展開する
  function mat(colors, tex, o) {
    const src = colors.split(" ").map(c => parseInt(c, 16));
    const r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = rgbc(ch(16), ch(8), ch(0));
    }
    return { r, t: TEX[tex || "soft"], o: o || 0 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let SX = 0, SY = 0;
  function sh(m, v, u, w) {
    const k = Math.floor((v + m.t(u | 0, w | 0)) * 11 + 0.5 + (BAY[((SY & 3) << 2) | (SX & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  const resolve = (m, X, Y, v, u, w) => (typeof m === "string" ? hex(m) : typeof m === "function" ? m(X, Y, v, u, w) : sh(m, v, u, w));
  const lt = (nx, ny, nz1) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  const px = X => (X + O + 0.5) * Z - 0.5;
  const dX = p => (p + 0.5) / Z - O - 0.5;

  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (onlyOn && !T[i]) return;
    T[i] = c;
    if (x < bb[0]) bb[0] = x;
    if (y < bb[1]) bb[1] = y;
    if (x > bb[2]) bb[2] = x;
    if (y > bb[3]) bb[3] = y;
  }
  // fn(X, Y, 画素x, 画素y) を設計座標の範囲に適用
  function paint(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(px(x0))), xb = Math.min(size - 2, Math.ceil(px(x1)));
    const ya = Math.max(1, Math.floor(px(y0))), yb = Math.min(size - 2, Math.ceil(px(y1)));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        SX = x; SY = y;
        const c = fn(dX(x), dX(y), x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  function decal(fn) { const k = onlyOn; onlyOn = true; fn(); onlyOn = k; }

  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot);
    const R = rot ? Math.max(a, b) : 0, flat = o.flat === undefined ? 1 : o.flat, bias = o.bias || 0;
    const ox = Math.round(px(cx)), oy = Math.round(px(cy));
    paint(cx - (R || a), cy - (R || b), cx + (R || a), cy + (R || b), (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      const lx = (dx * ca + dy * sa) / a, ly = (dy * ca - dx * sa) / b, d = lx * lx + ly * ly;
      if (d > 1) return 0;
      const nx = lx * ca - ly * sa, ny = lx * sa + ly * ca;
      const v = 0.55 + (lt(nx, ny, Math.sqrt(1 - d)) - 0.55) * flat + bias;
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const R = Math.max(r0, r1) + 0.4, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const ux = -dy / len, uy = dx / len, bias = o.bias || 0;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = X - x0 - t * dx, qy = Y - y0 - t * dy, r = r0 + (r1 - r0) * t + 0.25, d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const v = lt(qx / r, qy / r, Math.sqrt(1 - d2 / (r * r))) + bias;
      return resolve(m, X, Y, v, t * len * Z, (qx * ux + qy * uy) * Z);
    });
  }
  // 多角形。縁に面取りの明暗が付く
  function poly(p, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const s = area > 0 ? 1 : -1, bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], len = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, len * len, (s * dy / len) * -0.55 + (-s * dx / len) * -0.7];
    });
    const ox = Math.round(px(a)), oy = Math.round(px(b)), gw = e - a || 1, gh = f - b || 1;
    paint(a, b, e, f, (X, Y, x, y) => {
      let inside = false, best = 1e9, bl = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y + 0.001) !== (yj > Y + 0.001) && X < (xj - xi) * (Y + 0.001 - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0; i < E.length; i++) {
        const q = E[i];
        const t = cl(((X - q[0]) * q[2] + (Y - q[1]) * q[3]) / (q[4] || 1), 0, 1);
        const ex = X - q[0] - q[2] * t, ey = Y - q[1] - q[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; bl = q[5]; }
      }
      let v = 0.6 - ((X - a) / gw - 0.5) * 0.14 - ((Y - b) / gh - 0.5) * 0.2 + bias;
      if (best < bev * bev) v += bl * 0.34 * (1 - Math.sqrt(best) / bev * 0.5);
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  // 角丸の面取り箱（座標は左上の画素と幅高さ）
  function box(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const r = Math.min(o.r === undefined ? 1 : o.r, w / 2, h / 2), bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const cx = cl(X, x0 + r, x1 - r), cy = cl(Y, y0 + r, y1 - r);
      if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) > r * r + 0.01) return 0;
      let v = 0.6 - ((X - x0) / w - 0.5) * 0.12 - ((Y - y0) / h - 0.5) * 0.18 + bias;
      if (Y - y0 < bev) v += 0.2; else if (y1 - Y < bev) v -= 0.24;
      if (X - x0 < bev) v += 0.12; else if (x1 - X < bev) v -= 0.2;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (X - x0) / w * 2 - 1;
      let v = lt(n, 0.15, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 横の円柱
  function hcyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (Y - y0) / h * 2 - 1;
      let v = lt(0.1, n, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  function ring(cx, cy, rx, ry, th, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, ia = Math.max(0.1, a - th), ib = Math.max(0.1, b - th);
    paint(cx - a, cy - b, cx + a, cy + b, (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      if (dx * dx / (a * a) + dy * dy / (b * b) > 1 || dx * dx / (ia * ia) + dy * dy / (ib * ib) < 1) return 0;
      const v = 0.55 - (dx / a) * 0.2 - (dy / b) * 0.3 + (o.bias || 0);
      return resolve(m, X, Y, v, x, y);
    });
  }
  // 線。wは画素の太さ
  function line(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = px(y0), bx = px(x1), by = px(y1), col = hex(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, col);
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 画素半径rの点
  function dot(X, Y, c, r) {
    const cx = Math.round(px(X)), cy = Math.round(px(Y)), col = hex(c);
    r = r || 0;
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) plot(cx + i, cy + j, col);
  }
  function rivet(X, Y, hi, lo) {
    dot(X, Y, lo, 1.4);
    const x = Math.round(px(X)), y = Math.round(px(Y));
    plot(x - 1, y - 1, hex(hi)); plot(x, y - 1, hex(hi)); plot(x - 1, y, hex(hi));
  }

  function layerBuf() { return { d: new Uint32Array(size * size), bb: null }; }
  function inkOf(c, k) {
    return rgbc(18 + ((c & 255) * k | 0), 9 + (((c >> 8) & 255) * k * 0.85 | 0), 28 + (((c >> 16) & 255) * k | 0));
  }
  // fnの描画を別の層にまとめ、縁取りを付けて重ねる
  function part(fn, ol) {
    const L = pool[depth] || (pool[depth] = layerBuf()), bt = T, bbb = bb, on = onlyOn;
    depth++; T = L.d; bb = [size, size, -1, -1]; onlyOn = false;
    fn();
    const top = bb, d = L.d;
    depth--; T = bt; bb = bbb; onlyOn = on;
    if (top[2] < 0) return;
    const col = ol ? hex(ol) : 0;
    for (let y = top[1] - 1; y <= top[3] + 1; y++) {
      for (let x = top[0] - 1; x <= top[2] + 1; x++) {
        const i = y * size + x;
        if (d[i]) { plot(x, y, d[i]); continue; }
        if (!T[i]) continue;
        const n = d[i - 1] || d[i + 1] || d[i - size] || d[i + size];
        if (n) T[i] = col || inkOf(n, 0.28);
      }
    }
    for (let y = top[1]; y <= top[3]; y++) d.fill(0, y * size + top[0], y * size + top[2] + 1);
  }
  // 動かない部分は初期化時に焼いておく
  function bake(fn) {
    const L = layerBuf(), bt = T, bbb = bb;
    T = L.d; bb = [size, size, -1, -1];
    fn();
    L.bb = bb; T = bt; bb = bbb;
    return L;
  }
  function stamp(L, dx, dy, ol) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), b = L.bb, d = L.d;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const c = d[y * size + x];
        if (c) { plot(x + ox, y + oy, c); continue; }
        if (ol === false) continue;
        const i = (y + oy) * size + x + ox;
        if (T[i]) {
          const n = d[y * size + x - 1] || d[y * size + x + 1] || d[(y - 1) * size + x] || d[(y + 1) * size + x];
          if (n) T[i] = inkOf(n, 0.28);
        }
      }
    }
  }
  function glint(X, Y, c, r) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), r || 0, 0]); }
  function spark(X, Y, r, c) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), Math.round(r * Z), 1]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size];
        if (n) { data[i] = inkOf(n, 0.18); continue; }
        const s = fb[i - 1] || fb[i + 1];
        if (s) { data[i] = inkOf(s, 0.22); continue; }
        const u = fb[i + size];
        data[i] = u ? inkOf(u, 0.3) : 0;
      }
    }
    const white = hex("#ffffff");
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2], r = q[3];
      if (!q[4]) {
        const R = Math.ceil(r);
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) put(x + i, y + j, c);
        continue;
      }
      put(x, y, white);
      for (let k = 1; k <= r; k++) {
        const col = k <= r * 0.55 ? white : c;
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      const h = Math.max(1, r >> 2);
      for (let k = 1; k <= h; k++) {
        const col = k === 1 ? white : c;
        put(x - k, y - k, col); put(x + k, y - k, col); put(x - k, y + k, col); put(x + k, y + k, col);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const cols = {
    "9": mat("d85484 f48aac ffc2d4 ffdce6 fff6f4", "stone"), "8": mat("9c2e5c d85484 f48aac ffb0c4 ffd8e0", "stone"),
    "7": mat("6e1e44 9c2e5c d85484 ee7a9e f8a8bc", "stone"), "6": mat("4a1030 6e1e44 9c2e5c bc4470 d86890", "stone"),
    "x": mat("f2b8c4 ffdcdc fff0e8 fff6ee ffffff", "stone")
  };
  const side = mat("3a0a24 6e0f1e 9c2e5c bc4470 e87898", "stone");
  const rad = a => 26 + 1.6 * Math.sin(3 * a + 1) + 1.1 * Math.sin(5 * a);
  const bands = "99877x988766x977899x87766x9887766";
  const bodyL = bake(() => {
    // 側面の厚み（割れ肌）
    paint(3, 6, 65, 66, (X, Y, x, y) => {
      const dx = X - 34, dy = (Y - 36) / 0.9, a = Math.atan2(dy, dx);
      if (Math.hypot(dx, dy) > rad(a) + 0.3) return 0;
      const facet = hash(Math.floor((a + 3.2) * 9 + nz(y >> 2, x >> 2) * 1.5), 4);
      return sh(side, 0.66 - (X - 10) / 70 + (facet - 0.5) * 0.32, x, y);
    });
    part(() => {
      paint(3, 2, 65, 63, (X, Y, x, y) => {
        const dx = X - 34, dy = (Y - 31) / 0.9, a = Math.atan2(dy, dx);
        const R = rad(a), d = Math.hypot(dx, dy);
        if (d > R + 0.3) return 0;
        const wx = X - 29, wy = Y - 34, wa = Math.atan2(wy, wx);
        const w = Math.hypot(wx, wy) + 1.7 * Math.sin(wa * 6 + 0.6) + 0.8 * Math.sin(wa * 11) + (nz(x >> 1, y >> 1) - 0.5) * 0.7;
        const q = Math.max(0, w * 0.82);
        let key = bands[Math.floor(q) % bands.length], fr = q - Math.floor(q);
        let v = 0.58 - (dx + dy) / 130 + (fr < 0.16 ? -0.2 : fr > 0.8 ? 0.14 : 0);
        if (d > R - 0.9) { key = "6"; v = 0.35 - (dx + dy) / 90; }
        else if (d > R - 2.2) { key = "6"; v += 0.12; }
        else if (d > R - 3.4) key = "9";
        return sh(cols[key], v, x, y);
      });
      // 中心の渦目
      ell(29, 34, 2.6, 2.4, cols["6"]);
      ell(29, 34, 1.2, 1.1, cols["x"]);
    }, "#4a1030");
  });
  function draw(f, ph) {
    stamp(bodyL);
    // 表面を回る柔らかい光
    const sweep = -30 + f * 2.6 + 8;
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x, c = fb[i];
        if (!c) continue;
        const X = dX(x), Y = dX(y), dx = X - 34, dy = (Y - 31) / 0.9;
        if (dx * dx + dy * dy > 560) continue;
        const lit = Math.abs(X + Y * 0.7 - sweep);
        if (lit >= 5) continue;
        const k = lit < 1.6 ? 0.55 : lit < 3.2 ? 0.32 : 0.15;
        if (lit >= 3.2 && ((x + y) & 1)) continue;
        const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
        fb[i] = rgbc(r + (255 - r) * k | 0, g + (255 - g) * k | 0, b + (255 - b) * k | 0);
      }
    }
    line(16.5, 20, 22, 13.5, "#ffffff", 2);
    line(14.5, 25, 15.5, 22.5, "#ffffff", 2);
    line(24, 12, 27, 10.8, "#ffdce6", 1);
    line(46, 50, 51, 45, "#ffc2d4", 1);
    const spots = [[18, 17], [46, 22], [40, 45], [23, 42]];
    spots.forEach((s, i) => {
      const t = (f + i * 12) % 48;
      if (t < 10) spark(s[0], s[1], t < 3 || t > 7 ? 1.2 : 3.2, "#ffc2d4");
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    bb = [size, size, -1, -1];
    draw(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return rhodochrosite_hi;
},
function(){
const broadcast_van_hi = (() => {
  // 放送の中継車　12fps・48コマ
  const W = 72, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / W, O = (W - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const pool = [];
  const post = [];
  let T = fb, bb = [size, size, -1, -1], depth = 0, onlyOn = false;

  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const cache = {};
  function hex(h) {
    let c = cache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  const rgbc = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(128 * 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const a = x >> 2, b = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const p = hash(a, b), q = hash((a + 1) & 31, b), r = hash(a, (b + 1) & 31), s = hash((a + 1) & 31, (b + 1) & 31);
      NZ[y * 128 + x] = (p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v) * 0.72 + hash(x, y + 77) * 0.28;
    }
  }
  const nz = (u, v) => NZ[((v & 127) << 7) | (u & 127)];
  const TEX = {
    none: () => 0,
    soft: (u, v) => (nz(u, v) - 0.5) * 0.1,
    wood: (u, v) => Math.sin(v * 1.25 + nz(u >> 2, v >> 1) * 11) * 0.075 + (nz(u >> 3, v) - 0.5) * 0.12,
    woodv: (u, v) => Math.sin(u * 1.25 + nz(u >> 1, v >> 2) * 11) * 0.075 + (nz(u, v >> 3) - 0.5) * 0.12,
    metal: (u, v) => (hash(3, v) - 0.5) * 0.09 + (nz(u >> 2, v) - 0.5) * 0.06,
    metalv: (u, v) => (hash(u, 3) - 0.5) * 0.09 + (nz(u, v >> 2) - 0.5) * 0.06,
    cloth: (u, v) => (((u + v) & 1) ? 0.04 : -0.04) + ((u % 4 === 0) ? -0.035 : 0) + (nz(u, v) - 0.5) * 0.07,
    stone: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.22 + (hash(u, v) > 0.95 ? 0.13 : hash(v, u) > 0.95 ? -0.11 : 0),
    skin: (u, v) => (nz(u, v) - 0.5) * 0.05,
    fur: (u, v) => (hash(u, v >> 1) - 0.5) * 0.17 + (nz(u, v) - 0.5) * 0.07,
    card: (u, v) => (nz(u, v * 2) - 0.5) * 0.11 + (hash(u, v) > 0.93 ? -0.09 : 0) + (u % 5 === 0 ? 0.03 : 0),
    leaf: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.34
  };
  // 色の帯を12段に展開する
  function mat(colors, tex, o) {
    const src = colors.split(" ").map(c => parseInt(c, 16));
    const r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = rgbc(ch(16), ch(8), ch(0));
    }
    return { r, t: TEX[tex || "soft"], o: o || 0 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let SX = 0, SY = 0;
  function sh(m, v, u, w) {
    const k = Math.floor((v + m.t(u | 0, w | 0)) * 11 + 0.5 + (BAY[((SY & 3) << 2) | (SX & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  const resolve = (m, X, Y, v, u, w) => (typeof m === "string" ? hex(m) : typeof m === "function" ? m(X, Y, v, u, w) : sh(m, v, u, w));
  const lt = (nx, ny, nz1) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  const px = X => (X + O + 0.5) * Z - 0.5;
  const dX = p => (p + 0.5) / Z - O - 0.5;

  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (onlyOn && !T[i]) return;
    T[i] = c;
    if (x < bb[0]) bb[0] = x;
    if (y < bb[1]) bb[1] = y;
    if (x > bb[2]) bb[2] = x;
    if (y > bb[3]) bb[3] = y;
  }
  // fn(X, Y, 画素x, 画素y) を設計座標の範囲に適用
  function paint(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(px(x0))), xb = Math.min(size - 2, Math.ceil(px(x1)));
    const ya = Math.max(1, Math.floor(px(y0))), yb = Math.min(size - 2, Math.ceil(px(y1)));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        SX = x; SY = y;
        const c = fn(dX(x), dX(y), x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  function decal(fn) { const k = onlyOn; onlyOn = true; fn(); onlyOn = k; }

  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot);
    const R = rot ? Math.max(a, b) : 0, flat = o.flat === undefined ? 1 : o.flat, bias = o.bias || 0;
    const ox = Math.round(px(cx)), oy = Math.round(px(cy));
    paint(cx - (R || a), cy - (R || b), cx + (R || a), cy + (R || b), (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      const lx = (dx * ca + dy * sa) / a, ly = (dy * ca - dx * sa) / b, d = lx * lx + ly * ly;
      if (d > 1) return 0;
      const nx = lx * ca - ly * sa, ny = lx * sa + ly * ca;
      const v = 0.55 + (lt(nx, ny, Math.sqrt(1 - d)) - 0.55) * flat + bias;
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const R = Math.max(r0, r1) + 0.4, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const ux = -dy / len, uy = dx / len, bias = o.bias || 0;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = X - x0 - t * dx, qy = Y - y0 - t * dy, r = r0 + (r1 - r0) * t + 0.25, d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const v = lt(qx / r, qy / r, Math.sqrt(1 - d2 / (r * r))) + bias;
      return resolve(m, X, Y, v, t * len * Z, (qx * ux + qy * uy) * Z);
    });
  }
  // 多角形。縁に面取りの明暗が付く
  function poly(p, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const s = area > 0 ? 1 : -1, bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], len = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, len * len, (s * dy / len) * -0.55 + (-s * dx / len) * -0.7];
    });
    const ox = Math.round(px(a)), oy = Math.round(px(b)), gw = e - a || 1, gh = f - b || 1;
    paint(a, b, e, f, (X, Y, x, y) => {
      let inside = false, best = 1e9, bl = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y + 0.001) !== (yj > Y + 0.001) && X < (xj - xi) * (Y + 0.001 - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0; i < E.length; i++) {
        const q = E[i];
        const t = cl(((X - q[0]) * q[2] + (Y - q[1]) * q[3]) / (q[4] || 1), 0, 1);
        const ex = X - q[0] - q[2] * t, ey = Y - q[1] - q[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; bl = q[5]; }
      }
      let v = 0.6 - ((X - a) / gw - 0.5) * 0.14 - ((Y - b) / gh - 0.5) * 0.2 + bias;
      if (best < bev * bev) v += bl * 0.34 * (1 - Math.sqrt(best) / bev * 0.5);
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  // 角丸の面取り箱（座標は左上の画素と幅高さ）
  function box(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const r = Math.min(o.r === undefined ? 1 : o.r, w / 2, h / 2), bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const cx = cl(X, x0 + r, x1 - r), cy = cl(Y, y0 + r, y1 - r);
      if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) > r * r + 0.01) return 0;
      let v = 0.6 - ((X - x0) / w - 0.5) * 0.12 - ((Y - y0) / h - 0.5) * 0.18 + bias;
      if (Y - y0 < bev) v += 0.2; else if (y1 - Y < bev) v -= 0.24;
      if (X - x0 < bev) v += 0.12; else if (x1 - X < bev) v -= 0.2;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (X - x0) / w * 2 - 1;
      let v = lt(n, 0.15, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 横の円柱
  function hcyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (Y - y0) / h * 2 - 1;
      let v = lt(0.1, n, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  function ring(cx, cy, rx, ry, th, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, ia = Math.max(0.1, a - th), ib = Math.max(0.1, b - th);
    paint(cx - a, cy - b, cx + a, cy + b, (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      if (dx * dx / (a * a) + dy * dy / (b * b) > 1 || dx * dx / (ia * ia) + dy * dy / (ib * ib) < 1) return 0;
      const v = 0.55 - (dx / a) * 0.2 - (dy / b) * 0.3 + (o.bias || 0);
      return resolve(m, X, Y, v, x, y);
    });
  }
  // 線。wは画素の太さ
  function line(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = px(y0), bx = px(x1), by = px(y1), col = hex(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, col);
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 画素半径rの点
  function dot(X, Y, c, r) {
    const cx = Math.round(px(X)), cy = Math.round(px(Y)), col = hex(c);
    r = r || 0;
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) plot(cx + i, cy + j, col);
  }
  function rivet(X, Y, hi, lo) {
    dot(X, Y, lo, 1.4);
    const x = Math.round(px(X)), y = Math.round(px(Y));
    plot(x - 1, y - 1, hex(hi)); plot(x, y - 1, hex(hi)); plot(x - 1, y, hex(hi));
  }

  function layerBuf() { return { d: new Uint32Array(size * size), bb: null }; }
  function inkOf(c, k) {
    return rgbc(18 + ((c & 255) * k | 0), 9 + (((c >> 8) & 255) * k * 0.85 | 0), 28 + (((c >> 16) & 255) * k | 0));
  }
  // fnの描画を別の層にまとめ、縁取りを付けて重ねる
  function part(fn, ol) {
    const L = pool[depth] || (pool[depth] = layerBuf()), bt = T, bbb = bb, on = onlyOn;
    depth++; T = L.d; bb = [size, size, -1, -1]; onlyOn = false;
    fn();
    const top = bb, d = L.d;
    depth--; T = bt; bb = bbb; onlyOn = on;
    if (top[2] < 0) return;
    const col = ol ? hex(ol) : 0;
    for (let y = top[1] - 1; y <= top[3] + 1; y++) {
      for (let x = top[0] - 1; x <= top[2] + 1; x++) {
        const i = y * size + x;
        if (d[i]) { plot(x, y, d[i]); continue; }
        if (!T[i]) continue;
        const n = d[i - 1] || d[i + 1] || d[i - size] || d[i + size];
        if (n) T[i] = col || inkOf(n, 0.28);
      }
    }
    for (let y = top[1]; y <= top[3]; y++) d.fill(0, y * size + top[0], y * size + top[2] + 1);
  }
  // 動かない部分は初期化時に焼いておく
  function bake(fn) {
    const L = layerBuf(), bt = T, bbb = bb;
    T = L.d; bb = [size, size, -1, -1];
    fn();
    L.bb = bb; T = bt; bb = bbb;
    return L;
  }
  function stamp(L, dx, dy, ol) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), b = L.bb, d = L.d;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const c = d[y * size + x];
        if (c) { plot(x + ox, y + oy, c); continue; }
        if (ol === false) continue;
        const i = (y + oy) * size + x + ox;
        if (T[i]) {
          const n = d[y * size + x - 1] || d[y * size + x + 1] || d[(y - 1) * size + x] || d[(y + 1) * size + x];
          if (n) T[i] = inkOf(n, 0.28);
        }
      }
    }
  }
  function glint(X, Y, c, r) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), r || 0, 0]); }
  function spark(X, Y, r, c) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), Math.round(r * Z), 1]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size];
        if (n) { data[i] = inkOf(n, 0.18); continue; }
        const s = fb[i - 1] || fb[i + 1];
        if (s) { data[i] = inkOf(s, 0.22); continue; }
        const u = fb[i + size];
        data[i] = u ? inkOf(u, 0.3) : 0;
      }
    }
    const white = hex("#ffffff");
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2], r = q[3];
      if (!q[4]) {
        const R = Math.ceil(r);
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) put(x + i, y + j, c);
        continue;
      }
      put(x, y, white);
      for (let k = 1; k <= r; k++) {
        const col = k <= r * 0.55 ? white : c;
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      const h = Math.max(1, r >> 2);
      for (let k = 1; k <= h; k++) {
        const col = k === 1 ? white : c;
        put(x - k, y - k, col); put(x + k, y - k, col); put(x - k, y + k, col); put(x + k, y + k, col);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const steel = mat("2a2a40 5e6480 8c94ac bcc4d6 e8eef8 ffffff", "metalv");
  const paintW = mat("5e6480 8c94ac bcc4d6 e8eef8 ffffff", "soft");
  const blue = mat("1c2660 2b4a9c 3b7ad6 67b0f2 b4e2ff", "soft");
  const glass = mat("1c2660 2b4a9c 3b7ad6 67b0f2", "soft");
  const tire = mat("14101c 251728 3c2c44 5e6480", "stone");
  const rubber = mat("14101c 2a2a40 4a4c66 6a708c", "soft");
  const bodyL = bake(() => {
    part(() => {
      poly([[5, 28], [45, 28], [45, 35], [53, 35], [61, 45], [62, 54.5], [5, 54.5]], (X, Y, v, u, w) => {
        if (Y > 49) return sh(steel, v - 0.3 + (Y < 50 ? 0.25 : 0), u, w);
        if (Y < 30) return sh(paintW, v + 0.3, u, w);
        return sh(paintW, v + 0.14 - (Y > 45 ? 0.14 : 0), u, w);
      }, { bev: 1.5 });
    });
    // 屋根の手すりと台座
    box(6, 26, 38, 2, steel);
    for (let x = 8; x < 44; x += 7) box(x, 27, 2, 2, "#3c2c44");
    // 帯
    box(5.5, 41, 56, 4.4, blue, { bev: 0.8, r: 0.2 });
    line(5, 45.6, 61.5, 45.6, "#1c2660", 2);
    line(5, 47, 62, 47, "#8c94ac", 1);
    // 運転席の窓
    part(() => {
      poly([[47, 36], [52.5, 36], [58.5, 43], [47, 43]], glass, { bev: 0.8 });
      ell(50.5, 41.5, 1.8, 2, "#251728");
      ell(50.5, 43, 3, 1.4, "#251728");
      line(52.5, 37, 48.5, 42, "#b4e2ff", 2);
      line(55, 40, 53.5, 42, "#b4e2ff", 1);
      line(47, 36, 52.5, 36, "#e8eef8", 1);
    }, "#3c2c44");
    // ドアの線と取っ手
    curve([[45.5, 30], [45.5, 52]], "#5e6480", 1);
    curve([[46, 45.5], [57, 45.5], [57, 52]], "#8c94ac", 1);
    box(47, 46.5, 4, 1.4, steel);
    // 側面の機材扉と通気口
    part(() => box(9.5, 30.5, 15, 10, steel, { r: 1.2 }), "#5e6480");
    for (let i = 0; i < 3; i++) {
      box(11.5 + i * 4, 32.5, 3, 6, "#1c2660", { r: 0.5 });
      for (let k = 0; k < 3; k++) line(11.8 + i * 4, 33.5 + k * 1.8, 13.8 + i * 4, 33.5 + k * 1.8, "#3b7ad6", 1);
    }
    part(() => box(27, 31.5, 16, 6.5, rubber, { r: 1 }), "#3c2c44");
    for (let x = 9; x < 44; x += 5) { dot(x, 29.6, "#8c94ac"); dot(x, 51.5, "#3c2c44"); }
    // 前後の灯
    part(() => box(59.5, 46.5, 3.2, 3.4, mat("b87a18 eeb02c ffd84a fff3a0")), "#7a4a12");
    part(() => box(5.2, 46.5, 2.4, 3.4, mat("6e0f1e d02432 ec3d3c ff7a64")), "#6e0f1e");
    box(60, 52, 3.5, 2.6, steel);
    for (const wx of [16, 50]) ell(wx, 54, 8.2, 8.2, "#251728");
  });
  function draw(f, ph) {
    const rise = 3 + 3 * Math.sin(ph), top = 17 - Math.round(rise);
    // 支柱（伸縮）と皿
    part(() => {
      cyl(24, top + 3, 4, 26 - top - 3, steel);
      cyl(23, 20, 6, 6, steel);
      box(21, 24, 10, 4, steel);
    });
    for (let y = top + 6; y < 20; y += 2.5) line(23.8, y, 27, y, "#5e6480");
    const face = Math.cos(ph * 2), w = 3 + Math.abs(face) * 7, hx = 26 + face * 6;
    part(() => {
      ell(26, top, w, 6, face > 0 ? paintW : steel, face > 0 ? {} : { bias: -0.12 });
      if (face > 0) {
        ell(26, top, w * 0.8, 4.8, steel, { bias: 0.05 });
        ell(26 + w * 0.06, top + 0.4, w * 0.55, 3.2, paintW, { bias: -0.22 });
      } else {
        ring(26, top, w * 0.6, 3.6, 0.6, "#3c2c44");
        ell(26, top, w * 0.2 + 0.4, 1.6, steel);
      }
    });
    if (face > 0) {
      line(26 - w * 0.8, top, hx, top - 3, "#5e6480", 1);
      line(26, top + 4.5, hx, top - 3, "#3c2c44", 2);
      part(() => ell(hx, top - 3, 1.4, 1.4, mat("6e0f1e d02432 ff7a64 ffc2ae")));
    }
    // 電波の輪
    for (let k = 0; k < 3; k++) {
      const r = 8 + ((f + k * 8) % 24) * 0.55;
      for (let a = -0.62; a <= 0.62; a += 0.04) {
        const c = r < 14 ? "#3b7ad6" : "#67b0f2";
        if (r > 18 && Math.floor(a * 14 + 20) % 2) continue;
        glint(30 + Math.cos(a - 0.35) * r, top + Math.sin(a - 0.35) * r, c, 0.8);
      }
    }
    stamp(bodyL);
    // 点滅する側面の灯
    const lamps = [["#ec3d3c", "#6e0f1e", "#ffc2ae"], ["#ffd84a", "#7a4a12", "#fff3a0"], ["#6cc450", "#1f4a22", "#e8ffb0"]];
    const on = Math.floor(f / 4) % 3;
    lamps.forEach((c, i) => {
      const x = 30 + i * 5;
      ell(x, 34.7, 1.9, 1.9, "#14101c");
      ell(x, 34.7, 1.4, 1.4, on === i ? c[0] : c[1]);
      dot(x - 0.5, 34.2, on === i ? "#ffffff" : c[0], 0.8);
      if (on === i) spark(x, 34.7, 1.8, c[2]);
    });
    for (const wx of [16, 50]) {
      part(() => {
        ell(wx, 55, 7, 7, tire);
        ring(wx, 55, 5.4, 5.4, 0.7, "#5e6480");
        ell(wx, 55, 3.8, 3.8, steel);
        ell(wx, 55, 1.4, 1.4, "#3c2c44");
      });
      for (let k = 0; k < 4; k++) {
        const a = ph * 4 / 1 + k * TAU / 4;
        dot(wx + Math.cos(a) * 2.6, 55 + Math.sin(a) * 2.6, "#3c2c44", 1.2);
      }
      dot(wx - 0.4, 54.6, "#e8eef8", 0.8);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    bb = [size, size, -1, -1];
    draw(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return broadcast_van_hi;
},
function(){
const geothermal_plant_hi = (() => {
  // 地熱の蒸気発電所　12fps・48コマ
  const W = 72, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / W, O = (W - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const pool = [];
  const post = [];
  let T = fb, bb = [size, size, -1, -1], depth = 0, onlyOn = false;

  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const cache = {};
  function hex(h) {
    let c = cache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  const rgbc = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(128 * 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const a = x >> 2, b = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const p = hash(a, b), q = hash((a + 1) & 31, b), r = hash(a, (b + 1) & 31), s = hash((a + 1) & 31, (b + 1) & 31);
      NZ[y * 128 + x] = (p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v) * 0.72 + hash(x, y + 77) * 0.28;
    }
  }
  const nz = (u, v) => NZ[((v & 127) << 7) | (u & 127)];
  const TEX = {
    none: () => 0,
    soft: (u, v) => (nz(u, v) - 0.5) * 0.1,
    wood: (u, v) => Math.sin(v * 1.25 + nz(u >> 2, v >> 1) * 11) * 0.075 + (nz(u >> 3, v) - 0.5) * 0.12,
    woodv: (u, v) => Math.sin(u * 1.25 + nz(u >> 1, v >> 2) * 11) * 0.075 + (nz(u, v >> 3) - 0.5) * 0.12,
    metal: (u, v) => (hash(3, v) - 0.5) * 0.09 + (nz(u >> 2, v) - 0.5) * 0.06,
    metalv: (u, v) => (hash(u, 3) - 0.5) * 0.09 + (nz(u, v >> 2) - 0.5) * 0.06,
    cloth: (u, v) => (((u + v) & 1) ? 0.04 : -0.04) + ((u % 4 === 0) ? -0.035 : 0) + (nz(u, v) - 0.5) * 0.07,
    stone: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.22 + (hash(u, v) > 0.95 ? 0.13 : hash(v, u) > 0.95 ? -0.11 : 0),
    skin: (u, v) => (nz(u, v) - 0.5) * 0.05,
    fur: (u, v) => (hash(u, v >> 1) - 0.5) * 0.17 + (nz(u, v) - 0.5) * 0.07,
    card: (u, v) => (nz(u, v * 2) - 0.5) * 0.11 + (hash(u, v) > 0.93 ? -0.09 : 0) + (u % 5 === 0 ? 0.03 : 0),
    leaf: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.34
  };
  // 色の帯を12段に展開する
  function mat(colors, tex, o) {
    const src = colors.split(" ").map(c => parseInt(c, 16));
    const r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = rgbc(ch(16), ch(8), ch(0));
    }
    return { r, t: TEX[tex || "soft"], o: o || 0 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let SX = 0, SY = 0;
  function sh(m, v, u, w) {
    const k = Math.floor((v + m.t(u | 0, w | 0)) * 11 + 0.5 + (BAY[((SY & 3) << 2) | (SX & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  const resolve = (m, X, Y, v, u, w) => (typeof m === "string" ? hex(m) : typeof m === "function" ? m(X, Y, v, u, w) : sh(m, v, u, w));
  const lt = (nx, ny, nz1) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  const px = X => (X + O + 0.5) * Z - 0.5;
  const dX = p => (p + 0.5) / Z - O - 0.5;

  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (onlyOn && !T[i]) return;
    T[i] = c;
    if (x < bb[0]) bb[0] = x;
    if (y < bb[1]) bb[1] = y;
    if (x > bb[2]) bb[2] = x;
    if (y > bb[3]) bb[3] = y;
  }
  // fn(X, Y, 画素x, 画素y) を設計座標の範囲に適用
  function paint(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(px(x0))), xb = Math.min(size - 2, Math.ceil(px(x1)));
    const ya = Math.max(1, Math.floor(px(y0))), yb = Math.min(size - 2, Math.ceil(px(y1)));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        SX = x; SY = y;
        const c = fn(dX(x), dX(y), x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  function decal(fn) { const k = onlyOn; onlyOn = true; fn(); onlyOn = k; }

  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot);
    const R = rot ? Math.max(a, b) : 0, flat = o.flat === undefined ? 1 : o.flat, bias = o.bias || 0;
    const ox = Math.round(px(cx)), oy = Math.round(px(cy));
    paint(cx - (R || a), cy - (R || b), cx + (R || a), cy + (R || b), (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      const lx = (dx * ca + dy * sa) / a, ly = (dy * ca - dx * sa) / b, d = lx * lx + ly * ly;
      if (d > 1) return 0;
      const nx = lx * ca - ly * sa, ny = lx * sa + ly * ca;
      const v = 0.55 + (lt(nx, ny, Math.sqrt(1 - d)) - 0.55) * flat + bias;
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const R = Math.max(r0, r1) + 0.4, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const ux = -dy / len, uy = dx / len, bias = o.bias || 0;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = X - x0 - t * dx, qy = Y - y0 - t * dy, r = r0 + (r1 - r0) * t + 0.25, d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const v = lt(qx / r, qy / r, Math.sqrt(1 - d2 / (r * r))) + bias;
      return resolve(m, X, Y, v, t * len * Z, (qx * ux + qy * uy) * Z);
    });
  }
  // 多角形。縁に面取りの明暗が付く
  function poly(p, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const s = area > 0 ? 1 : -1, bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], len = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, len * len, (s * dy / len) * -0.55 + (-s * dx / len) * -0.7];
    });
    const ox = Math.round(px(a)), oy = Math.round(px(b)), gw = e - a || 1, gh = f - b || 1;
    paint(a, b, e, f, (X, Y, x, y) => {
      let inside = false, best = 1e9, bl = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y + 0.001) !== (yj > Y + 0.001) && X < (xj - xi) * (Y + 0.001 - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0; i < E.length; i++) {
        const q = E[i];
        const t = cl(((X - q[0]) * q[2] + (Y - q[1]) * q[3]) / (q[4] || 1), 0, 1);
        const ex = X - q[0] - q[2] * t, ey = Y - q[1] - q[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; bl = q[5]; }
      }
      let v = 0.6 - ((X - a) / gw - 0.5) * 0.14 - ((Y - b) / gh - 0.5) * 0.2 + bias;
      if (best < bev * bev) v += bl * 0.34 * (1 - Math.sqrt(best) / bev * 0.5);
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  // 角丸の面取り箱（座標は左上の画素と幅高さ）
  function box(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const r = Math.min(o.r === undefined ? 1 : o.r, w / 2, h / 2), bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const cx = cl(X, x0 + r, x1 - r), cy = cl(Y, y0 + r, y1 - r);
      if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) > r * r + 0.01) return 0;
      let v = 0.6 - ((X - x0) / w - 0.5) * 0.12 - ((Y - y0) / h - 0.5) * 0.18 + bias;
      if (Y - y0 < bev) v += 0.2; else if (y1 - Y < bev) v -= 0.24;
      if (X - x0 < bev) v += 0.12; else if (x1 - X < bev) v -= 0.2;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (X - x0) / w * 2 - 1;
      let v = lt(n, 0.15, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 横の円柱
  function hcyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (Y - y0) / h * 2 - 1;
      let v = lt(0.1, n, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  function ring(cx, cy, rx, ry, th, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, ia = Math.max(0.1, a - th), ib = Math.max(0.1, b - th);
    paint(cx - a, cy - b, cx + a, cy + b, (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      if (dx * dx / (a * a) + dy * dy / (b * b) > 1 || dx * dx / (ia * ia) + dy * dy / (ib * ib) < 1) return 0;
      const v = 0.55 - (dx / a) * 0.2 - (dy / b) * 0.3 + (o.bias || 0);
      return resolve(m, X, Y, v, x, y);
    });
  }
  // 線。wは画素の太さ
  function line(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = px(y0), bx = px(x1), by = px(y1), col = hex(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, col);
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 画素半径rの点
  function dot(X, Y, c, r) {
    const cx = Math.round(px(X)), cy = Math.round(px(Y)), col = hex(c);
    r = r || 0;
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) plot(cx + i, cy + j, col);
  }
  function rivet(X, Y, hi, lo) {
    dot(X, Y, lo, 1.4);
    const x = Math.round(px(X)), y = Math.round(px(Y));
    plot(x - 1, y - 1, hex(hi)); plot(x, y - 1, hex(hi)); plot(x - 1, y, hex(hi));
  }

  function layerBuf() { return { d: new Uint32Array(size * size), bb: null }; }
  function inkOf(c, k) {
    return rgbc(18 + ((c & 255) * k | 0), 9 + (((c >> 8) & 255) * k * 0.85 | 0), 28 + (((c >> 16) & 255) * k | 0));
  }
  // fnの描画を別の層にまとめ、縁取りを付けて重ねる
  function part(fn, ol) {
    const L = pool[depth] || (pool[depth] = layerBuf()), bt = T, bbb = bb, on = onlyOn;
    depth++; T = L.d; bb = [size, size, -1, -1]; onlyOn = false;
    fn();
    const top = bb, d = L.d;
    depth--; T = bt; bb = bbb; onlyOn = on;
    if (top[2] < 0) return;
    const col = ol ? hex(ol) : 0;
    for (let y = top[1] - 1; y <= top[3] + 1; y++) {
      for (let x = top[0] - 1; x <= top[2] + 1; x++) {
        const i = y * size + x;
        if (d[i]) { plot(x, y, d[i]); continue; }
        if (!T[i]) continue;
        const n = d[i - 1] || d[i + 1] || d[i - size] || d[i + size];
        if (n) T[i] = col || inkOf(n, 0.28);
      }
    }
    for (let y = top[1]; y <= top[3]; y++) d.fill(0, y * size + top[0], y * size + top[2] + 1);
  }
  // 動かない部分は初期化時に焼いておく
  function bake(fn) {
    const L = layerBuf(), bt = T, bbb = bb;
    T = L.d; bb = [size, size, -1, -1];
    fn();
    L.bb = bb; T = bt; bb = bbb;
    return L;
  }
  function stamp(L, dx, dy, ol) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), b = L.bb, d = L.d;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const c = d[y * size + x];
        if (c) { plot(x + ox, y + oy, c); continue; }
        if (ol === false) continue;
        const i = (y + oy) * size + x + ox;
        if (T[i]) {
          const n = d[y * size + x - 1] || d[y * size + x + 1] || d[(y - 1) * size + x] || d[(y + 1) * size + x];
          if (n) T[i] = inkOf(n, 0.28);
        }
      }
    }
  }
  function glint(X, Y, c, r) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), r || 0, 0]); }
  function spark(X, Y, r, c) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), Math.round(r * Z), 1]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size];
        if (n) { data[i] = inkOf(n, 0.18); continue; }
        const s = fb[i - 1] || fb[i + 1];
        if (s) { data[i] = inkOf(s, 0.22); continue; }
        const u = fb[i + size];
        data[i] = u ? inkOf(u, 0.3) : 0;
      }
    }
    const white = hex("#ffffff");
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2], r = q[3];
      if (!q[4]) {
        const R = Math.ceil(r);
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) put(x + i, y + j, c);
        continue;
      }
      put(x, y, white);
      for (let k = 1; k <= r; k++) {
        const col = k <= r * 0.55 ? white : c;
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      const h = Math.max(1, r >> 2);
      for (let k = 1; k <= h; k++) {
        const col = k === 1 ? white : c;
        put(x - k, y - k, col); put(x + k, y - k, col); put(x - k, y + k, col); put(x + k, y + k, col);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const hillA = mat("1f4a22 1f6b3c 329a48 6cc450 b4ea6c", "leaf");
  const hillB = mat("0f2f24 153f2e 1f6b3c 329a48", "leaf");
  const rock = mat("3c2c44 5e6480 8c94ac bcc4d6", "stone");
  const conc = mat("5e6480 8c94ac bcc4d6 e8eef8 ffffff", "stone");
  const silver = mat("2a2a40 5e6480 8c94ac bcc4d6 e8eef8 ffffff", "metal");
  const red = mat("6e0f1e a3162a d02432 ec3d3c ff7a64", "soft");
  const soil = mat("2a1410 4a2418 7a4224 a86a36 d09a58", "stone");
  const wall = mat("a86a36 d8b072 f2dcaa fff6dc ffffff", "soft");
  const steam = mat("8c94ac bcc4d6 e8eef8 ffffff ffffff", "soft");
  const back = bake(() => {
    part(() => {
      poly([[4, 50], [18, 23], [26, 34], [30, 30], [42, 50]], (X, Y, v, u, w) => {
        if (Y < 29 + Math.sin(X * 2.2) && X < 24) return sh(rock, v + 0.15 - (X - 18) * 0.04, u, w);
        const ridge = Math.sin(X * 0.9 + Y * 0.55 + nz(u >> 2, w >> 2) * 3);
        return sh(hillA, v - 0.04 + ridge * 0.1 - (X > 20 && X < 28 ? 0.12 : 0), u, w);
      }, { bev: 1 });
      poly([[30, 50], [52, 22], [64, 44], [64, 50]], (X, Y, v, u, w) => {
        if (Y < 27 + Math.sin(X * 2.6)) return sh(rock, v - (X > 52 ? 0.25 : 0.05), u, w);
        const ridge = Math.sin(X * 0.8 - Y * 0.7 + nz(u >> 2, w >> 2) * 3);
        return sh(hillB, v + 0.05 + ridge * 0.1 - (X > 53 ? 0.18 : 0), u, w);
      }, { bev: 1 });
    });
    // 木立
    for (const q of [[9, 45], [13, 41], [33, 43], [62, 45], [59, 40], [30, 38]]) {
      part(() => {
        poly([[q[0], q[1] - 5], [q[0] + 2.6, q[1] + 1], [q[0] - 2.6, q[1] + 1]], hillB);
        poly([[q[0], q[1] - 7], [q[0] + 2, q[1] - 3], [q[0] - 2, q[1] - 3]], hillB, { bias: 0.15 });
      }, "#0f2f24");
    }
  });
  const front = bake(() => {
    // 冷却塔
    part(() => {
      paint(32, 28.5, 60, 55.5, (X, Y, v, u, w) => {
        const t = (Y - 39) / 17, half = 8 + t * t * 5, n = (X - 46) / half;
        if (Math.abs(n) > 1 || Y < 28.5) return 0;
        let l = lt(n, 0.1, Math.sqrt(1 - n * n)) + 0.08;
        if (Y > 35 && Y < 37.5) return sh(red, l, u, w);
        const panel = Math.abs(((Math.asin(n) * 4.2 + 20) % 1) - 0.5) > 0.43;
        if (panel || Math.abs(((Y - 2) % 6) - 3) < 0.3) l -= 0.13;
        if (nz(u >> 1, w >> 3) > 0.72 && Y < 45) l -= 0.1;
        return sh(conc, l, u, w);
      });
      ell(46, 29, 8, 2.2, conc, { bias: 0.15 });
      ell(46, 29.2, 6.6, 1.3, "#3a3a52");
      for (let x = 37; x < 57; x += 3.4) box(x, 52, 1.4, 4, "#3a3a52");
      box(32, 54.5, 29, 2, conc);
    });
    // 地面
    part(() => box(4, 55, 61, 7, soil, { r: 2 }));
    paint(4, 54.4, 61, 56, (X, Y, v, u, w) => (X > 5 && X < 63.5 && Y < 55.2 + hash(u >> 1, 1) * 0.8 ? sh(hillA, 0.6, u, w) : 0));
    // 建屋
    part(() => {
      box(7, 43, 17, 13, wall, { r: 0.4 });
      for (let y = 46; y < 55; y += 2.4) line(7, y, 23, y, "#d8b072");
      poly([[5, 43.5], [15, 36], [26, 43.5]], (X, Y, v, u, w) =>
        sh(red, (X < 15 ? 0.66 : 0.38) - (Math.floor((Y - 36) * 1.1) % 2 ? 0.12 : 0) - (Y > 42.4 ? 0.18 : 0), u, w));
    });
    for (let i = 0; i < 2; i++) box(9.5 + i * 7, 45.5, 5, 5, "#4a2418", { r: 0.4 });
    box(14.5, 50, 3, 6, soil, { r: 0.4 });
    // 太い銀の配管
    const pipe = (x0, y0, x1, y1) => part(() => seg(x0, y0, x1, y1, 2.4, 2.4, silver));
    pipe(27, 46, 27, 55);
    pipe(27, 46, 37, 46);
    pipe(37, 46, 37, 56);
    pipe(8, 57.5, 61, 57.5);
    for (const q of [[27, 46], [37, 46]]) part(() => ell(q[0], q[1], 2.9, 2.9, silver));
    for (const x of [16, 27, 46, 56]) {
      part(() => box(x - 1.4, 54.4, 2.8, 6.6, silver, { r: 0.5 }), "#3a3a52");
      rivet(x, 55.5, "#ffffff", "#5e6480");
      rivet(x, 59.5, "#ffffff", "#5e6480");
    }
    for (const q of [[27, 50], [37, 50]]) part(() => box(q[0] - 3, q[1], 6.6, 2, silver), "#3a3a52");
    part(() => ring(32, 51, 2.6, 2.6, 1, red), "#6e0f1e");
    // 送電塔
    line(60, 33, 57, 55, "#3c2c44", 2);
    line(60, 33, 63, 55, "#5e6480", 2);
    for (let y = 40; y < 54; y += 4.5) {
      const h = (y - 33) / 22 * 3;
      line(60 - h, y, 60 + h, y + 4, "#5e6480");
      line(60 + h, y, 60 - h, y + 4, "#5e6480");
    }
    box(56, 36.5, 9, 1.4, silver);
    for (const x of [57, 63]) { dot(x, 38.4, "#67b0f2", 1.6); }
  });
  function draw(f, ph) {
    stamp(back);
    // 蒸気
    const puffs = [];
    for (let k = 0; k < 6; k++) {
      const t = ((f + k * 8) % 48) / 48;
      puffs.push([t, k]);
    }
    puffs.sort((a, b) => b[0] - a[0]);
    stamp(front);
    for (const [t, k] of puffs) {
      const x = 46 - t * 14 + Math.sin(t * 7 + k) * 1.8, y = 27 - t * 18;
      const r = 3.4 + Math.sin(t * Math.PI) * 3.4 - (t > 0.8 ? (t - 0.8) * 13 : 0);
      part(() => {
        ell(x, y, r, r * 0.78, steam, { bias: 0.1 - t * 0.12 });
        ell(x + r * 0.55, y + r * 0.2, r * 0.6, r * 0.55, steam, { bias: -t * 0.1 });
        ell(x - r * 0.35, y - r * 0.3, r * 0.55, r * 0.5, steam, { bias: 0.18 });
      }, "#8c94ac");
    }
    for (let i = 0; i < 2; i++) {
      const lit = (f % 24 < 12) === (i === 0);
      const x = 10 + i * 7;
      box(x, 46, 4, 4, lit ? "#ffd84a" : "#c85a18", { r: 0.2 });
      box(x, 46, 4, 1.4, lit ? "#fff3a0" : "#f0862a", { r: 0 });
      line(x + 1.5, 45.6, x + 1.5, 49.4, "#4a2418");
    }
    // 配管を流れる光
    for (let x = 10 + (f % 12); x < 60; x += 12) {
      line(x, 56.3, x + 2, 56.3, "#ffffff", 2);
    }
    const on = f % 16 < 9;
    part(() => {
      ell(60, 32, 2.1, 2.1, mat(on ? "eeb02c ffd84a fff3a0 ffffff" : "4a2418 7a4a12 b87a18 eeb02c"));
    });
    if (on) spark(60, 32, 3.2, "#ffd84a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    bb = [size, size, -1, -1];
    draw(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return geothermal_plant_hi;
},
function(){
const banknote_counter_hi = (() => {
  // 紙幣を数える機械　12fps・48コマ
  const W = 68, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / W, O = (W - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const pool = [];
  const post = [];
  let T = fb, bb = [size, size, -1, -1], depth = 0, onlyOn = false;

  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const cache = {};
  function hex(h) {
    let c = cache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  const rgbc = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(128 * 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const a = x >> 2, b = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const p = hash(a, b), q = hash((a + 1) & 31, b), r = hash(a, (b + 1) & 31), s = hash((a + 1) & 31, (b + 1) & 31);
      NZ[y * 128 + x] = (p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v) * 0.72 + hash(x, y + 77) * 0.28;
    }
  }
  const nz = (u, v) => NZ[((v & 127) << 7) | (u & 127)];
  const TEX = {
    none: () => 0,
    soft: (u, v) => (nz(u, v) - 0.5) * 0.1,
    wood: (u, v) => Math.sin(v * 1.25 + nz(u >> 2, v >> 1) * 11) * 0.075 + (nz(u >> 3, v) - 0.5) * 0.12,
    woodv: (u, v) => Math.sin(u * 1.25 + nz(u >> 1, v >> 2) * 11) * 0.075 + (nz(u, v >> 3) - 0.5) * 0.12,
    metal: (u, v) => (hash(3, v) - 0.5) * 0.09 + (nz(u >> 2, v) - 0.5) * 0.06,
    metalv: (u, v) => (hash(u, 3) - 0.5) * 0.09 + (nz(u, v >> 2) - 0.5) * 0.06,
    cloth: (u, v) => (((u + v) & 1) ? 0.04 : -0.04) + ((u % 4 === 0) ? -0.035 : 0) + (nz(u, v) - 0.5) * 0.07,
    stone: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.22 + (hash(u, v) > 0.95 ? 0.13 : hash(v, u) > 0.95 ? -0.11 : 0),
    skin: (u, v) => (nz(u, v) - 0.5) * 0.05,
    fur: (u, v) => (hash(u, v >> 1) - 0.5) * 0.17 + (nz(u, v) - 0.5) * 0.07,
    card: (u, v) => (nz(u, v * 2) - 0.5) * 0.11 + (hash(u, v) > 0.93 ? -0.09 : 0) + (u % 5 === 0 ? 0.03 : 0),
    leaf: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.34
  };
  // 色の帯を12段に展開する
  function mat(colors, tex, o) {
    const src = colors.split(" ").map(c => parseInt(c, 16));
    const r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = rgbc(ch(16), ch(8), ch(0));
    }
    return { r, t: TEX[tex || "soft"], o: o || 0 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let SX = 0, SY = 0;
  function sh(m, v, u, w) {
    const k = Math.floor((v + m.t(u | 0, w | 0)) * 11 + 0.5 + (BAY[((SY & 3) << 2) | (SX & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  const resolve = (m, X, Y, v, u, w) => (typeof m === "string" ? hex(m) : typeof m === "function" ? m(X, Y, v, u, w) : sh(m, v, u, w));
  const lt = (nx, ny, nz1) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  const px = X => (X + O + 0.5) * Z - 0.5;
  const dX = p => (p + 0.5) / Z - O - 0.5;

  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (onlyOn && !T[i]) return;
    T[i] = c;
    if (x < bb[0]) bb[0] = x;
    if (y < bb[1]) bb[1] = y;
    if (x > bb[2]) bb[2] = x;
    if (y > bb[3]) bb[3] = y;
  }
  // fn(X, Y, 画素x, 画素y) を設計座標の範囲に適用
  function paint(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(px(x0))), xb = Math.min(size - 2, Math.ceil(px(x1)));
    const ya = Math.max(1, Math.floor(px(y0))), yb = Math.min(size - 2, Math.ceil(px(y1)));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        SX = x; SY = y;
        const c = fn(dX(x), dX(y), x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  function decal(fn) { const k = onlyOn; onlyOn = true; fn(); onlyOn = k; }

  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot);
    const R = rot ? Math.max(a, b) : 0, flat = o.flat === undefined ? 1 : o.flat, bias = o.bias || 0;
    const ox = Math.round(px(cx)), oy = Math.round(px(cy));
    paint(cx - (R || a), cy - (R || b), cx + (R || a), cy + (R || b), (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      const lx = (dx * ca + dy * sa) / a, ly = (dy * ca - dx * sa) / b, d = lx * lx + ly * ly;
      if (d > 1) return 0;
      const nx = lx * ca - ly * sa, ny = lx * sa + ly * ca;
      const v = 0.55 + (lt(nx, ny, Math.sqrt(1 - d)) - 0.55) * flat + bias;
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const R = Math.max(r0, r1) + 0.4, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const ux = -dy / len, uy = dx / len, bias = o.bias || 0;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = X - x0 - t * dx, qy = Y - y0 - t * dy, r = r0 + (r1 - r0) * t + 0.25, d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const v = lt(qx / r, qy / r, Math.sqrt(1 - d2 / (r * r))) + bias;
      return resolve(m, X, Y, v, t * len * Z, (qx * ux + qy * uy) * Z);
    });
  }
  // 多角形。縁に面取りの明暗が付く
  function poly(p, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const s = area > 0 ? 1 : -1, bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], len = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, len * len, (s * dy / len) * -0.55 + (-s * dx / len) * -0.7];
    });
    const ox = Math.round(px(a)), oy = Math.round(px(b)), gw = e - a || 1, gh = f - b || 1;
    paint(a, b, e, f, (X, Y, x, y) => {
      let inside = false, best = 1e9, bl = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y + 0.001) !== (yj > Y + 0.001) && X < (xj - xi) * (Y + 0.001 - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0; i < E.length; i++) {
        const q = E[i];
        const t = cl(((X - q[0]) * q[2] + (Y - q[1]) * q[3]) / (q[4] || 1), 0, 1);
        const ex = X - q[0] - q[2] * t, ey = Y - q[1] - q[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; bl = q[5]; }
      }
      let v = 0.6 - ((X - a) / gw - 0.5) * 0.14 - ((Y - b) / gh - 0.5) * 0.2 + bias;
      if (best < bev * bev) v += bl * 0.34 * (1 - Math.sqrt(best) / bev * 0.5);
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  // 角丸の面取り箱（座標は左上の画素と幅高さ）
  function box(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const r = Math.min(o.r === undefined ? 1 : o.r, w / 2, h / 2), bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const cx = cl(X, x0 + r, x1 - r), cy = cl(Y, y0 + r, y1 - r);
      if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) > r * r + 0.01) return 0;
      let v = 0.6 - ((X - x0) / w - 0.5) * 0.12 - ((Y - y0) / h - 0.5) * 0.18 + bias;
      if (Y - y0 < bev) v += 0.2; else if (y1 - Y < bev) v -= 0.24;
      if (X - x0 < bev) v += 0.12; else if (x1 - X < bev) v -= 0.2;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (X - x0) / w * 2 - 1;
      let v = lt(n, 0.15, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 横の円柱
  function hcyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (Y - y0) / h * 2 - 1;
      let v = lt(0.1, n, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  function ring(cx, cy, rx, ry, th, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, ia = Math.max(0.1, a - th), ib = Math.max(0.1, b - th);
    paint(cx - a, cy - b, cx + a, cy + b, (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      if (dx * dx / (a * a) + dy * dy / (b * b) > 1 || dx * dx / (ia * ia) + dy * dy / (ib * ib) < 1) return 0;
      const v = 0.55 - (dx / a) * 0.2 - (dy / b) * 0.3 + (o.bias || 0);
      return resolve(m, X, Y, v, x, y);
    });
  }
  // 線。wは画素の太さ
  function line(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = px(y0), bx = px(x1), by = px(y1), col = hex(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, col);
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 画素半径rの点
  function dot(X, Y, c, r) {
    const cx = Math.round(px(X)), cy = Math.round(px(Y)), col = hex(c);
    r = r || 0;
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) plot(cx + i, cy + j, col);
  }
  function rivet(X, Y, hi, lo) {
    dot(X, Y, lo, 1.4);
    const x = Math.round(px(X)), y = Math.round(px(Y));
    plot(x - 1, y - 1, hex(hi)); plot(x, y - 1, hex(hi)); plot(x - 1, y, hex(hi));
  }

  function layerBuf() { return { d: new Uint32Array(size * size), bb: null }; }
  function inkOf(c, k) {
    return rgbc(18 + ((c & 255) * k | 0), 9 + (((c >> 8) & 255) * k * 0.85 | 0), 28 + (((c >> 16) & 255) * k | 0));
  }
  // fnの描画を別の層にまとめ、縁取りを付けて重ねる
  function part(fn, ol) {
    const L = pool[depth] || (pool[depth] = layerBuf()), bt = T, bbb = bb, on = onlyOn;
    depth++; T = L.d; bb = [size, size, -1, -1]; onlyOn = false;
    fn();
    const top = bb, d = L.d;
    depth--; T = bt; bb = bbb; onlyOn = on;
    if (top[2] < 0) return;
    const col = ol ? hex(ol) : 0;
    for (let y = top[1] - 1; y <= top[3] + 1; y++) {
      for (let x = top[0] - 1; x <= top[2] + 1; x++) {
        const i = y * size + x;
        if (d[i]) { plot(x, y, d[i]); continue; }
        if (!T[i]) continue;
        const n = d[i - 1] || d[i + 1] || d[i - size] || d[i + size];
        if (n) T[i] = col || inkOf(n, 0.28);
      }
    }
    for (let y = top[1]; y <= top[3]; y++) d.fill(0, y * size + top[0], y * size + top[2] + 1);
  }
  // 動かない部分は初期化時に焼いておく
  function bake(fn) {
    const L = layerBuf(), bt = T, bbb = bb;
    T = L.d; bb = [size, size, -1, -1];
    fn();
    L.bb = bb; T = bt; bb = bbb;
    return L;
  }
  function stamp(L, dx, dy, ol) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), b = L.bb, d = L.d;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const c = d[y * size + x];
        if (c) { plot(x + ox, y + oy, c); continue; }
        if (ol === false) continue;
        const i = (y + oy) * size + x + ox;
        if (T[i]) {
          const n = d[y * size + x - 1] || d[y * size + x + 1] || d[(y - 1) * size + x] || d[(y + 1) * size + x];
          if (n) T[i] = inkOf(n, 0.28);
        }
      }
    }
  }
  function glint(X, Y, c, r) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), r || 0, 0]); }
  function spark(X, Y, r, c) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), Math.round(r * Z), 1]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size];
        if (n) { data[i] = inkOf(n, 0.18); continue; }
        const s = fb[i - 1] || fb[i + 1];
        if (s) { data[i] = inkOf(s, 0.22); continue; }
        const u = fb[i + size];
        data[i] = u ? inkOf(u, 0.3) : 0;
      }
    }
    const white = hex("#ffffff");
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2], r = q[3];
      if (!q[4]) {
        const R = Math.ceil(r);
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) put(x + i, y + j, c);
        continue;
      }
      put(x, y, white);
      for (let k = 1; k <= r; k++) {
        const col = k <= r * 0.55 ? white : c;
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      const h = Math.max(1, r >> 2);
      for (let k = 1; k <= h; k++) {
        const col = k === 1 ? white : c;
        put(x - k, y - k, col); put(x + k, y - k, col); put(x - k, y + k, col); put(x + k, y + k, col);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const body = mat("2a2a40 5e6480 8c94ac bcc4d6 e8eef8 ffffff", "soft");
  const dark = mat("14101c 251728 3c2c44 5e6480 8c94ac", "soft");
  const noteA = mat("1f4a22 329a48 6cc450 b4ea6c e8ffb0", "cloth");
  const noteB = mat("153f2e 1f6b3c 329a48 6cc450 b4ea6c", "cloth");
  const screen = mat("06303a 125a60 1f9490 5cd0bc", "soft");
  const tray = bake(() => {
    part(() => {
      box(13, 13, 38, 24, body, { r: 3 });
      box(16, 16, 32, 19, dark, { r: 2, bias: -0.1 });
    });
  });
  const front = bake(() => {
    part(() => {
      poly([[8, 33], [13, 28], [55, 28], [60, 33]], body, { bias: 0.18 });
      box(8, 33, 53, 27, body, { r: 3 });
    });
    box(15, 29, 38, 2.4, "#251728", { r: 1 });
    line(15, 31.3, 52, 31.3, "#ffffff");
    line(9, 36, 59, 36, "#8c94ac");
    line(9, 36.8, 59, 36.8, "#ffffff");
    part(() => box(13.5, 39, 36, 18.5, dark, { r: 2, bias: -0.08 }), "#5e6480");
    box(16, 41, 31, 15, "#251728", { r: 1 });
    // 表示部の枠
    part(() => box(49.5, 36.5, 10, 8.5, body, { r: 1.2 }), "#5e6480");
    box(50.5, 37.5, 8, 6.5, screen, { r: 0.6 });
    part(() => ell(54, 49.5, 3, 3, body), "#5e6480");
    for (let i = 0; i < 3; i++) box(50 + i * 3.2, 54, 2.4, 2.4, mat(i ? "5e6480 8c94ac bcc4d6 e8eef8" : "6e0f1e d02432 ec3d3c ff7a64"), { r: 0.6 });
    for (let y = 46; y < 55; y += 2) line(9.5, y, 11.6, y, "#5e6480", 1);
    for (const q of [[10.5, 34.5], [58.5, 34.5], [10.5, 57.5], [58.5, 57.5]]) rivet(q[0], q[1], "#ffffff", "#5e6480");
    box(11, 59.6, 7, 2.6, dark, { r: 0.8 });
    box(50, 59.6, 7, 2.6, dark, { r: 0.8 });
  });
  function note(pts, m) {
    part(() => poly(pts, m, { bev: 0.8 }), "#1f4a22");
    const cx = (pts[0][0] + pts[2][0]) / 2, cy = (pts[0][1] + pts[2][1]) / 2;
    ell(cx, cy, 3.2, 1.1, "#e8ffb0");
    ell(cx, cy, 1.6, 0.6, "#1f6b3c");
  }
  const stacks = [];
  for (let remain = 1; remain <= 9; remain++) stacks[remain] = bake(() => stackArt(remain));
  function stackArt(remain) {
    // 受け口の札束
    for (let k = remain - 1; k >= 0; k--) {
      const x = 18 + k, y = 17 - k;
      part(() => {
        poly([[x, y + 1], [x + 24, y - 2], [x + 27, y + 11], [x + 3, y + 14]], k % 2 ? noteB : noteA, { bev: 0.8 });
      }, "#153f2e");
    }
    const t0 = remain - 1, tx = 18 + t0, ty = 17 - t0;
    curve([[tx + 2, ty + 2.2], [tx + 23, ty - 0.4], [tx + 25, ty + 9.5], [tx + 4.5, ty + 12], [tx + 2, ty + 2.2]], "#1f6b3c");
    ell(tx + 13.5, ty + 6, 4.5, 3.8, noteB);
    ell(tx + 13.5, ty + 6, 3, 2.6, noteA, { bias: 0.15 });
    ell(tx + 13, ty + 5.2, 1.3, 1.3, "#1f6b3c");
    ell(tx + 13, ty + 7.4, 2, 1, "#1f6b3c");
    for (const q of [[4.5, 3.5], [21, 8.5]]) ell(tx + q[0], ty + q[1], 1.4, 1.4, "#1f6b3c");
    line(tx + 4, ty + 6, tx + 7.5, ty + 5.6, "#1f6b3c");
    line(tx + 19, ty + 4, tx + 22.5, ty + 3.6, "#1f6b3c");
  }
  function draw(f, ph) {
    const cyc = f % 24, remain = 9 - Math.floor(cyc / 4);
    stamp(tray);
    stamp(stacks[remain]);
    stamp(front);
    // 送り中の紙幣（ぱらぱら）
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 2) % 6) / 6, y = 27 + t * 17;
      if (y < 33) note([[20 + t * 3, y], [46 + t * 3, y - 2], [47 + t * 3, y + 1.4], [21 + t * 3, y + 3.4]], noteA);
      else line(20 + t * 3, y - 3, 30 + t * 3, y - 4, "#b4ea6c");
    }
    // 落ちた札の束
    const n = 2 + Math.floor(cyc / 3);
    for (let k = 0; k < n; k++) {
      const y = 54 - k * 1.05, j = hash(k, 3) - 0.5;
      part(() => box(18 + j, y, 26, 1.8, k % 2 ? noteA : noteB, { r: 0.2, bev: 0.5 }), "#153f2e");
      line(29.5 + j, y, 32 + j, y, "#e8ffb0", 2);
    }
    const t = (f % 4) / 4;
    note([[19, 40.5 + t * 6], [43, 39.5 + t * 6], [44, 43 + t * 6], [20, 44.5 + t * 6]], t > 0.4 ? noteB : noteA);
    box(12, 55.5, 39, 3.2, body, { r: 1 });
    // 表示と灯
    for (let i = 0; i < 3; i++) {
      const h = 1 + ((Math.floor(f / 3) + i) % 4);
      box(51.6 + i * 2.2, 43 - h * 1.25, 1.6, h * 1.25, "#b4ea6c", { r: 0, bev: 0 });
    }
    line(50.8, 38.2, 53, 38.2, "#b4ffee");
    const on = f % 12 < 8;
    part(() => ell(54, 49.5, 2.1, 2.1, mat(on ? "329a48 6cc450 b4ea6c e8ffb0" : "0f2f24 1f4a22 1f6b3c 329a48")));
    dot(53.3, 48.8, on ? "#ffffff" : "#6cc450", 1);
    if (on) spark(54, 49, 2.4, "#b4ea6c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    bb = [size, size, -1, -1];
    draw(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return banknote_counter_hi;
}
]);
