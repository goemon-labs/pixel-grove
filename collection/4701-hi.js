window.pixelBatch("4701-hi",[
function(){
const tarantula_hi = (() => {
  // タランチュラ　12fps・48コマ
  const S = 164, D = 68, Z = S / D, P = (D - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), tb = new Uint32Array(S * S);
  let tg = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [], memo = {};
  const BY = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(k => ((k + 0.5) / 16 - 0.5) * 0.9));
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  function C(h) {
    if (typeof h !== "string") return h;
    let c = memo[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  // 色の段（暗→明）を細かく補間する
  function R(hs, steps = 22) {
    const src = hs.map(C), r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s;
      r[i] = c >>> 0;
    }
    return r;
  }
  function tone(r, v, X, Y) {
    const k = (v * (r.length - 1) + BY[((Y & 3) << 2) | (X & 3)] + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  const lit = (nx, ny, nz) => -0.42 * nx - 0.55 * ny + 0.72 * nz;
  function ink(c) {
    return (0xff000000 | ((24 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.17) << 8) | (20 + (c & 255) * 0.21)) >>> 0;
  }
  // 回転(a, 中心ox,oy)と平行移動(tx,ty)。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function toX(x, y) { return (P + 0.5 + OX + TX + (x - OX) * CA - (y - OY) * SA) * Z; }
  function toY(x, y) { return (P + 0.5 + OY + TY + (x - OX) * SA + (y - OY) * CA) * Z; }
  function mark(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0, X = toX(x, y), Y = toY(x, y);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(e));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5) / Z - 0.5 - P - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5) / Z - 0.5 - P - OX - TX;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, X, Y);
        if (c) tg[Y * S + X] = c;
      }
    }
  }
  // 塗り方：色の段・単色・関数のいずれか
  function paint(c, tex) {
    if (typeof c === "string" || typeof c === "number") { const k = C(c); return () => k; }
    if (typeof c === "function") return (v, lx, ly, X, Y, t) => C(c(lx, ly, X, Y, v, t));
    if (tex) return (v, lx, ly, X, Y) => tone(c, v + tex(lx, ly, X, Y), X, Y);
    return (v, lx, ly, X, Y) => tone(c, v, X, Y);
  }
  // 画面の上に別の部品を重ね、境目に濃い輪郭を入れる
  function comp() {
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tb[i]) g[i] = tb[i];
        else if (g[i]) {
          const n = tb[i - 1] || tb[i + 1] || tb[i - S] || tb[i + S];
          if (n) g[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) tb.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function begin() { tg = tb; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function layer(fn) {
    if (tg !== g) { fn(); return; }
    begin();
    fn();
    tg = g;
    if (bx1 >= bx0) comp();
  }
  function ell(cx, cy, rx, ry, c, tex) {
    const p = paint(c, tex);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      let v = lit(nx, ny, Math.sqrt(1 - d));
      if (d > 0.68 && nx + ny > 0.45) v += 0.13;
      return p(v, lx, ly, X, Y);
    });
  }
  // 太さの変わる線（円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, tex) {
    const M = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, p = paint(c, tex);
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, X, Y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return 0;
      return p(lit(dx / r, dy / r, Math.sqrt(1 - d)), lx, ly, X, Y, t);
    });
  }
  // 動かない部品は最初に一度だけ描いておく
  function bake(fn) {
    begin();
    fn();
    tg = g;
    const d = new Uint32Array(S * S), idx = [], ring = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tb[i]) { d[i] = tb[i]; idx.push(i); }
        else {
          const n = tb[i - 1] || tb[i + 1] || tb[i - S] || tb[i + S];
          if (n) ring.push(i, ink(n));
        }
      }
    }
    const sp = { d, idx: Int32Array.from(idx), ring, bb: [bx0, by0, bx1, by1] };
    for (let y = by0; y <= by1; y++) tb.fill(0, y * S + bx0, y * S + bx1 + 1);
    return sp;
  }
  function stamp(sp, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), o = oy * S + ox, ring = sp.ring, idx = sp.idx, b = sp.bb;
    const safe = b[0] + ox >= 2 && b[2] + ox <= S - 3 && b[1] + oy >= 2 && b[3] + oy <= S - 3;
    const ok = i => { const x = i % S + ox, y = ((i / S) | 0) + oy; return x >= 2 && x <= S - 3 && y >= 2 && y <= S - 3; };
    for (let k = 0; k < ring.length; k += 2) if ((safe || ok(ring[k])) && g[ring[k] + o]) g[ring[k] + o] = ring[k + 1];
    for (let k = 0; k < idx.length; k++) if (safe || ok(idx[k])) g[idx[k] + o] = sp.d[idx[k]];
  }
  function dot(x, y, c, r = 0.55) {
    const X = toX(x, y), Y = toY(x, y), pr = r * Z, k = C(c);
    const xa = Math.max(2, Math.floor(X - pr)), xb = Math.min(S - 3, Math.ceil(X + pr));
    const ya = Math.max(2, Math.floor(Y - pr)), yb = Math.min(S - 3, Math.ceil(Y + pr));
    mark(xa, ya, xb, yb);
    for (let v = ya; v <= yb; v++) for (let u = xa; u <= xb; u++) if ((u + 0.5 - X) * (u + 0.5 - X) + (v + 0.5 - Y) * (v + 0.5 - Y) <= pr * pr) tg[v * S + u] = k;
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // なめらかな揺らぎ（0〜1）。表を引くだけなので軽い
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const i = (yi & 63) << 6, j = ((yi + 1) & 63) << 6, p = xi & 63, q = (xi + 1) & 63;
    const a = NT[i | p], b = NT[i | q], c = NT[j | p], d = NT[j | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const FUR = R(["#1c0d0a", "#3a1b12", "#5a2c1a", "#7c4226", "#a05f34", "#c88a52"]);
  const BAND = R(["#5c2004", "#97380a", "#d25e10", "#f4871c", "#ffb04a", "#ffdc90"]);
  const fur = (lx, ly) => (sn(lx * 2.3 + ly * 0.5, ly * 0.8) - 0.5) * 0.34 + (sn(lx * 4.1, ly * 3.3) - 0.5) * 0.16;
  const hair = (x, y, dx, dy, c) => {
    for (let k = 0; k <= 4; k++) dot(x + dx * k / 4, y + dy * k / 4 + (k * k) / 40, c, 0.23);
  };
  function leg(h, k, t, ph) {
    layer(() => {
      const bone = (p, q, r0, r1, col, hc, n, seed) => {
        const ux = q[0] - p[0], uy = q[1] - p[1], l = Math.hypot(ux, uy) || 1, nx = -uy / l, ny = ux / l;
        for (let i = 0; i < n; i++) {
          const a = (i + 0.5) / n, s = i % 2 ? 1 : -1, r = lerp(r0, r1, a) * 0.7;
          const j = Math.sin(ph * 6 + i * 1.7 + seed) * 0.35;
          hair(p[0] + ux * a + nx * s * r, p[1] + uy * a + ny * s * r, nx * s * 1.9 + ux / l * 0.9 + j, ny * s * 1.9 + uy / l * 0.9, hc);
        }
        seg(p[0], p[1], q[0], q[1], r0, r1, col, fur);
      };
      bone(h, k, 3.2, 2.6, FUR, "#8a4a2a", 9, h[1]);
      bone(k, t, 2.5, 1.3, FUR, "#a86636", 9, h[0]);
      seg(lerp(k[0], h[0], 0.22), lerp(k[1], h[1], 0.22), lerp(k[0], t[0], 0.2), lerp(k[1], t[1], 0.2), 2.75, 2.75, BAND, fur);
      seg(lerp(k[0], t[0], 0.68), lerp(k[1], t[1], 0.68), lerp(k[0], t[0], 0.77), lerp(k[1], t[1], 0.77), 1.85, 1.75, BAND, fur);
      dot(k[0] - 0.8, k[1] - 1, "#ffdc90", 0.45);
      dot(t[0], t[1] + 0.3, "#150a0c", 1.15);
    });
  }
  const abdomen = bake(() => {
    for (let i = 0; i < 70; i++) {
      const a = i * TAU / 70, c = Math.cos(a), s = Math.sin(a), L = 1.3 + h2(i, 3) * 1.5;
      hair(34 + c * 12.2, 23 + s * 12.2, c * L, s * L, i % 3 ? "#8a4a2a" : "#c88a52");
    }
    ell(34, 23, 13, 13, FUR, (lx, ly) => {
      const a = Math.atan2(ly - 18, lx - 34), r = Math.hypot(lx - 34, ly - 18);
      return (sn(a * 13, r * 0.55) - 0.5) * 0.42 + (sn(lx * 3.4, ly * 3.4) - 0.5) * 0.16;
    });
    for (let i = 0; i < 90; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 90) * 11.6;
      const x = 34 + Math.cos(a) * r, y = 23 + Math.sin(a) * r;
      hair(x, y, Math.cos(a) * 0.9, Math.sin(a) * 0.9 + 0.5, i % 4 === 0 ? "#d89a5c" : i % 4 === 2 ? "#3a1b12" : "#8a4a2a");
    }
    seg(34, 14, 34, 28, 1.3, 2.4, BAND, fur);
    for (let i = 0; i < 6; i++) { hair(33, 16 + i * 2.2, -1.8, 0.7, "#f4871c"); hair(35, 16 + i * 2.2, 1.8, 0.7, "#d25e10"); }
  });
  const thorax = bake(() => {
    for (let i = 0; i < 44; i++) {
      const a = i * TAU / 44, c = Math.cos(a), s = Math.sin(a);
      hair(34 + c * 9.8, 40 + s * 8.8, c * 1.6, s * 1.6, "#a86636");
    }
    ell(34, 40, 10.5, 9.5, FUR, (lx, ly) => {
      const a = Math.atan2(ly - 37, lx - 34), r = Math.hypot(lx - 34, ly - 37);
      return (sn(a * 11, r * 0.7) - 0.5) * 0.4 - (r < 1.4 ? 0.3 : 0);
    });
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI + (i + 0.5) * Math.PI / 9;
      seg(34 + Math.cos(a) * 2, 37 + Math.sin(a) * 2, 34 + Math.cos(a) * 7.5, 37 + Math.sin(a) * 6.5, 0.45, 0.25, "#a05f34");
    }
  });
  function scene(f, ph) {
    for (const s of [-1, 1]) {
      const X = v => 34 + s * v;
      const w = i => Math.sin(ph * 2 + i * 2.4 + (s > 0 ? Math.PI : 0));
      leg([X(5), 30], [X(15), 13 + w(0)], [X(24), 22 + w(0) * 2], ph);
      leg([X(7), 34], [X(19), 25 + w(1)], [X(27), 38 + w(1) * 2], ph);
      leg([X(7), 39], [X(19), 40 + w(2)], [X(24), 55 + w(2) * 1.6], ph);
    }
    stamp(abdomen, 0, Math.sin(ph * 2) * 0.8);
    stamp(thorax);
    for (const s of [-1, 1]) {
      const lift = Math.max(0, Math.sin(ph) * s);
      leg([34 + s * 7, 44], [34 + s * lerp(13, 17, lift), lerp(50, 42, lift)], [34 + s * lerp(11, 22, lift), lerp(61, 47, lift)], ph);
      layer(() => {
        seg(34 + s * 4, 46.5, 34 + s * 4, 52, 3, 2.4, FUR, fur);
        for (let i = 0; i < 5; i++) hair(34 + s * 5.5, 47 + i, s * 1.6, 0.8, "#a86636");
        seg(34 + s * 4, 53, 34 + s * 2.6, 55, 1.5, 1.1, R(["#12080c", "#3a2030", "#7a5060"]));
        seg(34 + s * 2.6, 55, 34 + s * 1.2, 56.2, 1.1, 0.35, R(["#12080c", "#3a2030", "#9a6a78"]));
      });
    }
    for (const s of [-1, 1]) {
      ell(34 + s * 3, 42, 2.3, 2.3, R(["#050307", "#120a16", "#3a2a48", "#8a7aa0"]));
      dot(34 + s * 3 - 0.8, 41.1, "#ffffff", 0.6);
      dot(34 + s * 3 + 0.9, 43, "#6a3c5c", 0.4);
      dot(34 + s * 6.4, 39.6, "#0e0810", 0.9);
      dot(34 + s * 6.1, 39.3, "#e8d8f0", 0.28);
      dot(34 + s * 1.5, 37.6, "#0e0810", 0.75);
      dot(34 + s * 1.3, 37.4, "#ffb04a", 0.3);
    }
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c;
        else {
          const n = g[i - S] || g[i - 1] || g[i + 1] || g[i + S];
          out[i] = n ? ink(n) : 0;
        }
      }
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    post.length = 0;
    xf();
    scene(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return tarantula_hi;
},
function(){
const thunderbird_hi = (() => {
  // 雷鳥の巨霊サンダーバード　12fps・48コマ
  const S = 164, D = 74, Z = S / D, P = (D - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), tb = new Uint32Array(S * S);
  let tg = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [], memo = {};
  const BY = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(k => ((k + 0.5) / 16 - 0.5) * 0.9));
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  function C(h) {
    if (typeof h !== "string") return h;
    let c = memo[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  // 色の段（暗→明）を細かく補間する
  function R(hs, steps = 22) {
    const src = hs.map(C), r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s;
      r[i] = c >>> 0;
    }
    return r;
  }
  function tone(r, v, X, Y) {
    const k = (v * (r.length - 1) + BY[((Y & 3) << 2) | (X & 3)] + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  const lit = (nx, ny, nz) => -0.42 * nx - 0.55 * ny + 0.72 * nz;
  function ink(c) {
    return (0xff000000 | ((24 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.17) << 8) | (20 + (c & 255) * 0.21)) >>> 0;
  }
  // 回転(a, 中心ox,oy)と平行移動(tx,ty)。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function toX(x, y) { return (P + 0.5 + OX + TX + (x - OX) * CA - (y - OY) * SA) * Z; }
  function toY(x, y) { return (P + 0.5 + OY + TY + (x - OX) * SA + (y - OY) * CA) * Z; }
  function mark(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0, X = toX(x, y), Y = toY(x, y);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(e));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5) / Z - 0.5 - P - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5) / Z - 0.5 - P - OX - TX;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, X, Y);
        if (c) tg[Y * S + X] = c;
      }
    }
  }
  // 塗り方：色の段・単色・関数のいずれか
  function paint(c, tex) {
    if (typeof c === "string" || typeof c === "number") { const k = C(c); return () => k; }
    if (typeof c === "function") return (v, lx, ly, X, Y, t) => C(c(lx, ly, X, Y, v, t));
    if (tex) return (v, lx, ly, X, Y) => tone(c, v + tex(lx, ly, X, Y), X, Y);
    return (v, lx, ly, X, Y) => tone(c, v, X, Y);
  }
  // 画面の上に別の部品を重ね、境目に濃い輪郭を入れる
  function comp() {
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tb[i]) g[i] = tb[i];
        else if (g[i]) {
          const n = tb[i - 1] || tb[i + 1] || tb[i - S] || tb[i + S];
          if (n) g[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) tb.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function begin() { tg = tb; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function layer(fn) {
    if (tg !== g) { fn(); return; }
    begin();
    fn();
    tg = g;
    if (bx1 >= bx0) comp();
  }
  function ell(cx, cy, rx, ry, c, tex) {
    const p = paint(c, tex);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      let v = lit(nx, ny, Math.sqrt(1 - d));
      if (d > 0.68 && nx + ny > 0.45) v += 0.13;
      return p(v, lx, ly, X, Y);
    });
  }
  // 太さの変わる線（円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, tex) {
    const M = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, p = paint(c, tex);
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, X, Y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return 0;
      return p(lit(dx / r, dy / r, Math.sqrt(1 - d)), lx, ly, X, Y, t);
    });
  }
  // 多角形（左上が明るく、縁に面取りの明暗）
  function poly(q, c, tex) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < q.length; i++) {
      const v = q[i], w = q[(i + 1) % q.length];
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      area += v[0] * w[1] - w[0] * v[1];
    }
    const bevel = typeof c === "object", p = paint(c, tex), edges = [];
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xj = q[j][0], yj = q[j][1], ux = q[i][0] - xj, uy = q[i][1] - yj, l = Math.hypot(ux, uy) || 1, s = area > 0 ? 1 : -1;
      edges.push([xj, yj, ux, uy, l * l, lit(s * uy / l, -s * ux / l, 0)]);
    }
    shape(a, b, e, f, (lx, ly, X, Y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      let v = 1 - 0.5 * (lx - a) / (e - a + 1) - 0.5 * (ly - b) / (f - b + 1);
      if (bevel) {
        let best = 1.3, k = 0;
        for (let i = 0; i < edges.length; i++) {
          const d = edges[i];
          let t = ((lx - d[0]) * d[2] + (ly - d[1]) * d[3]) / d[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const h = Math.hypot(lx - d[0] - t * d[2], ly - d[1] - t * d[3]);
          if (h < best) { best = h; k = d[5]; }
        }
        v += k * (1.3 - best) * 0.42;
      }
      return p(v, lx, ly, X, Y);
    });
  }
  // 動かない部品は最初に一度だけ描いておく
  function bake(fn) {
    begin();
    fn();
    tg = g;
    const d = new Uint32Array(S * S), idx = [], ring = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tb[i]) { d[i] = tb[i]; idx.push(i); }
        else {
          const n = tb[i - 1] || tb[i + 1] || tb[i - S] || tb[i + S];
          if (n) ring.push(i, ink(n));
        }
      }
    }
    const sp = { d, idx: Int32Array.from(idx), ring, bb: [bx0, by0, bx1, by1] };
    for (let y = by0; y <= by1; y++) tb.fill(0, y * S + bx0, y * S + bx1 + 1);
    return sp;
  }
  function stamp(sp, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), o = oy * S + ox, ring = sp.ring, idx = sp.idx, b = sp.bb;
    const safe = b[0] + ox >= 2 && b[2] + ox <= S - 3 && b[1] + oy >= 2 && b[3] + oy <= S - 3;
    const ok = i => { const x = i % S + ox, y = ((i / S) | 0) + oy; return x >= 2 && x <= S - 3 && y >= 2 && y <= S - 3; };
    for (let k = 0; k < ring.length; k += 2) if ((safe || ok(ring[k])) && g[ring[k] + o]) g[ring[k] + o] = ring[k + 1];
    for (let k = 0; k < idx.length; k++) if (safe || ok(idx[k])) g[idx[k] + o] = sp.d[idx[k]];
  }
  function dot(x, y, c, r = 0.55) {
    const X = toX(x, y), Y = toY(x, y), pr = r * Z, k = C(c);
    const xa = Math.max(2, Math.floor(X - pr)), xb = Math.min(S - 3, Math.ceil(X + pr));
    const ya = Math.max(2, Math.floor(Y - pr)), yb = Math.min(S - 3, Math.ceil(Y + pr));
    mark(xa, ya, xb, yb);
    for (let v = ya; v <= yb; v++) for (let u = xa; u <= xb; u++) if ((u + 0.5 - X) * (u + 0.5 - X) + (v + 0.5 - Y) * (v + 0.5 - Y) <= pr * pr) tg[v * S + u] = k;
  }
  // 輪郭処理の後に重ねる光や粒（画素座標）
  function pix(X, Y, c) {
    if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) post.push(Y * S + X, c);
  }
  function sparkle(x, y, r, c, c2) {
    if (r <= 0) return;
    const X = Math.round(toX(x, y)), Y = Math.round(toY(x, y)), L = Math.round(r * Z * 1.15) + 1;
    const a = C(c), b = C(c2 || c), w = C("#ffffff");
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.35 ? w : k < L * 0.7 ? b : a;
      pix(X - k, Y, col); pix(X + k, Y, col); pix(X, Y - k, col); pix(X, Y + k, col);
      if (k < L * 0.35) { pix(X - k, Y - k, b); pix(X + k, Y - k, b); pix(X - k, Y + k, b); pix(X + k, Y + k, b); }
    }
    pix(X, Y, w);
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const ax = toX(x0, y0), ay = toY(x0, y0), bx = toX(x1, y1), by = toY(x1, y1), k = C(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - w / 2), Y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) pix(X + u, Y + v, k);
    }
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // なめらかな揺らぎ（0〜1）。表を引くだけなので軽い
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const i = (yi & 63) << 6, j = ((yi + 1) & 63) << 6, p = xi & 63, q = (xi + 1) & 63;
    const a = NT[i | p], b = NT[i | q], c = NT[j | p], d = NT[j | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const NAVY = R(["#0b1238", "#152258", "#1f3384", "#2c4cae", "#4472d0", "#74a8ee"]);
  const GOLD = R(["#6c3a04", "#a86c08", "#dc9c12", "#fcc422", "#ffe468", "#fff8c4"]);
  const CLOUD = R(["#2a2446", "#3f385c", "#59527c", "#7a74a0", "#a29cc4", "#d0caea"]);
  const barb = (lx, ly) => (((lx * 1.3 + ly * 2.1) % 3 + 3) % 3 < 1 ? -0.14 : 0.04) + (sn(lx * 1.7, ly * 1.7) - 0.5) * 0.14;
  const WGOLD = [C("#fcc422"), C("#ffe468"), C("#dc9c12"), C("#fff8c4")], CYAN = [C("#2fd0c8"), C("#8cf4e8"), C("#178c98")];
  const tail = bake(() => {
    for (const k of [-1, 0, 1]) {
      const y = 57 - Math.abs(k) * 2;
      seg(34 + k * 2, 45, 34 + k * 9, y + 1, 3, 3.4, NAVY, barb);
      seg(34 + k * 2.6, 47, 34 + k * 8.4, y - 2, 0.5, 0.5, "#74a8ee");
      ell(34 + k * 9, y, 2.5, 2.5, GOLD);
      ell(34 + k * 9, y, 1.2, 1.2, "#2fd0c8");
      dot(34 + k * 9 - 0.4, y - 0.4, "#ffffff", 0.4);
    }
  });
  const body = bake(() => {
    ell(34, 36, 9.2, 12.2, NAVY, (lx, ly) => {
      const row = Math.floor(ly / 2.4), u = ((lx + (row & 1) * 1.6) % 3.2 + 3.2) % 3.2 - 1.6, v = ly - row * 2.4;
      return Math.abs(v - 2 + u * u * 0.45) < 0.4 ? 0.22 : v < 0.6 ? -0.14 : 0;
    });
    poly([[27, 31], [41, 31], [34, 43]], GOLD);
    poly([[29.4, 32.6], [38.6, 32.6], [34, 40.4]], "#7c1018");
    poly([[30.2, 33.1], [37.8, 33.1], [34, 39.4]], R(["#98181c", "#d0342c", "#f86048"]));
    poly([[32.2, 34], [35.8, 34], [34, 37]], GOLD);
    dot(34, 35, "#fff8c4", 0.6);
    for (let i = -2; i <= 2; i++) dot(34 + i * 2.8, 31.7, "#2fd0c8", 0.45);
    for (const s of [-1, 1]) {
      seg(34 + s * 4, 46, 34 + s * 5, 51, 2, 1.6, GOLD, (lx, ly) => (ly % 1.4 < 0.45 ? -0.25 : 0));
      for (const d of [-1.6, 0, 1.6]) {
        seg(34 + s * 5, 51, 34 + s * 5 + d, 53.4, 0.9, 0.6, GOLD);
        dot(34 + s * 5 + d, 54, "#fff8c4", 0.45);
      }
    }
  });
  const head = bake(() => {
    poly([[29, 14], [34, 4.6], [39, 14]], GOLD);
    seg(34, 7, 34, 13, 0.4, 0.4, "#a86c08");
    poly([[26, 18], [25, 9.6], [33, 14]], NAVY);
    poly([[42, 18], [43, 9.6], [35, 14]], NAVY);
    seg(26.4, 12, 30, 15, 0.45, 0.45, "#74a8ee"); seg(41.6, 12, 38, 15, 0.45, 0.45, "#74a8ee");
    ell(34, 20, 8.6, 8.1, NAVY, barb);
    for (const s of [-1, 1]) {
      ell(34 + s * 4, 19, 2.8, 2.2, "#0b1238");
      ell(34 + s * 4, 19, 2.3, 1.8, R(["#c88608", "#ffd828", "#fff8b0"]));
      ell(34 + s * 3.6, 19.1, 0.9, 1.2, "#251728");
      dot(34 + s * 3.9 - 0.3, 18.4, "#ffffff", 0.4);
      seg(34 + s * 1.8, 15.6, 34 + s * 7.2, 16.4, 0.95, 0.55, GOLD);
      dot(34 + s * 6.5, 22.5, "#2fd0c8", 0.55); dot(34 + s * 5.6, 23.8, "#2fd0c8", 0.45);
    }
  });
  const beak = bake(() => {
    poly([[30, 22], [38, 22], [36, 27], [34, 30.4], [32, 27]], GOLD);
    seg(32.2, 25.6, 35.8, 25.6, 0.4, 0.4, "#6c3a04");
    seg(34, 22.6, 34, 25, 0.35, 0.35, "#fff8c4");
    dot(34, 28.4, "#a86c08", 0.6);
    dot(32.4, 23.6, "#6c3a04", 0.4); dot(35.6, 23.6, "#6c3a04", 0.4);
  });
  function scene(f, ph) {
    const flap = Math.sin(ph * 2), bob = -flap * 1.5, dy = flap * 7;
    // 雷雲
    for (const [x, y, r] of [[13, 54, 6], [21, 57, 5], [55, 54, 6], [47, 57, 5]]) {
      const q = r + Math.sin(ph * 2 + x) * 0.8;
      layer(() => ell(x, y, q + 1.5, q * 0.75, CLOUD, (lx, ly) => (sn((lx - x) * 0.7 + 9 + f * 0, (ly - y) * 0.9 + x) - 0.5) * 0.3));
    }
    for (const s of [-1, 1]) {
      const X = v => 34 + s * v;
      layer(() => {
        poly([[X(5), 28 + bob], [X(16), 17 + bob + dy * 0.4], [X(30), 9 + dy], [X(29), 19 + dy], [X(31), 22 + dy],
          [X(25), 25 + dy * 0.8], [X(27), 31 + dy * 0.8], [X(20), 31 + dy * 0.6], [X(21), 39 + dy * 0.6], [X(14), 37 + dy * 0.3],
          [X(13), 45 + dy * 0.2], [X(5), 40 + bob]], (lx, ly, px, py) => {
          const u = Math.abs(lx - 34), wy = ly - dy * clamp((u - 5) / 24) - bob * clamp(1 - u / 20);
          const edge = 24 - u * 0.5, z = Math.abs((u % 6) - 3), k = (px + py) & 1;
          const d1 = wy - edge - 4 - z, d2 = wy - edge - 10 - z;
          if (d1 > 0 && d1 < 4) return d1 < 0.9 ? WGOLD[3] : d1 > 3.1 ? WGOLD[2] : WGOLD[u % 12 < 6 ? 0 : 1];
          if (d2 > 0 && d2 < 2) return d2 < 0.7 ? CYAN[1] : d2 > 1.4 ? CYAN[2] : CYAN[0];
          const fz = ((u * 1.0 + (wy - edge) * 0.35) % 3.4 + 3.4) % 3.4;
          let v = (wy < edge - 5 ? 0.85 : wy < edge - 2 ? 0.66 : 0.44) - (fz < 0.55 ? 0.3 : fz < 1.2 ? -0.14 : 0);
          if (d1 > -0.9 && d1 <= 0) v = 0.1;
          if (d2 > -0.9 && d2 <= 0) v = 0.1;
          return tone(NAVY, v + (k ? 0.02 : -0.02), px, py);
        });
        seg(X(5.5), 29 + bob, X(16), 18.2 + bob + dy * 0.4, 1.3, 1.1, GOLD);
        seg(X(16), 18.2 + bob + dy * 0.4, X(29), 10.4 + dy, 1.1, 0.5, GOLD);
      });
    }
    stamp(tail, 0, bob);
    stamp(body, 0, bob);
    stamp(head, 0, bob);
    stamp(beak, 0, bob);
    // 稲妻
    const k = f % 12;
    if (k < 6) {
      const side = Math.floor(f / 12) % 2 ? 1 : -1, s = k < 3 ? side : -side;
      const X = v => 34 + s * v;
      const pts = [[X(20), 38], [X(23), 41.5], [X(25.5), 44], [X(22.8), 44.6], [X(21), 45.2], [X(25), 48.6], [X(28), 52]];
      for (let i = 0; i < 6; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], "#f4a818", 5);
      for (let i = 0; i < 6; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], "#ffe468", 3);
      for (let i = 0; i < 6; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], k % 3 === 0 ? "#ffffff" : "#fff8c4", 1);
      line(pts[2][0], pts[2][1], X(29.5), 46.5, "#ffe468", 2);
      sparkle(34 - side * 23, 6, 2, "#f4a818", "#ffe468");
    }
    for (let i = 0; i < 6; i++) {
      if ((f + i * 5) % 12 > 3) continue;
      const x = [8, 16, 26, 44, 52, 60][i], y = 52 + (i % 3) * 2;
      line(x, y, x + 1.5, y + 1.5, "#fff8c4", 1); line(x + 1.5, y + 1.5, x + 0.5, y + 3, "#ffe468", 1);
    }
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c;
        else {
          const n = g[i - S] || g[i - 1] || g[i + 1] || g[i + S];
          out[i] = n ? ink(n) : 0;
        }
      }
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    post.length = 0;
    xf();
    scene(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return thunderbird_hi;
},
function(){
const thai_dancer_hi = (() => {
  // タイ古典舞踊家　12fps・48コマ
  const S = 164, D = 72, Z = S / D, P = (D - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), tb = new Uint32Array(S * S);
  let tg = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [], memo = {};
  const BY = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(k => ((k + 0.5) / 16 - 0.5) * 0.9));
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  function C(h) {
    if (typeof h !== "string") return h;
    let c = memo[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  // 色の段（暗→明）を細かく補間する
  function R(hs, steps = 22) {
    const src = hs.map(C), r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s;
      r[i] = c >>> 0;
    }
    return r;
  }
  function tone(r, v, X, Y) {
    const k = (v * (r.length - 1) + BY[((Y & 3) << 2) | (X & 3)] + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  const lit = (nx, ny, nz) => -0.42 * nx - 0.55 * ny + 0.72 * nz;
  function ink(c) {
    return (0xff000000 | ((24 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.17) << 8) | (20 + (c & 255) * 0.21)) >>> 0;
  }
  // 回転(a, 中心ox,oy)と平行移動(tx,ty)。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function toX(x, y) { return (P + 0.5 + OX + TX + (x - OX) * CA - (y - OY) * SA) * Z; }
  function toY(x, y) { return (P + 0.5 + OY + TY + (x - OX) * SA + (y - OY) * CA) * Z; }
  function mark(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0, X = toX(x, y), Y = toY(x, y);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(e));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5) / Z - 0.5 - P - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5) / Z - 0.5 - P - OX - TX;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, X, Y);
        if (c) tg[Y * S + X] = c;
      }
    }
  }
  // 塗り方：色の段・単色・関数のいずれか
  function paint(c, tex) {
    if (typeof c === "string" || typeof c === "number") { const k = C(c); return () => k; }
    if (typeof c === "function") return (v, lx, ly, X, Y, t) => C(c(lx, ly, X, Y, v, t));
    if (tex) return (v, lx, ly, X, Y) => tone(c, v + tex(lx, ly, X, Y), X, Y);
    return (v, lx, ly, X, Y) => tone(c, v, X, Y);
  }
  // 画面の上に別の部品を重ね、境目に濃い輪郭を入れる
  function comp() {
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tb[i]) g[i] = tb[i];
        else if (g[i]) {
          const n = tb[i - 1] || tb[i + 1] || tb[i - S] || tb[i + S];
          if (n) g[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) tb.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function begin() { tg = tb; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function layer(fn) {
    if (tg !== g) { fn(); return; }
    begin();
    fn();
    tg = g;
    if (bx1 >= bx0) comp();
  }
  function ell(cx, cy, rx, ry, c, tex) {
    const p = paint(c, tex);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      let v = lit(nx, ny, Math.sqrt(1 - d));
      if (d > 0.68 && nx + ny > 0.45) v += 0.13;
      return p(v, lx, ly, X, Y);
    });
  }
  // 太さの変わる線（円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, tex) {
    const M = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, p = paint(c, tex);
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, X, Y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return 0;
      return p(lit(dx / r, dy / r, Math.sqrt(1 - d)), lx, ly, X, Y, t);
    });
  }
  // 多角形（左上が明るく、縁に面取りの明暗）
  function poly(q, c, tex) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < q.length; i++) {
      const v = q[i], w = q[(i + 1) % q.length];
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      area += v[0] * w[1] - w[0] * v[1];
    }
    const bevel = typeof c === "object", p = paint(c, tex), edges = [];
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xj = q[j][0], yj = q[j][1], ux = q[i][0] - xj, uy = q[i][1] - yj, l = Math.hypot(ux, uy) || 1, s = area > 0 ? 1 : -1;
      edges.push([xj, yj, ux, uy, l * l, lit(s * uy / l, -s * ux / l, 0)]);
    }
    shape(a, b, e, f, (lx, ly, X, Y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      let v = 1 - 0.5 * (lx - a) / (e - a + 1) - 0.5 * (ly - b) / (f - b + 1);
      if (bevel) {
        let best = 1.3, k = 0;
        for (let i = 0; i < edges.length; i++) {
          const d = edges[i];
          let t = ((lx - d[0]) * d[2] + (ly - d[1]) * d[3]) / d[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const h = Math.hypot(lx - d[0] - t * d[2], ly - d[1] - t * d[3]);
          if (h < best) { best = h; k = d[5]; }
        }
        v += k * (1.3 - best) * 0.42;
      }
      return p(v, lx, ly, X, Y);
    });
  }
  // 面取りした角丸の箱
  function box(x, y, w, h, c, tex, rad = 1.2) {
    const x0 = x - 0.5, y0 = y - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh, p = paint(c, tex);
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, X, Y) => {
      const qx = Math.abs(lx - cx) - hw + rad, qy = Math.abs(ly - cy) - hh + rad;
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > rad) return 0;
      let v = 0.56 - (lx - cx) / w * 0.14 - (ly - cy) / h * 0.24;
      if (ly - y0 < 1.1 || lx - x0 < 0.9) v += 0.24;
      if (y0 + h - ly < 1.5 || x0 + w - lx < 1.2) v -= 0.32;
      return p(v, lx, ly, X, Y);
    });
  }
  // 動かない部品は最初に一度だけ描いておく
  function bake(fn) {
    begin();
    fn();
    tg = g;
    const d = new Uint32Array(S * S), idx = [], ring = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tb[i]) { d[i] = tb[i]; idx.push(i); }
        else {
          const n = tb[i - 1] || tb[i + 1] || tb[i - S] || tb[i + S];
          if (n) ring.push(i, ink(n));
        }
      }
    }
    const sp = { d, idx: Int32Array.from(idx), ring, bb: [bx0, by0, bx1, by1] };
    for (let y = by0; y <= by1; y++) tb.fill(0, y * S + bx0, y * S + bx1 + 1);
    return sp;
  }
  function stamp(sp, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), o = oy * S + ox, ring = sp.ring, idx = sp.idx, b = sp.bb;
    const safe = b[0] + ox >= 2 && b[2] + ox <= S - 3 && b[1] + oy >= 2 && b[3] + oy <= S - 3;
    const ok = i => { const x = i % S + ox, y = ((i / S) | 0) + oy; return x >= 2 && x <= S - 3 && y >= 2 && y <= S - 3; };
    for (let k = 0; k < ring.length; k += 2) if ((safe || ok(ring[k])) && g[ring[k] + o]) g[ring[k] + o] = ring[k + 1];
    for (let k = 0; k < idx.length; k++) if (safe || ok(idx[k])) g[idx[k] + o] = sp.d[idx[k]];
  }
  function dot(x, y, c, r = 0.55) {
    const X = toX(x, y), Y = toY(x, y), pr = r * Z, k = C(c);
    const xa = Math.max(2, Math.floor(X - pr)), xb = Math.min(S - 3, Math.ceil(X + pr));
    const ya = Math.max(2, Math.floor(Y - pr)), yb = Math.min(S - 3, Math.ceil(Y + pr));
    mark(xa, ya, xb, yb);
    for (let v = ya; v <= yb; v++) for (let u = xa; u <= xb; u++) if ((u + 0.5 - X) * (u + 0.5 - X) + (v + 0.5 - Y) * (v + 0.5 - Y) <= pr * pr) tg[v * S + u] = k;
  }
  // 輪郭処理の後に重ねる光や粒（画素座標）
  function pix(X, Y, c) {
    if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) post.push(Y * S + X, c);
  }
  function sparkle(x, y, r, c, c2) {
    if (r <= 0) return;
    const X = Math.round(toX(x, y)), Y = Math.round(toY(x, y)), L = Math.round(r * Z * 1.15) + 1;
    const a = C(c), b = C(c2 || c), w = C("#ffffff");
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.35 ? w : k < L * 0.7 ? b : a;
      pix(X - k, Y, col); pix(X + k, Y, col); pix(X, Y - k, col); pix(X, Y + k, col);
      if (k < L * 0.35) { pix(X - k, Y - k, b); pix(X + k, Y - k, b); pix(X - k, Y + k, b); pix(X + k, Y + k, b); }
    }
    pix(X, Y, w);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // なめらかな揺らぎ（0〜1）。表を引くだけなので軽い
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const i = (yi & 63) << 6, j = ((yi + 1) & 63) << 6, p = xi & 63, q = (xi + 1) & 63;
    const a = NT[i | p], b = NT[i | q], c = NT[j | p], d = NT[j | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const GOLD = R(["#5c2e04", "#9a5c08", "#cc8e14", "#f4b820", "#ffdc58", "#fff6b4"]);
  const GRN = R(["#052a1e", "#0a4630", "#106640", "#1c8c58", "#36b474", "#74dca0"]);
  const SKIN = R(["#7c3c28", "#a85c3c", "#cc8056", "#e8a474", "#f8c494", "#ffe0bc"]);
  const goldGrain = (lx, ly) => (sn(lx * 2.6, ly * 2.6) - 0.5) * 0.2 + ((lx + ly) % 2.2 < 0.5 ? 0.1 : 0);
  const G1 = C("#ffdc58"), G2 = C("#cc8e14"), G3 = C("#fff6b4"), G4 = C("#9a5c08"), RUBY = C("#d0342c"), EM = C("#36b474");
  const skirt = bake(() => {
    poly([[27, 42], [41, 42], [47, 58], [50, 61.4], [18, 61.4], [21, 58]], (lx, ly, px, py) => {
      if (ly > 56.6) {
        if (ly < 57.4 || ly > 60.6) return G4;
        const u = ((lx % 3) + 3) % 3, d = Math.abs(u - 1.5) + Math.abs(ly - 59);
        return d < 0.6 ? RUBY : d < 1.4 ? G3 : d < 2 ? G1 : G2;
      }
      const c = Math.abs(lx - 34);
      if (c < 2.9) {
        if (c > 2.2) return G4;
        const d = Math.abs(((ly % 3) + 3) % 3 - 1.5) + c * 0.7;
        return d < 0.7 ? RUBY : d < 1.3 ? G3 : d < 2 ? G1 : G2;
      }
      const a = (lx + ly) % 4.6, b = (lx - ly + 92) % 4.6, fold = Math.sin((lx - 34) * 0.95 / (1 + (ly - 42) * 0.04));
      if ((a < 0.5 || b < 0.5) && h2(px, py) > 0.25) return fold > 0 ? G1 : G2;
      if (Math.abs(a - 2.5) < 0.55 && Math.abs(b - 2.5) < 0.55) return G3;
      return tone(GRN, 0.6 - (lx - 34) / 42 + fold * 0.2 - (ly < 44 ? 0.2 : 0), px, py);
    });
    for (let i = 0; i < 9; i++) ell(19.5 + i * 3.6, 61.6, 1, 1, GOLD);
  });
  const feet = bake(() => {
    for (const s of [-1, 1]) {
      ell(34 + s * 5, 62.4, 4.1, 1.9, SKIN);
      for (let i = 0; i < 3; i++) seg(34 + s * (6.5 + i), 62.8, 34 + s * (6.9 + i), 63.4, 0.25, 0.25, "#a85c3c");
      seg(34 + s * 2.4, 61.6, 34 + s * 5.6, 61.4, 0.55, 0.55, GOLD);
    }
  });
  const torso = bake(() => {
    poly([[27, 29], [41, 29], [39, 43], [29, 43]], GRN, (lx, ly) => (sn(lx * 1.8, ly * 1.8) - 0.5) * 0.24);
    seg(28, 30, 39, 42, 2, 2, GOLD, (lx, ly) => ((lx - ly + 60) % 1.8 < 0.5 ? -0.25 : 0.05));
    seg(27.6, 31.6, 37.4, 42.4, 0.3, 0.3, "#5c2e04");
    box(27.6, 41, 13.8, 4.2, GOLD, goldGrain);
    for (let i = 0; i < 6; i++) dot(29 + i * 2.2, 42.6, i % 2 ? "#36b474" : "#9a5c08", 0.55);
    ell(34, 43, 2.3, 2.3, GOLD);
    ell(34, 43, 1.4, 1.4, R(["#60041c", "#d0342c", "#ff8c80"]));
    dot(33.6, 42.6, "#ffffff", 0.35);
    for (let i = 0; i < 5; i++) { seg(30 + i * 2, 45, 30 + i * 2, 46.4, 0.4, 0.4, "#f4b820"); dot(30 + i * 2, 47, "#fff6b4", 0.55); }
  });
  const collar = bake(() => {
    ell(34, 31, 8.8, 3.8, GOLD, goldGrain);
    ell(34, 29.6, 4, 1.7, SKIN);
    for (let i = -3; i <= 3; i++) {
      const x = 34 + i * 2.2, y = 33.2 - Math.abs(i) * 0.55;
      ell(x, y, 0.95, 0.95, i % 2 ? R(["#60041c", "#d0342c", "#ff8c80"]) : R(["#c8a860", "#fff4ac", "#ffffff"]));
      dot(x, y + 1.6, "#ffdc58", 0.45);
    }
    ell(34, 34.8, 1.5, 1.8, GOLD); dot(34, 34.6, "#36b474", 0.7);
  });
  const face = bake(() => {
    for (const s of [-1, 1]) seg(34 + s * 6.4, 18, 34 + s * 6.8, 25, 1.6, 1.1, R(["#0c0610", "#2a1418", "#54303c"]));
    ell(34, 21, 7, 7.3, SKIN);
    ell(34, 16.4, 6.4, 2.6, R(["#0c0610", "#2a1418", "#54303c"]));
    ell(34, 18.2, 5.8, 1.9, SKIN);
    for (const s of [-1, 1]) {
      seg(34 + s * 1.6, 18.8, 34 + s * 3, 18.4, 0.24, 0.26, "#8c4c34"); seg(34 + s * 3, 18.4, 34 + s * 4.6, 18.9, 0.26, 0.2, "#8c4c34");
      ell(34 + s * 2.9, 21, 1.55, 0.85, "#fff4ec");
      seg(34 + s * 1.5, 20.7, 34 + s * 3, 20.1, 0.24, 0.28, "#2a1418"); seg(34 + s * 3, 20.1, 34 + s * 4.6, 20.4, 0.28, 0.2, "#2a1418");
      dot(34 + s * 2.8, 21, "#2a1418", 0.72);
      dot(34 + s * 2.8 - 0.3, 20.7, "#ffffff", 0.24);
      ell(34 + s * 4.3, 23.1, 1.5, 0.95, R(["#e8786c", "#f8a090", "#ffc0b0"]));
    }
    seg(34.2, 21.2, 34.2, 22.8, 0.28, 0.4, "#cc8056"); dot(33.6, 23.2, "#a85c3c", 0.32);
    seg(32.6, 25, 34, 25.3, 0.42, 0.52, "#c8283c"); seg(34, 25.3, 35.4, 25, 0.52, 0.42, "#c8283c");
    seg(33.3, 25.9, 34.7, 25.9, 0.3, 0.3, "#f07868");
    dot(32.3, 24.6, "#a8283c", 0.3); dot(35.7, 24.6, "#a8283c", 0.3);
    dot(34, 17.3, "#d0342c", 0.55);
  });
  const crown = bake(() => {
    for (const s of [-1, 1]) {
      poly([[34 + s * 6, 17], [34 + s * 10.4, 12.4], [34 + s * 8.6, 17.6], [34 + s * 8, 23]], GOLD);
      seg(34 + s * 7, 18, 34 + s * 9.4, 14, 0.3, 0.3, "#fff6b4");
    }
    ell(34, 15, 8.6, 3.1, GOLD, goldGrain);
    ell(34, 12.5, 6.1, 2.9, GOLD, goldGrain);
    ell(34, 10, 4.1, 2.5, GOLD, goldGrain);
    seg(34, 9, 34, 3.6, 2.2, 0.45, GOLD, (lx, ly) => (ly % 1.6 < 0.45 ? -0.35 : 0.05));
    dot(34, 2.8, "#fff6b4", 0.7);
    for (let i = -3; i <= 3; i++) poly([[34 + i * 2.3 - 1, 14.4 + i * i * 0.08], [34 + i * 2.3, 12.4 + i * i * 0.14], [34 + i * 2.3 + 1, 14.4 + i * i * 0.08]], "#ffdc58");
    seg(26.4, 16, 41.6, 16, 0.5, 0.5, "#9a5c08");
    ell(34, 15.4, 1.4, 1.4, R(["#60041c", "#d0342c", "#ff8c80"]));
    for (const x of [29.6, 38.4]) ell(x, 15.3, 1, 1, R(["#08402c", "#36b474", "#a0f0c0"]));
    for (let i = -3; i <= 3; i++) dot(34 + i * 2.1, 17.2, "#fff6b4", 0.35);
  });
  const hairline = (p, q, c) => seg(p[0], p[1], q[0], q[1], 0.28, 0.24, c);
  function hand(x, y, s, flip) {
    layer(() => {
      ell(x, y, 2.6, 2.7, SKIN);
      for (let i = 0; i < 4; i++) {
        const mx = x + s * (2 + i * 0.3), my = y - 4.4 + i * 1.7 + flip * 1.5;
        const tx = mx + s * (2.6 - flip), ty = my - 3 - flip * 1.5;
        layer(() => {
          seg(x + s * 0.4, y - 1.4 + i * 0.8, mx, my, 0.95, 0.82, SKIN);
          seg(mx, my, tx, ty, 0.82, 0.48, SKIN);
          seg(tx, ty, tx + s * (0.9 - flip * 0.3), ty - 1.2, 0.45, 0.2, "#ffdc58");
        });
      }
      seg(x - s * 0.4, y + 0.4, x - s * 1.4, y - 4.2, 1.05, 0.65, SKIN);
      dot(x - s * 1.5, y - 4.6, "#ffdc58", 0.45);
      dot(x, y, "#ffdc58", 0.55);
    });
  }
  function scene(f, ph) {
    const sw = Math.sin(ph) * 1.5, w = Math.sin(ph * 2);
    stamp(skirt);
    stamp(feet);
    stamp(torso, sw * 0.7, 0);
    stamp(collar, sw, 0);
    for (const s of [-1, 1]) {
      const m = w * s, sx = 34 + sw + s * 7, ex = 34 + s * 17, ey = 39 + m * 2, hx = 34 + s * 21, hy = 29 + m * 6;
      layer(() => {
        seg(sx, 31, ex, ey, 2.6, 2.1, SKIN);
        seg(ex, ey, hx, hy + 2, 2.1, 1.5, SKIN);
        for (const [a, b, p, q, r] of [[sx, 31, ex, ey, 2.75], [ex, ey, hx, hy + 2, 2.3]]) {
          const t = r > 2.5 ? 0.54 : 0.74;
          seg(lerp(a, p, t), lerp(b, q, t), lerp(a, p, t + 0.14), lerp(b, q, t + 0.14), r, r, GOLD, goldGrain);
          hairline([lerp(a, p, t + 0.07) - 1, lerp(b, q, t + 0.07)], [lerp(a, p, t + 0.07) + 1, lerp(b, q, t + 0.07)], "#9a5c08");
          dot(lerp(a, p, t + 0.07), lerp(b, q, t + 0.07), r > 2.5 ? "#d0342c" : "#36b474", 0.6);
        }
      });
      layer(() => {
        poly([[sx - s * 1, 27], [sx + s * 6.4, 25.4], [sx + s * 4, 28.6], [sx + s * 2, 33]], GOLD);
        hairline([sx + s * 0.4, 28.4], [sx + s * 5, 26.4], "#fff6b4");
        dot(sx + s * 1.8, 29.4, "#d0342c", 0.55);
      });
      hand(hx, hy, s, m * 0.8);
    }
    const hx = 34 + sw;
    seg(hx, 27, hx, 29.4, 2.4, 2.6, SKIN);
    stamp(face, sw, 0);
    stamp(crown, sw, 0);
    for (const s of [-1, 1]) {
      const ex = hx + s * 7.8 + Math.sin(ph * 3 + s) * 0.5;
      layer(() => {
        seg(hx + s * 7.4, 21.6, ex, 24, 0.3, 0.3, "#cc8e14");
        ell(ex, 25.2 + Math.sin(ph * 3) * 0.3, 1.3, 1.9, GOLD);
        dot(ex, 27.8, "#ffdc58", 0.45);
      });
    }
    const sp = [[hx, 3], [13, 22], [55, 20], [34, 59], [hx + 8, 12]];
    const i = Math.floor(f / 8) % sp.length;
    sparkle(sp[i][0], sp[i][1] + 1, [0, 1, 2, 3, 2, 1, 0, 0][f % 8], "#f4b820", "#ffdc58");
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c;
        else {
          const n = g[i - S] || g[i - 1] || g[i + 1] || g[i + S];
          out[i] = n ? ink(n) : 0;
        }
      }
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    post.length = 0;
    xf();
    scene(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return thai_dancer_hi;
},
function(){
const turban_jewel_hi = (() => {
  // 宝石飾りのターバン　12fps・48コマ
  const S = 164, D = 68, Z = S / D, P = (D - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), tb = new Uint32Array(S * S);
  let tg = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [], memo = {};
  const BY = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(k => ((k + 0.5) / 16 - 0.5) * 0.9));
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  function C(h) {
    if (typeof h !== "string") return h;
    let c = memo[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  // 色の段（暗→明）を細かく補間する
  function R(hs, steps = 22) {
    const src = hs.map(C), r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s;
      r[i] = c >>> 0;
    }
    return r;
  }
  function tone(r, v, X, Y) {
    const k = (v * (r.length - 1) + BY[((Y & 3) << 2) | (X & 3)] + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  const lit = (nx, ny, nz) => -0.42 * nx - 0.55 * ny + 0.72 * nz;
  function ink(c) {
    return (0xff000000 | ((24 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.17) << 8) | (20 + (c & 255) * 0.21)) >>> 0;
  }
  // 回転(a, 中心ox,oy)と平行移動(tx,ty)。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function toX(x, y) { return (P + 0.5 + OX + TX + (x - OX) * CA - (y - OY) * SA) * Z; }
  function toY(x, y) { return (P + 0.5 + OY + TY + (x - OX) * SA + (y - OY) * CA) * Z; }
  function mark(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0, X = toX(x, y), Y = toY(x, y);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(e));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5) / Z - 0.5 - P - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5) / Z - 0.5 - P - OX - TX;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, X, Y);
        if (c) tg[Y * S + X] = c;
      }
    }
  }
  // 塗り方：色の段・単色・関数のいずれか
  function paint(c, tex) {
    if (typeof c === "string" || typeof c === "number") { const k = C(c); return () => k; }
    if (typeof c === "function") return (v, lx, ly, X, Y, t) => C(c(lx, ly, X, Y, v, t));
    if (tex) return (v, lx, ly, X, Y) => tone(c, v + tex(lx, ly, X, Y), X, Y);
    return (v, lx, ly, X, Y) => tone(c, v, X, Y);
  }
  // 画面の上に別の部品を重ね、境目に濃い輪郭を入れる
  function comp() {
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tb[i]) g[i] = tb[i];
        else if (g[i]) {
          const n = tb[i - 1] || tb[i + 1] || tb[i - S] || tb[i + S];
          if (n) g[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) tb.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function begin() { tg = tb; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function layer(fn) {
    if (tg !== g) { fn(); return; }
    begin();
    fn();
    tg = g;
    if (bx1 >= bx0) comp();
  }
  function ell(cx, cy, rx, ry, c, tex) {
    const p = paint(c, tex);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      let v = lit(nx, ny, Math.sqrt(1 - d));
      if (d > 0.68 && nx + ny > 0.45) v += 0.13;
      return p(v, lx, ly, X, Y);
    });
  }
  // 太さの変わる線（円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, tex) {
    const M = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, p = paint(c, tex);
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, X, Y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return 0;
      return p(lit(dx / r, dy / r, Math.sqrt(1 - d)), lx, ly, X, Y, t);
    });
  }
  // 多角形（左上が明るく、縁に面取りの明暗）
  function poly(q, c, tex) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < q.length; i++) {
      const v = q[i], w = q[(i + 1) % q.length];
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      area += v[0] * w[1] - w[0] * v[1];
    }
    const bevel = typeof c === "object", p = paint(c, tex), edges = [];
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xj = q[j][0], yj = q[j][1], ux = q[i][0] - xj, uy = q[i][1] - yj, l = Math.hypot(ux, uy) || 1, s = area > 0 ? 1 : -1;
      edges.push([xj, yj, ux, uy, l * l, lit(s * uy / l, -s * ux / l, 0)]);
    }
    shape(a, b, e, f, (lx, ly, X, Y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      let v = 1 - 0.5 * (lx - a) / (e - a + 1) - 0.5 * (ly - b) / (f - b + 1);
      if (bevel) {
        let best = 1.3, k = 0;
        for (let i = 0; i < edges.length; i++) {
          const d = edges[i];
          let t = ((lx - d[0]) * d[2] + (ly - d[1]) * d[3]) / d[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const h = Math.hypot(lx - d[0] - t * d[2], ly - d[1] - t * d[3]);
          if (h < best) { best = h; k = d[5]; }
        }
        v += k * (1.3 - best) * 0.42;
      }
      return p(v, lx, ly, X, Y);
    });
  }
  // 動かない部品は最初に一度だけ描いておく
  function bake(fn) {
    begin();
    fn();
    tg = g;
    const d = new Uint32Array(S * S), idx = [], ring = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tb[i]) { d[i] = tb[i]; idx.push(i); }
        else {
          const n = tb[i - 1] || tb[i + 1] || tb[i - S] || tb[i + S];
          if (n) ring.push(i, ink(n));
        }
      }
    }
    const sp = { d, idx: Int32Array.from(idx), ring, bb: [bx0, by0, bx1, by1] };
    for (let y = by0; y <= by1; y++) tb.fill(0, y * S + bx0, y * S + bx1 + 1);
    return sp;
  }
  function stamp(sp, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), o = oy * S + ox, ring = sp.ring, idx = sp.idx, b = sp.bb;
    const safe = b[0] + ox >= 2 && b[2] + ox <= S - 3 && b[1] + oy >= 2 && b[3] + oy <= S - 3;
    const ok = i => { const x = i % S + ox, y = ((i / S) | 0) + oy; return x >= 2 && x <= S - 3 && y >= 2 && y <= S - 3; };
    for (let k = 0; k < ring.length; k += 2) if ((safe || ok(ring[k])) && g[ring[k] + o]) g[ring[k] + o] = ring[k + 1];
    for (let k = 0; k < idx.length; k++) if (safe || ok(idx[k])) g[idx[k] + o] = sp.d[idx[k]];
  }
  function dot(x, y, c, r = 0.55) {
    const X = toX(x, y), Y = toY(x, y), pr = r * Z, k = C(c);
    const xa = Math.max(2, Math.floor(X - pr)), xb = Math.min(S - 3, Math.ceil(X + pr));
    const ya = Math.max(2, Math.floor(Y - pr)), yb = Math.min(S - 3, Math.ceil(Y + pr));
    mark(xa, ya, xb, yb);
    for (let v = ya; v <= yb; v++) for (let u = xa; u <= xb; u++) if ((u + 0.5 - X) * (u + 0.5 - X) + (v + 0.5 - Y) * (v + 0.5 - Y) <= pr * pr) tg[v * S + u] = k;
  }
  // 輪郭処理の後に重ねる光や粒（画素座標）
  function pix(X, Y, c) {
    if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) post.push(Y * S + X, c);
  }
  function sparkle(x, y, r, c, c2) {
    if (r <= 0) return;
    const X = Math.round(toX(x, y)), Y = Math.round(toY(x, y)), L = Math.round(r * Z * 1.15) + 1;
    const a = C(c), b = C(c2 || c), w = C("#ffffff");
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.35 ? w : k < L * 0.7 ? b : a;
      pix(X - k, Y, col); pix(X + k, Y, col); pix(X, Y - k, col); pix(X, Y + k, col);
      if (k < L * 0.35) { pix(X - k, Y - k, b); pix(X + k, Y - k, b); pix(X - k, Y + k, b); pix(X + k, Y + k, b); }
    }
    pix(X, Y, w);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // なめらかな揺らぎ（0〜1）。表を引くだけなので軽い
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const i = (yi & 63) << 6, j = ((yi + 1) & 63) << 6, p = xi & 63, q = (xi + 1) & 63;
    const a = NT[i | p], b = NT[i | q], c = NT[j | p], d = NT[j | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const PUR = R(["#190830", "#2a0f52", "#411978", "#5c28a0", "#7c42c4", "#a268e2", "#cc9cf6"], 28);
  const GOLD = R(["#5c2e04", "#9a5c08", "#cc8e14", "#f4b820", "#ffdc58", "#fff6b4"]);
  const RUBY = R(["#3c0210", "#6c0620", "#a80c2c", "#e01c42", "#ff5464", "#ffb0b4"]);
  // 布の土台（ひだと織り目）
  function cloth(cx, cy, rx, ry, a, off) {
    ell(cx, cy, rx, ry, (lx, ly, px, py) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const v = lit(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
      const bend = (lx - cx) * (lx - cx) / (rx * 4);
      const s = (((ly - cy) + a * (lx - cx) - bend + off) % 6 + 6) % 6;
      const fold = s < 0.7 ? -0.34 : s < 1.5 ? 0.08 : s < 3 ? 0.18 - (s - 1.5) * 0.06 : -(s - 3) * 0.06;
      const weave = ((px + py * 2) % 4 === 0 ? -0.07 : 0) + ((px * 2 - py) % 5 === 0 ? 0.05 : 0);
      return tone(PUR, v * 0.72 + 0.16 + fold + weave + (nx + ny > 0.8 && nx * nx + ny * ny > 0.78 ? 0.14 : 0), px, py);
    });
  }
  const wrap = bake(() => {
    layer(() => cloth(34, 40, 26, 19, 0.45, 0));
    layer(() => cloth(23, 43, 16, 11, -0.6, 2));
    layer(() => cloth(45, 43, 16, 11, 0.6, 4));
    layer(() => {
      poly([[9, 47], [20, 50], [34, 52], [48, 50], [59, 47], [57, 56], [46, 60], [34, 61.4], [22, 60], [11, 56]], (lx, ly, px, py) => {
        const s = ((ly + Math.abs(lx - 34) * 0.2) % 4.4 + 4.4) % 4.4;
        const v = 0.72 - (lx - 9) / 110 - (ly - 47) / 40 + (s < 0.7 ? -0.3 : s < 1.6 ? 0.16 : 0);
        return tone(PUR, v + ((px + py * 2) % 4 === 0 ? -0.07 : 0), px, py);
      });
      for (let x = 12; x <= 56; x += 2.2) dot(x, 57.6 - Math.abs(x - 34) * 0.17, "#f4b820", 0.34);
    });
  });
  const brooch = bake(() => {
    ell(34, 37, 9.2, 11.2, GOLD, (lx, ly) => (sn(lx * 2.4, ly * 2.4) - 0.5) * 0.2);
    ell(34, 37, 7.6, 9.6, R(["#3e2004", "#7c4a08", "#b07a10"]));
    for (let i = 0; i < 18; i++) {
      const a = i * TAU / 18, x = 34 + Math.cos(a) * 7.7, y = 37 + Math.sin(a) * 9.7;
      ell(x, y, 1.15, 1.15, R(["#8c84a8", "#e8e4f8", "#ffffff"]));
      dot(x - 0.3, y - 0.3, "#ffffff", 0.35);
    }
    ell(34, 37, 6, 8, "#7c4a08");
    ell(34, 37, 5.5, 7.5, RUBY);
    // カット面
    const top = [34, 30.2], rt = [38.4, 34.4], rb = [37.6, 41], bot = [34, 44], lb = [30.4, 41], lt = [29.6, 34.4];
    const t0 = [34, 33], t1 = [36.4, 35.4], t2 = [35.8, 39.6], t3 = [34, 41], t4 = [32.2, 39.6], t5 = [31.6, 35.4];
    const o = [top, rt, rb, bot, lb, lt], n = [t0, t1, t2, t3, t4, t5];
    const fc = ["#f03458", "#a80c2c", "#6c0620", "#8c0a28", "#d01838", "#ff6a7c"];
    for (let i = 0; i < 6; i++) poly([o[i], o[(i + 1) % 6], n[(i + 1) % 6], n[i]], fc[i]);
    poly(n, R(["#8c0a28", "#c8143a", "#ff5464", "#ff98a0"]));
    for (let i = 0; i < 6; i++) seg(o[i][0], o[i][1], n[i][0], n[i][1], 0.22, 0.22, "#ff8490");
    ell(32.4, 33.8, 1.3, 1.7, "#ffffff");
    dot(36, 40.6, "#ffb0b4", 0.7);
    for (const [x, y] of [[34, 26.2], [34, 47.8]]) { ell(x, y, 1.7, 1.7, GOLD); dot(x - 0.4, y - 0.4, "#ffffff", 0.45); }
    for (const s of [-1, 1]) {
      ell(34 + s * 12, 45, 2.5, 2.5, GOLD);
      ell(34 + s * 12, 45, 1.3, 1.3, R(["#08402c", "#22a06c", "#a0f0c8"]));
      for (let i = 0; i < 7; i++) {
        const x = 34 + s * (15 + i * 1.6), y = 46.4 - i * 0.4 + Math.sin(i * 0.9) * 0.3;
        ell(x, y, 0.8, 0.8, R(["#9c94b8", "#f4f0ff", "#ffffff"]));
      }
    }
  });
  function scene(f, ph) {
    const sway = Math.sin(ph) * 4;
    // 白い羽
    layer(() => {
      const at = u => [33 + sway * u * u + u * u * 11, 30 - 25 * u - Math.sin(u * Math.PI)];
      for (let i = 4; i <= 27; i++) {
        const u = i / 27, [x, y] = at(u);
        const wd = Math.sin(u * Math.PI * 0.86) * 8 + 1.5;
        const fl = Math.sin(ph * 2 + i * 0.6) * 0.3;
        if (i !== 12) seg(x, y + 1, x - wd + fl, y - wd * 0.15 + 2, 0.95, 0.34, i % 2 ? "#ffffff" : "#dcdcf8");
        if (i !== 19) seg(x, y + 1, x + wd * 0.65 + fl, y + wd * 0.55 + 1, 0.95, 0.34, i % 2 ? "#c4c4ea" : "#a4a4d0");
      }
      let [px, py] = at(0);
      for (let i = 1; i <= 16; i++) {
        const [x, y] = at(i / 16);
        seg(px, py, x, y, 0.9 - i * 0.03, 0.87 - i * 0.03, "#cc8e14");
        px = x; py = y;
      }
      const [ex, ey] = at(0.82);
      ell(ex, ey + 1, 1.8, 2.2, R(["#10405c", "#1c88a8", "#70e0e8"]));
      ell(ex, ey + 1.3, 0.9, 1.1, "#2a0f52");
    });
    stamp(wrap);
    stamp(brooch);
    const gl = [0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 0, 0][f % 12];
    const sp = [[32, 33], [46, 45], [37, 41], [22, 45]][Math.floor(f / 12)];
    sparkle(sp[0], sp[1], gl, "#f4b820", "#ffdc58");
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c;
        else {
          const n = g[i - S] || g[i - 1] || g[i + 1] || g[i + S];
          out[i] = n ? ink(n) : 0;
        }
      }
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    post.length = 0;
    xf();
    scene(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return turban_jewel_hi;
},
function(){
const volvox_hi = (() => {
  // ボルボックス　12fps・48コマ
  const S = 164, D = 68, Z = S / D, P = (D - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), tb = new Uint32Array(S * S);
  let tg = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [], memo = {};
  const BY = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(k => ((k + 0.5) / 16 - 0.5) * 0.9));
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  function C(h) {
    if (typeof h !== "string") return h;
    let c = memo[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  // 色の段（暗→明）を細かく補間する
  function R(hs, steps = 22) {
    const src = hs.map(C), r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s;
      r[i] = c >>> 0;
    }
    return r;
  }
  function tone(r, v, X, Y) {
    const k = (v * (r.length - 1) + BY[((Y & 3) << 2) | (X & 3)] + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  const lit = (nx, ny, nz) => -0.42 * nx - 0.55 * ny + 0.72 * nz;
  function ink(c) {
    return (0xff000000 | ((24 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.17) << 8) | (20 + (c & 255) * 0.21)) >>> 0;
  }
  // 回転(a, 中心ox,oy)と平行移動(tx,ty)。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function toX(x, y) { return (P + 0.5 + OX + TX + (x - OX) * CA - (y - OY) * SA) * Z; }
  function toY(x, y) { return (P + 0.5 + OY + TY + (x - OX) * SA + (y - OY) * CA) * Z; }
  function mark(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0, X = toX(x, y), Y = toY(x, y);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(e));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5) / Z - 0.5 - P - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5) / Z - 0.5 - P - OX - TX;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, X, Y);
        if (c) tg[Y * S + X] = c;
      }
    }
  }
  // 塗り方：色の段・単色・関数のいずれか
  function paint(c, tex) {
    if (typeof c === "string" || typeof c === "number") { const k = C(c); return () => k; }
    if (typeof c === "function") return (v, lx, ly, X, Y, t) => C(c(lx, ly, X, Y, v, t));
    if (tex) return (v, lx, ly, X, Y) => tone(c, v + tex(lx, ly, X, Y), X, Y);
    return (v, lx, ly, X, Y) => tone(c, v, X, Y);
  }
  // 画面の上に別の部品を重ね、境目に濃い輪郭を入れる
  function comp() {
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tb[i]) g[i] = tb[i];
        else if (g[i]) {
          const n = tb[i - 1] || tb[i + 1] || tb[i - S] || tb[i + S];
          if (n) g[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) tb.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function begin() { tg = tb; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function layer(fn) {
    if (tg !== g) { fn(); return; }
    begin();
    fn();
    tg = g;
    if (bx1 >= bx0) comp();
  }
  function ell(cx, cy, rx, ry, c, tex) {
    const p = paint(c, tex);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      let v = lit(nx, ny, Math.sqrt(1 - d));
      if (d > 0.68 && nx + ny > 0.45) v += 0.13;
      return p(v, lx, ly, X, Y);
    });
  }
  // 動かない部品は最初に一度だけ描いておく
  function bake(fn) {
    begin();
    fn();
    tg = g;
    const d = new Uint32Array(S * S), idx = [], ring = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tb[i]) { d[i] = tb[i]; idx.push(i); }
        else {
          const n = tb[i - 1] || tb[i + 1] || tb[i - S] || tb[i + S];
          if (n) ring.push(i, ink(n));
        }
      }
    }
    const sp = { d, idx: Int32Array.from(idx), ring, bb: [bx0, by0, bx1, by1] };
    for (let y = by0; y <= by1; y++) tb.fill(0, y * S + bx0, y * S + bx1 + 1);
    return sp;
  }
  function stamp(sp, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), o = oy * S + ox, ring = sp.ring, idx = sp.idx, b = sp.bb;
    const safe = b[0] + ox >= 2 && b[2] + ox <= S - 3 && b[1] + oy >= 2 && b[3] + oy <= S - 3;
    const ok = i => { const x = i % S + ox, y = ((i / S) | 0) + oy; return x >= 2 && x <= S - 3 && y >= 2 && y <= S - 3; };
    for (let k = 0; k < ring.length; k += 2) if ((safe || ok(ring[k])) && g[ring[k] + o]) g[ring[k] + o] = ring[k + 1];
    for (let k = 0; k < idx.length; k++) if (safe || ok(idx[k])) g[idx[k] + o] = sp.d[idx[k]];
  }
  function dot(x, y, c, r = 0.55) {
    const X = toX(x, y), Y = toY(x, y), pr = r * Z, k = C(c);
    const xa = Math.max(2, Math.floor(X - pr)), xb = Math.min(S - 3, Math.ceil(X + pr));
    const ya = Math.max(2, Math.floor(Y - pr)), yb = Math.min(S - 3, Math.ceil(Y + pr));
    mark(xa, ya, xb, yb);
    for (let v = ya; v <= yb; v++) for (let u = xa; u <= xb; u++) if ((u + 0.5 - X) * (u + 0.5 - X) + (v + 0.5 - Y) * (v + 0.5 - Y) <= pr * pr) tg[v * S + u] = k;
  }
  // 輪郭処理の後に重ねる光や粒（画素座標）
  function pix(X, Y, c) {
    if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) post.push(Y * S + X, c);
  }
  function glint(x, y, c, s = 2) {
    const X = Math.round(toX(x, y) - s / 2), Y = Math.round(toY(x, y) - s / 2), k = C(c);
    for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) pix(X + u, Y + v, k);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // なめらかな揺らぎ（0〜1）。表を引くだけなので軽い
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const i = (yi & 63) << 6, j = ((yi + 1) & 63) << 6, p = xi & 63, q = (xi + 1) & 63;
    const a = NT[i | p], b = NT[i | q], c = NT[j | p], d = NT[j | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const BALL = R(["#2c8466", "#48a884", "#6cc8a0", "#94e2ba", "#bcf4d0", "#e4fce8"]);
  const INNER = R(["#80c4a8", "#9cd8b8", "#b4e8c8", "#c8f2d6", "#dcfae4", "#eefff2"]);
  const DARK = R(["#032c14", "#08481f", "#10702e", "#229844", "#52c252", "#9cea74", "#d8fcb0"]);
  const shell = bake(() => {
    ell(34, 34, 26, 26, (lx, ly, px, py) => {
      const d = Math.hypot(lx - 34, ly - 34) / 26;
      const v = -(lx - 34) / 26 * 0.4 - (ly - 34) / 26 * 0.5;
      if (d > 0.91) return tone(BALL, 0.45 + v * 0.8 + (d > 0.965 ? -0.12 : 0.08), px, py);
      const q = Math.sin(lx * 1.5) * Math.sin(ly * 1.5 + Math.sin(lx * 0.75) * 1.5);
      return tone(INNER, 0.45 + v + (q > 0.55 ? -0.14 : 0) + (sn(lx * 0.5, ly * 0.5) - 0.5) * 0.16, px, py);
    });
  });
  const cells = [];
  for (let i = 0; i < 130; i++) {
    const y = 1 - 2 * (i + 0.5) / 130, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    cells.push([Math.cos(a) * r, y, Math.sin(a) * r]);
  }
  function rot(p, ph) {
    const c = Math.cos(ph), s = Math.sin(ph), x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c;
    return [x * Math.cos(0.45) - p[1] * Math.sin(0.45), x * Math.sin(0.45) + p[1] * Math.cos(0.45), z];
  }
  function scene(f, ph) {
    const cy = 34 + Math.sin(ph) * 2;
    // 鞭毛
    for (let i = 0; i < 40; i++) {
      const a = i * TAU / 40 + Math.sin(ph) * 0.05, w = Math.sin(ph * 4 + i * 1.9) * 0.08;
      for (let k = 0; k < 4; k++) {
        const r = 26.2 + k * 0.6, b = a + w * k;
        dot(34 + Math.cos(b) * r, cy + Math.sin(b) * r, k < 2 ? "#48a884" : "#94e2ba", 0.25);
      }
    }
    stamp(shell, 0, cy - 34);
    const pts = cells.map(p => rot(p, ph));
    const show = front => {
      for (const p of pts) {
        if ((p[2] >= 0) !== front) continue;
        const x = 34 + p[0] * 23.4, y = cy + p[1] * 23.4;
        if (front) {
          const k = 0.7 + p[2] * 0.5;
          dot(x + 0.35, y + 0.4, "#10702e", 0.72 * k + 0.2);
          dot(x, y, "#229844", 0.7 * k + 0.15);
          dot(x - 0.3, y - 0.35, "#9cea74", 0.33);
        } else dot(x, y, "#5cb890", 0.55);
      }
    };
    show(false);
    const kids = [[0.5, -0.2, 0.3, 8], [-0.5, 0.1, -0.3, 7], [0.05, 0.55, -0.15, 6.5], [-0.15, -0.55, 0.25, 6], [0.1, 0.05, -0.55, 5.5], [-0.25, 0.2, 0.55, 5]]
      .map(k => { const p = rot(k, ph); p.push(k[3]); return p; }).sort((a, b) => a[2] - b[2]);
    for (const k of kids) {
      const x = 34 + k[0] * 23, y = cy + k[1] * 23, r = k[3] * (1 + k[2] * 0.18);
      layer(() => {
        ell(x, y, r, r, DARK, (lx, ly) => (sn((lx - x) * 1.3 + 20, (ly - y) * 1.3 + 20) - 0.5) * 0.26);
        for (let i = 0; i < 11; i++) {
          const a = i * 2.4 + ph, q = Math.sqrt((i + 0.5) / 11) * r * 0.74;
          dot(x + Math.cos(a) * q, y + Math.sin(a) * q, i % 2 ? "#9cea74" : "#08481f", i % 2 ? 0.48 : 0.7);
        }
        dot(x - r * 0.42, y - r * 0.46, "#d8fcb0", r * 0.13);
      });
    }
    show(true);
    for (let i = -22; i <= 22; i++) {
      const a = -2.25 + i * 0.017;
      glint(34 + Math.cos(a) * 22.6, cy + Math.sin(a) * 22.6, "#ffffff", 2);
      if (Math.abs(i) < 14) glint(34 + Math.cos(a) * 21.6, cy + Math.sin(a) * 21.6, "#ffffff", 2);
    }
    for (let i = 0; i < 8; i++) {
      const a = 0.55 + i * 0.045;
      glint(34 + Math.cos(a) * 22.4, cy + Math.sin(a) * 22.4, "#f4fff8", 2);
    }
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c;
        else {
          const n = g[i - S] || g[i - 1] || g[i + 1] || g[i + S];
          out[i] = n ? ink(n) : 0;
        }
      }
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    post.length = 0;
    xf();
    scene(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return volvox_hi;
},
function(){
const breath_trainer_hi = (() => {
  // 呼吸訓練ボール器　12fps・48コマ
  const S = 164, D = 68, Z = S / D, P = (D - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), tb = new Uint32Array(S * S);
  let tg = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [], memo = {};
  const BY = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(k => ((k + 0.5) / 16 - 0.5) * 0.9));
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  function C(h) {
    if (typeof h !== "string") return h;
    let c = memo[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  // 色の段（暗→明）を細かく補間する
  function R(hs, steps = 22) {
    const src = hs.map(C), r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s;
      r[i] = c >>> 0;
    }
    return r;
  }
  function tone(r, v, X, Y) {
    const k = (v * (r.length - 1) + BY[((Y & 3) << 2) | (X & 3)] + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  const lit = (nx, ny, nz) => -0.42 * nx - 0.55 * ny + 0.72 * nz;
  function ink(c) {
    return (0xff000000 | ((24 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.17) << 8) | (20 + (c & 255) * 0.21)) >>> 0;
  }
  // 回転(a, 中心ox,oy)と平行移動(tx,ty)。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function toX(x, y) { return (P + 0.5 + OX + TX + (x - OX) * CA - (y - OY) * SA) * Z; }
  function toY(x, y) { return (P + 0.5 + OY + TY + (x - OX) * SA + (y - OY) * CA) * Z; }
  function mark(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0, X = toX(x, y), Y = toY(x, y);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(e));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5) / Z - 0.5 - P - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5) / Z - 0.5 - P - OX - TX;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, X, Y);
        if (c) tg[Y * S + X] = c;
      }
    }
  }
  // 塗り方：色の段・単色・関数のいずれか
  function paint(c, tex) {
    if (typeof c === "string" || typeof c === "number") { const k = C(c); return () => k; }
    if (typeof c === "function") return (v, lx, ly, X, Y, t) => C(c(lx, ly, X, Y, v, t));
    if (tex) return (v, lx, ly, X, Y) => tone(c, v + tex(lx, ly, X, Y), X, Y);
    return (v, lx, ly, X, Y) => tone(c, v, X, Y);
  }
  // 画面の上に別の部品を重ね、境目に濃い輪郭を入れる
  function comp() {
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tb[i]) g[i] = tb[i];
        else if (g[i]) {
          const n = tb[i - 1] || tb[i + 1] || tb[i - S] || tb[i + S];
          if (n) g[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) tb.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function begin() { tg = tb; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function layer(fn) {
    if (tg !== g) { fn(); return; }
    begin();
    fn();
    tg = g;
    if (bx1 >= bx0) comp();
  }
  function ell(cx, cy, rx, ry, c, tex) {
    const p = paint(c, tex);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      let v = lit(nx, ny, Math.sqrt(1 - d));
      if (d > 0.68 && nx + ny > 0.45) v += 0.13;
      return p(v, lx, ly, X, Y);
    });
  }
  // 太さの変わる線（円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, tex) {
    const M = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, p = paint(c, tex);
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, X, Y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return 0;
      return p(lit(dx / r, dy / r, Math.sqrt(1 - d)), lx, ly, X, Y, t);
    });
  }
  // 多角形（左上が明るく、縁に面取りの明暗）
  function poly(q, c, tex) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < q.length; i++) {
      const v = q[i], w = q[(i + 1) % q.length];
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      area += v[0] * w[1] - w[0] * v[1];
    }
    const bevel = typeof c === "object", p = paint(c, tex), edges = [];
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xj = q[j][0], yj = q[j][1], ux = q[i][0] - xj, uy = q[i][1] - yj, l = Math.hypot(ux, uy) || 1, s = area > 0 ? 1 : -1;
      edges.push([xj, yj, ux, uy, l * l, lit(s * uy / l, -s * ux / l, 0)]);
    }
    shape(a, b, e, f, (lx, ly, X, Y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      let v = 1 - 0.5 * (lx - a) / (e - a + 1) - 0.5 * (ly - b) / (f - b + 1);
      if (bevel) {
        let best = 1.3, k = 0;
        for (let i = 0; i < edges.length; i++) {
          const d = edges[i];
          let t = ((lx - d[0]) * d[2] + (ly - d[1]) * d[3]) / d[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const h = Math.hypot(lx - d[0] - t * d[2], ly - d[1] - t * d[3]);
          if (h < best) { best = h; k = d[5]; }
        }
        v += k * (1.3 - best) * 0.42;
      }
      return p(v, lx, ly, X, Y);
    });
  }
  // 面取りした角丸の箱
  function box(x, y, w, h, c, tex, rad = 1.2) {
    const x0 = x - 0.5, y0 = y - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh, p = paint(c, tex);
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, X, Y) => {
      const qx = Math.abs(lx - cx) - hw + rad, qy = Math.abs(ly - cy) - hh + rad;
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > rad) return 0;
      let v = 0.56 - (lx - cx) / w * 0.14 - (ly - cy) / h * 0.24;
      if (ly - y0 < 1.1 || lx - x0 < 0.9) v += 0.24;
      if (y0 + h - ly < 1.5 || x0 + w - lx < 1.2) v -= 0.32;
      return p(v, lx, ly, X, Y);
    });
  }
  // 動かない部品は最初に一度だけ描いておく
  function bake(fn) {
    begin();
    fn();
    tg = g;
    const d = new Uint32Array(S * S), idx = [], ring = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tb[i]) { d[i] = tb[i]; idx.push(i); }
        else {
          const n = tb[i - 1] || tb[i + 1] || tb[i - S] || tb[i + S];
          if (n) ring.push(i, ink(n));
        }
      }
    }
    const sp = { d, idx: Int32Array.from(idx), ring, bb: [bx0, by0, bx1, by1] };
    for (let y = by0; y <= by1; y++) tb.fill(0, y * S + bx0, y * S + bx1 + 1);
    return sp;
  }
  function stamp(sp, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), o = oy * S + ox, ring = sp.ring, idx = sp.idx, b = sp.bb;
    const safe = b[0] + ox >= 2 && b[2] + ox <= S - 3 && b[1] + oy >= 2 && b[3] + oy <= S - 3;
    const ok = i => { const x = i % S + ox, y = ((i / S) | 0) + oy; return x >= 2 && x <= S - 3 && y >= 2 && y <= S - 3; };
    for (let k = 0; k < ring.length; k += 2) if ((safe || ok(ring[k])) && g[ring[k] + o]) g[ring[k] + o] = ring[k + 1];
    for (let k = 0; k < idx.length; k++) if (safe || ok(idx[k])) g[idx[k] + o] = sp.d[idx[k]];
  }
  function dot(x, y, c, r = 0.55) {
    const X = toX(x, y), Y = toY(x, y), pr = r * Z, k = C(c);
    const xa = Math.max(2, Math.floor(X - pr)), xb = Math.min(S - 3, Math.ceil(X + pr));
    const ya = Math.max(2, Math.floor(Y - pr)), yb = Math.min(S - 3, Math.ceil(Y + pr));
    mark(xa, ya, xb, yb);
    for (let v = ya; v <= yb; v++) for (let u = xa; u <= xb; u++) if ((u + 0.5 - X) * (u + 0.5 - X) + (v + 0.5 - Y) * (v + 0.5 - Y) <= pr * pr) tg[v * S + u] = k;
  }
  // 輪郭処理の後に重ねる光や粒（画素座標）
  function pix(X, Y, c) {
    if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) post.push(Y * S + X, c);
  }
  function glint(x, y, c, s = 2) {
    const X = Math.round(toX(x, y) - s / 2), Y = Math.round(toY(x, y) - s / 2), k = C(c);
    for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) pix(X + u, Y + v, k);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // なめらかな揺らぎ（0〜1）。表を引くだけなので軽い
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const i = (yi & 63) << 6, j = ((yi + 1) & 63) << 6, p = xi & 63, q = (xi + 1) & 63;
    const a = NT[i | p], b = NT[i | q], c = NT[j | p], d = NT[j | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const WHITE = R(["#687898", "#8c9ab8", "#aebbd4", "#c4d0e4", "#e8eefa", "#ffffff"]);
  const BLUE = R(["#0e2458", "#183c80", "#2864bc", "#48a0e8", "#98dcff", "#e0f6ff"]);
  const BALLS = [R(["#54041a", "#7c0c20", "#c01c30", "#f04048", "#ff8c80", "#ffd0c4"]), R(["#5c3400", "#8a5200", "#d08800", "#fcbc18", "#ffe058", "#fff8b8"]), R(["#043420", "#0c5430", "#148c48", "#2cc064", "#78e898", "#d0ffd8"])];
  const G = ["#f4feff", "#dcf2fc", "#c8e8f8", "#b0d8f0", "#8cc4e4", "#78acd4", "#5c90bc"].map(C);
  const cols = [8, 21, 34];
  const tubes = cols.map(x => bake(() => {
    poly([[x, 9], [x + 11, 9], [x + 11, 49], [x, 49]], (lx, ly) => {
      const u = lx - x;
      if (u < 0.6) return G[5];
      if (u < 1.5) return G[4];
      if (u < 2.4) return G[1];
      if (u < 3.4) return G[0];
      if (u > 10.4) return G[6];
      if (u > 9.3) return G[5];
      if (u > 7.6) return (ly + u) % 1 < 0.5 ? G[3] : G[4];
      return ly < 13 ? G[3] : G[2];
    });
    box(x - 1, 6, 14, 5, WHITE);
    seg(x + 0.5, 8.6, x + 10.5, 8.6, 0.25, 0.25, "#8c9ab8");
    seg(x + 1, 47.6, x + 10, 47.6, 0.5, 0.5, "#78acd4");
  }));
  const balls = BALLS.map((c, i) => bake(() => {
    const x = cols[i] + 5.5;
    ell(x, 30, 5, 5, c);
    ell(x - 1.6, 28.2, 1.5, 1.1, "#ffffff");
    dot(x - 2.9, 30.2, "#ffffff", 0.35);
    seg(x + 0.4, 33.6, x + 3, 31.8, 0.35, 0.35, BALLS[i][BALLS[i].length - 5]);
  }));
  const marks = bake(() => {
    for (const x of cols) {
      for (let y = 16; y <= 44; y += 4) seg(x + (y % 8 ? 9.4 : 8), y, x + 10.4, y, 0.3, 0.3, "#3c6c9c");
      seg(x + 2.3, 12.6, x + 2.3, 24, 0.55, 0.55, "#ffffff");
      seg(x + 2.3, 26, x + 2.3, 28.4, 0.55, 0.55, "#ffffff");
    }
  });
  const base = bake(() => {
    box(5, 47, 43, 14, WHITE, (lx, ly) => (sn(lx * 1.5, ly * 1.5) - 0.5) * 0.1, 2.4);
    box(9, 51, 35, 5, BLUE);
    seg(11, 52, 33, 52, 0.45, 0.45, "#98dcff");
    for (let i = 0; i < 9; i++) seg(10 + i * 3.6, 58.2, 11.6 + i * 3.6, 58.2, 0.35, 0.35, "#8c9ab8");
    for (const x of [7.4, 44.6]) { ell(x, 49.2, 0.9, 0.9, WHITE); dot(x, 49.2, "#687898", 0.35); }
    seg(14, 61, 8, 61, 0.9, 0.9, WHITE); seg(44, 61, 38, 61, 0.9, 0.9, WHITE);
  });
  const hose = bake(() => {
    const at = u => { const v = 1 - u; return [v * v * v * 46 + 3 * v * v * u * 66 + 3 * v * u * u * 48 + u * u * u * 55, v * v * v * 55 + 3 * v * v * u * 57 + 3 * v * u * u * 28 + u * u * u * 18]; };
    let [px, py] = at(0);
    for (let i = 1; i <= 46; i++) {
      const [x, y] = at(i / 46);
      seg(px, py, x, y, 2.35, 2.35, BLUE, () => (i % 3 === 0 ? -0.28 : i % 3 === 1 ? 0.12 : 0));
      px = x; py = y;
    }
    seg(45, 55, 49, 55.4, 2.9, 2.9, WHITE);
  });
  const mouth = bake(() => {
    layer(() => {
      seg(55, 18.4, 55, 14, 3.5, 3.5, WHITE);
      seg(52, 17, 58, 17, 0.3, 0.3, "#8c9ab8");
    });
    layer(() => {
      seg(55, 12, 61, 9, 3.1, 2.5, BLUE);
      ell(61.4, 8.8, 1.5, 2.2, "#0e2458");
      seg(54.4, 10.6, 59.6, 7.8, 0.45, 0.45, "#98dcff");
    });
  });
  function scene(f, ph) {
    cols.forEach((x, i) => {
      stamp(tubes[i]);
      const u = (f - i * 6 + 36) % 48;
      const h = u < 12 ? Math.sin(u / 12 * Math.PI / 2) : u < 26 ? 1 : u < 38 ? 1 - Math.pow((u - 26) / 12, 2) : 0;
      const by = 43 - h * 26 + (h === 1 ? Math.sin(f * 1.3 + i) * 0.6 : 0);
      stamp(balls[i], 0, by - 30);
      if (u < 13 && u > 0) for (let k = 0; k < 3; k++) glint(x + 2.6 + k * 2.9, by + 6.6 + ((f + k * 2) % 3), "#ffffff", 2);
    });
    stamp(marks);
    stamp(base);
    stamp(hose);
    stamp(mouth);
    // 息の粒
    const b = f % 16;
    if (b < 10) {
      glint(61 - b * 0.4, 4 + (b % 3), "#98dcff", 3);
      glint(56 - b, 5, "#48a0e8", 3);
      glint(58 - b * 0.7, 3 + (b % 2), "#e0f6ff", 2);
    }
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c;
        else {
          const n = g[i - S] || g[i - 1] || g[i + 1] || g[i + S];
          out[i] = n ? ink(n) : 0;
        }
      }
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    post.length = 0;
    xf();
    scene(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return breath_trainer_hi;
},
function(){
const blowing_kiss_hi = (() => {
  // 投げキッス　12fps・48コマ
  const S = 164, D = 76, Z = S / D, P = (D - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), tb = new Uint32Array(S * S);
  let tg = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [], memo = {};
  const BY = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(k => ((k + 0.5) / 16 - 0.5) * 0.9));
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  function C(h) {
    if (typeof h !== "string") return h;
    let c = memo[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  // 色の段（暗→明）を細かく補間する
  function R(hs, steps = 22) {
    const src = hs.map(C), r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s;
      r[i] = c >>> 0;
    }
    return r;
  }
  function tone(r, v, X, Y) {
    const k = (v * (r.length - 1) + BY[((Y & 3) << 2) | (X & 3)] + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  const lit = (nx, ny, nz) => -0.42 * nx - 0.55 * ny + 0.72 * nz;
  function ink(c) {
    return (0xff000000 | ((24 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.17) << 8) | (20 + (c & 255) * 0.21)) >>> 0;
  }
  // 回転(a, 中心ox,oy)と平行移動(tx,ty)。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function toX(x, y) { return (P + 0.5 + OX + TX + (x - OX) * CA - (y - OY) * SA) * Z; }
  function toY(x, y) { return (P + 0.5 + OY + TY + (x - OX) * SA + (y - OY) * CA) * Z; }
  function mark(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0, X = toX(x, y), Y = toY(x, y);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(e));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5) / Z - 0.5 - P - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5) / Z - 0.5 - P - OX - TX;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, X, Y);
        if (c) tg[Y * S + X] = c;
      }
    }
  }
  // 塗り方：色の段・単色・関数のいずれか
  function paint(c, tex) {
    if (typeof c === "string" || typeof c === "number") { const k = C(c); return () => k; }
    if (typeof c === "function") return (v, lx, ly, X, Y, t) => C(c(lx, ly, X, Y, v, t));
    if (tex) return (v, lx, ly, X, Y) => tone(c, v + tex(lx, ly, X, Y), X, Y);
    return (v, lx, ly, X, Y) => tone(c, v, X, Y);
  }
  // 画面の上に別の部品を重ね、境目に濃い輪郭を入れる
  function comp() {
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tb[i]) g[i] = tb[i];
        else if (g[i]) {
          const n = tb[i - 1] || tb[i + 1] || tb[i - S] || tb[i + S];
          if (n) g[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) tb.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function begin() { tg = tb; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function layer(fn) {
    if (tg !== g) { fn(); return; }
    begin();
    fn();
    tg = g;
    if (bx1 >= bx0) comp();
  }
  function ell(cx, cy, rx, ry, c, tex) {
    const p = paint(c, tex);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      let v = lit(nx, ny, Math.sqrt(1 - d));
      if (d > 0.68 && nx + ny > 0.45) v += 0.13;
      return p(v, lx, ly, X, Y);
    });
  }
  // 太さの変わる線（円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, tex) {
    const M = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, p = paint(c, tex);
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, X, Y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return 0;
      return p(lit(dx / r, dy / r, Math.sqrt(1 - d)), lx, ly, X, Y, t);
    });
  }
  // 多角形（左上が明るく、縁に面取りの明暗）
  function poly(q, c, tex) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < q.length; i++) {
      const v = q[i], w = q[(i + 1) % q.length];
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      area += v[0] * w[1] - w[0] * v[1];
    }
    const bevel = typeof c === "object", p = paint(c, tex), edges = [];
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xj = q[j][0], yj = q[j][1], ux = q[i][0] - xj, uy = q[i][1] - yj, l = Math.hypot(ux, uy) || 1, s = area > 0 ? 1 : -1;
      edges.push([xj, yj, ux, uy, l * l, lit(s * uy / l, -s * ux / l, 0)]);
    }
    shape(a, b, e, f, (lx, ly, X, Y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      let v = 1 - 0.5 * (lx - a) / (e - a + 1) - 0.5 * (ly - b) / (f - b + 1);
      if (bevel) {
        let best = 1.3, k = 0;
        for (let i = 0; i < edges.length; i++) {
          const d = edges[i];
          let t = ((lx - d[0]) * d[2] + (ly - d[1]) * d[3]) / d[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const h = Math.hypot(lx - d[0] - t * d[2], ly - d[1] - t * d[3]);
          if (h < best) { best = h; k = d[5]; }
        }
        v += k * (1.3 - best) * 0.42;
      }
      return p(v, lx, ly, X, Y);
    });
  }
  function dot(x, y, c, r = 0.55) {
    const X = toX(x, y), Y = toY(x, y), pr = r * Z, k = C(c);
    const xa = Math.max(2, Math.floor(X - pr)), xb = Math.min(S - 3, Math.ceil(X + pr));
    const ya = Math.max(2, Math.floor(Y - pr)), yb = Math.min(S - 3, Math.ceil(Y + pr));
    mark(xa, ya, xb, yb);
    for (let v = ya; v <= yb; v++) for (let u = xa; u <= xb; u++) if ((u + 0.5 - X) * (u + 0.5 - X) + (v + 0.5 - Y) * (v + 0.5 - Y) <= pr * pr) tg[v * S + u] = k;
  }
  // 輪郭処理の後に重ねる光や粒（画素座標）
  function pix(X, Y, c) {
    if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) post.push(Y * S + X, c);
  }
  function sparkle(x, y, r, c, c2) {
    if (r <= 0) return;
    const X = Math.round(toX(x, y)), Y = Math.round(toY(x, y)), L = Math.round(r * Z * 1.15) + 1;
    const a = C(c), b = C(c2 || c), w = C("#ffffff");
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.35 ? w : k < L * 0.7 ? b : a;
      pix(X - k, Y, col); pix(X + k, Y, col); pix(X, Y - k, col); pix(X, Y + k, col);
      if (k < L * 0.35) { pix(X - k, Y - k, b); pix(X + k, Y - k, b); pix(X - k, Y + k, b); pix(X + k, Y + k, b); }
    }
    pix(X, Y, w);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // なめらかな揺らぎ（0〜1）。表を引くだけなので軽い
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const i = (yi & 63) << 6, j = ((yi + 1) & 63) << 6, p = xi & 63, q = (xi + 1) & 63;
    const a = NT[i | p], b = NT[i | q], c = NT[j | p], d = NT[j | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const LIP = R(["#4c0220", "#6c0428", "#a80c38", "#e01c48", "#ff4468", "#ff8c98", "#ffc8cc"], 28);
  const SKIN = R(["#8c4434", "#b86448", "#dc8c68", "#f4b08c", "#ffcca8", "#ffe4c8"]);
  const PINK = R(["#7c0c40", "#a81858", "#e83478", "#ff6c9c", "#ffb0c8", "#ffe0ea"]);
  const skinTex = (lx, ly) => (sn(lx * 2.2, ly * 2.2) - 0.5) * 0.1;
  const L1 = C("#4c0020");
  function heart(x, y, r) {
    layer(() => {
      const c = (lx, ly, px, py) => {
        const nx = (lx - x) / (r * 1.1), ny = (ly - y + r * 0.1) / r;
        return tone(PINK, 0.6 - nx * 0.25 - ny * 0.3 + (nx * nx + ny * ny > 0.55 && nx + ny > 0.3 ? 0.14 : 0), px, py);
      };
      ell(x - r * 0.48, y - r * 0.25, r * 0.62, r * 0.6, c);
      ell(x + r * 0.48, y - r * 0.25, r * 0.62, r * 0.6, c);
      poly([[x - r * 1.08, y - r * 0.12], [x - r * 0.5, y - r * 0.3], [x + r * 0.5, y - r * 0.3], [x + r * 1.08, y - r * 0.12], [x + r * 0.6, y + r * 0.5], [x, y + r * 1.02], [x - r * 0.6, y + r * 0.5]], c);
      ell(x - r * 0.56, y - r * 0.42, r * 0.22, r * 0.17, "#ffffff");
      dot(x - r * 0.72, y - r * 0.05, "#ffe0ea", r * 0.07);
    });
  }
  function scene(f, ph) {
    const m = f % 16, p = m < 8 ? Math.sin(m / 8 * Math.PI) : 0;
    const hw = 20 - p * 4, th = 1 + p * 0.22, cx = 28, cy = 42;
    layer(() => {
      const top = [[cx - hw, cy], [cx - hw * 0.82, cy - 4.6 * th], [cx - hw * 0.6, cy - 8 * th], [cx - hw * 0.42, cy - 10.4 * th], [cx - hw * 0.25, cy - 11 * th], [cx - hw * 0.1, cy - 10 * th], [cx, cy - 8 * th],
        [cx + hw * 0.1, cy - 10 * th], [cx + hw * 0.25, cy - 11 * th], [cx + hw * 0.42, cy - 10.4 * th], [cx + hw * 0.6, cy - 8 * th], [cx + hw * 0.82, cy - 4.6 * th], [cx + hw, cy], [cx, cy + 1.4]];
      poly(top, (lx, ly, px, py) => {
        const v = (cy - ly) / (11 * th), u = (lx - cx) / hw;
        const crease = Math.sin(u * 22 + v * 2.5 * Math.sign(u)) > 0.86 ? -0.1 : 0;
        return tone(LIP, 0.3 + v * 0.36 - u * 0.08 + crease + (v > 0.82 ? 0.12 : 0), px, py);
      });
      ell(cx, cy + 3, hw * 0.88, 11 * th, (lx, ly, px, py) => {
        if (ly < cy) return 0;
        const u = (lx - cx) / hw;
        const crease = Math.sin(u * 20 - (ly - cy) * 0.25 * Math.sign(u)) > 0.84 ? -0.09 : 0;
        const gloss = Math.hypot((lx - cx + 5) / 5, (ly - cy - 6 * th) / 2.4);
        return tone(LIP, 0.68 - (ly - cy) / (17 * th) - Math.abs(lx - cx + 3) / 70 + crease + (gloss < 1 ? 0.22 * (1 - gloss) : 0) + ((ly - cy) > 11 * th && u > 0 ? 0.1 : 0), px, py);
      });
    });
    seg(cx - hw + 2.4, cy, cx - hw * 0.4, cy + 1 + p, 0.45, 0.85, L1);
    seg(cx - hw * 0.4, cy + 1 + p, cx, cy + 1.3 + p, 0.85, 0.8, L1);
    seg(cx, cy + 1.3 + p, cx + hw * 0.4, cy + 1 + p, 0.8, 0.85, L1);
    seg(cx + hw * 0.4, cy + 1 + p, cx + hw - 2.4, cy, 0.85, 0.45, L1);
    if (p > 0.5) { ell(cx, cy + 1.5, 3, 2, L1); ell(cx, cy + 1.8, 1.6, 0.9, "#1c0010"); }
    seg(cx - 7.4, cy + 5.8, cx - 2.6, cy + 6.9, 0.75, 1.05, "#ffc8cc");
    dot(cx + 1, cy + 7.1, "#ffffff", 0.75);
    dot(cx - 5, cy + 6.1, "#ffffff", 0.45);
    seg(cx - hw * 0.45, cy - 7.4 * th, cx - hw * 0.28, cy - 9.2 * th, 0.55, 0.65, "#ffb8c0");
    seg(cx + hw * 0.2, cy - 9.4 * th, cx + hw * 0.34, cy - 9.6 * th, 0.4, 0.4, "#ff8c98");
    // 添えた指先
    const tap = p * 2;
    layer(() => {
      ell(13, 62, 10, 5.5, SKIN, skinTex);
      seg(8, 61, 16 + tap, 53 - tap, 3.8, 3, SKIN, skinTex);
    });
    layer(() => seg(17, 63, 27 + tap, 54 - tap, 4, 3, SKIN, skinTex));
    for (const [a, b] of [[11.8, 57.2], [21.4, 58.8]]) {
      seg(a + tap * 0.5 - 1.6, b - tap * 0.5 - 1, a + tap * 0.5 + 1.2, b - tap * 0.5 + 1.4, 0.3, 0.3, "#b86448");
    }
    for (const [x, y] of [[16 + tap, 52 - tap], [27 + tap, 53 - tap]]) {
      layer(() => {
        seg(x - 1, y + 2, x + 1, y - 1, 2.25, 1.95, LIP);
        seg(x - 1.4, y + 1, x + 0.2, y - 1.4, 0.45, 0.45, "#ffc8cc");
      });
    }
    // 飛び出すハート
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16 + 8) % 48) / 48;
      const x = 36 + u * 18 + Math.sin(u * TAU * 1.5) * 4, y = 36 - u * 27;
      heart(x, y, 3 + Math.sin(Math.min(1, u * 1.3) * Math.PI * 0.6) * 5);
    }
    if (p > 0.6) { sparkle(10, 27, 2, "#ff6c9c", "#ffb0c8"); sparkle(58, 44, 2, "#ff6c9c", "#ffb0c8"); }
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c;
        else {
          const n = g[i - S] || g[i - 1] || g[i + 1] || g[i + S];
          out[i] = n ? ink(n) : 0;
        }
      }
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    post.length = 0;
    xf();
    scene(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return blowing_kiss_hi;
},
function(){
const scratch_lottery_hi = (() => {
  // スクラッチくじ　12fps・48コマ
  const S = 164, D = 76, Z = S / D, P = (D - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), tb = new Uint32Array(S * S);
  let tg = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [], memo = {};
  const BY = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(k => ((k + 0.5) / 16 - 0.5) * 0.9));
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  function C(h) {
    if (typeof h !== "string") return h;
    let c = memo[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  // 色の段（暗→明）を細かく補間する
  function R(hs, steps = 22) {
    const src = hs.map(C), r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s;
      r[i] = c >>> 0;
    }
    return r;
  }
  function tone(r, v, X, Y) {
    const k = (v * (r.length - 1) + BY[((Y & 3) << 2) | (X & 3)] + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  const lit = (nx, ny, nz) => -0.42 * nx - 0.55 * ny + 0.72 * nz;
  function ink(c) {
    return (0xff000000 | ((24 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.17) << 8) | (20 + (c & 255) * 0.21)) >>> 0;
  }
  // 回転(a, 中心ox,oy)と平行移動(tx,ty)。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function toX(x, y) { return (P + 0.5 + OX + TX + (x - OX) * CA - (y - OY) * SA) * Z; }
  function toY(x, y) { return (P + 0.5 + OY + TY + (x - OX) * SA + (y - OY) * CA) * Z; }
  function mark(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0, X = toX(x, y), Y = toY(x, y);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(e));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5) / Z - 0.5 - P - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5) / Z - 0.5 - P - OX - TX;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, X, Y);
        if (c) tg[Y * S + X] = c;
      }
    }
  }
  // 塗り方：色の段・単色・関数のいずれか
  function paint(c, tex) {
    if (typeof c === "string" || typeof c === "number") { const k = C(c); return () => k; }
    if (typeof c === "function") return (v, lx, ly, X, Y, t) => C(c(lx, ly, X, Y, v, t));
    if (tex) return (v, lx, ly, X, Y) => tone(c, v + tex(lx, ly, X, Y), X, Y);
    return (v, lx, ly, X, Y) => tone(c, v, X, Y);
  }
  // 画面の上に別の部品を重ね、境目に濃い輪郭を入れる
  function comp() {
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tb[i]) g[i] = tb[i];
        else if (g[i]) {
          const n = tb[i - 1] || tb[i + 1] || tb[i - S] || tb[i + S];
          if (n) g[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) tb.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function begin() { tg = tb; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function layer(fn) {
    if (tg !== g) { fn(); return; }
    begin();
    fn();
    tg = g;
    if (bx1 >= bx0) comp();
  }
  function ell(cx, cy, rx, ry, c, tex) {
    const p = paint(c, tex);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      let v = lit(nx, ny, Math.sqrt(1 - d));
      if (d > 0.68 && nx + ny > 0.45) v += 0.13;
      return p(v, lx, ly, X, Y);
    });
  }
  // 太さの変わる線（円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, tex) {
    const M = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, p = paint(c, tex);
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, X, Y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return 0;
      return p(lit(dx / r, dy / r, Math.sqrt(1 - d)), lx, ly, X, Y, t);
    });
  }
  // 多角形（左上が明るく、縁に面取りの明暗）
  function poly(q, c, tex) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < q.length; i++) {
      const v = q[i], w = q[(i + 1) % q.length];
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      area += v[0] * w[1] - w[0] * v[1];
    }
    const bevel = typeof c === "object", p = paint(c, tex), edges = [];
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xj = q[j][0], yj = q[j][1], ux = q[i][0] - xj, uy = q[i][1] - yj, l = Math.hypot(ux, uy) || 1, s = area > 0 ? 1 : -1;
      edges.push([xj, yj, ux, uy, l * l, lit(s * uy / l, -s * ux / l, 0)]);
    }
    shape(a, b, e, f, (lx, ly, X, Y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      let v = 1 - 0.5 * (lx - a) / (e - a + 1) - 0.5 * (ly - b) / (f - b + 1);
      if (bevel) {
        let best = 1.3, k = 0;
        for (let i = 0; i < edges.length; i++) {
          const d = edges[i];
          let t = ((lx - d[0]) * d[2] + (ly - d[1]) * d[3]) / d[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const h = Math.hypot(lx - d[0] - t * d[2], ly - d[1] - t * d[3]);
          if (h < best) { best = h; k = d[5]; }
        }
        v += k * (1.3 - best) * 0.42;
      }
      return p(v, lx, ly, X, Y);
    });
  }
  // 面取りした角丸の箱
  function box(x, y, w, h, c, tex, rad = 1.2) {
    const x0 = x - 0.5, y0 = y - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh, p = paint(c, tex);
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, X, Y) => {
      const qx = Math.abs(lx - cx) - hw + rad, qy = Math.abs(ly - cy) - hh + rad;
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > rad) return 0;
      let v = 0.56 - (lx - cx) / w * 0.14 - (ly - cy) / h * 0.24;
      if (ly - y0 < 1.1 || lx - x0 < 0.9) v += 0.24;
      if (y0 + h - ly < 1.5 || x0 + w - lx < 1.2) v -= 0.32;
      return p(v, lx, ly, X, Y);
    });
  }
  // 動かない部品は最初に一度だけ描いておく
  function bake(fn) {
    begin();
    fn();
    tg = g;
    const d = new Uint32Array(S * S), idx = [], ring = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tb[i]) { d[i] = tb[i]; idx.push(i); }
        else {
          const n = tb[i - 1] || tb[i + 1] || tb[i - S] || tb[i + S];
          if (n) ring.push(i, ink(n));
        }
      }
    }
    const sp = { d, idx: Int32Array.from(idx), ring, bb: [bx0, by0, bx1, by1] };
    for (let y = by0; y <= by1; y++) tb.fill(0, y * S + bx0, y * S + bx1 + 1);
    return sp;
  }
  function stamp(sp, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), o = oy * S + ox, ring = sp.ring, idx = sp.idx, b = sp.bb;
    const safe = b[0] + ox >= 2 && b[2] + ox <= S - 3 && b[1] + oy >= 2 && b[3] + oy <= S - 3;
    const ok = i => { const x = i % S + ox, y = ((i / S) | 0) + oy; return x >= 2 && x <= S - 3 && y >= 2 && y <= S - 3; };
    for (let k = 0; k < ring.length; k += 2) if ((safe || ok(ring[k])) && g[ring[k] + o]) g[ring[k] + o] = ring[k + 1];
    for (let k = 0; k < idx.length; k++) if (safe || ok(idx[k])) g[idx[k] + o] = sp.d[idx[k]];
  }
  function dot(x, y, c, r = 0.55) {
    const X = toX(x, y), Y = toY(x, y), pr = r * Z, k = C(c);
    const xa = Math.max(2, Math.floor(X - pr)), xb = Math.min(S - 3, Math.ceil(X + pr));
    const ya = Math.max(2, Math.floor(Y - pr)), yb = Math.min(S - 3, Math.ceil(Y + pr));
    mark(xa, ya, xb, yb);
    for (let v = ya; v <= yb; v++) for (let u = xa; u <= xb; u++) if ((u + 0.5 - X) * (u + 0.5 - X) + (v + 0.5 - Y) * (v + 0.5 - Y) <= pr * pr) tg[v * S + u] = k;
  }
  // 輪郭処理の後に重ねる光や粒（画素座標）
  function pix(X, Y, c) {
    if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) post.push(Y * S + X, c);
  }
  function glint(x, y, c, s = 2) {
    const X = Math.round(toX(x, y) - s / 2), Y = Math.round(toY(x, y) - s / 2), k = C(c);
    for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) pix(X + u, Y + v, k);
  }
  function sparkle(x, y, r, c, c2) {
    if (r <= 0) return;
    const X = Math.round(toX(x, y)), Y = Math.round(toY(x, y)), L = Math.round(r * Z * 1.15) + 1;
    const a = C(c), b = C(c2 || c), w = C("#ffffff");
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.35 ? w : k < L * 0.7 ? b : a;
      pix(X - k, Y, col); pix(X + k, Y, col); pix(X, Y - k, col); pix(X, Y + k, col);
      if (k < L * 0.35) { pix(X - k, Y - k, b); pix(X + k, Y - k, b); pix(X - k, Y + k, b); pix(X + k, Y + k, b); }
    }
    pix(X, Y, w);
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const ax = toX(x0, y0), ay = toY(x0, y0), bx = toX(x1, y1), by = toY(x1, y1), k = C(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - w / 2), Y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) pix(X + u, Y + v, k);
    }
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // なめらかな揺らぎ（0〜1）。表を引くだけなので軽い
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const i = (yi & 63) << 6, j = ((yi + 1) & 63) << 6, p = xi & 63, q = (xi + 1) & 63;
    const a = NT[i | p], b = NT[i | q], c = NT[j | p], d = NT[j | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const CARD = R(["#063844", "#0c5868", "#148898", "#24b4b8", "#7ce4d8", "#c4fcf0"]);
  const GOLD = R(["#5c2e04", "#8a4e0a", "#c88610", "#f4b41e", "#ffd954", "#fff4ac"]);
  const PANEL = R(["#c8a860", "#e8cc90", "#fff0c4", "#fffaea", "#ffffff"]);
  const PINK = R(["#8c1c44", "#c8305c", "#f04c78", "#ff84a0", "#ffc0cc"]);
  const SIL = ["#545c70", "#6c7488", "#848ca2", "#9ca4b8", "#b0b8cc", "#c4ccdc", "#dce2f0", "#f4f8ff"].map(C);
  function star(x, y, r, a) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const t = a - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r;
      pts.push([x + Math.cos(t) * q, y + Math.sin(t) * q]);
    }
    poly(pts, GOLD);
    for (let i = 0; i < 10; i += 2) poly([[x, y], pts[i], pts[i + 1]], i < 4 ? "#f4b41e" : i < 7 ? "#c88610" : "#ffd954");
    for (let i = 0; i < 10; i++) seg(x, y, pts[i][0], pts[i][1], 0.2, 0.12, i % 2 ? "#c88610" : "#fff4ac");
  }
  const card = bake(() => {
    box(6, 9, 48, 50, CARD, (lx, ly) => (sn(lx * 2, ly * 2) - 0.5) * 0.1 + ((lx + ly) % 6 < 1 ? 0.08 : 0), 2.4);
    box(8.6, 11.6, 42.8, 44.8, R(["#063844", "#0c5868", "#127888"]));
    box(10, 13, 40, 6, PINK);
    for (let i = 0; i < 5; i++) { ell(15 + i * 7.5, 15.5, 1.6, 1.6, GOLD); dot(14.6 + i * 7.5, 15.1, "#ffffff", 0.35); }
    box(10, 22, 40, 32, PANEL, (lx, ly) => (((lx - ly + 80) % 4) < 1 ? -0.07 : 0));
    for (const [x, y] of [[14, 27], [44, 29], [16, 47], [43, 49]]) { seg(x - 1.4, y, x + 1.4, y, 0.35, 0.35, "#c8a860"); seg(x, y - 1.4, x, y + 1.4, 0.35, 0.35, "#c8a860"); }
  });
  const prize = bake(() => star(29, 38, 13, 0));
  const coin = bake(() => {
    ell(30, 30, 9, 9, GOLD);
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24;
      seg(30 + Math.cos(a) * 7.6, 30 + Math.sin(a) * 7.6, 30 + Math.cos(a) * 8.8, 30 + Math.sin(a) * 8.8, 0.28, 0.28, "#8a4e0a");
    }
    ell(30, 30, 6.8, 6.8, "#8a4e0a");
    ell(30.2, 30.2, 6.3, 6.3, GOLD, (lx, ly) => -(lit((lx - 30) / 7, (ly - 30) / 7, 0.7) - 0.5) * 0.3);
    star(30, 30.3, 4.3, 0);
    seg(24.6, 27.4, 27.4, 24.6, 0.5, 0.5, "#ffffff");
    dot(33.6, 34.6, "#fff4ac", 0.5);
  });
  function scene(f, ph) {
    const u = (f + 30) % 48, prog = u < 28 ? u / 28 : u < 44 ? 1 : 0, edge = 22 + prog * 36;
    stamp(card);
    stamp(prize);
    dot(26, 33, "#ffffff", 0.75); dot(27.2, 32, "#ffffff", 0.45);
    // 銀の隠し面
    if (u >= 44 || edge < 54) {
      poly([[10.6, 22.6], [48.4, 22.6], [48.4, 52.4], [10.6, 52.4]], (lx, ly, px, py) => {
        const cut = edge + Math.abs(((lx * 2) % 10) - 5) * 1.2 - 5 + (sn(lx * 1.6, 3) - 0.5) * 2.2;
        if (u < 44 && ly < cut) return 0;
        if (u < 28 && ly < cut + 0.9) return SIL[7];
        const stripe = ((lx + ly * 1.0) % 9 + 9) % 9;
        const sheen = ((lx + ly - f * 2.0) % 48 + 48) % 48;
        let k = stripe < 1.6 ? 6 : stripe < 3 ? 5 : stripe > 7 ? 3 : 4;
        const n = h2(px, py);
        if (n > 0.88) k += 2; else if (n < 0.14) k -= 2;
        if (sheen < 4) k += 2;
        if (lx + ly > 84) k -= 1;
        return SIL[k < 0 ? 0 : k > 7 ? 7 : k];
      });
    }
    // 削りかす
    if (u < 28) for (let i = 0; i < 14; i++) glint(13 + i * 2.6 + (f % 3), Math.min(57, edge + 2.6 + ((f * 2 + i * 5) % 9) * 0.8), i % 3 === 0 ? "#545c70" : i % 3 === 1 ? "#9ca4b8" : "#dce2f0", i % 4 === 0 ? 3 : 2);
    const cx = u < 28 ? 30 + Math.sin(u * 1.15) * 14 : 51;
    const cy = u < 28 ? Math.min(50, edge + 1) : u < 44 ? 51 : lerp(51, 22, (u - 44) / 4);
    stamp(coin, cx - 30, cy - 30);
    if (prog === 1) {
      const hues = ["#ff4468", "#ffd954", "#48a0e8", "#2cc064", "#c470f0"];
      const k = u - 28;
      for (let i = 0; i < 34; i++) {
        const a = i * 2.4, r = 6 + k * 0.85 + (i % 4) * 1.6;
        const x = 29 + Math.cos(a) * r * 1.3, y = 36 + Math.sin(a) * r + k * k * 0.02;
        const tw = (i + f) % 4;
        line(x, y, x + (tw === 0 ? 1.3 : tw === 1 ? 0.9 : tw === 2 ? 0 : -0.9), y + (tw === 0 ? 0 : tw === 2 ? 1.3 : 0.9), hues[i % 5], 2);
      }
      sparkle(17 + (k % 8 < 4 ? 0 : 24), k % 8 < 4 ? 28 : 46, 1 + (k % 4), "#ffd954", "#fff4ac");
    }
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c;
        else {
          const n = g[i - S] || g[i - 1] || g[i + 1] || g[i + S];
          out[i] = n ? ink(n) : 0;
        }
      }
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    post.length = 0;
    xf();
    scene(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return scratch_lottery_hi;
},
function(){
const vacuum_sealer_hi = (() => {
  // 真空パック機　12fps・48コマ
  const S = 164, D = 72, Z = S / D, P = (D - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), tb = new Uint32Array(S * S);
  let tg = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [], memo = {};
  const BY = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(k => ((k + 0.5) / 16 - 0.5) * 0.9));
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  function C(h) {
    if (typeof h !== "string") return h;
    let c = memo[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  // 色の段（暗→明）を細かく補間する
  function R(hs, steps = 22) {
    const src = hs.map(C), r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s;
      r[i] = c >>> 0;
    }
    return r;
  }
  function tone(r, v, X, Y) {
    const k = (v * (r.length - 1) + BY[((Y & 3) << 2) | (X & 3)] + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  const lit = (nx, ny, nz) => -0.42 * nx - 0.55 * ny + 0.72 * nz;
  function ink(c) {
    return (0xff000000 | ((24 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.17) << 8) | (20 + (c & 255) * 0.21)) >>> 0;
  }
  // 回転(a, 中心ox,oy)と平行移動(tx,ty)。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function toX(x, y) { return (P + 0.5 + OX + TX + (x - OX) * CA - (y - OY) * SA) * Z; }
  function toY(x, y) { return (P + 0.5 + OY + TY + (x - OX) * SA + (y - OY) * CA) * Z; }
  function mark(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0, X = toX(x, y), Y = toY(x, y);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(e));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5) / Z - 0.5 - P - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5) / Z - 0.5 - P - OX - TX;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, X, Y);
        if (c) tg[Y * S + X] = c;
      }
    }
  }
  // 塗り方：色の段・単色・関数のいずれか
  function paint(c, tex) {
    if (typeof c === "string" || typeof c === "number") { const k = C(c); return () => k; }
    if (typeof c === "function") return (v, lx, ly, X, Y, t) => C(c(lx, ly, X, Y, v, t));
    if (tex) return (v, lx, ly, X, Y) => tone(c, v + tex(lx, ly, X, Y), X, Y);
    return (v, lx, ly, X, Y) => tone(c, v, X, Y);
  }
  // 画面の上に別の部品を重ね、境目に濃い輪郭を入れる
  function comp() {
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tb[i]) g[i] = tb[i];
        else if (g[i]) {
          const n = tb[i - 1] || tb[i + 1] || tb[i - S] || tb[i + S];
          if (n) g[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) tb.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function begin() { tg = tb; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function layer(fn) {
    if (tg !== g) { fn(); return; }
    begin();
    fn();
    tg = g;
    if (bx1 >= bx0) comp();
  }
  function ell(cx, cy, rx, ry, c, tex) {
    const p = paint(c, tex);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      let v = lit(nx, ny, Math.sqrt(1 - d));
      if (d > 0.68 && nx + ny > 0.45) v += 0.13;
      return p(v, lx, ly, X, Y);
    });
  }
  // 太さの変わる線（円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, tex) {
    const M = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, p = paint(c, tex);
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, X, Y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return 0;
      return p(lit(dx / r, dy / r, Math.sqrt(1 - d)), lx, ly, X, Y, t);
    });
  }
  // 多角形（左上が明るく、縁に面取りの明暗）
  function poly(q, c, tex) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < q.length; i++) {
      const v = q[i], w = q[(i + 1) % q.length];
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      area += v[0] * w[1] - w[0] * v[1];
    }
    const bevel = typeof c === "object", p = paint(c, tex), edges = [];
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xj = q[j][0], yj = q[j][1], ux = q[i][0] - xj, uy = q[i][1] - yj, l = Math.hypot(ux, uy) || 1, s = area > 0 ? 1 : -1;
      edges.push([xj, yj, ux, uy, l * l, lit(s * uy / l, -s * ux / l, 0)]);
    }
    shape(a, b, e, f, (lx, ly, X, Y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      let v = 1 - 0.5 * (lx - a) / (e - a + 1) - 0.5 * (ly - b) / (f - b + 1);
      if (bevel) {
        let best = 1.3, k = 0;
        for (let i = 0; i < edges.length; i++) {
          const d = edges[i];
          let t = ((lx - d[0]) * d[2] + (ly - d[1]) * d[3]) / d[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const h = Math.hypot(lx - d[0] - t * d[2], ly - d[1] - t * d[3]);
          if (h < best) { best = h; k = d[5]; }
        }
        v += k * (1.3 - best) * 0.42;
      }
      return p(v, lx, ly, X, Y);
    });
  }
  // 面取りした角丸の箱
  function box(x, y, w, h, c, tex, rad = 1.2) {
    const x0 = x - 0.5, y0 = y - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh, p = paint(c, tex);
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, X, Y) => {
      const qx = Math.abs(lx - cx) - hw + rad, qy = Math.abs(ly - cy) - hh + rad;
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > rad) return 0;
      let v = 0.56 - (lx - cx) / w * 0.14 - (ly - cy) / h * 0.24;
      if (ly - y0 < 1.1 || lx - x0 < 0.9) v += 0.24;
      if (y0 + h - ly < 1.5 || x0 + w - lx < 1.2) v -= 0.32;
      return p(v, lx, ly, X, Y);
    });
  }
  // 動かない部品は最初に一度だけ描いておく
  function bake(fn) {
    begin();
    fn();
    tg = g;
    const d = new Uint32Array(S * S), idx = [], ring = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tb[i]) { d[i] = tb[i]; idx.push(i); }
        else {
          const n = tb[i - 1] || tb[i + 1] || tb[i - S] || tb[i + S];
          if (n) ring.push(i, ink(n));
        }
      }
    }
    const sp = { d, idx: Int32Array.from(idx), ring, bb: [bx0, by0, bx1, by1] };
    for (let y = by0; y <= by1; y++) tb.fill(0, y * S + bx0, y * S + bx1 + 1);
    return sp;
  }
  function stamp(sp, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), o = oy * S + ox, ring = sp.ring, idx = sp.idx, b = sp.bb;
    const safe = b[0] + ox >= 2 && b[2] + ox <= S - 3 && b[1] + oy >= 2 && b[3] + oy <= S - 3;
    const ok = i => { const x = i % S + ox, y = ((i / S) | 0) + oy; return x >= 2 && x <= S - 3 && y >= 2 && y <= S - 3; };
    for (let k = 0; k < ring.length; k += 2) if ((safe || ok(ring[k])) && g[ring[k] + o]) g[ring[k] + o] = ring[k + 1];
    for (let k = 0; k < idx.length; k++) if (safe || ok(idx[k])) g[idx[k] + o] = sp.d[idx[k]];
  }
  function dot(x, y, c, r = 0.55) {
    const X = toX(x, y), Y = toY(x, y), pr = r * Z, k = C(c);
    const xa = Math.max(2, Math.floor(X - pr)), xb = Math.min(S - 3, Math.ceil(X + pr));
    const ya = Math.max(2, Math.floor(Y - pr)), yb = Math.min(S - 3, Math.ceil(Y + pr));
    mark(xa, ya, xb, yb);
    for (let v = ya; v <= yb; v++) for (let u = xa; u <= xb; u++) if ((u + 0.5 - X) * (u + 0.5 - X) + (v + 0.5 - Y) * (v + 0.5 - Y) <= pr * pr) tg[v * S + u] = k;
  }
  // 輪郭処理の後に重ねる光や粒（画素座標）
  function pix(X, Y, c) {
    if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) post.push(Y * S + X, c);
  }
  function sparkle(x, y, r, c, c2) {
    if (r <= 0) return;
    const X = Math.round(toX(x, y)), Y = Math.round(toY(x, y)), L = Math.round(r * Z * 1.15) + 1;
    const a = C(c), b = C(c2 || c), w = C("#ffffff");
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.35 ? w : k < L * 0.7 ? b : a;
      pix(X - k, Y, col); pix(X + k, Y, col); pix(X, Y - k, col); pix(X, Y + k, col);
      if (k < L * 0.35) { pix(X - k, Y - k, b); pix(X + k, Y - k, b); pix(X - k, Y + k, b); pix(X + k, Y + k, b); }
    }
    pix(X, Y, w);
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const ax = toX(x0, y0), ay = toY(x0, y0), bx = toX(x1, y1), by = toY(x1, y1), k = C(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - w / 2), Y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) pix(X + u, Y + v, k);
    }
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // なめらかな揺らぎ（0〜1）。表を引くだけなので軽い
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const i = (yi & 63) << 6, j = ((yi + 1) & 63) << 6, p = xi & 63, q = (xi + 1) & 63;
    const a = NT[i | p], b = NT[i | q], c = NT[j | p], d = NT[j | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const WHITE = R(["#687494", "#8c9ab8", "#aab6cc", "#c8d2e4", "#eaf0fa", "#ffffff"]);
  const PANEL = R(["#10121c", "#1c2030", "#384058", "#58627c", "#8894b0"]);
  const GREEN = R(["#063018", "#0c4c24", "#147030", "#28983c", "#58c448", "#a0e870", "#d8fcb0"]);
  const RED = R(["#4c0414", "#7c0c20", "#c01c30", "#f04048", "#ff8c80", "#ffd0c4"]);
  const CAR = R(["#7c2802", "#a83c04", "#e06008", "#ff8c1c", "#ffc058", "#ffe4a0"]);
  const BAGC = ["#f4fdff", "#dcf2fc", "#c4e4f4", "#acd4ec", "#88b8d8"].map(C);
  const veg = bake(() => {
    layer(() => {
      seg(22, 46, 22, 54.6, 3, 2.6, GREEN, (lx) => 0.14 + (Math.sin(lx * 3.4) > 0.5 ? -0.16 : 0));
      for (const [x, y, r] of [[17, 43, 5], [23, 39, 6], [28, 44, 5]]) {
        layer(() => {
          for (let i = 0; i < 12; i++) {
            const a = i * TAU / 12;
            ell(x + Math.cos(a) * r * 0.76, y + Math.sin(a) * r * 0.76, r * 0.34, r * 0.34, GREEN);
          }
          ell(x, y, r * 0.86, r * 0.86, GREEN, (lx, ly) => (sn(lx * 2.4, ly * 2.4) - 0.5) * 0.6);
        });
      }
    });
  });
  const carrot = bake(() => {
    seg(35, 36, 34, 55.4, 4.6, 1.1, CAR, (lx, ly) => (sn(lx * 0.8, ly * 3) - 0.5) * 0.18);
    for (let i = 0; i < 4; i++) seg(32.4 + i * 0.4 + (i % 2) * 2.4, 39 + i * 3.8, 34.4 + i * 0.3 + (i % 2) * 1.2, 39.4 + i * 3.8, 0.4, 0.3, "#a83c04");
    seg(35, 34.4, 30.4, 29.4, 1.5, 0.8, GREEN); seg(35, 34.4, 38.6, 29.4, 1.5, 0.8, GREEN); seg(35, 34.4, 35, 29, 1.2, 0.6, GREEN);
  });
  const tomato = bake(() => {
    for (const [x, y] of [[47, 39], [46, 51]]) {
      layer(() => {
        ell(x, y, 7, 6.5, RED);
        ell(x - 2.8, y - 2.4, 1.5, 1.1, "#ffffff");
        seg(x + 1.6, y + 4.6, x + 4.8, y + 2.2, 0.4, 0.4, "#ff8c80");
        for (let i = 0; i < 5; i++) {
          const a = i * TAU / 5 - 0.4;
          seg(x, y - 5.6, x + Math.cos(a) * 3.4, y - 5.6 + Math.sin(a) * 1.7, 0.9, 0.25, GREEN);
        }
        seg(x, y - 5.8, x + 1.4, y - 7.6, 0.55, 0.45, "#147030");
      });
    }
  });
  const unit = bake(() => {
    layer(() => box(5, 7, 58, 13, WHITE, (lx, ly) => (sn(lx * 0.4, ly * 3.5) - 0.5) * 0.14, 2.4));
    layer(() => {
      box(4, 19, 60, 9, WHITE, (lx, ly) => (sn(lx * 0.4, ly * 3.5) - 0.5) * 0.14);
      seg(9, 26, 59, 26, 0.85, 0.85, "#384058");
      seg(9, 27, 59, 27, 0.25, 0.25, "#ffffff");
      for (const x of [7, 60]) { ell(x, 23, 1.1, 1.1, WHITE); seg(x - 0.6, 23.4, x + 0.6, 22.6, 0.2, 0.2, "#687494"); }
    });
    box(10, 10, 26, 6, PANEL);
    for (let i = 0; i < 5; i++) dot(13 + i * 5, 12.5, "#1c2030", 1.3);
  });
  function scene(f, ph) {
    const u = (f + 30) % 48;
    const v = u < 6 ? 0 : u < 26 ? (u - 6) / 20 : u < 42 ? 1 : 1 - (u - 42) / 6;
    const jit = u >= 6 && u < 26 ? (f % 2) : 0;
    const hw = lerp(25, 21, v), bot = lerp(61, 59, v);
    layer(() => {
      poly([[11, 24], [57, 24], [34 + hw, 40], [34 + hw - 1 + jit, bot], [34 - hw + 1 - jit, bot], [34 - hw, 40]], (lx, ly, px, py) => {
        const d = lx - 34;
        if (ly > bot - 3) return (lx * 1.3 % 2 + 2) % 2 < 1 ? BAGC[3] : BAGC[1];
        if (d < -hw + 2.4) return BAGC[0];
        if (d > hw - 2.4) return BAGC[4];
        const wr = Math.sin(lx * 0.9 + ly * 0.35 + sn(lx * 0.3, ly * 0.3) * 5);
        if (wr > 0.82 - v * 0.18) return BAGC[1];
        if (wr < -0.9 + v * 0.2) return BAGC[3];
        return BAGC[2];
      });
    });
    const pull = v * 1.5;
    stamp(veg, pull, 0);
    stamp(carrot, -pull, 0);
    stamp(tomato, -pull, 0);
    // 袋のしわと光
    line(34 - hw + 2, 42, 34 - hw + 3, bot - 4, "#ffffff", 3);
    line(34 - hw + 4, 43, 34 - hw + 4.4, 50, "#ffffff", 1);
    if (v > 0.5) {
      for (const [a, b, c, d] of [[14, 33, 19, 37], [54, 33, 49, 36], [13, 55, 18, 52], [55, 57, 50, 54], [30, 57, 32, 53], [40, 45, 42, 41]]) {
        line(a, b, c, d, "#ffffff", 2); line(a + 0.8, b + 0.4, c + 0.8, d + 0.4, "#88b8d8", 1);
      }
      for (const [x, y] of [[23, 46], [48, 44], [44, 55], [19, 39]]) line(x, y, x + 2.6, y - 1.6, "#ffffff", 1);
    }
    if (jit) for (let i = 0; i < 4; i++) { const x = 25 + i * 6, y = 32 - (f % 4); line(x, y, x, y - 1.6, "#48a0e8", 2); }
    stamp(unit);
    const on = u >= 6 && u < 42 && (u >= 26 || f % 6 < 3);
    layer(() => {
      ell(44, 13, 3.4, 3.4, WHITE);
      ell(44, 13, 2.6, 2.6, on ? R(["#a40c20", "#ff2c3c", "#ff8c80", "#ffd0c4"]) : R(["#4c101c", "#8c2434", "#b84050"]));
    });
    dot(43.1, 12.1, on ? "#ffffff" : "#e8a0a8", 0.55);
    if (on) sparkle(44, 13, 1.4, "#ff8c80", "#ffd0c4");
    layer(() => ell(54, 13, 4, 3, R(["#0e2458", "#183c80", "#2864bc", "#48a0e8", "#98dcff"])));
    seg(52, 12, 54.6, 11.4, 0.45, 0.45, "#e0f6ff");
    for (let i = 0; i < 5; i++) {
      const lit_ = i / 5 < v;
      dot(13 + i * 5, 12.5, lit_ ? "#2cc064" : "#58627c", 0.95);
      dot(12.7 + i * 5, 12.2, lit_ ? "#d0ffd8" : "#8894b0", 0.38);
    }
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c;
        else {
          const n = g[i - S] || g[i - 1] || g[i + 1] || g[i + S];
          out[i] = n ? ink(n) : 0;
        }
      }
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    post.length = 0;
    xf();
    scene(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return vacuum_sealer_hi;
},
function(){
const office_chair_hi = (() => {
  // キャスター付き事務椅子　12fps・48コマ
  const S = 164, D = 74, Z = S / D, P = (D - 68) >> 1, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint32Array(S * S), tb = new Uint32Array(S * S);
  let tg = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [], memo = {};
  const BY = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(k => ((k + 0.5) / 16 - 0.5) * 0.9));
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  function C(h) {
    if (typeof h !== "string") return h;
    let c = memo[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  // 色の段（暗→明）を細かく補間する
  function R(hs, steps = 22) {
    const src = hs.map(C), r = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s;
      r[i] = c >>> 0;
    }
    return r;
  }
  function tone(r, v, X, Y) {
    const k = (v * (r.length - 1) + BY[((Y & 3) << 2) | (X & 3)] + 0.5) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  const lit = (nx, ny, nz) => -0.42 * nx - 0.55 * ny + 0.72 * nz;
  function ink(c) {
    return (0xff000000 | ((24 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.17) << 8) | (20 + (c & 255) * 0.21)) >>> 0;
  }
  // 回転(a, 中心ox,oy)と平行移動(tx,ty)。引数なしで解除
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  function toX(x, y) { return (P + 0.5 + OX + TX + (x - OX) * CA - (y - OY) * SA) * Z; }
  function toY(x, y) { return (P + 0.5 + OY + TY + (x - OX) * SA + (y - OY) * CA) * Z; }
  function mark(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0, X = toX(x, y), Y = toY(x, y);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(e));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(f));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5) / Z - 0.5 - P - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5) / Z - 0.5 - P - OX - TX;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA, X, Y);
        if (c) tg[Y * S + X] = c;
      }
    }
  }
  // 塗り方：色の段・単色・関数のいずれか
  function paint(c, tex) {
    if (typeof c === "string" || typeof c === "number") { const k = C(c); return () => k; }
    if (typeof c === "function") return (v, lx, ly, X, Y, t) => C(c(lx, ly, X, Y, v, t));
    if (tex) return (v, lx, ly, X, Y) => tone(c, v + tex(lx, ly, X, Y), X, Y);
    return (v, lx, ly, X, Y) => tone(c, v, X, Y);
  }
  // 画面の上に別の部品を重ね、境目に濃い輪郭を入れる
  function comp() {
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tb[i]) g[i] = tb[i];
        else if (g[i]) {
          const n = tb[i - 1] || tb[i + 1] || tb[i - S] || tb[i + S];
          if (n) g[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) tb.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function begin() { tg = tb; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function layer(fn) {
    if (tg !== g) { fn(); return; }
    begin();
    fn();
    tg = g;
    if (bx1 >= bx0) comp();
  }
  function ell(cx, cy, rx, ry, c, tex) {
    const p = paint(c, tex);
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      let v = lit(nx, ny, Math.sqrt(1 - d));
      if (d > 0.68 && nx + ny > 0.45) v += 0.13;
      return p(v, lx, ly, X, Y);
    });
  }
  // 太さの変わる線（円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, tex) {
    const M = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1, p = paint(c, tex);
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (lx, ly, X, Y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return 0;
      return p(lit(dx / r, dy / r, Math.sqrt(1 - d)), lx, ly, X, Y, t);
    });
  }
  // 多角形（左上が明るく、縁に面取りの明暗）
  function poly(q, c, tex) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < q.length; i++) {
      const v = q[i], w = q[(i + 1) % q.length];
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      area += v[0] * w[1] - w[0] * v[1];
    }
    const bevel = typeof c === "object", p = paint(c, tex), edges = [];
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xj = q[j][0], yj = q[j][1], ux = q[i][0] - xj, uy = q[i][1] - yj, l = Math.hypot(ux, uy) || 1, s = area > 0 ? 1 : -1;
      edges.push([xj, yj, ux, uy, l * l, lit(s * uy / l, -s * ux / l, 0)]);
    }
    shape(a, b, e, f, (lx, ly, X, Y) => {
      let inside = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      let v = 1 - 0.5 * (lx - a) / (e - a + 1) - 0.5 * (ly - b) / (f - b + 1);
      if (bevel) {
        let best = 1.3, k = 0;
        for (let i = 0; i < edges.length; i++) {
          const d = edges[i];
          let t = ((lx - d[0]) * d[2] + (ly - d[1]) * d[3]) / d[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const h = Math.hypot(lx - d[0] - t * d[2], ly - d[1] - t * d[3]);
          if (h < best) { best = h; k = d[5]; }
        }
        v += k * (1.3 - best) * 0.42;
      }
      return p(v, lx, ly, X, Y);
    });
  }
  // 面取りした角丸の箱
  function box(x, y, w, h, c, tex, rad = 1.2) {
    const x0 = x - 0.5, y0 = y - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh, p = paint(c, tex);
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, X, Y) => {
      const qx = Math.abs(lx - cx) - hw + rad, qy = Math.abs(ly - cy) - hh + rad;
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > rad) return 0;
      let v = 0.56 - (lx - cx) / w * 0.14 - (ly - cy) / h * 0.24;
      if (ly - y0 < 1.1 || lx - x0 < 0.9) v += 0.24;
      if (y0 + h - ly < 1.5 || x0 + w - lx < 1.2) v -= 0.32;
      return p(v, lx, ly, X, Y);
    });
  }
  // 動かない部品は最初に一度だけ描いておく
  function bake(fn) {
    begin();
    fn();
    tg = g;
    const d = new Uint32Array(S * S), idx = [], ring = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tb[i]) { d[i] = tb[i]; idx.push(i); }
        else {
          const n = tb[i - 1] || tb[i + 1] || tb[i - S] || tb[i + S];
          if (n) ring.push(i, ink(n));
        }
      }
    }
    const sp = { d, idx: Int32Array.from(idx), ring, bb: [bx0, by0, bx1, by1] };
    for (let y = by0; y <= by1; y++) tb.fill(0, y * S + bx0, y * S + bx1 + 1);
    return sp;
  }
  function stamp(sp, dx = 0, dy = 0) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z), o = oy * S + ox, ring = sp.ring, idx = sp.idx, b = sp.bb;
    const safe = b[0] + ox >= 2 && b[2] + ox <= S - 3 && b[1] + oy >= 2 && b[3] + oy <= S - 3;
    const ok = i => { const x = i % S + ox, y = ((i / S) | 0) + oy; return x >= 2 && x <= S - 3 && y >= 2 && y <= S - 3; };
    for (let k = 0; k < ring.length; k += 2) if ((safe || ok(ring[k])) && g[ring[k] + o]) g[ring[k] + o] = ring[k + 1];
    for (let k = 0; k < idx.length; k++) if (safe || ok(idx[k])) g[idx[k] + o] = sp.d[idx[k]];
  }
  function dot(x, y, c, r = 0.55) {
    const X = toX(x, y), Y = toY(x, y), pr = r * Z, k = C(c);
    const xa = Math.max(2, Math.floor(X - pr)), xb = Math.min(S - 3, Math.ceil(X + pr));
    const ya = Math.max(2, Math.floor(Y - pr)), yb = Math.min(S - 3, Math.ceil(Y + pr));
    mark(xa, ya, xb, yb);
    for (let v = ya; v <= yb; v++) for (let u = xa; u <= xb; u++) if ((u + 0.5 - X) * (u + 0.5 - X) + (v + 0.5 - Y) * (v + 0.5 - Y) <= pr * pr) tg[v * S + u] = k;
  }
  // 輪郭処理の後に重ねる光や粒（画素座標）
  function pix(X, Y, c) {
    if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) post.push(Y * S + X, c);
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const ax = toX(x0, y0), ay = toY(x0, y0), bx = toX(x1, y1), by = toY(x1, y1), k = C(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - w / 2), Y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) pix(X + u, Y + v, k);
    }
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // なめらかな揺らぎ（0〜1）。表を引くだけなので軽い
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const i = (yi & 63) << 6, j = ((yi + 1) & 63) << 6, p = xi & 63, q = (xi + 1) & 63;
    const a = NT[i | p], b = NT[i | q], c = NT[j | p], d = NT[j | q];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const MESH = R(["#0a0c12", "#14161e", "#242834", "#3a4050", "#596278", "#7c86a0"]);
  const GRAY = R(["#30343f", "#484e60", "#6c7488", "#949cb0", "#c0c8d8", "#e4eaf4", "#ffffff"]);
  const M0 = C("#181c26"), M1 = C("#6a7490"), M2 = C("#464e64"), M3 = C("#10121a");
  const metal = (lx, ly) => (sn(lx * 0.5, ly * 4) - 0.5) * 0.14;
  const cloth = (lx, ly) => (sn(lx * 3, ly * 3) - 0.5) * 0.24;
  const caster = bake(() => {
    ell(34, 40, 3.5, 3.5, MESH);
    ell(34, 40.2, 1.8, 1.8, GRAY);
    dot(34, 40.2, "#242834", 0.55);
    dot(32.4, 38.4, "#7c86a0", 0.5);
    seg(31.6, 37.8, 36.4, 37.8, 1.2, 1.2, MESH);
  });
  function scene(f, ph) {
    const a = ph + 0.45, lift = Math.sin(ph) * 3;
    const feet = [];
    for (let i = 0; i < 5; i++) {
      const t = a + i * TAU / 5;
      feet.push([34 + Math.sin(t) * 20, 54 + Math.cos(t) * 5.5]);
    }
    feet.sort((p, q) => p[1] - q[1]);
    for (const [x, y] of feet) {
      layer(() => {
        seg(34, 52, x, y, 2.7, 1.85, GRAY, metal);
        seg(34, 51, x, y - 0.9, 0.35, 0.35, "#e4eaf4");
      });
      stamp(caster, x - 34, y + 4 - 40);
    }
    layer(() => {
      seg(34, 40 + lift, 34, 52, 2.4, 2.4, GRAY);
      seg(33, 41 + lift, 33, 48, 0.4, 0.4, "#ffffff");
      seg(34, 47.6, 34, 53, 3.8, 3.8, MESH);
      seg(31.4, 47.6, 36.6, 47.6, 0.35, 0.35, "#7c86a0");
      ell(34, 53.4, 4.6, 2.2, GRAY);
    });
    const c = Math.cos(a), s = Math.sin(a);
    const back = () => {
      const x = 34 + s * 13, hw = 6 + Math.abs(c) * 10, y = 7 + lift + (1 - c) * 1.5;
      layer(() => seg(34 + s * 8, 39 + lift, x, y + 20, 2.4, 2.4, MESH));
      layer(() => {
        box(x - hw, y, hw * 2 + 1, 24, MESH, cloth, 3.4);
        const x0 = x - hw + 2.2, x1 = x + hw - 1.6, y0 = y + 2.2, y1 = y + 19;
        poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], (lx, ly) => {
          const p = (lx - x + ly - y + 90) % 2.6, q = (lx - x - ly + y + 90) % 2.6;
          if (p < 0.6 || q < 0.6) return (lx - x) / hw + (ly - y - 10) / 14 < -0.3 ? M1 : M2;
          return ly - y < 4 ? M3 : M0;
        });
        seg(x - hw + 3, y + 15, x + hw - 3, y + 15, 1.25, 1.25, GRAY);
        seg(x - hw + 3, y + 1, x + hw - 3, y + 1, 0.35, 0.35, "#7c86a0");
      });
    };
    const arm = side => {
      const t = a + side * Math.PI / 2, x = 34 + Math.sin(t) * 19, z = Math.cos(t) * 4;
      layer(() => {
        seg(34 + Math.sin(t) * 14, 41 + lift + z, x, 33 + lift + z, 1.6, 1.6, GRAY, metal);
        seg(x - c * side - 3, 32 + lift + z, x + 3, 32 + lift + z, 2.45, 2.45, MESH, cloth);
        seg(x - 2.2, 30.6 + lift + z, x + 2, 30.6 + lift + z, 0.3, 0.3, "#7c86a0");
      });
    };
    const arms = [-1, 1].sort((p, q) => Math.cos(a + p * Math.PI / 2) - Math.cos(a + q * Math.PI / 2));
    if (c > -0.2) back();
    arm(arms[0]);
    layer(() => {
      ell(34, 40 + lift, 18, 6.5, MESH, cloth);
      ell(34, 37.5 + lift, 18, 6, GRAY, cloth);
      ell(34 - s * 2, 37 + lift, 12, 3.6, R(["#585f74", "#6c7488", "#828aa0", "#949cb0", "#c0c8d8"]), cloth);
      for (let i = 0; i < 22; i++) {
        const t = i * TAU / 22 + a;
        dot(34 + Math.cos(t) * 15.4, 37.3 + lift + Math.sin(t) * 4.8, "#484e60", 0.3);
      }
    });
    arm(arms[1]);
    if (c <= -0.2) back();
    if (f % 12 < 6) {
      line(9, 29 + lift, 10.6, 32.4 + lift, "#98dcff", 2); line(7, 33 + lift, 8, 35.4 + lift, "#48a0e8", 2);
      line(59, 23 - lift, 60.6, 26.4 - lift, "#98dcff", 2); line(61.6, 27 - lift, 62.4, 29.4 - lift, "#48a0e8", 2);
    }
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = g[i];
        if (c) out[i] = c;
        else {
          const n = g[i - S] || g[i - 1] || g[i + 1] || g[i + S];
          out[i] = n ? ink(n) : 0;
        }
      }
    }
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    post.length = 0;
    xf();
    scene(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return office_chair_hi;
}
]);
