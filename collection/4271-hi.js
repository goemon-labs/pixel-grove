window.pixelBatch("4271-hi",[
function(){
const ski_jump_hill_hi = (() => {
  // スキージャンプ台　12fps・48コマ
  const size = 164, Z = size / 68, PI = Math.PI;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  // 色と質感
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(list, n = 18) {
    const s = list.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (s.length - 1), k = Math.min(s.length - 2, p | 0), t = p - k, a = s[k], b = s[k + 1];
      const mix = sh => Math.round(((a >> sh) & 255) * (1 - t) + ((b >> sh) & 255) * t);
      out[i] = rgb(mix(16), mix(8), mix(0));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = ((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2, 0, 1); }
  // 縦円柱の明るさ（u は左端0〜右端1）
  function round(u) { const n = cl(u * 2 - 1, -1, 1); return lit(n, -0.1, Math.sqrt(1 - n * n)); }

  // 描画先（レイヤー）
  function layer() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const screen = { d: data, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let T = screen;
  function mark(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0; if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1; if (y1 > T.y1) T.y1 = y1;
  }
  const toPx = v => (v + 0.5) * Z - 0.5;
  const toL = p => (p + 0.5) / Z - 0.5;
  // 以下の座標はすべて16bit版と同じ68マス基準。fn は色(数値)か (lx,ly,x,y)=>色
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.ceil(toPx(x0))), xb = Math.min(size - 2, Math.floor(toPx(x1)));
    const ya = Math.max(1, Math.ceil(toPx(y0))), yb = Math.min(size - 2, Math.floor(toPx(y1)));
    if (xa > xb || ya > yb) return;
    const d = T.d, flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      const ly = toL(y);
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn(toL(x), ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
    mark(xa, ya, xb, yb);
  }
  function ell(cx, cy, rx, ry, fn) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return 0;
      return typeof fn === "number" ? fn : fn(nx, ny, q, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias = 0) {
    ell(cx, cy, rx, ry, (nx, ny, q, lx, ly, x, y) => pick(r, lit(nx, ny, Math.sqrt(1 - q)) + bias, x, y));
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const ya = Math.max(1, Math.ceil(toPx(lo))), yb = Math.min(size - 2, Math.floor(toPx(hi)));
    const d = T.d, flat = typeof fn === "number", xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = toL(y);
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(toPx(xs[k]))), xb = Math.min(size - 2, Math.floor(toPx(xs[k + 1])));
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn(toL(x), ly, x, y);
          if (c) d[y * size + x] = c;
        }
        if (xa <= xb) mark(xa, y, xb, y);
      }
    }
  }
  // 太さが変わる棒。fn(s:左右-1〜1, t:始点0〜終点1, lx,ly,x,y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, q = px * px + py * py;
      if (q > r * r) return 0;
      if (typeof fn === "number") return fn;
      const side = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? 1 : -1;
      return fn(side * Math.sqrt(q) / r, t, lx, ly, x, y);
    });
  }
  // 立体的な棒
  function tube(x0, y0, x1, y1, r0, r1, r, bias = 0) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1, ux = -(y1 - y0) / len, uy = (x1 - x0) / len;
    seg(x0, y0, x1, y1, r0, r1, (s, t, lx, ly, x, y) => pick(r, lit(ux * s, uy * s, Math.sqrt(1 - s * s)) + bias, x, y));
  }
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { T.d[y * size + x] = c; mark(x, y, x, y); }
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = toPx(x0), ay = toPx(y0), bx = toPx(x1), by = toPx(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) put(x + i, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 1) {
    const x = Math.round(toPx(lx)), y = Math.round(toPx(ly));
    for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) put(x + i, y + j, c);
  }
  // 色付きの輪郭線を外周に足す
  function seal(L, k = 0.24) {
    const d = L.d, at = [], col = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        const n = d[i - size] || d[i - 1] || d[i + 1] || d[i + size];
        if (n) { at.push(i); col.push(rgb(22 + (n & 255) * k | 0, 10 + ((n >> 8) & 255) * k * 0.85 | 0, 30 + ((n >> 16) & 255) * k | 0)); }
      }
    }
    for (let i = 0; i < at.length; i++) d[at[i]] = col[i];
    L.x0 = xa; L.y0 = ya; L.x1 = xb; L.y1 = yb;
    return L;
  }
  function part(draw, k) {
    const L = layer(), prev = T;
    T = L; draw(); T = prev;
    return seal(L, k);
  }
  // レイヤーを重ねる（移動量は68マス基準）
  function stamp(L, dx = 0, dy = 0) { rows(L, () => dx, dy); }
  // 行ごとに横へずらして重ねる（布や旗のなびき）
  function rows(L, fx, dy = 0) {
    const oy = Math.round(dy * Z), d = T.d;
    for (let sy = L.y0; sy <= L.y1; sy++) {
      const y = sy + oy;
      if (y < 1 || y > size - 2) continue;
      const ox = Math.round(fx(toL(sy)) * Z);
      for (let sx = L.x0; sx <= L.x1; sx++) {
        const c = L.d[sy * size + sx], x = sx + ox;
        if (c && x > 0 && x < size - 1) { d[y * size + x] = c; }
      }
    }
    if (T !== screen) mark(Math.max(1, L.x0 + Math.round(fx(toL(L.y0)) * Z)), Math.max(1, L.y0 + oy), Math.min(size - 2, L.x1 + Math.round(fx(toL(L.y1)) * Z)), Math.min(size - 2, L.y1 + oy));
  }
  // (cx,cy) を支点に回転 a・拡大 kx,ky して重ねる
  function xform(L, a, cx, cy, dx = 0, dy = 0, kx = 1, ky = 1) {
    const px = toPx(cx), py = toPx(cy), tx = Math.round(dx * Z), ty = Math.round(dy * Z), ca = Math.cos(a), sa = Math.sin(a);
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = ((k & 1 ? L.x1 : L.x0) - px) * kx, v = ((k & 2 ? L.y1 : L.y0) - py) * ky;
      const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
      ax = Math.min(ax, X); bx = Math.max(bx, X); ay = Math.min(ay, Y); by = Math.max(by, Y);
    }
    const xa = Math.max(1, Math.floor(ax) - 1), xb = Math.min(size - 2, Math.ceil(bx) + 1);
    const ya = Math.max(1, Math.floor(ay) - 1), yb = Math.min(size - 2, Math.ceil(by) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = x - px - tx, v = y - py - ty;
        const sx = Math.round(px + (u * ca + v * sa) / kx), sy = Math.round(py + (v * ca - u * sa) / ky);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) T.d[y * size + x] = c;
      }
    }
    if (T !== screen) mark(xa, ya, xb, yb);
  }
  // きらめき（r は画素）
  function spark(lx, ly, r, c1 = hex("#ffe27a"), c2 = hex("#ffffff")) {
    const x = Math.round(toPx(lx)), y = Math.round(toPx(ly));
    put(x, y, c2);
    for (let k = 1; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
    if (r > 3) { put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1); }
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, len, f, phase = 0, c1 = hex("#b9c3da"), c2 = hex("#e9eef8")) {
    const n = Math.round(len * Z);
    for (let k = 0; k < n; k++) {
      const u = (((k - f * 2 + phase) % 24) + 24) % 24;
      if (u > 17) continue;
      const q = k / n, sx = Math.round(toPx(x) + (1.6 + q * 3.5) * Math.sin(k * 0.2 - f * PI / 12 + phase));
      const sy = Math.round(toPx(y)) - k, w = u > 3 && u < 13 && q < 0.75 ? 3 : u > 1 && u < 15 ? 2 : 1;
      for (let i = 0; i < w; i++) put(sx + i, sy, i === 0 && w > 1 ? c1 : c2);
      if (w === 1) put(sx, sy, c1);
    }
  }

  const WOOD = ramp("241008 41231b 6d3b23 9a5b31 c4874c");
  const SNOW = ramp("2a52a8 5a96d8 8cc4f0 bce0fa e4f4ff f6fbff ffffff");
  const PINE = ramp("0a2c20 14462f 1f7040 369e4a 6cc84e");
  const RED = ramp("6e0f1e a3162a d02432 ee4a3e ff8a6c");
  const GOLD = ramp("b8761a e8a82a ffd447 fff3a6");
  const SKIN = ramp("9a5b31 c4874c e8bb80 ffd9ae");
  const STEEL = ramp("23263a 3b3f52 61677e 9099ad c3cbdb");
  const BLACK = hex("#17131f"), WHITE = hex("#ffffff"), flake = hex("#70c4f0"), flake2 = hex("#cdeeff");

  const tower = part(() => {
    for (const x of [10, 18, 27]) area(x, 22, x + 2, 60, (lx, ly, px, py) => pick(WOOD, (lx < x + 0.9 ? 0.74 : 0.34) + Math.sin(ly * 1.7 + x) * 0.07, px, py));
    for (const [x0, y0, x1, y1] of [[11, 36, 27, 56], [28, 40, 11, 58], [11, 28, 19, 40], [19, 28, 11, 40], [12, 46, 19, 56], [19, 46, 12, 56]]) {
      tube(x0, y0, x1, y1, 0.55, 0.55, WOOD, 0.08);
    }
    for (const y of [28, 40, 56]) tube(11, y, 28, y, 0.6, 0.6, WOOD, 0.16);
  });
  const P = [[6, 9], [13, 14], [18, 23], [24, 31], [31, 35], [37, 36]];
  const ramp_ = part(() => {
    for (let i = 0; i < P.length - 1; i++) seg(P[i][0], P[i][1] + 3, P[i + 1][0], P[i + 1][1] + 3, 2.2, 2.2, (s, t, lx, ly, x, y) => pick(SNOW, 0.2 - s * 0.08, x, y));
    for (let i = 0; i < P.length - 1; i++) seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], 2.3, 2.3, (s, t, lx, ly, x, y) => pick(SNOW, 0.86 - (ly - 9) * 0.004 + (h2(x, y) > 0.9 ? 0.14 : 0), x, y));
    for (let i = 0; i < P.length - 1; i++) {
      line(P[i][0], P[i][1] - 1.2, P[i + 1][0], P[i + 1][1] - 1.2, WHITE, 2);
      line(P[i][0], P[i][1] + 0.4, P[i + 1][0], P[i + 1][1] + 0.4, SNOW[8]);
    }
  });
  const gate = part(() => {
    area(5, 6, 13.4, 9, (lx, ly, x, y) => pick(RED, 0.7 - (ly - 6) * 0.12, x, y));
    for (const x of [5, 11]) area(x, 3.6, x + 2, 7, (lx, ly, px, py) => pick(RED, lx < x + 1 ? 0.8 : 0.4, px, py));
  });
  const hill = part(() => {
    poly([[5, 62], [8, 56], [14, 54.4], [20, 53], [26, 51], [32, 48], [38, 43], [41, 43.6], [44, 46], [48, 49], [52, 53], [58, 56.4], [62, 58], [62, 62]], (lx, ly, x, y) => {
      const top = lx < 38 ? 55 - (lx - 12) * 0.45 : 43 + (lx - 38) * 0.72;
      let v = 0.96 - (lx > 39 ? 0.1 : 0);
      const d = ly - top - Math.sin(lx * 0.5) * 0.8;
      if (d > 3) v = 0.8 - (lx > 39 ? 0.08 : 0);
      if (d > 8) v = 0.6;
      if (ly > 59.4) v = 0.42;
      return pick(SNOW, v + (vn(x * 0.2, y * 0.35) - 0.5) * 0.1, x, y);
    });
    line(40, 46, 58, 58, SNOW[9]); line(36, 50, 46, 56, SNOW[10]); line(10, 58, 22, 55.6, SNOW[9]);
  });
  const pines = [[24, 54, 1], [33, 57, 0], [57, 51, 1]].map(([x, y, s]) => part(() => {
    area(x, y + 3, x + 2, y + 6, (lx, ly, px, py) => pick(WOOD, lx < x + 1 ? 0.6 : 0.3, px, py));
    for (let k = 2; k >= 0; k--) {
      const p = part(() => {
        const w = 4 + k * 0.7 - s, b = y - 0.6 + k * 2.6;
        poly([[x + 1, y - 6.4 + k * 3], [x + 1 + w, b], [x + 1 + w * 0.45, b - 1], [x + 1, b + 0.4], [x + 1 - w * 0.45, b - 1], [x + 1 - w, b]], (lx, ly, px, py) =>
          pick(PINE, (lx < x + 1 ? 0.72 : 0.36) + (((px + py * 2) % 5) === 0 ? 0.18 : 0) - (ly - y) * 0.012, px, py));
      }, 0.3);
      stamp(p);
    }
    line(x - 0.4, y - 3.6, x + 1, y - 5.6, WHITE, 2);
    line(x - 1.6, y - 0.4, x - 0.2, y - 2, SNOW[15]);
  }));
  const rider = layer();
  const along = u => {
    const s = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), t = s - i;
    const a = P[i], b = P[i + 1];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])];
  };
  // 選手は(34,34)を足元にして描き、回転させて配置する
  const skier = [false, true].map(fly => part(() => {
    const X = 34, Y = 34;
    const body = part(() => {
      if (fly) {
        tube(X - 4, Y + 1, X + 2, Y - 3, 1.6, 2, RED, -0.04);
        tube(X + 2, Y - 3, X + 6, Y - 5, 1.8, 1.8, RED, 0.08);
        ball(X + 7.2, Y - 7, 2.7, 2.7, GOLD, 0.02);
        ell(X + 7.8, Y - 6.4, 1.6, 1.4, SKIN[12]);
        line(X + 7.4, Y - 7.4, X + 9.6, Y - 7.4, BLACK, 2);
        tube(X + 3, Y - 2, X - 2, Y - 2, 0.8, 0.8, RED, -0.2);
        line(X - 2, Y - 0.6, X + 4, Y - 4.4, WHITE);
      } else {
        tube(X - 2, Y, X - 3, Y - 4, 1.5, 1.7, RED, -0.14);
        tube(X - 3, Y - 4, X + 2, Y - 5, 2.1, 2.1, RED, 0.06);
        ball(X + 4.2, Y - 7, 2.7, 2.7, GOLD, 0.02);
        ell(X + 4.8, Y - 6.4, 1.6, 1.4, SKIN[12]);
        line(X + 4.4, Y - 7.4, X + 6.6, Y - 7.4, BLACK, 2);
        tube(X, Y - 4, X - 6, Y - 3, 0.7, 0.6, RED, -0.24);
        line(X - 2.6, Y - 5.6, X + 1.6, Y - 6.2, WHITE);
      }
    });
    const skis = part(() => {
      tube(X - 7.4, Y + 2, X + 7, Y + (fly ? 0 : 2), 0.9, 0.9, GOLD, 0.12);
      tube(X + 7, Y + (fly ? 0 : 2), X + 8.8, Y + (fly ? -1.4 : 0.8), 0.9, 0.6, GOLD, 0.12);
    });
    stamp(body);
    stamp(skis);
  }));

  function scene(f, ph) {
    stamp(tower);
    stamp(ramp_);
    stamp(gate);
    stamp(hill);
    for (const p of pines) stamp(p);
    // 旗
    const flag = part(() => {
      area(46, 37, 47.2, 48, STEEL[8]);
      const w = Math.sin(ph * 4);
      poly([[47.4, 37], [50.6, 37.6 + w * 0.6], [54 + w, 39], [50.6, 40.6 + w * 0.6], [47.4, 42]], (lx, ly, x, y) => pick(RED, 0.66 + Math.sin(lx * 0.9 - ph * 4) * 0.2, x, y));
    });
    stamp(flag);
    // 選手
    let x, y, a, fly = false;
    if (f < 20) {
      const u = 0.18 + 0.82 * Math.pow(f / 20, 1.6);
      [x, y, a] = along(u);
      y -= 3;
    } else {
      fly = true;
      const u = Math.min(1, (f - 20) / 22);
      x = 37 + 12 * u;
      y = 33 - 40 * u * (1 - u) + 17 * u * u;
      a = -0.25 + 0.75 * u;
    }
    if (f < 44) {
      xform(skier[fly ? 1 : 0], a, 34, 34, x - 34, y - 34);
      if (!fly && f > 4) {
        for (let k = 0; k < 5; k++) if (x - 8 - k * 2 > 6) line(x - 8 - k * 2, y - 4 - k * 2 + (f + k) % 3, x - 6.6 - k * 2, y - 2.6 - k * 2 + (f + k) % 3, flake);
      }
    } else {
      const k = f - 44;
      for (const d of [-1, 1]) spark(50 + d * (3 + k), 50 - k, 5, flake);
      const puff = part(() => { ball(50, 50, 4 - k * 0.6, 3 - k * 0.4, SNOW, 0.24); }, 0.5);
      stamp(puff);
    }
    // 舞う雪
    [[30, 8], [44, 14], [58, 24], [50, 6], [36, 22], [60, 40], [40, 30], [22, 6]].forEach(([sx, sy], i) => {
      const yy = sy + ((f + i * 7) % 24) * 0.4;
      const xx = sx + Math.sin(ph * 2 + i);
      dot(xx, yy, flake, 2);
      if (i % 2 === 0) { dot(xx - 0.5, yy, flake2); dot(xx + 1, yy, flake2); dot(xx, yy - 0.5, flake2); dot(xx, yy + 1, flake2); }
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    T = screen;
    scene(f, f * PI / 24);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ski_jump_hill_hi;
},
function(){
const karate_tile_break_hi = (() => {
  // 瓦割り　12fps・48コマ
  const size = 164, Z = size / 68, PI = Math.PI;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  // 色と質感
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(list, n = 18) {
    const s = list.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (s.length - 1), k = Math.min(s.length - 2, p | 0), t = p - k, a = s[k], b = s[k + 1];
      const mix = sh => Math.round(((a >> sh) & 255) * (1 - t) + ((b >> sh) & 255) * t);
      out[i] = rgb(mix(16), mix(8), mix(0));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = ((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2, 0, 1); }
  // 縦円柱の明るさ（u は左端0〜右端1）
  function round(u) { const n = cl(u * 2 - 1, -1, 1); return lit(n, -0.1, Math.sqrt(1 - n * n)); }

  // 描画先（レイヤー）
  function layer() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const screen = { d: data, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let T = screen;
  function mark(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0; if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1; if (y1 > T.y1) T.y1 = y1;
  }
  const toPx = v => (v + 0.5) * Z - 0.5;
  const toL = p => (p + 0.5) / Z - 0.5;
  // 以下の座標はすべて16bit版と同じ68マス基準。fn は色(数値)か (lx,ly,x,y)=>色
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.ceil(toPx(x0))), xb = Math.min(size - 2, Math.floor(toPx(x1)));
    const ya = Math.max(1, Math.ceil(toPx(y0))), yb = Math.min(size - 2, Math.floor(toPx(y1)));
    if (xa > xb || ya > yb) return;
    const d = T.d, flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      const ly = toL(y);
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn(toL(x), ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
    mark(xa, ya, xb, yb);
  }
  function ell(cx, cy, rx, ry, fn) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return 0;
      return typeof fn === "number" ? fn : fn(nx, ny, q, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias = 0) {
    ell(cx, cy, rx, ry, (nx, ny, q, lx, ly, x, y) => pick(r, lit(nx, ny, Math.sqrt(1 - q)) + bias, x, y));
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const ya = Math.max(1, Math.ceil(toPx(lo))), yb = Math.min(size - 2, Math.floor(toPx(hi)));
    const d = T.d, flat = typeof fn === "number", xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = toL(y);
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(toPx(xs[k]))), xb = Math.min(size - 2, Math.floor(toPx(xs[k + 1])));
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn(toL(x), ly, x, y);
          if (c) d[y * size + x] = c;
        }
        if (xa <= xb) mark(xa, y, xb, y);
      }
    }
  }
  // 太さが変わる棒。fn(s:左右-1〜1, t:始点0〜終点1, lx,ly,x,y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, q = px * px + py * py;
      if (q > r * r) return 0;
      if (typeof fn === "number") return fn;
      const side = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? 1 : -1;
      return fn(side * Math.sqrt(q) / r, t, lx, ly, x, y);
    });
  }
  // 立体的な棒
  function tube(x0, y0, x1, y1, r0, r1, r, bias = 0) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1, ux = -(y1 - y0) / len, uy = (x1 - x0) / len;
    seg(x0, y0, x1, y1, r0, r1, (s, t, lx, ly, x, y) => pick(r, lit(ux * s, uy * s, Math.sqrt(1 - s * s)) + bias, x, y));
  }
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { T.d[y * size + x] = c; mark(x, y, x, y); }
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = toPx(x0), ay = toPx(y0), bx = toPx(x1), by = toPx(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) put(x + i, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 1) {
    const x = Math.round(toPx(lx)), y = Math.round(toPx(ly));
    for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) put(x + i, y + j, c);
  }
  // 色付きの輪郭線を外周に足す
  function seal(L, k = 0.24) {
    const d = L.d, at = [], col = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        const n = d[i - size] || d[i - 1] || d[i + 1] || d[i + size];
        if (n) { at.push(i); col.push(rgb(22 + (n & 255) * k | 0, 10 + ((n >> 8) & 255) * k * 0.85 | 0, 30 + ((n >> 16) & 255) * k | 0)); }
      }
    }
    for (let i = 0; i < at.length; i++) d[at[i]] = col[i];
    L.x0 = xa; L.y0 = ya; L.x1 = xb; L.y1 = yb;
    return L;
  }
  function part(draw, k) {
    const L = layer(), prev = T;
    T = L; draw(); T = prev;
    return seal(L, k);
  }
  // レイヤーを重ねる（移動量は68マス基準）
  function stamp(L, dx = 0, dy = 0) { rows(L, () => dx, dy); }
  // 行ごとに横へずらして重ねる（布や旗のなびき）
  function rows(L, fx, dy = 0) {
    const oy = Math.round(dy * Z), d = T.d;
    for (let sy = L.y0; sy <= L.y1; sy++) {
      const y = sy + oy;
      if (y < 1 || y > size - 2) continue;
      const ox = Math.round(fx(toL(sy)) * Z);
      for (let sx = L.x0; sx <= L.x1; sx++) {
        const c = L.d[sy * size + sx], x = sx + ox;
        if (c && x > 0 && x < size - 1) { d[y * size + x] = c; }
      }
    }
    if (T !== screen) mark(Math.max(1, L.x0 + Math.round(fx(toL(L.y0)) * Z)), Math.max(1, L.y0 + oy), Math.min(size - 2, L.x1 + Math.round(fx(toL(L.y1)) * Z)), Math.min(size - 2, L.y1 + oy));
  }
  // (cx,cy) を支点に回転 a・拡大 kx,ky して重ねる
  function xform(L, a, cx, cy, dx = 0, dy = 0, kx = 1, ky = 1) {
    const px = toPx(cx), py = toPx(cy), tx = Math.round(dx * Z), ty = Math.round(dy * Z), ca = Math.cos(a), sa = Math.sin(a);
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = ((k & 1 ? L.x1 : L.x0) - px) * kx, v = ((k & 2 ? L.y1 : L.y0) - py) * ky;
      const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
      ax = Math.min(ax, X); bx = Math.max(bx, X); ay = Math.min(ay, Y); by = Math.max(by, Y);
    }
    const xa = Math.max(1, Math.floor(ax) - 1), xb = Math.min(size - 2, Math.ceil(bx) + 1);
    const ya = Math.max(1, Math.floor(ay) - 1), yb = Math.min(size - 2, Math.ceil(by) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = x - px - tx, v = y - py - ty;
        const sx = Math.round(px + (u * ca + v * sa) / kx), sy = Math.round(py + (v * ca - u * sa) / ky);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) T.d[y * size + x] = c;
      }
    }
    if (T !== screen) mark(xa, ya, xb, yb);
  }
  // きらめき（r は画素）
  function spark(lx, ly, r, c1 = hex("#ffe27a"), c2 = hex("#ffffff")) {
    const x = Math.round(toPx(lx)), y = Math.round(toPx(ly));
    put(x, y, c2);
    for (let k = 1; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
    if (r > 3) { put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1); }
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, len, f, phase = 0, c1 = hex("#b9c3da"), c2 = hex("#e9eef8")) {
    const n = Math.round(len * Z);
    for (let k = 0; k < n; k++) {
      const u = (((k - f * 2 + phase) % 24) + 24) % 24;
      if (u > 17) continue;
      const q = k / n, sx = Math.round(toPx(x) + (1.6 + q * 3.5) * Math.sin(k * 0.2 - f * PI / 12 + phase));
      const sy = Math.round(toPx(y)) - k, w = u > 3 && u < 13 && q < 0.75 ? 3 : u > 1 && u < 15 ? 2 : 1;
      for (let i = 0; i < w; i++) put(sx + i, sy, i === 0 && w > 1 ? c1 : c2);
      if (w === 1) put(sx, sy, c1);
    }
  }

  const TILE = ramp("17131f 2c2838 47435a 61677e 8088a0 a4abc0 d4dae8 ffffff");
  const WOOD = ramp("241008 41231b 6d3b23 9a5b31 c4874c e8bb80");
  const SKIN = ramp("5a2a1c 8a4a2c b4704a d89868 f0b886 ffd9ae ffead0");
  const GI = ramp("8c6e6e b89c92 d9c6b4 f0e4d0 fff8ea ffffff");
  const GOLD = ramp("e8a82a ffd447 fff3a6 ffffff");
  const speed = hex("#70c4f0");

  const blocks = part(() => {
    for (const x of [6, 50]) area(x, 55, x + 12, 62, (lx, ly, px, py) => {
      let v = 0.56 + Math.sin(ly * 3 + vn(lx * 0.25, ly) * 6) * 0.1;
      if (ly < 56.4 || lx < x + 1) v += 0.2;
      else if (ly > 60.6 || lx > x + 11) v -= 0.22;
      return pick(WOOD, v, px, py);
    });
  });
  // 瓦1枚の左右半分（いぶし銀の反り）
  const half = (i, s, drop, split, broken) => part(() => {
    const y = 33 + i * 5;
    area(s < 0 ? 7 : 34, y - 3, s < 0 ? 34 : 61, y + drop + 6, (lx, ly, px, py) => {
      const d = Math.abs(lx - 34);
      const edge = broken ? Math.abs(((ly * 0.9) % 2 + 2) % 2 - 1) * 1.2 : 0;
      if (broken && d < split + edge) return 0;
      const wave = d > 21 ? 1 : -1.5 * Math.cos(d * PI / 10);
      const yy = ly - drop * (1 - d / 27) - wave - y;
      if (yy < -0.2 || yy > 4) return 0;
      const slope = d > 21 ? 0 : Math.sin(d * PI / 10) * s;
      let v = 0.46 - slope * 0.16 - (lx - 34) * 0.003 + (vn(px * 0.35, py * 0.6) - 0.5) * 0.16;
      if (yy < 0.7) v += 0.34;
      else if (yy < 1.4) v += 0.14;
      else if (yy > 3) v -= 0.22;
      if (broken && d < split + edge + 0.7) v = 0.8;
      return pick(TILE, v, px, py);
    });
    const ex = 34 + s * 24, ey = y + 2 + drop * 0.1;
    ell(ex, ey, 2.7, 2.7, (nx, ny, q, lx, ly, px, py) => {
      const rr = Math.sqrt(q);
      return pick(TILE, (rr > 0.72 ? 0.62 : rr > 0.45 ? 0.26 : 0.56) - nx * 0.18 - ny * 0.22, px, py);
    });
  }, 0.3);
  const whole = [0, 1, 2, 3, 4].map(i => [-1, 1].map(s => half(i, s, 0, 0, false)));
  // 握った拳（指の節が下）。(34,34)を基準に一度だけ描く
  const fist = part(() => {
    const FY = 34;
    const palm = part(() => {
      poly([[26, FY - 11], [43, FY - 11], [45, FY - 7], [45, FY - 3], [43, FY - 1.6], [25, FY - 1.6], [24, FY - 3], [24, FY - 7]], (lx, ly, x, y) =>
        pick(SKIN, 0.72 - (lx - 34) * 0.014 - (ly - FY + 8) * 0.022 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.08, x, y));
    });
    stamp(palm);
    for (let k = 0; k < 4; k++) {
      const x = 27.2 + k * 5;
      const finger = part(() => {
        tube(x, FY - 4.4, x, FY - 0.8, 2.45, 2.45, SKIN, k < 2 ? 0.12 : 0.02);
        line(x - 1.4, FY - 3.4, x + 1.2, FY - 3.4, SKIN[5]);
        line(x - 1.2, FY - 4, x + 0.8, FY - 4, SKIN[15]);
        dot(x - 1, FY - 0.6, SKIN[14], 2);
      }, 0.3);
      stamp(finger);
    }
    const thumb = part(() => {
      tube(25, FY - 8, 35, FY - 6, 2.5, 2.1, SKIN, 0.14);
      line(33.4, FY - 6.4, 35.4, FY - 5.8, SKIN[17], 2);
      line(28, FY - 8.4, 28.4, FY - 5.6, SKIN[7]);
    }, 0.32);
    stamp(thumb);
  }, 0.24);
  const wrist = part(() => {
    area(30, 20, 39.4, 24, (lx, ly, x, y) => pick(SKIN, round((lx - 29) / 12) * 0.64 + 0.28, x, y));
  });

  function scene(f, ph) {
    let fy, crack = 0, gap = 0;
    if (f < 12) fy = 26 - 6 * Math.sin(f / 12 * PI / 2);
    else if (f < 16) fy = 20;
    else if (f < 19) fy = 20 + (f - 15) * 4;
    else if (f < 34) { fy = 33 + Math.min(5, f - 19); crack = Math.min(5, f - 18); gap = Math.min(1, (f - 18) / 6); }
    else if (f < 42) { const u = (f - 34) / 8; fy = 38 - 12 * u; crack = Math.round(5 * (1 - u)); gap = 1 - u; }
    else fy = 26;
    fy = Math.round(fy);
    stamp(blocks);
    for (let i = 4; i >= 0; i--) {
      const broken = i < crack;
      const drop = broken ? Math.round(gap * (9 - i * 1.6)) : 0;
      for (const s of [-1, 1]) stamp(broken ? half(i, s, drop, 1.8 * gap, true) : whole[i][s < 0 ? 0 : 1]);
    }
    stamp(wrist, 0, fy - 34);
    // 道着の袖
    const sleeve = part(() => {
      poly([[27, 4], [43, 4], [42, fy - 13], [28, fy - 13]], (lx, ly, x, y) => {
        let v = round((lx - 24) / 22) * 0.56 + 0.36;
        const crease = Math.abs(lx - (36 - (ly - 4) * 2 / Math.max(8, fy - 17)));
        if (crease < 0.4) v -= 0.2;
        if ((x + y) % 4 === 0) v -= 0.07;
        return pick(GI, v, x, y);
      });
      area(28, fy - 15, 43, fy - 13, (lx, ly, x, y) => pick(GI, round((lx - 26) / 19) * 0.4 + 0.3, x, y));
      line(28.4, fy - 14.2, 42.6, fy - 14.2, GI[5]);
    });
    stamp(sleeve);
    stamp(fist, 0, fy - 34);
    if (f >= 16 && f < 19) {
      for (const x of [23, 46, 49]) line(x, fy - 15 + (x === 49 ? 3 : 0), x, fy - 4, speed, 2);
    }
    if (f >= 19 && f < 34) {
      const t = (f - 19) / 14;
      [[-20, -14], [-13, -20], [14, -12], [21, -18], [-24, -5], [24, -4]].forEach(([dx, dy], i) => {
        const x = 34 + dx * (0.35 + 0.75 * t), y = 40 + dy * Math.sin(t * PI) + 8 * t * t;
        const a = t * 6 + i;
        const bit = part(() => {
          poly([0, 1, 2, 3].map(k => {
            const r = k % 2 ? 1.6 + (i % 2) * 0.4 : 2.4;
            return [x + Math.cos(a + k * PI / 2) * r, y + Math.sin(a + k * PI / 2) * r];
          }), (lx, ly, px, py) => pick(TILE, 0.56 - (lx - x) * 0.1 - (ly - y) * 0.12 + (i % 2) * 0.12, px, py));
        }, 0.3);
        stamp(bit);
      });
      if (f < 24) { spark(17, 30, 7); spark(52, 29, 7); }
    }
    if (f >= 2 && f < 16) {
      for (let k = 0; k < 2; k++) spark(k ? 53 : 15, k ? 24 - f % 4 : 16 + f % 4, f % 4 < 2 ? 5 : 3, GOLD[2], GOLD[8]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    T = screen;
    scene(f, f * PI / 24);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return karate_tile_break_hi;
},
function(){
const gateball_set_hi = (() => {
  // ゲートボール　12fps・48コマ
  const size = 164, Z = size / 68, PI = Math.PI;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  // 色と質感
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(list, n = 18) {
    const s = list.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (s.length - 1), k = Math.min(s.length - 2, p | 0), t = p - k, a = s[k], b = s[k + 1];
      const mix = sh => Math.round(((a >> sh) & 255) * (1 - t) + ((b >> sh) & 255) * t);
      out[i] = rgb(mix(16), mix(8), mix(0));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = ((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2, 0, 1); }
  // 縦円柱の明るさ（u は左端0〜右端1）
  function round(u) { const n = cl(u * 2 - 1, -1, 1); return lit(n, -0.1, Math.sqrt(1 - n * n)); }

  // 描画先（レイヤー）
  function layer() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const screen = { d: data, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let T = screen;
  function mark(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0; if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1; if (y1 > T.y1) T.y1 = y1;
  }
  const toPx = v => (v + 0.5) * Z - 0.5;
  const toL = p => (p + 0.5) / Z - 0.5;
  // 以下の座標はすべて16bit版と同じ68マス基準。fn は色(数値)か (lx,ly,x,y)=>色
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.ceil(toPx(x0))), xb = Math.min(size - 2, Math.floor(toPx(x1)));
    const ya = Math.max(1, Math.ceil(toPx(y0))), yb = Math.min(size - 2, Math.floor(toPx(y1)));
    if (xa > xb || ya > yb) return;
    const d = T.d, flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      const ly = toL(y);
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn(toL(x), ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
    mark(xa, ya, xb, yb);
  }
  function ell(cx, cy, rx, ry, fn) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return 0;
      return typeof fn === "number" ? fn : fn(nx, ny, q, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias = 0) {
    ell(cx, cy, rx, ry, (nx, ny, q, lx, ly, x, y) => pick(r, lit(nx, ny, Math.sqrt(1 - q)) + bias, x, y));
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const ya = Math.max(1, Math.ceil(toPx(lo))), yb = Math.min(size - 2, Math.floor(toPx(hi)));
    const d = T.d, flat = typeof fn === "number", xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = toL(y);
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(toPx(xs[k]))), xb = Math.min(size - 2, Math.floor(toPx(xs[k + 1])));
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn(toL(x), ly, x, y);
          if (c) d[y * size + x] = c;
        }
        if (xa <= xb) mark(xa, y, xb, y);
      }
    }
  }
  // 太さが変わる棒。fn(s:左右-1〜1, t:始点0〜終点1, lx,ly,x,y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, q = px * px + py * py;
      if (q > r * r) return 0;
      if (typeof fn === "number") return fn;
      const side = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? 1 : -1;
      return fn(side * Math.sqrt(q) / r, t, lx, ly, x, y);
    });
  }
  // 立体的な棒
  function tube(x0, y0, x1, y1, r0, r1, r, bias = 0) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1, ux = -(y1 - y0) / len, uy = (x1 - x0) / len;
    seg(x0, y0, x1, y1, r0, r1, (s, t, lx, ly, x, y) => pick(r, lit(ux * s, uy * s, Math.sqrt(1 - s * s)) + bias, x, y));
  }
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { T.d[y * size + x] = c; mark(x, y, x, y); }
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = toPx(x0), ay = toPx(y0), bx = toPx(x1), by = toPx(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) put(x + i, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 1) {
    const x = Math.round(toPx(lx)), y = Math.round(toPx(ly));
    for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) put(x + i, y + j, c);
  }
  // 色付きの輪郭線を外周に足す
  function seal(L, k = 0.24) {
    const d = L.d, at = [], col = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        const n = d[i - size] || d[i - 1] || d[i + 1] || d[i + size];
        if (n) { at.push(i); col.push(rgb(22 + (n & 255) * k | 0, 10 + ((n >> 8) & 255) * k * 0.85 | 0, 30 + ((n >> 16) & 255) * k | 0)); }
      }
    }
    for (let i = 0; i < at.length; i++) d[at[i]] = col[i];
    L.x0 = xa; L.y0 = ya; L.x1 = xb; L.y1 = yb;
    return L;
  }
  function part(draw, k) {
    const L = layer(), prev = T;
    T = L; draw(); T = prev;
    return seal(L, k);
  }
  // レイヤーを重ねる（移動量は68マス基準）
  function stamp(L, dx = 0, dy = 0) { rows(L, () => dx, dy); }
  // 行ごとに横へずらして重ねる（布や旗のなびき）
  function rows(L, fx, dy = 0) {
    const oy = Math.round(dy * Z), d = T.d;
    for (let sy = L.y0; sy <= L.y1; sy++) {
      const y = sy + oy;
      if (y < 1 || y > size - 2) continue;
      const ox = Math.round(fx(toL(sy)) * Z);
      for (let sx = L.x0; sx <= L.x1; sx++) {
        const c = L.d[sy * size + sx], x = sx + ox;
        if (c && x > 0 && x < size - 1) { d[y * size + x] = c; }
      }
    }
    if (T !== screen) mark(Math.max(1, L.x0 + Math.round(fx(toL(L.y0)) * Z)), Math.max(1, L.y0 + oy), Math.min(size - 2, L.x1 + Math.round(fx(toL(L.y1)) * Z)), Math.min(size - 2, L.y1 + oy));
  }
  // (cx,cy) を支点に回転 a・拡大 kx,ky して重ねる
  function xform(L, a, cx, cy, dx = 0, dy = 0, kx = 1, ky = 1) {
    const px = toPx(cx), py = toPx(cy), tx = Math.round(dx * Z), ty = Math.round(dy * Z), ca = Math.cos(a), sa = Math.sin(a);
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = ((k & 1 ? L.x1 : L.x0) - px) * kx, v = ((k & 2 ? L.y1 : L.y0) - py) * ky;
      const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
      ax = Math.min(ax, X); bx = Math.max(bx, X); ay = Math.min(ay, Y); by = Math.max(by, Y);
    }
    const xa = Math.max(1, Math.floor(ax) - 1), xb = Math.min(size - 2, Math.ceil(bx) + 1);
    const ya = Math.max(1, Math.floor(ay) - 1), yb = Math.min(size - 2, Math.ceil(by) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = x - px - tx, v = y - py - ty;
        const sx = Math.round(px + (u * ca + v * sa) / kx), sy = Math.round(py + (v * ca - u * sa) / ky);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) T.d[y * size + x] = c;
      }
    }
    if (T !== screen) mark(xa, ya, xb, yb);
  }
  // きらめき（r は画素）
  function spark(lx, ly, r, c1 = hex("#ffe27a"), c2 = hex("#ffffff")) {
    const x = Math.round(toPx(lx)), y = Math.round(toPx(ly));
    put(x, y, c2);
    for (let k = 1; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
    if (r > 3) { put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1); }
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, len, f, phase = 0, c1 = hex("#b9c3da"), c2 = hex("#e9eef8")) {
    const n = Math.round(len * Z);
    for (let k = 0; k < n; k++) {
      const u = (((k - f * 2 + phase) % 24) + 24) % 24;
      if (u > 17) continue;
      const q = k / n, sx = Math.round(toPx(x) + (1.6 + q * 3.5) * Math.sin(k * 0.2 - f * PI / 12 + phase));
      const sy = Math.round(toPx(y)) - k, w = u > 3 && u < 13 && q < 0.75 ? 3 : u > 1 && u < 15 ? 2 : 1;
      for (let i = 0; i < w; i++) put(sx + i, sy, i === 0 && w > 1 ? c1 : c2);
      if (w === 1) put(sx, sy, c1);
    }
  }

  const TURF = ramp("0a2c20 14462f 1f7040 369e4a 6cc84e b8ec7e");
  const GATE = ramp("8c8aa6 c3cbdb eef2f8 ffffff");
  const ORANGE = ramp("8a2c10 c24a14 f0741c ff9e30 ffc766");
  const WOOD = ramp("41231b 6d3b23 9a5b31 c4874c e8bb80 ffe0ae");
  const GRIP = ramp("101a44 1c2c66 2a52a8 3b86d8 70c4f0");
  const BRASS = ramp("4a2c06 7a4a10 b8761a e8a82a ffd447 fff3a6");
  const REDB = ramp("4a0616 8a1024 b3192c d92c34 f25545 ff9478");
  const WHITEB = ramp("6a5a6c b89c96 dccfc2 f4ecdc fffaf0 ffffff");
  const WHITE = hex("#ffffff"), spk = hex("#ffd447"), spk2 = hex("#fff3a6");

  const lawn = part(() => {
    ell(34, 53, 28, 8, (nx, ny, q, lx, ly, x, y) => pick(TURF, 0.34 - nx * 0.1 + (h2(x, y) - 0.5) * 0.2, x, y));
    ell(33, 52, 26, 6.6, (nx, ny, q, lx, ly, x, y) => pick(TURF, 0.58 - nx * 0.14 - ny * 0.14 + ((Math.floor((lx + ly) / 7) & 1) ? 0.07 : -0.05) + (h2(x, y >> 1) - 0.5) * 0.24, x, y));
    for (let i = 0; i < 90; i++) {
      const x = 9 + h2(i, 1) * 48, y = 47.4 + h2(i, 2) * 10;
      if (Math.pow((x - 33) / 25, 2) + Math.pow((y - 52) / 6, 2) > 1) continue;
      line(x, y, x + (h2(i, 3) - 0.3) * 1.2, y - 0.8 - h2(i, 4), TURF[h2(i, 5) > 0.5 ? 14 : 5]);
    }
  });
  const rear = part(() => {
    tube(41, 22, 41, 47, 1.8, 1.8, GATE, -0.14);
    for (let y = 26; y < 44; y += 8) area(39.3, y, 42.7, y + 4, (lx, ly, x, y2) => pick(ORANGE, round((lx - 38.6) / 5) * 0.7 + 0.1, x, y2));
  });
  const front = part(() => {
    tube(57, 29, 57, 56, 2, 2, GATE, 0.04);
    tube(41, 21, 57, 28, 2.2, 2.2, GATE, 0.08);
    for (let y = 33; y < 54; y += 8) area(55, y, 59, y + 4, (lx, ly, x, y2) => pick(ORANGE, round((lx - 54.4) / 5.6) * 0.8 + 0.14, x, y2));
    for (let k = 0; k < 3; k++) tube(44 + k * 5, 22.3 + k * 2.2, 46 + k * 5, 23.2 + k * 2.2, 1.65, 1.65, ORANGE, 0.14);
  });
  const sphere = (x, y, R, r) => {
    ell(x, y, r, r, (nx, ny, q, lx, ly, px, py) => {
      let v = lit(nx, ny, Math.sqrt(1 - q)) * 0.78 + 0.12;
      if (ny > 0.6 && q > 0.66) v += 0.12;
      return pick(R, v, px, py);
    });
    ell(x - r * 0.38, y - r * 0.42, r * 0.2, r * 0.17, WHITE);
  };
  const white = part(() => { sphere(13, 47, WHITEB, 5.1); });
  // 打棒（(25,8)が支点）
  const stick = part(() => {
    const shaft = part(() => {
      tube(25, 8, 25, 41, 1.8, 1.8, WOOD, 0.08);
      line(24.2, 20, 24.2, 39, WOOD[15]);
      tube(25, 7, 25, 18, 2.6, 2.6, GRIP, 0.02);
      for (let y = 8.6; y < 18; y += 2) line(22.8, y, 27.2, y + 1.3, GRIP[13]);
      ball(25, 6.4, 3, 2.4, GRIP, 0.06);
    });
    stamp(shaft);
    const head = part(() => {
      area(17, 40, 34, 50, (lx, ly, x, y) => {
        const u = (ly - 40) / 10;
        return pick(WOOD, round(u * 0.9 + 0.05) * 0.7 + 0.16 + Math.sin(ly * 2.6 + vn(lx * 0.2, ly * 0.5) * 6) * 0.09, x, y);
      });
      for (const x of [17, 30]) {
        area(x, 40, x + 4, 50, (lx, ly, px, py) => pick(BRASS, round((ly - 40) / 10) * 0.8 + 0.14 - (lx - x) * 0.02, px, py));
        line(x, 40.4, x + 4, 40.4, BRASS[16]);
      }
      line(22.4, 44.4, 28.6, 44.4, WOOD[3]); line(23.4, 47, 27.6, 47, WOOD[4]);
    });
    stamp(head);
  });

  function scene(f) {
    stamp(lawn);
    stamp(rear);
    let a;
    if (f < 14) a = 0.32 * Math.sin(f / 14 * PI / 2);
    else if (f < 18) a = 0.32 - (f - 13) * 0.11;
    else if (f < 26) a = -0.12 - 0.05 * Math.sin((f - 18) / 8 * PI);
    else if (f < 40) a = -0.12 * (1 - (f - 26) / 14);
    else a = 0;
    let rx = 38, show = true;
    const ry = 49;
    if (f >= 17 && f < 34) { const u = (f - 17) / 16; rx = 38 + 17 * (1 - (1 - u) * (1 - u)); }
    else if (f >= 34 && f < 38) rx = 55;
    else if (f >= 38 && f < 42) show = false;
    stamp(white);
    if (show) {
      const spin = rx * 0.45;
      const red = part(() => {
        sphere(rx, ry, REDB, 5.1);
        // 転がる帯
        const c = Math.cos(spin), s = Math.sin(spin);
        line(rx - 4 * c, ry - 4 * s, rx + 4 * c, ry + 4 * s, REDB[2], 2);
      });
      stamp(red);
    } else {
      const k = f - 38;
      for (const d of [-1, 1]) spark(38 + d * (6 - k), 49, 5);
    }
    stamp(front);
    xform(stick, a, 25, 8);
    if (f >= 16 && f < 20) spark(34, 44, 9);
    if (f >= 19 && f < 34) {
      for (let k = 0; k < 3; k++) {
        const x = rx - 8 - k * 3;
        if (x > 40) { line(x, ry - 3 + k, x + 2, ry - 3 + k, spk, 2); line(x, ry + 3, x + 1.4, ry + 3, spk2, 2); }
      }
    }
    if (f >= 27 && f < 35) spark(55, 15, f > 28 && f < 33 ? 7 : 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    T = screen;
    scene(f, f * PI / 24);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gateball_set_hi;
},
function(){
const stand_up_paddle_hi = (() => {
  // SUPボード　12fps・48コマ
  const size = 164, Z = size / 68, PI = Math.PI;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  // 色と質感
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(list, n = 18) {
    const s = list.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (s.length - 1), k = Math.min(s.length - 2, p | 0), t = p - k, a = s[k], b = s[k + 1];
      const mix = sh => Math.round(((a >> sh) & 255) * (1 - t) + ((b >> sh) & 255) * t);
      out[i] = rgb(mix(16), mix(8), mix(0));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = ((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2, 0, 1); }
  // 縦円柱の明るさ（u は左端0〜右端1）
  function round(u) { const n = cl(u * 2 - 1, -1, 1); return lit(n, -0.1, Math.sqrt(1 - n * n)); }

  // 描画先（レイヤー）
  function layer() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const screen = { d: data, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let T = screen;
  function mark(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0; if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1; if (y1 > T.y1) T.y1 = y1;
  }
  const toPx = v => (v + 0.5) * Z - 0.5;
  const toL = p => (p + 0.5) / Z - 0.5;
  // 以下の座標はすべて16bit版と同じ68マス基準。fn は色(数値)か (lx,ly,x,y)=>色
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.ceil(toPx(x0))), xb = Math.min(size - 2, Math.floor(toPx(x1)));
    const ya = Math.max(1, Math.ceil(toPx(y0))), yb = Math.min(size - 2, Math.floor(toPx(y1)));
    if (xa > xb || ya > yb) return;
    const d = T.d, flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      const ly = toL(y);
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn(toL(x), ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
    mark(xa, ya, xb, yb);
  }
  function ell(cx, cy, rx, ry, fn) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return 0;
      return typeof fn === "number" ? fn : fn(nx, ny, q, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias = 0) {
    ell(cx, cy, rx, ry, (nx, ny, q, lx, ly, x, y) => pick(r, lit(nx, ny, Math.sqrt(1 - q)) + bias, x, y));
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const ya = Math.max(1, Math.ceil(toPx(lo))), yb = Math.min(size - 2, Math.floor(toPx(hi)));
    const d = T.d, flat = typeof fn === "number", xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = toL(y);
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(toPx(xs[k]))), xb = Math.min(size - 2, Math.floor(toPx(xs[k + 1])));
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn(toL(x), ly, x, y);
          if (c) d[y * size + x] = c;
        }
        if (xa <= xb) mark(xa, y, xb, y);
      }
    }
  }
  // 太さが変わる棒。fn(s:左右-1〜1, t:始点0〜終点1, lx,ly,x,y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, q = px * px + py * py;
      if (q > r * r) return 0;
      if (typeof fn === "number") return fn;
      const side = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? 1 : -1;
      return fn(side * Math.sqrt(q) / r, t, lx, ly, x, y);
    });
  }
  // 立体的な棒
  function tube(x0, y0, x1, y1, r0, r1, r, bias = 0) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1, ux = -(y1 - y0) / len, uy = (x1 - x0) / len;
    seg(x0, y0, x1, y1, r0, r1, (s, t, lx, ly, x, y) => pick(r, lit(ux * s, uy * s, Math.sqrt(1 - s * s)) + bias, x, y));
  }
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { T.d[y * size + x] = c; mark(x, y, x, y); }
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = toPx(x0), ay = toPx(y0), bx = toPx(x1), by = toPx(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) put(x + i, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 1) {
    const x = Math.round(toPx(lx)), y = Math.round(toPx(ly));
    for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) put(x + i, y + j, c);
  }
  // 色付きの輪郭線を外周に足す
  function seal(L, k = 0.24) {
    const d = L.d, at = [], col = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        const n = d[i - size] || d[i - 1] || d[i + 1] || d[i + size];
        if (n) { at.push(i); col.push(rgb(22 + (n & 255) * k | 0, 10 + ((n >> 8) & 255) * k * 0.85 | 0, 30 + ((n >> 16) & 255) * k | 0)); }
      }
    }
    for (let i = 0; i < at.length; i++) d[at[i]] = col[i];
    L.x0 = xa; L.y0 = ya; L.x1 = xb; L.y1 = yb;
    return L;
  }
  function part(draw, k) {
    const L = layer(), prev = T;
    T = L; draw(); T = prev;
    return seal(L, k);
  }
  // レイヤーを重ねる（移動量は68マス基準）
  function stamp(L, dx = 0, dy = 0) { rows(L, () => dx, dy); }
  // 行ごとに横へずらして重ねる（布や旗のなびき）
  function rows(L, fx, dy = 0) {
    const oy = Math.round(dy * Z), d = T.d;
    for (let sy = L.y0; sy <= L.y1; sy++) {
      const y = sy + oy;
      if (y < 1 || y > size - 2) continue;
      const ox = Math.round(fx(toL(sy)) * Z);
      for (let sx = L.x0; sx <= L.x1; sx++) {
        const c = L.d[sy * size + sx], x = sx + ox;
        if (c && x > 0 && x < size - 1) { d[y * size + x] = c; }
      }
    }
    if (T !== screen) mark(Math.max(1, L.x0 + Math.round(fx(toL(L.y0)) * Z)), Math.max(1, L.y0 + oy), Math.min(size - 2, L.x1 + Math.round(fx(toL(L.y1)) * Z)), Math.min(size - 2, L.y1 + oy));
  }
  // (cx,cy) を支点に回転 a・拡大 kx,ky して重ねる
  function xform(L, a, cx, cy, dx = 0, dy = 0, kx = 1, ky = 1) {
    const px = toPx(cx), py = toPx(cy), tx = Math.round(dx * Z), ty = Math.round(dy * Z), ca = Math.cos(a), sa = Math.sin(a);
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = ((k & 1 ? L.x1 : L.x0) - px) * kx, v = ((k & 2 ? L.y1 : L.y0) - py) * ky;
      const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
      ax = Math.min(ax, X); bx = Math.max(bx, X); ay = Math.min(ay, Y); by = Math.max(by, Y);
    }
    const xa = Math.max(1, Math.floor(ax) - 1), xb = Math.min(size - 2, Math.ceil(bx) + 1);
    const ya = Math.max(1, Math.floor(ay) - 1), yb = Math.min(size - 2, Math.ceil(by) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = x - px - tx, v = y - py - ty;
        const sx = Math.round(px + (u * ca + v * sa) / kx), sy = Math.round(py + (v * ca - u * sa) / ky);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) T.d[y * size + x] = c;
      }
    }
    if (T !== screen) mark(xa, ya, xb, yb);
  }
  // きらめき（r は画素）
  function spark(lx, ly, r, c1 = hex("#ffe27a"), c2 = hex("#ffffff")) {
    const x = Math.round(toPx(lx)), y = Math.round(toPx(ly));
    put(x, y, c2);
    for (let k = 1; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
    if (r > 3) { put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1); }
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, len, f, phase = 0, c1 = hex("#b9c3da"), c2 = hex("#e9eef8")) {
    const n = Math.round(len * Z);
    for (let k = 0; k < n; k++) {
      const u = (((k - f * 2 + phase) % 24) + 24) % 24;
      if (u > 17) continue;
      const q = k / n, sx = Math.round(toPx(x) + (1.6 + q * 3.5) * Math.sin(k * 0.2 - f * PI / 12 + phase));
      const sy = Math.round(toPx(y)) - k, w = u > 3 && u < 13 && q < 0.75 ? 3 : u > 1 && u < 15 ? 2 : 1;
      for (let i = 0; i < w; i++) put(sx + i, sy, i === 0 && w > 1 ? c1 : c2);
      if (w === 1) put(sx, sy, c1);
    }
  }

  const SEA = ramp("14326a 2a52a8 3b86d8 70c4f0 a8defa cdeeff ffffff");
  const BOARD = ramp("8c7c8c b8a8a0 d9ccbc f0e6d4 fff8ea ffffff");
  const ORANGE = ramp("8a2c10 c24a14 f0741c ff9e30 ffc766 fff3a6");
  const PAD = ramp("101a44 1c2c66 2a52a8 3b86d8 70c4f0");
  const METAL = ramp("3b3f52 61677e 9099ad c3cbdb eef2f8 ffffff");
  const BLADE = ramp("4a0616 8a1024 b3192c d92c34 f25545 ff9478");
  const GRIP = ramp("0c0a12 17131f 2c2838 47435a 61677e");
  const WHITE = hex("#ffffff");

  const board = part(() => {
    poly([[5, 45], [7, 43], [10, 41], [15, 39.2], [20, 38], [33, 37], [46, 37], [52, 38], [56, 39], [60, 41], [63, 43], [60, 46], [56, 49], [50, 51], [44, 52], [20, 52], [14, 51], [10, 50], [7, 47.6]], (lx, ly, x, y) => {
      if (ly > 48.6) return pick(ORANGE, 0.42 - (ly - 48.6) * 0.06 - (lx - 34) * 0.004, x, y);
      if (ly > 47.2) return pick(ORANGE, 0.7 - (lx - 34) * 0.004, x, y);
      return pick(BOARD, 0.72 - (lx - 34) * 0.006 - (ly - 42) * 0.016 + (ly < 39.6 ? 0.22 : 0), x, y);
    });
    // オレンジの流線模様
    poly([[10, 45], [16, 42], [50, 41], [58, 43], [50, 46], [18, 48]], (lx, ly, x, y) => {
      const s = ((lx + ly * 0.8) % 12 + 12) % 12;
      return s < 2.6 ? pick(ORANGE, 0.66 - (ly - 42) * 0.04, x, y) : s > 3.4 && s < 4 ? ORANGE[13] : 0;
    });
    // 滑り止めの足置き
    poly([[22, 43], [23.4, 42], [39, 41], [40.4, 42], [41, 46.4], [39.6, 47.2], [24, 48], [22.8, 47]], (lx, ly, x, y) => {
      const a = ((x + y) % 5) === 0 || ((x - y + 160) % 5) === 0;
      return pick(PAD, a ? 0.3 : 0.62 - (ly - 43) * 0.04, x, y);
    });
    ell(52, 43.5, 3.2, 2.1, (nx, ny, q, lx, ly, x, y) => pick(ORANGE, q < 0.3 ? 0.9 : 0.56 - nx * 0.2 - ny * 0.3, x, y));
    line(10, 41.4, 20, 38.4, WHITE); line(20, 38.4, 46, 37.4, WHITE);
  });
  const boardL = layer();

  function scene(f, ph) {
    const bob = Math.sin(ph * 2) * 1.6;
    const tilt = 0.04 * Math.sin(ph * 2 + 1.3);
    const sea = x => 47 + 1.8 * Math.sin(x * 0.3 + ph * 4);
    // 奥の波
    const rear = part(() => {
      area(6, 42, 62, 59, (lx, ly, x, y) => {
        const w = 45 + 2 * Math.sin(lx * 0.28 - ph * 4 + 1.5);
        if (ly < w) return 0;
        if (ly < w + 0.7) return SEA[17];
        if (ly < w + 1.5) return SEA[14];
        const r = Math.sin(lx * 0.6 - ph * 4 + Math.sin(ly * 0.8) * 2);
        return pick(SEA, 0.52 - (ly - w) * 0.018 + (r > 0.85 ? 0.2 : 0), x, y);
      });
    });
    stamp(rear);
    xform(board, -0.16 + tilt, 34, 44, 0, bob);
    // 櫂
    const st = Math.sin(ph * 2 - 0.6);
    const top = [27 - 9 * st, 9 + Math.abs(st)];
    const tip = [39 + 9 * st, 43 + 3 * Math.cos(ph * 2 - 0.6)];
    const dx = tip[0] - top[0], dy = tip[1] - top[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const shaft = part(() => {
      tube(top[0], top[1], tip[0], tip[1], 1.6, 1.6, METAL, 0.04);
      line(top[0] - uy * -0.6, top[1] - 0.6 * ux, tip[0] - ux * 8 + uy * 0.6, tip[1] - uy * 8 - ux * 0.6, METAL[17]);
      tube(top[0] - uy * 4, top[1] + ux * 4, top[0] + uy * 4, top[1] - ux * 4, 1.9, 1.9, GRIP, 0.16);
      for (const k of [0.26, 0.32]) {
        const mx = top[0] + dx * k, my = top[1] + dy * k;
        line(mx - uy * 1.6, my + ux * 1.6, mx + uy * 1.6, my - ux * 1.6, GRIP[9], 2);
      }
    });
    stamp(shaft);
    const blade = part(() => {
      const shade = (s, t, lx, ly, x, y) => pick(BLADE, 0.66 - s * 0.24, x, y);
      seg(tip[0], tip[1], tip[0] + ux * 5, tip[1] + uy * 5, 2, 5, shade);
      seg(tip[0] + ux * 5, tip[1] + uy * 5, tip[0] + ux * 9, tip[1] + uy * 9, 5, 4, shade);
      tube(tip[0] + ux * 1.4, tip[1] + uy * 1.4, tip[0] + ux * 9.4, tip[1] + uy * 9.4, 1.2, 0.8, BLADE, 0.3);
      line(tip[0] + ux * 4 - uy * 3, tip[1] + uy * 4 + ux * 3, tip[0] + ux * 9 - uy * 2.4, tip[1] + uy * 9 + ux * 2.4, WHITE);
    });
    stamp(blade);
    // 手前の波
    const near = part(() => {
      area(5, 44, 63, 62, (lx, ly, x, y) => {
        const w = sea(lx) + 9;
        if (ly < w) return 0;
        if (Math.abs(lx - 34) > 29 - Math.max(0, ly - 56) * 2) return 0;
        if (ly < w + 0.7) return WHITE;
        if (ly < w + 1.6) return SEA[15];
        const r = Math.sin(lx * 0.3 + ph * 4 + 2.4 + ly * 0.2);
        if (ly > 59) return pick(SEA, r > 0.6 ? 0.34 : 0.18, x, y);
        let v = 0.46 - (ly - w) * 0.016 + r * 0.12;
        if (Math.abs(Math.sin(lx * 0.3 + ph * 4 + 4 - ly * 0.5)) > 0.97 && r > -0.3) v += 0.28;
        return pick(SEA, v, x, y);
      });
    });
    stamp(near);
    // 飛沫
    const bx = tip[0] + ux * 6;
    for (let k = 0; k < 8; k++) {
      const t = (f + k * 3) % 12;
      const s = k % 2 ? 1 : -1;
      const x = Math.min(60, bx + s * (3 + t * 0.8 + k % 3)), y = sea(bx) + 8 - Math.sin(t / 12 * PI) * (6 + k % 3 * 3);
      const drop = part(() => { ball(x, y, t > 8 ? 0.6 : 1.1, t > 8 ? 0.7 : 1.3, SEA, 0.34); }, 0.55);
      stamp(drop);
    }
    if (f % 24 < 8) spark(53, 18, f % 24 > 1 && f % 24 < 6 ? 7 : 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    T = screen;
    scene(f, f * PI / 24);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stand_up_paddle_hi;
},
function(){
const semaphore_signal_hi = (() => {
  // 腕木式信号機　12fps・48コマ
  const size = 164, Z = size / 68, PI = Math.PI;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  // 色と質感
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(list, n = 18) {
    const s = list.split(" ").map(h => parseInt(h, 16)), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (s.length - 1), k = Math.min(s.length - 2, p | 0), t = p - k, a = s[k], b = s[k + 1];
      const mix = sh => Math.round(((a >> sh) & 255) * (1 - t) + ((b >> sh) & 255) * t);
      out[i] = rgb(mix(16), mix(8), mix(0));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = ((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * (r.length - 1) + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 左上光源
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.2, 0, 1); }
  // 縦円柱の明るさ（u は左端0〜右端1）
  function round(u) { const n = cl(u * 2 - 1, -1, 1); return lit(n, -0.1, Math.sqrt(1 - n * n)); }

  // 描画先（レイヤー）
  function layer() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const screen = { d: data, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let T = screen;
  function mark(x0, y0, x1, y1) {
    if (x0 < T.x0) T.x0 = x0; if (y0 < T.y0) T.y0 = y0;
    if (x1 > T.x1) T.x1 = x1; if (y1 > T.y1) T.y1 = y1;
  }
  const toPx = v => (v + 0.5) * Z - 0.5;
  const toL = p => (p + 0.5) / Z - 0.5;
  // 以下の座標はすべて16bit版と同じ68マス基準。fn は色(数値)か (lx,ly,x,y)=>色
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.ceil(toPx(x0))), xb = Math.min(size - 2, Math.floor(toPx(x1)));
    const ya = Math.max(1, Math.ceil(toPx(y0))), yb = Math.min(size - 2, Math.floor(toPx(y1)));
    if (xa > xb || ya > yb) return;
    const d = T.d, flat = typeof fn === "number";
    for (let y = ya; y <= yb; y++) {
      const ly = toL(y);
      for (let x = xa; x <= xb; x++) {
        const c = flat ? fn : fn(toL(x), ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
    mark(xa, ya, xb, yb);
  }
  function ell(cx, cy, rx, ry, fn) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, q = nx * nx + ny * ny;
      if (q > 1) return 0;
      return typeof fn === "number" ? fn : fn(nx, ny, q, lx, ly, x, y);
    });
  }
  function ball(cx, cy, rx, ry, r, bias = 0) {
    ell(cx, cy, rx, ry, (nx, ny, q, lx, ly, x, y) => pick(r, lit(nx, ny, Math.sqrt(1 - q)) + bias, x, y));
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const ya = Math.max(1, Math.ceil(toPx(lo))), yb = Math.min(size - 2, Math.floor(toPx(hi)));
    const d = T.d, flat = typeof fn === "number", xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = toL(y);
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(toPx(xs[k]))), xb = Math.min(size - 2, Math.floor(toPx(xs[k + 1])));
        for (let x = xa; x <= xb; x++) {
          const c = flat ? fn : fn(toL(x), ly, x, y);
          if (c) d[y * size + x] = c;
        }
        if (xa <= xb) mark(xa, y, xb, y);
      }
    }
  }
  // 太さが変わる棒。fn(s:左右-1〜1, t:始点0〜終点1, lx,ly,x,y)
  function seg(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, q = px * px + py * py;
      if (q > r * r) return 0;
      if (typeof fn === "number") return fn;
      const side = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? 1 : -1;
      return fn(side * Math.sqrt(q) / r, t, lx, ly, x, y);
    });
  }
  // 立体的な棒
  function tube(x0, y0, x1, y1, r0, r1, r, bias = 0) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1, ux = -(y1 - y0) / len, uy = (x1 - x0) / len;
    seg(x0, y0, x1, y1, r0, r1, (s, t, lx, ly, x, y) => pick(r, lit(ux * s, uy * s, Math.sqrt(1 - s * s)) + bias, x, y));
  }
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { T.d[y * size + x] = c; mark(x, y, x, y); }
  }
  // 画素単位の線（w は画素の太さ）
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = toPx(x0), ay = toPx(y0), bx = toPx(x1), by = toPx(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) put(x + i, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 1) {
    const x = Math.round(toPx(lx)), y = Math.round(toPx(ly));
    for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) put(x + i, y + j, c);
  }
  // 色付きの輪郭線を外周に足す
  function seal(L, k = 0.24) {
    const d = L.d, at = [], col = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1);
    const ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        const n = d[i - size] || d[i - 1] || d[i + 1] || d[i + size];
        if (n) { at.push(i); col.push(rgb(22 + (n & 255) * k | 0, 10 + ((n >> 8) & 255) * k * 0.85 | 0, 30 + ((n >> 16) & 255) * k | 0)); }
      }
    }
    for (let i = 0; i < at.length; i++) d[at[i]] = col[i];
    L.x0 = xa; L.y0 = ya; L.x1 = xb; L.y1 = yb;
    return L;
  }
  function part(draw, k) {
    const L = layer(), prev = T;
    T = L; draw(); T = prev;
    return seal(L, k);
  }
  // レイヤーを重ねる（移動量は68マス基準）
  function stamp(L, dx = 0, dy = 0) { rows(L, () => dx, dy); }
  // 行ごとに横へずらして重ねる（布や旗のなびき）
  function rows(L, fx, dy = 0) {
    const oy = Math.round(dy * Z), d = T.d;
    for (let sy = L.y0; sy <= L.y1; sy++) {
      const y = sy + oy;
      if (y < 1 || y > size - 2) continue;
      const ox = Math.round(fx(toL(sy)) * Z);
      for (let sx = L.x0; sx <= L.x1; sx++) {
        const c = L.d[sy * size + sx], x = sx + ox;
        if (c && x > 0 && x < size - 1) { d[y * size + x] = c; }
      }
    }
    if (T !== screen) mark(Math.max(1, L.x0 + Math.round(fx(toL(L.y0)) * Z)), Math.max(1, L.y0 + oy), Math.min(size - 2, L.x1 + Math.round(fx(toL(L.y1)) * Z)), Math.min(size - 2, L.y1 + oy));
  }
  // (cx,cy) を支点に回転 a・拡大 kx,ky して重ねる
  function xform(L, a, cx, cy, dx = 0, dy = 0, kx = 1, ky = 1) {
    const px = toPx(cx), py = toPx(cy), tx = Math.round(dx * Z), ty = Math.round(dy * Z), ca = Math.cos(a), sa = Math.sin(a);
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = ((k & 1 ? L.x1 : L.x0) - px) * kx, v = ((k & 2 ? L.y1 : L.y0) - py) * ky;
      const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
      ax = Math.min(ax, X); bx = Math.max(bx, X); ay = Math.min(ay, Y); by = Math.max(by, Y);
    }
    const xa = Math.max(1, Math.floor(ax) - 1), xb = Math.min(size - 2, Math.ceil(bx) + 1);
    const ya = Math.max(1, Math.floor(ay) - 1), yb = Math.min(size - 2, Math.ceil(by) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = x - px - tx, v = y - py - ty;
        const sx = Math.round(px + (u * ca + v * sa) / kx), sy = Math.round(py + (v * ca - u * sa) / ky);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) T.d[y * size + x] = c;
      }
    }
    if (T !== screen) mark(xa, ya, xb, yb);
  }
  // きらめき（r は画素）
  function spark(lx, ly, r, c1 = hex("#ffe27a"), c2 = hex("#ffffff")) {
    const x = Math.round(toPx(lx)), y = Math.round(toPx(ly));
    put(x, y, c2);
    for (let k = 1; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
    if (r > 3) { put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1); }
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, len, f, phase = 0, c1 = hex("#b9c3da"), c2 = hex("#e9eef8")) {
    const n = Math.round(len * Z);
    for (let k = 0; k < n; k++) {
      const u = (((k - f * 2 + phase) % 24) + 24) % 24;
      if (u > 17) continue;
      const q = k / n, sx = Math.round(toPx(x) + (1.6 + q * 3.5) * Math.sin(k * 0.2 - f * PI / 12 + phase));
      const sy = Math.round(toPx(y)) - k, w = u > 3 && u < 13 && q < 0.75 ? 3 : u > 1 && u < 15 ? 2 : 1;
      for (let i = 0; i < w; i++) put(sx + i, sy, i === 0 && w > 1 ? c1 : c2);
      if (w === 1) put(sx, sy, c1);
    }
  }

  const IRON = ramp("0c0a12 17131f 2c2838 47435a 61677e 9099ad c3cbdb");
  const STONE = ramp("3b3f52 61677e 9099ad c3cbdb eef2f8");
  const RED = ramp("4a0616 8a1024 b3192c d92c34 f25545 ff9478");
  const PAINT = ramp("8c6e6e b89c92 d9c6b4 f0e4d0 fff8ea ffffff");
  const GRN = ramp("14462f 1f7040 369e4a 6cc84e b8ec7e e4ffbc");
  const RLAMP = ramp("4a0616 8a1024 d02432 ee4a3e ff8a6c ffd8d0");
  const BRASS = ramp("7a4a10 b8761a e8a82a ffd447 fff3a6");
  const WHITE = hex("#ffffff"), rust = hex("#6d3b23");

  // 塗装した鉄の質感
  const iron = (x0, w, bias = 0) => (lx, ly, x, y) =>
    pick(IRON, round((lx - x0) / w) * 0.62 + 0.14 + bias + (vn(x * 0.5, y * 0.2) - 0.5) * 0.12, x, y);

  const base = part(() => {
    area(12, 56, 38, 62, (lx, ly, x, y) => {
      let v = 0.56 - (lx - 25) * 0.008 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.2;
      if (ly < 57.6 || lx < 13) v += 0.26;
      else if (ly > 60.6 || lx > 37) v -= 0.26;
      return pick(STONE, v, x, y);
    });
    poly([[18, 56], [22, 48], [28, 48], [32, 56]], iron(18, 15, 0.04));
    for (const x of [21.4, 28.6]) ball(x, 54, 1, 1, IRON, 0.3);
  });
  const pole = part(() => {
    area(22, 9, 29, 51, iron(21.4, 8.2, 0.06));
    for (const y of [30, 44]) area(21, y, 30, y + 2, iron(20.6, 10, 0.24));
    for (let y = 12; y < 48; y += 4) dot(24, y, IRON[13], 2);
    for (const [x, y] of [[27.4, 40], [26.6, 46.6], [27.8, 25]]) { dot(x, y, rust, 2); dot(x, y + 0.8, rust); }
    ell(25.5, 7, 4.1, 2.5, (nx, ny, q, lx, ly, x, y) => pick(IRON, 0.52 - nx * 0.3 - ny * 0.3, x, y));
    poly([[23, 6], [25.5, 1.8], [28, 6]], iron(22.6, 6, 0.14));
    ball(25.5, 2.6, 1.1, 1.1, BRASS, 0.1);
  });
  const ladder = part(() => {
    for (const x of [13, 18]) tube(x, 27, x, 55.6, 0.55, 0.55, IRON, 0.2);
    for (let y = 30; y < 55; y += 5) tube(13, y, 18, y, 0.45, 0.45, IRON, 0.36);
    tube(18, 30, 22, 30, 0.45, 0.45, IRON, 0.2); tube(18, 50, 22, 50, 0.45, 0.45, IRON, 0.2);
  }, 0.4);
  const lampbox = part(() => {
    area(9, 14, 19, 27, iron(8.4, 11.4, 0.06));
    area(17, 18, 23, 22, iron(16, 8));
    poly([[8, 14], [20, 14], [17, 10], [11, 10]], iron(7, 15, 0.14));
    area(12, 8, 16, 10.4, iron(11.6, 4.8, 0.1));
    ball(14, 7.8, 1.4, 1, BRASS, 0);
    for (const [x, y] of [[10.4, 15.4], [17.6, 15.4], [10.4, 25.6], [17.6, 25.6]]) dot(x, y, IRON[14], 2);
    ell(14, 20.5, 5, 5, (nx, ny, q, lx, ly, x, y) => pick(BRASS, 0.44 - nx * 0.3 - ny * 0.34, x, y));
  });
  const lamps = [RLAMP, GRN].map(R => part(() => {
    ell(14, 20.5, 4.1, 4.1, (nx, ny, q, lx, ly, x, y) => {
      const rr = Math.sqrt(q);
      let v = 0.82 - rr * 0.46 - nx * 0.08 - ny * 0.12;
      if (rr > 0.5 && rr < 0.62) v -= 0.14;
      return pick(R, v, x, y);
    });
    ell(12.2, 18.8, 1.1, 1, WHITE);
    dot(13.6, 17.4, WHITE);
    dot(15.6, 22.4, R[14], 2);
  }, 0.3));
  const arm = part(() => {
    poly([[24, 15], [58, 14], [59.6, 14.6], [61, 16], [61, 25], [59.6, 25.6], [58, 26], [24, 25]], (lx, ly, x, y) => {
      let v = 0.66 - (ly - 20) * 0.04 + (vn(x * 0.15, y * 0.8) - 0.5) * 0.1;
      if (ly < 16) v += 0.2;
      else if (ly > 23.4) v -= 0.26;
      return pick(lx > 46 && lx < 52 ? PAINT : RED, v, x, y);
    });
    line(27, 17, 45, 16.4, RED[15]);
    line(46, 14.6, 46, 25.6, RED[2]); line(52, 14.4, 52, 25.8, RED[2]);
    for (const x of [34, 42, 58]) for (const y of [17, 23]) { dot(x, y, RED[3], 2); dot(x - 0.4, y - 0.4, RED[16]); }
  });
  const hub = part(() => {
    ell(26, 20, 4.1, 4.1, (nx, ny, q, lx, ly, x, y) => pick(IRON, 0.52 - nx * 0.3 - ny * 0.34, x, y));
    ball(26, 20, 1.8, 1.8, BRASS, 0.04);
    for (let k = 0; k < 4; k++) dot(26 + Math.cos(k * PI / 2 + 0.8) * 2.9, 20 + Math.sin(k * PI / 2 + 0.8) * 2.9, IRON[15], 2);
  });

  function scene(f, ph) {
    let u = 0;
    if (f >= 14 && f < 22) u = (f - 13) / 8;
    else if (f >= 22 && f < 38) u = 1;
    else if (f >= 38 && f < 46) u = 1 - (f - 37) / 8;
    const bounce = f >= 22 && f < 26 ? [0.08, -0.05, 0.03, 0][f - 22] : 0;
    const a = 0.78 * (u * u * (3 - 2 * u) + bounce);
    const go = u > 0.6;
    stamp(base);
    stamp(pole);
    stamp(ladder);
    stamp(lampbox);
    stamp(lamps[go ? 1 : 0]);
    // 灯の光線
    const r = f % 8 < 4 ? 0 : 1.4;
    const R = go ? GRN : RLAMP;
    for (const [dx, dy] of [[-1, 0], [-0.7, -0.7], [-0.7, 0.7]]) {
      line(14 + dx * 6.4, 20.5 + dy * 6.4, 14 + dx * (8.6 + r), 20.5 + dy * (8.6 + r), R[13], 2);
    }
    xform(arm, a, 26, 20);
    stamp(hub);
    // 操作の鉄線とてこ
    const pull = u * 4;
    const wire = part(() => {
      tube(30, 22 + pull, 30, 50 + pull, 0.45, 0.45, IRON, 0.3);
      tube(30, 50, 36, 47 + pull * 1.5, 1, 1, STONE, 0.04);
      ball(36, 47 + pull * 1.5, 2.7, 2.7, RED, 0.04);
      ball(30, 50, 1.4, 1.4, IRON, 0.3);
    });
    stamp(wire);
    if ((f >= 22 && f < 28) || f < 6) spark(50, go ? 9 : 36, f % 4 < 2 ? 7 : 4, R[13]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    T = screen;
    scene(f, f * PI / 24);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return semaphore_signal_hi;
},
function(){
const lawn_sprinkler_hi = (() => {
  // スプリンクラー　12fps・48コマ
  const S = 76, P = 4, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  // 色
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  function ramp(list, steps) {
    const src = list.split(" ").map(hex), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(r, v, x, y, d) {
    const k = Math.floor((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 光源は左上
  function light(nx, ny, nz, gloss) {
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2;
    const s = -0.29 * nx - 0.36 * ny + 0.887 * nz;
    if (s > 0.9) v += (s - 0.9) * (gloss === undefined ? 1.8 : gloss);
    if (nx * 0.62 + ny * 0.78 > 0.72) v += 0.08;
    return v;
  }

  // 層
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const F = { d: fb, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let cur = F;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function toPx(u, v) {
    const cx = u - OX, cy = v - OY;
    return [(OX + TX + cx * CA - cy * SA + P + 0.5) * Z, (OY + TY + cx * SA + cy * CA + P + 0.5) * Z];
  }
  function setPx(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    cur.d[y * size + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // 設計座標の範囲を画素ごとに塗る。over=true は描いてある所だけ
  function area(u0, v0, u1, v1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = toPx(k & 1 ? u1 : u0, k & 2 ? v1 : v0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(size - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(size - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - P - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < u0 || u > u1 || v < v0 || v > v1) continue;
        if (over && !cur.d[y * size + x]) continue;
        const c = fn(u, v, x, y);
        if (c) setPx(x, y, c);
      }
    }
  }
  function box(u0, v0, u1, v1, col, over) {
    area(u0, v0, u1, v1, typeof col === "function" ? col : () => col, over);
  }
  // 16bit版と同じマス指定の矩形
  function R(x, y, w, h, col, over) { box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, over); }
  function ell(cx, cy, rx, ry, col, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof col === "number") return col;
      const nz = Math.sqrt(1 - d);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, col, over) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - u, py = y0 + t * dy - v, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof col === "number") return col;
      const s = Math.sqrt(d2) / r, side = (u - x0) * -dy + (v - y0) * dx >= 0 ? s : -s;
      const nx = (-dy / len) * side, ny = (dx / len) * side, nz = Math.sqrt(1 - s * s);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz, t, side);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  function poly(p, col, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(u, v, x, y) : col) : 0;
    }, over);
  }
  // 角丸の面取り箱。d は縁からの距離、nx ny は縁の向き
  function rr(x0, y0, x1, y1, rad, col, bev, over) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, b = bev || 1.6;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      const ax = Math.abs(u - mx) - (hw - rad), ay = Math.abs(v - my) - (hh - rad);
      const qx = Math.max(ax, 0), qy = Math.max(ay, 0), d = Math.hypot(qx, qy) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (-d < b) {
        const k = 1 + d / b, l = Math.hypot(qx, qy);
        if (l > 0) { nx = qx / l; ny = qy / l; } else if (ax > ay) nx = 1; else ny = 1;
        nx *= k * (u < mx ? -1 : 1); ny *= k * (v < my ? -1 : 1);
      }
      if (typeof col === "function") return col(u, v, x, y, -d, nx, ny);
      return sh(col, 0.55 - nx * 0.22 - ny * 0.34 + ((mx - u) / hw + (my - v) / hh) * 0.07, x, y);
    }, over);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w) {
    const a = toPx(x0, y0), b = toPx(x1, y1), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (k - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (k - 1) / 2);
      for (let j = 0; j < k * k; j++) setPx(x + (j % k), y + ((j / k) | 0), c);
    }
  }
  function dot(u, v, c, w) { line(u, v, u, v, c, w); }
  function ink(c, k) { return pack((18 + (c & 255) * k) | 0, (9 + ((c >> 8) & 255) * k * 0.85) | 0, (27 + ((c >> 16) & 255) * k) | 0); }
  function outline(L) {
    const d = L.d, add = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1), ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        let n;
        if ((n = d[i - size])) add.push(i, ink(n, 0.17));
        else if ((n = d[i - 1]) || (n = d[i + 1])) add.push(i, ink(n, 0.23));
        else if ((n = d[i + size])) add.push(i, ink(n, 0.32));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = size; L.y0 = size; L.x1 = -1; L.y1 = -1;
  }
  // 層を重ねる。dx dy は設計座標の移動量
  function put(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x + ox, y + oy, c);
      }
    }
  }
  // 支点(ox,oy)で回して重ねる
  function putRot(L, a, ox, oy, tx, ty) {
    const px = (ox + P + 0.5) * Z, py = (oy + P + 0.5) * Z, mx = Math.round((tx || 0) * Z), my = Math.round((ty || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? L.x1 + 1 : L.x0) - px, dy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + mx + dx * ca - dy * sa, Y = py + my + dx * sa + dy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) setPx(x, y, c);
      }
    }
  }
  // 初期化時に一度だけ描く部品
  function bake(fn, plain) {
    const L = mk(), back = cur, t = [CA, SA, OX, OY, TX, TY];
    cur = L; xf();
    fn();
    if (!plain) outline(L);
    cur = back; [CA, SA, OX, OY, TX, TY] = t;
    return L;
  }
  // 毎コマ描く部品（輪郭付き）
  const pool = [];
  let depth = 0;
  function grp(fn) {
    const L = pool[depth] || (pool[depth] = mk()), back = cur;
    depth++; cur = L;
    fn();
    outline(L);
    cur = back; depth--;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x, y, c);
      }
    }
    wipe(L);
  }
  // 輪郭なしの光（最後に重ねる）
  function glint(u, v, c, w) {
    const p = toPx(u, v), k = w || 2;
    post.push([Math.floor(p[0] - (k - 1) / 2), Math.floor(p[1] - (k - 1) / 2), c, k]);
  }
  function spark(u, v, r, c, c2) {
    const p = toPx(u, v), x = Math.floor(p[0]), y = Math.floor(p[1]), n = Math.round(r * Z), w = c2 || 0xffffffff;
    post.push([x - 1, y - 1, w, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k <= n * 0.55 ? w : c;
      post.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
    }
    for (let k = 2; k <= n * 0.35; k++) post.push([x - k, y - k, c, 1], [x + k, y - k, c, 1], [x - k, y + k, c, 1], [x + k, y + k, c, 1]);
  }
  let maskMap = null;
  function setMask(pred) {
    maskMap = new Uint8Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) maskMap[y * size + x] = pred((x + 0.5) / Z - P - 0.5, (y + 0.5) / Z - P - 0.5) ? 1 : 0;
    }
    const m = maskMap.slice();
    for (let i = size; i < size * (size - 1); i++) if (!m[i] && (m[i - 1] || m[i + 1] || m[i - size] || m[i + size])) maskMap[i] = 2;
  }
  function begin() { wipe(F); post.length = 0; cur = F; depth = 0; xf(); }
  function finish() {
    data.set(fb);
    if (maskMap) {
      const edge = hex("251728");
      for (let i = 0; i < size * size; i++) if (maskMap[i] !== 1) data[i] = maskMap[i] === 2 ? edge : 0;
    }
    for (const q of post) {
      for (let j = 0; j < q[3] * q[3]; j++) {
        const x = q[0] + (j % q[3]), y = q[1] + ((j / q[3]) | 0);
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1 && (!maskMap || maskMap[y * size + x] === 1)) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  // 共通の色階調
  const INK = hex("251728"), WHITE = hex("ffffff");
  const RED = ramp("3a0714 6e0f1e a3162a d02432 ec3d3c ff7a64 ffc4ac");
  const GOLD = ramp("4a2608 8a5412 cf8d1e ffcb3d fff09a fffbe4");
  const BRASS = ramp("3a2208 6e4410 a86e18 d89a28 f4c84c ffee9a fffbe4");
  const STEEL = ramp("26243a 4a4a63 6f7590 9aa4bd c6d0e2 eef3fc ffffff");
  const IRON = ramp("0c0a16 1c1928 2e2a3e 4a4a63 6f7590 9aa4bd");
  const GREEN = ramp("0c2a22 17472f 23703a 3a9e42 6cca48 b6ee6a eaffc4");
  const BLUE = ramp("121a42 1c2a5e 2b4c96 3579cc 5cb4ee b4e8ff ffffff");
  const TEAL = ramp("06202c 0f3d4a 16687a 22a0a4 55d6c4 b8fbe6 f0fff8");
  const PURPLE = ramp("1c0e36 33195a 59307e 8a4aa6 c46cc0 f4a6d8 fff0fa");
  const WOOD = ramp("241009 3e2019 6b3620 9a5529 c67c3a e8ac5c fbd891");
  const SKIN = ramp("5a3430 8a5a48 b8805e d9a47e f6cda0 ffe9cc fff8ea");
  const ORANGE = ramp("4a1c0c 8a3412 c4551a f07e22 ffab3d ffd57a fff6b0");
  const PAPER = ramp("7a7894 a8a6c0 d0cee0 ece9f2 faf8fc ffffff");

  const lawn = bake(() => {
    ell(34, 56, 29, 8.4, (u, v, x, y, nx, ny) => {
      const blade = vn(u * 2.6, v * 1.1) - 0.5;
      let k = 0.48 - ny * 0.22 - nx * 0.14 + blade * 0.38 + (h2(x, y) - 0.5) * 0.16;
      if (ny > 0.55) k -= (ny - 0.55) * 0.8;
      return sh(GREEN, k, x, y);
    });
    for (let i = 0; i < 90; i++) {
      const x = 8 + h2(i, 3) * 52, y = 50.5 + h2(i, 9) * 11;
      if (((x - 34) / 27) ** 2 + ((y - 56) / 7) ** 2 > 1) continue;
      line(x, y, x + (h2(i, 5) - 0.5) * 1.6, y - 1.4 - h2(i, 7) * 1.4, GREEN[h2(i, 11) > 0.5 ? 9 : 3]);
    }
    for (const p of [[14, 57, "ff9ab0"], [52, 59, "fff09a"], [22, 61, "ffffff"], [58, 54, "ff9ab0"], [46, 62, "b4e8ff"]]) {
      for (let k = 0; k < 4; k++) ell(p[0] + [1, -1, 0, 0][k] * 0.8, p[1] + [0, 0, 1, -1][k] * 0.6, 0.75, 0.65, hex(p[2]));
      dot(p[0], p[1], GOLD[7], 2);
    }
  });
  function brass(x0, y0, x1, y1, r0, r1) {
    cap(x0, y0, x1, y1, r0, r1, (u, v, x, y, nx, ny, nz, t, s) => sh(BRASS, light(nx, ny, nz, 3) + (Math.abs(s + 0.45) < 0.12 ? 0.16 : 0) + (h2(x, y) - 0.5) * 0.05, x, y));
  }
  const stand = bake(() => {
    const body = (u, v, x, y) => {
      const a = (u - 34) / 3.7;
      const k = 0.5 - a * 0.34 + (Math.abs(a + 0.4) < 0.14 ? 0.34 : 0) + (a > 0.72 ? 0.12 : 0) + (vn(u * 3, v * 0.5) - 0.5) * 0.12;
      return sh(BRASS, k, x, y);
    };
    ell(34, 55.2, 10.4, 4.2, (u, v, x, y, nx, ny) => sh(BRASS, 0.5 - nx * 0.3 - ny * 0.28 + (ny < -0.75 ? 0.2 : 0), x, y));
    ell(34, 54.2, 7.2, 2.4, (u, v, x, y, nx, ny) => sh(BRASS, 0.42 + nx * 0.18 + ny * 0.2, x, y));
    for (const a of [-8, 8]) { ell(34 + a, 55.6, 1.1, 0.8, IRON); dot(34 + a - 0.3, 55.4, STEEL[11]); }
    box(30.4, 40, 37.6, 54.6, body);
    for (const y of [44.6, 50.4]) rr(29.4, y, 38.6, y + 2.2, 0.8, (u, v, x, yy, d, nx, ny) => sh(BRASS, 0.4 - (u - 34) * 0.06 - ny * 0.35, x, yy), 0.9);
    ell(34, 39.6, 7.2, 3.8, (u, v, x, y, nx, ny) => sh(BRASS, 0.58 - nx * 0.28 - ny * 0.3, x, y));
  });
  const bands = ["ec3d3c", "ff9a3d", "ffe25a", "6cca48", "3579cc", "8a4aa6"].map(hex);
  const bow = bake(() => {
    for (let k = 0; k < 6; k++) {
      for (let a = 200; a <= 340; a += 0.6) {
        const an = a * Math.PI / 180, r = 27.3 - k * 0.72;
        dot(34 + Math.cos(an) * r, 35 + Math.sin(an) * r, bands[k], 2);
      }
    }
  }, true);
  const steps = [-1, -0.8, -0.5, -0.15, 0.3, 0.65, 1, 0.65, 0.3, -0.15, -0.5, -0.8];
  const W = [WHITE, hex("d6f3ff"), hex("9adcfb"), hex("4a9fe0"), hex("2b64a8")];
  function drop(x, y, big) {
    if (big) {
      glint(x, y, W[2], 4); glint(x - 0.3, y - 0.3, W[0], 2); glint(x + 0.4, y + 0.5, W[3], 2);
      glint(x, y - 0.9, W[1], 1);
    } else { glint(x, y, W[1], 2); glint(x + 0.4, y + 0.4, W[3], 2); }
  }
  function scene(f) {
    put(lawn);
    put(bow);
    for (let i = 0; i < 17; i++) {
      const x = 8 + i * 3.3, y = 54 + (i * 5) % 7, sw = Math.sin(f * TAU / 24 + i);
      line(x, y, x - 1 + sw, y - 4, GREEN[10], 2);
      line(x + 1, y, x + 2 + sw, y - 3, GREEN[7]);
      dot(x - 1 + sw, y - 4, GREEN[12]);
    }
    for (let k = 0; k < 6; k++) {
      const a = (200 + ((f * 3 + k * 23) % 140)) * Math.PI / 180;
      glint(34 + Math.cos(a) * (27.3 - (k % 6) * 0.72), 35 + Math.sin(a) * (27.3 - (k % 6) * 0.72), WHITE, 2);
    }
    const k = Math.floor(f / 4), dir = steps[k];
    put(stand);
    grp(() => {
      const tx = 34 + dir * 10, ty = 31 + Math.abs(dir);
      brass(34, 35, tx, ty, 2.5, 1.9);
      brass(34, 35, 34 - dir * 6, 33, 1.9, 1.8);
      ell(tx, ty, 2.9, 2.9, BRASS);
      for (let j = -1; j <= 1; j++) dot(tx + j * 1.1, ty - 1.5 + Math.abs(j) * 0.4, IRON[1], 1);
      ell(34 - dir * 6, 33, 2.1, 2.1, BRASS);
      ell(34, 35, 4.6, 4.6, BRASS);
      ell(34, 35, 2, 2, IRON);
      for (let j = 0; j < 6; j++) dot(34 + Math.cos(j * TAU / 6 + k * 0.5) * 3.2, 35 + Math.sin(j * TAU / 6 + k * 0.5) * 3.2, BRASS[2], 2);
    });
    glint(33 + (k % 2), 33.6, WHITE, 2);
    for (const side of [1, -0.6]) {
      const d = side === 1 ? dir : -dir * 0.6 || 0.1;
      const sx = 34 + (side === 1 ? dir * 11 : -dir * 7);
      const n = 15;
      for (let i = 0; i < n; i++) {
        const t = (i + (f % 6) / 6) / n;
        const x = sx + d * 17 * t + (d >= 0 ? 6 : -6) * t + (h2(i, side * 10) - 0.5) * 2 * t;
        const y = 29 - (side === 1 ? 48 : 34) * t + (side === 1 ? 70 : 56) * t * t;
        drop(x, y, i % 3 !== 1);
      }
    }
    if (f % 16 < 8) spark(52, 14, 2.4 - Math.abs((f % 8) - 3.5) * 0.25, GOLD[8]);
    else spark(15, 18, 2.4 - Math.abs((f % 8) - 3.5) * 0.25, BLUE[9]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return lawn_sprinkler_hi;
},
function(){
const coin_laundry_dryer_hi = (() => {
  // コインランドリー機　12fps・48コマ
  const S = 72, P = 2, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  // 色
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  function ramp(list, steps) {
    const src = list.split(" ").map(hex), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(r, v, x, y, d) {
    const k = Math.floor((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 光源は左上
  function light(nx, ny, nz, gloss) {
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2;
    const s = -0.29 * nx - 0.36 * ny + 0.887 * nz;
    if (s > 0.9) v += (s - 0.9) * (gloss === undefined ? 1.8 : gloss);
    if (nx * 0.62 + ny * 0.78 > 0.72) v += 0.08;
    return v;
  }

  // 層
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const F = { d: fb, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let cur = F;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function toPx(u, v) {
    const cx = u - OX, cy = v - OY;
    return [(OX + TX + cx * CA - cy * SA + P + 0.5) * Z, (OY + TY + cx * SA + cy * CA + P + 0.5) * Z];
  }
  function setPx(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    cur.d[y * size + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // 設計座標の範囲を画素ごとに塗る。over=true は描いてある所だけ
  function area(u0, v0, u1, v1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = toPx(k & 1 ? u1 : u0, k & 2 ? v1 : v0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(size - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(size - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - P - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < u0 || u > u1 || v < v0 || v > v1) continue;
        if (over && !cur.d[y * size + x]) continue;
        const c = fn(u, v, x, y);
        if (c) setPx(x, y, c);
      }
    }
  }
  function box(u0, v0, u1, v1, col, over) {
    area(u0, v0, u1, v1, typeof col === "function" ? col : () => col, over);
  }
  // 16bit版と同じマス指定の矩形
  function R(x, y, w, h, col, over) { box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, over); }
  function ell(cx, cy, rx, ry, col, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof col === "number") return col;
      const nz = Math.sqrt(1 - d);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, col, over) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - u, py = y0 + t * dy - v, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof col === "number") return col;
      const s = Math.sqrt(d2) / r, side = (u - x0) * -dy + (v - y0) * dx >= 0 ? s : -s;
      const nx = (-dy / len) * side, ny = (dx / len) * side, nz = Math.sqrt(1 - s * s);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz, t, side);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  function poly(p, col, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(u, v, x, y) : col) : 0;
    }, over);
  }
  // 角丸の面取り箱。d は縁からの距離、nx ny は縁の向き
  function rr(x0, y0, x1, y1, rad, col, bev, over) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, b = bev || 1.6;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      const ax = Math.abs(u - mx) - (hw - rad), ay = Math.abs(v - my) - (hh - rad);
      const qx = Math.max(ax, 0), qy = Math.max(ay, 0), d = Math.hypot(qx, qy) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (-d < b) {
        const k = 1 + d / b, l = Math.hypot(qx, qy);
        if (l > 0) { nx = qx / l; ny = qy / l; } else if (ax > ay) nx = 1; else ny = 1;
        nx *= k * (u < mx ? -1 : 1); ny *= k * (v < my ? -1 : 1);
      }
      if (typeof col === "function") return col(u, v, x, y, -d, nx, ny);
      return sh(col, 0.55 - nx * 0.22 - ny * 0.34 + ((mx - u) / hw + (my - v) / hh) * 0.07, x, y);
    }, over);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w) {
    const a = toPx(x0, y0), b = toPx(x1, y1), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (k - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (k - 1) / 2);
      for (let j = 0; j < k * k; j++) setPx(x + (j % k), y + ((j / k) | 0), c);
    }
  }
  function dot(u, v, c, w) { line(u, v, u, v, c, w); }
  function ink(c, k) { return pack((18 + (c & 255) * k) | 0, (9 + ((c >> 8) & 255) * k * 0.85) | 0, (27 + ((c >> 16) & 255) * k) | 0); }
  function outline(L) {
    const d = L.d, add = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1), ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        let n;
        if ((n = d[i - size])) add.push(i, ink(n, 0.17));
        else if ((n = d[i - 1]) || (n = d[i + 1])) add.push(i, ink(n, 0.23));
        else if ((n = d[i + size])) add.push(i, ink(n, 0.32));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = size; L.y0 = size; L.x1 = -1; L.y1 = -1;
  }
  // 層を重ねる。dx dy は設計座標の移動量
  function put(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x + ox, y + oy, c);
      }
    }
  }
  // 支点(ox,oy)で回して重ねる
  function putRot(L, a, ox, oy, tx, ty) {
    const px = (ox + P + 0.5) * Z, py = (oy + P + 0.5) * Z, mx = Math.round((tx || 0) * Z), my = Math.round((ty || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? L.x1 + 1 : L.x0) - px, dy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + mx + dx * ca - dy * sa, Y = py + my + dx * sa + dy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) setPx(x, y, c);
      }
    }
  }
  // 初期化時に一度だけ描く部品
  function bake(fn, plain) {
    const L = mk(), back = cur, t = [CA, SA, OX, OY, TX, TY];
    cur = L; xf();
    fn();
    if (!plain) outline(L);
    cur = back; [CA, SA, OX, OY, TX, TY] = t;
    return L;
  }
  // 毎コマ描く部品（輪郭付き）
  const pool = [];
  let depth = 0;
  function grp(fn) {
    const L = pool[depth] || (pool[depth] = mk()), back = cur;
    depth++; cur = L;
    fn();
    outline(L);
    cur = back; depth--;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x, y, c);
      }
    }
    wipe(L);
  }
  // 輪郭なしの光（最後に重ねる）
  function glint(u, v, c, w) {
    const p = toPx(u, v), k = w || 2;
    post.push([Math.floor(p[0] - (k - 1) / 2), Math.floor(p[1] - (k - 1) / 2), c, k]);
  }
  function spark(u, v, r, c, c2) {
    const p = toPx(u, v), x = Math.floor(p[0]), y = Math.floor(p[1]), n = Math.round(r * Z), w = c2 || 0xffffffff;
    post.push([x - 1, y - 1, w, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k <= n * 0.55 ? w : c;
      post.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
    }
    for (let k = 2; k <= n * 0.35; k++) post.push([x - k, y - k, c, 1], [x + k, y - k, c, 1], [x - k, y + k, c, 1], [x + k, y + k, c, 1]);
  }
  let maskMap = null;
  function setMask(pred) {
    maskMap = new Uint8Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) maskMap[y * size + x] = pred((x + 0.5) / Z - P - 0.5, (y + 0.5) / Z - P - 0.5) ? 1 : 0;
    }
    const m = maskMap.slice();
    for (let i = size; i < size * (size - 1); i++) if (!m[i] && (m[i - 1] || m[i + 1] || m[i - size] || m[i + size])) maskMap[i] = 2;
  }
  function begin() { wipe(F); post.length = 0; cur = F; depth = 0; xf(); }
  function finish() {
    data.set(fb);
    if (maskMap) {
      const edge = hex("251728");
      for (let i = 0; i < size * size; i++) if (maskMap[i] !== 1) data[i] = maskMap[i] === 2 ? edge : 0;
    }
    for (const q of post) {
      for (let j = 0; j < q[3] * q[3]; j++) {
        const x = q[0] + (j % q[3]), y = q[1] + ((j / q[3]) | 0);
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1 && (!maskMap || maskMap[y * size + x] === 1)) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  // 共通の色階調
  const INK = hex("251728"), WHITE = hex("ffffff");
  const RED = ramp("3a0714 6e0f1e a3162a d02432 ec3d3c ff7a64 ffc4ac");
  const GOLD = ramp("4a2608 8a5412 cf8d1e ffcb3d fff09a fffbe4");
  const BRASS = ramp("3a2208 6e4410 a86e18 d89a28 f4c84c ffee9a fffbe4");
  const STEEL = ramp("26243a 4a4a63 6f7590 9aa4bd c6d0e2 eef3fc ffffff");
  const IRON = ramp("0c0a16 1c1928 2e2a3e 4a4a63 6f7590 9aa4bd");
  const GREEN = ramp("0c2a22 17472f 23703a 3a9e42 6cca48 b6ee6a eaffc4");
  const BLUE = ramp("121a42 1c2a5e 2b4c96 3579cc 5cb4ee b4e8ff ffffff");
  const TEAL = ramp("06202c 0f3d4a 16687a 22a0a4 55d6c4 b8fbe6 f0fff8");
  const PURPLE = ramp("1c0e36 33195a 59307e 8a4aa6 c46cc0 f4a6d8 fff0fa");
  const WOOD = ramp("241009 3e2019 6b3620 9a5529 c67c3a e8ac5c fbd891");
  const SKIN = ramp("5a3430 8a5a48 b8805e d9a47e f6cda0 ffe9cc fff8ea");
  const ORANGE = ramp("4a1c0c 8a3412 c4551a f07e22 ffab3d ffd57a fff6b0");
  const PAPER = ramp("7a7894 a8a6c0 d0cee0 ece9f2 faf8fc ffffff");

  const cloth = [RED, BLUE, GREEN, GOLD, PURPLE, ORANGE, PAPER];
  const centers = [[30, 19], [30, 48]];
  const body = bake(() => {
    R(16, 62, 6, 3, IRON[3]); R(46, 62, 6, 3, IRON[3]);
    rr(11.5, 3.5, 55.5, 61.5, 2.6, (u, v, x, y, d, nx, ny) => {
      let k = 0.64 - nx * 0.22 - ny * 0.3 - (u - 33) * 0.0042 + (vn(u * 0.35, v * 7) - 0.5) * 0.11;
      const s = u + v * 0.5;
      if ((s > 25 && s < 29) || (s > 31 && s < 32.4)) k += 0.13;
      return sh(STEEL, k, x, y);
    }, 2.4);
    line(13.5, 33.4, 53.5, 33.4, STEEL[3], 2); line(13.5, 34.6, 53.5, 34.6, STEEL[13]);
    for (const p of [[14.5, 6.5], [14.5, 30.5], [14.5, 37], [14.5, 59], [53, 59]]) { ell(p[0], p[1], 0.9, 0.9, STEEL); dot(p[0], p[1], STEEL[2]); }
    for (let i = 0; i < 6; i++) line(47, 57 + i * 0.01, 47, 60, i % 2 ? STEEL[3] : STEEL[11]);
    for (let i = 0; i < 4; i++) line(46.5 + i * 2, 57, 46.5 + i * 2, 60, STEEL[3]);
    for (const c of centers) {
      const cx = c[0], cy = c[1];
      ell(cx, cy, 14, 14, (u, v, x, y, nx, ny) => {
        const d = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
        let k = 0.55 - (nx + ny) * 0.3 * (d > 0.9 ? 1 : -0.6) + Math.sin(a * 2 + 0.8) * 0.1;
        if (d > 0.93) k -= 0.08;
        if (Math.abs(d - 0.83) < 0.025) k = 0.22;
        return sh(STEEL, k, x, y);
      });
      ell(cx, cy, 11.1, 11.1, IRON[1]);
      ell(cx, cy, 9.9, 9.9, (u, v, x, y, nx, ny) => {
        const d = Math.hypot(nx, ny);
        const hole = (((x + (y >> 2) * 2) % 5 === 0) && y % 4 === 0) ? 0.2 : 0;
        return sh(BLUE, 0.16 + (nx + ny) * 0.07 + (d > 0.85 ? 0.08 : 0) - hole * 0.6, x, y, 0.1);
      });
      rr(cx + 11.6, cy - 4.6, cx + 15.2, cy + 4.6, 1.4, STEEL, 1.1);
      line(cx + 13, cy - 3, cx + 13, cy + 3, STEEL[3], 2);
    }
    for (const y0 of [8, 37]) {
      rr(46.4, y0 - 0.5, 54, y0 + 20, 1.2, (u, v, x, y, d, nx, ny) => sh(STEEL, 0.5 + ny * 0.18 + nx * 0.14, x, y), 1);
      R(50, y0 + 15, 1, 4, IRON[1]); R(49.2, y0 + 15, 1, 1, STEEL[12]);
    }
  });
  function garment(cx, cy, a, R0, n, f, dir) {
    const lift = Math.sin(a) < 0 ? 1 : 0;
    const r = R0 - lift * 1.5 * Math.abs(Math.sin(f * TAU / 12 + n));
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    const col = cloth[n % cloth.length];
    const rot = a * 1.7 + n;
    const tail = (u, v) => Math.sin(u * 2.6 + rot) * Math.sin(v * 2.4 - rot);
    ell(x, y, 3.9, 3.1, (u, v, px, py, nx, ny, nz) => {
      if (Math.hypot(u - cx, v - cy) > 9.8) return 0;
      let k = light(nx, ny, nz) + tail(u, v) * 0.16 + ((px + py) % 3 === 0 ? -0.05 : 0);
      if (n % 3 === 1 && Math.floor((u - v) * 1.1) % 3 === 0) k += 0.22;
      return sh(col, k, px, py);
    });
    const ex = x - Math.sin(a) * 4.4 * dir, ey = y + Math.cos(a) * 4.4 * dir;
    cap(x, y, ex, ey, 1.5, 0.8, (u, v, px, py, nx, ny, nz) => Math.hypot(u - cx, v - cy) > 9.8 ? 0 : sh(col, light(nx, ny, nz) - 0.1, px, py));
  }
  const glass = bake(() => {
    for (const c of centers) {
      for (let k = 0; k <= 40; k++) {
        const a = 3.45 + k * 0.028;
        dot(c[0] + Math.cos(a) * 8.2, c[1] + Math.sin(a) * 8.2, k > 6 && k < 34 ? WHITE : BLUE[11], k > 12 && k < 28 ? 2 : 1);
        if (k > 10 && k < 30) dot(c[0] + Math.cos(a) * 6.8, c[1] + Math.sin(a) * 6.8, BLUE[10]);
      }
      for (let k = 0; k < 14; k++) dot(c[0] + Math.cos(0.45 + k * 0.04) * 8.4, c[1] + Math.sin(0.45 + k * 0.04) * 8.4, BLUE[9]);
      dot(c[0] + 6, c[1] + 6, WHITE, 2);
    }
  }, true);
  const lamps = [[RED, 3], [GOLD, 9], [GREEN, 9]];
  function scene(f) {
    put(body);
    centers.forEach((c, m) => {
      const dir = m ? -1 : 1;
      for (let i = 0; i < 6; i++) {
        grp(() => { garment(c[0], c[1], dir * f * TAU / 24 + i * TAU / 6 + m, 5.6, i + m * 3, f, dir); });
      }
    });
    put(glass);
    const on = Math.floor(f / 6) % 3;
    [8, 37].forEach((y0, m) => {
      lamps.forEach((lp, i) => {
        const lit = (on + m) % 3 === i, col = lp[0];
        ell(50.2, y0 + 3.4 + i * 4.2, 1.9, 1.9, (u, v, x, y, nx, ny, nz) => sh(col, lit ? 0.62 + nz * 0.3 : 0.1 + light(nx, ny, nz) * 0.3, x, y));
        if (lit) {
          glint(49.6, y0 + 2.8 + i * 4.2, WHITE, 2);
          for (const o of [[-3.1, 0], [3.1, 0]]) glint(50.2 + o[0], y0 + 3.4 + i * 4.2 + o[1], col[lp[1]], 2);
        }
      });
    });
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return coin_laundry_dryer_hi;
},
function(){
const cymbal_monkey_toy_hi = (() => {
  // シンバル猿の玩具　12fps・48コマ
  const S = 72, P = 0, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  // 色
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  function ramp(list, steps) {
    const src = list.split(" ").map(hex), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(r, v, x, y, d) {
    const k = Math.floor((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 光源は左上
  function light(nx, ny, nz, gloss) {
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2;
    const s = -0.29 * nx - 0.36 * ny + 0.887 * nz;
    if (s > 0.9) v += (s - 0.9) * (gloss === undefined ? 1.8 : gloss);
    if (nx * 0.62 + ny * 0.78 > 0.72) v += 0.08;
    return v;
  }

  // 層
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const F = { d: fb, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let cur = F;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function toPx(u, v) {
    const cx = u - OX, cy = v - OY;
    return [(OX + TX + cx * CA - cy * SA + P + 0.5) * Z, (OY + TY + cx * SA + cy * CA + P + 0.5) * Z];
  }
  function setPx(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    cur.d[y * size + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // 設計座標の範囲を画素ごとに塗る。over=true は描いてある所だけ
  function area(u0, v0, u1, v1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = toPx(k & 1 ? u1 : u0, k & 2 ? v1 : v0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(size - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(size - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - P - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < u0 || u > u1 || v < v0 || v > v1) continue;
        if (over && !cur.d[y * size + x]) continue;
        const c = fn(u, v, x, y);
        if (c) setPx(x, y, c);
      }
    }
  }
  function box(u0, v0, u1, v1, col, over) {
    area(u0, v0, u1, v1, typeof col === "function" ? col : () => col, over);
  }
  // 16bit版と同じマス指定の矩形
  function R(x, y, w, h, col, over) { box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, over); }
  function ell(cx, cy, rx, ry, col, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof col === "number") return col;
      const nz = Math.sqrt(1 - d);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, col, over) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - u, py = y0 + t * dy - v, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof col === "number") return col;
      const s = Math.sqrt(d2) / r, side = (u - x0) * -dy + (v - y0) * dx >= 0 ? s : -s;
      const nx = (-dy / len) * side, ny = (dx / len) * side, nz = Math.sqrt(1 - s * s);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz, t, side);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  function poly(p, col, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(u, v, x, y) : col) : 0;
    }, over);
  }
  // 角丸の面取り箱。d は縁からの距離、nx ny は縁の向き
  function rr(x0, y0, x1, y1, rad, col, bev, over) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, b = bev || 1.6;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      const ax = Math.abs(u - mx) - (hw - rad), ay = Math.abs(v - my) - (hh - rad);
      const qx = Math.max(ax, 0), qy = Math.max(ay, 0), d = Math.hypot(qx, qy) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (-d < b) {
        const k = 1 + d / b, l = Math.hypot(qx, qy);
        if (l > 0) { nx = qx / l; ny = qy / l; } else if (ax > ay) nx = 1; else ny = 1;
        nx *= k * (u < mx ? -1 : 1); ny *= k * (v < my ? -1 : 1);
      }
      if (typeof col === "function") return col(u, v, x, y, -d, nx, ny);
      return sh(col, 0.55 - nx * 0.22 - ny * 0.34 + ((mx - u) / hw + (my - v) / hh) * 0.07, x, y);
    }, over);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w) {
    const a = toPx(x0, y0), b = toPx(x1, y1), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (k - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (k - 1) / 2);
      for (let j = 0; j < k * k; j++) setPx(x + (j % k), y + ((j / k) | 0), c);
    }
  }
  function dot(u, v, c, w) { line(u, v, u, v, c, w); }
  function ink(c, k) { return pack((18 + (c & 255) * k) | 0, (9 + ((c >> 8) & 255) * k * 0.85) | 0, (27 + ((c >> 16) & 255) * k) | 0); }
  function outline(L) {
    const d = L.d, add = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1), ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        let n;
        if ((n = d[i - size])) add.push(i, ink(n, 0.17));
        else if ((n = d[i - 1]) || (n = d[i + 1])) add.push(i, ink(n, 0.23));
        else if ((n = d[i + size])) add.push(i, ink(n, 0.32));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = size; L.y0 = size; L.x1 = -1; L.y1 = -1;
  }
  // 層を重ねる。dx dy は設計座標の移動量
  function put(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x + ox, y + oy, c);
      }
    }
  }
  // 支点(ox,oy)で回して重ねる
  function putRot(L, a, ox, oy, tx, ty) {
    const px = (ox + P + 0.5) * Z, py = (oy + P + 0.5) * Z, mx = Math.round((tx || 0) * Z), my = Math.round((ty || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? L.x1 + 1 : L.x0) - px, dy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + mx + dx * ca - dy * sa, Y = py + my + dx * sa + dy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) setPx(x, y, c);
      }
    }
  }
  // 初期化時に一度だけ描く部品
  function bake(fn, plain) {
    const L = mk(), back = cur, t = [CA, SA, OX, OY, TX, TY];
    cur = L; xf();
    fn();
    if (!plain) outline(L);
    cur = back; [CA, SA, OX, OY, TX, TY] = t;
    return L;
  }
  // 毎コマ描く部品（輪郭付き）
  const pool = [];
  let depth = 0;
  function grp(fn) {
    const L = pool[depth] || (pool[depth] = mk()), back = cur;
    depth++; cur = L;
    fn();
    outline(L);
    cur = back; depth--;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x, y, c);
      }
    }
    wipe(L);
  }
  // 輪郭なしの光（最後に重ねる）
  function glint(u, v, c, w) {
    const p = toPx(u, v), k = w || 2;
    post.push([Math.floor(p[0] - (k - 1) / 2), Math.floor(p[1] - (k - 1) / 2), c, k]);
  }
  function spark(u, v, r, c, c2) {
    const p = toPx(u, v), x = Math.floor(p[0]), y = Math.floor(p[1]), n = Math.round(r * Z), w = c2 || 0xffffffff;
    post.push([x - 1, y - 1, w, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k <= n * 0.55 ? w : c;
      post.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
    }
    for (let k = 2; k <= n * 0.35; k++) post.push([x - k, y - k, c, 1], [x + k, y - k, c, 1], [x - k, y + k, c, 1], [x + k, y + k, c, 1]);
  }
  let maskMap = null;
  function setMask(pred) {
    maskMap = new Uint8Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) maskMap[y * size + x] = pred((x + 0.5) / Z - P - 0.5, (y + 0.5) / Z - P - 0.5) ? 1 : 0;
    }
    const m = maskMap.slice();
    for (let i = size; i < size * (size - 1); i++) if (!m[i] && (m[i - 1] || m[i + 1] || m[i - size] || m[i + size])) maskMap[i] = 2;
  }
  function begin() { wipe(F); post.length = 0; cur = F; depth = 0; xf(); }
  function finish() {
    data.set(fb);
    if (maskMap) {
      const edge = hex("251728");
      for (let i = 0; i < size * size; i++) if (maskMap[i] !== 1) data[i] = maskMap[i] === 2 ? edge : 0;
    }
    for (const q of post) {
      for (let j = 0; j < q[3] * q[3]; j++) {
        const x = q[0] + (j % q[3]), y = q[1] + ((j / q[3]) | 0);
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1 && (!maskMap || maskMap[y * size + x] === 1)) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  // 共通の色階調
  const INK = hex("251728"), WHITE = hex("ffffff");
  const RED = ramp("3a0714 6e0f1e a3162a d02432 ec3d3c ff7a64 ffc4ac");
  const GOLD = ramp("4a2608 8a5412 cf8d1e ffcb3d fff09a fffbe4");
  const BRASS = ramp("3a2208 6e4410 a86e18 d89a28 f4c84c ffee9a fffbe4");
  const STEEL = ramp("26243a 4a4a63 6f7590 9aa4bd c6d0e2 eef3fc ffffff");
  const IRON = ramp("0c0a16 1c1928 2e2a3e 4a4a63 6f7590 9aa4bd");
  const GREEN = ramp("0c2a22 17472f 23703a 3a9e42 6cca48 b6ee6a eaffc4");
  const BLUE = ramp("121a42 1c2a5e 2b4c96 3579cc 5cb4ee b4e8ff ffffff");
  const TEAL = ramp("06202c 0f3d4a 16687a 22a0a4 55d6c4 b8fbe6 f0fff8");
  const PURPLE = ramp("1c0e36 33195a 59307e 8a4aa6 c46cc0 f4a6d8 fff0fa");
  const WOOD = ramp("241009 3e2019 6b3620 9a5529 c67c3a e8ac5c fbd891");
  const SKIN = ramp("5a3430 8a5a48 b8805e d9a47e f6cda0 ffe9cc fff8ea");
  const ORANGE = ramp("4a1c0c 8a3412 c4551a f07e22 ffab3d ffd57a fff6b0");
  const PAPER = ramp("7a7894 a8a6c0 d0cee0 ece9f2 faf8fc ffffff");

  const FUR = ramp("221008 3e2019 6b3620 8c4a26 ad6a34 d09050 eab878");
  function fur(nx, ny, nz, u, v, x, y, cx, cy) {
    const a = Math.atan2(v - cy, u - cx), r = Math.hypot(u - cx, v - cy);
    return sh(FUR, light(nx, ny, nz, 0.6) + (vn(a * 16, r * 0.55) - 0.5) * 0.3, x, y);
  }
  const furEll = (cx, cy, rx, ry) => ell(cx, cy, rx, ry, (u, v, x, y, nx, ny, nz) => fur(nx, ny, nz, u, v, x, y, cx, cy));
  const felt = (u, v, x, y, nx, ny, nz) => sh(RED, light(nx, ny, nz, 0.5) + ((x + y) & 1 ? 0.03 : -0.03) + (vn(u * 0.6, v * 0.5) - 0.5) * 0.12, x, y);
  const lower = bake(() => {
    cap(46, 54, 55, 58, 2, 2, FUR); cap(55, 58, 57, 54, 2, 1.5, FUR);
  });
  const torso = bake(() => {
    ell(36, 45, 13, 13, felt);
    line(36, 35, 36, 57, RED[2], 2); line(37, 36, 37, 57, RED[9]);
    for (let k = 0; k < 3; k++) { ell(36, 40 + k * 6, 1.7, 1.7, BRASS); dot(35.6, 39.6 + k * 6, WHITE, 1); }
    poly([[28.5, 33], [36, 39], [43.5, 33], [40, 32], [32, 32]], (u, v, x, y) => sh(PAPER, 0.85 - (v - 32) * 0.07 - (u - 36) * 0.02, x, y));
    line(29, 33.3, 36, 38.6, GOLD[7]); line(36, 38.6, 43, 33.3, GOLD[7]);
    for (let i = 0; i < 26; i++) { const a = 0.25 + i / 25 * 2.65; dot(36 + Math.cos(a) * 11.6, 45 + Math.sin(a) * 11.6, i % 2 ? GOLD[9] : GOLD[5], 1); }
  });
  const legs = bake(() => {
    for (const s of [-1, 1]) {
      cap(36 + s * 7, 54, 36 + s * 14, 60, 4.6, 4.1, (u, v, x, y, nx, ny, nz) => fur(nx, ny, nz, u, v, x, y, 36, 40));
      ell(36 + s * 16, 61.2, 6.2, 4.1, SKIN);
      for (const k of [-2, 0.2, 2.4]) line(36 + s * 16 + k, 62.6, 36 + s * 16 + k * 1.15, 64.6, SKIN[2]);
      ell(36 + s * 16, 59.8, 2.4, 1.3, hex("e8a892"));
    }
  });
  const head = bake(() => {
    for (const s of [-1, 1]) {
      furEll(36 + s * 15, 21, 6.2, 6.2);
      ell(36 + s * 15.5, 21, 3.7, 3.7, (u, v, x, y, nx, ny) => sh(SKIN, 0.6 + (nx + ny) * 0.2 - Math.abs(Math.hypot(nx, ny) - 0.5) * 0.15, x, y));
    }
    furEll(36, 21, 14.2, 13.2);
    const face = (u, v, x, y, nx, ny, nz) => sh(SKIN, 0.74 + (light(nx, ny, nz, 0.3) - 0.6) * 0.34 + (vn(u * 1.4, v * 1.4) - 0.5) * 0.06, x, y);
    ell(31, 19, 6.2, 6.7, face); ell(41, 19, 6.2, 6.7, face);
    ell(36, 27, 10.2, 7.2, face);
    for (const s of [-1, 1]) {
      ell(36 + s * 9.6, 25.2, 2.3, 1.5, hex("ff9ab0"));
      dot(36 + s * 9.6 - 0.6, 24.8, hex("ffd0da"), 2);
      line(36 + s * 2.4, 15.2, 36 + s * 7.6, 14.4, FUR[3], 2);
    }
    dot(34.8, 24, FUR[2], 2); dot(37, 24, FUR[2], 2);
    ell(36, 22.4, 1.6, 0.9, SKIN[3]);
  });
  const hat = bake(() => {
    poly([[29.5, 11.3], [31.8, 2.8], [40.2, 2.8], [42.5, 11.3]], (u, v, x, y) => sh(RED, 0.62 - (u - 34.5) * 0.075 + (Math.abs(u - 32.6) < 0.5 ? 0.18 : 0), x, y));
    ell(36, 3, 4.2, 1.2, RED[8]);
    R(30, 9, 13, 2, (u, v, x, y) => sh(BRASS, 0.7 - (u - 36) * 0.06 + ((x >> 1) % 3 === 0 ? -0.18 : 0), x, y));
    ell(36, 3.2, 1.3, 1, GOLD);
    line(40, 3.4, 44.4, 6, GOLD[5]); ell(44.6, 7.4, 1.4, 1.9, GOLD);
  });
  const key = bake(() => {
    cap(44, 38, 60, 30, 1.5, 1.5, BRASS);
  });
  function scene(f) {
    const t = (f + 5) % 16;
    const open = [0, 0, 0.15, 0.45, 0.75, 0.95, 1, 1, 1, 1, 0.95, 0.85, 0.65, 0.4, 0.15, 0][t];
    const bob = t < 2 ? 1 : 0;
    put(key);
    grp(() => {
      const h = Math.abs(Math.cos(f * TAU / 24)) * 4 + 1.2;
      for (const s of [-1, 1]) {
        ell(61, 30 + s * h, 3.7, h, BRASS);
        if (h > 2.4) ell(61, 30 + s * h, 1.5, h - 1.8, BRASS[2]);
      }
      ell(60, 30, 1.6, 1.6, BRASS);
    });
    put(lower);
    put(torso, 0, bob);
    put(legs);
    put(head, 0, bob);
    xf(0, 0, 0, 0, bob);
    for (const s of [-1, 1]) {
      const ex = 36 + s * 5;
      if (t < 2) { line(ex - 2.2, 20, ex, 18.8, INK, 2); line(ex, 18.8, ex + 2.2, 20, INK, 2); }
      else {
        ell(ex, 19, 2.9, 3.3, INK);
        ell(ex, 20.2, 2, 1.7, FUR[2]);
        ell(ex, 19.4, 1.4, 1.8, INK);
        ell(ex - 0.8, 17.6, 0.9, 0.9, WHITE);
        dot(ex + 1.1, 20.4, WHITE, 1);
      }
    }
    if (t > 3 && t < 12) {
      ell(36, 29.4, 3.1, 2.7, INK);
      ell(36, 30.6, 2, 1.1, RED[9]);
      R(34.6, 27.4, 3.8, 0.8, PAPER[11]);
    } else {
      line(32, 28, 34, 29.2, FUR[1], 2); line(34, 29.2, 38, 29.2, FUR[1], 2); line(38, 29.2, 40, 28, FUR[1], 2);
    }
    xf();
    put(hat, 0, bob);
    for (const s of [-1, 1]) {
      const cx = 36 + s * (3 + open * 17), hx = cx + s * 4;
      grp(() => {
        cap(36 + s * 10, 37 + bob, 36 + s * 17, 47, 4, 3.5, felt);
        cap(36 + s * 17, 47, hx, 45, 3.2, 2.7, felt);
        ell(hx - s * 2.2, 45.2, 1.2, 2.8, GOLD);
      });
      grp(() => {
        ell(cx, 44, 4.7, 11.1, (u, v, x, y, nx, ny) => {
          const d = Math.hypot(nx, ny);
          let k = 0.54 - nx * 0.24 - ny * 0.2 + Math.sin(d * 17) * 0.09;
          if (d > 0.88) k += nx + ny < 0 ? 0.24 : -0.12;
          if (Math.abs(nx * 0.7 + ny + 0.45) < 0.16) k += 0.3;
          return sh(BRASS, k, x, y);
        });
        ell(cx, 44, 1.9, 3.4, BRASS[3]);
        ell(cx, 44, 1.3, 2.4, BRASS);
        line(cx - 2.4, 36.6, cx - 2.6, 40.4, BRASS[12], 2);
      });
      grp(() => {
        ell(hx, 45, 3.4, 3.4, SKIN);
        line(hx - s * 1.4, 44, hx - s * 3, 44.4, SKIN[2]); line(hx - s * 1.4, 46.2, hx - s * 3, 46.6, SKIN[2]);
      });
    }
    if (t < 3) {
      spark(36, 30 - t, 2 + t, GOLD[8]);
      spark(29 - t, 56, 2, GOLD[8], GOLD[11]); spark(43 + t, 56, 2, GOLD[8], GOLD[11]);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return cymbal_monkey_toy_hi;
},
function(){
const jumping_frog_toy_hi = (() => {
  // ぴょんぴょんカエル玩具　12fps・36コマ
  const S = 76, P = 4, N = 36;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  // 色
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  function ramp(list, steps) {
    const src = list.split(" ").map(hex), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(r, v, x, y, d) {
    const k = Math.floor((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 光源は左上
  function light(nx, ny, nz, gloss) {
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2;
    const s = -0.29 * nx - 0.36 * ny + 0.887 * nz;
    if (s > 0.9) v += (s - 0.9) * (gloss === undefined ? 1.8 : gloss);
    if (nx * 0.62 + ny * 0.78 > 0.72) v += 0.08;
    return v;
  }

  // 層
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const F = { d: fb, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let cur = F;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function toPx(u, v) {
    const cx = u - OX, cy = v - OY;
    return [(OX + TX + cx * CA - cy * SA + P + 0.5) * Z, (OY + TY + cx * SA + cy * CA + P + 0.5) * Z];
  }
  function setPx(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    cur.d[y * size + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // 設計座標の範囲を画素ごとに塗る。over=true は描いてある所だけ
  function area(u0, v0, u1, v1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = toPx(k & 1 ? u1 : u0, k & 2 ? v1 : v0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(size - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(size - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - P - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < u0 || u > u1 || v < v0 || v > v1) continue;
        if (over && !cur.d[y * size + x]) continue;
        const c = fn(u, v, x, y);
        if (c) setPx(x, y, c);
      }
    }
  }
  function box(u0, v0, u1, v1, col, over) {
    area(u0, v0, u1, v1, typeof col === "function" ? col : () => col, over);
  }
  // 16bit版と同じマス指定の矩形
  function R(x, y, w, h, col, over) { box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, over); }
  function ell(cx, cy, rx, ry, col, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof col === "number") return col;
      const nz = Math.sqrt(1 - d);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, col, over) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - u, py = y0 + t * dy - v, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof col === "number") return col;
      const s = Math.sqrt(d2) / r, side = (u - x0) * -dy + (v - y0) * dx >= 0 ? s : -s;
      const nx = (-dy / len) * side, ny = (dx / len) * side, nz = Math.sqrt(1 - s * s);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz, t, side);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  function poly(p, col, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(u, v, x, y) : col) : 0;
    }, over);
  }
  // 角丸の面取り箱。d は縁からの距離、nx ny は縁の向き
  function rr(x0, y0, x1, y1, rad, col, bev, over) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, b = bev || 1.6;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      const ax = Math.abs(u - mx) - (hw - rad), ay = Math.abs(v - my) - (hh - rad);
      const qx = Math.max(ax, 0), qy = Math.max(ay, 0), d = Math.hypot(qx, qy) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (-d < b) {
        const k = 1 + d / b, l = Math.hypot(qx, qy);
        if (l > 0) { nx = qx / l; ny = qy / l; } else if (ax > ay) nx = 1; else ny = 1;
        nx *= k * (u < mx ? -1 : 1); ny *= k * (v < my ? -1 : 1);
      }
      if (typeof col === "function") return col(u, v, x, y, -d, nx, ny);
      return sh(col, 0.55 - nx * 0.22 - ny * 0.34 + ((mx - u) / hw + (my - v) / hh) * 0.07, x, y);
    }, over);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w) {
    const a = toPx(x0, y0), b = toPx(x1, y1), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (k - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (k - 1) / 2);
      for (let j = 0; j < k * k; j++) setPx(x + (j % k), y + ((j / k) | 0), c);
    }
  }
  function dot(u, v, c, w) { line(u, v, u, v, c, w); }
  function ink(c, k) { return pack((18 + (c & 255) * k) | 0, (9 + ((c >> 8) & 255) * k * 0.85) | 0, (27 + ((c >> 16) & 255) * k) | 0); }
  function outline(L) {
    const d = L.d, add = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1), ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        let n;
        if ((n = d[i - size])) add.push(i, ink(n, 0.17));
        else if ((n = d[i - 1]) || (n = d[i + 1])) add.push(i, ink(n, 0.23));
        else if ((n = d[i + size])) add.push(i, ink(n, 0.32));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = size; L.y0 = size; L.x1 = -1; L.y1 = -1;
  }
  // 層を重ねる。dx dy は設計座標の移動量
  function put(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x + ox, y + oy, c);
      }
    }
  }
  // 支点(ox,oy)で回して重ねる
  function putRot(L, a, ox, oy, tx, ty) {
    const px = (ox + P + 0.5) * Z, py = (oy + P + 0.5) * Z, mx = Math.round((tx || 0) * Z), my = Math.round((ty || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? L.x1 + 1 : L.x0) - px, dy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + mx + dx * ca - dy * sa, Y = py + my + dx * sa + dy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) setPx(x, y, c);
      }
    }
  }
  // 初期化時に一度だけ描く部品
  function bake(fn, plain) {
    const L = mk(), back = cur, t = [CA, SA, OX, OY, TX, TY];
    cur = L; xf();
    fn();
    if (!plain) outline(L);
    cur = back; [CA, SA, OX, OY, TX, TY] = t;
    return L;
  }
  // 毎コマ描く部品（輪郭付き）
  const pool = [];
  let depth = 0;
  function grp(fn) {
    const L = pool[depth] || (pool[depth] = mk()), back = cur;
    depth++; cur = L;
    fn();
    outline(L);
    cur = back; depth--;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x, y, c);
      }
    }
    wipe(L);
  }
  // 輪郭なしの光（最後に重ねる）
  function glint(u, v, c, w) {
    const p = toPx(u, v), k = w || 2;
    post.push([Math.floor(p[0] - (k - 1) / 2), Math.floor(p[1] - (k - 1) / 2), c, k]);
  }
  function spark(u, v, r, c, c2) {
    const p = toPx(u, v), x = Math.floor(p[0]), y = Math.floor(p[1]), n = Math.round(r * Z), w = c2 || 0xffffffff;
    post.push([x - 1, y - 1, w, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k <= n * 0.55 ? w : c;
      post.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
    }
    for (let k = 2; k <= n * 0.35; k++) post.push([x - k, y - k, c, 1], [x + k, y - k, c, 1], [x - k, y + k, c, 1], [x + k, y + k, c, 1]);
  }
  let maskMap = null;
  function setMask(pred) {
    maskMap = new Uint8Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) maskMap[y * size + x] = pred((x + 0.5) / Z - P - 0.5, (y + 0.5) / Z - P - 0.5) ? 1 : 0;
    }
    const m = maskMap.slice();
    for (let i = size; i < size * (size - 1); i++) if (!m[i] && (m[i - 1] || m[i + 1] || m[i - size] || m[i + size])) maskMap[i] = 2;
  }
  function begin() { wipe(F); post.length = 0; cur = F; depth = 0; xf(); }
  function finish() {
    data.set(fb);
    if (maskMap) {
      const edge = hex("251728");
      for (let i = 0; i < size * size; i++) if (maskMap[i] !== 1) data[i] = maskMap[i] === 2 ? edge : 0;
    }
    for (const q of post) {
      for (let j = 0; j < q[3] * q[3]; j++) {
        const x = q[0] + (j % q[3]), y = q[1] + ((j / q[3]) | 0);
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1 && (!maskMap || maskMap[y * size + x] === 1)) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  // 共通の色階調
  const INK = hex("251728"), WHITE = hex("ffffff");
  const RED = ramp("3a0714 6e0f1e a3162a d02432 ec3d3c ff7a64 ffc4ac");
  const GOLD = ramp("4a2608 8a5412 cf8d1e ffcb3d fff09a fffbe4");
  const BRASS = ramp("3a2208 6e4410 a86e18 d89a28 f4c84c ffee9a fffbe4");
  const STEEL = ramp("26243a 4a4a63 6f7590 9aa4bd c6d0e2 eef3fc ffffff");
  const IRON = ramp("0c0a16 1c1928 2e2a3e 4a4a63 6f7590 9aa4bd");
  const GREEN = ramp("0c2a22 17472f 23703a 3a9e42 6cca48 b6ee6a eaffc4");
  const BLUE = ramp("121a42 1c2a5e 2b4c96 3579cc 5cb4ee b4e8ff ffffff");
  const TEAL = ramp("06202c 0f3d4a 16687a 22a0a4 55d6c4 b8fbe6 f0fff8");
  const PURPLE = ramp("1c0e36 33195a 59307e 8a4aa6 c46cc0 f4a6d8 fff0fa");
  const WOOD = ramp("241009 3e2019 6b3620 9a5529 c67c3a e8ac5c fbd891");
  const SKIN = ramp("5a3430 8a5a48 b8805e d9a47e f6cda0 ffe9cc fff8ea");
  const ORANGE = ramp("4a1c0c 8a3412 c4551a f07e22 ffab3d ffd57a fff6b0");
  const PAPER = ramp("7a7894 a8a6c0 d0cee0 ece9f2 faf8fc ffffff");

  function rubber(nx, ny, nz, x, y, off) {
    let k = light(nx, ny, nz, 3.2) + (off || 0);
    if (vn(x * 0.22, y * 0.22) > 0.78) k -= 0.1;
    if (h2(x, y) > 0.965) k += 0.12;
    return sh(GREEN, k, x, y);
  }
  const skinEll = (cx, cy, rx, ry, off) => ell(cx, cy, rx, ry, (u, v, x, y, nx, ny, nz) => rubber(nx, ny, nz, x, y, off));
  const skinCap = (x0, y0, x1, y1, r0, r1, off) => cap(x0, y0, x1, y1, r0, r1, (u, v, x, y, nx, ny, nz) => rubber(nx, ny, nz, x, y, off));
  const pumpRed = (u, v, x, y, nx, ny, nz) => sh(RED, light(nx, ny, nz, 2.6) + (Math.floor((v + nx * nx * 2) * 0.9) % 3 === 0 ? -0.06 : 0), x, y);
  const body = bake(() => {
    skinEll(36, 28, 7.2, 7.2, 0.04); skinEll(50, 28, 7.2, 7.2, 0.04);
    skinEll(43, 38, 15.2, 12.2, 0);
    ell(43, 43, 10.2, 7.2, (u, v, x, y, nx, ny, nz) => sh(GREEN, 0.86 + (light(nx, ny, nz, 0.5) - 0.6) * 0.42 + (Math.sin(v * 3.1) > 0.82 ? -0.07 : 0), x, y));
    for (const p of [[31, 36, 1.7], [55, 37, 2], [53, 32.5, 1.2], [33, 41.5, 1]]) { ell(p[0], p[1], p[2], p[2] * 0.75, GREEN[4]); dot(p[0] - 0.4, p[1] - 0.4, GREEN[10]); }
    dot(41, 34, GREEN[1], 2); dot(45, 34, GREEN[1], 2);
    line(36, 36, 39, 38, INK, 2); line(39, 38, 47, 38, INK, 2); line(47, 38, 50, 36, INK, 2);
    for (const x of [33, 53]) { ell(x, 37, 2.6, 1.7, hex("ff9ab0")); dot(x - 0.7, 36.6, hex("ffd0da"), 2); }
  });
  const eyes = bake(() => {
    for (const ex of [36, 50]) {
      ell(ex, 28, 4.8, 4.8, (u, v, x, y, nx, ny, nz) => sh(PAPER, 0.62 + light(nx, ny, nz) * 0.42, x, y));
    }
  });
  const pupil = bake(() => {
    for (const ex of [36, 50]) {
      const px = ex + (ex < 43 ? 0.6 : -0.6);
      ell(px, 28, 2.8, 3.2, INK);
      ell(px, 29.3, 1.9, 1.5, WOOD[3]);
      ell(px, 28.4, 1.4, 1.7, INK);
      ell(px - 0.9, 26.5, 1, 1, WHITE);
      dot(px + 1.1, 29.4, WHITE, 1);
    }
  }, true);
  const legs = [-1, 1];
  function tube(p) {
    let px = p[0][0], py = p[0][1];
    const pts = [[px, py]];
    for (let i = 1; i <= 16; i++) {
      const t = i / 16, m = 1 - t;
      const bx = m * m * m * p[0][0] + 3 * m * m * t * p[1][0] + 3 * m * t * t * p[2][0] + t * t * t * p[3][0];
      const by = m * m * m * p[0][1] + 3 * m * m * t * p[1][1] + 3 * m * t * t * p[2][1] + t * t * t * p[3][1];
      cap(px, py, bx, by, 1.6, 1.6, STEEL);
      px = bx; py = by; pts.push([bx, by]);
    }
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0] - 0.4, pts[i - 1][1] - 0.5, pts[i][0] - 0.4, pts[i][1] - 0.5, WHITE);
  }
  function scene(f) {
    const hs = [0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 7, 10, 12, 13, 13, 12, 10, 7, 3, 0];
    const h = f < hs.length ? hs[f] : 0;
    const sq = f >= 6 && f <= 13 ? 1 : f >= 14 && f <= 18 ? 0.5 : 0;
    const land = f >= 19 && f <= 21 ? 1 : 0;
    grp(() => {
      R(10.6, 44 + sq * 3, 3.4, 3, STEEL[6]);
      R(10, 43.4 + sq * 3, 4.6, 1.2, STEEL[10]);
      ell(12, 52, 8 + sq * 1.5, 7 - sq * 3, pumpRed);
      cap(17, 54, 20, 56, 2.1, 2.1, STEEL);
      glint(8.5, 49.5 + sq * 2.4, WHITE, 3);
    });
    if (sq >= 1) { line(3, 43, 6, 45, STEEL[4], 2); line(12, 40, 12, 43, STEEL[4], 2); line(21, 43, 18, 45, STEEL[4], 2); }
    for (const s of legs) {
      grp(() => {
        const hipX = 43 + s * 9, hipY = 43 - h;
        const kneeX = 43 + s * (19 - h * 0.45), kneeY = 46 - h * 0.4;
        const footX = 43 + s * (15 + h * 0.1), footY = 57 - h * 0.15;
        skinCap(hipX, hipY, kneeX, kneeY, 5.6, 3.6, -0.04);
        skinCap(kneeX, kneeY, footX, footY, 3.1, 2.4, -0.08);
        skinEll(footX + s * 2, footY + 1, 5.2, 2.6, 0.06);
        for (let k = -1; k <= 1; k++) skinEll(footX + s * 3 + k * 3, footY + 2.2, 1.7, 1.5, 0.14);
      });
    }
    const dy = -h + land;
    put(body, 0, dy);
    put(eyes, 0, dy);
    put(pupil, 0, dy - (h > 6 ? 1 : 0));
    if (h > 5) { ell(43, 39.6 + dy, 3, 1.7, RED); line(41, 38.4 + dy, 45, 38.4 + dy, INK); }
    grp(() => {
      tube([[18, 55], [25, 68], [34, 58], [39, 47 + dy]]);
      ell(39, 47 + dy, 2.2, 2.2, STEEL);
      ell(19, 55.4, 2.2, 2.2, BRASS);
    });
    for (const s of legs) {
      grp(() => {
        skinCap(43 + s * 7, 43 + dy, 43 + s * 6, 50 + dy, 3.1, 2.4, 0.02);
        skinEll(43 + s * 7, 51 + dy, 3.7, 2.1, 0.1);
        for (let k = -1; k <= 1; k++) skinEll(43 + s * 7 + k * 2.3, 52.2 + dy, 1.2, 1.1, 0.16);
      });
    }
    if (h > 3) { line(27, 56, 27, 61, STEEL[5], 2); line(59, 56, 59, 61, STEEL[5], 2); line(31, 59, 31, 62, STEEL[8]); line(55, 59, 55, 62, STEEL[8]); }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return jumping_frog_toy_hi;
},
function(){
const rubber_band_glider_hi = (() => {
  // ゴム動力飛行機　12fps・48コマ
  const S = 68, P = 0, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  // 色
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  function ramp(list, steps) {
    const src = list.split(" ").map(hex), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(r, v, x, y, d) {
    const k = Math.floor((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // ノイズ
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 光源は左上
  function light(nx, ny, nz, gloss) {
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2;
    const s = -0.29 * nx - 0.36 * ny + 0.887 * nz;
    if (s > 0.9) v += (s - 0.9) * (gloss === undefined ? 1.8 : gloss);
    if (nx * 0.62 + ny * 0.78 > 0.72) v += 0.08;
    return v;
  }

  // 層
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const F = { d: fb, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let cur = F;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function toPx(u, v) {
    const cx = u - OX, cy = v - OY;
    return [(OX + TX + cx * CA - cy * SA + P + 0.5) * Z, (OY + TY + cx * SA + cy * CA + P + 0.5) * Z];
  }
  function setPx(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    cur.d[y * size + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // 設計座標の範囲を画素ごとに塗る。over=true は描いてある所だけ
  function area(u0, v0, u1, v1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = toPx(k & 1 ? u1 : u0, k & 2 ? v1 : v0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(size - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(size - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - P - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < u0 || u > u1 || v < v0 || v > v1) continue;
        if (over && !cur.d[y * size + x]) continue;
        const c = fn(u, v, x, y);
        if (c) setPx(x, y, c);
      }
    }
  }
  function box(u0, v0, u1, v1, col, over) {
    area(u0, v0, u1, v1, typeof col === "function" ? col : () => col, over);
  }
  // 16bit版と同じマス指定の矩形
  function R(x, y, w, h, col, over) { box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, over); }
  function ell(cx, cy, rx, ry, col, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof col === "number") return col;
      const nz = Math.sqrt(1 - d);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, col, over) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - u, py = y0 + t * dy - v, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof col === "number") return col;
      const s = Math.sqrt(d2) / r, side = (u - x0) * -dy + (v - y0) * dx >= 0 ? s : -s;
      const nx = (-dy / len) * side, ny = (dx / len) * side, nz = Math.sqrt(1 - s * s);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz, t, side);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  function poly(p, col, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(u, v, x, y) : col) : 0;
    }, over);
  }
  // 角丸の面取り箱。d は縁からの距離、nx ny は縁の向き
  function rr(x0, y0, x1, y1, rad, col, bev, over) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, b = bev || 1.6;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      const ax = Math.abs(u - mx) - (hw - rad), ay = Math.abs(v - my) - (hh - rad);
      const qx = Math.max(ax, 0), qy = Math.max(ay, 0), d = Math.hypot(qx, qy) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (-d < b) {
        const k = 1 + d / b, l = Math.hypot(qx, qy);
        if (l > 0) { nx = qx / l; ny = qy / l; } else if (ax > ay) nx = 1; else ny = 1;
        nx *= k * (u < mx ? -1 : 1); ny *= k * (v < my ? -1 : 1);
      }
      if (typeof col === "function") return col(u, v, x, y, -d, nx, ny);
      return sh(col, 0.55 - nx * 0.22 - ny * 0.34 + ((mx - u) / hw + (my - v) / hh) * 0.07, x, y);
    }, over);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w) {
    const a = toPx(x0, y0), b = toPx(x1, y1), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (k - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (k - 1) / 2);
      for (let j = 0; j < k * k; j++) setPx(x + (j % k), y + ((j / k) | 0), c);
    }
  }
  function dot(u, v, c, w) { line(u, v, u, v, c, w); }
  function ink(c, k) { return pack((18 + (c & 255) * k) | 0, (9 + ((c >> 8) & 255) * k * 0.85) | 0, (27 + ((c >> 16) & 255) * k) | 0); }
  function outline(L) {
    const d = L.d, add = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1), ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        let n;
        if ((n = d[i - size])) add.push(i, ink(n, 0.17));
        else if ((n = d[i - 1]) || (n = d[i + 1])) add.push(i, ink(n, 0.23));
        else if ((n = d[i + size])) add.push(i, ink(n, 0.32));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = size; L.y0 = size; L.x1 = -1; L.y1 = -1;
  }
  // 層を重ねる。dx dy は設計座標の移動量
  function put(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x + ox, y + oy, c);
      }
    }
  }
  // 支点(ox,oy)で回して重ねる
  function putRot(L, a, ox, oy, tx, ty) {
    const px = (ox + P + 0.5) * Z, py = (oy + P + 0.5) * Z, mx = Math.round((tx || 0) * Z), my = Math.round((ty || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? L.x1 + 1 : L.x0) - px, dy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + mx + dx * ca - dy * sa, Y = py + my + dx * sa + dy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) setPx(x, y, c);
      }
    }
  }
  // 初期化時に一度だけ描く部品
  function bake(fn, plain) {
    const L = mk(), back = cur, t = [CA, SA, OX, OY, TX, TY];
    cur = L; xf();
    fn();
    if (!plain) outline(L);
    cur = back; [CA, SA, OX, OY, TX, TY] = t;
    return L;
  }
  // 毎コマ描く部品（輪郭付き）
  const pool = [];
  let depth = 0;
  function grp(fn) {
    const L = pool[depth] || (pool[depth] = mk()), back = cur;
    depth++; cur = L;
    fn();
    outline(L);
    cur = back; depth--;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x, y, c);
      }
    }
    wipe(L);
  }
  // 輪郭なしの光（最後に重ねる）
  function glint(u, v, c, w) {
    const p = toPx(u, v), k = w || 2;
    post.push([Math.floor(p[0] - (k - 1) / 2), Math.floor(p[1] - (k - 1) / 2), c, k]);
  }
  function spark(u, v, r, c, c2) {
    const p = toPx(u, v), x = Math.floor(p[0]), y = Math.floor(p[1]), n = Math.round(r * Z), w = c2 || 0xffffffff;
    post.push([x - 1, y - 1, w, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k <= n * 0.55 ? w : c;
      post.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
    }
    for (let k = 2; k <= n * 0.35; k++) post.push([x - k, y - k, c, 1], [x + k, y - k, c, 1], [x - k, y + k, c, 1], [x + k, y + k, c, 1]);
  }
  let maskMap = null;
  function setMask(pred) {
    maskMap = new Uint8Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) maskMap[y * size + x] = pred((x + 0.5) / Z - P - 0.5, (y + 0.5) / Z - P - 0.5) ? 1 : 0;
    }
    const m = maskMap.slice();
    for (let i = size; i < size * (size - 1); i++) if (!m[i] && (m[i - 1] || m[i + 1] || m[i - size] || m[i + size])) maskMap[i] = 2;
  }
  function begin() { wipe(F); post.length = 0; cur = F; depth = 0; xf(); }
  function finish() {
    data.set(fb);
    if (maskMap) {
      const edge = hex("251728");
      for (let i = 0; i < size * size; i++) if (maskMap[i] !== 1) data[i] = maskMap[i] === 2 ? edge : 0;
    }
    for (const q of post) {
      for (let j = 0; j < q[3] * q[3]; j++) {
        const x = q[0] + (j % q[3]), y = q[1] + ((j / q[3]) | 0);
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1 && (!maskMap || maskMap[y * size + x] === 1)) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  // 共通の色階調
  const INK = hex("251728"), WHITE = hex("ffffff");
  const RED = ramp("3a0714 6e0f1e a3162a d02432 ec3d3c ff7a64 ffc4ac");
  const GOLD = ramp("4a2608 8a5412 cf8d1e ffcb3d fff09a fffbe4");
  const BRASS = ramp("3a2208 6e4410 a86e18 d89a28 f4c84c ffee9a fffbe4");
  const STEEL = ramp("26243a 4a4a63 6f7590 9aa4bd c6d0e2 eef3fc ffffff");
  const IRON = ramp("0c0a16 1c1928 2e2a3e 4a4a63 6f7590 9aa4bd");
  const GREEN = ramp("0c2a22 17472f 23703a 3a9e42 6cca48 b6ee6a eaffc4");
  const BLUE = ramp("121a42 1c2a5e 2b4c96 3579cc 5cb4ee b4e8ff ffffff");
  const TEAL = ramp("06202c 0f3d4a 16687a 22a0a4 55d6c4 b8fbe6 f0fff8");
  const PURPLE = ramp("1c0e36 33195a 59307e 8a4aa6 c46cc0 f4a6d8 fff0fa");
  const WOOD = ramp("241009 3e2019 6b3620 9a5529 c67c3a e8ac5c fbd891");
  const SKIN = ramp("5a3430 8a5a48 b8805e d9a47e f6cda0 ffe9cc fff8ea");
  const ORANGE = ramp("4a1c0c 8a3412 c4551a f07e22 ffab3d ffd57a fff6b0");
  const PAPER = ramp("7a7894 a8a6c0 d0cee0 ece9f2 faf8fc ffffff");

  const stick = (x0, y0, x1, y1, r) => cap(x0, y0, x1, y1, r, r, (u, v, x, y, nx, ny, nz, t) => {
    const g = Math.sin(v * 5.5 + vn(u * 0.35, v * 1.2) * 5);
    return sh(WOOD, light(nx, ny, nz) * 0.9 + g * 0.08 + 0.07, x, y);
  });
  const paper = (base) => (u, v, x, y) => sh(GOLD, base(u, v) + (vn(u * 1.3, v * 1.3) - 0.5) * 0.12 + (h2(x, y) - 0.5) * 0.06, x, y);
  const plane = bake(() => {
    // 尾翼
    grp(() => {
      poly([[6.6, 33], [6.6, 18.5], [8.5, 16.8], [12.5, 17], [20.5, 33]], paper((u, v) => 0.78 - (v - 17) * 0.018 - (u - 7) * 0.006));
      line(7, 22, 13.6, 22, RED[7], 2); line(7, 24.4, 14.8, 24.4, RED[7]);
      line(9, 18, 15.5, 33, GOLD[5]);
    });
    // 脚
    grp(() => { stick(40, 36, 46, 49, 1); stick(50, 36, 46, 49, 1); stick(16, 36, 13, 45, 0.9); });
    grp(() => { stick(6, 34, 55, 34, 2.3); });
    // ゴム止め
    grp(() => { R(9.8, 35.5, 2.4, 6, STEEL[8]); R(51.8, 35.5, 2.4, 6, STEEL[8]); });
  });
  const tailWing = bake(() => {
    grp(() => {
      poly([[2.6, 35], [15, 30.6], [23.6, 33], [11, 38.6]], paper((u, v) => 0.8 - (v - 31) * 0.035));
      line(6, 35, 19, 32.4, GOLD[5]); line(10, 38, 15, 31, GOLD[6]);
    });
  });
  const wing = bake(() => {
    grp(() => { stick(28, 34, 28, 24, 1); stick(42, 34, 43, 22, 1); });
    grp(() => {
      poly([[15.6, 21], [49, 12.6], [55, 14.6], [59.6, 20], [56.5, 23.4], [27, 30.4], [19, 28.4]], paper((u, v) => {
        const s = v + (u - 16) * 0.23;
        return 0.84 - (s - 19) * 0.022 + (s < 22.4 ? 0.1 : 0);
      }));
      for (const r of [[20.5, 20, 27.5, 30], [25, 18.8, 33, 29], [34, 16.5, 41.5, 26.8], [43, 14.4, 50, 24.6], [50.5, 14, 55.5, 23]]) {
        line(r[0], r[1], r[2], r[3], GOLD[5]);
        line(r[0] + 0.7, r[1], r[2] + 0.7, r[3], GOLD[11]);
      }
      line(16.5, 21, 49, 13, GOLD[12], 2);
      line(19, 28.4, 27, 30.2, GOLD[2], 2); line(27, 30.2, 56.5, 23.2, GOLD[2], 2);
      for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - 1.57; ell(46 + Math.cos(a) * 1.7, 19 + Math.sin(a) * 1.2, 1.3, 1, RED[8]); }
      ell(46, 19, 1, 0.8, PAPER[12]);
    });
  });
  const wheels = bake(() => {
    for (const w of [[46, 50, 5.2], [13, 46, 3]]) {
      grp(() => {
        ell(w[0], w[1], w[2], w[2], (u, v, x, y, nx, ny) => {
          const d = Math.hypot(nx, ny);
          if (d > 0.62) return sh(IRON, 0.42 - (nx + ny) * 0.3 + (Math.floor(Math.atan2(ny, nx) * 5) & 1 ? -0.08 : 0.04), x, y);
          return d > 0.45 ? STEEL[10] : sh(RED, 0.55 - (nx + ny) * 0.5, x, y);
        });
        ell(w[0], w[1], w[2] * 0.18, w[2] * 0.18, STEEL[12]);
      });
    }
  });
  function scene(f) {
    const dy = 3 * Math.sin(f * TAU / 48);
    const tilt = -0.06 * Math.cos(f * TAU / 48);
    const rot = (L) => putRot(L, tilt, 34, 34, 0, dy);
    rot(plane);
    rot(wheels);
    xf(tilt, 34, 34, 0, dy);
    const a = f * TAU / 8;
    for (let k = 0; k < 2; k++) dot(46 + Math.cos(a + k * Math.PI) * 2.6, 50 + Math.sin(a + k * Math.PI) * 2.6, STEEL[13], 2);
    // ねじれたゴム
    for (let x = 11.5; x <= 52; x += 0.4) {
      const w = Math.sin((x + f * 1.5) * Math.PI / 4) * 1.4;
      dot(x, 40 + w, WOOD[w > 0 ? 3 : 2], 2);
      dot(x, 40 - w, ORANGE[w > 0 ? 5 : 8], 2);
    }
    xf();
    rot(tailWing);
    rot(wing);
    xf(tilt, 34, 34, 0, dy);
    const ph = Math.abs(Math.cos((f % 8) * Math.PI / 8));
    const len = 4 + ph * 11;
    grp(() => {
      for (const s of [-1, 1]) {
        ell(58, 34 + s * (len / 2 + 1), 2 + (1 - ph) * 1.3, len / 2 + 1, (u, v, x, y, nx, ny, nz) => sh(RED, light(nx, ny, nz, 3) + (s < 0 ? 0.05 : -0.07), x, y));
        line(58, 34 + s * 2.6, 58, 34 + s * len * 0.82, RED[s < 0 ? 10 : 8]);
      }
    });
    grp(() => { ell(57, 34, 3.1, 3.1, STEEL); ell(58, 34, 1.2, 1.2, STEEL[4]); });
    glint(56, 32.8, WHITE, 2);
    xf();
    for (let i = 0; i < 3; i++) {
      const x = 16 - ((f + i * 5) % 12), y = 48 + i * 5 + dy;
      for (let k = 0; k < 14; k++) glint(x + k * 0.45, y, k < 5 ? BLUE[9] : BLUE[11], k > 9 ? 1 : 2);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return rubber_band_glider_hi;
}
]);
