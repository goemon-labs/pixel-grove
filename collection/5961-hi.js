window.pixelBatch("5961-hi",[
function(){
const leapfrog_hi = (() => {
  // ぴょんと馬跳び　12fps・48コマ
  const size = 164, N = 48, Z = 2.22, OFF = 82 - 34 * Z, TAU = Math.PI * 2;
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

  const skin = ramp("8c4a32 a8603f d99066 f5bd8e ffdfba fff0de", 16), K = C("251728");
  const red = ramp("4a0814 6e0f1e a3162a d02432 ec4a3c ff8a6a"), blue = ramp("14204a 1d2a5c 2b4d9c 3d7fd6 6fbdf0 bdeeff");
  const brown = ramp("2a120e 4a2418 73381f a05a2c cc8447"), green = ramp("17492f 2a7a3c 4aab45 8bd458 cdf589");
  const shoe1 = ramp("14101e 251728 4a4a68 77789a"), shoe2 = ramp("2a120e 4a4a68 77789a a9adc4"), soil = ramp("4a2418 73381f a05a2c cc8447");
  const dust = ramp("77789a a9adc4 d4d9e6");
  function scene(f) {
    const ff = (f + 10) % 48, half = ff < 24 ? 0 : 1, t = ff % 24;
    const A = { body: blue, hair: brown }, B = { body: red, hair: shoe1 };
    const colA = half ? B : A, colB = half ? A : B;
    let scroll = 0;
    if (t > 18) scroll = sm((t - 18) / 6) * 18;
    if (t > 23) scroll = 18;
    // 地面
    part(() => {
      rect(5, 61, 58, 1.6, (lx, ly, X, Y) => pick(green, 0.6 + (h2(X + Math.round(scroll * Z), Y) - 0.5) * 0.6, X, Y));
      rect(7, 62.6, 54, 1.6, (lx, ly, X, Y) => pick(soil, 0.45 + stone(X + Math.round(scroll * Z), Y), X, Y));
    });
    for (let k = 0; k < 6; k++) {
      const x = 8 + ((k * 11 - Math.round(scroll + half * 18) + 660) % 52);
      for (const [dx, h] of [[0, 1.6], [0.9, 3], [1.9, 2]]) ln(x + dx, 61, x + dx + (dx - 0.9) * 0.6, 61 - h, dx > 0.5 && dx < 1.5 ? green[4] : green[3]);
    }
    function head(x, y, hair, look) {
      part(() => ell(x, y, 8, 7.5, S(skin, soft, 0.1)));
      part(() => {
        area(x - 9, y - 9, x + 9, y + 2, (lx, ly, X, Y) => {
          const u = (lx - x) / 8.6, v = (ly - y + 1) / 8.4;
          if (u * u + v * v > 1) return 0;
          const fringe = y - 3 + Math.abs((((lx - x + 20) % 3.4) - 1.7)) * 0.9;
          if (!(ly < fringe || (lx - x) * look < -3)) return 0;
          return pick(hair, lt(u, v, Math.sqrt(1 - u * u - v * v)) * 0.9 - 0.06 + (Math.sin((lx - x) * 2.6 + (ly - y) * 0.8) > 0.6 ? 0.18 : 0), X, Y);
        });
        path([[x - look, y - 8.6], [x - look * 2.4, y - 10.4], [x - look * 4, y - 9.6]], hair[1], 3);
      });
      ell(x - look * 2.4, y + 0.6, 1.7, 2, skin[8]); dot(x - look * 2.4, y + 0.8, skin[4], 2);
      const ex = x + look * 3;
      for (const dx of [-1.2, 2.8]) { ell(ex + dx, y + 0.4, 1, 1.6, K); dot(ex + dx - 0.4, y - 0.4, WHITE, 2); }
      for (const dx of [-2.6, 4.4]) ell(ex + dx, y + 3.2, 1.2, 0.8, mix(skin[10], C("f43c6a"), 0.5));
      path([[ex - 0.2, y + 4], [ex + 0.9, y + 5], [ex + 2, y + 4]], red[1], 2);
    }
    // 前かがみの子
    function bent(x, c) {
      part(() => { cap(x - 7, 47, x - 9, 58, 3, 2.6, S(c.body, cloth, -0.16)); ell(x - 8, 59, 4, 2.4, S(shoe1, null, 0.1)); });
      part(() => { cap(x - 2, 47, x + 1, 58, 3, 2.6, S(c.body, cloth, -0.02)); ell(x + 2, 59, 4, 2.4, S(shoe2, null, 0.05)); });
      part(() => {
        cap(x - 6, 45, x + 5, 44, 6, 5.5, S(c.body, cloth, 0.02));
        ln(x - 7, 40, x + 4, 39, c.body[5], 2); ln(x - 6, 41.6, x + 3, 40.6, c.body[4]);
        rect(x - 10, 45, 5, 6, F(c.body, 0.1, 0.02, 0, cloth));
      });
      head(x + 10, 48, c.hair, 1);
      part(() => { cap(x + 3, 46, x + 1, 54, 2.4, 2, S(skin, null, 0.06)); ell(x + 1, 54, 2.4, 2.4, S(skin, null, 0.1)); });
    }
    // 跳ぶ子
    function jumper(x, y, c, pose) {
      x = Math.round(x * Z) / Z; y = Math.round(y * Z) / Z;
      for (const d of [-1, 1]) {
        part(() => {
          if (pose === 1) {
            cap(x + d * 3, y + 8, x + d * 13, y + 4, 3.2, 2.6, S(c.body, cloth, -0.04));
            cap(x + d * 13, y + 4, x + d * 17, y + 2, 2.2, 2.2, S(skin, null, 0.05));
            ell(x + d * 18, y + 1, 2.8, 3.2, S(shoe1, null, 0.08));
          } else {
            cap(x + d * 3, y + 8, x + d * 6, y + 12, 3, 2.8, S(c.body, cloth, -0.04));
            cap(x + d * 6, y + 12, x + d * 4, y + 16, 2.2, 2.2, S(skin, null, 0.05));
            ell(x + d * 4, y + 17, 3.6, 2.4, S(shoe1, null, 0.08));
          }
        });
      }
      part(() => {
        ell(x, y + 3, 6, 7, S(c.body, cloth, 0.08));
        rect(x - 5, y + 6, 11, 4, F(c.body, 0.18, 0, 0, cloth));
        ln(x - 4.6, y + 6, x + 5.4, y + 6, c.body[5]);
      });
      head(x + 1, y - 7, c.hair, 1);
      for (const d of [-1, 1]) {
        part(() => {
          const ex = pose === 1 ? x + d * 6 : x + d * 9, ey = pose === 1 ? y + 12 : y + 4;
          cap(x + d * 5, y + 1, ex, ey, 2.2, 1.8, S(skin, null, 0.06));
          cap(x + d * 5, y + 1, x + d * 5 + (ex - x - d * 5) * 0.35, y + 1 + (ey - y - 1) * 0.35, 2.6, 2.4, S(c.body, cloth, 0.06));
          ell(ex, ey, 2.2, 2.2, S(skin, null, 0.1));
        });
      }
    }
    const bx = 34 - scroll;
    let jx, jy, pose;
    if (t < 4) { jx = 16; jy = 43 + (t > 1 ? 2 : 0); pose = 0; }
    else if (t < 18) {
      const u = (t - 3) / 15;
      jx = 16 + 36 * u;
      jy = 43 - Math.sin(u * Math.PI) * 24;
      pose = u > 0.15 && u < 0.85 ? 1 : 0;
    } else { jx = 52 - scroll; jy = 43 + (t < 21 ? 2 : 0); pose = 0; }
    bent(bx, colA);
    if (t < 21) jumper(jx, jy, colB, pose);
    else bent(jx, colB);
    if (t >= 18 && t < 21) for (const d of [-1, 1]) {
      for (const [dx, dy, r] of [[11, 59, 1.6], [13.6, 57, 1.1], [10, 55.4, 0.8]]) {
        const x = jx + d * (dx + (t - 18) * 0.8);
        ell(x, dy, r, r, dust[2 + d]);
      }
    }
    if (t >= 6 && t < 12) for (const [dx, dy] of [[-15, 10], [-13, 14], [-17, 6]]) ln(jx + dx - 2, jy + dy + 2, jx + dx, jy + dy, dust[1], 2);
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
return leapfrog_hi;
},
function(){
const speech_lectern_hi = (() => {
  // 表彰式の演台　12fps・48コマ
  const size = 164, N = 48, Z = 2.28, OFF = 82 - 34 * Z, TAU = Math.PI * 2;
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

  const woodR = ramp("2a120e 4a2418 73381f a05a2c cc8447 eab676 f8d4a0 fff0de", 20), gold = ramp("5a3408 8a5412 cf8d1e ffcb3d fff09a ffffff", 16);
  const steel = ramp("14101e 251728 4a4a68 77789a a9adc4 ffffff", 14), leaf = ramp("17492f 2a7a3c 4aab45 8bd458 cdf589");
  const vase = ramp("14204a 2b4d9c 3d7fd6 6fbdf0 eefaff"), rose = ramp("6e0f1e a3162a d02432 ec4a3c ff8a6a"), pinkR = ramp("8a2050 c23d70 f57aa0 ffc0d0 fff0f4"), cream = ramp("a88a74 ecd2b8 fff0de ffffff");
  const grain = (X, Y) => { const s = Math.sin(X * 0.55 + vn(X * 0.1, Y * 0.035) * 10); return (s > 0.7 ? -0.11 : s < -0.86 ? 0.07 : 0) + (vn(X * 0.7, Y * 0.12) - 0.5) * 0.09; };
  const podium = cache(() => {
    part(() => {
      rect(13, 56, 44, 4, (lx, ly, X, Y) => pick(woodR, (ly < 57 ? 0.66 : 0.46) - (lx - 34) * 0.005 + wood(X, Y), X, Y));
      rect(10, 60, 50, 4, (lx, ly, X, Y) => pick(woodR, (ly < 61 ? 0.5 : 0.3) - (lx - 34) * 0.005 + wood(X, Y), X, Y));
    });
    part(() => {
      poly([[16, 32], [54, 32], [50, 56], [20, 56]], (lx, ly, X, Y) =>
        pick(woodR, (lx < 22 ? 0.6 : lx > 47.5 ? 0.24 : 0.42) - (ly < 35 ? 0.12 : 0) + grain(X, Y), X, Y));
      path([[23, 36], [47, 36], [45, 52], [25, 52], [23, 36]], woodR[2], 2);
      ln(25.4, 51.2, 44.6, 51.2, woodR[13]); ln(46, 37, 44.4, 51, woodR[12]); ln(22, 36, 24, 52, woodR[13]);
    });
    // 金の飾り
    part(() => {
      for (let k = 0; k < 7; k++) {
        const a = Math.PI * 0.15 + k * Math.PI * 0.117;
        for (const d of [-1, 1]) ell(35 + d * Math.sin(a) * 9.5, 44 + Math.cos(a) * 8, 2.2, 1.2, S(gold, metal, -0.02), -d * a);
      }
    });
    part(() => { ell(35, 44, 6.4, 6.4, S(gold, metal, 0.02)); ell(35, 44, 5, 5, S(gold, metal, -0.2)); });
    const star = [];
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 2 : 4.8; star.push([35 + Math.cos(a) * r, 44.3 + Math.sin(a) * r]); }
    part(() => poly(star, (lx, ly, X, Y) => pick(gold, 0.82 - (lx - 35) * 0.05 - (ly - 44) * 0.04, X, Y)), gold[1]);
    // 天板
    part(() => {
      poly([[13, 25], [57, 25], [60, 33], [10, 33]], (lx, ly, X, Y) => pick(woodR, (ly < 26.2 ? 0.86 : ly < 31 ? 0.66 : 0.42) - (lx - 34) * 0.004 + wood(X, Y), X, Y));
      rect(10, 31, 50.5, 2, F(gold, 0.66, 0.006, 0.1, metal)); ln(10.4, 33.2, 60, 33.2, woodR[1], 2);
    });
    // マイク
    part(() => {
      rect(39, 23, 8, 4, F(steel, 0.42, 0.04, 0.06, metal));
      tube([[43, 24], [43, 16], [39, 11], [33, 10]], 0.8, 0.8, S(steel, null, 0.05));
    });
    part(() => {
      ell(30, 10, 4.5, 3.8, (nx, ny, nz, lx, ly, X, Y) => pick(steel, lt(nx, ny, nz) * 0.75 + (((X + Y) % 3 === 0 || (X - Y + 99) % 3 === 0) ? -0.22 : 0.1), X, Y));
      rect(33.8, 7.8, 2, 4.8, F(gold, 0.7, 0.1, 0.1));
    });
    dot(28.6, 8.4, WHITE, 3);
  });
  function scene(f) {
    const ph = f * TAU / N;
    use(podium);
    // 花
    part(() => {
      for (const [x, y, dx, dy] of [[17, 22, -10, -5], [18, 19, -7, -11], [20, 20, 1, -12], [21, 22, 9, -7]]) {
        const ex = x + dx * 0.9, ey = y + dy * 0.9;
        cap(x, y, ex, ey, 2.4, 0.5, (nx, ny, nz, lx, ly, X, Y, t, s) => pick(leaf, 0.55 - s * 0.26 + (Math.abs(s) < 0.2 ? 0.25 : 0) + soft(X, Y), X, Y));
      }
    });
    function flower(x, y, R, core) {
      x += Math.sin(ph * 2 + y) * 0.6;
      part(() => {
        for (let k = 0; k < 6; k++) {
          const a = k * TAU / 6 - Math.PI / 2;
          ell(x + Math.cos(a) * 2.8, y + Math.sin(a) * 2.8, 2.6, 2, (nx, ny, nz, lx, ly, X, Y) =>
            pick(R, lt(nx, ny, nz) * 0.6 + Math.hypot(lx - x, ly - y) * 0.11, X, Y), a);
        }
        ell(x, y, 1.8, 1.8, (nx, ny, nz, lx, ly, X, Y) => pick(core, lt(nx, ny, nz) + (h2(X, Y) - 0.5) * 0.4, X, Y));
      }, R[1], 0.6);
    }
    flower(14, 18, rose, gold); flower(22, 14, cream, gold); flower(24, 21, pinkR, gold); flower(17, 24, pinkR, gold);
    part(() => {
      poly([[12, 24], [27, 24], [25, 29.4], [14, 29.4]], (lx, ly, X, Y) => pick(vase, 0.62 - (lx - 19) * 0.04 - (ly - 24) * 0.04 + metal(X, Y), X, Y));
      rect(12, 23.6, 15, 1.4, vase[3]);
    });
    ln(14.6, 25.4, 15.6, 28, WHITE, 2);
    // 照明の光
    for (let k = 0; k < 44; k++) {
      const u = ((k * 3 + f) % 44) / 44;
      for (const [x, y] of [[57 - u * 30, 2 + u * 4], [63 - u * 7, 2 + u * 21]]) {
        if (!has(x, y) && k % 2 === 0) gl(x, y, u < 0.5 ? gold[9] : gold[12], 2);
      }
    }
    part(() => {
      poly([[53, 1.5], [61.6, 1], [65, 7], [58, 10]], (lx, ly, X, Y) => pick(steel, (lx + ly < 64 ? 0.58 : 0.34) + metal(X, Y), X, Y));
      ln(54, 2.4, 61, 2, steel[11]);
    });
    part(() => poly([[55, 7], [60, 4], [64, 9], [59, 11]], (lx, ly, X, Y) => pick(gold, (Math.sin(ph * 4) > 0 ? 0.95 : 0.72) - Math.hypot(lx - 59.5, ly - 7.6) * 0.04, X, Y)), gold[1], 0);
    for (let k = 0; k < 9; k++) {
      const x = 36 + (k * 7) % 25, y = 4 + (k * 11 + f) % 19;
      if (!has(x, y) && (k + (f >> 2)) % 3 === 0) { gl(x, y, gold[10], 2); dot(x, y, gold[12]); }
    }
    // 天板の照り返しとマイクの輝き
    const s = 4 + (f * 2) % 100;
    area(10, 25, 60, 31, (lx, ly, X, Y) => {
      const d = lx - ly * 0.5 - s, i = Y * size + X;
      if (d > -14 && d < -9 && screen.d[i]) screen.d[i] = mix(screen.d[i], WHITE, d > -13 && d < -10 ? 0.42 : 0.2);
      return 0;
    });
    const u = f % 24;
    if (u < 10) spark(27, 7, u < 2 || u > 7 ? 2 : u < 4 || u > 5 ? 3 : 4, gold[9]);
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
return speech_lectern_hi;
},
function(){
const frozen_daiquiri_hi = (() => {
  // 凍らせダイキリ　12fps・48コマ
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

  const glass = ramp("3d7fd6 6fbdf0 9fdcfa bdeeff dcf6ff ffffff", 16), ice = ramp("43a898 7fd0c0 a2ecd8 c8f6e6 dcf8ee eefff8 ffffff", 20);
  const lime = ramp("17492f 2a7a3c 4aab45 8bd458 cdf589 eefcb0", 16), pulp = ramp("6f9a1c aebf2c cde850 e2ec62 f6ffb0"), straw = ramp("6e0f1e a3162a d02432 ec4a3c ff8a6a"), white = ramp("8a8cac d4d9e6 ffffff");
  const noise = new Float32Array(size * size);
  for (let Y = 0; Y < size; Y++) for (let X = 0; X < size; X++) noise[Y * size + X] = (h2(X, Y) > 0.86 ? 0.16 : h2(X, Y) < 0.12 ? -0.16 : 0) + (vn(X * 0.22, Y * 0.22) - 0.5) * 0.28;
  const grain = (X, Y) => noise[Y * size + X];
  const stemL = cache(() => {
    // 脚と台座
    part(() => {
      ell(33, 60, 15, 4.2, (nx, ny, nz, lx, ly, X, Y, d) => pick(glass, 0.52 - nx * 0.3 - ny * 0.2 + (d > 0.7 && ny > 0.2 ? 0.3 : 0) + metal(X, Y), X, Y));
    });
    part(() => rect(30, 43, 6.6, 16, (lx, ly, X, Y) => {
      const u = (lx - 30) / 6.6;
      return pick(glass, u < 0.18 ? 0.55 : u < 0.36 ? 1 : u < 0.62 ? 0.62 : u < 0.8 ? 0.2 : 0.42, X, Y);
    }));
    ell(33.3, 59, 6, 1.6, glass[11]); ln(21, 61, 27, 63, WHITE);
  });
  const backL = cache(() => {
    // ストロー
    part(() => cap(20, 5, 28, 24, 2, 2, (nx, ny, nz, lx, ly, X, Y) => {
      const stripe = (((ly + lx * 0.5) % 6) + 6) % 6 < 3;
      return pick(stripe ? straw : white, lt(nx, ny, nz) + 0.06, X, Y);
    }));
    // グラス
    part(() => {
      area(8, 31, 58, 47, (lx, ly, X, Y) => {
        const u = (lx - 33) / 25, v = (ly - 31) / 16;
        if (u * u + v * v > 1 || v < 0) return 0;
        let s = 0.7 - u * 0.14 - v * 0.2 + (u < -0.62 ? 0.2 : 0) - (u > 0.66 ? 0.22 : 0) - (v > 0.7 ? 0.12 : 0);
        if (v < 0.66 && Math.abs(u) < 0.82) return pick(ice, s - 0.12 + grain(X, Y) * 0.6, X, Y);
        return pick(glass, s, X, Y);
      });
    });
  });
  const rimL = cache(() => {
    // 縁
    for (let x = 9; x <= 57; x += 0.4) {
      const u = (x - 33) / 25, y = 31 + Math.sqrt(Math.max(0, 1 - u * u)) * 4;
      dot(x, y + 0.2, x < 20 ? WHITE : x < 44 ? glass[11] : glass[8], 3); dot(x, y + 1.6, glass[2], 2);
    }
    path([[11.6, 37], [14, 40.6], [17.4, 43.4]], WHITE, 3); ln(15, 37.4, 16.4, 39, WHITE, 2); dot(20, 45, WHITE, 3);
    ln(52.6, 37.6, 49, 42, glass[10], 2);
  });
  const limeL = cache(() => {
    // ライム輪
    part(() => {
      ell(52, 27, 11, 11, S(lime, stone, -0.12));
      ell(52, 27, 9, 9, pulp[4]);
      ell(52, 27, 7.8, 7.8, (nx, ny, nz, lx, ly, X, Y, d) => {
        const a = Math.atan2(ny, nx) - 0.3, k = ((a / (Math.PI / 4)) % 1 + 1) % 1;
        if (k < 0.1 || k > 0.9 || d < 0.04) return pulp[4];
        return pick(lime, 0.66 + Math.sin(a * 60 + d * 14) * 0.1 - (nx + ny) * 0.12 + (h2(X, Y) > 0.9 ? 0.2 : 0), X, Y);
      });
    });
    ell(52, 27, 1.4, 1.4, pulp[4]);
  });
  function scene(f) {
    const ph = f * TAU / N, slump = Math.pow(Math.max(0, Math.sin(ph - 0.6)), 2);
    use(stemL);
    use(backL);
    // 氷の山
    const top = 12 + slump * 6, wide = slump * 2;
    part(() => {
      const mound = (x, y, rx, ry, b) => ell(x, y, rx, ry, (nx, ny, nz, lx, ly, X, Y) => pick(ice, lt(nx, ny, nz) * 0.82 + b + grain(X, Y) * 0.55, X, Y));
      mound(33, 31, 23 + wide, 6, 0);
      mound(25, 27, 12 + wide, 8 - slump * 2, 0.05);
      mound(42, 27, 12 + wide, 8 - slump * 2, -0.02);
      mound(32, top + 11, 13 + wide, 11 - slump * 3, 0.1);
      mound(34 - slump * 2, top + 5, 7 + wide, 6 - slump, 0.18);
    }, ice[0], 0.6);
    for (let k = 0; k < 60; k++) {
      const x = 14 + (k * 17) % 39, y = top + 3 + (k * 11.3) % (31 - top);
      if (has(x, y)) dot(x, y, k % 3 ? WHITE : ice[2], k % 5 === 0 ? 2 : 1);
    }
    use(rimL);
    // とろり
    const drip = slump * 11;
    if (drip > 1) {
      part(() => {
        cap(14, 33, 13, 33 + drip, 2.6, 1.8, S(ice, grain, 0.08));
        ell(13, 34 + drip, 2.8, 3, S(ice, null, 0.08));
      }, ice[0]);
      dot(12, 33 + drip, WHITE, 3);
    }
    use(limeL);
    // 霜のきらめき
    for (const [x, y, lag] of [[22, 22, 0], [40, 19, 16], [46, 43, 32], [18, 40, 8]]) {
      const u = (f + lag) % 48;
      if (u < 10) spark(x, y, u < 3 || u > 6 ? 2 : 3, x === 46 ? glass[8] : glass[2]);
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
return frozen_daiquiri_hi;
},
function(){
const squeeze_acrobat_hi = (() => {
  // 握ると回る体操人形　12fps・48コマ
  const size = 164, N = 48, Z = 2.28, OFF = 82 - 34 * Z, TAU = Math.PI * 2;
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

  const woodR = ramp("4a2418 73381f a05a2c cc8447 eab676 f8d4a0 fff0de", 18), red = ramp("4a0814 6e0f1e a3162a d02432 ec4a3c ff8a6a"), blue = ramp("14204a 1d2a5c 2b4d9c 3d7fd6 6fbdf0 bdeeff");
  const face = ramp("a05a2c cc8447 eab676 ffdfba fff0de ffffff", 14), hair = ramp("2a120e 4a2418 73381f a05a2c"), gold = ramp("8a5412 cf8d1e ffcb3d fff09a"), string = ramp("4a4a68 77789a d4d9e6"), K = C("251728");
  const grainV = (X, Y) => woodV(X, Y) * 0.8;
  function scene(f) {
    let squeeze = 0, ang;
    if (f < 6) { squeeze = f / 6; ang = 0; }
    else if (f < 30) { squeeze = 1; ang = sm((f - 6) / 24) * TAU; }
    else {
      squeeze = f < 36 ? 1 - (f - 30) / 6 : 0;
      const u = f - 30;
      ang = 0.55 * Math.sin(u * Math.PI / 6) * (1 - u / 18);
    }
    const d = squeeze * 4;
    const topL = 12 - d, topR = 56 + d, botL = 9 + d, botR = 59 - d;
    const xl = y => botL + (topL - botL) * (64 - y) / 56, xr = y => botR + (topR - botR) * (64 - y) / 56;
    const py = 30;
    // 横棒
    part(() => cap(xl(57), 57, xr(57), 57, 2.2, 2.2, S(woodR, wood, 0)));
    // ねじれ糸
    const lx = xl(py), rx = xr(py);
    for (let x = lx; x <= rx; x += 0.3) {
      const near = Math.abs(x - 34) < 9;
      const o = near ? Math.sin((x - 34) * 0.9 + f * (f >= 6 && f < 30 ? 1 : 0)) * 1.6 : 0;
      dot(x, py + o, string[0], 2); dot(x, py - o, ((x * 1.4) | 0) & 1 ? string[2] : string[1], 2);
    }
    // 棒
    for (const [a, b] of [[topL, botL], [topR, botR]]) {
      part(() => cap(a, 8, b, 63, 2.5, 2.5, S(woodR, grainV, 0.02)));
      part(() => ell(a, 8, 3.4, 3.4, S(red, null, 0.08)));
      dot(a - 1.2, 6.8, WHITE, 3);
      ell(a + (b - a) * (py - 8) / 55, py, 1.2, 1.2, K);
    }
    // 木の人形（手を支点に回る）
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const P = (u, v) => [34 + (u * cs - v * sn) * 0.88, py + (u * sn + v * cs) * 0.88];
    const limb = (a, b, r, R, tx, bias) => { const p = P(a[0], a[1]), q = P(b[0], b[1]); cap(p[0], p[1], q[0], q[1], r, r, S(R, tx, bias || 0)); };
    const ball = (u, v, rx, ry, R, tx, bias) => { const p = P(u, v); ell(p[0], p[1], rx, ry, S(R, tx, bias || 0), ry === rx ? 0 : ang); };
    const joint = (u, v) => { const p = P(u, v); ell(p[0], p[1], 0.8, 0.8, woodR[3]); dot(p[0] - 0.3, p[1] - 0.3, woodR[14]); };
    const flop = f >= 6 && f < 30 ? Math.sin((f - 6) * Math.PI / 12) * 4 : Math.sin(ang) * -4;
    for (const s of [-1, 1]) {
      part(() => limb([s * 3, 16], [s * 6 + flop * 0.5, 22], 2.4, blue, cloth, 0.04));
      part(() => {
        limb([s * 6 + flop * 0.5, 22], [s * 6 + flop, 27], 1.9, woodR, wood, 0.08);
        ball(s * 6 + flop, 28, 2.7, 2.7, red, null, 0);
      });
      joint(s * 6 + flop * 0.5, 22);
    }
    part(() => {
      limb([0, 11], [0, 16], 5, red, cloth, 0.04);
      limb([-2, 10], [-2, 14], 1.4, red, cloth, 0.22);
      ball(0, 16, 5, 3.6, blue, cloth, 0);
    });
    for (const v of [10.6, 13.2]) { const p = P(1.4, v); ell(p[0], p[1], 1, 1, gold[2]); dot(p[0] - 0.4, p[1] - 0.4, gold[3], 2); }
    part(() => {
      ball(0, 4.5, 6.5, 6.5, face, wood, 0.02);
      ball(0, 0.5, 5.2, 2.8, hair, fur, 0.05);
    });
    for (const s of [-1, 1]) {
      const e = P(s * 2.4, 4.6); ell(e[0], e[1], 1, 1.1, K); dot(e[0] - 0.4, e[1] - 0.4, WHITE);
      const c = P(s * 4, 7); ell(c[0], c[1], 1.1, 0.8, mix(face[9], C("f43c6a"), 0.55));
    }
    path([P(-1.6, 7.6), P(0, 8.8), P(1.6, 7.6)], red[1], 2);
    for (const s of [-1, 1]) {
      part(() => limb([s * 4, 10], [s * 7, 4], 1.9, red, cloth, 0.08));
      part(() => { limb([s * 7, 4], [s * 6, 0], 1.7, woodR, wood, 0.08); ball(s * 6, 0, 2.4, 2.4, woodR, null, 0.1); });
      joint(s * 7, 4);
    }
    if (f >= 12 && f < 27) {
      for (let k = 3; k < 23; k++) {
        const a = ang + Math.PI / 2 - k * 0.07;
        gl(34 + Math.cos(a) * 24, py + Math.sin(a) * 24, k < 12 ? gold[1] : gold[2], k < 14 ? 2 : 1);
      }
    }
    // 握る力の印
    if (squeeze >= 0.99 && f < 30 && f % 6 < 4) {
      for (const [x, s] of [[botL, -1], [botR, 1]]) {
        ln(x + s * 4, 52, x + s * 6, 50, gold[1], 3); ln(x + s * 4, 61, x + s * 6, 63, gold[1], 3); ln(x + s * 4, 56, x + s * 6.6, 56, gold[1], 3);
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
return squeeze_acrobat_hi;
},
function(){
const dog_agility_hi = (() => {
  // 犬の障害くぐり競技　12fps・48コマ
  const size = 164, N = 48, Z = 2.11, OFF = 82 - 34 * Z, TAU = Math.PI * 2;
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

  const black = ramp("0e0a14 1c1626 2e2a40 4a4a68 6c6a8c a9adc4", 16), white = ramp("8a8cac b4b9ce dde2ee ffffff", 12), K = C("251728");
  const red = ramp("4a0814 6e0f1e a3162a d02432 ec4a3c ff8a6a"), blue = ramp("14204a 1d2a5c 2b4d9c 3d7fd6 6fbdf0 bdeeff"), green = ramp("17492f 2a7a3c 4aab45 8bd458 cdf589");
  const steel = ramp("4a4a68 77789a a9adc4 d4d9e6 ffffff"), gold = ramp("8a5412 cf8d1e ffcb3d fff09a"), pink = ramp("c23d70 f57aa0 ffc0d0"), dust = ramp("77789a a9adc4 d4d9e6");
  function post1(x, top) {
    part(() => {
      rect(x, top, 3, 60 - top, (lx, ly, X, Y) => pick(steel, 0.95 - (lx - x) * 0.25 + (((ly - top) % 8) < 0.7 ? -0.3 : 0), X, Y));
      rect(x - 3, 59, 9, 3, F(steel, 0.4, 0.04, 0.05, metal));
      ell(x + 1.5, top, 2.2, 2.2, S(gold, metal, 0.05));
    });
  }
  const backdrop = cache(() => {
    part(() => {
      rect(3, 59, 62, 3, (lx, ly, X, Y) => pick(green, (ly < 60 ? 0.78 : 0.52) + (h2(X, Y) - 0.5) * 0.5, X, Y));
      rect(5, 62, 58, 1.8, (lx, ly, X, Y) => pick(green, 0.2 + (h2(X, Y) - 0.5) * 0.3, X, Y));
    });
    for (let x = 6; x < 62; x += 3.5) ln(x, 59.4, x + (((x * 2) | 0) % 3 - 1) * 0.8, 57.4 + (((x * 3) | 0) % 2), green[((x | 0) % 2) ? 3 : 2]);
    post1(40, 42);
    // トンネル
    part(() => {
      area(2, 36, 20, 59, (lx, ly, X, Y) => {
        const lift = ly < 41 ? (41 - ly) : ly > 56 ? (ly - 56) : 0;
        if (lx < 2 + lift) return 0;
        const q = (lx + lift * 0.5) / 5, R = (Math.floor(q) & 1) ? blue : red, u = q - Math.floor(q);
        const v = (ly - 36) / 23;
        const light = 0.66 - Math.abs(v - 0.22) * 0.7 + Math.sin(u * Math.PI) * 0.22 + cloth(X, Y);
        if (u < 0.09) return pick(R, 0.04, X, Y);
        return pick(R, light, X, Y);
      });
    });
    part(() => {
      ell(20, 47.5, 6, 11.5, S(steel, metal, 0.1)); ell(20, 47.5, 4.6, 10.2, black[3]);
      ell(21, 48, 3.2, 8.8, (nx, ny, nz, lx, ly, X, Y) => pick(black, 0.16 - nx * 0.16, X, Y));
    });
  });
  function hurdle() {
    post1(52, 45);
    part(() => cap(41, 45, 53, 47, 1.7, 1.7, (nx, ny, nz, lx, ly, X, Y) => pick((lx % 6 < 3) ? red : white, lt(nx, ny, nz) + 0.05, X, Y)));
  }
  function scene(frame) {
    const f = (frame + 14) % 48, ph = f * TAU / N;
    use(backdrop);
    // 犬
    function dog(x, y, dir, tilt, legs, hideLeft) {
      x = Math.round(x * Z) / Z; y = Math.round(y * Z) / Z;
      const co = Math.cos(tilt), si = Math.sin(tilt);
      const P = (u, v) => [x + dir * (u * co - v * si), y + u * si + v * co];
      // トンネルから出る途中は口より左を描かない
      const cut = fn => hideLeft === undefined ? fn : (nx, ny, nz, lx, ly, X, Y, t, s) => (lx < hideLeft ? 0 : fn(nx, ny, nz, lx, ly, X, Y, t, s));
      const cutF = fn => hideLeft === undefined ? fn : (lx, ly, X, Y) => (lx < hideLeft ? 0 : fn(lx, ly, X, Y));
      const sg = (a, b, r0, r1, R, bias, tx) => { const p = P(a[0], a[1]), q = P(b[0], b[1]); cap(p[0], p[1], q[0], q[1], r0, r1, cut(S(R, tx || fur, bias || 0))); };
      const el = (u, v, rx, ry, R, bias, tx) => { const p = P(u, v); ell(p[0], p[1], rx, ry, cut(S(R, tx || fur, bias || 0))); };
      const flap = Math.sin(ph * 6);
      const L = legs === 0 ? [[[7, 2], [13, 6], [17, 5]], [[-7, 2], [-13, 6], [-17, 8]]] :
        legs === 1 ? [[[7, 2], [9, 7], [9, 11]], [[-7, 2], [-9, 7], [-8, 11]]] :
          [[[7, 2], [12, 6], [10, 10]], [[-7, 2], [-4, 7], [-9, 10]]];
      for (const [a, b, c] of L) part(() => { sg([a[0] - 3, a[1]], [b[0] - 3, b[1] - 1], 2.4, 2, black, -0.2); sg([b[0] - 3, b[1] - 1], [c[0] - 3, c[1] - 1], 1.8, 1.8, black, -0.08); });
      // 尾
      part(() => { sg([-9, -2], [-15, -7 + flap * 2], 3, 2.6, black, -0.04); sg([-15, -7 + flap * 2], [-18, -11 - flap * 2], 2.6, 1.4, white, 0.05); });
      part(() => { el(0, 0, 11, 7, black, -0.04); el(6, 2, 5.5, 5.5, white, 0.05); });
      for (const [a, b, c] of L) part(() => { sg(a, b, 2.6, 2.2, black, 0); sg(b, c, 1.9, 1.9, white, 0.04); el(c[0] + 1, c[1], 2.4, 1.8, white, 0); });
      part(() => el(10, -6, 7, 6.5, black, 0));
      part(() => { el(15, -3.5, 5, 3.3, white, 0.1, soft); el(11.5, -2.5, 3.5, 3, white, 0.08); sg([11, -11], [13, -5], 1, 1.4, white, 0.1); });
      part(() => el(19.3, -4.5, 1.6, 1.5, black, -0.1, soft));
      const nose = P(18.8, -5.2); if (hideLeft === undefined || nose[0] >= hideLeft) dot(nose[0], nose[1], black[13], 2);
      const e = P(12.5, -6.6);
      if (hideLeft === undefined || e[0] >= hideLeft) { ell(e[0], e[1], 1.2, 1.4, K); dot(e[0] - 0.2, e[1] - 0.8, WHITE, 2); ell(e[0], e[1] - 2.4, 1, 0.6, C("cc8447")); }
      const t = P(15, -0.6); if (hideLeft === undefined || t[0] >= hideLeft) ell(t[0], t[1] + 0.6, 1.2, 1.8, pink[1]);
      part(() => {
        poly([P(5, -10), P(10, -12), P(1 - flap, -15 + flap * 2)], cutF(F(black, 0.35, 0, 0, fur)));
        poly([P(6, -10.5), P(3 - flap, -13 + flap * 1.5), P(8, -11)], cutF(F(black, 0.62, 0, 0, fur)));
      });
      part(() => sg([7, -3], [9, 2], 1.6, 1.6, red, 0.05, cloth));
      const tag = P(9.6, 2.4); if (hideLeft === undefined || tag[0] >= hideLeft) { ell(tag[0], tag[1], 1, 1, gold[2]); dot(tag[0] - 0.3, tag[1] - 0.4, gold[3]); }
    }
    if (f < 30) {
      const u = f / 30, x = 17 + 33 * u, y = 46 - Math.sin(u * Math.PI) * 23 + u * 2;
      const tilt = -0.45 * Math.cos(u * Math.PI);
      hurdle();
      dog(x, y, 1, tilt, u < 0.8 ? 0 : 1, u < 0.3 ? 21 : undefined);
    } else {
      hurdle();
      if (f < 36) {
        dog(48, 48 + (f < 33 ? 1 : 0), 1, 0, 1);
        if (f < 34) for (const s of [-1, 1]) for (const [dx, dy, r] of [[14, 57.6, 1.4], [16, 55.6, 0.9]]) ell(48 + s * dx, dy, r, r, dust[2]);
      } else {
        const u = (f - 36) / 12, x = 46 - 34 * u, y = 48 - Math.abs(Math.sin(u * Math.PI * 2)) * 4;
        dog(x, y, -1, 0, ((f >> 1) & 1) ? 2 : 1, x < 34 ? 20 : undefined);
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
return dog_agility_hi;
},
function(){
const khinkali_hi = (() => {
  // つまんで食べるヒンカリ　12fps・48コマ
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

  const dough = ramp("7a5446 a88a74 c9a98f ecd2b8 f8e8d4 fff6e8 ffffff", 22), plate = ramp("4a5a8c 77789a a9adc4 d4d9e6 eef2fa ffffff", 16), rimB = ramp("14204a 2b4d9c 3d7fd6 6fbdf0");
  const skin = ramp("8c4a32 a8603f d99066 f5bd8e ffdfba", 16), steam = ramp("77789a a9adc4 d4d9e6 ffffff"), pepper = C("4a3a38");
  const dish = cache(() => {
    part(() => {
      ell(34, 58, 31, 7, (nx, ny, nz, lx, ly, X, Y, d) => pick(plate, 0.66 - (nx + ny) * 0.16 + (d > 0.86 ? 0.24 : 0), X, Y));
      ell(34, 57, 26, 4.5, (nx, ny, nz, lx, ly, X, Y, d) => pick(plate, 0.8 + ny * 0.18 + (d > 0.82 ? -0.22 : 0) + nx * 0.06, X, Y));
    });
    for (let k = 0; k < 26; k++) {
      const a = k * TAU / 26, x = 34 + Math.cos(a) * 28.5, y = 58 + Math.sin(a) * 5.8;
      if (Math.sin(a) > -0.3) ell(x, y, 1.1, 0.6, rimB[k % 2 ? 2 : 1]);
    }
  });
  function scene(f) {
    const t = f % 48;
    let st = 0, pinch = 0;
    if (t >= 6 && t < 14) pinch = (t - 6) / 8;
    else if (t >= 14 && t < 26) { pinch = 1; st = Math.min(1, (t - 14) / 6); }
    else if (t >= 26 && t < 30) pinch = 1 - (t - 26) / 4;
    if (t >= 26) st = Math.cos((t - 26) * 0.7) * Math.exp(-(t - 26) / 7);
    const lift = Math.round(st * 4 * Z) / Z, bw = 27 - st * 3, top = 26 - lift;
    use(dish);
    // 袋の胴
    part(() => {
      area(3, top, 65, 61, (lx, ly, X, Y) => {
        const v = (ly - top) / (59 - top);
        if (v > 1.02) return 0;
        const w = v < 0.68 ? 6 + (bw - 6) * Math.pow(Math.sin(v / 0.68 * Math.PI / 2), 1.35) : bw * Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.68) / 0.34, 2)));
        const u = (lx - 34) / w;
        if (Math.abs(u) > 1) return 0;
        const l = -0.4 * u - 0.6 * (v - 0.55) + 0.55 * Math.sqrt(1 - u * u);
        // 上へ集まるひだの陰影
        const a = Math.atan2(lx - 34, ly - top + 5);
        const fold = v < 0.62 ? Math.sin(a * 11.5) * (0.62 - v) * 0.36 : 0;
        return pick(dough, l * 0.74 + 0.28 + fold + (vn(X * 0.1, Y * 0.1) - 0.5) * 0.09, X, Y);
      });
    });
    // ひだ
    for (let k = -3; k <= 3; k++) {
      const ex = 34 + k * (bw / 3.6), ey = top + 20 - Math.abs(k) * 0.6, mx = 34 + k * (bw / 7), my = top + 9;
      path([[34 + k * 1.5, top + 1], [mx, my], [ex, ey]], dough[5], 2);
      path([[34 + k * 1.5 - 0.9, top + 1], [mx - 0.9, my], [ex - 0.9, ey - 0.8]], dough[20], 1);
    }
    ell(20, 43, 1.6, 4.4, dough[20], 0.4); ell(18.6, 50, 0.9, 1.2, dough[21]);
    for (const [x, y] of [[18, 49], [23, 53], [46, 47], [51, 51], [40, 54], [31, 50], [27, 45], [49, 42]]) { dot(x, y, pepper, 2); dot(x + 1.2, y - 0.8, dough[9]); }
    // ねじった持ち手
    part(() => {
      ell(34, top, 8, 3.4, S(dough, soft, 0.04));
      rect(30, top - 9, 9, 9, (lx, ly, X, Y) => {
        const tw = Math.sin((lx * 1.2 + ly * 1.3 - lift) * 1.7);
        return pick(dough, 0.68 - (lx - 34.5) * 0.06 + (tw > 0.5 ? 0.14 : tw < -0.6 ? -0.2 : 0), X, Y);
      });
      ell(34.5, top - 9, 5.8, 3.8, S(dough, soft, 0.06));
    });
    path([[31, top - 10], [33, top - 8.8], [34.6, top - 9.2], [37, top - 11]], dough[6], 2);
    ell(34.6, top - 9.6, 1.4, 0.9, dough[4]); ln(31, top - 11.4, 33.6, top - 12, dough[20], 2);
    // つまむ指
    const gap = (1 - pinch) * 7, hy = top - 6 - (1 - pinch) * 3;
    if (t >= 3 && t < 34) {
      const away = t >= 28 ? (t - 28) : 0;
      part(() => {
        cap(58 + away * 0.3, hy - 12, 42 + gap, hy - 6, 3.6, 3, S(skin, soft, 0.06));
        cap(42 + gap, hy - 6, 39 + gap, hy, 3, 2.4, S(skin, soft, 0.1));
      });
      ell(39.4 + gap, hy - 0.6, 1.2, 1.6, mix(skin[14], WHITE, 0.4), 0.5);
      ln(42 + gap - 1, hy - 5, 43.6 + gap, hy - 3.6, skin[4]);
      part(() => {
        cap(58 + away * 0.3, hy + 4, 44 + gap, hy + 5, 3.8, 3, S(skin, soft, 0));
        cap(44 + gap, hy + 5, 39 + gap, hy + 2, 3, 2.4, S(skin, soft, 0.04));
      });
      ln(44 + gap, hy + 3.4, 45 + gap, hy + 7, skin[4]);
      part(() => ell(60.6, hy - 3, 4.8, 10, S(skin, soft, -0.05)));
      ln(57, hy - 6, 58, hy - 2, skin[4]); ln(57.4, hy + 0.4, 59, hy + 2.4, skin[4]);
    }
    // 湯気
    for (const [x0, lag] of [[14, 0], [20, 24], [52, 12]]) {
      const u = ((f + lag) % 48) / 48, y = 32 - u * 24, len = u < 0.8 ? 10 : 5;
      for (let k = 0; k < len; k += 0.45) {
        const x = x0 + Math.sin((y + k) * 0.55) * 2;
        if (!has(x, y + k)) { gl(x, y + k, k < 2 ? steam[1] : steam[2], 2); gl(x + 0.8, y + k, steam[3], k > 2 && k < 7 ? 2 : 1); }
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
return khinkali_hi;
},
function(){
const earth_cutaway_hi = (() => {
  // 地球内部の断面模型　12fps・48コマ
  const size = 164, N = 48, Z = 2.22, OFF = 82 - 34 * Z, TAU = Math.PI * 2;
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

  const sea = ramp("0c1440 1d2a5c 2b4d9c 3d7fd6 6fbdf0 bdeeff", 18), land = ramp("0e3020 17492f 2a7a3c 4aab45 8bd458 cdf589", 16);
  const crust = ramp("2a120e 4a2418 73381f a05a2c cc8447", 12), mantle = ramp("4a0814 8a1420 c02a28 ea5a30 ff8a40 ffb860", 18);
  const outer = ramp("a84a10 d8741a f8a828 ffcb3d ffe878", 16), inner = ramp("ffb820 ffdc4a fff09a fffbe0 ffffff", 12);
  const brass = ramp("4a2c08 8a5412 cf8d1e ffcb3d fff09a ffffff", 16), K = C("251728");
  const cx = 34, cy = 31, R = 29;
  const stand = cache(() => {
    part(() => rect(31, 57, 7, 5, (lx, ly, X, Y) => pick(brass, 0.6 - (lx - 34) * 0.1 + metal(X, Y), X, Y)));
    part(() => {
      ell(34, 63, 16, 3.4, S(brass, metal, 0));
      ln(22, 62, 30, 60.8, brass[14]);
    });
  });
  const lands = [[4, -0.35, 9, 6], [12, 0.25, 6, 9], [30, 0.5, 10, 6], [40, -0.15, 8, 10], [52, 0.3, 7, 5], [22, -0.65, 7, 4]];
  // 球面の各画素の経度と明るさは先に求めておく
  const globe = [];
  for (let Y = 2; Y < size - 2; Y++) {
    for (let X = 2; X < size - 2; X++) {
      const u = (LX(X) - cx) / R, v = (LX(Y) - cy) / R, d = u * u + v * v;
      if (d > 1 || (u > 0 && v < 0)) continue;
      const half = Math.sqrt(1 - v * v);
      globe.push({ X, Y, u, v, d, lon: Math.asin(cl(u / half, -1, 1)) / Math.PI * 30, l: lt(u, v, Math.sqrt(1 - d)) });
    }
  }
  // 緯度の行ごとに模様を一周分の表にしておく（陸か海か、明暗の差、雲）
  const W = 180, isLand = new Uint8Array(size * W), tone = new Float32Array(size * W), cloudT = new Float32Array(size * W);
  for (let Y = Math.floor(PX(cy - R)); Y <= Math.ceil(PX(cy + R)); Y++) {
    const ly = LX(Y), v = (ly - cy) / R;
    for (let i = 0; i < W; i++) {
      const lon = i / 3, k = Y * W + i, rough = (vn(lon * 0.9, Y * 0.16) - 0.5) * 0.8;
      for (const [ax, ay, rx, ry] of lands) {
        let dx = Math.abs(lon - ax); if (dx > 30) dx = 60 - dx;
        const dy = (v - ay) * R, q = (dx / rx) * (dx / rx) + (dy / ry) * (dy / ry);
        if (q < 1 + rough) { isLand[k] = 1; tone[k] = (q > 0.7 + rough ? 0.16 : 0) + (vn(lon * 2.2, ly * 1.1) - 0.5) * 0.34; break; }
      }
      if (!isLand[k]) tone[k] = 0.02 + (Math.sin(ly * 2.6 + vn(lon * 0.6, ly * 0.4) * 5) > 0.82 ? 0.09 : 0);
      cloudT[k] = vn(lon * 0.4 + 20, ly * 0.34);
    }
  }
  function scene(f) {
    const ph = f * TAU / N, sc = f * 60 / N;
    use(stand);
    // 地球の表面
    for (const p of globe) {
      const k = p.Y * W + ((((p.lon + sc + 600) % 60) * 3) | 0);
      let c = isLand[k] && p.d < 0.95 ? pick(land, p.l * 0.86 + tone[k], p.X, p.Y) : pick(sea, p.l * 0.82 + (isLand[k] ? 0.02 : tone[k]), p.X, p.Y);
      const cloud = cloudT[k];
      if (cloud > 0.72) c = mix(c, WHITE, (cloud - 0.72) * 2.2 * p.l);
      put(p.X, p.Y, c);
    }
    // 切り欠いた断面
    part(() => {
      area(cx, cy - R - 1, cx + R + 1, cy, (lx, ly, X, Y) => {
        const dx = lx - cx, dy = cy - ly, r = Math.hypot(dx, dy);
        if (r > R || dx < 0 || dy < 0) return 0;
        const a = Math.atan2(dy, dx);
        if (r > R - 2) return pick(crust, 0.45 + stone(X, Y) * 1.6, X, Y);
        if (r > R - 3.4) return pick(crust, 0.85 + stone(X, Y), X, Y);
        if (r > 16) {
          const w = Math.sin(a * 9 + Math.sin(r * 0.6 - ph * 2) * 2.2 - ph);
          return pick(mantle, 0.54 + w * 0.26 - (r - 20) * 0.014 + soft(X, Y), X, Y);
        }
        if (r > 9) {
          const w = Math.sin(a * 6 - r * 0.7 + ph * 2);
          return pick(outer, 0.56 + w * 0.3 - (r - 12) * 0.02 + soft(X, Y), X, Y);
        }
        const pulse = Math.sin(ph * 4) * 0.8;
        return pick(inner, 1.12 - r / (10 + pulse) + (h2(X, Y) - 0.5) * 0.1, X, Y);
      });
    }, undefined, 0);
    for (const r of [16, 9]) for (let a = 0; a <= 90; a += 1.5) dot(cx + Math.cos(a * Math.PI / 180) * r, cy - Math.sin(a * Math.PI / 180) * r, r === 16 ? mantle[2] : outer[1], 2);
    ln(cx, cy - R + 1, cx, cy, K, 2); ln(cx, cy, cx + R - 1, cy, K, 2);
    ln(cx + 0.8, cy + 1.1, cx + R - 2, cy + 1.1, sea[12]); ln(cx + 0.8, cy - R + 2, cx + 0.8, cy - 1, crust[11]);
    // 対流の矢印
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48, a = 0.2 + u * 1.15, r = 21;
      const x = cx + Math.cos(a) * r, y = cy - Math.sin(a) * r, tx = -Math.sin(a), ty = -Math.cos(a);
      part(() => poly([[x + tx * 2.8, y + ty * 2.8], [x - ty * 2 - tx, y + tx * 2 - ty], [x, y], [x + ty * 2 - tx, y - tx * 2 - ty]], outer[15]), mantle[1], 0);
      for (let j = 1; j < 4; j++) dot(x - tx * j * 1.2, y - ty * j * 1.2, mantle[15 - j * 2], 2);
    }
    ell(15, 15, 3.4, 2, sea[14], -0.7); dot(14.4, 14, WHITE, 3); dot(19, 10.6, WHITE, 2);
    if (f % 24 < 8) spark(cx + 4, cy - 5, f % 24 < 3 ? 2 : 3, inner[2]);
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
return earth_cutaway_hi;
},
function(){
const ruff_collar_hi = (() => {
  // 中世のひだ襟　12fps・48コマ
  const size = 164, N = 48, Z = 2.2, OFF = 82 - 34 * Z, TAU = Math.PI * 2;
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

  const lace = ramp("5a5a80 77789a a9adc4 c9cde0 ece4e4 fff4e8 ffffff", 24), red = ramp("6e0f1e a3162a d02432 ec4a3c ff8a6a"), K = C("251728");
  const PL = 16, cx = 34, cy = 29, RX = 31, RY = 21, H = 11;
  const weave = (X, Y) => (((X + Y) % 3 === 0) ? -0.035 : 0.015);
  // 画素ごとの角度や位置は先に求めておく
  const skirt = [], face = [];
  for (let X = 2; X < size - 2; X++) {
    const u = (LX(X) - cx) / (RX * 1.03);
    if (Math.abs(u) > 1) continue;
    const a = Math.acos(u);
    skirt.push({ X, a, y0: cy + Math.sin(a) * RY - 1, side: Math.abs(u) * 0.08 });
  }
  for (let Y = 2; Y < size - 2; Y++) {
    for (let X = 2; X < size - 2; X++) {
      const u = (LX(X) - cx) / RX, v = (LX(Y) - cy) / RY, r = Math.hypot(u, v);
      if (r > 1.04) continue;
      face.push({ X, Y, r, a: Math.atan2(v, u), band: Math.sin(r * 130), base: 0.68 - v * 0.1 - u * 0.07 + weave(X, Y) - (r < 0.52 ? (0.52 - r) * 1.3 : 0) });
    }
  }
  // 波の値は表から引く
  const SIN = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) SIN[i] = Math.sin(i * TAU / 4096);
  const wsin = v => SIN[(v * (4096 / TAU)) & 4095];
  function scene(f) {
    const ph = f * TAU / N, rot = f / N * (TAU / PL) * 3;
    const rim = a => 1 + 0.07 * Math.abs(Math.cos((a - rot) * PL / 2)) - 0.04;
    const wave = a => Math.sin(a * 3 - ph * 2) * 2;
    // 手前のひだの厚み
    part(() => {
      for (const col of skirt) {
        const a = col.a, y0 = col.y0 + RY * (rim(a) - 1), y1 = y0 + H + wave(a), fold = Math.sin((a - rot) * PL);
        for (let Y = Math.ceil(PX(y0) - 0.5); Y + 0.5 <= PX(y1); Y++) {
          const v = (LX(Y) - y0) / (y1 - y0);
          let s = 0.54 + fold * 0.34 - col.side - (v < 0.2 ? 0.14 : 0) + weave(col.X, Y);
          if (v > 0.84) s += fold > 0 ? 0.14 : -0.04;
          else if (v > 0.74) s -= 0.16;
          put(col.X, Y, pick(lace, s, col.X, Y));
        }
      }
    });
    // 八の字の穴とレースの縁飾り
    for (let k = 0; k < PL * 2; k++) {
      const a = (((k * Math.PI / PL + rot + Math.PI / PL / 2) % TAU) + TAU) % TAU;
      if (a > 0.12 && a < Math.PI - 0.12) {
        const x = cx + Math.cos(a) * RX * 1.01, y = cy + Math.sin(a) * RY + 4.6 + wave(a) / 2, w = Math.max(0.8, Math.sin(a) * 2.5);
        ell(x, y, w, 3, lace[3]); ell(x, y + 0.4, Math.max(0.4, w - 0.8), 2, lace[0]);
        ell(x, y + 4.6, Math.max(0.5, w * 0.55), 0.8, lace[2]);
      }
    }
    // 上面の白いレース
    part(() => {
      for (const p of face) {
        const t = p.a - rot, edge = 0.96 + 0.07 * Math.abs(wsin(t * PL / 2 + Math.PI / 2)), r = p.r;
        if (r > edge) continue;
        const fold = wsin(t * PL);
        let s;
        if (r > edge - 0.07) s = (fold > 0 ? 0.98 : 0.66) - (r > edge - 0.022 ? 0.16 : 0);
        else if (r > edge - 0.1) s = 0.4;
        else if (r > 0.73 && r < 0.87 && Math.abs(fold) > 0.62 && p.band * wsin(p.a * 80 - rot * 80) > 0.25) s = 0.22;
        else s = p.base + fold * 0.24 + wsin(p.a * 3 - ph * 2) * 0.1;
        put(p.X, p.Y, pick(lace, s, p.X, p.Y));
      }
    });
    for (let k = 0; k < PL; k++) {
      const a = k * TAU / PL + rot + Math.PI / PL * 1.5, c = Math.cos(a), s = Math.sin(a);
      ln(cx + c * RX * 0.46, cy + s * RY * 0.46, cx + c * RX * 0.9, cy + s * RY * 0.9, lace[5]);
      const x = cx + c * RX * 0.64, y = cy + s * RY * 0.64;
      ell(x, y, 1.2, 0.9, lace[3]); dot(x, y, lace[1], 2);
      for (const d of [-1.2, 1.2]) dot(x + d, y - 0.7, lace[5]);
    }
    // 首穴
    part(() => ell(cx, cy - 2, 13, 8, S(lace, soft, 0.16)));
    part(() => ell(cx, cy - 2, 11, 6.2, (nx, ny, nz, lx, ly, X, Y) => pick(lace, 0.34 + ny * 0.3 + (Math.sin(Math.atan2(ny, nx) * 24) > 0.3 ? 0.14 : 0), X, Y)), lace[6], 0);
    ell(cx, cy - 1, 9.5, 5, lace[1]); ell(cx, cy, 8.2, 3.7, C("3a2c48")); ell(cx, cy + 0.6, 6.6, 2.6, K);
    // 前で結ぶ細いひも
    part(() => {
      cap(cx - 1, cy + 8, cx - 3, cy + 14, 0.7, 0.6, S(red, null, 0.04)); cap(cx + 1, cy + 8, cx + 3, cy + 14, 0.7, 0.6, S(red, null, -0.08));
      ell(cx - 2.6, cy + 7, 2.4, 1.6, S(red, null, 0.06), 0.3); ell(cx + 2.6, cy + 7, 2.4, 1.6, S(red, null, 0), -0.3);
      ell(cx, cy + 7.4, 1.3, 1.4, S(red, null, 0.14));
      for (const d of [-3, 3]) ell(cx + d, cy + 14.6, 1, 1.3, S(red, null, 0.05));
    });
    if (f % 24 < 7) spark(16, 18, f % 24 < 3 ? 2 : 3, C("6fbdf0"));
    if ((f + 12) % 24 < 7) spark(52, 36, 2, C("6fbdf0"));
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
return ruff_collar_hi;
},
function(){
const eye_wash_cup_hi = (() => {
  // 目を洗う洗眼カップ　12fps・48コマ
  const size = 164, N = 48, Z = 2.22, OFF = 82 - 34 * Z, TAU = Math.PI * 2;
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

  const glass = ramp("14204a 1d2a5c 2b4d9c 3d7fd6 6fbdf0 a4e0fa dcf6ff ffffff", 24), water = ramp("3d7fd6 6fbdf0 9fdcfa bdeeff e4f8ff ffffff", 16);
  // 台と椀は動かないので一度だけ描く
  const bowl = cache(() => {
    // 底
    part(() => {
      ell(34, 58, 18, 6, (nx, ny, nz, lx, ly, X, Y, d) => pick(glass, 0.42 - nx * 0.24 - ny * 0.12 + (d > 0.66 && ny > 0.1 ? 0.24 : 0) + metal(X, Y), X, Y));
    });
    ell(34, 57, 11, 2.6, glass[8]); ln(22, 57, 27, 55, glass[18], 2); ln(40, 62, 47, 60.6, glass[16]);
    part(() => {
      area(24, 44, 44, 57, (lx, ly, X, Y) => {
        const w = 6 + Math.pow((ly - 50) / 6, 2) * 3, u = (lx - 34) / w;
        if (Math.abs(u) > 1) return 0;
        return pick(glass, u < -0.72 ? 0.52 : u < -0.5 ? 0.86 : u < -0.3 ? 0.62 : u < 0.36 ? 0.44 - u * 0.1 : u < 0.6 ? 0.3 : u < 0.8 ? 0.6 : 0.16, X, Y);
      });
    });
    // 椀
    part(() => {
      area(8, 26, 60, 47, (lx, ly, X, Y) => {
        const u = (lx - 34) / 26, v = (ly - 27) / 20, d = u * u + v * v;
        if (d > 1 || v < 0) return 0;
        const l = -0.6 * u - 0.3 * v + 0.45 * Math.sqrt(1 - d);
        return pick(glass, 0.42 + l * 0.52 + (d > 0.84 ? (u < 0 ? 0.16 : 0.24) : 0) + metal(X, Y), X, Y);
      });
    });
  });
  function scene(f) {
    const ph = f * TAU / N;
    use(bowl);
    // 中の泡
    for (let k = 0; k < 5; k++) {
      const u = ((f + k * 10) % 48) / 48;
      const x = 20 + k * 7 + Math.sin(u * 9 + k), y = 45 - u * 9 + Math.abs(k - 2) * 0.5, r = k % 2 ? 1.6 : 1.1;
      ell(x, y, r, r, glass[17]); ell(x + 0.2, y + 0.2, r * 0.55, r * 0.55, glass[12]); dot(x - r * 0.4, y - r * 0.4, WHITE, 2);
    }
    path([[12, 33.4], [13.4, 38], [16.4, 41.6]], WHITE, 3); ln(16.4, 34, 18, 37.4, glass[20], 2); dot(19, 43.4, WHITE, 3);
    path([[55, 34], [52.4, 39], [48, 42.6]], glass[14], 2);
    // 楕円の縁と液面
    part(() => ell(34, 27, 27, 11, (nx, ny, nz, lx, ly, X, Y, d) => pick(glass, 0.74 - nx * 0.14 - ny * 0.14 + (d > 0.9 ? -0.16 : 0), X, Y)));
    ell(34, 27, 23, 8, glass[5]); ell(34, 27.4, 22.6, 7.6, glass[8]);
    area(11, 20, 57, 36, (lx, ly, X, Y) => {
      const u = (lx - 34) / 22, v = (ly - 28.5) / 7;
      if (u * u + v * v > 1 || ((lx - 34) / 23) ** 2 + ((ly - 27) / 8) ** 2 > 1) return 0;
      const r = Math.hypot(lx - 34, (ly - 28) * 2.6), w = Math.sin(r * 0.65 - ph * 3);
      return pick(water, 0.42 + w * 0.3 + (w > 0.84 ? 0.3 : 0) - v * 0.06 - u * 0.08 + soft(X, Y) * 0.6, X, Y);
    });
    path([[10, 25], [13, 21.6], [17.4, 19]], WHITE, 2); ln(19.6, 18, 23.4, 17, WHITE, 2); path([[47, 36.4], [51.4, 35], [55, 32.6]], WHITE, 2);
    // はねる雫
    const u = (f % 24) / 24;
    if (u < 0.85) {
      const h = Math.sin(u / 0.85 * Math.PI) * 20;
      for (const [x, k, r] of [[34, 1, 2.8], [25, 0.62, 1.9], [44, 0.75, 1.9]]) {
        const y = 26 - h * k, dx = x + (x - 34) * u * 0.6;
        part(() => {
          if (r > 2) poly([[dx - 2.4, y - 1], [dx, y - 6.4], [dx + 2.4, y - 1]], water[7]);
          ell(dx, y, r, r + 0.3, S(water, null, -0.06));
          dot(dx - r * 0.4, y - r * 0.35, WHITE, r > 2 ? 3 : 2);
        }, glass[5], 0);
      }
    } else {
      const s = (u - 0.85) * 24;
      for (const x of [27, 30, 38, 41]) {
        const d = x < 34 ? -1 : 1;
        ell(x + d * s * 0.5, 24 - s * 0.6, 0.8, 1, water[14]); ln(x, 26, x + d, 24.6, water[10]);
      }
    }
    for (const [x, y, lag] of [[12, 13, 0], [55, 11, 16], [59, 46, 32]]) {
      const t = (f + lag) % 48;
      if (t < 14) {
        const r = t < 4 || t > 9 ? 1.6 : 2.6;
        part(() => {
          ell(x, y, r, r, (nx, ny, nz, lx, ly, X, Y, d) => pick(water, d > 0.5 ? 0.3 + (nx + ny > 0 ? 0.4 : 0) : 0.75, X, Y));
          dot(x - r * 0.45, y - r * 0.45, WHITE, 2);
        }, glass[8], 0);
      }
    }
    if ((f + 6) % 24 < 8) spark(15, 36, (f + 6) % 24 < 4 ? 2 : 3, glass[16]);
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
return eye_wash_cup_hi;
},
function(){
const glasswing_butterfly_hi = (() => {
  // 透きとおる翅の蝶　12fps・24コマ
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

  const leafR = ramp("0e3020 17492f 2a7a3c 4aab45 8bd458 cdf589", 20), stem = ramp("4a2418 73381f a05a2c"), rimR = ramp("140a12 2a120e 4a2418 73381f a05a2c", 10);
  const glassW = ramp("8ea8c8 b8d4ec d4ecfa eefaff ffffff", 12), bodyR = ramp("0e0a14 2a120e 4a2418 73381f cc8447", 12), dew = ramp("3d7fd6 6fbdf0 bdeeff ffffff");
  const midY = x => 57 - (x - 3) * 0.38 - Math.sin((x - 3) / 63 * Math.PI) * 6;
  const leafL = cache(() => {
    part(() => {
      poly([[3, 56], [7, 51.4], [12, 47], [19, 44.4], [26, 43], [36, 42], [44, 41], [50, 39], [56, 36], [66, 30], [64, 37], [62, 43], [58, 49], [52, 54], [44, 58], [36, 60], [26, 61.4], [18, 61], [9, 59]], (lx, ly, X, Y) => {
        const m = midY(lx), side = ly - m;
        const s = (((lx - side * (side < 0 ? 0.9 : -0.9)) % 7) + 7) % 7;
        return pick(leafR, (side < 0 ? 0.66 : 0.42) - Math.abs(side) * 0.012 + (s < 0.8 ? 0.2 : s < 1.6 ? -0.08 : 0) + soft(X, Y) * 1.5, X, Y);
      });
      for (let x = 4; x < 64; x += 1) ln(x, midY(x), x + 1, midY(x + 1), leafR[17], x < 36 ? 3 : 2);
    });
    part(() => cap(6, 56.4, 2.6, 59, 1, 0.8, S(stem, null, 0.1)));
    for (const [x, y, r] of [[13, 54, 1.4], [53, 47, 1.1]]) { ell(x, y, r, r * 0.85, dew[1]); ell(x + 0.2, y + 0.2, r * 0.6, r * 0.5, dew[2]); dot(x - 0.4, y - 0.4, WHITE, 2); }
  });
  const fore = [[1, -3], [5, -11], [9, -17], [14, -22.6], [19, -27], [24.6, -28.8], [29, -28], [31.6, -25.4], [32, -22], [30, -16], [27, -11], [21, -6], [15, -3], [9, -0.6], [3, 1]];
  const hind = [[1, 1], [8, -0.4], [14, 0], [20, 2], [24, 5], [26, 10], [25, 14], [22, 18], [18, 20], [13, 19.4], [9, 17], [6, 13], [3, 9]];
  function scene(f) {
    const ph = f * TAU / N, flap = Math.abs(Math.sin(ph)), sx = 1 - flap * 0.55;
    use(leafL);
    const bx = 34, by = 33 + Math.sin(ph) * 1.4;
    function wing(pts, d, veins, bandIdx) {
      const P = (u, v) => [bx + d * u * sx, by + v - flap * Math.max(0, u) * 0.22];
      const p = pts.map(v => P(v[0], v[1]));
      const edges = p.map((a, i) => { const b = p[(i + 1) % p.length], vx = b[0] - a[0], vy = b[1] - a[1]; return [a[0], a[1], vx, vy, vx * vx + vy * vy || 1, Math.min(a[0], b[0]) - 2.3, Math.max(a[0], b[0]) + 2.3, Math.min(a[1], b[1]) - 2.3, Math.max(a[1], b[1]) + 2.3]; });
      poly(p, (lx, ly, X, Y) => {
        let min = 99;
        for (const e of edges) {
          if (lx < e[5] || lx > e[6] || ly < e[7] || ly > e[8]) continue;
          let t = ((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / e[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const dx = e[0] + e[2] * t - lx, dy = e[1] + e[3] * t - ly, q = dx * dx + dy * dy;
          if (q < min) min = q;
        }
        if (min < 1.7) return pick(rimR, 0.12 + (vn(X * 0.3, Y * 0.3) - 0.5) * 0.2, X, Y);
        if (min < 5) return pick(rimR, 0.62 + (vn(X * 0.4, Y * 0.4) - 0.5) * 0.5, X, Y);
        // 後ろの色が透けて見える
        const under = screen.d[Y * size + X];
        const shine = (((lx * d + ly + f * 3) % 26) + 26) % 26;
        const g = pick(glassW, 0.48 + (shine < 4 ? 0.5 : shine < 14 ? 0.18 : 0) + soft(X, Y), X, Y);
        return under ? mix(under, g, shine < 3 ? 0.72 : 0.42) : g;
      });
      for (const [u, v] of veins) {
        const a = P(2, 0), m = P(u * 0.52, v * 0.44), b = P(u, v);
        path([a, m, b], rimR[5]);
        const c = P(u * 0.9, v * 0.62); ln(m[0], m[1], c[0], c[1], rimR[6]);
      }
      // ふちの白い点と前翅の白帯
      for (let i = 1; i < p.length - 2; i++) {
        const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2;
        dot(mx + (bx + d * 12 * sx - mx) * 0.045, my + (by + (bandIdx ? -13 : 9) - my) * 0.045, WHITE, 2);
      }
      if (bandIdx) path([P(17, -22), P(20, -17), P(23, -11)], WHITE, 3);
    }
    for (const d of [-1, 1]) {
      part(() => wing(hind, d, [[21, 7], [20, 15], [11, 15]]), rimR[0], 0);
      part(() => wing(fore, d, [[27, -23], [28, -15], [19, -7], [17, -20]], true), rimR[0], 0);
    }
    // 体
    part(() => {
      ell(bx, by + 9, 2.4, 9, S(bodyR, fur, 0.02));
      ell(bx, by - 1, 3.2, 5, S(bodyR, fur, 0.06));
      ell(bx, by - 8, 3.6, 3.4, S(bodyR, fur, 0.04));
    });
    for (let k = 0; k < 4; k++) ln(bx - 1.6, by + 5.6 + k * 3, bx + 1.6, by + 5.6 + k * 3, bodyR[0]);
    for (const d of [-1, 1]) {
      ell(bx + d * 2.6, by - 8.4, 1.3, 1.5, C("a3162a")); dot(bx + d * 2.6 - 0.4, by - 9, C("ff8a6a"), 2);
      path([[bx + d, by - 11], [bx + d * 3, by - 16], [bx + d * 5, by - 19.6], [bx + d * 7.4, by - 22]], rimR[1], 2);
      ell(bx + d * 7.6, by - 22.4, 1, 1.3, S(bodyR, null, 0.1), d * 0.6);
    }
    if (f % 12 < 5) spark(10, 17, f % 12 < 2 ? 1.4 : 2.4, dew[1]);
    if ((f + 6) % 12 < 5) spark(58, 22, 2.2, dew[1]);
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
return glasswing_butterfly_hi;
}
]);
