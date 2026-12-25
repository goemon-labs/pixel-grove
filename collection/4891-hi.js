window.pixelBatch("4891-hi",[
function(){
const snowball_pile_hi = (() => {
  // 雪合戦の雪玉と旗　12fps・48コマ
  const S = 72, OX = 2, OY = 2;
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

  const snow = R("5a6a94 7f89a8 9aaed0 c9d4e6 e4ecf8 f6faff ffffff", 18);
  const flag = R("4a0614 8a1024 c01f30 ec3d3c ff8a70", 12);
  const wood = R("2a140c 4a2418 733828 9c5430 c47a44 e4a468", 10);
  const gold = R("6a3c0c a86c14 e0a024 ffcb3d fff09a fffbd6", 10);
  const burlap = R("4a5478 6c789c 8c98b4 aab6d0 c9d4e6 e4ecf8", 16);
  const powder = (x, y, px, py) => (vn(x * 0.8, y * 0.8) - 0.5) * 0.2 + (h2(px, py) > 0.95 ? -0.14 : h2(px + 1, py) > 0.96 ? 0.2 : 0);
  const weave = (x, y, px, py) => ((px + py * 3) % 5 === 0 ? -0.1 : 0) + (vn(x * 0.5, y * 0.5) - 0.5) * 0.18;

  function ball(x, y, r) {
    part(() => {
      ell(x, y, r, r, (nx, ny, nz, lx, ly, px, py) => pick(snow, lt(nx, ny, nz) * 0.78 + 0.22 + powder(lx - x, ly - y, px, py) + (ny > 0.7 ? 0.08 : 0), px, py));
      if (r > 4) {
        for (const d of [[2, 1], [-1.4, 3], [3, -1.6]]) { ell(x + d[0], y + d[1], 0.8, 0.6, C("c9d4e6")); dot(x + d[0], y + d[1] + 0.7, WHITE, 2); }
        dot(x - r * 0.4, y - r * 0.5, WHITE, 3);
      }
    }, C("7f89a8"));
  }
  function sack(x, y, w) {
    const bw = w - 1;
    part(() => {
      area(x - bw, y - 6.4, x + bw, y + 6.4, (lx, ly, px, py) => {
        const nx = (lx - x) / bw, ny = (ly - y) / 6.4;
        const n4 = nx * nx * nx * nx * nx * nx, m4 = ny * ny * ny * ny;
        if (n4 + m4 > 1) return 0;
        let v = 0.56 - ny * 0.26 - nx * 0.1 - (n4 + m4) * 0.2 + weave(lx, ly, px, py);
        if (abs(ly - y + 3.4 - nx * nx * 1.2) < 0.4) v -= 0.22;
        return pick(burlap, v, px, py);
      });
      for (let k = -bw + 2.4; k < bw - 2; k += 2.4) line(x + k, y - 2.9 + (k / bw) * (k / bw) * 1.2, x + k + 0.5, y - 1.7 + (k / bw) * (k / bw) * 1.2, C("5a6a94"));
      line(x + bw - 4, y - 4.6, x + bw - 4.6, y + 4.8, C("9c5430"), 2);
      line(x + bw - 3, y - 4.4, x + bw - 3.6, y + 4.6, C("e4a468"));
      ell(x + bw - 4.3, y + 0.4, 1.2, 1.1, wood, null, 0.15);
      line(x - bw + 3, y + 1.4, x - bw + 6, y + 3.6, C("7f89a8"));
      line(x - 2, y + 3.4, x + 3, y + 4, C("7f89a8"));
    }, C("3a3a60"));
  }

  const pole = bake(() => {
    part(() => {
      box(52, 6, 3, 44, wood, (x, y) => (vn(x * 3, y * 0.2) - 0.5) * 0.3, 0.9, 0.62);
    });
    part(() => { ell(53.5, 6, 2.6, 2.6, gold); dot(52.6, 5, WHITE, 2); });
  });
  const pile = bake(() => {
    for (const q of [[19, 41], [31, 41], [43, 41], [25, 31], [37, 31]]) ball(q[0], q[1], 7.1);
  });
  const sacks = bake(() => {
    sack(18, 49, 13);
    sack(44, 49, 13);
    sack(31, 57, 14);
    sack(10, 57, 7);
    sack(55, 57, 8);
  }, 0);
  const topBall = bake(() => ball(31, 21, 7.1), 0);

  function scene(f, ph) {
    stamp(pole);
    const wave = x => sin(ph * 4 - x * 0.45) * (52 - x) * 0.14;
    part(() => {
      area(31, 4, 52, 30, (lx, ly, px, py) => {
        if (lx < 32) return 0;
        const half = 8 * (lx - 30) / 22, top = 17 - half + wave(lx);
        if (ly < top || ly > top + half * 2) return 0;
        let v = 0.56 + cos(ph * 4 - lx * 0.45) * 0.3 - (ly - top) / (half * 2) * 0.16 + ((px + py) % 3 === 0 ? -0.05 : 0);
        if (ly < top + 1) v += 0.2;
        return pick(flag, v, px, py);
      });
      ell(46, 17 + wave(46), 2, 2, snow, null, 0.2);
    }, C("4a0614"));
    stamp(pile);
    const t = f < 8 ? -1 : (f - 8) / 40;
    if (t < 0) stamp(topBall);
    else if (t > 0.75) {
      const r = Math.min(7.1, (t - 0.75) * 34);
      if (r > 1.5) ball(31, 21, r);
    }
    stamp(sacks);
    if (t >= 0 && t <= 0.35) {
      const u = t / 0.35, x = 31 - u * 19, y = 21 - sin(u * Math.PI * 0.6) * 11;
      ball(x, y, 6);
      line(x + 8, y + 1, x + 12, y + 2, C("62a4f4"), 2);
      line(x + 7, y + 4, x + 10, y + 6, C("62a4f4"), 2);
    } else if (t > 0.35 && t < 0.62) {
      const u = (t - 0.35) / 0.27;
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * TAU + 0.3, r = 3 - u * 1.8;
        ball(13 + cos(a) * (2 + u * 8), 11 + sin(a) * (2 + u * 7) + u * u * 4, r);
      }
      if (u < 0.3) ball(13, 11, 5);
    }
    for (let k = 0; k < 6; k++) {
      const x = 5 + (k * 21) % 58, y = 4 + ((k * 17 + f) % 48);
      if (y < 24 && (x < 46 || x > 57)) {
        glint(x, y, C("62a4f4"), 2);
        for (const d of [[-0.9, 0], [0.9, 0], [0, -0.9], [0, 0.9]]) glint(x + d[0], y + d[1], C("a8dcff"), 1);
      }
    }
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return snowball_pile_hi;
},
function(){
const auto_plant_waterer_hi = (() => {
  // 自動水やり機　12fps・48コマ
  const S = 70, OX = 1, OY = 2;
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

  const water = R("121c50 1c2a6e 2a47a8 3c72d8 62a4f4 a8dcff eef8ff", 16);
  const plastic = R("6c6e86 9396aa bcc0ce dce0ea f4f6fa ffffff", 14);
  const hoseR = R("123a54 1e6878 35a8b4 62d0d8 d8ffff", 10);
  const leafR = R("0c2c24 14442e 21693a 38953f 68bf48 b0e468 e8ffb8", 16);
  const terra = R("4a1c0c 8a3a14 a8461a dc6c1e ff9a2e ffc860 ffe4a8", 16);
  const soil = R("1c0c08 3a1a14 4a2418 733828 9c5430", 8);
  const clayTex = (x, y, px, py) => (vn(x * 0.9, y * 0.9) - 0.5) * 0.12 + (h2(px, py) > 0.95 ? -0.12 : 0);

  const tank = bake(() => {
    part(() => box(5, 31, 24, 30, plastic, null, 2, 0.66));
    box(7, 34, 20, 25, plastic, null, 1, 0.3);
    part(() => { box(4, 29, 26, 4.2, plastic, null, 1.2, 0.52); line(5, 30, 29, 30, WHITE); });
    part(() => {
      box(8, 18, 19, 11, plastic, null, 2, 0.74);
      box(8, 26, 19, 3, plastic, null, 0.6, 0.34);
      box(19.6, 20.6, 5.8, 5, plastic, null, 0.8, 0.38);
      for (const q of [[21.2, 22], [23.6, 22], [21.2, 24.2], [23.6, 24.2]]) ell(q[0], q[1], 0.7, 0.7, C("32324a"));
    });
  });
  const pot = bake(() => {
    part(() => slab([[37, 47], [61, 47], [57, 61], [41, 61]], (lx, ly, x, y) => {
      const u = (lx - 37) / 24;
      return pick(terra, 0.72 - abs(u - 0.32) * 0.72 - (ly < 50.6 ? 0.18 : 0) + clayTex(lx, ly, x, y), x, y);
    }));
    part(() => {
      box(35, 44, 28, 5.2, terra, clayTex, 1.4, 0.64);
      ell(49, 45.6, 12.4, 1.8, soil, (x, y, px, py) => (h2(px >> 1, py >> 1) - 0.5) * 0.8);
    });
  });

  function leaf(x0, y0, dx, droop, up) {
    const x1 = x0 + dx, y1 = y0 + droop, mx = x0 + dx * 0.5, my = y0 + droop * 0.5 - up;
    part(() => {
      const top = [mx - 1, my - 4.2], bot = [mx + 1, my + 4.2];
      slab([[x0, y0], [x0 + dx * 0.2, my - 2.4], top, [x1 - dx * 0.2, my - 1.8], [x1, y1], [mx, my]], leafR, null, 0.9, 0.68);
      slab([[x0, y0], [mx, my], [x1, y1], [x1 - dx * 0.2, my + 2.6], bot, [x0 + dx * 0.2, my + 2.8]], leafR, null, 0.9, 0.44);
      line(x0, y0, mx, my, C("e8ffb8"));
      line(mx, my, x1 - dx * 0.12, y1 - droop * 0.12, C("b0e468"));
      for (const k of [0.3, 0.55]) {
        const ax = x0 + dx * k, ay = y0 + (my - y0) * Math.min(1, k * 2);
        line(ax, ay, ax + dx * 0.16, ay - 2.4, C("68bf48"));
        line(ax, ay, ax + dx * 0.16, ay + 2.4, C("38953f"));
      }
    }, C("0c2c24"));
  }

  function scene(f, ph) {
    const t = f % 16;
    const perk = f < 8 ? 0 : f < 28 ? (f - 8) / 20 : f < 40 ? 1 : (48 - f) / 8;
    const level = 36 + perk * 3;
    stamp(tank);
    area(7, level, 27, 59, (lx, ly, x, y) => {
      const wave = level + sin(lx * 0.8 + ph * 3) * 0.4;
      if (ly < wave) return 0;
      if (ly < wave + 0.8) return C("d8f4ff");
      const u = (lx - 7) / 20;
      return pick(water, 0.66 - abs(u - 0.3) * 0.34 - (ly - level) / 60 + sin(lx * 0.7 + ly * 0.3 + ph * 2) * 0.03, x, y);
    });
    for (let k = 0; k < 3; k++) {
      const y = 56 - ((f + k * 16) % 48) * 0.35;
      if (y > level + 2) { ell(11.4 + k * 5, y, 0.9, 0.9, C("a8dcff")); dot(11 + k * 5, y - 0.4, WHITE); }
    }
    line(8.4, 35, 8.4, 52, WHITE, 2);
    line(10.4, 35, 10.4, 40, WHITE);
    line(24.8, 40, 24.8, 55, C("8cc4fa"));
    part(() => {
      ell(14, 23, 3.2, 3.2, t < 8 ? leafR : plastic, null, t < 8 ? 0.2 : -0.2);
      line(14, 21.4, 14, 24.6, WHITE, 2);
      line(12.4, 23, 15.6, 23, WHITE, 2);
    });
    if (t < 8) sparkle(14, 23, 2, C("b0e468"));
    const pts = [];
    for (let k = 0; k <= 30; k++) {
      const u = k / 30, v = 1 - u;
      pts.push([v * v * v * 18 + 3 * v * v * u * 18 + 3 * v * u * u * 45 + u * u * u * 45, v * v * v * 18 + 3 * v * v * u * 2 + 3 * v * u * u * 2 + u * u * u * 22]);
    }
    part(() => tube(pts, 1.7, 1.7, hoseR), C("123a54"));
    for (let k = 0; k < 30; k++) if ((k + 60 - f % 12) % 6 < 2) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], C("e8ffff"), 2);
    part(() => box(42.8, 20, 5.2, 4.4, plastic, null, 1.2, 0.34));
    stamp(pot);
    const p = perk;
    part(() => tube([[48, 46], [48.2, 40], [49, 31]], 1.3, 1, leafR), C("0c2c24"));
    leaf(48, 39, -15, 9 - p * 14, 3);
    leaf(49, 38, 13, 10 - p * 15, 3);
    leaf(48, 33, -12, 4 - p * 13, 3);
    leaf(49, 32, 13, 5 - p * 13, 3);
    leaf(49, 32, 4 - p * 3, -4 - p * 6, 2);
    const dy = 25 + t * 1.3;
    if (t < 13) {
      part(() => {
        ell(45, dy + 1, 1.9, 2.1, water, null, 0.3);
        slab([[45, dy - 2.6], [43.6, dy + 0.4], [46.4, dy + 0.4]], water, null, 0, 0.72);
      }, C("2a47a8"));
      dot(44.2, dy + 0.4, WHITE, 2);
    } else {
      for (const q of [[42, 42], [48, 42], [45, 40]]) glint(q[0], q[1], C("62a4f4"), 2);
    }
    if (p > 0.9) { sparkle(58, 18, f % 8 < 4 ? 3 : 2); sparkle(34, 24, f % 8 < 4 ? 2 : 3); }
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return auto_plant_waterer_hi;
},
function(){
const lactic_mini_bottle_hi = (() => {
  // 乳酸菌飲料の小瓶　12fps・48コマ
  const S = 70, OX = 0, OY = 2;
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

  const liquid = R("8a3a14 a8461a dc6c1e ff9a2e ffb848 ffd060 ffe488 fff4b8", 18);
  const empty = R("b87850 dca878 f4d0a0 ffe8c4 fff6e4 ffffff", 14);
  const metal = R("32324a 4a4a62 6c6e86 9396aa bcc0ce e0e4ec ffffff", 14);
  const red = R("8a1024 c01f30 ec3d3c ff8a70", 8);
  const white = R("9396aa c9d4e6 eef4fc ffffff", 8);
  const hw = y => y < 27 ? 8 : y < 33 ? 8 + (y - 27) * 1.15 : y < 39 ? 15 : y < 51 ? 15 - sin((y - 39) / 12 * Math.PI) * 4 : y < 59 ? 15 : 15 - (y - 59) * 0.9;
  const stripes = (nx, ny, nz, t, lx, ly, x, y) => pick((ly + lx * 0.5) % 4.4 < 2.2 ? red : white, lt(nx, ny, nz) + 0.1, x, y);

  const cap_ = bake(() => {
    part(() => {
      box(24, 20, 21, 7, metal, (x) => (abs(x % 1.8 - 0.9) < 0.35 ? -0.18 : 0.06) - abs((x - 24) / 21 - 0.32) * 0.5 + 0.14, 0.8, 0.6);
      ell(34.5, 20, 10.5, 2.7, metal, null, 0.12);
      ell(34.5, 19.8, 7.6, 1.7, metal, (x) => (x - 34) * -0.02, -0.08);
      line(24.4, 23.6, 44.6, 23.6, C("e0e4ec"));
    });
  });

  function scene(f) {
    const level = f < 10 ? 30 : f < 38 ? 30 + (f - 10) : f < 40 ? 58 : 58 - (f - 39) * 3.1;
    const down = f < 4 ? 0 : f < 8 ? (f - 4) / 4 : f < 40 ? 1 : f < 44 ? 1 - (f - 40) / 4 : 0;
    part(() => area(18, 26, 50, 62, (lx, ly, x, y) => {
      if (ly < 26 || ly > 61.6) return 0;
      const w = hw(ly), t = (lx - 34.5 + w) / (w * 2);
      if (t < 0 || t > 1) return 0;
      const liq = ly >= level;
      let v = 0.74 - abs(t - 0.34) * 0.72 + (t > 0.9 ? 0.2 : 0) - (ly > 58.6 ? 0.16 : 0);
      if (abs(ly - 39) < 0.6 || abs(ly - 51) < 0.6) v -= 0.12;
      if (liq && ly < level + 1) return C("fffbd6");
      if (t > 0.1 && t < 0.17) v += 0.3;
      return pick(liq ? liquid : empty, v, x, y);
    }), C("5a2a14"));
    for (let y = 29.4; y <= 57; y += 0.4) {
      const w = hw(y);
      if (y < 45 || y > 48) dot(34.5 - w + 3.2, y, WHITE, 2);
      dot(34.5 + w - 2.4, y, C(y >= level ? "dc6c1e" : "f4d0a0"));
    }
    line(23, 58, 46, 58, C("dc6c1e"));
    line(23, 59.4, 46, 59.4, C("fff4b8"));
    stamp(cap_);
    const tipY = 17 + down * 37, topX = 46, topY = 4 + down * 6;
    const sx = y => topX - (y - topY) * (12 / (tipY - topY + 6));
    if (tipY > 22) {
      area(28, 21, 42, tipY, (lx, ly, x, y) => {
        if (ly < 21 || ly > tipY) return 0;
        const u = lx - (sx(20) - (ly - 20) * 0.12);
        if (abs(u) > 1.6) return 0;
        const inside = ly >= level;
        return C(u < -0.7 ? (inside ? "ff8a50" : "c01f30") : u < 0.5 ? (inside ? "ffc0a0" : "ff8a70") : (inside ? "dc6c1e" : "8a1024"));
      });
      part(() => ell(sx(20), 20, 3.1, 1.5, metal, null, -0.2), 0);
      part(() => cap(topX, topY, sx(20), 19.6, 1.7, 1.7, stripes), C("5a0816"));
    } else {
      part(() => cap(topX, topY, sx(Math.min(tipY, 20)), Math.min(tipY, 20), 1.8, 1.8, stripes), C("5a0816"));
    }
    if (f >= 7 && f < 12) {
      for (const q of [[27, 15, 28.6, 16.6], [42, 16.6, 43.6, 15], [34, 12, 34, 14.4]]) line(q[0], q[1], q[2], q[3], C("ffcb3d"), 2);
    }
    if (f >= 12 && f < 38) {
      for (let k = 0; k < 3; k++) {
        const y = 50 - ((f + k * 4) % 12) * 1.6;
        if (y > level + 2) { ell(29.6 + k * 5, y, 0.9, 0.9, C("fff4b8")); dot(29.2 + k * 5, y - 0.4, WHITE); }
      }
    }
    if (f % 24 < 10) sparkle(26, 34, f % 24 < 5 ? 2 : 3);
    sparkle(55, 30, [1, 1, 1, 2, 2, 3, 3, 2, 2, 1, 1, 1][f % 12]);
    sparkle(13, 46, [3, 2, 2, 1, 1, 1, 1, 1, 2, 2, 3, 3][f % 12]);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return lactic_mini_bottle_hi;
},
function(){
const sand_art_bottle_hi = (() => {
  // 色砂の地層瓶　12fps・48コマ
  const S = 68, OX = -2, OY = 0;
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

  const glass = R("6c789c 9aa6c2 c9d4e6 e4ecf8 f6faff ffffff", 14);
  const cork = R("4a2418 733828 9c5430 c47a44 e4a468 ffd59a", 14);
  const twine = R("5a3a14 9c6c2c d4a45c f4d494", 8);
  const sands = [R("121c50 2a47a8 3c72d8 62a4f4 a8dcff", 8), R("8a3a14 dc6c1e ff9a2e ffc860 ffe4a8", 8), R("9a8a90 d8ccc8 f0e8e0 fffaf2 ffffff", 8), R("123a54 1e6878 35a8b4 8ce0e0 d8ffff", 8), R("4a0614 a3162a d02432 ff6a58 ffb0a0", 8), R("6a3c0c cf8d1e ffcb3d fff09a fffbd6", 8)];
  const hw = y => y < 19 ? 8 : y < 27 ? 8 + (y - 19) * 1.6 : y > 57 ? 21 - (y - 57) * 1.2 : 21;
  const cork_ = (x, y, px, py) => (vn(x * 1.3, y * 1.3) - 0.5) * 0.3 + (h2(px >> 1, py) > 0.9 ? -0.22 : 0);

  const bottle = bake(() => {
    part(() => area(11, 15, 57, 61.8, (lx, ly, x, y) => {
      if (ly < 15) return 0;
      const w = hw(ly), t = (lx - 34.4 + w) / (w * 2);
      if (t < 0 || t > 1) return 0;
      return pick(glass, 0.72 - (t > 0.9 ? 0.34 : 0) + (t < 0.07 ? 0.2 : 0) - (ly > 59.4 ? 0.3 : 0) - (t - 0.5) * 0.14, x, y);
    }), C("32324a"));
  });
  const neck = bake(() => {
    part(() => { box(23, 14, 23, 5.2, glass, null, 1.4, 0.7); line(24, 15.2, 44, 15.2, WHITE); });
    part(() => {
      slab([[26, 6], [43, 6], [41, 16], [28, 16]], cork, cork_, 1.4, 0.6);
      ell(34.5, 6.4, 8.4, 1.2, cork, cork_, 0.1);
    });
    part(() => {
      for (const y of [20, 21.6]) cap(27, y, 42, y, 0.8, 0.8, twine, (x) => (sin(x * 5) > 0.4 ? -0.25 : 0.05));
      cap(40, 21, 46.4, 28, 0.6, 0.6, twine);
      cap(40, 21.6, 43, 29, 0.6, 0.6, twine);
    }, C("4a2418"));
    part(() => {
      slab([[43, 27], [52, 29], [49, 39], [42, 34]], cork, (x, y, px, py) => ((px + py) % 3 ? 0.06 : -0.06), 1.2, 0.76);
      ell(45.4, 29.6, 1, 1, cork, null, -0.3);
      line(45, 33, 49.4, 34, C("9c5430"));
      line(44.4, 35, 48, 36, C("9c5430"));
    });
  });

  function scene(f, ph) {
    const off = f * 24 / 48;
    stamp(bottle);
    area(13, 29, 56, 59, (lx, ly, x, y) => {
      if (ly > 58.6) return 0;
      const w = hw(ly) - 2, t = (lx - 34.4 + w) / (w * 2);
      if (t < 0 || t > 1) return 0;
      const surface = 30 + abs(lx - 34.4) * 0.18 + (vn(lx * 0.9, ph) - 0.5) * 0.5;
      if (ly < surface) return 0;
      const wv = sin(lx * 0.27) * 2.6 + sin(lx * 0.11 + 2) * 1.5;
      const d = ((ly - off + wv) % 24 + 24) % 24, k = floor(d / 4);
      const sy = floor((ly - off + 48) * Z + 0.5);
      const g = h2(x, sy);
      let v = 0.56 - abs(t - 0.32) * 0.36 + (g > 0.86 ? 0.28 : g < 0.12 ? -0.24 : 0);
      if (d % 4 < 0.7) v += 0.3;
      else if (d % 4 > 3.4) v -= 0.18;
      return pick(sands[k], v, x, y);
    });
    for (let k = 0; k < 16; k++) {
      const y = 19 + ((k * 3 + f) % 12), x = 34.4 + ((k * 5) % 7 - 3) * 0.4;
      dot(x, y, C(k % 3 === 0 ? "ffcb3d" : k % 3 === 1 ? "ff9a2e" : "cf8d1e"), k % 4 ? 2 : 1);
    }
    glint(31, 29 + (f % 4 < 2 ? 0 : 0.8), C("ffcb3d"), 2);
    glint(37.4, 29 + (f % 4 < 2 ? 0.8 : 0), C("ffcb3d"), 2);
    stamp(neck);
    line(17, 31, 17, 51, WHITE, 3);
    line(19, 30, 19, 36, WHITE, 2);
    line(17, 53, 18.4, 55.6, WHITE, 2);
    line(51, 34, 51, 40, WHITE, 2);
    if (f % 24 < 10) sparkle(21, 26, f % 24 < 5 ? 2 : 3);
    sparkle(55, 16, [1, 1, 1, 2, 2, 3, 3, 2, 2, 1, 1, 1][f % 12]);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return sand_art_bottle_hi;
},
function(){
const field_hockey_stick_hi = (() => {
  // フィールドホッケー　12fps・48コマ
  const S = 73, OX = -1, OY = 1;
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

  const blue = R("0c1230 1c2a6e 2a47a8 3c72d8 62a4f4 a8dcff eef8ff", 16);
  const grip = R("140c18 251728 453049 6c5a78 9a8aa8", 10);
  const ballR = R("6c789c 9aa6c2 c9d4e6 eef4fc ffffff", 14);
  const turf = R("0c2c24 14442e 21693a 38953f 68bf48 b0e468", 14);
  const goldC = C("ffcb3d");
  const blade = (x, y) => (vn(x * 2.2, y * 0.7) - 0.5) * 0.4;

  const grass = bake(() => {
    part(() => {
      slab([[5, 59], [12, 56], [58, 56], [63, 59], [60, 62.4], [8, 62.4]], turf, blade, 1, 0.52);
      for (let x = 8; x < 61; x += 1.7) {
        const h = 1.4 + h2(floor(x * 3), 2) * 2.2, lean = h2(floor(x * 3), 5) - 0.5;
        line(x, 57, x + lean * 2, 57 - h, C(h > 2.7 ? "b0e468" : h > 2 ? "68bf48" : "38953f"), h > 2.4 ? 2 : 1);
      }
      for (let x = 10; x < 58; x += 4.6) line(x, 61, x + 0.6, 59.4, C("14442e"));
    }, C("0c2c24"));
  });

  function scene(f) {
    const ang = f < 14 ? -0.42 * (f / 14) : f < 18 ? -0.42 + (f - 14) / 4 * 0.54 : f < 30 ? 0.12 : f < 42 ? 0.12 * (1 - (f - 30) / 12) : 0;
    const a = -ang, ox = 14, oy = 10;
    const T = q => [ox + (q[0] - ox) * cos(a) - (q[1] - oy) * sin(a), oy + (q[0] - ox) * sin(a) + (q[1] - oy) * cos(a)];
    const path = [[14, 10], [20, 18], [27, 29], [32, 39], [35, 47], [39, 52], [45, 53], [49, 49], [50, 44]].map(T);
    stamp(grass);
    part(() => {
      for (let k = 2; k < path.length - 1; k++) {
        const p = path[k], q = path[k + 1];
        cap(p[0], p[1], q[0], q[1], k < 3 ? 2.7 : 3.7, k < 3 ? 2.9 : 3.8, blue, (x, y) => (vn(x * 0.6, y * 0.6) - 0.5) * 0.08);
      }
    }, C("0c1230"));
    for (let k = 2; k < path.length - 1; k++) line(path[k][0] - 1.4, path[k][1] - 1, path[k + 1][0] - 1.4, path[k + 1][1] - 1, C("a8dcff"), k > 2 && k < 6 ? 2 : 1);
    for (const q of [[3, 2, "ffffff"], [4, 3, "ffcb3d"]]) {
      const p = path[q[0]];
      line(p[0] - q[1], p[1] + 1, p[0] + q[1], p[1] - 1, C(q[2]), 2);
      line(p[0] - q[1], p[1] + 2.2, p[0] + q[1], p[1] + 0.2, C(q[2] === "ffffff" ? "9aa6c2" : "a86c14"));
    }
    part(() => tube([path[0], path[1], path[2]], 2.8, 2.8, grip), C("0c0810"));
    for (let k = 0; k < 9; k++) {
      const p = T([14 + k * 1.4, 10 + k * 1.95]);
      line(p[0] - 2.3, p[1] + 1.2, p[0] + 2, p[1] - 1.2, C("8a7a98"));
    }
    part(() => ell(path[0][0], path[0][1], 3.1, 3.1, grip, null, 0.14), C("0c0810"));
    let bx = 56, by = 50, br = true;
    if (f >= 17 && f < 30) {
      const u = (f - 17) / 13;
      bx = 56 + u * 3; by = 50 - sin(u * Math.PI * 0.62) * 40;
    } else if (f >= 30 && f < 36) br = false;
    else if (f >= 36 && f < 42) bx = 56 + (41 - f) * 1.2;
    if (br) part(() => {
      ell(bx, by, 5.3, 5.3, ballR);
      for (const d of [[1, 1], [-1.4, 2.8], [2.8, -1.2], [-0.6, -0.8], [2.4, 2.4], [-2.8, 0.4]]) { ell(bx + d[0], by + d[1], 0.7, 0.7, C("9aa6c2")); dot(bx + d[0] + 0.4, by + d[1] + 0.6, WHITE); }
      dot(bx - 2.2, by - 2.6, WHITE, 3);
    }, C("32324a"));
    if (f >= 17 && f < 20) sparkle(52, 50, 6);
    if (f >= 17 && f < 24) {
      line(bx - 3, by + 7, bx - 5, by + 12, C("62a4f4"), 2);
      line(bx + 1, by + 8, bx, by + 13, C("62a4f4"), 2);
    }
    if (f >= 17 && f < 31) {
      const u = (f - 17) / 14;
      [[-12, -14], [-5, -20], [3, -12], [7, -18], [-16, -6], [6, -5]].forEach((v, k) => {
        const x = 52 + v[0] * u, y = 55 + v[1] * u + u * u * 14, d = k % 2 ? 2 : -2;
        part(() => slab([[x, y], [x + d * 0.3, y - 1.8], [x + d, y - 2.6], [x + d * 0.6, y - 0.6]], turf, null, 0, k % 2 ? 0.72 : 0.92), C("14442e"));
      });
    }
    if (f < 14) sparkle(56, 40, [1, 2, 3, 2, 1, 1, 1][f % 7], goldC);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return field_hockey_stick_hi;
},
function(){
const almiraj_hi = (() => {
  // 一角うさぎアルミラージ　12fps・48コマ
  const S = 76, OX = 3, OY = 8;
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

  const fur = R("5a2a08 8a5412 cf8d1e ffb424 ffcb3d ffe468 fff6b0", 18);
  const cream = R("cf9c5c f4d494 fff0c8 fffbd6 ffffff", 12);
  const pink = R("8c2a5c c4487c ee6e98 ff9cb8 ffd0dc", 10);
  const horn = R("140c38 24164c 35206a 53339c 7650c8 a27ce4 d2b4fa", 14);
  const eyeR = R("140c18 251728 4a1428", 4);
  const shag = (x, y) => (vn(x * 1.1, y * 0.55) - 0.5) * 0.2 + (vn(x * 2.4 + y * 0.7, y * 1.1) - 0.5) * 0.1;
  const fluff = (x, y, rx, ry, r, bias) => ell(x, y, rx, ry, r, (lx, ly) => shag(lx - x, ly - y), bias);
  const edge = C("6a3c0c");

  const earShape = (bx, tx, ty) => bake(() => {
    part(() => cap(bx, 26, tx, ty, 4.8, 3.1, fur, (x, y) => shag(x, y), tx < bx ? 0.04 : -0.06), edge);
    part(() => cap(bx + (tx - bx) * 0.2, 22.6, tx - (tx - bx) * 0.12, ty + 3, 2, 0.8, pink, null, 0.06), C("8a5412"));
  }, edge);
  const earL = [earShape(24, 12, 10), earShape(24, 11, 10), earShape(24, 12, 12), earShape(24, 11, 12)];
  const earR = [earShape(44, 56, 10), earShape(44, 57, 10), earShape(44, 56, 12), earShape(44, 56, 13), earShape(44, 57, 13)];

  const head = bake(() => {
    part(() => {
      fluff(33, 34, 15.2, 12.7, fur, 0.04);
      slab([[19.4, 33], [15, 40], [19, 39.6], [17.4, 43.4], [22, 41], [20, 45.4], [27, 43]], fur, shag, 1, 0.66);
      slab([[46.6, 33], [51, 40], [47, 39.6], [48.6, 43.4], [44, 41], [46, 45.4], [39, 43]], fur, shag, 1, 0.36);
    }, edge);
    part(() => fluff(33, 40, 7.2, 4.7, cream, 0.16), C("cf8d1e"));
    ell(33.5, 38.4, 1.8, 1.2, pink, null, 0.2);
    dot(33, 38, WHITE, 2);
    line(33.5, 39.4, 33.5, 40.6, C("8a5412"));
    for (const d of [-1, 1]) {
      line(33.5, 40.6, 33.5 + d * 1.2, 41.6, C("8a5412"), 2);
      line(33.5 + d * 1.2, 41.6, 33.5 + d * 2.6, 40.6, C("8a5412"), 2);
    }
    for (const x of [20.4, 46.6]) ell(x, 39, 2.2, 1.4, (nx, ny, nz, lx, ly, px, py) => C((px + py) % 2 ? "ff8a70" : "ffa890"));
    for (const d of [-1, 1]) for (const k of [0, 1]) {
      line(33.5 + d * 6, 39.4 + k * 1.6, 33.5 + d * 11.5, 38.4 + k * 3, C("fffbd6"));
      dot(33.5 + d * 5, 39.6 + k * 1.4, C("8a5412"));
    }
  }, edge);
  const hornShape = bake(() => {
    part(() => slab([[29, 25], [31, 16], [33, 4.6], [34.2, 4.4], [36, 15], [38, 25]], (lx, ly, x, y) => {
      const s = (((ly + (lx - 33) * 0.8) % 5) + 5) % 5;
      let v = 0.56 - (lx - 33.5) * 0.08;
      if (s < 1.2) v -= 0.36;
      else if (s < 2.2) v += 0.3;
      return pick(horn, v, x, y);
    }), C("140c38"));
    part(() => ell(33.5, 25, 5.2, 1.9, fur, null, 0.14), edge);
  });

  function scene(f) {
    const t = f % 24;
    const up = [0, 0, 0, -1, 2, 4, 6, 7, 7, 6, 4, 2, 0, -1, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
    const y = -up, sq = up < 0 ? 1 : 0, air = up > 2;
    ell(34, 60, 18 - Math.max(0, up), 2.3, (nx, ny, nz, lx, ly, px, py) => C(nx * nx + ny * ny > 0.5 && (px + py) % 2 ? "6c6e86" : "4a4a62"));
    part(() => {
      fluff(54, 46 + y, 7.2, 7.2, cream, 0.02);
      for (let k = 0; k < 7; k++) fluff(54 + cos(k / 7 * TAU) * 5.6, 46 + y + sin(k / 7 * TAU) * 5.6, 2.4, 2.4, cream, -0.04);
    }, C("8a5412"));
    stamp(earL[(sq ? 2 : 0) + (air ? 1 : 0)], 0, y);
    const flick = f % 48 >= 40 && f % 48 < 44;
    stamp(earR[flick ? (sq || !air ? 3 : 4) : sq ? 2 : air ? 1 : 0], 0, y);
    part(() => fluff(36, 47 + y + sq, 18.2, 12.2 - sq, fur, -0.02), edge);
    part(() => fluff(50, 51 + y, 8.2, 7.7, fur, 0), edge);
    part(() => { ell(53, 57 + y + (air ? -1 : 0), 6.1, 2.9, fur, shag, 0.08); for (const k of [-1, 1]) line(56 + k * 1.4, 57 + y, 56 + k * 1.4, 59 + y, edge); }, edge);
    part(() => fluff(31, 47 + y, 9.2, 8.2, cream, 0.02), C("cf8d1e"));
    for (const x of [24, 38]) {
      const fx = x - (air ? 2 : 0), fy = 57 + y - (air ? 3 : 0);
      part(() => {
        cap(x, 48 + y, fx, fy - 1, 3.5, 3.2, fur, shag);
        ell(fx, fy, 4.3, 2.9, cream, null, 0.04);
        line(fx - 1.2, fy + 0.6, fx - 1.2, fy + 2.6, C("8a5412"));
        line(fx + 1.2, fy + 0.6, fx + 1.2, fy + 2.6, C("8a5412"));
      }, edge);
    }
    stamp(head, 0, y + sq);
    for (const ex of [25, 40.6]) {
      const ey = 34 + y + sq;
      if (f % 48 >= 33 && f % 48 < 36) {
        line(ex - 2.4, ey, ex, ey + 1, C("2a1626"), 2);
        line(ex, ey + 1, ex + 2.4, ey, C("2a1626"), 2);
      } else {
        part(() => ell(ex, ey - 0.3, 2.9, 3.9, eyeR), C("8a5412"));
        ell(ex, ey + 1.6, 1.9, 1.4, C("a3162a"));
        ell(ex, ey + 2.2, 1.1, 0.7, C("ec3d3c"));
        ell(ex - 1, ey - 2, 1.2, 1.3, WHITE);
        dot(ex + 1.2, ey + 0.4, WHITE, 2);
      }
    }
    stamp(hornShape, 0, y + sq);
    const g = f % 24;
    if (g >= 3 && g < 15) sparkle(34, 7 + y, g < 6 || g > 11 ? 2 : 4.4);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return almiraj_hi;
},
function(){
const loose_socks_hi = (() => {
  // ルーズソックス　12fps・48コマ
  const S = 72, OX = 2, OY = 5;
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
  const sock = R("6c789c 9aa6c2 c9d4e6 e4ecf8 f8faff ffffff", 16);
  const shoe = R("1c0c08 3a1a14 5a2a18 804028 a86034 d08c54 f4c088", 18);
  const skirt = R("0c1230 1c2a6e 2a47a8 3c72d8 8cc4fa", 14);
  const gold = R("a86c14 ffcb3d fff09a", 6);
  const knit = (x, y, px, py) => (px % 4 === 0 ? -0.08 : px % 4 === 1 ? 0.05 : 0) + (h2(px, py) > 0.95 ? -0.06 : 0);
  const hide = (x, y) => (vn(x * 1.4, y * 1.4) - 0.5) * 0.08;

  const legs = bake(() => {
    for (const x of [20, 47]) part(() => cap(x, 13, x, 30, 6.3, 5.5, skin, null, 0.02), C("8a4838"));
  });

  function leg(x, dir, slip, phase) {
    const top = 20 + slip * 4 * phase;
    part(() => {
      slab([[x - 9, 48], [x - 8.2, top + 3], [x + 8.2, top + 3], [x + 9, 48], [x + 6, 53], [x - 6, 53]], (lx, ly, px, py) => {
        const u = (lx - x) / 9;
        return pick(sock, 0.78 - abs(u + 0.3) * 0.38 + knit(lx, ly, px, py), px, py);
      });
    }, C("4a4a70"));
    part(() => {
      ell(x, top + 2, 8.4, 3.1, sock, knit, -0.02);
      for (let a = x - 7; a <= x + 7; a += 1.5) line(a, top + 0.6, a, top + 3.8, C(a > x + 2 ? "7f89a8" : "c9d4e6"));
      line(x - 6.6, top + 0.4, x + 5, top + 0.2, WHITE);
    }, C("6c789c"));
    for (let k = 0; k < 4; k++) {
      const gap = (48 - top - 5) / 4, y = top + 8 + k * gap + slip * (k < 2 ? 1 : 0);
      const w = 9.6 + k * 0.5 + slip, tilt = (k % 2 ? 1 : -1) * dir;
      part(() => {
        ell(x + tilt, y, w, 3.7, (nx, ny, nz, lx, ly, px, py) => {
          const v = (ly - y) - (lx - x) * 0.14 * tilt;
          let t = 0.82 - v * 0.14 - (nx > 0.4 ? (nx - 0.4) * 0.6 : 0) + knit(lx, ly, px, py) * 0.7;
          if (abs(v - 0.6 - sin(nx * 4 + k) * 0.7) < 0.45) t -= 0.3;
          return pick(sock, t, px, py);
        });
        line(x - 4 + k, y + 1.4, x + 1 + k, y + 0.4, C("9aa6c2"));
      }, C("6c789c"));
    }
    const fx = dir * 3;
    part(() => {
      slab([[x - 7, 50], [x + 7, 50], [x + 9 + fx, 55], [x + 9 + fx, 59], [x - 9 + fx, 59], [x - 9 + fx, 55]], shoe, hide, 1.4, 0.44);
      ell(x + fx, 55.8, 9.6, 4.6, shoe, hide, -0.02);
      box(x - 9 + fx, 58.6, 18, 2, shoe, null, 0.5, 0.16);
    }, C("1c0c08"));
    part(() => { box(x - 6 + dir, 50, 12, 3.2, shoe, hide, 0.9, 0.56); }, C("1c0c08"));
    ell(x + 0.4 + dir, 51.6, 1.8, 1.2, gold);
    for (let a = x - 5 + dir; a < x + 7 + dir; a += 1.6) dot(a, 49.8 + 3.8, C("d08c54"));
    line(x - 6 + dir * 3, 55, x - 2.4 + dir * 3, 53.8, C("fff0dc"), 2);
    dot(x - 6.8 + dir * 3, 56, C("f4c088"), 2);
    line(x - 8 + dir * 3, 60.8, x + 8 + dir * 3, 60.8, C("5a2a18"));
  }

  function scene(f) {
    const t = f % 48;
    const slip = t < 8 ? 0 : t < 28 ? (t - 8) / 20 : t < 34 ? 1 : t < 40 ? 1 - (t - 34) / 6 : 0;
    stamp(legs);
    leg(20, -1, slip, 1);
    leg(47, 1, slip, 0.8);
    part(() => {
      slab([[14, 3], [53, 3], [61, 15], [6, 15]], (lx, ly, px, py) => {
        const u = (lx - 33.5) / (3 + (ly - 3) * 0.12) + 20;
        const q = u - floor(u), k = floor(u) % 3;
        let v = (k === 0 ? 0.24 : k === 1 ? 0.5 : 0.68) + (q < 0.18 ? 0.2 : q > 0.82 ? -0.16 : 0);
        if (ly > 11.6 && ly < 13) return pick(sock, 0.9 - abs(lx - 26) * 0.008, px, py);
        return pick(skirt, v + ((px + py) % 3 === 0 ? -0.04 : 0) - (ly < 4.6 ? 0.14 : 0), px, py);
      });
    });
    if (t >= 40 && t < 47) {
      for (const q of [[5, 26, 8, 28], [5, 34, 8, 34], [62, 26, 59, 28], [62, 34, 59, 34]]) line(q[0], q[1], q[2], q[3], C("62a4f4"), 2);
    }
    if (t % 24 < 10) sparkle(33, 22, t % 24 < 5 ? 2 : 3);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return loose_socks_hi;
},
function(){
const takin_hi = (() => {
  // ターキン　12fps・48コマ
  const S = 75, OX = 4, OY = 3;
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

  const coat = R("4a2408 6a3c0c 8a5412 b87818 e0a024 ffc030 ffdc5c fff09a", 20);
  const face = R("140c18 251728 3a2c38 54424c 7a6468", 12);
  const hornR = R("1c1c2c 32324a 4a4a62 6c6e86 9396aa bcc0ce", 14);
  const leafR = R("0c2c24 14442e 21693a 38953f 68bf48 b0e468", 12);
  const mist = R("9aa6c2 c9d4e6 eef4fc ffffff", 8);
  const shag = (x, y) => (vn(x * 1.5, y * 0.4) - 0.5) * 0.28 + (vn(x * 2.6 + y * 0.8, y * 0.9) - 0.5) * 0.16;
  const edge = C("4a2408");

  function leg(x, far) {
    part(() => cap(x, 40, x, 54, 3.9, 3.1, coat, shag, far ? -0.3 : -0.06), edge);
    part(() => {
      slab([[x - 3, 54.6], [x + 3.4, 54.6], [x + 4.2, 59], [x - 3.8, 59]], face, null, 1, far ? 0.2 : 0.44);
      line(x + 0.2, 56, x + 0.4, 59, C("140c18"), 2);
    }, C("140c18"));
  }
  const farLegs = bake(() => { leg(33, true); leg(57, true); }, 0);
  // 胴は二つの丸みをなめらかにつなぐ
  const trunk = [[45, 34, 18.2, 14.2], [34, 29, 14.2, 14.2]];
  const body = bake(() => {
    leg(26, false);
    leg(50, false);
    part(() => {
      area(19, 14, 64, 49, (lx, ly, px, py) => {
        let sx = 0, sy = 0, sz = 0, sw = 0;
        for (const [cx, cy, rx, ry] of trunk) {
          const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
          if (d >= 1) continue;
          const nz = sqrt(1 - d), w = 1.02 - d;
          sx += nx * w; sy += ny * w; sz += nz * w; sw += w;
        }
        if (!sw) return 0;
        return pick(coat, lt(sx / sw, sy / sw, sz / sw) + shag(lx - (ly - 32) * 0.3, ly), px, py);
      });
      for (let k = 0; k < 80; k++) {
        const x = 27 + (k * 17) % 33, y = 22 + (k * 11) % 23;
        line(x, y, x + 0.6 + h2(k, 3), y + 2.4, C(y < 31 ? "ffdc5c" : y < 39 ? "b87818" : "8a5412"));
      }
      line(30, 17, 42, 19, C("fff09a"), 2);
      line(42, 19, 56, 23.4, C("ffdc5c"), 2);
      for (let x = 29; x < 59; x += 2.4) slab([[x - 1.4, 45], [x + 1.6, 45], [x + 0.6, 49 + h2(floor(x), 1) * 2]], coat, null, 0, 0.32);
    }, edge);
  }, edge);
  const neckShape = hy => {
    part(() => {
      // 胴側の端は市松でぼかしてなじませる
      cap(32, 28, 21, 30 + hy, 10.2, 8.2, (nx, ny, nz, t, lx, ly, px, py) => (t < 0.55 * h2(px, py) + 0.05 && lx > 24 ? 0 : pick(coat, lt(nx * 0.7, ny * 0.7, sqrt(1 - (nx * nx + ny * ny) * 0.49)) + shag(lx, ly), px, py)));
      slab([[24, 34 + hy * 0.6], [33, 40], [28, 41], [30, 46.4], [25, 43.6], [22, 41 + hy * 0.6], [20, 39 + hy]], coat, shag, 1, 0.34);
    }, 0);
  };
  const headShape = bake(() => {
    part(() => slab([[23, 20], [29.6, 22], [27.4, 26], [22, 25]], coat, shag, 1.2, 0.46), edge);
    dot(25.4, 23.4, C("4a2408"), 3);
    part(() => {
      ell(18, 29, 10.2, 10.2, coat, shag, -0.02);
      slab([[9, 27], [18, 24], [21, 34], [17, 42], [9, 42], [6, 36]], face, (x, y) => shag(x, y) * 0.5, 2.6, 0.48);
    }, edge);
    part(() => ell(11, 38, 6.7, 5.7, face, null, 0.02), C("140c18"));
    line(7.4, 34.8, 11, 33.6, C("7a6468"), 2);
    for (const x of [8.4, 13]) { ell(x, 38.4 - (x - 8) * 0.14, 1.2, 1.5, C("0c0810")); dot(x - 0.8, 36.6 - (x - 8) * 0.14, C("9a848a"), 2); }
    part(() => ell(17, 29, 2.3, 2.2, face, null, -0.4), C("ffc030"));
    dot(16.2, 28.2, WHITE, 2);
    line(14, 26.4, 19.4, 25.8, C("251728"), 2);
    const horn = (pts) => part(() => {
      for (let k = 0; k < pts.length - 1; k++) {
        cap(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 3.2 - k * 0.66, 3.2 - (k + 1) * 0.66, hornR, (x, y) => (sin((x + y) * 2.4) > 0.6 ? -0.18 : 0), 0.04);
      }
    }, C("140c18"));
    horn([[14, 21], [8, 19], [5, 14], [7, 9]]);
    horn([[20, 21], [21, 14], [28, 12], [35, 8]]);
    line(19.4, 18, 23, 13, C("e0e4ec"));
    line(23, 13, 30, 11, C("e0e4ec"));
    part(() => {
      ell(17, 21, 6.2, 3.6, hornR, (x, y) => (abs(x - 17) < 0.6 ? -0.4 : sin(x * 2.4) > 0.6 ? -0.12 : 0), 0.06);
    }, C("140c18"));
  });
  const grass = bake(() => {
    part(() => {
      for (const x of [3, 7, 11, 16, 20, 40, 44, 61]) {
        slab([[x - 2.2, 61], [x - 0.6, 55], [x, 51.6 + (x % 3)], [x + 2.2, 61]], leafR, null, 0.6, x % 2 ? 0.78 : 0.56);
      }
      box(3, 59, 60, 3.2, leafR, (x, y) => (vn(x * 2, y) - 0.5) * 0.4, 0.8, 0.44);
    }, C("0c2c24"));
  });

  function scene(f, ph) {
    const graze = f < 6 ? 0 : f < 14 ? (f - 6) / 8 : f < 30 ? 1 : f < 38 ? 1 - (f - 30) / 8 : 0;
    const chew = f >= 14 && f < 30 && f % 6 < 3 ? 1 : 0;
    const hy = RD(graze * 11);
    stamp(farLegs);
    part(() => cap(60, 29, 63, 38 + sin(ph * 3), 2.2, 1.4, coat, shag, -0.1), edge);
    stamp(body);
    neckShape(hy);
    stamp(headShape, 0, hy);
    line(9, 42 + hy + chew, 14, 42 + hy + chew, C("0c0810"), 2);
    stamp(grass);
    if (graze > 0.8) {
      part(() => { cap(6, 52 + chew, 9.4, 55, 0.7, 0.7, leafR, null, 0.3); cap(13.4, 53 + chew, 11, 55, 0.7, 0.7, leafR, null, 0.2); }, C("0c2c24"));
    }
    if (graze < 0.3) {
      const t = f >= 36 ? f - 36 : f + 12;
      if (t < 14) {
        const r = 1.5 + t * 0.14, x = 7 - Math.min(3, t * 0.25), y = 47 + t * 0.15;
        part(() => {
          ell(x, y, r, r * 0.8, mist, null, 0.2);
          ell(x + 3, y + 1, r * 0.62, r * 0.52, mist, null, 0.1);
        }, C("7f89a8"), 1);
      }
    }
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return takin_hi;
},
function(){
const lamington_hi = (() => {
  // ラミントン　12fps・48コマ
  const S = 70, OX = 1, OY = -3;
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

  const choc = R("140804 2a1008 4a1c0c 6a2e14 8c4420 b06030", 16);
  const sponge = R("a86c14 e0a024 ffc848 ffe070 fff09a fffbd6", 16);
  const jam = R("4a0614 8a1024 c01f30 ec3d3c ff8a70", 10);
  const plate = R("4a4a62 7f89a8 aab6d0 d4dced f2f6fd ffffff", 14);
  const coco = R("9a8a90 d8ccc8 f0e8e0 fffaf2 ffffff", 8);
  const gooey = (x, y) => (vn(x * 0.45, y * 0.45) - 0.5) * 0.18;
  const crumbTex = (x, y, px, py) => (vn(x * 1.4, y * 1.4) - 0.5) * 0.24 + (h2(px, py) > 0.9 ? -0.26 : h2(px + 2, py) > 0.93 ? 0.2 : 0);

  const dish = bake(() => {
    part(() => {
      ell(33, 55, 29.2, 7.2, plate, (x, y) => (y > 55 ? -0.08 : 0), -0.02);
      ell(33, 54.2, 24, 5, (nx, ny, nz, lx, ly, x, y) => pick(plate, 0.72 + ny * 0.18 + nx * 0.06, x, y));
      for (let k = 0; k < 40; k++) {
        const a = k / 40 * TAU;
        dot(33 + cos(a) * 26.4, 55 + sin(a) * 6.2, C("7f89a8"));
      }
    }, C("32324a"));
  });

  // ココナッツの削り節（面に貼りつく座標で散らす）
  function flakes(x0, y0, x1, y1, seed) {
    for (let y = y0; y < y1; y += 2.3) for (let x = x0; x < x1; x += 2.3) {
      const a = h2(floor(x * 7) + seed, floor(y * 5)), b = h2(floor(x * 3), floor(y * 11) + seed);
      if (a < 0.34) continue;
      const px = x + b * 1.6, py = y + a * 1.2;
      line(px, py, px + (b > 0.5 ? 0.9 : -0.9), py + (a > 0.66 ? 0.6 : -0.2), coco[b > 0.66 ? 7 : b > 0.33 ? 5 : 3], a > 0.7 ? 2 : 1);
    }
  }

  function half(x0, width, cut) {
    const x1 = x0 + width, d = 11;
    return bake(() => {
      part(() => {
        if (cut) {
          slab([[x1, 29], [x1 + d, 18], [x1 + d, 42], [x1, 53]], choc, gooey, 1, 0.42);
          slab([[x1 + 1.5, 31], [x1 + d - 1.5, 21], [x1 + d - 1.5, 40], [x1 + 1.5, 50.4]], (x, y, px, py) => {
            const s = y + (x - x1);
            if (s > 39.2 && s < 45.2) return pick(jam, s < 40.4 ? 0.9 : s > 43.8 ? 0.22 : 0.54 + gooey(x * 3, y * 3), px, py);
            return pick(sponge, 0.66 + crumbTex(x, y, px, py) - (x - x1) * 0.012, px, py);
          });
        } else {
          slab([[x1, 29], [x1 + d, 18], [x1 + d, 42], [x1, 53]], choc, gooey, 1.2, 0.26);
        }
        box(x0, 29, width, 24, choc, gooey, 1.6, 0.5);
        slab([[x0, 29], [x0 + d, 18], [x1 + d, 18], [x1, 29]], choc, gooey, 1.2, 0.68);
        line(x0 + 1, 29, x1 - 1, 29, C("b06030"), 2);
      }, C("140804"));
      flakes(x0 + 1, 30, x1 - 1.4, 51.6, 1);
      for (let j = 0; j < 4; j++) flakes(x0 + d - (j + 1) * 2.6, 19 + j * 2.5, x1 + d - (j + 1) * 2.6 - 1.4, 21 + j * 2.5, 7 + j);
      if (!cut) for (let k = 0; k < 4; k++) flakes(x1 + 1 + k * 2.4, 29.6 - k * 2.4, x1 + 2.6 + k * 2.4, 49 - k * 2.4, 3 + k);
    }, C("140804"));
  }
  const rightHalf = half(27, 16, false);
  const leftHalf = half(11, 16, true);

  function scene(f, ph) {
    const gap = RD(6 + 6 * cos(ph));
    const hop = gap > 10 && f % 6 < 3 ? 1 : 0;
    stamp(dish);
    const gl = floor(gap / 2), gr = gap - gl;
    stamp(rightHalf, gr, 0);
    stamp(leftHalf, -gl, -hop);
    for (const q of [[8, 56], [22, 58], [45, 57.6], [56, 54], [35, 59], [14, 53.4]]) {
      line(q[0], q[1], q[0] + 1.6, q[1] + 0.4, C("d8ccc8"), 2);
      dot(q[0], q[1], WHITE, 2);
      dot(q[0] + 3, q[1] + 0.8, C("6a2e14"), 2);
    }
    if (gap > 8) sparkle(17 - gl - 6 + 22, 24, f % 8 < 4 ? 3 : 2);
    if (gap >= 11) sparkle(55, 13, 2);
    sparkle(9, 17, [1, 1, 2, 2, 3, 3, 3, 2, 2, 1, 1, 1][f % 12]);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return lamington_hi;
},
function(){
const pelmeni_hi = (() => {
  // ペリメニ　12fps・48コマ
  const S = 72, OX = 1, OY = 0;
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

  const china = R("4a4a62 7f89a8 aab6d0 d4dced f2f6fd ffffff", 16);
  const blue = R("121c50 1c2a6e 2a47a8 3c72d8 62a4f4 a8dcff", 12);
  const dough = R("8a5c30 c49058 e8c080 f8dca0 ffeec4 fffbe8", 18);
  const cream = R("9aa6c2 c9d4e6 eef4fc ffffff", 10);
  const herbR = R("0c2c24 21693a 38953f 68bf48 b0e468", 8);
  const metal = R("32324a 4a4a62 6c6e86 9396aa bcc0ce e0e4ec ffffff", 14);
  const skinTex = (x, y, px, py) => (vn(x * 0.7, y * 0.7) - 0.5) * 0.14 + (h2(px, py) > 0.97 ? -0.1 : 0);
  const rim = C("8a5c30");

  function dumpling(x, y, flip) {
    part(() => {
      slab([[x - 8.6, y + 2], [x - 6, y - 3], [x - 2, y - 6], [x + 3, y - 6], [x + 7, y - 2], [x + 8.6, y + 2], [x + 3, y + 5.2], [x - 3, y + 5.2]], dough, skinTex, 1.6, 0.58);
      ell(x, y - 2, 5.6, 4.6, dough, skinTex, 0.1);
      part(() => ell(x, y + 2.6, 8.1, 3.2, dough, skinTex, 0.04), C("c49058"));
      for (let k = -5; k <= 5; k += 2.5) line(x + k, y + 1.6 + (1 - abs(k) / 6) * 1.2, x + k * 1.1, y + 0.2 + (1 - abs(k) / 6) * 1.2, C("c49058"));
      line(x - 5, y + 0.4, x - 2, y + 1.6, C("e8c080"));
      line(x - 2, y + 1.6, x + 2, y + 1.6, C("e8c080"));
      line(x + 2, y + 1.6, x + 5, y + 0.4, C("e8c080"));
      dot(x - 5 * flip, y + 4, rim, 2);
      dot(x + flip * 1.4, y - 4.4, WHITE, 3);
      dot(x + flip * 3.2, y - 3, WHITE);
    }, rim);
  }
  function herb(x, y) {
    part(() => {
      slab([[x, y], [x - 1.8, y - 1], [x - 0.6, y - 2.2], [x + 0.4, y - 0.8]], herbR, null, 0, 0.9);
      slab([[x, y], [x + 1, y - 2], [x + 2.4, y - 1], [x + 0.8, y + 0.2]], herbR, null, 0, 0.66);
      slab([[x, y], [x - 0.8, y + 1.6], [x + 1.6, y + 1.4]], herbR, null, 0, 0.42);
    }, C("0c2c24"));
  }

  const meal = bake(() => {
    part(() => ell(31, 56, 17.2, 5.1, china, null, -0.14), C("32324a"));
    part(() => {
      slab([[5, 37], [57, 37], [54, 47], [46, 55], [38, 58], [24, 58], [16, 55], [8, 47]], (lx, ly, x, y) => {
        const u = (lx - 31) / 26;
        return pick(china, 0.82 - abs(u + 0.36) * 0.4 - (ly - 37) / 60 + (u > 0.82 ? 0.14 : 0), x, y);
      });
      for (let x = 7; x <= 55; x += 0.45) {
        const c = sin((x - 6) * 0.55) * 2.2, b = (x - 31) * (x - 31) * -0.008;
        dot(x, 47 + b + c, C("3c72d8"), 2);
        dot(x, 48.4 + b + c, C("1c2a6e"));
        dot(x, 52.6 + b, C("2a47a8"), 2);
      }
      for (let x = 10; x <= 52; x += 6) {
        const b = (x - 31) * (x - 31) * -0.008;
        ell(x + 0.4, 43.6 + b, 1.5, 1.5, blue);
        for (const d of [[-2, 0], [2, 0]]) dot(x + 0.4 + d[0], 43.6 + b + d[1], C("62a4f4"), 2);
      }
    }, C("32324a"));
    part(() => {
      ell(31, 37, 27.2, 9.2, china, (x, y) => (y < 34 ? 0.08 : 0), 0.04);
      ell(31, 37, 24.4, 7.4, blue, null, 0.04);
      ell(31, 37.4, 22.6, 6.2, (nx, ny, nz, lx, ly, x, y) => pick(china, 0.5 + ny * 0.3, x, y));
    }, C("32324a"));
    dumpling(31, 26, 1);
    dumpling(18, 33, -1);
    dumpling(44, 33, 1);
    dumpling(31, 36, -1);
    dumpling(20, 41, 1);
    dumpling(42, 41, -1);
    part(() => {
      ell(31, 23, 8.2, 4, cream, null, 0.08);
      ell(32, 19.5, 5.2, 3.4, cream, null, 0.12);
      ell(32.5, 16.5, 2.6, 2.5, cream, null, 0.14);
      slab([[31.4, 15], [34.6, 13], [34.4, 16]], cream, null, 0, 0.9);
      line(27.6, 21.4, 33, 22.4, C("c9d4e6"), 2);
      line(29, 18.6, 34, 19.4, C("c9d4e6"));
      dot(29, 22, WHITE, 3);
    }, C("7f89a8"));
    for (const q of [[28, 22], [36, 24], [33, 18], [19, 30], [45, 30], [25, 38], [38, 38]]) herb(q[0], q[1]);
  });
  const spoon = bake(() => {
    part(() => {
      cap(50, 33, 62, 15, 1.5, 2.3, metal, null, 0.04);
      line(50.4, 31.6, 60.6, 16.4, WHITE);
    }, C("32324a"));
    part(() => {
      ell(47, 37, 5.2, 4, metal, null, 0.06);
      ell(47, 36.8, 3.4, 2.4, (nx, ny, nz, lx, ly, x, y) => pick(metal, 0.5 + (nx + ny) * 0.34, x, y));
      dot(45.4, 35.6, WHITE, 3);
    }, C("32324a"));
  });

  function scene(f) {
    stamp(meal);
    stamp(spoon);
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48, x = [12, 20, 48][k], y = 27 - t * 17;
      const n = t > 0.7 ? 3 : 6;
      for (let j = 0; j < n; j += 0.5) {
        const sx = x + sin(j * 0.9 + t * 9) * 1.8;
        glint(sx, y - j, C("9aa6c2"), 2);
        glint(sx + 0.9, y - j, C("ffffff"), 1);
      }
    }
    const s = f % 24;
    if (s < 12) sparkle(59, 17, s < 3 || s > 8 ? 2 : 4.4);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return pelmeni_hi;
}
]);
