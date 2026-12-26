window.pixelBatch("5201-hi",[
function(){
const neti_pot_hi = (() => {
  // 鼻うがいポット　12fps・48コマ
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

  const WARE = ["#5f5c80", "#8a86a8", "#b7b9d2", "#dde2ef", "#f6f7fb", "#ffffff"];
  const glaze = mat(WARE, both(both(gloss(0.34), speck(0.035)), noise(0.22, 0.09)), 0.06, 0.95);
  const indigo = mat(["#1c2f62", "#2a478c", "#3f6fc0", "#76a4e4", "#c4dcff"], noise(0.9, 0.2), -0.02, 0.6);
  const water = mat(["#1f4a88", "#2a63a8", "#3f8fd0", "#86cbf2", "#dff5ff"], null, 0.05, 1.1);
  const pot = bake(() => {
    part(() => tube([[49, 27], [53, 25], [56.5, 25.4], [59, 28], [59.4, 32.5], [57.4, 37.4], [54, 40], [50, 41]], 2.8, glaze));
    part(() => tube([[36, 40], [31, 39], [27, 37], [23, 33.6], [20, 30], [16, 27], [13, 25]], [4.6, 2], glaze));
    part(() => {
      ell(41, 46, 9.4, 3.1, glaze);
      ell(41, 34, 15.2, 13.2, glaze);
    });
    // 藍の帯と小花
    for (let x = 27.4; x <= 54.6; x += 0.4) {
      const dy = 2.4 * Math.sin((x - 27) / 28 * Math.PI);
      dot(x, 34.6 + dy, "#3f6fc0", 0.42);
      dot(x, 35.5 + dy, "#2a478c", 0.42);
      dot(x, 37.2 + dy, "#76a4e4", 0.22);
    }
    for (let x = 31; x <= 52; x += 6) {
      const dy = 2.4 * Math.sin((x - 27) / 28 * Math.PI);
      for (const [a, b] of [[0, -1.1], [-1.1, 0], [1.1, 0], [0, 1.1]]) ell(x + a, 40.2 + dy + b, 0.85, 0.85, indigo);
      dot(x, 40.2 + dy, "#f6f7fb", 0.3);
      dot(x + 3, 39.8 + dy, "#3f6fc0", 0.4);
    }
    arc(41, 34, 13.4, 11.4, 0.55, 2.55, "#8a86a8", 0.4);
    part(() => ell(41, 21.5, 9.6, 3.5, glaze));
    ell(41, 21.6, 7.2, 2.2, mat(["#33304c", "#5a5478", "#7a749c"], null, 0, 0.5));
    ell(41, 22.5, 5.8, 1.1, water);
    line(38, 22.2, 41, 22.2, "#dff5ff", 0.4);
    // 映り込み
    arc(41, 34, 12.6, 10.6, 3.55, 4.35, "#ffffff", 1.1);
    arc(41, 34, 12.6, 10.6, 3.2, 3.36, "#ffffff", 0.9);
    line(20, 29, 15, 25.2, "#ffffff", 0.6);
    arc(52.6, 32.8, 5, 6.6, -1.2, -0.3, "#ffffff", 0.6);
  });

  function scene(f) {
    const t = (f + 14) % 48;
    const tilt = sm(t, 0, 10) - sm(t, 36, 46);
    const a = -0.08 - 0.32 * tilt;
    spin(pot, a, 40, 34);
    rot(a, 40, 34);
    const tip = fwd(12, 24.5);
    T = null;
    const flow = sm(t, 7, 12) - sm(t, 36, 42);
    if (flow > 0.05) {
      const x0 = tip[0] - 1, y0 = tip[1] + 1, H = 59 - y0;
      const head = t < 20 ? sm(t, 7, 13) : 1;
      const start = t > 36 ? sm(t, 36, 42) : 0;
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const u = start + (head - start) * i / 14;
        pts.push([x0 - 5.5 * Math.sqrt(u), y0 + H * u]);
      }
      part(() => {
        tube(pts, [1.6 * flow + 0.3, 1.2], water);
        for (let i = 0; i < 14; i++) {
          if ((i * 2 - (f % 6) + 60) % 9 < 3) line(pts[i][0] - 0.3, pts[i][1], pts[i + 1][0] - 0.3, pts[i + 1][1], "#ffffff", 0.45);
        }
      }, "#1f4a88");
    }
    if (flow > 0.5) {
      for (let i = 0; i < 6; i++) {
        const u = ((f + i * 2) % 12) / 12, dir = i % 2 ? 1 : -1;
        const x = tip[0] - 4 + dir * (2 + (3 + i) * u), y = 59 - (6 + i % 3 * 2.4) * Math.sin(u * Math.PI);
        dot(x, y, "#2a63a8", 0.75);
        dot(x - 0.2, y - 0.2, "#86cbf2", 0.45);
        dot(x - 0.35, y - 0.35, "#ffffff", 0.2);
      }
      const w = 6 + Math.sin(f * TAU / 6) * 0.8;
      part(() => ell(tip[0] - 3, 60, w, 1.9, water), "#1f4a88");
      arc(tip[0] - 3, 60, w * 0.62, 1, 3.4, 5.6, "#dff5ff", 0.5);
      arc(tip[0] - 3, 60, w * 0.85, 1.4, 0.4, 1.6, "#86cbf2", 0.4);
    } else {
      const u = (f % 12) / 12, y = tip[1] + 2.6 + 12 * u * u;
      part(() => tube([[tip[0] - 1, y - 1.4], [tip[0] - 1, y + 0.4]], [0.35, 1.1], water), "#1f4a88");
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
return neti_pot_hi;
},
function(){
const dental_tray_hi = (() => {
  // 歯型取りのトレー　12fps・48コマ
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

  const STEEL = ["#353c58", "#4d5573", "#7d88a8", "#b4bed6", "#e6edfa", "#ffffff"];
  const steel = mat(STEEL, both(chrome(0.14), gloss(0.34)), -0.02, 1.1);
  const PUTTY = ["#7d2a4a", "#a8385c", "#cf5478", "#ee7a98", "#ffa6b8", "#ffd5da"];
  const putty = mat(PUTTY, both(noise(0.5, 0.14), speck(0.04)), 0.02, 0.95);
  const gum = mat(["#8a2a48", "#a8385c", "#d9587a", "#f5809a", "#ffadbb", "#ffd5da"], both(noise(0.6, 0.1), gloss(0.24)), 0.02, 0.9);
  const enamel = mat(["#8582a4", "#a9a6c4", "#d5d6e8", "#f4f2ee", "#fffdf4", "#ffffff"], both(gloss(0.3), noise(1.2, 0.05)), 0.1, 0.95);
  const U = (cy, rx, ry) => {
    const p = [[34 - rx - 1, cy - 4]];
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI - Math.PI * i / 16;
      p.push([34 + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    p.push([34 + rx + 1, cy - 4]);
    return p;
  };
  const spot = (cy, i) => {
    const a = Math.PI - Math.PI * (i + 0.15) / 8.3;
    return [34 + 21 * Math.cos(a), cy + 14 * Math.sin(a)];
  };
  const trayBase = bake(() => {
    part(() => {
      tube([[34, 54], [34, 60]], 4, steel);
      ell(34, 59.5, 6.2, 2.9, steel);
    });
    for (const x of [31.6, 34, 36.4]) {
      dot(x, 59.4, "#353c58", 0.65);
      dot(x + 0.2, 59.7, "#e6edfa", 0.22);
    }
    part(() => tube(U(41, 22, 15), 7.2, steel));
    for (let i = 1; i < 14; i += 2) {
      const a = Math.PI - Math.PI * i / 14;
      dot(34 + 27 * Math.cos(a), 41 + 20 * Math.sin(a), "#4d5573", 0.55);
      dot(34 + 27 * Math.cos(a) + 0.2, 41 + 20 * Math.sin(a) + 0.35, "#e6edfa", 0.22);
    }
  });
  const impression = [0, 1, 2, 3].map(k => bake(() => {
    const press = k & 1, printed = k & 2;
    part(() => tube(U(40, 21.5, 14.5), 4.6 + press * 0.8, putty), "#7d2a4a");
    if (!printed) {
      arc(34, 40, 21.5, 14.5, 0.5, 2.6, "#a8385c", 0.45);
      return;
    }
    for (let i = 0; i < 9; i++) {
      const [x, y] = spot(39.5, i);
      const w = i >= 3 && i <= 5 ? 1.8 : 2.35;
      ell(x, y, w, 2.35, mat(["#6a1e40", "#8a2c50", "#a8385c", "#c04a70"], null, -0.1, -0.9));
      arc(x, y, w + 0.3, 2.6, 0.3, 2.3, "#ffd5da", 0.55);
      line(x - w * 0.5, y, x + w * 0.5, y, "#7d2a4a", 0.35);
    }
  }));
  const model = bake(() => {
    part(() => tube(U(12.5, 21, 13), 4.3, gum));
    for (let i = 0; i < 9; i++) {
      const [x, y] = spot(13.5, i);
      const front = i >= 3 && i <= 5;
      part(() => ell(x, y, front ? 2.3 : 2.9, front ? 3.7 : 3.1, enamel), "#8a5a78");
      if (front) line(x - 0.6, y - 1.8, x - 0.6, y + 1.2, "#ffffff", 0.45);
      else {
        line(x - 1.2, y, x + 1.2, y + 0.3, "#a9a6c4", 0.35);
        line(x, y - 1.2, x + 0.1, y + 1.3, "#a9a6c4", 0.35);
        dot(x - 1.2, y - 1.3, "#ffffff", 0.4);
      }
    }
  });

  function scene(f) {
    const down = sm(f, 10, 18) - sm(f, 26, 34);
    const press = f >= 17 && f < 28 ? 1 : 0;
    const printed = f >= 26 || f < 12 ? 2 : 0;
    put(trayBase);
    put(impression[press + printed]);
    put(model, 0, down * 26);
    if (f >= 17 && f < 23) {
      const r = (f - 17) * 0.55;
      for (const [x, y, dx] of [[6, 38, -1], [61, 38, 1], [9, 52, -1], [58, 52, 1]]) {
        line(x + dx * r, y + r * 0.8, x + dx * (r + 2), y + r * 0.8 + 1.6, "#ffcb3d", 0.7);
        dot(x + dx * (r + 2), y + r * 0.8 + 1.6, "#fff09a", 0.35);
      }
    }
    if (f >= 34 && f < 46) spark(52, 45, Math.min(2.4, (f - 34) / 2, (45 - f) / 2), "#ffd5da");
    if (f < 9) spark(13, 44, Math.min(2.4, f / 2, (8 - f) / 2), "#ffd5da");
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
return dental_tray_hi;
},
function(){
const fetal_doppler_hi = (() => {
  // 胎児心音の聴取器　12fps・48コマ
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

  const SKIN = ["#8a4a40", "#b86a52", "#d98d6a", "#f2b48c", "#ffd0a8", "#ffe6c8"];
  const CASE = ["#6a6690", "#8a86a8", "#b7b9d2", "#dde2ef", "#f6f7fb", "#ffffff"];
  const TEAL = ["#123a4a", "#1e5a6a", "#2c8a92", "#43b8b4", "#86e0d0", "#d0fff0"];
  const casing = mat(CASE, both(gloss(0.28), speck(0.03)), 0.08, 0.85);
  const teal = mat(TEAL, gloss(0.3), 0, 1.1);
  const cloth1 = mat(["#4a5ca8", "#6a80c8", "#8fa6e8", "#c4d4ff", "#eef2ff"], cloth(0.14), 0, 0.8);
  const skinR = ramp(SKIN);
  const belly = bake(() => {
    const out = [[5, 62], [5, 50], [6.4, 45.6], [9, 41], [12, 37.6], [16, 35], [20, 33], [25, 32], [30, 32.4], [35, 34], [39, 36.6], [43, 40], [46, 44], [48, 48], [49.4, 55], [50, 62]];
    part(() => poly(out, (nx, ny, nz, u, v, X, Y) => {
      const d = Math.hypot(u - 21, v - 41) / 33;
      return pick(skinR, 1.04 - d * d * 0.55 - d * 0.22 + (vn(u * 0.35, v * 0.35) - 0.5) * 0.09 + (h2(X, Y) - 0.5) * 0.05, X, Y);
    }, 3));
    ell(21.5, 50.3, 1.8, 1.4, mat(SKIN, null, -0.2, -1));
    arc(21.5, 50.3, 2.2, 1.9, 0.4, 2.7, "#ffe6c8", 0.45);
    line(24, 53.5, 25, 59, "#d98d6a", 0.45);
    part(() => {
      poly([[5, 57], [12, 59], [20, 60], [28, 59.8], [36, 59], [44, 57.2], [50, 55], [50, 62], [5, 62]], cloth1);
    });
    for (const [a, b] of [[[5, 57], [20, 60]], [[20, 60], [36, 59]], [[36, 59], [50, 55]]]) line(a[0], a[1] + 0.3, b[0], b[1] + 0.3, "#eef2ff", 0.6);
    for (let x = 8; x < 48; x += 3) dot(x, 61.2 - Math.max(0, x - 36) * 0.2, "#4a5ca8", 0.3);
  });
  const heartRows = [
    ["..###.###..", ".#########.", ".#########.", "..#######..", "...#####...", "....###....", ".....#....."],
    ["...........", "...##.##...", "..#######..", "..#######..", "...#####...", "....###....", ".....#....."]
  ];
  const device = [0, 1].map(k => bake(() => {
    part(() => box(42.2, 5, 20, 25, casing, 2.6, 2));
    part(() => box(45, 8, 14, 11, mat(["#0c1a30", "#16304a", "#1f3a52", "#35607a"], null, 0, 0.6), 1, 1));
    line(46, 9, 49, 9, "#35607a", 0.5);
    heartRows[k].forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] === "#") box(46 + i, 10 + j, 1.05, 1.05, flat(j < 3 ? "#ff9ab4" : "#f25a82"), 0, 0);
    });
    dot(49, 11.4, "#ffffff", 0.5);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 2; j++) {
        ell(46.4 + i * 2.6, 22.4 + j * 2.8, 0.95, 0.95, mat(CASE, null, -0.25, 1.2));
      }
    }
    part(() => ell(56, 23.4, 2.7, 2.7, teal));
    arc(56, 23.4, 1.4, 1.4, 3.5, 5.2, "#d0fff0", 0.4);
  }));
  const probe = bake(() => {
    rot(0.7, 39, 35);
    part(() => {
      box(35, 22, 9, 11, mat(CASE, gloss(0.2), 0.06, 1.1), 3.4, 3.6);
      box(35, 27, 9, 2, teal, 0.2, 0.6);
      ell(39.5, 34, 7.6, 3.9, casing);
    });
    box(34, 35, 12, 1.3, teal, 0.5, 0.4);
    line(36.5, 23.5, 36.5, 26, "#ffffff", 0.7);
    rot();
  });

  function scene(f) {
    const beat = f % 12;
    const push = beat < 3 ? 1 : 0;
    put(belly);
    const sway = Math.sin(f / 48 * TAU * 2);
    part(() => tube([[44, 30], [46.6, 34], [50, 37 + sway], [53, 39.4 + sway], [56, 40 + sway], [58.8, 38.4 + sway * 0.5], [60, 36], [59.4, 33], [57, 30], [54, 27]], 1.3, teal));
    put(device[push ? 0 : 1]);
    put(probe, -push, push);
    // 鼓動の波
    for (let k = 0; k < 2; k++) {
      const r = 6 + ((beat + k * 6) % 12) * 1.25;
      if (r > 17) continue;
      arc(35, 39, r, r, 2.95, 4.3, "#ff5c8e", r < 14 ? 1.1 : 0.6);
      if (r < 14) arc(35.9, 39.7, r, r, 3.1, 4.15, "#ffb0c8", 0.5);
    }
    // 心拍の線
    const wave = [0, 0, 0, -1, 0, 2, -7, 4, 0, 0, -2, -2];
    for (let x = 5; x < 37; x++) {
      const y0 = 16 + wave[(x + f) % 12], y1 = 16 + wave[(x + 1 + f) % 12];
      line(x, y0, x + 1, y1, x > 29 ? "#ffd0dc" : "#ff5c8e", x > 29 ? 0.85 : 0.65);
    }
    dot(37, 16 + wave[(37 + f) % 12], "#ffffff", 0.7);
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
return fetal_doppler_hi;
},
function(){
const thyroid_gland_hi = (() => {
  // 甲状腺　12fps・48コマ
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

  const GRISTLE = ["#56688e", "#7a8ab0", "#a9bcd8", "#d3e0ee", "#eef6fc", "#ffffff"];
  const ORGAN = ["#5e1024", "#8a1e2c", "#c23a2e", "#ec6434", "#ff9444", "#ffc070", "#ffe0a0"];
  const gristle = mat(GRISTLE, both(noise(0.7, 0.12), gloss(0.24)), 0.04, 0.9);
  const organR = ramp(ORGAN, 26);
  const windpipe = bake(() => {
    part(() => {
      box(27, 17, 15, 43, mat(["#6a4060", "#9a6a84", "#c79aa8", "#e9c3c6", "#ffe0da", "#fff0e8"], noise(0.4, 0.12), 0.02, 1.2), 5, 6);
      ell(34, 59, 7.4, 3.2, mat(["#6a4060", "#9a6a84", "#c79aa8", "#e9c3c6"], null, 0, 1));
    });
    for (let y = 46; y <= 58; y += 5) {
      const pts = [];
      for (let x = 27.4; x <= 40.7; x += 1.9) pts.push([x, y + 0.5 + 1.6 * Math.sin((x - 27) / 14 * Math.PI)]);
      part(() => tube(pts, 1.05, gristle));
    }
    part(() => poly([[24, 7], [27, 6.2], [30, 6], [32, 8.6], [34, 10], [36, 8.4], [38, 6], [41, 6.2], [44, 7], [43, 12], [42, 17], [40, 22], [34, 22.6], [28, 22], [26, 17], [25, 12]], gristle, 3));
    line(34, 11, 34, 19.5, "#7a8ab0", 0.6);
    line(34.8, 11, 34.8, 19.5, "#ffffff", 0.4);
    line(28, 23, 40, 23, "#7a8ab0", 0.7);
    part(() => ell(34, 4.8, 8.2, 1.6, gristle));
  });

  function scene(f) {
    const p = Math.sin(f / 48 * TAU * 2);
    put(windpipe);
    for (const s of [-1, 1]) {
      const k = 1 + 0.07 * p;
      const X = d => 34 + s * d * k;
      const Y = v => 37 + (v - 37) * k;
      const cx = X(13), cy = Y(33);
      const pts = [[3, 36], [5, 31], [7, 26], [10, 20], [13, 16], [16, 14.6], [18, 15], [20.5, 17], [22, 20], [23.4, 24.6], [24, 29], [23.8, 35], [23, 40], [21.4, 44.4], [19, 48], [16, 51.4], [13, 53], [10, 52], [8, 50], [6, 46.6], [5, 44], [3, 42.6], [2, 42]].map(q => [X(q[0]), Y(q[1])]);
      part(() => poly(pts, (nx, ny, nz, u, v, PX, PY) => {
        const dx = (u - cx) / 12, dy = (v - cy) / 20;
        const cell = vn((u - cx) * s / k * 0.55 + 20, (v - cy) / k * 0.55 + 20);
        const l = 0.7 - 0.2 * dx - 0.25 * dy - 0.14 * (dx * dx + dy * dy) - 0.3 * nx - 0.38 * ny + (nz - 1) * 0.25;
        return pick(organR, l + (cell > 0.6 ? 0.09 : cell < 0.34 ? -0.09 : 0), PX, PY);
      }, 4), "#5e1024");
      // 血管と小葉の艶
      line(X(15), Y(17), X(14), Y(26), "#a01c34", 0.9);
      line(X(14), Y(26), X(9), Y(33), "#a01c34", 0.75);
      line(X(14), Y(26), X(18), Y(32), "#a01c34", 0.75);
      line(X(9), Y(33), X(9.6), Y(38), "#b02a3a", 0.45);
      line(X(18), Y(32), X(21), Y(34), "#b02a3a", 0.45);
      line(X(9), Y(33), X(6), Y(36), "#b02a3a", 0.45);
      line(X(15) + 0.6, Y(17.4), X(14) + 0.6, Y(25), "#ff9444", 0.35);
      for (const [dx, y] of [[18, 25], [11, 40], [17, 41], [13, 47], [8, 45], [20, 35]]) {
        arc(X(dx), Y(y) + 0.6, 1.5, 1.3, 3.5, 5.4, "#ffc070", 0.6);
        arc(X(dx), Y(y) + 0.6, 1.5, 1.3, 0.4, 2.6, "#8a1e2c", 0.45);
      }
      ell(X(17) - (s > 0 ? 2 : 0), Y(20), 1.3, 1.9, "#ffd89a");
      dot(X(17) - (s > 0 ? 2.4 : 0.4), Y(19.4), "#fff6e0", 0.55);
    }
    part(() => tube([[28, 39], [31, 40.4], [34, 41], [37, 40.4], [40, 39]], 3.4 + 0.4 * p, mat(ORGAN, noise(0.8, 0.12), -0.02, 0.9)), "#5e1024");
    // 放たれる光の粒
    for (let i = 0; i < 10; i++) {
      const u = ((f + i * 14) % 24) / 24;
      const side = i % 2 ? 1 : -1;
      const a = [-0.9, -0.35, 0.15, 0.65, 1.0][i >> 1];
      const x = 34 + side * (18 + 11 * u * Math.cos(a)), y = 35 + (12 + 14 * u) * Math.sin(a) * 1.3;
      if (u < 0.3) spark(x, y, 1, "#ffcb3d", "#fff9d0");
      else if (u < 0.75) spark(x, y, u > 0.55 ? 1 : 1.8, "#ffb13d", "#fff09a");
      else dot(x, y, "#ffcb3d", 0.45);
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
return thyroid_gland_hi;
},
function(){
const dreadlocks_hi = (() => {
  // 束ねたドレッドヘア　12fps・48コマ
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

  const HAIR = ["#1e0c10", "#35170f", "#56291a", "#7e4224", "#a96032", "#d08a4a", "#eab470"];
  const hairR = ramp(HAIR, 26);
  // よじれた毛束：線に沿った斜めのうねと細い毛筋
  const lockShade = r => (nx, ny, nz, u, v, X, Y, along, side) => {
    const tw = along * 1.55 + side * 2.4;
    const s = tw - Math.floor(tw / 3.1) * 3.1;
    const ridge = Math.sin(s / 3.1 * Math.PI);
    const l = 0.52 - 0.3 * nx - 0.34 * ny + 0.24 * (nz - 1) + (ridge - 0.72) * 0.46 + (vn(along * 2.4, side * r * 1.7) - 0.5) * 0.2;
    return pick(hairR, l, X, Y);
  };
  const bun = mat(HAIR, (u, v, X, Y) => {
    const s = Math.sin((u * 1.25 + Math.sin(v * 0.34) * 2.2) * 1.35 + v * 0.55);
    return (s > 0.55 ? 0.12 : s < -0.65 ? -0.2 : 0) + (vn(u * 2, v * 0.6) - 0.5) * 0.2;
  }, -0.08, 0.9);
  const AMBER = ["#4a2410", "#6a3418", "#a4602a", "#d6974a", "#f7cd80", "#fff0c0"];
  const grain = both(wood(0.16, false), gloss(0.34));
  const beads = [null, mat(AMBER, grain), mat(["#4a0c1c", "#7a1426", "#c02a38", "#f2554a", "#ffa184"], grain), mat(["#0e2c38", "#1d4a58", "#2c8a8a", "#4cc2ac", "#b0f0d0"], grain)];
  const cordCols = [["#7a1426", "#c02a38", "#ff6a55"], ["#8a5412", "#cf8d1e", "#ffe466"], ["#14442c", "#2e7a46", "#85d45c"]];
  const bands = bake(() => {
    part(() => {
      cordCols.forEach(([a, b, c], i) => {
        const pts = [[24 + i * 0.5, 18 + i * 3], [29, 19.1 + i * 3], [34, 19.5 + i * 3], [39, 19.1 + i * 3], [44 - i * 0.5, 18 + i * 3]];
        tube(pts, 1.45, (nx, ny, nz, u, v, X, Y, along) => (((along * 1.6 + ny * 1.4) % 2 < 0.7) ? col(a) : ny < -0.35 ? col(c) : col(b)));
      });
    });
  });

  function scene(f) {
    const swing = Math.sin(f / 48 * TAU * 2);
    const lock = (x0, y0, x1, y1, r, lag, bead) => {
      const s = Math.sin(f / 48 * TAU * 2 - lag);
      const hop = Math.abs(Math.cos(f / 48 * TAU * 2 - lag)) * 1.6;
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        const bow = Math.sin(u * Math.PI) * (x1 - x0) * 0.22;
        pts.push([x0 + (x1 - x0) * u + bow + s * 4.2 * u * u, y0 + (y1 - y0) * u - hop * u * u]);
      }
      part(() => tube(pts, [r, r - 0.7], lockShade(r)));
      // 毛先のほつれ
      const e = pts[8], q = pts[7];
      for (const d of [-1.6, 0, 1.6]) line(e[0] + d, e[1] + r - 1.4, e[0] + d * 1.5 + (e[0] - q[0]) * 0.4, e[1] + r + 0.8, "#7e4224", 0.4);
      for (const [i, kind] of bead) {
        const [x, y] = pts[i];
        part(() => ell(x, y, r + 0.6, 2.9, beads[kind]));
        line(x - r + 0.4, y + 0.9, x + r - 0.4, y + 0.9, kind === 1 ? "#6a3418" : kind === 2 ? "#4a0c1c" : "#0e2c38", 0.45);
        dot(x - 2, y - 1.1, "#fff6d8", 0.55);
      }
    };
    lock(27, 22, 11, 48, 4.2, 0.9, [[6, 1]]);
    lock(41, 22, 57, 48, 4.2, 0.9, [[5, 2]]);
    lock(30, 23, 22, 55, 4.6, 0.6, [[5, 3], [7, 1]]);
    lock(38, 23, 46, 55, 4.6, 0.6, [[4, 1]]);
    lock(34, 24, 34, 59, 5, 0.3, [[6, 2]]);
    // 結い上げた根元
    part(() => ell(34 + swing, 12, 12, 8.5, bun));
    for (let k = -2; k <= 2; k++) {
      line(34 + swing + k * 4, 6 + Math.abs(k), 34 + swing + k * 3, 12, "#35170f", 0.5);
      line(34 + swing + k * 3, 12, 34 + swing + k * 2.2, 18, "#35170f", 0.5);
      line(33 + swing + k * 4, 6.6 + Math.abs(k), 32.6 + swing + k * 3.2, 11, "#d08a4a", 0.4);
    }
    put(bands);
    part(() => {
      tube([[43, 21], [46 + swing, 23.6], [48 + swing * 2, 27], [49 + swing * 3, 32]], 0.9, "#f2554a");
      ell(49 + swing * 3, 34, 2.7, 2.7, beads[1]);
    });
    dot(48.2 + swing * 3, 33.1, "#fff6d8", 0.5);
    // 玉の鳴る合図
    const hit = f % 12;
    if (hit < 5) {
      const s = swing > 0 || (f % 24) < 12 ? 1 : -1;
      const x = 34 + s * 26, y = 36, d = hit * 0.4;
      for (let k = -1; k <= 1; k++) {
        line(x + s * d, y + k * 5, x + s * (d + 2.4), y + k * 6.2, "#ffcb3d", 0.8);
        dot(x + s * (d + 2.4), y + k * 6.2, "#fff09a", 0.35);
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
return dreadlocks_hi;
},
function(){
const shush_finger_hi = (() => {
  // しーっの人差し指　12fps・48コマ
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

  const SKIN = ["#7a3830", "#b86a52", "#d98d6a", "#f2b48c", "#ffd0a8", "#ffe6c8", "#fff4e4"];
  const HAIR = ["#1c0e1c", "#2e1a2c", "#4c2a40", "#744058", "#a86078", "#d090a4"];
  const hairR = ramp(HAIR, 24);
  const skinSoft = mat(SKIN, noise(0.35, 0.05), 0.12, 0.55);
  const hand = mat(SKIN, both(noise(0.7, 0.07), gloss(0.1)), 0.02, 0.85);
  const strands = (u, v) => (vn((u - 34) * 1.4 + Math.sin(v * 0.14) * (u - 34) * 0.25, v * 0.12) - 0.5) * 0.3;
  const K = "#251728";
  const head = bake(() => {
    part(() => ell(34, 30.5, 27, 25.5, mat(HAIR, strands, -0.12, 0.8)));
    part(() => {
      ell(9.5, 34, 4, 5.5, hand);
      ell(58.5, 34, 4, 5.5, hand);
    });
    arc(9.8, 34.4, 1.8, 2.8, 1.4, 4.6, "#b86a52", 0.55);
    arc(58.2, 34.4, 1.8, 2.8, -1.4, 1.6, "#b86a52", 0.55);
    part(() => ell(34, 33, 23, 24, skinSoft));
    part(() => poly([[9, 30], [8, 18], [11, 12], [16, 8], [22, 5.4], [28, 4], [36, 3.8], [44, 5], [50, 7.6], [55, 12], [58.6, 19], [60, 26], [59, 32], [56, 27], [53, 22], [49, 17], [46, 22], [42, 15], [36, 20], [30, 14], [23, 21], [19, 17], [14, 26], [11, 33]], (nx, ny, nz, u, v, X, Y) => {
      const ring = Math.abs(Math.hypot((u - 33) / 1.2, v - 30) - 20.5);
      const l = 0.84 - Math.hypot(u - 24, v - 8) / 48 - 0.3 * nx - 0.36 * ny + strands(u, v) + (ring < 1.6 ? 0.17 * (1 - ring / 1.6) : 0);
      return pick(hairR, l, X, Y);
    }, 2.4));
    line(18, 12, 26, 7.4, "#a86078", 0.5);
    line(44, 9, 50, 13, "#a86078", 0.5);
    line(30, 14, 33, 6, "#2e1a2c", 0.45);
    line(42, 15, 39, 6, "#2e1a2c", 0.45);
    for (const x of [16, 52]) {
      ell(x, 39.4, 4.2, 2.3, (nx, ny, nz, u, v, X, Y) => (nx * nx + ny * ny + BAYER[(Y & 3) * 4 + (X & 3)] * 0.7 < 0.62 ? col("#ff9a94") : 0));
      line(x - 2, 40.4, x - 1, 38.4, "#f2706e", 0.45);
      line(x + 0.6, 40.4, x + 1.6, 38.4, "#f2706e", 0.45);
    }
    arc(34, 36, 2, 1.6, 0.7, 2.4, "#d98d6a", 0.55);
  });
  const eye = (x) => {
    part(() => ell(x, 31, 3.7, 4.7, mat(["#160a1c", "#2a1630", "#3a2040", "#6a4070"], null, -0.1, -1.1)));
    ell(x - 1.1, 29, 1.25, 1.5, "#ffffff");
    dot(x + 1.3, 33, "#c890c0", 0.55);
    dot(x + 2.2, 31.8, "#c890c0", 0.3);
    arc(x - 0.4, 31.6, 4.4, 5.8, 3.95, 5.5, K, 0.95);
    line(x - 3.6, 27.4, x - 4.9, 26.2, K, 0.6);
  };
  const eyes = [0, 1].map(wink => bake(() => {
    eye(22);
    if (!wink) { eye(46); return; }
    line(42, 30, 45.6, 33, K, 1.2);
    line(45.6, 33, 49, 31, K, 1.2);
    line(49, 31, 51, 29, K, 0.8);
    line(47.4, 32.4, 48.6, 34.4, K, 0.55);
  }));

  function scene(f) {
    const nearBy = sm(f, 4, 12) - sm(f, 34, 44);
    const wink = f >= 14 && f < 32;
    put(head);
    line(17, 24, 21, 22.5 + nearBy * 0.6, "#744058", 0.9);
    line(21, 22.5 + nearBy * 0.6, 25, 22 + nearBy, "#744058", 0.7);
    line(43, 22 + nearBy, 47, 22.5 + nearBy * 0.6, "#744058", 0.7);
    line(47, 22.5 + nearBy * 0.6, 51, 24, "#744058", 0.9);
    put(eyes[wink ? 1 : 0]);
    if (wink && f < 22) spark(56, 24, Math.min(2.4, (f - 14) / 2, (21 - f) / 2), "#ffcb3d");
    // すぼめた唇
    part(() => ell(34, 43, 6.5 - nearBy, 4.4, mat(["#7a2038", "#a8344e", "#d94a62", "#f26c78", "#ff9a98", "#ffd0c8"], gloss(0.3), 0.02, 1)), "#8a3a48");
    line(29 + nearBy * 0.5, 43.2, 39 - nearBy * 0.5, 43.2, "#8a2a44", 0.55);
    const dy = -nearBy * 2.5;
    part(() => tube([[36, 57 + dy], [37, 54 + dy]], 6.8, hand));
    part(() => tube([[34, 53 + dy], [34, 45.5 + dy], [34, 38 + dy]], [3.9, 3.3], hand));
    ell(34, 37.7 + dy, 1.95, 2.4, mat(["#d98d7a", "#f2a89c", "#ffc4bc", "#fff0e8"], null, 0.08, 1));
    dot(33.2, 36.4 + dy, "#ffffff", 0.35);
    arc(34, 45 + dy, 2.6, 1.3, 0.5, 2.6, "#b86a52", 0.45);
    arc(34, 47 + dy, 2.8, 1.3, 0.7, 2.4, "#b86a52", 0.4);
    for (let i = 0; i < 3; i++) {
      part(() => tube([[38, 52 + dy + i * 3.6], [45 - i, 52 + dy + i * 3.6]], 2.3, hand), "#9a5040");
      arc(43.6 - i, 52 + dy + i * 3.6, 1.4, 1.5, -0.8, 0.8, "#ffc4bc", 0.55);
    }
    part(() => tube([[28, 58 + dy], [31, 55.4 + dy], [33, 54 + dy], [36, 54.4 + dy], [39, 56 + dy]], [3.2, 2.6], hand), "#9a5040");
    // 息の線
    if (nearBy > 0.4) {
      const k = (f % 8) * 0.5;
      for (let i = 0; i < 3; i++) {
        const vy = (i - 1) * 4;
        const x0 = 22 - k * 2;
        line(x0, 45 + vy, x0 - 2, 45 + vy + (i - 1) * 0.8, "#4580dc", 0.85);
        line(x0 - 2, 45 + vy + (i - 1) * 0.8, x0 - 4, 45 + vy + (i - 1) * 1.8, "#72b4f5", 0.55);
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
return shush_finger_hi;
},
function(){
const forked_tongue_hi = (() => {
  // 二又の蛇の舌　12fps・48コマ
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

  const GREEN = ["#0e2a26", "#1d4a36", "#2a7240", "#43a047", "#72c84c", "#b4e86a", "#e8ffa8"];
  const CREAM = ["#70481a", "#a87a22", "#d8ac34", "#f7d65a", "#fff09a", "#fffbd0"];
  const RED = ["#4a0c24", "#8a1230", "#c42038", "#ee3c48", "#ff7a70", "#ffb8a8"];
  const greenR = ramp(GREEN, 26), creamR = ramp(CREAM, 20);
  const K = "#251728";
  // うろこ：互い違いの丸い鱗の縁を暗く、上側を明るく
  const scales = (size, a) => (u, v) => {
    const step = size * 0.72, row = Math.floor(v / step);
    for (let k = row - 1; k <= row + 1; k++) {
      const off = (k & 1) * size * 0.5;
      const dx = u - (Math.round((u - off) / size) * size + off), dy = v - k * step;
      const d = Math.sqrt(dx * dx + dy * dy) / (size * 0.66);
      if (d <= 1) return d > 0.72 && dy > 0 ? -a : dy < 0 && d < 0.6 ? a * 0.7 : 0;
    }
    return 0;
  };
  const neck = bake(() => {
    part(() => tube([[50, 30], [53.4, 35], [55, 40], [54.4, 46], [52, 51], [47.4, 54.4], [42, 56], [36, 57], [30, 57]], [10, 6], mat(GREEN, scales(3.4, 0.14), -0.04, 1)));
    part(() => tube([[48, 42], [47.8, 46], [47, 50], [44, 52.6], [40, 54], [35, 55.6], [31, 56]], [3.4, 2.4], mat(CREAM, noise(0.6, 0.1), -0.02, 0.8)));
    for (let x = 33; x <= 46; x += 3.2) line(x, 53 - (x - 33) / 5, x + 1.2, 59 - (x - 33) / 3, "#a87a22", 0.5);
  });
  const headTop = bake(() => {
    const tex = scales(3.1, 0.12);
    part(() => poly([[15, 29], [15.6, 26], [17, 23], [20, 20.8], [24, 19], [28, 17.8], [32, 17], [35, 13.6], [38, 11], [43, 9.2], [48, 9], [53, 10.4], [57, 13], [60.4, 17.4], [62, 22], [62, 27.4], [61, 32], [58, 35.4], [54, 37], [46, 34], [38, 33], [26, 35], [21, 34.8], [18, 34]], (nx, ny, nz, u, v, X, Y) => {
      const l = 1 - Math.hypot(u - 32, v - 12) / 44 - 0.32 * nx - 0.4 * ny + (nz - 1) * 0.3 + (u > 33 || v < 24 ? tex(u, v) : (vn(u * 0.8, v * 0.8) - 0.5) * 0.08);
      return pick(greenR, l, X, Y);
    }, 4));
    line(17, 33, 26, 34, "#b4e86a", 0.75);
    line(26, 34, 40, 32, "#72c84c", 0.75);
    line(40, 32, 52, 36, "#2a7240", 0.75);
    for (const x of [20, 27]) {
      part(() => poly([[x, 33.8], [x + 3.2, 33.8], [x + 2.2, 36.6], [x + 0.9, 39.4]], mat(["#a9a6c4", "#d5d6e8", "#fffaf0", "#ffffff"], null, 0.12, 1.2), 1.4), "#4a1030");
    }
    part(() => ell(37, 21, 5.6, 5.1, mat(CREAM, noise(1.4, 0.16), -0.04, 1)));
    line(29, 15.4, 33, 14.2, "#1d4a36", 0.9);
    line(33, 14.2, 42, 15, "#1d4a36", 1.1);
    line(30, 13.4, 40, 13.2, "#72c84c", 0.55);
    ell(19.6, 25, 1.3, 0.9, K);
    arc(19.8, 25, 2.2, 1.9, 3.4, 5.6, "#b4e86a", 0.45);
    line(21.6, 21.4, 25.4, 20, "#e8ffa8", 0.55);
    ell(43.4, 25.4, 2.4, 1.4, (nx, ny, nz, u, v, X, Y) => (nx * nx + ny * ny + BAYER[(Y & 3) * 4 + (X & 3)] * 0.8 < 0.7 ? col("#e8805a") : 0));
  });
  const eyeOpen = bake(() => {
    ell(37.2, 21.4, 1.25, 3.9, "#1a0c18");
    dot(35.6, 19.4, "#ffffff", 0.75);
    dot(38.6, 23.4, "#fff09a", 0.4);
  });
  const eyeShut = bake(() => {
    part(() => ell(37, 21, 5.6, 5.1, mat(GREEN, scales(2.4, 0.1), 0, 0.9)), null);
    arc(37, 19, 5, 3.4, 0.35, 2.8, K, 0.85);
  });

  function scene(f) {
    const c = (f + 7) % 24;
    const flick = c < 18 ? sm(c, 0, 4) * (1 - sm(c, 14, 18)) : 0;
    const ext = 0.25 + 0.75 * (f % 48 < 24 ? flick : flick * 0.9);
    const wob = Math.sin(f * TAU / 4) * 2.6 * flick;
    const gape = Math.round(flick);
    put(neck);
    part(() => poly([[18, 33], [32, 31], [46, 30], [48, 40], [34, 43], [22, 45 + gape]], mat(["#2a0820", "#4a1030", "#7a1c3c", "#a83c54"], null, 0, 0.5), 3));
    const jawTex = scales(3, 0.1);
    part(() => poly([[21, 43 + gape], [30, 42 + gape], [40, 39], [50, 34], [53, 42], [50, 45.6], [46, 48], [40, 49.6], [34, 50 + gape], [29, 49.6 + gape], [25, 48 + gape], [22.4, 46 + gape]], (nx, ny, nz, u, v, X, Y) => {
      if (v > 45 + gape) return pick(creamR, 1.08 - u / 75 - 0.3 * nx - 0.3 * ny + (vn(u * 1.3, v * 0.3) - 0.5) * 0.14, X, Y);
      return pick(greenR, 0.86 - u / 115 - 0.3 * nx - 0.36 * ny + jawTex(u, v), X, Y);
    }, 2.4));
    line(22, 43 + gape, 30, 42 + gape, "#e88a9a", 0.7);
    line(30, 42 + gape, 42, 38, "#e88a9a", 0.7);
    // 舌
    const fork = 40 - 35 * ext - 3;
    const bx = Math.max(12, fork + 7);
    const by = 39 + wob * 0.5;
    const tongue = mat(RED, gloss(0.2), 0.02, 1);
    part(() => {
      tube([[42, 38], [36, 38.7], [30, 39], [(30 + bx) / 2, (39 + by) / 2 + 0.4], [bx, by]], [2.8, 1.8], tongue);
      tube([[bx, by - 0.5], [bx - 4, by - 2], [bx - 6.4, by - 3.6 + wob * 0.6], [bx - 8, by - 5 + wob]], [1.6, 0.6], tongue);
      tube([[bx, by + 0.5], [bx - 4, by + 2], [bx - 6.4, by + 3.6 + wob * 0.6], [bx - 8, by + 5 + wob]], [1.6, 0.6], tongue);
    }, "#4a0c24");
    line(bx + 1, by, 34, 39, "#ff9a88", 0.5);
    put(headTop);
    put(f >= 34 && f < 36 ? eyeShut : eyeOpen);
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
return forked_tongue_hi;
},
function(){
const luminol_glow_hi = (() => {
  // ルミノール発光実験　12fps・48コマ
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

  const DARK = ["#0c0c22", "#141430", "#24244c", "#3a3c70", "#6668a8", "#a0a8e0"];
  const GLOW = ["#122468", "#1c3a8a", "#2a68cc", "#38a8f0", "#7ce4ff", "#c0f6ff", "#ffffff"];
  const glowR = ramp(GLOW, 26);
  const tubeGlass = mat(["#4a5890", "#7c8cc0", "#b4c4e8", "#e6f0ff", "#ffffff"], gloss(0.3), 0, 1.2);
  const half = y => (y < 29 ? 6.5 : 6.5 + (y - 29) * 0.66);
  const flask = bake(() => {
    const body = [[27, 19], [39, 19], [39, 29], [59, 56], [57.6, 59.6], [53, 62], [13, 62], [8.4, 59.6], [7, 56], [27, 29]];
    const darkR = ramp(DARK, 24);
    part(() => poly(body, (nx, ny, nz, u, v, X, Y) => {
      const s = (u - 33) / half(v);
      let l = 0.42 - s * 0.24 - 0.2 * ny + (Math.abs(s) > 0.86 ? 0.2 : 0) + (vn(u * 0.25, v * 0.25) - 0.5) * 0.07;
      if (s > -0.78 && s < -0.6) l += 0.12;
      return pick(darkR, l, X, Y);
    }, 2.2));
  });
  const reflect = bake(() => {
    line(29.2, 22, 29.2, 29, "#8fa0e0", 0.9);
    line(28, 31, 12.4, 55, "#8fa0e0", 0.8);
    line(29.6, 33, 24.6, 40.6, "#c8d4ff", 1.2);
    line(23.4, 42.6, 22.4, 44, "#c8d4ff", 1);
    dot(11.4, 57, "#c8d4ff", 0.7);
    for (let y = 42; y <= 56; y += 7) {
      line(33 + half(y) - 6, y, 33 + half(y) - 3, y, "#c8d4ff", 0.55);
      line(33 + half(y) - 5, y + 2.4, 33 + half(y) - 3.4, y + 2.4, "#6668a8", 0.4);
    }
    arc(33, 58, 21, 3, 0.5, 2.6, "#6668a8", 0.6);
    part(() => ell(33, 19, 9, 2.7, mat(DARK, gloss(0.3), 0.04, 1.2)));
    ell(33, 19, 6.6, 1.5, "#7ce4ff");
    arc(33, 19, 6.2, 1.2, 0.3, 2.8, "#e6ffff", 0.5);
  });
  const testTube = bake(() => {
    rot(-0.95, 49, 9);
    part(() => {
      box(45, 1, 9, 17, tubeGlass, 2, 3.5);
      ell(49, 1.5, 4.2, 2.6, tubeGlass);
      box(46, 7, 7, 11, mat(["#1c3a8a", "#2a68cc", "#38a8f0", "#7ce4ff"], null, 0.05, 1.2), 1.5, 3);
      box(46, 7, 7, 1.2, flat("#e6ffff"), 0, 0);
      box(47, 8.4, 1.2, 8.6, flat("#c0f6ff"), 0, 0);
      ell(49, 18, 5.6, 1.7, tubeGlass);
    });
    for (let y = 4; y <= 16; y += 3) line(51.4, y, 52.8, y, "#4a5890", 0.4);
    rot();
  });

  function scene(f) {
    const ph = f / 48 * TAU;
    put(flask);
    // 渦を巻く発光
    const top = 34 + Math.sin(ph * 2);
    area(10, top - 1.5, 56, 60.5, (u, v, X, Y) => {
      const w = half(v) - 3, dx = u - 33;
      if (dx < -w || dx > w) return 0;
      const surf = top + Math.sin(u * 0.55 + ph * 4) * 0.45;
      if (v < surf) return 0;
      const dy = (v - 50) * 1.45, r = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx);
      const s = Math.sin(a * 2 + r * 0.42 - ph * 4);
      let l = 0.42 + 0.24 * s + 0.36 * (1 - r / 24) + 0.09 * Math.sin(a * 5 - r * 0.8 + ph * 8);
      if (v < surf + 1) l = 0.92;
      if (Math.abs(dx) > w - 1) l -= 0.18;
      return pick(glowR, l, X, Y);
    });
    put(reflect);
    put(testTube);
    rot(-0.95, 49, 9);
    const tip = fwd(46, 18);
    rot();
    part(() => {
      tube([[tip[0], tip[1] + 1], [(tip[0] + 35.5) / 2, 12.4], [35.5, 14], [33.8, 16.8], [33, 20]], 1.2, mat(["#2a68cc", "#38a8f0", "#7ce4ff", "#e6ffff"], null, 0.1, 1));
      for (let i = 0; i < 3; i++) {
        const u = ((f + i * 4) % 12) / 12;
        dot(tip[0] + (33 - tip[0]) * u, tip[1] + 1 + (19 - tip[1]) * u * u, "#ffffff", 0.6);
      }
    }, "#2a68cc");
    // こぼれる光の粒
    for (let i = 0; i < 9; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const s = i % 2 ? 1 : -1;
      const x = 33 + s * (9 + 17 * u + 2 * Math.sin(ph * 3 + i));
      const y = 19 - 9 * Math.sin(u * Math.PI) + 16 * u * u + (i % 3) * 2;
      if (i % 3 === 0) spark(x, y, u < 0.6 ? 2 : 1, "#2a68cc", "#7ce4ff");
      else if (u < 0.7) {
        dot(x + 0.4, y + 0.4, "#2a68cc", 1.05);
        dot(x, y, "#38a8f0", 0.75);
        dot(x - 0.3, y - 0.3, "#c0f6ff", 0.35);
      } else dot(x, y, "#38a8f0", 0.5);
    }
    for (let i = 0; i < 6; i++) {
      const u = ((f + i * 8) % 24) / 24;
      const x = 23 + i * 4 + Math.sin(u * TAU) * 2, y = 58 - u * 20;
      if (y > top + 2) {
        dot(x, y, "#e6ffff", 0.55);
        dot(x + 0.3, y + 0.5, "#7ce4ff", 0.3);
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
return luminol_glow_hi;
},
function(){
const newton_disc_hi = (() => {
  // ニュートンの色円盤　12fps・48コマ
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
  const STEEL = ["#353c58", "#4d5573", "#7d88a8", "#b4bed6", "#e6edfa", "#ffffff"];
  const steel = mat(STEEL, both(chrome(0.12), gloss(0.34)), -0.02, 1.1);
  const HUE = ["#e8283c", "#ff8a1e", "#ffe030", "#38c050", "#20b4d8", "#3858d8", "#9a40c8"];
  const white = col("#f8f8f8");
  const hues = HUE.map(col);
  const K = "#251728";
  const stand = bake(() => {
    part(() => box(30, 40, 9, 18, steel, 1, 4));
    part(() => poly([[15, 56], [53, 56], [57, 60], [57, 63], [11, 63], [11, 60]], mat(WOOD, wood(0.14, false), 0.02, 1.2), 1.8));
    line(12, 60.6, 56, 60.6, "#f5c477", 0.5);
    for (const x of [15, 53]) dot(x, 61.8, "#3a1a10", 0.55);
    part(() => ell(34, 27, 25, 25, mat(STEEL, both(brushed(0.16), gloss(0.2)), -0.02, 1.2)));
    arc(34, 27, 23.4, 23.4, 3.3, 5, "#ffffff", 0.55);
  });
  const gold = mat(["#5a3408", "#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a", "#ffffff"], gloss(0.3), -0.02, 1.2);
  const knob = mat(["#4a0c1c", "#7a1426", "#c02a38", "#f2554a", "#ffa184", "#ffe0d0"], gloss(0.34), 0, 1.2);

  function scene(f) {
    const u = f / 48;
    const speed = (1 - Math.cos(u * TAU)) / 2;
    const ang = TAU * 3 * (u - Math.sin(u * TAU) / TAU) + 0.25;
    const blur = sm(speed, 0.25, 0.95) * 4;
    const tint = hues.map(c => mix(c, white, blur * 0.2));
    const soft = hues.map(c => mix(c, white, Math.min(1, blur * 0.2 + 0.18)));
    put(stand);
    part(() => area(12, 5, 56, 49, (px, py, X, Y) => {
      const dx = px - 34, dy = py - 27, r = Math.sqrt(dx * dx + dy * dy);
      if (r > 21.8) return 0;
      let a = (Math.atan2(dy, dx) - ang) / TAU * 7;
      a -= Math.floor(a / 7) * 7;
      const i = a | 0, frac = a - i, dith = BAYER[(Y & 3) * 4 + (X & 3)];
      let c = tint[i];
      if (blur < 2) {
        if (frac < 0.6 / Math.max(3, r / 2.2)) c = soft[i];
        else if (dith * 0.5 + (r - 14) / 16 < 0) c = mix(c, white, 0.12);
      } else {
        const ring = (r + dith * 1.6) % 5;
        if (ring < 1.2) c = blur < 3.4 ? soft[((r / 5 | 0) + i) % 7] : mix(tint[i], white, 0.45);
      }
      const light = -(dx + dy) / 44;
      if (light > 0) c = mix(c, white, light * 0.34);
      else c = mix(c, 0xff5a2c38, -light * 0.3);
      if (r > 20.6) c = mix(c, 0xff50283c, 0.22);
      return c;
    }));
    part(() => ell(34, 27, 4.6, 4.6, steel));
    dot(32.8, 25.8, "#ffffff", 0.9);
    dot(34, 27, "#4d5573", 0.9);
    arc(34, 27, 18.4, 18.4, 3.5, 4.5, "#ffffff", 0.9);
    arc(34, 27, 16.4, 16.4, 3.75, 4.25, "#ffffff", 0.45);
    dot(34 + 18.4 * Math.cos(4.75), 27 + 18.4 * Math.sin(4.75), "#ffffff", 0.6);
    // 手回しハンドル
    const h = ang / 3;
    line(34, 50.2, 46, 52.4, "#3a3050", 1.1);
    line(34, 51.6, 46, 53.8, "#3a3050", 1.1);
    part(() => ell(48, 53, 6.2, 6.2, gold));
    for (let k = 0; k < 6; k++) dot(48 + 4.2 * Math.cos(h + k * TAU / 6), 53 + 4.2 * Math.sin(h + k * TAU / 6), "#8a5412", 0.55);
    const kx = 48 + 6.5 * Math.cos(h * 2), ky = 53 + 6.5 * Math.sin(h * 2);
    part(() => tube([[48, 53], [kx, ky]], 1.4, steel));
    part(() => ell(kx, ky, 2.9, 2.9, knob));
    dot(kx - 0.9, ky - 1, "#ffffff", 0.45);
    dot(48, 53, K, 0.8);
    if (speed > 0.55) {
      const k = (f % 4);
      arc(34, 27, 29, 29, -0.5 + k * 0.12, 0.3 + k * 0.12, "#8fa0c8", 0.8);
      arc(34, 27, 29, 29, Math.PI - 0.5 + k * 0.12, Math.PI + 0.3 + k * 0.12, "#8fa0c8", 0.8);
    }
    if (speed > 0.9) spark(55, 8, f % 2 + 1, "#ffcb3d", "#fff09a");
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
return newton_disc_hi;
},
function(){
const capillary_tubes_hi = (() => {
  // 毛細管現象の実験　12fps・48コマ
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
  const DYE = ["#5a0c40", "#8a1858", "#c4287a", "#ee4c9c", "#ff8cc4", "#ffd0e8", "#fff0f8"];
  const glass = mat(GLASS, gloss(0.3), 0.02, 0.9);
  const dyeR = ramp(DYE, 24);
  const glassR = ramp(GLASS, 22);
  const tubes = [[9, 13, 44], [27, 9, 33], [41, 7, 22], [53, 5, 11]];
  const dish = bake(() => {
    part(() => {
      ell(34, 57, 29, 6.6, glass);
      box(5, 50, 59, 8, mat(GLASS, null, -0.08, 0.9), 0, 0);
      box(5, 50, 3, 8, flat("#d4e8fc"), 0, 0);
      box(61, 50, 3, 8, flat("#6e90c0"), 0, 0);
    });
    part(() => ell(34, 50.5, 29, 6, mat(GLASS, null, 0.08, 0.8)));
    ell(34, 51, 26.2, 4.5, (nx, ny, nz, u, v, X, Y) => pick(dyeR, 0.52 + ny * 0.14 - nx * 0.08 + (vn(u * 0.3, v * 1.6) - 0.5) * 0.1, X, Y));
    for (let x = 10; x < 58; x += 1) {
      const y = 55 + 2.5 * Math.sin((x - 6) / 57 * Math.PI);
      line(x, y - 0.8, x + 1, y - 0.8 + 0.05, "#ff8cc4", 0.6);
      line(x, y, x + 1, y, "#c4287a", 0.9);
      line(x, y + 0.9, x + 1, y + 0.9, "#ee4c9c", 0.8);
    }
  });
  const shine = bake(() => {
    line(12, 55, 18, 57, "#ffffff", 0.9);
    line(22, 58, 24, 58, "#ffffff", 0.7);
    arc(34, 57, 27, 5.6, 0.45, 1.25, "#f0faff", 0.55);
    tubes.forEach(([x, w]) => {
      for (let y = 12; y < 46; y += 5) line(x + w - 4, y, x + w - 2, y, "#6e90c0", 0.4);
    });
  });
  const wall = tubes.map(([x, w]) => bake(() => {
    part(() => box(x, 5, w, 48, (nx, ny, nz, u, v, X, Y) => {
      const s = (u - (x - 0.5 + w / 2)) / (w / 2);
      const l = 0.74 - s * 0.14 + (Math.abs(s) > 0.72 ? -0.3 : 0) + (s > -0.62 && s < -0.36 ? 0.2 : 0) + (vn(u * 0.4, v * 0.08) - 0.5) * 0.08;
      return pick(glassR, l, X, Y);
    }, 0.8, 0), "#35507e");
  }));

  function scene(f) {
    const ph = f / 48 * TAU;
    put(dish);
    tubes.forEach(([x, w, top], i) => {
      const lv = top + 1.4 * Math.sin(ph * 2 + i * 1.4);
      put(wall[i]);
      const cx = x - 0.5 + w / 2, hw = w / 2 - 1;
      const depth = w > 8 ? 1.5 : 2;
      // 凹んだ液面をもつ液柱
      area(cx - hw, lv - 2, cx + hw, 52.5, (u, v, X, Y) => {
        const s = (u - cx) / hw;
        if (s < -1 || s > 1) return 0;
        const surf = lv + 1 - s * s * depth;
        if (v < surf) return 0;
        if (v < surf + 0.6) return dyeR[22];
        let l = 0.56 - s * 0.24 - s * s * 0.16 + (s > -0.66 && s < -0.34 ? 0.22 : 0);
        if (v < surf + 1.6) l += 0.16;
        return pick(dyeR, l, X, Y);
      });
      line(x + 1.8, 9, x + 1.8, Math.max(9, lv - 4), "#ffffff", 0.7);
      if (w > 6) line(x + 3.4, 9, x + 3.4, 13, "#ffffff", 0.45);
      part(() => ell(cx, 5, w / 2 - 0.2, 1.7, glass), "#35507e");
      ell(cx, 5, Math.max(1, w / 2 - 1.8), 0.7, "#6e90c0");
      // 管の中を昇る光
      const gy = 48 - ((f + i * 12) % 24) / 24 * (48 - lv - 4);
      dot(cx + 0.4, gy, "#ffd0e8", 0.65);
      dot(cx + 0.4, gy + 1.3, "#ff8cc4", 0.4);
      arc(cx, 52.5, w / 2 + 1.2 + Math.sin(f * TAU / 12) * 0.35, 1.5, 0.15, 3, "#ff8cc4", 0.7);
      const tw = (f + i * 12) % 48;
      spark(x + 2, lv - 1, tw < 4 ? 2 : tw < 8 ? 1 : -1, "#ff8cc4", "#ffffff");
    });
    put(shine);
    const sx = 8 + (f % 48);
    if (sx < 58) line(sx, 52.4, sx + 2, 52.4, "#ffd0e8", 0.7);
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
return capillary_tubes_hi;
}
]);
