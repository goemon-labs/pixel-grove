window.pixelBatch("4251-hi",[
function(){
const cowboy_hat_hi = (() => {
  // カウボーイハット　12fps・48コマ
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

  const LEA = ramp("2a130c 4a2416 6d3b23 9a5b31 c4874c e8bb80 ffe0ae");
  const RED = ramp("3c0612 6e0f1e a3162a d02432 ee4a3e ff8a6c");
  const GOLD = ramp("4a2c06 7a4a10 b8761a e8a82a ffd447 fff3a6 ffffff");
  // 革のしぼと細かい傷
  const grain = (x, y) => (vn(x * 0.45, y * 0.45) - 0.5) * 0.13 + (h2(x, y) > 0.95 ? -0.09 : 0);
  const stitch = hex("#ffe6b8"), dark = hex("#3a1a10");

  const back = part(() => {
    poly([[8, 25], [12, 24], [17, 30], [24, 32], [44, 32], [51, 30], [56, 24], [60, 25], [58, 36], [46, 40], [22, 40], [10, 36]], (lx, ly, x, y) =>
      pick(LEA, (ly < 31 ? 0.74 - (lx - 8) * 0.005 : 0.3 + (31 - ly) * 0.01) + grain(x, y), x, y));
  });
  const crown = part(() => {
    poly([[19, 40], [19.4, 32], [20, 24], [22, 15], [24, 12.4], [26, 11], [30, 12], [34, 16], [38, 12], [42, 11], [44, 12.4], [46, 15], [48, 24], [48.6, 32], [49, 40], [34, 43]], (lx, ly, x, y) => {
      let v = round((lx - 17) / 34) * 0.78 + 0.08 + grain(x, y);
      const c = Math.abs(lx - 34 - Math.sin(ly * 0.25) * 0.5);
      if (ly < 29 && c < 2.6) v -= (1 - c / 2.6) * 0.34 * (1 - (ly - 16) / 16);
      if (ly < 29 && lx > 36 && lx < 38.5) v += 0.1;
      const a = Math.abs(lx - (25.5 - (ly - 16) * 0.2));
      if (ly > 15 && ly < 28 && a < 1.5) v += 0.2 * (1 - a / 1.5);
      if (ly < 13) v += 0.1;
      return pick(LEA, v, x, y);
    });
  });
  const front = part(() => {
    poly([[7, 27], [9, 25.6], [11, 26], [15, 33], [22, 39], [34, 41], [46, 39], [53, 33], [57, 26], [59, 25.6], [61, 27], [60, 35], [54, 44], [45, 49], [34, 50], [23, 49], [14, 44], [8, 35]], (lx, ly, x, y) => {
      const rim = ly - (36 + 8 * (1 - Math.pow((lx - 34) / 29, 2)) - 2);
      const under = ly - (46.5 - Math.abs(lx - 34) * 0.37);
      let v = 0.72 - (lx - 34) * 0.005 + rim * 0.012;
      if (rim >= 0) v = 0.56 - (lx - 34) * 0.004 - rim * 0.014;
      if (rim >= -0.45 && rim < 0.45) v = 0.86 - (lx - 8) * 0.005;
      if (under > 0) v = 0.32 - under * 0.03;
      return pick(LEA, v + grain(x, y), x, y);
    });
    // ステッチ
    for (let x = 12; x <= 56; x += 2) {
      const y = 46 - Math.pow((x - 34) / 25, 2) * 9;
      const y2 = 46 - Math.pow((x + 0.9 - 34) / 25, 2) * 9;
      line(x, y, x + 0.9, y2, stitch);
      line(x, y + 0.45, x + 0.9, y2 + 0.45, dark);
    }
  });
  const buckle = part(() => {
    poly([[31, 34], [32, 33], [37, 33], [38, 34], [38, 39], [37, 40], [32, 40], [31, 39]], (lx, ly, x, y) =>
      pick(GOLD, 0.62 - (lx + ly - 70) * 0.06 + (h2(x, y) - 0.5) * 0.05, x, y));
    area(32.8, 34.8, 36.2, 38.2, (lx, ly, x, y) => pick(LEA, 0.24 - (ly - 36) * 0.03, x, y));
    line(34.5, 34, 34.5, 38.4, GOLD[14], 2);
    dot(31.8, 33.8, GOLD[17], 2);
  }, 0.2);
  const knot = part(() => { ball(34, 57, 2.6, 2.6, GOLD, 0.05); line(32.4, 56.4, 35.6, 57.6, GOLD[5]); });
  const hat = layer();

  function scene(f, ph) {
    const th = 0.13 * Math.sin(ph);
    const sw = 4 * Math.sin(ph * 2 - 0.9);
    // あご紐（編み革）
    const braid = base => (s, t, lx, ly, x, y) => pick(LEA, base - s * 0.12 + (((x + y * 2) % 5) < 2 ? 0.14 : -0.06), x, y);
    const cord = part(() => {
      for (const [x0, y0, s] of [[21, 45, -1], [47, 45, 1]]) {
        seg(x0, y0, x0 - s * 3 + sw * 0.5, 53, 0.75, 0.75, braid(0.55));
        seg(x0 - s * 3 + sw * 0.5, 53, 34 + sw, 57, 0.75, 0.75, braid(0.68));
      }
      seg(33 + sw, 59, 31 + sw * 1.4, 62, 1, 0.8, braid(0.4));
      seg(35 + sw, 59, 37 + sw * 1.4, 62, 1, 0.8, braid(0.6));
    });
    stamp(cord);
    stamp(knot, sw);
    hat.d.fill(0); hat.x0 = hat.y0 = size; hat.x1 = hat.y1 = -1;
    T = hat;
    stamp(back);
    stamp(crown);
    // 帯（織り模様が流れる）
    poly([[19.2, 31], [34, 34], [48.8, 31], [49, 37], [34, 40], [19, 37]], (lx, ly, x, y) => {
      const m = ((lx + f / 4) % 3 + 3) % 3;
      const low = ly - (36.6 - Math.abs(lx - 34) * 0.2);
      let v = round((lx - 17) / 34) * 0.55 + 0.25;
      if (m < 0.55 && low < 0) return pick(GOLD, v + 0.12, x, y);
      if (low > 0) v -= 0.22;
      if (((x + y) & 3) === 0) v -= 0.08;
      return pick(RED, v, x, y);
    });
    const bx = 34 + 12 * Math.sin(ph);
    if (Math.cos(ph) > -0.2) stamp(buckle, bx - 34, 0);
    stamp(front);
    T = screen;
    xform(hat, th, 34, 36);
    if (f % 24 < 6) spark(bx + 4, 30, f % 24 < 2 || f % 24 > 3 ? 3 : 6);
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
return cowboy_hat_hi;
},
function(){
const mexican_poncho_hi = (() => {
  // ポンチョ　12fps・48コマ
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

  const RAMPS = [
    ramp("4a0616 8a1024 b3192c d92c34 f25545 ff9478"),
    ramp("6a1c0a a63a12 d85c18 f58a24 ffae3c ffd27a"),
    ramp("7a4a10 b8761a e0a224 ffc838 ffe25e fff6b0"),
    ramp("0c3424 14592f 247c3c 3fa446 72cc50 b4ec80")
  ];
  const CREAM = ramp("8a6c5c b89c86 d9c2a6 f0e0c8 fff5e2 ffffff");
  const HOLE = ramp("12090f 2a1418 4a2620 6d3b23");
  const cord = hex("#fff5e2"), cordD = hex("#b89c86");

  // 布本体は平らな状態で一度だけ描き、行ごとのずれで風になびかせる
  const hem = x => 45 + 7 * (1 - Math.abs(x - 34) / 27);
  const cloth = part(() => {
    area(6, 10, 62, 53, (lx, ly, x, y) => {
      const w = Math.min(27, 11 + (ly - 10) * 0.62), dx = lx - 34;
      if (ly < 10 || Math.abs(dx) > w || ly > hem(lx)) return 0;
      const m = ly - 10 + Math.abs(dx) * 0.12;
      const band = Math.floor(m / 4.5), in_ = m / 4.5 - band;
      let r = RAMPS[((band % 4) + 4) % 4];
      // 織り目と縦糸
      let v = 0.56 + ((x & 1) ^ ((y >> 1) & 1) ? 0.05 : -0.05) + (vn(x * 0.7, y * 0.18) - 0.5) * 0.16 - dx * 0.004;
      if (in_ < 0.1) v -= 0.2;
      else if (in_ > 0.44 && in_ < 0.54) v += 0.2;
      const z = m % 18;
      if (z > 7.3 && z < 9.3) {
        const tri = Math.abs((lx % 3) - 1.5) * 1.1;
        if (Math.abs(z - 8.3) < tri * 0.7) return pick(CREAM, 0.75 - dx * 0.006, x, y);
      }
      if (Math.abs(dx) > w - 1.2) v -= 0.22;
      return pick(r, v, x, y);
    });
  });
  const neck = part(() => {
    ell(34, 13, 9, 5, (nx, ny, q, lx, ly, x, y) => pick(CREAM, 0.66 - ny * 0.14 - nx * 0.14 + (((x + y) % 4) < 2 ? 0.08 : -0.08), x, y));
    ell(34, 13, 6.6, 3.4, (nx, ny, q, lx, ly, x, y) => pick(HOLE, 0.5 + ny * 0.4, x, y));
    ell(34, 14, 4.2, 1.7, HOLE[0]);
  });
  const shade = ramp("000000 000000");

  function scene(f, ph) {
    const wind = ly => 2.6 * Math.sin(ph * 2 - ly * 0.13) * Math.max(0, (ly - 14) / 34);
    // 房（糸3本の束がばらばらに弾む）
    const fr = part(() => {
      let k = 0;
      for (let x = 9; x <= 59; x += 4, k++) {
        const y = hem(x) - 1, bx = x + wind(y);
        const sx = 1.8 * Math.sin(ph * 3 + k * 1.7);
        const len = 8 + 1.4 * Math.sin(ph * 4 + k * 2.3);
        const r = RAMPS[[2, 0, 3, 1][k % 4]];
        for (const o of [-1, 0, 1]) {
          seg(bx + o * 0.5, y + 1.5, bx + sx + o * 1.05, y + len - Math.abs(o) * 0.9, 0.45, 0.45, r[o < 0 ? 14 : o ? 7 : 11]);
        }
        ball(bx, y + 2.6, 1.3, 1.1, r, 0.1);
      }
    });
    stamp(fr);
    // 風をはらんだ布。ひだの陰影は流れる
    const T0 = T, d = cloth.d;
    for (let sy = cloth.y0; sy <= cloth.y1; sy++) {
      const ly = toL(sy), ox = Math.round(wind(ly) * Z);
      for (let sx = cloth.x0; sx <= cloth.x1; sx++) {
        let c = d[sy * size + sx];
        const x = sx + ox;
        if (!c || x < 1 || x > size - 2) continue;
        const lx = toL(sx);
        const fold = Math.sin((lx - 34) * 0.42 * (1 - (ly - 10) / 110) + Math.sin(ph * 2 - ly * 0.1) * 0.8);
        const b = BAYER[(sy & 3) * 4 + (x & 3)] / 16;
        const k = fold + (b - 0.5) * 0.3;
        if (k < -0.5) c = tint(c, k < -0.85 ? 0.68 : 0.82, shade[0]);
        else if (k > 0.6) c = tint(c, 0.82, 0xffd8f4ff);
        T0.d[sy * size + x] = c;
      }
    }
    stamp(neck);
    // 胸の飾り紐と玉
    for (const s of [-1, 1]) {
      const ex = 34 + s * 4 + wind(26);
      line(34 + s * 0.5, 17, ex, 27, cordD, 2);
      line(34 + s * 0.5, 17, ex, 27, cord);
      const t = part(() => { ball(34 + s * 4 + wind(27), 28.4, 1.8, 1.8, RAMPS[0], 0.08); });
      stamp(t);
    }
  }
  // a を k の割合で残し b と混ぜる
  function tint(a, k, b) {
    const m = s => Math.round(((a >>> s) & 255) * k + ((b >>> s) & 255) * (1 - k));
    return rgb(m(0), m(8), m(16));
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
return mexican_poncho_hi;
},
function(){
const ballet_tutu_shoes_hi = (() => {
  // バレエの衣装　12fps・48コマ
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

  const PINK = ramp("5a1440 8a2455 c4417a ee6fa0 ffa6c4 ffd0e0 fff0f6");
  const TULLE = [ramp("6e5a66 9c8478 b89c86 d9c2a6 ecdcc4 f8ecd8"), ramp("7a6470 a89084 cbb49c e8d6bc f8ebd6 fff8ea"), ramp("8c7680 b8a294 dcc8b0 f4e6d0 fff5e2 ffffff")];
  const SATIN = ramp("7a5c64 b89c86 d9c2a6 f0e0c8 fff5e2 ffffff");
  const thread = hex("#c9a88c"), pearl = hex("#ffffff");

  const shoes = [23, 45].map(cx => part(() => {
    poly([[cx - 5, 41], [cx + 5, 41], [cx + 4.7, 47], [cx + 4.4, 52], [cx + 3.2, 60], [cx - 3.2, 60], [cx - 4.4, 52], [cx - 4.7, 47]], (lx, ly, x, y) => {
      let v = round((lx - cx + 6) / 12) * 0.72 + 0.14;
      const gl = Math.abs(lx - cx + 2.4 - (ly - 50) * 0.05);
      if (gl < 0.7) v += 0.24;
      return pick(PINK, v + (vn(x * 0.3, y * 0.08) - 0.5) * 0.08, x, y);
    });
    ell(cx, 45, 2.9, 5.2, (nx, ny, q, lx, ly, x, y) => q > 0.72 ? PINK[ny < 0 ? 3 : 13] : pick(SATIN, 0.22 + ny * 0.22 - nx * 0.05, x, y));
    ell(cx, 46.6, 1.6, 3, (nx, ny, q, lx, ly, x, y) => pick(SATIN, 0.34 + ny * 0.2, x, y));
    // つま先の平らな部分
    area(cx - 3.2, 58.6, cx + 3.2, 60.2, (lx, ly, x, y) => pick(SATIN, 0.72 - (lx - cx) * 0.08 + ((x % 3) ? 0 : -0.14), x, y));
    line(cx - 3.2, 58.4, cx + 3.2, 58.4, PINK[4]);
    line(cx + 0.5, 50, cx + 0.5, 58, PINK[5]);
  }));
  const layers = [[36, 28, 7.5, 0], [32, 27, 7, 1], [28, 24, 6.5, 2]];
  const tutuCache = [];
  function tutu(f, ph) {
    const key = f % 24;
    if (tutuCache[key]) return tutuCache[key];
    const all = layer(), sway = Math.sin(ph * 2);
    // チュチュ（下の層から。細かいひだとレースの縁）
    layers.forEach(([cy, rx, ry, m], i) => {
      const L = layer(), R = TULLE[m];
      T = L;
      area(34 - rx - 2, cy - ry - 3, 34 + rx + 2, cy + ry + 3, (lx, ly, x, y) => {
        const nx = (lx - 34) / rx;
        const flare = Math.sin(ph * 2 - i * 0.9) * 1.6 * nx * nx;
        const ny = (ly - cy + flare - sway * nx * 1.2) / ry;
        const d = Math.sqrt(nx * nx + ny * ny);
        if (d > 1.09) return 0;
        const a = Math.atan2(ny, nx);
        const wave = Math.sin(a * 16 + ph * 4 + i * 2);
        const edge = 1 + 0.07 * wave + 0.018 * Math.sin(a * 64);
        if (d > edge) return 0;
        let v = 0.68 - nx * 0.14 + (ny > 0.55 ? -0.2 : 0.06);
        if (d > 0.4) {
          v += 0.2 * Math.sin(a * 16 + ph * 4 + i * 2 + 1.4 + Math.PI) * (d - 0.4) * 1.6;
          v += 0.07 * Math.sin(a * 48 + ph * 8);
        }
        if (d > edge - 0.05) v += 0.22;
        else if (d > edge - 0.1 && ((x + y) & 1)) v -= 0.22;
        if (h2(x, y) > 0.975 && d < 0.9) v += 0.25;
        return pick(R, v, x, y);
      });
      T = all;
      stamp(seal(L));
    });
    T = screen;
    tutuCache[key] = all;
    return all;
  }
  const bodice = part(() => {
    poly([[26, 8], [28, 6.6], [30, 6], [34, 10], [38, 6], [40, 6.6], [42, 8], [40.4, 12], [39, 17], [40, 27], [34, 30], [28, 27], [29, 17], [27.6, 12]], (lx, ly, x, y) => {
      let v = round((lx - 22) / 24) * 0.7 + 0.2;
      if (Math.abs(lx - 30.8) < 0.3 || Math.abs(lx - 37.2) < 0.3) v -= 0.18;
      if ((x + y * 3) % 11 === 0 && ly < 20) v += 0.14;
      return pick(SATIN, v, x, y);
    });
    for (let k = 0; k < 4; k++) {
      const y = 12 + k * 2.8;
      line(31.6, y, 36.4, y + 2.8, thread);
      line(36.4, y, 31.6, y + 2.8, thread);
      dot(31.4, y - 0.2, TULLE[0][4], 2); dot(36.4, y - 0.2, TULLE[0][4], 2);
    }
    for (let x = 29.5; x <= 38.6; x += 1.5) dot(x, 9 + 3.4 * (1 - Math.abs(x - 34) / 5), pearl, 2);
    seg(29, 8, 27, 4.5, 0.6, 0.6, SATIN[11]);
    seg(39, 8, 41, 4.5, 0.6, 0.6, SATIN[9]);
  });
  const sash = part(() => {
    area(28, 23.6, 40.4, 26.8, (lx, ly, x, y) => pick(PINK, 0.78 - (ly - 23.6) * 0.13 - (lx - 34) * 0.012, x, y));
    ball(31, 25, 3.2, 2.2, PINK, 0.02);
    ball(37, 25, 3.2, 2.2, PINK, -0.04);
    line(29, 25, 31.6, 24.6, PINK[5]); line(36.4, 24.6, 39, 25, PINK[4]);
    ball(34, 25, 1.7, 1.7, PINK, 0.22);
  });

  function scene(f, ph) {
    const sway = Math.sin(ph * 2);
    [[23, -1, 0], [45, 1, 2.4]].forEach(([cx, s, o], i) => {
      const lift = Math.round(Math.sin(ph * 2 + o));
      stamp(shoes[i], 0, lift);
      const laces = part(() => {
        tube(cx - 4.4, 52 + lift, cx + 4.6, 47 + lift, 0.9, 0.9, PINK, 0.2);
        tube(cx + 4.4, 52 + lift, cx - 4.6, 47 + lift, 0.9, 0.9, PINK, 0.05);
        // 舞うリボン
        let px = cx + s * 4, py = 48 + lift;
        for (let k = 1; k <= 8; k++) {
          const nx = cx + s * (4 + k * 1.3 + 2 * Math.sin(ph * 2 - k * 0.8 + o));
          const ny = 48 + lift + k * 1.1 + 2.5 * Math.sin(ph * 2 - k * 0.6 + o);
          const tw = 0.18 * Math.sin(k * 1.4 - ph * 4);
          tube(px, py, nx, ny, 1.15, 1.15, PINK, 0.1 + tw);
          px = nx; py = ny;
        }
      });
      stamp(laces);
    });
    stamp(tutu(f, ph));
    stamp(bodice);
    stamp(sash);
    const ends = part(() => {
      tube(33, 27, 30 + sway * 2, 34, 0.85, 1.15, PINK, 0.08);
      tube(35, 27, 38 + sway * 2, 34, 0.85, 1.15, PINK, 0.2);
    });
    stamp(ends);
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16) % 48;
      if (t < 8) spark([11, 56, 52][k], [16, 12, 40][k], t > 2 && t < 6 ? 5 : 3, PINK[10]);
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
return ballet_tutu_shoes_hi;
},
function(){
const cup_and_dice_chohan_hi = (() => {
  // 壺振りのサイコロ　12fps・48コマ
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

  const CUSH = ramp("3c0612 6e0f1e a3162a d02432 ee4a3e ff8a6c");
  const GOLD = ramp("4a2c06 7a4a10 b8761a e8a82a ffd447 fff3a6 ffffff");
  const BAM = ramp("32180e 5a3020 8a5430 b47c42 d8a862 f0d090 fff0c4");
  const IVORY = ramp("6a5262 b89c86 d9c2a6 f0e0c8 fff5e2 ffffff");
  const PIP = hex("#2c2838"), PIPL = hex("#61677e");

  const seat = part(() => {
    poly([[7, 44], [10, 42], [16, 39], [34, 40], [52, 39], [58, 42], [61, 44], [59, 52], [61, 59], [52, 61], [34, 59], [16, 61], [7, 59], [9, 52]], (lx, ly, x, y) => {
      let v;
      if (ly > 54.5) v = 0.32 - (ly - 54.5) * 0.04;
      else {
        const nx = (lx - 34) / 28, ny = (ly - 47) / 9;
        v = 0.64 - nx * 0.14 - ny * 0.12 - Math.pow(Math.abs(nx), 4) * 0.2;
      }
      // ちりめん地と麻の葉の小紋
      v += (vn(x * 0.6, y * 0.6) - 0.5) * 0.14;
      const gx = ((x + (Math.floor(y / 9) & 1) * 6) % 12), gy = y % 9;
      if ((gx === 3 && gy < 3) || (gy === 1 && gx > 1 && gx < 5)) v += 0.2;
      return pick(CUSH, v, x, y);
    });
    line(10, 45, 17, 42, CUSH[14]); line(17, 42, 34, 43, CUSH[14]); line(34, 43, 52, 42, CUSH[13]);
    line(9, 54.5, 24, 56, CUSH[3]); line(24, 56, 44, 54.5, CUSH[3]); line(44, 54.5, 59, 55, CUSH[3]);
  });
  const tassel = [[9, 45], [59, 45], [9, 58], [59, 58]].map(([x, y]) => part(() => {
    ball(x, y, 2.2, 2.2, GOLD, 0.06);
    line(x - 1.4, y, x + 1.4, y, GOLD[5]);
  }));
  function die(cx, cy, one) {
    return part(() => {
      area(cx - 6, cy - 4, cx + 5.4, cy + 6.8, (lx, ly, x, y) => pick(IVORY, 0.8 - (lx - cx) * 0.014 - (ly - cy) * 0.022 + (h2(x, y) - 0.5) * 0.04, x, y));
      poly([[cx - 6, cy - 4], [cx - 3, cy - 7], [cx + 8, cy - 7], [cx + 5, cy - 4]], (lx, ly, x, y) => pick(IVORY, 0.95 - (lx - cx) * 0.006, x, y));
      poly([[cx + 5.4, cy - 4], [cx + 8, cy - 7], [cx + 8, cy + 3.4], [cx + 5.4, cy + 6.8]], (lx, ly, x, y) => pick(IVORY, 0.46 - (ly - cy) * 0.02, x, y));
      line(cx - 6, cy - 4, cx + 5, cy - 4, IVORY[17]);
      line(cx + 5.2, cy - 3.6, cx + 5.2, cy + 6.4, IVORY[8]);
      const hole = (x, y, r, a, b) => { ell(x, y, r, r, a); ell(x + 0.3, y + 0.3, r * 0.62, r * 0.62, b); };
      if (one) hole(cx - 0.4, cy + 1.4, 2.6, CUSH[5], CUSH[12]);
      else for (const [dx, dy] of [[-2.8, -1.4], [2, -1.4], [-2.8, 1.5], [2, 1.5], [-2.8, 4.4], [2, 4.4]]) hole(cx + dx, cy + dy, 1.15, PIP, PIPL);
      hole(cx + 1, cy - 5.5, 0.9, PIP, PIPL);
      if (!one) hole(cx + 4.4, cy - 5.6, 0.9, PIP, PIPL);
    });
  }
  const die6 = die(22, 49, false), die1 = die(42, 50, true);
  // 竹ひごで編んだ壺（(34,34)が中心）
  const cup = part(() => {
    poly([[24, 22], [27, 20], [41, 20], [44, 22], [49, 43], [19, 43]], (lx, ly, x, y) => {
      const w = 10 + (ly - 22) * 0.24;
      const shade = round((lx - 34 + w + 2) / (w * 2 + 4));
      const a = (lx + ly) / 2.4, b = (lx - ly) / 2.4;
      const over = (Math.floor(a) + Math.floor(b)) & 1;
      const t = over ? a - Math.floor(a) : b - Math.floor(b);
      let v = shade * 0.66 + 0.1 + Math.sin(t * PI) * 0.26 - 0.1 + (over ? 0.07 : -0.04) + (vn(x * 0.5, y * 0.5) - 0.5) * 0.08;
      if (t < 0.14) v -= 0.18;
      return pick(BAM, v, x, y);
    });
    ell(34, 21, 7.6, 2.1, (nx, ny, q, lx, ly, x, y) => pick(BAM, 0.62 - nx * 0.16 + Math.sin(Math.sqrt(q) * 16) * 0.16, x, y));
    for (const [y0, h, hw] of [[40.6, 4.2, 15], [28.4, 2.4, 13]]) {
      area(34 - hw, y0, 34 + hw, y0 + h, (lx, ly, x, y) => {
        const u = (ly - y0) / h;
        return pick(BAM, round((lx - 34 + hw + 1) / (hw * 2 + 2)) * 0.6 + 0.18 + Math.sin(u * PI) * 0.18 - u * 0.14 + (((x + y) % 5) === 0 ? -0.18 : 0), x, y);
      });
      line(34 - hw, y0, 34 + hw, y0, BAM[3]);
    }
  });

  function scene(f, ph) {
    stamp(seat);
    [[0], [1], [2], [3]].forEach(([i]) => stamp(tassel[i]));
    // 壺の位置
    let x = 34, y = 24, a = 0;
    if (f < 16) {
      x = 34 + 8 * Math.sin(f * PI / 4);
      y = 22 + 3 * Math.cos(f * PI / 4);
      a = 0.35 * Math.sin(f * PI / 4);
    } else if (f < 20) y = 22 + (f - 15) * 6;
    else if (f < 28) y = 46;
    else if (f < 34) { const u = (f - 27) / 6; y = 46 - 29 * u; x = 34 + 8 * u; a = 0.5 * u; }
    else if (f < 43) { y = 17; x = 42; a = 0.5; }
    else { const u = (f - 42) / 6; y = 17 + 5 * u; x = 42 - 8 * u; a = 0.5 * (1 - u); }
    if (f >= 27 && f < 45) { stamp(die6); stamp(die1); }
    xform(cup, a, 34, 34, x - 34, y - 34);
    if (f < 16) {
      for (const s of [-1, 1]) {
        const ex = x + s * 18;
        line(ex, 14 + (f % 4), ex + s, 20 + (f % 4), GOLD[10], 2);
        line(ex, 28 - (f % 4), ex - s, 32 - (f % 4), GOLD[10], 2);
      }
    }
    if (f >= 20 && f < 24) for (const s of [-1, 1]) spark(34 + s * (20 + f - 20), 49, 6);
    if (f >= 34 && f < 42) { spark(13, 33, f % 4 < 2 ? 5 : 7); spark(55, 38, 5); }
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
return cup_and_dice_chohan_hi;
},
function(){
const shadow_puppet_theater_hi = (() => {
  // 影絵芝居の舞台　12fps・48コマ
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

  const WOOD = ramp("241008 41231b 6d3b23 9a5b31 c4874c e8bb80");
  const GOLD = ramp("4a2c06 7a4a10 b8761a e8a82a ffd447 fff3a6 ffffff");
  const GLOW = ramp("a63c10 d8601a f58a24 ffae3c ffc766 ffe28c fff3b8 fffbe4");
  const FIRE = ramp("8a2c10 c24a14 f0741c ff9e30 ffc766 fff3a6 ffffff");
  const INK = hex("#1c1220"), INK2 = hex("#3a2438"), EYE = hex("#ffd447");
  const rod = hex("#8a5430"), rodD = hex("#5a3020");

  const woodbox = (x0, y0, x1, y1, base, vertical) => area(x0, y0, x1, y1, (lx, ly, x, y) => {
    const a = vertical ? lx : ly, b = vertical ? ly : lx;
    let v = base + Math.sin(a * 3.1 + vn(b * 0.16, a * 0.7) * 7) * 0.09 + (vn(b * 0.7, a * 2.6) - 0.5) * 0.14;
    if (ly < y0 + 0.8 || lx < x0 + 0.8) v += 0.2;
    if (ly > y1 - 1 || lx > x1 - 1) v -= 0.22;
    return pick(WOOD, v, x, y);
  });
  const legs = part(() => { woodbox(11, 53, 17.6, 60.6, 0.42, true); woodbox(50, 53, 56.6, 60.6, 0.36, true); });
  const frame = part(() => {
    woodbox(8, 8, 59.6, 55.6, 0.5, true);
    woodbox(8, 51.4, 59.6, 55.6, 0.56, false);
    area(10.8, 11.8, 56.8, 51.4, WOOD[3]);
    for (let x = 12; x <= 56; x += 4) dot(x, 53.4, GOLD[9], 2);
  });
  const beam = part(() => {
    woodbox(6, 6, 61.6, 11.6, 0.6, false);
    for (const x of [6, 59.4]) area(x, 6, x + 2.2, 11.6, (lx, ly, px, py) => pick(GOLD, 0.66 - (ly - 6) * 0.08, px, py));
  });
  const knobs = [11, 34, 57].map(x => part(() => { ball(x, 8.6, 2.2, 2.2, GOLD, 0.06); }));

  function scene(f, ph) {
    stamp(legs);
    stamp(frame);
    const fl = 1.5 * Math.sin(ph * 6) + Math.sin(ph * 10);
    // 布幕（灯の光と布目）
    area(12, 13, 55.6, 50.6, (lx, ly, x, y) => {
      const d = Math.hypot(lx - 34, (ly - 34) * 1.2) + fl;
      let v = 1.04 - d / 31;
      const c = (lx + 2) % 11;
      if (c < 1) v -= 0.11; else if (c < 2) v += 0.05;
      v += ((x % 3 === 0) ? -0.035 : 0) + ((y % 3 === 0) ? -0.035 : 0) + (vn(x * 0.25, y * 0.25) - 0.5) * 0.08;
      if (ly < 15.5 || lx < 13.4) v -= 0.14;
      return pick(GLOW, v, x, y);
    });
    // 竜の切り絵
    const dx = 5 * Math.sin(ph);
    const body = k => [25 + dx + k * 3, 23 + 3.2 * Math.sin(ph * 2 - k * 0.95)];
    for (let k = 0; k < 8; k++) {
      const [ax, ay] = body(k), [bx, by] = body(k + 1);
      seg(ax, ay, bx, by, 3.2 - k * 0.3, 3 - k * 0.3, INK);
      // 背びれと鱗の透かし
      poly([[ax, ay - 2.8 + k * 0.28], [ax + 2.6, ay - 5.6 + k * 0.4], [ax + 2.4, ay - 2.4 + k * 0.28]], INK);
      if (k < 6) {
        line(ax + 0.6, ay - 0.6, ax + 1.5, ay + 0.3, EYE);
        line(ax + 1.5, ay + 0.3, ax + 2.4, ay - 0.6, EYE);
      }
    }
    const [tx, ty] = body(8);
    poly([[tx - 1, ty], [tx + 4.5, ty - 3.4], [tx + 2.6, ty + 0.2], [tx + 4.5, ty + 3], [tx, ty + 0.8]], INK);
    const [hx, hy] = body(0);
    const jaw = 1.5 + 1.5 * Math.sin(ph * 4);
    ell(hx - 1, hy - 1, 4, 3.4, INK);
    seg(hx - 2, hy - 2, hx - 9, hy - 2, 2, 1.1, INK);
    seg(hx - 1, hy + 1, hx - 8, hy + 1 + jaw, 1.2, 0.7, INK);
    seg(hx, hy - 3, hx + 4.4, hy - 8.4, 1, 0.3, INK);
    seg(hx + 2, hy - 5.6, hx + 5, hy - 6, 0.6, 0.2, INK);
    seg(hx - 2, hy - 3, hx + 0.4, hy - 8.4, 0.8, 0.3, INK);
    line(hx - 8, hy - 3, hx - 9.6, hy - 5.4, INK); line(hx - 9.6, hy - 5.4, hx - 8.4, hy - 7.6, INK);
    line(hx - 8, hy - 1, hx - 11.4, hy + 0.6, INK);
    for (let t = 3; t <= 7; t += 2) poly([[hx - t - 1, hy - 0.4], [hx - t, hy + 0.9], [hx - t + 0.6, hy - 0.4]], INK);
    ell(hx - 2, hy - 2, 1.1, 0.9, EYE);
    dot(hx - 2.2, hy - 2.2, INK, 1);
    for (const k of [2, 6]) {
      const [lx, ly] = body(k);
      const m = 2.5 * Math.sin(ph * 4 + k);
      seg(lx, ly + 1, lx - 2 + m, ly + 6, 1.1, 0.7, INK);
      for (const c of [-2.6, -1.2, 0.4]) line(lx - 2 + m, ly + 6, lx - 2 + m + c, ly + 7.8, INK);
      line(lx - 2 + m, ly + 6, lx + m, 50.4, rodD);
    }
    // 人形（操り棒つき）
    const px = 34 - 9 * Math.sin(ph);
    const sw = Math.sin(ph * 3);
    line(px, 45, px, 51, rod, 2);
    poly([[px - 2, 36], [px + 2, 36], [px + 3, 40], [px + 5.4, 45.4], [px, 44.2], [px - 5.4, 45.4], [px - 3, 40]], INK);
    line(px - 2.6, 40.4, px + 2.6, 40.4, GLOW[14]);
    for (const o of [-2.4, 0, 2.4]) dot(px + o, 43, GLOW[12], 2);
    ell(px, 33.5, 2.8, 2.8, INK);
    ell(px, 30.5, 1.4, 1.4, INK);
    line(px - 2.4, 30, px + 2.4, 31, INK, 2);
    for (const s of [-1, 1]) {
      const ax = px + s * 7, ay = 37 + s * 4 * sw;
      seg(px + s, 37, ax, ay, 1.1, 0.8, INK);
      ell(ax, ay, 1.2, 1.2, INK2);
      line(ax, ay, px + s * 9, 49, rod);
      seg(px + s * 2, 44, px + s * 3 - 2 * sw, 49, 1, 0.8, INK);
      seg(px + s * 3 - 2 * sw, 49, px + s * 4.4 - 2 * sw, 49.4, 0.7, 0.5, INK);
    }
    stamp(beam);
    for (const k of knobs) stamp(k);
    // 灯
    const flame = part(() => {
      ell(34, 55.6, 6, 3.2, (nx, ny, q, lx, ly, x, y) => pick(GOLD, 0.56 - nx * 0.2 - ny * 0.3, x, y));
      const h = 2.6 + 0.7 * Math.sin(ph * 6) + 0.4 * Math.sin(ph * 10);
      ell(34, 55 - h / 2, 2.8, h, (nx, ny, q, lx, ly, x, y) => pick(FIRE, 1.05 - Math.sqrt(q) * 0.55 - Math.max(0, -ny) * 0.2, x, y));
    });
    stamp(flame);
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
return shadow_puppet_theater_hi;
},
function(){
const crocodile_teeth_game_hi = (() => {
  // ワニの歯押しゲーム　12fps・48コマ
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

  const GRN = ramp("0a2c20 14462f 1f7040 369e4a 6cc84e b8ec7e e4ffbc");
  const BELLY = ramp("7a4a10 b8761a e8a82a ffd447 fff3a6");
  const MOUTH = ramp("2c0410 4e0818 6e0f1e a3162a c82834");
  const TONGUE = ramp("8a2455 c4417a ee6fa0 ffa6c4 ffdbe8");
  const TOOTH = ramp("9a8c96 d9c2a6 f0e0c8 fff5e2 ffffff");
  const EYEW = ramp("8c8aa6 c3cbdb eef2f8 ffffff");
  const BLACK = hex("#17131f"), WHITE = hex("#ffffff");

  // うろこ模様（半円を互い違いに並べる）
  const scale = (lx, ly) => {
    const row = Math.floor(ly / 2.4), u = lx / 3.4 + (row & 1) * 0.5;
    const du = (u - Math.floor(u) - 0.5) * 2, dv = ly / 2.4 - row;
    const q = du * du + (dv - 0.1) * (dv - 0.1);
    return q > 1 ? -0.14 : q > 0.62 ? -0.06 : dv < 0.4 && du < 0 ? 0.08 : 0;
  };
  const skin = (cx, cy, rx, ry, base) => (lx, ly, x, y) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
    return pick(GRN, base - nx * 0.1 - ny * 0.18 + scale(lx, ly) * 0.7 + (h2(x, y) - 0.5) * 0.04, x, y);
  };
  const body = part(() => {
    ell(49, 46, 10, 10, (nx, ny, q, lx, ly, x, y) => pick(GRN, lit(nx, ny, Math.sqrt(1 - q)) * 0.72 + 0.1 + scale(lx, ly), x, y));
  });
  const under = part(() => {
    poly([[6, 45], [9, 43], [48, 43], [52, 47], [50, 51], [48, 55], [40, 56.4], [30, 57], [20, 56.4], [13, 55], [7, 51]], (lx, ly, x, y) => {
      if (ly < 45) return pick(GRN, 0.78 - (lx - 6) * 0.005, x, y);
      if (ly > 53) return pick(BELLY, 0.74 - (ly - 53) * 0.12 - (lx - 30) * 0.008 + ((x % 7 === 0) ? -0.2 : 0), x, y);
      return skin(28, 49, 24, 6, 0.56)(lx, ly, x, y);
    });
    line(8, 45.4, 50, 45.4, GRN[13]);
    line(7.6, 53, 49, 53, GRN[3]);
    for (let x = 14; x < 46; x += 6) { ball(x + 2.4, 49.4, 1.3, 1.1, GRN, 0.14); }
  });
  const tongue = part(() => {
    seg(20, 43, 40, 43, 1.8, 2.6, (s, t, lx, ly, x, y) => pick(TONGUE, 0.6 - (ly - 43) * 0.16 + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2, x, y));
    line(23, 42.4, 39, 42.4, TONGUE[5]);
  });
  const feet = part(() => {
    for (const x of [18, 44]) {
      ball(x, 57, 6, 4, GRN, 0.02);
      for (let k = -1; k <= 1; k++) {
        ball(x + k * 3, 59.6, 1.4, 1.5, GRN, 0.06);
        ell(x + k * 3, 60.3, 0.8, 0.9, TOOTH[13]);
      }
    }
  });
  const lower = [2, 6].map(h => [0, 1, 2, 3, 4, 5].map(k => {
    const x = 9 + k * 6;
    return part(() => {
      poly([[x - 0.4, 44], [x + 0.9, 44 - h + 0.6], [x + 1.6, 44 - h], [x + 2.4, 44 - h], [x + 3.1, 44 - h + 0.6], [x + 4.4, 44]], (lx, ly, px, py) =>
        pick(TOOTH, 0.96 - (lx - x) * 0.13 - (ly - 44 + h) * 0.035, px, py));
    }, 0.34);
  }));
  const jaw = part(() => {
    poly([[5, 41], [5.4, 37], [6, 34], [8, 32.4], [10, 32], [16, 33], [22, 35], [32, 33], [44, 32], [52, 36], [52, 43], [8, 43]], (lx, ly, x, y) => {
      if (ly > 40.5) return pick(BELLY, 0.74 - (ly - 40.5) * 0.14 - (lx - 30) * 0.008, x, y);
      return skin(28, 37, 24, 6, 0.6)(lx, ly, x, y);
    });
    line(6.4, 34.4, 10, 32.6, GRN[15]); line(10, 32.6, 22, 35.4, GRN[14]); line(22, 35.4, 44, 32.8, GRN[14]);
    line(5.4, 40.4, 52, 40.4, GRN[3]);
    for (let x = 17; x <= 34; x += 4.4) ball(x, 36.6 - (x % 3) * 0.2, 1.5, 1.2, GRN, 0.14);
    ball(10, 33.4, 3.2, 2.6, GRN, 0.06);
    ell(9.3, 33, 1, 0.8, GRN[1]);
    for (let k = 0; k < 6; k++) {
      const x = 9 + k * 6;
      poly([[x, 43], [x + 1.4, 47.6], [x + 2.6, 47.6], [x + 4, 43]], (lx, ly, px, py) => pick(TOOTH, 0.94 - (lx - x) * 0.12, px, py));
      line(x + 4, 43, x + 2.8, 47, TOOTH[5]);
    }
  });
  const eyes = [false, true].map(shut => part(() => {
    ball(42, 31, 7, 7, GRN, 0.04);
    ell(41, 30, 4.6, 4.6, (nx, ny, q, lx, ly, x, y) => pick(EYEW, lit(nx, ny, Math.sqrt(1 - q)) * 0.8 + 0.3, x, y));
    if (shut) {
      ell(41, 30, 4.7, 4.7, (nx, ny, q, lx, ly, x, y) => pick(GRN, 0.56 - nx * 0.15 - ny * 0.2, x, y));
      line(37, 30.6, 41, 31.4, BLACK, 2); line(41, 31.4, 45, 30.6, BLACK, 2);
    } else {
      ell(39.5, 30.5, 2.5, 2.9, BLACK);
      ell(38.8, 29.3, 0.9, 0.9, WHITE);
      dot(40.4, 31.8, EYEW[1], 2);
    }
    seg(36, 24.4, 47, 26.4, 1.3, 1.3, (s, t, lx, ly, x, y) => pick(GRN, 0.4 - s * 0.2, x, y));
  }));
  const upper = layer();

  function scene(f, ph) {
    const shut = f >= 34 && f < 42;
    let a = 0.5 + 0.03 * Math.sin(ph * 4);
    if (f === 34 || f === 41) a = 0.25;
    else if (shut) a = 0;
    const pressed = k => !shut && f < 42 && f >= 5 * k + 3;
    const wag = Math.sin(ph * 2);
    const tail = part(() => {
      tube(51, 46, 57, 40, 5, 3, GRN, -0.12);
      tube(57, 40, 56 + wag, 32, 3, 1, GRN, -0.05);
      for (const [x, y] of [[55, 40], [57, 36]]) poly([[x - 1, y - 3], [x + 3, y - 1], [x, y + 1]], GRN[13]);
    });
    stamp(tail);
    stamp(body);
    if (!shut) {
      const maw = part(() => {
        poly([[48, 45], [48 - 40 * Math.cos(a), 45 - 40 * Math.sin(a)], [8, 46], [20, 49]], (lx, ly, x, y) => {
          const d = Math.hypot(lx - 40, ly - 42);
          return pick(MOUTH, 0.18 + d / 48 + Math.sin(lx * 1.3 + ly * 0.4) * 0.05, x, y);
        });
      });
      stamp(maw);
    }
    stamp(under);
    if (!shut) {
      stamp(tongue);
      for (let k = 0; k < 6; k++) stamp(lower[pressed(k) ? 0 : 1][k]);
    }
    stamp(feet);
    upper.d.fill(0); upper.x0 = upper.y0 = size; upper.x1 = upper.y1 = -1;
    T = upper;
    stamp(jaw);
    stamp(eyes[shut ? 1 : 0]);
    T = screen;
    xform(upper, a, 49, 42);
    if (f >= 35 && f <= 38) {
      for (const [x, y, dx, dy] of [[10, 31, -1, -1], [9, 39, -1, 0], [15, 28, 0, -1]]) {
        const d = (f - 35) * 0.5;
        line(x + dx * d, y + dy * d, x + dx * (d + 3), y + dy * (d + 3), BELLY[13], 2);
      }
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
return crocodile_teeth_game_hi;
},
function(){
const food_dehydrator_hi = (() => {
  // 食品乾燥機　12fps・48コマ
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

  const METAL = ramp("23263a 3b3f52 61677e 9099ad c3cbdb eef2f8 ffffff");
  const CLEAR = ramp("2a6aa8 3b86d8 70c4f0 a8defa cdeeff f0fbff ffffff");
  const PANEL = ramp("8a2c10 c24a14 f0741c ff9e30 ffc766 fff3a6");
  const DARK = hex("#2c2838"), WHITE = hex("#ffffff"), SEED = hex("#17131f");
  // 皮・果肉・筋
  const FRUIT = [
    [ramp("8a3404 c24a14 f0741c ff9e30"), ramp("e8801c ffa834 ffc766 ffe09a"), hex("#fff0c8")],
    [ramp("14462f 1f7040 369e4a 5ab44a"), ramp("7cc040 a8e05c c8f484 e4ffb4"), hex("#f6ffd8")],
    [ramp("6e0f1e a3162a d02432 ee4a3e"), ramp("e8483c ff6e5e ff9a86 ffc4b4"), hex("#ffe8e0")],
    [ramp("7a4a10 b8761a e8a82a ffd447"), ramp("f0b830 ffd447 ffec80 fff8c0"), hex("#fffbe4")]
  ];
  const brushed = (lx, ly, x, y, x0, w, bias) =>
    pick(METAL, round((lx - x0) / w) * 0.72 + 0.14 + bias + (vn(x * 0.06, y * 1.7) - 0.5) * 0.09, x, y);

  const base = part(() => {
    for (const x of [14, 48]) area(x, 58, x + 5.4, 61.6, (lx, ly, px, py) => pick(METAL, 0.22 - (lx - x) * 0.02, px, py));
    area(10, 47, 57.6, 58.6, (lx, ly, x, y) => brushed(lx, ly, x, y, 10, 48, ly > 56.6 ? -0.2 : 0));
    ell(34, 47, 24, 4, (nx, ny, q, lx, ly, x, y) => brushed(lx, ly, x, y, 10, 48, 0.14 - ny * 0.08));
    line(11, 56.4, 57, 56.4, METAL[13]);
  });
  const dial = [false, true].map(hot => part(() => {
    ball(16, 53, 2.2, 2.2, PANEL, hot ? 0.18 : -0.3);
    ball(52, 53, 2.6, 2.6, METAL, 0);
    line(52, 53, 52.8, 50.9, METAL[1], 2);
    area(23.6, 49.6, 43.8, 57, METAL[2]);
    area(26, 51, 41.6, 55.8, (lx, ly, x, y) => pick(PANEL, (hot ? 0.66 : 0.4) - Math.abs(lx - 33.8) * 0.025 - Math.abs(ly - 53.4) * 0.08 + ((y % 3 === 0) ? -0.06 : 0), x, y));
    if (hot) line(29, 52, 35, 52, PANEL[17]);
  }));
  const fruit = (cx, cy, kind) => {
    const [skin, flesh, rib] = FRUIT[kind];
    const L = part(() => {
      ell(cx, cy, 6, 3.4, (nx, ny, q, lx, ly, x, y) => pick(skin, 0.62 - nx * 0.2 - ny * 0.34, x, y));
      ell(cx, cy - 0.2, 4.8, 2.6, (nx, ny, q, lx, ly, x, y) => pick(flesh, 0.7 - q * 0.3 - ny * 0.12 + (vn(x * 0.8, y * 0.8) - 0.5) * 0.3, x, y));
      if (kind !== 2) for (let k = 0; k < 8; k++) {
        const an = k * PI / 4 + kind;
        line(cx, cy - 0.2, cx + 4 * Math.cos(an), cy - 0.2 + 2.1 * Math.sin(an), rib);
      }
      ell(cx, cy - 0.2, 1.2, 0.8, rib);
      if (kind === 1) for (const d of [-2.2, 2.2]) { dot(cx + d, cy - 0.4, SEED, 2); dot(cx, cy + d / 2 - 0.4, SEED, 2); }
      if (kind === 2) for (const [dx, dy] of [[-3, -0.6], [-1.6, 1], [2, 0.8], [3, -0.8], [0.4, -1.6]]) dot(cx + dx, cy + dy, rib, 2);
    }, 0.34);
    stamp(L);
  };
  const stack = part(() => {
    for (let i = 0; i < 3; i++) {
      const y = 40 - i * 10;
      const tray = part(() => {
        area(11, y - 2, 56.6, y + 6.4, (lx, ly, x, y2) => pick(CLEAR, round((lx - 11) / 46) * 0.5 + 0.34 + ((lx > 16 && lx < 18) || (lx > 50 && lx < 51) ? 0.2 : 0), x, y2));
        ell(34, y - 2, 23, 3.6, (nx, ny, q, lx, ly, x, y2) => pick(CLEAR, 0.82 - nx * 0.14, x, y2));
        ell(34, y - 2, 20.4, 2.6, (nx, ny, q, lx, ly, x, y2) => pick(CLEAR, 0.44 + ny * 0.18 + ((Math.floor(lx / 2.2) & 1) ? 0.08 : 0), x, y2));
        for (const x of [13.4, 24, 43.6, 54]) area(x, y + 1.8, x + 1, y + 5.4, CLEAR[15]);
      });
      stamp(tray);
      fruit(21, y + 1, i % 4);
      fruit(34, y + 2, (i + 1) % 4);
      fruit(47, y + 1, (i + 2) % 4);
      area(11, y + 4.8, 56.6, y + 6.6, (lx, ly, x, y2) => pick(METAL, round((lx - 11) / 46) * 0.66 + 0.34 - (ly - y - 5) * 0.14, x, y2));
    }
  });
  const lid = part(() => {
    ell(34, 17, 23.2, 5.2, (nx, ny, q, lx, ly, x, y) => pick(CLEAR, 0.76 - nx * 0.22 - ny * 0.2 - (q > 0.8 ? 0.16 : 0), x, y));
    area(11.6, 17.8, 56.4, 19.8, (lx, ly, x, y) => pick(METAL, round((lx - 12) / 44) * 0.66 + 0.34, x, y));
    line(19, 15.4, 24, 13.8, WHITE, 2); line(26, 13.4, 29, 13.2, WHITE, 2); line(15.6, 17, 16.6, 16.4, WHITE, 2);
    area(29, 10, 39.6, 14, (lx, ly, x, y) => brushed(lx, ly, x, y, 29, 11, 0));
    ell(34.3, 10, 5.3, 1.3, (nx, ny, q, lx, ly, x, y) => pick(METAL, 0.8 - nx * 0.2, x, y));
  });

  function scene(f, ph) {
    stamp(base);
    stamp(dial[f % 12 < 8 ? 1 : 0]);
    stamp(stack);
    stamp(lid);
    // 温風の波線
    for (let i = 0; i < 3; i++) {
      const x = [20, 34, 48][i], y0 = i === 1 ? 7.6 : 13;
      const n = Math.round((i === 1 ? 4.6 : 9) * Z);
      for (let k = 0; k < n; k++) {
        const u = (((k - f + i * 7) % 12) + 12) % 12;
        if (u > 8) continue;
        const sx = x + 1.8 * Math.sin(k * 0.38 - ph * 4 + i);
        dot(sx, y0 - k / Z, PANEL[u > 2 && u < 7 ? 10 : 13], 2);
        if (u > 3 && u < 6) dot(sx + 0.8, y0 - k / Z, PANEL[15]);
      }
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
return food_dehydrator_hi;
},
function(){
const ultrasonic_cleaner_hi = (() => {
  // 超音波洗浄機　12fps・48コマ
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

  const METAL = ramp("23263a 3b3f52 61677e 9099ad c3cbdb eef2f8 ffffff");
  const GLASS = ramp("3b86d8 70c4f0 a8defa cdeeff f0fbff ffffff");
  const WATER = ramp("14204a 1c2c66 2a52a8 3b86d8 70c4f0 cdeeff");
  const GOLD = ramp("4a2c06 7a4a10 b8761a e8a82a ffd447 fff3a6 ffffff");
  const BLUE = ramp("14204a 1c2c66 2a52a8 3b86d8 70c4f0 cdeeff ffffff");
  const DARK = hex("#17131f"), WHITE = hex("#ffffff"), FOAM = hex("#eef8ff");

  const lid = part(() => {
    poly([[12, 24], [16, 8], [17.6, 7], [50.4, 7], [52, 8], [56, 24]], (lx, ly, x, y) => {
      const s = (lx + ly) % 17;
      return pick(GLASS, 0.62 - (ly - 8) * 0.008 + (s < 3 ? 0.3 : s < 4 ? 0.14 : 0), x, y);
    });
    poly([[16, 22], [19, 11], [49, 11], [52, 22]], (lx, ly, x, y) => {
      const s = (lx + ly * 0.9) % 19;
      return pick(GLASS, 0.32 - (ly - 11) * 0.006 + (s < 3.4 ? 0.42 : s > 6 && s < 7.2 ? 0.26 : 0), x, y);
    });
    line(17, 8, 51, 8, WHITE);
    for (const x of [15, 49]) area(x, 22.4, x + 4, 24, (lx, ly, px, py) => pick(METAL, 0.45, px, py));
  });
  const shell = part(() => {
    for (const x of [12, 49]) area(x, 58, x + 6.4, 61.6, (lx, ly, px, py) => pick(METAL, 0.2 - (ly - 58) * 0.03, px, py));
    poly([[8, 24], [9, 22.4], [11, 21], [57, 21], [59, 22.4], [60, 24], [60, 54], [59, 56], [56, 58], [12, 58], [9, 56], [8, 54]], (lx, ly, x, y) => {
      let v = round((lx - 8) / 52) * 0.7 + 0.16 + (vn(x * 0.05, y * 1.6) - 0.5) * 0.1;
      if (ly < 25) v += 0.2;
      else if (ly > 56) v -= 0.22;
      return pick(METAL, v, x, y);
    });
    line(9.4, 47, 58.6, 47, METAL[4]);
    line(9.4, 47.8, 58.6, 47.8, METAL[16]);
    area(10.8, 24.4, 57.2, 45.8, METAL[2]);
    for (const [x, y] of [[10, 45.4], [58, 45.4], [10, 55], [58, 55]]) ball(x, y, 0.9, 0.9, METAL, 0.2);
  });
  const glasses = part(() => {
    for (const cx of [21, 35]) {
      ell(cx, 38, 6.4, 5.4, (nx, ny, q, lx, ly, x, y) => pick(GOLD, 0.56 - nx * 0.26 - ny * 0.34, x, y));
      ell(cx, 38, 4.8, 3.8, (nx, ny, q, lx, ly, x, y) => {
        const s = nx - ny * 0.9;
        return pick(GLASS, 0.34 + ny * 0.22 + (s > -0.7 && s < -0.25 ? 0.42 : s > 0.05 && s < 0.2 ? 0.26 : 0) + (q > 0.7 ? -0.16 : 0), x, y);
      });
      line(cx - 5.2, 34.6, cx - 2, 32.8, GOLD[15]);
    }
    tube(26.6, 36.2, 29.4, 36.2, 0.8, 0.8, GOLD, 0.1);
    tube(15.2, 36, 13, 31.6, 0.8, 0.8, GOLD, 0.06);
    tube(40.8, 36, 43, 31.6, 0.8, 0.8, GOLD, 0);
  });
  const ring = part(() => {
    ell(49, 40, 5.2, 4.2, (nx, ny, q, lx, ly, x, y) => {
      if (q < 0.4) return 0;
      const s = Math.sin(Math.atan2(ny, nx) * 2 + 1.2);
      return pick(GOLD, 0.54 - nx * 0.2 - ny * 0.3 + s * 0.2, x, y);
    });
    poly([[46, 35], [48, 32], [51, 32], [53, 35], [49.5, 38.4]], (lx, ly, x, y) => {
      let v = ly < 34.2 ? 0.86 : lx < 48.6 ? 0.6 : lx < 50.6 ? 0.46 : 0.3;
      return pick(GLASS, v, x, y);
    });
    line(46.4, 34.6, 52.6, 34.6, WHITE);
    line(48.6, 34.6, 49.5, 38, GLASS[4]);
  }, 0.3);
  const panel = part(() => {
    area(26, 50.6, 41.4, 55.6, DARK);
  });
  const knob = part(() => {
    ball(51, 53, 2.8, 2.8, METAL, -0.04);
    line(51, 53, 52.6, 51.2, METAL[1], 2);
  });
  const lamps = [false, true].map(on => part(() => { ball(18, 53, 2.8, 2.8, BLUE, on ? 0.16 : -0.34); }));

  function scene(f, ph) {
    stamp(lid);
    stamp(shell);
    const surf = x => 29 + Math.sin(x * 0.7 + ph * 8) * 0.9 + Math.sin(x * 0.31 - ph * 4) * 0.7;
    // 水槽の中の水
    area(12, 25.4, 56.4, 45, (lx, ly, x, y) => {
      const s = surf(lx);
      if (ly < s) return pick(METAL, 0.06 + (ly - 25) * 0.012, x, y);
      if (ly < s + 0.7) return WATER[17];
      if (ly < s + 1.5) return WATER[14];
      let v = 0.8 - (ly - 29) * 0.04;
      v += Math.sin(lx * 0.9 + Math.sin(ly * 0.7 + ph * 2) * 1.8) * 0.045;
      if (lx < 13.4 || lx > 55) v -= 0.14;
      return pick(WATER, v, x, y);
    });
    stamp(glasses, 0, (f % 4 < 2 ? 0 : 0.42));
    stamp(ring);
    // 泡
    [[15, 0], [28, 9], [43, 18], [53, 5], [24, 27], [39, 33], [47, 41], [18, 37], [33, 4], [51, 22]].forEach(([x, o], i) => {
      const t = (f * 2 + o) % 16;
      const y = 44 - t;
      if (y < surf(x) + 2) return;
      const bx = x + Math.sin(t * 0.8 + i) * 0.9;
      if (i % 3 === 0) {
        ell(bx, y, 1.3, 1.3, (nx, ny, q) => q > 0.4 ? FOAM : 0);
        dot(bx - 0.5, y - 0.5, WHITE);
      } else dot(bx, y, FOAM, i % 3 === 1 ? 2 : 1);
    });
    // 水面の細かいしぶき
    for (let i = 0; i < 14; i++) {
      if ((f + i * 5) % 8 < 3) {
        const x = 13.5 + i * 3.1;
        dot(x, surf(x) - 1.2 - ((f + i) % 3) * 0.5, WATER[16]);
      }
    }
    // 操作部
    const on = f % 12 < 7;
    stamp(lamps[on ? 1 : 0]);
    if (on) spark(17.4, 52.4, 3, BLUE[14]);
    stamp(panel);
    for (let k = 0; k < 4; k++) {
      const lv = k <= (f / 6 | 0) % 4;
      area(27.8 + k * 3.3, 51.8, 30 + k * 3.3, 54.4, (lx, ly, x, y) => pick(BLUE, lv ? 0.8 - (ly - 52) * 0.12 : 0.18, x, y));
    }
    stamp(knob);
    // 振動の線
    const d = (f % 6) < 3 ? 0 : 1;
    for (const [x, s] of [[5 - d, 1], [62 + d, -1]]) {
      for (let k = 0; k < 3; k++) {
        const y = 30 + k * 6;
        line(x + s, y - 1.2, x, y, BLUE[9], 2);
        line(x, y, x, y + 1.2, BLUE[9], 2);
        line(x, y + 1.2, x + s, y + 2.4, BLUE[9], 2);
      }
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
return ultrasonic_cleaner_hi;
},
function(){
const kerosene_fan_heater_hi = (() => {
  // 石油ファンヒーター　12fps・48コマ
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

  const BEIGE = ramp("5a4038 8c6e5e b89c86 d9c2a6 f0e0c8 fff5e2 ffffff");
  const DARK = ramp("0c0a12 17131f 2c2838 47435a 61677e");
  const FIRE = ramp("4a1004 8a2c10 c24a14 f0741c ff9e30 ffc766 fff3a6 ffffff");
  const METAL = ramp("3b3f52 61677e 9099ad c3cbdb eef2f8");
  const LED = [ramp("6e0f1e d02432 ff8a6c ffe0d8"), ramp("14462f 369e4a 6cc84e e4ffbc"), ramp("7a4a10 e8a82a ffd447 fffbe4")];
  const lcd = hex("#b8ec7e"), lcdD = hex("#2c5a38");

  const body = part(() => {
    for (const x of [11, 50]) area(x, 49, x + 6.4, 53, (lx, ly, px, py) => pick(DARK, 0.6 - (ly - 49) * 0.1, px, py));
  });
  const shell = part(() => {
    poly([[8, 12], [9, 10.4], [11, 9], [57, 9], [59, 10.4], [60, 12], [60, 49], [59, 50.6], [9, 50.6], [8, 49]], (lx, ly, x, y) => {
      let v = 0.72 - (lx - 34) * 0.0026 - (ly - 30) * 0.004 + (vn(x * 0.8, y * 0.8) - 0.5) * 0.06;
      if (ly < 11.6 || lx < 10) v += 0.2;
      else if (lx > 55.6) v -= 0.2;
      else if (ly > 47.6) v -= 0.24;
      return pick(BEIGE, v, x, y);
    });
    line(9, 22.2, 59, 22.2, BEIGE[6]);
    line(9, 23, 59, 23, BEIGE[17]);
    // 吸気スリット
    for (let k = 0; k < 4; k++) {
      const y = 25.6 + k * 2;
      line(15, y, 53, y, BEIGE[5], 2);
      line(15, y + 0.9, 53, y + 0.9, BEIGE[16]);
    }
    area(12.4, 12.6, 55, 20, DARK[5]);
    area(13, 13.2, 54.4, 19.4, (lx, ly, x, y) => pick(DARK, 0.4 - (ly - 13) * 0.03 + (lx + ly * 2 > 44 && lx + ly * 2 < 50 ? 0.16 : 0), x, y));
    area(16, 14.6, 30.4, 18, lcdD);
    area(11.4, 33.4, 56.6, 47.2, BEIGE[5]);
    area(12.2, 34, 55.8, 46.6, DARK[3]);
  });

  function scene(f, ph) {
    stamp(body);
    stamp(shell);
    for (let k = 0; k < 5; k++) {
      area(17 + k * 2.7, 15.4, 18.6 + k * 2.7, 17.2, lcd);
    }
    [[37, 0], [43, 1], [49, 2]].forEach(([x, i]) => {
      const off = i === 0 && f % 16 >= 10;
      const L = part(() => { ball(x, 16.4, 1.9, 1.9, LED[i], off ? -0.34 : 0.1); });
      stamp(L);
      if (!off) dot(x - 0.8, 15.6, FIRE[17], 2);
    });
    // 吹出口の炎
    const hi = lx => 4.5 + 2.6 * Math.sin(lx * 0.8 + ph * 6) + 1.6 * Math.sin(lx * 0.37 - ph * 10);
    area(13.6, 35.4, 54.2, 45.4, (lx, ly, x, y) => {
      const h = hi(lx) + 0.7 * Math.sin(lx * 2.3 - ph * 12);
      const u = 45.4 - ly;
      if (u > h + 2.6) return pick(FIRE, 0.1 + (ly - 35) * 0.012, x, y);
      const core = (h + 2.6 - u) / (h + 2.6);
      return pick(FIRE, 0.22 + core * 0.82 + Math.sin(lx * 3.4 + u * 1.3 - ph * 8) * 0.06, x, y);
    });
    // 格子
    for (let x = 18; x < 52; x += 6) {
      area(x - 0.1, 34.6, x + 1.1, 46.4, (lx, ly, px, py) => pick(DARK, lx < x + 0.5 ? 0.86 : 0.46, px, py));
    }
    area(12.6, 46, 55.4, 47.2, (lx, ly, x, y) => pick(METAL, round((lx - 12) / 44) * 0.7 + 0.2, x, y));
    area(12.6, 34, 55.4, 34.8, DARK[1]);
    // 温風の流れ
    [[18, -5], [28, -2], [40, 2], [50, 5]].forEach(([x, dx], i) => {
      const n = Math.round(11 * Z);
      for (let k = 0; k < n; k++) {
        const u = (((k - f * 2 + i * 7) % 16) + 16) % 16;
        if (u > 10) continue;
        const t = k / Z;
        const sx = x + dx * t / 10 + 1.4 * Math.sin(t * 0.7 - ph * 6 + i);
        const c = FIRE[t < 4 ? 8 : t < 8 ? 11 : 13];
        dot(sx, 52.6 + t, c, u > 2 && u < 8 ? 3 : 2);
        if (u > 4 && u < 7) dot(sx + 0.4, 52.6 + t, FIRE[15]);
      }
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
return kerosene_fan_heater_hi;
},
function(){
const sakura_tea_hi = (() => {
  // 桜湯　12fps・48コマ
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

  const WOOD = ramp("241008 41231b 6d3b23 9a5b31 c4874c e8bb80");
  const WARE = ramp("7c6a78 a89494 cdbcb0 e8dccb f8f0e2 ffffff");
  const TEA = ramp("c8a86a e0c886 f2e09c fff0b0 fff8d4");
  const PETAL = ramp("8a2455 c4417a ee6fa0 ffa6c4 ffd0e0 fff0f6");
  const LEAF = ramp("14462f 1f7040 369e4a 6cc84e b8ec7e");
  const GOLD = ramp("b8761a e8a82a ffd447 fff3a6");

  const saucer = part(() => {
    const wood = bias => (nx, ny, q, lx, ly, x, y) =>
      pick(WOOD, bias - nx * 0.14 - ny * 0.1 + Math.sin(Math.hypot(nx * 9, ny * 4 + nx * 1.4) * 2.6 + vn(lx * 0.3, ly * 0.9) * 3) * 0.07, x, y);
    ell(34, 55, 28, 7, wood(0.24));
    ell(34, 53, 28, 6.5, (nx, ny, q, lx, ly, x, y) => wood(q > 0.82 ? 0.7 : 0.52)(nx, ny, q, lx, ly, x, y));
    ell(34, 53, 21, 4, wood(0.36));
  });
  const cup = part(() => {
    poly([[26, 50], [42, 50], [43, 56], [25, 56]], (lx, ly, x, y) => pick(WARE, round((lx - 23) / 22) * 0.8 + 0.12 - (ly - 53) * 0.03, x, y));
    line(26, 51, 42, 51, WARE[5]);
    const bowl = part(() => {
      area(8, 33, 60, 52, (lx, ly, x, y) => {
        const nx = (lx - 34) / 26, ny = (ly - 33) / 19, q = nx * nx + ny * ny;
        if (q > 1) return 0;
        let v = lit(nx * 0.9, ny * 0.6, Math.sqrt(1 - q)) * 0.55 + 0.45;
        if (Math.abs(lx - 16 - (ly - 33) * 0.35) < 0.7 && ly < 46) v += 0.16;
        return pick(WARE, v, x, y);
      });
      // 桜の小紋
      for (const [x, y, r] of [[18, 43, 1.7], [26, 47, 1.5], [20, 49, 1.2]]) {
        for (let k = 0; k < 5; k++) {
          const a = k * PI * 0.4 - PI / 2;
          ell(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.9, r * 0.62, r * 0.55, PETAL[11]);
        }
        dot(x - 0.2, y - 0.2, PETAL[4], 2);
      }
      line(27, 45, 30, 46.2, LEAF[10]); line(30, 46.2, 33, 45.6, LEAF[10]);
    });
    stamp(bowl);
    ell(34, 33, 26, 11, (nx, ny, q, lx, ly, x, y) => pick(WARE, 0.92 - nx * 0.1 - (q > 0.88 ? 0.14 : 0), x, y));
    ell(34, 33.5, 23, 8.8, (nx, ny, q, lx, ly, x, y) => pick(WARE, 0.5 + ny * 0.3, x, y));
    ell(34, 34.5, 22.6, 7.8, (nx, ny, q, lx, ly, x, y) => pick(TEA, 0.52 + q * 0.06 + ny * 0.3, x, y));
    ell(34, 35.5, 19, 6, (nx, ny, q, lx, ly, x, y) => pick(TEA, 0.76 - nx * 0.14 + Math.sin(Math.sqrt(q) * 11) * 0.06, x, y));
  });

  function scene(f, ph) {
    stamp(saucer);
    stamp(cup);
    const rot = 0.5 * Math.sin(ph);
    const cx = 34 + 2 * Math.sin(ph), cy = 34 + Math.sin(ph * 2) * 0.6;
    // 八重の花びら（先が割れた形）
    const petal = (an, dist, len, wid, lift, bias) => part(() => {
      const ca = Math.cos(an), sa = Math.sin(an);
      const px = cx + dist * ca, py = cy + dist * 0.49 * sa - lift;
      area(px - len, py - len * 0.7, px + len, py + len * 0.7, (lx, ly, x, y) => {
        const dx = lx - px, dy = (ly - py) * 2;
        const u = (dx * ca + dy * sa) / len, v = (-dx * sa + dy * ca) / wid;
        if (u * u + v * v > 1 || (u > 0.72 && Math.abs(v) < (u - 0.72) * 1.5)) return 0;
        let s = bias + u * 0.22 - v * 0.08;
        if (Math.abs(v) < 0.09 && u < 0.3) s -= 0.14;
        return pick(PETAL, s, x, y);
      });
    }, 0.42);
    const outer = [0, 1, 2, 3, 4].map(k => rot - PI / 2 + k * PI * 0.4).sort((a, b) => Math.sin(a) - Math.sin(b));
    for (const a of outer) stamp(petal(a, 8, 6.4, 7.4, 0, 0.58));
    const inner = [0, 1, 2, 3, 4].map(k => rot + PI / 2 + k * PI * 0.4).sort((a, b) => Math.sin(a) - Math.sin(b));
    for (const a of inner) stamp(petal(a, 4.4, 4, 4.6, 1, 0.34));
    ell(cx, cy - 1, 2.4, 1.6, PETAL[2]);
    for (const [x, y] of [[-1.4, -2.2], [1, -1.4], [-2.2, -0.2], [2, -2.2], [0.2, -0.4]]) {
      line(cx, cy - 1, cx + x, cy + y, PETAL[5]);
      dot(cx + x, cy + y, GOLD[14], 2);
    }
    const float = part(() => {
      ball(49 + Math.sin(ph + 2), 33, 2.8, 1.6, PETAL, 0.14);
      const ly0 = 36 + Math.sin(ph);
      ell(19, ly0, 3.2, 1.8, (nx, ny, q, lx, ly, x, y) => pick(LEAF, 0.56 - nx * 0.2 - ny * 0.3, x, y));
      line(16.4, ly0 + 0.3, 21.6, ly0 - 0.3, LEAF[14]);
    }, 0.4);
    stamp(float);
    line(14, 32, 18, 29.4, WARE[17], 2);
    steam(24, 19, 13, f, 0);
    steam(36, 20, 15, f, 16);
    steam(47, 19, 12, f, 8);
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
return sakura_tea_hi;
}
]);
