window.pixelBatch("4881-hi",[
function(){
const toy_cash_register_hi = (() => {
  // おもちゃのレジスター　12fps・48コマ
  const S = 68, OX = 0, OY = -2;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, sqrt = Math.sqrt, floor = Math.floor, RD = Math.round;

  function C(h) { const n = parseInt(h.replace("#", ""), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  // 色の段階を作る（暗い順の色を steps 段に補間）
  function R(list, steps = 11) {
    const src = list.split(" ").map(h => parseInt(h, 16)), a = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, floor(f)), t = f - k;
      const m = s => RD(((src[k] >> s) & 255) * (1 - t) + ((src[k + 1] >> s) & 255) * t);
      a[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return a;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function smooth(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  const newLayer = () => ({ d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 });
  const base = newLayer(), pool = [], post = [], soft = new Uint8Array(size * size);
  let cur = base, depth = 0;

  function grow(L, a, b, c, d) { if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d; }
  // 設計座標の範囲を画素ごとに塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    grow(cur, xa, ya, xb, yb);
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, r, tex, bias = 0) {
    const flat = typeof r === "number", call = typeof r === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      const nz = sqrt(1 - d);
      if (call) return r(nx, ny, nz, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 面取りつきの多角形
  function slab(p, r, tex, bev = 1.4, tone = 0.6) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9, sum = 0;
    const edges = p.map((q, i) => {
      const n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
      sum += q[0] * n[1] - n[0] * q[1];
      const dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1;
      return { x: q[0], y: q[1], dx, dy, l2, l: sqrt(l2) };
    });
    const flat = typeof r === "number", call = typeof r === "function", sign = sum > 0 ? 1 : -1;
    area(a, b, c, e, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (flat) return r;
      if (call) return r(lx, ly, x, y);
      let v = tone + (0.5 - (lx - a) / (c - a || 1)) * 0.22 + (0.5 - (ly - b) / (e - b || 1)) * 0.24;
      if (bev > 0) {
        let best = 1e9, bn = 0;
        for (const q of edges) {
          let t = ((lx - q.x) * q.dx + (ly - q.y) * q.dy) / q.l2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = q.x + q.dx * t - lx, ey = q.y + q.dy * t - ly, d = ex * ex + ey * ey;
          if (d < best) { best = d; bn = (-0.6 * q.dy + 0.8 * q.dx) * sign / q.l; }
        }
        best = sqrt(best);
        if (best < bev) v += bn * 0.34 * (1 - best / bev * 0.6);
      }
      return pick(r, v + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, bev, tone) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, bev, tone); }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const flat = typeof r === "number", call = typeof r === "function";
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, rr = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > rr * rr) return 0;
      if (flat) return r;
      const nx = ex / rr, ny = ey / rr, nz = sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      if (call) return r(nx, ny, nz, t, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, t) : 0), x, y);
    });
  }
  function tube(p, r0, r1, r, tex, bias) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r, tex, bias);
  }
  // 画素単位の線。w は画素の太さ
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + OX) * Z, ay = (y0 + OY) * Z, bx = (x1 + OX) * Z, by = (y1 + OY) * Z;
    const n = Math.max(1, Math.ceil(Math.max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const px = floor(ax + (bx - ax) * k / n - (w - 1) / 2), py = floor(ay + (by - ay) * k / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = px + i, y = py + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { cur.d[y * size + x] = c; grow(cur, x, y, x, y); }
      }
    }
  }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  const INK = C("2a1626");
  function part(fn, edge = INK, pale = 0) {
    const to = cur, L = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = L;
    fn();
    depth--; cur = to;
    if (L.x1 < 0) return;
    const d = L.d, t = to.d;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(size - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(size - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * size + x0; x <= x1; x++, i++) {
        if (d[i]) { t[i] = d[i]; if (to === base) soft[i] = pale; }
        else if (edge && t[i] && (d[i - 1] || d[i + 1] || d[i - size] || d[i + size])) t[i] = edge;
      }
    }
    grow(to, x0, y0, x1, y1);
    for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 静止部分の焼き込み
  function bake(fn, edge = INK) {
    const to = cur, keep = depth, L = newLayer();
    depth = keep + 1; cur = L;
    fn();
    depth = keep; cur = to;
    const at = [], col = [], rim = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.d[i]) { at.push(i); col.push(L.d[i]); }
        else if (edge && (L.d[i - 1] || L.d[i + 1] || L.d[i - size] || L.d[i + size])) rim.push(i);
      }
    }
    return { at, col, rim, edge, L };
  }
  function stamp(s, dx = 0, dy = 0) {
    const mx = RD(dx * Z), my = RD(dy * Z), off = my * size + mx, t = cur.d;
    const ok = i => { const x = i % size + mx, y = floor(i / size) + my; return x > 0 && y > 0 && x < size - 1 && y < size - 1; };
    const moved = mx || my;
    for (const i of s.rim) if ((!moved || ok(i)) && t[i + off]) t[i + off] = s.edge;
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      if (moved && !ok(i)) continue;
      t[i + off] = s.col[k];
      if (cur === base) soft[i + off] = 0;
    }
    if (s.L.x1 >= 0) grow(cur, Math.max(1, s.L.x0 + mx - 1), Math.max(1, s.L.y0 + my - 1), Math.min(size - 2, s.L.x1 + mx + 1), Math.min(size - 2, s.L.y1 + my + 1));
  }
  const WHITE = C("ffffff");
  // 仕上げ後に重ねる光点（設計座標＋画素ずれ）
  function glint(x, y, c, w = 2, ox = 0, oy = 0) {
    const px = RD((x + OX) * Z) + ox, py = RD((y + OY) * Z) + oy;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(px + i, py + j, c);
  }
  function sparkle(x, y, r, c = C("ffcb3d")) {
    const mid = C("fff09a"), n = RD(r * Z);
    glint(x, y, WHITE, 2);
    for (let k = 1; k <= n; k++) {
      const col = k > n * 0.65 ? c : k > n * 0.3 ? mid : WHITE, w = k < n * 0.4 ? 2 : 1;
      glint(x, y, col, w, -k, 0); glint(x, y, col, w, k + 1, 0); glint(x, y, col, w, 0, -k); glint(x, y, col, w, 0, k + 1);
    }
    if (n > 5) for (const a of [-2, 3]) for (const b of [-2, 3]) glint(x, y, mid, 1, a, b);
  }
  const PALE = C("7f89a8");
  function flush() {
    const d = base.d;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = d[i];
        if (!c) {
          const n = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - size] ? i - size : d[i + size] ? i + size : 0;
          if (n) c = soft[n] ? PALE : INK;
        }
        out[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = post[k + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    base.d.fill(0);
    soft.fill(0);
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  }

  const pink = R("5c1638 8c2a5c c4487c ee6e98 ff9cb8 ffd0dc fff0f4", 16);
  const aqua = R("123a54 1e6878 35a8b4 62d0d8 a8ecec e8ffff", 14);
  const dark = R("0c1230 1c2a6e 2a47a8", 6);
  const metal = R("4a4a62 6c6e86 9396aa bcc0ce e0e4ec ffffff", 12);
  const gold = R("6a3c0c a86c14 e0a024 ffcb3d fff09a fffbd6", 12);
  const balls = [R("4a0614 8a1024 c01f30 ec3d3c ff9a88 ffe0d8", 12), gold, R("0c2c24 14442e 21693a 38953f 8ace58 e0ffc0", 12), R("121c50 1c2a6e 2a47a8 3c72d8 8cc4fa e8f4ff", 12)];
  const gloss = (x, y) => sin((x + y * 1.4) * 0.34) > 0.86 ? 0.1 : 0;

  const body = bake(() => {
    part(() => {
      slab([[32, 7], [56, 7], [56, 21], [32, 21]], aqua, gloss, 2.2, 0.64);
      box(34.6, 9.4, 18.8, 9.2, metal, null, 0.8, 0.3);
      box(36, 10.8, 16, 6.4, R("0c2418 14442e 21693a", 6), (x, y, px, py) => (py % 3 ? 0 : -0.3), 0.8, 0.5);
    });
    part(() => box(39, 20, 10, 5.5, aqua, null, 1.2, 0.48));
    part(() => {
      slab([[14, 23], [55, 23], [61, 45], [8, 45]], pink, gloss, 2, 0.66);
      slab([[16, 27], [52, 27], [56.5, 41], [11.5, 41]], pink, null, 1.2, 0.46);
      line(17, 26.4, 51, 26.4, C("8c2a5c"), 2);
      line(16, 24.4, 52, 24.4, C("fff0f4"));
      for (const q of [[13, 43], [56, 43]]) ell(q[0], q[1], 1, 1, metal);
    });
    // 左上のベル
    part(() => { box(13, 19.5, 3, 4, gold, null, 0.6, 0.45); });
    part(() => {
      ell(14.5, 17, 4.4, 4.4, gold);
      ell(14.5, 12.6, 1.4, 1.4, gold);
      line(10.8, 18.4, 18.2, 18.4, C("a86c14"), 2);
      dot(12.8, 15.2, WHITE, 3);
    });
  });

  function button(x, y, r, down) {
    part(() => ell(x, y + 1.3, 3.9, 2.8, r, null, -0.34));
    part(() => {
      ell(x, y + down - 0.4, 3.9, 2.8, r, null, 0.02);
      dot(x - 1.6, y - 1.6 + down, WHITE, 3);
      dot(x - 0.3, y - 1.9 + down, r[10], 2);
    }, r[1]);
  }

  function scene(f) {
    const open = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.8, 0.5, 0.2][f % 32] || (f >= 32 ? (f - 32 < 8 ? 0 : (f - 40) / 8) : 0);
    const o = RD((f < 16 ? open : f < 40 ? 0 : (f - 39) / 9) * 8);
    const press = f >= 34 && f < 40;
    stamp(body);
    // 表示ランプ（文字なし）
    for (let k = 0; k < 3; k++) {
      const x = 39.5 + k * 4.5, on = o > 0 || (press && k === floor(f / 2) % 3);
      ell(x, 14, 1.7, 1.9, on ? balls[2] : R("0c2418 21693a", 4), null, on ? 0.24 : 0);
      if (on) dot(x - 0.6, 13.2, WHITE, 2);
    }
    for (let row = 0; row < 2; row++) for (let k = 0; k < 4; k++) button(19 + k * 9 - row * 2 + (row ? k : 0), 30 + row * 7, balls[(k + row) % 4], press && row === 1 && k === 2 ? 1 : 0);
    if (o > 0) {
      box(10, 45, 49, o, dark, null, 0, 0.1);
      part(() => {
        slab([[10, 45], [59, 45], [61, 45 + o], [8, 45 + o]], pink, null, 0.8, 0.3);
        for (let k = 0; k < 6; k++) {
          const x = 14 + k * 8;
          box(x - 1.3, 46, 0.9, o - 1, pink, null, 0, 0.56);
          if (o > 3) {
            const r = k % 3 === 2 ? metal : gold, cy = 45 + o - 3;
            part(() => {
              ell(x + 3, cy + 0.7, 3.1, 2.5, r, null, -0.25);
              ell(x + 3, cy, 3.1, 2.3, r, null, 0.08);
              ell(x + 3, cy, 1.6, 1.1, r, null, -0.14);
            }, r[1]);
          }
        }
      });
    }
    part(() => {
      box(8, 45 + o, 53, 11, pink, gloss, 1.8, 0.6);
      box(12, 47.6 + o, 45, 5.8, pink, null, 0.8, 0.74);
      box(28.5, 48.8 + o, 12, 3.4, aqua, null, 1, 0.66);
      line(30, 49.4 + o, 38, 49.4 + o, C("e8ffff"));
    });
    if (f < 14 && o > 3) {
      sparkle(22, 45 + o - 4, f % 6 < 3 ? 3 : 2);
      if (f > 3) sparkle(46, 45 + o - 4, f % 6 < 3 ? 2 : 3);
    }
    if (f < 12) {
      const k = f % 4 < 2 ? 0 : 1, c = C("ffcb3d");
      line(7 - k, 12 - k, 9, 14, c, 2);
      line(14.5, 9 - k, 14.5, 10.6, c, 2);
      line(21.5 + k, 12 - k, 19.5, 14, c, 2);
    }
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return toy_cash_register_hi;
},
function(){
const pedal_car_hi = (() => {
  // 足こぎ豆自動車　12fps・48コマ
  const S = 70, OX = 0, OY = -3;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, sqrt = Math.sqrt, floor = Math.floor, RD = Math.round;

  function C(h) { const n = parseInt(h.replace("#", ""), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  // 色の段階を作る（暗い順の色を steps 段に補間）
  function R(list, steps = 11) {
    const src = list.split(" ").map(h => parseInt(h, 16)), a = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, floor(f)), t = f - k;
      const m = s => RD(((src[k] >> s) & 255) * (1 - t) + ((src[k + 1] >> s) & 255) * t);
      a[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return a;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function smooth(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  const newLayer = () => ({ d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 });
  const base = newLayer(), pool = [], post = [], soft = new Uint8Array(size * size);
  let cur = base, depth = 0;

  function grow(L, a, b, c, d) { if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d; }
  // 設計座標の範囲を画素ごとに塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    grow(cur, xa, ya, xb, yb);
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, r, tex, bias = 0) {
    const flat = typeof r === "number", call = typeof r === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      const nz = sqrt(1 - d);
      if (call) return r(nx, ny, nz, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 面取りつきの多角形
  function slab(p, r, tex, bev = 1.4, tone = 0.6) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9, sum = 0;
    const edges = p.map((q, i) => {
      const n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
      sum += q[0] * n[1] - n[0] * q[1];
      const dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1;
      return { x: q[0], y: q[1], dx, dy, l2, l: sqrt(l2) };
    });
    const flat = typeof r === "number", call = typeof r === "function", sign = sum > 0 ? 1 : -1;
    area(a, b, c, e, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (flat) return r;
      if (call) return r(lx, ly, x, y);
      let v = tone + (0.5 - (lx - a) / (c - a || 1)) * 0.22 + (0.5 - (ly - b) / (e - b || 1)) * 0.24;
      if (bev > 0) {
        let best = 1e9, bn = 0;
        for (const q of edges) {
          let t = ((lx - q.x) * q.dx + (ly - q.y) * q.dy) / q.l2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = q.x + q.dx * t - lx, ey = q.y + q.dy * t - ly, d = ex * ex + ey * ey;
          if (d < best) { best = d; bn = (-0.6 * q.dy + 0.8 * q.dx) * sign / q.l; }
        }
        best = sqrt(best);
        if (best < bev) v += bn * 0.34 * (1 - best / bev * 0.6);
      }
      return pick(r, v + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, bev, tone) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, bev, tone); }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const flat = typeof r === "number", call = typeof r === "function";
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, rr = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > rr * rr) return 0;
      if (flat) return r;
      const nx = ex / rr, ny = ey / rr, nz = sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      if (call) return r(nx, ny, nz, t, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, t) : 0), x, y);
    });
  }
  function tube(p, r0, r1, r, tex, bias) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r, tex, bias);
  }
  // 画素単位の線。w は画素の太さ
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + OX) * Z, ay = (y0 + OY) * Z, bx = (x1 + OX) * Z, by = (y1 + OY) * Z;
    const n = Math.max(1, Math.ceil(Math.max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const px = floor(ax + (bx - ax) * k / n - (w - 1) / 2), py = floor(ay + (by - ay) * k / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = px + i, y = py + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { cur.d[y * size + x] = c; grow(cur, x, y, x, y); }
      }
    }
  }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  const INK = C("2a1626");
  function part(fn, edge = INK, pale = 0) {
    const to = cur, L = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = L;
    fn();
    depth--; cur = to;
    if (L.x1 < 0) return;
    const d = L.d, t = to.d;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(size - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(size - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * size + x0; x <= x1; x++, i++) {
        if (d[i]) { t[i] = d[i]; if (to === base) soft[i] = pale; }
        else if (edge && t[i] && (d[i - 1] || d[i + 1] || d[i - size] || d[i + size])) t[i] = edge;
      }
    }
    grow(to, x0, y0, x1, y1);
    for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 静止部分の焼き込み
  function bake(fn, edge = INK) {
    const to = cur, keep = depth, L = newLayer();
    depth = keep + 1; cur = L;
    fn();
    depth = keep; cur = to;
    const at = [], col = [], rim = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.d[i]) { at.push(i); col.push(L.d[i]); }
        else if (edge && (L.d[i - 1] || L.d[i + 1] || L.d[i - size] || L.d[i + size])) rim.push(i);
      }
    }
    return { at, col, rim, edge, L };
  }
  function stamp(s, dx = 0, dy = 0) {
    const mx = RD(dx * Z), my = RD(dy * Z), off = my * size + mx, t = cur.d;
    const ok = i => { const x = i % size + mx, y = floor(i / size) + my; return x > 0 && y > 0 && x < size - 1 && y < size - 1; };
    const moved = mx || my;
    for (const i of s.rim) if ((!moved || ok(i)) && t[i + off]) t[i + off] = s.edge;
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      if (moved && !ok(i)) continue;
      t[i + off] = s.col[k];
      if (cur === base) soft[i + off] = 0;
    }
    if (s.L.x1 >= 0) grow(cur, Math.max(1, s.L.x0 + mx - 1), Math.max(1, s.L.y0 + my - 1), Math.min(size - 2, s.L.x1 + mx + 1), Math.min(size - 2, s.L.y1 + my + 1));
  }
  const WHITE = C("ffffff");
  // 仕上げ後に重ねる光点（設計座標＋画素ずれ）
  function glint(x, y, c, w = 2, ox = 0, oy = 0) {
    const px = RD((x + OX) * Z) + ox, py = RD((y + OY) * Z) + oy;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(px + i, py + j, c);
  }
  function sparkle(x, y, r, c = C("ffcb3d")) {
    const mid = C("fff09a"), n = RD(r * Z);
    glint(x, y, WHITE, 2);
    for (let k = 1; k <= n; k++) {
      const col = k > n * 0.65 ? c : k > n * 0.3 ? mid : WHITE, w = k < n * 0.4 ? 2 : 1;
      glint(x, y, col, w, -k, 0); glint(x, y, col, w, k + 1, 0); glint(x, y, col, w, 0, -k); glint(x, y, col, w, 0, k + 1);
    }
    if (n > 5) for (const a of [-2, 3]) for (const b of [-2, 3]) glint(x, y, mid, 1, a, b);
  }
  const PALE = C("7f89a8");
  function flush() {
    const d = base.d;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = d[i];
        if (!c) {
          const n = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - size] ? i - size : d[i + size] ? i + size : 0;
          if (n) c = soft[n] ? PALE : INK;
        }
        out[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = post[k + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    base.d.fill(0);
    soft.fill(0);
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  }

  const tin = R("3a0410 6e0f1e a3162a d02432 ec3d3c ff6a58 ffc0b0", 18);
  const metal = R("32324a 4a4a62 6c6e86 9396aa bcc0ce e0e4ec ffffff", 14);
  const tyre = R("140c18 251728 453049 6c5a78", 10);
  const cream = R("9396aa d8ccc8 f0e8e0 fffaf2 ffffff", 10);
  const gold = R("6a3c0c a86c14 e0a024 ffcb3d fff09a fffbd6", 12);
  const leather = R("2a140c 4a2418 733828 9c5430 c47a44 e4a468", 12);
  const enamel = (x, y) => (abs(y - 31.5 - (x - 33) * 0.03) < 0.9 ? 0.16 : 0) + (vn(x * 2, y * 2) - 0.5) * 0.05;

  const shell = bake(() => {
    part(() => cap(27, 26, 24, 17, 3.2, 3.2, leather, (x, y) => (vn(x * 1.5, y * 1.5) - 0.5) * 0.2));
    part(() => cap(40, 33, 36, 23, 1.3, 1.3, metal));
    part(() => {
      ell(35, 21, 3.8, 7.2, tyre, null, 0.1);
      ell(35, 21, 1.8, 5, C("dfe5f0"));
    });
    part(() => {
      slab([[5, 45], [5, 33], [9, 28], [20, 26], [24, 33], [36, 33], [40, 27], [52, 28], [60, 32], [63, 39], [62, 45], [55, 47], [12, 47]], tin, enamel, 2.6, 0.54);
      line(9, 30, 19, 28.2, C("ffd8d0"), 2);
      line(42, 29, 52, 30, C("ffd8d0"), 2);
      line(24, 34.4, 36, 34.4, C("5a0816"), 2);
      box(7, 39.6, 54, 2, cream, null, 0.5, 0.74);
      line(6, 42.2, 62, 42.2, C("6e0f1e"));
      for (let k = 0; k < 3; k++) {
        line(47.6 + k * 3.2, 33, 47.6 + k * 3.2, 37.6, C("5a0816"), 2);
        line(48.5 + k * 3.2, 33, 48.5 + k * 3.2, 37.6, C("ff8a78"));
      }
      for (const q of [[8, 44.6], [34, 44.6], [59, 44.6], [22, 29.5]]) ell(q[0], q[1], 0.8, 0.8, metal);
    });
    part(() => { ell(61.4, 36, 2.8, 3.3, metal, null, 0.04); ell(62, 36, 1.6, 2.2, gold, null, 0.18); });
    part(() => {
      ell(29, 36.4, 5, 4.2, cream);
      ell(29, 36.4, 3, 2.5, tin, null, 0.05);
      ell(29, 36.4, 1.1, 0.9, gold, null, 0.15);
    }, C("6e0f1e"));
  });

  function wheel(wx, spin) {
    part(() => {
      ell(wx, 50, 10.2, 10.2, tyre);
      for (let k = 0; k < 16; k++) {
        const a = spin * 0.5 + k * TAU / 16;
        line(wx + cos(a) * 8.6, 50 + sin(a) * 8.6, wx + cos(a + 0.12) * 9.9, 50 + sin(a + 0.12) * 9.9, C("140c18"));
      }
    });
    part(() => ell(wx, 50, 7.2, 7.2, cream), C("9396aa"));
    part(() => ell(wx, 50, 5, 5, tin, null, -0.04), C("9396aa"));
    for (let k = 0; k < 4; k++) {
      const a = spin + k * TAU / 4;
      cap(wx, 50, wx + cos(a) * 4.4, 50 + sin(a) * 4.4, 0.75, 0.55, cream, null, 0.1);
    }
    part(() => ell(wx, 50, 2, 2, metal, null, 0.06), C("4a4a62"));
  }

  function scene(f, ph) {
    const bob = f % 12 < 6 ? 0 : 1;
    const crank = [34 + cos(ph * 4) * 3, 49 + sin(ph * 4) * 3];
    part(() => cap(34, 49, crank[0], crank[1], 1.1, 1.1, metal));
    part(() => box(crank[0] - 2.2, crank[1] - 1.2, 6.4, 3, metal, (x) => (sin(x * 5) > 0.5 ? -0.2 : 0), 0.8, 0.45));
    stamp(shell, 0, bob);
    for (const wx of [17, 50]) wheel(wx, ph * 2);
    for (let k = 0; k < 3; k++) {
      const u = (f + k * 8) % 24;
      if (u < 14) {
        const x = 8 - u * 0.25, y = 55 - k * 3 - u * 0.2;
        glint(x, y, C("9396aa"), 2);
        glint(x - 1, y, C("6c6e86"), 2);
        glint(x, y + 0.8, C("6c6e86"), 1);
      }
    }
    if (f % 24 < 8) sparkle(13, 31 + bob, f % 24 < 4 ? 2 : 3);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return pedal_car_hi;
},
function(){
const gas_station_bldg_hi = (() => {
  // ガソリンスタンド　12fps・48コマ
  const S = 71, OX = 1, OY = 1;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, sqrt = Math.sqrt, floor = Math.floor, RD = Math.round;

  function C(h) { const n = parseInt(h.replace("#", ""), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  // 色の段階を作る（暗い順の色を steps 段に補間）
  function R(list, steps = 11) {
    const src = list.split(" ").map(h => parseInt(h, 16)), a = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, floor(f)), t = f - k;
      const m = s => RD(((src[k] >> s) & 255) * (1 - t) + ((src[k + 1] >> s) & 255) * t);
      a[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return a;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function smooth(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  const newLayer = () => ({ d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 });
  const base = newLayer(), pool = [], post = [], soft = new Uint8Array(size * size);
  let cur = base, depth = 0;

  function grow(L, a, b, c, d) { if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d; }
  // 設計座標の範囲を画素ごとに塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    grow(cur, xa, ya, xb, yb);
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, r, tex, bias = 0) {
    const flat = typeof r === "number", call = typeof r === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      const nz = sqrt(1 - d);
      if (call) return r(nx, ny, nz, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 面取りつきの多角形
  function slab(p, r, tex, bev = 1.4, tone = 0.6) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9, sum = 0;
    const edges = p.map((q, i) => {
      const n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
      sum += q[0] * n[1] - n[0] * q[1];
      const dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1;
      return { x: q[0], y: q[1], dx, dy, l2, l: sqrt(l2) };
    });
    const flat = typeof r === "number", call = typeof r === "function", sign = sum > 0 ? 1 : -1;
    area(a, b, c, e, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (flat) return r;
      if (call) return r(lx, ly, x, y);
      let v = tone + (0.5 - (lx - a) / (c - a || 1)) * 0.22 + (0.5 - (ly - b) / (e - b || 1)) * 0.24;
      if (bev > 0) {
        let best = 1e9, bn = 0;
        for (const q of edges) {
          let t = ((lx - q.x) * q.dx + (ly - q.y) * q.dy) / q.l2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = q.x + q.dx * t - lx, ey = q.y + q.dy * t - ly, d = ex * ex + ey * ey;
          if (d < best) { best = d; bn = (-0.6 * q.dy + 0.8 * q.dx) * sign / q.l; }
        }
        best = sqrt(best);
        if (best < bev) v += bn * 0.34 * (1 - best / bev * 0.6);
      }
      return pick(r, v + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, bev, tone) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, bev, tone); }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const flat = typeof r === "number", call = typeof r === "function";
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, rr = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > rr * rr) return 0;
      if (flat) return r;
      const nx = ex / rr, ny = ey / rr, nz = sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      if (call) return r(nx, ny, nz, t, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, t) : 0), x, y);
    });
  }
  function tube(p, r0, r1, r, tex, bias) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r, tex, bias);
  }
  // 画素単位の線。w は画素の太さ
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + OX) * Z, ay = (y0 + OY) * Z, bx = (x1 + OX) * Z, by = (y1 + OY) * Z;
    const n = Math.max(1, Math.ceil(Math.max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const px = floor(ax + (bx - ax) * k / n - (w - 1) / 2), py = floor(ay + (by - ay) * k / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = px + i, y = py + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { cur.d[y * size + x] = c; grow(cur, x, y, x, y); }
      }
    }
  }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  const INK = C("2a1626");
  function part(fn, edge = INK, pale = 0) {
    const to = cur, L = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = L;
    fn();
    depth--; cur = to;
    if (L.x1 < 0) return;
    const d = L.d, t = to.d;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(size - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(size - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * size + x0; x <= x1; x++, i++) {
        if (d[i]) { t[i] = d[i]; if (to === base) soft[i] = pale; }
        else if (edge && t[i] && (d[i - 1] || d[i + 1] || d[i - size] || d[i + size])) t[i] = edge;
      }
    }
    grow(to, x0, y0, x1, y1);
    for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 静止部分の焼き込み
  function bake(fn, edge = INK) {
    const to = cur, keep = depth, L = newLayer();
    depth = keep + 1; cur = L;
    fn();
    depth = keep; cur = to;
    const at = [], col = [], rim = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.d[i]) { at.push(i); col.push(L.d[i]); }
        else if (edge && (L.d[i - 1] || L.d[i + 1] || L.d[i - size] || L.d[i + size])) rim.push(i);
      }
    }
    return { at, col, rim, edge, L };
  }
  function stamp(s, dx = 0, dy = 0) {
    const mx = RD(dx * Z), my = RD(dy * Z), off = my * size + mx, t = cur.d;
    const ok = i => { const x = i % size + mx, y = floor(i / size) + my; return x > 0 && y > 0 && x < size - 1 && y < size - 1; };
    const moved = mx || my;
    for (const i of s.rim) if ((!moved || ok(i)) && t[i + off]) t[i + off] = s.edge;
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      if (moved && !ok(i)) continue;
      t[i + off] = s.col[k];
      if (cur === base) soft[i + off] = 0;
    }
    if (s.L.x1 >= 0) grow(cur, Math.max(1, s.L.x0 + mx - 1), Math.max(1, s.L.y0 + my - 1), Math.min(size - 2, s.L.x1 + mx + 1), Math.min(size - 2, s.L.y1 + my + 1));
  }
  const WHITE = C("ffffff");
  // 仕上げ後に重ねる光点（設計座標＋画素ずれ）
  function glint(x, y, c, w = 2, ox = 0, oy = 0) {
    const px = RD((x + OX) * Z) + ox, py = RD((y + OY) * Z) + oy;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(px + i, py + j, c);
  }
  function sparkle(x, y, r, c = C("ffcb3d")) {
    const mid = C("fff09a"), n = RD(r * Z);
    glint(x, y, WHITE, 2);
    for (let k = 1; k <= n; k++) {
      const col = k > n * 0.65 ? c : k > n * 0.3 ? mid : WHITE, w = k < n * 0.4 ? 2 : 1;
      glint(x, y, col, w, -k, 0); glint(x, y, col, w, k + 1, 0); glint(x, y, col, w, 0, -k); glint(x, y, col, w, 0, k + 1);
    }
    if (n > 5) for (const a of [-2, 3]) for (const b of [-2, 3]) glint(x, y, mid, 1, a, b);
  }
  const PALE = C("7f89a8");
  function flush() {
    const d = base.d;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = d[i];
        if (!c) {
          const n = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - size] ? i - size : d[i + size] ? i + size : 0;
          if (n) c = soft[n] ? PALE : INK;
        }
        out[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = post[k + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    base.d.fill(0);
    soft.fill(0);
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  }

  const red = R("4a0614 8a1024 c01f30 ec3d3c ff8a70 ffd0c0", 14);
  const white = R("6c6e86 9396aa c8ccd8 e8ecf4 ffffff", 12);
  const conc = R("32324a 4a4a62 6c6e86 9396aa bcc0ce dde0ea", 14);
  const gold = R("6a3c0c a86c14 e0a024 ffcb3d fff09a fffbd6", 12);
  const glass = R("121c50 2a47a8 3c72d8 62a4f4 a8dcff eef8ff", 14);
  const speck = (x, y, px, py) => (h2(px, py) > 0.9 ? -0.14 : h2(px + 3, py) > 0.93 ? 0.1 : 0);
  const shine = (x, y) => (sin((x + y) * 0.75) > 0.78 ? 0.18 : 0);

  const station = bake(() => {
    part(() => {
      box(4, 56, 60, 6, conc, speck, 1.2, 0.54);
      box(4, 56, 60, 2, conc, speck, 0.4, 0.78);
      for (let x = 8; x < 36; x += 8) box(x, 58.4, 4, 1.2, gold, null, 0.3, 0.6);
      for (let x = 16; x < 60; x += 16) line(x, 58, x - 1, 62, C("32324a"));
    });
    // 事務所
    part(() => {
      box(40, 32, 21, 24, white, (x, y) => (floor(y / 2.6) % 2 ? -0.05 : 0), 1, 0.76);
      box(42.6, 36.6, 10, 10, conc, null, 0.8, 0.24);
      box(43.6, 37.6, 8, 8, glass, shine, 0.6, 0.62);
      line(47.6, 37.6, 47.6, 45.6, C("1c2a6e"), 2);
      box(52.8, 39.6, 6.6, 16.4, red, null, 1, 0.55);
      box(54, 41.6, 4.2, 6.4, glass, shine, 0.6, 0.72);
      ell(54.4, 50.4, 0.9, 0.9, gold, null, 0.2);
      box(40, 52, 12.8, 4, red, (x, y) => (abs(x % 3.2 - 1.6) < 0.25 || abs(y - 54) < 0.25 ? -0.3 : 0), 0.6, 0.42);
    });
    part(() => { box(39, 29, 23, 4.2, red, null, 1.1, 0.56); });
    for (const x of [9, 36]) part(() => {
      cap(x + 2, 20, x + 2, 55.5, 2.1, 2.1, white);
      box(x - 0.4, 54, 4.8, 2.4, conc, null, 0.6, 0.5);
    });
    part(() => {
      box(4, 7, 60, 14, red, null, 1.4, 0.56);
      box(4, 7, 60, 2.4, red, null, 0.6, 0.78);
      box(4, 12.8, 60, 4, white, null, 0.6, 0.78);
      box(60.6, 7, 3.4, 14, red, null, 0.8, 0.2);
      box(60.6, 12.8, 3.4, 4, white, null, 0.4, 0.34);
      line(4, 20.6, 64, 20.6, C("4a0614"), 2);
    });
    part(() => ell(34, 14, 6.6, 6.6, white, null, 0.04), C("4a0614"));
    part(() => ell(34, 14, 5.3, 5.3, gold), C("6a3c0c"));
    slab([[34, 9.2], [36.6, 13.4], [38, 16.6], [35.8, 18.3], [32.2, 18.3], [30, 16.6], [31.4, 13.4]], red, null, 1, 0.6);
    slab([[34, 12.4], [36, 16], [34.8, 18], [33, 18], [32, 16]], gold, null, 0.6, 0.84);
    // 給油機
    part(() => {
      box(17, 36, 14, 20, red, shine, 1.8, 0.54);
      box(19, 39, 10, 7.4, white, null, 0.8, 0.7);
      box(20, 40, 8, 5.4, R("0c2418 14442e 21693a", 6), null, 0.6, 0.6);
      for (const x of [21.6, 24.8]) ell(x, 42.7, 1.1, 1.7, R("38953f b0e468 eaffc0", 6), null, 0.2);
      box(19, 49, 10, 2.2, white, null, 0.5, 0.82);
      for (let y = 52; y < 54.4; y += 0.9) line(20, y, 28, y, C("8a1024"));
    });
    part(() => box(16, 33, 16, 4, white, null, 0.9, 0.72));
    part(() => box(15, 54, 18, 3, conc, null, 0.8, 0.46));
  });

  function scene(f) {
    stamp(station);
    const lit = floor(f / 6) % 8;
    [8, 16, 24, 46, 54].forEach((x, k) => {
      const on = lit > k;
      part(() => ell(x + 1, 22, 2.5, 2, on ? gold : conc, null, on ? 0.22 : -0.05));
      if (on) {
        for (let j = 0; j < 3; j++) glint(x + 1 + (j - 1) * 1.4, 25 + (j === 1 ? 0.8 : 0), C("fff09a"), 2);
        if (lit === k + 1) sparkle(x + 1, 22, 2.4);
      }
    });
    const ny = 30 + RD((5 - 5 * cos(f / 48 * TAU)) * Z) / Z;
    const hose = [[31.8, 21], [32.6, (21 + ny) / 2 + 0.5], [34.4, ny]];
    part(() => tube(hose, 1.25, 1.25, tyreR));
    part(() => {
      box(32, ny, 5.2, 6, conc, null, 1.2, 0.62);
      box(30, ny + 3.8, 3.2, 3, gold, null, 0.8, 0.6);
      cap(35.2, ny + 5.6, 35.2, ny + 8, 1.1, 0.9, conc, null, -0.2);
    });
  }
  const tyreR = R("140c18 251728 453049 7c6a88", 8);

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return gas_station_bldg_hi;
},
function(){
const gentian_rindo_hi = (() => {
  // リンドウ　12fps・48コマ
  const S = 69, OX = 0, OY = 0;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, sqrt = Math.sqrt, floor = Math.floor, RD = Math.round;

  function C(h) { const n = parseInt(h.replace("#", ""), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  // 色の段階を作る（暗い順の色を steps 段に補間）
  function R(list, steps = 11) {
    const src = list.split(" ").map(h => parseInt(h, 16)), a = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, floor(f)), t = f - k;
      const m = s => RD(((src[k] >> s) & 255) * (1 - t) + ((src[k + 1] >> s) & 255) * t);
      a[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return a;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function smooth(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  const newLayer = () => ({ d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 });
  const base = newLayer(), pool = [], post = [], soft = new Uint8Array(size * size);
  let cur = base, depth = 0;

  function grow(L, a, b, c, d) { if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d; }
  // 設計座標の範囲を画素ごとに塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    grow(cur, xa, ya, xb, yb);
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, r, tex, bias = 0) {
    const flat = typeof r === "number", call = typeof r === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      const nz = sqrt(1 - d);
      if (call) return r(nx, ny, nz, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 面取りつきの多角形
  function slab(p, r, tex, bev = 1.4, tone = 0.6) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9, sum = 0;
    const edges = p.map((q, i) => {
      const n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
      sum += q[0] * n[1] - n[0] * q[1];
      const dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1;
      return { x: q[0], y: q[1], dx, dy, l2, l: sqrt(l2) };
    });
    const flat = typeof r === "number", call = typeof r === "function", sign = sum > 0 ? 1 : -1;
    area(a, b, c, e, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (flat) return r;
      if (call) return r(lx, ly, x, y);
      let v = tone + (0.5 - (lx - a) / (c - a || 1)) * 0.22 + (0.5 - (ly - b) / (e - b || 1)) * 0.24;
      if (bev > 0) {
        let best = 1e9, bn = 0;
        for (const q of edges) {
          let t = ((lx - q.x) * q.dx + (ly - q.y) * q.dy) / q.l2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = q.x + q.dx * t - lx, ey = q.y + q.dy * t - ly, d = ex * ex + ey * ey;
          if (d < best) { best = d; bn = (-0.6 * q.dy + 0.8 * q.dx) * sign / q.l; }
        }
        best = sqrt(best);
        if (best < bev) v += bn * 0.34 * (1 - best / bev * 0.6);
      }
      return pick(r, v + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, bev, tone) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, bev, tone); }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const flat = typeof r === "number", call = typeof r === "function";
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, rr = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > rr * rr) return 0;
      if (flat) return r;
      const nx = ex / rr, ny = ey / rr, nz = sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      if (call) return r(nx, ny, nz, t, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, t) : 0), x, y);
    });
  }
  function tube(p, r0, r1, r, tex, bias) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r, tex, bias);
  }
  // 画素単位の線。w は画素の太さ
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + OX) * Z, ay = (y0 + OY) * Z, bx = (x1 + OX) * Z, by = (y1 + OY) * Z;
    const n = Math.max(1, Math.ceil(Math.max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const px = floor(ax + (bx - ax) * k / n - (w - 1) / 2), py = floor(ay + (by - ay) * k / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = px + i, y = py + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { cur.d[y * size + x] = c; grow(cur, x, y, x, y); }
      }
    }
  }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  const INK = C("2a1626");
  function part(fn, edge = INK, pale = 0) {
    const to = cur, L = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = L;
    fn();
    depth--; cur = to;
    if (L.x1 < 0) return;
    const d = L.d, t = to.d;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(size - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(size - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * size + x0; x <= x1; x++, i++) {
        if (d[i]) { t[i] = d[i]; if (to === base) soft[i] = pale; }
        else if (edge && t[i] && (d[i - 1] || d[i + 1] || d[i - size] || d[i + size])) t[i] = edge;
      }
    }
    grow(to, x0, y0, x1, y1);
    for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 静止部分の焼き込み
  function bake(fn, edge = INK) {
    const to = cur, keep = depth, L = newLayer();
    depth = keep + 1; cur = L;
    fn();
    depth = keep; cur = to;
    const at = [], col = [], rim = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.d[i]) { at.push(i); col.push(L.d[i]); }
        else if (edge && (L.d[i - 1] || L.d[i + 1] || L.d[i - size] || L.d[i + size])) rim.push(i);
      }
    }
    return { at, col, rim, edge, L };
  }
  function stamp(s, dx = 0, dy = 0) {
    const mx = RD(dx * Z), my = RD(dy * Z), off = my * size + mx, t = cur.d;
    const ok = i => { const x = i % size + mx, y = floor(i / size) + my; return x > 0 && y > 0 && x < size - 1 && y < size - 1; };
    const moved = mx || my;
    for (const i of s.rim) if ((!moved || ok(i)) && t[i + off]) t[i + off] = s.edge;
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      if (moved && !ok(i)) continue;
      t[i + off] = s.col[k];
      if (cur === base) soft[i + off] = 0;
    }
    if (s.L.x1 >= 0) grow(cur, Math.max(1, s.L.x0 + mx - 1), Math.max(1, s.L.y0 + my - 1), Math.min(size - 2, s.L.x1 + mx + 1), Math.min(size - 2, s.L.y1 + my + 1));
  }
  const WHITE = C("ffffff");
  // 仕上げ後に重ねる光点（設計座標＋画素ずれ）
  function glint(x, y, c, w = 2, ox = 0, oy = 0) {
    const px = RD((x + OX) * Z) + ox, py = RD((y + OY) * Z) + oy;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(px + i, py + j, c);
  }
  function sparkle(x, y, r, c = C("ffcb3d")) {
    const mid = C("fff09a"), n = RD(r * Z);
    glint(x, y, WHITE, 2);
    for (let k = 1; k <= n; k++) {
      const col = k > n * 0.65 ? c : k > n * 0.3 ? mid : WHITE, w = k < n * 0.4 ? 2 : 1;
      glint(x, y, col, w, -k, 0); glint(x, y, col, w, k + 1, 0); glint(x, y, col, w, 0, -k); glint(x, y, col, w, 0, k + 1);
    }
    if (n > 5) for (const a of [-2, 3]) for (const b of [-2, 3]) glint(x, y, mid, 1, a, b);
  }
  const PALE = C("7f89a8");
  function flush() {
    const d = base.d;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = d[i];
        if (!c) {
          const n = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - size] ? i - size : d[i + size] ? i + size : 0;
          if (n) c = soft[n] ? PALE : INK;
        }
        out[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = post[k + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    base.d.fill(0);
    soft.fill(0);
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  }

  const leafR = R("0c2c24 14442e 21693a 38953f 68bf48 b0e468", 16);
  const petal = R("140c38 24164c 35206a 53339c 7650c8 a27ce4 d2b4fa f4e8ff", 18);
  const dew = R("3c72d8 62a4f4 a8dcff eef8ff ffffff", 10);
  const fine = (x, y) => (vn(x * 1.3, y * 1.3) - 0.5) * 0.12;

  function leaf(x0, y0, x1, y1, w) {
    part(() => {
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
      const at = (t, s) => [x0 + dx * t + nx * s * w, y0 + dy * t + ny * s * w];
      const up = ny < 0 ? 1 : -1;
      for (const s of [1, -1]) slab([at(0, 0), at(0.2, s * 0.75), at(0.45, s), at(0.72, s * 0.7), at(1, 0), at(0.5, 0)], leafR, fine, 0.8, s === up ? 0.66 : 0.42);
      line(x0, y0, x0 + dx * 0.86, y0 + dy * 0.86, C("b0e468"));
      for (const s of [1, -1]) line(...at(0.06, s * 0.3), ...at(0.8, s * 0.42), C(s === up ? "38953f" : "21693a"));
    }, C("0c2c24"));
  }

  function flower(x, y, hw, h, open) {
    const tw = 2.5 + (hw - 2.5) * open, top = y - h;
    part(() => {
      slab([[x - 2, y], [x - hw * 0.6, y - h * 0.25], [x - hw * 0.78, y - h * 0.55], [x - tw * 0.95, top], [x + tw * 0.95, top], [x + hw * 0.78, y - h * 0.55], [x + hw * 0.6, y - h * 0.25], [x + 3, y]],
        (lx, ly, px, py) => {
          const t = (lx - x) / (hw * 0.8);
          return pick(petal, 0.56 - abs(t + 0.34) * 0.4 + (ly < top + 3 ? 0.08 : 0) - (ly > y - 4 ? 0.14 : 0) + fine(lx, ly), px, py);
        });
      if (open > 0.15) {
        const lift = 2 + 3 * open;
        slab([[x - tw - 2 * open, top - lift + 2], [x - tw * 0.3, top], [x - tw, top + 2.6]], petal, null, 0.7, 0.66);
        slab([[x + tw + 2 * open, top - lift + 2], [x + tw * 0.3, top], [x + tw + 1, top + 2.6]], petal, null, 0.7, 0.5);
        slab([[x, top - lift - 1], [x - 3.4, top + 1], [x + 3.4, top + 1]], petal, null, 0.8, 0.72);
        ell(x, top + 1.2, tw * 0.82, 2 * open + 0.4, petal, null, -0.34);
        for (const q of [[-1.4, 1.2], [0.4, 0.6], [1.6, 1.4]]) dot(x + q[0], top + q[1], C("fff09a"), 2);
        line(x - tw, top + 0.2, x - tw * 0.4, top + 2.6, C("d2b4fa"));
      } else {
        slab([[x, top - 5.4], [x - 3.2, top + 1], [x + 3.2, top + 1]], petal, null, 0.8, 0.56);
        line(x - 2.4, top - 0.4, x + 0.8, top - 4.4, C("d2b4fa"));
        line(x - 0.4, top, x + 1, top - 4, C("53339c"));
      }
    }, C("140c38"));
    // 花脈と斑点
    for (const s of [-0.55, 0, 0.55]) line(x + s * hw * 0.6, y - 3, x + s * tw * 1.1, top + 3, C(s < 0 ? "a27ce4" : s > 0 ? "24164c" : "7650c8"));
    for (let k = 0; k < 7; k++) dot(x - hw * 0.4 + (k * 2.3) % (hw * 0.8), top + 3 + (k * 3.1) % (h * 0.35), C("d2b4fa"));
    part(() => {
      slab([[x - 4.6, y - 5.6], [x - 1.2, y + 1], [x, y - 3]], leafR, null, 0.6, 0.66);
      slab([[x + 4.6, y - 5.6], [x + 1.2, y + 1], [x, y - 3]], leafR, null, 0.6, 0.4);
      ell(x, y, 3.2, 2.4, leafR, null, 0.02);
    }, C("0c2c24"));
  }

  const foliage = [-1, 0, 1].map(sw => [-1, 0, 1].map(sw2 => bake(() => {
    part(() => {
      tube([[34, 61.5], [33.6 + sw * 0.5, 50], [33 + sw, 40], [33 + sw, 23]], 1.8, 1.3, leafR);
      cap(33.4, 52, 18 + sw2, 35.5, 1.4, 1.1, leafR, null, -0.06);
      cap(34, 47, 49 + sw, 33.5, 1.4, 1.1, leafR, null, -0.06);
    }, C("0c2c24"));
    leaf(34, 59, 7, 50, 5);
    leaf(34, 58, 61, 49, 5);
    leaf(33, 49, 10, 40 + sw2, 4);
    leaf(34, 43, 57, 39 + sw, 4);
    leaf(33, 36, 22, 29, 3);
    leaf(34, 33, 47, 22, 3);
  })));

  function scene(f, ph) {
    const sw = RD(sin(ph)), sw2 = RD(sin(ph + 1.2));
    stamp(foliage[sw + 1][sw2 + 1]);
    const bloom = f < 8 ? 0 : f < 22 ? (f - 8) / 14 : f < 40 ? 1 : (47 - f) / 8;
    flower(18 + sw2, 36, 7, 14, 1);
    flower(49 + sw, 34, 6.5, 13, bloom);
    flower(33 + sw, 25, 8, 15, 1);
    const dy = f % 24, fall = dy > 16 ? dy - 16 : 0;
    part(() => {
      ell(13, 41 + sw2 + fall, 1.8, 2, dew, null, 0.05);
      slab([[13, 37.6 + sw2 + fall], [11.6, 40.4 + sw2 + fall], [14.4, 40.4 + sw2 + fall]], dew, null, 0, 0.6);
      dot(12.3, 40.2 + sw2 + fall, WHITE, 2);
    }, C("1c2a6e"));
    if (dy < 10) sparkle(13, 40 + sw2, dy < 3 || dy > 6 ? 2 : 3.4, C("a8dcff"));
    if (bloom === 1) sparkle(55 + sw, 24, f % 8 < 4 ? 3 : 2);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return gentian_rindo_hi;
},
function(){
const tern_bird_hi = (() => {
  // アジサシ　12fps・48コマ
  const S = 76, OX = 2, OY = 4;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, sqrt = Math.sqrt, floor = Math.floor, RD = Math.round;

  function C(h) { const n = parseInt(h.replace("#", ""), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  // 色の段階を作る（暗い順の色を steps 段に補間）
  function R(list, steps = 11) {
    const src = list.split(" ").map(h => parseInt(h, 16)), a = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, floor(f)), t = f - k;
      const m = s => RD(((src[k] >> s) & 255) * (1 - t) + ((src[k + 1] >> s) & 255) * t);
      a[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return a;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function smooth(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  const newLayer = () => ({ d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 });
  const base = newLayer(), pool = [], post = [], soft = new Uint8Array(size * size);
  let cur = base, depth = 0;

  function grow(L, a, b, c, d) { if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d; }
  // 設計座標の範囲を画素ごとに塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    grow(cur, xa, ya, xb, yb);
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, r, tex, bias = 0) {
    const flat = typeof r === "number", call = typeof r === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      const nz = sqrt(1 - d);
      if (call) return r(nx, ny, nz, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 面取りつきの多角形
  function slab(p, r, tex, bev = 1.4, tone = 0.6) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9, sum = 0;
    const edges = p.map((q, i) => {
      const n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
      sum += q[0] * n[1] - n[0] * q[1];
      const dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1;
      return { x: q[0], y: q[1], dx, dy, l2, l: sqrt(l2) };
    });
    const flat = typeof r === "number", call = typeof r === "function", sign = sum > 0 ? 1 : -1;
    area(a, b, c, e, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (flat) return r;
      if (call) return r(lx, ly, x, y);
      let v = tone + (0.5 - (lx - a) / (c - a || 1)) * 0.22 + (0.5 - (ly - b) / (e - b || 1)) * 0.24;
      if (bev > 0) {
        let best = 1e9, bn = 0;
        for (const q of edges) {
          let t = ((lx - q.x) * q.dx + (ly - q.y) * q.dy) / q.l2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = q.x + q.dx * t - lx, ey = q.y + q.dy * t - ly, d = ex * ex + ey * ey;
          if (d < best) { best = d; bn = (-0.6 * q.dy + 0.8 * q.dx) * sign / q.l; }
        }
        best = sqrt(best);
        if (best < bev) v += bn * 0.34 * (1 - best / bev * 0.6);
      }
      return pick(r, v + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, bev, tone) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, bev, tone); }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const flat = typeof r === "number", call = typeof r === "function";
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, rr = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > rr * rr) return 0;
      if (flat) return r;
      const nx = ex / rr, ny = ey / rr, nz = sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      if (call) return r(nx, ny, nz, t, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, t) : 0), x, y);
    });
  }
  function tube(p, r0, r1, r, tex, bias) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r, tex, bias);
  }
  // 画素単位の線。w は画素の太さ
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + OX) * Z, ay = (y0 + OY) * Z, bx = (x1 + OX) * Z, by = (y1 + OY) * Z;
    const n = Math.max(1, Math.ceil(Math.max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const px = floor(ax + (bx - ax) * k / n - (w - 1) / 2), py = floor(ay + (by - ay) * k / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = px + i, y = py + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { cur.d[y * size + x] = c; grow(cur, x, y, x, y); }
      }
    }
  }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  const INK = C("2a1626");
  function part(fn, edge = INK, pale = 0) {
    const to = cur, L = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = L;
    fn();
    depth--; cur = to;
    if (L.x1 < 0) return;
    const d = L.d, t = to.d;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(size - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(size - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * size + x0; x <= x1; x++, i++) {
        if (d[i]) { t[i] = d[i]; if (to === base) soft[i] = pale; }
        else if (edge && t[i] && (d[i - 1] || d[i + 1] || d[i - size] || d[i + size])) t[i] = edge;
      }
    }
    grow(to, x0, y0, x1, y1);
    for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 静止部分の焼き込み
  function bake(fn, edge = INK) {
    const to = cur, keep = depth, L = newLayer();
    depth = keep + 1; cur = L;
    fn();
    depth = keep; cur = to;
    const at = [], col = [], rim = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.d[i]) { at.push(i); col.push(L.d[i]); }
        else if (edge && (L.d[i - 1] || L.d[i + 1] || L.d[i - size] || L.d[i + size])) rim.push(i);
      }
    }
    return { at, col, rim, edge, L };
  }
  function stamp(s, dx = 0, dy = 0) {
    const mx = RD(dx * Z), my = RD(dy * Z), off = my * size + mx, t = cur.d;
    const ok = i => { const x = i % size + mx, y = floor(i / size) + my; return x > 0 && y > 0 && x < size - 1 && y < size - 1; };
    const moved = mx || my;
    for (const i of s.rim) if ((!moved || ok(i)) && t[i + off]) t[i + off] = s.edge;
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      if (moved && !ok(i)) continue;
      t[i + off] = s.col[k];
      if (cur === base) soft[i + off] = 0;
    }
    if (s.L.x1 >= 0) grow(cur, Math.max(1, s.L.x0 + mx - 1), Math.max(1, s.L.y0 + my - 1), Math.min(size - 2, s.L.x1 + mx + 1), Math.min(size - 2, s.L.y1 + my + 1));
  }
  const WHITE = C("ffffff");
  // 仕上げ後に重ねる光点（設計座標＋画素ずれ）
  function glint(x, y, c, w = 2, ox = 0, oy = 0) {
    const px = RD((x + OX) * Z) + ox, py = RD((y + OY) * Z) + oy;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(px + i, py + j, c);
  }
  function sparkle(x, y, r, c = C("ffcb3d")) {
    const mid = C("fff09a"), n = RD(r * Z);
    glint(x, y, WHITE, 2);
    for (let k = 1; k <= n; k++) {
      const col = k > n * 0.65 ? c : k > n * 0.3 ? mid : WHITE, w = k < n * 0.4 ? 2 : 1;
      glint(x, y, col, w, -k, 0); glint(x, y, col, w, k + 1, 0); glint(x, y, col, w, 0, -k); glint(x, y, col, w, 0, k + 1);
    }
    if (n > 5) for (const a of [-2, 3]) for (const b of [-2, 3]) glint(x, y, mid, 1, a, b);
  }
  const PALE = C("7f89a8");
  function flush() {
    const d = base.d;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = d[i];
        if (!c) {
          const n = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - size] ? i - size : d[i + size] ? i + size : 0;
          if (n) c = soft[n] ? PALE : INK;
        }
        out[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = post[k + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    base.d.fill(0);
    soft.fill(0);
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  }

  const white = R("6c789c 8c98b4 c9d4e6 eef4fc ffffff", 14);
  const grey = R("32324a 4a4a62 6c6e86 9396aa bcc0ce e0e4ec", 14);
  const cap_ = R("0c0812 1c1426 34283e 55486a", 8);
  const beak = R("4a0614 8a1024 c01f30 ec3d3c ff8a70", 10);
  const fish = R("32324a 6c6e86 9396aa c9d4e6 ffffff", 10);
  const barb = (x, y) => (vn((x + y) * 0.35, (x - y) * 1.6) - 0.5) * 0.14;

  function scene(f, ph) {
    const u = f < 24 ? 0 : (f - 24) / 24, dive = sin(u * Math.PI);
    const x = RD(dive * 3 * Z) / Z, y = RD((dive * 8 + sin(ph * 2) * 1.5) * Z) / Z;
    const flap = dive > 0.4 ? 0.5 : [1, 1, 0.8, 0.6, 0.4, -0.5, -0.7, -0.5, 0.4, 0.6, 0.8, 1][f % 12];
    const w = flap > 0 ? flap : flap * 0.45;
    const P = p => p.map(q => [q[0] + x, q[1] + y]);
    const L = (a, b, c, d, col, wd) => line(a + x, b + y, c + x, d + y, C(col), wd);
    const tex = (px, py) => barb(px - x, py - y);
    // 奥の翼
    part(() => {
      slab(P([[33, 33], [37, 33 - 14 * w], [34, 33 - 25 * w], [40, 33 - 20 * w], [44, 33 - 13 * w], [46, 34]]), grey, tex, 1, 0.42);
      L(35, 32 - 6 * w, 35.5, 33 - 22 * w, "32324a", 2);
    });
    // 燕尾
    part(() => {
      slab(P([[24, 35], [3, 29], [9, 34], [15, 38.5]]), white, tex, 0.8, 0.74);
      slab(P([[15, 38.5], [8, 44], [4, 49], [25, 43], [24, 35]]), white, tex, 0.8, 0.54);
      L(6, 30.6, 20, 38, "c9d4e6");
      L(6, 47.8, 22, 41.6, "6c789c");
    });
    part(() => {
      ell(31 + x, 39 + y, 14.4, 7.7, white, tex, 0.04);
      ell(44 + x, 34 + y, 8.6, 8.1, white, tex, 0.1);
      slab(P([[36, 33], [46, 29], [49, 41], [38, 45]]), white, tex, 0, 0.72);
    }, 0);
    part(() => {
      slab(P([[36, 32], [38, 27], [44, 24.6], [50, 27], [53.2, 31], [52, 33], [47, 30.6], [41, 33]]), cap_, null, 1.2, 0.5);
      L(40, 28, 46, 25.8, "8a7aa0");
    });
    part(() => ell(48 + x, 33 + y, 2.1, 2.1, cap_, null, -0.2), C("9396aa"));
    dot(47.4 + x, 32.3 + y, WHITE, 2);
    part(() => {
      slab(P([[52, 32], [59, 34], [65.4, 38], [63, 40.6], [56, 39], [51, 37]]), beak, null, 1, 0.66);
      L(53, 34.8, 63, 39, "4a0614");
      L(54, 33.4, 60, 35.2, "ff8a70");
    });
    // くわえた小魚
    const wig = f % 8 < 4 ? 1 : -1;
    part(() => {
      ell(59 + x, 43.4 + y, 2.9, 6.2, (nx, ny, nz, lx, ly, px, py) => pick(fish, lt(nx, ny, nz) + 0.12 + (sin(ly * 4) * sin(lx * 4) > 0.4 ? -0.12 : 0) - (nx < -0.45 ? 0.3 : 0), px, py));
      slab(P([[59, 48.4], [56 + wig, 55], [59.2, 52.4], [63 + wig, 53]]), fish, null, 0.8, 0.4);
    });
    dot(58.4 + x, 40.4 + y, INK, 2);
    L(60.4, 41.4, 60.8, 46.6, "3c72d8");
    L(56, 36.4, 62, 39.2, "c01f30", 2);
    part(() => {
      L(30, 46, 29, 49.4, "d02432", 2);
      L(35, 46, 35, 49.4, "d02432", 2);
      for (const a of [27, 33]) { L(a, 49.6, a + 3, 49.6, "ec3d3c", 2); }
    }, 0);
    // 手前の翼
    const tx = 10, ty = 36 - 31 * w;
    part(() => {
      slab(P([[41, 39], [33, 39 - 20 * w], [22, 37 - 27 * w], [tx, ty], [17, 39 - 21 * w], [20, 39 - 15 * w], [18.6, 39 - 11 * w], [23, 39 - 9 * w], [21, 39 - 5 * w], [26, 41]]), (lx, ly, px, py) => {
        const d = Math.hypot(lx - x - 36, ly - y - 38);
        return pick(grey, (d > 25 ? 0.16 : d > 18 ? 0.44 : d > 10 ? 0.68 : 0.86) + tex(lx, ly), px, py);
      });
      L(40, 37.4, 32, 39 - 19 * w, "ffffff", 2);
      L(32, 39 - 19 * w, tx + 2, ty + 1, "eef4fc");
      L(36, 38.6, 24, 39 - 14 * w, "6c6e86");
      L(32, 39.6, 22, 39 - 8 * w, "6c6e86");
      for (let k = 0; k < 3; k++) L(30 - k * 4, 39 - (14 + k * 5) * w, 21 - k * 3, 39 - (15 + k * 6) * w, "4a4a62");
    });
    if (dive > 0.6) {
      line(3, 16 + y, 9, 18 + y, C("62a4f4"), 2);
      line(8, 9 + y, 14, 12 + y, C("62a4f4"), 2);
    }
    if (f % 16 < 6) for (const q of [[62, 58], [58, 60], [65, 55.6]]) {
      glint(q[0], q[1], C("62a4f4"), 2);
      glint(q[0], q[1] - 0.8, C("a8dcff"), 2);
    }
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return tern_bird_hi;
},
function(){
const goulash_bowl_hi = (() => {
  // グヤーシュ煮込み　12fps・48コマ
  const S = 69, OX = 0, OY = 0;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, sqrt = Math.sqrt, floor = Math.floor, RD = Math.round;

  function C(h) { const n = parseInt(h.replace("#", ""), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  // 色の段階を作る（暗い順の色を steps 段に補間）
  function R(list, steps = 11) {
    const src = list.split(" ").map(h => parseInt(h, 16)), a = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, floor(f)), t = f - k;
      const m = s => RD(((src[k] >> s) & 255) * (1 - t) + ((src[k + 1] >> s) & 255) * t);
      a[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return a;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function smooth(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  const newLayer = () => ({ d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 });
  const base = newLayer(), pool = [], post = [], soft = new Uint8Array(size * size);
  let cur = base, depth = 0;

  function grow(L, a, b, c, d) { if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d; }
  // 設計座標の範囲を画素ごとに塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    grow(cur, xa, ya, xb, yb);
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, r, tex, bias = 0) {
    const flat = typeof r === "number", call = typeof r === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      const nz = sqrt(1 - d);
      if (call) return r(nx, ny, nz, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 面取りつきの多角形
  function slab(p, r, tex, bev = 1.4, tone = 0.6) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9, sum = 0;
    const edges = p.map((q, i) => {
      const n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
      sum += q[0] * n[1] - n[0] * q[1];
      const dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1;
      return { x: q[0], y: q[1], dx, dy, l2, l: sqrt(l2) };
    });
    const flat = typeof r === "number", call = typeof r === "function", sign = sum > 0 ? 1 : -1;
    area(a, b, c, e, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (flat) return r;
      if (call) return r(lx, ly, x, y);
      let v = tone + (0.5 - (lx - a) / (c - a || 1)) * 0.22 + (0.5 - (ly - b) / (e - b || 1)) * 0.24;
      if (bev > 0) {
        let best = 1e9, bn = 0;
        for (const q of edges) {
          let t = ((lx - q.x) * q.dx + (ly - q.y) * q.dy) / q.l2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = q.x + q.dx * t - lx, ey = q.y + q.dy * t - ly, d = ex * ex + ey * ey;
          if (d < best) { best = d; bn = (-0.6 * q.dy + 0.8 * q.dx) * sign / q.l; }
        }
        best = sqrt(best);
        if (best < bev) v += bn * 0.34 * (1 - best / bev * 0.6);
      }
      return pick(r, v + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, bev, tone) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, bev, tone); }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const flat = typeof r === "number", call = typeof r === "function";
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, rr = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > rr * rr) return 0;
      if (flat) return r;
      const nx = ex / rr, ny = ey / rr, nz = sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      if (call) return r(nx, ny, nz, t, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, t) : 0), x, y);
    });
  }
  function tube(p, r0, r1, r, tex, bias) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r, tex, bias);
  }
  // 画素単位の線。w は画素の太さ
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + OX) * Z, ay = (y0 + OY) * Z, bx = (x1 + OX) * Z, by = (y1 + OY) * Z;
    const n = Math.max(1, Math.ceil(Math.max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const px = floor(ax + (bx - ax) * k / n - (w - 1) / 2), py = floor(ay + (by - ay) * k / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = px + i, y = py + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { cur.d[y * size + x] = c; grow(cur, x, y, x, y); }
      }
    }
  }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  const INK = C("2a1626");
  function part(fn, edge = INK, pale = 0) {
    const to = cur, L = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = L;
    fn();
    depth--; cur = to;
    if (L.x1 < 0) return;
    const d = L.d, t = to.d;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(size - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(size - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * size + x0; x <= x1; x++, i++) {
        if (d[i]) { t[i] = d[i]; if (to === base) soft[i] = pale; }
        else if (edge && t[i] && (d[i - 1] || d[i + 1] || d[i - size] || d[i + size])) t[i] = edge;
      }
    }
    grow(to, x0, y0, x1, y1);
    for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 静止部分の焼き込み
  function bake(fn, edge = INK) {
    const to = cur, keep = depth, L = newLayer();
    depth = keep + 1; cur = L;
    fn();
    depth = keep; cur = to;
    const at = [], col = [], rim = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.d[i]) { at.push(i); col.push(L.d[i]); }
        else if (edge && (L.d[i - 1] || L.d[i + 1] || L.d[i - size] || L.d[i + size])) rim.push(i);
      }
    }
    return { at, col, rim, edge, L };
  }
  function stamp(s, dx = 0, dy = 0) {
    const mx = RD(dx * Z), my = RD(dy * Z), off = my * size + mx, t = cur.d;
    const ok = i => { const x = i % size + mx, y = floor(i / size) + my; return x > 0 && y > 0 && x < size - 1 && y < size - 1; };
    const moved = mx || my;
    for (const i of s.rim) if ((!moved || ok(i)) && t[i + off]) t[i + off] = s.edge;
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      if (moved && !ok(i)) continue;
      t[i + off] = s.col[k];
      if (cur === base) soft[i + off] = 0;
    }
    if (s.L.x1 >= 0) grow(cur, Math.max(1, s.L.x0 + mx - 1), Math.max(1, s.L.y0 + my - 1), Math.min(size - 2, s.L.x1 + mx + 1), Math.min(size - 2, s.L.y1 + my + 1));
  }
  const WHITE = C("ffffff");
  // 仕上げ後に重ねる光点（設計座標＋画素ずれ）
  function glint(x, y, c, w = 2, ox = 0, oy = 0) {
    const px = RD((x + OX) * Z) + ox, py = RD((y + OY) * Z) + oy;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(px + i, py + j, c);
  }
  function sparkle(x, y, r, c = C("ffcb3d")) {
    const mid = C("fff09a"), n = RD(r * Z);
    glint(x, y, WHITE, 2);
    for (let k = 1; k <= n; k++) {
      const col = k > n * 0.65 ? c : k > n * 0.3 ? mid : WHITE, w = k < n * 0.4 ? 2 : 1;
      glint(x, y, col, w, -k, 0); glint(x, y, col, w, k + 1, 0); glint(x, y, col, w, 0, -k); glint(x, y, col, w, 0, k + 1);
    }
    if (n > 5) for (const a of [-2, 3]) for (const b of [-2, 3]) glint(x, y, mid, 1, a, b);
  }
  const PALE = C("7f89a8");
  function flush() {
    const d = base.d;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = d[i];
        if (!c) {
          const n = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - size] ? i - size : d[i + size] ? i + size : 0;
          if (n) c = soft[n] ? PALE : INK;
        }
        out[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = post[k + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    base.d.fill(0);
    soft.fill(0);
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  }

  const iron = R("100a18 251728 3a2c48 4a4a62 6c6e86 9396aa c8ccd8", 16);
  const soup = R("2a0408 4a0614 6e0f1e a3162a d02432 ec5a3c ff9a70", 16);
  const meat = R("1c0c08 4a2418 733828 9c5430 c47a44 e4a468", 12);
  const potato = R("6a3c0c a86c14 e0a024 ffcb3d fff09a fffbd6", 12);
  const wood = R("2a140c 4a2418 733828 9c5430 c47a44", 10);
  const fire = [R("8a1c0c a8461a dc6c1e ff9a2e", 8), R("dc6c1e ff9a2e ffc860 fff09a", 8)];
  const cast = (x, y, px, py) => (vn(x * 1.2, y * 1.2) - 0.5) * 0.1 + (h2(px, py) > 0.95 ? 0.12 : 0);
  const grain = (x, y) => (vn(x * 0.4, y * 3) - 0.5) * 0.3;

  const logs = bake(() => {
    part(() => cap(16, 59, 52, 53, 3.1, 3.1, wood, grain));
    part(() => cap(16, 53, 52, 59, 3.1, 3.1, wood, grain));
    for (const x of [16, 52]) part(() => {
      ell(x, x < 30 ? 59 : 59, 2.3, 2.3, potato, null, -0.3);
      ell(x, 59, 1.2, 1.2, wood, null, 0.1);
    });
  });
  const pot = bake(() => {
    // 吊り手
    const arc = [];
    for (let k = 0; k <= 24; k++) {
      const a = Math.PI + k / 24 * Math.PI;
      arc.push([34 + cos(a) * 24, 27 + sin(a) * 20]);
    }
    part(() => tube(arc, 1.6, 1.6, iron, null, 0.14));
    part(() => box(28, 5, 12, 5, wood, grain, 1.4, 0.7));
    part(() => {
      slab([[10, 27], [58, 27], [56, 41], [50, 47], [40, 50], [28, 50], [18, 47], [12, 41]], (lx, ly, x, y) => {
        const u = (lx - 34) / 24;
        let v = 0.5 - abs(u + 0.4) * 0.36 - Math.max(0, ly - 40) * 0.016 + cast(lx, ly, x, y);
        if (u > 0.8 && ly > 30) v += 0.14;
        return pick(iron, v, x, y);
      });
      line(16, 32, 17.4, 41, C("9396aa"), 2);
      line(18.4, 41, 20.4, 44, C("c8ccd8"), 2);
      dot(16, 30.6, C("e8ecf4"), 3);
      line(14, 43, 54, 43, C("100a18"), 2);
      line(15, 44.2, 53, 44.2, C("6c6e86"));
    });
    for (const x of [11, 57]) part(() => { ell(x, 28, 3.1, 3.1, iron, null, 0.08); ell(x, 28, 1.2, 1.2, iron, null, -0.3); });
    part(() => {
      ell(34, 27, 24.2, 9.1, (nx, ny, nz, lx, ly, x, y) => pick(iron, 0.52 - (nx + ny) * 0.22 + cast(lx, ly, x, y), x, y));
      ell(34, 27, 21.6, 7.3, C("100a18"));
      ell(34, 28, 21.1, 6.3, (nx, ny, nz, lx, ly, x, y) => {
        const v = 0.54 - (nx + ny) * 0.12 + (vn(lx * 0.55, ly * 0.9) - 0.5) * 0.4 - (ny < -0.6 ? 0.24 : 0);
        return pick(soup, v, x, y);
      });
    });
  });

  function chunk(x, y, r, b) {
    part(() => {
      slab([[x - 4.2, y - 2 + b], [x, y - 4 + b], [x + 4.2, y - 2 + b], [x, y + b]], r, grain, 0.7, 0.74);
      slab([[x - 4.2, y - 2 + b], [x, y + b], [x, y + 3.4 + b], [x - 4.2, y + 1.2 + b]], r, grain, 0.5, 0.5);
      slab([[x, y + b], [x + 4.2, y - 2 + b], [x + 4.2, y + 1.2 + b], [x, y + 3.4 + b]], r, grain, 0.5, 0.26);
      dot(x - 1.2, y - 2.6 + b, r[r.length - 1], 2);
      line(x - 4, y + 2.4 + b, x, y + 4 + b, C("ec5a3c"));
    }, C("4a0614"));
  }

  function scene(f, ph) {
    stamp(logs);
    for (const q of [[20, 0, 14], [48, 2, 14], [34, 4, 16]]) {
      const x = q[0], h = q[2] + sin(ph * 4 + q[1] * 2) * 2.5, lean = sin(ph * 3 + q[1]) * 2;
      part(() => {
        slab([[x - 5.2, 56], [x - 4, 50], [x - 4.6 + lean * 0.3, 53 - h * 0.55], [x - 1.4, 49], [x + lean, 56 - h], [x + 4, 50], [x + 5.2, 56], [x, 59]], fire[0], null, 1, 0.56);
        slab([[x - 3, 56], [x - 2.2, 52], [x + lean * 0.6, 59 - h], [x + 3, 53], [x + 2, 57]], fire[1], null, 0.8, 0.5);
        ell(x, 55, 1.9, 3, C("fffbd6"));
      }, C("8a1c0c"));
    }
    stamp(pot);
    chunk(24, 26, meat, RD(sin(ph * 3) * 0.8));
    chunk(43, 25, potato, RD(sin(ph * 3 + 2) * 0.8));
    chunk(34, 30, meat, RD(sin(ph * 3 + 4) * 0.8));
    chunk(48, 30, meat, RD(sin(ph * 3 + 1) * 0.8));
    chunk(20, 30, potato, RD(sin(ph * 3 + 5) * 0.8));
    for (const q of [[31, 24], [32.4, 25], [38, 27], [28, 31], [41, 31], [52, 26], [15.6, 27]]) { dot(q[0], q[1], C("68bf48"), 2); dot(q[0] + 0.6, q[1] - 0.4, C("b0e468")); }
    for (let k = 0; k < 5; k++) {
      const t = (f + k * 10) % 16, bx = [30, 39, 15.5, 52, 27][k], by = [28, 24, 28, 27, 32][k];
      if (t < 10) {
        const yy = by - (t > 5 ? 1 : 0), r = 1 + t * 0.18;
        part(() => ell(bx, yy, r, r * 0.88, soup, null, 0.2), C("6e0f1e"));
        dot(bx - r * 0.4, yy - r * 0.45, C("ffd0c0"), 2);
      } else if (t < 13) {
        for (const d of [[-3, -2], [3, -2], [0, -4]]) glint(bx + d[0], by + d[1], C("ff6a58"), 2);
      }
    }
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48, x = 22 + k * 12 + sin(t * 8 + k) * 2.5, y = 21 - t * 10;
      const len = t > 0.6 ? 2 : 4.6;
      for (let j = 0; j < len; j += 0.5) {
        glint(x + sin(j + t * 6), y - j, C("9aa6c2"), 2);
        glint(x + 0.8 + sin(j + t * 6), y - j, C("ffffff"), 1);
      }
    }
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return goulash_bowl_hi;
},
function(){
const sakan_plasterer_hi = (() => {
  // 左官職人　12fps・48コマ
  const S = 71, OX = 2, OY = 2;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, sqrt = Math.sqrt, floor = Math.floor, RD = Math.round;

  function C(h) { const n = parseInt(h.replace("#", ""), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  // 色の段階を作る（暗い順の色を steps 段に補間）
  function R(list, steps = 11) {
    const src = list.split(" ").map(h => parseInt(h, 16)), a = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, floor(f)), t = f - k;
      const m = s => RD(((src[k] >> s) & 255) * (1 - t) + ((src[k + 1] >> s) & 255) * t);
      a[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return a;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function smooth(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  const newLayer = () => ({ d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 });
  const base = newLayer(), pool = [], post = [], soft = new Uint8Array(size * size);
  let cur = base, depth = 0;

  function grow(L, a, b, c, d) { if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d; }
  // 設計座標の範囲を画素ごとに塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    grow(cur, xa, ya, xb, yb);
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, r, tex, bias = 0) {
    const flat = typeof r === "number", call = typeof r === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      const nz = sqrt(1 - d);
      if (call) return r(nx, ny, nz, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 面取りつきの多角形
  function slab(p, r, tex, bev = 1.4, tone = 0.6) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9, sum = 0;
    const edges = p.map((q, i) => {
      const n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
      sum += q[0] * n[1] - n[0] * q[1];
      const dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1;
      return { x: q[0], y: q[1], dx, dy, l2, l: sqrt(l2) };
    });
    const flat = typeof r === "number", call = typeof r === "function", sign = sum > 0 ? 1 : -1;
    area(a, b, c, e, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (flat) return r;
      if (call) return r(lx, ly, x, y);
      let v = tone + (0.5 - (lx - a) / (c - a || 1)) * 0.22 + (0.5 - (ly - b) / (e - b || 1)) * 0.24;
      if (bev > 0) {
        let best = 1e9, bn = 0;
        for (const q of edges) {
          let t = ((lx - q.x) * q.dx + (ly - q.y) * q.dy) / q.l2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = q.x + q.dx * t - lx, ey = q.y + q.dy * t - ly, d = ex * ex + ey * ey;
          if (d < best) { best = d; bn = (-0.6 * q.dy + 0.8 * q.dx) * sign / q.l; }
        }
        best = sqrt(best);
        if (best < bev) v += bn * 0.34 * (1 - best / bev * 0.6);
      }
      return pick(r, v + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, bev, tone) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, bev, tone); }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const flat = typeof r === "number", call = typeof r === "function";
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, rr = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > rr * rr) return 0;
      if (flat) return r;
      const nx = ex / rr, ny = ey / rr, nz = sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      if (call) return r(nx, ny, nz, t, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, t) : 0), x, y);
    });
  }
  function tube(p, r0, r1, r, tex, bias) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r, tex, bias);
  }
  // 画素単位の線。w は画素の太さ
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + OX) * Z, ay = (y0 + OY) * Z, bx = (x1 + OX) * Z, by = (y1 + OY) * Z;
    const n = Math.max(1, Math.ceil(Math.max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const px = floor(ax + (bx - ax) * k / n - (w - 1) / 2), py = floor(ay + (by - ay) * k / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = px + i, y = py + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { cur.d[y * size + x] = c; grow(cur, x, y, x, y); }
      }
    }
  }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  const INK = C("2a1626");
  function part(fn, edge = INK, pale = 0) {
    const to = cur, L = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = L;
    fn();
    depth--; cur = to;
    if (L.x1 < 0) return;
    const d = L.d, t = to.d;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(size - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(size - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * size + x0; x <= x1; x++, i++) {
        if (d[i]) { t[i] = d[i]; if (to === base) soft[i] = pale; }
        else if (edge && t[i] && (d[i - 1] || d[i + 1] || d[i - size] || d[i + size])) t[i] = edge;
      }
    }
    grow(to, x0, y0, x1, y1);
    for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 静止部分の焼き込み
  function bake(fn, edge = INK) {
    const to = cur, keep = depth, L = newLayer();
    depth = keep + 1; cur = L;
    fn();
    depth = keep; cur = to;
    const at = [], col = [], rim = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.d[i]) { at.push(i); col.push(L.d[i]); }
        else if (edge && (L.d[i - 1] || L.d[i + 1] || L.d[i - size] || L.d[i + size])) rim.push(i);
      }
    }
    return { at, col, rim, edge, L };
  }
  function stamp(s, dx = 0, dy = 0) {
    const mx = RD(dx * Z), my = RD(dy * Z), off = my * size + mx, t = cur.d;
    const ok = i => { const x = i % size + mx, y = floor(i / size) + my; return x > 0 && y > 0 && x < size - 1 && y < size - 1; };
    const moved = mx || my;
    for (const i of s.rim) if ((!moved || ok(i)) && t[i + off]) t[i + off] = s.edge;
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      if (moved && !ok(i)) continue;
      t[i + off] = s.col[k];
      if (cur === base) soft[i + off] = 0;
    }
    if (s.L.x1 >= 0) grow(cur, Math.max(1, s.L.x0 + mx - 1), Math.max(1, s.L.y0 + my - 1), Math.min(size - 2, s.L.x1 + mx + 1), Math.min(size - 2, s.L.y1 + my + 1));
  }
  const WHITE = C("ffffff");
  // 仕上げ後に重ねる光点（設計座標＋画素ずれ）
  function glint(x, y, c, w = 2, ox = 0, oy = 0) {
    const px = RD((x + OX) * Z) + ox, py = RD((y + OY) * Z) + oy;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(px + i, py + j, c);
  }
  function sparkle(x, y, r, c = C("ffcb3d")) {
    const mid = C("fff09a"), n = RD(r * Z);
    glint(x, y, WHITE, 2);
    for (let k = 1; k <= n; k++) {
      const col = k > n * 0.65 ? c : k > n * 0.3 ? mid : WHITE, w = k < n * 0.4 ? 2 : 1;
      glint(x, y, col, w, -k, 0); glint(x, y, col, w, k + 1, 0); glint(x, y, col, w, 0, -k); glint(x, y, col, w, 0, k + 1);
    }
    if (n > 5) for (const a of [-2, 3]) for (const b of [-2, 3]) glint(x, y, mid, 1, a, b);
  }
  const PALE = C("7f89a8");
  function flush() {
    const d = base.d;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = d[i];
        if (!c) {
          const n = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - size] ? i - size : d[i + size] ? i + size : 0;
          if (n) c = soft[n] ? PALE : INK;
        }
        out[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = post[k + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    base.d.fill(0);
    soft.fill(0);
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  }

  const skin = R("8a4838 b86a52 e89c74 ffc8a0 ffe2c4 fff0dc", 14);
  const blue = R("0c1230 1c2a6e 2a47a8 3c72d8 62a4f4 a8dcff", 14);
  const cloth = R("6c789c 9aa6c2 c9d4e6 eef4fc ffffff", 10);
  const mud = R("2a140c 4a2418 733828 9c5430 c47a44 e4a468", 14);
  const plaster = R("9a8a90 b8a6a8 d8ccc8 f0e8e0 fffaf2 ffffff", 14);
  const steel = R("32324a 6c6e86 9396aa bcc0ce e0e4ec ffffff", 12);
  const dark = R("1c1024 32223a 453049 6c5a78", 8);
  const weave = (x, y, px, py) => ((px + py * 2) % 4 === 0 ? -0.07 : 0) + (vn(x, y) - 0.5) * 0.08;
  const straw = (x, y, px, py) => (vn(x * 1.1, y * 1.1) - 0.5) * 0.3 + (h2(px, py) > 0.92 ? 0.26 : h2(px + 5, py) > 0.94 ? -0.24 : 0);
  const creamy = (x, y) => (vn(x * 0.35, y * 0.18) - 0.5) * 0.16 + (vn(x * 1.6, y * 1.6) - 0.5) * 0.05;

  const wall = bake(() => {
    part(() => {
      box(40, 5, 23, 57, mud, straw, 1.4, 0.5);
      slab([[40, 16], [45, 13.4], [50, 12], [57, 17], [63, 15], [63, 52], [55, 57], [50, 54.6], [46, 53], [40, 55]], plaster, creamy, 1, 0.72);
    });
    part(() => box(38, 4, 3.2, 59, mud, (x, y) => (vn(x * 3, y * 0.25) - 0.5) * 0.3, 1, 0.5));
  });
  const body = bake(() => {
    part(() => {
      slab([[11, 46], [20, 46], [18.4, 58], [11, 58]], blue, weave, 1.4, 0.4);
      slab([[21, 46], [30, 46], [33, 58], [26, 58]], blue, weave, 1.4, 0.26);
      line(14, 48, 13.4, 56, C("62a4f4"));
      line(25, 47, 29, 55, C("0c1230"));
    });
    for (const x of [8, 26]) part(() => { box(x, 57, 11, 5, dark, null, 1.4, 0.45); line(x + 1, 58, x + 9, 58, C("9396aa")); line(x, 61.4, x + 11, 61.4, C("140c18"), 2); });
    part(() => {
      slab([[10, 31], [15, 28], [27, 28], [31, 33], [30, 48], [10, 48]], (lx, ly, x, y) => pick(blue, 0.62 - abs((lx - 10) / 22 - 0.3) * 0.6 + weave(lx, ly, x, y), x, y));
      line(16, 29, 22, 40, C("eef4fc"), 2);
      line(26, 29, 21, 40, C("c9d4e6"), 2);
      box(10, 42, 21, 3.2, dark, null, 0.9, 0.5);
      box(21, 41.8, 3.4, 3.6, plaster, null, 0.8, 0.6);
    });
    part(() => ell(20, 20, 9.6, 9.6, skin, null, 0.06));
    part(() => {
      slab([[9, 18], [10, 11], [16, 7.6], [25, 7.6], [30, 12], [31.4, 17], [20, 14.8]], cloth, weave, 2, 0.66);
      for (let k = 12; k < 30; k += 5) for (const q of [[0, 0], [1, 1], [2, 0]]) ell(k + q[0], 11 + q[1], 0.65, 0.65, blue, null, 0.05);
      line(10, 16, 20, 13.6, C("3c72d8"), 2);
      line(20, 13.6, 30.6, 15.6, C("3c72d8"), 2);
    }, C("32324a"));
    part(() => {
      slab([[10.4, 14.6], [3, 11.6], [6.2, 17], [3, 22.4], [11.4, 19]], cloth, weave, 1, 0.56);
      for (const q of [[6, 13.6], [6, 19.6]]) ell(q[0], q[1], 0.8, 0.8, blue);
    }, C("32324a"));
    // 顔
    for (const x of [22.8, 28.4]) ell(x, 20.4, x < 25 ? 1.2 : 0.8, 1.7, dark, null, -0.3);
    dot(22.3, 19.5, WHITE, 2);
    line(21, 17.2, 24.4, 16.8, C("4a2418"), 2);
    line(27.4, 16.8, 29, 17.2, C("4a2418"), 2);
    line(27.4, 21, 27.6, 23.4, C("b86a52"), 2);
    ell(20.6, 23.8, 2, 1.3, C("ff8a90"));
    line(23.8, 26, 26.4, 26, C("8a1024"), 2);
    part(() => { ell(13.6, 21, 2, 2.6, skin, null, -0.04); ell(13.8, 21, 0.8, 1.3, skin, null, -0.3); }, C("8a4838"));
    part(() => { cap(14, 33, 17, 42, 3.5, 3, blue, weave); cap(17, 42, 27, 41, 2.7, 2.2, skin); });
    part(() => {
      box(22, 37, 15, 4, mud, (x, y) => (vn(x * 0.3, y * 3) - 0.5) * 0.3, 1, 0.66);
      ell(29, 36.2, 5.8, 3.2, plaster, creamy, 0.06);
    });
    part(() => box(27, 41, 3, 6, mud, null, 0.9, 0.34));
    part(() => ell(28, 43, 2.9, 2.5, skin), C("8a4838"));
  });

  function scene(f, ph) {
    const a = -cos(ph * 2);
    const tx = 47 + RD(sin(ph * 2) * 4 * Z) / Z, ty = 29 + RD(a * 13 * Z) / Z;
    stamp(wall);
    // 塗った直後のつや
    const sx = tx - 3;
    area(40.5, 16, 63, 52, (lx, ly, x, y) => {
      const d = abs(ly - ty);
      if (d > 11 || !cur.d[y * size + x]) return 0;
      const u = lx - sx + (ly - ty) * 0.3;
      if (abs(u) < 0.7 - d * 0.03 || abs(u - 7) < 0.4) return WHITE;
      return abs(u - 1.6) < 0.5 && (x + y) % 2 ? C("fffaf2") : 0;
    });
    stamp(body);
    const ey = (35 + ty) / 2 + 1;
    part(() => cap(27, 32, 34, ey, 3.5, 2.9, blue, null, 0.04));
    part(() => cap(34, ey, tx - 7, ty + 3, 2.5, 2.1, skin));
    part(() => cap(tx - 7, ty + 3, tx - 2, ty, 1.5, 1.5, mud));
    part(() => {
      ell(tx - 6, ty + 3, 2.9, 2.9, skin, null, 0.04);
      line(tx - 7.4, ty + 3, tx - 4.4, ty + 4.2, C("b86a52"));
    }, C("8a4838"));
    part(() => {
      slab([[tx - 2.2, ty - 8], [tx + 2.2, ty - 7], [tx + 2.2, ty + 7], [tx - 2.2, ty + 8]], steel, (x, y) => (abs((y - ty) * 0.5 + (x - tx) - 1) < 0.8 ? 0.28 : 0), 0.9, 0.6);
      line(tx - 1.2, ty - 6, tx - 1.2, ty + 5, WHITE);
    });
    if (f % 12 < 6) sparkle(tx + 8, ty - 5, f % 12 < 3 ? 2 : 3, C("62a4f4"));
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return sakan_plasterer_hi;
},
function(){
const barometer_aneroid_hi = (() => {
  // アネロイド気圧計　12fps・48コマ
  const S = 74, OX = 3, OY = 4;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, sqrt = Math.sqrt, floor = Math.floor, RD = Math.round;

  function C(h) { const n = parseInt(h.replace("#", ""), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  // 色の段階を作る（暗い順の色を steps 段に補間）
  function R(list, steps = 11) {
    const src = list.split(" ").map(h => parseInt(h, 16)), a = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, floor(f)), t = f - k;
      const m = s => RD(((src[k] >> s) & 255) * (1 - t) + ((src[k + 1] >> s) & 255) * t);
      a[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return a;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function smooth(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  const newLayer = () => ({ d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 });
  const base = newLayer(), pool = [], post = [], soft = new Uint8Array(size * size);
  let cur = base, depth = 0;

  function grow(L, a, b, c, d) { if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d; }
  // 設計座標の範囲を画素ごとに塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    grow(cur, xa, ya, xb, yb);
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, r, tex, bias = 0) {
    const flat = typeof r === "number", call = typeof r === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      const nz = sqrt(1 - d);
      if (call) return r(nx, ny, nz, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 面取りつきの多角形
  function slab(p, r, tex, bev = 1.4, tone = 0.6) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9, sum = 0;
    const edges = p.map((q, i) => {
      const n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
      sum += q[0] * n[1] - n[0] * q[1];
      const dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1;
      return { x: q[0], y: q[1], dx, dy, l2, l: sqrt(l2) };
    });
    const flat = typeof r === "number", call = typeof r === "function", sign = sum > 0 ? 1 : -1;
    area(a, b, c, e, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (flat) return r;
      if (call) return r(lx, ly, x, y);
      let v = tone + (0.5 - (lx - a) / (c - a || 1)) * 0.22 + (0.5 - (ly - b) / (e - b || 1)) * 0.24;
      if (bev > 0) {
        let best = 1e9, bn = 0;
        for (const q of edges) {
          let t = ((lx - q.x) * q.dx + (ly - q.y) * q.dy) / q.l2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = q.x + q.dx * t - lx, ey = q.y + q.dy * t - ly, d = ex * ex + ey * ey;
          if (d < best) { best = d; bn = (-0.6 * q.dy + 0.8 * q.dx) * sign / q.l; }
        }
        best = sqrt(best);
        if (best < bev) v += bn * 0.34 * (1 - best / bev * 0.6);
      }
      return pick(r, v + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, bev, tone) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, bev, tone); }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const flat = typeof r === "number", call = typeof r === "function";
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, rr = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > rr * rr) return 0;
      if (flat) return r;
      const nx = ex / rr, ny = ey / rr, nz = sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      if (call) return r(nx, ny, nz, t, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, t) : 0), x, y);
    });
  }
  function tube(p, r0, r1, r, tex, bias) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r, tex, bias);
  }
  // 画素単位の線。w は画素の太さ
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + OX) * Z, ay = (y0 + OY) * Z, bx = (x1 + OX) * Z, by = (y1 + OY) * Z;
    const n = Math.max(1, Math.ceil(Math.max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const px = floor(ax + (bx - ax) * k / n - (w - 1) / 2), py = floor(ay + (by - ay) * k / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = px + i, y = py + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { cur.d[y * size + x] = c; grow(cur, x, y, x, y); }
      }
    }
  }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  const INK = C("2a1626");
  function part(fn, edge = INK, pale = 0) {
    const to = cur, L = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = L;
    fn();
    depth--; cur = to;
    if (L.x1 < 0) return;
    const d = L.d, t = to.d;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(size - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(size - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * size + x0; x <= x1; x++, i++) {
        if (d[i]) { t[i] = d[i]; if (to === base) soft[i] = pale; }
        else if (edge && t[i] && (d[i - 1] || d[i + 1] || d[i - size] || d[i + size])) t[i] = edge;
      }
    }
    grow(to, x0, y0, x1, y1);
    for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 静止部分の焼き込み
  function bake(fn, edge = INK) {
    const to = cur, keep = depth, L = newLayer();
    depth = keep + 1; cur = L;
    fn();
    depth = keep; cur = to;
    const at = [], col = [], rim = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.d[i]) { at.push(i); col.push(L.d[i]); }
        else if (edge && (L.d[i - 1] || L.d[i + 1] || L.d[i - size] || L.d[i + size])) rim.push(i);
      }
    }
    return { at, col, rim, edge, L };
  }
  function stamp(s, dx = 0, dy = 0) {
    const mx = RD(dx * Z), my = RD(dy * Z), off = my * size + mx, t = cur.d;
    const ok = i => { const x = i % size + mx, y = floor(i / size) + my; return x > 0 && y > 0 && x < size - 1 && y < size - 1; };
    const moved = mx || my;
    for (const i of s.rim) if ((!moved || ok(i)) && t[i + off]) t[i + off] = s.edge;
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      if (moved && !ok(i)) continue;
      t[i + off] = s.col[k];
      if (cur === base) soft[i + off] = 0;
    }
    if (s.L.x1 >= 0) grow(cur, Math.max(1, s.L.x0 + mx - 1), Math.max(1, s.L.y0 + my - 1), Math.min(size - 2, s.L.x1 + mx + 1), Math.min(size - 2, s.L.y1 + my + 1));
  }
  const WHITE = C("ffffff");
  // 仕上げ後に重ねる光点（設計座標＋画素ずれ）
  function glint(x, y, c, w = 2, ox = 0, oy = 0) {
    const px = RD((x + OX) * Z) + ox, py = RD((y + OY) * Z) + oy;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(px + i, py + j, c);
  }
  function sparkle(x, y, r, c = C("ffcb3d")) {
    const mid = C("fff09a"), n = RD(r * Z);
    glint(x, y, WHITE, 2);
    for (let k = 1; k <= n; k++) {
      const col = k > n * 0.65 ? c : k > n * 0.3 ? mid : WHITE, w = k < n * 0.4 ? 2 : 1;
      glint(x, y, col, w, -k, 0); glint(x, y, col, w, k + 1, 0); glint(x, y, col, w, 0, -k); glint(x, y, col, w, 0, k + 1);
    }
    if (n > 5) for (const a of [-2, 3]) for (const b of [-2, 3]) glint(x, y, mid, 1, a, b);
  }
  const PALE = C("7f89a8");
  function flush() {
    const d = base.d;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = d[i];
        if (!c) {
          const n = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - size] ? i - size : d[i + size] ? i + size : 0;
          if (n) c = soft[n] ? PALE : INK;
        }
        out[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = post[k + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    base.d.fill(0);
    soft.fill(0);
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  }

  const brass = R("3a1e06 6a3c0c a86c14 e0a024 ffcb3d fff09a fffbd6", 18);
  const face = R("9a8a90 c8bcb8 e4dcd4 f6f0e8 fffcf6", 12);
  const cloudR = R("4a4a62 6c6e86 9396aa bcc0ce e0e4ec ffffff", 14);
  const sunR = R("a8461a dc6c1e ff9a2e ffc860 fff09a fffbd6", 14);
  const blue = R("121c50 2a47a8 3c72d8 62a4f4 a8dcff", 8);

  const dial = bake(() => {
    part(() => box(30.6, 12, 6.8, 5, brass, null, 1.2, 0.5));
    part(() => {
      const ringAt = (bias) => (nx, ny, nz, lx, ly, x, y) => pick(brass, bias - (nx + ny) * 0.3 + (sin(Math.atan2(ny, nx) * 2 - 0.9) > 0.8 ? 0.16 : 0), x, y);
      ell(34, 39, 24.2, 24.2, ringAt(0.52));
      ell(34, 39, 21.6, 21.6, ringAt(0.76));
      ell(34, 39, 20, 20, C("6a3c0c"));
      ell(34, 39, 19.2, 19.2, (nx, ny, nz, lx, ly, x, y) => pick(brass, 0.5 + (nx + ny) * 0.28, x, y));
    }, C("3a1e06"));
    part(() => ell(34, 39, 17.6, 17.6, (nx, ny, nz, lx, ly, x, y) => {
      let v = 0.86 - (nx + ny) * 0.14 + (h2(x, y) > 0.94 ? -0.08 : 0);
      if (nx * nx + ny * ny > 0.86 && nx + ny < 0) v -= 0.28;
      return pick(face, v, x, y);
    }), C("6a3c0c"));
    for (let k = 0; k <= 36; k++) {
      const a = Math.PI * 0.75 + k / 36 * Math.PI * 1.5, len = k % 6 === 0 ? 4 : k % 2 ? 1.4 : 2.4;
      line(34 + cos(a) * 15.6, 39 + sin(a) * 15.6, 34 + cos(a) * (15.6 - len), 39 + sin(a) * (15.6 - len), C(k < 12 ? "2a47a8" : k > 24 ? "c01f30" : "453049"), k % 6 === 0 ? 2 : 1);
    }
    for (let k = 0; k <= 40; k++) {
      const a = Math.PI * 0.75 + k / 40 * Math.PI * 1.5;
      dot(34 + cos(a) * 16.4, 39 + sin(a) * 16.4, C("9a8a90"));
    }
    part(() => { ell(28, 47, 2.4, 2.4, sunR, null, 0.1); }, C("a8461a"));
    part(() => { ell(39, 47.4, 2.2, 1.8, cloudR, null, 0.04); ell(41.8, 47.8, 2, 1.6, cloudR, null, -0.06); }, C("4a4a62"));
    for (const x of [38.4, 40.4, 42.4]) line(x, 49.8, x - 0.6, 51.4, C("3c72d8"));
  });

  function scene(f, ph) {
    const sunUp = RD(sin(ph) * 4 * Z) / Z, rainUp = -sunUp;
    const sx = 14, sy = 17 - sunUp;
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + ph / 8;
      part(() => slab([[sx + cos(a - 0.2) * 9, sy + sin(a - 0.2) * 9], [sx + cos(a) * 13, sy + sin(a) * 13], [sx + cos(a + 0.2) * 9, sy + sin(a + 0.2) * 9]], sunR, null, 0.6, 0.62), C("a8461a"));
    }
    part(() => ell(sx, sy, 8.1, 8.1, sunR, (x, y) => (vn((x - sx) * 0.8, (y - sy) * 0.8) - 0.5) * 0.14, 0.06), C("a8461a"));
    for (const d of [-2.8, 2.4]) ell(sx + d, sy - 0.6, 0.8, 1.2, C("6a3c0c"));
    line(sx - 1.6, sy + 2.4, sx + 1.4, sy + 2.4, C("a8461a"), 2);
    for (const d of [-5, 4.6]) ell(sx + d, sy + 1.6, 1.3, 0.8, C("ff8a70"));
    const cx = 52, cy = 16 - rainUp;
    part(() => {
      const puff = (x, y, rx, ry) => ell(x, y, rx, ry, cloudR, (a, b) => (vn(a * 0.6, b * 0.6) - 0.5) * 0.18);
      puff(cx - 6, cy + 2, 6, 5);
      puff(cx + 6, cy + 2, 6, 5);
      box(cx - 8, cy + 2, 17, 5, cloudR, null, 1.4, 0.42);
      puff(cx, cy - 2, 8.1, 7.1);
    });
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 4) % 12, x = cx - 1 + k * 4, y = cy + 9 + t * 0.6;
      line(x, y, x - 0.5, y + 1.8, C("3c72d8"), 2);
      dot(x - 0.6, y + 2, C("a8dcff"), 2);
    }
    stamp(dial);
    const n1 = -Math.PI / 2 + sin(ph) * 0.7 + sin(ph * 6) * 0.08;
    const n2 = -Math.PI / 2 - 0.9 + sin(ph * 2) * 0.12;
    cap(34, 39, 34 + cos(n2) * 9.6, 39 + sin(n2) * 9.6, 0.8, 0.45, brass, null, -0.05);
    part(() => {
      cap(34, 39, 34 + cos(n1) * 13.8, 39 + sin(n1) * 13.8, 1.4, 0.45, R("4a0614 8a1024 c01f30 ec3d3c ff8a70", 8));
      cap(34, 39, 34 - cos(n1) * 5, 39 - sin(n1) * 5, 1.2, 1.4, R("140c18 453049 6c5a78", 6));
    }, C("2a1626"));
    part(() => { ell(34, 39, 3.1, 3.1, brass, null, 0.04); ell(34, 39, 1.1, 1.1, brass, null, -0.3); }, C("6a3c0c"));
    line(21.6, 33.6, 26, 27, WHITE, 2);
    line(23, 36.4, 23.8, 34.4, WHITE, 2);
    if (f % 24 < 8) sparkle(18, 28, f % 24 < 4 ? 2 : 3);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return barometer_aneroid_hi;
},
function(){
const finger_splint_hi = (() => {
  // 指の添え木　12fps・48コマ
  const S = 70, OX = 1, OY = 1;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, sqrt = Math.sqrt, floor = Math.floor, RD = Math.round;

  function C(h) { const n = parseInt(h.replace("#", ""), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  // 色の段階を作る（暗い順の色を steps 段に補間）
  function R(list, steps = 11) {
    const src = list.split(" ").map(h => parseInt(h, 16)), a = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, floor(f)), t = f - k;
      const m = s => RD(((src[k] >> s) & 255) * (1 - t) + ((src[k + 1] >> s) & 255) * t);
      a[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return a;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function smooth(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  const newLayer = () => ({ d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 });
  const base = newLayer(), pool = [], post = [], soft = new Uint8Array(size * size);
  let cur = base, depth = 0;

  function grow(L, a, b, c, d) { if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d; }
  // 設計座標の範囲を画素ごとに塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    grow(cur, xa, ya, xb, yb);
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, r, tex, bias = 0) {
    const flat = typeof r === "number", call = typeof r === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      const nz = sqrt(1 - d);
      if (call) return r(nx, ny, nz, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 面取りつきの多角形
  function slab(p, r, tex, bev = 1.4, tone = 0.6) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9, sum = 0;
    const edges = p.map((q, i) => {
      const n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
      sum += q[0] * n[1] - n[0] * q[1];
      const dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1;
      return { x: q[0], y: q[1], dx, dy, l2, l: sqrt(l2) };
    });
    const flat = typeof r === "number", call = typeof r === "function", sign = sum > 0 ? 1 : -1;
    area(a, b, c, e, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (flat) return r;
      if (call) return r(lx, ly, x, y);
      let v = tone + (0.5 - (lx - a) / (c - a || 1)) * 0.22 + (0.5 - (ly - b) / (e - b || 1)) * 0.24;
      if (bev > 0) {
        let best = 1e9, bn = 0;
        for (const q of edges) {
          let t = ((lx - q.x) * q.dx + (ly - q.y) * q.dy) / q.l2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = q.x + q.dx * t - lx, ey = q.y + q.dy * t - ly, d = ex * ex + ey * ey;
          if (d < best) { best = d; bn = (-0.6 * q.dy + 0.8 * q.dx) * sign / q.l; }
        }
        best = sqrt(best);
        if (best < bev) v += bn * 0.34 * (1 - best / bev * 0.6);
      }
      return pick(r, v + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, bev, tone) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, bev, tone); }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const flat = typeof r === "number", call = typeof r === "function";
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, rr = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > rr * rr) return 0;
      if (flat) return r;
      const nx = ex / rr, ny = ey / rr, nz = sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      if (call) return r(nx, ny, nz, t, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, t) : 0), x, y);
    });
  }
  function tube(p, r0, r1, r, tex, bias) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r, tex, bias);
  }
  // 画素単位の線。w は画素の太さ
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + OX) * Z, ay = (y0 + OY) * Z, bx = (x1 + OX) * Z, by = (y1 + OY) * Z;
    const n = Math.max(1, Math.ceil(Math.max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const px = floor(ax + (bx - ax) * k / n - (w - 1) / 2), py = floor(ay + (by - ay) * k / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = px + i, y = py + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { cur.d[y * size + x] = c; grow(cur, x, y, x, y); }
      }
    }
  }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  const INK = C("2a1626");
  function part(fn, edge = INK, pale = 0) {
    const to = cur, L = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = L;
    fn();
    depth--; cur = to;
    if (L.x1 < 0) return;
    const d = L.d, t = to.d;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(size - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(size - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * size + x0; x <= x1; x++, i++) {
        if (d[i]) { t[i] = d[i]; if (to === base) soft[i] = pale; }
        else if (edge && t[i] && (d[i - 1] || d[i + 1] || d[i - size] || d[i + size])) t[i] = edge;
      }
    }
    grow(to, x0, y0, x1, y1);
    for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 静止部分の焼き込み
  function bake(fn, edge = INK) {
    const to = cur, keep = depth, L = newLayer();
    depth = keep + 1; cur = L;
    fn();
    depth = keep; cur = to;
    const at = [], col = [], rim = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.d[i]) { at.push(i); col.push(L.d[i]); }
        else if (edge && (L.d[i - 1] || L.d[i + 1] || L.d[i - size] || L.d[i + size])) rim.push(i);
      }
    }
    return { at, col, rim, edge, L };
  }
  function stamp(s, dx = 0, dy = 0) {
    const mx = RD(dx * Z), my = RD(dy * Z), off = my * size + mx, t = cur.d;
    const ok = i => { const x = i % size + mx, y = floor(i / size) + my; return x > 0 && y > 0 && x < size - 1 && y < size - 1; };
    const moved = mx || my;
    for (const i of s.rim) if ((!moved || ok(i)) && t[i + off]) t[i + off] = s.edge;
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      if (moved && !ok(i)) continue;
      t[i + off] = s.col[k];
      if (cur === base) soft[i + off] = 0;
    }
    if (s.L.x1 >= 0) grow(cur, Math.max(1, s.L.x0 + mx - 1), Math.max(1, s.L.y0 + my - 1), Math.min(size - 2, s.L.x1 + mx + 1), Math.min(size - 2, s.L.y1 + my + 1));
  }
  const WHITE = C("ffffff");
  // 仕上げ後に重ねる光点（設計座標＋画素ずれ）
  function glint(x, y, c, w = 2, ox = 0, oy = 0) {
    const px = RD((x + OX) * Z) + ox, py = RD((y + OY) * Z) + oy;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(px + i, py + j, c);
  }
  function sparkle(x, y, r, c = C("ffcb3d")) {
    const mid = C("fff09a"), n = RD(r * Z);
    glint(x, y, WHITE, 2);
    for (let k = 1; k <= n; k++) {
      const col = k > n * 0.65 ? c : k > n * 0.3 ? mid : WHITE, w = k < n * 0.4 ? 2 : 1;
      glint(x, y, col, w, -k, 0); glint(x, y, col, w, k + 1, 0); glint(x, y, col, w, 0, -k); glint(x, y, col, w, 0, k + 1);
    }
    if (n > 5) for (const a of [-2, 3]) for (const b of [-2, 3]) glint(x, y, mid, 1, a, b);
  }
  const PALE = C("7f89a8");
  function flush() {
    const d = base.d;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = d[i];
        if (!c) {
          const n = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - size] ? i - size : d[i + size] ? i + size : 0;
          if (n) c = soft[n] ? PALE : INK;
        }
        out[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = post[k + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    base.d.fill(0);
    soft.fill(0);
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  }

  const skin = R("8a4838 b86a52 e89c74 ffc8a0 ffe2c4 fff0dc", 16);
  const blue = R("0c1230 1c2a6e 2a47a8 3c72d8 62a4f4 a8dcff", 14);
  const silver = R("32324a 4a4a62 6c6e86 9396aa bcc0ce e0e4ec ffffff", 14);
  const tapeR = R("9a8a90 b8a6a8 d8ccc8 f0e8e0 fffaf2 ffffff", 12);
  const nail = R("c4487c ee6e98 ff9cb8 ffd0dc fff0f4", 8);
  const gold = R("6a3c0c a86c14 e0a024 ffcb3d fff09a fffbd6", 10);
  const pore = (x, y, px, py) => (vn(x * 1.1, y * 1.1) - 0.5) * 0.08 + (h2(px, py) > 0.96 ? -0.07 : 0);
  const foam = (x, y, px, py) => (h2(px, py) > 0.86 ? -0.16 : h2(px + 4, py) > 0.9 ? 0.12 : 0);
  const gauze = (x, y, px, py) => ((px + py) % 4 === 0 ? -0.1 : (px - py + 160) % 4 === 0 ? -0.06 : 0);

  const hand = bake(() => {
    part(() => {
      box(17, 55, 32, 8, blue, (x, y, px, py) => (floor(x * 0.9) % 2 ? -0.07 : 0.03) + foam(x, y, px, py) * 0.3, 1.4, 0.56);
      line(17, 57.6, 49, 57.6, C("a8dcff"));
    });
    part(() => {
      slab([[17, 36], [25, 33], [47, 36], [50, 45], [46, 56], [20, 56], [15, 46]], skin, pore, 3.4, 0.66);
      line(20, 40, 20.4, 46, C("ffe2c4"), 2);
      line(24, 52, 40, 53, C("e89c74"));
    });
    for (const q of [[35, 36, 9], [42, 39, 8], [48, 43, 6]]) part(() => {
      cap(q[0], q[1], q[0] + 1, q[1] + q[2], 4.5, 4.3, skin, pore, -0.02);
      line(q[0] - 2.2, q[1] + 4, q[0] + 3, q[1] + 3.6, C("b86a52"));
      line(q[0] - 1.4, q[1] + 5.2, q[0] + 2, q[1] + 5, C("e89c74"));
      ell(q[0] + 1.2, q[1] + q[2] + 1.6, 2, 1.7, nail);
    }, C("8a4838"));
    part(() => { cap(17, 50, 29, 45, 4.6, 3.7, skin, pore, 0.02); cap(29, 45, 36, 46, 3.7, 3.1, skin, pore); line(28, 42.4, 29.6, 47.6, C("b86a52")); }, C("8a4838"));
    ell(36, 45.6, 2.3, 1.9, nail);
    dot(35.2, 44.8, WHITE, 2);
    line(21, 46, 27, 43, C("fff0dc"), 2);
    part(() => {
      cap(16, 10, 18, 41, 4.7, 4.7, blue, foam, -0.04);
      for (let k = 14; k < 40; k += 5) { line(16.6, k, 19.4, k - 0.2, C("1c2a6e"), 2); line(16.6, k + 1, 19.4, k + 0.8, C("62a4f4")); }
    });
    part(() => {
      cap(13.5, 7, 16, 43, 2.3, 2.3, silver, (x, y) => (vn(x * 5, y * 0.2) - 0.5) * 0.24);
      line(12.7, 8, 15.1, 41, WHITE);
      for (const y of [12, 38]) ell(13.5 + (y - 7) * 0.069, y, 0.8, 0.8, silver, null, -0.3);
    });
    part(() => cap(27, 40, 24.5, 13, 6.5, 5.5, skin, pore, 0.04), C("8a4838"));
    part(() => ell(24, 12.6, 2.7, 3.5, nail, null, 0.16), C("b86a52"));
    line(23, 10.8, 23, 13, WHITE, 2);
    for (const q of [[30, 0], [31.2, 1]]) line(21 + q[1], q[0], 27 - q[1], q[0] - 0.3, C(q[1] ? "e89c74" : "b86a52"));
  });

  function tape(y, len) {
    part(() => {
      const x0 = 13 + (y - 10) * 0.075;
      slab([[x0 - 1, y + 2], [x0 - 1 + len, y - 1], [x0 - 1 + len, y + 4], [x0 - 1, y + 7]], tapeR, gauze, 1, 0.76);
      for (let k = 2; k < len - 1; k += 3) dot(x0 - 1 + k, y + 3 - k * 0.19, C("b8a6a8"), 2);
    }, C("6c6e86"));
  }

  function scene(f, ph) {
    stamp(hand);
    const w = f < 8 ? 0 : f < 24 ? (f - 8) / 16 : 1;
    const len = f >= 42 ? 0 : RD(w * 19);
    tape(18, 19);
    tape(33, 20);
    if (len > 1) tape(25, len);
    const rx = f >= 42 ? 48 + (48 - f) : f < 8 ? 48 : f < 24 ? 13 + len + 7 : f < 30 ? 39 + (f - 24) * 1.5 : 48;
    const ry = f >= 8 && f < 24 ? 25 : f >= 24 && f < 30 ? 25 - (f - 24) : 19;
    if (f < 8 || f >= 30) part(() => slab([[rx - 6, ry + 1], [rx - 2, ry + 5], [rx - 9, ry + 12], [rx - 12, ry + 9]], tapeR, gauze, 0.8, 0.7), C("6c6e86"));
    part(() => {
      ell(rx, ry, 7.1, 7.1, tapeR, gauze, -0.02);
      for (const r of [5.8, 4.6]) for (let k = 0; k < 60; k++) dot(rx + cos(k / 60 * TAU) * r, ry + sin(k / 60 * TAU) * r, C("b8a6a8"));
    }, C("6c6e86"));
    part(() => ell(rx, ry, 3.4, 3.4, R("4a2418 733828 9c5430 c47a44 e4a468", 8)), C("4a2418"));
    ell(rx, ry, 1.4, 1.4, C("2a1626"));
    if (f >= 24) {
      const g = f % 12, r = 9 + g * 0.7;
      for (let k = 0; k < 16; k++) {
        const a = k / 16 * TAU + ph;
        if (g < 9) glint(21 + cos(a) * r, 26 + sin(a) * r * 1.6, C(k % 2 ? "ffcb3d" : "fff09a"), g < 6 ? 2 : 1);
      }
    }
    sparkle(38, 11, [1, 1, 2, 2, 3, 3, 4, 4, 3, 2, 2, 1][f % 12]);
    sparkle(8, 34, [3, 3, 2, 2, 1, 1, 1, 1, 2, 2, 3, 3][f % 12]);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return finger_splint_hi;
},
function(){
const drill_curls_hi = (() => {
  // 縦ロールの髪　12fps・48コマ
  const S = 73, OX = 2, OY = 0;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, sqrt = Math.sqrt, floor = Math.floor, RD = Math.round;

  function C(h) { const n = parseInt(h.replace("#", ""), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  // 色の段階を作る（暗い順の色を steps 段に補間）
  function R(list, steps = 11) {
    const src = list.split(" ").map(h => parseInt(h, 16)), a = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, floor(f)), t = f - k;
      const m = s => RD(((src[k] >> s) & 255) * (1 - t) + ((src[k + 1] >> s) & 255) * t);
      a[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return a;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22; return v < 0 ? 0 : v > 1 ? 1 : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function smooth(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  const newLayer = () => ({ d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 });
  const base = newLayer(), pool = [], post = [], soft = new Uint8Array(size * size);
  let cur = base, depth = 0;

  function grow(L, a, b, c, d) { if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d; }
  // 設計座標の範囲を画素ごとに塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    grow(cur, xa, ya, xb, yb);
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, r, tex, bias = 0) {
    const flat = typeof r === "number", call = typeof r === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      const nz = sqrt(1 - d);
      if (call) return r(nx, ny, nz, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 面取りつきの多角形
  function slab(p, r, tex, bev = 1.4, tone = 0.6) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9, sum = 0;
    const edges = p.map((q, i) => {
      const n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
      sum += q[0] * n[1] - n[0] * q[1];
      const dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1;
      return { x: q[0], y: q[1], dx, dy, l2, l: sqrt(l2) };
    });
    const flat = typeof r === "number", call = typeof r === "function", sign = sum > 0 ? 1 : -1;
    area(a, b, c, e, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (flat) return r;
      if (call) return r(lx, ly, x, y);
      let v = tone + (0.5 - (lx - a) / (c - a || 1)) * 0.22 + (0.5 - (ly - b) / (e - b || 1)) * 0.24;
      if (bev > 0) {
        let best = 1e9, bn = 0;
        for (const q of edges) {
          let t = ((lx - q.x) * q.dx + (ly - q.y) * q.dy) / q.l2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = q.x + q.dx * t - lx, ey = q.y + q.dy * t - ly, d = ex * ex + ey * ey;
          if (d < best) { best = d; bn = (-0.6 * q.dy + 0.8 * q.dx) * sign / q.l; }
        }
        best = sqrt(best);
        if (best < bev) v += bn * 0.34 * (1 - best / bev * 0.6);
      }
      return pick(r, v + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, bev, tone) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, bev, tone); }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const flat = typeof r === "number", call = typeof r === "function";
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, rr = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > rr * rr) return 0;
      if (flat) return r;
      const nx = ex / rr, ny = ey / rr, nz = sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      if (call) return r(nx, ny, nz, t, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, t) : 0), x, y);
    });
  }
  function tube(p, r0, r1, r, tex, bias) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r, tex, bias);
  }
  // 画素単位の線。w は画素の太さ
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + OX) * Z, ay = (y0 + OY) * Z, bx = (x1 + OX) * Z, by = (y1 + OY) * Z;
    const n = Math.max(1, Math.ceil(Math.max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const px = floor(ax + (bx - ax) * k / n - (w - 1) / 2), py = floor(ay + (by - ay) * k / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = px + i, y = py + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { cur.d[y * size + x] = c; grow(cur, x, y, x, y); }
      }
    }
  }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  const INK = C("2a1626");
  function part(fn, edge = INK, pale = 0) {
    const to = cur, L = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = L;
    fn();
    depth--; cur = to;
    if (L.x1 < 0) return;
    const d = L.d, t = to.d;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(size - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(size - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * size + x0; x <= x1; x++, i++) {
        if (d[i]) { t[i] = d[i]; if (to === base) soft[i] = pale; }
        else if (edge && t[i] && (d[i - 1] || d[i + 1] || d[i - size] || d[i + size])) t[i] = edge;
      }
    }
    grow(to, x0, y0, x1, y1);
    for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 静止部分の焼き込み
  function bake(fn, edge = INK) {
    const to = cur, keep = depth, L = newLayer();
    depth = keep + 1; cur = L;
    fn();
    depth = keep; cur = to;
    const at = [], col = [], rim = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.d[i]) { at.push(i); col.push(L.d[i]); }
        else if (edge && (L.d[i - 1] || L.d[i + 1] || L.d[i - size] || L.d[i + size])) rim.push(i);
      }
    }
    return { at, col, rim, edge, L };
  }
  function stamp(s, dx = 0, dy = 0) {
    const mx = RD(dx * Z), my = RD(dy * Z), off = my * size + mx, t = cur.d;
    const ok = i => { const x = i % size + mx, y = floor(i / size) + my; return x > 0 && y > 0 && x < size - 1 && y < size - 1; };
    const moved = mx || my;
    for (const i of s.rim) if ((!moved || ok(i)) && t[i + off]) t[i + off] = s.edge;
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      if (moved && !ok(i)) continue;
      t[i + off] = s.col[k];
      if (cur === base) soft[i + off] = 0;
    }
    if (s.L.x1 >= 0) grow(cur, Math.max(1, s.L.x0 + mx - 1), Math.max(1, s.L.y0 + my - 1), Math.min(size - 2, s.L.x1 + mx + 1), Math.min(size - 2, s.L.y1 + my + 1));
  }
  const WHITE = C("ffffff");
  // 仕上げ後に重ねる光点（設計座標＋画素ずれ）
  function glint(x, y, c, w = 2, ox = 0, oy = 0) {
    const px = RD((x + OX) * Z) + ox, py = RD((y + OY) * Z) + oy;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(px + i, py + j, c);
  }
  function sparkle(x, y, r, c = C("ffcb3d")) {
    const mid = C("fff09a"), n = RD(r * Z);
    glint(x, y, WHITE, 2);
    for (let k = 1; k <= n; k++) {
      const col = k > n * 0.65 ? c : k > n * 0.3 ? mid : WHITE, w = k < n * 0.4 ? 2 : 1;
      glint(x, y, col, w, -k, 0); glint(x, y, col, w, k + 1, 0); glint(x, y, col, w, 0, -k); glint(x, y, col, w, 0, k + 1);
    }
    if (n > 5) for (const a of [-2, 3]) for (const b of [-2, 3]) glint(x, y, mid, 1, a, b);
  }
  const PALE = C("7f89a8");
  function flush() {
    const d = base.d;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = d[i];
        if (!c) {
          const n = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - size] ? i - size : d[i + size] ? i + size : 0;
          if (n) c = soft[n] ? PALE : INK;
        }
        out[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = post[k + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    base.d.fill(0);
    soft.fill(0);
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  }

  const hair = R("5a2a08 8a5412 b87818 e0a024 ffcb3d ffe468 fff09a fffbd6", 18);
  const skin = R("b86a52 e89c74 ffc8a0 ffe2c4 fff0dc", 12);
  const blue = R("0c1230 1c2a6e 2a47a8 3c72d8 62a4f4 a8dcff", 14);
  const lace = R("9aa6c2 c9d4e6 eef4fc ffffff", 8);
  const strand = (cx, cy) => (x, y) => (vn(Math.atan2(y - cy, x - cx) * 14, Math.hypot(x - cx, y - cy) * 0.12) - 0.5) * 0.34;

  const hairBack = bake(() => {
    part(() => ell(34, 23, 18.2, 18.2, hair, strand(34, 6), -0.08));
  });
  const bust = bake(() => {
    part(() => box(28.4, 39, 11.4, 9, skin, null, 1.6, 0.42));
    part(() => {
      slab([[23, 55], [26, 48], [34, 45], [42, 48], [45, 55]], blue, (x, y) => (abs((x - 34) % 4) < 0.5 ? -0.1 : 0), 1.6, 0.56);
      slab([[29, 47], [34, 53], [39, 47]], lace, null, 0.8, 0.78);
      ell(34, 53.4, 1.3, 1.3, hair, null, 0.1);
      for (let k = -4; k <= 4; k += 2) dot(34 + k, 47 + (4 - abs(k)) * 1.5 + 0.4, C("9aa6c2"), 2);
    });
    part(() => ell(34, 29, 12.6, 13.1, skin, null, 0.14), C("b86a52"));
    for (const x of [24.6, 40.4]) ell(x + 1, 36, 2.4, 1.4, (nx, ny, nz, lx, ly, px, py) => ((px + py) % 2 ? C("ff8a90") : C("ffa8a8")));
    line(32, 37.4, 34, 38.4, C("a3162a"), 2);
    line(34, 38.4, 36, 37.4, C("a3162a"), 2);
    dot(34, 39.6, C("ec3d3c"), 2);
    dot(34.6, 33.6, C("e89c74"), 2);
    line(26.6, 26.6, 30.6, 26, C("a86c14"), 2);
    line(37.4, 26, 41.4, 26.6, C("a86c14"), 2);
  });
  const bangs = bake(() => {
    part(() => {
      slab([[18, 27], [19, 14], [26, 8], [34, 6], [43, 8], [49, 14], [50, 27], [46, 23], [43, 16], [40, 24], [36, 18], [33, 25], [29, 18], [25, 24], [22, 20]], hair, strand(34, 4), 2.4, 0.62);
      for (const q of [[34, 8, 25, 22], [34, 8, 33, 22], [34, 8, 40, 21], [34, 8, 46, 20], [27, 10, 20, 24]]) line(q[0], q[1] + 1, q[2], q[3], C("b87818"));
      for (const q of [[22, 15, 27, 10], [28, 10, 36, 9], [38, 10, 44, 13]]) line(q[0], q[1], q[2], q[3], C("fffbd6"), 2);
    });
    dot(31, 9, WHITE, 3);
  });

  function drill(x, d, step, ph) {
    for (let k = 4; k >= 0; k--) {
      const sway = sin(ph * 2 - k * 0.7) * k * 0.35;
      const y = 25 + k * step, w = 9.6 - k * 1.25, h = 4.9 - k * 0.25;
      part(() => ell(x + sway, y, w, h, (nx, ny, nz, lx, ly, px, py) => {
        const s = (ly - y) - (lx - x - sway) * 0.4 * d, t = nx * 0.5 + 0.5;
        let v = 0.58 - abs(t - 0.34) * 0.5 - s * 0.07 + (vn(nx * 9 + ny * 3 * d, ly * 0.4 + k) - 0.5) * 0.3;
        if (s < -1.4 && s > -2.8 && t > 0.14 && t < 0.6) v += 0.34;
        if (s > 2) v -= 0.16;
        return pick(hair, v, px, py);
      }), C("7a4a0c"));
    }
    const sway = sin(ph * 2 - 3.5) * 1.6, ty = 25 + 4 * step + 3;
    part(() => slab([[x - 4.2 + sway, ty], [x + 4.2 + sway, ty], [x + sway + 3.4 * d, ty + 6.4], [x + sway, ty + 3]], hair, null, 0.8, 0.5), C("7a4a0c"));
  }

  function ribbon(x, y, d) {
    part(() => {
      slab([[x, y], [x - 8, y - 6], [x - 10, y - 1], [x - 9, y + 2], [x - 6, y + 5]], blue, null, 1.6, 0.66);
      slab([[x, y], [x + 8, y - 6], [x + 10, y - 1], [x + 9, y + 2], [x + 6, y + 5]], blue, null, 1.6, 0.46);
      slab([[x - 1, y + 1], [x - 4.4, y + 9.4], [x - 2, y + 7.6], [x, y + 7]], blue, null, 0.7, 0.4);
      slab([[x + 1, y + 1], [x + 4.4, y + 9.4], [x + 2, y + 7.6], [x, y + 7]], blue, null, 0.7, 0.32);
      line(x - 7.4, y - 3.6, x - 2.6, y - 1, C("a8dcff"), 2);
      line(x + 7.4, y - 3.6, x + 2.6, y - 1, C("3c72d8"), 2);
      line(x - 6, y + 2, x - 2.6, y + 0.8, C("1c2a6e"));
      line(x + 6, y + 2, x + 2.6, y + 0.8, C("0c1230"));
    });
    part(() => ell(x, y + 1, 2.9, 2.9, blue, null, 0.12), C("0c1230"));
  }

  function scene(f, ph) {
    const step = 7.2 + sin(ph * 2) * 0.9, hop = f % 24 < 12 ? 0 : 1;
    stamp(hairBack, 0, hop);
    stamp(bust, 0, hop);
    for (const ex of [28.6, 39.4]) {
      if (f % 48 >= 30 && f % 48 < 33) {
        line(ex - 2, 31 + hop, ex, 32 + hop, C("3a1a14"), 2);
        line(ex, 32 + hop, ex + 2, 31 + hop, C("3a1a14"), 2);
      } else {
        part(() => ell(ex, 31 + hop, 2.3, 3.3, R("0c1230 1c2a6e 3c72d8 8cc4fa", 8), null, -0.05), C("2a1626"));
        ell(ex, 32.4 + hop, 1.3, 1.3, C("62a4f4"));
        ell(ex - 0.7, 29.6 + hop, 0.9, 1.1, WHITE);
        dot(ex + 1, 33 + hop, WHITE);
        line(ex - 2.6, 27.8 + hop, ex + 2.4, 27.6 + hop, C("3a1a14"), 2);
      }
    }
    stamp(bangs, 0, hop);
    drill(13, -1, step, ph);
    drill(55, 1, step, ph);
    ribbon(15, 19 + hop, -1);
    ribbon(53, 19 + hop, 1);
    if (f % 24 < 8) sparkle(27, 11 + hop, f % 24 < 4 ? 2 : 3.4);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return drill_curls_hi;
}
]);
