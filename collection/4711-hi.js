window.pixelBatch("4711-hi",[
function(){
const turkish_coffee_hi = (() => {
  // トルココーヒー　12fps・48コマ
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
  // 焼いた部品を(cx,cy)中心に回して重ねる
  function spin(sp, a, cx, cy, dx = 0, dy = 0) {
    const px = (cx + 0.5 + P) * Z, py = (cy + 0.5 + P) * Z, c = Math.cos(a), s = Math.sin(a), b = sp.bb;
    const ox = dx * Z, oy = dy * Z;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? b[2] + 1 : b[0]) - px, v = (k & 2 ? b[3] + 1 : b[1]) - py;
      const X = px + ox + u * c - v * s, Y = py + oy + u * s + v * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    begin();
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1)), ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
        const X = Math.floor(px + u * c + v * s), Y = Math.floor(py - u * s + v * c);
        if (X >= b[0] && X <= b[2] && Y >= b[1] && Y <= b[3]) tb[y * S + x] = sp.d[Y * S + X];
      }
    }
    tg = g;
    comp();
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

  const COPPER = R(["#340c04", "#5c1c0c", "#94381c", "#c8582c", "#ec8448", "#ffc090", "#ffe8d0"], 28);
  const WHITE = R(["#687494", "#8c9ab8", "#aab6cc", "#c8d2e4", "#eaf0fa", "#ffffff"]);
  const BLUE = R(["#102c70", "#1c4ca0", "#2c70c8", "#58a0e8", "#98ccff"]);
  const FOAM = R(["#5c2c10", "#8c4c20", "#bc783c", "#dca060", "#f4cc90", "#fff0d0"]);
  const GOLD = R(["#8a4e0a", "#c88610", "#f4b41e", "#ffd954", "#fff4ac"]);
  const cup = bake(() => {
    layer(() => {
      ell(24, 57, 20, 5.5, WHITE);
      ell(24, 56.3, 17, 3.9, R(["#c8d2e4", "#eaf0fa", "#ffffff"]));
      ell(24, 56, 14, 3, BLUE);
      ell(24, 56.2, 10.5, 2, WHITE);
      for (let i = 0; i < 24; i++) dot(24 + Math.cos(i * TAU / 24) * 18.3, 57 + Math.sin(i * TAU / 24) * 4.6, "#f4b41e", 0.3);
    });
    layer(() => {
      ell(39, 46, 6, 6.2, (lx, ly) => {
        const d = Math.hypot(lx - 39, ly - 46);
        if (d < 3) return 0;
        return d > 5 ? "#8c9ab8" : d < 3.8 ? "#aab6cc" : ly < 45 ? "#ffffff" : "#c8d2e4";
      });
    });
    layer(() => {
      poly([[10, 40], [38, 40], [37, 46], [35, 52], [31, 56.2], [17, 56.2], [13, 52], [11, 46]], (lx, ly, px, py) => {
        const s = (lx - 10) / 28;
        if (ly > 44.2 && ly < 45.8) return tone(GOLD, 0.85 - s * 0.7 + (lx % 1.6 < 0.6 ? -0.2 : 0), px, py);
        if (ly >= 45.8 && ly < 51.4) {
          const u = ((lx - 10) % 8 + 8) % 8 - 4, z = Math.abs(u), q = Math.abs(ly - 48.6) + z;
          if (q < 1) return "#ffd954";
          if (q < 2.7) return s > 0.75 ? "#a01c28" : "#d0342c";
          if (q < 3.3) return "#fff0c4";
          if (q < 4) return "#ffd954";
          return tone(BLUE, 0.62 - s * 0.4 + (Math.abs(ly - 48.6) > 2 && z > 3.2 ? 0.3 : 0), px, py);
        }
        if (ly >= 51.4 && ly < 52.8) return tone(GOLD, 0.8 - s * 0.6, px, py);
        const v = s < 0.12 ? 0.68 : s < 0.28 ? 1 : s < 0.62 ? 0.8 : s < 0.82 ? 0.55 : 0.34;
        return tone(WHITE, v, px, py);
      });
      seg(13.6, 41.4, 14.8, 51, 0.45, 0.45, "#ffffff");
    });
    layer(() => {
      ell(24, 40, 14.5, 4.5, WHITE);
      ell(24, 39.9, 13.2, 3.8, GOLD);
      ell(24, 40.5, 12, 3.2, FOAM, (lx, ly) => (sn(lx * 1.4, ly * 3) - 0.5) * 0.45);
    });
  });
  const pot = bake(() => {
    layer(() => {
      seg(48, 18, 65, 17, 2.2, 1.8, COPPER, (lx) => (lx % 3.4 < 0.7 ? -0.18 : 0));
      ell(65.2, 17, 2.3, 2.3, GOLD);
      dot(65.2, 17, "#5c1c0c", 0.6);
    });
    layer(() => {
      poly([[33, 13], [51, 13], [49, 18], [52, 27], [50, 30], [34, 30], [32, 27], [35, 18]], (lx, ly, px, py) => {
        const s = (lx - 32) / 20;
        const hammer = sn(lx * 0.95, ly * 0.95);
        const gloss = Math.abs(s - 0.27) < 0.07 ? 0.3 : Math.abs(s - 0.4) < 0.025 ? 0.22 : 0;
        return tone(COPPER, 0.86 - s * 0.62 + gloss + (hammer > 0.66 ? 0.12 : hammer < 0.3 ? -0.1 : 0) + (ly > 28 ? -0.14 : 0), px, py);
      });
      poly([[33, 13], [27.6, 14], [34, 18.4]], COPPER);
      ell(42, 13, 9.2, 2.7, COPPER);
      ell(42, 13.4, 7.2, 1.7, R(["#100402", "#1c0804", "#38140a", "#582410"]));
      seg(34, 21, 50, 21, 0.45, 0.45, "#ffc090");
      seg(34, 22.1, 50, 22.1, 0.35, 0.35, "#5c1c0c");
      for (let i = 0; i < 7; i++) { dot(35.4 + i * 2.3, 24.4 + (i % 2) * 1.2, "#5c1c0c", 0.6); dot(35.1 + i * 2.3, 24 + (i % 2) * 1.2, "#ffc090", 0.3); }
      for (const x of [47, 50]) dot(x, 17.5, "#ffd954", 0.55);
    });
  });
  function scene(f, ph) {
    const bob = Math.sin(ph);
    stamp(cup);
    // 泡の渦
    for (let i = 0; i < 26; i++) {
      const a = ph + i * 0.75, r = 1.8 + (i % 4) * 2.7 + h2(i, 1);
      const x = 24 + Math.cos(a) * r, y = 40.5 + Math.sin(a) * r * 0.26;
      if (i % 3 === 0) { dot(x, y, "#fff0d0", 0.65); dot(x + 0.2, y + 0.2, "#bc783c", 0.25); }
      else dot(x, y, i % 3 === 1 ? "#f4cc90" : "#8c4c20", 0.42);
    }
    // 注ぐ流れ
    layer(() => {
      let px = 31, py = 22 + bob;
      for (let i = 1; i <= 20; i++) {
        const u = i / 20, x = 31 - 7 * u + Math.sin(u * 9 - ph * 4) * 0.4, y = 22 + bob + (18 - bob) * u * u;
        const band = Math.sin(u * 22 - f * 1.05);
        seg(px, py, x, y, 1.8, 1.8, R(["#1c0804", "#38140a", "#582410", "#804020", "#bc783c"]), () => (band > 0.5 ? 0.35 : 0));
        px = x; py = y;
      }
      ell(24.2, 40, 3.2, 1.2, FOAM);
    });
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 12) % 24) / 24;
      glint(24 + (i % 2 ? 1 : -1) * (2 + u * 4), 39.6 - Math.sin(u * Math.PI) * 2.6, "#f4cc90", 2);
    }
    spin(pot, -0.42, 43, 21, 0, bob);
    // 湯気
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const x = 10 + i * 4 + Math.sin(u * TAU * 1.5 + i) * 2.5, y = 36 - u * 24;
      const n = Math.round(10 * (1 - u * 0.65));
      for (let k = 0; k < n; k++) {
        const sx = x + Math.sin(k * 0.55 + ph * 2 + i) * 1.4, sy = y - k * 0.55;
        glint(sx, sy, k < 3 ? "#a8b4cc" : "#c8d2e4", 2);
        if (k > 1 && k < n - 2) glint(sx + 0.8, sy, "#eaf0fa", 2);
      }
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
return turkish_coffee_hi;
},
function(){
const monkey_bars_hi = (() => {
  // 雲梯　12fps・48コマ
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

  const RED = R(["#4c080e", "#70101c", "#a81c28", "#e03438", "#ff6c5c", "#ffb0a0", "#ffe0d8"]);
  const YEL = R(["#5c3a00", "#8a5a00", "#c89000", "#f8c414", "#ffe458", "#fff8b4"]);
  const LITE = R(["#f8a800", "#ffd020", "#ffe458", "#fff8b4", "#ffffff"]);
  const SAND = R(["#8c6830", "#b48850", "#d4a868", "#ecc884", "#fce4a8", "#fff4d0"]);
  const STEEL = R(["#30343f", "#484e60", "#6c7488", "#949cb0", "#c0c8d8", "#e4eaf4"]);
  const paintTex = (lx, ly) => (sn(lx * 1.6, ly * 1.6) - 0.5) * 0.12 + (h2(lx * 3, ly * 3) > 0.96 ? -0.2 : 0);
  const backPart = bake(() => {
    layer(() => {
      ell(34, 58, 29, 6, SAND, (lx, ly) => (h2(lx * 2.6, ly * 2.6) - 0.5) * 0.4 + (sn(lx * 0.35, ly * 0.9) - 0.5) * 0.3);
      for (let i = 0; i < 42; i++) {
        const x = 9 + (i * 17.3) % 50, y = 55 + (i * 7.7) % 7;
        dot(x, y, i % 3 ? "#8c6830" : "#fff4d0", 0.34);
      }
    });
    for (const x of [15, 61]) layer(() => seg(x, 12, x, 52, 2.2, 2.2, RED, paintTex));
    layer(() => seg(15, 13, 61, 13, 2, 2, RED, paintTex));
  });
  const bars = [], litBars = [];
  for (let i = 0; i < 5; i++) {
    const x = 13 + i * 9.6;
    for (const [list, col] of [[bars, YEL], [litBars, LITE]]) {
      list.push(bake(() => {
        seg(x + 7, 13, x, 27, 1.5, 1.5, col);
        seg(x + 6.1, 13.8, x + 0.6, 24.8, 0.3, 0.3, col === YEL ? "#fff8b4" : "#ffffff");
      }));
    }
  }
  const front = bake(() => {
    layer(() => {
      seg(8, 27, 54, 27, 2.6, 2.6, RED, paintTex);
      seg(12, 25.8, 50, 25.8, 0.4, 0.4, "#ffb0a0");
    });
    for (const x of [8, 54]) {
      layer(() => {
        seg(x, 25, x, 60, 2.8, 2.8, RED, paintTex);
        seg(x - 1.2, 30, x - 1.2, 55, 0.35, 0.35, "#ffb0a0");
        for (const y of [33, 47]) { seg(x - 2.6, y, x + 2.6, y, 0.8, 0.8, STEEL); dot(x, y, "#e4eaf4", 0.45); }
      });
      layer(() => { ell(x, 25, 3.7, 3.3, YEL); ell(x - 1.2, 23.8, 1, 0.8, "#ffffff"); });
      layer(() => {
        box(x - 4, 58, 9, 4, STEEL);
        for (const d of [-2.6, 2.6]) dot(x + d, 60, "#30343f", 0.6);
      });
    }
    layer(() => {
      for (let y = 35; y <= 51; y += 8) {
        layer(() => {
          seg(9, y, 18, y, 1.35, 1.35, YEL);
          seg(10, y - 0.6, 17, y - 0.6, 0.25, 0.25, "#fff8b4");
        });
      }
      seg(18, 28, 18, 58, 1.8, 1.8, RED, paintTex);
    });
    for (const x of [15, 61]) layer(() => { ell(x, 11, 3, 2.6, YEL); ell(x - 1, 10.2, 0.8, 0.6, "#ffffff"); });
  });
  // 手の跡（左右の手を交互に）
  function handprint(x, y, c) {
    for (let a = -1; a <= 1.6; a += 0.55) for (let b = 0.1; b <= 2.2; b += 0.55) if ((a - 0.3) * (a - 0.3) + (b - 1.1) * (b - 1.1) < 1.7) glint(x + a, y + b, c, 2);
    for (let i = 0; i < 4; i++) line(x - 0.9 + i * 0.85, y - 0.2, x - 1.2 + i * 1.05, y - 1.8 - (i === 1 || i === 2 ? 0.5 : 0), c, 2);
    line(x - 1.2, y + 1.4, x - 2.5, y + 0.1, c, 2);
  }
  function scene(f, ph) {
    const n = 5, act = Math.floor(f / 48 * n);
    stamp(backPart);
    for (let i = 0; i < n; i++) stamp(i === act ? litBars[i] : bars[i]);
    for (let k = 2; k >= 0; k--) {
      const i = act - k;
      if (i < 0) continue;
      handprint(13 + i * 9.6 + (i % 2 ? 2 : 5), i % 2 ? 23 : 17, k === 0 ? "#2c70c8" : k === 1 ? "#48a0e8" : "#98dcff");
    }
    stamp(front);
    const x = 13 + act * 9.6;
    sparkle(x + 2.6, 22, 2 + (f % 3 === 0 ? 1 : 0), "#ffe458", "#ffffff");
    const u = (f / 48 * n) % 1;
    if (u < 0.5) { glint(x + 9, 16 - u * 6, "#ffe458", 3); glint(x - 1, 22 - u * 6, "#fff8b4", 2); }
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
return monkey_bars_hi;
},
function(){
const medal_rosette_hi = (() => {
  // 勲章のロゼット　12fps・48コマ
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

  const RED = R(["#48041a", "#70081c", "#a8102c", "#e02440", "#ff5c6c", "#ffa0a8"]);
  const BLUE = R(["#0a1040", "#101c60", "#1c3498", "#2c58d0", "#5890f0", "#a0c8ff"]);
  const GOLD = R(["#5c2e04", "#8a4e0a", "#c88610", "#f4b41e", "#ffd954", "#fff4ac", "#fffce4"], 26);
  const PEARL = R(["#a8a090", "#c8c0b0", "#e8e4d8", "#f8f4ec", "#ffffff"]);
  const rib = (lx, ly) => (((lx * 2.4 + ly * 0.4) % 1.6 + 1.6) % 1.6 < 0.6 ? -0.09 : 0.05);
  function pleats(Rr, n, off, c) {
    ell(34, 27, Rr + 2, Rr + 2, (lx, ly, px, py) => {
      const a = Math.atan2(ly - 27, lx - 34), d = Math.hypot(lx - 34, ly - 27);
      const u = (((a + off) * n / TAU) % 1 + 1) % 1;
      if (d > Rr + 1.7 - Math.abs(u - 0.5) * 3.6) return 0;
      const light = -Math.cos(a) * 0.13 - Math.sin(a) * 0.19;
      const fold = u < 0.12 ? 0.08 : u < 0.22 ? 0.3 : u < 0.5 ? 0.7 - (u - 0.22) * 0.3 : u < 0.56 ? 0.82 : u < 0.8 ? 0.52 : 0.3 - (u - 0.8) * 0.6;
      const stitch = Math.abs(d - Rr + 1.4) < 0.28 && u > 0.25 && u < 0.75 ? 0.24 : 0;
      return tone(c, fold + light + stitch + (d < Rr - 4.6 ? -0.16 : 0) + (((d * 2.2) % 1) < 0.35 ? -0.05 : 0), px, py);
    });
  }
  const flower = bake(() => {
    layer(() => pleats(21, 20, 0, RED));
    layer(() => pleats(15.5, 16, 0.2, BLUE));
    layer(() => {
      ell(34, 27, 11.6, 11.6, GOLD);
      for (let i = 0; i < 28; i++) { const a = i * TAU / 28; dot(34 + Math.cos(a) * 10.4, 27 + Math.sin(a) * 10.4, i % 2 ? "#fff4ac" : "#8a4e0a", 0.42); }
    });
    layer(() => {
      ell(34, 27, 9.3, 9.3, PEARL, (lx, ly) => (sn(lx * 1.5, ly * 1.5) - 0.5) * 0.22);
    });
  });
  function scene(f, ph) {
    const sw = Math.sin(ph) * 2;
    for (const s of [-1, 1]) {
      const bx = 34 + s * 13 + sw, r = s < 0 ? RED : BLUE;
      layer(() => {
        poly([[34 + s * 2, 34], [34 + s * 12, 34], [bx + s * 7, 61], [bx + s * 2, 57], [bx - s * 4, 62]], (lx, ly, px, py) => {
          const t = (ly - 34) / 27, m = 34 + s * 7 + (bx - 34 - s * 6) * t, d = (lx - m) * s;
          if (Math.abs(d) < 1.6) return Math.abs(d) > 1 ? "#c8b890" : rib(lx, ly) > 0 ? "#fffaf0" : "#e8e4d8";
          if (Math.abs(d) < 2.1) return "#f4b41e";
          const wave = Math.sin(ly * 0.34 - ph * 2 + s) * 0.14;
          return tone(r, (d < -3.6 || d > 4 ? 0.32 : d * s < 0 ? 0.72 : 0.56) + wave + rib(lx, ly) - (ly < 40 ? 0.22 : 0), px, py);
        });
      });
    }
    stamp(flower);
    layer(() => {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const t = ph - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 4 : 9;
        pts.push([34 + Math.cos(t) * q, 27 + Math.sin(t) * q]);
      }
      poly(pts, GOLD);
      for (let i = 0; i < 10; i += 2) {
        const t = ph - Math.PI / 2 + i * Math.PI / 5;
        const lt = lit(Math.cos(t - 1.2), Math.sin(t - 1.2), 0.3);
        poly([[34, 27], pts[i], pts[(i + 9) % 10]], tone(GOLD, 0.56 + lt * 0.34, 0, 0));
        seg(34, 27, pts[i][0], pts[i][1], 0.24, 0.1, "#fff4ac");
      }
      ell(34, 27, 2.6, 2.6, GOLD);
      ell(34, 27, 1.3, 1.3, R(["#70081c", "#e02440", "#ffa0a8"]));
    });
    dot(33.2, 26.2, "#ffffff", 0.45);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + ph / 2;
      if ((i + Math.floor(f / 6)) % 2) continue;
      line(34 + Math.cos(a) * 23.4, 27 + Math.sin(a) * 23.4, 34 + Math.cos(a) * 25.8, 27 + Math.sin(a) * 25.8, "#ffd954", 2);
      glint(34 + Math.cos(a) * 23.4, 27 + Math.sin(a) * 23.4, "#fff4ac", 3);
    }
    const sp = [[24, 19], [46, 33], [44, 17], [23, 37]][Math.floor(f / 12)];
    sparkle(sp[0], sp[1], [0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 0, 0][f % 12], "#ffd954", "#fff4ac");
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
return medal_rosette_hi;
},
function(){
const baren_print_hi = (() => {
  // 版画のばれんと版木　12fps・48コマ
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

  const WOOD = R(["#2c1004", "#5c2c10", "#88481c", "#b06c30", "#d4944c", "#f0bc78", "#ffdca8"], 28);
  const PAPER = R(["#bcaa84", "#d4c4a0", "#eee4c8", "#fcf6e4", "#ffffff"]);
  const BAMBOO = R(["#4c3808", "#6c5010", "#9c7c20", "#c8a838", "#e8d060", "#fcf0a0"]);
  const grain = (lx, ly) => Math.sin(ly * 2.6 + sn(lx * 0.14, ly * 0.55) * 9) * 0.11 + (sn(lx * 2.4, ly * 5) - 0.5) * 0.1;
  function picture(x, y) {
    // 刷り上がる絵：朝日と山と波
    const sun = Math.hypot(x - 43, y - 28);
    if (sun < 6) return sun < 3.6 && x < 43 && y < 28 ? "#ff5c48" : sun > 5 ? "#b81c24" : "#e0342c";
    const m = Math.abs(x - 25);
    if (y > 26 + m * 0.9 && y < 47) {
      if (y < 31 + Math.abs(((x + 40) % 4) - 2)) return x < 25 ? "#ffffff" : "#c4dcf8";
      return x < 25 + Math.sin(y * 0.8) ? "#2c60a0" : "#1c3c70";
    }
    if (y >= 47) {
      const w = ((y + Math.sin(x * 0.8) * 1.6) % 4 + 4) % 4;
      return w < 0.7 ? "#e8f8ff" : w < 1.6 ? "#98dcff" : w < 3 ? "#2c70c8" : "#1c4c98";
    }
    if (y < 24 && y > 21.6 && x > 14 && x < 30 && Math.sin(x * 0.9) > -0.6) return "#e8a890";
    return 0;
  }
  const board = bake(() => {
    layer(() => {
      box(6, 27, 56, 35, WOOD, grain, 2);
      seg(8, 60, 60, 60, 0.3, 0.3, "#5c2c10");
      for (const [x, y] of [[9, 44], [59, 40]]) { ell(x, y, 1.2, 2.4, WOOD); ell(x, y, 0.5, 1.3, "#5c2c10"); }
    });
    layer(() => {
      box(12, 31, 44, 27, R(["#3c1c08", "#8c5024", "#b06c30", "#d4944c", "#f0bc78"]), grain);
      poly([[14, 33], [54, 33], [54, 56], [14, 56]], (lx, ly) => {
        const c = picture(68 - lx, ly - 7);
        if (c) return picture(68 - lx + 0.6, ly - 7.6) ? "#3c1c10" : "#7c4420";
        return picture(68 - lx - 0.6, ly - 6.4) ? "#f0bc78" : 0;
      });
      for (let i = 0; i < 26; i++) {
        const x = 15 + h2(i, 7) * 36, y = 34 + h2(i, 9) * 20;
        if (!picture(68 - x, y - 7)) seg(x, y, x + 2, y - 0.4, 0.28, 0.16, "#88481c");
      }
    });
  });
  const baren = bake(() => {
    layer(() => ell(34, 45, 10, 8.5, R(["#2c1804", "#4c2c08", "#6c5010", "#9c7c20"])));
    layer(() => {
      ell(34, 43, 10, 8, BAMBOO, (lx, ly) => {
        const d = Math.hypot((lx - 34) / 10, (ly - 43) / 8);
        return (((lx - 34) * 0.9 + (ly - 43) * (ly - 43) * 0.06 * Math.sign(lx - 34) + 40) % 1.9 < 0.55 ? -0.2 : 0.06) + (d > 0.8 && d < 0.9 ? -0.24 : 0);
      });
      seg(26, 43, 42, 43, 2.3, 2.3, BAMBOO, (lx) => ((lx % 1.4 + 1.4) % 1.4 < 0.45 ? -0.22 : 0));
      seg(30, 42, 38, 42, 0.7, 0.7, "#6c5010");
      seg(30.4, 41.6, 37.6, 41.6, 0.25, 0.25, "#fcf0a0");
      for (const x of [26.4, 41.6]) seg(x, 41.6, x, 44.4, 0.8, 0.8, "#4c3808");
    });
  });
  function sheet(top, open) {
    layer(() => {
      box(12, top, 44, 29, PAPER, (lx, ly) => (sn(lx * 2.4, ly * 2.4) - 0.5) * 0.16 + (h2(lx * 4, ly * 4) > 0.95 ? -0.18 : 0));
      if (open > 0.15) {
        poly([[14, top + 2], [53.4, top + 2], [53.4, top + 26.4], [14, top + 26.4]], (lx, ly) => picture(lx, ly - top + 22));
      }
    });
  }
  function scene(f, ph) {
    const u = (f + 36) % 48;
    const open = u < 24 ? 0 : u < 32 ? (u - 24) / 8 : u < 42 ? 1 : 1 - (u - 42) / 6;
    stamp(board);
    const top = lerp(31, 4, open);
    sheet(top, open);
    if (open <= 0.15 && u > 8 && u < 40) {
      // 裏に透ける絵
      for (let y = 2; y < 26; y += 1) for (let x = 2; x < 42; x += 1) if ((x + y) % 2 === 0 && x < (u - 8) * 3 && picture(12 + x, 22 + y)) dot(12 + x, top + y, "#cdbc98", 0.42);
    }
    if (open > 0.15) { line(13.5, top + 27.6, 53, top + 27.6, "#d4c4a0", 1); }
    const a = ph * 4, rest = open > 0;
    const bx = rest ? 52 : 34 + Math.cos(a) * 11, by = rest ? 52 : 43 + Math.sin(a) * 7;
    stamp(baren, bx - 34, by - 43);
    if (!rest) for (let i = 4; i < 16; i++) glint(34 + Math.cos(a - i * 0.11) * 22, 43 + Math.sin(a - i * 0.11) * 15, i < 9 ? "#e8d060" : "#c8a838", i < 9 ? 3 : 2);
    if (open > 0.9) sparkle(55, 7, f % 4 < 2 ? 2 : 3, "#ffd954", "#fff4ac");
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
return baren_print_hi;
},
function(){
const dragon_treasure_lair_hi = (() => {
  // 竜の財宝の間　12fps・48コマ
  const S = 164, D = 70, Z = S / D, P = (D - 68) >> 1, N = 48, TAU = Math.PI * 2;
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

  const ROCK = R(["#0c0818", "#140c24", "#221638", "#32244c", "#483664", "#644c80", "#84689c"], 28);
  const GOLD = R(["#5c2e04", "#8a4e0a", "#c88610", "#f4b41e", "#ffd954", "#fff4ac", "#fffce0"], 26);
  const DRG = R(["#1c040c", "#380818", "#601020", "#8c1c28", "#b43430", "#d85c3c", "#f08c5c"], 26);
  const BONE = R(["#5c4834", "#8c7454", "#bca47c", "#e8d4a8", "#fff4d8"]);
  const scales = (lx, ly) => {
    const row = Math.floor(ly / 2.1), u = ((lx + (row & 1) * 1.4) % 2.8 + 2.8) % 2.8 - 1.4, v = ly - row * 2.1;
    return Math.abs(v - 1.7 + u * u * 0.5) < 0.36 ? -0.2 : v < 0.7 ? 0.08 : (sn(lx * 1.6, ly * 1.6) - 0.5) * 0.16;
  };
  const hall = bake(() => {
    box(4, 7, 60, 55, (lx, ly, px, py) => {
      const d = Math.hypot((lx - 34) / 1.2, ly - 34);
      const wx = lx / 6 + sn(lx * 0.12, ly * 0.12) * 2.4, wy = ly / 5 + sn(lx * 0.14 + 9, ly * 0.14) * 2.4;
      const cx = Math.floor(wx), cy = Math.floor(wy), fx = wx - cx, fy = wy - cy;
      let v = (d < 17 ? 0.46 : d < 25 ? 0.34 : 0.2) + (h2(cx, cy) - 0.5) * 0.24;
      if (fx < 0.12 || fy < 0.14) v -= 0.16; else if (fx < 0.28 || fy < 0.3) v += 0.12; else if (fx > 0.82 || fy > 0.82) v -= 0.08;
      return tone(ROCK, v + (sn(lx * 1.3, ly * 1.3) - 0.5) * 0.14, px, py);
    });
    for (const [x, w, h] of [[9, 4, 12], [17, 3, 7], [49, 3, 8], [58, 5, 13], [31, 2, 4]]) {
      layer(() => {
        poly([[x - w, 7], [x + w, 7], [x + w * 0.25, 8 + h * 0.7], [x, 8 + h]], ROCK);
        seg(x - w * 0.4, 8, x, 7 + h * 0.8, 0.3, 0.2, "#84689c");
      });
    }
  });
  const head = bake(() => {
    layer(() => {
      for (const s of [-1, 1]) {
        layer(() => {
          seg(34 + s * 9, 22, 34 + s * 17, 15, 2.9, 2.1, BONE, (lx, ly) => (((lx * s - ly) % 2.2 + 2.2) % 2.2 < 0.6 ? -0.24 : 0));
          seg(34 + s * 17, 15, 34 + s * 19, 9.6, 2.1, 0.5, BONE);
        });
        layer(() => poly([[34 + s * 11, 26], [34 + s * 20, 22], [34 + s * 17, 29], [34 + s * 19, 33], [34 + s * 11, 33]], DRG));
      }
      ell(34, 27, 14, 10, DRG, scales);
      poly([[27, 30], [41, 30], [44, 41], [24, 41]], DRG, scales);
      ell(34, 39, 11, 6, DRG, scales);
      seg(34, 18, 34, 33, 1, 2.2, DRG);
      for (let i = 0; i < 4; i++) poly([[32.4, 19 + i * 3.4], [34, 16.6 + i * 3.4], [35.6, 19 + i * 3.4]], BONE);
    });
    for (const s of [-1, 1]) {
      ell(34 + s * 4.6, 38, 1.7, 1.2, "#1c040c");
      seg(34 + s * 3.4, 36.8, 34 + s * 6.4, 37.4, 0.45, 0.45, "#f08c5c");
      seg(34 + s * 2, 30.4, 34 + s * 3.2, 34.6, 0.9, 0.9, "#d85c3c");
      const ex = 34 + s * 8, ey = 27;
      seg(ex - s * 4.6, ey - 0.6, ex + s * 4, ey - 4.2, 1.5, 1.3, DRG, () => -0.35);
      seg(ex - s * 4.2, ey - 1.8, ex + s * 3.6, ey - 5, 0.35, 0.35, "#d85c3c");
      poly([[34 + s * 6, 42], [34 + s * 7.4, 45.4], [34 + s * 8.4, 41.6]], BONE);
    }
    seg(24.6, 41.6, 43.4, 41.6, 0.55, 0.55, "#1c040c");
  });
  const hoard = bake(() => {
    const pile = (cx, top, w) => layer(() => {
      poly([[cx - w, 61.4], [cx - w * 0.55, lerp(61, top, 0.7)], [cx, top], [cx + w * 0.6, lerp(61, top, 0.65)], [cx + w, 61.4]], "#a86c0c");
      for (let j = 0; j * 1.9 + top + 1.4 < 61; j++) {
        const y = top + 1.4 + j * 1.9, hw = w * clamp((y - top) / (61 - top) * 1.15);
        for (let x = cx - hw + (j % 2) * 1.5; x <= cx + hw; x += 2.9) {
          const q = h2(x * 7, y * 7);
          const v = 0.7 - (x - cx) / w * 0.26 - (y - top) / 58 + (q - 0.5) * 0.42;
          const oy = y + (q - 0.5) * 0.8;
          ell(x, oy + 0.45, 1.9, 1.15, "#5c2e04");
          ell(x, oy, 1.8, 1.05, tone(GOLD, v, 0, 0));
          seg(x - 0.9, oy - 0.5, x + 0.4, oy - 0.62, 0.24, 0.24, tone(GOLD, v + 0.3, 0, 0));
        }
      }
    });
    pile(16, 37, 9);
    pile(52, 34, 9);
    pile(34, 48, 26);
    const gem = (x, y, c) => layer(() => {
      poly([[x - 3, y - 2], [x + 3, y - 2], [x + 4.2, y], [x, y + 4.2], [x - 4.2, y]], c[1]);
      poly([[x - 3, y - 2], [x - 1.4, y], [x - 4.2, y]], c[2]);
      poly([[x + 3, y - 2], [x + 4.2, y], [x + 1.4, y]], c[0]);
      poly([[x - 1.4, y], [x + 1.4, y], [x, y + 4.2]], c[2]);
      poly([[x + 1.4, y], [x + 4.2, y], [x, y + 4.2]], c[0]);
      poly([[x - 3, y - 2], [x + 3, y - 2], [x + 1.4, y], [x - 1.4, y]], c[3]);
      dot(x - 1.6, y - 1.1, "#ffffff", 0.6);
    });
    gem(16, 52, ["#70081c", "#d01c3c", "#ff6c7c", "#ffa8b0"]);
    gem(48, 55, ["#101c60", "#2c58d0", "#70a8ff", "#b0d4ff"]);
    gem(31, 56, ["#08402c", "#168654", "#62d48c", "#b0f4c8"]);
    gem(53, 45, ["#380860", "#8c2cc0", "#d080f4", "#f0c0ff"]);
    // 杯
    layer(() => {
      poly([[22, 43], [30, 43], [29, 46.4], [26.8, 47.6], [26.8, 50], [29, 51.6], [23, 51.6], [25.2, 50], [25.2, 47.6], [23, 46.4]], GOLD);
      ell(26, 43, 4, 1.3, GOLD);
      ell(26, 43.1, 3, 0.75, "#8a4e0a");
      dot(26, 45.4, "#d01c3c", 0.75);
    });
  });
  function scene(f, ph) {
    const br = Math.sin(ph);
    stamp(hall);
    stamp(head, 0, br);
    for (const s of [-1, 1]) {
      const ex = 34 + s * 8, ey = 27 + br, k = (f + 30) % 48;
      const open = s > 0 ? (k < 16 ? 0 : k < 20 ? (k - 16) / 4 : k < 40 ? 1 : k < 44 ? (44 - k) / 4 : 0) : 0;
      if (open > 0.2) {
        layer(() => {
          ell(ex, ey + 0.5, 4.1, 0.8 + open * 2.2, R(["#b06000", "#ffb000", "#ffe040", "#fff8a0"]));
          ell(ex, ey + 0.5, 0.75, 0.6 + open * 1.7, "#1c040c");
        });
        dot(ex - 1.8, ey - 0.3, "#ffffff", 0.5);
        for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + ph; glint(ex + Math.cos(a) * 5.6, ey + Math.sin(a) * 3.8, "#8c5c20", 2); }
      } else {
        seg(ex - 3.2, ey + 0.8, ex, ey + 1.9, 0.6, 0.6, "#1c040c");
        seg(ex, ey + 1.9, ex + 3.2, ey + 0.4, 0.6, 0.6, "#1c040c");
        seg(ex - 2.6, ey - 0.2, ex + 2.4, ey - 0.4, 0.35, 0.35, "#d85c3c");
      }
    }
    if (f % 16 < 8) {
      const r = f % 8;
      for (const s of [-1, 1]) {
        const x = 34 + s * (5 + r), y = 39 + br - r * 0.6;
        glint(x, y, "#9a94bc", 3); glint(x + s * 1.3, y - 0.8, "#c0bcd8", 2); glint(x + s * 0.3, y - 1.6, "#9a94bc", 2);
      }
    }
    stamp(hoard);
    const tw = [[13, 40], [55, 36], [34, 49], [22, 56], [44, 51], [8, 55], [59, 52], [26, 43]];
    tw.forEach((q, i) => {
      const k = (f + i * 7) % 16;
      if (k < 6) sparkle(q[0], q[1], [0, 1, 2, 2, 1, 0][k], "#ffd954", "#fff4ac");
    });
    for (let i = 0; i < 9; i++) {
      const k = (f + i * 13) % 48;
      if (k < 24) glint(9 + (i * 19) % 50, 46 - k * 0.7 - (i % 3) * 2, k < 12 ? "#ffd954" : "#c88610", 2);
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
return dragon_treasure_lair_hi;
},
function(){
const molkky_pins_hi = (() => {
  // モルック　12fps・48コマ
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
  // 焼いた部品を(cx,cy)中心に回して重ねる
  function spin(sp, a, cx, cy, dx = 0, dy = 0) {
    const px = (cx + 0.5 + P) * Z, py = (cy + 0.5 + P) * Z, c = Math.cos(a), s = Math.sin(a), b = sp.bb;
    const ox = dx * Z, oy = dy * Z;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? b[2] + 1 : b[0]) - px, v = (k & 2 ? b[3] + 1 : b[1]) - py;
      const X = px + ox + u * c - v * s, Y = py + oy + u * s + v * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    begin();
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1)), ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
        const X = Math.floor(px + u * c + v * s), Y = Math.floor(py - u * s + v * c);
        if (X >= b[0] && X <= b[2] && Y >= b[1] && Y <= b[3]) tb[y * S + x] = sp.d[Y * S + X];
      }
    }
    tg = g;
    comp();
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

  const WOOD = R(["#5c3010", "#8c5424", "#b47838", "#d89c54", "#f0c07c", "#fcdca4", "#fff0c8"], 28);
  const GRASS = R(["#245018", "#3c7c28", "#58a034", "#7cc048", "#a0dc60", "#d0f890"]);
  const COLS = [["#8c1420", "#e0343c", "#ff8c80"], ["#143c80", "#2c70c8", "#80bcf8"], ["#08402c", "#168654", "#62d48c"], ["#8a5200", "#f4b41e", "#ffe480"], ["#4c1070", "#8c2cc0", "#d080f4"]].map(c => R(c));
  function makePin(x, y, h, color, seed) {
    return bake(() => {
      layer(() => {
        poly([[x - 4.5, y - h], [x + 4.5, y - h + 5], [x + 4.5, y], [x - 4.5, y]], (lx, ly, px, py) => {
          const u = (lx - x + 4.5) / 9;
          const g = Math.sin(lx * 3.1 + sn(lx * 0.5 + seed, ly * 0.14) * 7);
          const crack = sn(lx * 1.4 + seed * 3, ly * 0.22) > 0.82 ? -0.14 : 0;
          return tone(WOOD, 0.82 - u * 0.62 + (u > 0.12 && u < 0.28 ? 0.14 : 0) + (g > 0.72 ? -0.13 : 0) + crack, px, py);
        });
        ell(x, y, 4.5, 1.8, WOOD, (lx, ly) => -0.18);
      });
      layer(() => {
        const cx = x, cy = y - h + 2.5;
        poly([[x - 4.5, y - h], [x - 2, y - h - 1.2], [x + 4.5, y - h + 4], [x + 4.5, y - h + 5.6], [x + 2, y - h + 6], [x - 4.5, y - h + 1]], (lx, ly, px, py) => {
          const d = Math.hypot((lx - cx) * 0.8 - (ly - cy) * 0.55, (lx - cx) * 0.5 + (ly - cy) * 0.6);
          return tone(WOOD, (d % 1.3 < 0.45 ? 0.68 : 0.9) - (lx - x) * 0.012, px, py);
        });
        dot(cx, cy, "#8c5424", 0.5);
      });
      seg(x - 4.1, y - h + 8, x + 4.1, y - h + 10, 1.35, 1.35, color);
      seg(x - 3.6, y - h + 7.5, x + 1, y - h + 8.5, 0.25, 0.25, "#ffffff");
      ell(x - 1.8, y - 4.6, 0.8, 1.4, "#8c5424"); dot(x - 1.8, y - 4.8, "#5c3010", 0.4);
      dot(x + 1.6, y - 8.4, "#b47838", 0.5);
    });
  }
  const PINS = [[27, 46, 24, 0, -0.55], [38, 45, 25, 1, 0.12], [46, 47, 23, 2, 0.95], [22, 55, 23, 3, -0.15], [33, 56, 22, 4, 0.35], [43, 57, 22, 0, 1.05]]
    .map(([x, y, h, c, a], i) => ({ sp: makePin(x, y, h, COLS[c], i * 5 + 1), x, y, a }));
  const lawn = bake(() => {
    ell(36, 55, 27, 7, GRASS, (lx, ly) => (sn(lx * 2.6, ly * 1.2) - 0.5) * 0.34);
    for (let i = 0; i < 46; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 46);
      const x = 36 + Math.cos(a) * r * 25, y = 55 + Math.sin(a) * r * 6;
      seg(x, y + 0.6, x + (h2(i, 2) - 0.5) * 1.6, y - 1.1 - h2(i, 3), 0.34, 0.18, i % 3 === 0 ? "#d0f890" : i % 3 === 1 ? "#3c7c28" : "#a0dc60");
    }
    for (const [x, y] of [[14, 56], [55, 53], [50, 60]]) { dot(x, y, "#ffffff", 0.7); dot(x, y, "#ffd954", 0.3); }
  });
  const stick = bake(() => {
    seg(30, 30, 42, 30, 3.2, 3.2, WOOD, (lx, ly) => Math.sin(ly * 4 + sn(lx * 0.3, ly) * 5) * 0.1);
    ell(29, 30, 2, 3, WOOD, () => 0.22);
    ell(29, 30, 1.1, 1.9, "#d89c54");
    dot(29, 30, "#8c5424", 0.45);
    seg(33, 28.6, 40, 28.6, 0.3, 0.3, "#fff0c8");
  });
  function scene(f, ph) {
    const u = (f + 6) % 48;
    const fall = u < 14 ? 0 : u < 24 ? Math.pow((u - 14) / 10, 1.6) : u < 36 ? 1 : u < 46 ? 1 - (u - 36) / 10 : 0;
    stamp(lawn);
    for (const p of PINS) {
      const a = p.a * fall;
      if (a === 0) stamp(p.sp);
      else spin(p.sp, a, p.x + (a < 0 ? -4 : 4), p.y);
    }
    // 投げ棒
    let sx, sy, sa;
    if (u < 14) { const t = u / 14; sx = lerp(11, 24, t); sy = lerp(20, 40, t) - Math.sin(t * Math.PI) * 8; sa = t * 5; }
    else if (u < 36) { const t = clamp((u - 14) / 10); sx = lerp(24, 13, t); sy = lerp(40, 57, t) - Math.sin(t * Math.PI) * 8; sa = 5 - t * 5 + 0.1; }
    else { const t = (u - 36) / 12; sx = lerp(13, 11, t); sy = lerp(57, 20, t); sa = 0.1 - t * 0.1; }
    spin(stick, sa, 36, 30, sx - 36, sy - 30);
    if (u < 13 && u > 2) for (let i = 0; i < 3; i++) line(sx - 8 - i, sy - 8 + i * 4, sx - 4.6, sy - 5.8 + i * 4, i === 1 ? "#aab6cc" : "#c8d2e4", 2);
    if (u >= 13 && u < 20) {
      const r = u - 12;
      sparkle(25, 36, Math.max(1, 5 - Math.floor(r / 2)), "#ffd954", "#fff4ac");
      for (let i = 0; i < 9; i++) {
        const a = i * 0.7 + 3;
        line(30 + Math.cos(a) * r * 2.4, 34 + Math.sin(a) * r * 2, 30 + Math.cos(a) * (r * 2.4 + 1.4), 34 + Math.sin(a) * (r * 2 + 1.2), i % 2 ? "#ffd954" : "#d89c54", 2);
      }
    }
    if (u >= 22 && u < 30) for (let i = 0; i < 7; i++) glint(17 + i * 6.5 + (i % 2 ? 1 : -1) * (u - 22) * 0.4, 59 - (u - 22) * 0.5 - (i % 3), "#d8cfa8", u < 26 ? 3 : 2);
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
return molkky_pins_hi;
},
function(){
const flame_jet_floor_hi = (() => {
  // 火柱の噴き出し床　12fps・48コマ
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

  const STONE = R(["#09070c", "#100c14", "#1e1a26", "#302a3a", "#463e52", "#625870", "#887e98"], 28);
  const HOT = R(["#4c0c04", "#8c2408", "#c04008", "#f07010", "#ffa020"]);
  const FC = ["#b01804", "#e83c04", "#ff7c0c", "#ffbc24", "#fff088", "#fffce0"].map(C);
  const rough = (lx, ly) => (sn(lx * 0.7, ly * 0.9) - 0.5) * 0.3 + (sn(lx * 2.6, ly * 2.6) - 0.5) * 0.2;
  const floor = bake(() => {
    layer(() => {
      poly([[10, 39], [58, 39], [65, 55], [3, 55]], (lx, ly, px, py) => {
        const t = (ly - 39) / 16;
        const seam1 = Math.abs(lx - lerp(24.5, 21, t)), seam2 = Math.abs(lx - lerp(44.5, 49, t)), seam3 = Math.abs(ly - 47.4 - Math.sin(lx * 0.5) * 0.3);
        let v = 0.5 - (lx - 3) / 62 * 0.2 + rough(lx, ly) * 0.8;
        if (seam1 < 0.4 || seam2 < 0.4 || (seam3 < 0.35 && (lx < 8.5 || lx > 59))) v = 0.14;
        else if (seam1 < 0.9 || seam2 < 0.9) v += 0.13;
        if (ly < 40) v += 0.3;
        const soot = Math.min(Math.hypot((lx - 15) / 13, (ly - 48) / 7), Math.hypot((lx - 34) / 13, (ly - 48) / 7), Math.hypot((lx - 53) / 13, (ly - 48) / 7));
        if (soot < 1) v -= (1 - soot) * 0.3;
        return tone(STONE, v, px, py);
      });
      poly([[3, 55], [65, 55], [65, 61.4], [3, 61.4]], (lx, ly, px, py) => {
        const brick = Math.abs(((lx + 2) % 15) - 7.5) > 7.1;
        return tone(STONE, (ly > 59.8 || brick ? 0.08 : ly < 56 ? 0.62 : 0.28) + rough(lx, ly) * 0.6, px, py);
      });
    });
    for (const [x, y] of [[8, 42], [57, 43], [27, 53], [40, 41]]) { seg(x, y, x + 2.4, y + 1, 0.25, 0.25, "#09070c"); seg(x + 2.4, y + 1, x + 3, y + 2.6, 0.25, 0.16, "#09070c"); }
  });
  const holes = [[15, 48], [34, 48], [53, 48]];
  // 三段階の穴（消灯・余熱・噴射）
  const rim = [STONE, HOT, HOT];
  const hole = [["#060408"], ["#8c1c04"], ["#ffbc24"]].map(([core], s) => bake(() => {
    ell(34, 48, 9.4, 4.8, rim[s], (lx, ly) => (s ? -0.1 : 0.12));
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 + 0.3;
      seg(34 + Math.cos(a) * 7.4, 48 + Math.sin(a) * 3.5, 34 + Math.cos(a) * 9.2, 48 + Math.sin(a) * 4.7, 0.25, 0.25, "#100c14");
    }
    ell(34, 48, 7, 3.3, "#100c14");
    ell(34, 48.3, 6.4, 2.8, core);
    if (s === 2) ell(34, 48.3, 4, 1.7, "#fff088");
    if (s === 1) for (let i = 0; i < 8; i++) dot(30 + h2(i, 4) * 8, 47.4 + h2(i, 5) * 2, i % 2 ? "#f07010" : "#4c0c04", 0.45);
  }));
  function flame(x, y, h, f, seed) {
    if (h < 2) return;
    layer(() => {
      shape(x - 11, y - h - 3, x + 11, y + 4, (lx, ly, px, py) => {
        const t = (y - ly) / h;
        if (t > 1.04) return 0;
        const wob = (sn(lx * 0.34 + seed, (ly + f * 3.0) * 0.26) - 0.5) * 2;
        const dx = lx - x - Math.sin(t * 4.2 - f * 0.9 + seed) * 2.4 * clamp(t);
        let w = t < 0 ? 7.8 * Math.sqrt(Math.max(0, 1 - (ly - y) * (ly - y) / 12)) : 7.8 * Math.pow(Math.max(0, 1 - t), 0.7) * (1 + 0.14 * Math.sin(t * 13 - f * 1.7 + seed));
        w += wob * 2.6 * clamp(t * 1.6);
        if (w <= 0) return 0;
        const q = Math.abs(dx) / w;
        if (q >= 1) return 0;
        const heat = (1 - q) * 0.95 + (1 - clamp(t)) * 0.6 + wob * 0.22 + BY[((py & 3) << 2) | (px & 3)] * 0.12;
        return FC[heat > 1.38 ? 5 : heat > 1.12 ? 4 : heat > 0.83 ? 3 : heat > 0.55 ? 2 : heat > 0.3 ? 1 : 0];
      });
    });
  }
  function scene(f, ph) {
    stamp(floor);
    holes.forEach(([x, y], i) => {
      const u = (f - i * 16 + 60) % 48;
      const k = u < 6 ? u / 6 : u < 22 ? 1 : u < 30 ? 1 - (u - 22) / 8 : 0;
      stamp(hole[k > 0.3 ? 2 : k > 0 || (u > 28 && u < 40) ? 1 : 0], x - 34, y - 48);
      flame(x, y, k * (36 + Math.sin(f * 2 + i) * 2), f, i * 3);
      if (k > 0.3) {
        for (let j = 0; j < 7; j++) {
          const t = ((f * 3 + j * 11 + i * 5) % 24) / 24;
          glint(x + Math.sin(j * 2.3 + t * 6) * 8.4, y - 8 - t * 34 * k, t < 0.35 ? "#fff088" : t < 0.65 ? "#ffbc24" : "#ff7c0c", t < 0.5 ? 3 : 2);
        }
        // 熱の揺らぎ
        for (const s of [-1, 1]) for (let j = 0; j < 9; j++) {
          const yy = y - 10 - j * 1.1;
          glint(x + s * (9.6 + Math.sin(j * 0.9 + ph * 5 + s) * 0.8), yy, "#f8b888", 2);
        }
      }
      if (u >= 26 && u < 44) {
        const t = (u - 26) / 18;
        for (let j = 0; j < 3; j++) {
          const sx = x + Math.sin(t * 7 + j * 2) * 3 + (j - 1) * 4, sy = y - 6 - t * 24 - j * 4, r = 1.3 + t * 1.1;
          for (let a = 0; a < 16; a++) {
            const q = Math.sqrt((a + 0.5) / 16) * r, b = a * 2.4;
            if (h2(a, j * 9 + i) > t * 0.8) glint(sx + Math.cos(b) * q, sy + Math.sin(b) * q, Math.cos(b) + Math.sin(b) < -0.3 ? "#8a8098" : "#625870", 2);
          }
        }
      }
      for (let j = -8; j <= 8; j += 4) dot(x + j, y + (Math.abs(j) > 5 ? 2.6 : 5.6), "#09070c", 0.7);
    });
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
return flame_jet_floor_hi;
},
function(){
const musical_saw_hi = (() => {
  // ミュージックソー　12fps・48コマ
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

  const STEEL = R(["#2c3648", "#485468", "#74849c", "#a4b4c8", "#d0dcec", "#f0f6ff", "#ffffff"], 30);
  const WOOD = R(["#2c1004", "#4c1c08", "#7c3410", "#ac541c", "#d47c30", "#f4ac5c", "#ffd498"]);
  const BRASS = R(["#5c2e04", "#8a4e0a", "#f4b41e", "#fff4ac"]);
  const grain = (lx, ly) => Math.sin(lx * 1.3 + ly * 2.1 + sn(lx * 0.2, ly * 0.4) * 8) * 0.11 + (sn(lx * 3, ly * 3) - 0.5) * 0.1;
  const handle = bake(() => {
    layer(() => {
      poly([[24, 45], [44, 45], [46, 49], [51, 52], [51, 59], [46, 62], [31, 62], [27, 56], [23, 52]], WOOD, grain);
      ell(39, 55.5, 6.8, 3.5, WOOD, () => 0.18);
      ell(39, 55.7, 6, 2.8, "#2c1004");
      seg(30, 59.8, 45, 59.8, 0.3, 0.3, "#f4ac5c");
    });
    for (const x of [28, 34, 40]) {
      layer(() => {
        ell(x, 48, 1.8, 1.8, BRASS);
        seg(x - 1, 48.6, x + 1, 47.4, 0.24, 0.24, "#5c2e04");
      });
    }
  });
  const grip = bake(() => {
    box(10, 35, 5, 6, R(["#06080c", "#14161e", "#242834", "#3a4050", "#8894b0"]));
    for (let i = 0; i < 4; i++) seg(10, 36 + i * 1.3, 14, 36 + i * 1.3, 0.2, 0.2, "#596278");
  });
  function scene(f, ph) {
    const bend = Math.cos(ph) * 2.5 + 2.5, vib = Math.sin(f * Math.PI / 1.5) * 0.7;
    const cx = y => 33 + Math.sin((47 - y) / 41 * TAU) * bend + vib * Math.sin((47 - y) / 41 * Math.PI);
    const wd = y => 4.5 + (y - 6) / 41 * 6.5;
    layer(() => {
      shape(20, 6, 52, 47.4, (lx, ly, px, py) => {
        const m = cx(ly), w = wd(ly);
        const tooth = lx > m + w ? ((ly % 3) + 3) % 3 : 0;
        if (lx < m - w || lx > m + w + (tooth > 0 ? tooth * 0.85 : 0)) return 0;
        const s = (lx - m + w) / (2 * w);
        if (s > 1) return tooth > 2 ? STEEL[9] : STEEL[18];
        const slope = cx(ly - 2) - cx(ly + 2);
        const brushed = (h2(Math.floor((lx - m) * 3.4), 5) - 0.5) * 0.13;
        const band = Math.abs(s - 0.4) < 0.07 ? 0.3 : Math.abs(s - 0.52) < 0.02 ? 0.22 : 0;
        const flash = Math.abs(((ly + (lx - m) * 0.8 - f * 2) % 48 + 48) % 48 - 6) < 1.3 ? 0.24 : 0;
        return tone(STEEL, 0.56 - slope * 0.09 + (s < 0.14 ? 0.24 : s < 0.24 ? 0.1 : s > 0.86 ? -0.24 : s > 0.74 ? -0.1 : 0) + band + brushed + flash, px, py);
      });
      ell(cx(8.4), 8.4, 0.9, 0.9, "#2c3648");
    });
    stamp(handle);
    // 弓
    const bx = Math.sin(ph * 2) * 6;
    layer(() => {
      seg(13 + bx, 38.4, 55 + bx, 30.4, 0.75, 0.75, "#fff8e0");
      seg(13 + bx, 39, 55 + bx, 31, 0.3, 0.3, "#c8bc98");
    });
    layer(() => {
      let px = 13 + bx, py = 37;
      for (let i = 1; i <= 22; i++) {
        const u = i / 22, x = 13 + bx + 42 * u, y = lerp(37, 29, u) - Math.sin(u * Math.PI) * 5;
        seg(px, py, x, y, 1.05, 1.05, WOOD);
        px = x; py = y;
      }
    });
    stamp(grip, bx, 0);
    dot(54.6 + bx, 29.6, "#e4eaf4", 1);
    // 波打つ音
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const r = ((f + i * 16) % 48) / 48;
        const ox = 34 + s * (16 + r * 12), c = r < 0.4 ? "#2c70c8" : r < 0.75 ? "#48a0e8" : "#98dcff";
        let px = null, py = 0;
        for (let k = -10; k <= 10; k++) {
          const x = ox + Math.sin(k * 0.45 + ph * 4) * 1.6, y = 15 + k * 0.55 + i;
          if (px !== null) line(px, py, x, y, c, r < 0.75 ? 2 : 1);
          px = x; py = y;
        }
      }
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
return musical_saw_hi;
},
function(){
const windup_submarine_hi = (() => {
  // ぜんまい潜水艦　12fps・48コマ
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

  const YEL = R(["#5c3400", "#8a5200", "#c88400", "#f4b810", "#ffdc44", "#fff6a8", "#fffde0"], 28);
  const RED = R(["#48041a", "#70081c", "#b41830", "#e83c44", "#ff7c70", "#ffc0b0"]);
  const STEEL = R(["#2c3648", "#485468", "#74849c", "#a4b4c8", "#d0dcec", "#ffffff"]);
  const GLASS = R(["#062848", "#104c8c", "#1c78c0", "#38a8e4", "#88dcf8", "#e0fcff"]);
  const tin = (lx, ly) => (sn(lx * 1.8, ly * 1.8) - 0.5) * 0.09;
  const hub = bake(() => {
    layer(() => {
      seg(48, 38, 55, 38, 2.2, 2.2, STEEL);
      for (let x = 49.6; x < 54; x += 1.4) seg(x, 36.2, x, 39.8, 0.24, 0.24, "#485468");
    });
    layer(() => { ell(55, 38, 2.5, 2.5, STEEL); dot(55, 38, "#485468", 0.7); });
  });
  const tower = bake(() => {
    layer(() => {
      seg(20, 25, 20, 14, 1.8, 1.8, STEEL);
      seg(20, 14, 15, 14, 2.2, 2.2, STEEL);
      seg(18.4, 12.6, 18.4, 15.4, 0.3, 0.3, "#485468");
      ell(13.6, 14, 1.3, 2, GLASS);
      dot(13.2, 13.2, "#ffffff", 0.4);
    });
    layer(() => {
      box(17, 19, 17, 11, YEL, tin);
      for (let x = 20; x <= 31; x += 3.6) { ell(x, 24.4, 1.2, 1.6, "#8a5200"); ell(x, 24.6, 0.8, 1.1, "#38a8e4"); dot(x - 0.2, 24, "#e0fcff", 0.35); }
      box(15, 17, 21, 4, RED);
      seg(17, 17.6, 33, 17.6, 0.3, 0.3, "#ffc0b0");
    });
  });
  const hull = bake(() => {
    layer(() => {
      ell(30, 39, 24, 15, YEL, tin);
      ell(30, 39, 24, 15, (lx, ly, px, py) => {
        if (ly < 44.6) return 0;
        const nx = (lx - 30) / 24, ny = (ly - 39) / 15;
        const v = lit(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
        return ly < 45.6 ? "#5c3400" : ly < 46.8 ? "#fff6a8" : tone(RED, v * 0.8 + 0.32 + (ny > 0.78 ? 0.14 : 0), px, py);
      });
      for (let k = -26; k <= 26; k++) {
        const x = 30 + k * 0.8;
        dot(x, 30.6 + Math.pow((x - 30) / 14, 2) * 2, "#8a5200", 0.26);
      }
      for (let x = 12; x <= 48; x += 6) { const y = 29.4 + Math.pow((x - 30) / 14, 2) * 2; dot(x, y, "#8a5200", 0.65); dot(x - 0.25, y - 0.25, "#fff6a8", 0.3); }
      for (let x = 13; x <= 47; x += 5.6) { const y = 49.6 - Math.pow((x - 30) / 15, 2) * 2.4; dot(x, y, "#70081c", 0.6); dot(x - 0.25, y - 0.25, "#ff7c70", 0.28); }
      seg(16, 29.4, 25, 26.6, 0.55, 0.55, "#fffde0");
      seg(11, 34, 13, 31.8, 0.45, 0.45, "#fffde0");
    });
    const port = (x, y, r, g) => {
      layer(() => {
        ell(x, y, r, r, STEEL);
        for (let i = 0; i < 8; i++) {
          const a = i * TAU / 8 + 0.2;
          dot(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82, "#2c3648", r * 0.085);
          dot(x + Math.cos(a) * r * 0.82 - 0.2, y + Math.sin(a) * r * 0.82 - 0.2, "#ffffff", r * 0.04);
        }
      });
      layer(() => {
        ell(x, y, g, g, GLASS, (lx, ly) => (lx - x + ly - y > g * 0.5 ? 0.18 : 0));
        seg(x - g * 0.55, y - g * 0.15, x - g * 0.15, y - g * 0.55, g * 0.12, g * 0.12, "#ffffff");
        dot(x - g * 0.55, y + g * 0.18, "#ffffff", g * 0.09);
      });
    };
    port(20, 37, 9, 6);
    port(38, 38, 4.6, 2.8);
  });
  function scene(f, ph) {
    const b = Math.sin(ph) * 2;
    // 後ろの羽根
    const sp = f * Math.PI / 6;
    layer(() => {
      for (const s of [0, Math.PI]) {
        const c = Math.cos(sp + s), ry = Math.max(1.6, Math.abs(c) * 7);
        ell(55, 38 + b + c * 7, 3.2, ry, RED);
        seg(54, 38 + b + c * 7 - ry * 0.55, 54, 38 + b + c * 7 + ry * 0.1, 0.35, 0.35, "#ffc0b0");
      }
    });
    stamp(hub, 0, b);
    // 巻き鍵
    const kw = Math.cos(ph * 3);
    layer(() => {
      seg(41, 25 + b, 41, 15 + b, 1.8, 1.8, STEEL);
      ell(41, 20 + b, 2.5, 1, STEEL);
    });
    layer(() => seg(41 - kw * 6, 14 + b, 41 + kw * 6, 14 + b, 1.6, 1.6, STEEL));
    layer(() => {
      for (const s of [-1, 1]) {
        const x = 41 + s * kw * 7, rx = 1.5 + Math.abs(kw) * 4.5, y = 11 + b;
        ell(x, y, rx, 5, (lx, ly, px, py) => {
          const d = Math.hypot((lx - x) / rx, (ly - y) / 5);
          if (rx > 3 && d < 0.4) return 0;
          return tone(STEEL, 0.74 - (lx - x) / rx * 0.3 - (ly - y) / 12 + (d > 0.8 ? -0.16 : d > 0.55 && d < 0.68 ? 0.22 : 0), px, py);
        });
      }
    });
    stamp(tower, 0, b);
    stamp(hull, 0, b);
    // 泡
    for (let i = 0; i < 7; i++) {
      const u = ((f * 2 + i * 14) % 48) / 48;
      const x = 55 + u * 6 + Math.sin(u * 9 + i) * 2, y = 30 + b - u * 24 + (i % 3) * 2;
      const r = i % 3 === 0 ? 2.4 : 1.5;
      for (let a = 0; a < 20; a++) glint(x + Math.cos(a * TAU / 20) * r, y + Math.sin(a * TAU / 20) * r, a > 10 && a < 15 ? "#e0fcff" : a < 6 ? "#1c78c0" : "#38a8e4", 2);
      glint(x - r * 0.4, y - r * 0.4, "#ffffff", 2);
    }
    for (let i = 0; i < 3; i++) {
      const x = 8 + i * 18 + Math.sin(ph + i) * 2;
      for (let k = 0; k < 8; k++) {
        const y0 = 59 + Math.sin(k * 0.8 + ph * 2), y1 = 59 + Math.sin((k + 1) * 0.8 + ph * 2);
        line(x + k, y0, x + k + 1, y1, "#38a8e4", 2);
        if (k > 1 && k < 6) line(x + k, y0 + 1, x + k + 1, y1 + 1, "#88dcf8", 1);
      }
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
return windup_submarine_hi;
},
function(){
const racing_wheel_controller_hi = (() => {
  // ハンドル型コントローラー　12fps・48コマ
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
  // 焼いた部品を(cx,cy)中心に回して重ねる
  function spin(sp, a, cx, cy, dx = 0, dy = 0) {
    const px = (cx + 0.5 + P) * Z, py = (cy + 0.5 + P) * Z, c = Math.cos(a), s = Math.sin(a), b = sp.bb;
    const ox = dx * Z, oy = dy * Z;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? b[2] + 1 : b[0]) - px, v = (k & 2 ? b[3] + 1 : b[1]) - py;
      const X = px + ox + u * c - v * s, Y = py + oy + u * s + v * c;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    begin();
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1)), ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const u = x + 0.5 - px - ox, v = y + 0.5 - py - oy;
        const X = Math.floor(px + u * c + v * s), Y = Math.floor(py - u * s + v * c);
        if (X >= b[0] && X <= b[2] && Y >= b[1] && Y <= b[3]) tb[y * S + x] = sp.d[Y * S + X];
      }
    }
    tg = g;
    comp();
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

  const BLK = R(["#0a080e", "#14101a", "#241e2c", "#383244", "#565064", "#847c94", "#b4acc4"], 28);
  const GRAY = R(["#30343f", "#484e60", "#6c7488", "#949cb0", "#c0c8d8", "#e4eaf4", "#ffffff"]);
  const RED = R(["#48041a", "#70081c", "#b41830", "#e83c44", "#ff8c80", "#ffd0c8"]);
  const leather = (lx, ly) => (sn(lx * 2.8, ly * 2.8) - 0.5) * 0.18;
  const steel = (lx, ly) => (sn(lx * 0.5, ly * 4) - 0.5) * 0.16;
  const desk = bake(() => {
    layer(() => {
      poly([[14, 40], [40, 40], [47, 52], [7, 52]], BLK, leather);
      box(7, 50, 41, 7, BLK, leather);
      seg(9, 50.2, 45, 50.2, 0.3, 0.3, "#565064");
      for (const x of [10, 44]) { ell(x, 54, 1.2, 1.2, GRAY); seg(x - 0.6, 54.4, x + 0.6, 53.6, 0.2, 0.2, "#30343f"); }
    });
    box(14, 52, 31, 4, R(["#06040a", "#14101a", "#241e2c"]));
  });
  const pedal = bake(() => {
    box(12, 57, 8, 6, GRAY, steel);
    for (let i = 0; i < 3; i++) seg(13, 58.2 + i * 1.6, 18, 58.2 + i * 1.6, 0.4, 0.4, "#484e60");
  });
  const shifterBase = bake(() => {
    layer(() => box(49, 46, 15, 12, BLK, leather));
    ell(56, 49.4, 5, 2.8, BLK);
    for (const x of [51.4, 60.6]) dot(x, 55.4, "#847c94", 0.6);
  });
  const WHEEL = bake(() => {
    const cx = 28, cy = 27;
    layer(() => {
      ell(cx, cy, 23, 23, (lx, ly, px, py) => {
        const d = Math.hypot(lx - cx, ly - cy);
        if (d < 16) return 0;
        const nx = (lx - cx) / d, ny = (ly - cy) / d, s = (d - 19.5) / 3.6;
        const v = lit(nx * s, ny * s, Math.sqrt(Math.max(0, 1 - s * s)));
        const a = Math.atan2(ly - cy, lx - cx);
        const grip = Math.abs(Math.cos(a)) > 0.86 ? (((a * 26) % 1 + 1) % 1 < 0.35 ? -0.12 : 0.05) : 0;
        return tone(BLK, v * 0.55 + 0.1 + leather(lx, ly) + grip, px, py);
      });
      for (let i = 0; i < 40; i++) {
        const t = i * TAU / 40;
        seg(cx + Math.cos(t - 0.035) * 17.6, cy + Math.sin(t - 0.035) * 17.6, cx + Math.cos(t + 0.035) * 17.2, cy + Math.sin(t + 0.035) * 17.2, 0.34, 0.34, "#e83c44");
      }
      seg(cx, cy - 22.2, cx, cy - 17, 2.6, 2.6, RED);
    });
    layer(() => {
      seg(cx - 17, cy - 1, cx - 6, cy + 1, 3, 3.6, GRAY, steel);
      seg(cx + 17, cy - 1, cx + 6, cy + 1, 3, 3.6, GRAY, steel);
      seg(cx, cy + 17, cx, cy + 6, 3, 3.6, GRAY, steel);
      for (let i = 0; i < 3; i++) dot(cx, cy + 9.4 + i * 2.6, "#30343f", 0.8);
    });
    layer(() => {
      ell(cx, cy, 9, 8, BLK, leather);
      for (const [x, y] of [[-6, -3.4], [6, -3.4], [-4.6, 4.8], [4.6, 4.8]]) { dot(cx + x, cy + y, "#949cb0", 0.65); dot(cx + x, cy + y, "#30343f", 0.28); }
    });
    layer(() => {
      ell(cx, cy, 4.2, 3.7, GRAY);
      ell(cx, cy, 3.2, 2.7, RED);
      dot(cx - 1.2, cy - 1, "#ffffff", 0.55);
    });
    for (const [x, c] of [[-12, R(["#104c8c", "#48a0e8", "#c0e4ff"])], [12, R(["#8a5200", "#f4b41e", "#fff4ac"])]]) {
      layer(() => { ell(cx + x, cy + 1, 1.9, 1.9, c); dot(cx + x - 0.5, cy + 0.5, "#ffffff", 0.4); });
    }
  });
  function scene(f, ph) {
    const a = Math.sin(ph) * 0.95;
    stamp(desk);
    // ペダル
    for (let i = 0; i < 3; i++) {
      const press = Math.sin(ph * 2 + i * 2) > 0.6 ? 1 : 0;
      stamp(pedal, i * 11, press);
    }
    // 変速棒
    const gx = 57 + Math.sin(ph * 2) * 2;
    stamp(shifterBase);
    layer(() => {
      seg(56, 49, gx, 34, 1.8, 1.8, GRAY);
      for (let i = 0; i < 4; i++) ell(lerp(56, gx, i * 0.1), 48.4 - i * 1.5, 3.8 - i * 0.6, 1.6, BLK);
    });
    layer(() => ell(gx, 32, 4.6, 4.6, RED));
    dot(gx - 1.8, 30.2, "#ffffff", 0.85); dot(gx - 2.6, 31.8, "#ffd0c8", 0.45);
    const cx = 28, cy = 27;
    spin(WHEEL, a, cx, cy);
    const k = Math.floor(f / 4) % 4;
    const lamps = ["#2cf064", "#ffe058", "#ff8c1c", "#ff2c3c"], glow = ["#b0ffc8", "#fff8c0", "#ffd098", "#ffa8b0"];
    for (let i = 0; i < 4; i++) {
      const x = 14.5 + i * 8, on = i <= k;
      dot(x, 53.6, "#06040a", 1.45);
      dot(x, 53.6, on ? lamps[i] : "#383244", 1.05);
      dot(x - 0.3, 53.3, on ? glow[i] : "#565064", 0.42);
      if (i === k) for (let j = 0; j < 8; j++) glint(x + Math.cos(j * TAU / 8) * 2.1, 53.6 + Math.sin(j * TAU / 8) * 1.9, lamps[i], 2);
    }
    if (Math.abs(a) > 0.7) {
      const s = a > 0 ? 1 : -1;
      for (let i = -4; i < 4; i++) line(cx + s * (25.6 - i * i * 0.14), cy - 8 + i * 1.8, cx + s * (25.6 - (i + 1) * (i + 1) * 0.14), cy - 8 + (i + 1) * 1.8, Math.abs(i) < 2 ? "#48a0e8" : "#98dcff", 2);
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
return racing_wheel_controller_hi;
}
]);
