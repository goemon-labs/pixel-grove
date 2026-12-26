window.pixelBatch("5211-hi",[
function(){
const soxhlet_extractor_hi = (() => {
  // ソックスレー抽出器　12fps・48コマ
  const N = 164, Z = N / 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const L = new Uint32Array(N * N);
  let data = screen, tgt = screen, T = null, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const P = u => (u + 2.5) * Z - 0.5;
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (r + 0.5) | ((g + 0.5) << 8) | ((u + 0.5) << 16)) >>> 0;
  }
  function ramp(list, steps = 22) {
    const src = list.map(col), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];
  function pick(r, v, X, Y) {
    const k = (v * (r.length - 1) + BAYER[(Y & 3) * 4 + (X & 3)] * 0.9 + 0.5) | 0;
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

  // 質感：明るさへの加算値を返す
  const noise = (s, a) => (u, v) => (vn(u * s, v * s) - 0.5) * a;
  const speck = a => (u, v, X, Y) => { const h = h2(X, Y); return h > 0.9 ? a : h < 0.1 ? -a : 0; };
  const wood = (a, up) => (u, v) => {
    const p = up ? u : v, q = up ? v : u;
    const s = Math.sin(p * 2.6 + vn(q * 0.12, p * 0.5) * 7);
    return (s > 0.82 ? -a : s < -0.9 ? a * 0.6 : 0) + (vn(q * 0.3, p * 2.4) - 0.5) * a;
  };
  const cloth = a => (u, v, X, Y) => ((X + Y) % 4 === 0 ? -a : (X - Y + 164) % 4 === 0 ? a * 0.7 : 0) + (vn(u * 0.4, v * 0.4) - 0.5) * a;
  const brushed = a => (u, v, X, Y) => (vn(X * 0.09, Y * 0.8) - 0.5) * a;
  const chrome = a => (u, v, X, Y, nx, ny) => Math.sin(nx * 5.5 + ny * 3.5) * a + (vn(X * 0.1, Y * 0.7) - 0.5) * a * 0.6;
  const gloss = a => (u, v, X, Y, nx, ny) => {
    const d = (nx + 0.46) * (nx + 0.46) + (ny + 0.5) * (ny + 0.5);
    return d < 0.09 ? a * (1 - d / 0.09) : (nx * 0.7 + ny * 0.7 > 0.62 ? a * 0.25 : 0);
  };
  const both = (f, g) => (u, v, X, Y, nx, ny) => f(u, v, X, Y, nx, ny) + g(u, v, X, Y, nx, ny);
  // 材質：色の並び（暗→明）から陰影つきの塗りを作る
  function mat(list, tex, bias = 0, gain = 1) {
    const r = ramp(list);
    return (nx, ny, nz, u, v, X, Y) => {
      let l = 0.6 + bias - gain * (0.32 * nx + 0.4 * ny) + 0.3 * gain * (nz - 1);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(r, l, X, Y);
    };
  }
  const flat = c => { const k = col(c); return () => k; };
  const paint = s => (typeof s === "string" ? flat(s) : s);

  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, Math.floor(P(a))), xb = Math.min(N - 2, Math.ceil(P(e)));
    const ya = Math.max(1, Math.floor(P(b))), yb = Math.min(N - 2, Math.ceil(P(f)));
    if (xa > xb || ya > yb) return;
    if (tgt === L) grow(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = (Y + 0.5) / Z - 2.5;
      for (let X = xa; X <= xb; X++) {
        const u = (X + 0.5) / Z - 2.5;
        let lu = u, lv = v;
        if (T) {
          const dx = u - T.ox - T.tx, dy = v - T.oy - T.ty;
          lu = T.ox + dx * T.c + dy * T.s;
          lv = T.oy - dx * T.s + dy * T.c;
        }
        const c = fn(lu, lv, X, Y);
        if (c) tgt[Y * N + X] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, s) {
    const f = paint(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, X, Y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(nx, ny, Math.sqrt(1 - d), u, v, X, Y);
    });
  }
  // 多角形。縁から bev の幅だけ面取りの陰影がつく
  function poly(p, s, bev = 1.4) {
    const f = paint(s), n = p.length;
    let a = 999, b = 999, e = -999, g = -999, mx = 0, my = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]);
      mx += q[0] / n; my += q[1] / n;
    }
    const w = Math.max(1, e - a), h = Math.max(1, g - b);
    area(a, b, e, g, (u, v, X, Y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi;
        const t = clamp(((u - xi) * dx + (v - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - u, py = yi + dy * t - v, d = px * px + py * py;
        if (d < best) { best = d; ox = px; oy = py; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best);
      let nx = (u - mx) / w * 0.3, ny = (v - my) / h * 0.4;
      if (d < bev && d > 1e-6) {
        const k = (1 - d / bev) * 0.85 / d;
        nx += ox * k; ny += oy * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 16bit と同じ升目指定の角丸板（x,y は左上の升、w,h は升の数）
  function box(x, y, w, h, s, r = 0.6, bev = 1.2) {
    const f = paint(s), cx = x - 0.5 + w / 2, cy = y - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(cx - hw, cy - hh, cx + hw, cy + hh, (u, v, X, Y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - hw + r, qy = Math.abs(dv) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, out = Math.sqrt(ax * ax + ay * ay);
      const d = out + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let nx = du / hw * 0.16, ny = dv / hh * 0.22;
      if (d > -bev) {
        const k = (1 + d / bev) * 0.8;
        let gx, gy;
        if (out > 0) { gx = ax / out; gy = ay / out; } else { gx = qx > qy ? 1 : 0; gy = 1 - gx; }
        nx += (du < 0 ? -gx : gx) * k; ny += (dv < 0 ? -gy : gy) * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 太さのある折れ線（丸い棒の陰影）。塗りには線に沿った長さと左右(-1〜1)も渡す
  const near = new Float32Array(N * N), stamp = new Uint32Array(N * N), segAt = new Uint8Array(N * N);
  let epoch = 0;
  function tube(p, r, s) {
    const f = paint(s);
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const n = p.length - 1, q = p.map(a => fwd(a[0], a[1])), keep = T;
    T = null; epoch++;
    const seg = [];
    let len = 0;
    for (let i = 0; i < n; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay;
      const ra = r0 + (r1 - r0) * i / n, rb = r0 + (r1 - r0) * (i + 1) / n, l = Math.sqrt(dx * dx + dy * dy);
      seg.push({ ax, ay, dx, dy, ra, rb, l, len, l2: dx * dx + dy * dy || 1 });
      len += l;
    }
    let lo = N, hi = N, ri = -1, bi = -1;
    for (let i = 0; i < n; i++) {
      const g = seg[i], R = Math.max(g.ra, g.rb);
      area(Math.min(g.ax, g.ax + g.dx) - R, Math.min(g.ay, g.ay + g.dy) - R, Math.max(g.ax, g.ax + g.dx) + R, Math.max(g.ay, g.ay + g.dy) + R, (u, v, X, Y) => {
        const t = clamp(((u - g.ax) * g.dx + (v - g.ay) * g.dy) / g.l2, 0, 1);
        const ox = u - g.ax - g.dx * t, oy = v - g.ay - g.dy * t, rr = g.ra + (g.rb - g.ra) * t;
        const d = (ox * ox + oy * oy) / (rr * rr), k = Y * N + X;
        if (d > 1 || (stamp[k] === epoch && near[k] <= d)) return 0;
        stamp[k] = epoch; near[k] = d;
        const nx = ox / rr, ny = oy / rr, side = (g.dx * oy - g.dy * ox) / (Math.sqrt(g.l2) * rr);
        return f(nx, ny, Math.sqrt(Math.max(0, 1 - d)), u, v, X, Y, g.len + g.l * t, side);
      });
    }
    T = keep;
  }
  function set(X, Y, k) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) {
      tgt[Y * N + X] = k;
      if (tgt === L) grow(X, Y, X, Y);
    }
  }
  function disc(X, Y, r, k) {
    if (r <= 0.75) { set(Math.round(X), Math.round(Y), k); return; }
    for (let y = Math.ceil(Y - r); y <= Y + r; y++) {
      for (let x = Math.ceil(X - r); x <= X + r; x++) if ((x - X) * (x - X) + (y - Y) * (y - Y) <= r * r) set(x, y, k);
    }
  }
  // 細線・粒（w,r は升単位）
  function line(x0, y0, x1, y1, c, w = 0.8) {
    const a = fwd(x0, y0), b = fwd(x1, y1), k = col(c);
    const ax = P(a[0]), ay = P(a[1]), dx = P(b[0]) - ax, dy = P(b[1]) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) disc(ax + dx * i / n, ay + dy * i / n, w * Z / 2, k);
  }
  function dot(x, y, c, r = 0.5) {
    const a = fwd(x, y);
    disc(P(a[0]), P(a[1]), r * Z, col(c));
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 0.8) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    const X = Math.round(P(x)), Y = Math.round(P(y)), a = col(c), b = col(c2), R = Math.round((r + 0.4) * Z);
    disc(X, Y, 1.2, b);
    for (let i = 2; i <= R; i++) {
      const k = i > R * 0.55 ? a : b;
      set(X - i, Y, k); set(X + i, Y, k); set(X, Y - i, k); set(X, Y + i, k);
    }
    if (r >= 1) { set(X - 2, Y - 2, a); set(X + 2, Y - 2, a); set(X - 2, Y + 2, a); set(X + 2, Y + 2, a); }
  }
  const ink = c => (0xff000000 | (20 + (c & 255) * 0.22) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | ((34 + ((c >> 16) & 255) * 0.22) << 16)) >>> 0;
  // 部品ごとに 1px の輪郭をつけて重ねる（oc: 色指定 / null で輪郭なし）
  function part(fn, oc) {
    tgt = L; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    tgt = data;
    if (bx1 < 0) return;
    const k = oc ? col(oc) : 0;
    for (let Y = Math.max(1, by0 - 1); Y <= Math.min(N - 2, by1 + 1); Y++) {
      for (let X = Math.max(1, bx0 - 1); X <= Math.min(N - 2, bx1 + 1); X++) {
        const i = Y * N + X, c = L[i];
        if (c) data[i] = c;
        else if (oc !== null) {
          const n = L[i - 1] || L[i + 1] || L[i - N] || L[i + N];
          if (n) data[i] = k || ink(n);
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) L.fill(0, Y * N + bx0, Y * N + bx1 + 1);
  }
  // 動かない絵を一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint32Array(N * N), keep = T;
    T = null; data = tgt = buf;
    fn();
    data = tgt = screen; T = keep;
    let x0 = N, y0 = N, x1 = -1, y1 = -1, n = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      n++;
    }
    const at = new Int32Array(n), val = new Uint32Array(n);
    for (let i = 0, k = 0; i < N * N; i++) if (buf[i]) { at[k] = i; val[k++] = buf[i]; }
    return { buf, at, val, x0, y0, x1, y1 };
  }
  function put(S, du = 0, dv = 0, vmax = 99) {
    const limit = Math.round(P(vmax)) * N;
    const dx = Math.round(du * Z), dy = Math.round(dv * Z), off = dy * N + dx;
    const safe = S.x0 + dx > 0 && S.x1 + dx < N - 1 && S.y0 + dy > 0 && S.y1 + dy < N - 1;
    for (let k = 0; k < S.at.length; k++) {
      const i = S.at[k];
      if (!safe) {
        const x = i % N + dx, y = ((i / N) | 0) + dy;
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      }
      if (i + off < limit) data[i + off] = S.val[k];
    }
  }
  // 焼いた絵を回転して重ねる（支点 ou,ov）
  function spin(S, a, ou, ov, du = 0, dv = 0) {
    const ox = P(ou), oy = P(ov), tx = du * Z, ty = dv * Z, c = Math.cos(a), s = Math.sin(a);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? S.x1 : S.x0) - ox, py = (k & 2 ? S.y1 : S.y0) - oy;
      const x = ox + tx + px * c - py * s, y = oy + ty + px * s + py * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(N - 2, Math.ceil(y1)); Y++) {
      for (let X = Math.max(1, Math.floor(x0)); X <= Math.min(N - 2, Math.ceil(x1)); X++) {
        const dx = X - ox - tx, dy = Y - oy - ty;
        const sx = Math.round(ox + dx * c + dy * s), sy = Math.round(oy - dx * s + dy * c);
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const v = S.buf[sy * N + sx];
        if (v) data[Y * N + X] = v;
      }
    }
  }
  // 縦向きの円筒（box と同じ升指定）
  function cyl(x, y, w, h, list, tex, r = 0.6) {
    const rp = ramp(list);
    box(x, y, w, h, (nx, ny, nz, u, v, X, Y) => {
      const s = (u - x + 0.5) / w;
      let l = 1 - Math.abs(s - 0.32) * 1.35 - (Math.abs(ny) > 0.5 ? ny * 0.14 : 0);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(rp, l, X, Y);
    }, r, 0.5);
  }

  const GLASS = ["#47649c", "#6e90c0", "#a8c8ec", "#d4e8fc", "#f0faff", "#ffffff"];
  const LIQ = ["#0e3a28", "#1d5a36", "#2e8a46", "#4fc04e", "#9ae45c", "#e0ffb0"];
  const IRON = ["#262b44", "#3c4260", "#636c90", "#98a2c0", "#d6def0", "#ffffff"];
  const glass = mat(GLASS, gloss(0.3), 0.06, 0.85);
  const iron = mat(IRON, both(chrome(0.12), gloss(0.3)), -0.04, 1.2);
  const liqR = ramp(LIQ, 22);
  const paperR = ramp(["#b09a70", "#d8c4a0", "#f4ead2", "#fffaf0"], 14);
  const edge = "#35507e";
  const sip = [[40, 40], [43, 40], [45, 39], [46.4, 34], [47, 30], [48.6, 29.4], [50, 31], [49.8, 38], [49, 44], [46, 47.6], [43, 49], [40, 49], [37, 48]];
  const sidePipe = bake(() => {
    part(() => box(54, 5, 4, 56, iron, 1.2, 1.8));
    part(() => box(38, 60, 24, 4, iron, 1, 1.4));
    part(() => box(41, 24, 14, 3, iron, 0.6, 1));
    part(() => box(53.4, 23, 5.2, 5, iron, 1, 1));
    dot(55.6, 25, "#262b44", 0.8);
    part(() => tube([[24, 46], [20, 45], [17, 42], [17, 33], [17, 23], [19.6, 20.6], [24, 20]], 2.4, glass), edge);
    line(15.9, 24, 15.9, 40, "#ffffff", 0.5);
  });
  const flask = bake(() => {
    part(() => {
      box(27, 40, 11, 10, glass, 1, 3);
      ell(32, 52, 12, 11, glass);
    }, edge);
  });
  const column = bake(() => {
    part(() => box(23, 19, 19, 23, mat(GLASS, null, 0.1, 0.8), 2, 3), edge);
    part(() => box(25, 27, 15, 14, (nx, ny, nz, u, v, X, Y) => pick(paperR, 0.72 - (u - 32) * 0.035 + (vn(u * 1.4, v * 1.4) - 0.5) * 0.24 + (h2(X, Y) - 0.5) * 0.14, X, Y), 3, 2), "#8a6a3a");
    line(25, 27.4, 39, 27.4, "#fffaf0", 0.6);
    for (const [x, y] of [[28, 33], [33, 36], [30, 38], [35, 31], [27, 29], [31, 30], [37, 37]]) {
      ell(x + 0.4, y, 1, 0.75, mat(["#5a3a1a", "#8a6a3a", "#b0925a"], null, 0, 1.2));
    }
  });
  const front = bake(() => {
    line(24, 21, 24, 39, "#ffffff", 0.7);
    line(25.6, 21.4, 25.6, 24, "#ffffff", 0.45);
    for (let y = 23; y <= 39; y += 4) line(39, y, 41, y, "#6e90c0", 0.4);
    part(() => ell(32, 42, 7.2, 2.5, glass), edge);
  });
  const sipGlass = bake(() => {
    part(() => tube(sip, 1.6, glass), edge);
  });
  const condenser = bake(() => {
    part(() => box(25, 4, 15, 15, mat(GLASS, null, 0.08, 0.85), 3, 3), edge);
    for (let y = 6; y <= 16; y += 4) {
      line(28, y + 2, 36, y, "#2a5ab0", 1.1);
      line(28, y + 1.6, 36, y - 0.4, "#72b4f5", 0.45);
    }
    part(() => box(31, 5, 3, 14, mat(["#6e90c0", "#98b4e0", "#c8ddf8", "#ffffff"], gloss(0.2), 0.1, 1), 1, 1.4), null);
    part(() => tube([[39, 15], [45, 15]], 1.6, glass), edge);
    part(() => tube([[39, 7], [45, 7]], 1.6, glass), edge);
    part(() => ell(32, 4.5, 5.1, 2.1, glass), edge);
    ell(32, 4.4, 3, 0.9, "#6e90c0");
    part(() => ell(32, 19.5, 9.1, 2.1, glass), edge);
    line(27, 7, 27, 15, "#ffffff", 0.75);
    line(38, 9, 38, 13, "#f0faff", 0.45);
  });

  function scene(f) {
    const level = f < 34 ? sm(f, 0, 34) : 1 - sm(f, 34, 40);
    const ly = 40 - 13 * (0.15 + 0.85 * level);
    const dump = f >= 34 && f < 42;
    put(sidePipe);
    // 側管をのぼる蒸気
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 6) % 24) / 24;
      const x = 17 + Math.sin(u * 9) * 0.8, y = 42 - 20 * u;
      dot(x, y, i % 2 ? "#ffffff" : "#98b4e0", 1.3);
      dot(x - 0.4, y - 0.4, "#ffffff", 0.45);
    }
    put(flask);
    // 沸くフラスコの液
    area(20, 50.5, 44, 63, (u, v, X, Y) => {
      const nx = (u - 32) / 10.4, ny = (v - 52) / 9.4;
      const surf = 52.4 + Math.sin(u * 0.7 + f * TAU / 12) * 0.6;
      if (nx * nx + ny * ny > 1 || v < surf) return 0;
      let l = 0.6 - 0.3 * nx - 0.22 * ny - 0.14 * (nx * nx + ny * ny);
      if (v < surf + 0.7) l = 0.92;
      return pick(liqR, l, X, Y);
    });
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 3) % 12) / 12;
      arc(25 + i * 4.4, 60 - u * 6.4, 0.9, 0.9, 0, TAU, "#e0ffb0", 0.4);
    }
    arc(32, 52, 10, 9.2, 2.75, 3.75, "#ffffff", 0.9);
    dot(24.4, 46.4, "#ffffff", 0.6);
    put(column);
    // 抽出筒にたまる液（ろ紙が透ける）
    area(23.5, ly - 0.5, 40.5, 40.5, (u, v, X, Y) => {
      const surf = ly + Math.sin(u * 0.8 + f * TAU / 16) * 0.3;
      if (v < surf) return 0;
      const paper = u > 24.5 && u < 39.5 && v > 27;
      if (paper && ((X + Y) & 1)) return 0;
      let l = 0.62 - (u - 32) * 0.035;
      if (v < surf + 0.7) l = 0.95;
      return pick(liqR, l, X, Y);
    });
    put(front);
    put(sipGlass);
    if (dump || level > 0.75) {
      for (let i = 0; i < sip.length - 1; i++) line(sip[i][0], sip[i][1], sip[i + 1][0], sip[i + 1][1], (i + f) % 3 ? "#4fc04e" : "#9ae45c", 1.3);
    }
    line(46.2, 33, 46.8, 30, "#ffffff", 0.4);
    if (dump) {
      for (let i = 0; i < 3; i++) {
        const y = 50 + ((f + i * 2) % 6);
        part(() => tube([[36 - i, y - 0.6], [36 - i, y + 1]], [0.4, 0.95], mat(LIQ, null, 0.1, 1)), "#1d5a36");
      }
    }
    put(condenser);
    for (let y = 6; y <= 16; y += 4) dot(28 + (f % 9), y + 2 - (f % 9) / 4, "#d8f4ff", 0.5);
    // 雫
    for (let i = 0; i < 2; i++) {
      const u = ((f + i * 6) % 12) / 12;
      const y = 21 + u * u * Math.max(2, ly - 23);
      part(() => tube([[32 + i * 1.2, y - 0.4], [32 + i * 1.2, y + 1.2]], [0.3, 0.9], mat(LIQ, null, 0.2, 1)), "#1d5a36");
    }
  }

  return function(frame = 0) {
    screen.fill(0);
    data = tgt = screen;
    T = null;
    scene(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return soxhlet_extractor_hi;
},
function(){
const fullerene_hi = (() => {
  // 球状の炭素分子　12fps・48コマ
  const N = 164, Z = N / 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const L = new Uint32Array(N * N);
  let data = screen, tgt = screen, T = null, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const P = u => (u + 2.5) * Z - 0.5;
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (r + 0.5) | ((g + 0.5) << 8) | ((u + 0.5) << 16)) >>> 0;
  }
  function ramp(list, steps = 22) {
    const src = list.map(col), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];
  function pick(r, v, X, Y) {
    const k = (v * (r.length - 1) + BAYER[(Y & 3) * 4 + (X & 3)] * 0.9 + 0.5) | 0;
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

  // 質感：明るさへの加算値を返す
  const noise = (s, a) => (u, v) => (vn(u * s, v * s) - 0.5) * a;
  const speck = a => (u, v, X, Y) => { const h = h2(X, Y); return h > 0.9 ? a : h < 0.1 ? -a : 0; };
  const wood = (a, up) => (u, v) => {
    const p = up ? u : v, q = up ? v : u;
    const s = Math.sin(p * 2.6 + vn(q * 0.12, p * 0.5) * 7);
    return (s > 0.82 ? -a : s < -0.9 ? a * 0.6 : 0) + (vn(q * 0.3, p * 2.4) - 0.5) * a;
  };
  const cloth = a => (u, v, X, Y) => ((X + Y) % 4 === 0 ? -a : (X - Y + 164) % 4 === 0 ? a * 0.7 : 0) + (vn(u * 0.4, v * 0.4) - 0.5) * a;
  const brushed = a => (u, v, X, Y) => (vn(X * 0.09, Y * 0.8) - 0.5) * a;
  const chrome = a => (u, v, X, Y, nx, ny) => Math.sin(nx * 5.5 + ny * 3.5) * a + (vn(X * 0.1, Y * 0.7) - 0.5) * a * 0.6;
  const gloss = a => (u, v, X, Y, nx, ny) => {
    const d = (nx + 0.46) * (nx + 0.46) + (ny + 0.5) * (ny + 0.5);
    return d < 0.09 ? a * (1 - d / 0.09) : (nx * 0.7 + ny * 0.7 > 0.62 ? a * 0.25 : 0);
  };
  const both = (f, g) => (u, v, X, Y, nx, ny) => f(u, v, X, Y, nx, ny) + g(u, v, X, Y, nx, ny);
  // 材質：色の並び（暗→明）から陰影つきの塗りを作る
  function mat(list, tex, bias = 0, gain = 1) {
    const r = ramp(list);
    return (nx, ny, nz, u, v, X, Y) => {
      let l = 0.6 + bias - gain * (0.32 * nx + 0.4 * ny) + 0.3 * gain * (nz - 1);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(r, l, X, Y);
    };
  }
  const flat = c => { const k = col(c); return () => k; };
  const paint = s => (typeof s === "string" ? flat(s) : s);

  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, Math.floor(P(a))), xb = Math.min(N - 2, Math.ceil(P(e)));
    const ya = Math.max(1, Math.floor(P(b))), yb = Math.min(N - 2, Math.ceil(P(f)));
    if (xa > xb || ya > yb) return;
    if (tgt === L) grow(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = (Y + 0.5) / Z - 2.5;
      for (let X = xa; X <= xb; X++) {
        const u = (X + 0.5) / Z - 2.5;
        let lu = u, lv = v;
        if (T) {
          const dx = u - T.ox - T.tx, dy = v - T.oy - T.ty;
          lu = T.ox + dx * T.c + dy * T.s;
          lv = T.oy - dx * T.s + dy * T.c;
        }
        const c = fn(lu, lv, X, Y);
        if (c) tgt[Y * N + X] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, s) {
    const f = paint(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, X, Y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(nx, ny, Math.sqrt(1 - d), u, v, X, Y);
    });
  }
  // 多角形。縁から bev の幅だけ面取りの陰影がつく
  function poly(p, s, bev = 1.4) {
    const f = paint(s), n = p.length;
    let a = 999, b = 999, e = -999, g = -999, mx = 0, my = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]);
      mx += q[0] / n; my += q[1] / n;
    }
    const w = Math.max(1, e - a), h = Math.max(1, g - b);
    area(a, b, e, g, (u, v, X, Y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi;
        const t = clamp(((u - xi) * dx + (v - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - u, py = yi + dy * t - v, d = px * px + py * py;
        if (d < best) { best = d; ox = px; oy = py; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best);
      let nx = (u - mx) / w * 0.3, ny = (v - my) / h * 0.4;
      if (d < bev && d > 1e-6) {
        const k = (1 - d / bev) * 0.85 / d;
        nx += ox * k; ny += oy * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 16bit と同じ升目指定の角丸板（x,y は左上の升、w,h は升の数）
  function box(x, y, w, h, s, r = 0.6, bev = 1.2) {
    const f = paint(s), cx = x - 0.5 + w / 2, cy = y - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(cx - hw, cy - hh, cx + hw, cy + hh, (u, v, X, Y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - hw + r, qy = Math.abs(dv) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, out = Math.sqrt(ax * ax + ay * ay);
      const d = out + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let nx = du / hw * 0.16, ny = dv / hh * 0.22;
      if (d > -bev) {
        const k = (1 + d / bev) * 0.8;
        let gx, gy;
        if (out > 0) { gx = ax / out; gy = ay / out; } else { gx = qx > qy ? 1 : 0; gy = 1 - gx; }
        nx += (du < 0 ? -gx : gx) * k; ny += (dv < 0 ? -gy : gy) * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 太さのある折れ線（丸い棒の陰影）。塗りには線に沿った長さと左右(-1〜1)も渡す
  const near = new Float32Array(N * N), stamp = new Uint32Array(N * N), segAt = new Uint8Array(N * N);
  let epoch = 0;
  function tube(p, r, s) {
    const f = paint(s);
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const n = p.length - 1, q = p.map(a => fwd(a[0], a[1])), keep = T;
    T = null; epoch++;
    const seg = [];
    let len = 0;
    for (let i = 0; i < n; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay;
      const ra = r0 + (r1 - r0) * i / n, rb = r0 + (r1 - r0) * (i + 1) / n, l = Math.sqrt(dx * dx + dy * dy);
      seg.push({ ax, ay, dx, dy, ra, rb, l, len, l2: dx * dx + dy * dy || 1 });
      len += l;
    }
    let lo = N, hi = N, ri = -1, bi = -1;
    for (let i = 0; i < n; i++) {
      const g = seg[i], R = Math.max(g.ra, g.rb);
      area(Math.min(g.ax, g.ax + g.dx) - R, Math.min(g.ay, g.ay + g.dy) - R, Math.max(g.ax, g.ax + g.dx) + R, Math.max(g.ay, g.ay + g.dy) + R, (u, v, X, Y) => {
        const t = clamp(((u - g.ax) * g.dx + (v - g.ay) * g.dy) / g.l2, 0, 1);
        const ox = u - g.ax - g.dx * t, oy = v - g.ay - g.dy * t, rr = g.ra + (g.rb - g.ra) * t;
        const d = (ox * ox + oy * oy) / (rr * rr), k = Y * N + X;
        if (d > 1 || (stamp[k] === epoch && near[k] <= d)) return 0;
        stamp[k] = epoch; near[k] = d;
        const nx = ox / rr, ny = oy / rr, side = (g.dx * oy - g.dy * ox) / (Math.sqrt(g.l2) * rr);
        return f(nx, ny, Math.sqrt(Math.max(0, 1 - d)), u, v, X, Y, g.len + g.l * t, side);
      });
    }
    T = keep;
  }
  function set(X, Y, k) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) {
      tgt[Y * N + X] = k;
      if (tgt === L) grow(X, Y, X, Y);
    }
  }
  function disc(X, Y, r, k) {
    if (r <= 0.75) { set(Math.round(X), Math.round(Y), k); return; }
    for (let y = Math.ceil(Y - r); y <= Y + r; y++) {
      for (let x = Math.ceil(X - r); x <= X + r; x++) if ((x - X) * (x - X) + (y - Y) * (y - Y) <= r * r) set(x, y, k);
    }
  }
  // 細線・粒（w,r は升単位）
  function line(x0, y0, x1, y1, c, w = 0.8) {
    const a = fwd(x0, y0), b = fwd(x1, y1), k = col(c);
    const ax = P(a[0]), ay = P(a[1]), dx = P(b[0]) - ax, dy = P(b[1]) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) disc(ax + dx * i / n, ay + dy * i / n, w * Z / 2, k);
  }
  function dot(x, y, c, r = 0.5) {
    const a = fwd(x, y);
    disc(P(a[0]), P(a[1]), r * Z, col(c));
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 0.8) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    const X = Math.round(P(x)), Y = Math.round(P(y)), a = col(c), b = col(c2), R = Math.round((r + 0.4) * Z);
    disc(X, Y, 1.2, b);
    for (let i = 2; i <= R; i++) {
      const k = i > R * 0.55 ? a : b;
      set(X - i, Y, k); set(X + i, Y, k); set(X, Y - i, k); set(X, Y + i, k);
    }
    if (r >= 1) { set(X - 2, Y - 2, a); set(X + 2, Y - 2, a); set(X - 2, Y + 2, a); set(X + 2, Y + 2, a); }
  }
  const ink = c => (0xff000000 | (20 + (c & 255) * 0.22) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | ((34 + ((c >> 16) & 255) * 0.22) << 16)) >>> 0;
  // 部品ごとに 1px の輪郭をつけて重ねる（oc: 色指定 / null で輪郭なし）
  function part(fn, oc) {
    tgt = L; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    tgt = data;
    if (bx1 < 0) return;
    const k = oc ? col(oc) : 0;
    for (let Y = Math.max(1, by0 - 1); Y <= Math.min(N - 2, by1 + 1); Y++) {
      for (let X = Math.max(1, bx0 - 1); X <= Math.min(N - 2, bx1 + 1); X++) {
        const i = Y * N + X, c = L[i];
        if (c) data[i] = c;
        else if (oc !== null) {
          const n = L[i - 1] || L[i + 1] || L[i - N] || L[i + N];
          if (n) data[i] = k || ink(n);
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) L.fill(0, Y * N + bx0, Y * N + bx1 + 1);
  }
  // 動かない絵を一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint32Array(N * N), keep = T;
    T = null; data = tgt = buf;
    fn();
    data = tgt = screen; T = keep;
    let x0 = N, y0 = N, x1 = -1, y1 = -1, n = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      n++;
    }
    const at = new Int32Array(n), val = new Uint32Array(n);
    for (let i = 0, k = 0; i < N * N; i++) if (buf[i]) { at[k] = i; val[k++] = buf[i]; }
    return { buf, at, val, x0, y0, x1, y1 };
  }
  function put(S, du = 0, dv = 0, vmax = 99) {
    const limit = Math.round(P(vmax)) * N;
    const dx = Math.round(du * Z), dy = Math.round(dv * Z), off = dy * N + dx;
    const safe = S.x0 + dx > 0 && S.x1 + dx < N - 1 && S.y0 + dy > 0 && S.y1 + dy < N - 1;
    for (let k = 0; k < S.at.length; k++) {
      const i = S.at[k];
      if (!safe) {
        const x = i % N + dx, y = ((i / N) | 0) + dy;
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      }
      if (i + off < limit) data[i + off] = S.val[k];
    }
  }
  // 焼いた絵を回転して重ねる（支点 ou,ov）
  function spin(S, a, ou, ov, du = 0, dv = 0) {
    const ox = P(ou), oy = P(ov), tx = du * Z, ty = dv * Z, c = Math.cos(a), s = Math.sin(a);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? S.x1 : S.x0) - ox, py = (k & 2 ? S.y1 : S.y0) - oy;
      const x = ox + tx + px * c - py * s, y = oy + ty + px * s + py * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(N - 2, Math.ceil(y1)); Y++) {
      for (let X = Math.max(1, Math.floor(x0)); X <= Math.min(N - 2, Math.ceil(x1)); X++) {
        const dx = X - ox - tx, dy = Y - oy - ty;
        const sx = Math.round(ox + dx * c + dy * s), sy = Math.round(oy - dx * s + dy * c);
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const v = S.buf[sy * N + sx];
        if (v) data[Y * N + X] = v;
      }
    }
  }
  // 縦向きの円筒（box と同じ升指定）
  function cyl(x, y, w, h, list, tex, r = 0.6) {
    const rp = ramp(list);
    box(x, y, w, h, (nx, ny, nz, u, v, X, Y) => {
      const s = (u - x + 0.5) / w;
      let l = 1 - Math.abs(s - 0.32) * 1.35 - (Math.abs(ny) > 0.5 ? ny * 0.14 : 0);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(rp, l, X, Y);
    }, r, 0.5);
  }

  const PHI = (1 + Math.sqrt(5)) / 2;
  const V = [];
  for (const s of [[0, 1, 3 * PHI], [1, 2 + PHI, 2 * PHI], [PHI, 2, 2 * PHI + 1]]) {
    for (let m = 0; m < 8; m++) {
      const q = s.map((v, i) => ((m >> i) & 1 ? -v : v));
      if (s[0] === 0 && (m & 1)) continue;
      for (let k = 0; k < 3; k++) V.push([q[k % 3], q[(k + 1) % 3], q[(k + 2) % 3]]);
    }
  }
  const E = [];
  for (let i = 0; i < V.length; i++) {
    for (let j = i + 1; j < V.length; j++) {
      if (Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]) < 2.1) E.push([i, j]);
    }
  }
  const BOND = mat(["#353c58", "#636c90", "#98a2c0", "#d6def0", "#ffffff"], gloss(0.2), 0, 1.2);
  const BONDFAR = mat(["#2c2c48", "#4a4c70", "#6a7096", "#98a2c0"], null, 0, 1);
  const BONDLIT = mat(["#1c5a9a", "#38a8f0", "#7ce4ff", "#e6ffff", "#ffffff"], null, 0.1, 0.9);
  const ATOM = ["#0a0a14", "#141424", "#262640", "#3e3e64", "#6a6a98", "#b0b8e0"];
  // 原子は大きさごとに先に焼いて、位置だけ動かす
  const atom = [2.8, 2.3, 1.8].map((r, i) => bake(() => {
    part(() => ell(32, 32, r, r, mat(ATOM, both(gloss(0.55), speck(0.04)), i === 2 ? 0.02 : -0.14, 1.25)));
    dot(32 - r * 0.36, 32 - r * 0.4, "#e6ecff", r * 0.19);
  }));

  function scene(f) {
    const t = Math.atan2(PHI, 1);
    const turn = f / 48 * TAU / 5;
    const tilt = 0.45;
    const R = 27 / Math.sqrt(9 * PHI * PHI + 1);
    const Q = V.map(([x, y, z]) => {
      const y1 = y * Math.cos(t) + z * Math.sin(t), z1 = -y * Math.sin(t) + z * Math.cos(t);
      const x2 = x * Math.cos(turn) + z1 * Math.sin(turn), z2 = -x * Math.sin(turn) + z1 * Math.cos(turn);
      const y3 = y1 * Math.cos(tilt) - z2 * Math.sin(tilt), z3 = y1 * Math.sin(tilt) + z2 * Math.cos(tilt);
      return [34 + x2 * R, 33 + y3 * R, z3 * R];
    });
    const wave = (f % 24) / 24;
    const lit = (a, b) => Math.abs(((a[1] + b[1]) / 2 - 6) / 54 - (wave * 1.4 - 0.2)) < 0.1;
    const order = E.map(([i, j]) => [Q[i], Q[j], (Q[i][2] + Q[j][2]) / 2]).sort((a, b) => a[2] - b[2]);
    // 奥側
    for (const [a, b, z] of order) {
      if (z < -2) tube([[a[0], a[1]], [b[0], b[1]]], 0.55, lit(a, b) ? BONDLIT : BONDFAR);
    }
    for (const p of Q) if (p[2] < -8) put(atom[2], p[0] - 32, p[1] - 32);
    // 手前側
    for (const [a, b, z] of order) {
      if (z < -2) continue;
      const on = lit(a, b);
      part(() => {
        tube([[a[0], a[1]], [b[0], b[1]]], on ? 1 : 0.8, on ? BONDLIT : BOND);
      });
    }
    const atoms = Q.filter(p => p[2] >= -2).sort((a, b) => a[2] - b[2]);
    for (const p of atoms) put(atom[p[2] > 14 ? 0 : 1], p[0] - 32, p[1] - 32);
    const k = Math.floor(f / 12);
    const sp = [[8, 12], [61, 50], [58, 9], [10, 55]][k % 4];
    spark(sp[0], sp[1], [0, 1, 2, 3, 2, 1][Math.floor((f % 12) / 2)], "#38a8f0", "#e6ffff");
  }

  return function(frame = 0) {
    screen.fill(0);
    data = tgt = screen;
    T = null;
    scene(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fullerene_hi;
},
function(){
const thumb_wrestling_hi = (() => {
  // 指相撲　12fps・48コマ
  const N = 164, Z = N / 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const L = new Uint32Array(N * N);
  let data = screen, tgt = screen, T = null, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const P = u => (u + 2.5) * Z - 0.5;
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (r + 0.5) | ((g + 0.5) << 8) | ((u + 0.5) << 16)) >>> 0;
  }
  function ramp(list, steps = 22) {
    const src = list.map(col), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];
  function pick(r, v, X, Y) {
    const k = (v * (r.length - 1) + BAYER[(Y & 3) * 4 + (X & 3)] * 0.9 + 0.5) | 0;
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

  // 質感：明るさへの加算値を返す
  const noise = (s, a) => (u, v) => (vn(u * s, v * s) - 0.5) * a;
  const speck = a => (u, v, X, Y) => { const h = h2(X, Y); return h > 0.9 ? a : h < 0.1 ? -a : 0; };
  const wood = (a, up) => (u, v) => {
    const p = up ? u : v, q = up ? v : u;
    const s = Math.sin(p * 2.6 + vn(q * 0.12, p * 0.5) * 7);
    return (s > 0.82 ? -a : s < -0.9 ? a * 0.6 : 0) + (vn(q * 0.3, p * 2.4) - 0.5) * a;
  };
  const cloth = a => (u, v, X, Y) => ((X + Y) % 4 === 0 ? -a : (X - Y + 164) % 4 === 0 ? a * 0.7 : 0) + (vn(u * 0.4, v * 0.4) - 0.5) * a;
  const brushed = a => (u, v, X, Y) => (vn(X * 0.09, Y * 0.8) - 0.5) * a;
  const chrome = a => (u, v, X, Y, nx, ny) => Math.sin(nx * 5.5 + ny * 3.5) * a + (vn(X * 0.1, Y * 0.7) - 0.5) * a * 0.6;
  const gloss = a => (u, v, X, Y, nx, ny) => {
    const d = (nx + 0.46) * (nx + 0.46) + (ny + 0.5) * (ny + 0.5);
    return d < 0.09 ? a * (1 - d / 0.09) : (nx * 0.7 + ny * 0.7 > 0.62 ? a * 0.25 : 0);
  };
  const both = (f, g) => (u, v, X, Y, nx, ny) => f(u, v, X, Y, nx, ny) + g(u, v, X, Y, nx, ny);
  // 材質：色の並び（暗→明）から陰影つきの塗りを作る
  function mat(list, tex, bias = 0, gain = 1) {
    const r = ramp(list);
    return (nx, ny, nz, u, v, X, Y) => {
      let l = 0.6 + bias - gain * (0.32 * nx + 0.4 * ny) + 0.3 * gain * (nz - 1);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(r, l, X, Y);
    };
  }
  const flat = c => { const k = col(c); return () => k; };
  const paint = s => (typeof s === "string" ? flat(s) : s);

  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, Math.floor(P(a))), xb = Math.min(N - 2, Math.ceil(P(e)));
    const ya = Math.max(1, Math.floor(P(b))), yb = Math.min(N - 2, Math.ceil(P(f)));
    if (xa > xb || ya > yb) return;
    if (tgt === L) grow(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = (Y + 0.5) / Z - 2.5;
      for (let X = xa; X <= xb; X++) {
        const u = (X + 0.5) / Z - 2.5;
        let lu = u, lv = v;
        if (T) {
          const dx = u - T.ox - T.tx, dy = v - T.oy - T.ty;
          lu = T.ox + dx * T.c + dy * T.s;
          lv = T.oy - dx * T.s + dy * T.c;
        }
        const c = fn(lu, lv, X, Y);
        if (c) tgt[Y * N + X] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, s) {
    const f = paint(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, X, Y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(nx, ny, Math.sqrt(1 - d), u, v, X, Y);
    });
  }
  // 多角形。縁から bev の幅だけ面取りの陰影がつく
  function poly(p, s, bev = 1.4) {
    const f = paint(s), n = p.length;
    let a = 999, b = 999, e = -999, g = -999, mx = 0, my = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]);
      mx += q[0] / n; my += q[1] / n;
    }
    const w = Math.max(1, e - a), h = Math.max(1, g - b);
    area(a, b, e, g, (u, v, X, Y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi;
        const t = clamp(((u - xi) * dx + (v - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - u, py = yi + dy * t - v, d = px * px + py * py;
        if (d < best) { best = d; ox = px; oy = py; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best);
      let nx = (u - mx) / w * 0.3, ny = (v - my) / h * 0.4;
      if (d < bev && d > 1e-6) {
        const k = (1 - d / bev) * 0.85 / d;
        nx += ox * k; ny += oy * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 16bit と同じ升目指定の角丸板（x,y は左上の升、w,h は升の数）
  function box(x, y, w, h, s, r = 0.6, bev = 1.2) {
    const f = paint(s), cx = x - 0.5 + w / 2, cy = y - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(cx - hw, cy - hh, cx + hw, cy + hh, (u, v, X, Y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - hw + r, qy = Math.abs(dv) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, out = Math.sqrt(ax * ax + ay * ay);
      const d = out + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let nx = du / hw * 0.16, ny = dv / hh * 0.22;
      if (d > -bev) {
        const k = (1 + d / bev) * 0.8;
        let gx, gy;
        if (out > 0) { gx = ax / out; gy = ay / out; } else { gx = qx > qy ? 1 : 0; gy = 1 - gx; }
        nx += (du < 0 ? -gx : gx) * k; ny += (dv < 0 ? -gy : gy) * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 太さのある折れ線（丸い棒の陰影）。塗りには線に沿った長さと左右(-1〜1)も渡す
  const near = new Float32Array(N * N), stamp = new Uint32Array(N * N), segAt = new Uint8Array(N * N);
  let epoch = 0;
  function tube(p, r, s) {
    const f = paint(s);
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const n = p.length - 1, q = p.map(a => fwd(a[0], a[1])), keep = T;
    T = null; epoch++;
    const seg = [];
    let len = 0;
    for (let i = 0; i < n; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay;
      const ra = r0 + (r1 - r0) * i / n, rb = r0 + (r1 - r0) * (i + 1) / n, l = Math.sqrt(dx * dx + dy * dy);
      seg.push({ ax, ay, dx, dy, ra, rb, l, len, l2: dx * dx + dy * dy || 1 });
      len += l;
    }
    let lo = N, hi = N, ri = -1, bi = -1;
    for (let i = 0; i < n; i++) {
      const g = seg[i], R = Math.max(g.ra, g.rb);
      area(Math.min(g.ax, g.ax + g.dx) - R, Math.min(g.ay, g.ay + g.dy) - R, Math.max(g.ax, g.ax + g.dx) + R, Math.max(g.ay, g.ay + g.dy) + R, (u, v, X, Y) => {
        const t = clamp(((u - g.ax) * g.dx + (v - g.ay) * g.dy) / g.l2, 0, 1);
        const ox = u - g.ax - g.dx * t, oy = v - g.ay - g.dy * t, rr = g.ra + (g.rb - g.ra) * t;
        const d = (ox * ox + oy * oy) / (rr * rr), k = Y * N + X;
        if (d > 1 || (stamp[k] === epoch && near[k] <= d)) return 0;
        stamp[k] = epoch; near[k] = d;
        const nx = ox / rr, ny = oy / rr, side = (g.dx * oy - g.dy * ox) / (Math.sqrt(g.l2) * rr);
        return f(nx, ny, Math.sqrt(Math.max(0, 1 - d)), u, v, X, Y, g.len + g.l * t, side);
      });
    }
    T = keep;
  }
  function set(X, Y, k) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) {
      tgt[Y * N + X] = k;
      if (tgt === L) grow(X, Y, X, Y);
    }
  }
  function disc(X, Y, r, k) {
    if (r <= 0.75) { set(Math.round(X), Math.round(Y), k); return; }
    for (let y = Math.ceil(Y - r); y <= Y + r; y++) {
      for (let x = Math.ceil(X - r); x <= X + r; x++) if ((x - X) * (x - X) + (y - Y) * (y - Y) <= r * r) set(x, y, k);
    }
  }
  // 細線・粒（w,r は升単位）
  function line(x0, y0, x1, y1, c, w = 0.8) {
    const a = fwd(x0, y0), b = fwd(x1, y1), k = col(c);
    const ax = P(a[0]), ay = P(a[1]), dx = P(b[0]) - ax, dy = P(b[1]) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) disc(ax + dx * i / n, ay + dy * i / n, w * Z / 2, k);
  }
  function dot(x, y, c, r = 0.5) {
    const a = fwd(x, y);
    disc(P(a[0]), P(a[1]), r * Z, col(c));
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 0.8) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    const X = Math.round(P(x)), Y = Math.round(P(y)), a = col(c), b = col(c2), R = Math.round((r + 0.4) * Z);
    disc(X, Y, 1.2, b);
    for (let i = 2; i <= R; i++) {
      const k = i > R * 0.55 ? a : b;
      set(X - i, Y, k); set(X + i, Y, k); set(X, Y - i, k); set(X, Y + i, k);
    }
    if (r >= 1) { set(X - 2, Y - 2, a); set(X + 2, Y - 2, a); set(X - 2, Y + 2, a); set(X + 2, Y + 2, a); }
  }
  const ink = c => (0xff000000 | (20 + (c & 255) * 0.22) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | ((34 + ((c >> 16) & 255) * 0.22) << 16)) >>> 0;
  // 部品ごとに 1px の輪郭をつけて重ねる（oc: 色指定 / null で輪郭なし）
  function part(fn, oc) {
    tgt = L; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    tgt = data;
    if (bx1 < 0) return;
    const k = oc ? col(oc) : 0;
    for (let Y = Math.max(1, by0 - 1); Y <= Math.min(N - 2, by1 + 1); Y++) {
      for (let X = Math.max(1, bx0 - 1); X <= Math.min(N - 2, bx1 + 1); X++) {
        const i = Y * N + X, c = L[i];
        if (c) data[i] = c;
        else if (oc !== null) {
          const n = L[i - 1] || L[i + 1] || L[i - N] || L[i + N];
          if (n) data[i] = k || ink(n);
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) L.fill(0, Y * N + bx0, Y * N + bx1 + 1);
  }
  // 動かない絵を一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint32Array(N * N), keep = T;
    T = null; data = tgt = buf;
    fn();
    data = tgt = screen; T = keep;
    let x0 = N, y0 = N, x1 = -1, y1 = -1, n = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      n++;
    }
    const at = new Int32Array(n), val = new Uint32Array(n);
    for (let i = 0, k = 0; i < N * N; i++) if (buf[i]) { at[k] = i; val[k++] = buf[i]; }
    return { buf, at, val, x0, y0, x1, y1 };
  }
  function put(S, du = 0, dv = 0, vmax = 99) {
    const limit = Math.round(P(vmax)) * N;
    const dx = Math.round(du * Z), dy = Math.round(dv * Z), off = dy * N + dx;
    const safe = S.x0 + dx > 0 && S.x1 + dx < N - 1 && S.y0 + dy > 0 && S.y1 + dy < N - 1;
    for (let k = 0; k < S.at.length; k++) {
      const i = S.at[k];
      if (!safe) {
        const x = i % N + dx, y = ((i / N) | 0) + dy;
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      }
      if (i + off < limit) data[i + off] = S.val[k];
    }
  }
  // 焼いた絵を回転して重ねる（支点 ou,ov）
  function spin(S, a, ou, ov, du = 0, dv = 0) {
    const ox = P(ou), oy = P(ov), tx = du * Z, ty = dv * Z, c = Math.cos(a), s = Math.sin(a);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? S.x1 : S.x0) - ox, py = (k & 2 ? S.y1 : S.y0) - oy;
      const x = ox + tx + px * c - py * s, y = oy + ty + px * s + py * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(N - 2, Math.ceil(y1)); Y++) {
      for (let X = Math.max(1, Math.floor(x0)); X <= Math.min(N - 2, Math.ceil(x1)); X++) {
        const dx = X - ox - tx, dy = Y - oy - ty;
        const sx = Math.round(ox + dx * c + dy * s), sy = Math.round(oy - dx * s + dy * c);
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const v = S.buf[sy * N + sx];
        if (v) data[Y * N + X] = v;
      }
    }
  }
  // 縦向きの円筒（box と同じ升指定）
  function cyl(x, y, w, h, list, tex, r = 0.6) {
    const rp = ramp(list);
    box(x, y, w, h, (nx, ny, nz, u, v, X, Y) => {
      const s = (u - x + 0.5) / w;
      let l = 1 - Math.abs(s - 0.32) * 1.35 - (Math.abs(ny) > 0.5 ? ny * 0.14 : 0);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(rp, l, X, Y);
    }, r, 0.5);
  }

  const SKIN_A = ["#7a3830", "#b86a52", "#d98d6a", "#f2b48c", "#ffd0a8", "#ffe6c8", "#fff4e4"];
  const SKIN_B = ["#40201c", "#6e3a28", "#9a5636", "#bd7548", "#da9862", "#f0bc88", "#ffdcb4"];
  const creases = both(noise(0.7, 0.09), speck(0.025));
  const handA = mat(SKIN_A, creases, 0.01, 0.9);
  const handB = mat(SKIN_B, creases, 0.01, 0.9);
  const knit = (u, v, X, Y) => ((Y % 4 === 0) ? -0.1 : ((X + (Y >> 2)) % 3 === 0 ? 0.08 : 0)) + (vn(u * 0.5, v * 0.5) - 0.5) * 0.1;
  const blue = mat(["#121a44", "#1e2f6a", "#2c4fa8", "#4580dc", "#72b4f5", "#c0e0ff"], knit, -0.03, 0.95);
  const red = mat(["#440a1c", "#7a1426", "#b32034", "#e03a3e", "#ff6a55", "#ffb0a0"], knit, -0.03, 0.95);
  const nailA = mat(["#d98d7a", "#f2a89c", "#ffc4bc", "#fff0e8"], null, 0.06, 1.1);
  const nailB = mat(["#b0705c", "#d8a088", "#f8d0b0", "#fff0e0"], null, 0.04, 1.1);
  const fists = bake(() => {
    part(() => tube([[10, 57], [21, 44]], 6, blue));
    part(() => tube([[57, 57], [46, 44]], 6, red));
    for (const [a, b] of [[[13, 46], [23, 52]], [[14.4, 44.6], [24.4, 50.6]]]) line(a[0], a[1], b[0], b[1], "#ffffff", 0.55);
    for (const [a, b] of [[[54, 46], [44, 52]], [[52.6, 44.6], [42.6, 50.6]]]) line(a[0], a[1], b[0], b[1], "#ffffff", 0.55);
    rot(0, 0, 0, 0, -5);
    part(() => tube([[21, 50], [25, 47]], 5, handA));
    part(() => tube([[47, 50], [43, 47]], 5, handB));
    part(() => ell(27, 45, 11, 10, handA));
    part(() => ell(41, 45, 11, 10, handB));
    for (let i = 0; i < 4; i++) {
      const y = 41 + i * 5;
      part(() => tube([[41, y + 1], [35.6, y + 0.4], [30 - (i === 3 ? -2 : 0), y]], 2.4, handB), "#4a2018");
      part(() => tube([[24, y + 3], [30, y + 3.2], [36 - (i === 3 ? 2 : 0), y + 3]], 2.4, handA), "#8a4030");
      const ex = 36 - (i === 3 ? 2 : 0);
      ell(ex - 0.2, y + 2.7, 1.3, 1.25, nailA);
      line(27.4, y + 1.6, 27.8, y + 4.4, "#b86a52", 0.35);
      line(39, y - 0.6, 38.8, y + 1, "#6e3a28", 0.35);
    }
    rot();
  });

  function scene(f) {
    const pin = sm(f, 24, 30) - sm(f, 42, 47);
    const free = 1 - pin;
    const w = f / 48 * TAU;
    const shake = pin > 0.9 ? (f % 2) : 0;
    put(fists);
    rot(0, 0, 0, 0, -5);
    const lx = 30 + 7 * Math.sin(w * 3), ly = 20 + 5 * Math.cos(w * 4);
    const rx = 39 + 7 * Math.sin(w * 3 + 2.2), ry = 19 + 5 * Math.cos(w * 4 + 2);
    const aTip = [lx * free + 43 * pin, ly * free + 29 * pin + shake];
    const bTip = [rx * free + 38 * pin, ry * free + 34 * pin + shake];
    const thumb = (base, mid, tip, skin, nail, dx, line1) => {
      part(() => tube([base, [(base[0] + mid[0]) / 2, (base[1] + mid[1]) / 2], mid, [(mid[0] + tip[0]) / 2, (mid[1] + tip[1]) / 2], tip], [5.2, 3.8], skin));
      ell(tip[0] + dx, tip[1] - 0.5, 2, 2.5, nail);
      dot(tip[0] + dx - 0.6, tip[1] - 1.6, "#fff6f0", 0.45);
      const ux = tip[0] - mid[0], uy = tip[1] - mid[1], l = Math.hypot(ux, uy) || 1;
      for (const k of [0, 1.3]) {
        const cx = mid[0] + ux / l * k, cy = mid[1] + uy / l * k;
        line(cx - uy / l * 2.4, cy + ux / l * 2.4, cx + uy / l * 1.6, cy - ux / l * 1.6, line1, 0.35);
      }
    };
    thumb([47, 40], [48 - 2 * pin, 31 + 4 * pin], bTip, handB, nailB, -0.5, "#6e3a28");
    thumb([21, 40], [22 + 6 * pin, 30 - 7 * pin], aTip, handA, nailA, 0.5, "#b86a52");
    rot();
    if (pin > 0.9) {
      const k = (f >> 1) % 2;
      for (const [x, y, dx, dy] of [[52, 27, 1, -0.4], [50, 19, 0.8, -1], [56, 33, 1, 0.2]]) {
        line(x + dx * k, y + dy * k, x + dx * (k + 4), y + dy * (k + 4), "#ff8a1e", 1.2);
        line(x + dx * (k + 0.6), y + dy * (k + 0.6), x + dx * (k + 3), y + dy * (k + 3), "#ffcb3d", 0.45);
      }
      spark(36, 16, 2 + k, "#ffcb3d", "#fff09a");
    } else if (pin < 0.1) {
      arc(30 - (f % 4), 30, 22, 22, -2.3, -1.58, "#8fa0c8", 0.6);
      arc(39 + (f % 4), 30, 22, 22, -1.56, -0.84, "#8fa0c8", 0.6);
    }
  }

  return function(frame = 0) {
    screen.fill(0);
    data = tgt = screen;
    T = null;
    scene(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return thumb_wrestling_hi;
},
function(){
const chalk_art_hi = (() => {
  // 地面のチョーク落書き　12fps・48コマ
  const N = 164, Z = N / 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const L = new Uint32Array(N * N);
  let data = screen, tgt = screen, T = null, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const P = u => (u + 2.5) * Z - 0.5;
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (r + 0.5) | ((g + 0.5) << 8) | ((u + 0.5) << 16)) >>> 0;
  }
  function ramp(list, steps = 22) {
    const src = list.map(col), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];
  function pick(r, v, X, Y) {
    const k = (v * (r.length - 1) + BAYER[(Y & 3) * 4 + (X & 3)] * 0.9 + 0.5) | 0;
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

  // 質感：明るさへの加算値を返す
  const noise = (s, a) => (u, v) => (vn(u * s, v * s) - 0.5) * a;
  const speck = a => (u, v, X, Y) => { const h = h2(X, Y); return h > 0.9 ? a : h < 0.1 ? -a : 0; };
  const wood = (a, up) => (u, v) => {
    const p = up ? u : v, q = up ? v : u;
    const s = Math.sin(p * 2.6 + vn(q * 0.12, p * 0.5) * 7);
    return (s > 0.82 ? -a : s < -0.9 ? a * 0.6 : 0) + (vn(q * 0.3, p * 2.4) - 0.5) * a;
  };
  const cloth = a => (u, v, X, Y) => ((X + Y) % 4 === 0 ? -a : (X - Y + 164) % 4 === 0 ? a * 0.7 : 0) + (vn(u * 0.4, v * 0.4) - 0.5) * a;
  const brushed = a => (u, v, X, Y) => (vn(X * 0.09, Y * 0.8) - 0.5) * a;
  const chrome = a => (u, v, X, Y, nx, ny) => Math.sin(nx * 5.5 + ny * 3.5) * a + (vn(X * 0.1, Y * 0.7) - 0.5) * a * 0.6;
  const gloss = a => (u, v, X, Y, nx, ny) => {
    const d = (nx + 0.46) * (nx + 0.46) + (ny + 0.5) * (ny + 0.5);
    return d < 0.09 ? a * (1 - d / 0.09) : (nx * 0.7 + ny * 0.7 > 0.62 ? a * 0.25 : 0);
  };
  const both = (f, g) => (u, v, X, Y, nx, ny) => f(u, v, X, Y, nx, ny) + g(u, v, X, Y, nx, ny);
  // 材質：色の並び（暗→明）から陰影つきの塗りを作る
  function mat(list, tex, bias = 0, gain = 1) {
    const r = ramp(list);
    return (nx, ny, nz, u, v, X, Y) => {
      let l = 0.6 + bias - gain * (0.32 * nx + 0.4 * ny) + 0.3 * gain * (nz - 1);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(r, l, X, Y);
    };
  }
  const flat = c => { const k = col(c); return () => k; };
  const paint = s => (typeof s === "string" ? flat(s) : s);

  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, Math.floor(P(a))), xb = Math.min(N - 2, Math.ceil(P(e)));
    const ya = Math.max(1, Math.floor(P(b))), yb = Math.min(N - 2, Math.ceil(P(f)));
    if (xa > xb || ya > yb) return;
    if (tgt === L) grow(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = (Y + 0.5) / Z - 2.5;
      for (let X = xa; X <= xb; X++) {
        const u = (X + 0.5) / Z - 2.5;
        let lu = u, lv = v;
        if (T) {
          const dx = u - T.ox - T.tx, dy = v - T.oy - T.ty;
          lu = T.ox + dx * T.c + dy * T.s;
          lv = T.oy - dx * T.s + dy * T.c;
        }
        const c = fn(lu, lv, X, Y);
        if (c) tgt[Y * N + X] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, s) {
    const f = paint(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, X, Y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(nx, ny, Math.sqrt(1 - d), u, v, X, Y);
    });
  }
  // 多角形。縁から bev の幅だけ面取りの陰影がつく
  function poly(p, s, bev = 1.4) {
    const f = paint(s), n = p.length;
    let a = 999, b = 999, e = -999, g = -999, mx = 0, my = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]);
      mx += q[0] / n; my += q[1] / n;
    }
    const w = Math.max(1, e - a), h = Math.max(1, g - b);
    area(a, b, e, g, (u, v, X, Y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi;
        const t = clamp(((u - xi) * dx + (v - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - u, py = yi + dy * t - v, d = px * px + py * py;
        if (d < best) { best = d; ox = px; oy = py; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best);
      let nx = (u - mx) / w * 0.3, ny = (v - my) / h * 0.4;
      if (d < bev && d > 1e-6) {
        const k = (1 - d / bev) * 0.85 / d;
        nx += ox * k; ny += oy * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 16bit と同じ升目指定の角丸板（x,y は左上の升、w,h は升の数）
  function box(x, y, w, h, s, r = 0.6, bev = 1.2) {
    const f = paint(s), cx = x - 0.5 + w / 2, cy = y - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(cx - hw, cy - hh, cx + hw, cy + hh, (u, v, X, Y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - hw + r, qy = Math.abs(dv) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, out = Math.sqrt(ax * ax + ay * ay);
      const d = out + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let nx = du / hw * 0.16, ny = dv / hh * 0.22;
      if (d > -bev) {
        const k = (1 + d / bev) * 0.8;
        let gx, gy;
        if (out > 0) { gx = ax / out; gy = ay / out; } else { gx = qx > qy ? 1 : 0; gy = 1 - gx; }
        nx += (du < 0 ? -gx : gx) * k; ny += (dv < 0 ? -gy : gy) * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 太さのある折れ線（丸い棒の陰影）。塗りには線に沿った長さと左右(-1〜1)も渡す
  const near = new Float32Array(N * N), stamp = new Uint32Array(N * N), segAt = new Uint8Array(N * N);
  let epoch = 0;
  function tube(p, r, s) {
    const f = paint(s);
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const n = p.length - 1, q = p.map(a => fwd(a[0], a[1])), keep = T;
    T = null; epoch++;
    const seg = [];
    let len = 0;
    for (let i = 0; i < n; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay;
      const ra = r0 + (r1 - r0) * i / n, rb = r0 + (r1 - r0) * (i + 1) / n, l = Math.sqrt(dx * dx + dy * dy);
      seg.push({ ax, ay, dx, dy, ra, rb, l, len, l2: dx * dx + dy * dy || 1 });
      len += l;
    }
    let lo = N, hi = N, ri = -1, bi = -1;
    for (let i = 0; i < n; i++) {
      const g = seg[i], R = Math.max(g.ra, g.rb);
      area(Math.min(g.ax, g.ax + g.dx) - R, Math.min(g.ay, g.ay + g.dy) - R, Math.max(g.ax, g.ax + g.dx) + R, Math.max(g.ay, g.ay + g.dy) + R, (u, v, X, Y) => {
        const t = clamp(((u - g.ax) * g.dx + (v - g.ay) * g.dy) / g.l2, 0, 1);
        const ox = u - g.ax - g.dx * t, oy = v - g.ay - g.dy * t, rr = g.ra + (g.rb - g.ra) * t;
        const d = (ox * ox + oy * oy) / (rr * rr), k = Y * N + X;
        if (d > 1 || (stamp[k] === epoch && near[k] <= d)) return 0;
        stamp[k] = epoch; near[k] = d;
        const nx = ox / rr, ny = oy / rr, side = (g.dx * oy - g.dy * ox) / (Math.sqrt(g.l2) * rr);
        return f(nx, ny, Math.sqrt(Math.max(0, 1 - d)), u, v, X, Y, g.len + g.l * t, side);
      });
    }
    T = keep;
  }
  function set(X, Y, k) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) {
      tgt[Y * N + X] = k;
      if (tgt === L) grow(X, Y, X, Y);
    }
  }
  function disc(X, Y, r, k) {
    if (r <= 0.75) { set(Math.round(X), Math.round(Y), k); return; }
    for (let y = Math.ceil(Y - r); y <= Y + r; y++) {
      for (let x = Math.ceil(X - r); x <= X + r; x++) if ((x - X) * (x - X) + (y - Y) * (y - Y) <= r * r) set(x, y, k);
    }
  }
  // 細線・粒（w,r は升単位）
  function line(x0, y0, x1, y1, c, w = 0.8) {
    const a = fwd(x0, y0), b = fwd(x1, y1), k = col(c);
    const ax = P(a[0]), ay = P(a[1]), dx = P(b[0]) - ax, dy = P(b[1]) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) disc(ax + dx * i / n, ay + dy * i / n, w * Z / 2, k);
  }
  function dot(x, y, c, r = 0.5) {
    const a = fwd(x, y);
    disc(P(a[0]), P(a[1]), r * Z, col(c));
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 0.8) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    const X = Math.round(P(x)), Y = Math.round(P(y)), a = col(c), b = col(c2), R = Math.round((r + 0.4) * Z);
    disc(X, Y, 1.2, b);
    for (let i = 2; i <= R; i++) {
      const k = i > R * 0.55 ? a : b;
      set(X - i, Y, k); set(X + i, Y, k); set(X, Y - i, k); set(X, Y + i, k);
    }
    if (r >= 1) { set(X - 2, Y - 2, a); set(X + 2, Y - 2, a); set(X - 2, Y + 2, a); set(X + 2, Y + 2, a); }
  }
  const ink = c => (0xff000000 | (20 + (c & 255) * 0.22) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | ((34 + ((c >> 16) & 255) * 0.22) << 16)) >>> 0;
  // 部品ごとに 1px の輪郭をつけて重ねる（oc: 色指定 / null で輪郭なし）
  function part(fn, oc) {
    tgt = L; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    tgt = data;
    if (bx1 < 0) return;
    const k = oc ? col(oc) : 0;
    for (let Y = Math.max(1, by0 - 1); Y <= Math.min(N - 2, by1 + 1); Y++) {
      for (let X = Math.max(1, bx0 - 1); X <= Math.min(N - 2, bx1 + 1); X++) {
        const i = Y * N + X, c = L[i];
        if (c) data[i] = c;
        else if (oc !== null) {
          const n = L[i - 1] || L[i + 1] || L[i - N] || L[i + N];
          if (n) data[i] = k || ink(n);
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) L.fill(0, Y * N + bx0, Y * N + bx1 + 1);
  }
  // 動かない絵を一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint32Array(N * N), keep = T;
    T = null; data = tgt = buf;
    fn();
    data = tgt = screen; T = keep;
    let x0 = N, y0 = N, x1 = -1, y1 = -1, n = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      n++;
    }
    const at = new Int32Array(n), val = new Uint32Array(n);
    for (let i = 0, k = 0; i < N * N; i++) if (buf[i]) { at[k] = i; val[k++] = buf[i]; }
    return { buf, at, val, x0, y0, x1, y1 };
  }
  function put(S, du = 0, dv = 0, vmax = 99) {
    const limit = Math.round(P(vmax)) * N;
    const dx = Math.round(du * Z), dy = Math.round(dv * Z), off = dy * N + dx;
    const safe = S.x0 + dx > 0 && S.x1 + dx < N - 1 && S.y0 + dy > 0 && S.y1 + dy < N - 1;
    for (let k = 0; k < S.at.length; k++) {
      const i = S.at[k];
      if (!safe) {
        const x = i % N + dx, y = ((i / N) | 0) + dy;
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      }
      if (i + off < limit) data[i + off] = S.val[k];
    }
  }
  // 焼いた絵を回転して重ねる（支点 ou,ov）
  function spin(S, a, ou, ov, du = 0, dv = 0) {
    const ox = P(ou), oy = P(ov), tx = du * Z, ty = dv * Z, c = Math.cos(a), s = Math.sin(a);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? S.x1 : S.x0) - ox, py = (k & 2 ? S.y1 : S.y0) - oy;
      const x = ox + tx + px * c - py * s, y = oy + ty + px * s + py * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(N - 2, Math.ceil(y1)); Y++) {
      for (let X = Math.max(1, Math.floor(x0)); X <= Math.min(N - 2, Math.ceil(x1)); X++) {
        const dx = X - ox - tx, dy = Y - oy - ty;
        const sx = Math.round(ox + dx * c + dy * s), sy = Math.round(oy - dx * s + dy * c);
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const v = S.buf[sy * N + sx];
        if (v) data[Y * N + X] = v;
      }
    }
  }
  // 縦向きの円筒（box と同じ升指定）
  function cyl(x, y, w, h, list, tex, r = 0.6) {
    const rp = ramp(list);
    box(x, y, w, h, (nx, ny, nz, u, v, X, Y) => {
      const s = (u - x + 0.5) / w;
      let l = 1 - Math.abs(s - 0.32) * 1.35 - (Math.abs(ny) > 0.5 ? ny * 0.14 : 0);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(rp, l, X, Y);
    }, r, 0.5);
  }

  const PAVE = ["#34384a", "#4a4e62", "#63687e", "#7a8096", "#949ab0", "#b4bace", "#d4d8e6"];
  const paveR = ramp(PAVE, 26);
  // 舗石の質感：大きなむら・砂粒・小石
  const paving = bias => (nx, ny, nz, u, v, X, Y) => {
    const h = h2(X, Y);
    let l = bias - 0.2 * nx - 0.3 * ny + (vn(u * 0.18, v * 0.18) - 0.5) * 0.14 + (vn(u * 0.9, v * 0.9) - 0.5) * 0.12;
    if (h > 0.94) l += 0.17;
    else if (h < 0.06) l -= 0.15;
    return pick(paveR, l, X, Y);
  };
  // チョークの線：ところどころ舗石が透ける
  function chalk(x0, y0, x1, y1, c, w = 0.95) {
    const k = col(c), ax = P(x0), ay = P(y0), dx = P(x1) - ax, dy = P(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)))), r = w * Z / 2;
    for (let i = 0; i <= n; i++) {
      const X = ax + dx * i / n, Y = ay + dy * i / n;
      for (let y = Math.ceil(Y - r); y <= Y + r; y++) {
        for (let x = Math.ceil(X - r); x <= X + r; x++) if (h2(x * 3 + 1, y * 7 + 5) > 0.17) set(x, y, k);
      }
    }
  }
  const ring = (cx, cy, r, c, w) => {
    const n = Math.ceil(r * 5);
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU, b = (i + 1) / n * TAU;
      chalk(cx + r * Math.cos(a), cy + r * Math.sin(a), cx + r * Math.cos(b), cy + r * Math.sin(b), c, w);
    }
  };
  const ground = bake(() => {
    part(() => {
      poly([[5, 56], [63, 56], [63, 62], [5, 62]], paving(0.22), 1);
      line(5, 60.6, 63, 60.6, "#34384a", 0.6);
    });
    part(() => poly([[11, 6], [57, 6], [63, 56], [5, 56]], paving(0.5), 1.2));
    line(11.5, 6.4, 56.5, 6.4, "#d4d8e6", 0.6);
    line(8, 31, 61, 31, "#4a4e62", 0.55);
    line(8, 31.8, 61, 31.8, "#949ab0", 0.45);
    line(34, 32, 34.2, 55.6, "#4a4e62", 0.55);
    line(33, 7, 34, 30.6, "#4a4e62", 0.55);
    for (const [a, b, c, d] of [[50, 8, 47, 13], [47, 13, 49, 17], [12, 52, 17, 55], [58, 48, 55, 52]]) line(a, b, c, d, "#4a4e62", 0.35);
    line(10, 58, 14, 60, "#63687e", 0.6);
    line(40, 58, 41, 61.6, "#34384a", 0.6);
  });
  const drawings = [0, 1].map(k => bake(() => {
    const sun = "#ffe040";
    ring(18, 16, 5, sun, 1.1);
    ring(18, 16, 3.9, "#ffb830", 0.8);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + (k ? 0.39 : 0);
      chalk(18 + 6.8 * Math.cos(a), 16 + 6.8 * Math.sin(a), 18 + 9.4 * Math.cos(a), 16 + 9.4 * Math.sin(a), sun);
    }
    dot(16.2, 15, sun, 0.65);
    dot(19.8, 15, sun, 0.65);
    chalk(16, 17.6, 17.2, 18.8, sun, 0.7);
    chalk(17.2, 18.8, 18.8, 18.8, sun, 0.7);
    chalk(18.8, 18.8, 20, 17.6, sun, 0.7);
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 - 1.57;
      ring(18 + 5 * Math.cos(a), 40 + 5 * Math.sin(a), 3, "#ff8cc4", 0.9);
      chalk(18 + 3.6 * Math.cos(a), 40 + 3.6 * Math.sin(a), 18 + 6 * Math.cos(a), 40 + 6 * Math.sin(a), "#ffc0e0", 0.7);
    }
    for (let y = 39; y <= 41.6; y += 0.8) chalk(16.4, y, 19.6, y - 0.4, "#ffe040");
    chalk(18.4, 48, 18.4, 54.4, "#7ce870", 1.4);
    for (const s of [-1, 1]) {
      chalk(18.4, 52, 18.4 + s * 5.6, 49, "#4cc860");
      chalk(18.4, 53, 18.4 + s * 5.6, 49, "#7ce870", 0.7);
    }
    const W = "#ffffff";
    chalk(39, 41, 39, 53, W);
    chalk(58, 41, 58, 53, W);
    chalk(39, 53, 58, 53, W);
    chalk(39, 42, 58, 42, W);
    for (const d of [0, 1.1]) {
      chalk(36, 43 + d, 48, 34 + d, "#ff7a60");
      chalk(48, 34 + d, 61, 43 + d, "#ff7a60");
    }
    chalk(45, 53, 45, 46, "#ffc060");
    chalk(45, 46, 50, 46, "#ffc060");
    chalk(50, 46, 50, 53, "#ffc060");
    dot(48.6, 50, "#ffc060", 0.55);
    for (const [a, b, c, d] of [[52, 45, 56, 45], [56, 45, 56, 49], [56, 49, 52, 49], [52, 49, 52, 45], [54, 45, 54, 49], [52, 47, 56, 47]]) chalk(a, b, c, d, "#80d8ff", 0.65);
    chalk(54, 36.4, 54, 33, W, 0.7);
    chalk(54, 33, 57, 33, W, 0.7);
    chalk(57, 33, 57, 39, W, 0.7);
  }));
  const rainbow = ["#ff5a5a", "#ffa040", "#ffe850", "#6ce870", "#58c0ff", "#c088ff"].map(col);
  const loose = bake(() => {
    part(() => tube([[26, 52], [31, 54]], 1.6, mat(["#7a2448", "#a8385c", "#f5809a", "#ffadbb", "#ffe0e8"], speck(0.1), 0, 1)));
    part(() => tube([[9, 53], [13, 51]], 1.4, mat(["#1c5030", "#2e7a46", "#4fae4e", "#85d45c", "#d0f8b0"], speck(0.1), 0, 1)));
    for (const [x, y, c] of [[24.4, 53.4, "#f5809a"], [32.6, 55.4, "#ffadbb"], [14.8, 52.2, "#85d45c"], [23, 51.6, "#ffadbb"]]) dot(x, y, c, 0.35);
  });
  const stick = mat(["#1c3a8a", "#2a68cc", "#38a8f0", "#7ce4ff", "#e6ffff"], speck(0.08), 0, 1.1);

  function scene(f) {
    put(ground);
    put(drawings[f % 24 < 12 ? 0 : 1]);
    // 描き足される虹
    const t = (f + 22) % 48;
    const prog = sm(t, 0, 36);
    const fade = sm(t, 42, 48);
    const cx = 43, cy = 28;
    const ends = rainbow.map((c, i) => Math.PI + Math.PI * sm(prog, i * 0.06, 0.7 + i * 0.06));
    area(cx - 18, cy - 18, cx + 18, cy, (u, v, X, Y) => {
      const dx = u - cx, dy = v - cy, r = Math.sqrt(dx * dx + dy * dy);
      const i = Math.floor((17.9 - r) / 1.9);
      if (i < 0 || i > 5 || dy > 0) return 0;
      if (Math.atan2(dy, dx) + TAU > ends[i]) return 0;
      const n = h2(X * 5 + 3, Y * 3 + 11);
      if (n < 0.14 || n < fade * 1.02) return 0;
      return n > 0.93 ? mix(rainbow[i], 0xffffffff, 0.65) : rainbow[i];
    });
    // チョーク
    const lead = Math.PI + Math.PI * sm(prog, 0, 0.7);
    const tail = Math.PI + Math.PI * prog;
    const tip = t < 36 ? [cx + 16 * Math.cos(prog < 0.7 ? lead : tail), cy + 16 * Math.sin(prog < 0.7 ? lead : tail)] : [56, 28];
    put(loose);
    part(() => tube([[tip[0] + 1, tip[1] - 1], [tip[0] + 3, tip[1] - 7]], 2.2, stick));
    line(tip[0] + 0.6, tip[1] - 3, tip[0] + 2, tip[1] - 6.6, "#e6ffff", 0.45);
    if (t < 36 && f % 4 < 2) {
      dot(tip[0] - 2, tip[1] + 2, "#ffffff", 0.4);
      dot(tip[0] + 2, tip[1] + 3, "#ffffff", 0.4);
      dot(tip[0] - 3.4, tip[1] + 0.4, "#e6ffff", 0.25);
    }
  }

  return function(frame = 0) {
    screen.fill(0);
    data = tgt = screen;
    T = null;
    scene(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chalk_art_hi;
},
function(){
const trouser_press_hi = (() => {
  // ズボンプレッサー　12fps・48コマ
  const N = 164, Z = N / 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const L = new Uint32Array(N * N);
  let data = screen, tgt = screen, T = null, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const P = u => (u + 2.5) * Z - 0.5;
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (r + 0.5) | ((g + 0.5) << 8) | ((u + 0.5) << 16)) >>> 0;
  }
  function ramp(list, steps = 22) {
    const src = list.map(col), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];
  function pick(r, v, X, Y) {
    const k = (v * (r.length - 1) + BAYER[(Y & 3) * 4 + (X & 3)] * 0.9 + 0.5) | 0;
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

  // 質感：明るさへの加算値を返す
  const noise = (s, a) => (u, v) => (vn(u * s, v * s) - 0.5) * a;
  const speck = a => (u, v, X, Y) => { const h = h2(X, Y); return h > 0.9 ? a : h < 0.1 ? -a : 0; };
  const wood = (a, up) => (u, v) => {
    const p = up ? u : v, q = up ? v : u;
    const s = Math.sin(p * 2.6 + vn(q * 0.12, p * 0.5) * 7);
    return (s > 0.82 ? -a : s < -0.9 ? a * 0.6 : 0) + (vn(q * 0.3, p * 2.4) - 0.5) * a;
  };
  const cloth = a => (u, v, X, Y) => ((X + Y) % 4 === 0 ? -a : (X - Y + 164) % 4 === 0 ? a * 0.7 : 0) + (vn(u * 0.4, v * 0.4) - 0.5) * a;
  const brushed = a => (u, v, X, Y) => (vn(X * 0.09, Y * 0.8) - 0.5) * a;
  const chrome = a => (u, v, X, Y, nx, ny) => Math.sin(nx * 5.5 + ny * 3.5) * a + (vn(X * 0.1, Y * 0.7) - 0.5) * a * 0.6;
  const gloss = a => (u, v, X, Y, nx, ny) => {
    const d = (nx + 0.46) * (nx + 0.46) + (ny + 0.5) * (ny + 0.5);
    return d < 0.09 ? a * (1 - d / 0.09) : (nx * 0.7 + ny * 0.7 > 0.62 ? a * 0.25 : 0);
  };
  const both = (f, g) => (u, v, X, Y, nx, ny) => f(u, v, X, Y, nx, ny) + g(u, v, X, Y, nx, ny);
  // 材質：色の並び（暗→明）から陰影つきの塗りを作る
  function mat(list, tex, bias = 0, gain = 1) {
    const r = ramp(list);
    return (nx, ny, nz, u, v, X, Y) => {
      let l = 0.6 + bias - gain * (0.32 * nx + 0.4 * ny) + 0.3 * gain * (nz - 1);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(r, l, X, Y);
    };
  }
  const flat = c => { const k = col(c); return () => k; };
  const paint = s => (typeof s === "string" ? flat(s) : s);

  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, Math.floor(P(a))), xb = Math.min(N - 2, Math.ceil(P(e)));
    const ya = Math.max(1, Math.floor(P(b))), yb = Math.min(N - 2, Math.ceil(P(f)));
    if (xa > xb || ya > yb) return;
    if (tgt === L) grow(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = (Y + 0.5) / Z - 2.5;
      for (let X = xa; X <= xb; X++) {
        const u = (X + 0.5) / Z - 2.5;
        let lu = u, lv = v;
        if (T) {
          const dx = u - T.ox - T.tx, dy = v - T.oy - T.ty;
          lu = T.ox + dx * T.c + dy * T.s;
          lv = T.oy - dx * T.s + dy * T.c;
        }
        const c = fn(lu, lv, X, Y);
        if (c) tgt[Y * N + X] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, s) {
    const f = paint(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, X, Y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(nx, ny, Math.sqrt(1 - d), u, v, X, Y);
    });
  }
  // 多角形。縁から bev の幅だけ面取りの陰影がつく
  function poly(p, s, bev = 1.4) {
    const f = paint(s), n = p.length;
    let a = 999, b = 999, e = -999, g = -999, mx = 0, my = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]);
      mx += q[0] / n; my += q[1] / n;
    }
    const w = Math.max(1, e - a), h = Math.max(1, g - b);
    area(a, b, e, g, (u, v, X, Y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi;
        const t = clamp(((u - xi) * dx + (v - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - u, py = yi + dy * t - v, d = px * px + py * py;
        if (d < best) { best = d; ox = px; oy = py; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best);
      let nx = (u - mx) / w * 0.3, ny = (v - my) / h * 0.4;
      if (d < bev && d > 1e-6) {
        const k = (1 - d / bev) * 0.85 / d;
        nx += ox * k; ny += oy * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 16bit と同じ升目指定の角丸板（x,y は左上の升、w,h は升の数）
  function box(x, y, w, h, s, r = 0.6, bev = 1.2) {
    const f = paint(s), cx = x - 0.5 + w / 2, cy = y - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(cx - hw, cy - hh, cx + hw, cy + hh, (u, v, X, Y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - hw + r, qy = Math.abs(dv) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, out = Math.sqrt(ax * ax + ay * ay);
      const d = out + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let nx = du / hw * 0.16, ny = dv / hh * 0.22;
      if (d > -bev) {
        const k = (1 + d / bev) * 0.8;
        let gx, gy;
        if (out > 0) { gx = ax / out; gy = ay / out; } else { gx = qx > qy ? 1 : 0; gy = 1 - gx; }
        nx += (du < 0 ? -gx : gx) * k; ny += (dv < 0 ? -gy : gy) * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 太さのある折れ線（丸い棒の陰影）。塗りには線に沿った長さと左右(-1〜1)も渡す
  const near = new Float32Array(N * N), stamp = new Uint32Array(N * N), segAt = new Uint8Array(N * N);
  let epoch = 0;
  function tube(p, r, s) {
    const f = paint(s);
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const n = p.length - 1, q = p.map(a => fwd(a[0], a[1])), keep = T;
    T = null; epoch++;
    const seg = [];
    let len = 0;
    for (let i = 0; i < n; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay;
      const ra = r0 + (r1 - r0) * i / n, rb = r0 + (r1 - r0) * (i + 1) / n, l = Math.sqrt(dx * dx + dy * dy);
      seg.push({ ax, ay, dx, dy, ra, rb, l, len, l2: dx * dx + dy * dy || 1 });
      len += l;
    }
    let lo = N, hi = N, ri = -1, bi = -1;
    for (let i = 0; i < n; i++) {
      const g = seg[i], R = Math.max(g.ra, g.rb);
      area(Math.min(g.ax, g.ax + g.dx) - R, Math.min(g.ay, g.ay + g.dy) - R, Math.max(g.ax, g.ax + g.dx) + R, Math.max(g.ay, g.ay + g.dy) + R, (u, v, X, Y) => {
        const t = clamp(((u - g.ax) * g.dx + (v - g.ay) * g.dy) / g.l2, 0, 1);
        const ox = u - g.ax - g.dx * t, oy = v - g.ay - g.dy * t, rr = g.ra + (g.rb - g.ra) * t;
        const d = (ox * ox + oy * oy) / (rr * rr), k = Y * N + X;
        if (d > 1 || (stamp[k] === epoch && near[k] <= d)) return 0;
        stamp[k] = epoch; near[k] = d;
        const nx = ox / rr, ny = oy / rr, side = (g.dx * oy - g.dy * ox) / (Math.sqrt(g.l2) * rr);
        return f(nx, ny, Math.sqrt(Math.max(0, 1 - d)), u, v, X, Y, g.len + g.l * t, side);
      });
    }
    T = keep;
  }
  function set(X, Y, k) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) {
      tgt[Y * N + X] = k;
      if (tgt === L) grow(X, Y, X, Y);
    }
  }
  function disc(X, Y, r, k) {
    if (r <= 0.75) { set(Math.round(X), Math.round(Y), k); return; }
    for (let y = Math.ceil(Y - r); y <= Y + r; y++) {
      for (let x = Math.ceil(X - r); x <= X + r; x++) if ((x - X) * (x - X) + (y - Y) * (y - Y) <= r * r) set(x, y, k);
    }
  }
  // 細線・粒（w,r は升単位）
  function line(x0, y0, x1, y1, c, w = 0.8) {
    const a = fwd(x0, y0), b = fwd(x1, y1), k = col(c);
    const ax = P(a[0]), ay = P(a[1]), dx = P(b[0]) - ax, dy = P(b[1]) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) disc(ax + dx * i / n, ay + dy * i / n, w * Z / 2, k);
  }
  function dot(x, y, c, r = 0.5) {
    const a = fwd(x, y);
    disc(P(a[0]), P(a[1]), r * Z, col(c));
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 0.8) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    const X = Math.round(P(x)), Y = Math.round(P(y)), a = col(c), b = col(c2), R = Math.round((r + 0.4) * Z);
    disc(X, Y, 1.2, b);
    for (let i = 2; i <= R; i++) {
      const k = i > R * 0.55 ? a : b;
      set(X - i, Y, k); set(X + i, Y, k); set(X, Y - i, k); set(X, Y + i, k);
    }
    if (r >= 1) { set(X - 2, Y - 2, a); set(X + 2, Y - 2, a); set(X - 2, Y + 2, a); set(X + 2, Y + 2, a); }
  }
  const ink = c => (0xff000000 | (20 + (c & 255) * 0.22) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | ((34 + ((c >> 16) & 255) * 0.22) << 16)) >>> 0;
  // 部品ごとに 1px の輪郭をつけて重ねる（oc: 色指定 / null で輪郭なし）
  function part(fn, oc) {
    tgt = L; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    tgt = data;
    if (bx1 < 0) return;
    const k = oc ? col(oc) : 0;
    for (let Y = Math.max(1, by0 - 1); Y <= Math.min(N - 2, by1 + 1); Y++) {
      for (let X = Math.max(1, bx0 - 1); X <= Math.min(N - 2, bx1 + 1); X++) {
        const i = Y * N + X, c = L[i];
        if (c) data[i] = c;
        else if (oc !== null) {
          const n = L[i - 1] || L[i + 1] || L[i - N] || L[i + N];
          if (n) data[i] = k || ink(n);
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) L.fill(0, Y * N + bx0, Y * N + bx1 + 1);
  }
  // 動かない絵を一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint32Array(N * N), keep = T;
    T = null; data = tgt = buf;
    fn();
    data = tgt = screen; T = keep;
    let x0 = N, y0 = N, x1 = -1, y1 = -1, n = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      n++;
    }
    const at = new Int32Array(n), val = new Uint32Array(n);
    for (let i = 0, k = 0; i < N * N; i++) if (buf[i]) { at[k] = i; val[k++] = buf[i]; }
    return { buf, at, val, x0, y0, x1, y1 };
  }
  function put(S, du = 0, dv = 0, vmax = 99) {
    const limit = Math.round(P(vmax)) * N;
    const dx = Math.round(du * Z), dy = Math.round(dv * Z), off = dy * N + dx;
    const safe = S.x0 + dx > 0 && S.x1 + dx < N - 1 && S.y0 + dy > 0 && S.y1 + dy < N - 1;
    for (let k = 0; k < S.at.length; k++) {
      const i = S.at[k];
      if (!safe) {
        const x = i % N + dx, y = ((i / N) | 0) + dy;
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      }
      if (i + off < limit) data[i + off] = S.val[k];
    }
  }
  // 焼いた絵を回転して重ねる（支点 ou,ov）
  function spin(S, a, ou, ov, du = 0, dv = 0) {
    const ox = P(ou), oy = P(ov), tx = du * Z, ty = dv * Z, c = Math.cos(a), s = Math.sin(a);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? S.x1 : S.x0) - ox, py = (k & 2 ? S.y1 : S.y0) - oy;
      const x = ox + tx + px * c - py * s, y = oy + ty + px * s + py * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(N - 2, Math.ceil(y1)); Y++) {
      for (let X = Math.max(1, Math.floor(x0)); X <= Math.min(N - 2, Math.ceil(x1)); X++) {
        const dx = X - ox - tx, dy = Y - oy - ty;
        const sx = Math.round(ox + dx * c + dy * s), sy = Math.round(oy - dx * s + dy * c);
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const v = S.buf[sy * N + sx];
        if (v) data[Y * N + X] = v;
      }
    }
  }
  // 縦向きの円筒（box と同じ升指定）
  function cyl(x, y, w, h, list, tex, r = 0.6) {
    const rp = ramp(list);
    box(x, y, w, h, (nx, ny, nz, u, v, X, Y) => {
      const s = (u - x + 0.5) / w;
      let l = 1 - Math.abs(s - 0.32) * 1.35 - (Math.abs(ny) > 0.5 ? ny * 0.14 : 0);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(rp, l, X, Y);
    }, r, 0.5);
  }

  const WOOD = ["#3a1a10", "#5a2c1c", "#8a4826", "#b76e34", "#dc9a4e", "#f5c477", "#ffe4ac"];
  const NAVY = ["#0a0e24", "#141a3a", "#212c5c", "#334486", "#4c64ad", "#7890d0", "#a8c0f0"];
  const IRON = ["#353c58", "#4d5573", "#7d88a8", "#b4bed6", "#e6edfa", "#ffffff"];
  const woodFace = mat(WOOD, wood(0.14, true), 0.07, 0.9);
  const woodDoor = mat(WOOD, wood(0.13, true), 0.1, 1);
  const woodBack = mat(WOOD, wood(0.08, true), -0.2, 0.8);
  const metal = mat(IRON, both(chrome(0.12), gloss(0.3)), -0.02, 1.1);
  const navyR = ramp(NAVY, 24);
  const twill = (u, v, X, Y) => (((X + Y) % 3 === 0) ? -0.07 : 0.025) + (vn(u * 0.35, v * 0.12) - 0.5) * 0.16;
  const back = bake(() => {
    part(() => tube([[25, 52], [19, 61]], 2, metal));
    part(() => tube([[47, 52], [53, 61]], 2, metal));
    for (const x of [19, 53]) part(() => ell(x, 61.4, 2.4, 1.3, mat(IRON, null, -0.3, 1)));
    part(() => box(22, 56, 29, 3, metal, 1, 1));
    part(() => poly([[24, 5], [50, 5], [53, 8], [53, 53], [50, 55], [24, 55], [21, 53], [21, 8]], woodFace, 2.4));
    line(24, 5.6, 49, 5.6, "#ffe4ac", 0.55);
    part(() => poly([[27, 12], [47, 12], [47.6, 18], [48, 24], [47, 38], [46, 52], [39, 52], [38, 40], [37, 28], [36, 40], [35, 52], [28, 52], [27, 38], [26, 24], [26.4, 18]], (nx, ny, nz, u, v, X, Y) => {
      const l = 0.54 - (u - 37) * 0.012 - 0.3 * nx - 0.36 * ny + twill(u, v, X, Y);
      return pick(navyR, l, X, Y);
    }, 1.8));
    box(27, 12, 21, 3, mat(NAVY, twill, -0.14, 0.6), 0.3, 0.8);
    line(27, 12, 47, 12, "#7890d0", 0.6);
    for (let x = 28; x < 47; x += 1.6) dot(x, 14, "#4c64ad", 0.2);
    for (const x of [29.4, 33, 41, 44.6]) box(x, 12, 1.2, 3.4, mat(NAVY, null, 0.04, 1), 0.2, 0.5);
    box(36, 12, 3, 3, mat(["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"], null, 0.05, 1.2), 0.6, 1);
    dot(37, 13, "#5a3408", 0.55);
    line(37, 16, 37, 27, "#141a3a", 0.55);
    line(38.2, 16, 38.2, 22, "#4c64ad", 0.3);
    line(30, 16, 27, 20, "#141a3a", 0.55);
    line(44, 16, 47, 20, "#141a3a", 0.55);
    // 折り目
    for (const [a, b] of [[31, 31], [42, 43]]) {
      line(a, 20, b, 50, "#7890d0", 0.6);
      line(a + 0.9, 21, b + 0.9, 50, "#141a3a", 0.55);
    }
    for (const x of [28.6, 40]) line(x, 50.4, x + 5.4, 50.4, "#141a3a", 0.35);
  });
  const hinges = bake(() => {
    for (const y of [19, 37]) {
      part(() => box(20, y, 3, 6, metal, 0.8, 1));
      for (const d of [1, 4]) dot(21, y + d, "#353c58", 0.45);
    }
  });
  const dial = bake(() => {
    part(() => ell(48, 9, 2.3, 2.3, mat(["#4a0c1c", "#7a1426", "#e03a3e", "#ff6a55", "#ffa184"], gloss(0.4), 0, 1.2)));
    dot(47.3, 8.2, "#fff0e8", 0.4);
  });
  const steam = mat(["#8a94bc", "#a8b4d8", "#cdd8f0", "#eef4ff", "#ffffff"], noise(0.5, 0.2), 0.16, 0.8);

  function scene(f) {
    const c = -0.5 + 1.5 * (sm(f, 14, 21) - sm(f, 36, 43));
    put(back);
    if (c < 0) {
      const t = f < 14 ? f : f - 42;
      const gy = 20 + ((t + 8) % 20) * 1.6;
      spark(31, gy, 2, "#72b4f5");
      spark(42, 70 - gy, 1 + (f % 4 < 2 ? 1 : 0), "#72b4f5");
    }
    // 開閉する押さえ板
    const ex = 22 + 30 * c;
    const lift = (1 - Math.abs(c)) * 4;
    part(() => {
      poly([[21, 16], [ex, 16 - lift], [ex, 46 + lift], [21, 46]], c < 0 ? woodBack : woodDoor, c < 0 ? 1.4 : 2.2);
      if (c > 0.5) {
        for (const y of [23, 31, 39]) {
          line(24, y, ex - 4, y, "#8a4826", 0.55);
          line(24, y + 0.8, ex - 4, y + 0.8, "#f5c477", 0.4);
        }
        line(23, 17 - lift, 23, 45, "#f5c477", 0.6);
      }
    });
    if (Math.abs(c) > 0.3) {
      part(() => box(Math.round(c > 0 ? ex - 4 : ex + 2), 27, 3, 9, metal, 1.4, 1.2));
    }
    put(hinges);
    put(dial);
    // 湯気
    if (f >= 20 && f < 42) {
      for (let i = 0; i < 6; i++) {
        const u = ((f - 20 + i * 4) % 12) / 12;
        const side = i % 2 ? 1 : -1;
        const x = 37 + side * (17 + u * 6) + Math.sin(u * TAU + i) * 1.5;
        const y = 34 - (i >> 1) * 9 + 8 - u * 12;
        const r = u < 0.3 ? 2 : u < 0.7 ? 3 : 2.2;
        part(() => {
          ell(x, y, r, r - 0.6, steam);
          ell(x - side * r * 0.6, y + r * 0.45, r * 0.6, r * 0.5, steam);
        }, "#8a94bc");
      }
    }
  }

  return function(frame = 0) {
    screen.fill(0);
    data = tgt = screen;
    T = null;
    scene(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return trouser_press_hi;
},
function(){
const sensor_light_hi = (() => {
  // 人感センサーライト　12fps・48コマ
  const N = 164, Z = N / 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const L = new Uint32Array(N * N);
  let data = screen, tgt = screen, T = null, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const P = u => (u + 2.5) * Z - 0.5;
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (r + 0.5) | ((g + 0.5) << 8) | ((u + 0.5) << 16)) >>> 0;
  }
  function ramp(list, steps = 22) {
    const src = list.map(col), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];
  function pick(r, v, X, Y) {
    const k = (v * (r.length - 1) + BAYER[(Y & 3) * 4 + (X & 3)] * 0.9 + 0.5) | 0;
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

  // 質感：明るさへの加算値を返す
  const noise = (s, a) => (u, v) => (vn(u * s, v * s) - 0.5) * a;
  const speck = a => (u, v, X, Y) => { const h = h2(X, Y); return h > 0.9 ? a : h < 0.1 ? -a : 0; };
  const wood = (a, up) => (u, v) => {
    const p = up ? u : v, q = up ? v : u;
    const s = Math.sin(p * 2.6 + vn(q * 0.12, p * 0.5) * 7);
    return (s > 0.82 ? -a : s < -0.9 ? a * 0.6 : 0) + (vn(q * 0.3, p * 2.4) - 0.5) * a;
  };
  const cloth = a => (u, v, X, Y) => ((X + Y) % 4 === 0 ? -a : (X - Y + 164) % 4 === 0 ? a * 0.7 : 0) + (vn(u * 0.4, v * 0.4) - 0.5) * a;
  const brushed = a => (u, v, X, Y) => (vn(X * 0.09, Y * 0.8) - 0.5) * a;
  const chrome = a => (u, v, X, Y, nx, ny) => Math.sin(nx * 5.5 + ny * 3.5) * a + (vn(X * 0.1, Y * 0.7) - 0.5) * a * 0.6;
  const gloss = a => (u, v, X, Y, nx, ny) => {
    const d = (nx + 0.46) * (nx + 0.46) + (ny + 0.5) * (ny + 0.5);
    return d < 0.09 ? a * (1 - d / 0.09) : (nx * 0.7 + ny * 0.7 > 0.62 ? a * 0.25 : 0);
  };
  const both = (f, g) => (u, v, X, Y, nx, ny) => f(u, v, X, Y, nx, ny) + g(u, v, X, Y, nx, ny);
  // 材質：色の並び（暗→明）から陰影つきの塗りを作る
  function mat(list, tex, bias = 0, gain = 1) {
    const r = ramp(list);
    return (nx, ny, nz, u, v, X, Y) => {
      let l = 0.6 + bias - gain * (0.32 * nx + 0.4 * ny) + 0.3 * gain * (nz - 1);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(r, l, X, Y);
    };
  }
  const flat = c => { const k = col(c); return () => k; };
  const paint = s => (typeof s === "string" ? flat(s) : s);

  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, Math.floor(P(a))), xb = Math.min(N - 2, Math.ceil(P(e)));
    const ya = Math.max(1, Math.floor(P(b))), yb = Math.min(N - 2, Math.ceil(P(f)));
    if (xa > xb || ya > yb) return;
    if (tgt === L) grow(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = (Y + 0.5) / Z - 2.5;
      for (let X = xa; X <= xb; X++) {
        const u = (X + 0.5) / Z - 2.5;
        let lu = u, lv = v;
        if (T) {
          const dx = u - T.ox - T.tx, dy = v - T.oy - T.ty;
          lu = T.ox + dx * T.c + dy * T.s;
          lv = T.oy - dx * T.s + dy * T.c;
        }
        const c = fn(lu, lv, X, Y);
        if (c) tgt[Y * N + X] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, s) {
    const f = paint(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, X, Y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(nx, ny, Math.sqrt(1 - d), u, v, X, Y);
    });
  }
  // 多角形。縁から bev の幅だけ面取りの陰影がつく
  function poly(p, s, bev = 1.4) {
    const f = paint(s), n = p.length;
    let a = 999, b = 999, e = -999, g = -999, mx = 0, my = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]);
      mx += q[0] / n; my += q[1] / n;
    }
    const w = Math.max(1, e - a), h = Math.max(1, g - b);
    area(a, b, e, g, (u, v, X, Y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi;
        const t = clamp(((u - xi) * dx + (v - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - u, py = yi + dy * t - v, d = px * px + py * py;
        if (d < best) { best = d; ox = px; oy = py; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best);
      let nx = (u - mx) / w * 0.3, ny = (v - my) / h * 0.4;
      if (d < bev && d > 1e-6) {
        const k = (1 - d / bev) * 0.85 / d;
        nx += ox * k; ny += oy * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 16bit と同じ升目指定の角丸板（x,y は左上の升、w,h は升の数）
  function box(x, y, w, h, s, r = 0.6, bev = 1.2) {
    const f = paint(s), cx = x - 0.5 + w / 2, cy = y - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(cx - hw, cy - hh, cx + hw, cy + hh, (u, v, X, Y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - hw + r, qy = Math.abs(dv) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, out = Math.sqrt(ax * ax + ay * ay);
      const d = out + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let nx = du / hw * 0.16, ny = dv / hh * 0.22;
      if (d > -bev) {
        const k = (1 + d / bev) * 0.8;
        let gx, gy;
        if (out > 0) { gx = ax / out; gy = ay / out; } else { gx = qx > qy ? 1 : 0; gy = 1 - gx; }
        nx += (du < 0 ? -gx : gx) * k; ny += (dv < 0 ? -gy : gy) * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 太さのある折れ線（丸い棒の陰影）。塗りには線に沿った長さと左右(-1〜1)も渡す
  const near = new Float32Array(N * N), stamp = new Uint32Array(N * N), segAt = new Uint8Array(N * N);
  let epoch = 0;
  function tube(p, r, s) {
    const f = paint(s);
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const n = p.length - 1, q = p.map(a => fwd(a[0], a[1])), keep = T;
    T = null; epoch++;
    const seg = [];
    let len = 0;
    for (let i = 0; i < n; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay;
      const ra = r0 + (r1 - r0) * i / n, rb = r0 + (r1 - r0) * (i + 1) / n, l = Math.sqrt(dx * dx + dy * dy);
      seg.push({ ax, ay, dx, dy, ra, rb, l, len, l2: dx * dx + dy * dy || 1 });
      len += l;
    }
    let lo = N, hi = N, ri = -1, bi = -1;
    for (let i = 0; i < n; i++) {
      const g = seg[i], R = Math.max(g.ra, g.rb);
      area(Math.min(g.ax, g.ax + g.dx) - R, Math.min(g.ay, g.ay + g.dy) - R, Math.max(g.ax, g.ax + g.dx) + R, Math.max(g.ay, g.ay + g.dy) + R, (u, v, X, Y) => {
        const t = clamp(((u - g.ax) * g.dx + (v - g.ay) * g.dy) / g.l2, 0, 1);
        const ox = u - g.ax - g.dx * t, oy = v - g.ay - g.dy * t, rr = g.ra + (g.rb - g.ra) * t;
        const d = (ox * ox + oy * oy) / (rr * rr), k = Y * N + X;
        if (d > 1 || (stamp[k] === epoch && near[k] <= d)) return 0;
        stamp[k] = epoch; near[k] = d;
        const nx = ox / rr, ny = oy / rr, side = (g.dx * oy - g.dy * ox) / (Math.sqrt(g.l2) * rr);
        return f(nx, ny, Math.sqrt(Math.max(0, 1 - d)), u, v, X, Y, g.len + g.l * t, side);
      });
    }
    T = keep;
  }
  function set(X, Y, k) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) {
      tgt[Y * N + X] = k;
      if (tgt === L) grow(X, Y, X, Y);
    }
  }
  function disc(X, Y, r, k) {
    if (r <= 0.75) { set(Math.round(X), Math.round(Y), k); return; }
    for (let y = Math.ceil(Y - r); y <= Y + r; y++) {
      for (let x = Math.ceil(X - r); x <= X + r; x++) if ((x - X) * (x - X) + (y - Y) * (y - Y) <= r * r) set(x, y, k);
    }
  }
  // 細線・粒（w,r は升単位）
  function line(x0, y0, x1, y1, c, w = 0.8) {
    const a = fwd(x0, y0), b = fwd(x1, y1), k = col(c);
    const ax = P(a[0]), ay = P(a[1]), dx = P(b[0]) - ax, dy = P(b[1]) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) disc(ax + dx * i / n, ay + dy * i / n, w * Z / 2, k);
  }
  function dot(x, y, c, r = 0.5) {
    const a = fwd(x, y);
    disc(P(a[0]), P(a[1]), r * Z, col(c));
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 0.8) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    const X = Math.round(P(x)), Y = Math.round(P(y)), a = col(c), b = col(c2), R = Math.round((r + 0.4) * Z);
    disc(X, Y, 1.2, b);
    for (let i = 2; i <= R; i++) {
      const k = i > R * 0.55 ? a : b;
      set(X - i, Y, k); set(X + i, Y, k); set(X, Y - i, k); set(X, Y + i, k);
    }
    if (r >= 1) { set(X - 2, Y - 2, a); set(X + 2, Y - 2, a); set(X - 2, Y + 2, a); set(X + 2, Y + 2, a); }
  }
  const ink = c => (0xff000000 | (20 + (c & 255) * 0.22) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | ((34 + ((c >> 16) & 255) * 0.22) << 16)) >>> 0;
  // 部品ごとに 1px の輪郭をつけて重ねる（oc: 色指定 / null で輪郭なし）
  function part(fn, oc) {
    tgt = L; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    tgt = data;
    if (bx1 < 0) return;
    const k = oc ? col(oc) : 0;
    for (let Y = Math.max(1, by0 - 1); Y <= Math.min(N - 2, by1 + 1); Y++) {
      for (let X = Math.max(1, bx0 - 1); X <= Math.min(N - 2, bx1 + 1); X++) {
        const i = Y * N + X, c = L[i];
        if (c) data[i] = c;
        else if (oc !== null) {
          const n = L[i - 1] || L[i + 1] || L[i - N] || L[i + N];
          if (n) data[i] = k || ink(n);
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) L.fill(0, Y * N + bx0, Y * N + bx1 + 1);
  }
  // 動かない絵を一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint32Array(N * N), keep = T;
    T = null; data = tgt = buf;
    fn();
    data = tgt = screen; T = keep;
    let x0 = N, y0 = N, x1 = -1, y1 = -1, n = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      n++;
    }
    const at = new Int32Array(n), val = new Uint32Array(n);
    for (let i = 0, k = 0; i < N * N; i++) if (buf[i]) { at[k] = i; val[k++] = buf[i]; }
    return { buf, at, val, x0, y0, x1, y1 };
  }
  function put(S, du = 0, dv = 0, vmax = 99) {
    const limit = Math.round(P(vmax)) * N;
    const dx = Math.round(du * Z), dy = Math.round(dv * Z), off = dy * N + dx;
    const safe = S.x0 + dx > 0 && S.x1 + dx < N - 1 && S.y0 + dy > 0 && S.y1 + dy < N - 1;
    for (let k = 0; k < S.at.length; k++) {
      const i = S.at[k];
      if (!safe) {
        const x = i % N + dx, y = ((i / N) | 0) + dy;
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      }
      if (i + off < limit) data[i + off] = S.val[k];
    }
  }
  // 焼いた絵を回転して重ねる（支点 ou,ov）
  function spin(S, a, ou, ov, du = 0, dv = 0) {
    const ox = P(ou), oy = P(ov), tx = du * Z, ty = dv * Z, c = Math.cos(a), s = Math.sin(a);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? S.x1 : S.x0) - ox, py = (k & 2 ? S.y1 : S.y0) - oy;
      const x = ox + tx + px * c - py * s, y = oy + ty + px * s + py * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(N - 2, Math.ceil(y1)); Y++) {
      for (let X = Math.max(1, Math.floor(x0)); X <= Math.min(N - 2, Math.ceil(x1)); X++) {
        const dx = X - ox - tx, dy = Y - oy - ty;
        const sx = Math.round(ox + dx * c + dy * s), sy = Math.round(oy - dx * s + dy * c);
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const v = S.buf[sy * N + sx];
        if (v) data[Y * N + X] = v;
      }
    }
  }
  // 縦向きの円筒（box と同じ升指定）
  function cyl(x, y, w, h, list, tex, r = 0.6) {
    const rp = ramp(list);
    box(x, y, w, h, (nx, ny, nz, u, v, X, Y) => {
      const s = (u - x + 0.5) / w;
      let l = 1 - Math.abs(s - 0.32) * 1.35 - (Math.abs(ny) > 0.5 ? ny * 0.14 : 0);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(rp, l, X, Y);
    }, r, 0.5);
  }

  const SHELL = ["#353c58", "#4d5573", "#7d88a8", "#b4bed6", "#e6edfa", "#ffffff"];
  const SHADES = [
    ["#444a6a", "#5c6484", "#78809e", "#969eba", "#b4bcd2", "#dce2f0"],
    ["#5c4a5c", "#7a6470", "#a08884", "#c4ac98", "#e0ccb0", "#f6e8d0"],
    ["#80482e", "#a86a44", "#d09a58", "#ecc474", "#fce4a0", "#fff6d0"],
    ["#b05c18", "#e08a2a", "#ffb840", "#ffdc6c", "#fff4b0", "#fffbe0"],
    ["#d06a10", "#ff9c28", "#ffcc40", "#ffee78", "#fffbe0", "#ffffff"]
  ];
  // 乳白カバーの点灯段階ごとに焼いておく
  const lamp = SHADES.map((list, lv) => bake(() => {
    const rp = ramp(list, 26);
    part(() => ell(42, 26, 19, 19, mat(SHELL, both(gloss(0.24), speck(0.025)), 0.02, 1)));
    part(() => ell(42, 26, 16, 16, mat(SHELL, null, -0.2, -0.7)));
    part(() => ell(42, 26, 14.5, 14.5, (nx, ny, nz, u, v, X, Y) => {
      const d = Math.sqrt(nx * nx + ny * ny);
      let l = 0.56 - 0.24 * nx - 0.3 * ny + 0.14 * (nz - 0.6) + (vn(u * 1.3, v * 1.3) - 0.5) * 0.07;
      if (lv >= 3) l = 0.98 - d * 0.6 + (Math.sin(Math.atan2(ny, nx) * 12) > 0.6 ? 0.06 : 0);
      if (Math.abs(d - 0.66) < 0.035) l -= 0.1;
      return pick(rp, l, X, Y);
    }));
    arc(42, 26, 12, 12, 3.5, 4.4, "#ffffff", 0.8);
    dot(42 + 12 * Math.cos(4.75), 26 + 12 * Math.sin(4.75), "#ffffff", 0.45);
    if (lv >= 3) {
      ell(42, 27, 3.4, 3.4, "#ffffff");
      arc(42, 27, 5.4, 5.4, 0, TAU, list[4], 0.6);
    }
    for (const [x, y] of [[42, 8.6], [24.8, 26], [59.2, 26]]) {
      dot(x, y, "#4d5573", 0.85);
      line(x - 0.5, y - 0.5, x + 0.5, y + 0.5, "#e6edfa", 0.3);
    }
  }));
  const eyeBox = bake(() => {
    part(() => poly([[35, 47], [49, 47], [50, 55], [46, 60], [38, 60], [34, 55]], mat(SHELL, gloss(0.2), -0.02, 1.2), 2));
    part(() => ell(42, 53, 5.1, 4.6, mat(["#0a0a18", "#141428", "#2a2a50", "#44447a", "#6a6aa8", "#b0b8f0"], null, -0.14, 1.3)));
    for (const r of [1.8, 3.2]) arc(42, 53, r, r * 0.9, 0, TAU, "#44447a", 0.35);
    dot(40.3, 51.2, "#ffffff", 0.75);
    dot(41.6, 50.6, "#c8d0ff", 0.4);
  });
  const WALK = ["#161630", "#2a2450", "#3e3670", "#5a4e92", "#8a78c0"];
  const COOL = ["#101028", "#1c1c3c", "#2c2c54", "#40406c", "#6a6a98"];
  const coat = [mat(COOL, cloth(0.1), 0.02, 0.9), mat(WALK, cloth(0.1), 0.02, 0.9)];
  const legs = [mat(COOL, cloth(0.08), -0.2, 0.9), mat(WALK, cloth(0.08), -0.2, 0.9)];

  function scene(f) {
    const t = (f + 20) % 48;
    const nearBy = sm(t, 4, 16) - sm(t, 32, 44);
    const lv = Math.round(4 * (sm(t, 10, 14) - sm(t, 34, 46)));
    put(lamp[lv]);
    put(eyeBox);
    box(45.4, 57.6, 1.8, 1.8, flat(lv ? "#5cf07a" : "#e03a3e"), 0.9, 0);
    dot(45.6, 57.8, lv ? "#d0ffd8" : "#ffb0a8", 0.3);
    // 近づく人影
    const x = 10 + 8 * nearBy;
    const step = nearBy > 0.02 && nearBy < 0.98 ? Math.sin(f * TAU / 8) * 3 : 0;
    const warm = lv >= 2 ? 1 : 0;
    part(() => {
      tube([[x - 1, 53], [x - 2 - step, 61]], 2.2, legs[warm]);
      tube([[x + 2, 53], [x + 3 + step, 61]], 2.2, legs[warm]);
      tube([[x, 44], [x + 1, 53]], [5.2, 4.4], coat[warm]);
      tube([[x, 44], [x + 3, 47], [x + 6, 49 - step / 2]], 1.8, coat[warm]);
      ell(x + 1, 35, 6, 6, coat[warm]);
    });
    arc(x + 1, 35, 5.4, 5.4, -0.8, 0.8, warm ? "#ffb860" : "#6a6a98", 0.8);
    line(x + 4, 43, x + 5.2, 50, warm ? "#ffb860" : "#6a6a98", 0.7);
    line(x + 2.6, 54, x + 3.8 + step, 60, warm ? "#d08a50" : "#40406c", 0.5);
    // 光の筋
    if (lv >= 3) {
      const pulse = f % 8 < 4 ? 0 : 1;
      for (const a of [-2.75, -2.2, -1.57, -0.94, -0.39, 0.2, 2.6]) {
        const r0 = 20.8 + pulse, r1 = 23.2 + pulse;
        line(42 + r0 * Math.cos(a), 26 + r0 * Math.sin(a), 42 + r1 * Math.cos(a), 26 + r1 * Math.sin(a), "#ffcb3d", 1);
        dot(42 + (r0 + 0.8) * Math.cos(a), 26 + (r0 + 0.8) * Math.sin(a), "#fff09a", 0.35);
      }
    }
    if (nearBy > 0.3 && nearBy < 0.99 && t < 24) {
      for (let k = 0; k < 2; k++) {
        const r = 8 + k * 4 + (f % 4);
        arc(38, 53, r, r, 2.7, 3.5, "#58c0ff", 0.65);
      }
    }
  }

  return function(frame = 0) {
    screen.fill(0);
    data = tgt = screen;
    T = null;
    scene(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sensor_light_hi;
},
function(){
const robot_mower_hi = (() => {
  // ロボット芝刈り機　12fps・48コマ
  const N = 164, Z = N / 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const L = new Uint32Array(N * N);
  let data = screen, tgt = screen, T = null, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const P = u => (u + 2.5) * Z - 0.5;
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (r + 0.5) | ((g + 0.5) << 8) | ((u + 0.5) << 16)) >>> 0;
  }
  function ramp(list, steps = 22) {
    const src = list.map(col), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];
  function pick(r, v, X, Y) {
    const k = (v * (r.length - 1) + BAYER[(Y & 3) * 4 + (X & 3)] * 0.9 + 0.5) | 0;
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

  // 質感：明るさへの加算値を返す
  const noise = (s, a) => (u, v) => (vn(u * s, v * s) - 0.5) * a;
  const speck = a => (u, v, X, Y) => { const h = h2(X, Y); return h > 0.9 ? a : h < 0.1 ? -a : 0; };
  const wood = (a, up) => (u, v) => {
    const p = up ? u : v, q = up ? v : u;
    const s = Math.sin(p * 2.6 + vn(q * 0.12, p * 0.5) * 7);
    return (s > 0.82 ? -a : s < -0.9 ? a * 0.6 : 0) + (vn(q * 0.3, p * 2.4) - 0.5) * a;
  };
  const cloth = a => (u, v, X, Y) => ((X + Y) % 4 === 0 ? -a : (X - Y + 164) % 4 === 0 ? a * 0.7 : 0) + (vn(u * 0.4, v * 0.4) - 0.5) * a;
  const brushed = a => (u, v, X, Y) => (vn(X * 0.09, Y * 0.8) - 0.5) * a;
  const chrome = a => (u, v, X, Y, nx, ny) => Math.sin(nx * 5.5 + ny * 3.5) * a + (vn(X * 0.1, Y * 0.7) - 0.5) * a * 0.6;
  const gloss = a => (u, v, X, Y, nx, ny) => {
    const d = (nx + 0.46) * (nx + 0.46) + (ny + 0.5) * (ny + 0.5);
    return d < 0.09 ? a * (1 - d / 0.09) : (nx * 0.7 + ny * 0.7 > 0.62 ? a * 0.25 : 0);
  };
  const both = (f, g) => (u, v, X, Y, nx, ny) => f(u, v, X, Y, nx, ny) + g(u, v, X, Y, nx, ny);
  // 材質：色の並び（暗→明）から陰影つきの塗りを作る
  function mat(list, tex, bias = 0, gain = 1) {
    const r = ramp(list);
    return (nx, ny, nz, u, v, X, Y) => {
      let l = 0.6 + bias - gain * (0.32 * nx + 0.4 * ny) + 0.3 * gain * (nz - 1);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(r, l, X, Y);
    };
  }
  const flat = c => { const k = col(c); return () => k; };
  const paint = s => (typeof s === "string" ? flat(s) : s);

  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, Math.floor(P(a))), xb = Math.min(N - 2, Math.ceil(P(e)));
    const ya = Math.max(1, Math.floor(P(b))), yb = Math.min(N - 2, Math.ceil(P(f)));
    if (xa > xb || ya > yb) return;
    if (tgt === L) grow(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = (Y + 0.5) / Z - 2.5;
      for (let X = xa; X <= xb; X++) {
        const u = (X + 0.5) / Z - 2.5;
        let lu = u, lv = v;
        if (T) {
          const dx = u - T.ox - T.tx, dy = v - T.oy - T.ty;
          lu = T.ox + dx * T.c + dy * T.s;
          lv = T.oy - dx * T.s + dy * T.c;
        }
        const c = fn(lu, lv, X, Y);
        if (c) tgt[Y * N + X] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, s) {
    const f = paint(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, X, Y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(nx, ny, Math.sqrt(1 - d), u, v, X, Y);
    });
  }
  // 多角形。縁から bev の幅だけ面取りの陰影がつく
  function poly(p, s, bev = 1.4) {
    const f = paint(s), n = p.length;
    let a = 999, b = 999, e = -999, g = -999, mx = 0, my = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]);
      mx += q[0] / n; my += q[1] / n;
    }
    const w = Math.max(1, e - a), h = Math.max(1, g - b);
    area(a, b, e, g, (u, v, X, Y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi;
        const t = clamp(((u - xi) * dx + (v - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - u, py = yi + dy * t - v, d = px * px + py * py;
        if (d < best) { best = d; ox = px; oy = py; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best);
      let nx = (u - mx) / w * 0.3, ny = (v - my) / h * 0.4;
      if (d < bev && d > 1e-6) {
        const k = (1 - d / bev) * 0.85 / d;
        nx += ox * k; ny += oy * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 16bit と同じ升目指定の角丸板（x,y は左上の升、w,h は升の数）
  function box(x, y, w, h, s, r = 0.6, bev = 1.2) {
    const f = paint(s), cx = x - 0.5 + w / 2, cy = y - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(cx - hw, cy - hh, cx + hw, cy + hh, (u, v, X, Y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - hw + r, qy = Math.abs(dv) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, out = Math.sqrt(ax * ax + ay * ay);
      const d = out + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let nx = du / hw * 0.16, ny = dv / hh * 0.22;
      if (d > -bev) {
        const k = (1 + d / bev) * 0.8;
        let gx, gy;
        if (out > 0) { gx = ax / out; gy = ay / out; } else { gx = qx > qy ? 1 : 0; gy = 1 - gx; }
        nx += (du < 0 ? -gx : gx) * k; ny += (dv < 0 ? -gy : gy) * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 太さのある折れ線（丸い棒の陰影）。塗りには線に沿った長さと左右(-1〜1)も渡す
  const near = new Float32Array(N * N), stamp = new Uint32Array(N * N), segAt = new Uint8Array(N * N);
  let epoch = 0;
  function tube(p, r, s) {
    const f = paint(s);
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const n = p.length - 1, q = p.map(a => fwd(a[0], a[1])), keep = T;
    T = null; epoch++;
    const seg = [];
    let len = 0;
    for (let i = 0; i < n; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay;
      const ra = r0 + (r1 - r0) * i / n, rb = r0 + (r1 - r0) * (i + 1) / n, l = Math.sqrt(dx * dx + dy * dy);
      seg.push({ ax, ay, dx, dy, ra, rb, l, len, l2: dx * dx + dy * dy || 1 });
      len += l;
    }
    let lo = N, hi = N, ri = -1, bi = -1;
    for (let i = 0; i < n; i++) {
      const g = seg[i], R = Math.max(g.ra, g.rb);
      area(Math.min(g.ax, g.ax + g.dx) - R, Math.min(g.ay, g.ay + g.dy) - R, Math.max(g.ax, g.ax + g.dx) + R, Math.max(g.ay, g.ay + g.dy) + R, (u, v, X, Y) => {
        const t = clamp(((u - g.ax) * g.dx + (v - g.ay) * g.dy) / g.l2, 0, 1);
        const ox = u - g.ax - g.dx * t, oy = v - g.ay - g.dy * t, rr = g.ra + (g.rb - g.ra) * t;
        const d = (ox * ox + oy * oy) / (rr * rr), k = Y * N + X;
        if (d > 1 || (stamp[k] === epoch && near[k] <= d)) return 0;
        stamp[k] = epoch; near[k] = d;
        const nx = ox / rr, ny = oy / rr, side = (g.dx * oy - g.dy * ox) / (Math.sqrt(g.l2) * rr);
        return f(nx, ny, Math.sqrt(Math.max(0, 1 - d)), u, v, X, Y, g.len + g.l * t, side);
      });
    }
    T = keep;
  }
  function set(X, Y, k) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) {
      tgt[Y * N + X] = k;
      if (tgt === L) grow(X, Y, X, Y);
    }
  }
  function disc(X, Y, r, k) {
    if (r <= 0.75) { set(Math.round(X), Math.round(Y), k); return; }
    for (let y = Math.ceil(Y - r); y <= Y + r; y++) {
      for (let x = Math.ceil(X - r); x <= X + r; x++) if ((x - X) * (x - X) + (y - Y) * (y - Y) <= r * r) set(x, y, k);
    }
  }
  // 細線・粒（w,r は升単位）
  function line(x0, y0, x1, y1, c, w = 0.8) {
    const a = fwd(x0, y0), b = fwd(x1, y1), k = col(c);
    const ax = P(a[0]), ay = P(a[1]), dx = P(b[0]) - ax, dy = P(b[1]) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) disc(ax + dx * i / n, ay + dy * i / n, w * Z / 2, k);
  }
  function dot(x, y, c, r = 0.5) {
    const a = fwd(x, y);
    disc(P(a[0]), P(a[1]), r * Z, col(c));
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 0.8) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    const X = Math.round(P(x)), Y = Math.round(P(y)), a = col(c), b = col(c2), R = Math.round((r + 0.4) * Z);
    disc(X, Y, 1.2, b);
    for (let i = 2; i <= R; i++) {
      const k = i > R * 0.55 ? a : b;
      set(X - i, Y, k); set(X + i, Y, k); set(X, Y - i, k); set(X, Y + i, k);
    }
    if (r >= 1) { set(X - 2, Y - 2, a); set(X + 2, Y - 2, a); set(X - 2, Y + 2, a); set(X + 2, Y + 2, a); }
  }
  const ink = c => (0xff000000 | (20 + (c & 255) * 0.22) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | ((34 + ((c >> 16) & 255) * 0.22) << 16)) >>> 0;
  // 部品ごとに 1px の輪郭をつけて重ねる（oc: 色指定 / null で輪郭なし）
  function part(fn, oc) {
    tgt = L; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    tgt = data;
    if (bx1 < 0) return;
    const k = oc ? col(oc) : 0;
    for (let Y = Math.max(1, by0 - 1); Y <= Math.min(N - 2, by1 + 1); Y++) {
      for (let X = Math.max(1, bx0 - 1); X <= Math.min(N - 2, bx1 + 1); X++) {
        const i = Y * N + X, c = L[i];
        if (c) data[i] = c;
        else if (oc !== null) {
          const n = L[i - 1] || L[i + 1] || L[i - N] || L[i + N];
          if (n) data[i] = k || ink(n);
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) L.fill(0, Y * N + bx0, Y * N + bx1 + 1);
  }
  // 動かない絵を一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint32Array(N * N), keep = T;
    T = null; data = tgt = buf;
    fn();
    data = tgt = screen; T = keep;
    let x0 = N, y0 = N, x1 = -1, y1 = -1, n = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      n++;
    }
    const at = new Int32Array(n), val = new Uint32Array(n);
    for (let i = 0, k = 0; i < N * N; i++) if (buf[i]) { at[k] = i; val[k++] = buf[i]; }
    return { buf, at, val, x0, y0, x1, y1 };
  }
  function put(S, du = 0, dv = 0, vmax = 99) {
    const limit = Math.round(P(vmax)) * N;
    const dx = Math.round(du * Z), dy = Math.round(dv * Z), off = dy * N + dx;
    const safe = S.x0 + dx > 0 && S.x1 + dx < N - 1 && S.y0 + dy > 0 && S.y1 + dy < N - 1;
    for (let k = 0; k < S.at.length; k++) {
      const i = S.at[k];
      if (!safe) {
        const x = i % N + dx, y = ((i / N) | 0) + dy;
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      }
      if (i + off < limit) data[i + off] = S.val[k];
    }
  }
  // 焼いた絵を回転して重ねる（支点 ou,ov）
  function spin(S, a, ou, ov, du = 0, dv = 0) {
    const ox = P(ou), oy = P(ov), tx = du * Z, ty = dv * Z, c = Math.cos(a), s = Math.sin(a);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? S.x1 : S.x0) - ox, py = (k & 2 ? S.y1 : S.y0) - oy;
      const x = ox + tx + px * c - py * s, y = oy + ty + px * s + py * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(N - 2, Math.ceil(y1)); Y++) {
      for (let X = Math.max(1, Math.floor(x0)); X <= Math.min(N - 2, Math.ceil(x1)); X++) {
        const dx = X - ox - tx, dy = Y - oy - ty;
        const sx = Math.round(ox + dx * c + dy * s), sy = Math.round(oy - dx * s + dy * c);
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const v = S.buf[sy * N + sx];
        if (v) data[Y * N + X] = v;
      }
    }
  }
  // 縦向きの円筒（box と同じ升指定）
  function cyl(x, y, w, h, list, tex, r = 0.6) {
    const rp = ramp(list);
    box(x, y, w, h, (nx, ny, nz, u, v, X, Y) => {
      const s = (u - x + 0.5) / w;
      let l = 1 - Math.abs(s - 0.32) * 1.35 - (Math.abs(ny) > 0.5 ? ny * 0.14 : 0);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(rp, l, X, Y);
    }, r, 0.5);
  }

  const GRASS = ["#0e2a22", "#1d4a36", "#2e7a46", "#4fae4e", "#85d45c", "#c4f08a", "#eeffc0"];
  const BODY = ["#0a2a1c", "#14442c", "#1e7a40", "#32b450", "#72de64", "#d0ffb0", "#f4ffe4"];
  const DARK = ["#0e0c16", "#1c1828", "#332e46", "#504a68", "#787296", "#aaa4c4"];
  const grassR = ramp(GRASS, 26), soilR = ramp(["#2a160c", "#5a3420", "#8a5430", "#b07848"], 14);
  const shellM = mat(BODY, both(gloss(0.36), speck(0.02)), 0.02, 1.15);
  const dark = mat(DARK, gloss(0.22), 0, 1.1);
  const tire = mat(DARK, (u, v, X, Y) => (((X + Y) % 5 < 2) ? -0.08 : 0.04), -0.08, 1);
  const hub = mat(["#4d5573", "#7d88a8", "#b4bed6", "#e6edfa", "#ffffff"], chrome(0.16), 0, 1.1);
  const red = mat(["#4a0c1c", "#7a1426", "#c02a38", "#f2554a", "#ffa184", "#ffe0d0"], gloss(0.3), 0, 1.15);
  const gold = mat(["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a", "#ffffff"], gloss(0.3), 0.02, 1.1);
  const lawn = bake(() => {
    part(() => poly([[5, 52], [63, 52], [63, 61], [60, 63], [8, 63], [5, 61]], (nx, ny, nz, u, v, X, Y) => {
      if (v > 59 + vn(u * 0.8, 0) * 0.8) return pick(soilR, 0.62 - (v - 59) * 0.1 + (vn(u * 1.3, v * 1.3) - 0.5) * 0.6, X, Y);
      const stripe = u > 40 && v < 58;
      const blade = (vn(u * 2.2, v * 0.5) - 0.5) * (stripe ? 0.2 : 0.42);
      return pick(grassR, (stripe ? (v < 54.4 ? 0.82 : 0.68) : 0.46) + blade + (h2(X, Y) - 0.5) * 0.1, X, Y);
    }, 1));
  });
  const shape = [[13, 47], [13.2, 42], [14, 37], [16, 32.6], [19, 29], [23.4, 26], [28, 24], [35, 22.8], [42, 23], [47.4, 24.6], [52, 27], [55.6, 30], [58, 34], [59.6, 39], [60, 44], [59, 47.6], [57, 50], [18, 51]];
  const body = bake(() => {
    part(() => poly(shape, shellM, 4.5));
    arc(36, 41, 19, 15.6, 3.7, 4.35, "#d0ffb0", 0.9);
    line(31, 25, 36, 24.6, "#d0ffb0", 0.8);
    line(15, 43.6, 58.6, 42.6, "#14442c", 0.8);
    line(15, 44.8, 58.6, 43.8, "#72de64", 0.6);
    for (const x of [44, 46.6, 49.2]) line(x, 30, x + 2.4, 35, "#14442c", 0.75);
    part(() => poly([[15, 46], [59, 45], [57, 50], [18, 51]], dark, 1.6));
    dot(36, 47.8, "#787296", 0.5);
    part(() => ell(40, 24, 7.1, 3.5, dark));
    part(() => ell(40, 21.5, 4.1, 2.7, red));
    dot(38.6, 20.4, "#ffe0d0", 0.55);
    part(() => poly([[15, 36], [34, 33], [36, 42], [15, 43]], mat(DARK, gloss(0.2), -0.24, 0.9), 2.2));
    line(16.6, 36.8, 32, 34.4, "#787296", 0.4);
  });
  const eyes = bake(() => {
    for (const [x, y] of [[20, 39], [29, 38]]) {
      ell(x, y, 3.3, 3.3, mat(["#8a5412", "#cf8d1e", "#ffcb3d"], null, 0.1, 1));
      ell(x, y, 2.4, 2.4, mat(["#ffcb3d", "#ffee58", "#fffbd0"], null, 0.05, 1.3));
      dot(x - 0.9, y - 0.9, "#ffffff", 0.75);
    }
  });
  const wheelBase = [[48, 51, 8], [21, 53, 5]].map(([x, y, r]) => bake(() => {
    part(() => ell(x, y, r, r, tire));
    arc(x, y, r - 1.2, r - 1.2, 3.4, 4.9, "#787296", 0.55);
    part(() => ell(x, y, r - 2.8, r - 2.8, hub), "#1c1828");
  }));

  function scene(f) {
    const bob = f % 8 < 4 ? 0 : 1;
    put(lawn);
    for (let x = 42; x < 62; x += 6) {
      const sx = 42 + (x - 42 + f % 6) % 20;
      line(sx, 55, sx + 2, 55, "#4fae4e", 0.55);
    }
    // 刈る前の草
    for (let i = 0; i < 6; i++) {
      const x = 6 + ((i * 4 + f / 2) % 24);
      if (x > 16) continue;
      const h = 9 + (i * 5) % 5;
      const s = Math.sin(f * TAU / 24 + i) * 1.5;
      part(() => {
        tube([[x, 55], [x + s * 0.3, 55 - h * 0.55], [x + s, 55 - h]], [1.4, 0.3], mat(GRASS, null, 0.08, 1));
        tube([[x + 1, 55], [x - 0.8 + s * 0.4, 56 - h * 0.5], [x - 2 + s, 57 - h]], [1.2, 0.3], mat(GRASS, null, -0.08, 1));
      }, "#1d4a36");
    }
    put(body, 0, bob);
    // 車輪
    [[48, 51, 8], [21, 53, 5]].forEach(([x, y, r], i) => {
      put(wheelBase[i]);
      const a = -f * TAU / 16;
      for (let k = 0; k < 3; k++) {
        const b = a + k * TAU / 3;
        line(x, y, x + (r - 3.6) * Math.cos(b), y + (r - 3.6) * Math.sin(b), "#7d88a8", 0.6);
        dot(x + (r - 1.5) * Math.cos(b), y + (r - 1.5) * Math.sin(b), "#0e0c16", 0.5);
      }
      dot(x, y, "#332e46", 0.8);
    });
    // 目灯
    const blink = f >= 40 && f < 42;
    if (blink) {
      for (const [x, y] of [[20, 39], [29, 38]]) line(x - 2.4, y + bob, x + 2.4, y + bob - 0.2, "#ffcb3d", 1.1);
    } else put(eyes, 0, bob);
    // アンテナ
    const sway = Math.sin(f * TAU / 16) * 1.5;
    part(() => tube([[50, 27 + bob], [51 + sway * 0.4, 20 + bob], [53 + sway, 14 + bob]], 0.65, hub));
    part(() => ell(53 + sway, 13 + bob, 2.5, 2.5, f % 12 < 6 ? gold : dark));
    if (f % 12 < 6) {
      for (const a of [-2.4, -1.57, -0.74]) line(53 + sway + 3.6 * Math.cos(a), 13 + bob + 3.6 * Math.sin(a), 53 + sway + 4.8 * Math.cos(a), 13 + bob + 4.8 * Math.sin(a), "#ffcb3d", 0.55);
    }
    // 草の切れ端
    for (let i = 0; i < 9; i++) {
      const u = ((f + i * 8) % 24) / 24;
      const x = 55 + u * 7.4 + (i % 3) * 0.6;
      const y = 50 - Math.sin(u * Math.PI) * (10 + (i % 4) * 5) + u * 4;
      if (x > 63) continue;
      const tilt = (i + (f >> 1)) % 2 ? -1 : 1;
      line(x - 0.8, y - 0.6 * tilt, x + 0.8, y + 0.6 * tilt, ["#1d4a36", "#2e7a46", "#4fae4e"][i % 3], 1.1);
      line(x - 0.6, y - 0.6 * tilt - 0.4, x + 0.6, y + 0.4 * tilt - 0.4, "#c4f08a", 0.45);
    }
  }

  return function(frame = 0) {
    screen.fill(0);
    data = tgt = screen;
    T = null;
    scene(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return robot_mower_hi;
},
function(){
const kamidana_hi = (() => {
  // 白木の神棚　12fps・48コマ
  const N = 164, Z = N / 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const L = new Uint32Array(N * N);
  let data = screen, tgt = screen, T = null, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const P = u => (u + 2.5) * Z - 0.5;
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (r + 0.5) | ((g + 0.5) << 8) | ((u + 0.5) << 16)) >>> 0;
  }
  function ramp(list, steps = 22) {
    const src = list.map(col), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];
  function pick(r, v, X, Y) {
    const k = (v * (r.length - 1) + BAYER[(Y & 3) * 4 + (X & 3)] * 0.9 + 0.5) | 0;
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

  // 質感：明るさへの加算値を返す
  const noise = (s, a) => (u, v) => (vn(u * s, v * s) - 0.5) * a;
  const speck = a => (u, v, X, Y) => { const h = h2(X, Y); return h > 0.9 ? a : h < 0.1 ? -a : 0; };
  const wood = (a, up) => (u, v) => {
    const p = up ? u : v, q = up ? v : u;
    const s = Math.sin(p * 2.6 + vn(q * 0.12, p * 0.5) * 7);
    return (s > 0.82 ? -a : s < -0.9 ? a * 0.6 : 0) + (vn(q * 0.3, p * 2.4) - 0.5) * a;
  };
  const cloth = a => (u, v, X, Y) => ((X + Y) % 4 === 0 ? -a : (X - Y + 164) % 4 === 0 ? a * 0.7 : 0) + (vn(u * 0.4, v * 0.4) - 0.5) * a;
  const brushed = a => (u, v, X, Y) => (vn(X * 0.09, Y * 0.8) - 0.5) * a;
  const chrome = a => (u, v, X, Y, nx, ny) => Math.sin(nx * 5.5 + ny * 3.5) * a + (vn(X * 0.1, Y * 0.7) - 0.5) * a * 0.6;
  const gloss = a => (u, v, X, Y, nx, ny) => {
    const d = (nx + 0.46) * (nx + 0.46) + (ny + 0.5) * (ny + 0.5);
    return d < 0.09 ? a * (1 - d / 0.09) : (nx * 0.7 + ny * 0.7 > 0.62 ? a * 0.25 : 0);
  };
  const both = (f, g) => (u, v, X, Y, nx, ny) => f(u, v, X, Y, nx, ny) + g(u, v, X, Y, nx, ny);
  // 材質：色の並び（暗→明）から陰影つきの塗りを作る
  function mat(list, tex, bias = 0, gain = 1) {
    const r = ramp(list);
    return (nx, ny, nz, u, v, X, Y) => {
      let l = 0.6 + bias - gain * (0.32 * nx + 0.4 * ny) + 0.3 * gain * (nz - 1);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(r, l, X, Y);
    };
  }
  const flat = c => { const k = col(c); return () => k; };
  const paint = s => (typeof s === "string" ? flat(s) : s);

  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, Math.floor(P(a))), xb = Math.min(N - 2, Math.ceil(P(e)));
    const ya = Math.max(1, Math.floor(P(b))), yb = Math.min(N - 2, Math.ceil(P(f)));
    if (xa > xb || ya > yb) return;
    if (tgt === L) grow(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = (Y + 0.5) / Z - 2.5;
      for (let X = xa; X <= xb; X++) {
        const u = (X + 0.5) / Z - 2.5;
        let lu = u, lv = v;
        if (T) {
          const dx = u - T.ox - T.tx, dy = v - T.oy - T.ty;
          lu = T.ox + dx * T.c + dy * T.s;
          lv = T.oy - dx * T.s + dy * T.c;
        }
        const c = fn(lu, lv, X, Y);
        if (c) tgt[Y * N + X] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, s) {
    const f = paint(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, X, Y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(nx, ny, Math.sqrt(1 - d), u, v, X, Y);
    });
  }
  // 多角形。縁から bev の幅だけ面取りの陰影がつく
  function poly(p, s, bev = 1.4) {
    const f = paint(s), n = p.length;
    let a = 999, b = 999, e = -999, g = -999, mx = 0, my = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]);
      mx += q[0] / n; my += q[1] / n;
    }
    const w = Math.max(1, e - a), h = Math.max(1, g - b);
    area(a, b, e, g, (u, v, X, Y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi;
        const t = clamp(((u - xi) * dx + (v - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - u, py = yi + dy * t - v, d = px * px + py * py;
        if (d < best) { best = d; ox = px; oy = py; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best);
      let nx = (u - mx) / w * 0.3, ny = (v - my) / h * 0.4;
      if (d < bev && d > 1e-6) {
        const k = (1 - d / bev) * 0.85 / d;
        nx += ox * k; ny += oy * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 16bit と同じ升目指定の角丸板（x,y は左上の升、w,h は升の数）
  function box(x, y, w, h, s, r = 0.6, bev = 1.2) {
    const f = paint(s), cx = x - 0.5 + w / 2, cy = y - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(cx - hw, cy - hh, cx + hw, cy + hh, (u, v, X, Y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - hw + r, qy = Math.abs(dv) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, out = Math.sqrt(ax * ax + ay * ay);
      const d = out + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let nx = du / hw * 0.16, ny = dv / hh * 0.22;
      if (d > -bev) {
        const k = (1 + d / bev) * 0.8;
        let gx, gy;
        if (out > 0) { gx = ax / out; gy = ay / out; } else { gx = qx > qy ? 1 : 0; gy = 1 - gx; }
        nx += (du < 0 ? -gx : gx) * k; ny += (dv < 0 ? -gy : gy) * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 太さのある折れ線（丸い棒の陰影）。塗りには線に沿った長さと左右(-1〜1)も渡す
  const near = new Float32Array(N * N), stamp = new Uint32Array(N * N), segAt = new Uint8Array(N * N);
  let epoch = 0;
  function tube(p, r, s) {
    const f = paint(s);
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const n = p.length - 1, q = p.map(a => fwd(a[0], a[1])), keep = T;
    T = null; epoch++;
    const seg = [];
    let len = 0;
    for (let i = 0; i < n; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay;
      const ra = r0 + (r1 - r0) * i / n, rb = r0 + (r1 - r0) * (i + 1) / n, l = Math.sqrt(dx * dx + dy * dy);
      seg.push({ ax, ay, dx, dy, ra, rb, l, len, l2: dx * dx + dy * dy || 1 });
      len += l;
    }
    let lo = N, hi = N, ri = -1, bi = -1;
    for (let i = 0; i < n; i++) {
      const g = seg[i], R = Math.max(g.ra, g.rb);
      area(Math.min(g.ax, g.ax + g.dx) - R, Math.min(g.ay, g.ay + g.dy) - R, Math.max(g.ax, g.ax + g.dx) + R, Math.max(g.ay, g.ay + g.dy) + R, (u, v, X, Y) => {
        const t = clamp(((u - g.ax) * g.dx + (v - g.ay) * g.dy) / g.l2, 0, 1);
        const ox = u - g.ax - g.dx * t, oy = v - g.ay - g.dy * t, rr = g.ra + (g.rb - g.ra) * t;
        const d = (ox * ox + oy * oy) / (rr * rr), k = Y * N + X;
        if (d > 1 || (stamp[k] === epoch && near[k] <= d)) return 0;
        stamp[k] = epoch; near[k] = d;
        const nx = ox / rr, ny = oy / rr, side = (g.dx * oy - g.dy * ox) / (Math.sqrt(g.l2) * rr);
        return f(nx, ny, Math.sqrt(Math.max(0, 1 - d)), u, v, X, Y, g.len + g.l * t, side);
      });
    }
    T = keep;
  }
  function set(X, Y, k) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) {
      tgt[Y * N + X] = k;
      if (tgt === L) grow(X, Y, X, Y);
    }
  }
  function disc(X, Y, r, k) {
    if (r <= 0.75) { set(Math.round(X), Math.round(Y), k); return; }
    for (let y = Math.ceil(Y - r); y <= Y + r; y++) {
      for (let x = Math.ceil(X - r); x <= X + r; x++) if ((x - X) * (x - X) + (y - Y) * (y - Y) <= r * r) set(x, y, k);
    }
  }
  // 細線・粒（w,r は升単位）
  function line(x0, y0, x1, y1, c, w = 0.8) {
    const a = fwd(x0, y0), b = fwd(x1, y1), k = col(c);
    const ax = P(a[0]), ay = P(a[1]), dx = P(b[0]) - ax, dy = P(b[1]) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) disc(ax + dx * i / n, ay + dy * i / n, w * Z / 2, k);
  }
  function dot(x, y, c, r = 0.5) {
    const a = fwd(x, y);
    disc(P(a[0]), P(a[1]), r * Z, col(c));
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 0.8) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    const X = Math.round(P(x)), Y = Math.round(P(y)), a = col(c), b = col(c2), R = Math.round((r + 0.4) * Z);
    disc(X, Y, 1.2, b);
    for (let i = 2; i <= R; i++) {
      const k = i > R * 0.55 ? a : b;
      set(X - i, Y, k); set(X + i, Y, k); set(X, Y - i, k); set(X, Y + i, k);
    }
    if (r >= 1) { set(X - 2, Y - 2, a); set(X + 2, Y - 2, a); set(X - 2, Y + 2, a); set(X + 2, Y + 2, a); }
  }
  const ink = c => (0xff000000 | (20 + (c & 255) * 0.22) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | ((34 + ((c >> 16) & 255) * 0.22) << 16)) >>> 0;
  // 部品ごとに 1px の輪郭をつけて重ねる（oc: 色指定 / null で輪郭なし）
  function part(fn, oc) {
    tgt = L; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    tgt = data;
    if (bx1 < 0) return;
    const k = oc ? col(oc) : 0;
    for (let Y = Math.max(1, by0 - 1); Y <= Math.min(N - 2, by1 + 1); Y++) {
      for (let X = Math.max(1, bx0 - 1); X <= Math.min(N - 2, bx1 + 1); X++) {
        const i = Y * N + X, c = L[i];
        if (c) data[i] = c;
        else if (oc !== null) {
          const n = L[i - 1] || L[i + 1] || L[i - N] || L[i + N];
          if (n) data[i] = k || ink(n);
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) L.fill(0, Y * N + bx0, Y * N + bx1 + 1);
  }
  // 動かない絵を一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint32Array(N * N), keep = T;
    T = null; data = tgt = buf;
    fn();
    data = tgt = screen; T = keep;
    let x0 = N, y0 = N, x1 = -1, y1 = -1, n = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      n++;
    }
    const at = new Int32Array(n), val = new Uint32Array(n);
    for (let i = 0, k = 0; i < N * N; i++) if (buf[i]) { at[k] = i; val[k++] = buf[i]; }
    return { buf, at, val, x0, y0, x1, y1 };
  }
  function put(S, du = 0, dv = 0, vmax = 99) {
    const limit = Math.round(P(vmax)) * N;
    const dx = Math.round(du * Z), dy = Math.round(dv * Z), off = dy * N + dx;
    const safe = S.x0 + dx > 0 && S.x1 + dx < N - 1 && S.y0 + dy > 0 && S.y1 + dy < N - 1;
    for (let k = 0; k < S.at.length; k++) {
      const i = S.at[k];
      if (!safe) {
        const x = i % N + dx, y = ((i / N) | 0) + dy;
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      }
      if (i + off < limit) data[i + off] = S.val[k];
    }
  }
  // 焼いた絵を回転して重ねる（支点 ou,ov）
  function spin(S, a, ou, ov, du = 0, dv = 0) {
    const ox = P(ou), oy = P(ov), tx = du * Z, ty = dv * Z, c = Math.cos(a), s = Math.sin(a);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? S.x1 : S.x0) - ox, py = (k & 2 ? S.y1 : S.y0) - oy;
      const x = ox + tx + px * c - py * s, y = oy + ty + px * s + py * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(N - 2, Math.ceil(y1)); Y++) {
      for (let X = Math.max(1, Math.floor(x0)); X <= Math.min(N - 2, Math.ceil(x1)); X++) {
        const dx = X - ox - tx, dy = Y - oy - ty;
        const sx = Math.round(ox + dx * c + dy * s), sy = Math.round(oy - dx * s + dy * c);
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const v = S.buf[sy * N + sx];
        if (v) data[Y * N + X] = v;
      }
    }
  }
  // 縦向きの円筒（box と同じ升指定）
  function cyl(x, y, w, h, list, tex, r = 0.6) {
    const rp = ramp(list);
    box(x, y, w, h, (nx, ny, nz, u, v, X, Y) => {
      const s = (u - x + 0.5) / w;
      let l = 1 - Math.abs(s - 0.32) * 1.35 - (Math.abs(ny) > 0.5 ? ny * 0.14 : 0);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(rp, l, X, Y);
    }, r, 0.5);
  }

  const HINOKI = ["#6a4628", "#9a7048", "#c49a6a", "#e6c696", "#f8e6c0", "#fff8e4"];
  const LEAF = ["#0a241c", "#143c2c", "#1f6a3a", "#32964a", "#62c25a", "#b8ee90"];
  const POT = ["#5e5a7e", "#8a86a8", "#b7b9d2", "#dde2ef", "#f6f7fb", "#ffffff"];
  const hinokiH = mat(HINOKI, wood(0.11, false), 0.07, 0.9);
  const hinokiV = mat(HINOKI, wood(0.11, true), 0.06, 0.95);
  const hinokiDeep = mat(HINOKI, wood(0.08, true), -0.22, 0.7);
  const china = mat(POT, gloss(0.34), 0.08, 1);
  const straw = mat(["#6a3e0c", "#8a5412", "#cf9a3e", "#ecc86a", "#fff0a8"], (u, v, X, Y) => (((X + Y * 2) % 7 < 3) ? -0.16 : 0.06), 0.02, 1);
  const leaf = mat(LEAF, gloss(0.2), 0.02, 1.05);
  const flameOut = mat(["#e05a18", "#ff9c28", "#ffcc40", "#ffee78"], null, 0.06, 0.8);
  const shrine = bake(() => {
    for (const x of [13, 52]) part(() => poly([[x, 52], [x + 4, 52], [x + 4, 62], [x + 2, 62]], hinokiDeep, 1.4));
    part(() => box(5, 48, 59, 7, hinokiH, 0.6, 1.4));
    line(5, 48.2, 63, 48.2, "#fff8e4", 0.5);
    for (let x = 9; x < 60; x += 11) line(x, 52, x + 5, 52, "#9a7048", 0.4);
    part(() => box(23, 43, 23, 5, hinokiH, 0.4, 1.2));
    part(() => box(25, 24, 19, 19, hinokiV, 0.4, 1.2));
    box(29, 29, 11, 14, hinokiDeep, 0.3, 0.8);
    for (const x of [30, 35]) {
      part(() => box(x, 30, 4, 13, mat(HINOKI, wood(0.11, true), 0.1, 1), 0.3, 1));
      line(x + 0.2, 32, x + 2.8, 32, "#9a7048", 0.35);
      line(x + 0.2, 40, x + 2.8, 40, "#9a7048", 0.35);
    }
    for (const x of [32.9, 35.1]) dot(x, 36, "#cf8d1e", 0.7);
    part(() => {
      cyl(25, 27, 3, 18, HINOKI, wood(0.08, true));
      cyl(41, 27, 3, 18, HINOKI, wood(0.08, true));
    });
    // 千木と鰹木
    part(() => {
      tube([[28, 15], [21, 5]], 1.25, hinokiV);
      tube([[41, 15], [48, 5]], 1.25, hinokiV);
    });
    part(() => {
      tube([[30, 13], [27, 7]], 0.95, hinokiH);
      tube([[39, 13], [42, 7]], 0.95, hinokiH);
    });
    part(() => poly([[34.5, 11], [40, 14.6], [46, 18], [52, 26], [44, 25], [34.5, 19], [25, 25], [17, 26], [23, 18], [29, 14.6]], mat(HINOKI, (u, v) => (((u * 0.9) % 2.4 + 2.4) % 2.4 < 0.55 ? -0.13 : 0.02) + (vn(u * 1.6, v * 0.3) - 0.5) * 0.14, 0.1, 1), 1.6));
    line(34.5, 11.4, 18, 25.4, "#fff8e4", 0.55);
    line(34, 13, 19.6, 25, "#9a7048", 0.5);
    line(35.4, 12.6, 50.4, 25, "#9a7048", 0.6);
    part(() => box(28, 11, 14, 4, hinokiH, 0.4, 1.1));
    for (const x of [30, 34, 38]) {
      part(() => ell(x + 0.5, 10, 1.5, 2.3, hinokiV));
      dot(x + 0.5, 9.4, "#cf8d1e", 0.4);
    }
    part(() => tube([[24, 24], [26.4, 26], [29, 27], [34.5, 28.2], [40, 27], [42.6, 26], [45, 24]], 1.35, straw));
    for (const [x] of [[27], [34], [42]]) {
      part(() => {
        ell(x, 49.5, 3.7, 1.9, china);
        box(x - 1, 50, 3, 2, mat(POT, null, -0.04, 1), 0.5, 0.6);
      }, "#7a5a48");
    }
    ell(27, 47.8, 2.5, 1.6, mat(["#b7b9d2", "#e8e4d8", "#fffdf4", "#ffffff"], speck(0.2), 0.05, 1));
    part(() => ell(34, 46.8, 2.5, 2.5, china));
    box(33, 44, 3, 1.2, flat("#b7b9d2"), 0.4, 0);
    poly([[39.8, 49], [42, 44.8], [44.2, 49]], mat(["#a8b4d8", "#dde6f8", "#eef4ff", "#ffffff"], speck(0.12), 0.1, 1.2), 1);
  });
  const vases = bake(() => {
    for (const cx of [11, 57]) {
      part(() => {
        cyl(cx - 3, 40, 7, 8, POT, null, 2.4);
        cyl(cx - 2, 36, 5, 5, POT, null, 1);
        box(cx - 3, 36, 7, 2, china, 0.8, 0.8);
      });
      line(cx - 2.4, 42.6, cx + 2.4, 42.6, "#4580dc", 0.8);
      line(cx - 2.4, 44.4, cx + 2.4, 44.4, "#2a478c", 0.45);
      dot(cx - 1.6, 41, "#ffffff", 0.45);
    }
  });
  const lamps = bake(() => {
    for (const cx of [19, 49]) {
      part(() => {
        box(cx - 2, 46, 5, 2, mat(["#6a3e0c", "#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"], gloss(0.3), 0.04, 1.2), 0.7, 0.8);
        cyl(cx - 1, 40, 3, 6, ["#a89878", "#d8c8a4", "#fff0de", "#ffffff"]);
      });
    }
  });

  function scene(f) {
    put(shrine);
    const sw = Math.sin(f * TAU / 24);
    for (const x of [29, 39]) {
      part(() => poly([[x, 28], [x + 3, 28], [x + 1 + sw, 31], [x + 3 + sw, 31], [x + 1 + sw, 36], [x - 1 + sw, 36], [x + sw, 33], [x - 2 + sw, 33]], china, 0.8), "#8a86a8");
    }
    // 榊
    for (const [cx, phase] of [[11, 0], [57, 2]]) {
      const s = Math.sin(f * TAU / 24 + phase) * 1.5;
      line(cx, 38, cx + s * 0.6, 22, "#5a3a20", 0.8);
      for (const [dx, y, side] of [[-3, 35, -1], [3, 33, 1], [-3, 29, -1], [3, 27, 1], [-2, 23, -1], [2, 21, 1], [0, 18, 0]]) {
        const k = s * (38 - y) / 18;
        const x0 = cx + k + dx * 0.3, y0 = y + 1.5, x1 = cx + k + dx * 1.4 + side, y1 = y - 2;
        part(() => tube([[x0, y0], [(x0 + x1) / 2 + side * 0.3, (y0 + y1) / 2], [x1, y1]], [2.3, 0.7], leaf), "#143c2c");
        line(x0, y0, (x0 + x1 * 2) / 3, (y0 + y1 * 2) / 3, "#62c25a", 0.35);
      }
    }
    put(vases);
    put(lamps);
    // 灯明
    for (const [cx, ph] of [[19, 0], [49, 5]]) {
      const fl = [0, 1, 1, 0, 2, 1][Math.floor((f + ph) / 2) % 6];
      const sway = [0, 0, 1, 0, -1, 0][Math.floor((f + ph) / 4) % 6];
      part(() => {
        ell(cx, 36.5, 2.1, 2.7, flameOut);
        tube([[cx, 36], [cx + sway * 0.4, 34.4 - fl * 0.5], [cx + sway, 33 - fl]], [1.6, 0.3], flameOut);
      }, "#a8381c");
      ell(cx, 36.8, 1.1, 1.7, "#ffee78");
      ell(cx, 37.3, 0.55, 0.9, "#ffffff");
      // やわらかな明滅
      for (let k = 0; k < 14; k++) {
        const a = k / 14 * TAU;
        const r = 5 + fl * 0.6;
        if ((k + fl) % 2 === 0) dot(cx + Math.cos(a) * r, 36 + Math.sin(a) * r * 1.1, "#ffcb3d", 0.3);
      }
      dot(cx + ((f + ph) % 12 < 6 ? -3 : 3), 31.4, "#fff09a", 0.45);
    }
  }

  return function(frame = 0) {
    screen.fill(0);
    data = tgt = screen;
    T = null;
    scene(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kamidana_hi;
},
function(){
const kitchen_island_hi = (() => {
  // キッチンアイランド　12fps・48コマ
  const N = 164, Z = N / 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const L = new Uint32Array(N * N);
  let data = screen, tgt = screen, T = null, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const P = u => (u + 2.5) * Z - 0.5;
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (r + 0.5) | ((g + 0.5) << 8) | ((u + 0.5) << 16)) >>> 0;
  }
  function ramp(list, steps = 22) {
    const src = list.map(col), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];
  function pick(r, v, X, Y) {
    const k = (v * (r.length - 1) + BAYER[(Y & 3) * 4 + (X & 3)] * 0.9 + 0.5) | 0;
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

  // 質感：明るさへの加算値を返す
  const noise = (s, a) => (u, v) => (vn(u * s, v * s) - 0.5) * a;
  const speck = a => (u, v, X, Y) => { const h = h2(X, Y); return h > 0.9 ? a : h < 0.1 ? -a : 0; };
  const wood = (a, up) => (u, v) => {
    const p = up ? u : v, q = up ? v : u;
    const s = Math.sin(p * 2.6 + vn(q * 0.12, p * 0.5) * 7);
    return (s > 0.82 ? -a : s < -0.9 ? a * 0.6 : 0) + (vn(q * 0.3, p * 2.4) - 0.5) * a;
  };
  const cloth = a => (u, v, X, Y) => ((X + Y) % 4 === 0 ? -a : (X - Y + 164) % 4 === 0 ? a * 0.7 : 0) + (vn(u * 0.4, v * 0.4) - 0.5) * a;
  const brushed = a => (u, v, X, Y) => (vn(X * 0.09, Y * 0.8) - 0.5) * a;
  const chrome = a => (u, v, X, Y, nx, ny) => Math.sin(nx * 5.5 + ny * 3.5) * a + (vn(X * 0.1, Y * 0.7) - 0.5) * a * 0.6;
  const gloss = a => (u, v, X, Y, nx, ny) => {
    const d = (nx + 0.46) * (nx + 0.46) + (ny + 0.5) * (ny + 0.5);
    return d < 0.09 ? a * (1 - d / 0.09) : (nx * 0.7 + ny * 0.7 > 0.62 ? a * 0.25 : 0);
  };
  const both = (f, g) => (u, v, X, Y, nx, ny) => f(u, v, X, Y, nx, ny) + g(u, v, X, Y, nx, ny);
  // 材質：色の並び（暗→明）から陰影つきの塗りを作る
  function mat(list, tex, bias = 0, gain = 1) {
    const r = ramp(list);
    return (nx, ny, nz, u, v, X, Y) => {
      let l = 0.6 + bias - gain * (0.32 * nx + 0.4 * ny) + 0.3 * gain * (nz - 1);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(r, l, X, Y);
    };
  }
  const flat = c => { const k = col(c); return () => k; };
  const paint = s => (typeof s === "string" ? flat(s) : s);

  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, Math.floor(P(a))), xb = Math.min(N - 2, Math.ceil(P(e)));
    const ya = Math.max(1, Math.floor(P(b))), yb = Math.min(N - 2, Math.ceil(P(f)));
    if (xa > xb || ya > yb) return;
    if (tgt === L) grow(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = (Y + 0.5) / Z - 2.5;
      for (let X = xa; X <= xb; X++) {
        const u = (X + 0.5) / Z - 2.5;
        let lu = u, lv = v;
        if (T) {
          const dx = u - T.ox - T.tx, dy = v - T.oy - T.ty;
          lu = T.ox + dx * T.c + dy * T.s;
          lv = T.oy - dx * T.s + dy * T.c;
        }
        const c = fn(lu, lv, X, Y);
        if (c) tgt[Y * N + X] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, s) {
    const f = paint(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, X, Y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(nx, ny, Math.sqrt(1 - d), u, v, X, Y);
    });
  }
  // 多角形。縁から bev の幅だけ面取りの陰影がつく
  function poly(p, s, bev = 1.4) {
    const f = paint(s), n = p.length;
    let a = 999, b = 999, e = -999, g = -999, mx = 0, my = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]);
      mx += q[0] / n; my += q[1] / n;
    }
    const w = Math.max(1, e - a), h = Math.max(1, g - b);
    area(a, b, e, g, (u, v, X, Y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi;
        const t = clamp(((u - xi) * dx + (v - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - u, py = yi + dy * t - v, d = px * px + py * py;
        if (d < best) { best = d; ox = px; oy = py; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best);
      let nx = (u - mx) / w * 0.3, ny = (v - my) / h * 0.4;
      if (d < bev && d > 1e-6) {
        const k = (1 - d / bev) * 0.85 / d;
        nx += ox * k; ny += oy * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 16bit と同じ升目指定の角丸板（x,y は左上の升、w,h は升の数）
  function box(x, y, w, h, s, r = 0.6, bev = 1.2) {
    const f = paint(s), cx = x - 0.5 + w / 2, cy = y - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(cx - hw, cy - hh, cx + hw, cy + hh, (u, v, X, Y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - hw + r, qy = Math.abs(dv) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, out = Math.sqrt(ax * ax + ay * ay);
      const d = out + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let nx = du / hw * 0.16, ny = dv / hh * 0.22;
      if (d > -bev) {
        const k = (1 + d / bev) * 0.8;
        let gx, gy;
        if (out > 0) { gx = ax / out; gy = ay / out; } else { gx = qx > qy ? 1 : 0; gy = 1 - gx; }
        nx += (du < 0 ? -gx : gx) * k; ny += (dv < 0 ? -gy : gy) * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 太さのある折れ線（丸い棒の陰影）。塗りには線に沿った長さと左右(-1〜1)も渡す
  const near = new Float32Array(N * N), stamp = new Uint32Array(N * N), segAt = new Uint8Array(N * N);
  let epoch = 0;
  function tube(p, r, s) {
    const f = paint(s);
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const n = p.length - 1, q = p.map(a => fwd(a[0], a[1])), keep = T;
    T = null; epoch++;
    const seg = [];
    let len = 0;
    for (let i = 0; i < n; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay;
      const ra = r0 + (r1 - r0) * i / n, rb = r0 + (r1 - r0) * (i + 1) / n, l = Math.sqrt(dx * dx + dy * dy);
      seg.push({ ax, ay, dx, dy, ra, rb, l, len, l2: dx * dx + dy * dy || 1 });
      len += l;
    }
    let lo = N, hi = N, ri = -1, bi = -1;
    for (let i = 0; i < n; i++) {
      const g = seg[i], R = Math.max(g.ra, g.rb);
      area(Math.min(g.ax, g.ax + g.dx) - R, Math.min(g.ay, g.ay + g.dy) - R, Math.max(g.ax, g.ax + g.dx) + R, Math.max(g.ay, g.ay + g.dy) + R, (u, v, X, Y) => {
        const t = clamp(((u - g.ax) * g.dx + (v - g.ay) * g.dy) / g.l2, 0, 1);
        const ox = u - g.ax - g.dx * t, oy = v - g.ay - g.dy * t, rr = g.ra + (g.rb - g.ra) * t;
        const d = (ox * ox + oy * oy) / (rr * rr), k = Y * N + X;
        if (d > 1 || (stamp[k] === epoch && near[k] <= d)) return 0;
        stamp[k] = epoch; near[k] = d;
        const nx = ox / rr, ny = oy / rr, side = (g.dx * oy - g.dy * ox) / (Math.sqrt(g.l2) * rr);
        return f(nx, ny, Math.sqrt(Math.max(0, 1 - d)), u, v, X, Y, g.len + g.l * t, side);
      });
    }
    T = keep;
  }
  function set(X, Y, k) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) {
      tgt[Y * N + X] = k;
      if (tgt === L) grow(X, Y, X, Y);
    }
  }
  function disc(X, Y, r, k) {
    if (r <= 0.75) { set(Math.round(X), Math.round(Y), k); return; }
    for (let y = Math.ceil(Y - r); y <= Y + r; y++) {
      for (let x = Math.ceil(X - r); x <= X + r; x++) if ((x - X) * (x - X) + (y - Y) * (y - Y) <= r * r) set(x, y, k);
    }
  }
  // 細線・粒（w,r は升単位）
  function line(x0, y0, x1, y1, c, w = 0.8) {
    const a = fwd(x0, y0), b = fwd(x1, y1), k = col(c);
    const ax = P(a[0]), ay = P(a[1]), dx = P(b[0]) - ax, dy = P(b[1]) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) disc(ax + dx * i / n, ay + dy * i / n, w * Z / 2, k);
  }
  function dot(x, y, c, r = 0.5) {
    const a = fwd(x, y);
    disc(P(a[0]), P(a[1]), r * Z, col(c));
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 0.8) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    const X = Math.round(P(x)), Y = Math.round(P(y)), a = col(c), b = col(c2), R = Math.round((r + 0.4) * Z);
    disc(X, Y, 1.2, b);
    for (let i = 2; i <= R; i++) {
      const k = i > R * 0.55 ? a : b;
      set(X - i, Y, k); set(X + i, Y, k); set(X, Y - i, k); set(X, Y + i, k);
    }
    if (r >= 1) { set(X - 2, Y - 2, a); set(X + 2, Y - 2, a); set(X - 2, Y + 2, a); set(X + 2, Y + 2, a); }
  }
  const ink = c => (0xff000000 | (20 + (c & 255) * 0.22) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | ((34 + ((c >> 16) & 255) * 0.22) << 16)) >>> 0;
  // 部品ごとに 1px の輪郭をつけて重ねる（oc: 色指定 / null で輪郭なし）
  function part(fn, oc) {
    tgt = L; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    tgt = data;
    if (bx1 < 0) return;
    const k = oc ? col(oc) : 0;
    for (let Y = Math.max(1, by0 - 1); Y <= Math.min(N - 2, by1 + 1); Y++) {
      for (let X = Math.max(1, bx0 - 1); X <= Math.min(N - 2, bx1 + 1); X++) {
        const i = Y * N + X, c = L[i];
        if (c) data[i] = c;
        else if (oc !== null) {
          const n = L[i - 1] || L[i + 1] || L[i - N] || L[i + N];
          if (n) data[i] = k || ink(n);
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) L.fill(0, Y * N + bx0, Y * N + bx1 + 1);
  }
  // 動かない絵を一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint32Array(N * N), keep = T;
    T = null; data = tgt = buf;
    fn();
    data = tgt = screen; T = keep;
    let x0 = N, y0 = N, x1 = -1, y1 = -1, n = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      n++;
    }
    const at = new Int32Array(n), val = new Uint32Array(n);
    for (let i = 0, k = 0; i < N * N; i++) if (buf[i]) { at[k] = i; val[k++] = buf[i]; }
    return { buf, at, val, x0, y0, x1, y1 };
  }
  function put(S, du = 0, dv = 0, vmax = 99) {
    const limit = Math.round(P(vmax)) * N;
    const dx = Math.round(du * Z), dy = Math.round(dv * Z), off = dy * N + dx;
    const safe = S.x0 + dx > 0 && S.x1 + dx < N - 1 && S.y0 + dy > 0 && S.y1 + dy < N - 1;
    for (let k = 0; k < S.at.length; k++) {
      const i = S.at[k];
      if (!safe) {
        const x = i % N + dx, y = ((i / N) | 0) + dy;
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      }
      if (i + off < limit) data[i + off] = S.val[k];
    }
  }
  // 焼いた絵を回転して重ねる（支点 ou,ov）
  function spin(S, a, ou, ov, du = 0, dv = 0) {
    const ox = P(ou), oy = P(ov), tx = du * Z, ty = dv * Z, c = Math.cos(a), s = Math.sin(a);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? S.x1 : S.x0) - ox, py = (k & 2 ? S.y1 : S.y0) - oy;
      const x = ox + tx + px * c - py * s, y = oy + ty + px * s + py * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(N - 2, Math.ceil(y1)); Y++) {
      for (let X = Math.max(1, Math.floor(x0)); X <= Math.min(N - 2, Math.ceil(x1)); X++) {
        const dx = X - ox - tx, dy = Y - oy - ty;
        const sx = Math.round(ox + dx * c + dy * s), sy = Math.round(oy - dx * s + dy * c);
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const v = S.buf[sy * N + sx];
        if (v) data[Y * N + X] = v;
      }
    }
  }
  // 縦向きの円筒（box と同じ升指定）
  function cyl(x, y, w, h, list, tex, r = 0.6) {
    const rp = ramp(list);
    box(x, y, w, h, (nx, ny, nz, u, v, X, Y) => {
      const s = (u - x + 0.5) / w;
      let l = 1 - Math.abs(s - 0.32) * 1.35 - (Math.abs(ny) > 0.5 ? ny * 0.14 : 0);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(rp, l, X, Y);
    }, r, 0.5);
  }

  const WOOD = ["#3a1a10", "#5a2c1c", "#8a4826", "#b76e34", "#dc9a4e", "#f5c477", "#ffe4ac"];
  const SAGE = ["#2c4a58", "#4e7a86", "#6ea4a8", "#96c8c4", "#c4e8de", "#eefff6"];
  const RED = ["#4a0c1c", "#7a1426", "#b32034", "#e03a3e", "#ff6a55", "#ffa184", "#ffe0d0"];
  const sageM = mat(SAGE, noise(0.35, 0.06), 0.02, 0.95);
  const brass = mat(["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a", "#ffffff"], gloss(0.3), 0.02, 1.2);
  const lampRed = mat(RED, gloss(0.36), 0.02, 1.15);
  const bulb = mat(["#ff9c28", "#ffb830", "#ffdc50", "#fff09a", "#ffffff"], null, 0.2, 0.8);
  const fruit = list => mat(list, both(gloss(0.34), speck(0.06)), 0, 1.15);
  const apple = fruit(RED);
  const cabinet = bake(() => {
    part(() => box(12, 43, 45, 19, sageM, 0.6, 1.6));
    box(12, 59, 45, 3, mat(SAGE, null, -0.34, 0.6), 0.3, 0.6);
    for (const x of [15, 36]) {
      part(() => box(x, 46, 18, 12, mat(SAGE, noise(0.35, 0.06), 0.1, -0.8), 0.4, 1.4), "#4e7a86");
      box(x + 2.4, 48.4, 13.2, 7.2, mat(SAGE, noise(0.35, 0.06), 0.02, 1), 0.4, 1.2);
    }
    for (const x of [28, 38]) {
      part(() => box(x, 50, 3, 2, brass, 0.9, 0.9));
    }
    part(() => box(5, 38, 59, 6, mat(WOOD, wood(0.15, false), 0.09, 0.95), 1, 1.6));
    line(6, 38.2, 62, 38.2, "#ffe4ac", 0.5);
    for (const x of [21, 37, 51]) line(x, 39, x + 0.3, 42.6, "#8a4826", 0.35);
  });
  const basket = bake(() => {
    part(() => ell(14, 30, 4.6, 4.6, fruit(["#6a2a0c", "#8a3a10", "#d06a18", "#ff9a28", "#ffc860", "#fff0c0"])));
    dot(14.6, 27, "#4fae4e", 0.55);
    part(() => ell(23, 31, 4.6, 4.3, fruit(["#12301e", "#1d4a36", "#4fae4e", "#85d45c", "#c4f08a", "#f4ffd0"])));
    line(23, 27.4, 23.8, 25.8, "#5a3418", 0.6);
    part(() => tube([[13, 27], [15.4, 24.4], [18, 23], [21, 22.8], [24, 24]], [1.6, 2.4], mat(["#70500e", "#a87a22", "#e8bc34", "#ffe052", "#fff6a0"], speck(0.06), 0.02, 1)));
    line(14.4, 25.4, 22.6, 23.6, "#a87a22", 0.35);
    dot(12.6, 27.6, "#5a3418", 0.7);
    for (const [x, y] of [[19, 28], [17, 31], [22, 28]]) {
      part(() => ell(x, y, 2.7, 2.7, fruit(["#20082e", "#3a1450", "#6a2a86", "#9a4ab4", "#d08ae0", "#f8d8ff"])));
    }
    const rp = ramp(WOOD, 24);
    part(() => poly([[8, 31], [29, 31], [26, 38], [11, 38]], (nx, ny, nz, u, v, X, Y) => {
      const row = Math.floor((v - 32.6) / 1.5), cell = (u + (row & 1) * 1.3) / 2.6, s = cell - Math.floor(cell);
      let l = 0.52 + Math.sin(s * Math.PI) * 0.24 - 0.16 - 0.3 * nx - 0.3 * ny + (((v - 32.6) / 1.5 - row) > 0.72 ? -0.2 : 0);
      if (v < 32.6) l = 0.78 + (((u * 1.1 + v) % 1.6) < 0.6 ? -0.18 : 0.06);
      return pick(rp, l, X, Y);
    }, 1.4));
  });
  const cordTop = bake(() => {
    part(() => box(30, 3, 9, 2, mat(["#332e46", "#504a68", "#787296", "#aaa4c4"], null, 0, 1.2), 0.8, 0.8));
  });
  // ランプの傘は真下向きで焼いて振り子で回す
  const shade = bake(() => {
    part(() => ell(34, 27, 3.6, 3.6, bulb));
    part(() => poly([[30, 17], [38, 17], [39, 19], [40, 21], [42.6, 23.4], [45, 26], [23, 26], [25.4, 23.4], [28, 21], [29, 19]], lampRed, 2.4));
    part(() => box(32, 14, 5, 3, brass, 0.6, 1));
    line(29, 19.4, 26, 23.6, "#ffa184", 0.7);
    box(24, 25, 21, 1.1, flat("#ffcb3d"), 0, 0);
    line(28, 25.3, 40, 25.3, "#fff09a", 0.5);
  });

  function scene(f) {
    const ph = f / 48 * TAU;
    put(cabinet);
    const a = 0.2 * Math.sin(ph);
    const bx = 34 + 19 * Math.sin(a), by = 4 + 19 * Math.cos(a);
    part(() => tube([[34, 4], [34 + 13 * Math.sin(a), 4 + 13 * Math.cos(a)]], 0.65, mat(["#332e46", "#504a68", "#787296"], null, 0, 1)));
    put(cordTop);
    spin(shade, -a, 34, 23, bx - 34, by - 23);
    // 灯りの粒
    for (let k = 0; k < 7; k++) {
      const u = ((f + k * 7) % 24) / 24;
      const x = bx + (k - 3) * (2.2 + u * 2.6), y = by + 9 + u * 7;
      if (y < 34) {
        dot(x, y, "#ffcb3d", u < 0.5 ? 0.6 : 0.35);
        if (u < 0.5) dot(x - 0.2, y - 0.3, "#fff09a", 0.3);
      }
    }
    put(basket);
    // 転がる林檎
    const roll = (1 - Math.cos(ph)) / 2;
    const x = 38 + 19 * roll;
    const th = (x - 38) / 5;
    part(() => ell(x, 33, 5.3, 5.1, apple));
    const sx = Math.sin(th), sy = -Math.cos(th);
    for (let k = 0; k < 5; k++) {
      const b = th + 0.9 + k * 1.1;
      dot(x + Math.cos(b) * 3.2, 33 + Math.sin(b) * 3.2, "#ffa184", 0.25);
    }
    part(() => tube([[x + sx * 4, 33 + sy * 4], [x + sx * 7, 33 + sy * 7]], 0.65, mat(["#3a1a08", "#6a3a18", "#a06830"], null, 0, 1)));
    part(() => tube([[x + sx * 6 - sy, 33 + sy * 6 + sx], [x + sx * 7 - sy * 4, 33 + sy * 7 + sx * 4]], [1.6, 0.6], mat(["#1d4a36", "#2e7a46", "#62c25a", "#b8ee90"], null, 0.04, 1)), "#1d4a36");
    dot(x + Math.cos(th + 2.4) * 2.5, 33 + Math.sin(th + 2.4) * 2.5, "#ffd0b0", 0.45);
    dot(x - 2, 30.8, "#ffffff", 0.7);
    const v = Math.sin(ph);
    if (Math.abs(v) > 0.6) {
      const d = v > 0 ? -1 : 1;
      line(x + d * 7, 31, x + d * 10, 31, "#8fa0c8", 0.6);
      line(x + d * 8, 35, x + d * 11, 35, "#8fa0c8", 0.6);
    }
  }

  return function(frame = 0) {
    screen.fill(0);
    data = tgt = screen;
    T = null;
    scene(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kitchen_island_hi;
},
function(){
const drafting_table_hi = (() => {
  // 傾斜式の製図台　12fps・48コマ
  const N = 164, Z = N / 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const L = new Uint32Array(N * N);
  let data = screen, tgt = screen, T = null, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const P = u => (u + 2.5) * Z - 0.5;
  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (r + 0.5) | ((g + 0.5) << 8) | ((u + 0.5) << 16)) >>> 0;
  }
  function ramp(list, steps = 22) {
    const src = list.map(col), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];
  function pick(r, v, X, Y) {
    const k = (v * (r.length - 1) + BAYER[(Y & 3) * 4 + (X & 3)] * 0.9 + 0.5) | 0;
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

  // 質感：明るさへの加算値を返す
  const noise = (s, a) => (u, v) => (vn(u * s, v * s) - 0.5) * a;
  const speck = a => (u, v, X, Y) => { const h = h2(X, Y); return h > 0.9 ? a : h < 0.1 ? -a : 0; };
  const wood = (a, up) => (u, v) => {
    const p = up ? u : v, q = up ? v : u;
    const s = Math.sin(p * 2.6 + vn(q * 0.12, p * 0.5) * 7);
    return (s > 0.82 ? -a : s < -0.9 ? a * 0.6 : 0) + (vn(q * 0.3, p * 2.4) - 0.5) * a;
  };
  const cloth = a => (u, v, X, Y) => ((X + Y) % 4 === 0 ? -a : (X - Y + 164) % 4 === 0 ? a * 0.7 : 0) + (vn(u * 0.4, v * 0.4) - 0.5) * a;
  const brushed = a => (u, v, X, Y) => (vn(X * 0.09, Y * 0.8) - 0.5) * a;
  const chrome = a => (u, v, X, Y, nx, ny) => Math.sin(nx * 5.5 + ny * 3.5) * a + (vn(X * 0.1, Y * 0.7) - 0.5) * a * 0.6;
  const gloss = a => (u, v, X, Y, nx, ny) => {
    const d = (nx + 0.46) * (nx + 0.46) + (ny + 0.5) * (ny + 0.5);
    return d < 0.09 ? a * (1 - d / 0.09) : (nx * 0.7 + ny * 0.7 > 0.62 ? a * 0.25 : 0);
  };
  const both = (f, g) => (u, v, X, Y, nx, ny) => f(u, v, X, Y, nx, ny) + g(u, v, X, Y, nx, ny);
  // 材質：色の並び（暗→明）から陰影つきの塗りを作る
  function mat(list, tex, bias = 0, gain = 1) {
    const r = ramp(list);
    return (nx, ny, nz, u, v, X, Y) => {
      let l = 0.6 + bias - gain * (0.32 * nx + 0.4 * ny) + 0.3 * gain * (nz - 1);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(r, l, X, Y);
    };
  }
  const flat = c => { const k = col(c); return () => k; };
  const paint = s => (typeof s === "string" ? flat(s) : s);

  function rot(a, ox, oy, tx = 0, ty = 0) {
    T = a || tx || ty ? { c: Math.cos(a), s: Math.sin(a), ox, oy, tx, ty } : null;
  }
  function fwd(x, y) {
    if (!T) return [x, y];
    const dx = x - T.ox, dy = y - T.oy;
    return [T.ox + T.tx + dx * T.c - dy * T.s, T.oy + T.ty + dx * T.s + dy * T.c];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function area(x0, y0, x1, y1, fn) {
    let a = x0, b = y0, e = x1, f = y1;
    if (T) {
      const q = [fwd(x0, y0), fwd(x1, y0), fwd(x0, y1), fwd(x1, y1)];
      a = Math.min(q[0][0], q[1][0], q[2][0], q[3][0]);
      e = Math.max(q[0][0], q[1][0], q[2][0], q[3][0]);
      b = Math.min(q[0][1], q[1][1], q[2][1], q[3][1]);
      f = Math.max(q[0][1], q[1][1], q[2][1], q[3][1]);
    }
    const xa = Math.max(1, Math.floor(P(a))), xb = Math.min(N - 2, Math.ceil(P(e)));
    const ya = Math.max(1, Math.floor(P(b))), yb = Math.min(N - 2, Math.ceil(P(f)));
    if (xa > xb || ya > yb) return;
    if (tgt === L) grow(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = (Y + 0.5) / Z - 2.5;
      for (let X = xa; X <= xb; X++) {
        const u = (X + 0.5) / Z - 2.5;
        let lu = u, lv = v;
        if (T) {
          const dx = u - T.ox - T.tx, dy = v - T.oy - T.ty;
          lu = T.ox + dx * T.c + dy * T.s;
          lv = T.oy - dx * T.s + dy * T.c;
        }
        const c = fn(lu, lv, X, Y);
        if (c) tgt[Y * N + X] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, s) {
    const f = paint(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, X, Y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : f(nx, ny, Math.sqrt(1 - d), u, v, X, Y);
    });
  }
  // 多角形。縁から bev の幅だけ面取りの陰影がつく
  function poly(p, s, bev = 1.4) {
    const f = paint(s), n = p.length;
    let a = 999, b = 999, e = -999, g = -999, mx = 0, my = 0;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); g = Math.max(g, q[1]);
      mx += q[0] / n; my += q[1] / n;
    }
    const w = Math.max(1, e - a), h = Math.max(1, g - b);
    area(a, b, e, g, (u, v, X, Y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
        const dx = xj - xi, dy = yj - yi;
        const t = clamp(((u - xi) * dx + (v - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - u, py = yi + dy * t - v, d = px * px + py * py;
        if (d < best) { best = d; ox = px; oy = py; }
      }
      if (!inside) return 0;
      const d = Math.sqrt(best);
      let nx = (u - mx) / w * 0.3, ny = (v - my) / h * 0.4;
      if (d < bev && d > 1e-6) {
        const k = (1 - d / bev) * 0.85 / d;
        nx += ox * k; ny += oy * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 16bit と同じ升目指定の角丸板（x,y は左上の升、w,h は升の数）
  function box(x, y, w, h, s, r = 0.6, bev = 1.2) {
    const f = paint(s), cx = x - 0.5 + w / 2, cy = y - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(cx - hw, cy - hh, cx + hw, cy + hh, (u, v, X, Y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - hw + r, qy = Math.abs(dv) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, out = Math.sqrt(ax * ax + ay * ay);
      const d = out + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let nx = du / hw * 0.16, ny = dv / hh * 0.22;
      if (d > -bev) {
        const k = (1 + d / bev) * 0.8;
        let gx, gy;
        if (out > 0) { gx = ax / out; gy = ay / out; } else { gx = qx > qy ? 1 : 0; gy = 1 - gx; }
        nx += (du < 0 ? -gx : gx) * k; ny += (dv < 0 ? -gy : gy) * k;
      }
      return f(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), u, v, X, Y);
    });
  }
  // 太さのある折れ線（丸い棒の陰影）。塗りには線に沿った長さと左右(-1〜1)も渡す
  const near = new Float32Array(N * N), stamp = new Uint32Array(N * N), segAt = new Uint8Array(N * N);
  let epoch = 0;
  function tube(p, r, s) {
    const f = paint(s);
    const r0 = typeof r === "number" ? r : r[0], r1 = typeof r === "number" ? r : r[1];
    const n = p.length - 1, q = p.map(a => fwd(a[0], a[1])), keep = T;
    T = null; epoch++;
    const seg = [];
    let len = 0;
    for (let i = 0; i < n; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay;
      const ra = r0 + (r1 - r0) * i / n, rb = r0 + (r1 - r0) * (i + 1) / n, l = Math.sqrt(dx * dx + dy * dy);
      seg.push({ ax, ay, dx, dy, ra, rb, l, len, l2: dx * dx + dy * dy || 1 });
      len += l;
    }
    let lo = N, hi = N, ri = -1, bi = -1;
    for (let i = 0; i < n; i++) {
      const g = seg[i], R = Math.max(g.ra, g.rb);
      area(Math.min(g.ax, g.ax + g.dx) - R, Math.min(g.ay, g.ay + g.dy) - R, Math.max(g.ax, g.ax + g.dx) + R, Math.max(g.ay, g.ay + g.dy) + R, (u, v, X, Y) => {
        const t = clamp(((u - g.ax) * g.dx + (v - g.ay) * g.dy) / g.l2, 0, 1);
        const ox = u - g.ax - g.dx * t, oy = v - g.ay - g.dy * t, rr = g.ra + (g.rb - g.ra) * t;
        const d = (ox * ox + oy * oy) / (rr * rr), k = Y * N + X;
        if (d > 1 || (stamp[k] === epoch && near[k] <= d)) return 0;
        stamp[k] = epoch; near[k] = d;
        const nx = ox / rr, ny = oy / rr, side = (g.dx * oy - g.dy * ox) / (Math.sqrt(g.l2) * rr);
        return f(nx, ny, Math.sqrt(Math.max(0, 1 - d)), u, v, X, Y, g.len + g.l * t, side);
      });
    }
    T = keep;
  }
  function set(X, Y, k) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) {
      tgt[Y * N + X] = k;
      if (tgt === L) grow(X, Y, X, Y);
    }
  }
  function disc(X, Y, r, k) {
    if (r <= 0.75) { set(Math.round(X), Math.round(Y), k); return; }
    for (let y = Math.ceil(Y - r); y <= Y + r; y++) {
      for (let x = Math.ceil(X - r); x <= X + r; x++) if ((x - X) * (x - X) + (y - Y) * (y - Y) <= r * r) set(x, y, k);
    }
  }
  // 細線・粒（w,r は升単位）
  function line(x0, y0, x1, y1, c, w = 0.8) {
    const a = fwd(x0, y0), b = fwd(x1, y1), k = col(c);
    const ax = P(a[0]), ay = P(a[1]), dx = P(b[0]) - ax, dy = P(b[1]) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) disc(ax + dx * i / n, ay + dy * i / n, w * Z / 2, k);
  }
  function dot(x, y, c, r = 0.5) {
    const a = fwd(x, y);
    disc(P(a[0]), P(a[1]), r * Z, col(c));
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 0.8) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    let px = cx + rx * Math.cos(a0), py = cy + ry * Math.sin(a0);
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(px, py, x, y, c, w);
      px = x; py = y;
    }
  }
  function spark(x, y, r, c, c2 = "#ffffff") {
    if (r < 0) return;
    const X = Math.round(P(x)), Y = Math.round(P(y)), a = col(c), b = col(c2), R = Math.round((r + 0.4) * Z);
    disc(X, Y, 1.2, b);
    for (let i = 2; i <= R; i++) {
      const k = i > R * 0.55 ? a : b;
      set(X - i, Y, k); set(X + i, Y, k); set(X, Y - i, k); set(X, Y + i, k);
    }
    if (r >= 1) { set(X - 2, Y - 2, a); set(X + 2, Y - 2, a); set(X - 2, Y + 2, a); set(X + 2, Y + 2, a); }
  }
  const ink = c => (0xff000000 | (20 + (c & 255) * 0.22) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | ((34 + ((c >> 16) & 255) * 0.22) << 16)) >>> 0;
  // 部品ごとに 1px の輪郭をつけて重ねる（oc: 色指定 / null で輪郭なし）
  function part(fn, oc) {
    tgt = L; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    tgt = data;
    if (bx1 < 0) return;
    const k = oc ? col(oc) : 0;
    for (let Y = Math.max(1, by0 - 1); Y <= Math.min(N - 2, by1 + 1); Y++) {
      for (let X = Math.max(1, bx0 - 1); X <= Math.min(N - 2, bx1 + 1); X++) {
        const i = Y * N + X, c = L[i];
        if (c) data[i] = c;
        else if (oc !== null) {
          const n = L[i - 1] || L[i + 1] || L[i - N] || L[i + N];
          if (n) data[i] = k || ink(n);
        }
      }
    }
    for (let Y = by0; Y <= by1; Y++) L.fill(0, Y * N + bx0, Y * N + bx1 + 1);
  }
  // 動かない絵を一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint32Array(N * N), keep = T;
    T = null; data = tgt = buf;
    fn();
    data = tgt = screen; T = keep;
    let x0 = N, y0 = N, x1 = -1, y1 = -1, n = 0;
    for (let i = 0; i < N * N; i++) {
      if (!buf[i]) continue;
      const x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      n++;
    }
    const at = new Int32Array(n), val = new Uint32Array(n);
    for (let i = 0, k = 0; i < N * N; i++) if (buf[i]) { at[k] = i; val[k++] = buf[i]; }
    return { buf, at, val, x0, y0, x1, y1 };
  }
  function put(S, du = 0, dv = 0, vmax = 99) {
    const limit = Math.round(P(vmax)) * N;
    const dx = Math.round(du * Z), dy = Math.round(dv * Z), off = dy * N + dx;
    const safe = S.x0 + dx > 0 && S.x1 + dx < N - 1 && S.y0 + dy > 0 && S.y1 + dy < N - 1;
    for (let k = 0; k < S.at.length; k++) {
      const i = S.at[k];
      if (!safe) {
        const x = i % N + dx, y = ((i / N) | 0) + dy;
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      }
      if (i + off < limit) data[i + off] = S.val[k];
    }
  }
  // 焼いた絵を回転して重ねる（支点 ou,ov）
  function spin(S, a, ou, ov, du = 0, dv = 0) {
    const ox = P(ou), oy = P(ov), tx = du * Z, ty = dv * Z, c = Math.cos(a), s = Math.sin(a);
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? S.x1 : S.x0) - ox, py = (k & 2 ? S.y1 : S.y0) - oy;
      const x = ox + tx + px * c - py * s, y = oy + ty + px * s + py * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(N - 2, Math.ceil(y1)); Y++) {
      for (let X = Math.max(1, Math.floor(x0)); X <= Math.min(N - 2, Math.ceil(x1)); X++) {
        const dx = X - ox - tx, dy = Y - oy - ty;
        const sx = Math.round(ox + dx * c + dy * s), sy = Math.round(oy - dx * s + dy * c);
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const v = S.buf[sy * N + sx];
        if (v) data[Y * N + X] = v;
      }
    }
  }
  // 縦向きの円筒（box と同じ升指定）
  function cyl(x, y, w, h, list, tex, r = 0.6) {
    const rp = ramp(list);
    box(x, y, w, h, (nx, ny, nz, u, v, X, Y) => {
      const s = (u - x + 0.5) / w;
      let l = 1 - Math.abs(s - 0.32) * 1.35 - (Math.abs(ny) > 0.5 ? ny * 0.14 : 0);
      if (tex) l += tex(u, v, X, Y, nx, ny);
      return pick(rp, l, X, Y);
    }, r, 0.5);
  }

  const WHITE = ["#5e5a7e", "#8a86a8", "#b7b9d2", "#dde2ef", "#f6f7fb", "#ffffff"];
  const IRON = ["#262b44", "#3c4260", "#636c90", "#98a2c0", "#d6def0", "#ffffff"];
  const iron = mat(IRON, both(chrome(0.1), gloss(0.28)), -0.02, 1.15);
  const boardR = ramp(WHITE, 24);
  const paperR = ramp(["#4a6aa8", "#80a8e0", "#a8d0f8", "#c4e4ff", "#eef8ff"], 20);
  const B = "#1e4aa8";
  const table = bake(() => {
    part(() => {
      tube([[20, 42], [12, 62]], 2, iron);
      tube([[48, 42], [56, 62]], 2, iron);
    });
    part(() => tube([[16, 54], [52, 54]], 1.4, iron));
    part(() => tube([[34, 40], [34, 54]], 2.4, iron));
    part(() => ell(34, 54, 3.6, 3.6, mat(["#4a0c1c", "#7a1426", "#e03a3e", "#ff6a55", "#ffa184", "#ffe0d0"], gloss(0.34), 0, 1.2)));
    dot(34, 54, "#4a0c1c", 0.8);
    for (const x of [12, 56]) part(() => box(x - 2, 61, 5, 2, mat(IRON, null, -0.3, 1), 0.8, 0.8));
    part(() => poly([[12, 7], [58, 7], [63, 44], [7, 44]], (nx, ny, nz, u, v, X, Y) => {
      const l = 0.8 - (u + v - 40) * 0.0028 - 0.26 * nx - 0.3 * ny + (vn(u * 0.5, v * 0.5) - 0.5) * 0.05;
      return pick(boardR, l, X, Y);
    }, 1.6));
    part(() => box(6, 44, 58, 4, mat(["#3a1a10", "#5a2c1c", "#8a4826", "#b76e34", "#dc9a4e", "#f5c477"], wood(0.14, false), 0.04, 1.1), 0.8, 1.2));
    part(() => poly([[15, 10], [54, 10], [57, 41], [13, 41]], (nx, ny, nz, u, v, X, Y) => {
      const l = 0.6 - (u + v - 55) * 0.002 + (vn(u * 0.25, v * 0.25) - 0.5) * 0.14 + (h2(X, Y) - 0.5) * 0.07;
      return pick(paperR, v < 11.6 ? 0.9 : l, X, Y);
    }, 0.6), "#4a6aa8");
    for (let x = 19; x < 54; x += 3.5) line(x, 12, x - 1, 39, "#94bcec", 0.3);
    for (let y = 13.5; y < 40; y += 3.5) line(16, y, 54, y, "#94bcec", 0.3);
    for (let x = 19; x < 54; x += 7) line(x, 12, x - 1, 39, "#80a8e0", 0.45);
    for (let y = 17; y < 40; y += 7) line(16, y, 54, y, "#80a8e0", 0.45);
    for (const [a, b, c, d] of [[20, 14, 34, 14], [20, 14, 19, 26], [34, 14, 34, 26], [19, 26, 34, 26]]) line(a, b, c, d, B, 0.75);
    line(27, 14, 27, 20, B, 0.55);
    line(19.5, 20, 27, 20, B, 0.55);
    arc(27, 20, 4, 4, 0, 1.57, B, 0.35);
    line(22, 26, 22, 22, B, 0.35);
    line(20, 12.4, 34, 12.4, B, 0.3);
    for (const x of [20, 27, 34]) line(x, 11.8, x, 13, B, 0.3);
    arc(45, 19, 6, 6, 0, TAU, B, 0.6);
    arc(45, 19, 3, 3, 0, TAU, B, 0.4);
    line(37, 19, 53, 19, "#5a80c8", 0.35);
    line(45, 11, 45, 27, "#5a80c8", 0.35);
    for (const [x, y] of [[13.4, 9], [56, 9]]) dot(x + (x < 30 ? 2.4 : -2.6), y + 2, "#e03a3e", 0.75);
  });
  const ruler = bake(() => {
    part(() => {
      poly([[9, 24], [60, 24], [60, 29], [9, 29]], mat(["#8a5412", "#cf8d1e", "#ffcb3d", "#ffe466", "#fff09a", "#fffbd0"], noise(0.4, 0.1), 0.02, 1), 1.2);
      for (let x = 13; x < 57; x += 1.5) line(x, 25, x, 25 + ((x - 13) % 7.5 === 0 ? 2.4 : (x - 13) % 3 === 0 ? 1.6 : 0.8), "#8a5412", 0.3);
    });
    part(() => box(7, 21, 5, 11, mat(["#1c1828", "#332e46", "#504a68", "#aaa4c4", "#e6e2f4"], gloss(0.3), 0, 1.2), 1, 1.4));
    dot(9, 23, "#e6edfa", 0.6);
    dot(9, 30, "#e6edfa", 0.6);
  });
  const barrel = mat(["#141a3a", "#2c4fa8", "#4580dc", "#72b4f5", "#b6e4ff"], gloss(0.34), 0, 1.15);

  function scene(f) {
    const t = (f + 20) % 48;
    const slide = sm(t, 0, 14) - sm(t, 40, 48);
    const ry = 24 + 9 * slide;
    const drawn = sm(t, 16, 34);
    const hold = t < 42;
    const lx = 19 + 32 * drawn;
    put(table);
    if (drawn > 0 && hold) {
      line(19, 31, lx, 31, "#1450d8", 1.2);
      line(19, 32, lx, 32, "#1450d8", 0.7);
    }
    if (t >= 34 && hold) {
      line(19, 36, 40, 36, B, 0.55);
      line(19, 34, 19, 38, B, 0.55);
      line(40, 34, 40, 38, B, 0.55);
      for (const [x, d] of [[19, 1], [40, -1]]) {
        line(x, 36, x + d * 1.6, 35.2, B, 0.4);
        line(x, 36, x + d * 1.6, 36.8, B, 0.4);
      }
    }
    put(ruler, 0, ry - 24);
    const rest = t < 14 || t >= 36;
    const tx = rest ? 52 : lx, ty = rest ? 25 : 31;
    part(() => tube([[tx + 2, ty - 3], [tx + 7, ty - 12]], 1.8, barrel));
    part(() => tube([[tx, ty], [tx + 2, ty - 3]], [0.4, 1.4], iron));
    line(tx + 3, ty - 6.4, tx + 5.6, ty - 11, "#e6f4ff", 0.35);
    line(tx + 2.4, ty - 4.4, tx + 3.8, ty - 3.8, "#ffcb3d", 0.8);
    if (!rest && drawn < 1 && f % 4 < 2) {
      dot(lx + 1.2, 33.4, "#58c0ff", 0.45);
      dot(lx + 2.6, 34.6, "#58c0ff", 0.3);
    }
    if (t >= 35 && t < 41) spark(51, 31, Math.min(2, t - 35, 40 - t), "#58c0ff");
  }

  return function(frame = 0) {
    screen.fill(0);
    data = tgt = screen;
    T = null;
    scene(((frame % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drafting_table_hi;
}
]);
