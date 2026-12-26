window.pixelBatch("5221-hi",[
function(){
const step_stool_hi = (() => {
  // 折りたたみ踏み台　12fps・48コマ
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

  const RED = ["#3a0814", "#6a1020", "#a81c2c", "#e03a36", "#ff6a50", "#ffa888", "#ffe0d0"];
  const PALE = ["#3c3854", "#5a5470", "#b7b9d2", "#e4e8f4", "#ffffff"];
  const LIT = ["#7a480c", "#a86a12", "#ffb830", "#ffe452", "#fffbd0"];
  const redM = mat(RED, gloss(0.34), 0, 1.15);
  const redFar = mat(RED, gloss(0.15), -0.28, 0.9);
  const rubber = mat(["#0e0c16", "#1c1828", "#332e46", "#504a68", "#787296"], null, 0, 1.2);
  const nonslip = (u, v, X, Y) => (((X % 4 === 0) && (Y % 3 === 0)) ? -0.2 : 0) + (vn(u * 1.1, v * 1.1) - 0.5) * 0.08;
  const paleTop = mat(PALE, nonslip, 0.14, 0.9);
  const litTop = mat(LIT, nonslip, 0.14, 0.9);
  const steel = mat(["#4d5573", "#7d88a8", "#b4bed6", "#e6edfa", "#ffffff"], chrome(0.14), 0, 1.1);

  function scene(f) {
    const t = (f + 4) % 48;
    const o = t < 28 ? 1 : t < 34 ? 1 - sm(t, 27, 34) : t < 38 ? 0 : sm(t, 37, 43);
    const lit = f < 8 ? 0 : f < 16 ? 1 : f < 22 ? 2 : -1;
    const tx = 34, ty = 14 - (1 - o) * 4;
    const spread = 4 + 14 * o;
    const floor = 58;
    const frame = (dx, dy, m) => {
      const a = [tx - 6 + dx, ty + dy], b = [tx + 6 + dx, ty + dy];
      part(() => tube([b, [34 + spread + dx, floor + dy]], 2.2, m));
      part(() => tube([a, [34 - spread + dx, floor + dy]], 2.4, m));
      part(() => tube([[34 - spread * 0.5 + dx, 40 + dy], [34 + spread * 0.62 + dx, 40 + dy]], 1.2, m));
      for (const x of [34 - spread, 34 + spread]) {
        part(() => ell(x + dx, floor + dy + 2, 3.1, 1.9, rubber));
      }
    };
    frame(8, -4, redFar);
    const step = (k, n) => {
      const x = tx - 6 + (34 - spread - (tx - 6)) * k;
      const y = ty + (floor - ty) * k;
      const w = 4 + 15 * o;
      const rise = (1 - o) * 11;
      const on = lit === n;
      part(() => {
        poly([[x - 3, y], [x + w, y - rise], [x + w + 8, y - 4 - rise], [x + 5, y - 4]], on ? litTop : paleTop, 0.9);
        line(x + 5, y - 4, x + w + 8, y - 4 - rise, on ? "#fffbd0" : "#ffffff", 0.6);
        for (let i = 2; i < w; i += 3) line(x + i, y - 0.9 - rise * i / w, x + i + 4, y - 3 - rise * i / w, on ? "#ffb830" : "#b7b9d2", 0.45);
      });
      part(() => poly([[x - 3, y], [x + w, y - rise], [x + w, y + 3 - rise], [x - 3, y + 3]], redM, 1.2));
      line(x - 2.4, y + 0.7, x + w - 0.8, y + 0.7 - rise, "#ffa888", 0.45);
      dot(x - 1.4, y + 1.6, "#e6edfa", 0.45);
      if (on) {
        spark(x + w + 10, y - 7, 1 + (f % 4 < 2 ? 1 : 0), "#ffb830", "#fffbd0");
        spark(x - 6, y - 3, 1, "#ffb830", "#fffbd0");
      }
    };
    step(0.7, 0);
    step(0.36, 1);
    frame(0, 0, redM);
    // 天板
    const top = lit === 2;
    part(() => {
      poly([[tx - 10, ty - 1], [tx + 7, ty - 1], [tx + 16, ty - 6], [tx - 1, ty - 6]], top ? litTop : paleTop, 0.9);
      line(tx - 1, ty - 6, tx + 16, ty - 6, top ? "#fffbd0" : "#ffffff", 0.6);
    });
    part(() => {
      poly([[tx - 10, ty - 1], [tx + 7, ty - 1], [tx + 7, ty + 3], [tx - 10, ty + 3]], redM, 1.4);
      poly([[tx + 7, ty - 1], [tx + 16, ty - 6], [tx + 16, ty - 2], [tx + 7, ty + 3]], redFar, 1);
    });
    line(tx - 9.4, ty, tx + 6.4, ty, "#ffa888", 0.5);
    part(() => ell(tx - 4, ty + 6, 2.1, 2.1, steel));
    dot(tx - 4, ty + 6, "#4d5573", 0.65);
    if (top) {
      spark(tx - 12, ty - 6, 2, "#ffb830", "#fffbd0");
      spark(tx + 19, ty - 8, 2, "#ffb830", "#fffbd0");
    }
    // ぱたんと開いた合図
    if (t >= 42 || t < 2) {
      const k = t >= 42 ? t - 42 : t + 6;
      for (const s of [-1, 1]) {
        const x = 34 + s * (spread + 6 + k * 0.6);
        line(x, 60, x + s * 2.4, 58, "#8fa0c8", 0.7);
        line(x, 55, x + s * 2.4, 51, "#8fa0c8", 0.7);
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
return step_stool_hi;
},
function(){
const technical_pen_hi = (() => {
  // 製図用の極細ペン　12fps・48コマ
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

  const BARREL = ["#06060e", "#0c0c18", "#1c1c30", "#34344e", "#5a5a7c", "#9a9ac0", "#e0e0f8"];
  const STEEL = ["#2c3250", "#4d5573", "#7d88a8", "#b4bed6", "#e6edfa", "#ffffff"];
  const barrel = mat(BARREL, gloss(0.5), -0.1, 1.15);
  const steel = mat(STEEL, both(chrome(0.16), gloss(0.3)), 0, 1.15);
  const gold = mat(["#6a3e0c", "#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"], gloss(0.34), 0, 1.15);
  const red = mat(["#4a0c1c", "#7a1426", "#c02a38", "#f2554a", "#ffa184"], gloss(0.34), 0, 1.15);
  const paperR = ramp(["#8a88a8", "#b7b9d2", "#d5d9e8", "#eceadf", "#f8f6ee", "#ffffff"], 24);
  const INK = "#1a1440";
  const sheet = bake(() => {
    part(() => poly([[5, 26], [42, 21], [47, 60], [10, 64]], (nx, ny, nz, u, v, X, Y) => {
      const fiber = (vn(u * 2.4 + v * 0.4, v * 0.7) - 0.5) * 0.08 + (h2(X, Y) - 0.5) * 0.05;
      return pick(paperR, 0.86 - Math.max(0, u + v - 88) * 0.012 - 0.2 * nx - 0.24 * ny + fiber, X, Y);
    }, 1));
    line(8.4, 28.4, 39.6, 24.2, "#c8d4ee", 0.35);
    part(() => poly([[40, 60], [47, 60], [46, 53]], mat(["#8a88a8", "#b7b9d2", "#e4e6f0", "#ffffff"], null, 0.05, 1.2), 1.2), "#7d7a9a");
  });
  const spiral = u => {
    const a = u * TAU * 2.6, r = 1 + 14.5 * u;
    return [25 + r * Math.cos(a), 43 + r * Math.sin(a) * 0.93];
  };
  // ペンは先端を (20,45) に置いた形で焼き、位置だけ動かす
  const pen = bake(() => {
    const at = d => [20 + d * 0.7, 45 - d * 0.72];
    part(() => tube([at(0), at(6)], 0.65, steel));
    part(() => tube([at(6), at(11)], [1.6, 3], steel));
    part(() => tube([at(11), at(15)], 3.4, steel));
    part(() => tube([at(15), at(32)], 4.2, barrel));
    part(() => tube([at(19.6), at(22.4)], 4.3, gold), null);
    part(() => tube([at(25), at(26)], 4.3, red), null);
    part(() => tube([at(32), at(35)], 3.2, steel));
    const a = at(16), b = at(30);
    line(a[0] - 2, a[1] - 2, b[0] - 2, b[1] - 2, "#b8b8e0", 0.6);
    const c = at(27), d = at(31);
    line(c[0] + 2, c[1] + 2, d[0] + 2, d[1] + 2, "#34344e", 0.5);
    const g = at(12);
    line(g[0] - 1.4, g[1] - 1.4, g[0] + 0.6, g[1] - 3.4, "#ffffff", 0.7);
    for (const k of [12.2, 13.4, 14.6]) {
      const q = at(k);
      line(q[0] - 2.3, q[1] - 2.2, q[0] + 2.3, q[1] + 2.2, "#4d5573", 0.4);
    }
  });

  function scene(f) {
    const t = (f + 30) % 48;
    const prog = Math.min(1, t / 40);
    const fade = sm(t, 44, 48);
    put(sheet);
    let prev = spiral(0);
    for (let i = 1; i <= 120; i++) {
      const u = prog * i / 120, p = spiral(u);
      if (i / 120 >= fade) {
        line(prev[0], prev[1] + 0.4, p[0], p[1] + 0.4, "#4a3c90", 0.7);
        line(prev[0], prev[1], p[0], p[1], INK, 0.85);
      }
      prev = p;
    }
    const lift = sm(t, 40, 44) - sm(t, 45, 48);
    const end = spiral(prog), start = spiral(0);
    const back = sm(t, 41, 48);
    const x = end[0] + (start[0] - end[0]) * back, y = end[1] + (start[1] - end[1]) * back - lift * 3;
    put(pen, x - 20, y - 45);
    spark(x + 28 * 0.7 - 3, y - 28 * 0.72 - 4, f % 24 < 8 ? [1, 2, 2, 1][(f % 8) >> 1] : -1, "#72b4f5");
    if (t < 40) {
      dot(x - 1.8, y + 1, "#4a3c90", 0.45);
      if (f % 4 < 2) dot(x - 2.4, y - 1, "#4a3c90", 0.3);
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
return technical_pen_hi;
},
function(){
const watoji_book_hi = (() => {
  // 和綴じの帳面　12fps・48コマ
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

  const INDIGO = ["#080c24", "#10163a", "#1c2a62", "#2c408c", "#4460b8", "#7e9ae0", "#b8ccf8"];
  const PAGE = ["#6e5e48", "#a89878", "#d8c8a4", "#f2e6c8", "#fffaea"];
  const indigoR = ramp(INDIGO, 26), pageR = ramp(PAGE, 20);
  // 布表紙の織り目
  const weave = (u, v, X, Y) => (((X % 3 === 0) ? 0.05 : 0) + ((Y % 3 === 0) ? -0.06 : 0) + (vn(u * 2.2, v * 0.4) - 0.5) * 0.11 + (vn(u * 0.4, v * 2.2) - 0.5) * 0.11 + (h2(X, Y) > 0.97 ? 0.16 : 0));
  const thread = ["#8a7050", "#d8bc90", "#f2e2c0", "#ffffff"];
  const strand = mat(thread, (u, v, X, Y) => (((X + Y) % 4 === 0) ? -0.18 : 0), 0.06, 1);
  const spine = u => [44.5 + 7 * u, 10 + 40.8 * u];
  const outer = u => [50 + 7 * u, 9 + 41 * u];
  const book = bake(() => {
    part(() => poly([[10, 22], [52, 17], [60, 56], [18, 62]], mat(INDIGO, weave, -0.2, 0.9), 1.4));
    part(() => poly([[10, 20], [52, 15], [59, 54], [17, 60]], (nx, ny, nz, u, v, X, Y) => {
      const s = (v - u * 0.13) % 1.1;
      return pick(pageR, (s < 0.4 ? 0.52 : 0.8) - 0.3 * nx - 0.3 * ny + (vn(u * 0.3, v * 3) - 0.5) * 0.14, X, Y);
    }, 0.8));
    part(() => poly([[9, 15], [50, 9], [57, 50], [16, 56]], (nx, ny, nz, u, v, X, Y) => {
      const l = 0.5 - (u + v - 66) * 0.0036 - 0.3 * nx - 0.36 * ny + weave(u, v, X, Y);
      return pick(indigoR, l, X, Y);
    }, 1.4));
    line(9, 15, 50, 9, "#7e9ae0", 0.55);
    line(9, 15, 16, 56, "#4460b8", 0.6);
    // 表紙の地紋
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 2; i++) {
        const x = 32 + i * 7 + j * 1.3 - (j & 1) * 2, y = 17 + j * 9 - i * 1.2;
        arc(x, y, 2.6, 2.2, 3.14, 6.28, "#2c408c", 0.4);
        arc(x, y, 1.3, 1.1, 3.14, 6.28, "#4460b8", 0.35);
      }
    }
    // 題簽
    part(() => poly([[15, 18], [24, 16.6], [28.5, 41], [19.5, 42.4]], (nx, ny, nz, u, v, X, Y) => pick(pageR, 0.9 - 0.3 * nx - 0.3 * ny + (vn(u * 1.3, v * 1.3) - 0.5) * 0.16 + (h2(X, Y) - 0.5) * 0.08, X, Y), 1), "#10163a");
    for (const [a, b, c, d] of [[17, 20, 22.5, 19], [17, 20, 20.5, 40], [22.5, 19, 26.5, 39.5], [20.5, 40, 26.5, 39.5]]) line(a, b, c, d, "#c02a38", 0.55);
    ell(23.5, 33.4, 1.7, 1.7, mat(["#c86a70", "#e8b0a8", "#f8d8d0"], speck(0.14), 0, 1));
  });
  const sleeve = (a, b) => part(() => tube([a, b], 0.62, strand), "#080c24");

  function scene(f) {
    const tight = f < 20 ? sm(f, 3, 8) - sm(f, 12, 18) : 0;
    put(book);
    const pull = tight * 1.4;
    const mid = [spine(0.5)[0] - pull, spine(0.5)[1]];
    sleeve(spine(0), mid);
    sleeve(mid, spine(1));
    for (const u of [0.1, 0.36, 0.64, 0.9]) {
      const h = spine(u);
      sleeve(h, outer(u));
      dot(h[0] - pull, h[1], "#080c24", 0.75);
      dot(h[0] - pull - 0.2, h[1] - 0.25, "#f2e2c0", 0.3);
    }
    if (tight > 0.6) {
      line(spine(0)[0], spine(0)[1], mid[0], mid[1], "#ffffff", 0.4);
      line(mid[0], mid[1], spine(1)[0], spine(1)[1], "#ffffff", 0.4);
    }
    if (tight > 0.8) {
      spark(spine(0.36)[0] - 2, spine(0.36)[1], 2, "#ffcb3d", "#fffbd0");
      spark(outer(0.64)[0] + 3, outer(0.64)[1], 2, "#ffcb3d", "#fffbd0");
    }
    // 糸の端
    const sw = Math.sin(f / 48 * TAU * 2) * 1.5;
    sleeve(spine(1), [53 + sw, 57]);
    sleeve([53 + sw, 57], [51 + sw * 2, 62]);
    for (const d of [-0.9, 0.2, 1.1]) line(51 + sw * 2, 61.2, 51 + sw * 2 + d, 63, "#d8bc90", 0.35);
    // ぱらぱらめくれる頁
    if (f >= 20 && f < 46) {
      for (let k = 2; k >= 0; k--) {
        const u = (f - 20 - k * 4) / 16;
        if (u <= 0 || u >= 1) continue;
        const th = u * Math.PI * 0.55;
        const c = Math.cos(th), s = Math.sin(th);
        const top = [44 - 35 * c, 10 + 5 * c - 5 * s];
        const bot = [51 - 35 * c, 51 + 5 * c - 12 * s];
        part(() => {
          poly([[44, 10], [(44 + top[0]) / 2, (10 + top[1]) / 2 - 4 * s], top, bot, [(51 + bot[0]) / 2, (51 + bot[1]) / 2 - 5 * s], [51, 51]], (nx, ny, nz, px, py, X, Y) => {
            const across = clamp((px - top[0]) / Math.max(1, 51 - top[0]), 0, 1);
            const l = 0.95 - across * across * 0.4 + Math.sin(across * 3.1) * 0.04 * s + (vn(px * 0.9, py * 0.9) - 0.5) * 0.08;
            return pick(pageR, l, X, Y);
          }, 0.8);
          for (let i = 1; i < 5; i++) {
            const v = i / 5.5;
            const x = top[0] + (44 - top[0]) * v, y = top[1] + (10 - top[1]) * v;
            for (let j = 0; j < 5; j++) {
              const q0 = j / 5, q1 = q0 + 0.13;
              const y0 = y + 6 - 4 * s * (1 - v), y1 = y + 30 - 6 * s * (1 - v);
              line(x + 1 + 4 * q0, y0 + (y1 - y0) * q0, x + 1 + 4 * q1, y0 + (y1 - y0) * q1, "#8a7a9a", 0.55);
            }
          }
        }, "#6a5a48");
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
return watoji_book_hi;
},
function(){
const wax_tablet_hi = (() => {
  // 蝋板と尖筆　12fps・48コマ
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
  const WAX = ["#0a0810", "#14121e", "#24202e", "#363040", "#504860", "#787090"];
  const waxR = ramp(WAX, 24);
  const frameWood = mat(WOOD, wood(0.15, true), 0.07, 1);
  const leather = mat(["#2a0e0a", "#4a2018", "#8a3a28", "#c06a48", "#e8a078"], noise(1.1, 0.24), 0.02, 1.15);
  const steel = mat(["#353c58", "#4d5573", "#7d88a8", "#b4bed6", "#e6edfa", "#ffffff"], both(chrome(0.14), gloss(0.3)), 0, 1.15);
  const S1 = "#e8d8a8";
  const boards = bake(() => {
    for (const x of [5, 35]) {
      part(() => box(x, 12, 29, 42, frameWood, 1.4, 1.8));
      box(x + 3, 15, 23, 36, mat(WOOD, wood(0.1, true), -0.2, -1.1), 0.5, 1.4);
      part(() => box(x + 4, 16, 21, 34, (nx, ny, nz, u, v, X, Y) => {
        let l = 0.38 - (u - x - 14) * 0.004 - (v - 33) * 0.002 + (vn(u * 0.3, v * 0.3) - 0.5) * 0.14 + (vn(u * 1.6, v * 0.5) - 0.5) * 0.07;
        if (v < 17 || u < x + 4.6) l -= 0.2;
        if (v > 48.4 || u > x + 23.4) l += 0.14;
        return pick(waxR, l, X, Y);
      }, 0.3, 0), "#3a1a10");
      for (const [dx, dy] of [[1.6, 13.6 - 12], [26.4, 1.6], [1.6, 39.4], [26.4, 39.4]]) {
        dot(x + dx, 12 + dy, "#5a2c1c", 0.6);
        dot(x + dx - 0.15, 12 + dy - 0.2, "#ffe4ac", 0.25);
      }
    }
    for (const y of [19, 43]) {
      part(() => box(30, y, 9, 4, leather, 1, 1.2));
      for (let x = 31; x <= 37; x += 2) dot(x, y + 1.6, "#e8a078", 0.3);
    }
  });
  const wavy = (x0, y, len, seed, c, w) => {
    let prev = y;
    for (let i = 0; i <= len; i++) {
      const gap = (i + seed) % 7 === 5;
      const yy = y + Math.sin((i + seed) * 1.7) * 1.2;
      if (!gap) line(x0 + i - (i ? 1 : 0), i ? prev : yy, x0 + i, yy, c, w);
      prev = yy;
    }
  };
  const leftText = bake(() => {
    for (let i = 0; i < 5; i++) {
      const len = i === 4 ? 9 : 15;
      wavy(11.2, 21.6 + i * 6, len, i * 3, "#0a0810", 0.55);
      wavy(11, 21 + i * 6, len, i * 3, "#b0a080", 0.6);
    }
  });

  function scene(f) {
    put(boards);
    put(leftText);
    const t = (f + 16) % 48;
    const rows = [22, 29, 36, 43];
    const written = Math.min(4, t / 7);
    const wipe = sm(t, 32, 45);
    const edge = 17 + 33 * wipe;
    for (let i = 0; i < 4; i++) {
      const q = clamp(written - i, 0, 1);
      if (q <= 0 || (rows[i] < edge - 1 && t >= 32)) continue;
      wavy(40.2, rows[i] + 0.6, Math.round(q * 14), i * 5 + 1, "#0a0810", 0.6);
      wavy(40, rows[i], Math.round(q * 14), i * 5 + 1, S1, 0.7);
    }
    let tx, ty, level = false;
    if (t < 28) {
      const i = Math.min(3, Math.floor(t / 7));
      const q = (t % 7) / 7;
      tx = 40 + q * 14;
      ty = rows[i] + Math.sin((q * 14 + i * 5 + 1) * 1.7) * 1.2;
    } else if (t < 32) {
      tx = 54 - (t - 28) * 1.5;
      ty = 43 - (t - 28) * 6;
    } else if (t < 45) {
      tx = 48 + Math.sin(t * TAU / 4) * 4;
      ty = edge;
      level = true;
    } else {
      tx = 46 - (t - 45) * 1.6;
      ty = 47 - (t - 45) * 8;
    }
    if (level && wipe > 0.02) {
      for (let x = 41; x <= 57; x += 3) line(x, ty - 2.4, x + 1.4, ty - 2.2, "#504860", 0.45);
    }
    const at = d => [tx + d * 0.55, ty - d * 0.84];
    if (level) {
      part(() => tube([at(5), at(17)], 1.5, steel));
      part(() => poly([[tx - 5, ty - 1], [tx + 4, ty - 1], [tx + 5, ty - 5], [tx + 1, ty - 7], [tx - 2, ty - 5]], steel, 1.6));
      line(tx - 4, ty - 2, tx + 3.4, ty - 2, "#ffffff", 0.55);
      part(() => ell(at(18)[0], at(18)[1], 2.1, 2.1, steel));
    } else {
      part(() => tube([at(0), at(6)], [0.3, 1.5], steel));
      part(() => tube([at(6), at(16)], 1.5, steel));
      part(() => poly([at(15), [at(18)[0] - 3, at(18)[1] - 2], at(20), [at(17)[0] + 2, at(17)[1] + 1]], steel, 1.2));
      const a = at(9), b = at(15);
      line(a[0] - 0.8, a[1] - 0.6, b[0] - 0.8, b[1] - 0.6, "#ffffff", 0.4);
      for (const d of [7, 8.4]) {
        const q = at(d);
        line(q[0] - 1.2, q[1] - 0.8, q[0] + 1.2, q[1] + 0.8, "#353c58", 0.35);
      }
      if (t < 28 && f % 4 < 2) {
        dot(tx - 2, ty - 1, "#fff0c0", 0.4);
        dot(tx + 2, ty + 2, "#fff0c0", 0.4);
      }
    }
    if (t >= 45) spark(52, 23, t - 45 < 2 ? 1 : 2, "#ffcb3d", "#fffbd0");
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
return wax_tablet_hi;
},
function(){
const library_card_stamp_hi = (() => {
  // 図書の貸出票と日付印　12fps・48コマ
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

  const COVER = ["#0c241e", "#143c34", "#1f5c4a", "#2e8264", "#4aaa80", "#8ad8b0"];
  const PAGE = ["#80705a", "#a89878", "#d8c8a4", "#f2e6c8", "#fffaea"];
  const KRAFT = ["#5a3618", "#8a5a30", "#b8854a", "#d8ac6c", "#efcc90", "#fff0c8"];
  const WOOD = ["#3a1a10", "#5a2c1c", "#8a4826", "#b76e34", "#dc9a4e", "#f5c477", "#ffe4ac"];
  const pageR = ramp(PAGE, 22), coverR = ramp(COVER, 22), kraftR = ramp(KRAFT, 22);
  const RED = "#d8283c";
  const fiber = (u, v, X, Y) => (vn(u * 1.7, v * 0.5) - 0.5) * 0.1 + (h2(X, Y) - 0.5) * 0.07;
  const inkRed = col(RED);
  const spread = bake(() => {
    part(() => poly([[5, 27], [63, 27], [63, 62], [34, 60], [5, 62]], (nx, ny, nz, u, v, X, Y) => {
      const l = 0.6 - (v > 58 ? 0.2 : 0) - 0.3 * nx - 0.34 * ny + (((X + Y) % 4 === 0) ? -0.08 : 0) + (vn(u * 0.8, v * 0.8) - 0.5) * 0.14;
      return pick(coverR, l, X, Y);
    }, 1.4));
    part(() => poly([[8, 29], [60, 29], [60, 59], [34, 57], [8, 59]], (nx, ny, nz, u, v, X, Y) => {
      const gutter = Math.max(0, 1 - Math.abs(u - 35) / 5);
      return pick(pageR, 0.78 - gutter * 0.3 - 0.24 * nx - 0.26 * ny + fiber(u, v, X, Y), X, Y);
    }, 0.8));
    line(34.6, 30, 34.6, 56.4, "#a89878", 0.45);
    for (let y = 34; y < 54; y += 4) line(11, y, 14, y, "#a89878", 0.45);
  });
  // 貸出票は上端 y=14 の位置で焼く
  const card = bake(() => {
    part(() => {
      poly([[18, 14], [50, 14], [50, 58], [18, 58]], (nx, ny, nz, u, v, X, Y) => pick(pageR, 0.93 - 0.3 * nx - 0.3 * ny + fiber(u, v, X, Y) * 0.7, X, Y), 0.9);
      line(19, 19, 49, 19, "#d85060", 0.65);
      line(19, 20.2, 49, 20.2, "#d85060", 0.3);
      for (let y = 25; y < 56; y += 6) line(19, y, 49, y, "#8ab0d8", 0.45);
      line(28, 20, 28, 56, "#8ab0d8", 0.45);
      line(39, 20, 39, 56, "#8ab0d8", 0.45);
      for (let x = 24; x < 45; x += 3) {
        box(x, 16, 2, 2, flat("#6a6480"), 0.2, 0);
        dot(x + 0.5, 16.5, "#f2e6c8", 0.25);
      }
      for (const [x, y] of [[21, 25], [31, 25], [21, 31], [31, 31]]) {
        for (let i = 0; i < 5; i += 1.6) line(x + i, y - 2.4 + (i % 3) * 0.3, x + i + 0.8, y - 1.6, "#5a5478", 0.4);
      }
    });
  });
  function mark(cx, cy, fresh, hidden) {
    if (cy > 40 && hidden) return;
    const n = 90;
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU;
      if (!fresh && h2(i, 7) < 0.3) continue;
      dot(cx + 4.6 * Math.cos(a), cy + 4.6 * Math.sin(a), RED, fresh ? 0.5 : 0.35);
    }
    line(cx - 3, cy - 1.2, cx + 3, cy - 1.2, RED, 0.6);
    line(cx - 3, cy + 1.8, cx + 3, cy + 1.8, RED, 0.6);
    for (const x of [-1.8, 0, 1.8]) line(cx + x, cy - 0.2, cx + x + 0.5, cy + 0.8, RED, 0.6);
    line(cx - 1.4, cy - 2.8, cx + 1.4, cy - 2.8, RED, 0.45);
    line(cx - 1.4, cy + 3.3, cx + 1.4, cy + 3.3, RED, 0.45);
  }
  const pocket = bake(() => {
    part(() => poly([[14, 42], [23, 42], [28, 46], [40, 46], [45, 42], [54, 42], [52, 61], [16, 61]], (nx, ny, nz, u, v, X, Y) => {
      const l = 0.64 - (u - 34) * 0.003 - 0.3 * nx - 0.36 * ny + fiber(u, v, X, Y) * 1.6;
      return pick(kraftR, l, X, Y);
    }, 1.4));
    for (let x = 17; x < 52; x += 2.6) {
      line(x, 59, x + 1.2, 59, "#8a5a30", 0.35);
    }
    for (let x = 19; x < 50; x += 4) dot(x, 55, "#8a5a30", 0.35);
    part(() => box(27, 49.6, 14, 4, mat(PAGE, speck(0.08), 0.1, 0.9), 0.4, 0.8), "#8a5a30");
    line(29, 51, 39, 51, "#5a5478", 0.35);
  });
  const handle = mat(WOOD, both(wood(0.14, true), gloss(0.34)), 0.02, 1.1);
  const base = mat(WOOD, wood(0.14, false), 0.04, 1.15);
  const rubber = mat(["#4a0c1c", "#7a1426", "#c02a38", "#f2554a", "#ffa184"], noise(1.2, 0.14), 0, 1.15);
  const dater = bake(() => {
    part(() => ell(34, 25, 5.6, 5.1, handle));
    part(() => cyl(32, 29, 5, 6, WOOD, wood(0.1, true)));
    part(() => box(28, 34, 13, 6, base, 1, 1.6));
    line(29, 34.6, 39, 34.6, "#ffe4ac", 0.45);
    part(() => box(28, 40, 13, 3, rubber, 0.5, 0.8));
    line(28.4, 40, 39.8, 40, "#f2554a", 0.6);
    dot(32, 23, "#fff0d0", 0.8);
    dot(31.2, 24.4, "#fff0d0", 0.4);
  });

  function scene(f) {
    put(spread);
    const down = sm(f, 30, 38) - sm(f, 39, 46);
    const top = 14 + 28 * down;
    put(card, 0, top - 14, 58);
    mark(23, top + 14, false, down > 0.5);
    if (f >= 14 && f < 39) mark(43, top + 14, true, down > 0.5);
    put(pocket);
    // 日付印
    const press = sm(f, 6, 12) - sm(f, 18, 25);
    const hover = Math.sin(f / 48 * TAU * 3) * 1.2 * (1 - press);
    const away = sm(f, 24, 31) - sm(f, 43, 48);
    const x = 43 + 9 * away + 4 * (1 - press) * (1 - away);
    const y = 28 - (1 - press) * 7 + hover - away * 0.5;
    put(dater, x - 34, y - 40);
    if (f >= 12 && f < 17) {
      const k = f - 12;
      for (const s of [-1, 1]) {
        line(x + s * (8 + k), y + 1, x + s * (10.4 + k), y - 1, "#ff8a1e", 0.9);
        line(x + s * (8 + k), y + 5, x + s * (10.4 + k), y + 7, "#ff8a1e", 0.9);
      }
    }
    if (f >= 20 && f < 28) spark(52, top + 10, Math.min(2, (f - 20) / 2, (27 - f) / 2), "#ffcb3d", "#fffbd0");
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
return library_card_stamp_hi;
},
function(){
const rain_gauge_hi = (() => {
  // 雨量観測の転倒ます　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const colors = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    colors[k] = pack(n >> 16, n >> 8, n);
  }
  function C(k) { return colors[k]; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // パレットの文字を暗→明に並べて、細かい段階の色の列にする
  function R(keys, steps = 18) {
    const out = new Uint32Array(steps), n = keys.length;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (n - 1), k = Math.min(n - 2, f | 0);
      out[i] = mix(colors[keys[k]], colors[keys[k + 1]], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 描画先。座標は16ビット版と同じ68マス基準
  let cur = fb, box = [S, S, -1, -1];
  function P(v) { return (v + 0.5) * Z; }
  function U(v) { return Math.round(v * Z); }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < box[0]) box[0] = x;
    if (y < box[1]) box[1] = y;
    if (x > box[2]) box[2] = x;
    if (y > box[3]) box[3] = y;
  }
  function get(x, y) { return cur[y * S + x]; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(P(x0))), xb = Math.min(S - 2, Math.ceil(P(x1)));
    const ya = Math.max(1, Math.floor(P(y0))), yb = Math.min(S - 2, Math.ceil(P(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const fn = typeof c === "function";
    area(x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return fn ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  // 球面の陰影つき楕円。tex は明るさの加減
  function ball(cx, cy, rx, ry, r, tex, bias = 0) {
    ell(cx, cy, rx, ry, (lx, ly, x, y, nx, ny, nz) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y));
  }
  function inside(p, lx, ly) {
    let on = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) on = !on;
    }
    return on;
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const fn = typeof c === "function";
    area(a, b, d, e, (lx, ly, x, y) => (inside(p, lx, ly) ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  // 太さが変わる丸棒。c は色、色の列（陰影つき）、または fn(lx,ly,x,y,明るさ,t,s)
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const fn = typeof c === "function", rm = typeof c === "object";
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (!fn && !rm) return c;
      const s = (((lx - x0) * -dy + (ly - y0) * dx) >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      const v = lt((-dy / len) * s, (dx / len) * s, Math.sqrt(Math.max(0, 1 - s * s)));
      return fn ? c(lx, ly, x, y, v, t, s) : pick(c, v, x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - w / 2), y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 2, h = w) {
    const x = Math.round(P(lx) - w / 2), y = Math.round(P(ly) - h / 2);
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
  }
  function ink(c) { return pack(22 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.19, 32 + ((c >> 16) & 255) * 0.22); }

  // レイヤー：d が中身、o が下の絵との境目に入る輪郭
  function render(fn, L, edge) {
    const pc = cur, pb = box;
    cur = L.d; box = [S, S, -1, -1];
    fn();
    const r = box;
    cur = pc; box = pb; L.r = r;
    if (!edge || r[2] < 0) return L;
    const d = L.d;
    for (let y = r[1] - 1; y <= r[3] + 1; y++) {
      for (let x = r[0] - 1; x <= r[2] + 1; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) L.o[i] = ink(n);
      }
    }
    return L;
  }
  function bake(fn, edge = true) {
    return render(fn, { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null }, edge);
  }
  // レイヤーを画素単位でずらして重ねる。fx(色, x, y) が 0 を返した画素は描かない
  function stamp(L, dx = 0, dy = 0, fx) {
    const r = L.r;
    if (r[2] < 0) return;
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      for (let sx = r[0] - 1; sx <= r[2] + 1; sx++) {
        const si = sy * S + sx, x = sx + dx;
        let c = L.d[si];
        if (!c) { c = L.o[si]; if (!c || !cur[y * S + x]) continue; }
        if (fx) c = fx(c, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 行ごとに横へ伸縮・移動して重ねる。shift(行) は画素数
  function stampRows(L, shift, dy = 0, sc = 1) {
    const r = L.r, mid = P(34);
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      const sh = shift(sy);
      const a = Math.floor(mid + (r[0] - 1 - mid) * sc + sh), b = Math.ceil(mid + (r[2] + 2 - mid) * sc + sh);
      for (let x = Math.max(1, a); x <= Math.min(S - 2, b); x++) {
        const sx = Math.floor(mid + (x + 0.5 - mid - sh) / sc);
        if (sx < r[0] - 1 || sx > r[2] + 1) continue;
        const si = sy * S + sx;
        const c = L.d[si] || (cur[y * S + x] ? L.o[si] : 0);
        if (c) set(x, y, c);
      }
    }
  }
  const pool = [];
  let depth = 0;
  // 毎コマ描き直す部品（下の絵との境目に輪郭が入る）
  function part(fn) {
    const L = pool[depth] || (pool[depth] = { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null });
    depth++;
    render(fn, L, true);
    depth--;
    stamp(L);
    const r = L.r;
    for (let y = r[1] - 1; y <= r[3] + 1 && r[2] >= 0; y++) {
      L.d.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
      L.o.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
    }
  }
  // 輪郭処理の後に載せる粒ときらめき
  function dust(lx, ly, c, w = 2, h = w) { post.push([Math.round(P(lx) - w / 2), Math.round(P(ly) - h / 2), w, h, c]); }
  function spark(lx, ly, r, c) {
    const x = Math.round(P(lx)), y = Math.round(P(ly)), W = colors.W;
    if (r <= 0) return;
    post.push([x - 1, y - 1, 3, 3, W]);
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : W;
      post.push([x - k, y, 1, 1, col], [x + k, y, 1, 1, col], [x, y - k, 1, 1, col], [x, y + k, 1, 1, col]);
    }
    if (r > 3) post.push([x - 2, y - 2, 1, 1, c], [x + 2, y - 2, 1, 1, c], [x - 2, y + 2, 1, 1, c], [x + 2, y + 2, 1, 1, c]);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (const q of post) {
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[2]; x++) {
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[4];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const steel = R("23455WW", 22), dk = R("K112", 10), gold = R("tmnoopW", 20), stone = R("12345", 14);
  const brushed = (x, y) => (vn(x * 0.9, y * 0.07) - 0.5) * 0.09 + (h2(x, y) - 0.5) * 0.03;
  const base = bake(() => {
    ball(34, 58, 24.4, 5.4, stone, (lx, ly, x, y) => (fbm(x * 0.18, y * 0.18) - 0.5) * 0.25);
    for (const bx of [13, 55]) { ball(bx, 58.5, 1.6, 1.2, steel); dot(bx, 58.5, C("1"), 2, 1); }
  });
  const barrel = bake(() => {
    const body = (lx, ly, x, y) => {
      const t = (lx - 13.5) / 41;
      let v = 0.96 - Math.abs(t - 0.3) * 1.15 + brushed(x, y);
      if (t > 0.9) v += 0.16;
      return pick(steel, v, x, y);
    };
    rect(13.5, 14, 54.6, 56, body);
    ell(34, 55.6, 20.6, 3.8, body);
    for (const yy of [19.5, 53]) {
      ell(34, yy, 20.6, 3.6, (lx, ly, x, y, nx, ny) => (ny > 0.62 ? pick(steel, 0.18 + 0.1 * -nx, x, y) : ny > 0.38 ? pick(steel, 0.85 - nx * 0.3, x, y) : 0));
    }
    for (const x of [16, 24, 45, 52]) { const y = 53 + 3.6 * Math.sqrt(1 - ((x - 34) / 20.6) ** 2) - 1.6; dot(x, y, C("2"), 3); dot(x - 0.3, y - 0.3, C("W"), 1); }
  });
  const funnel = bake(() => {
    ball(34, 14, 22.3, 6.4, steel, (lx, ly, x, y) => brushed(x, y), 0.14);
    ell(34, 13, 19.4, 4.4, (lx, ly, x, y, nx, ny) => pick(steel, 0.12 + ny * 0.2, x, y));
    ell(34, 14, 17.4, 3.2, (lx, ly, x, y, nx, ny) => pick(dk, 0.35 + ny * 0.45 + Math.sin(Math.hypot(nx, ny) * 9) * 0.1, x, y));
    ell(34, 15, 5, 1.6, C("3"));
    for (let i = -4; i <= 4; i += 2) line(34 + i, 14.2, 34 + i, 15.8, C("1"));
  });
  const cut = bake(() => {
    rect(17.5, 24.5, 50.5, 51.5, (lx, ly, x, y) => pick(steel, 0.75 - (lx - 17) / 90 - (ly > 49 ? 0.3 : 0), x, y));
    rect(18.8, 23.4, 49.2, 52.6, (lx, ly, x, y) => pick(steel, 0.62, x, y));
    rect(19.5, 25.5, 48.6, 50.6, (lx, ly, x, y) => {
      let v = 0.62 - Math.abs(lx - 30) / 40 + (vn(x * 0.5, y * 0.06) - 0.5) * 0.14;
      if (ly < 27.4) v -= 0.3;
      if (lx < 21) v -= 0.25;
      return pick(dk, v, x, y);
    });
    for (const [x, y] of [[20.2, 24.6], [47.8, 24.6], [20.2, 51.2], [47.8, 51.2]]) { dot(x, y, C("2"), 3); dot(x - 0.3, y - 0.3, C("W"), 1); }
    rect(30.5, 20.5, 37.5, 25, (lx, ly, x, y) => pick(steel, 0.85 - Math.abs(lx - 32.6) / 7, x, y));
    rect(32.5, 25, 35, 27, (lx, ly, x, y) => pick(steel, 0.6 - Math.abs(lx - 33.3) / 4, x, y));
  });
  const post2 = bake(() => {
    rect(32.6, 44.5, 35.4, 50, (lx, ly, x, y) => pick(steel, 0.75 - Math.abs(lx - 33.4) / 4, x, y));
    rect(30, 48.6, 38, 50.6, (lx, ly, x, y) => pick(steel, 0.7 - (ly - 48.6) * 0.2, x, y));
  });
  function scene(f) {
    const half = Math.floor(f / 24), k = f % 24, sign = half ? -1 : 1;
    stamp(base); stamp(barrel); stamp(funnel); stamp(cut);
    rect(19.5, 48.6, 48.6, 50.6, (lx, ly, x, y) => {
      const v = (x + Math.floor(f * 1.2) + (y & 1) * 4) % 12;
      return v < 3 ? C("D") : y % 3 === 0 && v < 6 ? C("C") : C("B");
    });
    stamp(post2);
    const th = sign * 0.3 * (k < 19 ? 1 : Math.max(-1, 1 - (k - 18) * 0.4));
    const cs = Math.cos(th), sn = Math.sin(th);
    const Q = (x, y) => [34 + x * cs - y * sn, 39 + x * sn + y * cs];
    part(() => {
      for (const s of [-1, 1]) {
        poly([Q(s * 13.4, -5.4), Q(s * 0.4, -3.2), Q(s * 0.4, 4.6), Q(s * 8.4, 4.6)], (lx, ly, x, y) => {
          const u = (lx - 34) * cs + (ly - 39) * sn, w = -(lx - 34) * sn + (ly - 39) * cs;
          const v = (s < 0 ? 0.72 : 0.52) - w * 0.035 + Math.sin(Math.abs(u) * 0.8) * 0.07 + (h2(x, y) - 0.5) * 0.05;
          return pick(gold, v, x, y);
        });
      }
      const a = Q(-13, -5), b = Q(-8, 4.2), c = Q(8, 4.2), d = Q(13, -5), m = Q(0, 4), t = Q(0, -8);
      line(a[0], a[1], b[0], b[1], C("p"), 2);
      line(b[0], b[1], c[0], c[1], C("m"), 2);
      line(c[0], c[1], d[0], d[1], C("p"), 2);
      line(t[0], t[1], m[0], m[1], C("p"), 2);
      line(t[0] + 0.7, t[1], m[0] + 0.7, m[1], C("n"));
    });
    if (k < 19) {
      const lv = 4 - k / 3, s = half ? 1 : -1, top = Math.max(-3.6, lv - 4);
      poly([Q(s * 10.5, top), Q(s * 1.6, top + 0.3), Q(s * 1.6, 3.2), Q(s * 7.2, 3.2)], (lx, ly, x, y) => {
        const w = -(lx - 34) * sn + (ly - 39) * cs;
        return pick(R_water, 0.85 - (w - top) * 0.11 + Math.sin(lx * 2.1 + f * 0.8) * 0.05, x, y);
      });
      const a = Q(s * 10.5, top), b = Q(s * 1.8, top + 0.3);
      line(a[0], a[1], b[0], b[1], C("E"), 2);
    }
    part(() => ball(34, 41, 2.2, 2.2, steel, null, 0.1));
    dot(33.5, 40.4, C("W"), 2);
    if (k < 19) {
      const s = half ? 1 : -1;
      for (let j = 0; j < 2; j++) {
        const yy = 27 + ((f + j * 2) % 4) * 2;
        dot(34 + s * (2 + j * 0.5), yy, C("E"), 2, 3); dot(34 + s * (2 + j * 0.5), yy + 1.2, C("D"), 2, 3);
      }
    }
    if (k >= 20 || (k < 5 && f >= 1)) {
      const s = k >= 20 ? (half ? 1 : -1) : (half ? -1 : 1);
      for (let y = 43; y <= 49.5; y += 0.5) {
        const w = (Math.round(y * 2) + f * 3) % 7;
        const bend = (y - 43) * (y - 43) / 40;
        dot(34 + s * (10.8 + bend), y, C(w < 2 ? "E" : "D"), 3, 2);
        dot(34 + s * (12 + bend), y + 0.8, C(w < 3 ? "W" : "C"), 2);
      }
      for (let i = 0; i < 4; i++) {
        const a = (f * 2 + i * 3) % 8;
        dot(34 + s * (13 - i) + (i - 1.5) * a * 0.12, 49.6 - a * (8 - a) * 0.12, C(i % 2 ? "W" : "E"), 2);
      }
    }
    for (let i = 0; i < 11; i++) {
      const x = [9, 19, 27, 40, 49, 59, 61, 6.5, 63.5, 14, 55][i];
      const edge = i === 0 || i > 4;
      const y = (edge ? 4 : 3.5) + ((i * 7 + f) % 12) * (edge ? 3.6 : 0.5);
      dust(x, y, C("D"), 2, 3); dust(x, y + 1, C("C"), 2, 3); dust(x, y - 0.8, C("E"), 1, 2);
    }
  }
  const R_water = R("BCDE", 12);

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rain_gauge_hi;
},
function(){
const snowmelt_nozzle_hi = (() => {
  // 道路の融雪ノズル　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const colors = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    colors[k] = pack(n >> 16, n >> 8, n);
  }
  function C(k) { return colors[k]; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // パレットの文字を暗→明に並べて、細かい段階の色の列にする
  function R(keys, steps = 18) {
    const out = new Uint32Array(steps), n = keys.length;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (n - 1), k = Math.min(n - 2, f | 0);
      out[i] = mix(colors[keys[k]], colors[keys[k + 1]], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 描画先。座標は16ビット版と同じ68マス基準
  let cur = fb, box = [S, S, -1, -1];
  function P(v) { return (v + 0.5) * Z; }
  function U(v) { return Math.round(v * Z); }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < box[0]) box[0] = x;
    if (y < box[1]) box[1] = y;
    if (x > box[2]) box[2] = x;
    if (y > box[3]) box[3] = y;
  }
  function get(x, y) { return cur[y * S + x]; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(P(x0))), xb = Math.min(S - 2, Math.ceil(P(x1)));
    const ya = Math.max(1, Math.floor(P(y0))), yb = Math.min(S - 2, Math.ceil(P(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const fn = typeof c === "function";
    area(x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return fn ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  // 球面の陰影つき楕円。tex は明るさの加減
  function ball(cx, cy, rx, ry, r, tex, bias = 0) {
    ell(cx, cy, rx, ry, (lx, ly, x, y, nx, ny, nz) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y));
  }
  function inside(p, lx, ly) {
    let on = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) on = !on;
    }
    return on;
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const fn = typeof c === "function";
    area(a, b, d, e, (lx, ly, x, y) => (inside(p, lx, ly) ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  // 太さが変わる丸棒。c は色、色の列（陰影つき）、または fn(lx,ly,x,y,明るさ,t,s)
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const fn = typeof c === "function", rm = typeof c === "object";
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (!fn && !rm) return c;
      const s = (((lx - x0) * -dy + (ly - y0) * dx) >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      const v = lt((-dy / len) * s, (dx / len) * s, Math.sqrt(Math.max(0, 1 - s * s)));
      return fn ? c(lx, ly, x, y, v, t, s) : pick(c, v, x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - w / 2), y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 2, h = w) {
    const x = Math.round(P(lx) - w / 2), y = Math.round(P(ly) - h / 2);
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
  }
  function ink(c) { return pack(22 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.19, 32 + ((c >> 16) & 255) * 0.22); }

  // レイヤー：d が中身、o が下の絵との境目に入る輪郭
  function render(fn, L, edge) {
    const pc = cur, pb = box;
    cur = L.d; box = [S, S, -1, -1];
    fn();
    const r = box;
    cur = pc; box = pb; L.r = r;
    if (!edge || r[2] < 0) return L;
    const d = L.d;
    for (let y = r[1] - 1; y <= r[3] + 1; y++) {
      for (let x = r[0] - 1; x <= r[2] + 1; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) L.o[i] = ink(n);
      }
    }
    return L;
  }
  function bake(fn, edge = true) {
    return render(fn, { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null }, edge);
  }
  // レイヤーを画素単位でずらして重ねる。fx(色, x, y) が 0 を返した画素は描かない
  function stamp(L, dx = 0, dy = 0, fx) {
    const r = L.r;
    if (r[2] < 0) return;
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      for (let sx = r[0] - 1; sx <= r[2] + 1; sx++) {
        const si = sy * S + sx, x = sx + dx;
        let c = L.d[si];
        if (!c) { c = L.o[si]; if (!c || !cur[y * S + x]) continue; }
        if (fx) c = fx(c, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 行ごとに横へ伸縮・移動して重ねる。shift(行) は画素数
  function stampRows(L, shift, dy = 0, sc = 1) {
    const r = L.r, mid = P(34);
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      const sh = shift(sy);
      const a = Math.floor(mid + (r[0] - 1 - mid) * sc + sh), b = Math.ceil(mid + (r[2] + 2 - mid) * sc + sh);
      for (let x = Math.max(1, a); x <= Math.min(S - 2, b); x++) {
        const sx = Math.floor(mid + (x + 0.5 - mid - sh) / sc);
        if (sx < r[0] - 1 || sx > r[2] + 1) continue;
        const si = sy * S + sx;
        const c = L.d[si] || (cur[y * S + x] ? L.o[si] : 0);
        if (c) set(x, y, c);
      }
    }
  }
  const pool = [];
  let depth = 0;
  // 毎コマ描き直す部品（下の絵との境目に輪郭が入る）
  function part(fn) {
    const L = pool[depth] || (pool[depth] = { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null });
    depth++;
    render(fn, L, true);
    depth--;
    stamp(L);
    const r = L.r;
    for (let y = r[1] - 1; y <= r[3] + 1 && r[2] >= 0; y++) {
      L.d.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
      L.o.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
    }
  }
  // 輪郭処理の後に載せる粒ときらめき
  function dust(lx, ly, c, w = 2, h = w) { post.push([Math.round(P(lx) - w / 2), Math.round(P(ly) - h / 2), w, h, c]); }
  function spark(lx, ly, r, c) {
    const x = Math.round(P(lx)), y = Math.round(P(ly)), W = colors.W;
    if (r <= 0) return;
    post.push([x - 1, y - 1, 3, 3, W]);
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : W;
      post.push([x - k, y, 1, 1, col], [x + k, y, 1, 1, col], [x, y - k, 1, 1, col], [x, y + k, 1, 1, col]);
    }
    if (r > 3) post.push([x - 2, y - 2, 1, 1, c], [x + 2, y - 2, 1, 1, c], [x - 2, y + 2, 1, 1, c], [x + 2, y + 2, 1, 1, c]);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (const q of post) {
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[2]; x++) {
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[4];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const snow = R("34455WWW", 22), road = R("K1223", 12), brass = R("tmnoopW", 18), iron = R("K123", 10), soil = R("tuv", 8);
  const roadPx = [];
  const edge = (y) => 15 + (y - 16) * 0.33;
  const bed = bake(() => {
    poly([[5.6, 54.6], [62.4, 54.6], [62.4, 58.4], [5.6, 58.4]], (lx, ly, x, y) => pick(road, 0.75 - (ly - 54.6) * 0.09 + (h2(x, y) - 0.5) * 0.3, x, y));
    rect(5.6, 58, 62.4, 61.2, (lx, ly, x, y) => {
      const st = vn(x * 0.22, y * 0.3);
      return st > 0.7 ? pick(road, 0.95, x, y) : pick(soil, 0.55 - (ly - 58) * 0.14 + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.7, x, y);
    });
  });
  area(5, 16, 63, 55, (lx, ly, x, y) => {
    if (!inside([[19, 15.6], [49, 15.6], [62.4, 55], [5.6, 55]], lx, ly)) return 0;
    const d = Math.abs(lx - 34), wob = Math.sin(ly * 0.7) * 1.5 + Math.sin(ly * 1.9 + lx * 0.3) + (fbm(x * 0.14, y * 0.14) - 0.5) * 3.4;
    const grain = h2(x, y), wet = Math.max(0, 1 - Math.abs(d - 3 - (ly - 16) * 0.05) / 2.2) * (vn(x * 0.1, y * 0.35) > 0.5 ? 0.3 : 0.08);
    const asphalt = grain > 0.965 ? C("3") : pick(road, 0.34 + wet + (fbm(x * 0.4, y * 0.4) - 0.5) * 0.3, x, y);
    let v = 0.8 + (fbm(x * 0.09, y * 0.12) - 0.5) * 0.55 - (d > edge(ly) - 1.4 ? 0.3 : 0);
    const white = grain > 0.986 ? C("E") : pick(snow, v, x, y);
    roadPx.push(y * S + x, d - 4 - (ly - 16) * 0.2 - wob, asphalt, white, pick(snow, v - 0.3, x, y), x, y);
    return 0;
  });
  const banks = bake(() => {
    for (const s of [-1, 1]) {
      const tex = (lx, ly, x, y) => (fbm(x * 0.13, y * 0.13) - 0.5) * 0.3 + (h2(x, y) > 0.97 ? 0.2 : 0);
      poly([[34 + s * 14, 17], [34 + s * 18, 18], [34 + s * 19, 24], [34 + s * 22, 27], [34 + s * 23, 35], [34 + s * 27, 40], [34 + s * 28.4, 53], [34 + s * 23, 50], [34 + s * 20, 38], [34 + s * 17, 30]], (lx, ly, x, y) => {
        const u = (lx - 34) * s;
        return pick(snow, 0.72 - (s > 0 ? 0.08 : 0) - (u > 24 ? 0.22 : 0) + Math.sin((lx * s + ly) * 0.7) * 0.08 + tex(lx, ly, x, y), x, y);
      });
      for (const [ox, oy, rx, ry] of [[18, 22, 4.2, 3.2], [23, 36, 4.2, 3.2], [20, 29, 3.4, 2.6], [25, 45, 3.6, 3]]) ball(34 + s * ox, oy, rx, ry, snow, tex, 0.18);
    }
  });
  const nz = [[34, 25, 0.62], [34, 37, 0.82], [34, 50, 1]];
  const heads = nz.map(([x, y, k]) => bake(() => {
    ball(x, y + 1, 5 * k + 0.6, 2.8 * k + 0.4, iron, (lx, ly, px, py) => (h2(px, py) - 0.5) * 0.12, 0.1);
    ball(x, y, 3.7 * k, 2.2 * k + 0.2, brass, null, 0.08);
    ell(x, y - 0.3, 1.5 * k, 0.9 * k, C("t"));
    dot(x - 2 * k, y - 0.8 * k, C("W"), 2, 1);
    for (const s of [-1, 1]) dot(x + s * 4.2 * k, y + 1.2, C("4"), 2);
  }));
  function scene(f) {
    const ph = f / N * TAU, melt = 0.5 - 0.5 * Math.cos(ph);
    stamp(bed);
    for (let i = 0; i < roadPx.length; i += 7) {
      const d = roadPx[i + 1] - melt * 6, x = roadPx[i + 5], y = roadPx[i + 6];
      set(x, y, d < -1 ? roadPx[i + 2] : d < 0 ? C("2") : d < 0.6 ? C("3") : d < 2.4 ? roadPx[i + 4] : roadPx[i + 3]);
    }
    stamp(banks);
    nz.forEach((p, n) => {
      const [x, y, k] = p;
      stamp(heads[n]);
      for (const side of [-1, 1]) {
        for (let j = 0; j < 3; j++) {
          const len = (j === 2 ? 11 : 15 + j * 7) * k, hi = (j === 2 ? 10 : 14 - j * 7) * k;
          for (let i = 4; i <= 72; i++) {
            const t = i / 72;
            const flow = (i / 2 + 96 - f * 2 + j * 5 + n * 3) % 12;
            if (flow > 8.5) continue;
            const wx = x + side * t * len, wy = y - 1 - hi * 4 * t * (1 - t * 0.8) * 0.9 + t * j * 2;
            const w = Math.max(1, Math.round((j === 2 ? 1 : 2) * k));
            dust(wx, wy, C(flow < 2 ? "W" : flow < 4 ? "E" : "D"), w);
            if (j < 2) dust(wx, wy + 0.8 * k, C(flow < 3 ? "D" : "C"), w);
          }
          for (let m = 0; m < 3; m++) {
            const a = (f * 2 + j * 5 + n * 3 + m * 4) % 8;
            dust(x + side * (len + a * 0.3 - 1), y + 1 + a * 0.6 + j, C(a < 4 ? "E" : "D"), 2);
          }
        }
      }
      for (let m = 0; m < 3; m++) dust(x + (m - 1) * 1.2 * k, y - 2.2 - ((f * 2 + m * 3) % 6) * 0.5 * k, C(m === 1 ? "W" : "E"), 2);
    });
    for (let i = 0; i < 15; i++) {
      const x = 7 + (i * 23) % 55 + Math.sin(ph + i) * 2, y = 3 + (i * 17 + f) % 24;
      dust(x, y, C(i % 3 ? "W" : "E"), i % 4 === 0 ? 3 : 2);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return snowmelt_nozzle_hi;
},
function(){
const fish_ladder_hi = (() => {
  // 川の魚道　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const colors = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    colors[k] = pack(n >> 16, n >> 8, n);
  }
  function C(k) { return colors[k]; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // パレットの文字を暗→明に並べて、細かい段階の色の列にする
  function R(keys, steps = 18) {
    const out = new Uint32Array(steps), n = keys.length;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (n - 1), k = Math.min(n - 2, f | 0);
      out[i] = mix(colors[keys[k]], colors[keys[k + 1]], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 描画先。座標は16ビット版と同じ68マス基準
  let cur = fb, box = [S, S, -1, -1];
  function P(v) { return (v + 0.5) * Z; }
  function U(v) { return Math.round(v * Z); }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < box[0]) box[0] = x;
    if (y < box[1]) box[1] = y;
    if (x > box[2]) box[2] = x;
    if (y > box[3]) box[3] = y;
  }
  function get(x, y) { return cur[y * S + x]; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(P(x0))), xb = Math.min(S - 2, Math.ceil(P(x1)));
    const ya = Math.max(1, Math.floor(P(y0))), yb = Math.min(S - 2, Math.ceil(P(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const fn = typeof c === "function";
    area(x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return fn ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  // 球面の陰影つき楕円。tex は明るさの加減
  function ball(cx, cy, rx, ry, r, tex, bias = 0) {
    ell(cx, cy, rx, ry, (lx, ly, x, y, nx, ny, nz) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y));
  }
  function inside(p, lx, ly) {
    let on = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) on = !on;
    }
    return on;
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const fn = typeof c === "function";
    area(a, b, d, e, (lx, ly, x, y) => (inside(p, lx, ly) ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  // 太さが変わる丸棒。c は色、色の列（陰影つき）、または fn(lx,ly,x,y,明るさ,t,s)
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const fn = typeof c === "function", rm = typeof c === "object";
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (!fn && !rm) return c;
      const s = (((lx - x0) * -dy + (ly - y0) * dx) >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      const v = lt((-dy / len) * s, (dx / len) * s, Math.sqrt(Math.max(0, 1 - s * s)));
      return fn ? c(lx, ly, x, y, v, t, s) : pick(c, v, x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - w / 2), y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 2, h = w) {
    const x = Math.round(P(lx) - w / 2), y = Math.round(P(ly) - h / 2);
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
  }
  function ink(c) { return pack(22 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.19, 32 + ((c >> 16) & 255) * 0.22); }

  // レイヤー：d が中身、o が下の絵との境目に入る輪郭
  function render(fn, L, edge) {
    const pc = cur, pb = box;
    cur = L.d; box = [S, S, -1, -1];
    fn();
    const r = box;
    cur = pc; box = pb; L.r = r;
    if (!edge || r[2] < 0) return L;
    const d = L.d;
    for (let y = r[1] - 1; y <= r[3] + 1; y++) {
      for (let x = r[0] - 1; x <= r[2] + 1; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) L.o[i] = ink(n);
      }
    }
    return L;
  }
  function bake(fn, edge = true) {
    return render(fn, { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null }, edge);
  }
  // レイヤーを画素単位でずらして重ねる。fx(色, x, y) が 0 を返した画素は描かない
  function stamp(L, dx = 0, dy = 0, fx) {
    const r = L.r;
    if (r[2] < 0) return;
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      for (let sx = r[0] - 1; sx <= r[2] + 1; sx++) {
        const si = sy * S + sx, x = sx + dx;
        let c = L.d[si];
        if (!c) { c = L.o[si]; if (!c || !cur[y * S + x]) continue; }
        if (fx) c = fx(c, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 行ごとに横へ伸縮・移動して重ねる。shift(行) は画素数
  function stampRows(L, shift, dy = 0, sc = 1) {
    const r = L.r, mid = P(34);
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      const sh = shift(sy);
      const a = Math.floor(mid + (r[0] - 1 - mid) * sc + sh), b = Math.ceil(mid + (r[2] + 2 - mid) * sc + sh);
      for (let x = Math.max(1, a); x <= Math.min(S - 2, b); x++) {
        const sx = Math.floor(mid + (x + 0.5 - mid - sh) / sc);
        if (sx < r[0] - 1 || sx > r[2] + 1) continue;
        const si = sy * S + sx;
        const c = L.d[si] || (cur[y * S + x] ? L.o[si] : 0);
        if (c) set(x, y, c);
      }
    }
  }
  const pool = [];
  let depth = 0;
  // 毎コマ描き直す部品（下の絵との境目に輪郭が入る）
  function part(fn) {
    const L = pool[depth] || (pool[depth] = { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null });
    depth++;
    render(fn, L, true);
    depth--;
    stamp(L);
    const r = L.r;
    for (let y = r[1] - 1; y <= r[3] + 1 && r[2] >= 0; y++) {
      L.d.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
      L.o.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
    }
  }
  // 輪郭処理の後に載せる粒ときらめき
  function dust(lx, ly, c, w = 2, h = w) { post.push([Math.round(P(lx) - w / 2), Math.round(P(ly) - h / 2), w, h, c]); }
  function spark(lx, ly, r, c) {
    const x = Math.round(P(lx)), y = Math.round(P(ly)), W = colors.W;
    if (r <= 0) return;
    post.push([x - 1, y - 1, 3, 3, W]);
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : W;
      post.push([x - k, y, 1, 1, col], [x + k, y, 1, 1, col], [x, y - k, 1, 1, col], [x, y + k, 1, 1, col]);
    }
    if (r > 3) post.push([x - 2, y - 2, 1, 1, c], [x + 2, y - 2, 1, 1, c], [x - 2, y + 2, 1, 1, c], [x + 2, y + 2, 1, 1, c]);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (const q of post) {
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[2]; x++) {
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[4];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const conc = R("12345", 18), water = R("ABCDEW", 20), fishR = R("2345WW", 14);
  const grain = (x, y) => (fbm(x * 0.16, y * 0.16) - 0.5) * 0.28 + (h2(x, y) - 0.5) * 0.12;
  const tops = [50, 41, 32, 23];
  const mossR = R("fghi", 10);
  const wall = bake(() => {
    poly([[5, 40], [20, 40], [20, 31], [34, 31], [34, 22], [48, 22], [48, 13], [62.4, 13], [62.4, 30], [5, 58]], (lx, ly, x, y) => {
      let v = 0.72 + grain(x, y) - (vn(x * 0.35, y * 0.04) > 0.72 ? 0.14 : 0);
      if (((lx + 8) % 14) < 0.5 || (ly % 9) < 0.45) v -= 0.3;
      else if (((lx + 7.4) % 14) < 0.5 || ((ly - 0.5) % 9) < 0.45) v += 0.14;
      return pick(conc, v, x, y);
    });
    for (let i = 0; i < 4; i++) rect(4.6 + i * 14, 37.4 - i * 9, 19.4 + Math.min(i, 2.9) * 0 + i * 14 - (i === 3 ? 0.4 : 0), 39.6 - i * 9, (lx, ly, x, y) => pick(conc, (ly < 38.4 - i * 9 ? 0.98 : 0.78) + grain(x, y) * 0.5, x, y));
  });
  const steps = tops.map((t, i) => {
    const x0 = 4.6 + i * 14;
    return bake(() => {
      rect(x0, t, x0 + (i === 3 ? 14.6 : 15), 61.6, (lx, ly, x, y) => {
        const u = lx - x0;
        let v = 0.52 + grain(x, y) + (u < 1.6 ? 0.22 : u > 12 ? -0.16 : 0);
        if (ly >= t + 5 && ly < t + 7) v += 0.2;
        if (ly >= t + 7 && ly < t + 8) v -= 0.22;
        if (ly > t + 8 && ((ly - t) % 7 < 0.45 || (u + (Math.floor((ly - t) / 7) % 2) * 4) % 8 < 0.45)) v -= 0.18;
        if (ly < t + 4 && vn(x * 0.3, y * 0.3) > 0.62) return pick(mossR, 0.35 + grain(x, y) * 2, x, y);
        return pick(conc, v, x, y);
      });
    });
  });
  function scene(f) {
    stamp(wall);
    for (let i = 0; i < 4; i++) {
      const x0 = 4.6 + i * 14, t = tops[i];
      stamp(steps[i]);
      part(() => rect(x0, t - 3.4, x0 + (i === 3 ? 14.6 : 15), t + 1.6, (lx, ly, x, y) => {
        const wave = Math.sin(lx * 1.3 - f * TAU / 12 + ly * 1.7) + Math.sin(lx * 0.6 - f * TAU / 24 - ly * 2.6);
        if (ly < t - 2.6) return pick(water, wave > 0.4 ? 0.98 : 0.72, x, y);
        return pick(water, 0.46 - (ly - t) * 0.06 + wave * 0.13, x, y);
      }));
    }
    for (let i = 1; i < 4; i++) {
      const x0 = 4.6 + i * 14, t = tops[i];
      rect(x0 - 2.4, t - 2.4, x0 + 2.8, t + 10.2, (lx, ly, x, y) => {
        if (lx < x0 - 1.2 && ly < t + (x0 - 1.2 - lx) * 1.8) return 0;
        const col = Math.floor(x / 2);
        const v = ((ly - f) / 6 + h2(col, i) + 48) % 1;
        return pick(water, v < 0.22 ? 0.98 : v < 0.55 ? 0.8 : 0.6 - (lx - x0) * 0.04, x, y);
      });
      for (let k = 0; k < 9; k++) {
        const a = (f + k * 2 + i) % 6, h = a < 3 ? a : 6 - a;
        dust(x0 - 4 + k * 0.9, t + 9.4 - h * (0.8 + h2(k, i)), C(k % 3 ? "W" : "E"), k % 2 ? 3 : 2);
      }
    }
    rect(4.6, 52.6, 62.4, 61.6, (lx, ly, x, y) => {
      const wave = Math.sin(lx * 0.75 - f * TAU / 16 + Math.sin(ly * 1.3) * 2) * Math.sin(ly * 1.9 + lx * 0.2);
      if (ly < 53.6) return pick(water, 0.76 + wave * 0.3, x, y);
      return pick(water, 0.5 - (ly - 53) * 0.04 + (wave > 0.55 ? 0.3 : wave * 0.08), x, y);
    });
    for (let j = 0; j < 3; j++) {
      const k = (f - j * 16 + 48) % 48;
      const x0 = 11 + j * 14, x1 = x0 + 15, y0 = tops[j] - 2, y1 = tops[j + 1] - 2;
      if (k >= 16) continue;
      const pos = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - 44 * t * (1 - t)];
      const t = (k + 0.5) / 16;
      const [fx, fy] = pos(t), [gx, gy] = pos(t + 0.02);
      const a = Math.atan2(gy - fy, gx - fx), c = Math.cos(a), s = Math.sin(a);
      const Q = (u, v) => [fx + (u * c - v * s) * 1.15, fy + (u * s + v * c) * 1.15];
      part(() => {
        const flick = Math.sin(f * 2) * 0.8;
        poly([Q(-3.6, 0), Q(-9.2, -4 + flick), Q(-7, 0), Q(-9.2, 4 + flick)], (lx, ly, x, y) => pick(fishR, 0.3 + (h2(Math.floor((lx * s - ly * c) * 2), 3) - 0.5) * 0.4, x, y));
        poly([Q(-1, -2.6), Q(0.5, -4.6), Q(2.4, -2.6)], C("3"));
        poly([Q(0, 2.6), Q(-0.6, 4.6), Q(2, 2.8)], C("4"));
        ell(fx, fy, 8, 8, (lx, ly, x, y) => {
          const u = ((lx - fx) * c + (ly - fy) * s) / 1.15, v = (-(lx - fx) * s + (ly - fy) * c) / 1.15;
          const half = u < 1 ? 1.1 + 2.3 * Math.sin(cl((u + 4) / 5, 0, 1) * Math.PI / 2) : 3.4 * Math.sqrt(Math.max(0, 1 - ((u - 1) / 4.6) ** 2));
          if (u < -4.4 || u > 5.6 || Math.abs(v) > half) return 0;
          const w = v / (half || 1);
          let q = 0.78 - Math.abs(w + 0.25) * 0.4;
          if (w < -0.45) return pick(water, 0.3 + (w + 1) * 0.3, x, y);
          if (u < 2.6 && (Math.floor(u * 1.7) + Math.floor(v * 1.7)) % 2 === 0) q -= 0.14;
          if (u > 2.4 && u < 3.1) q -= 0.25;
          if (Math.abs(w) < 0.12 && u < 2.4) q = 1;
          return pick(fishR, q, x, y);
        });
        const e = Q(3.9, -0.6);
        dot(e[0], e[1], C("K"), 3); dot(e[0] - 0.3, e[1] - 0.3, C("W"), 1);
      });
      if (k < 5) for (let n = -3; n <= 3; n++) dust(x0 + n * 2.2, y0 - 1 - k * (1.2 - Math.abs(n) * 0.15), C(n % 2 ? "E" : "W"), 3 - (k >> 1 & 1));
      if (k > 11) for (let n = -3; n <= 3; n++) dust(x1 + n * 2.2, y1 - 1 - (15 - k) * (1.3 - Math.abs(n) * 0.2), C(n % 2 ? "W" : "E"), 2);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return fish_ladder_hi;
},
function(){
const garbage_net_hi = (() => {
  // ごみ集積所の防鳥ネット　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const colors = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    colors[k] = pack(n >> 16, n >> 8, n);
  }
  function C(k) { return colors[k]; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // パレットの文字を暗→明に並べて、細かい段階の色の列にする
  function R(keys, steps = 18) {
    const out = new Uint32Array(steps), n = keys.length;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (n - 1), k = Math.min(n - 2, f | 0);
      out[i] = mix(colors[keys[k]], colors[keys[k + 1]], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 描画先。座標は16ビット版と同じ68マス基準
  let cur = fb, box = [S, S, -1, -1];
  function P(v) { return (v + 0.5) * Z; }
  function U(v) { return Math.round(v * Z); }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < box[0]) box[0] = x;
    if (y < box[1]) box[1] = y;
    if (x > box[2]) box[2] = x;
    if (y > box[3]) box[3] = y;
  }
  function get(x, y) { return cur[y * S + x]; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(P(x0))), xb = Math.min(S - 2, Math.ceil(P(x1)));
    const ya = Math.max(1, Math.floor(P(y0))), yb = Math.min(S - 2, Math.ceil(P(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const fn = typeof c === "function";
    area(x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return fn ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  // 球面の陰影つき楕円。tex は明るさの加減
  function ball(cx, cy, rx, ry, r, tex, bias = 0) {
    ell(cx, cy, rx, ry, (lx, ly, x, y, nx, ny, nz) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y));
  }
  function inside(p, lx, ly) {
    let on = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) on = !on;
    }
    return on;
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const fn = typeof c === "function";
    area(a, b, d, e, (lx, ly, x, y) => (inside(p, lx, ly) ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  // 太さが変わる丸棒。c は色、色の列（陰影つき）、または fn(lx,ly,x,y,明るさ,t,s)
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const fn = typeof c === "function", rm = typeof c === "object";
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (!fn && !rm) return c;
      const s = (((lx - x0) * -dy + (ly - y0) * dx) >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      const v = lt((-dy / len) * s, (dx / len) * s, Math.sqrt(Math.max(0, 1 - s * s)));
      return fn ? c(lx, ly, x, y, v, t, s) : pick(c, v, x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - w / 2), y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 2, h = w) {
    const x = Math.round(P(lx) - w / 2), y = Math.round(P(ly) - h / 2);
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
  }
  function ink(c) { return pack(22 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.19, 32 + ((c >> 16) & 255) * 0.22); }

  // レイヤー：d が中身、o が下の絵との境目に入る輪郭
  function render(fn, L, edge) {
    const pc = cur, pb = box;
    cur = L.d; box = [S, S, -1, -1];
    fn();
    const r = box;
    cur = pc; box = pb; L.r = r;
    if (!edge || r[2] < 0) return L;
    const d = L.d;
    for (let y = r[1] - 1; y <= r[3] + 1; y++) {
      for (let x = r[0] - 1; x <= r[2] + 1; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) L.o[i] = ink(n);
      }
    }
    return L;
  }
  function bake(fn, edge = true) {
    return render(fn, { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null }, edge);
  }
  // レイヤーを画素単位でずらして重ねる。fx(色, x, y) が 0 を返した画素は描かない
  function stamp(L, dx = 0, dy = 0, fx) {
    const r = L.r;
    if (r[2] < 0) return;
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      for (let sx = r[0] - 1; sx <= r[2] + 1; sx++) {
        const si = sy * S + sx, x = sx + dx;
        let c = L.d[si];
        if (!c) { c = L.o[si]; if (!c || !cur[y * S + x]) continue; }
        if (fx) c = fx(c, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 行ごとに横へ伸縮・移動して重ねる。shift(行) は画素数
  function stampRows(L, shift, dy = 0, sc = 1) {
    const r = L.r, mid = P(34);
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      const sh = shift(sy);
      const a = Math.floor(mid + (r[0] - 1 - mid) * sc + sh), b = Math.ceil(mid + (r[2] + 2 - mid) * sc + sh);
      for (let x = Math.max(1, a); x <= Math.min(S - 2, b); x++) {
        const sx = Math.floor(mid + (x + 0.5 - mid - sh) / sc);
        if (sx < r[0] - 1 || sx > r[2] + 1) continue;
        const si = sy * S + sx;
        const c = L.d[si] || (cur[y * S + x] ? L.o[si] : 0);
        if (c) set(x, y, c);
      }
    }
  }
  const pool = [];
  let depth = 0;
  // 毎コマ描き直す部品（下の絵との境目に輪郭が入る）
  function part(fn) {
    const L = pool[depth] || (pool[depth] = { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null });
    depth++;
    render(fn, L, true);
    depth--;
    stamp(L);
    const r = L.r;
    for (let y = r[1] - 1; y <= r[3] + 1 && r[2] >= 0; y++) {
      L.d.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
      L.o.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
    }
  }
  // 輪郭処理の後に載せる粒ときらめき
  function dust(lx, ly, c, w = 2, h = w) { post.push([Math.round(P(lx) - w / 2), Math.round(P(ly) - h / 2), w, h, c]); }
  function spark(lx, ly, r, c) {
    const x = Math.round(P(lx)), y = Math.round(P(ly)), W = colors.W;
    if (r <= 0) return;
    post.push([x - 1, y - 1, 3, 3, W]);
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : W;
      post.push([x - k, y, 1, 1, col], [x + k, y, 1, 1, col], [x, y - k, 1, 1, col], [x, y + k, 1, 1, col]);
    }
    if (r > 3) post.push([x - 2, y - 2, 1, 1, c], [x + 2, y - 2, 1, 1, c], [x - 2, y + 2, 1, 1, c], [x + 2, y + 2, 1, 1, c]);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (const q of post) {
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[2]; x++) {
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[4];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const bagR = R("2345WW", 22), netR = R("ABCDE", 14), crowR = R("K11AB", 14), ground = R("K123", 10), stoneR = R("12345", 10), beak = R("12234", 8);
  const floor = bake(() => ball(31, 58.4, 25.4, 4.2, ground, (lx, ly, x, y) => (fbm(x * 0.25, y * 0.25) - 0.5) * 0.45, 0.15));
  const bag = (cx, cy, rx, ry) => bake(() => {
    const crinkle = (lx, ly, x, y) => {
      const a = fbm(x * 0.11 + cx, y * 0.11), b = Math.abs(a - 0.5);
      return (b < 0.035 ? -0.17 : b < 0.07 ? 0.13 : 0) + (a - 0.5) * 0.2;
    };
    ball(cx, cy, rx, ry, bagR, crinkle, 0.12);
    poly([[cx - 3, cy - ry + 1], [cx - 4.4, cy - ry - 3.4], [cx, cy - ry - 1], [cx + 4.4, cy - ry - 3.4], [cx + 3, cy - ry + 1]], (lx, ly, x, y) => pick(bagR, 0.82 - (lx - cx) * 0.05 + Math.sin(lx * 2.4) * 0.1, x, y));
    ell(cx, cy - ry + 0.2, 2, 1.2, C("3"));
    line(cx - 1.4, cy - ry + 0.2, cx + 1.4, cy - ry + 0.2, C("2"));
    for (const [ox, oy] of [[-3, 3], [0, 4], [3, 3]]) line(cx + ox * 0.3, cy - ry + 1, cx + ox, cy - ry + 1 + oy, C("4"));
  });
  const bags = [bag(25, 34, 11.2, 10.2), bag(15, 47, 10.2, 11.2)], bagM = bag(36, 47, 10.2, 11.2), bagF = bag(25, 51, 9.2, 9.2);
  const nets = [0, 1, 2, 3, 4].map(bulge => bake(() => {
    const inNet = (x, y) => {
      const nx = (x - 26) / (21.4 + (x > 26 && y > 34 && y < 56 ? bulge * 0.6 : 0)), ny = (y - 58.4) / 36.6;
      return nx * nx * nx * nx + ny * ny <= 1 && y <= 59.4;
    };
    area(2, 18, 52, 60, (lx, ly, x, y) => {
      if (!inNet(lx, ly)) return 0;
      const v = 0.72 - (lx - 8) / 100 - (ly - 24) / 120;
      if (!inNet(lx - 0.8, ly) || !inNet(lx + 0.8, ly) || !inNet(lx, ly - 0.8) || ly > 58.6) return pick(netR, v - 0.3 + (h2(x >> 1, y >> 1) - 0.5) * 0.25, x, y);
      const wx = lx + Math.sin(ly * 0.33) * 1.1, wy = ly + Math.sin(lx * 0.28) * 0.9;
      const a = ((wx + wy) % 5.4 + 5.4) % 5.4, b = ((wx - wy) % 5.4 + 5.4) % 5.4;
      if (a < 0.55 && b < 0.55) return C("E");
      return a < 0.55 ? pick(netR, v, x, y) : b < 0.55 ? pick(netR, v - 0.18, x, y) : 0;
    });
  }, false));
  const weights = bake(() => {
    for (const wx of [7, 17, 27, 37, 46]) ball(wx, 59.2, 2.6, 2.1, stoneR, (lx, ly, x, y) => (h2(x, y) - 0.5) * 0.22);
  });
  function feather(lx, ly, x, y) {
    const a = Math.sin((lx * 0.8 + ly * 1.5) * 2.4 + Math.sin(lx * 1.7) * 1.4);
    return a > 0.75 ? 0.16 : a < -0.8 ? -0.14 : 0;
  }
  const black = (base) => (lx, ly, x, y) => pick(crowR, base + feather(lx, ly, x, y), x, y);
  function scene(f) {
    stamp(floor);
    const hit = f >= 14 && f < 20, bulge = hit ? [3, 4, 3, 2, 1, 1][f - 14] : 0;
    stamp(bags[0]); stamp(bags[1]); stamp(bagM, -U(bulge)); stamp(bagF);
    stamp(nets[bulge]);
    stamp(weights);
    let dx = 0, dy = 0, lean = 0, flap = 0;
    if (f < 10) dx = 3;
    else if (f < 14) { dx = 3 - (f - 9); lean = f - 9; }
    else if (f < 18) { dx = -1; lean = 5; }
    else if (f < 36) {
      const t = (f - 18) / 18;
      dx = -1 + 7 * Math.sin(t * Math.PI * 0.75); dy = -15 * Math.sin(t * Math.PI); flap = 1;
    } else dx = 3 + 1.2 * (1 - (f - 36) / 12);
    const bx = 48 + dx, by = 45 + dy;
    const legs = flap ? [[bx - 1, by + 6, bx - 3, by + 10], [bx + 2, by + 6, bx + 2, by + 10]] : [[bx - 1, by + 5, bx - 1, 57.6], [bx + 3, by + 5, bx + 3, 57.6]];
    for (const [x0, y0, x1, y1] of legs) {
      line(x0, y0, x1, y1, C("n"), 2);
      line(x1 - 2, y1 + 0.8, x1 + 1, y1 + 0.2, C("o"), 2);
      line(x1, y1, x1 - 0.4, y1 + 1.2, C("m"), 2);
    }
    const up = flap && (f % 4 < 2);
    const wing = (p, base) => part(() => {
      poly(p, black(base));
      for (let k = 0; k < 4; k++) line(p[0][0] + 1 + k * 0.6, p[0][1], p[1][0] + k * 1.4, p[1][1] + (p[2][1] - p[1][1]) * k / 4, C(k % 2 ? "K" : "B"));
    });
    if (flap) wing([[bx + 1, by - 1], [bx + 4, by + (up ? -13 : 9)], [bx + 9.4, by + (up ? -9 : 10)], [bx + 7, by + 2]], 0.18);
    part(() => {
      poly([[bx + 3, by], [bx + 10.6, by + 5 - lean], [bx + 9.6, by + 8 - lean], [bx + 1, by + 5]], black(0.22));
      line(bx + 4, by + 3, bx + 10, by + 6.4 - lean, C("K"));
      ball(bx + 1, by + 2, 7.2, 5.7, crowR, feather);
    });
    part(() => {
      const hx = bx - 4 - lean * 0.9, hy = by - 4 + lean;
      cap(bx - 1, by, hx, hy, 3.7, 3.7, black(0.34));
      ball(hx, hy, 4.7, 4.4, crowR, feather, 0.08);
      poly([[hx - 3, hy - 2.2], [hx - 10.4, hy + 2 + lean * 0.4], [hx - 3, hy + 2.2]], (lx, ly, x, y) => pick(beak, ly < hy + 0.4 ? 0.75 : 0.3, x, y));
      line(hx - 9.6, hy + 1.6 + lean * 0.3, hx - 3.4, hy + 0.4, C("K"));
      ell(hx - 1, hy - 1, 1.4, 1.4, C("W"));
      dot(hx - 1.2, hy - 0.8, C("K"), 3);
      dot(hx - 1.6, hy - 1.3, C("W"), 1);
    });
    if (!flap) {
      part(() => {
        poly([[bx - 1, by], [bx + 5, by - 1.4], [bx + 11.6, by + 6 - lean], [bx + 3, by + 5]], black(0.36));
        for (let k = 0; k < 3; k++) line(bx + 1 + k * 0.5, by + 0.6 + k * 1.3, bx + 9, by + 4.4 + k * 0.7 - lean, C(k === 1 ? "A" : "B"));
      });
    } else {
      wing([[bx - 1, by + 1], [bx + 3, by + (up ? -11 : 8)], [bx + 9.4, by + (up ? -7 : 11)], [bx + 6, by + 3]], 0.42);
    }
    if (hit) spark(36 - bulge + 7, 47, f < 17 ? 8 : 5, C("p"));
    if (f >= 18 && f < 40) {
      const t = f - 18;
      for (const [ox, oy] of [[43, 36], [54, 44]]) {
        const x = ox + Math.sin(t * 0.5) * 2, y = oy + t * 0.7;
        for (let k = 0; k < 6; k++) { dust(x + k * 0.45, y - k * 0.45, C("1"), 2); dust(x + k * 0.45 + 0.4, y - k * 0.45 + 0.4, C("A"), 1); }
      }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return garbage_net_hi;
},
function(){
const bunad_hi = (() => {
  // 北欧の刺繍民族衣装　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const post = [];
  const PAL = {
    K: "#251728", W: "#ffffff", w: "#fff3dc",
    "1": "#3a3648", "2": "#5b576b", "3": "#858398", "4": "#b4b5c6", "5": "#dfe2ec",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5e",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    q: "#b4481c", r: "#f47a24", s: "#ffab48",
    t: "#4a2418", u: "#73402a", v: "#a0633a", x: "#c98f57", y: "#e8c08a", z: "#f6e2bc",
    f: "#1d4a38", g: "#2f7a3f", h: "#57a844", i: "#93cf52", j: "#d2ee8a",
    A: "#18294f", B: "#24508f", C: "#2f83c6", D: "#66bdea", E: "#bfeaff",
    F: "#43256b", G: "#7244a8", H: "#a877d6", I: "#d9b8f2",
    J: "#b8386c", L: "#ee6f98", M: "#ffa9c0", R: "#ffd9e2",
    O: "#1f6a6c", P: "#35a39a", Q: "#8fe0cc"
  };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const colors = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    colors[k] = pack(n >> 16, n >> 8, n);
  }
  function C(k) { return colors[k]; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // パレットの文字を暗→明に並べて、細かい段階の色の列にする
  function R(keys, steps = 18) {
    const out = new Uint32Array(steps), n = keys.length;
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (n - 1), k = Math.min(n - 2, f | 0);
      out[i] = mix(colors[keys[k]], colors[keys[k + 1]], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + B4[(y & 3) * 4 + (x & 3)]);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 描画先。座標は16ビット版と同じ68マス基準
  let cur = fb, box = [S, S, -1, -1];
  function P(v) { return (v + 0.5) * Z; }
  function U(v) { return Math.round(v * Z); }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < box[0]) box[0] = x;
    if (y < box[1]) box[1] = y;
    if (x > box[2]) box[2] = x;
    if (y > box[3]) box[3] = y;
  }
  function get(x, y) { return cur[y * S + x]; }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(P(x0))), xb = Math.min(S - 2, Math.ceil(P(x1)));
    const ya = Math.max(1, Math.floor(P(y0))), yb = Math.min(S - 2, Math.ceil(P(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x0, y0, x1, y1, c) {
    const fn = typeof c === "function";
    area(x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  function ell(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return fn ? c(lx, ly, x, y, nx, ny, Math.sqrt(1 - d)) : c;
    });
  }
  // 球面の陰影つき楕円。tex は明るさの加減
  function ball(cx, cy, rx, ry, r, tex, bias = 0) {
    ell(cx, cy, rx, ry, (lx, ly, x, y, nx, ny, nz) => pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y));
  }
  function inside(p, lx, ly) {
    let on = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) on = !on;
    }
    return on;
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const fn = typeof c === "function";
    area(a, b, d, e, (lx, ly, x, y) => (inside(p, lx, ly) ? (fn ? c(lx, ly, x, y) : c) : 0));
  }
  // 太さが変わる丸棒。c は色、色の列（陰影つき）、または fn(lx,ly,x,y,明るさ,t,s)
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const fn = typeof c === "function", rm = typeof c === "object";
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (!fn && !rm) return c;
      const s = (((lx - x0) * -dy + (ly - y0) * dx) >= 0 ? 1 : -1) * Math.sqrt(d2) / r;
      const v = lt((-dy / len) * s, (dx / len) * s, Math.sqrt(Math.max(0, 1 - s * s)));
      return fn ? c(lx, ly, x, y, v, t, s) : pick(c, v, x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = P(x0), ay = P(y0), bx = P(x1), by = P(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - w / 2), y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function dot(lx, ly, c, w = 2, h = w) {
    const x = Math.round(P(lx) - w / 2), y = Math.round(P(ly) - h / 2);
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
  }
  function ink(c) { return pack(22 + (c & 255) * 0.22, 11 + ((c >> 8) & 255) * 0.19, 32 + ((c >> 16) & 255) * 0.22); }

  // レイヤー：d が中身、o が下の絵との境目に入る輪郭
  function render(fn, L, edge) {
    const pc = cur, pb = box;
    cur = L.d; box = [S, S, -1, -1];
    fn();
    const r = box;
    cur = pc; box = pb; L.r = r;
    if (!edge || r[2] < 0) return L;
    const d = L.d;
    for (let y = r[1] - 1; y <= r[3] + 1; y++) {
      for (let x = r[0] - 1; x <= r[2] + 1; x++) {
        const i = y * S + x;
        if (d[i]) continue;
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) L.o[i] = ink(n);
      }
    }
    return L;
  }
  function bake(fn, edge = true) {
    return render(fn, { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null }, edge);
  }
  // レイヤーを画素単位でずらして重ねる。fx(色, x, y) が 0 を返した画素は描かない
  function stamp(L, dx = 0, dy = 0, fx) {
    const r = L.r;
    if (r[2] < 0) return;
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      for (let sx = r[0] - 1; sx <= r[2] + 1; sx++) {
        const si = sy * S + sx, x = sx + dx;
        let c = L.d[si];
        if (!c) { c = L.o[si]; if (!c || !cur[y * S + x]) continue; }
        if (fx) c = fx(c, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 行ごとに横へ伸縮・移動して重ねる。shift(行) は画素数
  function stampRows(L, shift, dy = 0, sc = 1) {
    const r = L.r, mid = P(34);
    for (let sy = r[1] - 1; sy <= r[3] + 1; sy++) {
      const y = sy + dy;
      if (y < 1 || y > S - 2) continue;
      const sh = shift(sy);
      const a = Math.floor(mid + (r[0] - 1 - mid) * sc + sh), b = Math.ceil(mid + (r[2] + 2 - mid) * sc + sh);
      for (let x = Math.max(1, a); x <= Math.min(S - 2, b); x++) {
        const sx = Math.floor(mid + (x + 0.5 - mid - sh) / sc);
        if (sx < r[0] - 1 || sx > r[2] + 1) continue;
        const si = sy * S + sx;
        const c = L.d[si] || (cur[y * S + x] ? L.o[si] : 0);
        if (c) set(x, y, c);
      }
    }
  }
  const pool = [];
  let depth = 0;
  // 毎コマ描き直す部品（下の絵との境目に輪郭が入る）
  function part(fn) {
    const L = pool[depth] || (pool[depth] = { d: new Uint32Array(S * S), o: new Uint32Array(S * S), r: null });
    depth++;
    render(fn, L, true);
    depth--;
    stamp(L);
    const r = L.r;
    for (let y = r[1] - 1; y <= r[3] + 1 && r[2] >= 0; y++) {
      L.d.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
      L.o.fill(0, y * S + r[0] - 1, y * S + r[2] + 2);
    }
  }
  // 輪郭処理の後に載せる粒ときらめき
  function dust(lx, ly, c, w = 2, h = w) { post.push([Math.round(P(lx) - w / 2), Math.round(P(ly) - h / 2), w, h, c]); }
  function spark(lx, ly, r, c) {
    const x = Math.round(P(lx)), y = Math.round(P(ly)), W = colors.W;
    if (r <= 0) return;
    post.push([x - 1, y - 1, 3, 3, W]);
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : W;
      post.push([x - k, y, 1, 1, col], [x + k, y, 1, 1, col], [x, y - k, 1, 1, col], [x, y + k, 1, 1, col]);
    }
    if (r > 3) post.push([x - 2, y - 2, 1, 1, c], [x + 2, y - 2, 1, 1, c], [x - 2, y + 2, 1, 1, c], [x + 2, y + 2, 1, 1, c]);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (const q of post) {
      for (let y = q[1]; y < q[1] + q[3]; y++) {
        for (let x = q[0]; x < q[0] + q[2]; x++) {
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = q[4];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const navy = R("K1AABBC", 22), red = R("abcde", 16), white = R("345WWW", 20), silver = R("12345WW", 16), skin = R("vxyzw", 12), goldR = R("mnop", 10);
  const weave = (x, y) => (((x + y * 2) % 4) - 1.5) * 0.018 + (h2(x, y) - 0.5) * 0.05;
  const bloom = (x, y, r, petal, mid) => {
    for (const s of [-1, 1]) {
      cap(x + s * r * 1.2, y + r * 0.9, x + s * r * 2.4, y + r * 0.3, r * 0.55, 0.2, C("h"));
      line(x, y + r * 0.6, x + s * r * 1.6, y + r * 0.8, C("g"));
    }
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - Math.PI / 2;
      ball(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.68, r * 0.68, petal, null, 0.1);
    }
    ball(x, y, r * 0.55, r * 0.55, goldR);
    dot(x - 0.2, y - 0.2, mid, 1);
  };
  const pinkR = R("JLMR", 10);
  const skirt = bake(() => {
    poly([[25.6, 31], [42.4, 31], [55.4, 61.4], [12.6, 61.4]], (lx, ly, x, y) => {
      const t = (ly - 31) / 30, u = (lx - 34) / (8 + 13 * t);
      const fold = Math.sin(u * 11 + Math.sin(t * 2) * 0.4);
      if (ly > 58) return pick(red, 0.45 + fold * 0.34 + (ly > 60.2 ? -0.2 : 0) + weave(x, y), x, y);
      if (ly > 57.2) return pick(goldR, 0.6 + fold * 0.3, x, y);
      return pick(navy, 0.46 + fold * 0.24 - u * 0.12 + Math.min(0, t - 0.25) * 0.7 + weave(x, y), x, y);
    });
    for (let i = -3; i <= 3; i++) {
      const x = 34 + i * 6;
      bloom(x, 53, 1.25, i % 2 ? pinkR : red, C("p"));
      dot(x + 3, 55.4, C("o"), 3); dot(x + 3, 55.2, C("p"), 1);
      line(x, 50.6, x + 1.4, 49, C("h"), 2); dot(x + 1.8, 48.6, C("j"), 2);
      dot(x, 56.2, C("n"), 2);
    }
    for (let x = 14; x <= 54; x += 1.6) dot(x, 59.6 + Math.sin(x * 1.3) * 0.5, C("p"), 2, 1);
  });
  const sleeves = bake(() => {
    for (const s of [-1, 1]) {
      const cloth = (b) => (lx, ly, x, y) => pick(white, b - (s > 0 ? 0.12 : 0) + Math.sin(lx * s * 1.9 + ly * 0.7) * 0.07 + weave(x, y) * 0.5, x, y);
      stamp(bake(() => {
        cap(34 + s * 15, 23, 34 + s * 19, 36, 5.2, 3.6, (lx, ly, x, y, v) => pick(white, v * 0.6 + 0.28 + Math.sin(lx * 2.2 + ly * 0.5) * 0.07, x, y));
        ball(34 + s * 13, 20, 7.2, 7.2, white, (lx, ly, x, y) => Math.sin((lx - 34) * s * 2.1) * 0.06, 0.16);
        for (let k = -1; k <= 1; k++) line(34 + s * (12 + k * 3), 25.6, 34 + s * (15 + k * 3), 22.6, C("4"));
        line(34 + s * 13, 14.6, 34 + s * 17.4, 24, C("4"));
        line(34 + s * 16, 27, 34 + s * 18, 33, C("W"));
      }));
      stamp(bake(() => {
        cap(34 + s * 17, 37, 34 + s * 21, 36, 2.1, 2.1, red);
        for (const k of [17.6, 19, 20.4]) dot(34 + s * k, 36.9 - (k - 17) * 0.25, C("o"), 2);
        ball(34 + s * 20.4, 39.6, 2, 2.2, skin);
      }));
    }
  });
  const bodice = bake(() => {
    poly([[24.6, 14], [43.4, 14], [44.4, 32], [23.6, 32]], (lx, ly, x, y) => pick(navy, 0.62 - (lx - 24) / 48 + Math.sin(lx * 1.1) * 0.05 + weave(x, y), x, y));
    poly([[28, 12.6], [40, 12.6], [36, 22.4], [32, 22.4]], (lx, ly, x, y) => pick(white, 0.82 + (Math.floor(lx * 1.6) % 2) * 0.08 - (lx - 34) * 0.04, x, y));
    for (const s of [-1, 1]) {
      line(34 + s * 6, 13.6, 34 + s * 2, 23, C("c"), 3);
      line(34 + s * 7.2, 13.8, 34 + s * 3, 24.4, C("o"), 2);
      for (let y = 15; y < 30; y += 2.4) dot(34 + s * 9, y, C("o"), 2);
    }
    rect(31.6, 22, 36.6, 31, (lx, ly, x, y) => pick(red, 0.6 - Math.abs(lx - 33.6) * 0.09 + ((x + y) % 5 === 0 ? 0.3 : 0), x, y));
    bloom(27.4, 26.4, 1.15, red, C("W"));
    bloom(40.6, 26.4, 1.15, pinkR, C("W"));
    for (const x of [27, 41]) { line(x, 22.6, x, 20.2, C("h"), 2); dot(x, 19.8, C("j"), 3); }
  });
  const neck = bake(() => ball(34, 9, 3.8, 3.7, skin, null, 0.1));
  const lace = bake(() => {
    poly([[27.6, 11], [33, 12.2], [35, 12.2], [40.4, 11], [40.4, 15], [27.6, 15]], (lx, ly, x, y) => pick(white, 0.92 - (ly - 11) * 0.06 - ((x + y) % 4 === 0 ? 0.2 : 0), x, y));
    for (let x = 28.6; x <= 39.6; x += 1.8) { dot(x, 15.2, C("5"), 3, 3); dot(x, 14.2, C("4"), 2); }
  });
  const brooch = [[34, 18], [34, 24], [34, 28], [28, 32], [34, 32], [40, 32]];
  const metal = bake(() => {
    rect(23.6, 30.6, 45, 34, (lx, ly, x, y) => pick(red, 0.3 + (ly < 31.6 ? 0.3 : 0), x, y));
    for (let x = 25; x < 44; x += 4) {
      ball(x + 1, 32.2, 1.8, 1.7, silver, null, 0.05);
      dot(x + 1, 32.2, C("2"), 2);
    }
    ball(34, 18, 3.6, 3.6, silver, (lx, ly) => Math.sin(Math.hypot(lx - 34, ly - 18) * 3.4) * 0.12, 0.08);
    ball(34, 18, 1.2, 1.2, goldR);
    for (let k = -2; k <= 2; k++) { line(34 + k * 1.4, 21, 34 + k * 1.7, 22.6, C("4")); ball(34 + k * 1.7, 23, 0.8, 0.8, silver, null, 0.15); }
    for (const y of [24.6, 28]) {
      ball(34, y, 1.8, 1.8, silver, null, 0.1);
      for (const s of [-1, 1]) ball(34 + s * 2.2, y, 0.8, 0.8, silver);
    }
  });
  function scene(f) {
    const sway = 2 * Math.sin(f / N * TAU);
    stampRows(skirt, (y) => Math.round(sway * Z * cl((y / Z - 31) / 30, 0, 1)));
    stamp(sleeves); stamp(bodice); stamp(neck); stamp(lace); stamp(metal);
    const idx = Math.floor(f / 8);
    const [sx, sy] = brooch[idx];
    spark(sx - 0.5, sy - 0.5, [3, 5, 7, 9, 7, 5, 3, 0][f % 8], C("E"));
    spark(...brooch[(idx + 3) % 6], [0, 0, 2, 3, 2, 0, 0, 0][f % 8], C("E"));
  }

  return function(frame = 0) {
    fb.fill(0);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bunad_hi;
}
]);
