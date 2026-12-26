window.pixelBatch("5951-hi",[
function(){
const canal_city_hi = (() => {
  // 水の都の運河　12fps・48コマ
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

  const sky = ramp("6fbdf0 9fdcfa bdeeff e8f8ff", 10), white = ramp("c4d8f0 eef6ff ffffff", 6);
  const walls = [ramp("8a5412 cf8d1e ffc03a ffd75e fff09a"), ramp("12505a 1f8a8a 43c2b0 6fd8c2 a2ecd8"), ramp("4a2418 8c4a26 cc8447 e0a366 f4c890"), ramp("5e1f45 a93262 e8608c f58aaa ffc0d0")];
  const tile = ramp("6e0f1e a3162a d02432 ec4a3c ff8a6a"), stoneR = ramp("3a3a58 5e607f 8a8cac b4b9ce dde2ee"), cream = ramp("a5846c c9a98f ecd2b8 fff0de");
  const woodD = ramp("2a120e 4a2418 73381f a05a2c"), glass = ramp("141d45 1d2a5c 2b4d9c 3d7fd6 8ed0f8");
  const city = cache(() => {
    rect(4, 6, 60, 34, (lx, ly, X, Y) => pick(sky, (ly - 6) / 30 + (vn(X * 0.04, Y * 0.11) - 0.5) * 0.3, X, Y));
    for (const [x, y, rx, ry] of [[36, 12, 6, 2.4], [32, 13.5, 4.5, 2], [41, 13.5, 4, 1.6], [12, 9, 4, 1.4]]) ell(x, y, rx, ry, S(white, soft, 0.2));
    function house(x, y, w, k) {
      const R = walls[k];
      part(() => {
        rect(x, y, w, 40 - y, (lx, ly, X, Y) => {
          let v = 0.62 + stone(X, Y) * 0.7 - (ly > 34 ? (ly - 34) * 0.025 : 0) - (ly < y + 2.2 ? 0.2 : 0);
          if (lx < x + 1.4) v += 0.18;
          if (lx > x + w - 2) v -= 0.24;
          if (vn(X * 0.11 + k * 9, Y * 0.13) > 0.72) v -= 0.11;
          return pick(R, v, X, Y);
        });
        poly([[x - 1, y + 1], [x + 2, y - 4], [x + w - 2, y - 4], [x + w + 1, y + 1]], (lx, ly, X, Y) => {
          const row = Math.floor((ly - y + 4) * 1.5), u = ((lx * 1.1 + (row & 1) * 0.5) % 1 + 1) % 1;
          const f = ((ly - y + 4) * 1.5) % 1;
          return pick(tile, 0.62 - (f > 0.7 ? 0.3 : 0) - (u < 0.2 ? 0.22 : 0) + (u > 0.55 ? 0.14 : 0) - (lx - x - w / 2) * 0.015, X, Y);
        });
        rect(x - 1, y + 1, w + 2, 0.9, F(woodD, 0.35, 0, 0, wood));
        for (let wy = y + 4; wy < 30; wy += 8) {
          for (let wx = x + 3; wx + 3 < x + w - 1; wx += 7) {
            rect(wx - 0.9, wy - 0.9, 4.8, 6.8, F(cream, 0.75, 0, 0, soft));
            rect(wx, wy, 3, 5, (lx, ly, X, Y) => pick(glass, 0.72 - (ly - wy) * 0.11 - (lx - wx) * 0.07 + ((X - Y) % 11 < 2 ? 0.3 : 0), X, Y));
            ln(wx + 1.5, wy, wx + 1.5, wy + 4.8, cream[2]); ln(wx, wy + 2.2, wx + 2.8, wy + 2.2, cream[2]);
            rect(wx - 1.1, wy + 5, 5.2, 0.9, F(woodD, 0.6, 0, 0, wood));
            for (let i = 0; i < 4; i++) { dot(wx - 0.4 + i, wy + 4.4, i & 1 ? tile[3] : C("4aab45"), 3); dot(wx + i - 0.2, wy + 3.8, i & 1 ? C("8bd458") : tile[4], 2); }
          }
        }
      });
    }
    house(21, 19, 12, 0); house(33, 22, 12, 1); house(5, 14, 16, 2); house(46, 12, 17, 3);
    // 石の小橋
    part(() => {
      area(12, 26, 55, 39.8, (lx, ly, X, Y) => {
        const u = (lx - 33.5) / 21.5, top = 27 + u * u * 6, a = (lx - 33.5) / 13, b = (ly - 40) / 8, q = a * a + b * b;
        if (ly < top) return 0;
        if (q < 1) {
          if (q > 0.8) return pick(stoneR, 0.12 + stone(X, Y), X, Y);
          if (ly >= 37) return pick(glass, 0.75 + (Math.sin(lx * 2.2) > 0.2 ? 0.2 : 0) - (ly - 37) * 0.08, X, Y);
          if (lx > 25 && lx < 32 && ly > 33.5 + Math.abs(lx - 28.5) * 0.3) return pick(walls[0], 0.45 + soft(X, Y), X, Y);
          if (lx > 35 && lx < 42 && ly > 34.5) return pick(walls[3], 0.45 + soft(X, Y), X, Y);
          return pick(sky, 0.7 + soft(X, Y), X, Y);
        }
        if (ly < top + 1.8) return pick(cream, (ly < top + 0.6 ? 1 : 0.65) + stone(X, Y) * 0.6, X, Y);
        if (q < 1.5) {
          const ang = Math.atan2(b, a) * 8;
          return pick(stoneR, (((ang % 1) + 1) % 1 < 0.16 ? 0.28 : 0.8) + stone(X, Y), X, Y);
        }
        const row = Math.floor(ly / 2.6), m = ly / 2.6 - row < 0.18 || ((lx + (row & 1) * 2.4) / 4.8 % 1) < 0.08;
        return pick(stoneR, (m ? 0.3 : 0.62 + (h2(row, Math.floor((lx + (row & 1) * 2.4) / 4.8)) - 0.5) * 0.25) + stone(X, Y), X, Y);
      });
    });
    for (let x = 16; x <= 52; x += 4) {
      const u = (x - 33.5) / 21.5, top = 27 + u * u * 6;
      cap(x, top - 3, x, top, 0.5, 0.5, S(stoneR, null, -0.15));
    }
    for (let x = 16; x < 51; x += 1) {
      const u = (x - 33.5) / 21.5, v = (x - 32.5) / 21.5;
      ln(x, 23.8 + u * u * 6, x + 1, 23.8 + v * v * 6, stoneR[1], 2);
    }
  });
  const water = ramp("10183c 1d2a5c 2b4d9c 3d7fd6 6fbdf0 bdeeff", 16);
  const hull = ramp("0e0a14 251728 4a4a68 77789a"), bow = ramp("4a4a68 77789a a9adc4 eef2fa"), gold = ramp("8a5412 cf8d1e ffcb3d fff09a");
  function scene(f) {
    const ph = f * TAU / N;
    use(city);
    const ytop = Math.round(PX(40)), ybot = Math.round(PX(61)), mirror = PX(39.7);
    for (let Y = ytop; Y < ybot; Y++) {
      const depth = (Y - ytop) / (ybot - ytop);
      const wob = Math.round(Math.sin(Y * 0.42 - ph * 2) * (1 + depth * 3.4) + Math.sin(Y * 1.13 + ph) * 0.8);
      const sy = Math.round(2 * mirror - Y);
      for (let X = Math.round(PX(4)); X < Math.round(PX(64)); X++) {
        let c = sy > 0 ? city.d[sy * size + cl(X + wob, Math.round(PX(4)), Math.round(PX(64)) - 1)] : 0;
        const base = pick(water, 0.42 - depth * 0.2 + soft(X, Y), X, Y);
        c = c ? mix(c, base, 0.38 + depth * 0.45) : base;
        const lx = LX(X);
        if ((Y & 7) === 0 && Math.sin((lx + wob) * 1.3 + Y) > 0.5) c = mix(c, water[2], 0.6);
        if ((Y % 9) < 2 && ((lx + Math.sin(Y * 0.7) * 5 + f / 3 + 130) % 13) < 2.4) c = depth > 0.55 ? water[12] : water[15];
        put(X, Y, c);
      }
    }
    ln(4, 40, 63.8, 40, water[1], 2);
    // 舟の舳先が右から左へ横切る
    const bx = 70 - f * 112 / N, clipX = (p) => p.map(v => [cl(v[0], 4, 64), v[1]]);
    if (bx < 66) {
      part(() => {
        poly(clipX([[bx, 45], [bx + 3, 49], [bx + 8, 52], [bx + 38, 52], [bx + 38, 58], [bx + 14, 59], [bx + 6, 56], [bx + 1, 50]]), (lx, ly, X, Y) => {
          if (ly >= 52.8 && ly < 54) return pick(gold, 0.75 - (ly - 52.8) * 0.3 + metal(X, Y), X, Y);
          return pick(hull, (ly < 53 ? 0.82 : ly < 56 ? 0.55 : 0.2) + woodV(Y, X) * 0.8, X, Y);
        });
        if (bx > 7 && bx < 60) {
          cap(bx + 1, 46, bx - 0.6, 41, 1.4, 0.9, S(bow, metal, 0.1));
          for (const [dx, dy] of [[-3, 42], [-3, 44], [-2, 46]]) rect(Math.max(4, bx + dx), dy, 3, 0.9, bow[2]);
        }
        const sx = cl(bx + 13, 4, 64), ex = cl(bx + 27, 4, 64);
        if (ex > sx) {
          rect(sx, 49.6, ex - sx, 2.6, F(tile, 0.6, 0, 0.12, cloth));
          rect(sx + 0.5, 49, Math.max(0, ex - sx - 1), 1, tile[4]);
        }
      });
      for (let k = 0; k < 8; k++) {
        const x = bx + 3 + k * 5 + (f % 3), y = 60 - (k & 1) * 0.7;
        if (x > 4 && x < 62) { ln(x, y, x + 1.6, y, water[14]); ln(x + 0.6, y - 0.8, x + 1.2, y - 0.8, water[12]); }
      }
    }
    // 鳩
    for (let k = 0; k < 3; k++) {
      const x = 9 + ((f * 51 / N + k * 17) % 51), y = 10 + k * 3 + 2 * Math.sin(ph * 2 + k * 2);
      const flap = Math.sin(ph * 6 + k * 2.1);
      part(() => {
        poly([[x - 2, y + 1], [x - 4, y], [x - 3.6, y + 2]], stoneR[2]);
        ell(x, y + 1, 2.6, 1.4, S(white, null, 0.15));
        ell(x + 2.3, y, 1.1, 1.1, S(white, null, 0.2));
        poly([[x - 1, y + 0.6], [x - 3, y + 0.5 - flap * 4], [x - 0.4, y + 0.6 - flap * 2.4], [x + 1.4, y + 0.6]], F(white, 0.65, 0, 0, cloth));
        dot(x + 2.6, y - 0.3, C("251728"), 2); dot(x + 3.6, y + 0.3, gold[1], 2);
      });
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
return canal_city_hi;
},
function(){
const gravity_panel_hi = (() => {
  // 重力反転の床板　12fps・48コマ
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

  const purple = ramp("241240 3a1d55 5e2f86 8a4cb8 b87ae0 e6bcff ffffff", 18);
  const lamp = ramp("14264c 2b4d9c 3d7fd6 6fbdf0 eaffff"), rock = ramp("30304c 4a4a68 77789a a9adc4 d4d9e6 f4f6ff", 16), bolt = ramp("4a4a68 a9adc4 ffffff");
  const gold = ramp("cf8d1e ffcb3d fff09a ffffff", 8);
  const slab = cache(() => {
    part(() => {
      poly([[13, 40], [55, 40], [65, 54], [3, 54]], (lx, ly, X, Y) => pick(purple, (ly < 41.4 ? 0.74 : 0.52) - (lx - 34) * 0.003 + metal(X, Y), X, Y));
      rect(3, 54, 62, 8, (lx, ly, X, Y) => pick(purple, (ly < 55 ? 0.86 : ly < 57 ? 0.5 : ly < 60 ? 0.35 : 0.2) + metal(X * 2, Y) - (lx - 34) * 0.002, X, Y));
    });
    poly([[15, 42], [53, 42], [60, 52], [8, 52]], (lx, ly, X, Y) => pick(purple, (ly < 43 ? 0.08 : 0.24) + metal(X, Y) + (ly > 51 ? 0.2 : 0), X, Y));
    ln(8, 52, 60, 52, purple[9]); ln(15, 42, 53, 42, purple[1], 2);
    for (const x of [15.5, 26, 36, 46, 56]) { ln(x, 54.6, x, 61.5, purple[2]); ln(x + 0.45, 54.6, x + 0.45, 61.5, purple[9]); }
    for (const [x, y] of [[13.5, 41], [54.5, 41], [7, 52.6], [61, 52.6]]) ell(x, y, 1.1, 0.8, S(bolt, null, 0.15));
  });
  function scene(frame) {
    const f = (frame + 22) % 48, ph = f * TAU / N, run = (f % 24) / 24;
    use(slab);
    function chevron(cx, cy, dir, glow) {
      for (let row = 0; row < 2; row++) {
        const y = cy + dir * (row * 3.2 - 2.6);
        const r = glow ? gold : purple, v = glow ? (row ? 0.45 : 0.8) : (row ? 0.5 : 0.75);
        poly([[cx - 4.6, y + dir * 1.4], [cx, y - dir * 2], [cx + 4.6, y + dir * 1.4], [cx + 4.6, y + dir * 3], [cx, y - dir * 0.2], [cx - 4.6, y + dir * 3]],
          (lx, ly, X, Y) => pick(r, v - (lx - cx) * 0.025 + metal(X, Y), X, Y));
      }
    }
    [[19, 1], [30, -1], [40, 1], [50, -1]].forEach(([x, d], i) => chevron(x, 47, d, (run * 4 | 0) === i));
    // 走る光
    const sx = 3 + run * 76;
    for (let Y = Math.round(PX(40)); Y < Math.round(PX(62)); Y++) {
      for (let X = 2; X < size - 2; X++) {
        const i = Y * size + X, c = screen.d[i];
        if (!c) continue;
        const d = LX(X) + (LX(Y) - 40) - sx;
        if (d > -6 && d < 0) screen.d[i] = mix(c, WHITE, d > -2 ? 0.6 : d > -4 ? 0.3 : 0.14);
      }
    }
    for (const x of [8, 20, 32, 44, 55]) {
      const on = ((x / 12 | 0) + (f / 6 | 0)) % 2 === 0;
      part(() => rect(x, 56.2, 6, 3.2, (lx, ly, X, Y) => pick(lamp, (on ? 0.85 : 0.25) - (ly - 56.2) * 0.14 - (lx - x) * 0.02, X, Y)), undefined, 0.8);
      if (on) ln(x + 1, 57, x + 3.5, 57, WHITE, 2);
    }
    // 浮かぶ小石
    const stones = [[13, 4.5, 46, 16, 0], [25, 3.5, 44, 7, 6], [36, 5.5, 47, 14, 2], [47, 3, 45, 6, 9], [56, 4, 48, 20, 4], [30, 2.5, 49, 28, 12]];
    stones.forEach(([x, r, base, top, lag], n) => {
      const u = ((f - lag + N) % N) / N;
      let h;
      if (u < 0.45) h = sm(u / 0.45);
      else if (u < 0.65) h = 1;
      else if (u < 0.85) { const v = (u - 0.65) / 0.2; h = 1 - v * v; }
      else h = Math.sin((u - 0.85) / 0.15 * Math.PI) * 0.12;
      const y = base - (base - top) * h + (u >= 0.45 && u < 0.65 ? Math.sin(ph * 4 + x) * 0.8 : 0);
      const spin = Math.sin(ph * 2 + n) * 0.5;
      part(() => {
        const pts = [];
        for (let k = 0; k < 8; k++) {
          const a = k * TAU / 8 + spin, q = r * (0.9 + h2(k, n) * 0.34);
          pts.push([x + Math.cos(a) * (q + 0.5), y + Math.sin(a) * (q - 0.2)]);
        }
        poly(pts, (lx, ly, X, Y) => {
          const nx = (lx - x) / (r + 1), ny = (ly - y) / (r + 1);
          return pick(rock, lt(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) - 0.04 + stone(X - (x * Z | 0), Y - (y * Z | 0)) * 1.3, X, Y);
        });
        const c = Math.cos(spin), s = Math.sin(spin);
        path([[x - r * 0.5 * c, y - r * 0.5 * s], [x + s * 0.3, y + 0.3], [x + r * 0.35, y + r * 0.55]], rock[3]);
        dot(x - r * 0.35, y - r * 0.45, rock[15], 2);
      });
      if (u < 0.45 && h > 0.1) for (let k = 2; k < 9; k += 2.4) { gl(x - 1, y + r + k, k < 5 ? purple[11] : purple[14], 1); gl(x + 0.4, y + r + k + 0.8, purple[14], 2); }
      if (u > 0.65 && u < 0.85) for (const [dx, dy] of [[-1.5, 2], [0.5, 3.6], [2, 1.6]]) for (let k = 0; k < 4; k++) gl(x + dx, y - r - dy - k * 0.5, purple[12 + k], 2);
    });
    for (let k = 0; k < 9; k++) {
      const y = 38 - ((f * 36 / N + k * 11) % 36), x = 8 + k * 6.5 + Math.sin(ph + k) * 2;
      if (!has(x, y)) { gl(x, y, purple[9], 2); gl(x, y - 1, purple[14], 2); }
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
return gravity_panel_hi;
},
function(){
const ice_swan_hi = (() => {
  // 氷彫刻の白鳥　12fps・48コマ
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

  const ice = ramp("2d5f9e 3d7fd6 63aee8 8fd4f4 bdeeff dcf6ff eefaff ffffff", 20);
  const beak = ramp("2b4d9c 4a8cd8 8fd4f4"), eyeC = C("1d2a5c"), up = WHITE;
  const facet = (X, Y) => (vn(X * 0.09 + Y * 0.05, Y * 0.09 - X * 0.04) - 0.5) * 0.3 + (h2(X, Y) > 0.965 ? 0.2 : 0);
  function feather(x0, y0, x1, y1, r) {
    part(() => cap(x0, y0, x1, y1, r, 0.5, (nx, ny, nz, lx, ly, X, Y, t, s) => pick(ice, 0.5 + t * 0.28 - s * 0.14 + (Math.abs(s) < 0.16 ? 0.24 : 0) + facet(X, Y) * 0.6, X, Y)), ice[2], 0.6);
  }
  const statue = cache(() => {
    // 台座の氷
    part(() => {
      poly([[14, 55], [20, 51], [52, 51], [58, 55], [55, 62], [17, 62]], (lx, ly, X, Y) =>
        pick(ice, (ly < 55 ? 0.72 : lx < 26 ? 0.52 : lx < 46 ? 0.38 : 0.22) + facet(X * 2, Y) - (ly > 59 ? 0.1 : 0), X, Y));
      ln(18, 55, 54, 55, up, 2); ln(26, 55.5, 27, 61.5, ice[14]); ln(46, 55.5, 45, 61.5, ice[10]); ln(19, 57, 22, 60, ice[17]);
    });
    // 奥の翼
    part(() => {
      poly([[27, 40], [20, 30], [9, 22], [4, 9], [13, 14], [17, 11], [21, 19], [27, 18], [30, 28], [37, 38]], (lx, ly, X, Y) => pick(ice, 0.24 + (ly - 9) * 0.006 + facet(X, Y), X, Y));
    });
    feather(31, 34, 5, 10, 3); feather(31, 36, 9, 21, 3); feather(31, 32, 14, 13, 2.8); feather(32, 34, 21, 20, 2.8); feather(33, 36, 27, 20, 2.6);
    // 尾
    part(() => {
      poly([[46, 41], [61, 34], [57, 40], [63, 42], [56, 45], [60, 49], [46, 50]], (lx, ly, X, Y) => pick(ice, 0.74 - (ly - 34) * 0.022 + facet(X, Y), X, Y));
      ln(47, 43, 59, 36, ice[17]); ln(48, 45, 61, 42, ice[15]); ln(48, 47, 58, 48, ice[13]);
    });
    // 胴
    part(() => ell(35, 44, 17, 9.5, S(ice, facet, -0.04)));
    for (let k = 0; k < 9; k++) {
      const x = 27 + (k % 5) * 5 + (k > 4 ? 2.5 : 0), y = k > 4 ? 49 : 46;
      path([[x - 2, y], [x + 0.5, y + 2], [x + 3, y - 0.2]], ice[6]); ln(x - 1.6, y - 0.5, x + 0.4, y + 1.2, ice[17]);
    }
    // 手前の翼
    part(() => {
      poly([[30, 42], [33, 28], [40, 16], [50, 7], [63, 4], [59, 11], [64, 13], [57, 18], [62, 22], [55, 26], [59, 31], [50, 33], [53, 39], [43, 45]],
        (lx, ly, X, Y) => pick(ice, 0.56 + ((lx - 30) + (45 - ly) - 36) * 0.006 + facet(X, Y), X, Y));
    });
    for (const [x1, y1, r] of [[50, 36, 3], [56, 30, 2.8], [59, 22, 2.8], [61, 13, 2.8], [61, 5.5, 2.6]]) feather(38, 37, x1, y1, r);
    part(() => ell(40, 37, 9, 7, S(ice, facet, 0.06)), ice[3], 0.7);
    for (const [x, y] of [[36, 35], [40, 33.5], [44, 35], [38, 39], [42, 39]]) path([[x - 1.6, y], [x, y + 1.8], [x + 2.2, y - 0.4]], ice[9]);
    path([[33, 31], [41, 17], [52, 8], [61, 5]], up, 2);
    // 首と頭
    const pts = [[25, 46], [18, 41], [16, 34], [20, 27], [23, 22], [22, 17], [18, 15]];
    part(() => {
      tube(pts, 4.6, 2.5, S(ice, facet, 0));
      ell(17, 15, 6, 4.8, S(ice, facet, 0.05));
    });
    path(pts.slice(0, 6).map(p => [p[0] - 2.2, p[1] - 1]), up);
    path(pts.slice(0, 6).map(p => [p[0] + 1.6, p[1] + 0.4]), ice[5]);
    part(() => {
      poly([[13, 13.6], [3, 19], [4.2, 21], [14, 19.2]], (lx, ly, X, Y) => pick(beak, 0.75 - (ly - 14) * 0.09 + metal(X, Y), X, Y));
      ln(4.5, 19.5, 13, 16.8, beak[0]);
    });
    path([[10, 16.4], [13, 14.2], [15.4, 13.8]], ice[1], 2);
    ell(15.6, 14, 1.1, 0.9, eyeC); dot(15.9, 13.6, up, 1);
    path([[14, 11.6], [17, 10.8], [20, 12]], up);
  });
  function scene(f) {
    use(statue);
    // 表面を滑る光
    const s = -10 + f * 3;
    for (let Y = 2; Y < size - 2; Y++) {
      for (let X = 2; X < size - 2; X++) {
        const i = Y * size + X, c = screen.d[i];
        if (!c) continue;
        const d = LX(X) + LX(Y) * 0.6 - s;
        if (d >= 0 && d < 5) screen.d[i] = mix(c, WHITE, d > 1.2 && d < 3.6 ? 0.55 : 0.28);
        else if (d >= 8 && d < 9.6) screen.d[i] = mix(c, WHITE, 0.3);
      }
    }
    // しずく
    const u = f % 24;
    const drop = (x, y, r) => part(() => {
      poly([[x - r * 0.8, y], [x, y - r * 2.2], [x + r * 0.8, y]], ice[10]);
      ell(x, y + 0.2, r, r, S(ice, null, 0.1));
      dot(x - r * 0.35, y - 0.2, up, 2);
    }, ice[1], 0);
    if (u < 8) drop(61, 14.5 + u * 0.3, 0.5 + u * 0.12);
    else if (u < 21) {
      const y = 17 + (u - 8) * (u - 8) * 0.3;
      if (y < 60) drop(61, y, 1.4);
    } else {
      const k = u - 21;
      for (const [dx, dy] of [[-2.6, -1], [2.6, -1], [-1.4, -2.6], [1.6, -2.4]]) ell(61 + dx * (0.8 + k * 0.35), 60.4 + dy * (0.6 + k * 0.3), 0.6, 0.6, ice[13 + k]);
      ln(58.5 - k, 61, 63 + k * 0.6, 61, ice[11]);
    }
    if (f % 16 < 6) spark(51, 9, f % 16 < 3 ? 2.4 : 3.4, ice[10]);
    if ((f + 8) % 16 < 6) spark(9, 34, 2.4, ice[9]);
    if ((f + 4) % 24 < 8) spark(58, 49, 2.2, ice[9]);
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
return ice_swan_hi;
},
function(){
const teponaztli_hi = (() => {
  // アステカの木鼓テポナストリ　12fps・24コマ
  const size = 164, N = 24, Z = 2.3, OFF = 82 - 34 * Z, TAU = Math.PI * 2;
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

  const woodR = ramp("2a120e 4a2418 73381f a05a2c cc8447 eab676 f8d4a0", 18);
  const red = ramp("4a0814 6e0f1e a3162a d02432 ec4a3c ff8a6a"), rub = ramp("140a16 251728 45405e 6c6a8c a9adc4");
  const gold = ramp("8a5412 cf8d1e ffcb3d fff09a"), teal = ramp("12505a 1f8a8a 43c2b0 a2ecd8");
  const K = C("251728"), D = woodR[1];
  // 木目（横向き）
  const grain = (X, Y) => { const s = Math.sin(Y * 0.8 + vn(X * 0.045, Y * 0.12) * 11); return (s > 0.72 ? -0.15 : s < -0.86 ? 0.09 : 0) + (vn(X * 0.14, Y * 0.8) - 0.5) * 0.12; };
  const drum = cache(() => {
    for (const x of [17, 51]) {
      part(() => {
        poly([[x - 7, 52], [x + 7, 52], [x + 9, 62], [x - 9, 62]], (lx, ly, X, Y) => pick(woodR, (ly < 55 ? 0.66 : 0.46) - (lx - x) * 0.012 + woodV(X, Y), X, Y));
        rect(x - 9, 60, 18, 2, F(woodR, 0.18, 0, 0, grain));
        for (let k = -4; k <= 4; k += 4) poly([[x + k - 1.6, 57.5], [x + k, 55.5], [x + k + 1.6, 57.5], [x + k, 59.5]], woodR[2]);
      });
    }
    part(() => {
      area(8, 30, 59, 54, (lx, ly, X, Y) => {
        const q = Math.max(0, Math.abs(lx - 33.5) - 22.5), v = (ly - 42) / 12;
        const h = Math.sqrt(Math.max(0, 1 - q * q / 9));
        if (Math.abs(v) > 0.72 + h * 0.28) return 0;
        return pick(woodR, 0.56 - v * 0.3 + (v < -0.5 && v > -0.8 ? 0.14 : 0) - (v > 0.8 ? 0.12 : 0) + grain(X, Y), X, Y);
      });
    });
    for (const x of [11, 54]) {
      part(() => rect(x, 30.6, 4, 23, (lx, ly, X, Y) => pick(red, 0.78 - (ly - 31) * 0.028 + cloth(X, Y) - (lx - x) * 0.03, X, Y)), D);
      for (let y = 33; y < 52; y += 4.6) poly([[x + 0.4, y + 1.6], [x + 2, y], [x + 3.6, y + 1.6], [x + 2, y + 3.2]], (lx, ly, X, Y) => pick(gold, 0.7 - (ly - y) * 0.12, X, Y));
    }
    // 上面の切れ込み
    part(() => poly([[18, 31.6], [50, 31.6], [52, 38.6], [16, 38.6]], F(woodR, 0.74, 0.004, 0.02, grain)), D, 0.7);
    ln(21, 34.3, 47, 34.3, D, 2); ln(21, 37.6, 47, 37.6, D, 2); ln(34, 34.3, 34, 37.6, D, 4);
    ln(21, 34.3, 21, 37.6, D, 2); ln(47, 34.3, 47, 37.6, D, 2);
    // 正面の彫刻
    for (const y of [40, 50.6]) { ln(16.5, y, 51.5, y, woodR[2], 2); ln(16.5, y + 0.8, 51.5, y + 0.8, woodR[12]); }
    const key = ["111111111", "100000001", "101111101", "101000101", "101011101", "101010001", "111011111"];
    for (const x0 of [17.6, 41.4]) {
      for (let v = 0; v < 7; v++) for (let u = 0; u < 9; u++) if (key[v][u] === "1") {
        rect(x0 + u, 42 + v * 1.08, 1, 1.08, D);
        if (v === 6 || key[v + 1][u] !== "1") rect(x0 + u, 43.08 + v * 1.08, 1, 0.45, woodR[13]);
      }
    }
    part(() => ell(34, 45.3, 6.6, 5.2, S(woodR, grain, -0.06)), D);
    for (const x of [31.7, 36.5]) { ell(x, 43.9, 1.6, 1.4, gold[2]); ell(x, 44, 0.9, 0.9, K); dot(x - 0.3, 43.5, WHITE); }
    path([[29.6, 42.4], [32, 41.8], [33.6, 43]], D, 2); path([[34.6, 43], [36, 41.8], [38.6, 42.4]], D, 2);
    path([[34.1, 43], [33.4, 45.6], [34.9, 45.6]], D, 1);
    rect(30.6, 46.6, 7, 2.6, red[1]);
    for (let x = 31; x < 37.4; x += 1.6) { rect(x, 46.6, 1, 1.1, C("fff0de")); rect(x + 0.6, 48.2, 0.9, 1, C("ecd2b8")); }
    ell(34.1, 40.9, 1.3, 1.2, S(teal, null, 0.1));
  });
  function scene(f) {
    use(drum);
    const hit = f % 12 < 3, left = (f / 12 | 0) === 0;
    for (const [x, active] of [[22, hit && left], [35.4, hit && !left]]) {
      part(() => rect(x, active ? 35.3 : 35, 10.8, 2, (lx, ly, X, Y) => active ? pick(gold, 0.85 - (ly - 35) * 0.2, X, Y) : pick(woodR, 0.68 + grain(X, Y), X, Y)), false);
    }
    // 撥
    function mallet(side, phase) {
      const u = phase % 24;
      let lift;
      if (u < 3) lift = 0;
      else if (u < 14) lift = (u - 3) / 11;
      else if (u < 21) lift = 1;
      else lift = 1 - (u - 20) / 4;
      const tx = 34 + side * (8 + lift * 4), ty = 31 - lift * 14, hx = 34 + side * (27 + lift * 2), hy = 18 - lift * 10;
      part(() => cap(hx, hy, tx, ty, 1.5, 1.4, (nx, ny, nz, lx, ly, X, Y, t) => pick(woodR, lt(nx, ny, nz) + (((t * 26) | 0) % 9 === 0 ? -0.2 : 0) + wood(X, Y) * 0.6, X, Y)));
      part(() => {
        ell(tx, ty, 4.6, 4.2, S(rub, soft, -0.02));
        for (let k = -1; k <= 1; k++) path([[tx - 4 + Math.abs(k), ty + k * 2 + 1], [tx + k * 0.3, ty + k * 2], [tx + 4 - Math.abs(k), ty + k * 2 - 2]], k ? rub[5] : rub[9]);
        dot(tx - 2, ty - 2.2, rub[13], 3);
      });
      if (u < 4) {
        const cx = 34 + side * 8;
        spark(cx - side * 7, 28 - u, u < 2 ? 3 : 1.6, gold[2]);
        for (let k = 0; k < 3; k++) {
          gl(cx - side * (6 + u + k), 23 - u - k, gold[1]); gl(cx - side * (6.6 + u + k), 22.4 - u - k, gold[2]);
          gl(cx + side * (5 + u), 25 - u - k * 2, gold[2]);
        }
      }
    }
    mallet(-1, f);
    mallet(1, f + 12);
    for (let k = 0; k < 2; k++) {
      const u = (f + k * 12) % 24, x = 31 + k * 6 + Math.sin(u * 0.5), y = 27 - u * 0.8;
      if (u < 18) {
        const R = k ? teal : red, c = R[k ? 6 : 8];
        part(() => {
          ell(x + 1.4, y + 1, 1.8, 1.4, S(R, null, 0.05), -0.4);
          ln(x + 2.8, y + 0.6, x + 2.8, y - 5, c, 2);
          path([[x + 2.8, y - 5], [x + 4.6, y - 3.6], [x + 4.4, y - 1.8]], c, 2);
        });
      }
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
return teponaztli_hi;
},
function(){
const pool_cleaner_robot_hi = (() => {
  // プール掃除ロボット　12fps・48コマ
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

  const blue = ramp("14204a 1d2a5c 2b4d9c 3d7fd6 6fbdf0 bdeeff ffffff", 18), metalR = ramp("251728 4a4a68 77789a a9adc4 d4d9e6 ffffff", 16);
  const yellow = ramp("8a5412 cf8d1e ffcb3d fff09a fffbe0"), tile = ramp("1d4c8c 2b6cb8 3d8fd6 6fbdf0 bdeeff", 14), K = C("251728");
  const leafG = ramp("17492f 2a7a3c 4aab45 8bd458 cdf589"), leafB = ramp("4a2418 73381f a05a2c cc8447 eab676");
  const bubble = ramp("3d7fd6 8ed0f8 d8f4ff ffffff"), eye = ramp("43c2b0 a2ecd8 eafff8");
  const hull = cache(() => {
    // 取っ手
    part(() => {
      tube([[31, 24], [35, 17], [46, 17], [50, 25]], 1.6, 1.6, S(metalR, metal, 0.05));
    });
    ln(37, 16.4, 44, 16.4, WHITE);
    for (let x = 37; x < 45; x += 1.6) ln(x, 17, x + 0.5, 18.2, metalR[3]);
    // 本体
    part(() => {
      ell(39, 37, 20, 14, S(blue, metal, -0.02));
      rect(19, 39, 41, 9, (lx, ly, X, Y) => {
        const u = (lx - 39.5) / 21;
        return pick(blue, 0.5 - u * 0.2 - u * u * 0.12 - (ly - 39) * 0.035 + metal(X, Y), X, Y);
      });
    });
    ln(21, 33, 25, 27.5, blue[14], 2); ln(26, 26.5, 29, 25, blue[17], 2);
    part(() => rect(20, 40, 39, 2.2, (lx, ly, X, Y) => pick(metalR, 0.82 - (lx - 20) * 0.01 - (ly - 40) * 0.15 + metal(X * 2, Y), X, Y)));
    ln(21, 40.5, 35, 40.5, WHITE);
    for (let x = 22; x < 58; x += 5) { dot(x, 45.4, blue[2], 3); dot(x, 45.2, blue[10], 1); }
    part(() => ell(30, 32, 9, 6, (nx, ny, nz, lx, ly, X, Y) => pick(metalR, 0.04 + (nx + ny < -0.7 ? 0.18 : 0) + ((X - Y + 200) % 17 < 3 ? 0.08 : 0), X, Y)), metalR[9]);
  });
  function scene(f) {
    const ph = f * TAU / N, bob = Math.sin(ph * 4) * 0.7;
    // 水底のタイル
    part(() => {
      poly([[5, 55], [63, 55], [65, 63], [3, 63]], (lx, ly, X, Y) => {
        const k = 1 + (ly - 55) * 0.035, u = ((34 + (lx - 34) / k + f * 0.5) % 12 + 12) % 12;
        const groove = u < 0.5 || Math.abs(ly - 59) < 0.3;
        const caustic = Math.sin(lx * 0.8 + Math.sin(ly * 1.3 + ph * 2) * 2) > 0.86;
        return pick(tile, (groove ? 0.3 : 0.66 + (u < 1.3 ? 0.18 : 0)) + (ly < 55.6 ? 0.25 : 0) + (caustic ? 0.2 : 0) - (ly - 55) * 0.02 + soft(X, Y), X, Y);
      });
    });
    for (let k = 0; k < 6; k++) {
      const x = 8 + ((k * 11 + Math.sin(ph + k) * 3 + 60) % 54), y = 57 + (k % 3) * 2;
      ln(x, y, x + 1.8, y, tile[11]);
    }
    use(hull, 0, bob);
    const blink = f % 24 > 21;
    for (const x of [26.5, 33.5]) {
      if (blink) ln(x - 1.4, 32.6 + bob, x + 1.4, 32.6 + bob, eye[1], 2);
      else { ell(x, 32 + bob, 1.6, 2.3, S(eye, null, 0.2)); dot(x - 0.6, 30.8 + bob, WHITE, 2); }
    }
    part(() => ell(47, 29 + bob, 6, 3, S(blue, null, 0.12)));
    for (let k = 0; k < 3; k++) { ln(44 + k * 3, 34 + bob, 48 + k * 3, 37 + bob, blue[1], 2); ln(44 + k * 3, 34.8 + bob, 48 + k * 3, 37.8 + bob, blue[11]); }
    ell(52.6, 31 + bob, 1.6, 1.3, (f >> 2) & 1 ? yellow[3] : yellow[1]); dot(52.2, 30.6 + bob, WHITE);
    // 吸い込み口と車輪
    part(() => rect(27, 47 + bob, 22, 5, F(metalR, 0.3, 0.004, 0.06, metal)));
    rect(28.5, 48.4 + bob, 19, 2.2, K);
    for (let x = 30; x < 47; x += 3) ln(x, 48.4 + bob, x, 50.4 + bob, metalR[3]);
    for (const x of [32, 45]) {
      part(() => ell(x, 50.5, 4.4, 4.4, S(metalR, stone, -0.22)));
      const a = -f * Math.PI / 6;
      for (let k = 0; k < 4; k++) ln(x, 50.5, x + Math.cos(a + k * Math.PI / 2) * 3, 50.5 + Math.sin(a + k * Math.PI / 2) * 3, metalR[9]);
      ell(x, 50.5, 1.2, 1.2, metalR[13]);
    }
    // 回転ブラシ2本
    for (const cx of [20, 57]) {
      part(() => {
        const spin = -f * Math.PI / 12;
        ell(cx, 49, 7, 6.5, (nx, ny, nz, lx, ly, X, Y, d) => {
          const a = Math.atan2(ny, nx) - spin;
          if (d > 0.72 && Math.sin(a * 22) < -0.2) return 0;
          return pick(yellow, lt(nx, ny, nz) * 0.8 + (Math.sin(a * 8) > 0.3 ? 0.14 : -0.14) + (Math.sin(a * 24 + d * 9) > 0.7 ? 0.16 : 0), X, Y);
        });
        ell(cx, 49, 2.4, 2.4, S(metalR, null, 0.1));
        dot(cx - 0.8, 48.2, WHITE, 2);
      });
    }
    // 吸い込まれる落ち葉
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48;
      const x = 8 + u * 22, y = (u < 0.45 ? 53 : 53 - Math.sin((u - 0.45) * 2.4) * 3) + Math.sin(u * 20) * 0.8;
      if (u < 0.9) {
        const s = u > 0.65 ? 0.6 : 1, a = u > 0.45 ? u * 14 : 0.3, cs = Math.cos(a) * s, sn = Math.sin(a) * s, R = k ? leafB : leafG;
        part(() => {
          poly([[x - 5 * cs, y - 5 * sn], [x - 3 * cs - 2.4 * sn, y - 3 * sn + 2.4 * cs], [x + cs - 3 * sn, y + sn + 3 * cs], [x + 5 * cs, y + 5 * sn], [x + cs + 3 * sn, y + sn - 3 * cs], [x - 3 * cs + 2.4 * sn, y - 3 * sn - 2.4 * cs]],
            (lx, ly, X, Y) => pick(R, 0.6 - ((lx - x) * -sn + (ly - y) * cs) * 0.1 + soft(X * 3, Y * 3), X, Y));
          ln(x - 4.4 * cs, y - 4.4 * sn, x + 4 * cs, y + 4 * sn, R[R.length - 3]);
          for (const d of [-1, 1]) for (const t of [-1.6, 1.2]) ln(x + t * cs, y + t * sn, x + (t + 1.4) * cs - d * 1.8 * sn, y + (t + 1.4) * sn + d * 1.8 * cs, R[R.length - 5]);
        });
      }
    }
    // 泡の列
    for (let k = 0; k < 6; k++) {
      const u = ((f + k * 8) % 48) / 48, x = 58 + Math.sin(u * 12 + k) * 2 + u * 3, y = 40 - u * 35, r = 1.4 + u * 1.8;
      part(() => {
        ell(x, y, r, r, (nx, ny, nz, lx, ly, X, Y, d) => pick(bubble, d > 0.55 ? 0.25 + (nx + ny > 0 ? 0.45 : 0) : 0.72 - (nx + ny) * 0.1, X, Y));
        dot(x - r * 0.4, y - r * 0.4, WHITE, 3);
      }, bubble[0], 0);
    }
    // 水のゆらめき
    for (const [x, y, k] of [[10, 14, 0], [20, 8, 2], [8, 30, 4]]) {
      const o = Math.sin(ph * 2 + k) * 2;
      for (let i = 0; i < 14; i++) {
        const t = i / 13;
        gl(x + t * 6 + o, y - Math.sin(t * Math.PI) * 1.4, t > 0.3 && t < 0.7 ? tile[12] : tile[8]);
      }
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
return pool_cleaner_robot_hi;
},
function(){
const screentone_sheet_hi = (() => {
  // 網点のスクリーントーン　12fps・48コマ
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

  const paper = ramp("a9adc4 d4d9e6 e4ecfa eefaff ffffff"), inkR = ramp("251728 4a4a68 77789a a9adc4"), tint = ramp("1d2a5c 4a4a68");
  const hole = ramp("a88a74 c9a98f ecd2b8 f8e8da"), steel = ramp("251728 4a4a68 77789a a9adc4 d4d9e6 ffffff", 14), red = ramp("6e0f1e d02432 ff8a6a"), sheetB = ramp("8ea8d8 bdd4f4 dcecff ffffff");
  // 網点：vが大きいほど大粒
  function tone(X, Y, v) {
    const u = (((X + Y) % 7) + 7) % 7 - 3, w = (((X - Y) % 7) + 7) % 7 - 3;
    return u * u + w * w <= 0.6 + v * 9;
  }
  const sheetShape = [[9, 10], [52, 5], [58, 56], [14, 62]];
  const sheet = cache(() => {
    // 透明な貼り紙
    part(() => {
      poly(sheetShape, (lx, ly, X, Y) => {
        if (tone(X, Y, cl((lx - 9) / 58 + (ly - 5) / 90, 0, 1) * 0.85)) return pick(inkR, 0.42, X, Y);
        return pick(paper, 0.68 + ((lx - ly + 100) % 23 < 4 ? 0.14 : 0) + soft(X, Y) * 0.6, X, Y);
      });
    }, paper[0]);
    ln(10, 11, 51, 6, WHITE, 2); ln(10, 11, 15, 60, WHITE, 2); ln(52, 6, 57, 55, inkR[2], 2); ln(15, 61, 57, 55, inkR[2], 2);
  });
  const sheetPx = [];
  for (let Y = 2; Y < size - 2; Y++) for (let X = 2; X < size - 2; X++) if (sheet.d[Y * size + X]) sheetPx.push({ X, Y, s: LX(X) + LX(Y) });
  function scene(f) {
    const ph = f * TAU / N;
    use(sheet);
    // 紙の上を流れる光
    for (const p of sheetPx) {
      const d = p.s - ((f * 3) % 150), i = p.Y * size + p.X;
      if (d > 0 && d < 6) screen.d[i] = mix(screen.d[i], WHITE, 0.55);
    }
    // 切り抜いた跡
    part(() => poly([[22, 19], [42, 17], [44, 37], [24, 39]], (lx, ly, X, Y) => pick(hole, (ly < 21.6 || lx < 24.4 ? 0.34 : 0.7) + stone(X, Y) * 0.5, X, Y)), inkR[1], 0);
    for (let x = 23; x < 43; x += 2.4) { ln(x, 17.8 + (42 - x) / 10, x + 1.2, 17.7 + (42 - x) / 10, inkR[0]); ln(x + 2, 39 - (x - 23) / 10, x + 3.2, 38.9 - (x - 23) / 10, inkR[0]); }
    for (let y = 21; y < 38; y += 2.4) { ln(22.2 + (y - 19) / 10, y, 22.3 + (y - 19) / 10, y + 1.2, inkR[0]); ln(42.2 + (y - 17) / 10, y, 42.3 + (y - 17) / 10, y + 1.2, inkR[0]); }
    // 持ち上げた切り抜き
    const lift = 3 + 3 * Math.sin(ph), ox = 8 + Math.round(lift), oy = -Math.round(lift);
    part(() => {
      poly([[22 + ox, 16 + oy], [43 + ox, 13 + oy], [45 + ox, 33 + oy], [40 + ox, 36 + oy], [25 + ox, 36 + oy]], (lx, ly, X, Y) => {
        const u = lx - ox, w = ly - oy;
        const v = 0.5 + 0.45 * Math.sin((u + w) * 0.19 - ph * 2);
        if (tone(X - Math.round(ox * Z) + (f >> 3), Y - Math.round(oy * Z), v * 0.9)) return pick(tint, 0.25, X, Y);
        return pick(sheetB, 0.66 - (w - 24) * 0.012 + ((u - w + 100) % 19 < 3 ? 0.25 : 0), X, Y);
      });
      ln(23 + ox, 17 + oy, 42 + ox, 14 + oy, WHITE, 2); ln(23 + ox, 17 + oy, 26 + ox, 35 + oy, WHITE, 2);
      // めくれた角
      poly([[45 + ox, 33 + oy], [40 + ox, 36 + oy], [39.4 + ox, 30.6 + oy]], (lx, ly, X, Y) => pick(paper, 1.2 - (lx - 39 - ox) * 0.12 - (ly - 30 - oy) * 0.06, X, Y));
      ln(39.4 + ox, 30.6 + oy, 45 + ox, 33 + oy, inkR[2]);
    }, inkR[1]);
    // デザインナイフ
    part(() => {
      cap(38, 56, 60, 43, 3, 3, (nx, ny, nz, lx, ly, X, Y, t) => {
        if (t > 0.91) return pick(red, lt(nx, ny, nz), X, Y);
        if (t < 0.16) return pick(steel, lt(nx, ny, nz) + metal(X, Y), X, Y);
        const grip = t > 0.24 && t < 0.62;
        return pick(steel, lt(nx, ny, nz) * 0.8 - 0.14 + (grip && Math.sin(t * 90) > 0.2 ? -0.18 : 0), X, Y);
      });
    });
    ln(46, 49.8, 58, 42.6, steel[10]);
    part(() => {
      poly([[39, 53], [42, 58], [27, 60]], (lx, ly, X, Y) => pick(steel, (ly < 53.6 + (39 - lx) * 0.5 + 2.4 ? 0.85 : 0.55) + metal(X * 2, Y), X, Y));
      ln(38.4, 53.6, 28, 59.4, WHITE);
    });
    if (f % 24 < 6) spark(29, 59, f % 24 < 3 ? 2 : 3, C("ffcb3d"));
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
return screentone_sheet_hi;
},
function(){
const baggage_carousel_hi = (() => {
  // 手荷物の回転受取台　12fps・96コマ
  const size = 164, N = 96, Z = 2.3, OFF = 82 - 34 * Z, TAU = Math.PI * 2;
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

  const steel = ramp("2a2a44 4a4a68 77789a a9adc4 d4d9e6 ffffff", 16), belt = ramp("0e0a14 1c1626 2e2a40 4a4a68 6c6a8c"), K = C("251728");
  const bagC = [ramp("4a0814 6e0f1e a3162a d02432 ec4a3c ff8a6a"), ramp("14204a 1d2a5c 2b4d9c 3d7fd6 6fbdf0 bdeeff"), ramp("5a3408 8a5412 cf8d1e ffcb3d fff09a"),
    ramp("0e3020 17492f 2a7a3c 4aab45 8bd458 cdf589"), ramp("2a1040 3a1d55 5e2f86 8a4cb8 b87ae0 e6bcff")];
  const base = cache(() => {
    part(() => {
      const side = (lx, ly, X, Y) => {
        const u = (lx - 34) / 31;
        const seam = ((Math.asin(cl(u, -1, 1)) * 9) % 2 + 2) % 2 < 0.16;
        return pick(steel, 0.56 - u * 0.24 - u * u * 0.1 + (seam ? -0.22 : 0) + (ly > 60 ? -0.2 : 0) + metal(X, Y), X, Y);
      };
      ell(34, 48, 31, 16, (nx, ny, nz, lx, ly, X, Y) => side(lx, ly, X, Y));
      rect(3, 42, 62, 7, side);
    });
    part(() => ell(34, 42, 31, 17, (nx, ny, nz, lx, ly, X, Y, d) => pick(steel, 0.66 - (nx + ny) * 0.18 + (d > 0.9 ? 0.2 : 0) + metal(X, Y), X, Y)));
  });
  function bag(x, y, k) {
    const R = bagC[k], w = k % 2 ? 13 : 15, h = k % 2 ? 14 : 11, l = x - w / 2, t = y - h + 3;
    part(() => tube([[x - 3, t], [x - 3, t - 2.6], [x + 3, t - 2.6], [x + 3, t]], 0.8, 0.8, S(steel, null, -0.1)));
    part(() => {
      const body = (lx, ly, X, Y) => {
        const u = (lx - l) / w, v = (ly - t) / h;
        let s = 0.64 - (u > 0.78 ? 0.2 : 0) - v * 0.14 + (v < 0.18 ? 0.2 : 0) + (v > 0.84 ? -0.22 : 0);
        if (k === 1) s += Math.sin(lx * 3.4) > 0.5 ? 0.12 : -0.04;
        else s += (k === 3 ? cloth(X, Y) * 2 : stone(X, Y) * 0.6);
        return pick(R, s, X, Y);
      };
      rect(l + 1, t, w - 2, h, body); rect(l, t + 1, w, h - 2, body);
      for (const sx of [l + 2.8, l + w - 5]) {
        rect(sx, t + 0.4, 2, h - 0.6, (lx, ly, X, Y) => pick(R, 0.14 + (lx - sx < 0.6 ? 0.18 : 0), X, Y));
        rect(sx + 0.1, t + h * 0.38, 1.8, 1.4, steel[12]); dot(sx + 0.9, t + h * 0.38 + 0.8, steel[5], 2);
      }
      for (const [cx, cy] of [[l + 0.9, t + 0.9], [l + w - 0.9, t + 0.9], [l + 0.9, t + h - 0.9], [l + w - 0.9, t + h - 0.9]]) ell(cx, cy, 0.9, 0.9, R[1]);
      ln(l + 1, t + 2, l + 1, t + h * 0.55, WHITE);
      if (k === 2) {
        rect(x - 2.4, t + 3.6, 4.8, 4.2, C("fff0de"));
        ell(x, t + 5.7, 1.2, 1.2, bagC[0][3]);
      }
      if (k === 4) for (const [dx, dy] of [[0, 3.6], [-0.6, 7]]) poly([[x + dx, t + dy - 1.6], [x + dx + 1.6, t + dy], [x + dx, t + dy + 1.6], [x + dx - 1.6, t + dy]], bagC[2][4]);
    });
  }
  const bags = [0, 1, 2, 3, 4].map(k => cache(() => bag(34, 40, k)));
  const beltPx = [];
  for (let Y = 2; Y < size - 2; Y++) {
    for (let X = 2; X < size - 2; X++) {
      const u = (LX(X) - 34) / 29, v = (LX(Y) - 42) / 15.5, r = u * u + v * v;
      if (r <= 1) beltPx.push({ X, Y, a: Math.atan2(v, u), v: (r > 0.82 ? 0.16 : 0) - v * 0.1 + stone(X, Y) * 0.35 });
    }
  }
  function scene(f) {
    const th = f * TAU / N;
    use(base);
    for (const p of beltPx) {
      const k = ((p.a - th) / (Math.PI / 12) % 1 + 1) % 1;
      put(p.X, p.Y, pick(belt, (k < 0.12 ? 0.02 : k < 0.24 ? 0.7 : 0.38) + p.v, p.X, p.Y));
    }
    part(() => {
      ell(34, 42, 17, 8, S(steel, metal, -0.15));
      ell(34, 40.5, 16, 7, (nx, ny, nz, lx, ly, X, Y) => pick(steel, 0.66 - nx * 0.16 - ny * 0.2 + metal(X, Y) * 1.4, X, Y));
    });
    for (let k = -2; k <= 2; k++) { ln(34 + k * 6 - 2, 43.5, 34 + k * 6 + 2, 38, steel[6]); ln(34 + k * 6 - 1.4, 43.5, 34 + k * 6 + 2.6, 38, steel[14]); }
    // 旅行鞄
    const list = [0, 1, 2, 3, 4].map(o => {
      const a = th + o * TAU / 5;
      return { o, x: 34 + Math.cos(a) * 23, y: 42 + Math.sin(a) * 12 };
    }).sort((p, q) => p.y - q.y);
    const put1 = p => use(bags[p.o], p.x - 34, p.y - 40);
    for (const p of list) if (p.y < 42) put1(p);
    // 垂れ幕の出口
    part(() => {
      rect(20, 7, 29, 9, (lx, ly, X, Y) => pick(steel, (ly < 9 ? 0.86 : ly < 14 ? 0.62 : 0.4) - (lx - 34) * 0.008 + metal(X, Y), X, Y));
      rect(20, 16, 3, 19, F(steel, 0.4, 0, 0, metal)); rect(46, 16, 3, 19, F(steel, 0.22, 0, 0, metal));
    });
    rect(24, 9, 21, 4.4, C("14204a"));
    for (let k = 0; k < 5; k++) {
      const on = ((f >> 2) + k) % 5 === 0, x = 26 + k * 4;
      poly([[x - 0.8, 9.8], [x + 1.2, 11.2], [x - 0.8, 12.6]], on ? C("fff09a") : bagC[1][3]);
    }
    for (const x of [21.4, 47.4]) for (const y of [8.6, 14]) dot(x, y, steel[14], 2);
    let near = 0;
    for (const p of list) if (p.y < 36 && Math.abs(p.x - 34) < 16) near = p.x;
    for (let k = 0; k < 7; k++) {
      const x = 23 + k * 3.3, push = near && Math.abs(near - x - 1) < 8 ? 3 : 0;
      const sw = Math.sin(th * 8 + k) * 0.7 + (push ? (near > x ? -1 : 1) : 0);
      part(() => poly([[x, 16], [x + 3.3, 16], [x + 3.3 + sw, 31 - push], [x + sw, 31 - push]], (lx, ly, X, Y) => {
        const u = (lx - x - sw * (ly - 16) / 15) / 3.3;
        return pick(belt, (k % 2 ? 0.45 : 0.68) + (u < 0.3 ? 0.3 : u > 0.75 ? -0.25 : 0) - (ly < 18.4 ? 0.4 : 0), X, Y);
      }));
    }
    for (const p of list) if (p.y >= 42) put1(p);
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
return baggage_carousel_hi;
},
function(){
const tarasque_hi = (() => {
  // 甲羅の怪竜タラスク　12fps・24コマ
  const size = 164, N = 24, Z = 2.25, OFF = 82 - 34 * Z, TAU = Math.PI * 2;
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

  const green = ramp("0c2e22 17492f 2a7a3c 4aab45 8bd458 cdf589", 18), bone = ramp("6a4a40 a88a74 c9a98f ecd2b8 fff0de ffffff", 14);
  const mane = ramp("2a120e 4a2418 73381f a05a2c cc8447 eab676", 16), fur1 = ramp("5a3408 8a5412 cf8d1e ffcb3d fff09a", 16);
  const smoke = ramp("77789a a9adc4 d4d9e6 ffffff"), eyeR = ramp("6e0f1e d02432 ff8a6a"), K = C("251728"), pink = C("f57aa0");
  const scales = (X, Y) => (((X + ((Y >> 2) & 1) * 3) % 6 === 0 || (Y & 3) === 0) ? -0.09 : 0.02) + (vn(X * 0.2, Y * 0.2) - 0.5) * 0.08;
  function spike(x, y, dx, dy, w) {
    part(() => {
      const tx = x + dx, ty = y + dy;
      poly([[x - w, y + 3], [tx, ty], [x + w, y + 2]], (lx, ly, X, Y) => {
        const side = (lx - x) * -dy + (ly - y) * dx;
        const ring = Math.sin(((lx - x) * dx + (ly - y) * dy) * 0.33) > 0.8;
        return pick(bone, (side < 0 ? 0.86 : 0.5) + (ring ? -0.16 : 0) + stone(X, Y) * 0.4, X, Y);
      });
      ln(x, y + 1, tx, ty + 0.8, bone[12]);
    });
  }
  // 棘と甲羅と顔は一度だけ描いて、揺れに合わせて重ねる
  const back = cache(() => {
    for (const [x, y, dx, dy] of [[26, 25, -6, -9], [35, 19, -2, -10], [45, 19, 3, -10], [54, 25, 8, -8], [59, 35, 6, -4]]) spike(x, y, dx, dy, 4);
  });
  const shell = cache(() => {
    // 甲羅
    part(() => {
      area(18, 16, 62, 48, (lx, ly, X, Y) => {
        const u = (lx - 40) / 22, v = (ly - 44) / 26;
        if (u * u + v * v > 1 || ly > 46) return 0;
        const l = lt(u, v, Math.sqrt(1 - u * u - v * v));
        const yy = ly, row = Math.floor(yy / 8), hx = ((lx + (row & 1) * 5) % 10 + 10) % 10, hy = yy - row * 8;
        const e = Math.min(hx, 10 - hx, hy, 8 - hy);
        const ridge = Math.hypot(hx - 5, (hy - 4) * 1.2);
        return pick(green, l * 0.82 + (e < 0.6 ? -0.34 : e < 1.4 ? 0.14 : 0) + (ridge % 1.8 < 0.45 ? -0.07 : 0) + stone(X, Y) * 0.5, X, Y);
      });
      rect(19, 44, 43, 4, (lx, ly, X, Y) => pick(bone, (ly - 44 < 1 ? 0.92 : 0.66) - ((lx % 6 + 6) % 6 < 0.6 ? 0.3 : 0) - (lx - 40) * 0.006 + soft(X, Y), X, Y));
    });
    for (const [x, y] of [[36, 28], [48, 31], [44, 39], [55, 40]]) spike(x, y, 1, -7, 3);
  });
  const face = cache(() => {
    // 獅子のたてがみと顔
    const cx = 18, cy = 36;
    part(() => {
      for (let k = 0; k < 14; k++) {
        const a = k * TAU / 14 + 0.2, c = Math.cos(a), s = Math.sin(a);
        poly([[cx + c * 9 - s * 5, cy + s * 9 + c * 5], [cx + c * 17 - s * 1.2, cy + s * 17 + c * 1.2], [cx + c * 9 + s * 5, cy + s * 9 - c * 5]],
          (lx, ly, X, Y) => {
            const dx = lx - cx, dy = ly - cy, strand = Math.sin(Math.atan2(dy, dx) * 46 + Math.hypot(dx, dy) * 0.5);
            return pick(mane, (k % 2 ? 0.44 : 0.66) - (dx + dy) * 0.014 + (strand > 0.5 ? 0.16 : strand < -0.6 ? -0.14 : 0), X, Y);
          });
      }
      ell(cx, cy, 13, 13, S(mane, fur, 0.04));
    });
    for (const x of [cx - 8, cx + 7.4]) part(() => { ell(x, cy - 9, 3.4, 3.4, S(fur1, fur, 0.08)); ell(x, cy - 8.6, 1.6, 1.8, pink); });
    part(() => ell(cx - 1, cy + 1, 10.4, 10, S(fur1, fur, 0.06)));
    // 目
    for (const x of [cx - 5, cx + 3]) {
      ell(x, cy - 1.4, 2.4, 2, WHITE); ell(x - 0.4, cy - 1.2, 1.5, 1.8, eyeR[1]); ell(x - 0.5, cy - 1.1, 0.7, 1.4, K); dot(x - 1.1, cy - 2.2, WHITE, 2);
    }
    path([[cx - 8.4, cy - 6], [cx - 5, cy - 4.6], [cx - 2.6, cy - 3.6]], K, 3); path([[cx + 6.4, cy - 6], [cx + 3, cy - 4.6], [cx + 0.6, cy - 3.6]], K, 3);
    part(() => ell(cx - 2, cy + 6, 6.5, 4.5, S(bone, fur, 0.16)));
    part(() => ell(cx - 1.8, cy + 3.2, 2.8, 1.7, S(mane, null, -0.04))); dot(cx - 2.8, cy + 2.4, mane[13], 2);
    rect(cx - 6, cy + 7, 9, 3.2, eyeR[0]);
    for (const [x, d] of [[cx - 5.6, 1], [cx + 0.8, 1]]) poly([[x, cy + 7], [x + 2, cy + 7], [x + 1, cy + 9.8 * d]], WHITE);
    ln(cx - 1.8, cy + 4.8, cx - 1.8, cy + 7, mane[3]);
    for (const [dx, dy] of [[-5.6, 4.6], [-5, 6], [1.6, 4.6], [1, 6]]) dot(cx + dx, cy + dy, mane[4], 2);
    for (const d of [-1, 1]) for (let k = 0; k < 2; k++) ln(cx - 2 + d * 5, cy + 5 + k * 1.6, cx - 2 + d * 10, cy + 4 + k * 3, bone[12]);
  });
  function scene(f) {
    const ph = f * TAU / N, bob = Math.sin(ph * 2) * 0.8;
    function leg(x, y, p, far) {
      const st = Math.sin(p) * 3, up = Math.max(0, Math.cos(p) * 3), b = far ? -0.24 : 0.02;
      part(() => {
        cap(x, y, x + st, 58 - up, 4, 3.2, S(green, scales, b));
        ell(x + st - 1, 59 - up, 4.6, 2.8, S(green, scales, b + 0.04));
      });
      for (let k = 0; k < 3; k++) part(() => poly([[x + st - 5.6 + k * 3, 61.8 - up], [x + st - 4.8 + k * 3, 59 - up], [x + st - 3 + k * 3, 60 - up]], far ? bone[5] : bone[11]), undefined, 0.6);
    }
    leg(26, 46, ph + Math.PI, true); leg(40, 47, ph + Math.PI / 3, true); leg(54, 45, ph + Math.PI * 5 / 3, true);
    // 尾
    const tw = Math.sin(ph) * 3;
    part(() => {
      cap(54, 43, 61, 45, 5, 3.5, S(green, scales, -0.06)); cap(61, 45, 62.6, 37 + tw, 3.5, 2, S(green, scales, -0.06));
    });
    part(() => { poly([[59, 38 + tw], [62, 29 + tw], [65, 37 + tw]], F(bone, 0.6, 0.08, 0, stone)); ln(61.6, 31 + tw, 61, 37 + tw, bone[13]); });
    use(back, 0, bob);
    use(shell, 0, bob);
    // 手前の脚
    leg(30, 49, ph, false); leg(44, 50, ph + Math.PI * 4 / 3, false); leg(56, 47, ph + Math.PI * 2 / 3, false);
    const hb = Math.sin(ph * 2 + 1) * 0.9, cy = 36 + hb;
    use(face, 0, hb);
    // 鼻の煙
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 8) % 24) / 24, x = 8 - u * 2.4, y = cy + 5 - u * 29, r = 1.5 + u * 2.3;
      part(() => {
        ell(x, y, r, r, S(smoke, soft, 0.14));
        ell(x + r * 0.6, y + r * 0.35, r * 0.6, r * 0.6, S(smoke, soft, 0.02));
      }, smoke[0], 0);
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
return tarasque_hi;
},
function(){
const film_director_hi = (() => {
  // メガホンの映画監督　12fps・36コマ
  const size = 164, N = 36, Z = 2.3, OFF = 82 - 34 * Z, TAU = Math.PI * 2;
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

  const skin = ramp("8c4a32 a8603f d99066 f5bd8e ffdfba fff0de", 16), shirt = ramp("0c3038 12505a 1f8a8a 43c2b0 a2ecd8", 16), pants = ramp("1c1c34 2a2a44 4a4a68 77789a"), navy = ramp("101840 1d2a5c 2b4d9c 3d7fd6");
  const beret = ramp("3a0610 6e0f1e a3162a d02432 ec4a3c ff8a6a", 16), hair = ramp("2a120e 4a2418 73381f a05a2c"), scarf = ramp("8a5412 cf8d1e ffcb3d fff09a");
  const horn = ramp("4a0814 a3162a d02432 ec4a3c ff8a6a ffd0b0", 16), white = ramp("77789a a9adc4 d4d9e6 ffffff"), board = ramp("14101e 251728 4a4a68 77789a"), wood1 = ramp("2a120e 4a2418 73381f a05a2c cc8447");
  const K = C("251728");
  function headArt(wide) {
    const hx = 36, hy = 23;
    // 頭
    part(() => {
      ell(hx + 6, hy + 1, 6, 8, S(hair, fur, 0.04));
      ell(hx, hy, 11, 10.5, S(skin, soft, 0.1));
    });
    part(() => { ell(hx + 6, hy + 2, 2.8, 3.2, S(skin, null, 0.06)); ell(hx + 6, hy + 2.2, 1.2, 1.6, skin[3]); });
    // 目と眉
    for (const x of [hx - 5.5, hx + 1.5]) {
      ell(x, hy + 0.4, 1.6, wide ? 2.2 : 1.6, K); dot(x - 0.6, hy - 0.6, WHITE, 2); if (wide) dot(x + 0.5, hy + 1.4, C("77789a"));
    }
    path([[hx - 8, hy - 4], [hx - 5.6, hy - 3.8], [hx - 3.4, hy - 2.6]], hair[1], 3); path([[hx + 4.4, hy - 4], [hx + 2, hy - 3.8], [hx - 0.2, hy - 2.6]], hair[1], 3);
    ell(hx + 3.4, hy + 4.6, 2.2, 1.2, mix(skin[9], C("f57aa0"), 0.7));
    ln(hx - 2.6, hy + 2.6, hx - 3.2, hy + 3.6, skin[4]);
    // ベレー帽
    part(() => {
      cap(hx + 3, hy - 13, hx + 4, hy - 16.6, 1.2, 1, S(beret, null, -0.1));
      ell(hx + 2, hy - 9, 13, 5.5, S(beret, cloth, -0.02));
    });
    ln(hx - 9, hy - 5.4, hx + 11, hy - 6.4, beret[2], 3);
    ln(hx - 6, hy - 11.6, hx - 1, hy - 13, beret[14], 2);
  }
  const headOpen = cache(() => headArt(true)), headRest = cache(() => headArt(false));
  const hornL = cache(() => {
    const hx = 36, hy = 23;
    // メガホン
    const mx = hx - 6, my = hy + 6;
    part(() => {
      poly([[mx, my - 2], [mx - 19, my - 11], [mx - 19, my + 10], [mx, my + 3]], (lx, ly, X, Y) => {
        const u = (mx - lx) / 19, v = (ly - my - 0.3) / (2.5 + u * 8);
        const band = u > 0.55 && u < 0.72;
        const s = 0.72 - v * 0.36 - Math.max(0, v - 0.7) * 0.6 + (v < -0.45 && v > -0.7 ? 0.2 : 0) + metal(X, Y);
        return pick(band ? white : horn, s, X, Y);
      });
    });
    part(() => {
      ell(mx - 19, my - 0.5, 3.5, 11, S(white, null, 0.12));
      ell(mx - 19, my - 0.5, 2, 8.4, (nx, ny, nz, lx, ly, X, Y) => pick(horn, 0.1 + (nx > 0.2 ? 0.18 : 0) + ny * 0.1, X, Y));
    });
    part(() => rect(mx - 0.4, my - 2.4, 3.2, 6, F(board, 0.7, 0.1, 0, metal)));
  });
  function scene(f) {
    const ph = f * TAU / N, shout = f % 36 < 20;
    const lean = shout ? 2 * Math.min(1, (f % 36) / 4) : 2 * Math.max(0, 1 - (f % 36 - 20) / 4);
    const hx = 36 - lean, hy = 23 + lean;
    // 脚
    part(() => { cap(32, 46, 27, 59, 3.5, 3, S(pants, cloth, 0.05)); cap(40, 46, 43, 59, 3.5, 3, S(navy, cloth, -0.02)); });
    part(() => { ell(24.5, 60, 6, 3, S(wood1, soft, 0.02)); ell(44, 60, 6, 3, S(wood1, soft, 0.02)); });
    ln(21, 58.6, 25, 58.2, wood1[4]); ln(41, 58.6, 45, 58.2, wood1[4]);
    // 胴
    part(() => {
      poly([[hx - 7, hy + 7], [hx + 7, hy + 7], [45, 49], [28, 49]], (lx, ly, X, Y) =>
        pick(shirt, 0.66 - (lx - hx + 2) * 0.026 + cloth(X, Y) + (Math.sin((lx + ly * 0.5) * 0.9) > 0.85 ? -0.16 : 0), X, Y));
      ln(hx - 1, hy + 14, 35, 47, shirt[3]); ln(hx - 0.2, hy + 14, 35.8, 47, shirt[12]);
      for (let y = hy + 16; y < 46; y += 4) ell(37, y, 0.9, 0.9, scarf[2]);
      rect(28, 46, 18, 3, F(wood1, 0.45, 0, 0.04, wood)); rect(34.6, 45.8, 3.8, 3.4, scarf[2]); rect(35.6, 46.8, 1.8, 1.4, wood1[1]);
    });
    use(shout ? headOpen : headRest, -lean, lean);
    // 首巻き
    part(() => {
      rect(hx - 6, hy + 9, 14, 4, (lx, ly, X, Y) => pick(scarf, 0.76 - (ly - hy - 9) * 0.1 + (Math.sin(lx * 1.8) > 0.7 ? -0.2 : 0) + cloth(X, Y), X, Y));
    });
    part(() => {
      const w = Math.sin(ph * 3);
      poly([[hx + 4, hy + 11], [hx + 14, hy + 13 + w], [hx + 9, hy + 18], [hx + 3, hy + 13]], (lx, ly, X, Y) => pick(scarf, 0.6 - (ly - hy - 11) * 0.05 + cloth(X, Y), X, Y));
      ln(hx + 6, hy + 12.6, hx + 12, hy + 13.6 + w, scarf[1]);
    });
    use(hornL, -lean, lean);
    const mx = hx - 6, my = hy + 6;
    // 手
    part(() => cap(hx + 2, hy + 14, mx - 3, my + 6, 3, 2.6, S(shirt, cloth, 0.1)));
    part(() => ell(mx - 5, my + 6, 3.4, 3.4, S(skin, null, 0.08)));
    for (let k = 0; k < 3; k++) ln(mx - 7.6, my + 4.6 + k * 1.4, mx - 5, my + 4.6 + k * 1.4, skin[5]);
    if (shout && f % 6 < 4) {
      const d = f % 6 < 2 ? 0 : 1, c = scarf[1];
      ln(5 - d, 13, 8.6, 16.6, c, 3); ln(16, 9 - d, 17, 13.6, c, 3); ln(5 - d, 47, 8.6, 43.4, c, 3);
    }
    // 拍子板
    const t = f % 36;
    const open = t < 16 ? 0 : t < 24 ? (t - 16) / 8 : t < 30 ? 1 : t < 33 ? 1 - (t - 29) / 3 : 0;
    const ang = -open * 0.6, bx = 42, by = 47, c = Math.cos(ang), s = Math.sin(ang);
    part(() => {
      rect(bx, by, 22, 15, F(board, 0.34, 0.004, 0.012, stone));
      rect(bx, by, 22, 4, (lx, ly, X, Y) => (((lx - ly * 1) % 8) + 8) % 8 < 4 ? pick(white, 0.9, X, Y) : pick(board, 0.1, X, Y));
      ln(bx + 1.6, by + 7, bx + 20, by + 7, board[3]); ln(bx + 1.6, by + 11, bx + 20, by + 11, board[3]); ln(bx + 11, by + 7, bx + 11, by + 14, board[3]);
      for (const [x, y, w] of [[3, 9, 5], [13, 9, 6], [13, 13, 4], [3, 13, 4]]) ln(bx + x, by + y, bx + x + w, by + y, white[1]);
    });
    part(() => {
      const P = (u, v) => [bx + u * c - v * s, by - 1 + u * s + v * c];
      poly([P(0, -4), P(22, -4), P(22, 0), P(0, 0)], (lx, ly, X, Y) => {
        const u = (lx - bx) * c + (ly - by + 1) * s, v = -(lx - bx) * s + (ly - by + 1) * c;
        return (((u - v) % 8) + 8) % 8 < 4 ? pick(white, 0.95 - (v + 4) * 0.06, X, Y) : pick(board, 0.24, X, Y);
      });
    });
    part(() => ell(bx, by, 2.4, 2.4, S(white, metal, -0.1))); dot(bx, by, board[1], 2);
    part(() => ell(bx + 2, by + 9, 3.2, 3.2, S(skin, null, 0.08)));
    ln(bx + 2.6, by + 8, bx + 5, by + 8, skin[5]); ln(bx + 2.6, by + 10, bx + 5, by + 10, skin[5]);
    if (t >= 33 || t < 2) {
      spark(61, 41, 2.6, scarf[2]);
      for (const [x, y] of [[57.6, 38], [56.8, 37], [63.8, 36.4], [56, 40.6]]) gl(x, y, scarf[1]);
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
return film_director_hi;
},
function(){
const side_eye_hi = (() => {
  // じとっと横目　12fps・48コマ
  const size = 164, N = 48, Z = 2.21, OFF = 82 - 34 * Z, TAU = Math.PI * 2;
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

  const skin = ramp("8c4a32 a8603f d99066 f5bd8e ffdfba fff0de", 18), eyeW = ramp("8a8cac b4b9ce dde2ee ffffff", 12);
  const iris = ramp("101840 1d2a5c 2b4d9c 3d7fd6 6fbdf0 bdeeff", 14), hairR = ramp("2a120e 4a2418 73381f a05a2c cc8447"), shade = ramp("2a1244 3a1d55 5e2f86 8a4cb8 b87ae0 e6bcff", 16);
  const K = C("251728");
  function scene(f) {
    let k;
    if (f < 8) k = -1;
    else if (f < 24) k = -1 + 2 * sm((f - 8) / 16);
    else if (f < 36) k = 1;
    else k = 1 - 2 * sm((f - 36) / 12);
    const blink = f >= 29 && f < 32;
    // 下りる縦線の影
    [15, 21, 12, 24, 17, 22, 13].forEach((len, i) => {
      const x = 11 + i * 8, u = ((f + i * 5) % 24) / 24;
      const h = Math.max(3, len * Math.min(1, u * 1.8)), y0 = 4 + Math.max(0, u - 0.7) * 18;
      part(() => cap(x, y0 + 1, x, y0 + h, 0.6, 1.3, (nx, ny, nz, lx, ly, X, Y, t) => pick(shade, 0.14 + t * 0.66 - nx * 0.2, X, Y)), shade[1], 0.5);
    });
    for (const [cx, dir] of [[18, -1], [50, 1]]) {
      const cy = 43, ix = cx + k * 6;
      // まぶた周り
      part(() => ell(cx, cy, 15.4, 13.5, S(skin, soft, 0.04)));
      // 白目
      const lid = blink ? cy + 5 : cy;
      area(cx - 13, cy - 1, cx + 13, cy + 10, (lx, ly, X, Y) => {
        const u = (lx - cx) / 12.6, v = (ly - cy - 1) / 9;
        if (u * u + v * v > 1 || ly < cy) return 0;
        const rim = u * u + v * v > 0.82;
        // 虹彩と瞳
        const a = (lx - ix) / 5.2, b = (ly - cy - 3.5) / 5.6, d = a * a + b * b;
        if (d <= 1) {
          const c = (lx - ix) / 2.2, e = (ly - cy - 3.2) / 2.7;
          if (c * c + e * e <= 1) return K;
          if (d > 0.72) return pick(iris, 0.04 + soft(X, Y), X, Y);
          const ray = Math.sin(Math.atan2(b, a) * 22);
          return pick(iris, 0.16 + Math.max(0, b + 0.15) * 0.66 + (ray > 0.5 ? 0.1 : ray < -0.7 ? -0.08 : 0), X, Y);
        }
        return pick(eyeW, (ly < cy + 2.8 ? 0.28 : 0.9) - (rim ? 0.3 : 0) + soft(X, Y) * 0.4, X, Y);
      });
      if (!blink) {
        ell(ix - 2.1, cy + 2.6, 1.5, 1.3, WHITE); dot(ix + 2.4, cy + 6.4, iris[12], 3); dot(ix - 2.6, cy + 5.6, iris[9], 2);
      }
      // 上まぶた
      part(() => {
        area(cx - 14, cy - 11, cx + 14, lid, (lx, ly, X, Y) => {
          const u = (lx - cx) / 14, v = (ly - cy - 1) / 12;
          if (u * u + v * v > 1 || ly > lid) return 0;
          const fold = Math.abs(ly - (lid - 4.4 - (1 - u * u) * 1.4)) < 0.4;
          return pick(skin, 0.82 - (ly - cy + 11) * 0.028 - u * 0.1 + (ly > lid - 2 ? -0.1 : 0) + (fold ? -0.3 : 0) + soft(X, Y), X, Y);
        });
      }, false, 0.6);
      rect(cx - 13.4, lid - 0.1, 26.8, 1.8, K);
      ln(cx - 12, lid + 1.9, cx + 12, lid + 1.9, mix(K, skin[5], 0.4));
      for (let j = 0; j < 3; j++) path([[cx + dir * (10.4 + j * 1.2), lid + 0.6 + j * 0.3], [cx + dir * (13.4 + j), lid + 0.8 + j], [cx + dir * (14.4 + j * 0.8), lid + 0.4 + j * 2.2]], K, 2);
      ln(cx - 9, cy + 11.4, cx + 9, cy + 11.4, skin[5]);
      ln(cx - 6, cy + 13, cx + 6, cy + 13, skin[6]);
      for (let h = 0; h < 6; h++) ln(cx - 8 + h * 2.2 - k, cy + 11.9, cx - 8.8 + h * 2.2 - k, cy + 12.6, mix(skin[9], C("f57aa0"), 0.6));
      // 眉
      part(() => cap(cx - 12, cy - 14 - dir, cx + 12, cy - 14 + dir, 1.6, 1.6, (nx, ny, nz, lx, ly, X, Y) =>
        pick(hairR, 0.45 - ny * 0.3 + (vn((X + Y) * 0.7, Y * 0.3 - X * 0.2) - 0.5) * 0.7, X, Y)), hairR[0], 0.5);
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
return side_eye_hi;
}
]);
