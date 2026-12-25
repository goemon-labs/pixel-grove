window.pixelBatch("4261-hi",[
function(){
const yerba_mate_hi = (() => {
  // マテ茶　12fps・48コマ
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
  const SILVER = ramp("2c2e44 47435a 61677e 9099ad c3cbdb eef2f8 ffffff");
  const HERB = ramp("0a2c20 14462f 1f7040 369e4a 6cc84e b8ec7e");
  const GOLD = ramp("7a4a10 b8761a e8a82a ffd447 fff3a6 ffffff");
  const thread = hex("#f0e0c8"), threadD = hex("#41231b");

  const straw = part(() => {
    tube(36, 30, 49, 9, 1.8, 1.8, SILVER, 0.1);
    tube(49, 9, 57, 8, 1.8, 2.3, SILVER, 0.14);
    line(35, 29, 48, 9, SILVER[17]); line(49, 8, 56, 7, SILVER[17]);
    for (const [x, y] of [[41, 22], [44, 17]]) line(x - 1.6, y - 1, x + 1.6, y + 1, SILVER[5]);
  });
  const gourd = part(() => {
    const skin = (lx, ly, x, y) => {
      const nx = (lx - 31) / 22, ny = (ly - 44) / 20;
      const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny * 0.7));
      let v = lit(nx, ny * 0.7, nz) * 0.72 + 0.1 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.16 + (h2(x, y) > 0.94 ? -0.08 : 0);
      if (Math.abs(nx + 0.55 - ny * 0.1) < 0.06 && ny < 0.3) v += 0.14;
      return pick(LEA, v, x, y);
    };
    ell(31, 46, 21, 16, (nx, ny, q, lx, ly, x, y) => skin(lx, ly, x, y));
    ell(31, 29, 14, 9, (nx, ny, q, lx, ly, x, y) => skin(lx, ly, x, y));
    poly([[18, 28], [44, 28], [46, 40], [16, 40]], skin);
    line(20, 31, 17.6, 40, LEA[3]); line(42, 31, 44.4, 40, LEA[3]);
  });
  const belt = part(() => {
    area(8, 40, 54, 53, (lx, ly, x, y) => {
      const nx = (lx - 31) / 21;
      if (Math.abs(nx) > 0.99) return 0;
      const cy = 44 + 4 * Math.sqrt(1 - nx * nx);
      const d = ly - cy;
      if (Math.abs(d) > 3.2) return 0;
      let v = round((lx - 8) / 46) * 0.5 + 0.12 - d * 0.03 + (((x + y * 2) % 7 === 0) ? -0.1 : 0);
      if (Math.abs(d) > 2.6) v += 0.16;
      if (Math.abs(Math.abs(d) - 1.9) < 0.3 && ((lx + 40) % 3) < 1.7) return thread;
      return pick(LEA, v, x, y);
    });
    poly([[31, 44.6], [35.4, 48.4], [31, 52.4], [26.6, 48.4]], (lx, ly, x, y) => pick(GOLD, 0.66 - (lx - 31) * 0.05 - (ly - 48.4) * 0.07, x, y));
    poly([[31, 46.4], [33.2, 48.4], [31, 50.6], [28.8, 48.4]], (lx, ly, x, y) => pick(GOLD, 0.34 + (ly - 48) * 0.08, x, y));
    dot(30, 47.2, GOLD[17], 2);
    for (let y = 33; y < 62; y += 3) {
      if (y > 42 && y < 54) continue;
      line(31, y, 31, y + 1.2, thread);
      dot(31.5, y + 0.4, threadD);
    }
  });
  const foot = part(() => {
    area(21, 59, 41.6, 62, (lx, ly, x, y) => pick(SILVER, round((lx - 20) / 23) * 0.8 + 0.16 - (ly - 60) * 0.06, x, y));
  });
  const mouth = part(() => {
    ell(31, 25, 16.2, 6.2, (nx, ny, q, lx, ly, x, y) => pick(SILVER, 0.56 - nx * 0.28 - ny * 0.1, x, y));
    ell(31, 24, 15, 4.8, (nx, ny, q, lx, ly, x, y) => pick(SILVER, 0.76 - nx * 0.2 + ny * 0.14, x, y));
    ell(31, 25, 12.6, 3.9, (nx, ny, q, lx, ly, x, y) => pick(LEA, 0.14 + ny * 0.1, x, y));
    for (let k = 0; k < 16; k++) {
      const a = k * PI / 8;
      dot(31 + Math.cos(a) * 14, 24.4 + Math.sin(a) * 5, SILVER[k % 2 ? 4 : 16], 2);
    }
  });
  const herbs = part(() => {
    ell(31, 24, 12.2, 4.1, (nx, ny, q, lx, ly, x, y) => pick(HERB, 0.5 - nx * 0.18 - ny * 0.24 + (vn(x * 0.55, y * 0.55) - 0.5) * 0.6, x, y));
    for (let i = 0; i < 70; i++) {
      const a = h2(i, 3) * PI * 2, r = Math.sqrt(h2(i, 7));
      const x = 31 + Math.cos(a) * r * 10.6, y = 23.8 + Math.sin(a) * r * 3.2 - (1 - r) * 0.8;
      line(x, y, x + (h2(i, 11) - 0.5) * 2.4, y - h2(i, 13) * 0.9, HERB[6 + (h2(i, 17) * 12 | 0)]);
    }
  }, 0.36);
  const stem = part(() => {
    tube(36, 26, 40, 18.6, 1.8, 1.8, SILVER, 0.1);
    line(35, 25, 38.8, 18, SILVER[17]);
  });

  function scene(f, ph) {
    stamp(straw);
    stamp(gourd);
    stamp(belt);
    stamp(foot);
    stamp(mouth);
    stamp(herbs);
    stamp(stem);
    // ストローを走る光
    const t = f % 24;
    if (t < 14) {
      const u = t / 13;
      const x = 36 + 13 * u, y = Math.max(25 - 16 * u, 9);
      line(x - 1.6, y + 1.2, x + 0.4, y - 1.8, SILVER[17], 2);
      spark(x, y, t % 4 < 2 ? 5 : 3, hex("#70c4f0"));
    }
    steam(20, 17, 13, f, 0);
    steam(29, 16, 11, f, 20);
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
return yerba_mate_hi;
},
function(){
const chicha_morada_hi = (() => {
  // チチャ・モラーダ　12fps・48コマ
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

  const GLASS = ramp("2a6aa8 4a9ad8 70c4f0 a8defa cdeeff eef8ff ffffff");
  const PURP = ramp("1c0830 331650 562684 7e3eb0 ac68d6 dcaaf2");
  const ICE = ramp("70c4f0 a8defa cdeeff eef8ff ffffff");
  const FRUIT = {
    yellow: ramp("7a4a10 b8761a e8a82a ffd447 fff3a6"),
    red: ramp("6e0f1e a3162a d02432 ee4a3e ff8a6c"),
    green: ramp("14462f 1f7040 369e4a 6cc84e b8ec7e")
  };
  const WHITE = hex("#ffffff");
  const glass = (x0, w) => (lx, ly, x, y) => {
    const u = (lx - x0) / w;
    let v = 0.62 + (u < 0.1 || u > 0.92 ? -0.3 : 0) + (u > 0.14 && u < 0.24 ? 0.3 : 0) + (u > 0.74 && u < 0.86 ? -0.14 : 0);
    return pick(GLASS, v - (ly > 56 ? 0.12 : 0), x, y);
  };

  const handle = part(() => {
    tube(51, 17, 61, 22, 2.4, 2.4, GLASS, -0.06);
    tube(61, 22, 60, 40, 2.4, 2.4, GLASS, -0.12);
    tube(60, 40, 52, 46, 2.4, 2.4, GLASS, -0.18);
    line(60, 24, 59.2, 38, WHITE);
  });
  const jug = part(() => {
    poly([[20, 10], [27, 13], [53, 13], [52, 20], [56, 34], [57, 50], [56, 57], [53, 61], [31, 61], [28, 57], [27, 50], [28, 34], [31, 21]], glass(27, 30));
    line(32, 58.6, 52, 58.6, GLASS[4]);
  });
  const INSIDE = [[32, 21], [51, 21], [54, 34], [55, 50], [51, 58], [33, 58], [29, 50], [30, 34]];
  const liquid = layer();
  const cube = (x, y, r) => part(() => {
    poly([[x - 4, y - 2 + r], [x + 1, y - 4], [x + 5, y - r], [x + 4, y + 4 - r], [x - 2, y + 5], [x - 4 - r, y + 3]], (lx, ly, px, py) =>
      pick(ICE, (ly < y - 1 ? 0.86 : lx > x + 2 ? 0.2 : 0.5) + (vn(px * 0.25, py * 0.25) - 0.5) * 0.3, px, py));
    line(x - 2, y, x + 2, y - 1, WHITE);
    line(x - 2.6, y + 2.6, x - 1, y + 0.6, WHITE);
  }, 0.5);
  const cubes = [cube(37, 28, 1), cube(48, 29, 0), cube(43, 37, 2)];
  const dice = [[35, 45, "yellow", 1], [49, 43, "red", -1], [41, 52, "green", 1], [49, 53, "yellow", -1]].map(([x, y, c]) => ({
    x,
    L: part(() => {
      const R = FRUIT[c];
      area(x - 3, y - 3, x + 3, y + 3, (lx, ly, px, py) => {
        let v = 0.52 + (vn(px * 0.5, py * 0.5) - 0.5) * 0.24;
        if (ly < y - 1.4) v = 0.86;
        else if (lx > x + 1.4) v = 0.24;
        return pick(R, v, px, py);
      });
      dot(x - 2, y - 2.2, WHITE, 2);
    }, 0.3)
  }));
  const rim = part(() => {
    tube(20, 10, 28, 13, 1, 1, GLASS, 0.3);
    line(27, 13, 53, 13, WHITE, 2);
  }, 0.45);
  const cup = part(() => {
    poly([[6, 40], [28, 40], [26, 57], [25, 62], [9, 62], [8, 57]], glass(6, 22));
    line(10, 60, 24, 60, GLASS[5]);
  });

  function scene(f, ph) {
    const bob = Math.sin(ph * 2);
    stamp(handle);
    stamp(jug);
    // 水差しの中の紫の飲み物
    const surf = x => 23 + Math.sin(x * 0.4 + ph * 4) * 1.1;
    liquid.d.fill(0); liquid.x0 = liquid.y0 = size; liquid.x1 = liquid.y1 = -1;
    T = liquid;
    poly(INSIDE, (lx, ly, x, y) => {
      const s = surf(lx);
      if (ly < s) return 0;
      if (ly < s + 0.9) return PURP[15];
      if (ly < s + 2) return PURP[12];
      const u = (lx - 29) / 26;
      let v = 0.34 + (u > 0.1 && u < 0.2 ? 0.26 : 0) - (u > 0.82 ? 0.16 : 0) - (ly - 40) * 0.005;
      v += Math.sin(lx * 0.5 + Math.sin(ly * 0.4 + ph * 2) * 2) * 0.05;
      return pick(PURP, v, x, y);
    });
    T = screen;
    stamp(liquid);
    stamp(cubes[0], 0, bob);
    stamp(cubes[1], 0, -bob);
    stamp(cubes[2], 0, bob);
    for (const d of dice) stamp(d.L, 0, Math.sin(ph * 2 + d.x) * 0.8);
    line(32, 27, 31, 44, PURP[14], 2); line(33, 27, 32.4, 36, WHITE); line(53, 45, 52, 54, PURP[11], 2);
    stamp(rim);
    // 受けのグラス
    stamp(cup);
    const lv = 49 + Math.sin(ph * 6) * 0.6;
    area(8, lv - 1, 27, 59, (lx, ly, x, y) => {
      const e = (ly - 40) * 0.13;
      if (lx < 8.5 + e || lx > 25.5 - e) return 0;
      const s = lv + Math.sin(lx * 0.8 + ph * 8) * 0.8;
      if (ly < s) return 0;
      if (ly < s + 0.8) return PURP[15];
      if (ly < s + 1.7) return PURP[11];
      const u = (lx - 8) / 18;
      return pick(PURP, 0.34 + (u > 0.16 && u < 0.28 ? 0.24 : 0) - (u > 0.78 ? 0.14 : 0), x, y);
    });
    line(9, 42, 11, 57, WHITE, 2);
    ell(17, 40.5, 11, 1.7, (nx, ny, q) => q > 0.6 ? GLASS[16] : 0);
    // 注がれる流れ
    const stream = part(() => {
      let px = 21, py = 11;
      for (let k = 1; k <= 12; k++) {
        const u = k / 12;
        const nx = 22 - 7 * Math.sin(u * PI / 2) + Math.sin(k * 0.9 - ph * 8) * 0.5;
        const ny = 11 + u * u * 20 + u * (lv - 31);
        const hi = (k - f + 48) % 4 < 2 ? 0.08 : -0.02;
        seg(px, py, nx, ny, 2.5 - u, 2.4 - u, (s, t, lx, ly, x, y) => pick(PURP, 0.62 + hi - s * 0.24, x, y));
        px = nx; py = ny;
      }
    }, 0.4);
    stamp(stream);
    for (let i = 0; i < 6; i++) {
      const t = (f + i * 2) % 12;
      const s = i % 2 ? -1 : 1;
      dot(16 + s * (2 + t * 0.5) + (i > 3 ? 1.4 : 0), lv - 2 - Math.sin(t * PI / 12) * (3 + i % 3), PURP[13], t < 8 ? 2 : 1);
    }
    if (f % 24 < 8) spark(51, 18, 5, hex("#70c4f0"));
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
return chicha_morada_hi;
},
function(){
const eggnog_cup_hi = (() => {
  // エッグノッグ　12fps・48コマ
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

  const RED = ramp("4a0616 8a1024 b3192c d92c34 f25545 ff9478");
  const GRN = ramp("0c3424 14592f 247c3c 3fa446 72cc50 b4ec80");
  const WHITE = ramp("9a8490 c9b4a8 e8d8c4 f8eedc fffaf0 ffffff");
  const EGG = ramp("a86a18 d89a2c f0c04c ffdc74 ffee9c");
  const CINN = ramp("2a130c 4a2416 6d3b23 9a5b31 c4874c e8bb80");
  const snow = hex("#fff5e2"), berry = hex("#d02432"), gold = hex("#fff3a6"), goldD = hex("#c8902c");
  const spice = [hex("#6d3b23"), hex("#9a5b31"), hex("#b8761a")];

  const handle = part(() => {
    tube(47, 33, 57, 35, 3, 3, RED, 0.02);
    tube(57, 35, 58, 46, 3, 3, RED, -0.04);
    tube(58, 46, 47, 53, 3, 3, RED, -0.12);
    line(49, 32, 56, 33.2, RED[15]);
  });
  const mug = part(() => {
    const glaze = (R, bias = 0) => (lx, ly, x, y) => {
      let v = round((lx - 8) / 44) * 0.74 + 0.1 + bias;
      if (Math.abs(lx - 19 - (ly > 52 ? (ly - 52) * 0.4 : 0)) < 1.1) v += 0.2;
      if (ly > 57) v -= 0.14;
      return pick(R, v, x, y);
    };
    poly([[10, 29], [50, 29], [49, 53], [47, 57], [44, 60], [16, 60], [13, 57], [11, 53]], glaze(RED));
    area(10.2, 40, 49.8, 50, glaze(GRN, 0.04));
    for (const y of [38, 51]) {
      area(10.2, y, 49.8, y + 1.2, glaze(WHITE, 0.2));
    }
    for (let x = 15; x <= 45; x += 10) {
      for (let k = 0; k < 8; k++) {
        const a = k * PI / 4, r = k % 2 ? 2.4 : 3.4;
        line(x, 45, x + Math.cos(a) * r, 45 + Math.sin(a) * r, snow);
        if (!(k % 2)) {
          const mx = x + Math.cos(a) * 2, my = 45 + Math.sin(a) * 2;
          dot(mx - 0.6, my, snow); dot(mx + 0.6, my, snow);
        }
      }
      ell(x, 45, 1, 1, berry);
      ball(x + 5, 42, 0.9, 0.9, RED, 0.24);
      ball(x + 5, 48, 0.9, 0.9, RED, 0.24);
    }
    for (let x = 13; x <= 47; x += 2.6) {
      line(x, 54.6, x + 1.3, 55.8, gold);
      dot(x + 1.3, 56.6, goldD);
    }
  });
  const rimCream = part(() => {
    ell(30, 29, 21, 5.5, (nx, ny, q, lx, ly, x, y) => pick(WHITE, 0.72 - nx * 0.2 - (q > 0.8 ? 0.1 : 0), x, y));
    ell(30, 29, 18.5, 4, (nx, ny, q, lx, ly, x, y) => pick(EGG, 0.62 - nx * 0.14 + ny * 0.3, x, y));
  });
  const stick = part(() => {
    seg(36, 27, 50, 8, 2.8, 2.8, (s, t, lx, ly, x, y) => pick(CINN, 0.54 - s * 0.26 + Math.sin(s * 9) * 0.07 + (vn(x * 0.6, y * 0.6) - 0.5) * 0.24, x, y));
    line(35, 25, 48, 8, CINN[13]);
    line(37.6, 27.6, 50.6, 10, CINN[4]);
    ball(50, 8, 2.8, 2.8, CINN, 0.2);
    ell(50, 8, 1.8, 1.8, CINN[4]); ell(50.4, 7.6, 1, 1, CINN[11]); dot(50, 7.6, CINN[2], 2);
  });

  function scene(f, ph) {
    const puff = Math.sin(ph * 2);
    stamp(handle);
    stamp(mug);
    stamp(rimCream);
    stamp(stick);
    // ふくらむ泡
    const blobs = [[20, 27, 7 + puff * 0.8, 4.5 + puff], [29, 24 - puff, 9 - puff * 0.6, 6.5 + puff * 0.8], [39, 27, 7 - puff * 0.8, 4.5 - puff * 0.8], [24, 29, 6, 3], [35, 29, 6, 3]];
    const foam = part(() => {
      for (const [cx, cy, rx, ry] of blobs) {
        ell(cx, cy, rx, ry, (nx, ny, q, lx, ly, x, y) =>
          pick(WHITE, lit(nx, ny, Math.sqrt(1 - q)) * 0.5 + 0.52 + (vn(x * 0.5, y * 0.5) - 0.5) * 0.16, x, y));
      }
    }, 0.42);
    stamp(foam);
    // 泡の気泡と香辛料
    for (const [x, y] of [[18, 27], [25, 24], [33, 22], [37, 28], [28, 29]]) {
      dot(x, y - puff * 0.7, WHITE[5], 2);
      dot(x + 0.8, y + 0.6 - puff * 0.7, WHITE[7]);
    }
    for (let i = 0; i < 22; i++) {
      const x = 20 + h2(i, 5) * 19, y = 20.5 + h2(i, 9) * 8;
      if (Math.pow((x - 29.5) / 11, 2) + Math.pow((y - 25) / 5.5, 2) > 1) continue;
      dot(x, y - puff * 0.7, spice[i % 3], i % 4 ? 1 : 2);
    }
    const t = f % 16;
    if (t < 10) {
      const x = 15 + (f < 24 ? 0 : 29), y = 21 - t * 0.6;
      ell(x, y, 1, 1, WHITE[14]);
    }
    steam(17, 18, 12, f, 0);
    steam(29, 14, 9, f, 18);
    steam(41, 19, 9, f, 10);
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
return eggnog_cup_hi;
},
function(){
const treasure_ship_hi = (() => {
  // 七福の宝船　12fps・48コマ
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
  const STRAW = ramp("4a2c10 6d4a1c 9a7030 c49a48 e8c46c ffe29c");
  const RED = ramp("6e0f1e a3162a d02432 ee4a3e ff8a6c ffc0a8");
  const SEA = ramp("1c2c66 2a52a8 3b86d8 70c4f0 cdeeff ffffff");

  const mast = part(() => {
    area(33, 7, 36, 43, (lx, ly, x, y) => pick(WOOD, round((lx - 32.6) / 4) * 0.8 + 0.1 + ((ly % 7) < 0.8 ? -0.2 : 0), x, y));
  });
  const yard = part(() => {
    tube(16.4, 9.4, 52.6, 9.4, 1.6, 1.6, WOOD, 0.08);
    for (const x of [19, 34.5, 50]) line(x, 7.8, x, 11, GOLD[12], 2);
  });
  const bale = (x, y) => part(() => {
    ell(x, y, 6.6, 4.7, (nx, ny, q, lx, ly, px, py) =>
      pick(STRAW, lit(nx * 0.6, ny, Math.sqrt(1 - q)) * 0.7 + 0.14 + ((py + ((px >> 2) & 1)) % 3 === 0 ? -0.14 : 0.04), px, py));
    for (const d of [-3, 3]) { line(x + d, y - 3.8, x + d, y + 3.8, STRAW[3], 2); line(x + d + 0.8, y - 3.4, x + d + 0.8, y + 3.4, STRAW[14]); }
    ell(x - 6, y, 1.8, 3.8, (nx, ny, q, lx, ly, px, py) => pick(STRAW, 0.6 - ny * 0.2 + (Math.sin(Math.sqrt(q) * 9) > 0 ? 0.14 : -0.16), px, py));
  });
  const bales = [bale(18, 40), bale(29, 41), bale(23, 35)];
  const coral = part(() => {
    tube(49, 44, 50, 31, 1.6, 1.2, RED, -0.04);
    tube(50, 38, 57, 33, 1.2, 0.9, RED, 0.04);
    tube(50, 35, 45, 30, 1.1, 0.8, RED, 0.08);
    tube(54, 36, 54, 30, 0.9, 0.7, RED, 0.12);
    tube(49.6, 32, 47.6, 27.6, 0.7, 0.6, RED, 0.1);
    tube(55.6, 34, 58, 30, 0.6, 0.6, RED, 0.06);
    for (const [x, y] of [[47.6, 27.4], [54, 29.6], [45, 29.6], [57, 33], [58, 29.8]]) ball(x, y, 1.1, 1.1, RED, 0.16);
  });
  const koban = [[38, 37], [44, 41], [33, 42]].map(([x, y]) => part(() => {
    ell(x, y, 3.9, 5.1, (nx, ny, q, lx, ly, px, py) => pick(GOLD, q > 0.7 ? 0.62 - nx * 0.3 - ny * 0.3 : 0.64 - nx * 0.14 + ((ly % 1.6) < 0.6 ? -0.12 : 0.04), px, py));
    ell(x, y - 2.2, 1.1, 1, GOLD[5]); ell(x, y + 2.4, 1.3, 1.1, GOLD[5]);
    line(x - 2, y, x + 2, y, GOLD[16]);
  }, 0.3));
  const hull = part(() => {
    poly([[7, 39], [12, 43], [55, 43], [61, 37], [57, 51], [50, 57], [18, 57], [10, 50]], (lx, ly, x, y) => {
      const bend = ly + Math.pow((lx - 34) / 27, 2) * 3;
      let v = 0.5 - (lx - 34) * 0.004 - (ly - 46) * 0.018 + (vn(lx * 0.18, ly * 2) - 0.5) * 0.2;
      const p = ((bend % 3.6) + 3.6) % 3.6;
      if (p < 0.55) v -= 0.22;
      else if (p < 1.2) v += 0.12;
      if (ly < 46) v += 0.16;
      return pick(WOOD, v, x, y);
    });
    area(10, 45.6, 57.4, 47.6, (lx, ly, x, y) => pick(GOLD, 0.82 - (ly - 45.6) * 0.24 - (lx - 34) * 0.005, x, y));
    line(7.4, 39.4, 12, 43, GOLD[13], 2); line(55, 43, 60.6, 37.4, GOLD[13], 2); line(12, 43, 55, 43, WOOD[15]);
    for (let x = 16; x <= 52; x += 9) {
      ball(x, 51.4, 2, 2, GOLD, 0.06);
      dot(x - 0.4, 51, GOLD[4], 2);
    }
  });
  const ship = layer();
  const sail = layer();

  function scene(f, ph) {
    const bob = 1.5 * Math.sin(ph * 2);
    const tilt = 0.05 * Math.sin(ph * 2 + 1.2);
    const billow = 2.5 + 1.8 * Math.sin(ph * 4);
    ship.d.fill(0); ship.x0 = ship.y0 = size; ship.x1 = ship.y1 = -1;
    sail.d.fill(0); sail.x0 = sail.y0 = size; sail.x1 = sail.y1 = -1;
    T = sail;
    area(15, 10, 58, 34, (lx, ly, x, y) => {
      const v = (ly - 10) / 24;
      const push = Math.sin(v * PI) * billow;
      const l = 18 + push * 0.6, r = 51 + push;
      if (lx < l || lx > r) return 0;
      const u = (lx - l) / (r - l);
      let s = 0.68 + Math.sin(u * PI * 1.1 - 0.1) * 0.14 - (u > 0.72 ? (u - 0.72) * 0.9 : 0) - (u < 0.1 ? 0.14 : 0);
      const band = (ly + push * 0.5) % 6;
      if (band < 0.7) s -= 0.2;
      else if (band < 1.4) s += 0.1;
      if ((x & 3) === 0) s -= 0.03;
      return pick(GOLD, s, x, y);
    });
    ball(35 + billow * 0.8, 22, 6.2, 6.2, RED, 0.02);
    seal(sail);
    T = ship;
    stamp(mast);
    stamp(sail);
    stamp(yard);
    const flag = part(() => {
      poly([[36, 3.6], [41, 4.6 + Math.sin(ph * 6) * 0.6], [46 + billow, 4.4], [43 + billow, 6], [46 + billow, 7.4], [41, 6.8 + Math.sin(ph * 6) * 0.6], [36, 8]], (lx, ly, x, y) =>
        pick(RED, 0.62 + Math.sin(lx * 0.9 - ph * 6) * 0.2, x, y));
    });
    stamp(flag);
    for (const b of bales) stamp(b);
    stamp(coral);
    for (const k of koban) stamp(k);
    stamp(hull);
    T = screen;
    xform(ship, tilt, 34, 48, 0, bob);
    // 波
    const waves = part(() => {
      area(7, 49, 61, 61, (lx, ly, x, y) => {
        const w = 54.5 + 2 * Math.sin(lx * 0.35 + ph * 4);
        if (ly < w) return 0;
        if (ly > 59.6 && (lx < 11 || lx > 57)) return 0;
        if (ly < w + 0.7) return SEA[17];
        if (ly < w + 1.6) return SEA[13];
        const c = Math.sin(lx * 0.35 + ph * 4 + 2 + (ly - w) * 0.5);
        let v = 0.5 - (ly - w) * 0.045 + (c > 0.75 ? 0.22 : 0);
        if (Math.abs(ly - w - 3.4) < 0.4 && c > -0.2) v = 0.66;
        return pick(SEA, v, x, y);
      });
    });
    stamp(waves);
    const spots = [[18, 33], [38, 36], [57, 32], [29, 39], [44, 40], [22, 14]];
    const k = f / 8 | 0, u = f % 8;
    if (u < 6) spark(spots[k][0], spots[k][1] + bob, u > 1 && u < 4 ? 7 : 3);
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
return treasure_ship_hi;
},
function(){
const ship_in_bottle_hi = (() => {
  // ボトルシップ　12fps・48コマ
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
  const GLASS = ramp("4a9ad8 70c4f0 a8defa cdeeff e8f7ff ffffff");
  const SEA = ramp("101a44 1c2c66 2a52a8 3b86d8 70c4f0 cdeeff ffffff");
  const SAIL = ramp("8c6e5e b89c86 d9c2a6 f0e0c8 fff5e2 ffffff");
  const RED = ramp("6e0f1e a3162a d02432 ee4a3e ff8a6c");
  const CORK = ramp("5a3a1c 8a5c2c b4844c d8ac70 f0d0a0");
  const WHITE = hex("#ffffff"), rope = hex("#6d5a66"), port = hex("#ffd447");

  const stand = part(() => {
    const wood = base => (lx, ly, x, y) => pick(WOOD, base - (lx - 32) * 0.004 + Math.sin(ly * 3 + vn(lx * 0.2, ly) * 6) * 0.1, x, y);
    for (const x of [17, 43]) poly([[x - 4, 48], [x + 4, 56], [x - 6, 56]], wood(0.34));
    poly([[13, 49], [19, 54], [24, 55], [24, 57], [13, 57]], wood(0.52));
    poly([[49, 49], [43, 54], [38, 55], [38, 57], [49, 57]], wood(0.46));
    poly([[10, 56], [54, 56], [57, 62], [7, 62]], (lx, ly, x, y) => wood(ly < 58 ? 0.72 : ly > 60 ? 0.3 : 0.52)(lx, ly, x, y));
    line(10, 56.4, 54, 56.4, WOOD[15]);
  });
  const bottle = part(() => {
    const body = (lx, ly, x, y) => {
      const d = (ly - 34) / 19;
      let v = 0.66 - Math.pow(Math.abs(d), 3) * 0.34 + (d < -0.72 && d > -0.84 ? 0.22 : 0) - (lx - 30) * 0.0022;
      return pick(GLASS, v, x, y);
    };
    const flat = (nx, ny, q, lx, ly, x, y) => body(lx, ly, x, y);
    ell(16, 34, 11, 19, flat);
    area(16, 15, 44, 53.6, body);
    ell(43, 34, 8, 19, flat);
    poly([[44, 17], [52, 28], [55, 28], [55, 40], [52, 40], [44, 51]], body);
    area(52, 28, 57, 40.6, body);
  });
  const boat = layer();
  const hull = part(() => {
    poly([[13, 38], [45, 39], [43, 42], [40, 45], [18, 45], [15, 42]], (lx, ly, x, y) => {
      if (ly >= 41 && ly < 43) return pick(RED, 0.66 - (lx - 28) * 0.008, x, y);
      return pick(WOOD, (ly < 41 ? 0.72 : 0.3) - (lx - 28) * 0.006 + ((ly % 1.6) < 0.5 ? -0.14 : 0), x, y);
    });
    line(13, 38.2, 45, 39.2, WOOD[15]);
    for (let x = 20; x <= 38; x += 4.5) dot(x, 39.6, port, 2);
  });
  const masts = part(() => {
    for (const [x, y] of [[22, 16], [34, 20]]) area(x, y, x + 1.4, 39, (lx, ly, px, py) => pick(WOOD, lx < x + 0.7 ? 0.62 : 0.3, px, py));
    line(22.6, 16, 13, 38, rope); line(22.6, 16, 34.6, 20.4, rope); line(34.6, 20.4, 46, 38, rope);
  });
  const sails = part(() => {
    const cloth = (p, x0, x1, y0, y1) => {
      const L = part(() => poly(p, (lx, ly, x, y) => {
        const u = (lx - x0) / (x1 - x0), v = (ly - y0) / (y1 - y0);
        let s = 0.64 + Math.sin(u * PI) * 0.26 - (u > 0.76 ? 0.24 : 0) - (v > 0.84 ? 0.14 : 0);
        if ((ly - y0) % 2.6 < 0.45) s -= 0.1;
        return pick(SAIL, s, x, y);
      }), 0.36);
      stamp(L);
    };
    cloth([[15, 23], [29, 23], [30.4, 26], [31, 29], [29, 30.4], [22, 29.4], [15, 30], [17, 27]], 15, 31, 23, 30);
    cloth([[14, 32], [30, 32], [31.4, 35], [32, 37], [23, 36], [14, 37], [16, 35]], 14, 32, 32, 37);
    cloth([[30, 25], [40, 25], [41.4, 28], [42, 31], [40, 32], [35, 31], [30, 32]], 30, 42, 25, 32);
    cloth([[37, 32], [46, 38], [37, 38]], 36, 47, 32, 38);
    tube(15, 23, 29.4, 23, 0.55, 0.55, WOOD, 0.1); tube(14, 32, 30.4, 32, 0.55, 0.55, WOOD, 0.1); tube(30, 25, 40.4, 25, 0.55, 0.55, WOOD, 0.1);
  });
  const rimNeck = part(() => {
    area(55, 26, 58, 43, (lx, ly, x, y) => pick(GLASS, lx < 56 ? 0.86 : lx < 57 ? 0.5 : 0.24, x, y));
  });
  const cork = part(() => {
    area(58, 29, 62.6, 40, (lx, ly, x, y) => pick(CORK, 0.72 - (ly - 34.5) * 0.06 + (vn(x * 0.5, y * 0.5) - 0.5) * 0.34 - (lx > 61.4 ? 0.2 : 0), x, y));
    for (const [dx, dy] of [[60, 32], [59.4, 36], [61, 38], [60.6, 34.6]]) dot(dx, dy, CORK[3], 2);
  });

  function scene(f, ph) {
    const rock = Math.sin(ph * 2);
    stamp(stand);
    stamp(bottle);
    // 瓶の中の海
    const sea = x => 42 + 1.6 * Math.sin(x * 0.45 - ph * 4) + rock * (x - 30) * 0.06;
    const inGlass = (lx, ly) => !((lx < 16 && Math.pow((lx - 16) / 9.6, 2) + Math.pow((ly - 34) / 17.8, 2) > 1) ||
      (lx > 43 && Math.pow((lx - 43) / 6.8, 2) + Math.pow((ly - 34) / 17.8, 2) > 1));
    area(7, 38, 49.6, 52, (lx, ly, x, y) => {
      const s = sea(lx);
      if (ly < s || !inGlass(lx, ly)) return 0;
      if (ly < s + 0.7) return WHITE;
      if (ly < s + 1.3) return SEA[14];
      let v = 0.52 - (ly - s) * 0.04;
      if (Math.abs(ly - s - 3 - Math.sin(lx * 0.8 + ph * 4) * 0.8) < 0.4) v += 0.24;
      return pick(SEA, v, x, y);
    });
    // 帆船
    boat.d.fill(0); boat.x0 = boat.y0 = size; boat.x1 = boat.y1 = -1;
    T = boat;
    stamp(masts);
    stamp(sails);
    const flag = part(() => poly([[23.4, 16], [27, 16.6 + Math.sin(ph * 8) * 0.6], [31, 17.4], [27, 18.6 + Math.sin(ph * 8) * 0.6], [23.4, 20]], (lx, ly, x, y) => pick(RED, 0.66 + Math.sin(lx - ph * 8) * 0.2, x, y)), 0.3);
    stamp(flag);
    stamp(hull);
    T = screen;
    xform(boat, 0.13 * Math.sin(ph * 2 + 0.8), 28, 42, 0, sea(28) - 42);
    // 手前の波
    area(11, 43, 47, 50.4, (lx, ly, x, y) => {
      const s = sea(lx) + 2.5;
      if (ly < s) return 0;
      if (ly < s + 0.6) return SEA[16];
      return pick(SEA, 0.42 - (ly - s) * 0.045 + Math.sin(lx * 0.9 - ph * 4 + ly) * 0.06, x, y);
    });
    // 瓶の光沢
    const gx = 3 * Math.sin(ph);
    line(16 + gx, 17.6, 30 + gx, 17.6, WHITE, 2); line(33 + gx, 17.6, 35 + gx, 17.6, WHITE, 2);
    line(9.6, 27 + gx, 9.6, 37 + gx, WHITE, 2); line(10.4, 24 + gx, 13, 20.8 + gx, WHITE);
    line(22 - gx, 51.4, 36 - gx, 51.4, SEA[13], 2); line(39 - gx, 51.4, 41 - gx, 51.4, SEA[13], 2);
    line(46.4, 22, 49.6, 30 + gx, WHITE);
    stamp(rimNeck);
    stamp(cork);
    if (f % 24 < 6) spark(13 + (f < 24 ? 0 : 32), 20, 5, hex("#70c4f0"));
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
return ship_in_bottle_hi;
},
function(){
const shisa_statue_hi = (() => {
  // シーサー　12fps・48コマ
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

  const CLAY = ramp("3a0e08 6a2008 8a2c10 b84414 e06418 f88c28 ffb850 ffdc88");
  const STONE = ramp("3b3f52 61677e 9099ad c3cbdb eef2f8 ffffff");
  const MOUTH = ramp("2c0410 4e0818 6e0f1e a3162a");
  const TONG = ramp("a3162a d02432 ee4a3e ff8a6c");
  const EYE = ramp("7a4a10 b8761a e8a82a ffd447 fff3a6");
  const TOOTH = ramp("b89c86 d9c2a6 f0e0c8 fff5e2 ffffff");
  const BLACK = hex("#17131f"), WHITE = hex("#ffffff"), BLUE = hex("#ffd447");

  // 素焼きのざらつき
  const grit = (x, y) => (vn(x * 0.35, y * 0.35) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.12 : h2(x, y) < 0.05 ? 0.09 : 0);
  const clay = (cx, cy, rx, ry, bias = 0) => ell(cx, cy, rx, ry, (nx, ny, q, lx, ly, x, y) =>
    pick(CLAY, lit(nx, ny, Math.sqrt(1 - q)) * 0.74 + 0.14 + bias + grit(x, y), x, y));

  const plinth = part(() => {
    area(9, 54, 58.6, 61.6, (lx, ly, x, y) => {
      let v = 0.6 - (lx - 34) * 0.004 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.18;
      if (ly < 56) v = 0.86 - (lx - 34) * 0.004;
      else if (ly > 60.4 || lx > 57) v -= 0.26;
      return pick(STONE, v + (h2(x, y) > 0.95 ? -0.16 : 0), x, y);
    });
    line(9.4, 56, 58, 56, STONE[5]);
    for (let x = 13; x < 56; x += 7) {
      area(x, 57.6, x + 3.4, 59.8, STONE[6]);
      line(x, 60, x + 3.4, 60, STONE[15]);
    }
  });
  const trunk = part(() => { clay(34, 45, 17, 11); });
  const legs = [21, 47].map(x => part(() => {
    seg(x, 43, x, 51, 4.5, 4.5, (s, t, lx, ly, px, py) => pick(CLAY, lit(s, 0, Math.sqrt(1 - s * s)) * 0.7 + 0.18 + grit(px, py), px, py));
    clay(x, 52, 6.6, 3.9, 0.04);
    for (let k = -1; k <= 1; k++) {
      line(x + k * 3, 52.4, x + k * 3, 55.4, CLAY[2], 2);
      dot(x + k * 3 - 1.4, 52.4, CLAY[15], 2);
    }
  }));
  const curls = [[16, 17, 6, 1], [52, 17, 6, -1], [13, 27, 6, 1], [55, 27, 6, -1], [15, 37, 6, 1], [53, 37, 6, -1], [23, 11, 6, 1], [45, 11, 6, -1], [34, 10, 6.5, 1]].map(([x, y, r, s]) => part(() => {
    ell(x, y, r, r, (nx, ny, q, lx, ly, px, py) => {
      const a = Math.atan2(ny, nx) * s, rr = Math.sqrt(q);
      const sp = (rr * 2.3 - (a / (PI * 2)) + 8) % 1;
      let v = lit(nx, ny, Math.sqrt(1 - q)) * 0.66 + 0.2 + grit(px, py);
      if (rr > 0.14) v += sp < 0.2 ? -0.3 : sp < 0.42 ? 0.16 : 0;
      return pick(CLAY, v, px, py);
    });
  }, 0.3));
  const ears = part(() => {
    for (const [x, s] of [[20, -1], [48, 1]]) {
      poly([[x - 4, 16], [x + s * 4, 6], [x + 4, 16]], (lx, ly, px, py) => pick(CLAY, 0.5 - (lx - x) * 0.04 + grit(px, py), px, py));
      poly([[x - 1.6, 15], [x + s * 2.6, 9], [x + 1.6, 15]], MOUTH[12]);
    }
  });
  const face = part(() => { clay(34, 26, 18, 15, 0.04); });
  const muzzle = part(() => {
    clay(29, 30, 5.6, 3.6, 0.08);
    clay(39, 30, 5.6, 3.6, 0.08);
    for (const x of [26, 28.4, 30.8, 37, 39.4, 41.8]) dot(x, 30.6 + (x % 2) * 0.4, CLAY[4], 2);
  });
  const nose = part(() => {
    clay(34, 27, 5.2, 3.8, -0.02);
    ell(31.9, 28, 1.3, 1.1, BLACK); ell(36.1, 28, 1.3, 1.1, BLACK);
    line(31, 25, 35, 24.2, CLAY[16], 2);
    dot(33.4, 29.6, CLAY[3], 2);
  });
  const brow = part(() => {
    for (const [x, s] of [[25, -1], [43, 1]]) {
      seg(x - s * 6, 17, x + s * 5, 14, 2, 1.5, (w, t, lx, ly, px, py) => pick(CLAY, 0.74 - w * 0.24 + Math.sin(t * 26) * 0.12, px, py));
    }
    ball(34, 15.6, 2.2, 2, CLAY, 0.18);
    dot(33.6, 13, CLAY[2], 2);
  });
  const eyes = [false, true].map(glow => part(() => {
    for (const x of [25, 43]) {
      ell(x, 21, 5.1, 4.5, (nx, ny, q, lx, ly, px, py) => pick(TOOTH, 0.94 - (ny < -0.4 ? 0.3 : 0) - nx * 0.06, px, py));
      ell(x, 21.5, 3.1, 3.1, (nx, ny, q, lx, ly, px, py) => pick(EYE, (glow ? 0.82 : 0.46) + ny * 0.34, px, py));
      ell(x, 21.6, 1.2, 2.2, BLACK);
      ell(x - 1.2, 20.2, 0.8, 0.8, WHITE);
    }
  }));

  function scene(f, ph) {
    stamp(plinth);
    const tw = Math.sin(ph * 2);
    const tail = part(() => {
      tube(50, 49, 57, 42, 3, 3.5, CLAY, -0.08);
      clay(56 + tw, 38, 5.2, 6.2, -0.02);
      for (let k = 0; k < 3; k++) {
        line(56 + tw - 3 + k * 2.4, 42, 56 + tw + k - 1, 35 + k * 1.4, CLAY[4]);
        line(56 + tw - 2 + k * 2.4, 42, 56 + tw + k, 35 + k * 1.4, CLAY[15]);
      }
    });
    stamp(tail);
    stamp(trunk);
    for (const l of legs) stamp(l);
    for (const c of curls) stamp(c);
    stamp(ears);
    stamp(face);
    // ぱくぱく動く口
    const open = 3.5 + 3.5 * Math.max(-0.7, Math.sin(ph * 4));
    const mouth = part(() => {
      poly([[20, 32], [48, 32], [46, 35 + open], [40, 38 + open], [28, 38 + open], [22, 35 + open]], (lx, ly, x, y) => pick(MOUTH, 0.5 - (ly - 34) * 0.03 + Math.abs(lx - 34) * 0.02, x, y));
      ell(34, 36 + open, 7, 2.6, (nx, ny, q, lx, ly, x, y) => pick(TONG, 0.68 - ny * 0.36 - (Math.abs(nx) < 0.09 ? 0.24 : 0), x, y));
      const fang = (x, y0, y1) => poly([[x - 1.2, y0], [x + 1.8, y0], [x + 0.3, y1]], (lx, ly, px, py) => pick(TOOTH, lx < x + 0.3 ? 0.95 : 0.55, px, py));
      for (let x = 24; x <= 44; x += 4) area(x - 1.2, 32.6, x + 1.2, 34.8, (lx, ly, px, py) => pick(TOOTH, lx < x + 0.3 ? 0.9 : 0.5, px, py));
      fang(22, 33, 37.4); fang(45, 33, 37.4);
    });
    stamp(mouth);
    const jaw = part(() => {
      poly([[21, 35 + open], [27, 39 + open], [41, 39 + open], [47, 35 + open], [44, 43 + open], [34, 45.4 + open], [24, 43 + open]], (lx, ly, x, y) =>
        pick(CLAY, 0.62 - (ly - open - 40) * 0.055 - (lx - 34) * 0.009 + grit(x, y - Math.round(open * Z)), x, y));
      line(24, 40.4 + open, 34, 41.6 + open, CLAY[15]); line(34, 41.6 + open, 44, 40.4 + open, CLAY[13]);
      for (let x = 28; x <= 40; x += 4) area(x - 0.2, 37 + open, x + 2, 39.2 + open, (lx, ly, px, py) => pick(TOOTH, lx < x + 1 ? 0.9 : 0.5, px, py));
      for (const x of [24, 43]) poly([[x - 1.2, 38.6 + open], [x + 2.2, 38.6 + open], [x + 0.5, 33.8 + open]], (lx, ly, px, py) => pick(TOOTH, lx < x + 0.5 ? 0.95 : 0.55, px, py));
    });
    stamp(jaw);
    stamp(muzzle);
    stamp(nose);
    const glow = f % 24 >= 16 && f % 24 < 22;
    stamp(eyes[glow ? 1 : 0]);
    stamp(brow);
    if (glow) for (const x of [22, 46]) spark(x, 20, f % 24 > 17 && f % 24 < 21 ? 7 : 4, BLUE);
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
return shisa_statue_hi;
},
function(){
const turkish_mosaic_lamp_hi = (() => {
  // モザイクランプ　12fps・48コマ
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

  const BRASS = ramp("4a2c06 7a4a10 b8761a e8a82a ffd447 fff3a6 ffffff");
  const COL = [
    ramp("1c2c66 2a52a8 3b86d8 70c4f0 cdeeff"),
    ramp("8a2c10 c24a14 f0741c ff9e30 ffd27a"),
    ramp("14462f 1f7040 369e4a 6cc84e d4ff9c"),
    ramp("6e0f1e a3162a d02432 ee4a3e ffaa90")
  ];
  const WHITE = hex("#ffffff");
  const brass = (x0, w) => (lx, ly, x, y) => pick(BRASS, round((lx - x0) / w) * 0.76 + 0.14 + (vn(x * 0.08, y * 1.4) - 0.5) * 0.12, x, y);

  const stand = part(() => {
    poly([[29, 45], [39, 45], [37, 51], [42, 55], [50, 58], [50, 62], [18, 62], [18, 58], [26, 55], [31, 51]], brass(18, 32));
    line(18.4, 58.6, 50, 58.6, BRASS[15]);
    line(19, 59.6, 49.6, 59.6, BRASS[2]);
    ell(34, 51, 6.2, 2.3, (nx, ny, q, lx, ly, x, y) => pick(BRASS, 0.62 - nx * 0.3 - ny * 0.3, x, y));
    for (let x = 22; x <= 46; x += 3.4) { ball(x, 60.8, 0.9, 0.9, BRASS, 0.24); }
    for (let x = 29; x <= 39; x += 2.6) line(x, 46.6, x - 0.4, 49, BRASS[4]);
  });
  const fittings = part(() => {
    ell(34, 47, 10.2, 2.9, (nx, ny, q, lx, ly, x, y) => pick(BRASS, 0.56 - nx * 0.3 - ny * 0.3, x, y));
    ell(34, 11, 11.2, 3.7, (nx, ny, q, lx, ly, x, y) => pick(BRASS, 0.6 - nx * 0.3 - ny * 0.3, x, y));
    poly([[28, 10], [31, 6], [37, 6], [40, 10]], brass(28, 12));
    ball(34, 5.6, 2.3, 2.1, BRASS, 0.1);
    for (let x = 26; x <= 42; x += 2.6) dot(x, 12 + 1.2 * (1 - Math.abs(x - 34) / 9), BRASS[2], 2);
    for (let x = 27; x <= 41; x += 2.6) dot(x, 47.4 + 0.8 * (1 - Math.abs(x - 34) / 8), BRASS[16], 2);
  });

  // 硝子片の並びは起動時に一度だけ計算する
  const seeds = [];
  for (let j = 0; j < 9; j++) {
    for (let i = 0; i < 10; i++) {
      seeds.push([11 + i * 5 + (j % 2) * 2.5 + Math.sin(i * 3 + j * 5) * 1.1, 9 + j * 4.8 + Math.cos(i * 7 + j * 2) * 1.1, (i * 3 + j * 5) % 4, (i + j * 2) % 3]);
    }
  }
  const cells = [];
  for (let y = Math.ceil(toPx(10)); y <= Math.floor(toPx(48)); y++) {
    for (let x = Math.ceil(toPx(13)); x <= Math.floor(toPx(55)); x++) {
      const lx = toL(x), ly = toL(y);
      const nx = (lx - 34) / 21, ny = (ly - 29) / 19, d = nx * nx + ny * ny;
      if (d > 1) continue;
      const k = 0.82 + 0.3 * d;
      const sx = 34 + (lx - 34) * k, sy = 29 + (ly - 29) * k;
      let d1 = 1e9, d2 = 1e9, s = null;
      for (const q of seeds) {
        const v = Math.hypot(sx - q[0], sy - q[1]);
        if (v < d1) { d2 = d1; d1 = v; s = q; } else if (v < d2) d2 = v;
      }
      const shade = lit(nx, ny, Math.sqrt(1 - d));
      cells.push({
        i: y * size + x, x, y, lead: d2 - d1 < 0.62 ? BRASS[cl((shade * 11 + 1) | 0, 1, 11)] : 0,
        c: s[2], g: s[3], dist: Math.hypot(lx - 34, ly - 32),
        v: 0.14 + shade * 0.34 + (s && d1 < 1.1 ? 0.12 : 0) + (vn(x * 0.4, y * 0.4) - 0.5) * 0.12 - (d > 0.82 ? 0.14 : 0)
      });
    }
  }
  const globe = layer();
  globe.x0 = Math.ceil(toPx(13)); globe.x1 = Math.floor(toPx(55)); globe.y0 = Math.ceil(toPx(10)); globe.y1 = Math.floor(toPx(48));
  for (const c of cells) globe.d[c.i] = BRASS[1];
  seal(globe);

  function scene(f, ph) {
    stamp(stand);
    const active = (f / 6 | 0) % 3;
    const flick = Math.sin(ph * 6) * 1.6 + Math.sin(ph * 10);
    for (const c of cells) {
      if (c.lead) { globe.d[c.i] = c.lead; continue; }
      let v = c.v + cl((14 + flick - c.dist) * 0.028, 0, 0.3);
      if (c.g === active) v += 0.26;
      globe.d[c.i] = pick(COL[c.c], v, c.x, c.y);
    }
    stamp(globe);
    // 球の光沢
    line(19.6, 21, 21.6, 17.4, WHITE, 2); line(21.6, 17.4, 25, 14.8, WHITE, 2);
    dot(18.6, 23.6, WHITE, 2); dot(18.4, 25.4, WHITE);
    stamp(fittings);
    // 漏れる色の光
    for (let k = 0; k < 8; k++) {
      const an = k * PI / 4 + 0.39;
      const on = (k + (f / 6 | 0)) % 4;
      const r = 25 + (f % 6 < 3 ? 0 : 1);
      const x = 34 + Math.cos(an) * r * 1.08, y = 29 + Math.sin(an) * r * 0.92;
      const col = COL[k % 4];
      if (on === 0) spark(x, y, 6, col[11]);
      else if (on === 1) spark(x, y, 3, col[11], col[15]);
      else if (on === 2) dot(x, y, col[13], 2);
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
return turkish_mosaic_lamp_hi;
},
function(){
const canopy_bed_hi = (() => {
  // 天蓋付きベッド　12fps・48コマ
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
  const PUR = ramp("1c0830 331650 562684 7e3eb0 ac68d6 dcaaf2 f2dcff");
  const LINEN = ramp("8a6c7c b89c9c dcc8bc f0e0d0 fff5e8 ffffff");

  const back = part(() => {
    area(12, 14, 56, 41, (lx, ly, x, y) => pick(PUR, 0.24 + Math.sin(lx * 1.25) * 0.12 + Math.sin(lx * 0.4 + ly * 0.1) * 0.06 - (ly < 24 ? (24 - ly) * 0.012 : 0), x, y));
  });
  const head = part(() => {
    poly([[14, 40], [14, 31], [18, 28], [22, 26], [28, 23.6], [34, 23], [40, 23.6], [46, 26], [50, 28], [54, 31], [54, 40]], (lx, ly, x, y) =>
      pick(WOOD, 0.62 - (lx - 34) * 0.006 - (ly - 28) * 0.012 + Math.sin(ly * 2.6 + vn(lx * 0.2, ly * 0.6) * 6) * 0.08, x, y));
    line(15, 31.6, 22.4, 27, WOOD[15]); line(22.4, 27, 34, 24.2, WOOD[15]); line(34, 24.2, 45.6, 27, WOOD[13]); line(45.6, 27, 53, 31.6, WOOD[11]);
    ell(34, 30.6, 6.2, 4.2, (nx, ny, q, lx, ly, x, y) => {
      const a = Math.atan2(ny, nx);
      return pick(GOLD, q > 0.62 ? 0.6 - nx * 0.25 - ny * 0.3 : 0.5 + Math.sin(a * 8) * 0.22 - ny * 0.1, x, y);
    });
    ball(34, 30.6, 1.8, 1.4, GOLD, 0.14);
  });
  const bed = part(() => {
    area(10, 37, 58, 51, (lx, ly, x, y) => pick(LINEN, 0.74 - (lx - 34) * 0.005 - (ly - 40) * 0.02, x, y));
  });
  const pillows = part(() => {
    for (const x of [24, 44]) {
      const p = part(() => {
        ell(x, 37, 10.2, 5.2, (nx, ny, q, lx, ly, px, py) => {
          let v = lit(nx * 0.7, ny, Math.sqrt(1 - q)) * 0.52 + 0.46;
          if (Math.abs(ny - 0.2 * Math.sin(nx * 5)) < 0.07 && Math.abs(nx) > 0.5) v -= 0.18;
          return pick(LINEN, v, px, py);
        });
      }, 0.42);
      stamp(p);
    }
  });
  const quilt = part(() => {
    area(8, 43, 60, 55, (lx, ly, x, y) => {
      const top = 44 + Math.sin(lx * 0.3) * 1.2;
      if (ly < top) return 0;
      if (ly < top + 3) return pick(LINEN, 0.96 - (ly - top) * 0.1 - (lx - 34) * 0.003 + Math.sin(lx * 0.9) * 0.05, x, y);
      const fold = Math.sin(lx * 0.55 + Math.sin(lx * 0.21) * 2) * 0.09 - (lx - 34) * 0.004;
      if (ly > 52) return pick(PUR, 0.3 + fold, x, y);
      const gx = ((lx + ly) % 6 + 6) % 6, gy = ((lx - ly) % 6 + 6) % 6;
      if (gx < 0.5 && gy < 0.5) return GOLD[14];
      return pick(PUR, 0.66 + fold + (gx < 0.45 || gy < 0.45 ? -0.14 : 0) - (ly > 50 ? 0.12 : 0), x, y);
    });
  });
  const rail = part(() => {
    area(8, 54, 60, 59, (lx, ly, x, y) => pick(WOOD, 0.6 - (ly - 54) * 0.07 - (lx - 34) * 0.004 + Math.sin(ly * 4 + vn(lx * 0.18, ly) * 5) * 0.08, x, y));
    for (let x = 14; x <= 54; x += 8) { ball(x, 56.4, 1.3, 1.3, GOLD, -0.04); }
    line(9, 54.4, 59, 54.4, WOOD[15]);
  });
  // ねじり彫りの柱
  const posts = [10, 58].map(x => part(() => {
    area(x - 2.2, 9, x + 2.6, 59, (lx, ly, px, py) => {
      const u = (lx - x + 2.4) / 5.2;
      const tw = ((ly * 0.55 + (lx - x) * 0.5) % 2 + 2) % 2;
      return pick(WOOD, round(u) * 0.74 + 0.1 + (ly > 20 && ly < 45 ? (tw < 0.5 ? -0.18 : tw < 1 ? 0.12 : 0) : 0), px, py);
    });
    for (const y of [18, 34, 46, 55]) {
      const r = part(() => { ball(x, y, 3.7, 2, GOLD, 0); });
      stamp(r);
    }
    ball(x, 59.4, 3.5, 2.1, WOOD, 0.08);
  }));
  const finials = part(() => {
    for (const x of [10, 58]) ball(x, 7, 3, 3, GOLD, 0.06);
  });
  const roof = part(() => {
    poly([[8, 14], [14, 8], [34, 5], [54, 8], [60, 14]], (lx, ly, x, y) =>
      pick(PUR, (ly < 9 ? 0.72 : 0.54) - (lx - 34) * 0.005 + Math.sin((lx - 34) * 0.9 / (1 + (ly - 5) * 0.12)) * 0.08, x, y));
    line(14.6, 8.6, 34, 5.6, PUR[14]); line(20, 9.4, 34, 7.4, PUR[13]); line(34, 7.4, 48, 9.4, PUR[11]);
  });
  const crown = part(() => { ball(34, 6, 2.7, 2.5, GOLD, 0.06); });

  function scene(f, ph) {
    const sw = Math.sin(ph * 2);
    stamp(back);
    stamp(head);
    stamp(bed);
    stamp(pillows);
    stamp(quilt);
    stamp(rail);
    for (const p of posts) stamp(p);
    stamp(finials);
    // 束ねた幕（裾がそよぐ）
    for (const [x, s] of [[13, 1], [55, -1]]) {
      const hem = sw * 1.8 * s;
      const curtain = part(() => {
        poly([[x - s * 3, 14], [x + s * 11, 14], [x + s * 8, 20], [x + s * 5, 25], [x + s * 1, 33], [x + s * 3 + hem * 0.6, 42], [x + s * 5 + hem, 49], [x + s * 3 + hem, 47.6], [x + s * 1 + hem, 49.4], [x - s * 0.6 + hem, 48], [x - s * 2 + hem, 50], [x - s * 3, 33]], (lx, ly, px, py) => {
          const spread = 1 + Math.abs(ly - 33) * 0.07;
          const k = (lx - x - s * 1.5 - (ly > 33 ? hem * (ly - 33) / 16 : 0)) * s / spread;
          return pick(PUR, 0.5 + Math.sin(k * 2.3) * 0.22 - (lx - x) * 0.014 + (h2(px, py) > 0.96 ? 0.12 : 0), px, py);
        });
      });
      stamp(curtain);
      const tie = part(() => {
        area(x - 3, 32, x + 4, 35.4, (lx, ly, px, py) => pick(GOLD, 0.74 - (ly - 32) * 0.13 - (lx - x) * 0.03 + (((px + py) % 4) < 2 ? 0.08 : -0.08), px, py));
        const t = 2 * Math.sin(ph * 3 + s);
        tube(x + s * 2, 35, x + s * 2 + t, 41, 0.6, 0.6, GOLD, 0.1);
        ball(x + s * 2 + t, 40.8, 1.4, 1.3, GOLD, 0.06);
        poly([[x + s * 2 + t - 1, 41.4], [x + s * 2 + t + 1, 41.4], [x + s * 2 + t + 2.1, 46.4], [x + s * 2 + t - 2.1, 46.4]], (lx, ly, px, py) =>
          pick(GOLD, 0.66 - (lx - x - s * 2 - t) * 0.08 + ((px & 1) ? -0.16 : 0.06), px, py));
      });
      stamp(tie);
    }
    stamp(roof);
    // 波形の飾り布と房
    const valance = part(() => {
      area(7, 13, 61, 23, (lx, ly, x, y) => {
        const k = (lx - 7) / 9, u = k - Math.floor(k);
        const bottom = 16 + 4.5 * Math.sin(u * PI) + 0.6 * Math.sin(ph * 2 + Math.floor(k));
        if (ly > bottom) return 0;
        if (ly > bottom - 1.3) return pick(GOLD, 0.66 - u * 0.3 + (((x + y) & 3) < 2 ? 0.1 : -0.06), x, y);
        if (ly < 14.4) return pick(GOLD, 0.82 - (ly - 13) * 0.14 - (lx - 34) * 0.004, x, y);
        return pick(PUR, 0.66 - u * 0.34 + Math.sin(u * PI * 3 + ly * 0.5) * 0.08, x, y);
      });
    });
    stamp(valance);
    const tassels = part(() => {
      for (let k = 1; k < 6; k++) {
        const x = 7 + k * 9, t = Math.sin(ph * 3 + k);
        line(x, 16.6, x + t, 20, GOLD[7], 2);
        ball(x + t, 21.2, 1.6, 2, GOLD, 0.04);
      }
    });
    stamp(tassels);
    stamp(crown);
    const t = f % 48;
    if (t % 16 < 6) spark([34, 9, 59][t / 16 | 0], 5 + (t / 16 | 0 ? 1 : 0), 5);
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
return canopy_bed_hi;
},
function(){
const apothecary_chest_hi = (() => {
  // 百味箪笥　12fps・48コマ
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

  const WOOD = ramp("241008 41231b 6d3b23 9a5b31 bc7a3c d89c55 f0c488 ffe2b4");
  const BRASS = ramp("4a2c06 7a4a10 b8761a e8a82a ffd447 fff3a6");
  const PAPER = ramp("b89c86 d9c2a6 f0e0c8 fff5e2");
  const HERB = [hex("#369e4a"), hex("#6cc84e"), hex("#d02432"), hex("#ffd447"), hex("#c4874c")];
  const INK = hex("#5a3a30");

  // 年輪と木目
  const wood = (base, seed) => (lx, ly, x, y) => {
    const g = Math.sin(ly * 3.4 + vn(lx * 0.14 + seed, ly * 0.7) * 8 + seed);
    return pick(WOOD, base + g * 0.07 + (vn(lx * 1.8, ly * 5 + seed) - 0.5) * 0.09 - (lx - 34) * 0.0022, x, y);
  };
  const box = (x0, y0, x1, y1, base, seed, bevel) => area(x0, y0, x1, y1, (lx, ly, x, y) => {
    let v = base;
    if (ly < y0 + bevel || lx < x0 + bevel) v += 0.18;
    else if (ly > y1 - bevel || lx > x1 - bevel) v -= 0.22;
    return wood(v, seed)(lx, ly, x, y);
  });
  const feet = part(() => {
    for (const x of [11, 50]) poly([[x, 54], [x + 7, 54], [x + (x < 34 ? 3 : 6), 62], [x + (x < 34 ? 1 : 4), 62]], wood(0.26, x));
  });
  const carcass = part(() => {
    box(8, 10, 60, 57, 0.46, 3, 1.2);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) area(9 + c * 10, 11 + r * 11, 19.6 + c * 10, 20.6 + r * 11, WOOD[2]);
  });
  const trim = part(() => {
    const top = part(() => { box(6, 6, 62, 11, 0.68, 9, 1); });
    stamp(top);
    line(6.4, 9.4, 61.6, 9.4, WOOD[5]);
    box(7, 55, 61, 58, 0.42, 5, 0.7);
    for (const x of [7.2, 58]) for (const y of [6.8]) area(x, y, x + 2.8, y + 3.4, (lx, ly, px, py) => pick(BRASS, 0.7 - (ly - y) * 0.09 - (lx - x) * 0.06, px, py));
  });
  const front = (x, y, seed, open) => part(() => {
    box(x, y, x + 9, y + 8, open ? 0.72 : 0.6, seed, 0.8);
    // 生薬の名札（文字なし）
    area(x + 2.4, y + 1.2, x + 6.8, y + 3.6, (lx, ly, px, py) => pick(PAPER, 0.86 - (ly - y - 1.2) * 0.12 - (lx - x - 2.4) * 0.03, px, py));
    line(x + 3.2, y + 2.4, x + 6, y + 2.4, PAPER[4]);
    dot(x + 4.3, y + 2.2, INK, 2);
    // 真鍮の引き手
    ell(x + 4.6, y + 5, 2.1, 0.9, (nx, ny, q, lx, ly, px, py) => pick(BRASS, 0.66 - nx * 0.2 - ny * 0.3, px, py));
    ell(x + 4.6, y + 6, 1.7, 1.4, (nx, ny, q, lx, ly, px, py) => q > 0.3 && ny > -0.3 ? pick(BRASS, 0.56 - nx * 0.34, px, py) : 0);
    dot(x + 3.4, y + 4.4, BRASS[17], 2);
  }, 0.3);
  const drawers = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) drawers.push(front(10 + c * 10, 12 + r * 11, r * 5 + c + 1, false));
  const order = [[1, 0], [3, 2], [0, 1], [4, 0], [2, 1], [1, 3], [4, 2], [2, 3]];
  const opened = order.map(([c, r]) => front(10 + c * 10, 12 + r * 11, r * 5 + c + 1, true));

  function scene(f) {
    stamp(feet);
    stamp(carcass);
    stamp(trim);
    for (const d of drawers) stamp(d);
    const k = f / 6 | 0, u = f % 6;
    const amt = [1, 3, 5, 5, 3, 1][u];
    const [c, r] = order[k];
    const x = 10 + c * 10, y = 12 + r * 11;
    const tray = part(() => {
      area(x, y, x + 9, y + 8, WOOD[1]);
      poly([[x, y], [x + 9, y], [x + 10, y + amt], [x - 1, y + amt]], wood(0.76, k));
      if (amt > 2) {
        area(x + 0.8, y + 0.8, x + 8.2, y + amt - 0.4, WOOD[4]);
        for (let i = 0; i < 16; i++) {
          const hx = x + 1.2 + h2(i, k) * 6.4, hy = y + 1 + h2(i, k + 9) * (amt - 2);
          line(hx, hy, hx + 0.9, hy - h2(i, 4) * 0.7, HERB[(k + i) % 5]);
        }
      }
    });
    stamp(tray);
    stamp(opened[k], 0, amt);
    if (u === 2 || u === 3) spark(x + 8, y + amt, u === 2 ? 3 : 6);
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
return apothecary_chest_hi;
},
function(){
const pet_dog_bed_hi = (() => {
  // ペットベッド　12fps・48コマ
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

  const GREY = ramp("23263a 3b3f52 61677e 8088a0 a4abc0 c3cbdb e4e9f4 ffffff");
  const BONE = ramp("8a6c6c b89c86 d9c2a6 f0e0c8 fff5e2 ffffff");
  const RED = ramp("4a0616 8a1024 b3192c d92c34 f25545 ff9478");
  const PINK = ramp("c4417a ee6fa0 ffa6c4 ffdbe8");

  // 起毛した布の毛並み
  const fur = (x, y) => (vn(x * 0.55, y * 0.55) - 0.5) * 0.2 + (h2(x, y) > 0.9 ? 0.09 : h2(x, y) < 0.08 ? -0.09 : 0);
  const cache = [];
  function build(f, ph) {
    const key = f % 24;
    if (cache[key]) return cache[key];
    const grow = 1.2 * Math.sin(ph * 2);
    const all = layer();
    const rear = part(() => {
      ell(34, 36, 28 + grow * 0.6, 19 + grow, (nx, ny, q, lx, ly, x, y) => pick(GREY, 0.46 - nx * 0.24 - ny * 0.24 + (q > 0.86 ? -0.1 : 0) + fur(x, y), x, y));
      ell(34, 33, 22 + grow * 0.3, 12 + grow * 0.5, (nx, ny, q, lx, ly, x, y) => pick(GREY, 0.12 + ny * 0.1 + fur(x, y) * 0.6, x, y));
      ell(34, 35, 21, 10, (nx, ny, q, lx, ly, x, y) => pick(GREY, 0.3 + ny * 0.16 + fur(x, y) * 0.7, x, y));
      ell(34, 37, 19, 8, (nx, ny, q, lx, ly, x, y) => pick(GREY, 0.46 + ny * 0.1 + fur(x, y) * 0.8, x, y));
    });
    const bone = part(() => {
      const shade = (s, t, lx, ly, x, y) => pick(BONE, 0.8 - (ly - 28) * 0.07 - (lx - 34) * 0.006 + fur(x, y) * 0.3, x, y);
      seg(26, 28, 42, 27.5, 3.6, 3.6, shade);
      for (const [x, y] of [[24, 25], [23, 31], [44, 24.5], [45, 30.5]]) ball(x, y, 4.3, 4.1, BONE, 0.22);
      seg(26, 27.4, 42, 26.9, 2.4, 2.4, shade);
      line(28, 25.6, 39, 25, BONE[17], 2);
      for (let x = 28; x <= 40; x += 2.4) line(x, 29.6, x + 1.2, 29.6, BONE[5]);
    });
    const d = Math.sin(ph * 2 - 0.7) * 1.5;
    const blanket = part(() => {
      poly([[17, 37 - d], [21, 34.8 - d], [25, 34 - d], [34, 36 - d * 1.4], [44, 33 - d], [48, 34 - d], [52, 37 - d], [55, 48], [46, 53], [38, 51 + d * 0.5], [28, 54], [20, 51], [14, 47]], (lx, ly, x, y) => {
        const wave = ly + Math.sin(lx * 0.25 + 1) * 2 + d * Math.sin(lx * 0.2);
        const a = ((lx + 2) % 10 + 10) % 10 < 3, b = (wave % 8 + 8) % 8 < 3;
        const fold = Math.sin(lx * 0.34 + wave * 0.12) * 0.1 - (lx - 34) * 0.004;
        if (ly < 37.6 - d + Math.sin(lx * 0.5) * 0.3) return pick(PINK, 0.66 + fold * 1.4, x, y);
        let v = a && b ? 0.16 : a || b ? 0.4 : 0.66;
        const thin = (lx + 7) % 10, thin2 = (wave + 4.5) % 8;
        if (thin < 0.55 || thin2 < 0.55) v += 0.24;
        if ((x + y) & 1) v -= 0.04;
        return pick(RED, v + fold + fur(x, y) * 0.35, x, y);
      });
      line(19, 38.6 - d, 25, 35.6 - d, PINK[16]); line(25, 35.6 - d, 34, 37.6 - d * 1.4, PINK[16]);
      line(34, 37.6 - d * 1.4, 44, 34.6 - d, PINK[16]); line(44, 34.6 - d, 51, 38 - d, PINK[14]);
    });
    const rim = part(() => {
      area(4, 40, 64, 60, (lx, ly, x, y) => {
        const ox = (lx - 34) / (28 + grow * 0.6), oy = (ly - 39) / (19 + grow);
        const ix = (lx - 34) / 22, iy = (ly - 37) / (11 - grow * 0.4);
        if (ox * ox + oy * oy > 1 || ix * ix + iy * iy < 1) return 0;
        const inner = Math.sqrt(ix * ix + iy * iy) - 1, outer = 1 - Math.sqrt(ox * ox + oy * oy);
        const t = inner / (inner + outer + 0.001);
        // 筒状のふくらみと縫い目のくぼみ
        const nt = t * 2 - 1;
        let v = lit((lx - 34) / 40, nt * 0.85, Math.sqrt(Math.max(0, 1 - nt * nt * 0.8))) * 0.66 + 0.24;
        const seam = ((lx + 100) % 9) / 9;
        const gap = Math.min(seam, 1 - seam) * 9;
        if (gap < 1.6) v -= (1.6 - gap) * 0.12;
        if (gap < 0.45 && t > 0.14 && t < 0.86) v -= 0.14;
        return pick(GREY, v + fur(x, y) * 0.7, x, y);
      });
    });
    const paw = part(() => {
      const x = 34, y = 53 + grow * 0.5;
      ball(x, y, 3.5, 2.7, RED, 0.06);
      for (const [dx, dy] of [[-4, -2], [-1.5, -3.8], [1.5, -3.8], [4, -2]]) ball(x + dx, y + dy, 1.35, 1.35, RED, 0.14);
    });
    T = all;
    stamp(rear);
    stamp(bone);
    stamp(blanket);
    stamp(rim);
    stamp(paw);
    T = screen;
    cache[key] = all;
    return all;
  }

  function scene(f, ph) {
    stamp(build(f, ph));
    const t = f % 24;
    if (t < 8) spark(f < 24 ? 10 : 58, 16, t > 2 && t < 6 ? 6 : 3, hex("#70c4f0"));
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
return pet_dog_bed_hi;
}
]);
