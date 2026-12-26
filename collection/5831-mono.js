window.pixelBatch("5831-mono",[
function(){
const thunder_tube_mono = (() => {
  // 雷鳴の筒太鼓　12fps・48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  let K = 2.3, OX = 78 - 34 * 2.3, OY = 78 - 34 * 2.3;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }

  const mk = () => ({ v: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0, M = [1, 0, 0, 1, 0, 0];
  const post = [];

  // every drawing call ends up here: design coords -> device pixels
  function area(x0, y0, x1, y1, fn) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    let lx0 = 1e9, ly0 = 1e9, lx1 = -1e9, ly1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0;
      const X = OX + K * (a * x + c * y + e), Y = OY + K * (b * x + d * y + f);
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X; if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
    const xa = Math.max(1, Math.floor(lx0)), xb = Math.min(S - 2, Math.ceil(lx1));
    const ya = Math.max(1, Math.floor(ly0)), yb = Math.min(S - 2, Math.ceil(ly1));
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const buf = cur.v;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OY) / K - f;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OX) / K - e;
        const x = ia * dx + ic * dy, y = ib * dx + id * dy;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const v = fn(x, y, X, Y);
        if (v === null || v === undefined) continue;
        buf[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < cur.x0) cur.x0 = X; if (X > cur.x1) cur.x1 = X;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  const val = (v, x, y, X, Y) => typeof v === "function" ? v(x, y, X, Y) : v;
  function el(cx, cy, rx, ry, v) {
    if (!M[1] && !M[2] && M[0] === 1 && M[3] === 1) {
      const e = M[4], f = M[5], fnc = typeof v === "function", buf = cur.v;
      const Cy = OY + K * (cy + f), Cx = OX + K * (cx + e), Ry = ry * K, Rx = rx * K;
      const ya = Math.max(1, Math.ceil(Cy - Ry - 0.5)), yb = Math.min(S - 2, Math.floor(Cy + Ry - 0.5));
      for (let Y = ya; Y <= yb; Y++) {
        const ny = (Y + 0.5 - Cy) / Ry, h = Rx * Math.sqrt(Math.max(0, 1 - ny * ny));
        const xa = Math.max(1, Math.ceil(Cx - h - 0.5)), xb = Math.min(S - 2, Math.floor(Cx + h - 0.5));
        if (xb < xa) continue;
        const y = (Y + 0.5 - OY) / K - f;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) { t = v((X + 0.5 - OX) / K - e, y, X, Y); if (t === null) continue; }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
      return;
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? null : val(v, x, y, X, Y);
    });
  }
  // lit ellipsoid: lo = shadow tone, hi = light tone
  function ball(cx, cy, rx, ry, lo, hi) {
    el(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lerp(lo, hi, clamp((l + 0.35) / 1.25, 0, 1));
    });
  }
  // scanline polygon fill in device space (fast path for flat and shaded parts)
  function po(p, v) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    const n = p.length, px = new Array(n), py = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) {
      px[i] = OX + K * (a * p[i][0] + c * p[i][1] + e);
      py[i] = OY + K * (b * p[i][0] + d * p[i][1] + f);
      if (py[i] < top) top = py[i]; if (py[i] > bot) bot = py[i];
    }
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const fnc = typeof v === "function", buf = cur.v, xs = [];
    const ya = Math.max(1, Math.ceil(top - 0.5)), yb = Math.min(S - 2, Math.floor(bot - 0.5));
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((py[i] > yc) !== (py[j] > yc)) {
          const x = (px[j] - px[i]) * (yc - py[i]) / (py[j] - py[i]) + px[i];
          let k = xs.length;
          while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
          xs[k] = x;
        }
      }
      const dy = (yc - OY) / K - f;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[k + 1] - 0.5) - 1);
        if (xb < xa) continue;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) {
            const dx = (X + 0.5 - OX) / K - e;
            t = v(ia * dx + ic * dy, ib * dx + id * dy, X, Y);
            if (t === null) continue;
          }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  function box(x, y, w, h, v) { po([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], v); }
  // capsule; a function tone receives (x, y, t along, signed side -1..1 toward the light)
  function cap(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof v === "function" ? v(x, y, t, (ex * ux + ey * uy) / (r || 1)) : v;
    });
  }
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    cap(x0, y0, x1, y1, r0, r1, (x, y, t, s) => lerp(lo, hi, clamp(0.5 + 0.7 * s, 0, 1)));
  }
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (a) => lerp(lo, hi, clamp(Math.cos(((a - x) / w - 0.32) * 2.6), 0, 1)));
  }
  // stroke with a width given in device pixels
  function ln(x0, y0, x1, y1, v, th) { const r = (th || 2) / 2 / K; cap(x0, y0, x1, y1, r, r, v); }
  function path(p, v, th) { for (let k = 1; k < p.length; k++) ln(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], v, th); }
  function ring(cx, cy, rx, ry, th, v) {
    el(cx, cy, rx, ry, (x, y, X, Y) => {
      const mx = (x - cx) / Math.max(0.3, rx - th), my = (y - cy) / Math.max(0.3, ry - th);
      return mx * mx + my * my >= 1 ? val(v, x, y, X, Y) : null;
    });
  }
  function star(cx, cy, r, ri, n, rot, v) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = rot + k * Math.PI / n, q = k % 2 ? ri : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    po(p, v);
  }

  // a separate part: own thick outline over what is below, optional rotate / shift
  function layer(fn, o) {
    o = o || {};
    const under = cur, m = M;
    const top = pool[depth] || (pool[depth] = mk());
    depth++;
    const an = o.a || 0, ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
    const tx = o.tx || 0, ty = o.ty || 0;
    if (an || tx || ty) {
      const co = Math.cos(an), si = Math.sin(an);
      const e = ox + tx - co * ox + si * oy, f = oy + ty - si * ox - co * oy;
      M = [m[0] * co + m[2] * si, m[1] * co + m[3] * si, -m[0] * si + m[2] * co, -m[1] * si + m[3] * co,
        m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    }
    cur = top;
    fn();
    cur = under; M = m; depth--;
    if (top.x1 < 0) return;
    const th = o.line === undefined ? 2 : o.line, tv = o.oc || 0;
    const s = top.v, u = under.v;
    const put = (j, v) => {
      u[j] = v;
      const X = j % S, Y = (j / S) | 0;
      if (X < under.x0) under.x0 = X; if (X > under.x1) under.x1 = X;
      if (Y < under.y0) under.y0 = Y; if (Y > under.y1) under.y1 = Y;
    };
    if (th) {
      const off = th > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (s[i] < 0 || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (s[j] < 0 && u[j] >= 0) u[j] = tv; }
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { put(i, s[i]); s[i] = -1; }
      }
    }
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }

  // particles laid over the finished picture (design coords, radius in device pixels)
  function dot(x, y, r, c) { post.push([0, Math.round(OX + x * K), Math.round(OY + y * K), r || 2, c === undefined ? 1 : c]); }
  function spark(x, y, r) { post.push([1, Math.round(OX + x * K), Math.round(OY + y * K), Math.max(2, Math.round(r * K)), 1]); }
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }

  function begin() { base.v.fill(-1); base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1; post.length = 0; }
  function end() {
    const v = base.v;
    out.fill(0);
    const xa = Math.max(0, base.x0 - 2), xb = Math.min(S - 1, base.x1 + 2);
    const ya = Math.max(0, base.y0 - 2), yb = Math.min(S - 1, base.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, t = v[i];
        if (t >= 0) { out[i] = t > THR[row + (x & 7)] ? WHITE : BLACK; continue; }
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
      }
    }
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const c = p[4] ? WHITE : BLACK, rim = p[4] ? BLACK : WHITE;
        const R = r + 1, n = Math.ceil(R);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -n; dx <= n; dx++) {
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d <= r - 0.5) mark(X + dx, Y + dy, c);
            else if (d <= R) mark(X + dx, Y + dy, p[4] || out[(Y + dy) * S + X + dx] ? rim : 0);
          }
        }
      } else {
        const w = (i) => Math.max(0, Math.round((r - i) * 0.34));
        for (let i = -r; i <= r; i++) {
          const h = w(Math.abs(i)) + 1;
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
        for (let i = 1 - r; i < r; i++) {
          const h = w(Math.abs(i));
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, WHITE); mark(X + j, Y + i, WHITE); }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  function scene(f) {
    const beat = f % 16;
    const shake = beat < 10 ? 1 - beat / 10 : 0;
    const jit = shake * (f % 2 ? 1 : -1);
    // long spring hanging from the skin head
    const pts = [];
    for (let k = 0; k <= 72; k++) {
      const u = k / 72;
      const wave = Math.sin(u * Math.PI * 3 - f * 1.3) * shake * 4 * u;
      pts.push([17 + u * 8 + wave + Math.sin(u * TAU * 7.5) * 3.6, 37 + u * 21 + Math.cos(u * TAU * 7.5) * 1.6]);
    }
    path(pts, 0, 4.8);
    for (let k = 1; k < pts.length; k++) ln(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], k % 10 < 6 ? 1 : 0.5, 2);
    layer(() => ball(25 + Math.sin(-f * 1.3) * shake * 3, 58, 2.8, 2.8, 0.2, 1));
    // tube
    layer(() => {
      box(17, 17, 27, 23, (x, y) => {
        const v = (y - 28) / 11.5;
        return v < -0.7 ? 0.42 : v < -0.35 ? 0.7 : v < 0.2 ? 0.4 : v < 0.65 ? 0.22 : 0.08;
      });
      const zig = [];
      for (let x = 22; x <= 38; x += 4) zig.push([x, x % 8 === 6 ? 24 : 32]);
      path(zig, 0, 8);
      path(zig, 1, 4);
      for (const bx of [19, 39]) {
        box(bx - 0.6, 17, 4.2, 23, 0);
        box(bx, 17, 3, 23, (x, y) => y < 24 ? 1 : y < 33 ? 0.78 : 0.45);
        for (const by of [20, 28, 36]) el(bx + 1.5, by, 0.7, 0.7, 0);
      }
      el(17, 28, 5.2, 11.5, 0.12);
      el(17 - jit, 28, 4, 10.2, 0.96);
      ring(17 - jit, 28, 3, 7.4, 0.5, 0.45);
      el(17 - jit, 28, 1.6, 2.6, 0.55);
      el(44, 28, 5.6, 11.6, 0);
      el(44, 28, 4.8, 10.6, 0.85);
      el(44, 28, 3.4, 8.8, 0.2);
      el(45, 29, 2.2, 6.4, 0);
    }, { a: -0.45, ox: 30, oy: 28, tx: jit });
    // thunder-shaped sound
    const bolt = (p, ang) => {
      if (p <= 0 || p >= 1) return;
      const d = 6 + p * 6.3;
      const cx = 43 + Math.cos(ang) * d, cy = 24 + Math.sin(ang) * d;
      const s = p < 0.25 ? 0.75 : 1.05;
      layer(() => {
        po([[cx - 1 * s, cy - 7 * s], [cx + 5 * s, cy - 7 * s], [cx + 1 * s, cy - 2 * s], [cx + 5 * s, cy - 2 * s],
          [cx - 4 * s, cy + 8 * s], [cx - 1 * s, cy + 1 * s], [cx - 5 * s, cy + 1 * s]], (x, y) => x + y < cx + cy + 1 ? 1 : 0.7);
      }, { a: ang + 0.9, ox: cx, oy: cy });
    };
    bolt(beat / 12, -1.0);
    bolt((beat - 2) / 12, 0.02);
    if (beat >= 1 && beat < 9) {
      const r = 6 + beat;
      for (let a = -1.35; a <= 0.45; a += beat < 5 ? 0.16 : 0.3) dot(43 + Math.cos(a) * r, 22 + Math.sin(a) * r, 1.2, 0);
    }
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return thunder_tube_mono;
},
function(){
const tesseract_mono = (() => {
  // 回転する四次元立方体　12fps・48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  let K = 2.3, OX = 78 - 34 * 2.3, OY = 78 - 34 * 2.3;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }

  const mk = () => ({ v: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0, M = [1, 0, 0, 1, 0, 0];
  const post = [];

  // every drawing call ends up here: design coords -> device pixels
  function area(x0, y0, x1, y1, fn) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    let lx0 = 1e9, ly0 = 1e9, lx1 = -1e9, ly1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0;
      const X = OX + K * (a * x + c * y + e), Y = OY + K * (b * x + d * y + f);
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X; if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
    const xa = Math.max(1, Math.floor(lx0)), xb = Math.min(S - 2, Math.ceil(lx1));
    const ya = Math.max(1, Math.floor(ly0)), yb = Math.min(S - 2, Math.ceil(ly1));
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const buf = cur.v;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OY) / K - f;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OX) / K - e;
        const x = ia * dx + ic * dy, y = ib * dx + id * dy;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const v = fn(x, y, X, Y);
        if (v === null || v === undefined) continue;
        buf[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < cur.x0) cur.x0 = X; if (X > cur.x1) cur.x1 = X;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  const val = (v, x, y, X, Y) => typeof v === "function" ? v(x, y, X, Y) : v;
  function el(cx, cy, rx, ry, v) {
    if (!M[1] && !M[2] && M[0] === 1 && M[3] === 1) {
      const e = M[4], f = M[5], fnc = typeof v === "function", buf = cur.v;
      const Cy = OY + K * (cy + f), Cx = OX + K * (cx + e), Ry = ry * K, Rx = rx * K;
      const ya = Math.max(1, Math.ceil(Cy - Ry - 0.5)), yb = Math.min(S - 2, Math.floor(Cy + Ry - 0.5));
      for (let Y = ya; Y <= yb; Y++) {
        const ny = (Y + 0.5 - Cy) / Ry, h = Rx * Math.sqrt(Math.max(0, 1 - ny * ny));
        const xa = Math.max(1, Math.ceil(Cx - h - 0.5)), xb = Math.min(S - 2, Math.floor(Cx + h - 0.5));
        if (xb < xa) continue;
        const y = (Y + 0.5 - OY) / K - f;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) { t = v((X + 0.5 - OX) / K - e, y, X, Y); if (t === null) continue; }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
      return;
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? null : val(v, x, y, X, Y);
    });
  }
  // lit ellipsoid: lo = shadow tone, hi = light tone
  function ball(cx, cy, rx, ry, lo, hi) {
    el(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lerp(lo, hi, clamp((l + 0.35) / 1.25, 0, 1));
    });
  }
  // scanline polygon fill in device space (fast path for flat and shaded parts)
  function po(p, v) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    const n = p.length, px = new Array(n), py = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) {
      px[i] = OX + K * (a * p[i][0] + c * p[i][1] + e);
      py[i] = OY + K * (b * p[i][0] + d * p[i][1] + f);
      if (py[i] < top) top = py[i]; if (py[i] > bot) bot = py[i];
    }
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const fnc = typeof v === "function", buf = cur.v, xs = [];
    const ya = Math.max(1, Math.ceil(top - 0.5)), yb = Math.min(S - 2, Math.floor(bot - 0.5));
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((py[i] > yc) !== (py[j] > yc)) {
          const x = (px[j] - px[i]) * (yc - py[i]) / (py[j] - py[i]) + px[i];
          let k = xs.length;
          while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
          xs[k] = x;
        }
      }
      const dy = (yc - OY) / K - f;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[k + 1] - 0.5) - 1);
        if (xb < xa) continue;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) {
            const dx = (X + 0.5 - OX) / K - e;
            t = v(ia * dx + ic * dy, ib * dx + id * dy, X, Y);
            if (t === null) continue;
          }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  function box(x, y, w, h, v) { po([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], v); }
  // capsule; a function tone receives (x, y, t along, signed side -1..1 toward the light)
  function cap(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof v === "function" ? v(x, y, t, (ex * ux + ey * uy) / (r || 1)) : v;
    });
  }
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    cap(x0, y0, x1, y1, r0, r1, (x, y, t, s) => lerp(lo, hi, clamp(0.5 + 0.7 * s, 0, 1)));
  }
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (a) => lerp(lo, hi, clamp(Math.cos(((a - x) / w - 0.32) * 2.6), 0, 1)));
  }
  // stroke with a width given in device pixels
  function ln(x0, y0, x1, y1, v, th) { const r = (th || 2) / 2 / K; cap(x0, y0, x1, y1, r, r, v); }
  function path(p, v, th) { for (let k = 1; k < p.length; k++) ln(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], v, th); }
  function ring(cx, cy, rx, ry, th, v) {
    el(cx, cy, rx, ry, (x, y, X, Y) => {
      const mx = (x - cx) / Math.max(0.3, rx - th), my = (y - cy) / Math.max(0.3, ry - th);
      return mx * mx + my * my >= 1 ? val(v, x, y, X, Y) : null;
    });
  }
  function star(cx, cy, r, ri, n, rot, v) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = rot + k * Math.PI / n, q = k % 2 ? ri : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    po(p, v);
  }

  // a separate part: own thick outline over what is below, optional rotate / shift
  function layer(fn, o) {
    o = o || {};
    const under = cur, m = M;
    const top = pool[depth] || (pool[depth] = mk());
    depth++;
    const an = o.a || 0, ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
    const tx = o.tx || 0, ty = o.ty || 0;
    if (an || tx || ty) {
      const co = Math.cos(an), si = Math.sin(an);
      const e = ox + tx - co * ox + si * oy, f = oy + ty - si * ox - co * oy;
      M = [m[0] * co + m[2] * si, m[1] * co + m[3] * si, -m[0] * si + m[2] * co, -m[1] * si + m[3] * co,
        m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    }
    cur = top;
    fn();
    cur = under; M = m; depth--;
    if (top.x1 < 0) return;
    const th = o.line === undefined ? 2 : o.line, tv = o.oc || 0;
    const s = top.v, u = under.v;
    const put = (j, v) => {
      u[j] = v;
      const X = j % S, Y = (j / S) | 0;
      if (X < under.x0) under.x0 = X; if (X > under.x1) under.x1 = X;
      if (Y < under.y0) under.y0 = Y; if (Y > under.y1) under.y1 = Y;
    };
    if (th) {
      const off = th > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (s[i] < 0 || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (s[j] < 0 && u[j] >= 0) u[j] = tv; }
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { put(i, s[i]); s[i] = -1; }
      }
    }
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }

  // particles laid over the finished picture (design coords, radius in device pixels)
  function dot(x, y, r, c) { post.push([0, Math.round(OX + x * K), Math.round(OY + y * K), r || 2, c === undefined ? 1 : c]); }
  function spark(x, y, r) { post.push([1, Math.round(OX + x * K), Math.round(OY + y * K), Math.max(2, Math.round(r * K)), 1]); }
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }

  function begin() { base.v.fill(-1); base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1; post.length = 0; }
  function end() {
    const v = base.v;
    out.fill(0);
    const xa = Math.max(0, base.x0 - 2), xb = Math.min(S - 1, base.x1 + 2);
    const ya = Math.max(0, base.y0 - 2), yb = Math.min(S - 1, base.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, t = v[i];
        if (t >= 0) { out[i] = t > THR[row + (x & 7)] ? WHITE : BLACK; continue; }
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
      }
    }
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const c = p[4] ? WHITE : BLACK, rim = p[4] ? BLACK : WHITE;
        const R = r + 1, n = Math.ceil(R);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -n; dx <= n; dx++) {
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d <= r - 0.5) mark(X + dx, Y + dy, c);
            else if (d <= R) mark(X + dx, Y + dy, p[4] || out[(Y + dy) * S + X + dx] ? rim : 0);
          }
        }
      } else {
        const w = (i) => Math.max(0, Math.round((r - i) * 0.34));
        for (let i = -r; i <= r; i++) {
          const h = w(Math.abs(i)) + 1;
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
        for (let i = 1 - r; i < r; i++) {
          const h = w(Math.abs(i));
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, WHITE); mark(X + j, Y + i, WHITE); }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  const verts = [];
  for (let i = 0; i < 16; i++) verts.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
  function project(v, th) {
    const x = v[0] * Math.cos(th) - v[3] * Math.sin(th);
    const w = v[0] * Math.sin(th) + v[3] * Math.cos(th);
    const k4 = 2.3 / (3.3 - w);
    const X = x * k4, Y = v[1] * k4, Z = v[2] * k4;
    const ya = 0.42, xa = 0.34;
    const X2 = X * Math.cos(ya) + Z * Math.sin(ya);
    let Z2 = -X * Math.sin(ya) + Z * Math.cos(ya);
    const Y2 = Y * Math.cos(xa) - Z2 * Math.sin(xa);
    Z2 = Y * Math.sin(xa) + Z2 * Math.cos(xa);
    const k3 = 5 / (5 - Z2);
    return [X2 * k3, Y2 * k3, w, Z2];
  }
  let reach = 0;
  for (let k = 0; k < N; k++) {
    for (const v of verts) {
      const p = project(v, k / N * Math.PI / 2);
      reach = Math.max(reach, Math.abs(p[0]), Math.abs(p[1]));
    }
  }
  const scale = 27 / reach;
  function scene(f) {
    const th = f / N * Math.PI / 2;
    const P = verts.map((v) => {
      const p = project(v, th);
      return [34 + p[0] * scale, 34 + p[1] * scale, p[2], p[3]];
    });
    const edges = [];
    for (let i = 0; i < 16; i++) {
      for (let b = 1; b < 16; b <<= 1) {
        if (!(i & b)) edges.push([i, i | b, (P[i][3] + P[i | b][3]) / 2]);
      }
    }
    edges.sort((a, b) => a[2] - b[2]);
    edges.forEach((e) => {
      const a = P[e[0]], b = P[e[1]];
      const w = (a[2] + b[2]) / 2;
      const tone = w > 0.5 ? 1 : w < -0.5 ? 0.3 : 0.65;
      const r = w > 0.5 ? 0.9 : w < -0.5 ? 0.65 : 0.75;
      ln(a[0], a[1], b[0], b[1], 0, r * 2 * K + 3.4);
      cap(a[0], a[1], b[0], b[1], r, r, tone);
      const flow = mod(f + e[0] * 3, 24) / 24;
      const x = lerp(a[0], b[0], flow), y = lerp(a[1], b[1], flow);
      el(x, y, 1.3, 1.3, 0);
      el(x, y, 0.6, 0.6, 1);
    });
    P.slice().sort((a, b) => a[3] - b[3]).forEach((p) => {
      const front = p[2] > 0;
      el(p[0], p[1], 3, 3, 0);
      ball(p[0], p[1], 2.2, 2.2, front ? 0.55 : 0.1, front ? 1 : 0.65);
      el(p[0] - 0.7, p[1] - 0.7, 0.65, 0.65, 1);
    });
    const s = f % 24;
    if (s < 12) {
      const q = P[f < 24 ? 3 : 12];
      spark(q[0], q[1], s > 3 && s < 9 ? 4.2 : 2.4);
    }
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return tesseract_mono;
},
function(){
const turnout_gear_mono = (() => {
  // 消防の防火衣　12fps・48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  let K = 2.3, OX = 78 - 34 * 2.3, OY = 78 - 34 * 2.3;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }

  const mk = () => ({ v: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0, M = [1, 0, 0, 1, 0, 0];
  const post = [];

  // every drawing call ends up here: design coords -> device pixels
  function area(x0, y0, x1, y1, fn) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    let lx0 = 1e9, ly0 = 1e9, lx1 = -1e9, ly1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0;
      const X = OX + K * (a * x + c * y + e), Y = OY + K * (b * x + d * y + f);
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X; if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
    const xa = Math.max(1, Math.floor(lx0)), xb = Math.min(S - 2, Math.ceil(lx1));
    const ya = Math.max(1, Math.floor(ly0)), yb = Math.min(S - 2, Math.ceil(ly1));
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const buf = cur.v;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OY) / K - f;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OX) / K - e;
        const x = ia * dx + ic * dy, y = ib * dx + id * dy;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const v = fn(x, y, X, Y);
        if (v === null || v === undefined) continue;
        buf[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < cur.x0) cur.x0 = X; if (X > cur.x1) cur.x1 = X;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  const val = (v, x, y, X, Y) => typeof v === "function" ? v(x, y, X, Y) : v;
  function el(cx, cy, rx, ry, v) {
    if (!M[1] && !M[2] && M[0] === 1 && M[3] === 1) {
      const e = M[4], f = M[5], fnc = typeof v === "function", buf = cur.v;
      const Cy = OY + K * (cy + f), Cx = OX + K * (cx + e), Ry = ry * K, Rx = rx * K;
      const ya = Math.max(1, Math.ceil(Cy - Ry - 0.5)), yb = Math.min(S - 2, Math.floor(Cy + Ry - 0.5));
      for (let Y = ya; Y <= yb; Y++) {
        const ny = (Y + 0.5 - Cy) / Ry, h = Rx * Math.sqrt(Math.max(0, 1 - ny * ny));
        const xa = Math.max(1, Math.ceil(Cx - h - 0.5)), xb = Math.min(S - 2, Math.floor(Cx + h - 0.5));
        if (xb < xa) continue;
        const y = (Y + 0.5 - OY) / K - f;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) { t = v((X + 0.5 - OX) / K - e, y, X, Y); if (t === null) continue; }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
      return;
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? null : val(v, x, y, X, Y);
    });
  }
  // lit ellipsoid: lo = shadow tone, hi = light tone
  function ball(cx, cy, rx, ry, lo, hi) {
    el(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lerp(lo, hi, clamp((l + 0.35) / 1.25, 0, 1));
    });
  }
  // scanline polygon fill in device space (fast path for flat and shaded parts)
  function po(p, v) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    const n = p.length, px = new Array(n), py = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) {
      px[i] = OX + K * (a * p[i][0] + c * p[i][1] + e);
      py[i] = OY + K * (b * p[i][0] + d * p[i][1] + f);
      if (py[i] < top) top = py[i]; if (py[i] > bot) bot = py[i];
    }
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const fnc = typeof v === "function", buf = cur.v, xs = [];
    const ya = Math.max(1, Math.ceil(top - 0.5)), yb = Math.min(S - 2, Math.floor(bot - 0.5));
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((py[i] > yc) !== (py[j] > yc)) {
          const x = (px[j] - px[i]) * (yc - py[i]) / (py[j] - py[i]) + px[i];
          let k = xs.length;
          while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
          xs[k] = x;
        }
      }
      const dy = (yc - OY) / K - f;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[k + 1] - 0.5) - 1);
        if (xb < xa) continue;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) {
            const dx = (X + 0.5 - OX) / K - e;
            t = v(ia * dx + ic * dy, ib * dx + id * dy, X, Y);
            if (t === null) continue;
          }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  function box(x, y, w, h, v) { po([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], v); }
  // capsule; a function tone receives (x, y, t along, signed side -1..1 toward the light)
  function cap(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof v === "function" ? v(x, y, t, (ex * ux + ey * uy) / (r || 1)) : v;
    });
  }
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    cap(x0, y0, x1, y1, r0, r1, (x, y, t, s) => lerp(lo, hi, clamp(0.5 + 0.7 * s, 0, 1)));
  }
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (a) => lerp(lo, hi, clamp(Math.cos(((a - x) / w - 0.32) * 2.6), 0, 1)));
  }
  // stroke with a width given in device pixels
  function ln(x0, y0, x1, y1, v, th) { const r = (th || 2) / 2 / K; cap(x0, y0, x1, y1, r, r, v); }
  function path(p, v, th) { for (let k = 1; k < p.length; k++) ln(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], v, th); }
  function ring(cx, cy, rx, ry, th, v) {
    el(cx, cy, rx, ry, (x, y, X, Y) => {
      const mx = (x - cx) / Math.max(0.3, rx - th), my = (y - cy) / Math.max(0.3, ry - th);
      return mx * mx + my * my >= 1 ? val(v, x, y, X, Y) : null;
    });
  }
  function star(cx, cy, r, ri, n, rot, v) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = rot + k * Math.PI / n, q = k % 2 ? ri : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    po(p, v);
  }

  // a separate part: own thick outline over what is below, optional rotate / shift
  function layer(fn, o) {
    o = o || {};
    const under = cur, m = M;
    const top = pool[depth] || (pool[depth] = mk());
    depth++;
    const an = o.a || 0, ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
    const tx = o.tx || 0, ty = o.ty || 0;
    if (an || tx || ty) {
      const co = Math.cos(an), si = Math.sin(an);
      const e = ox + tx - co * ox + si * oy, f = oy + ty - si * ox - co * oy;
      M = [m[0] * co + m[2] * si, m[1] * co + m[3] * si, -m[0] * si + m[2] * co, -m[1] * si + m[3] * co,
        m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    }
    cur = top;
    fn();
    cur = under; M = m; depth--;
    if (top.x1 < 0) return;
    const th = o.line === undefined ? 2 : o.line, tv = o.oc || 0;
    const s = top.v, u = under.v;
    const put = (j, v) => {
      u[j] = v;
      const X = j % S, Y = (j / S) | 0;
      if (X < under.x0) under.x0 = X; if (X > under.x1) under.x1 = X;
      if (Y < under.y0) under.y0 = Y; if (Y > under.y1) under.y1 = Y;
    };
    if (th) {
      const off = th > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (s[i] < 0 || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (s[j] < 0 && u[j] >= 0) u[j] = tv; }
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { put(i, s[i]); s[i] = -1; }
      }
    }
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }

  // particles laid over the finished picture (design coords, radius in device pixels)
  function dot(x, y, r, c) { post.push([0, Math.round(OX + x * K), Math.round(OY + y * K), r || 2, c === undefined ? 1 : c]); }
  function spark(x, y, r) { post.push([1, Math.round(OX + x * K), Math.round(OY + y * K), Math.max(2, Math.round(r * K)), 1]); }
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }

  function begin() { base.v.fill(-1); base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1; post.length = 0; }
  function end() {
    const v = base.v;
    out.fill(0);
    const xa = Math.max(0, base.x0 - 2), xb = Math.min(S - 1, base.x1 + 2);
    const ya = Math.max(0, base.y0 - 2), yb = Math.min(S - 1, base.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, t = v[i];
        if (t >= 0) { out[i] = t > THR[row + (x & 7)] ? WHITE : BLACK; continue; }
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
      }
    }
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const c = p[4] ? WHITE : BLACK, rim = p[4] ? BLACK : WHITE;
        const R = r + 1, n = Math.ceil(R);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -n; dx <= n; dx++) {
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d <= r - 0.5) mark(X + dx, Y + dy, c);
            else if (d <= R) mark(X + dx, Y + dy, p[4] || out[(Y + dy) * S + X + dx] ? rim : 0);
          }
        }
      } else {
        const w = (i) => Math.max(0, Math.round((r - i) * 0.34));
        for (let i = -r; i <= r; i++) {
          const h = w(Math.abs(i)) + 1;
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
        for (let i = 1 - r; i < r; i++) {
          const h = w(Math.abs(i));
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, WHITE); mark(X + j, Y + i, WHITE); }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  function scene(f) {
    const heat = 66 - mod(f * 2, 96);
    // navy cloth with a band of heat glow sweeping up
    const cloth = (x0, x1) => (x, y) => {
      const u = (x - x0) / (x1 - x0);
      let v = u < 0.18 ? 0.24 : u < 0.42 ? 0.34 : u < 0.75 ? 0.18 : 0.07;
      const d = y + Math.abs(x - 34) * 0.4 - heat;
      if (d >= 0 && d < 9) v += d < 2 || d > 6 ? 0.2 : 0.42;
      return v;
    };
    const glint = 8 + mod(f * 3, 144);
    const stripe = (x, y, w, h) => {
      box(x, y - 0.6, w, h + 1.2, 0);
      box(x, y, w, h, (qx, qy) => {
        const g = qx + qy - glint;
        if (g >= 0 && g < 6) return 1;
        const v = (qy - y) / h;
        return v < 0.3 ? 0.62 : v < 0.7 ? 1 : 0.62;
      });
    };
    layer(() => {
      po([[23, 35], [45, 35], [47, 58], [37, 58], [34, 43], [31, 58], [21, 58]], cloth(21, 47));
      stripe(21.4, 50.6, 10, 4.2);
      stripe(36.6, 50.6, 10, 4.2);
      ln(34, 36, 34, 43, 0, 1.8);
      path([[25, 43], [28, 46], [29, 45]], 0.8, 1.2);
    });
    for (const x of [20, 36]) {
      layer(() => { box(x, 57, 13, 4.4, 0.05); ln(x + 1.5, 58, x + 8, 58, 0.9, 1.4); ln(x, 60, x + 13, 60, 0.5, 1.2); });
    }
    for (const s of [-1, 1]) {
      const m = (x) => 34 + s * (x - 34);
      layer(() => {
        po([[m(24), 11], [m(17), 15], [m(9), 36], [m(18), 39], [m(24), 25]], cloth(s < 0 ? 9 : 44, s < 0 ? 24 : 59));
        po([[m(12.4), 28.4], [m(21.4), 31.6], [m(19.4), 36.6], [m(10), 33.2]], 0);
        po([[m(12), 29.2], [m(21), 32.4], [m(19.6), 35.8], [m(10.6), 32.6]], 1);
        ln(m(11.6), 31, m(20.4), 34.2, 0.55, 1.6);
        path([[m(21), 16], [m(17), 22], [m(18), 25]], 0.7, 1.2);
      });
      layer(() => {
        ball(m(13), 43, 5.2, 6.2, 0.02, 0.55);
        ball(m(17.4), 41.4, 2.2, 3.2, 0.1, 0.6);
        box(m(13.5) - 4.6, 37.6, 9.2, 3.2, 0.82);
        ln(m(11), 44, m(10.4), 47.6, 0, 1.4); ln(m(13.6), 45, m(13.4), 48.6, 0, 1.4);
      });
    }
    layer(() => {
      po([[23, 10], [29, 8], [39, 8], [45, 10], [47, 39], [21, 39]], cloth(21, 47));
      stripe(22, 23.8, 24.2, 4.2);
      stripe(21.2, 34, 25.6, 4);
      box(32.4, 12, 3, 27, 0);
      ln(32.4, 12, 32.4, 39, 0.8, 1.2);
      for (let y = 14; y < 34; y += 5) { box(31.4, y - 0.4, 5.2, 2.6, 0); box(32, y, 4, 1.6, 0.92); }
      for (const x of [24, 37.6]) { box(x, 29.4, 7, 3.6, 0.1); ln(x, 29.6, x + 7, 29.6, 0.9, 1.4); }
      box(24.4, 14.6, 5.8, 7.6, 0); box(25.2, 15.4, 4.2, 6, 0.3); ln(26.6, 12.4, 26.6, 15, 0.9, 1.8);
      el(27.3, 17.4, 1.2, 1.2, f % 12 < 6 ? 1 : 0.5);
    });
    layer(() => {
      po([[26, 7], [34, 12], [42, 7], [40, 4.6], [34, 8], [28, 4.6]], (x) => x < 34 ? 0.55 : 0.35);
      box(29, 4.6, 10, 2.2, 0.05);
    });
    // embers rising
    for (let k = 0; k < 8; k++) {
      const p = mod(f + k * 6, 24) / 24;
      const x = (k % 2 ? 59 : 8) + Math.sin(p * TAU + k) * 2 + (k % 4 < 2 ? 0 : (k % 2 ? -4 : 4));
      const y = 61 - p * 44 - (k % 3) * 2;
      if (Math.abs(x - 34) > 17 && (y > 50 || y < 18)) dot(x, y, p < 0.5 ? 2 : 1.3);
    }
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return turnout_gear_mono;
},
function(){
const rehab_bars_mono = (() => {
  // 歩行訓練の平行棒　12fps・48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  let K = 2.3, OX = 78 - 34 * 2.3, OY = 78 - 34 * 2.3;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }

  const mk = () => ({ v: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0, M = [1, 0, 0, 1, 0, 0];
  const post = [];

  // every drawing call ends up here: design coords -> device pixels
  function area(x0, y0, x1, y1, fn) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    let lx0 = 1e9, ly0 = 1e9, lx1 = -1e9, ly1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0;
      const X = OX + K * (a * x + c * y + e), Y = OY + K * (b * x + d * y + f);
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X; if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
    const xa = Math.max(1, Math.floor(lx0)), xb = Math.min(S - 2, Math.ceil(lx1));
    const ya = Math.max(1, Math.floor(ly0)), yb = Math.min(S - 2, Math.ceil(ly1));
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const buf = cur.v;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OY) / K - f;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OX) / K - e;
        const x = ia * dx + ic * dy, y = ib * dx + id * dy;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const v = fn(x, y, X, Y);
        if (v === null || v === undefined) continue;
        buf[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < cur.x0) cur.x0 = X; if (X > cur.x1) cur.x1 = X;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  const val = (v, x, y, X, Y) => typeof v === "function" ? v(x, y, X, Y) : v;
  function el(cx, cy, rx, ry, v) {
    if (!M[1] && !M[2] && M[0] === 1 && M[3] === 1) {
      const e = M[4], f = M[5], fnc = typeof v === "function", buf = cur.v;
      const Cy = OY + K * (cy + f), Cx = OX + K * (cx + e), Ry = ry * K, Rx = rx * K;
      const ya = Math.max(1, Math.ceil(Cy - Ry - 0.5)), yb = Math.min(S - 2, Math.floor(Cy + Ry - 0.5));
      for (let Y = ya; Y <= yb; Y++) {
        const ny = (Y + 0.5 - Cy) / Ry, h = Rx * Math.sqrt(Math.max(0, 1 - ny * ny));
        const xa = Math.max(1, Math.ceil(Cx - h - 0.5)), xb = Math.min(S - 2, Math.floor(Cx + h - 0.5));
        if (xb < xa) continue;
        const y = (Y + 0.5 - OY) / K - f;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) { t = v((X + 0.5 - OX) / K - e, y, X, Y); if (t === null) continue; }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
      return;
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? null : val(v, x, y, X, Y);
    });
  }
  // lit ellipsoid: lo = shadow tone, hi = light tone
  function ball(cx, cy, rx, ry, lo, hi) {
    el(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lerp(lo, hi, clamp((l + 0.35) / 1.25, 0, 1));
    });
  }
  // scanline polygon fill in device space (fast path for flat and shaded parts)
  function po(p, v) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    const n = p.length, px = new Array(n), py = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) {
      px[i] = OX + K * (a * p[i][0] + c * p[i][1] + e);
      py[i] = OY + K * (b * p[i][0] + d * p[i][1] + f);
      if (py[i] < top) top = py[i]; if (py[i] > bot) bot = py[i];
    }
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const fnc = typeof v === "function", buf = cur.v, xs = [];
    const ya = Math.max(1, Math.ceil(top - 0.5)), yb = Math.min(S - 2, Math.floor(bot - 0.5));
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((py[i] > yc) !== (py[j] > yc)) {
          const x = (px[j] - px[i]) * (yc - py[i]) / (py[j] - py[i]) + px[i];
          let k = xs.length;
          while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
          xs[k] = x;
        }
      }
      const dy = (yc - OY) / K - f;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[k + 1] - 0.5) - 1);
        if (xb < xa) continue;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) {
            const dx = (X + 0.5 - OX) / K - e;
            t = v(ia * dx + ic * dy, ib * dx + id * dy, X, Y);
            if (t === null) continue;
          }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  function box(x, y, w, h, v) { po([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], v); }
  // capsule; a function tone receives (x, y, t along, signed side -1..1 toward the light)
  function cap(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof v === "function" ? v(x, y, t, (ex * ux + ey * uy) / (r || 1)) : v;
    });
  }
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    cap(x0, y0, x1, y1, r0, r1, (x, y, t, s) => lerp(lo, hi, clamp(0.5 + 0.7 * s, 0, 1)));
  }
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (a) => lerp(lo, hi, clamp(Math.cos(((a - x) / w - 0.32) * 2.6), 0, 1)));
  }
  // stroke with a width given in device pixels
  function ln(x0, y0, x1, y1, v, th) { const r = (th || 2) / 2 / K; cap(x0, y0, x1, y1, r, r, v); }
  function path(p, v, th) { for (let k = 1; k < p.length; k++) ln(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], v, th); }
  function ring(cx, cy, rx, ry, th, v) {
    el(cx, cy, rx, ry, (x, y, X, Y) => {
      const mx = (x - cx) / Math.max(0.3, rx - th), my = (y - cy) / Math.max(0.3, ry - th);
      return mx * mx + my * my >= 1 ? val(v, x, y, X, Y) : null;
    });
  }
  function star(cx, cy, r, ri, n, rot, v) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = rot + k * Math.PI / n, q = k % 2 ? ri : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    po(p, v);
  }

  // a separate part: own thick outline over what is below, optional rotate / shift
  function layer(fn, o) {
    o = o || {};
    const under = cur, m = M;
    const top = pool[depth] || (pool[depth] = mk());
    depth++;
    const an = o.a || 0, ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
    const tx = o.tx || 0, ty = o.ty || 0;
    if (an || tx || ty) {
      const co = Math.cos(an), si = Math.sin(an);
      const e = ox + tx - co * ox + si * oy, f = oy + ty - si * ox - co * oy;
      M = [m[0] * co + m[2] * si, m[1] * co + m[3] * si, -m[0] * si + m[2] * co, -m[1] * si + m[3] * co,
        m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    }
    cur = top;
    fn();
    cur = under; M = m; depth--;
    if (top.x1 < 0) return;
    const th = o.line === undefined ? 2 : o.line, tv = o.oc || 0;
    const s = top.v, u = under.v;
    const put = (j, v) => {
      u[j] = v;
      const X = j % S, Y = (j / S) | 0;
      if (X < under.x0) under.x0 = X; if (X > under.x1) under.x1 = X;
      if (Y < under.y0) under.y0 = Y; if (Y > under.y1) under.y1 = Y;
    };
    if (th) {
      const off = th > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (s[i] < 0 || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (s[j] < 0 && u[j] >= 0) u[j] = tv; }
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { put(i, s[i]); s[i] = -1; }
      }
    }
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }

  // particles laid over the finished picture (design coords, radius in device pixels)
  function dot(x, y, r, c) { post.push([0, Math.round(OX + x * K), Math.round(OY + y * K), r || 2, c === undefined ? 1 : c]); }
  function spark(x, y, r) { post.push([1, Math.round(OX + x * K), Math.round(OY + y * K), Math.max(2, Math.round(r * K)), 1]); }
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }

  function begin() { base.v.fill(-1); base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1; post.length = 0; }
  function end() {
    const v = base.v;
    out.fill(0);
    const xa = Math.max(0, base.x0 - 2), xb = Math.min(S - 1, base.x1 + 2);
    const ya = Math.max(0, base.y0 - 2), yb = Math.min(S - 1, base.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, t = v[i];
        if (t >= 0) { out[i] = t > THR[row + (x & 7)] ? WHITE : BLACK; continue; }
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
      }
    }
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const c = p[4] ? WHITE : BLACK, rim = p[4] ? BLACK : WHITE;
        const R = r + 1, n = Math.ceil(R);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -n; dx <= n; dx++) {
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d <= r - 0.5) mark(X + dx, Y + dy, c);
            else if (d <= R) mark(X + dx, Y + dy, p[4] || out[(Y + dy) * S + X + dx] ? rim : 0);
          }
        }
      } else {
        const w = (i) => Math.max(0, Math.round((r - i) * 0.34));
        for (let i = -r; i <= r; i++) {
          const h = w(Math.abs(i)) + 1;
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
        for (let i = 1 - r; i < r; i++) {
          const h = w(Math.abs(i));
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, WHITE); mark(X + j, Y + i, WHITE); }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  view(2.24, 34, 34);
  function scene(f) {
    po([[5, 49], [46, 33], [63, 42], [22, 61]], (x, y) => mod(Math.floor((x * 0.5 - y) / 7), 2) ? 0.42 : 0.58);
    po([[5, 49], [22, 58], [22, 62.4], [5, 53.4]], 0.24);
    po([[22, 58], [63, 39], [63, 43.4], [22, 62.4]], 0.08);
    path([[5, 49], [46, 33], [63, 42]], 0, 2);
    ln(5.6, 49.4, 45.6, 33.8, 1, 1.4);
    ln(5, 49, 22, 58, 0, 2); ln(22, 58, 63, 39.2, 0, 2);
    const post3 = (x, top, bottom) => layer(() => cyl(x - 1.5, top, 3.4, bottom - top, 0.1, 1));
    const wood = (x0, y0, x1, y1, r) => layer(() => {
      cap(x0, y0, x1, y1, r, r, (x, y, t, s) => {
        const grain = mod(t * 30 + Math.sin(t * 17) * 2 + s * 1.5, 5) < 0.8 && s < 0.4;
        return grain ? 0.2 : s > 0.45 ? 0.96 : s > -0.3 ? 0.68 : 0.34;
      });
    });
    post3(10, 30, 50); post3(44, 17, 37);
    wood(7, 31, 49, 15, 2.5);
    // footprints light one after another
    const step = Math.floor(f / 7);
    for (let k = 0; k < 5; k++) {
      const x = 16 + k * 8.6 + (k % 2 ? -1 : 1), y = 52 - k * 3.7 + (k % 2 ? -2 : 2);
      const on = k === step, done = k < step && step < 6;
      layer(() => {
        el(x, y, 4, 2.7, on ? 1 : done ? 0.85 : 0.05);
        el(x + 4.8, y - 2, 1.6, 1.4, on ? 1 : done ? 0.85 : 0.05);
        if (done) el(x - 0.4, y - 0.3, 2.1, 1.2, 0.6);
      }, { oc: on || done ? 0 : 1 });
      if (on && f % 7 < 5) {
        const r = 3 + f % 7;
        for (let a = 0; a < TAU; a += 0.62) dot(x + Math.cos(a) * (r + 2.4), y + Math.sin(a) * r * 0.62, 1.3);
      }
    }
    post3(22, 40, 60); post3(58, 25, 43);
    wood(19, 41, 61, 23, 2.7);
    for (const [x, y] of [[19, 41], [61, 23], [7, 31], [49, 15]]) layer(() => { ball(x, y, 2.9, 2.9, 0.35, 1); ring(x, y, 1.6, 1.6, 0.55, 0.2); });
    if (f >= 33) {
      const s = f - 33;
      const r = s < 4 ? 3 + s : s < 11 ? 8 - (s % 2) : Math.max(2, 8 - (s - 10) * 1.5);
      layer(() => {
        star(54, 13, r, r * 0.45, 5, -Math.PI / 2, (x, y) => x + y < 67 ? 1 : 0.6);
      }, { line: 2 });
      spark(44, 8, s % 4 < 2 ? 2.4 : 1.4);
      spark(61, 20, s % 4 < 2 ? 1.4 : 2.4);
    } else {
      const q = f % 16;
      if (q < 8) spark(54, 13, q > 2 && q < 6 ? 2.6 : 1.4);
    }
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return rehab_bars_mono;
},
function(){
const laundry_folder_mono = (() => {
  // 衣類たたみロボット　12fps・48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  let K = 2.3, OX = 78 - 34 * 2.3, OY = 78 - 34 * 2.3;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }

  const mk = () => ({ v: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0, M = [1, 0, 0, 1, 0, 0];
  const post = [];

  // every drawing call ends up here: design coords -> device pixels
  function area(x0, y0, x1, y1, fn) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    let lx0 = 1e9, ly0 = 1e9, lx1 = -1e9, ly1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0;
      const X = OX + K * (a * x + c * y + e), Y = OY + K * (b * x + d * y + f);
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X; if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
    const xa = Math.max(1, Math.floor(lx0)), xb = Math.min(S - 2, Math.ceil(lx1));
    const ya = Math.max(1, Math.floor(ly0)), yb = Math.min(S - 2, Math.ceil(ly1));
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const buf = cur.v;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OY) / K - f;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OX) / K - e;
        const x = ia * dx + ic * dy, y = ib * dx + id * dy;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const v = fn(x, y, X, Y);
        if (v === null || v === undefined) continue;
        buf[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < cur.x0) cur.x0 = X; if (X > cur.x1) cur.x1 = X;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  const val = (v, x, y, X, Y) => typeof v === "function" ? v(x, y, X, Y) : v;
  function el(cx, cy, rx, ry, v) {
    if (!M[1] && !M[2] && M[0] === 1 && M[3] === 1) {
      const e = M[4], f = M[5], fnc = typeof v === "function", buf = cur.v;
      const Cy = OY + K * (cy + f), Cx = OX + K * (cx + e), Ry = ry * K, Rx = rx * K;
      const ya = Math.max(1, Math.ceil(Cy - Ry - 0.5)), yb = Math.min(S - 2, Math.floor(Cy + Ry - 0.5));
      for (let Y = ya; Y <= yb; Y++) {
        const ny = (Y + 0.5 - Cy) / Ry, h = Rx * Math.sqrt(Math.max(0, 1 - ny * ny));
        const xa = Math.max(1, Math.ceil(Cx - h - 0.5)), xb = Math.min(S - 2, Math.floor(Cx + h - 0.5));
        if (xb < xa) continue;
        const y = (Y + 0.5 - OY) / K - f;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) { t = v((X + 0.5 - OX) / K - e, y, X, Y); if (t === null) continue; }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
      return;
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? null : val(v, x, y, X, Y);
    });
  }
  // lit ellipsoid: lo = shadow tone, hi = light tone
  function ball(cx, cy, rx, ry, lo, hi) {
    el(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lerp(lo, hi, clamp((l + 0.35) / 1.25, 0, 1));
    });
  }
  // scanline polygon fill in device space (fast path for flat and shaded parts)
  function po(p, v) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    const n = p.length, px = new Array(n), py = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) {
      px[i] = OX + K * (a * p[i][0] + c * p[i][1] + e);
      py[i] = OY + K * (b * p[i][0] + d * p[i][1] + f);
      if (py[i] < top) top = py[i]; if (py[i] > bot) bot = py[i];
    }
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const fnc = typeof v === "function", buf = cur.v, xs = [];
    const ya = Math.max(1, Math.ceil(top - 0.5)), yb = Math.min(S - 2, Math.floor(bot - 0.5));
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((py[i] > yc) !== (py[j] > yc)) {
          const x = (px[j] - px[i]) * (yc - py[i]) / (py[j] - py[i]) + px[i];
          let k = xs.length;
          while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
          xs[k] = x;
        }
      }
      const dy = (yc - OY) / K - f;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[k + 1] - 0.5) - 1);
        if (xb < xa) continue;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) {
            const dx = (X + 0.5 - OX) / K - e;
            t = v(ia * dx + ic * dy, ib * dx + id * dy, X, Y);
            if (t === null) continue;
          }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  function box(x, y, w, h, v) { po([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], v); }
  // capsule; a function tone receives (x, y, t along, signed side -1..1 toward the light)
  function cap(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof v === "function" ? v(x, y, t, (ex * ux + ey * uy) / (r || 1)) : v;
    });
  }
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    cap(x0, y0, x1, y1, r0, r1, (x, y, t, s) => lerp(lo, hi, clamp(0.5 + 0.7 * s, 0, 1)));
  }
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (a) => lerp(lo, hi, clamp(Math.cos(((a - x) / w - 0.32) * 2.6), 0, 1)));
  }
  // stroke with a width given in device pixels
  function ln(x0, y0, x1, y1, v, th) { const r = (th || 2) / 2 / K; cap(x0, y0, x1, y1, r, r, v); }
  function path(p, v, th) { for (let k = 1; k < p.length; k++) ln(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], v, th); }
  function ring(cx, cy, rx, ry, th, v) {
    el(cx, cy, rx, ry, (x, y, X, Y) => {
      const mx = (x - cx) / Math.max(0.3, rx - th), my = (y - cy) / Math.max(0.3, ry - th);
      return mx * mx + my * my >= 1 ? val(v, x, y, X, Y) : null;
    });
  }
  function star(cx, cy, r, ri, n, rot, v) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = rot + k * Math.PI / n, q = k % 2 ? ri : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    po(p, v);
  }

  // a separate part: own thick outline over what is below, optional rotate / shift
  function layer(fn, o) {
    o = o || {};
    const under = cur, m = M;
    const top = pool[depth] || (pool[depth] = mk());
    depth++;
    const an = o.a || 0, ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
    const tx = o.tx || 0, ty = o.ty || 0;
    if (an || tx || ty) {
      const co = Math.cos(an), si = Math.sin(an);
      const e = ox + tx - co * ox + si * oy, f = oy + ty - si * ox - co * oy;
      M = [m[0] * co + m[2] * si, m[1] * co + m[3] * si, -m[0] * si + m[2] * co, -m[1] * si + m[3] * co,
        m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    }
    cur = top;
    fn();
    cur = under; M = m; depth--;
    if (top.x1 < 0) return;
    const th = o.line === undefined ? 2 : o.line, tv = o.oc || 0;
    const s = top.v, u = under.v;
    const put = (j, v) => {
      u[j] = v;
      const X = j % S, Y = (j / S) | 0;
      if (X < under.x0) under.x0 = X; if (X > under.x1) under.x1 = X;
      if (Y < under.y0) under.y0 = Y; if (Y > under.y1) under.y1 = Y;
    };
    if (th) {
      const off = th > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (s[i] < 0 || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (s[j] < 0 && u[j] >= 0) u[j] = tv; }
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { put(i, s[i]); s[i] = -1; }
      }
    }
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }

  // particles laid over the finished picture (design coords, radius in device pixels)
  function dot(x, y, r, c) { post.push([0, Math.round(OX + x * K), Math.round(OY + y * K), r || 2, c === undefined ? 1 : c]); }
  function spark(x, y, r) { post.push([1, Math.round(OX + x * K), Math.round(OY + y * K), Math.max(2, Math.round(r * K)), 1]); }
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }

  function begin() { base.v.fill(-1); base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1; post.length = 0; }
  function end() {
    const v = base.v;
    out.fill(0);
    const xa = Math.max(0, base.x0 - 2), xb = Math.min(S - 1, base.x1 + 2);
    const ya = Math.max(0, base.y0 - 2), yb = Math.min(S - 1, base.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, t = v[i];
        if (t >= 0) { out[i] = t > THR[row + (x & 7)] ? WHITE : BLACK; continue; }
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
      }
    }
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const c = p[4] ? WHITE : BLACK, rim = p[4] ? BLACK : WHITE;
        const R = r + 1, n = Math.ceil(R);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -n; dx <= n; dx++) {
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d <= r - 0.5) mark(X + dx, Y + dy, c);
            else if (d <= R) mark(X + dx, Y + dy, p[4] || out[(Y + dy) * S + X + dx] ? rim : 0);
          }
        }
      } else {
        const w = (i) => Math.max(0, Math.round((r - i) * 0.34));
        for (let i = -r; i <= r; i++) {
          const h = w(Math.abs(i)) + 1;
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
        for (let i = 1 - r; i < r; i++) {
          const h = w(Math.abs(i));
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, WHITE); mark(X + j, Y + i, WHITE); }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  function scene(f) {
    // machine body
    layer(() => {
      box(8, 45, 52, 16, (x, y) => x < 12 ? 1 : x > 55 ? 0.5 : y > 58 ? 0.5 : y < 48 ? 0.75 : 0.92);
      box(13.4, 51.4, 28.2, 4.2, 0.45); box(14, 52, 27, 3, 0);
      for (const [x, on] of [[48, f % 8 < 4], [54, false]]) { el(x, 53, 2.9, 2.9, 0); ball(x, 53, 2.1, 2.1, on ? 0.7 : 0.1, on ? 1 : 0.55); }
    });
    // folding table
    layer(() => {
      po([[13, 12], [55, 12], [61, 45], [7, 45]], 0.5);
      po([[15, 14], [53, 14], [58, 43], [10, 43]], (x, y) => y < 17 ? 0.82 : 0.95);
      ln(27, 14, 25, 43, 0.25, 1.6); ln(41, 14, 43, 43, 0.25, 1.6); ln(25, 33, 43, 33, 0.25, 1.6);
    });
    const red = (x) => x < 30 ? 0.46 : x < 39 ? 0.3 : 0.17;
    const left = ease(span(f, 7, 13)), right = ease(span(f, 15, 21)), bottom = ease(span(f, 23, 29));
    const slide = ease(span(f, 33, 40)), fresh = ease(span(f, 42, 47));
    const flap = (hx, dir, p, back) => {
      if (p <= 0 || (p >= 1 && back >= 1)) return;
      const q = p < 1 ? p : 1 - back;
      const c = Math.cos(q * Math.PI), lift = Math.sin(q * Math.PI) * 7;
      const w = 15 * c * dir;
      layer(() => po([[hx, 15], [hx + w, 15 - lift], [hx + w * 1.15, 33 - lift], [hx, 33]], c > 0 ? 0.78 : 0.58));
    };
    const collar = () => po([[31, 16], [34, 19.6], [37, 16], [36, 14.8], [34, 17], [32, 14.8]], 1);
    const buttons = (y0) => { for (const y of [23, 27, 31]) el(34, y + y0, 0.9, 0.9, 1); };
    const shirtCore = () => { po([[27, 17], [31, 16], [34, 19], [37, 16], [41, 17], [42, 34], [26, 34]], red); collar(); buttons(0); };
    const lowerPart = () => { po([[26, 33], [42, 33], [42, 42], [26, 42]], red); el(34, 36, 0.9, 0.9, 1); };
    flap(27, -1, left, span(f, 13, 16));
    flap(41, 1, right, span(f, 21, 24));
    if (f < 30) {
      layer(() => {
        shirtCore();
        if (bottom <= 0) lowerPart();
        const sleeve = (hx, dir, p) => {
          const c = Math.cos(p * Math.PI), lift = Math.sin(p * Math.PI) * 7;
          po([[hx, 17], [hx + 13 * c * dir, 21 - lift], [hx + 11 * c * dir, 28 - lift], [hx, 26]], p > 0.5 ? 0.17 : dir < 0 ? 0.46 : 0.3);
          ln(hx + 11 * c * dir, 21.4 - lift, hx + 9.4 * c * dir, 27.2 - lift, 1, 1.4);
        };
        sleeve(27, -1, left);
        sleeve(41, 1, right);
      });
      if (bottom > 0) {
        const c = Math.cos(bottom * Math.PI), lift = Math.sin(bottom * Math.PI) * 6;
        layer(() => po([[26, 33], [42, 33], [42, 33 + 10 * c - lift], [26, 33 + 10 * c - lift]], c > 0 ? 0.3 : 0.18));
      }
    } else if (f < 42) {
      const y = slide * 18;
      layer(() => {
        po([[26, 18], [42, 18], [43, 34], [25, 34]], red);
        ln(26, 31.6, 41, 31.6, 0.9, 1.4);
        po([[30, 18], [34, 23.4], [38, 18], [36, 16.8], [34, 20], [32, 16.8]], 1);
        buttons(0);
      }, { ty: y });
      if (f >= 33 && f < 40) { spark(21, 30 + y, 2.4); spark(48, 24 + y, 3.4); }
    } else {
      layer(() => {
        po([[27, 17], [14, 21], [16, 28], [27, 26]], 0.46);
        po([[41, 17], [54, 21], [52, 28], [41, 26]], 0.17);
        shirtCore();
        lowerPart();
        ln(27, 18, 27, 26, 0.9, 1.2); ln(41, 18, 41, 26, 0.9, 1.2);
      }, { ty: (fresh - 1) * 9 });
    }
    for (const [x, v] of [[5, 0.75], [58, 0.45]]) layer(() => { box(x, 40, 5, 9, v); box(x, 40, 5, 2, 0.95); el(x + 2.5, 45, 1.2, 1.2, 0); });
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return laundry_folder_mono;
},
function(){
const embosser_mono = (() => {
  // 浮き出し印のエンボッサー　12fps・48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  let K = 2.3, OX = 78 - 34 * 2.3, OY = 78 - 34 * 2.3;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }

  const mk = () => ({ v: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0, M = [1, 0, 0, 1, 0, 0];
  const post = [];

  // every drawing call ends up here: design coords -> device pixels
  function area(x0, y0, x1, y1, fn) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    let lx0 = 1e9, ly0 = 1e9, lx1 = -1e9, ly1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0;
      const X = OX + K * (a * x + c * y + e), Y = OY + K * (b * x + d * y + f);
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X; if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
    const xa = Math.max(1, Math.floor(lx0)), xb = Math.min(S - 2, Math.ceil(lx1));
    const ya = Math.max(1, Math.floor(ly0)), yb = Math.min(S - 2, Math.ceil(ly1));
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const buf = cur.v;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OY) / K - f;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OX) / K - e;
        const x = ia * dx + ic * dy, y = ib * dx + id * dy;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const v = fn(x, y, X, Y);
        if (v === null || v === undefined) continue;
        buf[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < cur.x0) cur.x0 = X; if (X > cur.x1) cur.x1 = X;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  const val = (v, x, y, X, Y) => typeof v === "function" ? v(x, y, X, Y) : v;
  function el(cx, cy, rx, ry, v) {
    if (!M[1] && !M[2] && M[0] === 1 && M[3] === 1) {
      const e = M[4], f = M[5], fnc = typeof v === "function", buf = cur.v;
      const Cy = OY + K * (cy + f), Cx = OX + K * (cx + e), Ry = ry * K, Rx = rx * K;
      const ya = Math.max(1, Math.ceil(Cy - Ry - 0.5)), yb = Math.min(S - 2, Math.floor(Cy + Ry - 0.5));
      for (let Y = ya; Y <= yb; Y++) {
        const ny = (Y + 0.5 - Cy) / Ry, h = Rx * Math.sqrt(Math.max(0, 1 - ny * ny));
        const xa = Math.max(1, Math.ceil(Cx - h - 0.5)), xb = Math.min(S - 2, Math.floor(Cx + h - 0.5));
        if (xb < xa) continue;
        const y = (Y + 0.5 - OY) / K - f;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) { t = v((X + 0.5 - OX) / K - e, y, X, Y); if (t === null) continue; }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
      return;
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? null : val(v, x, y, X, Y);
    });
  }
  // lit ellipsoid: lo = shadow tone, hi = light tone
  function ball(cx, cy, rx, ry, lo, hi) {
    el(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lerp(lo, hi, clamp((l + 0.35) / 1.25, 0, 1));
    });
  }
  // scanline polygon fill in device space (fast path for flat and shaded parts)
  function po(p, v) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    const n = p.length, px = new Array(n), py = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) {
      px[i] = OX + K * (a * p[i][0] + c * p[i][1] + e);
      py[i] = OY + K * (b * p[i][0] + d * p[i][1] + f);
      if (py[i] < top) top = py[i]; if (py[i] > bot) bot = py[i];
    }
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const fnc = typeof v === "function", buf = cur.v, xs = [];
    const ya = Math.max(1, Math.ceil(top - 0.5)), yb = Math.min(S - 2, Math.floor(bot - 0.5));
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((py[i] > yc) !== (py[j] > yc)) {
          const x = (px[j] - px[i]) * (yc - py[i]) / (py[j] - py[i]) + px[i];
          let k = xs.length;
          while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
          xs[k] = x;
        }
      }
      const dy = (yc - OY) / K - f;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[k + 1] - 0.5) - 1);
        if (xb < xa) continue;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) {
            const dx = (X + 0.5 - OX) / K - e;
            t = v(ia * dx + ic * dy, ib * dx + id * dy, X, Y);
            if (t === null) continue;
          }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  function box(x, y, w, h, v) { po([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], v); }
  // capsule; a function tone receives (x, y, t along, signed side -1..1 toward the light)
  function cap(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof v === "function" ? v(x, y, t, (ex * ux + ey * uy) / (r || 1)) : v;
    });
  }
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    cap(x0, y0, x1, y1, r0, r1, (x, y, t, s) => lerp(lo, hi, clamp(0.5 + 0.7 * s, 0, 1)));
  }
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (a) => lerp(lo, hi, clamp(Math.cos(((a - x) / w - 0.32) * 2.6), 0, 1)));
  }
  // stroke with a width given in device pixels
  function ln(x0, y0, x1, y1, v, th) { const r = (th || 2) / 2 / K; cap(x0, y0, x1, y1, r, r, v); }
  function path(p, v, th) { for (let k = 1; k < p.length; k++) ln(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], v, th); }
  function ring(cx, cy, rx, ry, th, v) {
    el(cx, cy, rx, ry, (x, y, X, Y) => {
      const mx = (x - cx) / Math.max(0.3, rx - th), my = (y - cy) / Math.max(0.3, ry - th);
      return mx * mx + my * my >= 1 ? val(v, x, y, X, Y) : null;
    });
  }
  function star(cx, cy, r, ri, n, rot, v) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = rot + k * Math.PI / n, q = k % 2 ? ri : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    po(p, v);
  }

  // a separate part: own thick outline over what is below, optional rotate / shift
  function layer(fn, o) {
    o = o || {};
    const under = cur, m = M;
    const top = pool[depth] || (pool[depth] = mk());
    depth++;
    const an = o.a || 0, ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
    const tx = o.tx || 0, ty = o.ty || 0;
    if (an || tx || ty) {
      const co = Math.cos(an), si = Math.sin(an);
      const e = ox + tx - co * ox + si * oy, f = oy + ty - si * ox - co * oy;
      M = [m[0] * co + m[2] * si, m[1] * co + m[3] * si, -m[0] * si + m[2] * co, -m[1] * si + m[3] * co,
        m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    }
    cur = top;
    fn();
    cur = under; M = m; depth--;
    if (top.x1 < 0) return;
    const th = o.line === undefined ? 2 : o.line, tv = o.oc || 0;
    const s = top.v, u = under.v;
    const put = (j, v) => {
      u[j] = v;
      const X = j % S, Y = (j / S) | 0;
      if (X < under.x0) under.x0 = X; if (X > under.x1) under.x1 = X;
      if (Y < under.y0) under.y0 = Y; if (Y > under.y1) under.y1 = Y;
    };
    if (th) {
      const off = th > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (s[i] < 0 || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (s[j] < 0 && u[j] >= 0) u[j] = tv; }
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { put(i, s[i]); s[i] = -1; }
      }
    }
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }

  // particles laid over the finished picture (design coords, radius in device pixels)
  function dot(x, y, r, c) { post.push([0, Math.round(OX + x * K), Math.round(OY + y * K), r || 2, c === undefined ? 1 : c]); }
  function spark(x, y, r) { post.push([1, Math.round(OX + x * K), Math.round(OY + y * K), Math.max(2, Math.round(r * K)), 1]); }
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }

  function begin() { base.v.fill(-1); base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1; post.length = 0; }
  function end() {
    const v = base.v;
    out.fill(0);
    const xa = Math.max(0, base.x0 - 2), xb = Math.min(S - 1, base.x1 + 2);
    const ya = Math.max(0, base.y0 - 2), yb = Math.min(S - 1, base.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, t = v[i];
        if (t >= 0) { out[i] = t > THR[row + (x & 7)] ? WHITE : BLACK; continue; }
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
      }
    }
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const c = p[4] ? WHITE : BLACK, rim = p[4] ? BLACK : WHITE;
        const R = r + 1, n = Math.ceil(R);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -n; dx <= n; dx++) {
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d <= r - 0.5) mark(X + dx, Y + dy, c);
            else if (d <= R) mark(X + dx, Y + dy, p[4] || out[(Y + dy) * S + X + dx] ? rim : 0);
          }
        }
      } else {
        const w = (i) => Math.max(0, Math.round((r - i) * 0.34));
        for (let i = -r; i <= r; i++) {
          const h = w(Math.abs(i)) + 1;
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
        for (let i = 1 - r; i < r; i++) {
          const h = w(Math.abs(i));
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, WHITE); mark(X + j, Y + i, WHITE); }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  function scene(f) {
    const lift = -17 * (ease(span(f, 14, 21)) - ease(span(f, 36, 42)));
    const sq = ease(span(f, 3, 8)) - ease(span(f, 11, 15));
    const sq2 = ease(span(f, 43, 45)) - ease(span(f, 46, 48));
    const squeeze = Math.max(sq, sq2);
    // sheet of paper
    layer(() => {
      po([[5, 36], [43, 31], [49, 57], [11, 61]], (x, y) => y - x * 0.13 > 55.6 ? 0.6 : x + y > 86 ? 0.85 : 0.98);
    });
    const fx = 25, fy = 47;
    const raise = f < 14 ? 2 : ease(span(f, 16, 24)) * 2;
    const r = Math.round(raise);
    const petals = (dx, dy, rx, ry, v) => {
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6;
        el(fx + dx + Math.cos(a) * 5.6, fy + dy + Math.sin(a) * 3.9, rx, ry, v);
      }
    };
    ring(fx, fy, 12.6, 9, 0.8, r ? 0.3 : 0.6);
    petals(r, r, 3.6, 2.8, r ? 0.05 : 0.6);
    petals(0, 0, 3.6, 2.8, r ? 0 : 0.6);
    petals(0, 0, 2.7, 2, r ? 0.98 : 0.92);
    el(fx, fy, 3.4, 2.7, r ? 0 : 0.5);
    ball(fx, fy, 2.4, 1.8, 0.45, 0.95);
    if (f >= 23 && f < 33) spark(fx - 11, fy - 7, f % 4 < 2 ? 3.4 : 2.2);
    if (f >= 26 && f < 35) spark(fx + 12, fy + 4, f % 4 < 2 ? 2.2 : 3.4);
    if (lift < -6) el(39, 52, 6, 2.4, 0.62);
    const y = lift, sqz = squeeze * 6, dy = squeeze * 2;
    layer(() => {
      rod(47, 43 + y, 60, 46 + y, 3.3, 2.9, 0.02, 0.5);
      ball(60, 46 + y, 3.6, 3.3, 0.02, 0.55);
      ln(49, 42 + y, 58, 44 + y, 0.95, 1.4);
    });
    layer(() => rod(32, 39 + y, 47, 38 + y, 4, 5, 0.05, 0.6));
    layer(() => {
      ball(fx, fy + y - 1, 11.2, 5.6, 0.02, 0.45);
      box(fx - 10, fy - 7 + y + dy, 20.6, 6.4, (x) => x < 19 ? 0.34 : x < 26 ? 0.62 : 0.12);
      el(fx, fy - 7 + y + dy, 11, 5.6, 0);
      ball(fx, fy - 7 + y + dy, 10, 4.8, 0.2, 0.85);
      ball(fx, fy - 7 + y + dy, 6, 3, 0.45, 1);
      ln(fx - 7, fy - 9.6 + y + dy, fx - 4, fy - 10.8 + y + dy, 1, 2);
    });
    layer(() => {
      rod(34, 37 + y + dy, 48, 34 + y, 3.5, 3.5, 0.15, 0.95);
      rod(48, 34 + y, 60, 24 + y + sqz * 2, 3.3, 3.3, 0.02, 0.45);
      ball(59, 24 + y + sqz * 2, 4.2, 4, 0.02, 0.6);
      ln(50, 31 + y + sqz * 0.4, 57, 25 + y + sqz * 1.7, 0.95, 1.4);
    });
    layer(() => { ball(48, 37 + y, 3.6, 3.6, 0.4, 1); el(48, 37 + y, 1.1, 1.1, 0); });
    if (squeeze > 0.8) {
      for (const [a, b, ux, uy] of [[11, 37, -1, -1], [9, 46, -1, 0], [30, 27, 0, -1]]) {
        ln(a, b, a + ux * 3, b + uy * 3, 0, 2.2);
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return embosser_mono;
},
function(){
const tower_viewer_mono = (() => {
  // 展望台の硬貨式双眼鏡　12fps・48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  let K = 2.3, OX = 78 - 34 * 2.3, OY = 78 - 34 * 2.3;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }

  const mk = () => ({ v: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0, M = [1, 0, 0, 1, 0, 0];
  const post = [];

  // every drawing call ends up here: design coords -> device pixels
  function area(x0, y0, x1, y1, fn) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    let lx0 = 1e9, ly0 = 1e9, lx1 = -1e9, ly1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0;
      const X = OX + K * (a * x + c * y + e), Y = OY + K * (b * x + d * y + f);
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X; if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
    const xa = Math.max(1, Math.floor(lx0)), xb = Math.min(S - 2, Math.ceil(lx1));
    const ya = Math.max(1, Math.floor(ly0)), yb = Math.min(S - 2, Math.ceil(ly1));
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const buf = cur.v;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OY) / K - f;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OX) / K - e;
        const x = ia * dx + ic * dy, y = ib * dx + id * dy;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const v = fn(x, y, X, Y);
        if (v === null || v === undefined) continue;
        buf[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < cur.x0) cur.x0 = X; if (X > cur.x1) cur.x1 = X;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  const val = (v, x, y, X, Y) => typeof v === "function" ? v(x, y, X, Y) : v;
  function el(cx, cy, rx, ry, v) {
    if (!M[1] && !M[2] && M[0] === 1 && M[3] === 1) {
      const e = M[4], f = M[5], fnc = typeof v === "function", buf = cur.v;
      const Cy = OY + K * (cy + f), Cx = OX + K * (cx + e), Ry = ry * K, Rx = rx * K;
      const ya = Math.max(1, Math.ceil(Cy - Ry - 0.5)), yb = Math.min(S - 2, Math.floor(Cy + Ry - 0.5));
      for (let Y = ya; Y <= yb; Y++) {
        const ny = (Y + 0.5 - Cy) / Ry, h = Rx * Math.sqrt(Math.max(0, 1 - ny * ny));
        const xa = Math.max(1, Math.ceil(Cx - h - 0.5)), xb = Math.min(S - 2, Math.floor(Cx + h - 0.5));
        if (xb < xa) continue;
        const y = (Y + 0.5 - OY) / K - f;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) { t = v((X + 0.5 - OX) / K - e, y, X, Y); if (t === null) continue; }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
      return;
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? null : val(v, x, y, X, Y);
    });
  }
  // lit ellipsoid: lo = shadow tone, hi = light tone
  function ball(cx, cy, rx, ry, lo, hi) {
    el(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lerp(lo, hi, clamp((l + 0.35) / 1.25, 0, 1));
    });
  }
  // scanline polygon fill in device space (fast path for flat and shaded parts)
  function po(p, v) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    const n = p.length, px = new Array(n), py = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) {
      px[i] = OX + K * (a * p[i][0] + c * p[i][1] + e);
      py[i] = OY + K * (b * p[i][0] + d * p[i][1] + f);
      if (py[i] < top) top = py[i]; if (py[i] > bot) bot = py[i];
    }
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const fnc = typeof v === "function", buf = cur.v, xs = [];
    const ya = Math.max(1, Math.ceil(top - 0.5)), yb = Math.min(S - 2, Math.floor(bot - 0.5));
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((py[i] > yc) !== (py[j] > yc)) {
          const x = (px[j] - px[i]) * (yc - py[i]) / (py[j] - py[i]) + px[i];
          let k = xs.length;
          while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
          xs[k] = x;
        }
      }
      const dy = (yc - OY) / K - f;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[k + 1] - 0.5) - 1);
        if (xb < xa) continue;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) {
            const dx = (X + 0.5 - OX) / K - e;
            t = v(ia * dx + ic * dy, ib * dx + id * dy, X, Y);
            if (t === null) continue;
          }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  function box(x, y, w, h, v) { po([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], v); }
  // capsule; a function tone receives (x, y, t along, signed side -1..1 toward the light)
  function cap(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof v === "function" ? v(x, y, t, (ex * ux + ey * uy) / (r || 1)) : v;
    });
  }
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    cap(x0, y0, x1, y1, r0, r1, (x, y, t, s) => lerp(lo, hi, clamp(0.5 + 0.7 * s, 0, 1)));
  }
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (a) => lerp(lo, hi, clamp(Math.cos(((a - x) / w - 0.32) * 2.6), 0, 1)));
  }
  // stroke with a width given in device pixels
  function ln(x0, y0, x1, y1, v, th) { const r = (th || 2) / 2 / K; cap(x0, y0, x1, y1, r, r, v); }
  function path(p, v, th) { for (let k = 1; k < p.length; k++) ln(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], v, th); }
  function ring(cx, cy, rx, ry, th, v) {
    el(cx, cy, rx, ry, (x, y, X, Y) => {
      const mx = (x - cx) / Math.max(0.3, rx - th), my = (y - cy) / Math.max(0.3, ry - th);
      return mx * mx + my * my >= 1 ? val(v, x, y, X, Y) : null;
    });
  }
  function star(cx, cy, r, ri, n, rot, v) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = rot + k * Math.PI / n, q = k % 2 ? ri : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    po(p, v);
  }

  // a separate part: own thick outline over what is below, optional rotate / shift
  function layer(fn, o) {
    o = o || {};
    const under = cur, m = M;
    const top = pool[depth] || (pool[depth] = mk());
    depth++;
    const an = o.a || 0, ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
    const tx = o.tx || 0, ty = o.ty || 0;
    if (an || tx || ty) {
      const co = Math.cos(an), si = Math.sin(an);
      const e = ox + tx - co * ox + si * oy, f = oy + ty - si * ox - co * oy;
      M = [m[0] * co + m[2] * si, m[1] * co + m[3] * si, -m[0] * si + m[2] * co, -m[1] * si + m[3] * co,
        m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    }
    cur = top;
    fn();
    cur = under; M = m; depth--;
    if (top.x1 < 0) return;
    const th = o.line === undefined ? 2 : o.line, tv = o.oc || 0;
    const s = top.v, u = under.v;
    const put = (j, v) => {
      u[j] = v;
      const X = j % S, Y = (j / S) | 0;
      if (X < under.x0) under.x0 = X; if (X > under.x1) under.x1 = X;
      if (Y < under.y0) under.y0 = Y; if (Y > under.y1) under.y1 = Y;
    };
    if (th) {
      const off = th > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (s[i] < 0 || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (s[j] < 0 && u[j] >= 0) u[j] = tv; }
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { put(i, s[i]); s[i] = -1; }
      }
    }
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }

  // particles laid over the finished picture (design coords, radius in device pixels)
  function dot(x, y, r, c) { post.push([0, Math.round(OX + x * K), Math.round(OY + y * K), r || 2, c === undefined ? 1 : c]); }
  function spark(x, y, r) { post.push([1, Math.round(OX + x * K), Math.round(OY + y * K), Math.max(2, Math.round(r * K)), 1]); }
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }

  function begin() { base.v.fill(-1); base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1; post.length = 0; }
  function end() {
    const v = base.v;
    out.fill(0);
    const xa = Math.max(0, base.x0 - 2), xb = Math.min(S - 1, base.x1 + 2);
    const ya = Math.max(0, base.y0 - 2), yb = Math.min(S - 1, base.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, t = v[i];
        if (t >= 0) { out[i] = t > THR[row + (x & 7)] ? WHITE : BLACK; continue; }
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
      }
    }
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const c = p[4] ? WHITE : BLACK, rim = p[4] ? BLACK : WHITE;
        const R = r + 1, n = Math.ceil(R);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -n; dx <= n; dx++) {
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d <= r - 0.5) mark(X + dx, Y + dy, c);
            else if (d <= R) mark(X + dx, Y + dy, p[4] || out[(Y + dy) * S + X + dx] ? rim : 0);
          }
        }
      } else {
        const w = (i) => Math.max(0, Math.round((r - i) * 0.34));
        for (let i = -r; i <= r; i++) {
          const h = w(Math.abs(i)) + 1;
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
        for (let i = 1 - r; i < r; i++) {
          const h = w(Math.abs(i));
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, WHITE); mark(X + j, Y + i, WHITE); }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  function scene(f) {
    const sway = f < 12 ? 0 : Math.sin((f - 12) / 36 * TAU);
    const dx = sway * 4;
    layer(() => ball(32, 57, 17.4, 4.8, 0.15, 0.85));
    for (const bx of [20, 44]) el(bx, 57, 1.5, 1.2, 0);
    layer(() => cyl(27.6, 36, 9.4, 21, 0.1, 0.95));
    layer(() => { cyl(23.6, 40, 17.4, 12, 0.2, 0.98); box(23.6, 40, 17.4, 1.8, 1); ln(23.6, 42.4, 41, 42.4, 0, 1.4); });
    const clicked = f >= 10 && f < 16;
    layer(() => { box(33, 43, 5.4, 6.4, 0.92); box(35, 44, 1.4, 4.4, 0); });
    el(28, 45.6, 1.9, 1.9, 0); el(28, 45.6, 1.1, 1.1, clicked || f >= 16 ? 1 : 0.3);
    layer(() => ball(32 + dx * 0.5, 36, 8.2, 3.6, 0.1, 0.8));
    layer(() => {
      ball(32 + dx * 0.5, 22, 23, 15, 0.08, 0.7);
      ball(32 + dx * 0.5, 9.6, 8, 3.2, 0.2, 0.85);
      for (let k = -2; k <= 2; k++) el(32 + dx * 0.5 + k * 8, 34 - Math.abs(k) * 1.2, 0.8, 0.8, 1);
    });
    for (const side of [-1, 1]) {
      const lx = 32 + side * 10 + dx, rx = 8.6 - Math.max(0, side * sway) * 2.2;
      layer(() => {
        ball(lx, 23, rx, 9.1, 0.35, 1);
        el(lx, 23, rx - 2.1, 6.8, 0);
        const gx = lx + sway;
        ball(gx, 23, Math.max(2, rx - 3.6), 5, 0.0, 0.4);
        el(gx - 1.6, 20.8, 1.3, 1.6, 1);
        el(gx + 1.8, 26, 0.7, 0.8, 1);
      });
    }
    layer(() => { box(29 + dx, 11.6, 6, 4.6, 0.82); box(29 + dx, 11.6, 6, 1.4, 1); });
    layer(() => rod(9 + dx * 0.5, 27, 8 + dx * 0.5, 33.4, 2.5, 2.5, 0.02, 0.6));
    layer(() => rod(55 + dx * 0.5, 27, 56 + dx * 0.5, 33.4, 2.5, 2.5, 0.02, 0.6));
    if (f < 11) {
      const p = f / 10;
      const cx = lerp(56, 37, ease(p)), cy = lerp(38, 43, p) - Math.sin(p * Math.PI) * 4;
      const wide = [4, 3, 1.5, 3][f % 4] * (f > 8 ? 0.5 : 1);
      layer(() => { el(cx, cy, wide, 4, 0.95); el(cx, cy, wide * 0.6, 2.6, 0.55); box(cx - 0.5, cy - 1.6, 1, 3.2, 0); });
    }
    if (clicked) {
      const r = f - 9;
      for (const [ux, uy] of [[1, -1], [1, 1], [1, 0]]) dot(41 + ux * r, 45 + uy * r, 1.5);
      spark(36, 43, r < 4 ? 3.4 : 2.2);
    }
    if (f >= 16 && Math.abs(sway) > 0.5) {
      const s = sway > 0 ? -1 : 1;
      for (let k = 0; k < 3; k++) {
        const x = 32 + s * 26 + dx * 0.5, y = 13 + k * 5;
        layer(() => cap(x, y, x + s * 3.4, y - 0.4, 0.5, 0.9, 0));
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return tower_viewer_mono;
},
function(){
const leprechaun_mono = (() => {
  // 金壺を守るレプラコーン　12fps・48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  let K = 2.3, OX = 78 - 34 * 2.3, OY = 78 - 34 * 2.3;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }

  const mk = () => ({ v: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0, M = [1, 0, 0, 1, 0, 0];
  const post = [];

  // every drawing call ends up here: design coords -> device pixels
  function area(x0, y0, x1, y1, fn) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    let lx0 = 1e9, ly0 = 1e9, lx1 = -1e9, ly1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0;
      const X = OX + K * (a * x + c * y + e), Y = OY + K * (b * x + d * y + f);
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X; if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
    const xa = Math.max(1, Math.floor(lx0)), xb = Math.min(S - 2, Math.ceil(lx1));
    const ya = Math.max(1, Math.floor(ly0)), yb = Math.min(S - 2, Math.ceil(ly1));
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const buf = cur.v;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OY) / K - f;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OX) / K - e;
        const x = ia * dx + ic * dy, y = ib * dx + id * dy;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const v = fn(x, y, X, Y);
        if (v === null || v === undefined) continue;
        buf[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < cur.x0) cur.x0 = X; if (X > cur.x1) cur.x1 = X;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  const val = (v, x, y, X, Y) => typeof v === "function" ? v(x, y, X, Y) : v;
  function el(cx, cy, rx, ry, v) {
    if (!M[1] && !M[2] && M[0] === 1 && M[3] === 1) {
      const e = M[4], f = M[5], fnc = typeof v === "function", buf = cur.v;
      const Cy = OY + K * (cy + f), Cx = OX + K * (cx + e), Ry = ry * K, Rx = rx * K;
      const ya = Math.max(1, Math.ceil(Cy - Ry - 0.5)), yb = Math.min(S - 2, Math.floor(Cy + Ry - 0.5));
      for (let Y = ya; Y <= yb; Y++) {
        const ny = (Y + 0.5 - Cy) / Ry, h = Rx * Math.sqrt(Math.max(0, 1 - ny * ny));
        const xa = Math.max(1, Math.ceil(Cx - h - 0.5)), xb = Math.min(S - 2, Math.floor(Cx + h - 0.5));
        if (xb < xa) continue;
        const y = (Y + 0.5 - OY) / K - f;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) { t = v((X + 0.5 - OX) / K - e, y, X, Y); if (t === null) continue; }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
      return;
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? null : val(v, x, y, X, Y);
    });
  }
  // lit ellipsoid: lo = shadow tone, hi = light tone
  function ball(cx, cy, rx, ry, lo, hi) {
    el(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lerp(lo, hi, clamp((l + 0.35) / 1.25, 0, 1));
    });
  }
  // scanline polygon fill in device space (fast path for flat and shaded parts)
  function po(p, v) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    const n = p.length, px = new Array(n), py = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) {
      px[i] = OX + K * (a * p[i][0] + c * p[i][1] + e);
      py[i] = OY + K * (b * p[i][0] + d * p[i][1] + f);
      if (py[i] < top) top = py[i]; if (py[i] > bot) bot = py[i];
    }
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const fnc = typeof v === "function", buf = cur.v, xs = [];
    const ya = Math.max(1, Math.ceil(top - 0.5)), yb = Math.min(S - 2, Math.floor(bot - 0.5));
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((py[i] > yc) !== (py[j] > yc)) {
          const x = (px[j] - px[i]) * (yc - py[i]) / (py[j] - py[i]) + px[i];
          let k = xs.length;
          while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
          xs[k] = x;
        }
      }
      const dy = (yc - OY) / K - f;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[k + 1] - 0.5) - 1);
        if (xb < xa) continue;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) {
            const dx = (X + 0.5 - OX) / K - e;
            t = v(ia * dx + ic * dy, ib * dx + id * dy, X, Y);
            if (t === null) continue;
          }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  function box(x, y, w, h, v) { po([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], v); }
  // capsule; a function tone receives (x, y, t along, signed side -1..1 toward the light)
  function cap(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof v === "function" ? v(x, y, t, (ex * ux + ey * uy) / (r || 1)) : v;
    });
  }
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    cap(x0, y0, x1, y1, r0, r1, (x, y, t, s) => lerp(lo, hi, clamp(0.5 + 0.7 * s, 0, 1)));
  }
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (a) => lerp(lo, hi, clamp(Math.cos(((a - x) / w - 0.32) * 2.6), 0, 1)));
  }
  // stroke with a width given in device pixels
  function ln(x0, y0, x1, y1, v, th) { const r = (th || 2) / 2 / K; cap(x0, y0, x1, y1, r, r, v); }
  function path(p, v, th) { for (let k = 1; k < p.length; k++) ln(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], v, th); }
  function ring(cx, cy, rx, ry, th, v) {
    el(cx, cy, rx, ry, (x, y, X, Y) => {
      const mx = (x - cx) / Math.max(0.3, rx - th), my = (y - cy) / Math.max(0.3, ry - th);
      return mx * mx + my * my >= 1 ? val(v, x, y, X, Y) : null;
    });
  }
  function star(cx, cy, r, ri, n, rot, v) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = rot + k * Math.PI / n, q = k % 2 ? ri : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    po(p, v);
  }

  // a separate part: own thick outline over what is below, optional rotate / shift
  function layer(fn, o) {
    o = o || {};
    const under = cur, m = M;
    const top = pool[depth] || (pool[depth] = mk());
    depth++;
    const an = o.a || 0, ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
    const tx = o.tx || 0, ty = o.ty || 0;
    if (an || tx || ty) {
      const co = Math.cos(an), si = Math.sin(an);
      const e = ox + tx - co * ox + si * oy, f = oy + ty - si * ox - co * oy;
      M = [m[0] * co + m[2] * si, m[1] * co + m[3] * si, -m[0] * si + m[2] * co, -m[1] * si + m[3] * co,
        m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    }
    cur = top;
    fn();
    cur = under; M = m; depth--;
    if (top.x1 < 0) return;
    const th = o.line === undefined ? 2 : o.line, tv = o.oc || 0;
    const s = top.v, u = under.v;
    const put = (j, v) => {
      u[j] = v;
      const X = j % S, Y = (j / S) | 0;
      if (X < under.x0) under.x0 = X; if (X > under.x1) under.x1 = X;
      if (Y < under.y0) under.y0 = Y; if (Y > under.y1) under.y1 = Y;
    };
    if (th) {
      const off = th > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (s[i] < 0 || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (s[j] < 0 && u[j] >= 0) u[j] = tv; }
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { put(i, s[i]); s[i] = -1; }
      }
    }
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }

  // particles laid over the finished picture (design coords, radius in device pixels)
  function dot(x, y, r, c) { post.push([0, Math.round(OX + x * K), Math.round(OY + y * K), r || 2, c === undefined ? 1 : c]); }
  function spark(x, y, r) { post.push([1, Math.round(OX + x * K), Math.round(OY + y * K), Math.max(2, Math.round(r * K)), 1]); }
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }

  function begin() { base.v.fill(-1); base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1; post.length = 0; }
  function end() {
    const v = base.v;
    out.fill(0);
    const xa = Math.max(0, base.x0 - 2), xb = Math.min(S - 1, base.x1 + 2);
    const ya = Math.max(0, base.y0 - 2), yb = Math.min(S - 1, base.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, t = v[i];
        if (t >= 0) { out[i] = t > THR[row + (x & 7)] ? WHITE : BLACK; continue; }
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
      }
    }
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const c = p[4] ? WHITE : BLACK, rim = p[4] ? BLACK : WHITE;
        const R = r + 1, n = Math.ceil(R);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -n; dx <= n; dx++) {
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d <= r - 0.5) mark(X + dx, Y + dy, c);
            else if (d <= R) mark(X + dx, Y + dy, p[4] || out[(Y + dy) * S + X + dx] ? rim : 0);
          }
        }
      } else {
        const w = (i) => Math.max(0, Math.round((r - i) * 0.34));
        for (let i = -r; i <= r; i++) {
          const h = w(Math.abs(i)) + 1;
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
        for (let i = 1 - r; i < r; i++) {
          const h = w(Math.abs(i));
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, WHITE); mark(X + j, Y + i, WHITE); }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  function scene(f) {
    // rainbow grows out from behind
    const grow = f < 30 ? ease(span(f, 2, 29)) : 1;
    const fade = span(f, 41, 47);
    const tones = [0.08, 0.95, 0.3, 1, 0.55, 0.9, 0.18];
    if (grow > 0 && fade < 1) {
      area(30, 6, 64, 50, (x, y) => {
        const ex = x - 34, ey = y - 36;
        const d = Math.sqrt(ex * ex + ey * ey);
        if (d < 15 || d >= 28.6) return null;
        const a = Math.atan2(-ey, ex);
        const u = (1.75 - a) / 1.95;
        if (u < fade || u > grow || a < -0.25) return null;
        return tones[clamp(Math.floor((28.6 - d) / 1.95), 0, 6)];
      });
      if (grow < 1) {
        const a = 1.75 - grow * 1.95;
        spark(34 + Math.cos(a) * 22, 36 - Math.sin(a) * 22, 3.2);
      }
    }
    const bob = f % 12 < 6 ? 0 : 1;
    // pot of gold
    layer(() => {
      box(19, 58, 4.4, 4, 0.05); box(32, 58, 4.4, 4, 0.05);
      ball(27, 52, 19, 10, 0.02, 0.45);
      el(16.4, 50, 1.8, 3.6, 0.95);
    });
    layer(() => ball(27, 44, 19.4, 3.8, 0.1, 0.65));
    for (const [x, y] of [[12, 42], [17, 40], [23, 41], [31, 40], [38, 41], [43, 43], [14, 44], [35, 43]]) {
      layer(() => { el(x, y, 3.7, 2.6, 1); el(x + 0.4, y + 0.5, 2.3, 1.4, 0.65); el(x, y, 1.1, 0.7, 1); });
    }
    // body
    layer(() => {
      po([[21, 25 + bob], [35, 25 + bob], [38, 41], [18, 41]], (x) => x < 24 ? 0.66 : x < 31 ? 0.46 : 0.26);
      box(19, 36, 18, 3.2, 0); box(24.8, 35, 6.4, 5.2, 1); box(26.6, 36.6, 2.8, 2, 0);
    });
    layer(() => rod(22, 28 + bob, 15, 35, 3.1, 2.7, 0.25, 0.75));
    layer(() => rod(34, 28 + bob, 41, 33 + bob, 3.1, 2.7, 0.15, 0.6));
    layer(() => ball(14, 36, 2.8, 2.8, 0.6, 1));
    layer(() => ball(42, 34 + bob, 2.8, 2.8, 0.6, 1));
    // head with a thick beard
    layer(() => ball(28, 19 + bob, 9.2, 7.7, 0.65, 1));
    layer(() => {
      po([[18, 18 + bob], [22, 23 + bob], [28, 22 + bob], [34, 23 + bob], [38, 18 + bob], [37.4, 28 + bob], [32, 32.4 + bob], [28, 30 + bob], [24, 32.4 + bob], [18.6, 28 + bob]],
        (x, y) => mod(x + Math.sin(y * 0.8) * 1.2, 2.6) < 0.7 ? 0.04 : x < 27 ? 0.52 : x < 33 ? 0.36 : 0.22);
    });
    layer(() => { el(28.5, 25 + bob, 3.8, 1.6, 0); box(26, 24 + bob, 5, 1, 1); });
    layer(() => { ball(28, 21 + bob, 2.6, 2.2, 0.45, 0.95); });
    for (const ex of [23.6, 31.8]) {
      if (f % 24 === 20) ln(ex - 1.4, 17.8 + bob, ex + 1.4, 17.8 + bob, 0, 1.8);
      else { el(ex, 17.4 + bob, 1.3, 1.7, 0); el(ex - 0.4, 16.8 + bob, 0.5, 0.5, 1); }
      ln(ex - 2, 14.8 + bob, ex + 2, 14.2 + bob, 0.2, 2.2);
    }
    layer(() => {
      po([[21, 4 + bob], [36, 4 + bob], [35, 12 + bob], [22, 12 + bob]], (x) => x < 25 ? 0.66 : x < 31 ? 0.46 : 0.26);
      box(21.4, 8.4 + bob, 14.2, 3.2, 0); box(26, 7.6 + bob, 5.4, 4.8, 1); box(27.6, 9 + bob, 2.2, 2, 0);
    });
    layer(() => ball(28.5, 13 + bob, 13.2, 2.5, 0.2, 0.75));
    // legs dangle and shoes click together
    const k = f % 12;
    const gap = k < 3 ? 6 - k : k < 5 ? 0 : k < 8 ? (k - 4) * 2 : 7;
    layer(() => rod(23, 40, 25 - gap, 49, 3, 2.5, 0.2, 0.7));
    layer(() => rod(33, 40, 31 + gap, 49, 3, 2.5, 0.15, 0.6));
    for (const x of [23 - gap, 33 + gap]) {
      layer(() => { ball(x, 52.4, 4.9, 3.5, 0.0, 0.4); box(x - 1.7, 50, 3.4, 2.2, 1); el(x - 2.4, 52.4, 1, 0.6, 1); });
    }
    if (gap === 0) spark(28, 57, k === 3 ? 4 : 3);
    if (f % 16 < 6) spark(9, 34, f % 16 < 3 ? 2.2 : 3.2);
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return leprechaun_mono;
},
function(){
const sign_interpreter_mono = (() => {
  // 手話通訳士　12fps・48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  let K = 2.3, OX = 78 - 34 * 2.3, OY = 78 - 34 * 2.3;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }

  const mk = () => ({ v: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0, M = [1, 0, 0, 1, 0, 0];
  const post = [];

  // every drawing call ends up here: design coords -> device pixels
  function area(x0, y0, x1, y1, fn) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    let lx0 = 1e9, ly0 = 1e9, lx1 = -1e9, ly1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0;
      const X = OX + K * (a * x + c * y + e), Y = OY + K * (b * x + d * y + f);
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X; if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
    const xa = Math.max(1, Math.floor(lx0)), xb = Math.min(S - 2, Math.ceil(lx1));
    const ya = Math.max(1, Math.floor(ly0)), yb = Math.min(S - 2, Math.ceil(ly1));
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const buf = cur.v;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OY) / K - f;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OX) / K - e;
        const x = ia * dx + ic * dy, y = ib * dx + id * dy;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const v = fn(x, y, X, Y);
        if (v === null || v === undefined) continue;
        buf[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < cur.x0) cur.x0 = X; if (X > cur.x1) cur.x1 = X;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  const val = (v, x, y, X, Y) => typeof v === "function" ? v(x, y, X, Y) : v;
  function el(cx, cy, rx, ry, v) {
    if (!M[1] && !M[2] && M[0] === 1 && M[3] === 1) {
      const e = M[4], f = M[5], fnc = typeof v === "function", buf = cur.v;
      const Cy = OY + K * (cy + f), Cx = OX + K * (cx + e), Ry = ry * K, Rx = rx * K;
      const ya = Math.max(1, Math.ceil(Cy - Ry - 0.5)), yb = Math.min(S - 2, Math.floor(Cy + Ry - 0.5));
      for (let Y = ya; Y <= yb; Y++) {
        const ny = (Y + 0.5 - Cy) / Ry, h = Rx * Math.sqrt(Math.max(0, 1 - ny * ny));
        const xa = Math.max(1, Math.ceil(Cx - h - 0.5)), xb = Math.min(S - 2, Math.floor(Cx + h - 0.5));
        if (xb < xa) continue;
        const y = (Y + 0.5 - OY) / K - f;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) { t = v((X + 0.5 - OX) / K - e, y, X, Y); if (t === null) continue; }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
      return;
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? null : val(v, x, y, X, Y);
    });
  }
  // lit ellipsoid: lo = shadow tone, hi = light tone
  function ball(cx, cy, rx, ry, lo, hi) {
    el(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lerp(lo, hi, clamp((l + 0.35) / 1.25, 0, 1));
    });
  }
  // scanline polygon fill in device space (fast path for flat and shaded parts)
  function po(p, v) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    const n = p.length, px = new Array(n), py = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) {
      px[i] = OX + K * (a * p[i][0] + c * p[i][1] + e);
      py[i] = OY + K * (b * p[i][0] + d * p[i][1] + f);
      if (py[i] < top) top = py[i]; if (py[i] > bot) bot = py[i];
    }
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const fnc = typeof v === "function", buf = cur.v, xs = [];
    const ya = Math.max(1, Math.ceil(top - 0.5)), yb = Math.min(S - 2, Math.floor(bot - 0.5));
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((py[i] > yc) !== (py[j] > yc)) {
          const x = (px[j] - px[i]) * (yc - py[i]) / (py[j] - py[i]) + px[i];
          let k = xs.length;
          while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
          xs[k] = x;
        }
      }
      const dy = (yc - OY) / K - f;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[k + 1] - 0.5) - 1);
        if (xb < xa) continue;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) {
            const dx = (X + 0.5 - OX) / K - e;
            t = v(ia * dx + ic * dy, ib * dx + id * dy, X, Y);
            if (t === null) continue;
          }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  function box(x, y, w, h, v) { po([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], v); }
  // capsule; a function tone receives (x, y, t along, signed side -1..1 toward the light)
  function cap(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof v === "function" ? v(x, y, t, (ex * ux + ey * uy) / (r || 1)) : v;
    });
  }
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    cap(x0, y0, x1, y1, r0, r1, (x, y, t, s) => lerp(lo, hi, clamp(0.5 + 0.7 * s, 0, 1)));
  }
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (a) => lerp(lo, hi, clamp(Math.cos(((a - x) / w - 0.32) * 2.6), 0, 1)));
  }
  // stroke with a width given in device pixels
  function ln(x0, y0, x1, y1, v, th) { const r = (th || 2) / 2 / K; cap(x0, y0, x1, y1, r, r, v); }
  function path(p, v, th) { for (let k = 1; k < p.length; k++) ln(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], v, th); }
  function ring(cx, cy, rx, ry, th, v) {
    el(cx, cy, rx, ry, (x, y, X, Y) => {
      const mx = (x - cx) / Math.max(0.3, rx - th), my = (y - cy) / Math.max(0.3, ry - th);
      return mx * mx + my * my >= 1 ? val(v, x, y, X, Y) : null;
    });
  }
  function star(cx, cy, r, ri, n, rot, v) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = rot + k * Math.PI / n, q = k % 2 ? ri : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    po(p, v);
  }

  // a separate part: own thick outline over what is below, optional rotate / shift
  function layer(fn, o) {
    o = o || {};
    const under = cur, m = M;
    const top = pool[depth] || (pool[depth] = mk());
    depth++;
    const an = o.a || 0, ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
    const tx = o.tx || 0, ty = o.ty || 0;
    if (an || tx || ty) {
      const co = Math.cos(an), si = Math.sin(an);
      const e = ox + tx - co * ox + si * oy, f = oy + ty - si * ox - co * oy;
      M = [m[0] * co + m[2] * si, m[1] * co + m[3] * si, -m[0] * si + m[2] * co, -m[1] * si + m[3] * co,
        m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    }
    cur = top;
    fn();
    cur = under; M = m; depth--;
    if (top.x1 < 0) return;
    const th = o.line === undefined ? 2 : o.line, tv = o.oc || 0;
    const s = top.v, u = under.v;
    const put = (j, v) => {
      u[j] = v;
      const X = j % S, Y = (j / S) | 0;
      if (X < under.x0) under.x0 = X; if (X > under.x1) under.x1 = X;
      if (Y < under.y0) under.y0 = Y; if (Y > under.y1) under.y1 = Y;
    };
    if (th) {
      const off = th > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (s[i] < 0 || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (s[j] < 0 && u[j] >= 0) u[j] = tv; }
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { put(i, s[i]); s[i] = -1; }
      }
    }
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }

  // particles laid over the finished picture (design coords, radius in device pixels)
  function dot(x, y, r, c) { post.push([0, Math.round(OX + x * K), Math.round(OY + y * K), r || 2, c === undefined ? 1 : c]); }
  function spark(x, y, r) { post.push([1, Math.round(OX + x * K), Math.round(OY + y * K), Math.max(2, Math.round(r * K)), 1]); }
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }

  function begin() { base.v.fill(-1); base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1; post.length = 0; }
  function end() {
    const v = base.v;
    out.fill(0);
    const xa = Math.max(0, base.x0 - 2), xb = Math.min(S - 1, base.x1 + 2);
    const ya = Math.max(0, base.y0 - 2), yb = Math.min(S - 1, base.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, t = v[i];
        if (t >= 0) { out[i] = t > THR[row + (x & 7)] ? WHITE : BLACK; continue; }
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
      }
    }
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const c = p[4] ? WHITE : BLACK, rim = p[4] ? BLACK : WHITE;
        const R = r + 1, n = Math.ceil(R);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -n; dx <= n; dx++) {
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d <= r - 0.5) mark(X + dx, Y + dy, c);
            else if (d <= R) mark(X + dx, Y + dy, p[4] || out[(Y + dy) * S + X + dx] ? rim : 0);
          }
        }
      } else {
        const w = (i) => Math.max(0, Math.round((r - i) * 0.34));
        for (let i = -r; i <= r; i++) {
          const h = w(Math.abs(i)) + 1;
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
        for (let i = 1 - r; i < r; i++) {
          const h = w(Math.abs(i));
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, WHITE); mark(X + j, Y + i, WHITE); }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  function hands(f) {
    const a = f / N * TAU * 2;
    return [
      [21 + Math.sin(a) * 7, 43 + Math.cos(a) * 5 + Math.sin(a * 2) * 2],
      [47 + Math.sin(a + 2.2) * 7, 41 - Math.cos(a + 1.1) * 7]
    ];
  }
  function hand(x, y, dir, open) {
    layer(() => {
      for (let k = 0; k < 4; k++) {
        const a = -Math.PI / 2 + dir * ((k - 1.2) * (open ? 0.42 : 0.22));
        const len = open ? 8 : (k < 2 ? 8 : 4.4);
        const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len;
        ln(x, y, x1, y1, 0, 1.3 * K * 2 + 2);
        ln(x + Math.cos(a), y + Math.sin(a), x1, y1, 0.96, 1.3 * K * 2 - 1);
      }
      ball(x, y, 3.9, 3.9, 0.65, 1);
      rod(x + dir * 2, y + 1, x + dir * 6.4, y - 1.2, 1.5, 1.1, 0.7, 1);
    });
  }
  function scene(f) {
    const nod = 1.9 * Math.max(0, Math.sin(f / N * TAU * 3));
    const h = hands(f);
    layer(() => ball(34, 19 + nod, 13.2, 13.2, 0.02, 0.45));
    // black top
    layer(() => {
      po([[28, 29], [40, 29], [52, 36], [55, 61], [13, 61], [16, 36]], (x) => x < 20 ? 0.2 : x > 47 ? 0 : 0.07);
      po([[29, 29], [39, 29], [34, 36]], 0.8);
      path([[29, 29], [34, 36], [39, 29]], 1, 1.6);
      path([[20, 38], [18, 48], [19, 60]], 0.75, 1.3);
      path([[48, 38], [50, 48], [49, 60]], 0.45, 1.3);
    });
    layer(() => box(30.6, 27 + nod, 7, 4.6 - nod, 0.62));
    layer(() => {
      el(23.6, 20 + nod, 2, 2.7, 0.7); el(44.4, 20 + nod, 2, 2.7, 0.7);
    });
    layer(() => ball(34, 19 + nod, 10.2, 11.2, 0.68, 1));
    layer(() => {
      po([[23, 20 + nod], [22, 11 + nod], [28, 6 + nod], [39, 6 + nod], [45, 11 + nod], [45, 20 + nod], [43, 15 + nod], [40, 12 + nod], [33, 14 + nod], [28, 13 + nod], [25, 16 + nod]],
        (x, y) => y < 9.4 + nod && x > 27 && x < 35 ? 0.55 : x < 34 ? 0.22 : 0.08);
    });
    const up = f % 16 < 8 ? 1 : 0;
    const happy = f % 24 >= 16;
    for (const ex of [30, 38.6]) {
      ln(ex - 2.2, 16.4 + nod - up, ex + 2.2, 16 + nod - up, 0, 1.7);
      if (happy) path([[ex - 1.6, 20.4 + nod], [ex, 19 + nod], [ex + 1.6, 20.4 + nod]], 0, 1.7);
      else { el(ex, 19.4 + nod, 1.2, 1.7, 0); el(ex - 0.4, 18.8 + nod, 0.5, 0.5, 1); }
    }
    ln(34.4, 21.6 + nod, 34, 23.6 + nod, 0.3, 1.3);
    for (const ex of [27.6, 41]) for (let k = 0; k < 3; k++) el(ex + (k - 1), 23.4 + nod, 0.35, 0.35, 0.15);
    if (up) { el(34.3, 26.6 + nod, 3, 1.9, 0); ln(32.4, 25.8 + nod, 36.2, 25.8 + nod, 1, 1.3); }
    else path([[31.4, 25.6 + nod], [33, 26.6 + nod], [35.4, 26.6 + nod], [37, 25.6 + nod]], 0, 1.6);
    const elbows = [[13, 50], [55, 50]];
    const shoulders = [[20, 37], [48, 37]];
    for (let k = 0; k < 2; k++) {
      layer(() => {
        cap(shoulders[k][0], shoulders[k][1], elbows[k][0], elbows[k][1], 4.6, 4.1, (x, y, t, s) => s > 0.6 ? 0.55 : 0.08);
        cap(elbows[k][0], elbows[k][1], h[k][0], h[k][1] + 4, 4.1, 3.1, (x, y, t, s) => s > 0.6 ? 0.55 : 0.08);
      }, { oc: 1, line: 1 });
      layer(() => el(h[k][0], h[k][1] + 4, 3.2, 1.9, 1));
      hand(h[k][0], h[k][1], k ? -1 : 1, mod(f + k * 8, 24) < 14);
    }
    // trails left by the moving hands
    for (let k = 0; k < 2; k++) {
      for (let j = 3; j <= 11; j += 2) {
        const p = hands(f - j * 1.3)[k];
        dot(p[0] + (k ? 7.6 : -7.6), p[1] - 2, j < 5 ? 2.2 : j < 8 ? 1.7 : 1.1);
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return sign_interpreter_mono;
},
function(){
const egg_cup_mono = (() => {
  // 半熟卵のエッグスタンド　12fps・48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  let K = 2.3, OX = 78 - 34 * 2.3, OY = 78 - 34 * 2.3;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }

  const mk = () => ({ v: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0, M = [1, 0, 0, 1, 0, 0];
  const post = [];

  // every drawing call ends up here: design coords -> device pixels
  function area(x0, y0, x1, y1, fn) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    let lx0 = 1e9, ly0 = 1e9, lx1 = -1e9, ly1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0;
      const X = OX + K * (a * x + c * y + e), Y = OY + K * (b * x + d * y + f);
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X; if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
    const xa = Math.max(1, Math.floor(lx0)), xb = Math.min(S - 2, Math.ceil(lx1));
    const ya = Math.max(1, Math.floor(ly0)), yb = Math.min(S - 2, Math.ceil(ly1));
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const buf = cur.v;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OY) / K - f;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OX) / K - e;
        const x = ia * dx + ic * dy, y = ib * dx + id * dy;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const v = fn(x, y, X, Y);
        if (v === null || v === undefined) continue;
        buf[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < cur.x0) cur.x0 = X; if (X > cur.x1) cur.x1 = X;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  const val = (v, x, y, X, Y) => typeof v === "function" ? v(x, y, X, Y) : v;
  function el(cx, cy, rx, ry, v) {
    if (!M[1] && !M[2] && M[0] === 1 && M[3] === 1) {
      const e = M[4], f = M[5], fnc = typeof v === "function", buf = cur.v;
      const Cy = OY + K * (cy + f), Cx = OX + K * (cx + e), Ry = ry * K, Rx = rx * K;
      const ya = Math.max(1, Math.ceil(Cy - Ry - 0.5)), yb = Math.min(S - 2, Math.floor(Cy + Ry - 0.5));
      for (let Y = ya; Y <= yb; Y++) {
        const ny = (Y + 0.5 - Cy) / Ry, h = Rx * Math.sqrt(Math.max(0, 1 - ny * ny));
        const xa = Math.max(1, Math.ceil(Cx - h - 0.5)), xb = Math.min(S - 2, Math.floor(Cx + h - 0.5));
        if (xb < xa) continue;
        const y = (Y + 0.5 - OY) / K - f;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) { t = v((X + 0.5 - OX) / K - e, y, X, Y); if (t === null) continue; }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
      return;
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? null : val(v, x, y, X, Y);
    });
  }
  // lit ellipsoid: lo = shadow tone, hi = light tone
  function ball(cx, cy, rx, ry, lo, hi) {
    el(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lerp(lo, hi, clamp((l + 0.35) / 1.25, 0, 1));
    });
  }
  // scanline polygon fill in device space (fast path for flat and shaded parts)
  function po(p, v) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    const n = p.length, px = new Array(n), py = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) {
      px[i] = OX + K * (a * p[i][0] + c * p[i][1] + e);
      py[i] = OY + K * (b * p[i][0] + d * p[i][1] + f);
      if (py[i] < top) top = py[i]; if (py[i] > bot) bot = py[i];
    }
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const fnc = typeof v === "function", buf = cur.v, xs = [];
    const ya = Math.max(1, Math.ceil(top - 0.5)), yb = Math.min(S - 2, Math.floor(bot - 0.5));
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((py[i] > yc) !== (py[j] > yc)) {
          const x = (px[j] - px[i]) * (yc - py[i]) / (py[j] - py[i]) + px[i];
          let k = xs.length;
          while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
          xs[k] = x;
        }
      }
      const dy = (yc - OY) / K - f;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[k + 1] - 0.5) - 1);
        if (xb < xa) continue;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) {
            const dx = (X + 0.5 - OX) / K - e;
            t = v(ia * dx + ic * dy, ib * dx + id * dy, X, Y);
            if (t === null) continue;
          }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  function box(x, y, w, h, v) { po([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], v); }
  // capsule; a function tone receives (x, y, t along, signed side -1..1 toward the light)
  function cap(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof v === "function" ? v(x, y, t, (ex * ux + ey * uy) / (r || 1)) : v;
    });
  }
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    cap(x0, y0, x1, y1, r0, r1, (x, y, t, s) => lerp(lo, hi, clamp(0.5 + 0.7 * s, 0, 1)));
  }
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (a) => lerp(lo, hi, clamp(Math.cos(((a - x) / w - 0.32) * 2.6), 0, 1)));
  }
  // stroke with a width given in device pixels
  function ln(x0, y0, x1, y1, v, th) { const r = (th || 2) / 2 / K; cap(x0, y0, x1, y1, r, r, v); }
  function path(p, v, th) { for (let k = 1; k < p.length; k++) ln(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], v, th); }
  function ring(cx, cy, rx, ry, th, v) {
    el(cx, cy, rx, ry, (x, y, X, Y) => {
      const mx = (x - cx) / Math.max(0.3, rx - th), my = (y - cy) / Math.max(0.3, ry - th);
      return mx * mx + my * my >= 1 ? val(v, x, y, X, Y) : null;
    });
  }
  function star(cx, cy, r, ri, n, rot, v) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = rot + k * Math.PI / n, q = k % 2 ? ri : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    po(p, v);
  }

  // a separate part: own thick outline over what is below, optional rotate / shift
  function layer(fn, o) {
    o = o || {};
    const under = cur, m = M;
    const top = pool[depth] || (pool[depth] = mk());
    depth++;
    const an = o.a || 0, ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
    const tx = o.tx || 0, ty = o.ty || 0;
    if (an || tx || ty) {
      const co = Math.cos(an), si = Math.sin(an);
      const e = ox + tx - co * ox + si * oy, f = oy + ty - si * ox - co * oy;
      M = [m[0] * co + m[2] * si, m[1] * co + m[3] * si, -m[0] * si + m[2] * co, -m[1] * si + m[3] * co,
        m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    }
    cur = top;
    fn();
    cur = under; M = m; depth--;
    if (top.x1 < 0) return;
    const th = o.line === undefined ? 2 : o.line, tv = o.oc || 0;
    const s = top.v, u = under.v;
    const put = (j, v) => {
      u[j] = v;
      const X = j % S, Y = (j / S) | 0;
      if (X < under.x0) under.x0 = X; if (X > under.x1) under.x1 = X;
      if (Y < under.y0) under.y0 = Y; if (Y > under.y1) under.y1 = Y;
    };
    if (th) {
      const off = th > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (s[i] < 0 || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (s[j] < 0 && u[j] >= 0) u[j] = tv; }
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { put(i, s[i]); s[i] = -1; }
      }
    }
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }

  // particles laid over the finished picture (design coords, radius in device pixels)
  function dot(x, y, r, c) { post.push([0, Math.round(OX + x * K), Math.round(OY + y * K), r || 2, c === undefined ? 1 : c]); }
  function spark(x, y, r) { post.push([1, Math.round(OX + x * K), Math.round(OY + y * K), Math.max(2, Math.round(r * K)), 1]); }
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }

  function begin() { base.v.fill(-1); base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1; post.length = 0; }
  function end() {
    const v = base.v;
    out.fill(0);
    const xa = Math.max(0, base.x0 - 2), xb = Math.min(S - 1, base.x1 + 2);
    const ya = Math.max(0, base.y0 - 2), yb = Math.min(S - 1, base.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, t = v[i];
        if (t >= 0) { out[i] = t > THR[row + (x & 7)] ? WHITE : BLACK; continue; }
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
      }
    }
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const c = p[4] ? WHITE : BLACK, rim = p[4] ? BLACK : WHITE;
        const R = r + 1, n = Math.ceil(R);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -n; dx <= n; dx++) {
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d <= r - 0.5) mark(X + dx, Y + dy, c);
            else if (d <= R) mark(X + dx, Y + dy, p[4] || out[(Y + dy) * S + X + dx] ? rim : 0);
          }
        }
      } else {
        const w = (i) => Math.max(0, Math.round((r - i) * 0.34));
        for (let i = -r; i <= r; i++) {
          const h = w(Math.abs(i)) + 1;
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
        for (let i = 1 - r; i < r; i++) {
          const h = w(Math.abs(i));
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, WHITE); mark(X + j, Y + i, WHITE); }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  function scene(f) {
    const taps = [6, 13, 20];
    let hit = 0;
    for (const h of taps) if (f >= h) hit++;
    if (f >= 44) hit = 0;
    const off = ease(span(f, 24, 30)) - ease(span(f, 40, 46));
    const cx = 29, cy = 29;
    const shell = (x, y) => {
      const nx = (x - cx) / 13, ny = (y - cy) / 17;
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return clamp(0.5 + l * 0.6, 0.45, 1);
    };
    const rim = (x) => 23 + (mod(x, 6) < 3 ? mod(x, 6) : 6 - mod(x, 6));
    const open = off > 0.02;
    layer(() => area(16, 12, 42, 46, (x, y) => {
      const nx = (x - cx) / 13, ny = (y - cy) / 17;
      if (nx * nx + ny * ny > 1 || (open && y <= rim(x))) return null;
      return shell(x, y);
    }));
    if (open) {
      layer(() => {
        el(cx, 25, 11.6, 4.6, 0.95);
        ball(cx, 24, 7.2, 4.7, 0.25, 0.75);
        el(cx - 3, 22.2, 1.8, 1, 1);
      });
      if (off > 0.8 && f % 8 < 6) spark(14, 18, f % 8 < 3 ? 3.4 : 2.2);
      if (off > 0.8) {
        for (let k = 0; k < 3; k++) {
          const p = [];
          for (let j = 0; j < 6; j++) {
            const y = 17 - j - mod(f, 4) * 0.8;
            p.push([cx - 5.4 + k * 5.4 + Math.sin((j + f * 0.6) * 0.9 + k) * 1.1, y]);
          }
          path(p, 0, 4.2);
          path(p, 1, 1.6);
        }
      }
    } else {
      if (hit >= 1) path([[29, 13], [30, 16], [27, 18], [29, 20]], 0, 1.7);
      if (hit >= 2) { path([[30, 16], [34, 18], [33, 21], [37, 23]], 0, 1.7); path([[27, 18], [23, 19], [22, 22]], 0, 1.7); }
      if (hit >= 3) { const p = []; for (let x = 17; x <= 41; x += 3) p.push([x, rim(x)]); path(p, 0, 1.8); }
    }
    if (open) {
      layer(() => {
        area(16, 12, 42, 28, (x, y) => {
          const nx = (x - cx) / 13, ny = (y - cy) / 17;
          if (nx * nx + ny * ny > 1 || y > rim(x)) return null;
          return y > rim(x) - 1.2 ? 0.3 : shell(x, y);
        });
      }, { a: -off, ox: 20, oy: 24, tx: -off * 6, ty: -off * 2 });
    }
    // polka dot egg cup
    layer(() => {
      area(12, 37, 46, 50, (x, y) => {
        const nx = (x - cx) / 16, ny = (y - 37) / 13;
        if (nx * nx + ny * ny > 1) return null;
        return nx < -0.6 ? 0.42 : nx < -0.25 ? 0.58 : nx < 0.35 ? 0.36 : nx < 0.7 ? 0.22 : 0.1;
      });
      for (const [a, b] of [[18.6, 43], [28, 42.4], [37, 43], [23, 47], [33.4, 47.4], [42, 40.6]]) { el(a, b, 1.8, 1.8, 0); el(a, b, 1.3, 1.3, 1); }
      box(13, 37, 32.4, 2, (x) => x < 34 ? 1 : 0.8);
      ln(13, 39.4, 45, 39.4, 0, 1.5);
    });
    layer(() => cyl(24, 49, 11, 6, 0.06, 0.8));
    layer(() => {
      ball(cx, 57, 14.2, 4.6, 0.08, 0.6);
      for (const [a, b] of [[22, 56.4], [31, 58.4], [38, 56.4]]) el(a, b, 1, 1, 1);
    });
    // spoon tapping the top
    let lifted = -0.28;
    for (const h of taps) {
      if (f >= h - 1 && f <= h) lifted = 0;
      else if (f === h - 2 || f === h + 1) lifted = -0.14;
    }
    const rest = ease(span(f, 22, 26)) - ease(span(f, 42, 47));
    const a = lerp(lifted, -0.25, rest);
    layer(() => {
      rod(41, 13, 57, 29, 1.7, 2.5, 0.2, 1);
      ball(57.5, 29.5, 3.1, 3.1, 0.2, 1);
      ball(38, 11, 6.2, 4.4, 0.25, 0.95);
      el(38.4, 11.4, 3.8, 2.6, 0.5);
      ln(34.8, 9.6, 37, 8.6, 1, 2);
    }, { a: -a, ox: 56, oy: 28 });
    if (taps.some((h) => f >= h && f < h + 3)) {
      for (const [ux, uy, bx, by] of [[-1, -1, 24, 12], [-1, 0, 19, 18], [0, -1, 29, 9]]) {
        layer(() => cap(bx, by, bx + ux * 3, by + uy * 3, 1, 1.3, 0));
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return egg_cup_mono;
}
]);
