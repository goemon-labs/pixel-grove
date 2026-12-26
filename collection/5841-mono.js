window.pixelBatch("5841-mono",[
function(){
const gravity_press_mono = (() => {
  // 押し潰す重力の柱　12fps・48コマ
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
    const q = f % 24;
    const press = q < 8 ? ease(q / 8) : q < 16 ? 1 : 1 - ease((q - 16) / 8);
    const d = press * 3;
    layer(() => ball(34, 50, 28.4, 11.2, 0.3, 0.82));
    el(34, 49 + d * 0.5, 20.4, 7.2 + d * 0.3, 0.06);
    el(34, 50 + d, 18, 5.6, (x, y) => y < 50 + d ? 0.22 : 0.42);
    ring(34, 49 + d * 0.5, 20.4, 7.2 + d * 0.3, 1.2, (x, y) => y > 49 ? 1 : 0.5);
    const rr = 1 - (f % 12) / 12;
    ring(34, 50 + d, 6 + rr * 12, 2 + rr * 4, 0.9, 0.95);
    for (const [x, y] of [[9, 47], [13, 56], [57, 46], [53, 57]]) path([[x, y], [x + (x < 34 ? 3 : -3), y], [x + (x < 34 ? 5 : -5), y + (y < 50 ? 2 : -2)]], 0, 1.6);
    for (const [x, y, r] of [[23, 49, 5], [36, 53, 6], [45, 47, 4.5], [32, 45, 3.5]]) {
      const h = lerp(r * 0.95, 1.4, press), w = lerp(r, r * 1.5, press);
      layer(() => {
        ball(x, y + d - h + 1, w, h, 0.4, 1);
        el(x + w * 0.3, y + d - h * 0.7 + 1, w * 0.18, h * 0.18, 0.2);
      });
    }
    // falling force
    [[13, 7, 16], [21, 13, 20], [29, 5, 18], [37, 10, 22], [45, 6, 19], [54, 12, 15]].forEach(([x, top, len], k) => {
      const y = top + mod(f * 3 + k * 11, 24) - 3;
      const end = Math.min(y + len, 40);
      layer(() => {
        cap(x, y, x, end, 1, 1.7, (a, b, u) => u < 0.3 ? 0.75 : u < 0.7 ? 0.42 : 0.12);
        po([[x - 3.8, end - 1.6], [x + 3.8, end - 1.6], [x, end + 4]], (a) => a < x ? 0.3 : 0.06);
        ln(x, y + 2, x, end - 2, 1, 1.2);
      });
    });
    if (q >= 5 && q < 20) {
      const p = (q - 5) / 15;
      for (const s of [-1, 1]) {
        const x = 34 + s * (17 + p * 9), y = 53 - p * 4;
        const r = Math.max(1.4, 4.4 * (1 - p * 0.7));
        layer(() => { ball(x, y, r, r * 0.8, 0.65, 1); ball(x - s * 5, y + 3, r * 0.7, r * 0.6, 0.6, 1); });
        dot(x + s * 3, y - 6, 1.6); dot(x - s * 2, y - 8, 1.2);
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return gravity_press_mono;
},
function(){
const snow_roller_mono = (() => {
  // 風が巻いた雪まくり　12fps・48コマ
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
    const p = ease(span(f, 0, 40));
    const burst = span(f, 40, 47);
    layer(() => ball(34, 52, 29.4, 10.4, 0.66, 1));
    const x = lerp(43, 24, p), r = lerp(10, 17, p);
    // rolled track behind
    for (let k = 0; k < 4; k++) {
      const x0 = x + 3, y0 = 49 + k * 2.7;
      ln(x0, y0, 61, y0 - (61 - x0) * 0.08, k % 2 ? 0.25 : 0.45, 1.8);
      ln(x0, y0 + 0.9, 61, y0 + 0.9 - (61 - x0) * 0.08, 1, 1.4);
    }
    for (let qx = 9; qx < 60; qx += 11) ln(qx, 58, qx + 2, 58, 0.3, 1.6);
    const roller = (cx, rr, turn) => {
      const cy = 54 - rr, depth = rr * 0.75;
      layer(() => {
        cap(cx, cy, cx + depth, cy - 3, rr, rr, (a, b, t) => {
          const v = (b - cy) / rr;
          const band = mod(Math.atan2(b - cy + 3 * t, a - cx - depth * t) * 3 - turn, TAU) < 0.7;
          const lit = v < -0.45 ? 1 : v < 0.2 ? 0.85 : v < 0.65 ? 0.6 : 0.36;
          return lit - (band ? 0.3 : 0);
        });
      });
      layer(() => {
        ball(cx, cy, rr, rr, 0.72, 1);
        const pts = [];
        for (let a = 0; a < TAU * 2.4; a += 0.28) {
          const sr = 1 + a / (TAU * 2.4) * (rr - 2.6);
          pts.push([cx + Math.cos(a + turn) * sr, cy + Math.sin(a + turn) * sr]);
        }
        path(pts, 0.12, 1.9);
        el(cx, cy, 1.4, 1.4, 0);
      });
    };
    if (f < 41) {
      roller(x, r, -p * TAU * 3);
    } else {
      for (let k = 0; k < 7; k++) {
        const a = -Math.PI + k * Math.PI / 6, d = (k % 2 ? 9 : 5) + burst * 8;
        const s = (k % 3 === 0 ? 6 : k % 3 === 1 ? 3.6 : 4.8) * (1 - burst * 0.75);
        const x = 24 + Math.cos(a) * d, y = 47 + Math.sin(a) * d * 0.9 + burst * (k % 2 ? 9 : 5), an = k * 1.3 + burst * 3;
        layer(() => po([0, 1, 2, 3, 4].map((j) => {
          const b = an + j * TAU / 5, q = s * (j % 2 ? 0.75 : 1.15);
          return [x + Math.cos(b) * q, y + Math.sin(b) * q * 0.85];
        }), (px, py) => px - x + py - y < 0 ? 1 : 0.62));
      }
      roller(lerp(50, 43, burst), lerp(4, 10, burst), burst * TAU);
    }
    for (let k = 0; k < 16; k++) {
      const u = mod(f + k * 7, 24) / 24;
      dot(11 + mod(k * 29, 50) - u * 5, 10 + mod(k * 13, 30) + u * 16, k % 3 === 0 ? 2 : 1.2);
    }
    for (let k = 0; k < 5; k++) {
      const u = mod(f + k * 3, 12) / 12;
      dot(x + r * 0.8 + u * 10, 51 - u * 9 + (k % 2) * 2, 1.5);
    }
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return snow_roller_mono;
},
function(){
const wolverine_mono = (() => {
  // たくましいクズリ　12fps・48コマ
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


  view(2.22, 34, 34);
  function scene(f) {
    const digging = f < 24;
    const dig = digging ? Math.sin(f / 8 * TAU) : 0;
    const snarl = ease(span(f, 25, 30)) - ease(span(f, 42, 47));
    const hy = digging ? 3 + Math.abs(dig) : 3 - snarl * 9;
    const hx = 47;
    layer(() => ball(33, 55, 28.4, 6.4, 0.66, 1));
    // coarse fur: dark base crossed by short light strokes
    const fur = (lo) => (x, y) => mod(x * 1.9 + Math.floor(y / 2.6) * 2.7, 4.6) < 0.9 && mod(y, 2.6) < 1.7 ? lo + 0.36 : lo;
    const tw = Math.sin(f / N * TAU * 2) * 1.5;
    layer(() => {
      cap(18, 34, 8, 27 + tw, 6.2, 5.2, fur(0.16));
      for (const [a, b] of [[5, 24], [4, 29], [9, 22]]) cap(10, 28 + tw, a + 1, b + tw, 2.7, 0.8, fur(0.12));
    });
    layer(() => cap(21, 40, 19, 50, 4.6, 3.9, 0.06));
    layer(() => cap(38, 40, 40, 50, 4.6, 3.9, 0.06));
    layer(() => {
      el(28, 36, 18.2, 13.2, fur(0.14));
      el(37, 34, 12.2, 13.2, fur(0.2));
      for (let x = 13; x < 40; x += 3.4) {
        const top = 36 - Math.sqrt(Math.max(0, 1 - Math.pow((x - 28) / 18, 2))) * 13;
        cap(x + 2, top + 2.4, x - 1, top - 1.4, 1.3, 0.2, 0.2);
      }
      // pale side band
      cap(39, 30, 27, 39, 2.2, 3.2, fur(0.62));
      cap(27, 39, 13, 34, 3.2, 2.2, fur(0.6));
    });
    const paw = (x, y) => layer(() => {
      ball(x + 1, y, 6.2, 4, 0.05, 0.42);
      for (let k = 0; k < 3; k++) { ln(x + 2.6 + k * 2, y + 0.8, x + 4.6 + k * 2, y + 3.4, 0, 3.4); ln(x + 3 + k * 2, y + 1.4, x + 4.4 + k * 2, y + 3.2, 1, 1.5); }
    });
    layer(() => cap(17, 40, 16, 49, 5.6, 4.3, fur(0.16)));
    paw(15, 51);
    const fx = 43 + (digging ? dig * 5 : 0);
    const fy = 51 - (digging ? Math.max(0, Math.cos(f / 8 * TAU)) * 5 : 0);
    layer(() => cap(36, 39, fx, fy - 3, 5.6, 4.3, fur(0.22)));
    paw(fx, fy);
    for (const [a, b] of [[hx - 8, 23], [hx + 3, 22]]) {
      layer(() => { ball(a, b + hy, 3.7, 4.2, 0.08, 0.4); el(a, b + hy + 0.4, 1.7, 2.2, 0.75); });
    }
    const jaw = snarl * 4;
    if (jaw > 0.3) {
      layer(() => {
        po([[hx + 1, 33 + hy], [hx + 13, 33 + hy + jaw * 0.5], [hx + 10, 36 + hy + jaw], [hx + 1, 37 + hy]], 0.25);
        po([[hx + 3, 33 + hy], [hx + 12, 33 + hy + jaw * 0.5], [hx + 9, 33 + hy + jaw]], 0);
        el(hx + 6, 33 + hy + jaw - 1, 1.8, 0.8, 0.55);
      });
    }
    layer(() => {
      ball(hx - 2, 30 + hy, 10.2, 9.2, 0.08, 0.45);
      el(hx - 4, 26.4 + hy, 6.2, 3.6, (x, y, X, Y) => (X + Y) % 3 === 0 ? 0.35 : 0.85);
      cap(hx + 2, 31 + hy, hx + 10, 31 + hy, 3.9, 2.9, (x, y, t, s) => s > -0.3 ? 0.9 : 0.6);
    });
    const ex = hx - 1, ey = 28 + hy;
    el(ex, ey + 1, 3.6, 2.6, 0);
    el(ex + 0.4, ey + 0.8, 1.5, 1.5, 1);
    el(ex + 0.8, ey + 1, 0.8, 0.9, 0);
    ln(ex - 2.4, ey - 2.4 - snarl * 1.2, ex + 3.4, ey - 1 + snarl * 0.6, 0, 2.4);
    el(hx + 11, 30 + hy, 2.6, 2.3, 0); el(hx + 10.2, 29 + hy, 0.7, 0.6, 1);
    ln(hx + 6, 32.6 + hy, hx + 11, 32.4 + hy, 0.1, 1.4);
    if (jaw > 0.3) {
      for (const a of [6, 9.4]) po([[hx + a - 0.9, 33 + hy], [hx + a + 0.9, 33 + hy], [hx + a, 35.4 + hy]], 1);
    }
    if (digging) {
      for (let k = 0; k < 9; k++) {
        const u = mod(f + k * 3, 8) / 8;
        dot(46 - u * 6 + (k % 3) * 5, 53 - Math.sin(u * Math.PI) * (6 + (k % 4) * 2), k % 3 === 0 ? 2.2 : 1.4);
      }
    } else if (snarl > 0.6) {
      const r = f % 6;
      for (let k = 0; k < 3; k++) {
        const x = 57.6 + Math.min(3, r) * 0.6, y = 26 + k * 4 + hy - (k === 0 ? r * 0.7 : 0) + (k === 2 ? r * 0.7 : 0);
        ln(x, y, x + 3.4, y + (k - 1) * 1.6, 0, 2.2);
      }
    }
    el(50, 57.4, 9, 2.6, 0.95);
    el(16, 57.4, 9, 2.6, 0.95);
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return wolverine_mono;
},
function(){
const fish_gills_mono = (() => {
  // 赤いえらのえら呼吸　12fps・48コマ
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
    const open = 0.5 - 0.5 * Math.cos(f / 24 * TAU);
    const wag = Math.sin(f / 24 * TAU) * 2;
    const rays = (x, y) => mod(Math.atan2(y - 37, x - 36) * 14, 1.6) < 0.5 ? 0.08 : 0.55;
    layer(() => po([[47, 34], [59, 19 + wag], [55, 34 + wag], [59, 50 + wag], [47, 40]], rays));
    layer(() => po([[18, 21], [27, 9], [33, 13], [38, 12], [44, 24]], (x, y) => mod(x + y * 0.4, 3.4) < 1 ? 0.08 : 0.48));
    layer(() => po([[30, 49], [40, 61], [46, 49]], (x, y) => mod(x - y * 0.5, 3) < 1 ? 0.08 : 0.52));
    // body with scales
    layer(() => {
      area(5, 17, 54, 54, (x, y) => {
        const nx = (x - 29) / (x < 29 ? 24 : 25), ny = (y - 36) / (x < 29 ? 19 : 19 - Math.max(0, x - 38) * 0.6);
        if (nx * nx + ny * ny > 1) return null;
        let v = ny < -0.62 ? 0.14 : ny < -0.35 ? 0.3 : ny < -0.1 ? 0.56 : ny < 0.2 ? 0.86 : ny < 0.65 ? 0.98 : 0.74;
        if (x > 38) {
          const row = Math.floor(y / 4.2), sx = mod(x + (row & 1) * 2.6, 5.2) - 2.6, sy = mod(y, 4.2) - 1.2;
          const d = Math.sqrt(sx * sx + sy * sy);
          if (d > 2.2 && d < 3 && sx < 1) v = v > 0.5 ? 0.25 : 0.8;
        }
        return v;
      });
    });
    // gill chamber with comb-like filaments
    const gap = open * 9;
    area(28, 22, 48, 51, (x, y) => {
      const front = 36 - 7 * Math.pow((y - 36) / 13, 2);
      const back = front + 2 + gap * Math.max(0, 1 - Math.pow((y - 37) / 14, 2));
      if (y < 23 || y > 50 || x < front - 1.6 || x > back + 0.8) return null;
      if (x < front + 0.6 || x > back) return 0;
      return mod(y + (x - front) * 0.35, 2.7) < 1.25 ? 0.96 : 0.04;
    });
    // gill cover swinging open
    layer(() => {
      const flare = open * 9;
      const limit = (y) => {
        const k = Math.max(0, 1 - Math.pow((y - 37) / 14, 2)), curve = 36 - 7 * Math.pow((y - 36) / 13, 2);
        return gap < 2 ? curve + flare * k + 1 : curve - 1 + flare * k * 0.3;
      };
      area(14, 21, 48, 52, (x, y) => {
        const front = 24 - Math.pow((y - 36) / 14, 2) * 4, lim = limit(y);
        if (y < 23 || y > 50 || x < front || x > lim) return null;
        if (x > lim - 1.4) return 1;
        if (x > lim - 2.8) return 0.2;
        return y < 30 ? 0.42 : y < 37 ? 0.82 : y < 45 ? 0.97 : 0.76;
      });
      path([[27, 31], [31, 37], [28, 44]], 0.25, 1.5);
    });
    layer(() => {
      po([[34, 43], [46 + wag, 45], [44 + wag, 50], [36, 49]], (x, y) => mod(y - (x - 34) * 0.25, 2.4) < 0.8 ? 0.05 : 0.7);
    });
    layer(() => { el(17, 30, 6.6, 6.6, 0.9); ring(17, 30, 5.4, 5.4, 0.7, 0.3); el(17, 30, 4.1, 4.1, 0); el(15.6, 28.6, 1.5, 1.5, 1); el(19, 32, 0.6, 0.6, 1); });
    const m = open * 3;
    po([[5, 37], [13, 39], [5, 41 + m]], 0.1);
    path([[5, 37], [13, 39], [6, 40.6 + m]], 0, 2);
    path([[11, 23.6], [15, 21.4], [20, 20.8]], 0.95, 1.6);
    for (let k = 0; k < 6; k++) {
      const u = mod(f + k * 8, 48) / 48;
      const x = 40 + u * 18, y = 28 - u * 16 + (k % 3) * 3 + Math.sin(u * TAU * 2 + k) * 2 - (k % 2) * 6;
      const r = 1.1 + (k % 3) * 0.9;
      if (k % 3 === 0) dot(x, y, 2);
      else layer(() => { ring(x, y, r + 0.7, r + 0.7, 0.8, 0); el(x, y, r, r, 1); el(x + r * 0.2, y + r * 0.2, r * 0.45, r * 0.45, 0.7); }, { line: 0 });
    }
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return fish_gills_mono;
},
function(){
const pillow_fight_mono = (() => {
  // わいわい枕投げ　12fps・48コマ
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


  function pillow(cx, cy, squash, angle, dark) {
    layer(() => {
      const w = 10 - squash * 3, h = 10 + squash * 2.5;
      const pts = [[cx - w, cy - h], [cx - w * 0.4, cy - h + 2.5], [cx + w * 0.4, cy - h + 2.5], [cx + w, cy - h],
        [cx + w - 2.5, cy - h * 0.35], [cx + w - 2.5, cy + h * 0.35], [cx + w, cy + h], [cx + w * 0.4, cy + h - 2.5],
        [cx - w * 0.4, cy + h - 2.5], [cx - w, cy + h], [cx - w + 2.5, cy + h * 0.35], [cx - w + 2.5, cy - h * 0.35]];
      po(pts, (x, y) => {
        const u = (x - cx) / w * 0.6 + (y - cy) / h;
        return u < -0.55 ? 1 : u < 0.25 ? 0.93 : u < 0.8 ? 0.74 : 0.52;
      });
      ball(cx - 1.6, cy - 1.6, w * 0.5, h * 0.4, 0.92, 1);
      path([[cx - w + 4, cy + 3], [cx - 2, cy + 5], [cx + 3, cy + 4]], 0.15, 1.6);
      path([[cx + w - 5, cy - 4], [cx + w - 6, cy + 1]], 0.35, 1.4);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ln(cx + a * (w - 1), cy + b * (h - 1), cx + a * (w - 3), cy + b * (h - 3), 0.1, 1.5);
      if (dark) for (let k = -2; k <= 2; k++) el(cx + k * 2.4, cy - h + 4.6 + Math.abs(k) * 0.3, 0.6, 0.6, 0.1);
      else for (let k = -2; k <= 2; k++) ln(cx + k * 2.4 - 0.7, cy + h - 4.4, cx + k * 2.4 + 0.7, cy + h - 4.4, 0.1, 1.6);
    }, { a: angle, ox: cx, oy: cy });
  }
  function feather(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    layer(() => {
      cap(x - c * 3.2, y - s * 3.2, x + c * 3.2, y + s * 3.2, 1.7, 0.7, 1);
      ln(x - c * 4.6, y - s * 4.6, x + c * 2, y + s * 2, 0.2, 1.4);
    });
  }
  function scene(f) {
    const inward = f < 14 ? span(f, 0, 14) : f < 19 ? 1 : 1 - ease(span(f, 19, 40));
    const k = f < 14 ? inward * inward : inward;
    const squash = f >= 14 && f < 19 ? (f < 17 ? 1 : 0.5) : 0;
    const hop = f < 14 ? Math.sin(inward * Math.PI) * 6 : f >= 19 ? Math.sin(span(f, 19, 40) * Math.PI) * 4 : 0;
    const gap = lerp(17, 11, k) - squash;
    const spin = f < 14 ? inward * 0.5 : f < 19 ? 0.15 : inward * 0.5;
    pillow(34 - gap, 34 - hop, squash, spin - 0.2, true);
    pillow(34 + gap, 35 - hop, squash, 0.2 - spin, false);
    if (f >= 14 && f < 20) {
      const r = 6 + (f - 14) * 2.5;
      for (let j = 0; j < 8; j++) {
        const a = j * TAU / 8 + 0.4;
        layer(() => cap(34 + Math.cos(a) * r, 34 + Math.sin(a) * r, 34 + Math.cos(a) * (r + 4), 34 + Math.sin(a) * (r + 4), 1.3, 0.5, 1));
      }
    }
    const t = mod(f - 15, N);
    if (t < 34) {
      for (let j = 0; j < 9; j++) {
        const ang = -Math.PI / 2 + (j - 4) * 0.55;
        const u = Math.min(1, t / 9);
        const reach = 1 - (1 - u) * (1 - u);
        const x = 34 + Math.cos(ang) * reach * (20 + (j % 3) * 4) + Math.sin(t * 0.35 + j) * 3 * u;
        const y = 32 + Math.sin(ang) * reach * (19 + (j % 2) * 4) + Math.max(0, t - 8) * (0.6 + (j % 3) * 0.15);
        if (y < 59) feather(clamp(x, 11, 57), Math.max(9, y), t * 0.3 * (j % 2 ? 1 : -1) + j);
      }
    } else {
      feather(20 + (t - 34) * 0.4, 52 + (t - 34) * 0.4, t * 0.2);
      feather(47 - (t - 34) * 0.3, 54 + (t - 34) * 0.3, -t * 0.2 + 2);
    }
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return pillow_fight_mono;
},
function(){
const car_bed_mono = (() => {
  // 車の形の子ども寝台　12fps・48コマ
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


  view(2.21, 34, 34);
  function scene(f) {
    const t = f / N;
    // rear spoiler headboard
    layer(() => box(9, 22, 4, 16, 0.3));
    layer(() => box(17, 22, 3.2, 14, 0.15));
    layer(() => {
      po([[5, 16], [20, 16], [23, 23], [8, 23]], (x, y) => y < 18 ? 0.68 : y < 21 ? 0.45 : 0.25);
      box(10, 18.8, 8.6, 2, 1);
    });
    layer(() => { ball(18, 31, 9.2, 5.7, 0.68, 1); path([[12, 33], [18, 34.4], [24, 33]], 0.45, 1.3); });
    // futon with stars
    layer(() => {
      po([[22, 30], [28, 27], [44, 29], [50, 33], [51, 40], [21, 40]], (x, y) => y < 30 ? 0.82 : y < 33 ? 0.68 : y < 37 ? 0.55 : 0.4);
      for (let x = 34; x < 50; x += 7) { star(x, 34.4, 2.8, 1.1, 5, -Math.PI / 2, 1); ring(x, 34.4, 3.4, 3.4, 0.5, 0.2); }
      po([[22, 30], [28, 27], [30, 39], [23, 39]], 0.96);
      path([[28, 27], [30, 39]], 0, 1.6);
    });
    // red racing body
    layer(() => {
      po([[5, 34], [15, 36], [23, 38], [46, 38], [52, 31], [58, 33], [63, 41], [63, 50], [60, 53], [6, 53], [5, 50]], (x, y) => {
        if (y < 39) return x > 45 ? 0.6 : 0.46;
        if (y < 42) return 0.42;
        if (y < 49) return 0.26;
        return 0.1;
      });
      ln(8, 40.2, 45, 40.2, 0.95, 1.5);
      ln(53, 33.4, 57.4, 34.6, 1, 2.2);
      box(6, 45.6, 56, 2.4, 1);
    });
    layer(() => star(34, 44, 5.6, 2.4, 5, -Math.PI / 2, 1));
    for (const wx of [17, 49]) {
      layer(() => {
        ball(wx, 52, 9.2, 9.2, 0.0, 0.3);
        ring(wx, 52, 7.4, 7.4, 0.5, 0.6);
        ball(wx, 52, 5.9, 5.9, 0.6, 1);
        for (let k = 0; k < 4; k++) {
          const a = t * TAU + k * TAU / 4;
          ln(wx, 52, wx + Math.cos(a) * 5, 52 + Math.sin(a) * 5, k ? 0.2 : 0, k ? 2 : 3.4);
        }
        el(wx, 52, 2.1, 2.1, 0); el(wx, 52, 1.2, 1.2, 1);
      });
    }
    const on = f % 12 < 6;
    layer(() => { el(60, 41, 3.8, 3.8, 0); el(60, 41, 3, 3, on ? 1 : 0.6); });
    layer(() => { el(8.4, 43, 2.8, 3.2, 0); el(8.4, 43, 2, 2.4, !on ? 0.95 : 0.2); });
    if (on) {
      dot(62.6, 35, 1.3); dot(64.6, 47, 1.3);
      spark(59.4, 40, 2.6);
    } else {
      dot(4, 37.4, 1.3); dot(4, 49, 1.3);
    }
    for (let k = 0; k < 3; k++) {
      const u = mod(f + k * 16, 48);
      if (u < 24) spark(30 + k * 11, 20 - k * 4 - (u >> 3), u < 6 || u > 17 ? 1.4 : 2.6);
    }
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return car_bed_mono;
},
function(){
const caramel_macchiato_mono = (() => {
  // 層のキャラメルマキアート　12fps・48コマ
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
    const t = f / N;
    const side = (y) => 17 - (y - 19) * 0.09;
    // layered glass
    area(14, 19, 54, 57, (x, y) => {
      const u = (x - 34) / side(y);
      if (Math.abs(u) > 1) return null;
      const wave = Math.sin(x * 0.3 + t * TAU) * 1.6;
      const lit = u < -0.62 ? 0.12 : u < 0.3 ? 0 : -0.14;
      let v;
      if (y < 23 + wave * 0.4) v = 0.84;
      else if (y < 29 + wave) v = 0.2;
      else if (y < 39 + wave) v = 0.42;
      else if (y < 43 - wave * 0.6) v = 0.68;
      else v = 0.96;
      return v + lit;
    });
    layer(() => po([[17.5, 55], [51, 55], [49, 61], [20, 61]], (x, y) => y < 57 ? 0.95 : x < 28 ? 0.8 : x < 40 ? 0.55 : 0.3));
    for (const s of [-1, 1]) {
      ln(34 + s * side(20), 20, 34 + s * side(56), 56, 0, 4);
      ln(34 + s * (side(21) - 1.3), 21, 34 + s * (side(54) - 1.3), 54, 0.95, 1.5);
    }
    ln(34 - side(27) + 3.4, 27, 34 - side(40) + 3.4, 40, 1, 2.4);
    ln(34 - side(44) + 3.4, 44, 34 - side(49) + 3.4, 49, 1, 2.4);
    // caramel sinking down the inside
    for (const [x, ph, len] of [[23, 0, 9], [31, 20, 13], [39, 34, 8], [45, 10, 11]]) {
      const u = mod(f + ph, 48) / 48, y = 23 + u * 24;
      const p = [];
      for (let j = 0; j <= len; j += 2) {
        const qy = Math.max(22, y - j);
        p.push([x + Math.sin(qy * 0.35) * 1.1, qy]);
      }
      path(p, 0, 4.6);
      path(p, 0.82, 2);
      el(p[0][0], y, 2.1, 2.1, 0); el(p[0][0], y, 1.4, 1.4, 0.9);
    }
    // foam dome with a caramel lattice
    layer(() => {
      ball(34, 19, 17.2, 8.2, 0.72, 1);
      el(34, 18, 14.6, 5.8, (x, y) => mod(x + y * 2, 8) < 1.3 || mod(x - y * 2, 8) < 1.3 ? (y < 17 ? 0.34 : 0.2) : null);
      ring(34, 18, 15.2, 6.4, 0.8, (x, y) => y > 18 ? 0.25 : null);
    });
    if (f < 32) {
      const sx = 34 + Math.sin(f / 16 * TAU) * 9;
      const p = [];
      for (let y = 6; y <= 16; y += 1.25) p.push([lerp(36, sx, (y - 6) / 10) + Math.sin(y * 0.9 - f) * 0.8, y]);
      path(p, 0, 5);
      path(p, 0.75, 2.2);
      layer(() => { el(sx, 17, 2.6, 1.6, 0.75); });
      layer(() => {
        rod(40, 5, 49, 4.4, 2.3, 2.7, 0.15, 0.8);
        ball(38, 6, 3.7, 3, 0.3, 0.95);
      });
    }
    for (let k = 0; k < 4; k++) {
      const u = mod(f + k * 12, 48) / 48;
      dot(26 + k * 5 + Math.sin(u * TAU * 2), 52 - u * 8, 1.3);
    }
    if (f % 24 < 8) spark(21, 27, f % 24 < 4 ? 2.2 : 3.2);
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return caramel_macchiato_mono;
},
function(){
const tumbling_doll_mono = (() => {
  // 段返りのからくり人形　12fps・48コマ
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
    const q = f % 24;
    const p = ease(span(q, 4, 18));
    const ox = p * 16, oy = p * 9;
    // staircase slides up as the doll goes down
    layer(() => {
      for (let k = -1; k <= 4; k++) {
        const x0 = 14 + 16 * k - ox, y0 = 44 + 9 * k - oy;
        const a = Math.max(6, x0), b = Math.min(62, x0 + 16);
        if (b <= a || y0 > 61) continue;
        box(a, y0, b - a, 62 - y0, (x, y) => {
          if (y < y0 + 1) return 0.96;
          if (y < y0 + 3) return 0.75;
          if (y < y0 + 4.2) return 0;
          if (x > x0 + 13.4) return 0.2;
          return mod(y * 1.0 + Math.sin(x * 0.45) * 1.1, 4) < 0.8 ? 0.18 : 0.5;
        });
      }
    });
    const air = p > 0 && p < 1;
    const hop = Math.sin(p * Math.PI) * 9;
    const d = !air && (q < 4 || (q >= 18 && q < 21)) ? 2 : 0;
    const flutter = air ? Math.sin(p * Math.PI) * 6 : Math.sin(f / 6 * Math.PI) * 1.2;
    const cx = 27, cy = 29;
    layer(() => {
      for (const s of [-1, 1]) {
        layer(() => {
          po([[cx + s * 4, cy - 2 + d], [cx + s * 13, cy + 1 + d - flutter], [cx + s * 15.4, cy + 10.4 + d - flutter], [cx + s * 7, cy + 8 + d]],
            (x, y) => y > cy + 7 - flutter + d ? 0.95 : s < 0 ? 0.46 : 0.26);
          el(cx + s * 11, cy + 4 + d - flutter * 0.7, 1.4, 1.4, 1);
        });
      }
      layer(() => {
        po([[cx - 5, cy - 2 + d], [cx + 6, cy - 2 + d], [cx + 9, cy + 12.4], [cx - 8, cy + 12.4]], (x) => x < cx - 3 ? 0.54 : x < cx + 3 ? 0.38 : 0.22);
        box(cx - 6.4, cy + 3.4 + d, 14, 3.6, 0); box(cx - 6, cy + 4 + d, 13.4, 2.4, (x) => mod(x, 3) < 1 ? 0.3 : 0.96);
        path([[cx - 3, cy - 2 + d], [cx + 0.4, cy + 3 + d], [cx + 4, cy - 2 + d]], 1, 2);
        for (const [a, b] of [[-3, 9.4], [4, 10], [1, 8.4]]) el(cx + a, cy + b, 0.8, 0.8, 1);
      });
      layer(() => box(cx - 7, cy + 12, 6, 3.2, 0.97));
      layer(() => box(cx + 2, cy + 12, 6, 3.2, 0.82));
      layer(() => ball(cx + 1, cy - 9 + d, 9.2, 8.7, 0.0, 0.3));
      layer(() => ball(cx - 1, cy - 8 + d, 7.2, 6.7, 0.78, 1));
      layer(() => {
        po([[cx - 8.4, cy - 9 + d], [cx - 5, cy - 16.4 + d], [cx + 4, cy - 16.4 + d], [cx + 8, cy - 11 + d], [cx + 2, cy - 11 + d], [cx - 2, cy - 13 + d], [cx - 5, cy - 11 + d]], 0.05);
        ln(cx - 4, cy - 14.6 + d, cx, cy - 15 + d, 1, 1.4);
      }, { line: 0 });
      for (const a of [-4, 1]) { el(cx + a, cy - 7.4 + d, 1.05, 1.3, 0); }
      for (const a of [-5.8, 2.8]) { el(cx + a, cy - 4.8 + d, 1.3, 0.8, (x, y, X, Y) => (X + Y) & 1 ? 0 : 1); }
      ln(cx - 2.6, cy - 4 + d, cx - 0.4, cy - 4 + d, 0.1, 1.6);
      layer(() => { el(cx + 6, cy - 15 + d, 3.2, 3.2, 0.75); el(cx + 6, cy - 15 + d, 1.2, 1.2, 0.15); });
    }, { a: air ? p * TAU : 0, ox: cx, oy: cy, ty: -hop });
    if (q >= 18 && q < 23) {
      const r = q - 17;
      for (const s of [-1, 1]) {
        dot(cx + s * (9 + r), 43, 1.8); dot(cx + s * (10.6 + r), 42 - r * 0.5, 1.2); dot(cx + s * (8 + r), 43.6, 1.2);
      }
    }
    if (air) {
      for (let a = 0; a < 1.6; a += 0.3) {
        const an = p * TAU - 2.2 - a;
        dot(cx + Math.cos(an) * 18, cy - hop + Math.sin(an) * 18, 2.4 - a);
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return tumbling_doll_mono;
},
function(){
const caber_toss_mono = (() => {
  // 丸太を立て投げる競技　12fps・48コマ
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
    layer(() => ball(34, 58, 28.4, 4.2, 0.3, 0.8));
    for (let x = 8; x < 62; x += 5) { ln(x, 57 + (x % 3), x + 0.8, 54.4 + (x % 3), 0.1, 1.5); ln(x + 2.4, 58, x + 2, 56, 0.95, 1.3); }
    const run = f < 16;
    const crouch = ease(span(f, 14, 19)) - ease(span(f, 19, 22));
    const lift = ease(span(f, 19, 23)) - ease(span(f, 36, 44));
    const step = run ? Math.sin(f / 8 * TAU) : 0;
    const bob = run ? Math.abs(Math.cos(f / 8 * TAU)) * 1.5 : 0;
    const mx = run ? lerp(14, 18, f / 16) : lerp(18, 14, ease(span(f, 36, 47)));
    const by = crouch * 4 - bob;
    for (const [s, x0, x1, sg] of [[1, mx - 1, mx - 3, -1], [-1, mx + 5, mx + 7, 1]]) {
      const up = Math.max(0, step * s) * 3, off = sg * (step * 3 + crouch * 3);
      layer(() => rod(x0, 44 + by, x1 + off, 55 - up, 3.1, 2.5, 0.55, 1));
      layer(() => {
        box(x1 + off - 2.4, 49.6 - up, 5, 4, (x, y) => mod(y, 2) < 0.8 ? 0.3 : 1);
        ball(x1 + off + (s < 0 ? 1 : 0), 55.5 - up, 4.1, 2.7, 0.02, 0.4);
      });
    }
    layer(() => po([[mx - 7, 27 + by], [mx + 10, 27 + by], [mx + 8, 39 + by], [mx - 5, 39 + by]], (x) => x < mx - 2 ? 1 : x < mx + 5 ? 0.92 : 0.68));
    // checked kilt
    layer(() => {
      po([[mx - 6, 38 + by], [mx + 9, 38 + by], [mx + 12.4, 48.4 + by], [mx - 9.4, 48.4 + by]], (x, y) => {
        const u = mod(x - mx, 6.4), v = mod(y - by, 5.2);
        if ((u > 4 && u < 5) || (v > 3.2 && v < 4.1)) return 1;
        const a = u < 2.4, b = v < 2.2;
        return a && b ? 0.04 : a || b ? 0.3 : 0.62;
      });
      box(mx - 6, 37.6 + by, 16, 2.4, 0); box(mx + 1, 37.8 + by, 3.4, 2, 1);
    });
    const armsBack = f >= 19 && f < 45;
    const arms = (tx, ty) => {
      layer(() => {
        rod(mx - 4, 30 + by, mx + 3, 39 + by, 3.1, 2.7, 0.55, 0.98);
        rod(mx + 3, 39 + by, tx - 2, ty + 1, 2.7, 2.5, 0.55, 0.98);
      });
      layer(() => rod(mx + 8, 30 + by, tx + 1, ty - 3, 3.1, 2.5, 0.55, 0.98));
    };
    if (armsBack) arms(mx + 13 + lift * 3, lerp(34, 16, lift));
    layer(() => {
      ball(mx + 1, 20 + by, 7.2, 7.7, 0.55, 0.96);
      el(mx + 1, 15 + by, 7.2, 3.6, (x, y) => mod(x * 1.2 + y * 0.4, 2.6) < 0.7 ? 0.05 : 0.35);
      el(mx - 5, 19 + by, 2.6, 4.2, 0.25);
    });
    layer(() => po([[mx - 2, 23 + by], [mx + 9, 23 + by], [mx + 6.4, 29.6 + by], [mx + 1, 29.6 + by]], (x, y) => mod(x + Math.sin(y) * 0.8, 2.4) < 0.7 ? 0.05 : x < mx + 4 ? 0.42 : 0.24));
    for (const a of [3.2, 6.4]) el(mx + a, 19.8 + by, 0.85, 1.2, 0);
    ln(mx + 1.6, 17 + by, mx + 4.4, 18 + by, 0, 1.8); ln(mx + 7.8, 17 + by, mx + 5.8, 18 + by, 0, 1.8);
    if (f >= 19 && f < 27) el(mx + 4.5, 25 + by, 1.8, 1.3, 0);
    const hx = mx + 13;
    const caber = (cx, cy, a) => {
      layer(() => {
        box(cx - 3.2, cy - 14, 7, 29, (x) => {
          const u = (x - cx + 3.2) / 7;
          const v = u < 0.2 ? 0.55 : u < 0.5 ? 0.72 : u < 0.78 ? 0.4 : 0.18;
          return mod(u * 7, 2.4) < 0.6 ? v - 0.3 : v;
        });
        for (let y = cy - 10; y < cy + 12; y += 6) { ln(cx - 1.4, y, cx - 0.8, y + 2, 0, 1.6); ln(cx + 1.4, y + 3, cx + 1.6, y + 4, 0.9, 1.4); }
        el(cx + 0.3, cy - 14, 3.5, 2, 0); el(cx + 0.3, cy - 14, 2.9, 1.5, 0.96); el(cx + 0.3, cy - 14, 1.2, 0.6, 0.25);
        box(cx - 3.2, cy + 12, 7, 2.4, 0.1);
      }, { a: a, ox: cx, oy: cy });
    };
    let held = true;
    if (f < 19) {
      caber(hx, 24 + by, run ? Math.sin(f / 8 * TAU) * 0.09 : 0.03);
    } else if (f < 31) {
      const u = span(f, 19, 31);
      held = false;
      caber(lerp(31, 34, u), lerp(28, 42, u) - Math.sin(u * Math.PI) * 17, u * Math.PI);
      if (u > 0.2 && u < 0.85) {
        for (let a = -2.6; a < -0.7; a += 0.34) dot(34 + Math.cos(a) * 24, 36 + Math.sin(a) * 24, 1.3);
      }
    } else if (f < 43) {
      held = false;
      const a = Math.PI + ease(span(f, 33, 39)) * (Math.PI / 2 - 0.04);
      const dir = a - Math.PI;
      caber(34 + Math.sin(dir) * 14, 55 - Math.cos(dir) * 14 - (f >= 39 ? 1 : 0), a);
      if (f >= 39) {
        const r = f - 38;
        for (let k = 0; k < 3; k++) layer(() => ball(42 + k * 8 + r, 57 - r * 0.8, 3 - r * 0.45, 2.4 - r * 0.35, 0.6, 1));
      }
      if (f < 35) { spark(29, 54, 3); spark(40, 54, 2.2); }
    } else {
      held = false;
      const u = ease(span(f, 42, 47));
      caber(lerp(48, mx + 13, u), lerp(54, 23, u), lerp(Math.PI * 1.5, Math.PI * 2, u));
      if (f < 46) spark(hx + 6, 30, 2.2);
    }
    const tx = held ? hx - 1 : mx + 13 + lift * 3, ty = held ? 37 + by : lerp(34, 16, lift);
    if (!armsBack) arms(tx, ty);
    layer(() => ball(tx - 1, ty, 3.3, 3.1, 0.55, 0.96));
    layer(() => ball(mx - 4, 30 + by, 3.5, 3.5, 0.7, 1));
    if (run) {
      dot(mx - 7 - (f % 4), 54, 1.8); dot(mx - 8 - (f % 4), 51, 1.2);
      ln(mx - 10.6, 30, mx - 8, 30, 0, 1.8); ln(mx - 10.6, 35, mx - 8.6, 35, 0, 1.8);
    }
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return caber_toss_mono;
},
function(){
const dragon_beard_candy_mono = (() => {
  // 龍のひげ飴　12fps・48コマ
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


  const silk = new Float32Array(S * S * 2).fill(-9);
  function scene(f) {
    const t = f / N;
    const pull = 0.5 - 0.5 * Math.cos(t * TAU);
    // red paper tray
    layer(() => {
      po([[9, 45], [52, 43], [62, 53], [17, 61]], (x, y) => y > 56 ? 0.14 : x < 30 ? 0.42 : 0.3);
      po([[14, 47], [50, 45], [57, 52], [20, 58]], (x, y) => mod(x + y, 7) < 0.9 || mod(x - y, 7) < 0.9 ? 0.75 : 0.22);
      path([[9, 45], [52, 43], [62, 53]], 1, 1.8);
    });
    // threads stretched to the upper right
    const hx = 48 + pull * 10, hy = 19 - pull * 9;
    const threads = [];
    for (let k = 0; k < 7; k++) {
      const sx = 24 + k * 4.2, sy = 31 + k * 1.7;
      const mx = (sx + hx) / 2 + (k - 3) * 2.2 * (1 - pull), my = (sy + hy) / 2 + (6 - k) * 1.5 * (1 - pull);
      const p = [];
      for (let j = 0; j <= 10; j++) {
        const u = j / 10, v = 1 - u;
        p.push([v * v * sx + 2 * v * u * mx + u * u * (hx + (k - 3) * 0.9), v * v * sy + 2 * v * u * my + u * u * (hy + (k - 3) * 0.6)]);
      }
      threads.push(p);
    }
    for (const p of threads) { path(p, 0, 3.4); path(p, 1, 1.4); }
    layer(() => {
      ball(hx, hy, 6.6, 5.6, 0.75, 1);
      path([[hx - 4, hy], [hx - 1, hy - 3], [hx + 3, hy - 2]], 0.35, 1.4);
      path([[hx - 3, hy + 3], [hx + 2, hy + 2], [hx + 4, hy - 1]], 0.35, 1.4);
    });
    // silk cocoon
    layer(() => {
      area(9, 25, 53, 53, (x, y, X, Y) => {
        const i = (Y * S + X) * 2;
        if (silk[i] === -9) {
          const dx = x - 31, dy = y - 39 - dx * 0.04;
          const nx = dx / 21, ny = dy / 13, d = nx * nx + ny * ny;
          const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - d));
          silk[i] = d > 1 ? -1 : clamp(0.62 + l * 0.5, 0.45, 1);
          silk[i + 1] = dy * 1.15 + Math.sin(dx * 0.22) * 3.2 + dx * 0.12;
        }
        const v = silk[i];
        if (v < 0) return null;
        return mod(silk[i + 1] - f * 4 / N * 2, 4) < 0.9 ? v - 0.42 : v + 0.04;
      });
    });
    for (const p of [[[12, 33], [8, 30], [7, 26]], [[49, 45], [56, 46], [59, 43 + pull * 2]]]) { path(p, 0, 4); path(p, 1, 1.5); }
    // cut end with peanut filling
    layer(() => {
      el(19, 40, 9.6, 10.6, 0.96);
      ring(19, 40, 8.2, 9.2, 0.7, 0.45);
      ring(19, 40, 6.4, 7.3, 0.6, 0.55);
      el(19, 40, 5.2, 6, 0.2);
      ball(19, 40, 4.6, 5.3, 0.35, 0.8);
      for (const [x, y, c] of [[17, 37.6, 1], [21, 39, 0.05], [18, 42.4, 0.95], [20.6, 44, 0.1], [16.4, 40.4, 0.05], [20.6, 36.6, 1]]) el(x, y, 1.2, 1.1, c);
    });
    for (const [x, y, rx, ry] of [[46, 53, 5.2, 4.2], [52, 50.6, 4.2, 3.7]]) {
      layer(() => {
        ball(x, y, rx, ry, 0.25, 0.85);
        path([[x - rx * 0.6, y - 0.4], [x, y + 0.4], [x + rx * 0.6, y - 0.2]], 0.15, 1.3);
        el(x - rx * 0.4, y - ry * 0.45, 0.8, 0.7, 1);
      });
    }
    for (const [x, y, ph] of [[hx - 7, hy - 5, 0], [34, 30, 12], [44, 36, 24], [13, 28, 36]]) {
      const u = mod(f - ph, 48);
      if (u < 12) spark(x, y, u < 3 || u > 8 ? 1.4 : 3.2);
    }
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return dragon_beard_candy_mono;
}
]);
