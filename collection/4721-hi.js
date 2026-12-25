window.pixelBatch("4721-hi",[
function(){
const raden_shell_hi = (() => {
  // 螺鈿の貝片　12fps・48コマ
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

  const LAC = R(["#050306", "#0a060c", "#160e18", "#261a28", "#46344c", "#80688c", "#c0a8cc"], 28);
  const SHELL = ["#2cb890", "#54dcb0", "#a0f8d0", "#e8fff4", "#a8e8ff", "#90b4f8", "#c8a0f4", "#f498d8", "#ffb8d0", "#ffe8ec", "#d0f8c0", "#70e0a0"].map(C);
  const IRI = R(["#2cb890", "#54dcb0", "#a0f8d0", "#e8fff4", "#a8e8ff", "#90b4f8", "#c8a0f4", "#f498d8", "#ffb8d0", "#ffe8ec", "#d0f8c0", "#70e0a0", "#2cb890"], 48);
  // 干渉色：真珠層の筋と色の流れ
  function shimmer(f, ox, oy, k) {
    return (lx, ly, px, py) => {
      const n = sn((lx - ox) * 0.3 + 12, (ly - oy) * 0.3 + 12);
      const facet = Math.floor((lx - ox) / 3.6 + Math.sin(ly * 0.6)) + Math.floor((ly - oy) / 3.6 + Math.sin(lx * 0.5));
      const phase = ((lx + ly) * 0.22 + facet * 1.3 + n * 4 + k - f / 4) / 12;
      let i = ((phase % 1 + 1) % 1) * 47;
      const stria = Math.sin((lx - ox) * 1.2 - (ly - oy) * 2.6 + n * 9);
      const c = IRI[(i + BY[((py & 3) << 2) | (px & 3)] + 0.5) | 0];
      if (stria > 0.9) return SHELL[3];
      if (stria < -0.9) return IRI[((i + 8) % 48) | 0];
      return c;
    };
  }
  const tray = bake(() => {
    layer(() => {
      ell(34, 39, 30, 23, LAC);
      ell(34, 36, 30, 23, LAC, (lx, ly) => 0.06);
    });
    layer(() => {
      ell(34, 36, 27, 20, LAC, () => 0.28);
      ell(34, 36, 26.2, 19.2, (lx, ly, px, py) => {
        const v = (lx - 34) * 0.7 + (ly - 36);
        const sheen = Math.hypot((lx - 25) / 11, (ly - 26) / 5);
        const speck = h2(px, py) > 0.992 ? 0.45 : 0;
        return tone(LAC, (v < -18 ? 0.1 : v > 20 ? 0.45 : 0.28) + (sheen < 1 ? (1 - sheen) * 0.2 : 0) + (v + 36 > 58 ? 0.06 : 0) + speck, px, py);
      });
    });
    for (let i = -14; i <= 14; i++) {
      const t = -2.2 + i * 0.035;
      dot(34 + Math.cos(t) * 28.4, 36 + Math.sin(t) * 21.4, Math.abs(i) < 6 ? "#c0a8cc" : "#80688c", Math.abs(i) < 6 ? 0.55 : 0.4);
      dot(34 + Math.cos(t + Math.PI) * 28.4, 36 + Math.sin(t + Math.PI) * 21.4, "#46344c", 0.45);
    }
  });
  function scene(f, ph) {
    stamp(tray);
    // 花形の貝片
    for (let i = 0; i < 6; i++) {
      const t = -Math.PI / 2 + i * TAU / 6, c = Math.cos(t), s = Math.sin(t);
      const at = (r, q) => [34 + (c * r - s * q) * 1.2, 36 + (s * r + c * q) * 0.9];
      layer(() => poly([at(5, -1.5), at(7, -4), at(10, -6), at(13.5, -6.6), at(16, -6), at(19, -3.8), at(20, -1), at(19, 2.6), at(17, 5), at(13, 6.6), at(10, 6), at(7, 3.8), at(5, 1.5)], shimmer(f, 34, 36, i * 2)));
      const a = at(7, 0), b = at(17, -1);
      seg(a[0], a[1], b[0], b[1], 0.4, 0.24, "#e8fff4");
      for (const q of [-1, 1]) { const m = at(10, q * 1), n = at(15.6, q * 3.6); seg(m[0], m[1], n[0], n[1], 0.3, 0.16, SHELL[(i * 2 + 3 + Math.floor(f / 4)) % 12]); }
    }
    layer(() => {
      ell(34, 36, 5.6, 4.6, shimmer(f * 2, 3, 5, 6));
      for (let i = 0; i < 10; i++) { const a = i * TAU / 10; dot(34 + Math.cos(a) * 3.6, 36 + Math.sin(a) * 2.9, i % 2 ? "#ffffff" : "#90b4f8", 0.4); }
    });
    dot(32.4, 34.2, "#ffffff", 0.95);
    // 散らした小片
    for (const [x, y, k] of [[13, 33, 0], [55, 40, 4], [17, 47, 7], [50, 24, 9], [19, 25, 2], [52, 49, 5]]) {
      const n = (k + Math.floor(f / 4)) % 12;
      layer(() => {
        poly([[x - 2.2, y], [x - 0.2, y - 2.2], [x + 3.2, y], [x, y + 2.2]], SHELL[n]);
        poly([[x - 2.2, y], [x - 0.2, y - 2.2], [x, y]], SHELL[(n + 2) % 12]);
        dot(x - 0.6, y - 0.7, "#ffffff", 0.35);
      });
    }
    const sp = [[34, 21], [51, 29], [45, 46], [22, 44], [17, 28], [34, 36]];
    const i = Math.floor(f / 8);
    sparkle(sp[i][0], sp[i][1], [0, 1, 2, 3, 3, 2, 1, 0][f % 8], "#a8e8ff", "#e8fff4");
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
return raden_shell_hi;
},
function(){
const dish_rack_hi = (() => {
  // 水切りかご　12fps・48コマ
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

  const STEEL = R(["#2c3648", "#485468", "#74849c", "#a4b4c8", "#d0dcec", "#ffffff"]);
  const WHITE = R(["#687494", "#8c9ab8", "#bcc8e0", "#e4ecf8", "#ffffff"]);
  const BLUE = R(["#081840", "#102c70", "#1c4ca8", "#2c74d8", "#68acf4", "#c0e4ff"]);
  const PINK = R(["#4c0c20", "#8a2040", "#c03c60", "#ec6c84", "#ffa8b0", "#ffe0e0"]);
  const CLAY = R(["#340c04", "#5c1c0c", "#94381c", "#c8582c", "#ec8448", "#ffc090"]);
  const TEAL = R(["#0c3830", "#1c5048", "#2c7468", "#48a894", "#84d8c0", "#d0fff0"]);
  const WATER = R(["#286c9c", "#3c8cc0", "#60b0dc", "#8cd0f0", "#c4ecff"]);
  const BACK = bake(() => {
    layer(() => {
      ell(33, 57, 29, 6, STEEL);
      ell(33, 56.6, 26, 4.3, STEEL, () => -0.3);
      ell(33, 56.6, 25, 3.8, WATER, (lx, ly) => (sn(lx * 0.5, ly * 2.4) - 0.5) * 0.34);
    });
    layer(() => {
      seg(7, 30, 59, 30, 1, 1, STEEL);
      for (let x = 7; x <= 59; x += 13) seg(x, 30, x, 46, 0.9, 0.9, STEEL);
    });
    [[18, 27, BLUE, 0], [27, 28, WHITE, 1], [36, 29, PINK, 2]].forEach(([x, y, c, kind]) => {
      layer(() => {
        ell(x, y, 8, 14, c);
        ell(x + 0.6, y + 0.1, 5.6, 11, c, () => -0.34);
        ell(x + 0.9, y + 0.4, 5, 10, c, (lx, ly) => (lx - x) / 20 + (ly - y) / 40);
        ell(x + 1, y + 0.5, 3, 7, c, (lx, ly) => (lx - x) / 14 + (ly - y) / 40 - 0.08);
        for (let i = 0; i < 18; i++) {
          const a = i * TAU / 18;
          if (kind === 0 && i % 2) dot(x + Math.cos(a) * 6.6, y + Math.sin(a) * 12.2, "#c0e4ff", 0.45);
          if (kind === 1 && i % 3 === 0) dot(x + Math.cos(a) * 6.4, y + Math.sin(a) * 12, "#2c74d8", 0.5);
          if (kind === 2 && i % 2) dot(x + Math.cos(a) * 6.6, y + Math.sin(a) * 12.2, "#ffe0e0", 0.35);
        }
        seg(x - 5.6, y - 6, x - 3.4, y - 10.4, 0.55, 0.55, "#ffffff");
      });
    });
    layer(() => {
      ell(47, 43, 9, 11, (lx, ly, px, py) => ly > 44 ? 0 : tone(CLAY, 0.7 - (lx - 47) / 18 - (ly - 38) / 24 + (sn(lx * 1.6, ly * 1.6) - 0.5) * 0.14 + (ly > 37 && ly < 38.2 ? 0.3 : 0), px, py));
      seg(39, 44, 55, 44, 1.4, 1.4, CLAY, () => -0.3);
      seg(43, 32, 51, 32, 1.4, 1.4, CLAY);
      seg(41.4, 40, 43.6, 35.4, 0.5, 0.5, "#ffc090");
    });
    layer(() => {
      seg(54, 36, 50, 10, 1.1, 1.1, R(["#4c1c08", "#7c3410", "#ac541c", "#f4ac5c"]));
      seg(57, 36, 56, 9, 1.1, 1.1, R(["#4c1c08", "#7c3410", "#ac541c", "#f4ac5c"]));
      seg(60, 36, 62, 13, 1.1, 1.1, R(["#3c1c10", "#70081c", "#b41830", "#e83c44", "#ff9c8c"]));
      for (const [x, y] of [[50.5, 13], [56, 12], [61.7, 16]]) { seg(x - 0.9, y, x + 0.9, y + 0.2, 0.3, 0.3, "#f4b41e"); seg(x - 0.9, y + 1.5, x + 0.9, y + 1.7, 0.3, 0.3, "#f4b41e"); }
    });
    layer(() => {
      box(51, 27, 13, 22, TEAL, (lx, ly) => (((lx % 2.4) + 2.4) % 2.4 < 0.6 ? 0.08 : 0), 2);
      seg(51.6, 28.6, 62.4, 28.6, 0.5, 0.5, "#d0fff0");
      for (let y = 32; y < 46; y += 4) for (let x = 54; x < 62; x += 3) { ell(x, y, 0.9, 1.2, "#0c3830"); dot(x + 0.3, y + 1.1, "#84d8c0", 0.3); }
    });
  });
  const FRONT = bake(() => {
    layer(() => {
      seg(5, 41, 50, 41, 1.3, 1.3, STEEL);
      for (let x = 10; x <= 46; x += 9) seg(x, 41, x, 50, 0.9, 0.9, STEEL);
      seg(5, 50, 63, 50, 1.5, 1.5, STEEL);
      seg(5, 30, 5, 54, 1.4, 1.4, STEEL);
      seg(63, 49, 63, 54, 1.4, 1.4, STEEL);
      ell(5, 29.6, 1.9, 1.9, STEEL); dot(4.4, 29, "#ffffff", 0.5);
      for (let x = 10; x <= 46; x += 9) { dot(x, 41, "#ffffff", 0.45); dot(x, 50, "#2c3648", 0.55); }
      for (const x of [5, 63]) ell(x, 54.4, 1.9, 1.2, R(["#14161e", "#384058", "#8894b0"]));
    });
  });
  function scene(f, ph) {
    stamp(BACK);
    stamp(FRONT);
    // 水滴と波紋
    [[14, 0], [31, 16], [45, 32]].forEach(([x, off], n) => {
      const u = (f + off) % 24;
      if (u < 12) {
        const y = 49 + Math.pow(u / 12, 2) * 8;
        layer(() => {
          seg(x, y - 1.8, x, y + 0.3, 0.28, 1.05, R(["#1c4ca8", "#48a0e8", "#98dcff", "#ffffff"]));
          dot(x - 0.3, y + 0.1, "#ffffff", 0.34);
        });
        if (u > 8) glint(x, 49.4, "#c0e4ff", 2);
      } else {
        const r = 1 + (u - 12) * 0.6;
        for (let q = 0; q < 2; q++) {
          const rr = r - q * 2.2;
          if (rr <= 0.4) continue;
          for (let k = 0; k < 48; k++) glint(x + Math.cos(k * TAU / 48) * rr, 57 + Math.sin(k * TAU / 48) * rr * 0.35, q === 0 && u < 18 ? "#ffffff" : "#c4ecff", q ? 1 : 2);
        }
        if (u < 16) for (const s of [-1, 1]) glint(x + s * (u - 11) * 0.8, 56 - Math.sin((u - 12) / 4 * Math.PI) * 2.4, "#e0f6ff", 2);
      }
    });
    const sp = [[16, 24], [33, 27], [46, 36], [24, 26]][Math.floor(f / 12)];
    sparkle(sp[0], sp[1], [0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 0, 0][f % 12], "#98dcff", "#ffffff");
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
return dish_rack_hi;
},
function(){
const ice_flower_bloom_hi = (() => {
  // 氷の花の開花　12fps・48コマ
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

  const ICE = R(["#0c3470", "#1c58a8", "#2c8cd8", "#54c0f4", "#98e4ff", "#e4fcff", "#ffffff"], 28);
  const FROST = R(["#44609c", "#6c8cc0", "#9cbce4", "#cce4fc", "#e8f4ff", "#ffffff"]);
  const crystal = (lx, ly) => (sn(lx * 0.9, ly * 0.9) - 0.5) * 0.2 + (((lx - ly * 0.6) % 3.4 + 3.4) % 3.4 < 0.5 ? 0.1 : 0);
  const ground = bake(() => {
    layer(() => {
      ell(34, 54, 29, 7.5, FROST, (lx, ly) => (sn(lx * 1.3, ly * 2) - 0.5) * 0.3 + (h2(lx * 3, ly * 3) > 0.94 ? 0.3 : 0));
      for (let i = 0; i < 9; i++) {
        const x = 9 + i * 6.3, y = 53 + (i % 3) * 2.5, h = 3 + (i % 2) * 2;
        layer(() => {
          poly([[x - 2.5, y + 2], [x, y - h], [x, y + 2.4]], FROST);
          poly([[x, y - h], [x + 2.5, y + 2], [x, y + 2.4]], "#9cbce4");
          seg(x, y - h + 0.6, x, y + 1.6, 0.25, 0.25, "#ffffff");
        });
      }
    });
  });
  const stem = bake(() => {
    layer(() => { seg(34, 55, 34, 38, 3, 2.2, ICE, crystal); seg(33.2, 53, 33.2, 40, 0.4, 0.4, "#e4fcff"); });
    for (const s of [-1, 1]) {
      layer(() => {
        poly([[34, 50], [34 + s * 6, 45], [34 + s * 12, 43], [34 + s * 19, 48], [34 + s * 10, 52]], s < 0 ? "#54c0f4" : "#2c8cd8");
        poly([[34, 50], [34 + s * 6, 45], [34 + s * 12, 43], [34 + s * 19, 48]], s < 0 ? "#98e4ff" : "#54c0f4");
        seg(34, 50, 34 + s * 17, 47.6, 0.35, 0.25, "#e4fcff");
        for (let i = 1; i <= 3; i++) seg(34 + s * i * 4, 49.6 - i * 0.5, 34 + s * (i * 4 + 2.4), 46.6 - i * 0.5, 0.25, 0.16, "#e4fcff");
      });
    }
  });
  const L1 = C("#98e4ff"), L2 = C("#54c0f4"), L3 = C("#e4fcff");
  function petal(a, len, wd, grow, cy) {
    if (grow <= 0.05) return;
    const L = len * grow, w = wd * grow, c = Math.cos(a), s = Math.sin(a);
    const at = (r, q) => [34 + c * r - s * q, cy + (s * r + c * q) * 0.78];
    const lum = lit(c, s, 0.5) * 0.28;
    layer(() => {
      for (const q of [-1, 1]) {
        const base = (q < 0 ? 0.72 : 0.5) + lum;
        poly([at(0, 0), at(L * 0.34, q * w * 0.78), at(L * 0.55, q * w), at(L * 0.8, q * w * 0.5), at(L, 0)], (lx, ly, px, py) => {
          const d = Math.hypot(lx - 34, (ly - cy) / 0.78) / (L || 1);
          return tone(ICE, base + (d - 0.55) * 0.42 + (sn(lx * 0.8, ly * 0.8) - 0.5) * 0.16, px, py);
        });
      }
      const a0 = at(2, 0), a1 = at(L - 2.4, 0);
      seg(a0[0], a0[1], a1[0], a1[1], 0.45, 0.2, L3);
      for (const q of [-1, 1]) {
        const b0 = at(L * 0.44, 0), b1 = at(L * 0.66, q * w * 0.66);
        seg(b0[0], b0[1], b1[0], b1[1], 0.28, 0.2, q < 0 ? L1 : L2);
      }
      const e0 = at(L * 0.55, -w * 0.9), e1 = at(L * 0.92, -w * 0.14);
      seg(e0[0], e0[1], e1[0], e1[1], 0.3, 0.3, L3);
    });
  }
  function scene(f, ph) {
    const u = (f + 28) % 48, burst = u >= 38;
    const g1 = u < 14 ? u / 14 : 1, g2 = clamp((u - 8) / 14), g3 = clamp((u - 16) / 12);
    stamp(ground);
    stamp(stem);
    const cy = 30;
    if (!burst) {
      const br = 1 + Math.sin(ph * 4) * 0.02;
      for (let i = 0; i < 8; i++) petal(i * TAU / 8 + Math.PI / 8, 27 * br, 7, g1, cy);
      for (let i = 0; i < 8; i++) petal(i * TAU / 8, 20 * br, 6, g2, cy);
      for (let i = 0; i < 6; i++) petal(i * TAU / 6 - Math.PI / 2, 12, 4.5, g3, cy);
      layer(() => {
        ell(34, cy, 3 + g3 * 2, 2.5 + g3 * 1.5, FROST);
        for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + ph; dot(34 + Math.cos(a) * (1.6 + g3), cy + Math.sin(a) * (1.3 + g3 * 0.8), "#ffffff", 0.42); }
      });
    } else {
      const t = (u - 38) / 10;
      for (let i = 0; i < 26; i++) {
        const a = i * 2.39996, r = 5 + (i % 5) * 4 + t * 9;
        const x = 34 + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.75 + t * t * 9;
        const q = 4 * (1 - t) + 1, tilt = Math.sin(i * 1.7 + t * 5) * 0.4;
        layer(() => {
          poly([[x - q * 0.6, y], [x + tilt * q, y - q], [x - tilt * q, y + q]], ICE[16 + (i % 3) * 4]);
          poly([[x + q * 0.6, y], [x + tilt * q, y - q], [x - tilt * q, y + q]], ICE[9 + (i % 3) * 4]);
        });
        if ((i + u) % 5 === 0) glint(x + tilt * q, y - q, "#ffffff", 2);
      }
      layer(() => ell(34, lerp(cy, 38, t), 4, 3, FROST));
    }
    for (let i = 0; i < 9; i++) {
      const k = (f + i * 11) % 24;
      if (k > 7) continue;
      sparkle(10 + (i * 23) % 49, 10 + (i * 17) % 40, [0, 1, 1, 2, 2, 1, 1, 0][k], "#54c0f4", "#e4fcff");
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
return ice_flower_bloom_hi;
},
function(){
const elephant_howdah_hi = (() => {
  // 象の輿　12fps・48コマ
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

  const ELE = R(["#28243a", "#3c3850", "#57536c", "#76728c", "#9894ac", "#bcb8cc", "#dcd8e8"], 28);
  const RED = R(["#48041a", "#70081c", "#a8102c", "#dc2440", "#ff5c6c", "#ffa0a8"]);
  const GOLD = R(["#5c2e04", "#8a4e0a", "#c88610", "#f4b41e", "#ffd954", "#fff4ac"]);
  const IVORY = R(["#a89878", "#c8b898", "#eee0c4", "#fffaea"]);
  const skin = (lx, ly) => (sn(lx * 1.7, ly * 1.7) - 0.5) * 0.22 + (Math.sin(ly * 2.2 + sn(lx * 0.4, ly * 0.4) * 9) > 0.86 ? -0.12 : 0);
  const gilt = (lx, ly) => (sn(lx * 2.6, ly * 2.6) - 0.5) * 0.2;
  const trunk = (lx, ly) => (((ly + Math.sin(lx * 0.7)) % 2 + 2) % 2 < 0.5 ? -0.14 : 0.02) + (sn(lx * 2, ly * 2) - 0.5) * 0.14;
  const torso = bake(() => ell(40, 37, 18, 13, ELE, skin));
  const headBase = bake(() => {
    ell(18, 30, 11, 12, ELE, skin);
  });
  const tusk = bake(() => {
    layer(() => {
      seg(13, 39, 8, 45, 2.1, 1.45, IVORY, (lx, ly) => (ly % 2 < 0.4 ? -0.1 : 0));
      seg(8, 45, 5, 44, 1.45, 0.5, IVORY);
      seg(11.6, 40, 8.6, 43.6, 0.35, 0.35, "#ffffff");
    });
    ell(12.4, 28.6, 1.6, 1.7, "#251728");
    dot(11.9, 28, "#ffffff", 0.48);
    dot(13, 29.4, "#57536c", 0.3);
    seg(10.2, 25.6, 12.4, 24.8, 0.25, 0.34, "#57536c"); seg(12.4, 24.8, 14.6, 25.6, 0.34, 0.22, "#57536c");
    seg(10.4, 31, 14.6, 31.4, 0.3, 0.3, "#57536c");
    layer(() => {
      poly([[14, 19], [22, 20], [18, 29]], RED);
      seg(14.8, 19.6, 18, 27.6, 0.35, 0.35, "#ffd954"); seg(21.4, 20.4, 18, 27.6, 0.35, 0.35, "#ffd954");
      ell(17.6, 22.4, 2.2, 2.2, GOLD); ell(17.6, 22.4, 1.1, 1.1, R(["#08402c", "#2cae6a", "#a0f0c8"])); dot(18, 29.6, "#ffd954", 0.6);
    });
  });
  const cloth = bake(() => {
    layer(() => {
      poly([[33, 26], [54, 26], [57, 45], [34, 45]], (lx, ly, px, py) => {
        if (ly > 42 || ly < 28.5) {
          const q = ((lx % 3) + 3) % 3, d = Math.abs(q - 1.5) + Math.abs(ly - (ly > 42 ? 43.5 : 27.2));
          return ly > 44.4 || ly < 26.4 ? "#8a4e0a" : d < 0.8 ? "#fff4ac" : d < 1.6 ? "#ffd954" : "#c88610";
        }
        const d = Math.abs(lx - 45) + Math.abs(ly - 36);
        if (d < 1) return "#a0f0c8";
        if (d < 2.2) return "#168654";
        if (d < 4) return tone(GOLD, 0.85 - (lx - 41) / 16 - (ly - 32) / 20, px, py);
        if (d < 4.6) return "#8a4e0a";
        if (d > 6.4 && d < 7.2) return "#f4b41e";
        const weave = (lx + ly) % 2.4 < 0.6 && (lx - ly + 60) % 2.4 < 0.6 ? 0.2 : 0;
        const fold = Math.sin((lx - 34) * 0.75 + (ly - 26) * 0.08) * 0.14;
        return tone(RED, 0.62 - (lx - 34) / 56 + fold + weave + (d < 6.4 ? 0.1 : 0), px, py);
      });
    });
  });
  const howdah = bake(() => {
    layer(() => {
      box(32, 21, 24, 7, GOLD, gilt);
      seg(33, 22.2, 54.4, 22.2, 0.35, 0.35, "#fff4ac");
      for (let x = 35; x <= 53; x += 4) { ell(x, 24.4, 1.1, 1.3, RED); dot(x - 0.3, 23.9, "#ffa0a8", 0.34); dot(x + 2, 24.4, "#8a4e0a", 0.4); }
      seg(33, 26.4, 54.4, 26.4, 0.3, 0.3, "#8a4e0a");
    });
    for (const x of [34, 53]) layer(() => { seg(x, 12, x, 21, 1.25, 1.25, GOLD); ell(x, 16.4, 1.7, 0.8, GOLD); });
    layer(() => {
      box(38, 17, 12, 5, RED);
      for (let x = 40; x <= 47; x += 3) seg(x, 18, x, 20.4, 0.3, 0.3, "#f4b41e");
    });
    layer(() => {
      poly([[29, 14], [33, 10], [40, 7], [44, 4.8], [48, 7], [55, 10], [59, 14]], (lx, ly, px, py) => {
        const t = clamp((ly - 5) / 9), rib = ((lx - 44) / (2 + t * 13) * 3.4 + 40) % 1;
        return tone(RED, 0.7 - (lx - 29) / 70 + (rib < 0.14 ? 0.24 : rib > 0.86 ? -0.22 : 0) - (ly > 12 ? 0.14 : 0), px, py);
      });
      seg(32.4, 11.4, 55.6, 11.4, 0.3, 0.3, "#f4b41e");
      seg(30, 14, 58, 14, 1.45, 1.45, GOLD, (lx) => (lx % 2 < 0.6 ? -0.24 : 0.06));
      seg(37, 12, 42, 8, 0.3, 0.3, "#ffd954");
      seg(51, 12, 46, 8, 0.3, 0.3, "#ffd954");
    });
    layer(() => { ell(44, 5, 2.3, 2.3, GOLD); ell(44, 2.8, 0.8, 1.4, GOLD); dot(43.3, 4.3, "#ffffff", 0.5); });
  });
  function scene(f, ph) {
    const w = ph * 2, b = Math.abs(Math.sin(w));
    const leg = (x, phase, back) => {
      const sw = Math.sin(w + phase) * 3, up = Math.max(0, Math.cos(w + phase)) * 2.5, dim = back ? () => -0.24 : skin;
      layer(() => {
        seg(x, 42 + b, x + sw, 57 - up, 4.6, 3.8, ELE, dim);
        seg(x + sw - 1.5, 59 - up, x + sw + 1.5, 59 - up, 3, 3, ELE, dim);
      });
      for (let i = -1; i <= 1; i++) ell(x + sw - 1 + i * 2.5 + 1, 61 - up, 1, 0.9, back ? "#c8b898" : "#f0e4d0");
      seg(x + sw - 3.6, 55 - up, x + sw + 3.6, 55 - up, 0.85, 0.85, GOLD);
      seg(x + sw - 3.4, 56.4 - up, x + sw + 3.4, 56.4 - up, 0.3, 0.3, "#8a4e0a");
      for (let i = -1; i <= 1; i++) dot(x + sw + i * 2, 55 - up, i ? "#fff4ac" : "#dc2440", 0.45);
    };
    leg(29, Math.PI, true);
    leg(50, 0, true);
    // しっぽ
    const tl = Math.sin(ph * 2) * 2;
    layer(() => {
      seg(55, 34 + b, 62, 46 + tl, 1.6, 0.95, ELE, skin);
      for (let i = -2; i <= 2; i++) seg(62, 46 + tl, 62 + i * 0.8, 50.4 + tl - Math.abs(i) * 0.5, 0.55, 0.22, "#3c3850");
    });
    stamp(torso, 0, b);
    leg(23, 0, false);
    leg(45, Math.PI, false);
    // 鼻
    const t = Math.sin(ph) * 3;
    layer(() => {
      let px = 13, py = 34 + b;
      for (let i = 1; i <= 18; i++) {
        const u = i / 18;
        const x = 13 - Math.sin(u * Math.PI * 0.75) * 7 + u * u * (t + 1), y = 34 + b + u * 21 - Math.pow(u, 4) * 5;
        seg(px, py, x, y, 4.6 - u * 2.6, 4.45 - u * 2.6, ELE, trunk);
        px = x; py = y;
      }
      ell(px + 0.6, py - 0.3, 1.1, 1.3, "#3c3850");
    });
    stamp(headBase, 0, b);
    stamp(tusk, 0, b);
    // 耳
    const ear = Math.sin(ph * 2 + 1) * 2.5;
    layer(() => {
      poly([[21, 22 + b], [25 + ear * 0.5, 20.4 + b], [29 + ear, 21 + b], [33 + ear, 28 + b], [33 + ear, 33 + b], [31 + ear, 39 + b], [25 + ear * 0.5, 42 + b], [22.6, 39 + b], [21, 34 + b]], ELE, skin);
      poly([[23, 25 + b], [26 + ear * 0.6, 24 + b], [28 + ear, 25 + b], [30 + ear, 30 + b], [28 + ear * 0.8, 37 + b], [25 + ear * 0.4, 38.6 + b], [24, 35 + b]], R(["#6c3c54", "#94586c", "#b87c94", "#dca4b4"]), skin);
      seg(24, 28 + b, 28 + ear * 0.8, 32 + b, 0.3, 0.18, "#94586c"); seg(24.4, 32 + b, 27 + ear * 0.6, 35.6 + b, 0.3, 0.18, "#94586c");
    });
    stamp(cloth, 0, b);
    for (let i = 0; i < 6; i++) {
      const x = 36 + i * 4, s = Math.sin(w + i) * 1.2;
      layer(() => {
        seg(x, 45.6 + b, x + s, 48 + b, 0.45, 0.45, "#c88610");
        ell(x + s, 48.4 + b, 1.1, 0.9, GOLD);
        for (let k = -1; k <= 1; k++) seg(x + s + k * 0.3, 49 + b, x + s * 1.25 + k * 1.1, 51.4 + b, 0.5, 0.3, k < 0 ? "#f4b41e" : k ? "#c88610" : "#ffd954");
      });
    }
    stamp(howdah, 0, b);
    for (let i = 0; i < 7; i++) {
      const x = 31 + i * 4.4, s = Math.sin(w + i * 0.8) * 0.8;
      seg(x, 14.6 + b, x + s, 16.8 + b, 0.3, 0.3, "#ffd954");
      ell(x + s, 17.6 + b, 0.85, 1.15, i % 2 ? RED : GOLD);
    }
    if (f % 12 < 6) {
      const p = [[44, 5], [33, 23], [45, 36], [55, 14]][Math.floor(f / 12)];
      sparkle(p[0], p[1] + b, [0, 1, 2, 3, 2, 1][f % 12], "#ffd954", "#fff4ac");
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
return elephant_howdah_hi;
},
function(){
const daily_mission_board_hi = (() => {
  // 日替わり任務の掲示札　12fps・48コマ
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

  const WOOD = R(["#2c1004", "#4c1c08", "#7c3410", "#ac541c", "#d47c30", "#f4ac5c", "#ffd498"], 28);
  const PAR = R(["#8c6c34", "#b48c50", "#e8cc90", "#f8e8bc", "#fffaea"]);
  const GOLD = R(["#5c2e04", "#8a4e0a", "#c88610", "#f4b41e", "#ffd954", "#fff4ac"]);
  const GRN = R(["#04281c", "#08402c", "#168654", "#2cc064", "#78e898", "#d0ffd8"]);
  const RED = R(["#48041a", "#70081c", "#c01c38", "#e83c50", "#ff8c90", "#ffd0c8"]);
  const grain = (lx, ly) => Math.sin(lx * 2.2 + sn(lx * 0.5, ly * 0.12) * 8) * 0.11 + (sn(lx * 4, ly * 1.2) - 0.5) * 0.1;
  const plank = (lx, ly) => Math.sin(lx * 1.7 + sn(lx * 0.4, ly * 0.1) * 7) * 0.05 + (((lx + 2) % 9.6 + 9.6) % 9.6 < 0.5 ? -0.14 : 0);
  const board = bake(() => {
    layer(() => {
      box(6, 8, 56, 57, WOOD, grain, 3);
      box(10, 12, 48, 49, R(["#160802", "#2c1004", "#4c1c08", "#6c2c0c"]), plank);
      seg(11, 12.4, 56, 12.4, 0.8, 0.8, "#160802"); seg(10, 13, 10, 59, 0.6, 0.6, "#160802");
      seg(12, 60.6, 57, 60.6, 0.35, 0.35, "#d47c30");
    });
    for (const [x, y] of [[9, 11], [58, 11], [9, 61], [58, 61]]) {
      layer(() => { ell(x, y, 2.2, 2.2, GOLD); seg(x - 0.9, y + 0.6, x + 0.9, y - 0.6, 0.25, 0.25, "#8a4e0a"); dot(x - 0.6, y - 0.8, "#ffffff", 0.34); });
    }
    layer(() => {
      box(21, 5, 26, 9, RED, (lx, ly) => (sn(lx * 2.2, ly * 2.2) - 0.5) * 0.12, 1.8);
      seg(23, 6, 44.6, 6, 0.35, 0.35, "#ffd0c8");
      seg(22.6, 11.8, 45, 11.8, 0.3, 0.3, "#ffd954");
      for (let i = -1; i <= 1; i++) {
        const x = 34 + i * 7;
        poly([[x - 2.2, 8.8], [x, 6.6], [x + 2.2, 8.8], [x, 11]], GOLD);
        dot(x, 8.6, "#fff4ac", 0.45);
      }
    });
  });
  const rows = [0, 1, 2].map(i => {
    const y = 15 + i * 11;
    return bake(() => {
      layer(() => {
        box(12, y, 44, 9, PAR, (lx, ly) => (sn(lx * 1.2, ly * 2.4) - 0.5) * 0.22 + (h2(lx * 4, ly * 4) > 0.96 ? -0.22 : 0) + (lx < 14 || lx > 53.4 ? -0.2 : 0) + 0.14, 1.6);
        for (const [a, q, w, c] of [[y + 2.8, 34 - i * 3, 0.62, "#7c4c24"], [y + 6, 39 - (i % 2) * 8, 0.45, "#b48c50"]]) {
          for (let x = 17; x < q; x += 3.4) seg(x, a, Math.min(q, x + 2.4), a, w, w, c);
        }
        ell(14.4, y + 2, 1.3, 1.3, RED);
        dot(14, y + 1.6, "#ffd0c8", 0.34);
      });
      layer(() => {
        ell(49, y + 4.5, 4.7, 4.7, R(["#8c6c34", "#b48c50", "#e8cc90", "#ffffff"]));
        ell(49, y + 4.5, 3.4, 3.4, "#b48c50");
        ell(49.2, y + 4.7, 3, 3, PAR, (lx, ly) => -(lx - 49 + ly - y - 4.5) / 30);
      });
    });
  });
  const checks = [0, 1, 2].map(i => {
    const y = 15 + i * 11;
    return bake(() => {
      layer(() => {
        seg(46, y + 4, 48.5, y + 7, 1.5, 1.75, GRN);
        seg(48.5, y + 7, 54.2, y + 0.8, 1.75, 1.15, GRN);
        seg(48.8, y + 5.8, 53.4, y + 1, 0.3, 0.3, "#d0ffd8");
      });
    });
  });
  const chest = bake(() => {
    layer(() => {
      box(24, 53, 20, 13, RED, (lx, ly) => (((ly % 3) + 3) % 3 < 0.5 ? -0.14 : 0.03));
      box(24, 52, 20, 6, RED, () => 0.14, 2.6);
      seg(27, 53, 41, 53, 0.4, 0.4, "#ffd0c8");
      seg(24, 58, 43, 58, 1.05, 1.05, GOLD);
      for (const x of [27, 40]) {
        seg(x, 53, x, 64, 1.05, 1.05, GOLD);
        for (const y of [54.4, 61.6]) dot(x, y, "#fff4ac", 0.4);
      }
    });
    layer(() => {
      ell(34, 59, 3.1, 3.3, GOLD);
      ell(34, 58.6, 1.1, 1.1, "#4c1c08");
      seg(34, 59, 34, 60.6, 0.45, 0.65, "#4c1c08");
      dot(32.8, 57.4, "#ffffff", 0.4);
    });
  });
  function scene(f, ph) {
    const u = (f + 30) % 48;
    stamp(board);
    [4, 14, 24].forEach((t, i) => {
      const y = 15 + i * 11, done = u >= t && u < 46, age = u - t, shake = done && age < 2 ? 1 : 0;
      stamp(rows[i], 0, shake);
      if (done) {
        stamp(checks[i], 0, shake - (age < 1 ? 1 : 0));
        if (age < 6) {
          for (let k = 0; k < 10; k++) {
            const a = k * TAU / 10, r = 5 + age * 1.2;
            line(49 + Math.cos(a) * r, y + 4.5 + Math.sin(a) * r, 49 + Math.cos(a) * (r + 1.2), y + 4.5 + Math.sin(a) * (r + 1.2), age < 3 ? "#78e898" : "#2cc064", 2);
          }
        }
      }
    });
    // 宝箱の印
    const glow = u >= 26 && u < 46;
    const hop = glow && u < 34 ? Math.abs(Math.sin((u - 26) / 8 * TAU)) * 2 : 0;
    stamp(chest, 0, -hop);
    if (glow) {
      for (let k = 0; k < 7; k++) {
        const a = Math.PI + k * Math.PI / 6, r = 13 + (f % 6) * 0.5;
        line(34 + Math.cos(a) * r, 54 + Math.sin(a) * r * 0.7, 34 + Math.cos(a) * (r + 2.2), 54 + Math.sin(a) * (r + 2.2) * 0.7, "#ffd954", 2);
        glint(34 + Math.cos(a) * r, 54 + Math.sin(a) * r * 0.7, "#fff4ac", 3);
      }
      sparkle(26, 50, 1 + (f % 4 < 2 ? 1 : 2), "#ffd954", "#fff4ac");
      sparkle(44, 59, 1 + (f % 4 < 2 ? 2 : 1), "#ffd954", "#fff4ac");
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
return daily_mission_board_hi;
},
function(){
const windcatcher_tower_hi = (() => {
  // 風採り塔の館　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, k) {
    const r = a & 255, gr = (a >> 8) & 255, bl = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * k + 0.5) | 0, (gr + (((b >> 8) & 255) - gr) * k + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * k + 0.5) | 0);
  }
  // 暗い順の色並びを中間色つきの階調にする（1色なら単色）
  const ramps = new Map();
  function R(s) {
    let r = ramps.get(s);
    if (!r) {
      const a = s.split(" ").map(hex), n = (a.length - 1) * 3 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) r[i] = i % 3 ? mix(a[(i / 3) | 0], a[((i / 3) | 0) + 1], (i % 3) / 3) : a[i / 3];
      ramps.set(s, r);
    }
    return r;
  }
  const BD = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => 0.5 + ((v + 0.5) / 16 - 0.5) * 0.6);
  function pick(r, v, x, y) {
    const n = r.length - 1, k = Math.floor(v * n + BD[((y & 3) << 2) | (x & 3)]);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  // 質感用の固定ノイズ（NA=細かい粒、NB=ゆるいむら）
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  const h2 = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = x / 7 | 0, j = y / 7 | 0;
      let a = x / 7 - i, b = y / 7 - j;
      a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const top = h2(i, j + 99) * (1 - a) + h2(i + 1, j + 99) * a;
      const low = h2(i, j + 100) * (1 - a) + h2(i + 1, j + 100) * a;
      NA[y * S + x] = h2(x, y) - 0.5;
      NB[y * S + x] = top * (1 - b) + low * b - 0.5;
    }
  }
  const stone = i => NB[i] * 0.2 + (NA[i] > 0.44 ? -0.2 : NA[i] < -0.46 ? 0.16 : NA[i] * 0.05);
  const wood = (i, x, y) => (Math.sin(y * 1.3 + NB[i] * 9 + x * 0.05) > 0.74 ? -0.16 : NA[i] * 0.07);
  const weave = (i, x, y) => (((x + y) & 3) === 0 ? -0.08 : ((x - y) & 3) === 0 ? 0.06 : NA[i] * 0.04);

  // 座標は68マス基準。P=点を画素へ、L=画素を基準座標へ
  const P = d => (d + 0.5) * Z, L = p => (p + 0.5) / Z - 0.5;
  function bb(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  const lo = v => (v < 1 ? 1 : v), hi = v => (v > S - 2 ? S - 2 : v);
  function paint(x, y, r, v, o) {
    const i = y * S + x;
    if (o) {
      if (o.t) v += o.t(i, x, y);
      if (o.m) {
        const c = o.m(L(x), L(y), v, x, y, i);
        if (c !== undefined) { if (c) T[i] = c; return; }
      }
    }
    T[i] = pick(r, v, x, y);
  }
  // 範囲内の画素ごとに色を返す関数で塗る（0なら塗らない）
  function area(x0, y0, x1, y1, fn) {
    const xa = lo(Math.floor(P(x0))), xb = hi(Math.ceil(P(x1))), ya = lo(Math.floor(P(y0))), yb = hi(Math.ceil(P(y1)));
    bb(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(L(x), L(y), x, y, y * S + x);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const r = R(c), X = P(cx), Y = P(cy), A = rx * Z, B = ry * Z;
    const xa = lo(Math.floor(X - A)), xb = hi(Math.ceil(X + A)), ya = lo(Math.floor(Y - B)), yb = hi(Math.ceil(Y + B));
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / B;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / A, d = nx * nx + ny * ny;
        if (d <= 1) paint(x, y, r, flat ? o.v : 0.14 - 0.34 * nx - 0.44 * ny + 0.58 * Math.sqrt(1 - d), o);
      }
    }
  }
  function poly(p, c, o) {
    const r = R(c), n = p.length, X = p.map(q => P(q[0])), Y = p.map(q => P(q[1]));
    const a = Math.min(...X), e = Math.max(...X), b = Math.min(...Y), f = Math.max(...Y);
    const ya = lo(Math.ceil(b - 0.5)), yb = hi(Math.floor(f - 0.5));
    bb(lo(Math.floor(a)), ya, hi(Math.ceil(e)), yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > yc) !== (Y[j] > yc)) xs.push(X[i] + (X[j] - X[i]) * (yc - Y[i]) / (Y[j] - Y[i]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(Math.ceil(xs[k] - 0.5)); x <= hi(Math.floor(xs[k + 1] - 0.5)); x++) {
          paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1), o);
        }
      }
    }
  }
  function rect(x0, y0, w, h, c, o) {
    const r = R(c), X = Math.round(x0 * Z), Y = Math.round(y0 * Z);
    const W = Math.max(1, Math.round((x0 + w) * Z) - X), H = Math.max(1, Math.round((y0 + h) * Z) - Y);
    const xa = lo(X), xb = hi(X + W - 1), ya = lo(Y), yb = hi(Y + H - 1);
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - X) / W - 0.5 * (y - Y) / H, o);
    }
  }
  // w×w画素の点
  function dot(x, y, c, w = 2) {
    const X = Math.round(P(x) - w / 2), Y = Math.round(P(y) - w / 2), col = R(c)[0];
    bb(lo(X), lo(Y), hi(X + w - 1), hi(Y + w - 1));
    for (let j = Y; j < Y + w; j++) {
      for (let i = X; i < X + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) T[j * S + i] = col;
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }

  const INK = hex("#1c1028"), WARM = hex("#fff6e0"), COOL = hex("#2a1240");
  // 層に描いてから、縁の光と影・輪郭線をつけて重ねる
  function begin() { T = lay; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function each(rim, onPix, onEdge) {
    for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          onPix(i, !rim ? c : !lay[i - 1] || !lay[i - S] ? mix(c, WARM, 0.22) : !lay[i + 1] || !lay[i + S] ? mix(c, COOL, 0.24) : c);
        } else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) onEdge(i);
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
    T = fb;
  }
  function g(fn, oc = K, rim = true) {
    const line0 = R(oc)[0];
    begin();
    fn();
    each(rim, (i, c) => { fb[i] = c; }, i => { if (fb[i]) fb[i] = line0; });
  }
  // 動かない部品は最初に一度だけ作る
  function make(fn, oc = K, rim = true) {
    const px = [], col = [], edge = [];
    begin();
    fn();
    each(rim, (i, c) => { px.push(i); col.push(c); }, i => { edge.push(i); });
    return { px: Int32Array.from(px), col: Uint32Array.from(col), edge: Int32Array.from(edge), oc: R(oc)[0] };
  }
  function put(s, dx = 0, dy = 0) {
    const d = dy * S + dx;
    for (let k = 0; k < s.edge.length; k++) { const j = s.edge[k] + d; if (fb[j]) fb[j] = s.oc; }
    for (let k = 0; k < s.px.length; k++) fb[s.px[k] + d] = s.col[k];
  }

  const RED = "#560c1e #7a1426 #a81e2e #d4323a #ee5146 #ff8a6a #ffc0a0";
  const GOLD = "#5a3208 #8a5412 #b87a18 #e2a526 #ffcb3d #fff09a #fffbdc";
  const WOOD = "#2e140e #4a2418 #75401f #a5602a #cf8840 #efb468 #ffd89c";
  const SAND = "#5e3a2c #8a5c3c #b07e50 #d2a46a #eac68a #fae4b0 #fff6da";
  const CREAM = "#8a6858 #b08c70 #d4b494 #ecd6b4 #fcecd0 #fffaec";

  // 日干し煉瓦の目地と土の粒
  const brick = (i, x, y) => {
    const row = (y / 7) | 0;
    if (y % 7 === 0) return -0.12;
    if ((x + (row & 1) * 7) % 14 === 0) return -0.1;
    return NB[i] * 0.12 + NA[i] * 0.07 + (NA[i] > 0.47 ? -0.14 : 0) + (y % 7 === 1 ? 0.05 : 0);
  };
  const house = make(() => {
    rect(7, 43, 46, 19, SAND, { t: brick });
    poly([[53, 43], [60, 39], [60, 58], [53, 62]], SAND, { v: 0.3, t: brick });
    poly([[7, 43], [15, 39], [60, 39], [53, 43]], SAND, { v: 0.86, t: stone });
  });
  const eaves = make(() => {
    rect(6, 42, 48, 3, SAND, { v: 0.72, t: (i, x) => (x % 9 < 2 ? -0.25 : NA[i] * 0.08) });
  });
  const tower = make(() => {
    rect(21, 9, 18, 34, SAND, { t: brick, m: (lx, ly, v, x, y, i) => pick(R(SAND), (lx < 23.6 ? 0.86 : 0.68 - (lx - 24) * 0.006) + brick(i, x, y), x, y) });
    poly([[39, 9], [47, 6], [47, 39], [39, 43]], SAND, { v: 0.31, t: brick });
    line(39, 9, 39, 43, "#eac68a", 1);
  });
  const cap = make(() => {
    poly([[19, 7], [28, 4], [50, 4], [41, 9], [19, 9]], SAND, { v: 0.9, t: stone });
    rect(19, 8, 22, 3, SAND, { t: stone });
    poly([[41, 8], [49, 4], [49, 6], [41, 11]], SAND, { v: 0.3, t: stone });
    for (let x = 21; x < 40; x += 3) { dot(x, 10, "#8a5c3c", 3); }
  });
  const door = make(() => {
    const plank = { t: (i, x, y) => (x % 6 === 0 ? -0.24 : wood(i, y, x)) };
    ell(30, 51, 5.5, 5.5, WOOD, plank);
    rect(24.5, 51, 11, 11, WOOD, plank);
  });
  const win = make(() => {
    for (const x of [11, 43]) {
      ell(x + 2.5, 51, 3.4, 3.4, "#251728");
      rect(x - 0.5, 51, 6.5, 6.5, "#251728");
      ell(x + 2.5, 51.4, 2.4, 2.4, "#11454d #1b6b6c #2b968a");
      rect(x + 0.2, 51.4, 4.8, 5.2, "#11454d #1b6b6c #2b968a #55c2a8");
      line(x + 2.6, 49, x + 2.6, 56.4, "#a5602a", 2);
      line(x + 0.2, 53.6, x + 5, 53.6, "#a5602a", 2);
      rect(x - 1.5, 56.6, 9, 2.2, SAND, { v: 0.84, t: stone });
      rect(x - 1.5, 58.4, 9, 0.6, "#8a5c3c");
    }
  }, K, false);

  function draw(f, t, ph) {
    put(house);
    put(eaves);
    put(tower);
    put(cap);
    // 縦の風穴（奥の暗がりと仕切り板）
    for (let i = 0; i < 3; i++) {
      const x = 23 + i * 5;
      ell(x + 1.8, 13.8, 1.9, 1.9, K);
      rect(x - 0.1, 13.8, 3.9, 13.4, K);
      rect(x + 1, 15, 1.5, 12, WOOD, { v: 0.25, t: wood });
      line(x + 1, 15, x + 1, 26.6, "#a5602a", 1);
      rect(x - 0.4, 27, 4.5, 0.9, SAND, { v: 0.85 });
    }
    poly([[41, 14], [45, 12], [45, 26], [41, 28]], "#2e140e #4a2418 #75401f", { t: wood });
    line(43, 14, 43, 26, K, 2);
    line(41.6, 14.4, 41.6, 27, "#a5602a", 1);
    // 梁の端と彫り帯
    for (let i = 0; i < 4; i++) {
      ell(24 + i * 4.6, 31.6, 1.1, 1.1, WOOD);
      line(24.4 + i * 4.6, 33.2, 25.4 + i * 4.6, 34.6, "#8a5c3c", 2);
    }
    rect(21, 35.6, 18, 2.6, SAND, { v: 0.52, m: (lx, ly, v) => (Math.abs(((lx * 0.7) % 2) - 1) * 1.8 + 36 > ly ? undefined : pick(R(SAND), 0.82, 0, 0)) });
    put(door);
    line(30, 46.5, 30, 61.5, "#2e140e", 2);
    for (const x of [26.6, 33.4]) for (const y of [52.5, 59]) dot(x, y, "#a7abc0", 2);
    dot(28, 55.5, "#ffcb3d", 3);
    dot(32, 55.5, "#ffcb3d", 3);
    put(win);
    // はためく布
    g(() => {
      area(39, 25, 50.5, 43, (lx, ly, x, y, i) => {
        const k = lx - 39;
        if (k < 0 || k > 11) return 0;
        const wave = Math.sin(ph * 2 - k * 0.7);
        const top = 29 + wave * k / 4 + k / 4;
        const d = ly - top;
        if (d < 0 || d > 8) return 0;
        const red = k % 4 < 2;
        let v = 0.62 + Math.cos(ph * 2 - k * 0.7) * 0.2 + weave(i, x, y) - (d > 6.4 ? 0.14 : 0) + (d < 1.2 ? 0.14 : 0);
        if (d > 5.2 && d < 6) return pick(R(GOLD), v, x, y);
        return pick(R(red ? RED : CREAM), v, x, y);
      });
    });
    line(39, 27.6, 39, 40, "#a5602a", 3);
    dot(39, 27.2, "#ffcb3d", 4);
  }

  function over(f, t, ph) {
    // 塔へ吸い込まれる風
    for (let i = 0; i < 4; i++) {
      const u = (t * 2 + i * 0.27) % 1;
      const x0 = i % 2 ? 4 : 63, dirx = i % 2 ? 1 : -1;
      const y = 12 + i * 4;
      for (let k = 0; k < 7; k += 0.35) {
        const x = x0 + dirx * (u * 13 + k);
        if (i % 2 ? x < 20 : x > 48) dot(x, y + Math.sin((x + i * 3) * 0.45) * 1.2, k > 4.4 ? "#ffffff" : k > 2 ? "#aedcf8" : "#82bce8", k > 1.2 ? 2 : 1);
      }
    }
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        out[i] = n ? mix(n, INK, 0.8) : 0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    out.fill(0);
    T = fb;
    draw(f, f / N, f / N * TAU);
    finish();
    T = out;
    over(f, f / N, f / N * TAU);
    T = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return windcatcher_tower_hi;
},
function(){
const lenticular_cloud_hi = (() => {
  // レンズ雲　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, k) {
    const r = a & 255, gr = (a >> 8) & 255, bl = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * k + 0.5) | 0, (gr + (((b >> 8) & 255) - gr) * k + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * k + 0.5) | 0);
  }
  // 暗い順の色並びを中間色つきの階調にする（1色なら単色）
  const ramps = new Map();
  function R(s) {
    let r = ramps.get(s);
    if (!r) {
      const a = s.split(" ").map(hex), n = (a.length - 1) * 3 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) r[i] = i % 3 ? mix(a[(i / 3) | 0], a[((i / 3) | 0) + 1], (i % 3) / 3) : a[i / 3];
      ramps.set(s, r);
    }
    return r;
  }
  const BD = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => 0.5 + ((v + 0.5) / 16 - 0.5) * 0.6);
  function pick(r, v, x, y) {
    const n = r.length - 1, k = Math.floor(v * n + BD[((y & 3) << 2) | (x & 3)]);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  // 質感用の固定ノイズ（NA=細かい粒、NB=ゆるいむら）
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  const h2 = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = x / 7 | 0, j = y / 7 | 0;
      let a = x / 7 - i, b = y / 7 - j;
      a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const top = h2(i, j + 99) * (1 - a) + h2(i + 1, j + 99) * a;
      const low = h2(i, j + 100) * (1 - a) + h2(i + 1, j + 100) * a;
      NA[y * S + x] = h2(x, y) - 0.5;
      NB[y * S + x] = top * (1 - b) + low * b - 0.5;
    }
  }

  // 座標は68マス基準。P=点を画素へ、L=画素を基準座標へ
  const P = d => (d + 0.5) * Z, L = p => (p + 0.5) / Z - 0.5;
  function bb(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  const lo = v => (v < 1 ? 1 : v), hi = v => (v > S - 2 ? S - 2 : v);
  function paint(x, y, r, v, o) {
    const i = y * S + x;
    if (o) {
      if (o.t) v += o.t(i, x, y);
      if (o.m) {
        const c = o.m(L(x), L(y), v, x, y, i);
        if (c !== undefined) { if (c) T[i] = c; return; }
      }
    }
    T[i] = pick(r, v, x, y);
  }
  // 範囲内の画素ごとに色を返す関数で塗る（0なら塗らない）
  function area(x0, y0, x1, y1, fn) {
    const xa = lo(Math.floor(P(x0))), xb = hi(Math.ceil(P(x1))), ya = lo(Math.floor(P(y0))), yb = hi(Math.ceil(P(y1)));
    bb(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(L(x), L(y), x, y, y * S + x);
        if (c) T[y * S + x] = c;
      }
    }
  }
  // w×w画素の点
  function dot(x, y, c, w = 2) {
    const X = Math.round(P(x) - w / 2), Y = Math.round(P(y) - w / 2), col = R(c)[0];
    bb(lo(X), lo(Y), hi(X + w - 1), hi(Y + w - 1));
    for (let j = Y; j < Y + w; j++) {
      for (let i = X; i < X + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) T[j * S + i] = col;
    }
  }
  function spark(x, y, r, c) {
    const u = 1 / Z, n = Math.round(r * Z);
    dot(x, y, "#ffffff", 3);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.6 ? c : "#ffffff";
      dot(x - k * u, y, col, 1); dot(x + k * u, y, col, 1); dot(x, y - k * u, col, 1); dot(x, y + k * u, col, 1);
    }
    for (const a of [-2, 2]) for (const b of [-2, 2]) dot(x + a * u, y + b * u, c, 1);
  }

  const INK = hex("#1c1028"), WARM = hex("#fff6e0"), COOL = hex("#2a1240");
  // 層に描いてから、縁の光と影・輪郭線をつけて重ねる
  function begin() { T = lay; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function each(rim, onPix, onEdge) {
    for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          onPix(i, !rim ? c : !lay[i - 1] || !lay[i - S] ? mix(c, WARM, 0.22) : !lay[i + 1] || !lay[i + S] ? mix(c, COOL, 0.24) : c);
        } else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) onEdge(i);
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
    T = fb;
  }
  function g(fn, oc = K, rim = true) {
    const line0 = R(oc)[0];
    begin();
    fn();
    each(rim, (i, c) => { fb[i] = c; }, i => { if (fb[i]) fb[i] = line0; });
  }

  const SHADES = "#7a4a86 #b86a98 #e88ca6 #ffb6b6 #ffdcce #fff2e8 #ffffff";
  const flow = new Float32Array(S), band = new Float32Array(S);
  // 中心x, 中心y, 横半径, 縦半径, 模様の位相, 明るさ補正
  const DISCS = [[34, 52, 17, 4.5, 4.2, -0.14], [33, 44, 29, 7, 2.8, -0.04], [35, 34, 25, 7, 1.4, 0.03], [33, 25, 19, 6, 0, 0.09], [34, 17, 10, 4, 5, 0.16]];

  function draw(f, t, ph) {
    const bob = Math.sin(ph);
    const r = R(SHADES);
    for (const [cx, cy0, rx, ry, off, shift] of DISCS) {
      const cy = cy0 + bob;
      for (let x = 0; x < S; x++) {
        const nx = (L(x) - cx) / rx;
        flow[x] = 0.14 * Math.sin(nx * 3.4 - ph + off) + 0.07 * Math.sin(nx * 8 - ph * 2 + off * 2);
        band[x] = Math.sin(nx * 4.5 - ph + off * 3) * 1.3 - nx * nx * 3.5;
      }
      g(() => {
        area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y, i) => {
          const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
          if (d > 1) return 0;
          const layer = Math.sin((ly - cy) * 2.3 + band[x]);
          let v = 0.58 - 0.4 * ny - 0.13 * nx + flow[x] + shift + (layer > 0.72 ? 0.09 : layer < -0.82 ? -0.09 : 0) + NB[y * S + (x >> 2)] * 0.09;
          if (ny > 0.5) v = Math.min(v, 0.4 - (ny - 0.5) * 0.25);
          if (ny > 0.8) v += 0.1;
          if (d > 0.82 && ny < -0.2) v += 0.14;
          return pick(r, v, x, y);
        });
      }, "#4a2d5e", false);
    }
  }

  function over(f, t, ph) {
    // 流れる薄雲
    for (let i = 0; i < 3; i++) {
      const u = (t + i / 3) % 1;
      const x = 4 + u * 50, y = [11, 57, 61][i];
      for (let k = 0; k < 8; k += 0.4) {
        if (k >= 5 && i === 1) break;
        dot(x + k, y + (k > 4.5 ? 0.8 : 0), k < 3 ? "#e88ca6" : "#ffdcce", k > 1 && k < 6.5 ? 3 : 2);
      }
    }
    if (f % 24 < 10) spark(56, 17, f % 24 < 5 ? 2.4 : 1.4, "#ffd27a");
    if ((f + 12) % 24 < 10) spark(10, 24, 2.2, "#ffd27a");
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        out[i] = n ? mix(n, INK, 0.8) : 0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    out.fill(0);
    T = fb;
    draw(f, f / N, f / N * TAU);
    finish();
    T = out;
    over(f, f / N, f / N * TAU);
    T = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lenticular_cloud_hi;
},
function(){
const macuahuitl_hi = (() => {
  // 黒曜石刃の木剣　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, k) {
    const r = a & 255, gr = (a >> 8) & 255, bl = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * k + 0.5) | 0, (gr + (((b >> 8) & 255) - gr) * k + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * k + 0.5) | 0);
  }
  // 暗い順の色並びを中間色つきの階調にする（1色なら単色）
  const ramps = new Map();
  function R(s) {
    let r = ramps.get(s);
    if (!r) {
      const a = s.split(" ").map(hex), n = (a.length - 1) * 3 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) r[i] = i % 3 ? mix(a[(i / 3) | 0], a[((i / 3) | 0) + 1], (i % 3) / 3) : a[i / 3];
      ramps.set(s, r);
    }
    return r;
  }
  const BD = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => 0.5 + ((v + 0.5) / 16 - 0.5) * 0.6);
  function pick(r, v, x, y) {
    const n = r.length - 1, k = Math.floor(v * n + BD[((y & 3) << 2) | (x & 3)]);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  // 質感用の固定ノイズ（NA=細かい粒、NB=ゆるいむら）
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  const h2 = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = x / 7 | 0, j = y / 7 | 0;
      let a = x / 7 - i, b = y / 7 - j;
      a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const top = h2(i, j + 99) * (1 - a) + h2(i + 1, j + 99) * a;
      const low = h2(i, j + 100) * (1 - a) + h2(i + 1, j + 100) * a;
      NA[y * S + x] = h2(x, y) - 0.5;
      NB[y * S + x] = top * (1 - b) + low * b - 0.5;
    }
  }
  const grain = i => NA[i] * 0.09;
  const stone = i => NB[i] * 0.2 + (NA[i] > 0.44 ? -0.2 : NA[i] < -0.46 ? 0.16 : NA[i] * 0.05);
  const wood = (i, x, y) => (Math.sin(y * 1.3 + NB[i] * 9 + x * 0.05) > 0.74 ? -0.16 : NA[i] * 0.07);
  const weave = (i, x, y) => (((x + y) & 3) === 0 ? -0.08 : ((x - y) & 3) === 0 ? 0.06 : NA[i] * 0.04);
  const metal = (i, x, y) => { const s = Math.sin((x - y) * 0.17 + 1.3); return s > 0.88 ? 0.22 : s < -0.82 ? -0.1 : NA[i] * 0.04; };

  // 座標は68マス基準。P=点を画素へ、L=画素を基準座標へ
  const P = d => (d + 0.5) * Z, L = p => (p + 0.5) / Z - 0.5;
  function bb(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  const lo = v => (v < 1 ? 1 : v), hi = v => (v > S - 2 ? S - 2 : v);
  function paint(x, y, r, v, o) {
    const i = y * S + x;
    if (o) {
      if (o.t) v += o.t(i, x, y);
      if (o.m) {
        const c = o.m(L(x), L(y), v, x, y, i);
        if (c !== undefined) { if (c) T[i] = c; return; }
      }
    }
    T[i] = pick(r, v, x, y);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const r = R(c), X = P(cx), Y = P(cy), A = rx * Z, B = ry * Z;
    const xa = lo(Math.floor(X - A)), xb = hi(Math.ceil(X + A)), ya = lo(Math.floor(Y - B)), yb = hi(Math.ceil(Y + B));
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / B;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / A, d = nx * nx + ny * ny;
        if (d <= 1) paint(x, y, r, flat ? o.v : 0.14 - 0.34 * nx - 0.44 * ny + 0.58 * Math.sqrt(1 - d), o);
      }
    }
  }
  function poly(p, c, o) {
    const r = R(c), n = p.length, X = p.map(q => P(q[0])), Y = p.map(q => P(q[1]));
    const a = Math.min(...X), e = Math.max(...X), b = Math.min(...Y), f = Math.max(...Y);
    const ya = lo(Math.ceil(b - 0.5)), yb = hi(Math.floor(f - 0.5));
    bb(lo(Math.floor(a)), ya, hi(Math.ceil(e)), yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > yc) !== (Y[j] > yc)) xs.push(X[i] + (X[j] - X[i]) * (yc - Y[i]) / (Y[j] - Y[i]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(Math.ceil(xs[k] - 0.5)); x <= hi(Math.floor(xs[k + 1] - 0.5)); x++) {
          paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1), o);
        }
      }
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const r = R(c), X0 = P(x0), Y0 = P(y0), dx = P(x1) - X0, dy = P(y1) - Y0, len = dx * dx + dy * dy || 1;
    const m = Math.max(r0, r1) * Z + 1;
    const xa = lo(Math.floor(Math.min(X0, X0 + dx) - m)), xb = hi(Math.ceil(Math.max(X0, X0 + dx) + m));
    const ya = lo(Math.floor(Math.min(Y0, Y0 + dy) - m)), yb = hi(Math.ceil(Math.max(Y0, Y0 + dy) + m));
    bb(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let k = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / len;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ex = x + 0.5 - X0 - k * dx, ey = y + 0.5 - Y0 - k * dy, rr = (r0 + (r1 - r0) * k) * Z;
        if (ex * ex + ey * ey <= rr * rr) paint(x, y, r, 0.56 - (0.5 * ex + 0.66 * ey) / (rr + 0.7) * 0.6, o);
      }
    }
  }
  // w×w画素の点
  function dot(x, y, c, w = 2) {
    const X = Math.round(P(x) - w / 2), Y = Math.round(P(y) - w / 2), col = R(c)[0];
    bb(lo(X), lo(Y), hi(X + w - 1), hi(Y + w - 1));
    for (let j = Y; j < Y + w; j++) {
      for (let i = X; i < X + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) T[j * S + i] = col;
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }

  const INK = hex("#1c1028"), WARM = hex("#fff6e0"), COOL = hex("#2a1240");
  // 層に描いてから、縁の光と影・輪郭線をつけて重ねる
  function begin() { T = lay; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function each(rim, onPix, onEdge) {
    for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          onPix(i, !rim ? c : !lay[i - 1] || !lay[i - S] ? mix(c, WARM, 0.22) : !lay[i + 1] || !lay[i + S] ? mix(c, COOL, 0.24) : c);
        } else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) onEdge(i);
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
    T = fb;
  }
  // 動かない部品は最初に一度だけ作る
  function make(fn, oc = K, rim = true) {
    const px = [], col = [], edge = [];
    begin();
    fn();
    each(rim, (i, c) => { px.push(i); col.push(c); }, i => { edge.push(i); });
    return { px: Int32Array.from(px), col: Uint32Array.from(col), edge: Int32Array.from(edge), oc: R(oc)[0] };
  }
  function put(s, dx = 0, dy = 0) {
    const d = dy * S + dx;
    for (let k = 0; k < s.edge.length; k++) { const j = s.edge[k] + d; if (fb[j]) fb[j] = s.oc; }
    for (let k = 0; k < s.px.length; k++) fb[s.px[k] + d] = s.col[k];
  }

  const RED = "#560c1e #7a1426 #a81e2e #d4323a #ee5146 #ff8a6a #ffc0a0";
  const GOLD = "#5a3208 #8a5412 #b87a18 #e2a526 #ffcb3d #fff09a #fffbdc";
  const GREEN = "#0e2a22 #163f2c #23653a #3a8f45 #62b84e #a6e070 #dcf8a8";
  const WOOD = "#2e140e #4a2418 #75401f #a5602a #cf8840 #efb468 #ffd89c";
  const BLACK = "#0a0610 #120c1c #221a30 #362c48 #504664 #766c8c #a49abc";

  // 水平に組み立ててから回して振る。u=柄から先への距離、v=幅方向
  const AT = (u, v) => [33 + u, 35 + v];
  const blades = make(() => {
    for (let i = 0; i < 6; i++) {
      const u = -8 + i * 6.3;
      for (const s of [-1, 1]) {
        poly([AT(u, 5 * s), AT(u + 1, 11 * s), AT(u + 5.6, 8.6 * s), AT(u + 5.4, 5 * s)], BLACK, { v: s < 0 ? 0.36 : 0.2, t: stone });
        // 割れ口の面と光る縁
        poly([AT(u + 1.3, 10 * s), AT(u + 4.8, 8.4 * s), AT(u + 2.6, 6.4 * s)], BLACK, { v: s < 0 ? 0.62 : 0.42 });
        line(u + 34.6, 35 + 9.4 * s, u + 37, 35 + 7.8 * s, s < 0 ? "#e4e0ff" : "#a49abc", 1);
        line(u + 33.8, 35 + 8 * s, u + 34.4, 35 + 10 * s, s < 0 ? "#c8c4f0" : "#766c8c", 2);
        dot(u + 35.8, 35 + 8.2 * s, "#ffffff", s < 0 ? 2 : 1);
      }
    }
  });
  const board = make(() => {
    poly([AT(-13, -3), AT(-7, -6.5), AT(28, -6.5), AT(32, -3), AT(32, 3), AT(28, 6.5), AT(-7, 6.5), AT(-13, 3)], WOOD, {
      m: (lx, ly, v, x, y, i) => pick(R(WOOD), (ly < 30 ? 0.8 : ly > 40 ? 0.3 : 0.55) + wood(i, x, y), x, y)
    });
  });
  const paint0 = make(() => {
    for (const s of [-1, 1]) {
      for (let u = -6; u < 26; u += 3.2) poly([AT(u, 4.9 * s), AT(u + 1.6, 3.2 * s), AT(u + 3.2, 4.9 * s)], s < 0 ? "#a81e2e #d4323a #ee5146" : "#163f2c #23653a #3a8f45", { v: 0.6 });
    }
    for (let i = 0; i < 5; i++) {
      const u = -5 + i * 7.4;
      poly([AT(u - 3.2, 0), AT(u, -3.2), AT(u + 3.2, 0), AT(u, 3.2)], i % 2 ? GREEN : RED, { t: grain });
      poly([AT(u - 1.4, 0), AT(u, -1.4), AT(u + 1.4, 0), AT(u, 1.4)], GOLD, { t: grain });
      dot(33 + u - 0.4, 34.6, "#fffbdc", 2);
    }
  }, "#3a1c10");
  const grip = make(() => {
    seg(20, 35, 6, 35, 2.6, 2.6, WOOD, { t: wood });
    for (let i = 0; i < 5; i++) seg(16.4 - i * 2.4, 32.6, 14.8 - i * 2.4, 37.4, 0.9, 0.9, RED, { t: weave });
    ell(4.2, 35, 3.6, 3.6, GOLD, { t: metal });
    ell(4.2, 35, 1.5, 1.5, "#8a5412 #b87a18 #e2a526");
    dot(3.2, 34, "#ffffff", 2);
  });
  const sword = new Uint32Array(S * S);
  put(grip); put(blades); put(board); put(paint0);
  sword.set(fb);
  fb.fill(0);

  const swing = u => {
    if (u < 0.55) return -0.24 * (1 - Math.cos(Math.PI * u / 0.55)) / 2;
    if (u < 0.7) return -0.24 + 0.46 * (u - 0.55) / 0.15;
    return 0.22 * (1 + Math.cos(Math.PI * (u - 0.7) / 0.3)) / 2;
  };

  function draw(f, t, ph) {
    const d = swing(t) - Math.PI / 4;
    const ca = Math.cos(d), sa = Math.sin(d), cx = P(33), cy = P(35);
    for (let y = 1; y < S - 1; y++) {
      const dy = y + 0.5 - cy;
      for (let x = 1; x < S - 1; x++) {
        const dx = x + 0.5 - cx;
        const u = (cx + dx * ca + dy * sa) | 0, v = (cy - dx * sa + dy * ca) | 0;
        if (u < 0 || v < 0 || u >= S || v >= S) continue;
        const c = sword[v * S + u];
        if (c) fb[y * S + x] = c;
      }
    }
  }

  function over(f, t, ph) {
    if (t <= 0.56 || t >= 0.84) return;
    const a = swing(t) - Math.PI / 4;
    // 黒い軌跡
    for (const r of [28, 23, 18]) {
      for (let k = 2; k < 22; k += 0.5) {
        const b = a - k * 0.022;
        const x = 33 + r * Math.cos(b) + 12 * Math.sin(b), y = 35 + r * Math.sin(b) - 12 * Math.cos(b);
        if (k < 16 || (k % 2) < 1) dot(x, y, k < 8 ? "#221a30" : k < 14 ? "#504664" : "#766c8c", k < 7 ? 3 : 2);
      }
    }
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        out[i] = n ? mix(n, INK, 0.8) : 0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    out.fill(0);
    T = fb;
    draw(f, f / N, f / N * TAU);
    finish();
    T = out;
    over(f, f / N, f / N * TAU);
    T = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return macuahuitl_hi;
},
function(){
const octopus_pot_hi = (() => {
  // 蛸壺　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, k) {
    const r = a & 255, gr = (a >> 8) & 255, bl = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * k + 0.5) | 0, (gr + (((b >> 8) & 255) - gr) * k + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * k + 0.5) | 0);
  }
  // 暗い順の色並びを中間色つきの階調にする（1色なら単色）
  const ramps = new Map();
  function R(s) {
    let r = ramps.get(s);
    if (!r) {
      const a = s.split(" ").map(hex), n = (a.length - 1) * 3 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) r[i] = i % 3 ? mix(a[(i / 3) | 0], a[((i / 3) | 0) + 1], (i % 3) / 3) : a[i / 3];
      ramps.set(s, r);
    }
    return r;
  }
  const BD = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => 0.5 + ((v + 0.5) / 16 - 0.5) * 0.6);
  function pick(r, v, x, y) {
    const n = r.length - 1, k = Math.floor(v * n + BD[((y & 3) << 2) | (x & 3)]);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  // 質感用の固定ノイズ（NA=細かい粒、NB=ゆるいむら）
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  const h2 = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = x / 7 | 0, j = y / 7 | 0;
      let a = x / 7 - i, b = y / 7 - j;
      a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const top = h2(i, j + 99) * (1 - a) + h2(i + 1, j + 99) * a;
      const low = h2(i, j + 100) * (1 - a) + h2(i + 1, j + 100) * a;
      NA[y * S + x] = h2(x, y) - 0.5;
      NB[y * S + x] = top * (1 - b) + low * b - 0.5;
    }
  }
  const grain = i => NA[i] * 0.09;
  const stone = i => NB[i] * 0.2 + (NA[i] > 0.44 ? -0.2 : NA[i] < -0.46 ? 0.16 : NA[i] * 0.05);

  // 座標は68マス基準。P=点を画素へ、L=画素を基準座標へ
  const P = d => (d + 0.5) * Z, L = p => (p + 0.5) / Z - 0.5;
  function bb(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  const lo = v => (v < 1 ? 1 : v), hi = v => (v > S - 2 ? S - 2 : v);
  function paint(x, y, r, v, o) {
    const i = y * S + x;
    if (o) {
      if (o.t) v += o.t(i, x, y);
      if (o.m) {
        const c = o.m(L(x), L(y), v, x, y, i);
        if (c !== undefined) { if (c) T[i] = c; return; }
      }
    }
    T[i] = pick(r, v, x, y);
  }
  // 範囲内の画素ごとに色を返す関数で塗る（0なら塗らない）
  function area(x0, y0, x1, y1, fn) {
    const xa = lo(Math.floor(P(x0))), xb = hi(Math.ceil(P(x1))), ya = lo(Math.floor(P(y0))), yb = hi(Math.ceil(P(y1)));
    bb(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(L(x), L(y), x, y, y * S + x);
        if (c) T[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const r = R(c), X = P(cx), Y = P(cy), A = rx * Z, B = ry * Z;
    const xa = lo(Math.floor(X - A)), xb = hi(Math.ceil(X + A)), ya = lo(Math.floor(Y - B)), yb = hi(Math.ceil(Y + B));
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / B;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / A, d = nx * nx + ny * ny;
        if (d <= 1) paint(x, y, r, flat ? o.v : 0.14 - 0.34 * nx - 0.44 * ny + 0.58 * Math.sqrt(1 - d), o);
      }
    }
  }
  function poly(p, c, o) {
    const r = R(c), n = p.length, X = p.map(q => P(q[0])), Y = p.map(q => P(q[1]));
    const a = Math.min(...X), e = Math.max(...X), b = Math.min(...Y), f = Math.max(...Y);
    const ya = lo(Math.ceil(b - 0.5)), yb = hi(Math.floor(f - 0.5));
    bb(lo(Math.floor(a)), ya, hi(Math.ceil(e)), yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > yc) !== (Y[j] > yc)) xs.push(X[i] + (X[j] - X[i]) * (yc - Y[i]) / (Y[j] - Y[i]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(Math.ceil(xs[k] - 0.5)); x <= hi(Math.floor(xs[k + 1] - 0.5)); x++) {
          paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1), o);
        }
      }
    }
  }
  function rect(x0, y0, w, h, c, o) {
    const r = R(c), X = Math.round(x0 * Z), Y = Math.round(y0 * Z);
    const W = Math.max(1, Math.round((x0 + w) * Z) - X), H = Math.max(1, Math.round((y0 + h) * Z) - Y);
    const xa = lo(X), xb = hi(X + W - 1), ya = lo(Y), yb = hi(Y + H - 1);
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - X) / W - 0.5 * (y - Y) / H, o);
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const r = R(c), X0 = P(x0), Y0 = P(y0), dx = P(x1) - X0, dy = P(y1) - Y0, len = dx * dx + dy * dy || 1;
    const m = Math.max(r0, r1) * Z + 1;
    const xa = lo(Math.floor(Math.min(X0, X0 + dx) - m)), xb = hi(Math.ceil(Math.max(X0, X0 + dx) + m));
    const ya = lo(Math.floor(Math.min(Y0, Y0 + dy) - m)), yb = hi(Math.ceil(Math.max(Y0, Y0 + dy) + m));
    bb(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let k = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / len;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ex = x + 0.5 - X0 - k * dx, ey = y + 0.5 - Y0 - k * dy, rr = (r0 + (r1 - r0) * k) * Z;
        if (ex * ex + ey * ey <= rr * rr) paint(x, y, r, 0.56 - (0.5 * ex + 0.66 * ey) / (rr + 0.7) * 0.6, o);
      }
    }
  }
  function curve(p, r0, r1, c, o) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, o);
  }
  // w×w画素の点
  function dot(x, y, c, w = 2) {
    const X = Math.round(P(x) - w / 2), Y = Math.round(P(y) - w / 2), col = R(c)[0];
    bb(lo(X), lo(Y), hi(X + w - 1), hi(Y + w - 1));
    for (let j = Y; j < Y + w; j++) {
      for (let i = X; i < X + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) T[j * S + i] = col;
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }

  const INK = hex("#1c1028"), WARM = hex("#fff6e0"), COOL = hex("#2a1240");
  // 層に描いてから、縁の光と影・輪郭線をつけて重ねる
  function begin() { T = lay; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function each(rim, onPix, onEdge) {
    for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          onPix(i, !rim ? c : !lay[i - 1] || !lay[i - S] ? mix(c, WARM, 0.22) : !lay[i + 1] || !lay[i + S] ? mix(c, COOL, 0.24) : c);
        } else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) onEdge(i);
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
    T = fb;
  }
  function g(fn, oc = K, rim = true) {
    const line0 = R(oc)[0];
    begin();
    fn();
    each(rim, (i, c) => { fb[i] = c; }, i => { if (fb[i]) fb[i] = line0; });
  }
  // 動かない部品は最初に一度だけ作る
  function make(fn, oc = K, rim = true) {
    const px = [], col = [], edge = [];
    begin();
    fn();
    each(rim, (i, c) => { px.push(i); col.push(c); }, i => { edge.push(i); });
    return { px: Int32Array.from(px), col: Uint32Array.from(col), edge: Int32Array.from(edge), oc: R(oc)[0] };
  }
  function put(s, dx = 0, dy = 0) {
    const d = dy * S + dx;
    for (let k = 0; k < s.edge.length; k++) { const j = s.edge[k] + d; if (fb[j]) fb[j] = s.oc; }
    for (let k = 0; k < s.px.length; k++) fb[s.px[k] + d] = s.col[k];
  }

  const RED = "#560c1e #7a1426 #a81e2e #d4323a #ee5146 #ff8a6a #ffc0a0";
  const CREAM = "#8a6858 #b08c70 #d4b494 #ecd6b4 #fcecd0 #fffaec";

  const CLAY = "#3a1410 #5e2418 #8a3a20 #b4562c #d4763c #ee9c58 #ffc486";
  const ROPE = "#5e3a2c #8a5c3c #b07e50 #d2a46a #eac68a #fae4b0";
  const pot = make(() => {
    const rough = (i, x, y) => stone(i) * 0.75 + (Math.sin(y * 0.55 + NB[i] * 3) > 0.9 ? -0.07 : 0);
    ell(33, 43, 22, 19.5, CLAY, { t: rough });
    rect(24, 20, 19, 10, CLAY, { t: rough, m: (lx, ly, v, x, y, i) => pick(R(CLAY), 1 - Math.abs((lx - 24) / 19 - 0.3) * 1.2 + rough(i, x, y), x, y) });
  });
  const deco = make(() => {
    for (let x = 13.5; x < 53; x += 0.4) {
      const y = 49 + 3.5 * Math.sin((x - 14) / 39 * Math.PI);
      const w = Math.sin(x * 1.5) * 0.9;
      dot(x, y + w, "#5e2418", 2);
      dot(x, y + w + 0.8, "#ee9c58", 1);
      dot(x, y + 3.2, "#8a3a20", 1);
    }
  }, "#8a3a20", false);
  const mouth = make(() => {
    ell(33.5, 19, 13, 5, CLAY, { t: grain });
    ell(33.5, 19, 9.4, 3.2, "#1a080e #2a0e14 #4a1c1c", { m: (lx, ly, v, x, y) => pick(R("#1a080e #2a0e14 #4a1c1c"), (ly - 17) / 5, x, y) });
  });
  const rope = make(() => {
    area(20, 23, 47.5, 34, (lx, ly, x, y, i) => {
      if (lx < 20 || lx > 47.5) return 0;
      const c = 28 + 2.6 * Math.sin((lx - 20) / 27 * Math.PI), d = (ly - c) / 2.6;
      if (d * d > 1) return 0;
      const tw = Math.sin((x + y * 1.1) * 0.85);
      return pick(R(ROPE), 0.62 - d * 0.34 + (tw > 0.55 ? 0.18 : tw < -0.6 ? -0.34 : 0) + grain(i), x, y);
    });
  });
  const knot = make(() => {
    const twist = { t: (i, x, y) => (Math.sin((x * 0.6 + y) * 0.95) < -0.6 ? -0.28 : grain(i)) };
    seg(43, 33, 47.4, 41.5, 1.7, 1.4, ROPE, twist);
    seg(42, 33, 40.8, 40.4, 1.5, 1.2, ROPE, twist);
    ell(43, 32, 3.2, 3.2, ROPE, twist);
    for (const [x, y] of [[47.4, 41.5], [40.8, 40.4]]) for (let k = -1; k <= 1; k++) line(x, y, x + k * 1.1 + 0.3, y + 2.4, "#b07e50", 1);
  });
  const shells = make(() => {
    const shell = (x, y, r) => {
      ell(x, y, r, r * 0.85, CREAM, { t: grain });
      poly([[x - 1.6, y + r - 1.2], [x + 1.6, y + r - 1.2], [x, y + r + 1]], CREAM, { v: 0.4 });
      for (let k = -2; k <= 2; k++) line(x + k * (r - 1) / 2.2, y - r * 0.55 + Math.abs(k) * 0.5, x, y + r * 0.7, "#b08c70", 1);
      dot(x - r * 0.45, y - r * 0.35, "#ffffff", 2);
    };
    shell(18, 41, 4.4);
    shell(45, 53, 3.6);
    shell(39, 57.4, 2.5);
  }, "#5e2418");
  const pits = make(() => {
    for (const [x, y, r] of [[23, 55, 1.3], [26, 57, 0.8], [49, 39, 1.1]]) {
      ell(x, y, r, r, CREAM, { t: grain });
      dot(x, y, "#5e2418", 2);
    }
  }, "#5e2418");

  function draw(f, t, ph) {
    put(pot);
    put(deco);
    put(mouth);
    put(rope);
    put(knot);
    put(shells);
    put(pits);
    // にょろりと出る足
    const open = 0.5 - 0.5 * Math.cos(ph);
    const len = 8 + 22 * open;
    const pts = [[32, 20]];
    for (let i = 1; i <= 10; i++) {
      const u = i / 10;
      const ang = -1.75 + u * u * 3.6 * open + Math.sin(ph * 2 - u * 4) * 0.35 * u;
      pts.push([pts[i - 1][0] + Math.cos(ang) * len / 10, pts[i - 1][1] + Math.sin(ang) * len / 10 * 0.8]);
    }
    const skin = { t: (i) => (NA[i] > 0.4 ? 0.14 : NB[i] * 0.18) };
    g(() => {
      curve(pts, 3.6, 1.1, RED, skin);
      ell(33, 19.5, 5.5, 2.6, RED, skin);
      for (let i = 1; i < 10; i++) {
        const x = pts[i][0] + 1.9 - (i > 6 ? 0.9 : 0), y = pts[i][1] + 1;
        const r = 1.2 - i * 0.07;
        ell(x, y, r, r, "#ec8b98 #ffb2b8 #ffd8d6");
        dot(x, y, "#c86478", 1);
      }
    });
  }

  function over(f, t, ph) {
    // 泡
    for (let i = 0; i < 4; i++) {
      const u = (t * 2 + i * 0.25) % 1;
      const x = [9, 58, 13, 55][i] + Math.sin(u * 7 + i) * 1.5;
      const y = 36 - u * 30;
      const r = i % 2 ? 2.2 : 1.4;
      for (let a = 0; a < TAU; a += 0.3) dot(x + Math.cos(a) * r, y + Math.sin(a) * r, a > 0.3 && a < 2.4 ? "#4f93e6" : "#aedcf8", a > 0.3 && a < 2.4 ? 2 : 1);
      dot(x - r * 0.4, y - r * 0.4, "#ffffff", 2);
    }
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        out[i] = n ? mix(n, INK, 0.8) : 0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    out.fill(0);
    T = fb;
    draw(f, f / N, f / N * TAU);
    finish();
    T = out;
    over(f, f / N, f / N * TAU);
    T = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return octopus_pot_hi;
},
function(){
const swipe_to_delete_hi = (() => {
  // スワイプで削除　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), lay = new Uint32Array(S * S);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const rgb = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, k) {
    const r = a & 255, gr = (a >> 8) & 255, bl = (a >> 16) & 255;
    return rgb((r + ((b & 255) - r) * k + 0.5) | 0, (gr + (((b >> 8) & 255) - gr) * k + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * k + 0.5) | 0);
  }
  // 暗い順の色並びを中間色つきの階調にする（1色なら単色）
  const ramps = new Map();
  function R(s) {
    let r = ramps.get(s);
    if (!r) {
      const a = s.split(" ").map(hex), n = (a.length - 1) * 3 + 1;
      r = new Uint32Array(n);
      for (let i = 0; i < n; i++) r[i] = i % 3 ? mix(a[(i / 3) | 0], a[((i / 3) | 0) + 1], (i % 3) / 3) : a[i / 3];
      ramps.set(s, r);
    }
    return r;
  }
  const BD = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => 0.5 + ((v + 0.5) / 16 - 0.5) * 0.6);
  function pick(r, v, x, y) {
    const n = r.length - 1, k = Math.floor(v * n + BD[((y & 3) << 2) | (x & 3)]);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  // 質感用の固定ノイズ（NA=細かい粒、NB=ゆるいむら）
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  const h2 = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = x / 7 | 0, j = y / 7 | 0;
      let a = x / 7 - i, b = y / 7 - j;
      a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const top = h2(i, j + 99) * (1 - a) + h2(i + 1, j + 99) * a;
      const low = h2(i, j + 100) * (1 - a) + h2(i + 1, j + 100) * a;
      NA[y * S + x] = h2(x, y) - 0.5;
      NB[y * S + x] = top * (1 - b) + low * b - 0.5;
    }
  }
  const weave = (i, x, y) => (((x + y) & 3) === 0 ? -0.08 : ((x - y) & 3) === 0 ? 0.06 : NA[i] * 0.04);

  // 座標は68マス基準。P=点を画素へ、L=画素を基準座標へ
  const P = d => (d + 0.5) * Z, L = p => (p + 0.5) / Z - 0.5;
  function bb(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  const lo = v => (v < 1 ? 1 : v), hi = v => (v > S - 2 ? S - 2 : v);
  function paint(x, y, r, v, o) {
    const i = y * S + x;
    if (o) {
      if (o.t) v += o.t(i, x, y);
      if (o.m) {
        const c = o.m(L(x), L(y), v, x, y, i);
        if (c !== undefined) { if (c) T[i] = c; return; }
      }
    }
    T[i] = pick(r, v, x, y);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const r = R(c), X = P(cx), Y = P(cy), A = rx * Z, B = ry * Z;
    const xa = lo(Math.floor(X - A)), xb = hi(Math.ceil(X + A)), ya = lo(Math.floor(Y - B)), yb = hi(Math.ceil(Y + B));
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / B;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / A, d = nx * nx + ny * ny;
        if (d <= 1) paint(x, y, r, flat ? o.v : 0.14 - 0.34 * nx - 0.44 * ny + 0.58 * Math.sqrt(1 - d), o);
      }
    }
  }
  function poly(p, c, o) {
    const r = R(c), n = p.length, X = p.map(q => P(q[0])), Y = p.map(q => P(q[1]));
    const a = Math.min(...X), e = Math.max(...X), b = Math.min(...Y), f = Math.max(...Y);
    const ya = lo(Math.ceil(b - 0.5)), yb = hi(Math.floor(f - 0.5));
    bb(lo(Math.floor(a)), ya, hi(Math.ceil(e)), yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((Y[i] > yc) !== (Y[j] > yc)) xs.push(X[i] + (X[j] - X[i]) * (yc - Y[i]) / (Y[j] - Y[i]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(Math.ceil(xs[k] - 0.5)); x <= hi(Math.floor(xs[k + 1] - 0.5)); x++) {
          paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - a) / (e - a || 1) - 0.5 * (y - b) / (f - b || 1), o);
        }
      }
    }
  }
  function rect(x0, y0, w, h, c, o) {
    const r = R(c), X = Math.round(x0 * Z), Y = Math.round(y0 * Z);
    const W = Math.max(1, Math.round((x0 + w) * Z) - X), H = Math.max(1, Math.round((y0 + h) * Z) - Y);
    const xa = lo(X), xb = hi(X + W - 1), ya = lo(Y), yb = hi(Y + H - 1);
    bb(xa, ya, xb, yb);
    const flat = o && o.v !== undefined;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) paint(x, y, r, flat ? o.v : 1 - 0.45 * (x - X) / W - 0.5 * (y - Y) / H, o);
    }
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const r = R(c), X0 = P(x0), Y0 = P(y0), dx = P(x1) - X0, dy = P(y1) - Y0, len = dx * dx + dy * dy || 1;
    const m = Math.max(r0, r1) * Z + 1;
    const xa = lo(Math.floor(Math.min(X0, X0 + dx) - m)), xb = hi(Math.ceil(Math.max(X0, X0 + dx) + m));
    const ya = lo(Math.floor(Math.min(Y0, Y0 + dy) - m)), yb = hi(Math.ceil(Math.max(Y0, Y0 + dy) + m));
    bb(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let k = ((x + 0.5 - X0) * dx + (y + 0.5 - Y0) * dy) / len;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const ex = x + 0.5 - X0 - k * dx, ey = y + 0.5 - Y0 - k * dy, rr = (r0 + (r1 - r0) * k) * Z;
        if (ex * ex + ey * ey <= rr * rr) paint(x, y, r, 0.56 - (0.5 * ex + 0.66 * ey) / (rr + 0.7) * 0.6, o);
      }
    }
  }
  // w×w画素の点
  function dot(x, y, c, w = 2) {
    const X = Math.round(P(x) - w / 2), Y = Math.round(P(y) - w / 2), col = R(c)[0];
    bb(lo(X), lo(Y), hi(X + w - 1), hi(Y + w - 1));
    for (let j = Y; j < Y + w; j++) {
      for (let i = X; i < X + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) T[j * S + i] = col;
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w);
  }

  const INK = hex("#1c1028"), WARM = hex("#fff6e0"), COOL = hex("#2a1240");
  // 層に描いてから、縁の光と影・輪郭線をつけて重ねる
  function begin() { T = lay; bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function each(rim, onPix, onEdge) {
    for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          onPix(i, !rim ? c : !lay[i - 1] || !lay[i - S] ? mix(c, WARM, 0.22) : !lay[i + 1] || !lay[i + S] ? mix(c, COOL, 0.24) : c);
        } else if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) onEdge(i);
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
    T = fb;
  }
  function g(fn, oc = K, rim = true) {
    const line0 = R(oc)[0];
    begin();
    fn();
    each(rim, (i, c) => { fb[i] = c; }, i => { if (fb[i]) fb[i] = line0; });
  }
  // 動かない部品は最初に一度だけ作る
  function make(fn, oc = K, rim = true) {
    const px = [], col = [], edge = [];
    begin();
    fn();
    each(rim, (i, c) => { px.push(i); col.push(c); }, i => { edge.push(i); });
    return { px: Int32Array.from(px), col: Uint32Array.from(col), edge: Int32Array.from(edge), oc: R(oc)[0] };
  }
  function put(s, dx = 0, dy = 0) {
    const d = dy * S + dx;
    for (let k = 0; k < s.edge.length; k++) { const j = s.edge[k] + d; if (fb[j]) fb[j] = s.oc; }
    for (let k = 0; k < s.px.length; k++) fb[s.px[k] + d] = s.col[k];
  }

  const BLUE = "#141844 #1c2466 #2a3f98 #3465c4 #4f93e6 #92c8ff #d0eaff";
  const SKIN = "#7c3c38 #a85a48 #d08064 #eea882 #ffc9a0 #ffe4c6 #fff4e6";

  const PANEL = "#8f9abc #aab4d0 #c3cbe0 #d4daec #e4e8f6";
  const HEAD = "#3a4680 #4a589a #5d6cae #7484c4 #94a2dc";
  const PAPER = "#d8def0 #eceff9 #ffffff";
  const ease = u => (u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u));
  const frame0 = make(() => {
    rect(5, 9, 58, 52, PANEL, { m: (lx, ly, v, x, y) => pick(R(PANEL), 0.62 - (ly - 9) / 200, x, y) });
    rect(5, 9, 58, 7, HEAD, { m: (lx, ly, v, x, y) => pick(R(HEAD), ly < 10 ? 0.9 : 0.66 - (ly - 9) / 18, x, y) });
    rect(5, 15.4, 58, 0.7, "#3a4680");
    for (const [x, c] of [[9, "#c8402c #ff8a6a #ffc0a0"], [12.6, "#e2a526 #ffcb3d #fff09a"], [16.2, "#62b84e #a6e070 #dcf8a8"]]) ell(x, 12.4, 1.4, 1.4, c);
    rect(25, 11.4, 20, 2.2, "#8c9ade #aeb8ee #d0d8ff");
  });
  // 左端を画面内に切りそろえた四角
  const clip = { m: (lx) => (lx < 5.6 ? 0 : undefined) };
  const box = (x, y, w, h, c, v) => rect(x, y, w, h, c, { v: v, m: clip.m });

  function row(y, h, dx, av) {
    if (h < 2.5) return;
    g(() => {
      rect(8 + dx, y, 52, h, PAPER, { m: (lx, ly, v, x, py) => (lx < 5.6 ? 0 : pick(R(PAPER), ly > y + h - 2 ? 0.1 : ly < y + 1.4 ? 1 : 0.92 - (lx - dx) / 600, x, py)) });
    });
    if (h < 11) return;
    const cx = 15 + dx;
    if (cx - 4 >= 6) {
      ell(cx, y + 6, 4.4, 4.4, av);
      ell(cx, y + 4.8, 1.6, 1.6, "#d2d6e4 #ffffff");
      ell(cx, y + 9, 2.8, 2.2, "#d2d6e4 #ffffff", { m: (lx, ly) => (ly > y + 9 ? 0 : undefined) });
    }
    box(22 + dx, y + 2.8, 24, 2.2, "#585874 #7d8098 #a7abc0", 0.5);
    box(22 + dx, y + 7, 32, 2, "#b6bcd6 #d2d6e4 #e4e8f6", 0.5);
    box(22 + dx, y + 10, 18, 1.2, "#d2d6e4 #e4e8f6", 0.5);
    box(52 + dx, y + 2.8, 5, 2.2, av, 0.72);
  }

  function draw(f, t, ph) {
    let slide = ease((t - 0.12) / 0.26);
    let gap = 1 - ease((t - 0.52) / 0.14);
    if (t > 0.78) { gap = ease((t - 0.78) / 0.08); slide = 1 - ease((t - 0.86) / 0.11); }
    put(frame0);
    const off = -slide * 32;
    const h = 13 * gap;
    if (h > 0.5) {
      g(() => { rect(8, 33, 52, h, "#7a1426 #a81e2e #d4323a #ee5146"); });
      if (h >= 11 && slide > 0.25) {
        const bx = 47.6, lid = slide > 0.9 && t < 0.52 ? -1.2 : 0;
        rect(bx - 0.8, 36 + lid, 11.4, 1.8, "#d8def0 #ffffff");
        rect(bx + 2.6, 34.4 + lid, 4.6, 1.8, "#d8def0 #ffffff");
        rect(bx + 3.6, 35.2 + lid, 2.6, 0.9, "#a81e2e");
        poly([[bx, 38.4], [bx + 9.8, 38.4], [bx + 9, 38 + Math.min(7, h - 4)], [bx + 0.8, 38 + Math.min(7, h - 4)]], "#b6bcd6 #f2f4fc #ffffff");
        for (let k = 0; k < 3; k++) rect(bx + 2 + k * 2.4, 39.6, 1.1, Math.min(4.6, h - 6.6), "#d4323a");
      }
    }
    row(18, 13, 0, "#2a3f98 #3465c4 #4f93e6 #92c8ff");
    if (slide < 1 || h > 0.5) row(33, h, off, "#bd5a18 #e87d1e #ffa030 #ffc860");
    row(33 + 15 * gap, 11, 0, "#23653a #3a8f45 #62b84e #a6e070");
    // 指
    if (t > 0.04 && t < 0.46) {
      const x = 50 + off;
      g(() => {
        seg(x, 43, x + 5, 53, 2.5, 3.1, SKIN);
        ell(x + 7, 55.4, 5.6, 5.1, SKIN);
        seg(x + 4, 52, x + 9, 52, 1.6, 1.6, SKIN);
        line(x + 5, 53.6, x + 10.4, 54.2, "#d08064", 1);
        ell(x, 42.6, 1.3, 1.5, "#ffd8d6 #ffe4c6 #fff4e6");
        rect(x + 3.6, 58, 9.6, 5, BLUE, { t: weave });
        rect(x + 3.6, 58, 9.6, 1.1, "#ffffff");
      });
    }
  }

  function over(f, t, ph) {
    if (t > 0.14 && t < 0.36) {
      const x = 50 - ease((t - 0.12) / 0.26) * 32;
      for (let k = 0; k < 3; k++) line(x + 6 + k, 36 + k * 3, x + 11 + k, 36 + k * 3, "#ffffff", 2);
    }
  }

  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        const c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        out[i] = n ? mix(n, INK, 0.8) : 0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    out.fill(0);
    T = fb;
    draw(f, f / N, f / N * TAU);
    finish();
    T = out;
    over(f, f / N, f / N * TAU);
    T = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return swipe_to_delete_hi;
}
]);
