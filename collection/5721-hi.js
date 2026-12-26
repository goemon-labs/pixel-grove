window.pixelBatch("5721-hi",[
function(){
const beach_shower_hi = (() => {
  // 浜辺の屋外シャワー　12fps・48コマ
  const S = 164, Z = S / 74, N = 48, TAU = Math.PI * 2, LO = 2, HI = S - 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const zbuf = new Float32Array(S * S), zgen = new Int32Array(S * S);
  const pool = [], post = [], cache = {}, colors = {}, texes = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.95);
  let g = main, bb = [S, S, -1, -1], depth = 0, gen = 0;

  function col(h) {
    let c = colors[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの揺らぎ）
  const TEX = {
    grain: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.12, y * 0.12) - 0.5) * 0.06,
    wood: (x, y) => Math.sin(y * 1.25 + vn(x * 0.05, y * 0.11) * 9) * 0.07 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.14,
    woodv: (x, y) => Math.sin(x * 1.25 + vn(x * 0.11, y * 0.05) * 9) * 0.07 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.14,
    metal: (x, y) => Math.sin((x + y * 0.55) * 0.3 + vn(x * 0.08, y * 0.08) * 3) * 0.055 + (h2(x, y) - 0.5) * 0.035,
    cloth: (x, y) => ((x + y) & 1 ? 0.035 : -0.035) + ((x % 3 === 0) ? -0.025 : 0) + (vn(x * 0.16, y * 0.16) - 0.5) * 0.09,
    knit: (x, y) => ((y % 3 === 0) ? -0.06 : 0.02) + (h2(x >> 1, y) - 0.5) * 0.17 + (((x + (y % 3)) & 3) === 0 ? -0.05 : 0),
    stone: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.24 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.14 + (h2(x, y) > 0.95 ? -0.14 : 0),
    leather: (x, y) => (vn(x * 0.55, y * 0.55) - 0.5) * 0.1 + (vn(x * 0.1, y * 0.1) - 0.5) * 0.09
  };
  function tex(name) {
    let t = texes[name];
    if (!t) {
      t = texes[name] = new Float32Array(S * S);
      const fn = TEX[name];
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) t[y * S + x] = fn(x, y);
    }
    return t;
  }
  // 暗→明の色の並びから32段の階調を作る
  function mat(list, texName, gloss) {
    const src = list.split(" ").map(col), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = i / 31 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((a >>> s) & 255) * (1 - t) + ((b >>> s) & 255) * t) << s;
      r[i] = c >>> 0;
    }
    return { r, t: texName ? tex(texName) : null, g: gloss || 0 };
  }
  function mc(m, v, x, y) {
    const i = y * S + x;
    const k = Math.floor((v + (m.t ? m.t[i] : 0)) * 31 + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
  }
  const U = v => (v + 3.5) * Z;
  function grow(x0, y0, x1, y1) {
    if (x0 < bb[0]) bb[0] = x0; if (y0 < bb[1]) bb[1] = y0;
    if (x1 > bb[2]) bb[2] = x1; if (y1 > bb[3]) bb[3] = y1;
  }
  function span(a, b, c, d) {
    const x0 = Math.max(LO, Math.floor(a)), y0 = Math.max(LO, Math.floor(b));
    const x1 = Math.min(HI, Math.ceil(c)), y1 = Math.min(HI, Math.ceil(d));
    grow(x0, y0, x1, y1);
    return [x0, y0, x1, y1];
  }
  // 設計座標で範囲を指定し、画素ごとに色を返す
  function raster(x0, y0, x1, y1, fn) {
    const b = span((x0 + 3) * Z, (y0 + 3) * Z, (x1 + 4) * Z, (y1 + 4) * Z);
    for (let y = b[1]; y <= b[3]; y++) {
      const v = (y + 0.5) / Z - 3.5;
      for (let x = b[0]; x <= b[2]; x++) {
        const c = fn((x + 0.5) / Z - 3.5, v, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    const px = U(cx), py = U(cy), a = (rx + 0.3) * Z, b = (ry + 0.3) * Z;
    const flat = typeof m === "string" ? col(m) : 0, s = span(px - a, py - b, px + a, py + b);
    for (let y = s[1]; y <= s[3]; y++) {
      const ny = (y + 0.5 - py) / b;
      for (let x = s[0]; x <= s[2]; x++) {
        const nx = (x + 0.5 - px) / a, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (flat) { g[y * S + x] = flat; continue; }
        const lam = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d);
        let v = 0.2 + 0.7 * (lam > 0 ? lam : 0) + (bias || 0);
        if (lam > 0.88) v += (lam - 0.88) * (1.2 + m.g * 4);
        if (d > 0.68 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.13;
        g[y * S + x] = mc(m, v, x, y);
      }
    }
  }
  // 太さが変わる立体的な管
  function tube(p, r0, r1, m, bias) {
    const flat = typeof m === "string" ? col(m) : 0, n = p.length - 1;
    gen++;
    for (let i = 0; i < n; i++) {
      const ax = U(p[i][0]), ay = U(p[i][1]), dx = U(p[i + 1][0]) - ax, dy = U(p[i + 1][1]) - ay;
      const ra = (r0 + (r1 - r0) * i / n + 0.3) * Z, rb = (r0 + (r1 - r0) * (i + 1) / n + 0.3) * Z;
      const R = Math.max(ra, rb), L2 = dx * dx + dy * dy || 1;
      const s = span(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R);
      for (let y = s[1]; y <= s[3]; y++) {
        for (let x = s[0]; x <= s[2]; x++) {
          let t = ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ox = x + 0.5 - ax - dx * t, oy = y + 0.5 - ay - dy * t, r = ra + (rb - ra) * t;
          const d = (ox * ox + oy * oy) / (r * r), k = y * S + x;
          if (d > 1 || (zgen[k] === gen && zbuf[k] <= d)) continue;
          zgen[k] = gen; zbuf[k] = d;
          if (flat) { g[k] = flat; continue; }
          const lam = -0.5 * ox / r - 0.6 * oy / r + 0.62 * Math.sqrt(1 - d);
          let v = 0.2 + 0.7 * (lam > 0 ? lam : 0) + (bias || 0);
          if (lam > 0.88) v += (lam - 0.88) * (1 + m.g * 4);
          g[k] = mc(m, v, x, y);
        }
      }
    }
  }
  // 面取りつきの多角形  o: b=明るさ補正 bv=面取り幅 gr=陰影の傾き
  function poly(p, m, o) {
    const q = p.map(v => [U(v[0]), U(v[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    const flat = typeof m === "string" ? col(m) : 0, s = span(a, b, c, d);
    const bias = o && o.b || 0, bw = (o && o.bv !== undefined ? o.bv : 1.3) * Z, gr = o && o.gr !== undefined ? o.gr : 0.3;
    for (let y = s[1]; y <= s[3]; y++) {
      const ly = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(s[0], Math.ceil(xs[k] - 0.5)), to = Math.min(s[2], Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) {
          if (flat) { g[y * S + x] = flat; continue; }
          const lx = x + 0.5;
          let v = 0.6 + bias - gr * ((lx - a) / (c - a || 1) + (ly - b) / (d - b || 1) - 1) * 0.6;
          if (bw > 0) {
            let best = bw * bw, ox = 0, oy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const ex = q[i][0] - q[j][0], ey = q[i][1] - q[j][1];
              let t = ((lx - q[j][0]) * ex + (ly - q[j][1]) * ey) / (ex * ex + ey * ey || 1);
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const wx = q[j][0] + ex * t - lx, wy = q[j][1] + ey * t - ly, dd = wx * wx + wy * wy;
              if (dd < best) { best = dd; ox = wx; oy = wy; }
            }
            if (best < bw * bw) {
              const len = Math.sqrt(best) || 1;
              v += (-0.5 * ox - 0.65 * oy) / len * 0.34 * (1 - len / bw * 0.6);
            }
          }
          g[y * S + x] = mc(m, v, x, y);
        }
      }
    }
  }
  // 角を丸めた面取りの箱  o: r=角丸 b=明るさ補正 bv=面取り幅
  function box(x, y, w, h, m, o) {
    const x0 = (x + 3) * Z, y0 = (y + 3) * Z, x1 = (x + w + 3) * Z, y1 = (y + h + 3) * Z;
    const flat = typeof m === "string" ? col(m) : 0, s = span(x0, y0, x1, y1);
    const hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, cx = x0 + hw, cy = y0 + hh;
    const r = Math.min(hw, hh, (o && o.r !== undefined ? o.r : 0.9) * Z);
    const bias = o && o.b || 0, bw = (o && o.bv !== undefined ? o.bv : 1.5) * Z;
    for (let py = s[1]; py <= s[3]; py++) {
      const dy = py + 0.5 - cy;
      for (let px = s[0]; px <= s[2]; px++) {
        const dx = px + 0.5 - cx, qx = Math.abs(dx) - (hw - r), qy = Math.abs(dy) - (hh - r);
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, ol = Math.sqrt(ax * ax + ay * ay);
        const sd = ol + Math.min(Math.max(qx, qy), 0) - r;
        if (sd > 0) continue;
        if (flat) { g[py * S + px] = flat; continue; }
        let v = 0.6 + bias - (dx / hw + dy / hh) * 0.07;
        if (-sd < bw) {
          let nx = 0, ny = 0;
          if (ax && ay) { nx = ax / ol * Math.sign(dx); ny = ay / ol * Math.sign(dy); }
          else if (qx > qy) nx = Math.sign(dx);
          else ny = Math.sign(dy);
          v += (-0.5 * nx - 0.65 * ny) * 0.36 * (1 + sd / bw * 0.6);
        }
        g[py * S + px] = mc(m, v, px, py);
      }
    }
  }
  // 円柱（縦 / 横）
  function cyl(x, y, w, h, m, bias, flatAxis) {
    const x0 = (x + 3) * Z, y0 = (y + 3) * Z, x1 = (x + w + 3) * Z, y1 = (y + h + 3) * Z;
    const b = span(x0, y0, x1 - 1, y1 - 1);
    for (let py = b[1]; py <= b[3]; py++) {
      for (let px = b[0]; px <= b[2]; px++) {
        let u = flatAxis ? (py + 0.5 - y0) / (y1 - y0) * 2 - 1 : (px + 0.5 - x0) / (x1 - x0) * 2 - 1;
        u = u < -1 ? -1 : u > 1 ? 1 : u;
        const lam = -0.6 * u + 0.72 * Math.sqrt(1 - u * u);
        let v = 0.2 + 0.68 * (lam > 0 ? lam : 0) + (bias || 0);
        if (lam > 0.9) v += (lam - 0.9) * (1 + m.g * 4);
        if (u > 0.78) v += 0.1;
        g[py * S + px] = mc(m, v, px, py);
      }
    }
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round((x + 3) * Z), y0 = Math.round((y + 3) * Z);
    const x1 = Math.max(x0, Math.round((x + w + 3) * Z) - 1), y1 = Math.max(y0, Math.round((y + h + 3) * Z) - 1);
    const b = span(x0, y0, x1, y1), k = col(c);
    for (let py = b[1]; py <= b[3]; py++) for (let px = b[0]; px <= b[2]; px++) g[py * S + px] = k;
  }
  // 太さ w の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = U(x0), ay = U(y0), dx = U(x1) - ax, dy = U(y1) - ay, r = Math.max(0.55, (w || 0.8) * Z / 2);
    const L2 = dx * dx + dy * dy || 1, k = col(c);
    const b = span(Math.min(ax, ax + dx) - r, Math.min(ay, ay + dy) - r, Math.max(ax, ax + dx) + r, Math.max(ay, ay + dy) + r);
    for (let py = b[1]; py <= b[3]; py++) {
      for (let px = b[0]; px <= b[2]; px++) {
        let t = ((px + 0.5 - ax) * dx + (py + 0.5 - ay) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = px + 0.5 - ax - dx * t, oy = py + 0.5 - ay - dy * t;
        if (ox * ox + oy * oy <= r * r) g[py * S + px] = k;
      }
    }
  }
  function path(p, c, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function ink(c) {
    return (0xff000000 | (((((c >>> 16) & 255) * 0.34 + 24) | 0) << 16) | (((((c >>> 8) & 255) * 0.24 + 8) | 0) << 8) | (((c & 255) * 0.32 + 15) | 0)) >>> 0;
  }
  function begin() {
    const L = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    const save = [g, bb, L];
    g = L; bb = [S, S, -1, -1];
    return save;
  }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    const save = begin();
    fn();
    const L = save[2], b = bb;
    g = save[0]; bb = save[1]; depth--;
    if (b[2] < 0) return;
    for (let y = b[1] - 1; y <= b[3] + 1; y++) {
      for (let x = b[0] - 1; x <= b[2] + 1; x++) {
        const i = y * S + x;
        if (L[i]) g[i] = L[i];
        else if (g[i] && (L[i - 1] || L[i + 1] || L[i - S] || L[i + S])) g[i] = ink(g[i]);
      }
    }
    for (let y = b[1]; y <= b[3]; y++) L.fill(0, y * S + b[0], y * S + b[2] + 1);
    grow(b[0], b[1], b[2], b[3]);
  }
  // 一度だけ描いて使い回す部品（dx, dy は設計座標のずれ）
  function keep(key, fn, dx, dy) {
    let s = cache[key];
    if (!s) {
      const save = begin();
      fn();
      const L = save[2], at = [], cs = [], ring = [];
      g = save[0]; bb = save[1]; depth--;
      for (let i = S; i < S * S - S; i++) {
        if (L[i]) { at.push(i); cs.push(L[i]); }
        else if (L[i - 1] || L[i + 1] || L[i - S] || L[i + S]) ring.push(i);
      }
      L.fill(0);
      s = cache[key] = { at, cs, ring };
    }
    const off = Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z);
    for (const i of s.ring) { const j = i + off; if (g[j]) g[j] = ink(g[j]); }
    for (let k = 0; k < s.at.length; k++) {
      const j = s.at[k] + off;
      if (j >= 0 && j < S * S) g[j] = s.cs[k];
    }
    grow(LO, LO, HI, HI);
  }
  // ここから下は輪郭を付けない光・湯気・しぶき
  function beam(x0, y0, x1, y1, c, w) { post.push(() => line(x0, y0, x1, y1, c, w || 0.6)); }
  function dot(x, y, r, c) { post.push(() => ell(x, y, Math.max(0, r - 0.3), Math.max(0, r - 0.3), c)); }
  function pset(x, y, c) { if (x >= LO && y >= LO && x <= HI && y <= HI) g[y * S + x] = c; }
  function star(x, y, r, c, core) {
    post.push(() => {
      const cx = Math.round(U(x) - 0.5), cy = Math.round(U(y) - 0.5), n = Math.round(r * Z * 1.35) + 1;
      const a = col(c), w = col(core || "#ffffff");
      for (let k = -n; k <= n; k++) {
        const q = Math.abs(k) <= n * 0.45 ? w : a;
        pset(cx + k, cy, q); pset(cx, cy + k, q);
        if (Math.abs(k) <= n * 0.3) { pset(cx + k, cy + 1, a); pset(cx + 1, cy + k, a); pset(cx + k, cy - 1, a); pset(cx - 1, cy + k, a); }
      }
      for (let k = 1; k <= n * 0.45; k++) { pset(cx + k, cy + k, a); pset(cx - k, cy + k, a); pset(cx + k, cy - k, a); pset(cx - k, cy - k, a); }
      pset(cx, cy, w); pset(cx + 1, cy, w); pset(cx - 1, cy, w); pset(cx, cy + 1, w); pset(cx, cy - 1, w);
    });
  }
  function arc(cx, cy, r, a0, a1, c, w) {
    post.push(() => {
      const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 2.5));
      let px = cx + r * Math.cos(a0), py = cy + r * Math.sin(a0);
      for (let i = 1; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, qx = cx + r * Math.cos(a), qy = cy + r * Math.sin(a);
        line(px, py, qx, qy, c, w || 0.65);
        px = qx; py = qy;
      }
    });
  }
  // 湯気のかたまり（ふちは市松で抜く）
  function puff(x, y, r, lo, hi) {
    post.push(() => {
      const px = U(x), py = U(y), a = r * Z, c0 = col(lo), c1 = col(hi);
      for (let j = Math.floor(py - a); j <= py + a; j++) {
        for (let i = Math.floor(px - a); i <= px + a; i++) {
          const nx = (i + 0.5 - px) / a, ny = (j + 0.5 - py) / a, d = nx * nx + ny * ny;
          if (d > 1 || (d > 0.45 && ((i + j) & 1))) continue;
          pset(i, j, nx + ny < 0.1 ? c1 : c0);
        }
      }
    });
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? ink(ink(n)) : 0;
      }
    }
    g = out;
    for (const fn of post) fn();
    g = main;
    ctx.putImageData(img, 0, 0);
  }
  const K = "#251728";
  const GOLD = mat("#5e3608 #8a5412 #cf8d1e #ffcb3d #fff09a #fffbe0", "metal", 0.5);
  const WOOD = mat("#33140f #5a2a1c #8a4626 #bd6c34 #e79c55 #ffc880", "wood");
  const STEEL = mat("#2a2c42 #454a66 #737b9c #aab3cf #e6ecfb #ffffff", "metal", 0.6);
  const RED = mat("#4a0a1c #7a1228 #bd2233 #ea4138 #ff7d62 #ffb49a", "grain", 0.3);
  const WHITE = mat("#7a769c #a9a6c4 #d5d3e6 #f4f1f8 #ffffff", "grain");
  const DARK = mat("#14141f #262a3c #3e445c #636b87 #98a1bd #c6cee4", "metal", 0.4);

  const BLUE = mat("#0a2450 #14407c #1f68b4 #3a98e0 #8ed0ff #d8f0ff", "grain", 0.8);
  const SAND = mat("#96682a #b8833c #dcab58 #f4d080 #ffe9ac #fff6d0", "stone");
  const STARF = mat("#8a2c10 #c04a1c #ee6a2c #ff8a4a #ffb880", "stone");

  function scene(f, ph) {
    const cols = ["#ff5a5a", "#ffa52a", "#ffe34a", "#52c860", "#3a9af0", "#8a66d8"];
    for (let i = 0; i < 6; i++) arc(33, 45, 29 - i, Math.PI * 1.03, Math.PI * (1.36 + 0.03 * Math.sin(ph)), cols[i], 1.15);
    keep("sand", () => {
      part(() => ell(34, 59, 30.2, 5.2, SAND, 0.04));
    });
    for (let i = 0; i < 34; i++) {
      const x = 7 + (i * 13 + f * 0.5) % 55, y = 57 + (i * 5) % 6;
      line(x, y, x + 0.7, y, i % 3 ? "#b8833c" : "#fff6d0", 0.5);
    }
    keep("shower", () => {
      part(() => {
        for (let i = 0; i < 6; i++) box(11 + i * 8, 52, 6.2, 6.2, WOOD, { r: 0.8 });
      });
      for (let i = 0; i < 6; i++) {
        line(12.4 + i * 8, 53.6, 15.6 + i * 8, 53.6, "#8a4626", 0.4);
        ell(13 + i * 8, 56.4, 0.45, 0.45, "#454a66"); ell(15.4 + i * 8, 56.4, 0.45, 0.45, "#454a66");
      }
      line(13, 58.6, 56, 58.6, "#5a2a1c", 0.8);
      part(() => {
        cyl(44, 14, 6.2, 40, BLUE);
        tube([[46.6, 15], [46, 11], [44, 8.8], [40.6, 7.8], [37, 8], [33, 12]], 2.6, 2.6, BLUE);
        box(42, 52, 10.2, 4.2, STEEL, { r: 1 });
        cyl(43.6, 23, 7, 1.8, STEEL); cyl(43.6, 44, 7, 1.8, STEEL);
      });
      part(() => {
        ell(47, 33, 4.1, 4.1, STEEL);
        ell(47, 33, 2.6, 2.6, STEEL, -0.14);
        box(47.6, 31.8, 6.8, 2.4, RED, { r: 1 });
        ell(47, 33, 1, 1, RED);
      });
      part(() => {
        poly([[29, 11], [37, 11], [42.4, 18], [23.6, 18]], BLUE, { bv: 1.6, gr: 0.9 });
        ell(33, 18, 9.6, 2.6, STEEL);
        for (let x = 27; x <= 39; x += 2.4) ell(x, 18.6, 0.5, 0.5, "#262a3c");
      });
    });
    for (let i = 0; i < 9; i++) {
      const x0 = 25 + i * 2.02, spread = (i - 4) * 1.2;
      for (let k = 0; k < 4; k++) {
        const t = ((f % 12) / 12 + k / 4 + i * 0.37) % 1;
        const x = x0 + spread * t, y = 21 + 31 * t * (0.6 + 0.4 * t);
        const x1 = x + spread * 0.05;
        beam(x, y - 1.2, x1, y + 2, "#4ab4f0", 0.75);
        beam(x, y - 1.8, x, y - 0.6, "#a8e4ff", 0.45);
        dot(x1, y + 2.1, 0.5, "#2a7ad0");
      }
    }
    for (let i = 0; i < 12; i++) {
      const t = ((f + i * 5) % 12) / 12;
      const d = i % 2 ? 1 : -1;
      const x = 33 + d * (3 + (i % 5) * 2 + t * 9), y = 52 - Math.sin(t * Math.PI) * (4 + i % 4);
      dot(x, y, t < 0.6 ? 0.75 : 0.45, "#4ab4f0");
      dot(x - 0.3, y - 0.3, 0.3, "#a8e4ff");
    }
    for (let x = 22; x <= 44; x += 1.4) {
      const u = Math.round(x * 1.7);
      if ((u + f) % 5 < 3) beam(x, 51.4 + ((u + (f >> 1)) % 2) * 0.6, x + 1.4, 51.4 + ((u + (f >> 1)) % 2) * 0.6, u % 3 ? "#a8e4ff" : "#4ab4f0", 0.7);
    }
    part(() => {
      const p = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? 2.2 : 5.2;
        p.push([11 + r * Math.cos(a), 48 + r * Math.sin(a)]);
      }
      poly(p, STARF, { bv: 1.4, gr: 0.5 });
      for (let i = 0; i < 10; i += 2) for (let k = 1; k <= 2; k++) ell(11 + k * 1.4 * Math.cos(-Math.PI / 2 + i * TAU / 10), 48 + k * 1.4 * Math.sin(-Math.PI / 2 + i * TAU / 10), 0.3, 0.3, "#ffd0a0");
      ell(11, 48, 0.5, 0.5, "#ffd0a0");
    });
    if (f % 24 < 8) star(14, 24, 2.2, "#ffb200", "#fff7c0");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill(0);
    post.length = 0;
    g = main;
    bb = [S, S, -1, -1];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return beach_shower_hi;
},
function(){
const bake_zori_hi = (() => {
  // 化け草履　12fps・48コマ
  const S = 164, Z = S / 74, N = 48, TAU = Math.PI * 2, LO = 2, HI = S - 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const zbuf = new Float32Array(S * S), zgen = new Int32Array(S * S);
  const pool = [], post = [], cache = {}, colors = {}, texes = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.95);
  let g = main, bb = [S, S, -1, -1], depth = 0, gen = 0;

  function col(h) {
    let c = colors[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの揺らぎ）
  const TEX = {
    grain: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.12, y * 0.12) - 0.5) * 0.06,
    wood: (x, y) => Math.sin(y * 1.25 + vn(x * 0.05, y * 0.11) * 9) * 0.07 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.14,
    woodv: (x, y) => Math.sin(x * 1.25 + vn(x * 0.11, y * 0.05) * 9) * 0.07 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.14,
    metal: (x, y) => Math.sin((x + y * 0.55) * 0.3 + vn(x * 0.08, y * 0.08) * 3) * 0.055 + (h2(x, y) - 0.5) * 0.035,
    cloth: (x, y) => ((x + y) & 1 ? 0.035 : -0.035) + ((x % 3 === 0) ? -0.025 : 0) + (vn(x * 0.16, y * 0.16) - 0.5) * 0.09,
    knit: (x, y) => ((y % 3 === 0) ? -0.06 : 0.02) + (h2(x >> 1, y) - 0.5) * 0.17 + (((x + (y % 3)) & 3) === 0 ? -0.05 : 0),
    stone: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.24 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.14 + (h2(x, y) > 0.95 ? -0.14 : 0),
    leather: (x, y) => (vn(x * 0.55, y * 0.55) - 0.5) * 0.1 + (vn(x * 0.1, y * 0.1) - 0.5) * 0.09
  };
  function tex(name) {
    let t = texes[name];
    if (!t) {
      t = texes[name] = new Float32Array(S * S);
      const fn = TEX[name];
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) t[y * S + x] = fn(x, y);
    }
    return t;
  }
  // 暗→明の色の並びから32段の階調を作る
  function mat(list, texName, gloss) {
    const src = list.split(" ").map(col), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = i / 31 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((a >>> s) & 255) * (1 - t) + ((b >>> s) & 255) * t) << s;
      r[i] = c >>> 0;
    }
    return { r, t: texName ? tex(texName) : null, g: gloss || 0 };
  }
  function mc(m, v, x, y) {
    const i = y * S + x;
    const k = Math.floor((v + (m.t ? m.t[i] : 0)) * 31 + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
  }
  const U = v => (v + 3.5) * Z;
  function grow(x0, y0, x1, y1) {
    if (x0 < bb[0]) bb[0] = x0; if (y0 < bb[1]) bb[1] = y0;
    if (x1 > bb[2]) bb[2] = x1; if (y1 > bb[3]) bb[3] = y1;
  }
  function span(a, b, c, d) {
    const x0 = Math.max(LO, Math.floor(a)), y0 = Math.max(LO, Math.floor(b));
    const x1 = Math.min(HI, Math.ceil(c)), y1 = Math.min(HI, Math.ceil(d));
    grow(x0, y0, x1, y1);
    return [x0, y0, x1, y1];
  }
  // 設計座標で範囲を指定し、画素ごとに色を返す
  function raster(x0, y0, x1, y1, fn) {
    const b = span((x0 + 3) * Z, (y0 + 3) * Z, (x1 + 4) * Z, (y1 + 4) * Z);
    for (let y = b[1]; y <= b[3]; y++) {
      const v = (y + 0.5) / Z - 3.5;
      for (let x = b[0]; x <= b[2]; x++) {
        const c = fn((x + 0.5) / Z - 3.5, v, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    const px = U(cx), py = U(cy), a = (rx + 0.3) * Z, b = (ry + 0.3) * Z;
    const flat = typeof m === "string" ? col(m) : 0, s = span(px - a, py - b, px + a, py + b);
    for (let y = s[1]; y <= s[3]; y++) {
      const ny = (y + 0.5 - py) / b;
      for (let x = s[0]; x <= s[2]; x++) {
        const nx = (x + 0.5 - px) / a, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (flat) { g[y * S + x] = flat; continue; }
        const lam = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d);
        let v = 0.2 + 0.7 * (lam > 0 ? lam : 0) + (bias || 0);
        if (lam > 0.88) v += (lam - 0.88) * (1.2 + m.g * 4);
        if (d > 0.68 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.13;
        g[y * S + x] = mc(m, v, x, y);
      }
    }
  }
  // 太さが変わる立体的な管
  function tube(p, r0, r1, m, bias) {
    const flat = typeof m === "string" ? col(m) : 0, n = p.length - 1;
    gen++;
    for (let i = 0; i < n; i++) {
      const ax = U(p[i][0]), ay = U(p[i][1]), dx = U(p[i + 1][0]) - ax, dy = U(p[i + 1][1]) - ay;
      const ra = (r0 + (r1 - r0) * i / n + 0.3) * Z, rb = (r0 + (r1 - r0) * (i + 1) / n + 0.3) * Z;
      const R = Math.max(ra, rb), L2 = dx * dx + dy * dy || 1;
      const s = span(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R);
      for (let y = s[1]; y <= s[3]; y++) {
        for (let x = s[0]; x <= s[2]; x++) {
          let t = ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ox = x + 0.5 - ax - dx * t, oy = y + 0.5 - ay - dy * t, r = ra + (rb - ra) * t;
          const d = (ox * ox + oy * oy) / (r * r), k = y * S + x;
          if (d > 1 || (zgen[k] === gen && zbuf[k] <= d)) continue;
          zgen[k] = gen; zbuf[k] = d;
          if (flat) { g[k] = flat; continue; }
          const lam = -0.5 * ox / r - 0.6 * oy / r + 0.62 * Math.sqrt(1 - d);
          let v = 0.2 + 0.7 * (lam > 0 ? lam : 0) + (bias || 0);
          if (lam > 0.88) v += (lam - 0.88) * (1 + m.g * 4);
          g[k] = mc(m, v, x, y);
        }
      }
    }
  }
  // 面取りつきの多角形  o: b=明るさ補正 bv=面取り幅 gr=陰影の傾き
  function poly(p, m, o) {
    const q = p.map(v => [U(v[0]), U(v[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    const flat = typeof m === "string" ? col(m) : 0, s = span(a, b, c, d);
    const bias = o && o.b || 0, bw = (o && o.bv !== undefined ? o.bv : 1.3) * Z, gr = o && o.gr !== undefined ? o.gr : 0.3;
    for (let y = s[1]; y <= s[3]; y++) {
      const ly = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(s[0], Math.ceil(xs[k] - 0.5)), to = Math.min(s[2], Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) {
          if (flat) { g[y * S + x] = flat; continue; }
          const lx = x + 0.5;
          let v = 0.6 + bias - gr * ((lx - a) / (c - a || 1) + (ly - b) / (d - b || 1) - 1) * 0.6;
          if (bw > 0) {
            let best = bw * bw, ox = 0, oy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const ex = q[i][0] - q[j][0], ey = q[i][1] - q[j][1];
              let t = ((lx - q[j][0]) * ex + (ly - q[j][1]) * ey) / (ex * ex + ey * ey || 1);
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const wx = q[j][0] + ex * t - lx, wy = q[j][1] + ey * t - ly, dd = wx * wx + wy * wy;
              if (dd < best) { best = dd; ox = wx; oy = wy; }
            }
            if (best < bw * bw) {
              const len = Math.sqrt(best) || 1;
              v += (-0.5 * ox - 0.65 * oy) / len * 0.34 * (1 - len / bw * 0.6);
            }
          }
          g[y * S + x] = mc(m, v, x, y);
        }
      }
    }
  }
  // 角を丸めた面取りの箱  o: r=角丸 b=明るさ補正 bv=面取り幅
  function box(x, y, w, h, m, o) {
    const x0 = (x + 3) * Z, y0 = (y + 3) * Z, x1 = (x + w + 3) * Z, y1 = (y + h + 3) * Z;
    const flat = typeof m === "string" ? col(m) : 0, s = span(x0, y0, x1, y1);
    const hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, cx = x0 + hw, cy = y0 + hh;
    const r = Math.min(hw, hh, (o && o.r !== undefined ? o.r : 0.9) * Z);
    const bias = o && o.b || 0, bw = (o && o.bv !== undefined ? o.bv : 1.5) * Z;
    for (let py = s[1]; py <= s[3]; py++) {
      const dy = py + 0.5 - cy;
      for (let px = s[0]; px <= s[2]; px++) {
        const dx = px + 0.5 - cx, qx = Math.abs(dx) - (hw - r), qy = Math.abs(dy) - (hh - r);
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, ol = Math.sqrt(ax * ax + ay * ay);
        const sd = ol + Math.min(Math.max(qx, qy), 0) - r;
        if (sd > 0) continue;
        if (flat) { g[py * S + px] = flat; continue; }
        let v = 0.6 + bias - (dx / hw + dy / hh) * 0.07;
        if (-sd < bw) {
          let nx = 0, ny = 0;
          if (ax && ay) { nx = ax / ol * Math.sign(dx); ny = ay / ol * Math.sign(dy); }
          else if (qx > qy) nx = Math.sign(dx);
          else ny = Math.sign(dy);
          v += (-0.5 * nx - 0.65 * ny) * 0.36 * (1 + sd / bw * 0.6);
        }
        g[py * S + px] = mc(m, v, px, py);
      }
    }
  }
  // 円柱（縦 / 横）
  function cyl(x, y, w, h, m, bias, flatAxis) {
    const x0 = (x + 3) * Z, y0 = (y + 3) * Z, x1 = (x + w + 3) * Z, y1 = (y + h + 3) * Z;
    const b = span(x0, y0, x1 - 1, y1 - 1);
    for (let py = b[1]; py <= b[3]; py++) {
      for (let px = b[0]; px <= b[2]; px++) {
        let u = flatAxis ? (py + 0.5 - y0) / (y1 - y0) * 2 - 1 : (px + 0.5 - x0) / (x1 - x0) * 2 - 1;
        u = u < -1 ? -1 : u > 1 ? 1 : u;
        const lam = -0.6 * u + 0.72 * Math.sqrt(1 - u * u);
        let v = 0.2 + 0.68 * (lam > 0 ? lam : 0) + (bias || 0);
        if (lam > 0.9) v += (lam - 0.9) * (1 + m.g * 4);
        if (u > 0.78) v += 0.1;
        g[py * S + px] = mc(m, v, px, py);
      }
    }
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round((x + 3) * Z), y0 = Math.round((y + 3) * Z);
    const x1 = Math.max(x0, Math.round((x + w + 3) * Z) - 1), y1 = Math.max(y0, Math.round((y + h + 3) * Z) - 1);
    const b = span(x0, y0, x1, y1), k = col(c);
    for (let py = b[1]; py <= b[3]; py++) for (let px = b[0]; px <= b[2]; px++) g[py * S + px] = k;
  }
  // 太さ w の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = U(x0), ay = U(y0), dx = U(x1) - ax, dy = U(y1) - ay, r = Math.max(0.55, (w || 0.8) * Z / 2);
    const L2 = dx * dx + dy * dy || 1, k = col(c);
    const b = span(Math.min(ax, ax + dx) - r, Math.min(ay, ay + dy) - r, Math.max(ax, ax + dx) + r, Math.max(ay, ay + dy) + r);
    for (let py = b[1]; py <= b[3]; py++) {
      for (let px = b[0]; px <= b[2]; px++) {
        let t = ((px + 0.5 - ax) * dx + (py + 0.5 - ay) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = px + 0.5 - ax - dx * t, oy = py + 0.5 - ay - dy * t;
        if (ox * ox + oy * oy <= r * r) g[py * S + px] = k;
      }
    }
  }
  function path(p, c, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function ink(c) {
    return (0xff000000 | (((((c >>> 16) & 255) * 0.34 + 24) | 0) << 16) | (((((c >>> 8) & 255) * 0.24 + 8) | 0) << 8) | (((c & 255) * 0.32 + 15) | 0)) >>> 0;
  }
  function begin() {
    const L = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    const save = [g, bb, L];
    g = L; bb = [S, S, -1, -1];
    return save;
  }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    const save = begin();
    fn();
    const L = save[2], b = bb;
    g = save[0]; bb = save[1]; depth--;
    if (b[2] < 0) return;
    for (let y = b[1] - 1; y <= b[3] + 1; y++) {
      for (let x = b[0] - 1; x <= b[2] + 1; x++) {
        const i = y * S + x;
        if (L[i]) g[i] = L[i];
        else if (g[i] && (L[i - 1] || L[i + 1] || L[i - S] || L[i + S])) g[i] = ink(g[i]);
      }
    }
    for (let y = b[1]; y <= b[3]; y++) L.fill(0, y * S + b[0], y * S + b[2] + 1);
    grow(b[0], b[1], b[2], b[3]);
  }
  // 一度だけ描いて使い回す部品（dx, dy は設計座標のずれ）
  function keep(key, fn, dx, dy) {
    let s = cache[key];
    if (!s) {
      const save = begin();
      fn();
      const L = save[2], at = [], cs = [], ring = [];
      g = save[0]; bb = save[1]; depth--;
      for (let i = S; i < S * S - S; i++) {
        if (L[i]) { at.push(i); cs.push(L[i]); }
        else if (L[i - 1] || L[i + 1] || L[i - S] || L[i + S]) ring.push(i);
      }
      L.fill(0);
      s = cache[key] = { at, cs, ring };
    }
    const off = Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z);
    for (const i of s.ring) { const j = i + off; if (g[j]) g[j] = ink(g[j]); }
    for (let k = 0; k < s.at.length; k++) {
      const j = s.at[k] + off;
      if (j >= 0 && j < S * S) g[j] = s.cs[k];
    }
    grow(LO, LO, HI, HI);
  }
  // ここから下は輪郭を付けない光・湯気・しぶき
  function beam(x0, y0, x1, y1, c, w) { post.push(() => line(x0, y0, x1, y1, c, w || 0.6)); }
  function dot(x, y, r, c) { post.push(() => ell(x, y, Math.max(0, r - 0.3), Math.max(0, r - 0.3), c)); }
  function pset(x, y, c) { if (x >= LO && y >= LO && x <= HI && y <= HI) g[y * S + x] = c; }
  function star(x, y, r, c, core) {
    post.push(() => {
      const cx = Math.round(U(x) - 0.5), cy = Math.round(U(y) - 0.5), n = Math.round(r * Z * 1.35) + 1;
      const a = col(c), w = col(core || "#ffffff");
      for (let k = -n; k <= n; k++) {
        const q = Math.abs(k) <= n * 0.45 ? w : a;
        pset(cx + k, cy, q); pset(cx, cy + k, q);
        if (Math.abs(k) <= n * 0.3) { pset(cx + k, cy + 1, a); pset(cx + 1, cy + k, a); pset(cx + k, cy - 1, a); pset(cx - 1, cy + k, a); }
      }
      for (let k = 1; k <= n * 0.45; k++) { pset(cx + k, cy + k, a); pset(cx - k, cy + k, a); pset(cx + k, cy - k, a); pset(cx - k, cy - k, a); }
      pset(cx, cy, w); pset(cx + 1, cy, w); pset(cx - 1, cy, w); pset(cx, cy + 1, w); pset(cx, cy - 1, w);
    });
  }
  function arc(cx, cy, r, a0, a1, c, w) {
    post.push(() => {
      const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 2.5));
      let px = cx + r * Math.cos(a0), py = cy + r * Math.sin(a0);
      for (let i = 1; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, qx = cx + r * Math.cos(a), qy = cy + r * Math.sin(a);
        line(px, py, qx, qy, c, w || 0.65);
        px = qx; py = qy;
      }
    });
  }
  // 湯気のかたまり（ふちは市松で抜く）
  function puff(x, y, r, lo, hi) {
    post.push(() => {
      const px = U(x), py = U(y), a = r * Z, c0 = col(lo), c1 = col(hi);
      for (let j = Math.floor(py - a); j <= py + a; j++) {
        for (let i = Math.floor(px - a); i <= px + a; i++) {
          const nx = (i + 0.5 - px) / a, ny = (j + 0.5 - py) / a, d = nx * nx + ny * ny;
          if (d > 1 || (d > 0.45 && ((i + j) & 1))) continue;
          pset(i, j, nx + ny < 0.1 ? c1 : c0);
        }
      }
    });
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? ink(ink(n)) : 0;
      }
    }
    g = out;
    for (const fn of post) fn();
    g = main;
    ctx.putImageData(img, 0, 0);
  }
  const K = "#251728";
  const GOLD = mat("#5e3608 #8a5412 #cf8d1e #ffcb3d #fff09a #fffbe0", "metal", 0.5);
  const WOOD = mat("#33140f #5a2a1c #8a4626 #bd6c34 #e79c55 #ffc880", "wood");
  const STEEL = mat("#2a2c42 #454a66 #737b9c #aab3cf #e6ecfb #ffffff", "metal", 0.6);
  const RED = mat("#4a0a1c #7a1228 #bd2233 #ea4138 #ff7d62 #ffb49a", "grain", 0.3);
  const WHITE = mat("#7a769c #a9a6c4 #d5d3e6 #f4f1f8 #ffffff", "grain");
  const DARK = mat("#14141f #262a3c #3e445c #636b87 #98a1bd #c6cee4", "metal", 0.4);

  const STRAW = mat("#4a300a #7a5416 #a87c24 #d4a838 #f2d262 #fff0a0", "grain");
  const LIMB = mat("#2a140e #4a2a20 #724430 #9a6446 #c48a66 #e8b890", "leather");
  const EYE = mat("#8a86a8 #c4c2dc #ecebf6 #ffffff", null);
  const IRIS = mat("#5a1406 #8a2410 #c43c18 #ee6420 #ffa23a #ffd070", "grain", 0.6);
  const TONGUE = mat("#701838 #a82850 #d8406a #ff6a8a #ffa8b8 #ffd8e0", "grain", 0.6);

  function scene(f, ph) {
    const h = Math.abs(Math.sin(ph * 2));
    const lift = 8 * h;
    const squash = h < 0.3 ? 1 : 0;
    const lean = 3 * Math.sin(ph);
    const cy = 34 - lift + squash * 2;
    const rx = 15 + squash * 2, ry = 21 - squash * 2;
    ell(34, 62, 16 - lift / 2, 1.8, "#5a5478");
    ell(34, 62, 10 - lift / 2, 1, "#46405e");
    for (const d of [-1, 1]) {
      const hipx = 34 + d * 6 + lean / 2;
      const fx = 34 + d * (10 + (lift > 4 ? 2 : 0)), fy = 60 - lift * (d * Math.sin(ph * 2) > 0 ? 0.8 : 0.35);
      part(() => {
        tube([[hipx, cy + ry - 4], [34 + d * 12, (cy + ry + fy) / 2], [fx, fy]], 1.8, 1.5, LIMB);
        ell(fx + d * 2, fy + 0.5, 4.1, 2.1, LIMB);
        for (let i = 0; i < 3; i++) ell(fx + d * (3 + i * 1.3), fy + 1.2 - i * 0.6, 0.8, 0.8, LIMB, 0.14);
      });
    }
    for (const d of [-1, 1]) {
      const wave = 7 * Math.sin(ph * 4 + (d > 0 ? Math.PI : 0));
      const hx = 34 + d * 27, hy = cy - 2 + wave;
      part(() => {
        tube(curve([34 + d * 12, cy + 4], [34 + d * 21, cy + 10], [hx, hy], 12), 1.8, 1.4, LIMB);
        ell(hx, hy, 2.5, 2.5, LIMB);
        tube([[hx, hy], [hx + d * 3.2, hy - 2.2]], 0.9, 0.5, LIMB);
        tube([[hx, hy], [hx + d, hy - 4.4]], 0.9, 0.5, LIMB);
        tube([[hx, hy], [hx - d * 2.2, hy - 4]], 0.9, 0.5, LIMB);
      });
    }
    const off = y => lean * (cy - y) / ry;
    part(() => {
      raster(34 - rx - 5, cy - ry, 34 + rx + 5, cy + ry, (u, v, x, y) => {
        const q = (v - cy) / ry;
        if (q * q >= 1) return 0;
        const w = (rx + 0.4) * Math.pow(1 - q * q, 0.38);
        const lx = u - 34 - off(v);
        const fray = (h2(Math.floor((v - cy + 40) * 1.6), 3) - 0.5) * 1.1;
        if (Math.abs(lx) > w + fray) return 0;
        // 編み目：横に渡るわら束と縦の芯
        const cord = Math.floor((lx + 40) / 4.4);
        const wv = (v - cy) + Math.abs(((lx + 40) % 8.8) - 4.4) * 0.45 + 60;
        const row = Math.floor(wv / 2.4), t = wv / 2.4 - row;
        let s = 0.62 + Math.sin(t * Math.PI) * 0.2 - (t < 0.18 ? 0.34 : 0);
        s += (h2(row, cord) - 0.5) * 0.22 + (vn(u * 1.6, v * 0.35) - 0.5) * 0.14;
        if (((lx + 40) % 4.4) < 0.55) s -= 0.18;
        const e = Math.abs(lx) / w;
        s -= e * e * 0.3 + (lx / w) * 0.1 + (q > 0.8 ? 0.16 : 0);
        if (e > 0.86) s = (row % 2 ? 0.2 : 0.38) - (lx > 0 ? 0.08 : 0);
        return mc(STRAW, s, x, y);
      });
    });
    for (let i = 0; i < 7; i++) {
      const x = 26 + i * 2.7 + off(cy - ry);
      line(x, cy - ry + 1.6, x + (i - 3) * 1.4, cy - ry - 2 - (i % 3) * 0.7, i % 2 ? "#d4a838" : "#f2d262", 0.55);
    }
    const sx = 34 - rx + off(cy + 8);
    line(sx, cy + 8, sx - 4, cy + 12, "#a87c24", 0.6); line(sx, cy + 10, sx - 3, cy + 15, "#d4a838", 0.45);
    const sw = 2 * Math.sin(ph * 4);
    const top = cy - ry + 4;
    part(() => {
      for (const d of [-1, 1]) {
        const strap = curve([34 + off(top), top], [34 + d * 8, cy - 10], [34 + d * (rx - 2) + sw, cy - 1], 12);
        tube(strap, 2.1, 2.1, RED);
        for (let i = 2; i < 11; i += 2) line(strap[i][0] - 0.8, strap[i][1] - 0.4, strap[i][0] + 0.8, strap[i][1] + 0.4, "#ff7d62", 0.4);
      }
      ell(34 + off(top), top, 3.1, 2.7, RED);
    });
    const ex = 34 + off(cy + 1), ey = cy;
    part(() => ell(ex, ey, 8.2, 7.7, EYE, 0.2));
    if (f % 24 >= 21) {
      part(() => ell(ex, ey, 8, 7.5, STRAW, -0.04));
      path(curve([ex - 7, ey + 0.4], [ex, ey + 3], [ex + 7, ey + 0.4], 10), K, 0.9);
      for (let i = -1; i <= 1; i++) line(ex + i * 3.4, ey + 1.6, ex + i * 4, ey + 3.6, K, 0.5);
    } else {
      const look = 2 * Math.sin(ph);
      ell(ex + look, ey + 1, 4.2, 4.6, IRIS);
      ell(ex + look, ey + 1, 2.1, 2.5, K);
      ell(ex + look - 1.2, ey - 1.2, 1.1, 1.1, "#ffffff");
      ell(ex + look + 1.4, ey + 3, 0.45, 0.45, "#ffffff");
      line(ex - 6.6, ey - 1.6, ex - 4.8, ey - 0.8, "#d8406a", 0.4);
      line(ex + 6.6, ey + 1.4, ex + 5, ey + 1.6, "#d8406a", 0.4);
    }
    const my = cy + 11, mx = 34 + off(my);
    part(() => {
      ell(mx, my, 7.2, 3.1, "#4a0c1c");
      for (const d of [-1, 1]) poly([[mx + d * 5.4, my - 2], [mx + d * 3, my - 2.6], [mx + d * 4.2, my + 0.6]], WHITE, { bv: 0.4, b: 0.2 });
      tube([[mx + 1, my + 1], [mx + 3, my + 6], [mx + 6 + sw, my + 9]], 3, 2.4, TONGUE);
    });
    path([[mx + 1.2, my + 1.6], [mx + 2.6, my + 5], [mx + 4 + sw / 2, my + 7.4]], "#a82850", 0.6);
    if (lift < 3) {
      for (const d of [-1, 1]) {
        beam(34 + d * 20, 61, 34 + d * 25, 59, "#8a7ac8", 0.8);
        beam(34 + d * 18, 57, 34 + d * 21, 53, "#8a7ac8", 0.8);
        dot(34 + d * 27, 62, 0.8, "#b4a8e0");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill(0);
    post.length = 0;
    g = main;
    bb = [S, S, -1, -1];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return bake_zori_hi;
},
function(){
const bookbinder_hi = (() => {
  // 製本職人　12fps・48コマ
  const S = 164, Z = S / 74, N = 48, TAU = Math.PI * 2, LO = 2, HI = S - 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const zbuf = new Float32Array(S * S), zgen = new Int32Array(S * S);
  const pool = [], post = [], cache = {}, colors = {}, texes = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.95);
  let g = main, bb = [S, S, -1, -1], depth = 0, gen = 0;

  function col(h) {
    let c = colors[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの揺らぎ）
  const TEX = {
    grain: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.12, y * 0.12) - 0.5) * 0.06,
    wood: (x, y) => Math.sin(y * 1.25 + vn(x * 0.05, y * 0.11) * 9) * 0.07 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.14,
    woodv: (x, y) => Math.sin(x * 1.25 + vn(x * 0.11, y * 0.05) * 9) * 0.07 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.14,
    metal: (x, y) => Math.sin((x + y * 0.55) * 0.3 + vn(x * 0.08, y * 0.08) * 3) * 0.055 + (h2(x, y) - 0.5) * 0.035,
    cloth: (x, y) => ((x + y) & 1 ? 0.035 : -0.035) + ((x % 3 === 0) ? -0.025 : 0) + (vn(x * 0.16, y * 0.16) - 0.5) * 0.09,
    knit: (x, y) => ((y % 3 === 0) ? -0.06 : 0.02) + (h2(x >> 1, y) - 0.5) * 0.17 + (((x + (y % 3)) & 3) === 0 ? -0.05 : 0),
    stone: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.24 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.14 + (h2(x, y) > 0.95 ? -0.14 : 0),
    leather: (x, y) => (vn(x * 0.55, y * 0.55) - 0.5) * 0.1 + (vn(x * 0.1, y * 0.1) - 0.5) * 0.09
  };
  function tex(name) {
    let t = texes[name];
    if (!t) {
      t = texes[name] = new Float32Array(S * S);
      const fn = TEX[name];
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) t[y * S + x] = fn(x, y);
    }
    return t;
  }
  // 暗→明の色の並びから32段の階調を作る
  function mat(list, texName, gloss) {
    const src = list.split(" ").map(col), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = i / 31 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((a >>> s) & 255) * (1 - t) + ((b >>> s) & 255) * t) << s;
      r[i] = c >>> 0;
    }
    return { r, t: texName ? tex(texName) : null, g: gloss || 0 };
  }
  function mc(m, v, x, y) {
    const i = y * S + x;
    const k = Math.floor((v + (m.t ? m.t[i] : 0)) * 31 + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
  }
  const U = v => (v + 3.5) * Z;
  function grow(x0, y0, x1, y1) {
    if (x0 < bb[0]) bb[0] = x0; if (y0 < bb[1]) bb[1] = y0;
    if (x1 > bb[2]) bb[2] = x1; if (y1 > bb[3]) bb[3] = y1;
  }
  function span(a, b, c, d) {
    const x0 = Math.max(LO, Math.floor(a)), y0 = Math.max(LO, Math.floor(b));
    const x1 = Math.min(HI, Math.ceil(c)), y1 = Math.min(HI, Math.ceil(d));
    grow(x0, y0, x1, y1);
    return [x0, y0, x1, y1];
  }
  // 設計座標で範囲を指定し、画素ごとに色を返す
  function raster(x0, y0, x1, y1, fn) {
    const b = span((x0 + 3) * Z, (y0 + 3) * Z, (x1 + 4) * Z, (y1 + 4) * Z);
    for (let y = b[1]; y <= b[3]; y++) {
      const v = (y + 0.5) / Z - 3.5;
      for (let x = b[0]; x <= b[2]; x++) {
        const c = fn((x + 0.5) / Z - 3.5, v, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    const px = U(cx), py = U(cy), a = (rx + 0.3) * Z, b = (ry + 0.3) * Z;
    const flat = typeof m === "string" ? col(m) : 0, s = span(px - a, py - b, px + a, py + b);
    for (let y = s[1]; y <= s[3]; y++) {
      const ny = (y + 0.5 - py) / b;
      for (let x = s[0]; x <= s[2]; x++) {
        const nx = (x + 0.5 - px) / a, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (flat) { g[y * S + x] = flat; continue; }
        const lam = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d);
        let v = 0.2 + 0.7 * (lam > 0 ? lam : 0) + (bias || 0);
        if (lam > 0.88) v += (lam - 0.88) * (1.2 + m.g * 4);
        if (d > 0.68 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.13;
        g[y * S + x] = mc(m, v, x, y);
      }
    }
  }
  // 太さが変わる立体的な管
  function tube(p, r0, r1, m, bias) {
    const flat = typeof m === "string" ? col(m) : 0, n = p.length - 1;
    gen++;
    for (let i = 0; i < n; i++) {
      const ax = U(p[i][0]), ay = U(p[i][1]), dx = U(p[i + 1][0]) - ax, dy = U(p[i + 1][1]) - ay;
      const ra = (r0 + (r1 - r0) * i / n + 0.3) * Z, rb = (r0 + (r1 - r0) * (i + 1) / n + 0.3) * Z;
      const R = Math.max(ra, rb), L2 = dx * dx + dy * dy || 1;
      const s = span(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R);
      for (let y = s[1]; y <= s[3]; y++) {
        for (let x = s[0]; x <= s[2]; x++) {
          let t = ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ox = x + 0.5 - ax - dx * t, oy = y + 0.5 - ay - dy * t, r = ra + (rb - ra) * t;
          const d = (ox * ox + oy * oy) / (r * r), k = y * S + x;
          if (d > 1 || (zgen[k] === gen && zbuf[k] <= d)) continue;
          zgen[k] = gen; zbuf[k] = d;
          if (flat) { g[k] = flat; continue; }
          const lam = -0.5 * ox / r - 0.6 * oy / r + 0.62 * Math.sqrt(1 - d);
          let v = 0.2 + 0.7 * (lam > 0 ? lam : 0) + (bias || 0);
          if (lam > 0.88) v += (lam - 0.88) * (1 + m.g * 4);
          g[k] = mc(m, v, x, y);
        }
      }
    }
  }
  // 面取りつきの多角形  o: b=明るさ補正 bv=面取り幅 gr=陰影の傾き
  function poly(p, m, o) {
    const q = p.map(v => [U(v[0]), U(v[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    const flat = typeof m === "string" ? col(m) : 0, s = span(a, b, c, d);
    const bias = o && o.b || 0, bw = (o && o.bv !== undefined ? o.bv : 1.3) * Z, gr = o && o.gr !== undefined ? o.gr : 0.3;
    for (let y = s[1]; y <= s[3]; y++) {
      const ly = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(s[0], Math.ceil(xs[k] - 0.5)), to = Math.min(s[2], Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) {
          if (flat) { g[y * S + x] = flat; continue; }
          const lx = x + 0.5;
          let v = 0.6 + bias - gr * ((lx - a) / (c - a || 1) + (ly - b) / (d - b || 1) - 1) * 0.6;
          if (bw > 0) {
            let best = bw * bw, ox = 0, oy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const ex = q[i][0] - q[j][0], ey = q[i][1] - q[j][1];
              let t = ((lx - q[j][0]) * ex + (ly - q[j][1]) * ey) / (ex * ex + ey * ey || 1);
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const wx = q[j][0] + ex * t - lx, wy = q[j][1] + ey * t - ly, dd = wx * wx + wy * wy;
              if (dd < best) { best = dd; ox = wx; oy = wy; }
            }
            if (best < bw * bw) {
              const len = Math.sqrt(best) || 1;
              v += (-0.5 * ox - 0.65 * oy) / len * 0.34 * (1 - len / bw * 0.6);
            }
          }
          g[y * S + x] = mc(m, v, x, y);
        }
      }
    }
  }
  // 角を丸めた面取りの箱  o: r=角丸 b=明るさ補正 bv=面取り幅
  function box(x, y, w, h, m, o) {
    const x0 = (x + 3) * Z, y0 = (y + 3) * Z, x1 = (x + w + 3) * Z, y1 = (y + h + 3) * Z;
    const flat = typeof m === "string" ? col(m) : 0, s = span(x0, y0, x1, y1);
    const hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, cx = x0 + hw, cy = y0 + hh;
    const r = Math.min(hw, hh, (o && o.r !== undefined ? o.r : 0.9) * Z);
    const bias = o && o.b || 0, bw = (o && o.bv !== undefined ? o.bv : 1.5) * Z;
    for (let py = s[1]; py <= s[3]; py++) {
      const dy = py + 0.5 - cy;
      for (let px = s[0]; px <= s[2]; px++) {
        const dx = px + 0.5 - cx, qx = Math.abs(dx) - (hw - r), qy = Math.abs(dy) - (hh - r);
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, ol = Math.sqrt(ax * ax + ay * ay);
        const sd = ol + Math.min(Math.max(qx, qy), 0) - r;
        if (sd > 0) continue;
        if (flat) { g[py * S + px] = flat; continue; }
        let v = 0.6 + bias - (dx / hw + dy / hh) * 0.07;
        if (-sd < bw) {
          let nx = 0, ny = 0;
          if (ax && ay) { nx = ax / ol * Math.sign(dx); ny = ay / ol * Math.sign(dy); }
          else if (qx > qy) nx = Math.sign(dx);
          else ny = Math.sign(dy);
          v += (-0.5 * nx - 0.65 * ny) * 0.36 * (1 + sd / bw * 0.6);
        }
        g[py * S + px] = mc(m, v, px, py);
      }
    }
  }
  // 円柱（縦 / 横）
  function cyl(x, y, w, h, m, bias, flatAxis) {
    const x0 = (x + 3) * Z, y0 = (y + 3) * Z, x1 = (x + w + 3) * Z, y1 = (y + h + 3) * Z;
    const b = span(x0, y0, x1 - 1, y1 - 1);
    for (let py = b[1]; py <= b[3]; py++) {
      for (let px = b[0]; px <= b[2]; px++) {
        let u = flatAxis ? (py + 0.5 - y0) / (y1 - y0) * 2 - 1 : (px + 0.5 - x0) / (x1 - x0) * 2 - 1;
        u = u < -1 ? -1 : u > 1 ? 1 : u;
        const lam = -0.6 * u + 0.72 * Math.sqrt(1 - u * u);
        let v = 0.2 + 0.68 * (lam > 0 ? lam : 0) + (bias || 0);
        if (lam > 0.9) v += (lam - 0.9) * (1 + m.g * 4);
        if (u > 0.78) v += 0.1;
        g[py * S + px] = mc(m, v, px, py);
      }
    }
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round((x + 3) * Z), y0 = Math.round((y + 3) * Z);
    const x1 = Math.max(x0, Math.round((x + w + 3) * Z) - 1), y1 = Math.max(y0, Math.round((y + h + 3) * Z) - 1);
    const b = span(x0, y0, x1, y1), k = col(c);
    for (let py = b[1]; py <= b[3]; py++) for (let px = b[0]; px <= b[2]; px++) g[py * S + px] = k;
  }
  // 太さ w の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = U(x0), ay = U(y0), dx = U(x1) - ax, dy = U(y1) - ay, r = Math.max(0.55, (w || 0.8) * Z / 2);
    const L2 = dx * dx + dy * dy || 1, k = col(c);
    const b = span(Math.min(ax, ax + dx) - r, Math.min(ay, ay + dy) - r, Math.max(ax, ax + dx) + r, Math.max(ay, ay + dy) + r);
    for (let py = b[1]; py <= b[3]; py++) {
      for (let px = b[0]; px <= b[2]; px++) {
        let t = ((px + 0.5 - ax) * dx + (py + 0.5 - ay) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = px + 0.5 - ax - dx * t, oy = py + 0.5 - ay - dy * t;
        if (ox * ox + oy * oy <= r * r) g[py * S + px] = k;
      }
    }
  }
  function path(p, c, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function ink(c) {
    return (0xff000000 | (((((c >>> 16) & 255) * 0.34 + 24) | 0) << 16) | (((((c >>> 8) & 255) * 0.24 + 8) | 0) << 8) | (((c & 255) * 0.32 + 15) | 0)) >>> 0;
  }
  function begin() {
    const L = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    const save = [g, bb, L];
    g = L; bb = [S, S, -1, -1];
    return save;
  }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    const save = begin();
    fn();
    const L = save[2], b = bb;
    g = save[0]; bb = save[1]; depth--;
    if (b[2] < 0) return;
    for (let y = b[1] - 1; y <= b[3] + 1; y++) {
      for (let x = b[0] - 1; x <= b[2] + 1; x++) {
        const i = y * S + x;
        if (L[i]) g[i] = L[i];
        else if (g[i] && (L[i - 1] || L[i + 1] || L[i - S] || L[i + S])) g[i] = ink(g[i]);
      }
    }
    for (let y = b[1]; y <= b[3]; y++) L.fill(0, y * S + b[0], y * S + b[2] + 1);
    grow(b[0], b[1], b[2], b[3]);
  }
  // 一度だけ描いて使い回す部品（dx, dy は設計座標のずれ）
  function keep(key, fn, dx, dy) {
    let s = cache[key];
    if (!s) {
      const save = begin();
      fn();
      const L = save[2], at = [], cs = [], ring = [];
      g = save[0]; bb = save[1]; depth--;
      for (let i = S; i < S * S - S; i++) {
        if (L[i]) { at.push(i); cs.push(L[i]); }
        else if (L[i - 1] || L[i + 1] || L[i - S] || L[i + S]) ring.push(i);
      }
      L.fill(0);
      s = cache[key] = { at, cs, ring };
    }
    const off = Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z);
    for (const i of s.ring) { const j = i + off; if (g[j]) g[j] = ink(g[j]); }
    for (let k = 0; k < s.at.length; k++) {
      const j = s.at[k] + off;
      if (j >= 0 && j < S * S) g[j] = s.cs[k];
    }
    grow(LO, LO, HI, HI);
  }
  // ここから下は輪郭を付けない光・湯気・しぶき
  function beam(x0, y0, x1, y1, c, w) { post.push(() => line(x0, y0, x1, y1, c, w || 0.6)); }
  function dot(x, y, r, c) { post.push(() => ell(x, y, Math.max(0, r - 0.3), Math.max(0, r - 0.3), c)); }
  function pset(x, y, c) { if (x >= LO && y >= LO && x <= HI && y <= HI) g[y * S + x] = c; }
  function star(x, y, r, c, core) {
    post.push(() => {
      const cx = Math.round(U(x) - 0.5), cy = Math.round(U(y) - 0.5), n = Math.round(r * Z * 1.35) + 1;
      const a = col(c), w = col(core || "#ffffff");
      for (let k = -n; k <= n; k++) {
        const q = Math.abs(k) <= n * 0.45 ? w : a;
        pset(cx + k, cy, q); pset(cx, cy + k, q);
        if (Math.abs(k) <= n * 0.3) { pset(cx + k, cy + 1, a); pset(cx + 1, cy + k, a); pset(cx + k, cy - 1, a); pset(cx - 1, cy + k, a); }
      }
      for (let k = 1; k <= n * 0.45; k++) { pset(cx + k, cy + k, a); pset(cx - k, cy + k, a); pset(cx + k, cy - k, a); pset(cx - k, cy - k, a); }
      pset(cx, cy, w); pset(cx + 1, cy, w); pset(cx - 1, cy, w); pset(cx, cy + 1, w); pset(cx, cy - 1, w);
    });
  }
  function arc(cx, cy, r, a0, a1, c, w) {
    post.push(() => {
      const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 2.5));
      let px = cx + r * Math.cos(a0), py = cy + r * Math.sin(a0);
      for (let i = 1; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, qx = cx + r * Math.cos(a), qy = cy + r * Math.sin(a);
        line(px, py, qx, qy, c, w || 0.65);
        px = qx; py = qy;
      }
    });
  }
  // 湯気のかたまり（ふちは市松で抜く）
  function puff(x, y, r, lo, hi) {
    post.push(() => {
      const px = U(x), py = U(y), a = r * Z, c0 = col(lo), c1 = col(hi);
      for (let j = Math.floor(py - a); j <= py + a; j++) {
        for (let i = Math.floor(px - a); i <= px + a; i++) {
          const nx = (i + 0.5 - px) / a, ny = (j + 0.5 - py) / a, d = nx * nx + ny * ny;
          if (d > 1 || (d > 0.45 && ((i + j) & 1))) continue;
          pset(i, j, nx + ny < 0.1 ? c1 : c0);
        }
      }
    });
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? ink(ink(n)) : 0;
      }
    }
    g = out;
    for (const fn of post) fn();
    g = main;
    ctx.putImageData(img, 0, 0);
  }
  const K = "#251728";
  const GOLD = mat("#5e3608 #8a5412 #cf8d1e #ffcb3d #fff09a #fffbe0", "metal", 0.5);
  const WOOD = mat("#33140f #5a2a1c #8a4626 #bd6c34 #e79c55 #ffc880", "wood");
  const STEEL = mat("#2a2c42 #454a66 #737b9c #aab3cf #e6ecfb #ffffff", "metal", 0.6);
  const RED = mat("#4a0a1c #7a1228 #bd2233 #ea4138 #ff7d62 #ffb49a", "grain", 0.3);
  const WHITE = mat("#7a769c #a9a6c4 #d5d3e6 #f4f1f8 #ffffff", "grain");
  const DARK = mat("#14141f #262a3c #3e445c #636b87 #98a1bd #c6cee4", "metal", 0.4);

  const SKIN = mat("#8a4e3a #b8765a #dc9c76 #f8c49c #ffe0c2 #fff2e0", "grain");
  const HAIR = mat("#22161c #3a2a30 #5c4448 #80625e #a8887a #ccb0a0", "woodv", 0.4);
  const SHIRT = mat("#7a769c #a9a6c4 #d5d3e6 #f4f1f8 #ffffff", "cloth");
  const APRON = mat("#2a1008 #4a2414 #74381c #9e5228 #c4743a #e8a060", "leather", 0.3);
  const COVER = mat("#08182a #14304a #1f4a70 #2e6a98 #5a98c4 #90c4e8", "cloth");
  const PAPER = mat("#948468 #b4a488 #d8c8a8 #f4ead0 #fffaea", "grain");

  function scene(f, ph) {
    const pull = 0.5 - 0.5 * Math.cos(ph * 2);
    const nod = pull > 0.6 ? 0.8 : 0;
    keep("torso", () => {
      part(() => {
        poly([[18, 30], [26, 26], [42, 26], [50, 30], [51, 48], [17, 48]], SHIRT, { bv: 2.4, gr: 0.7 });
        path([[22, 31], [23.4, 39], [21, 46]], "#a9a6c4", 0.45);
        path([[46, 31], [44.8, 39], [47, 46]], "#a9a6c4", 0.45);
      });
      part(() => {
        poly([[27, 31], [41, 31], [42, 36], [46, 37], [46, 48], [22, 48], [22, 37], [26, 36]], APRON, { bv: 1.6, gr: 0.6 });
        line(27, 31, 29, 26, "#74381c", 0.9); line(41, 31, 39, 26, "#74381c", 0.9);
        box(29, 37, 11.2, 6.2, APRON, { r: 0.8, b: 0.08 });
        for (let x = 30; x < 39.6; x += 1.6) line(x, 38, x + 0.7, 38, "#e8a060", 0.4);
        for (const x of [27.6, 40.4]) ell(x, 32.2, 0.55, 0.55, GOLD);
      });
    });
    keep("head", () => {
      part(() => {
        ell(34, 16, 11.2, 11.2, HAIR);
        ell(34, 18, 9.2, 8.7, SKIN, 0.08);
        poly([[24, 17], [25, 10], [31, 8], [39, 8], [44, 12], [44, 17], [38, 13], [30, 14]], HAIR, { bv: 1.6 });
        ell(34, 6, 4.1, 3.1, HAIR);
        line(31, 7.4, 37, 7.4, "#22161c", 0.6);
        for (const [a, b, c] of [[[26, 13], [29, 9], [35, 9]], [[31, 13], [36, 11], [42, 13]]]) path(curve(a, b, c, 8), "#a8887a", 0.45);
      });
    }, 0, nod);
    for (const x of [30, 39]) {
      if (f % 24 >= 22) line(x - 1.2, 19.4 + nod, x + 1.2, 19.4 + nod, K, 0.7);
      else { ell(x, 19 + nod, 0.9, 1.1, K); ell(x - 0.4, 18.5 + nod, 0.3, 0.3, "#ffffff"); }
      arc(x, 18.6 + nod, 3.2, 0, TAU, "#4a3a5a", 0.55);
      line(x - 2, 17.4 + nod, x - 0.8, 16.6 + nod, "#ffffff", 0.35);
      line(x - 1.6, 14.8 + nod, x + 1.6, 14.4 + nod, "#5c4448", 0.6);
    }
    line(33.2, 18.4 + nod, 35.8, 18.4 + nod, "#4a3a5a", 0.55);
    ell(34.6, 21 + nod, 0.6, 0.5, "#dc9c76");
    for (const x of [27, 42]) ell(x, 22.4 + nod, 1.4, 0.8, "#ff9c94");
    path(curve([32.8, 23.4 + nod], [34.8, 24.8 + nod], [36.8, 23.2 + nod], 6), "#8a3a2a", 0.6);
    keep("bench", () => {
      part(() => {
        box(3, 50, 62, 7.2, WOOD, { r: 0.9 });
        line(4, 51.2, 64, 51.2, "#ffc880", 0.45);
        for (let x = 7; x < 62; x += 13) line(x, 53.6, x + 7, 53.8, "#5a2a1c", 0.45);
      });
      part(() => { box(7, 57, 6.2, 7.2, WOOD, { r: 0.4, b: -0.14 }); box(55, 57, 6.2, 7.2, WOOD, { r: 0.4, b: -0.14 }); });
      part(() => {
        box(19, 42, 24.2, 9, PAPER, { r: 0.4 });
        for (let y = 44; y < 50; y += 1.5) line(20, y, 42, y, "#b4a488", 0.4);
        box(19, 40, 24.2, 3.2, COVER, { r: 0.8, bv: 0.8 });
        for (let x = 21; x < 42; x += 3) line(x, 40.6, x, 42.4, "#14304a", 0.4);
      });
      part(() => {
        box(45, 41, 16.4, 4.2, WOOD, { r: 0.8 });
        box(45, 47, 16.4, 4.2, WOOD, { r: 0.8 });
        cyl(51, 30, 4.2, 11, STEEL);
        box(47, 45, 2.2, 2.2, STEEL, { r: 0.3 }); box(57, 45, 2.2, 2.2, STEEL, { r: 0.3 });
        for (const [x, y] of [[47, 43], [59.4, 43], [47, 49], [59.4, 49]]) ell(x, y, 0.55, 0.55, STEEL);
      });
    });
    const stitches = 1 + Math.floor((f % 48) / 12);
    for (let i = 0; i < 4; i++) {
      const x = 22.4 + i * 5;
      line(x, 43.4, x, 49.6, i < stitches ? "#ea4138" : "#a89878", i < stitches ? 0.9 : 0.4);
      if (i < stitches) { ell(x, 43.4, 0.55, 0.55, "#7a1228"); ell(x, 49.6, 0.55, 0.55, "#7a1228"); }
    }
    for (let y = 31.6; y < 40.6; y += 1.8) {
      const yy = y + ((f >> 1) % 3) * 0.6;
      line(51.2, yy + 0.5, 55, yy - 0.3, "#454a66", 0.5);
    }
    part(() => {
      const a = f * TAU / 24;
      const ex = 9 * Math.cos(a), ey = 2 * Math.sin(a);
      tube([[53 - ex, 30 - ey], [53 + ex, 30 + ey]], 1.3, 1.3, STEEL);
      ell(53 - ex, 30 - ey, 2.5, 2.5, GOLD);
      ell(53 + ex, 30 + ey, 2.5, 2.5, GOLD);
      ell(53, 30, 1.9, 1.6, STEEL);
    });
    part(() => {
      tube([[20, 31], [11, 40], [17, 44]], 4, 3, SHIRT);
      tube([[12, 40], [17, 44]], 3.4, 3, COVER);
      line(12, 37.6, 9.6, 41.6, "#90c4e8", 0.45);
      ell(19.5, 45, 3.3, 3.1, SKIN);
      for (let i = 0; i < 3; i++) tube([[20, 43.6 + i * 1.5], [23, 44 + i * 1.6]], 0.9, 0.8, SKIN);
    });
    const hx = 43 + 4 * pull, hy = 40 - 12 * pull;
    part(() => {
      tube([[48, 31], [56 - 2 * pull, 41 - 6 * pull], [hx + 3, hy + 1]], 4, 2.8, SHIRT);
      tube([[55 - 2 * pull, 40 - 6 * pull], [hx + 3, hy + 1]], 3.4, 2.8, COVER);
      ell(hx, hy, 3.3, 3.1, SKIN);
      tube([[hx - 0.6, hy - 1.4], [hx - 3, hy - 1.2]], 0.9, 0.7, SKIN);
    });
    const nx = hx - 7, ny = hy - 3;
    beam(hx - 2, hy - 1, nx, ny, "#6a708e", 0.8);
    beam(hx - 2, hy - 1.3, nx + 0.6, ny, "#e6ecfb", 0.35);
    dot(nx, ny, 0.3, "#ffffff");
    const sx = 22.4 + (stitches - 1) * 5;
    const th = curve([sx, 43], [(sx + nx) / 2, (43 + ny) / 2 + 7 * (1 - pull)], [nx + 3, ny + 2], 18);
    for (let i = 0; i < th.length - 1; i++) beam(th[i][0], th[i][1], th[i + 1][0], th[i + 1][1], "#ea4138", 0.55);
    if (pull > 0.9) star(nx - 1, ny - 1, 2, "#ffb200", "#fff7c0");
    keep("spool", () => {
      part(() => {
        cyl(5, 43, 8.2, 7, RED);
        for (let y = 44.4; y < 49; y += 1.3) line(5.4, y, 12.8, y + 0.3, "#7a1228", 0.35);
        box(4, 41.8, 10.2, 2.2, WOOD, { r: 0.9 });
        box(4, 49, 10.2, 2.2, WOOD, { r: 0.9, b: -0.06 });
      });
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill(0);
    post.length = 0;
    g = main;
    bb = [S, S, -1, -1];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return bookbinder_hi;
},
function(){
const evaporating_dish_hi = (() => {
  // 蒸発皿の食塩結晶　12fps・48コマ
  const S = 164, Z = S / 74, N = 48, TAU = Math.PI * 2, LO = 2, HI = S - 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const zbuf = new Float32Array(S * S), zgen = new Int32Array(S * S);
  const pool = [], post = [], cache = {}, colors = {}, texes = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.95);
  let g = main, bb = [S, S, -1, -1], depth = 0, gen = 0;

  function col(h) {
    let c = colors[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの揺らぎ）
  const TEX = {
    grain: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.12, y * 0.12) - 0.5) * 0.06,
    wood: (x, y) => Math.sin(y * 1.25 + vn(x * 0.05, y * 0.11) * 9) * 0.07 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.14,
    woodv: (x, y) => Math.sin(x * 1.25 + vn(x * 0.11, y * 0.05) * 9) * 0.07 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.14,
    metal: (x, y) => Math.sin((x + y * 0.55) * 0.3 + vn(x * 0.08, y * 0.08) * 3) * 0.055 + (h2(x, y) - 0.5) * 0.035,
    cloth: (x, y) => ((x + y) & 1 ? 0.035 : -0.035) + ((x % 3 === 0) ? -0.025 : 0) + (vn(x * 0.16, y * 0.16) - 0.5) * 0.09,
    knit: (x, y) => ((y % 3 === 0) ? -0.06 : 0.02) + (h2(x >> 1, y) - 0.5) * 0.17 + (((x + (y % 3)) & 3) === 0 ? -0.05 : 0),
    stone: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.24 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.14 + (h2(x, y) > 0.95 ? -0.14 : 0),
    leather: (x, y) => (vn(x * 0.55, y * 0.55) - 0.5) * 0.1 + (vn(x * 0.1, y * 0.1) - 0.5) * 0.09
  };
  function tex(name) {
    let t = texes[name];
    if (!t) {
      t = texes[name] = new Float32Array(S * S);
      const fn = TEX[name];
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) t[y * S + x] = fn(x, y);
    }
    return t;
  }
  // 暗→明の色の並びから32段の階調を作る
  function mat(list, texName, gloss) {
    const src = list.split(" ").map(col), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = i / 31 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((a >>> s) & 255) * (1 - t) + ((b >>> s) & 255) * t) << s;
      r[i] = c >>> 0;
    }
    return { r, t: texName ? tex(texName) : null, g: gloss || 0 };
  }
  function mc(m, v, x, y) {
    const i = y * S + x;
    const k = Math.floor((v + (m.t ? m.t[i] : 0)) * 31 + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
  }
  const U = v => (v + 3.5) * Z;
  function grow(x0, y0, x1, y1) {
    if (x0 < bb[0]) bb[0] = x0; if (y0 < bb[1]) bb[1] = y0;
    if (x1 > bb[2]) bb[2] = x1; if (y1 > bb[3]) bb[3] = y1;
  }
  function span(a, b, c, d) {
    const x0 = Math.max(LO, Math.floor(a)), y0 = Math.max(LO, Math.floor(b));
    const x1 = Math.min(HI, Math.ceil(c)), y1 = Math.min(HI, Math.ceil(d));
    grow(x0, y0, x1, y1);
    return [x0, y0, x1, y1];
  }
  // 設計座標で範囲を指定し、画素ごとに色を返す
  function raster(x0, y0, x1, y1, fn) {
    const b = span((x0 + 3) * Z, (y0 + 3) * Z, (x1 + 4) * Z, (y1 + 4) * Z);
    for (let y = b[1]; y <= b[3]; y++) {
      const v = (y + 0.5) / Z - 3.5;
      for (let x = b[0]; x <= b[2]; x++) {
        const c = fn((x + 0.5) / Z - 3.5, v, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    const px = U(cx), py = U(cy), a = (rx + 0.3) * Z, b = (ry + 0.3) * Z;
    const flat = typeof m === "string" ? col(m) : 0, s = span(px - a, py - b, px + a, py + b);
    for (let y = s[1]; y <= s[3]; y++) {
      const ny = (y + 0.5 - py) / b;
      for (let x = s[0]; x <= s[2]; x++) {
        const nx = (x + 0.5 - px) / a, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (flat) { g[y * S + x] = flat; continue; }
        const lam = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d);
        let v = 0.2 + 0.7 * (lam > 0 ? lam : 0) + (bias || 0);
        if (lam > 0.88) v += (lam - 0.88) * (1.2 + m.g * 4);
        if (d > 0.68 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.13;
        g[y * S + x] = mc(m, v, x, y);
      }
    }
  }
  // 太さが変わる立体的な管
  function tube(p, r0, r1, m, bias) {
    const flat = typeof m === "string" ? col(m) : 0, n = p.length - 1;
    gen++;
    for (let i = 0; i < n; i++) {
      const ax = U(p[i][0]), ay = U(p[i][1]), dx = U(p[i + 1][0]) - ax, dy = U(p[i + 1][1]) - ay;
      const ra = (r0 + (r1 - r0) * i / n + 0.3) * Z, rb = (r0 + (r1 - r0) * (i + 1) / n + 0.3) * Z;
      const R = Math.max(ra, rb), L2 = dx * dx + dy * dy || 1;
      const s = span(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R);
      for (let y = s[1]; y <= s[3]; y++) {
        for (let x = s[0]; x <= s[2]; x++) {
          let t = ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ox = x + 0.5 - ax - dx * t, oy = y + 0.5 - ay - dy * t, r = ra + (rb - ra) * t;
          const d = (ox * ox + oy * oy) / (r * r), k = y * S + x;
          if (d > 1 || (zgen[k] === gen && zbuf[k] <= d)) continue;
          zgen[k] = gen; zbuf[k] = d;
          if (flat) { g[k] = flat; continue; }
          const lam = -0.5 * ox / r - 0.6 * oy / r + 0.62 * Math.sqrt(1 - d);
          let v = 0.2 + 0.7 * (lam > 0 ? lam : 0) + (bias || 0);
          if (lam > 0.88) v += (lam - 0.88) * (1 + m.g * 4);
          g[k] = mc(m, v, x, y);
        }
      }
    }
  }
  // 面取りつきの多角形  o: b=明るさ補正 bv=面取り幅 gr=陰影の傾き
  function poly(p, m, o) {
    const q = p.map(v => [U(v[0]), U(v[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    const flat = typeof m === "string" ? col(m) : 0, s = span(a, b, c, d);
    const bias = o && o.b || 0, bw = (o && o.bv !== undefined ? o.bv : 1.3) * Z, gr = o && o.gr !== undefined ? o.gr : 0.3;
    for (let y = s[1]; y <= s[3]; y++) {
      const ly = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(s[0], Math.ceil(xs[k] - 0.5)), to = Math.min(s[2], Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) {
          if (flat) { g[y * S + x] = flat; continue; }
          const lx = x + 0.5;
          let v = 0.6 + bias - gr * ((lx - a) / (c - a || 1) + (ly - b) / (d - b || 1) - 1) * 0.6;
          if (bw > 0) {
            let best = bw * bw, ox = 0, oy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const ex = q[i][0] - q[j][0], ey = q[i][1] - q[j][1];
              let t = ((lx - q[j][0]) * ex + (ly - q[j][1]) * ey) / (ex * ex + ey * ey || 1);
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const wx = q[j][0] + ex * t - lx, wy = q[j][1] + ey * t - ly, dd = wx * wx + wy * wy;
              if (dd < best) { best = dd; ox = wx; oy = wy; }
            }
            if (best < bw * bw) {
              const len = Math.sqrt(best) || 1;
              v += (-0.5 * ox - 0.65 * oy) / len * 0.34 * (1 - len / bw * 0.6);
            }
          }
          g[y * S + x] = mc(m, v, x, y);
        }
      }
    }
  }
  // 角を丸めた面取りの箱  o: r=角丸 b=明るさ補正 bv=面取り幅
  function box(x, y, w, h, m, o) {
    const x0 = (x + 3) * Z, y0 = (y + 3) * Z, x1 = (x + w + 3) * Z, y1 = (y + h + 3) * Z;
    const flat = typeof m === "string" ? col(m) : 0, s = span(x0, y0, x1, y1);
    const hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, cx = x0 + hw, cy = y0 + hh;
    const r = Math.min(hw, hh, (o && o.r !== undefined ? o.r : 0.9) * Z);
    const bias = o && o.b || 0, bw = (o && o.bv !== undefined ? o.bv : 1.5) * Z;
    for (let py = s[1]; py <= s[3]; py++) {
      const dy = py + 0.5 - cy;
      for (let px = s[0]; px <= s[2]; px++) {
        const dx = px + 0.5 - cx, qx = Math.abs(dx) - (hw - r), qy = Math.abs(dy) - (hh - r);
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, ol = Math.sqrt(ax * ax + ay * ay);
        const sd = ol + Math.min(Math.max(qx, qy), 0) - r;
        if (sd > 0) continue;
        if (flat) { g[py * S + px] = flat; continue; }
        let v = 0.6 + bias - (dx / hw + dy / hh) * 0.07;
        if (-sd < bw) {
          let nx = 0, ny = 0;
          if (ax && ay) { nx = ax / ol * Math.sign(dx); ny = ay / ol * Math.sign(dy); }
          else if (qx > qy) nx = Math.sign(dx);
          else ny = Math.sign(dy);
          v += (-0.5 * nx - 0.65 * ny) * 0.36 * (1 + sd / bw * 0.6);
        }
        g[py * S + px] = mc(m, v, px, py);
      }
    }
  }
  // 円柱（縦 / 横）
  function cyl(x, y, w, h, m, bias, flatAxis) {
    const x0 = (x + 3) * Z, y0 = (y + 3) * Z, x1 = (x + w + 3) * Z, y1 = (y + h + 3) * Z;
    const b = span(x0, y0, x1 - 1, y1 - 1);
    for (let py = b[1]; py <= b[3]; py++) {
      for (let px = b[0]; px <= b[2]; px++) {
        let u = flatAxis ? (py + 0.5 - y0) / (y1 - y0) * 2 - 1 : (px + 0.5 - x0) / (x1 - x0) * 2 - 1;
        u = u < -1 ? -1 : u > 1 ? 1 : u;
        const lam = -0.6 * u + 0.72 * Math.sqrt(1 - u * u);
        let v = 0.2 + 0.68 * (lam > 0 ? lam : 0) + (bias || 0);
        if (lam > 0.9) v += (lam - 0.9) * (1 + m.g * 4);
        if (u > 0.78) v += 0.1;
        g[py * S + px] = mc(m, v, px, py);
      }
    }
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round((x + 3) * Z), y0 = Math.round((y + 3) * Z);
    const x1 = Math.max(x0, Math.round((x + w + 3) * Z) - 1), y1 = Math.max(y0, Math.round((y + h + 3) * Z) - 1);
    const b = span(x0, y0, x1, y1), k = col(c);
    for (let py = b[1]; py <= b[3]; py++) for (let px = b[0]; px <= b[2]; px++) g[py * S + px] = k;
  }
  // 太さ w の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = U(x0), ay = U(y0), dx = U(x1) - ax, dy = U(y1) - ay, r = Math.max(0.55, (w || 0.8) * Z / 2);
    const L2 = dx * dx + dy * dy || 1, k = col(c);
    const b = span(Math.min(ax, ax + dx) - r, Math.min(ay, ay + dy) - r, Math.max(ax, ax + dx) + r, Math.max(ay, ay + dy) + r);
    for (let py = b[1]; py <= b[3]; py++) {
      for (let px = b[0]; px <= b[2]; px++) {
        let t = ((px + 0.5 - ax) * dx + (py + 0.5 - ay) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = px + 0.5 - ax - dx * t, oy = py + 0.5 - ay - dy * t;
        if (ox * ox + oy * oy <= r * r) g[py * S + px] = k;
      }
    }
  }
  function path(p, c, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function ink(c) {
    return (0xff000000 | (((((c >>> 16) & 255) * 0.34 + 24) | 0) << 16) | (((((c >>> 8) & 255) * 0.24 + 8) | 0) << 8) | (((c & 255) * 0.32 + 15) | 0)) >>> 0;
  }
  function begin() {
    const L = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    const save = [g, bb, L];
    g = L; bb = [S, S, -1, -1];
    return save;
  }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    const save = begin();
    fn();
    const L = save[2], b = bb;
    g = save[0]; bb = save[1]; depth--;
    if (b[2] < 0) return;
    for (let y = b[1] - 1; y <= b[3] + 1; y++) {
      for (let x = b[0] - 1; x <= b[2] + 1; x++) {
        const i = y * S + x;
        if (L[i]) g[i] = L[i];
        else if (g[i] && (L[i - 1] || L[i + 1] || L[i - S] || L[i + S])) g[i] = ink(g[i]);
      }
    }
    for (let y = b[1]; y <= b[3]; y++) L.fill(0, y * S + b[0], y * S + b[2] + 1);
    grow(b[0], b[1], b[2], b[3]);
  }
  // 一度だけ描いて使い回す部品（dx, dy は設計座標のずれ）
  function keep(key, fn, dx, dy) {
    let s = cache[key];
    if (!s) {
      const save = begin();
      fn();
      const L = save[2], at = [], cs = [], ring = [];
      g = save[0]; bb = save[1]; depth--;
      for (let i = S; i < S * S - S; i++) {
        if (L[i]) { at.push(i); cs.push(L[i]); }
        else if (L[i - 1] || L[i + 1] || L[i - S] || L[i + S]) ring.push(i);
      }
      L.fill(0);
      s = cache[key] = { at, cs, ring };
    }
    const off = Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z);
    for (const i of s.ring) { const j = i + off; if (g[j]) g[j] = ink(g[j]); }
    for (let k = 0; k < s.at.length; k++) {
      const j = s.at[k] + off;
      if (j >= 0 && j < S * S) g[j] = s.cs[k];
    }
    grow(LO, LO, HI, HI);
  }
  // ここから下は輪郭を付けない光・湯気・しぶき
  function beam(x0, y0, x1, y1, c, w) { post.push(() => line(x0, y0, x1, y1, c, w || 0.6)); }
  function dot(x, y, r, c) { post.push(() => ell(x, y, Math.max(0, r - 0.3), Math.max(0, r - 0.3), c)); }
  function pset(x, y, c) { if (x >= LO && y >= LO && x <= HI && y <= HI) g[y * S + x] = c; }
  function star(x, y, r, c, core) {
    post.push(() => {
      const cx = Math.round(U(x) - 0.5), cy = Math.round(U(y) - 0.5), n = Math.round(r * Z * 1.35) + 1;
      const a = col(c), w = col(core || "#ffffff");
      for (let k = -n; k <= n; k++) {
        const q = Math.abs(k) <= n * 0.45 ? w : a;
        pset(cx + k, cy, q); pset(cx, cy + k, q);
        if (Math.abs(k) <= n * 0.3) { pset(cx + k, cy + 1, a); pset(cx + 1, cy + k, a); pset(cx + k, cy - 1, a); pset(cx - 1, cy + k, a); }
      }
      for (let k = 1; k <= n * 0.45; k++) { pset(cx + k, cy + k, a); pset(cx - k, cy + k, a); pset(cx + k, cy - k, a); pset(cx - k, cy - k, a); }
      pset(cx, cy, w); pset(cx + 1, cy, w); pset(cx - 1, cy, w); pset(cx, cy + 1, w); pset(cx, cy - 1, w);
    });
  }
  function arc(cx, cy, r, a0, a1, c, w) {
    post.push(() => {
      const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 2.5));
      let px = cx + r * Math.cos(a0), py = cy + r * Math.sin(a0);
      for (let i = 1; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, qx = cx + r * Math.cos(a), qy = cy + r * Math.sin(a);
        line(px, py, qx, qy, c, w || 0.65);
        px = qx; py = qy;
      }
    });
  }
  // 湯気のかたまり（ふちは市松で抜く）
  function puff(x, y, r, lo, hi) {
    post.push(() => {
      const px = U(x), py = U(y), a = r * Z, c0 = col(lo), c1 = col(hi);
      for (let j = Math.floor(py - a); j <= py + a; j++) {
        for (let i = Math.floor(px - a); i <= px + a; i++) {
          const nx = (i + 0.5 - px) / a, ny = (j + 0.5 - py) / a, d = nx * nx + ny * ny;
          if (d > 1 || (d > 0.45 && ((i + j) & 1))) continue;
          pset(i, j, nx + ny < 0.1 ? c1 : c0);
        }
      }
    });
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? ink(ink(n)) : 0;
      }
    }
    g = out;
    for (const fn of post) fn();
    g = main;
    ctx.putImageData(img, 0, 0);
  }
  const K = "#251728";
  const GOLD = mat("#5e3608 #8a5412 #cf8d1e #ffcb3d #fff09a #fffbe0", "metal", 0.5);
  const WOOD = mat("#33140f #5a2a1c #8a4626 #bd6c34 #e79c55 #ffc880", "wood");
  const STEEL = mat("#2a2c42 #454a66 #737b9c #aab3cf #e6ecfb #ffffff", "metal", 0.6);
  const RED = mat("#4a0a1c #7a1228 #bd2233 #ea4138 #ff7d62 #ffb49a", "grain", 0.3);
  const WHITE = mat("#7a769c #a9a6c4 #d5d3e6 #f4f1f8 #ffffff", "grain");
  const DARK = mat("#14141f #262a3c #3e445c #636b87 #98a1bd #c6cee4", "metal", 0.4);

  const CHINA = mat("#6e6e9c #9a9ac0 #c8c8e2 #eeeefa #ffffff", "grain", 1);
  const WATER = mat("#1a5c9c #2a86c8 #4ab4ec #86d8ff #d0f4ff #ffffff", null, 0.6);
  const SALT = mat("#8a8ec4 #a4a8d8 #c8cbee #e4e4f6 #ffffff", "stone", 0.6);
  const CR = [[34, 45, 4], [22, 42, 3], [45, 43, 4], [28, 40, 3], [53, 40, 3], [15, 39, 3], [40, 39, 2], [28, 46, 3], [50, 45, 2], [39, 46, 3]];

  function scene(f, ph) {
    const lv = f < 40 ? 1 - f / 40 * 0.85 : 0.15 + (f - 40) / 8 * 0.85;
    keep("dish", () => {
      part(() => {
        box(24, 57, 21.4, 5.4, CHINA, { r: 1.2, b: -0.1 });
      });
      part(() => {
        raster(4, 34, 64, 60, (u, v, x, y) => {
          const s = (u - 34) / 29.8;
          if (s * s >= 1) return 0;
          const k = Math.sqrt(1 - s * s);
          if (v < 40 - 4 * k || v > 40 + 19.4 * k) return 0;
          const lam = -0.55 * s + 0.62 * Math.sqrt(1 - s * s);
          let val = 0.34 + lam * 0.56;
          const depth = (v - 40) / (19.4 * k + 0.01);
          if (depth > 0.86) val -= 0.14;
          if (s > -0.66 && s < -0.52 && depth > 0.35 && depth < 0.85) val = 1;
          if (s > 0.86) val += 0.1;
          return mc(CHINA, val, x, y);
        });
        // 染付の帯
        for (const [off, c, w] of [[13.4, "#3e68c0", 0.8], [15.4, "#5a88dc", 0.45]]) {
          const p = [];
          for (let x = 8; x <= 60; x += 2) p.push([x, 40 + off * Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 29.6, 2)))]);
          path(p, c, w);
        }
        for (let i = 0; i < 7; i++) {
          const x = 15 + i * 6.4, y = 40 + 16.8 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 29.6, 2)));
          ell(x, y - 0.3, 0.7, 0.7, "#3e68c0");
        }
      });
      part(() => {
        ell(34, 40, 29.6, 11.1, CHINA, 0.18);
        ell(34, 40, 27, 9.4, CHINA, -0.16);
        ell(34, 41.5, 25.2, 7.7, CHINA, 0.02);
      });
    });
    const wr = 12 + 13 * lv, wh = 3 + 4.5 * lv;
    ell(34, 49 - wh - 0.5, wr, wh, WATER, -0.02);
    ell(34, 49 - wh, wr - 3, wh - 1.4, WATER, 0.18);
    for (let i = 0; i < 4; i++) {
      const x = 34 - wr * 0.6 + ((i * 11 + f * 0.5) % Math.round(wr * 1.1));
      const y = 47 - wh + i * 1.5 - 1;
      line(x, y, x + 3.6, y, "#d0f4ff", 0.45);
    }
    const count = f < 6 ? 0 : f < 42 ? Math.min(CR.length, 1 + Math.floor((f - 6) / 3.2)) : Math.max(0, CR.length - (f - 41) * 2);
    CR.slice(0, count).map((c, i) => [c, i]).sort((a, b) => a[0][1] - b[0][1]).forEach(e => {
      const x = e[0][0], y = e[0][1], s = e[0][2];
      part(() => {
        box(x - 2, y - s + 2, s + 1.2, s + 0.2, SALT, { r: 0.2, b: 0.12, bv: 0.7 });
        poly([[x - 2, y - s + 2], [x, y - s], [x + s + 1.2, y - s], [x + s - 0.8, y - s + 2]], SALT, { b: 0.36, bv: 0.4 });
        poly([[x + s - 0.8, y - s + 2], [x + s + 1.2, y - s], [x + s + 1.2, y + 0.2], [x + s - 0.8, y + 2.2]], SALT, { b: -0.26, bv: 0.4 });
        line(x - 1.6, y - s + 2.2, x + s - 1.2, y - s + 2.2, "#ffffff", 0.45);
        if (s > 2) box(x - 0.8, y - s + 3, s - 1.2, s - 1.8, SALT, { r: 0.2, b: -0.08, bv: 0.4 });
      });
      const u = (f + e[1] * 7) % 20;
      if (u < 6) star(x + 1, y - s, u < 2 || u > 3 ? 1 : 2.2, "#4ab4ec", "#ffffff");
    });
    for (let j = 0; j < 4; j++) {
      const bx = 16 + j * 12;
      for (let k = 0; k < 20; k++) {
        const y = 30 - k - (j % 2) * 3;
        const x = bx + 3 * Math.sin(k / 3 - ph * 3 + j * 1.7);
        if (y > 3 && (k - (f >> 1) + 48 + j * 3) % 12 < 8) puff(x + 1, y, k < 10 ? 1.55 : 1.55 - (k - 10) * 0.08, "#a8a4cc", "#dcdcee");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill(0);
    post.length = 0;
    g = main;
    bb = [S, S, -1, -1];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return evaporating_dish_hi;
},
function(){
const tap_shoes_hi = (() => {
  // 鳴らすタップシューズ　12fps・48コマ
  const S = 164, Z = S / 74, N = 48, TAU = Math.PI * 2, LO = 2, HI = S - 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const zbuf = new Float32Array(S * S), zgen = new Int32Array(S * S);
  const pool = [], post = [], cache = {}, colors = {}, texes = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.95);
  let g = main, bb = [S, S, -1, -1], depth = 0, gen = 0;

  function col(h) {
    let c = colors[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの揺らぎ）
  const TEX = {
    grain: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.12, y * 0.12) - 0.5) * 0.06,
    wood: (x, y) => Math.sin(y * 1.25 + vn(x * 0.05, y * 0.11) * 9) * 0.07 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.14,
    woodv: (x, y) => Math.sin(x * 1.25 + vn(x * 0.11, y * 0.05) * 9) * 0.07 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.14,
    metal: (x, y) => Math.sin((x + y * 0.55) * 0.3 + vn(x * 0.08, y * 0.08) * 3) * 0.055 + (h2(x, y) - 0.5) * 0.035,
    cloth: (x, y) => ((x + y) & 1 ? 0.035 : -0.035) + ((x % 3 === 0) ? -0.025 : 0) + (vn(x * 0.16, y * 0.16) - 0.5) * 0.09,
    knit: (x, y) => ((y % 3 === 0) ? -0.06 : 0.02) + (h2(x >> 1, y) - 0.5) * 0.17 + (((x + (y % 3)) & 3) === 0 ? -0.05 : 0),
    stone: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.24 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.14 + (h2(x, y) > 0.95 ? -0.14 : 0),
    leather: (x, y) => (vn(x * 0.55, y * 0.55) - 0.5) * 0.1 + (vn(x * 0.1, y * 0.1) - 0.5) * 0.09
  };
  function tex(name) {
    let t = texes[name];
    if (!t) {
      t = texes[name] = new Float32Array(S * S);
      const fn = TEX[name];
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) t[y * S + x] = fn(x, y);
    }
    return t;
  }
  // 暗→明の色の並びから32段の階調を作る
  function mat(list, texName, gloss) {
    const src = list.split(" ").map(col), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = i / 31 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      let c = 0xff000000;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((a >>> s) & 255) * (1 - t) + ((b >>> s) & 255) * t) << s;
      r[i] = c >>> 0;
    }
    return { r, t: texName ? tex(texName) : null, g: gloss || 0 };
  }
  function mc(m, v, x, y) {
    const i = y * S + x;
    const k = Math.floor((v + (m.t ? m.t[i] : 0)) * 31 + 0.5 + BAYER[((y & 3) << 2) | (x & 3)]);
    return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
  }
  const U = v => (v + 3.5) * Z;
  function grow(x0, y0, x1, y1) {
    if (x0 < bb[0]) bb[0] = x0; if (y0 < bb[1]) bb[1] = y0;
    if (x1 > bb[2]) bb[2] = x1; if (y1 > bb[3]) bb[3] = y1;
  }
  function span(a, b, c, d) {
    const x0 = Math.max(LO, Math.floor(a)), y0 = Math.max(LO, Math.floor(b));
    const x1 = Math.min(HI, Math.ceil(c)), y1 = Math.min(HI, Math.ceil(d));
    grow(x0, y0, x1, y1);
    return [x0, y0, x1, y1];
  }
  // 設計座標で範囲を指定し、画素ごとに色を返す
  function raster(x0, y0, x1, y1, fn) {
    const b = span((x0 + 3) * Z, (y0 + 3) * Z, (x1 + 4) * Z, (y1 + 4) * Z);
    for (let y = b[1]; y <= b[3]; y++) {
      const v = (y + 0.5) / Z - 3.5;
      for (let x = b[0]; x <= b[2]; x++) {
        const c = fn((x + 0.5) / Z - 3.5, v, x, y);
        if (c) g[y * S + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    const px = U(cx), py = U(cy), a = (rx + 0.3) * Z, b = (ry + 0.3) * Z;
    const flat = typeof m === "string" ? col(m) : 0, s = span(px - a, py - b, px + a, py + b);
    for (let y = s[1]; y <= s[3]; y++) {
      const ny = (y + 0.5 - py) / b;
      for (let x = s[0]; x <= s[2]; x++) {
        const nx = (x + 0.5 - px) / a, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (flat) { g[y * S + x] = flat; continue; }
        const lam = -0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d);
        let v = 0.2 + 0.7 * (lam > 0 ? lam : 0) + (bias || 0);
        if (lam > 0.88) v += (lam - 0.88) * (1.2 + m.g * 4);
        if (d > 0.68 && nx * 0.6 + ny * 0.8 > 0.55) v += 0.13;
        g[y * S + x] = mc(m, v, x, y);
      }
    }
  }
  // 太さが変わる立体的な管
  function tube(p, r0, r1, m, bias) {
    const flat = typeof m === "string" ? col(m) : 0, n = p.length - 1;
    gen++;
    for (let i = 0; i < n; i++) {
      const ax = U(p[i][0]), ay = U(p[i][1]), dx = U(p[i + 1][0]) - ax, dy = U(p[i + 1][1]) - ay;
      const ra = (r0 + (r1 - r0) * i / n + 0.3) * Z, rb = (r0 + (r1 - r0) * (i + 1) / n + 0.3) * Z;
      const R = Math.max(ra, rb), L2 = dx * dx + dy * dy || 1;
      const s = span(Math.min(ax, ax + dx) - R, Math.min(ay, ay + dy) - R, Math.max(ax, ax + dx) + R, Math.max(ay, ay + dy) + R);
      for (let y = s[1]; y <= s[3]; y++) {
        for (let x = s[0]; x <= s[2]; x++) {
          let t = ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ox = x + 0.5 - ax - dx * t, oy = y + 0.5 - ay - dy * t, r = ra + (rb - ra) * t;
          const d = (ox * ox + oy * oy) / (r * r), k = y * S + x;
          if (d > 1 || (zgen[k] === gen && zbuf[k] <= d)) continue;
          zgen[k] = gen; zbuf[k] = d;
          if (flat) { g[k] = flat; continue; }
          const lam = -0.5 * ox / r - 0.6 * oy / r + 0.62 * Math.sqrt(1 - d);
          let v = 0.2 + 0.7 * (lam > 0 ? lam : 0) + (bias || 0);
          if (lam > 0.88) v += (lam - 0.88) * (1 + m.g * 4);
          g[k] = mc(m, v, x, y);
        }
      }
    }
  }
  // 面取りつきの多角形  o: b=明るさ補正 bv=面取り幅 gr=陰影の傾き
  function poly(p, m, o) {
    const q = p.map(v => [U(v[0]), U(v[1])]), n = q.length;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    const flat = typeof m === "string" ? col(m) : 0, s = span(a, b, c, d);
    const bias = o && o.b || 0, bw = (o && o.bv !== undefined ? o.bv : 1.3) * Z, gr = o && o.gr !== undefined ? o.gr : 0.3;
    for (let y = s[1]; y <= s[3]; y++) {
      const ly = y + 0.5, xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const from = Math.max(s[0], Math.ceil(xs[k] - 0.5)), to = Math.min(s[2], Math.floor(xs[k + 1] - 0.5));
        for (let x = from; x <= to; x++) {
          if (flat) { g[y * S + x] = flat; continue; }
          const lx = x + 0.5;
          let v = 0.6 + bias - gr * ((lx - a) / (c - a || 1) + (ly - b) / (d - b || 1) - 1) * 0.6;
          if (bw > 0) {
            let best = bw * bw, ox = 0, oy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const ex = q[i][0] - q[j][0], ey = q[i][1] - q[j][1];
              let t = ((lx - q[j][0]) * ex + (ly - q[j][1]) * ey) / (ex * ex + ey * ey || 1);
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const wx = q[j][0] + ex * t - lx, wy = q[j][1] + ey * t - ly, dd = wx * wx + wy * wy;
              if (dd < best) { best = dd; ox = wx; oy = wy; }
            }
            if (best < bw * bw) {
              const len = Math.sqrt(best) || 1;
              v += (-0.5 * ox - 0.65 * oy) / len * 0.34 * (1 - len / bw * 0.6);
            }
          }
          g[y * S + x] = mc(m, v, x, y);
        }
      }
    }
  }
  // 角を丸めた面取りの箱  o: r=角丸 b=明るさ補正 bv=面取り幅
  function box(x, y, w, h, m, o) {
    const x0 = (x + 3) * Z, y0 = (y + 3) * Z, x1 = (x + w + 3) * Z, y1 = (y + h + 3) * Z;
    const flat = typeof m === "string" ? col(m) : 0, s = span(x0, y0, x1, y1);
    const hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, cx = x0 + hw, cy = y0 + hh;
    const r = Math.min(hw, hh, (o && o.r !== undefined ? o.r : 0.9) * Z);
    const bias = o && o.b || 0, bw = (o && o.bv !== undefined ? o.bv : 1.5) * Z;
    for (let py = s[1]; py <= s[3]; py++) {
      const dy = py + 0.5 - cy;
      for (let px = s[0]; px <= s[2]; px++) {
        const dx = px + 0.5 - cx, qx = Math.abs(dx) - (hw - r), qy = Math.abs(dy) - (hh - r);
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, ol = Math.sqrt(ax * ax + ay * ay);
        const sd = ol + Math.min(Math.max(qx, qy), 0) - r;
        if (sd > 0) continue;
        if (flat) { g[py * S + px] = flat; continue; }
        let v = 0.6 + bias - (dx / hw + dy / hh) * 0.07;
        if (-sd < bw) {
          let nx = 0, ny = 0;
          if (ax && ay) { nx = ax / ol * Math.sign(dx); ny = ay / ol * Math.sign(dy); }
          else if (qx > qy) nx = Math.sign(dx);
          else ny = Math.sign(dy);
          v += (-0.5 * nx - 0.65 * ny) * 0.36 * (1 + sd / bw * 0.6);
        }
        g[py * S + px] = mc(m, v, px, py);
      }
    }
  }
  // 円柱（縦 / 横）
  function cyl(x, y, w, h, m, bias, flatAxis) {
    const x0 = (x + 3) * Z, y0 = (y + 3) * Z, x1 = (x + w + 3) * Z, y1 = (y + h + 3) * Z;
    const b = span(x0, y0, x1 - 1, y1 - 1);
    for (let py = b[1]; py <= b[3]; py++) {
      for (let px = b[0]; px <= b[2]; px++) {
        let u = flatAxis ? (py + 0.5 - y0) / (y1 - y0) * 2 - 1 : (px + 0.5 - x0) / (x1 - x0) * 2 - 1;
        u = u < -1 ? -1 : u > 1 ? 1 : u;
        const lam = -0.6 * u + 0.72 * Math.sqrt(1 - u * u);
        let v = 0.2 + 0.68 * (lam > 0 ? lam : 0) + (bias || 0);
        if (lam > 0.9) v += (lam - 0.9) * (1 + m.g * 4);
        if (u > 0.78) v += 0.1;
        g[py * S + px] = mc(m, v, px, py);
      }
    }
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round((x + 3) * Z), y0 = Math.round((y + 3) * Z);
    const x1 = Math.max(x0, Math.round((x + w + 3) * Z) - 1), y1 = Math.max(y0, Math.round((y + h + 3) * Z) - 1);
    const b = span(x0, y0, x1, y1), k = col(c);
    for (let py = b[1]; py <= b[3]; py++) for (let px = b[0]; px <= b[2]; px++) g[py * S + px] = k;
  }
  // 太さ w の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = U(x0), ay = U(y0), dx = U(x1) - ax, dy = U(y1) - ay, r = Math.max(0.55, (w || 0.8) * Z / 2);
    const L2 = dx * dx + dy * dy || 1, k = col(c);
    const b = span(Math.min(ax, ax + dx) - r, Math.min(ay, ay + dy) - r, Math.max(ax, ax + dx) + r, Math.max(ay, ay + dy) + r);
    for (let py = b[1]; py <= b[3]; py++) {
      for (let px = b[0]; px <= b[2]; px++) {
        let t = ((px + 0.5 - ax) * dx + (py + 0.5 - ay) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = px + 0.5 - ax - dx * t, oy = py + 0.5 - ay - dy * t;
        if (ox * ox + oy * oy <= r * r) g[py * S + px] = k;
      }
    }
  }
  function path(p, c, w) { for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w); }
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function ink(c) {
    return (0xff000000 | (((((c >>> 16) & 255) * 0.34 + 24) | 0) << 16) | (((((c >>> 8) & 255) * 0.24 + 8) | 0) << 8) | (((c & 255) * 0.32 + 15) | 0)) >>> 0;
  }
  function begin() {
    const L = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++;
    const save = [g, bb, L];
    g = L; bb = [S, S, -1, -1];
    return save;
  }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    const save = begin();
    fn();
    const L = save[2], b = bb;
    g = save[0]; bb = save[1]; depth--;
    if (b[2] < 0) return;
    for (let y = b[1] - 1; y <= b[3] + 1; y++) {
      for (let x = b[0] - 1; x <= b[2] + 1; x++) {
        const i = y * S + x;
        if (L[i]) g[i] = L[i];
        else if (g[i] && (L[i - 1] || L[i + 1] || L[i - S] || L[i + S])) g[i] = ink(g[i]);
      }
    }
    for (let y = b[1]; y <= b[3]; y++) L.fill(0, y * S + b[0], y * S + b[2] + 1);
    grow(b[0], b[1], b[2], b[3]);
  }
  // 一度だけ描いて使い回す部品（dx, dy は設計座標のずれ）
  function keep(key, fn, dx, dy) {
    let s = cache[key];
    if (!s) {
      const save = begin();
      fn();
      const L = save[2], at = [], cs = [], ring = [];
      g = save[0]; bb = save[1]; depth--;
      for (let i = S; i < S * S - S; i++) {
        if (L[i]) { at.push(i); cs.push(L[i]); }
        else if (L[i - 1] || L[i + 1] || L[i - S] || L[i + S]) ring.push(i);
      }
      L.fill(0);
      s = cache[key] = { at, cs, ring };
    }
    const off = Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z);
    for (const i of s.ring) { const j = i + off; if (g[j]) g[j] = ink(g[j]); }
    for (let k = 0; k < s.at.length; k++) {
      const j = s.at[k] + off;
      if (j >= 0 && j < S * S) g[j] = s.cs[k];
    }
    grow(LO, LO, HI, HI);
  }
  // ここから下は輪郭を付けない光・湯気・しぶき
  function beam(x0, y0, x1, y1, c, w) { post.push(() => line(x0, y0, x1, y1, c, w || 0.6)); }
  function dot(x, y, r, c) { post.push(() => ell(x, y, Math.max(0, r - 0.3), Math.max(0, r - 0.3), c)); }
  function pset(x, y, c) { if (x >= LO && y >= LO && x <= HI && y <= HI) g[y * S + x] = c; }
  function star(x, y, r, c, core) {
    post.push(() => {
      const cx = Math.round(U(x) - 0.5), cy = Math.round(U(y) - 0.5), n = Math.round(r * Z * 1.35) + 1;
      const a = col(c), w = col(core || "#ffffff");
      for (let k = -n; k <= n; k++) {
        const q = Math.abs(k) <= n * 0.45 ? w : a;
        pset(cx + k, cy, q); pset(cx, cy + k, q);
        if (Math.abs(k) <= n * 0.3) { pset(cx + k, cy + 1, a); pset(cx + 1, cy + k, a); pset(cx + k, cy - 1, a); pset(cx - 1, cy + k, a); }
      }
      for (let k = 1; k <= n * 0.45; k++) { pset(cx + k, cy + k, a); pset(cx - k, cy + k, a); pset(cx + k, cy - k, a); pset(cx - k, cy - k, a); }
      pset(cx, cy, w); pset(cx + 1, cy, w); pset(cx - 1, cy, w); pset(cx, cy + 1, w); pset(cx, cy - 1, w);
    });
  }
  function arc(cx, cy, r, a0, a1, c, w) {
    post.push(() => {
      const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 2.5));
      let px = cx + r * Math.cos(a0), py = cy + r * Math.sin(a0);
      for (let i = 1; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, qx = cx + r * Math.cos(a), qy = cy + r * Math.sin(a);
        line(px, py, qx, qy, c, w || 0.65);
        px = qx; py = qy;
      }
    });
  }
  // 湯気のかたまり（ふちは市松で抜く）
  function puff(x, y, r, lo, hi) {
    post.push(() => {
      const px = U(x), py = U(y), a = r * Z, c0 = col(lo), c1 = col(hi);
      for (let j = Math.floor(py - a); j <= py + a; j++) {
        for (let i = Math.floor(px - a); i <= px + a; i++) {
          const nx = (i + 0.5 - px) / a, ny = (j + 0.5 - py) / a, d = nx * nx + ny * ny;
          if (d > 1 || (d > 0.45 && ((i + j) & 1))) continue;
          pset(i, j, nx + ny < 0.1 ? c1 : c0);
        }
      }
    });
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? ink(ink(n)) : 0;
      }
    }
    g = out;
    for (const fn of post) fn();
    g = main;
    ctx.putImageData(img, 0, 0);
  }
  const K = "#251728";
  const GOLD = mat("#5e3608 #8a5412 #cf8d1e #ffcb3d #fff09a #fffbe0", "metal", 0.5);
  const WOOD = mat("#33140f #5a2a1c #8a4626 #bd6c34 #e79c55 #ffc880", "wood");
  const STEEL = mat("#2a2c42 #454a66 #737b9c #aab3cf #e6ecfb #ffffff", "metal", 0.6);
  const RED = mat("#4a0a1c #7a1228 #bd2233 #ea4138 #ff7d62 #ffb49a", "grain", 0.3);
  const WHITE = mat("#7a769c #a9a6c4 #d5d3e6 #f4f1f8 #ffffff", "grain");
  const DARK = mat("#14141f #262a3c #3e445c #636b87 #98a1bd #c6cee4", "metal", 0.4);

  const LEA = mat("#08040e #0e0a18 #161222 #231e34 #423c5c #8a86b8 #e0e4ff", null, 1.6);

  function scene(f, ph) {
    const beat = Math.floor(f / 6) % 4;
    const air = [0.6, 0, 0, 0.35, 0.8, 1][f % 6];
    function shoe(ox, oy, mode, bright) {
      let ang = 0, lift = 0;
      if (mode === 0) { ang = 0.26 * (1 - air); lift = 5 * air; }
      if (mode === 1) { ang = -0.26 * (1 - air); lift = 5 * air; }
      const pvx = mode === 1 ? ox - 14 : ox + 15, pvy = oy + 6;
      const c = Math.cos(ang), s = Math.sin(ang);
      const T = (x, y) => {
        const dx = ox + x - pvx, dy = oy + y - pvy;
        return [pvx + dx * c - dy * s, pvy + dx * s + dy * c - lift];
      };
      const P = list => list.map(p => T(p[0], p[1]));
      const L = (x0, y0, x1, y1, k, w) => { const a = T(x0, y0), b = T(x1, y1); line(a[0], a[1], b[0], b[1], k, w); };
      part(() => {
        poly(P([[-13, -19], [-2, -19], [-2, -8], [-13, -8]]), WHITE, { b: bright ? 0.14 : 0, bv: 1.4, gr: 0.7 });
        for (let x = -11; x < -2; x += 2.2) L(x, -15.6, x, -9, "#a9a6c4", 0.45);
        tube(P([[-12, -17], [-3, -17]]), 1.2, 1.2, RED);
      });
      part(() => {
        poly(P([[-16, -11], [-12, -13], [-8, -9], [-2, -11], [1, -8], [7, -5], [13, -3], [17, 0], [17, 3], [-16, 3]]), LEA, { b: -0.22, bv: 1.6 });
        tube(P([[-13, -7], [-13, 0]]), 3.6, 3.6, LEA);
        tube(P([[-10, -1], [3, -1]]), 4.6, 4.6, LEA);
        tube(P([[4, 0], [13, 0]]), 3.8, 3.4, LEA);
      });
      L(7.6, -3.2, 14, -2, "#b4b8ee", 0.9);
      L(9, -3.2, 11.6, -2.7, "#ffffff", 0.45);
      L(-15.2, -8, -15.2, -2.6, "#b4b8ee", 0.7);
      L(-9, -4, 1, -4, "#423c5c", 0.7);
      L(5.4, -4.6, 6.4, 2.6, "#423c5c", 0.45);
      for (let x = -14; x < 15; x += 2) L(x, 1.8, x + 0.8, 1.8, "#8a86b8", 0.4);
      const gx = -6 + ((f >> 1) % 12);
      L(gx, -3, gx + 1.6, -3, "#ffffff", 0.8);
      for (let i = 0; i < 3; i++) {
        L(-6 + i * 3, -9 + i * 1.3, -3 + i * 3, -7 + i * 1.3, "#d5d3e6", 0.7);
        const a = T(-6 + i * 3, -9 + i * 1.3), b = T(-3 + i * 3, -7 + i * 1.3);
        ell(a[0], a[1], 0.4, 0.4, "#ffffff"); ell(b[0], b[1], 0.4, 0.4, "#b0aacc");
      }
      part(() => {
        const k = T(-6, -10);
        ell(k[0] - 2.2, k[1] - 1, 2.4, 1.6, LEA, 0.16);
        ell(k[0] + 2.2, k[1], 2.4, 1.6, LEA, 0.1);
        ell(k[0], k[1] - 0.4, 1, 1, LEA, 0.2);
      });
      part(() => {
        poly(P([[-16, 3], [17, 3], [16, 5.2], [-16, 5.2]]), WOOD, { bv: 0.7 });
        poly(P([[-16, 5], [-8, 5], [-8, 7.2], [-16, 7.2]]), LEA, { bv: 0.6 });
        poly(P([[-16, 7], [-8, 7], [-9, 9.2], [-15, 9.2]]), STEEL, { bv: 0.8 });
        poly(P([[8, 5], [17, 4], [16, 7.2], [9, 7.2]]), STEEL, { bv: 0.8 });
        for (const [x, y] of [[-13.6, 8], [-10.4, 8], [10.6, 6], [14, 5.6]]) { const q = T(x, y); ell(q[0], q[1], 0.4, 0.4, "#454a66"); }
        L(-15, 7.4, -9, 7.4, "#ffffff", 0.45);
        L(9, 5.3, 16, 4.6, "#ffffff", 0.45);
      });
      return mode === 1 ? T(-12, 9) : T(12, 7);
    }
    keep("stage", () => {
      part(() => {
        raster(2, 33, 66, 59, (u, v, x, y) => {
          const t = (v - 33) / 27, l = 13 - 11 * t, r = 63 + 3 * t;
          if (u < l || u > r) return 0;
          const q = (u - 34) / (r - l);
          const row = Math.floor((v - 33) / 5.4), seam = (v - 33) % 5.4;
          const jx = (u + row * 7.3) % 19;
          let s = 0.56 + (h2(row, Math.floor((u + row * 7.3) / 19)) - 0.5) * 0.16 - q * q * 0.5;
          if (seam < 0.55 || jx < 0.5) s -= 0.28;
          else if (seam < 1.1) s += 0.14;
          return mc(WOOD, s, x, y);
        });
        line(13.4, 33.4, 62.6, 33.4, "#e79c55", 0.6);
        box(2, 59, 65, 5.2, WOOD, { r: 0.8, b: -0.3 });
        line(3, 60, 66, 60, "#bd6c34", 0.55);
      });
    });
    ell(43, 41, 16, 1.8, "#5a2a1c");
    ell(24, 58, 16, 1.8, "#5a2a1c");
    const back = beat >= 2 ? beat - 2 : -1;
    const front = beat < 2 ? beat : -1;
    const a = shoe(43, 31, back, false);
    const b = shoe(24, 49, front, true);
    const hit = front >= 0 ? b : a;
    const t = f % 6;
    if (t >= 1 && t <= 4) {
      const r = 3 + t * 1.5;
      const c = beat % 2 ? "#fff4b0" : "#d8fbff";
      arc(hit[0], hit[1], r, Math.PI * 1.06, Math.PI * 1.32, c, 0.9);
      arc(hit[0], hit[1], r, -Math.PI * 0.32, -Math.PI * 0.06, c, 0.9);
      arc(hit[0], hit[1], r + 1.3, Math.PI * 1.1, Math.PI * 1.28, c, 0.55);
      arc(hit[0], hit[1], r + 1.3, -Math.PI * 0.28, -Math.PI * 0.1, c, 0.55);
      if (t < 3) star(hit[0], Math.min(62, hit[1] + 1), 2, "#ffb200", "#fff7c0");
    }
    [[9, 22, 0], [20, 17, 8], [59, 53, 16]].forEach(n => {
      const k = (f + n[2]) % 24;
      const y = n[1] - k / 4;
      beam(n[0] + 2.2, y - 5, n[0] + 2.2, y + 0.4, "#7a58c8", 0.7);
      beam(n[0] + 2.2, y - 5, n[0] + 4.6, y - 3.4, "#7a58c8", 1.1);
      dot(n[0] + 0.9, y + 0.5, 1.4, "#7a58c8");
      dot(n[0] + 0.4, y, 0.45, "#c4b0f4");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    main.fill(0);
    post.length = 0;
    g = main;
    bb = [S, S, -1, -1];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return tap_shoes_hi;
},
function(){
const gulper_eel_hi = (() => {
  // 大口のフウセンウナギ
  const S = 164, Z = S / 68, LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lm = new Uint8Array(S * S);
  const lv = new Float32Array(S * S);
  const post = [];
  const mats = [null];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const INK = hex("#1b0f22"), WHITE = hex("#ffffff");
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, px, py) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi % px, x1 = (xi + 1) % px, y0 = yi % py, y1 = (yi + 1) % py;
    const a = hash(x0, y0), b = hash(x1, y0), c = hash(x0, y1), d = hash(x1, y1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const texCache = {};
  function texture(kind) {
    if (texCache[kind]) return texCache[kind];
    const t = new Float32Array(16384);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const h = hash(x + 11, y + 37) - 0.5;
        let v = 0;
        if (kind === "grain") v = h * 0.8 + (vnoise(x / 4, y / 4, 32, 32) - 0.5) * 1.2;
        else if (kind === "soft") v = (vnoise(x / 16, y / 16, 8, 8) - 0.5) * 1.4 + (vnoise(x / 6.4, y / 6.4, 20, 20) - 0.5) * 0.7;
        else if (kind === "stone") v = (vnoise(x / 8, y / 8, 16, 16) - 0.5) * 1.6 + (vnoise(x / 3.2, y / 3.2, 40, 40) - 0.5) + (h > 0.43 ? 0.9 : h < -0.43 ? -0.9 : 0);
        else if (kind === "wood" || kind === "woodv") {
          const a = kind === "wood" ? x : y, b = kind === "wood" ? y : x;
          const w = b + vnoise(a / 16, b / 16, 8, 8) * 7;
          const s = Math.sin(w * Math.PI * 2 * 18 / 128);
          v = (s > 0.72 ? -1.1 : s * 0.25) + (vnoise(a / 8, b / 2, 16, 64) - 0.5) * 0.9;
        } else if (kind === "brush") v = (vnoise(x / 16, y / 1.6, 8, 80) - 0.5) * 1.6 + h * 0.3;
        else if (kind === "cloth") v = (((x & 3) < 2) !== ((y & 3) < 2) ? 0.45 : -0.45) + h * 0.6;
        t[y * 128 + x] = v;
      }
    }
    return (texCache[kind] = t);
  }
  const C = {
    steel: ["#2c2f45", "#3a3f55", "#5b6684", "#8893b0", "#bcc6dc", "#e8eefa", "#ffffff"],
    white: ["#73739e", "#a5a8d0", "#bcc6dc", "#d8deee", "#e8eefa", "#f6f8ff", "#ffffff"],
    night: ["#151222", "#1e1b2e", "#322e4a", "#4c4a70", "#73739e", "#a5a8d0"],
    red: ["#3c0715", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62", "#ffc2ae"],
    gold: ["#4e2c0a", "#8a5412", "#cf8d1e", "#ffc22f", "#ffe25a", "#fff6ae", "#ffffff"],
    wood: ["#2c120c", "#4a2418", "#73391f", "#9d5a2c", "#c98445", "#eab373", "#ffd9a0"],
    green: ["#0a2e22", "#14503a", "#1f7a43", "#3fa64b", "#7fcb52", "#c4ec7a"],
    blue: ["#101d4a", "#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#d4f3ff", "#ffffff"],
    skin: ["#7d4632", "#b9805f", "#e3a67c", "#ffcc9e", "#ffe9cf", "#fff6ea"],
    orange: ["#5c1c08", "#a83a10", "#e2621a", "#ff9427", "#ffc163", "#ffe6b0"],
    purple: ["#1f0b30", "#3d1b52", "#663089", "#9650b8", "#c98ae0", "#efd0fb"],
    pink: ["#5a1a34", "#a8324f", "#f0668a", "#ffb0bd", "#ffe0e6"],
    straw: ["#4f4032", "#7d6a52", "#b8a27c", "#dfcda2", "#f6ecca", "#fffbe8"]
  };
  function mat(list, tex, amp) {
    const src = list.map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    mats.push({ r: r, tx: tex ? texture(tex) : null, amp: amp === undefined ? 0.12 : amp, ink: mix(src[0], INK, 0.6) });
    return mats.length - 1;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, m, v) {
    const i = y * S + x;
    lm[i] = m; lv[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;

  function ell(cx, cy, rx, ry, m, base, k) {
    if (base === undefined) base = 0.55;
    if (k === undefined) k = 0.55;
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z;
    const ya = Math.max(LO, Math.ceil(Y - RY - 0.5)), yb = Math.min(HI, Math.floor(Y + RY - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil(X - w - 0.5)), xb = Math.min(HI, Math.floor(X + w - 0.5));
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const id = typeof m === "function" ? m((x + 0.5) / Z, (y + 0.5) / Z) : m;
        if (id) put(x, y, id, base + k * (lit(nx, ny, nz) - 0.55));
      }
    }
  }
  function fill(pts, m, shade) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < a) a = p[0];
      if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1];
      if (p[1] > d) d = p[1];
    }
    const ya = Math.max(LO, Math.ceil(b * Z - 0.5)), yb = Math.min(HI, Math.floor(d * Z - 0.5));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push(((xj - xi) * (ly - yi) / (yj - yi) + xi) * Z);
      }
      xs.sort((p, q) => p - q);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(LO, Math.ceil(xs[s] - 0.5)), xb = Math.min(HI, Math.floor(xs[s + 1] - 0.5));
        for (let x = xa; x <= xb; x++) {
          const lx = (x + 0.5) / Z;
          const id = typeof m === "function" ? m(lx, ly) : m;
          if (id) put(x, y, id, shade(lx, ly, a, b, c, d));
        }
      }
    }
  }
  function poly(pts, m, base) {
    if (base === undefined) base = 0.55;
    fill(pts, m, (x, y, a, b, c, d) => base - 0.14 * ((x - a) / (c - a || 1) - 0.5) - 0.3 * ((y - b) / (d - b || 1) - 0.5));
  }
  function cylp(pts, m, x0, x1, base) {
    if (base === undefined) base = 0.9;
    fill(pts, m, (x) => base - Math.abs(clamp((x - x0) / (x1 - x0)) - 0.32) * 0.95);
  }
  const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function rect(x, y, w, h, m, base) { poly(quad(x, y, w, h), m, base); }
  function cylr(x, y, w, h, m, base) { cylp(quad(x, y, w, h), m, x, x + w, base); }
  function rbox(x, y, w, h, r, m, base) {
    const p = [];
    const cs = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.1416]];
    for (const q of cs) for (let k = 0; k <= 4; k++) p.push([q[0] + Math.cos(q[2] + k * 0.3927) * r, q[1] + Math.sin(q[2] + k * 0.3927) * r]);
    poly(p, m, base);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, base) {
    if (base === undefined) base = 0.55;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const xa = Math.max(LO, Math.floor((Math.min(x0, x1) - R) * Z)), xb = Math.min(HI, Math.ceil((Math.max(x0, x1) + R) * Z));
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - R) * Z)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + R) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        const id = typeof m === "function" ? m(lx, ly, t) : m;
        if (id) put(x, y, id, base + 0.55 * (lit(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) - 0.55));
      }
    }
  }
  function path(pts, r, m, base) {
    for (let k = 0; k + 1 < pts.length; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r, r, m, base);
  }
  // 部品を確定する。縁の面取り陰影、質感、色付き輪郭をまとめてかける
  function done(line, ox, oy, bevel) {
    if (bx1 < bx0) return;
    if (bevel === undefined) bevel = 1;
    ox = Math.round(ox || 0); oy = Math.round(oy || 0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        const id = lm[i];
        if (!id) continue;
        const M = mats[id];
        let v = lv[i];
        if (!lm[i - S - 1] || !lm[i - S]) v += 0.17 * bevel;
        else if (!lm[i - 3 * S - 3]) v += 0.08 * bevel;
        if (!lm[i + S + 1] || !lm[i + S]) v -= 0.22 * bevel;
        else if (!lm[i + 3 * S + 3]) v -= 0.13 * bevel;
        else if (!lm[i + 6 * S + 5]) v -= 0.05 * bevel;
        if (M.tx) v += M.tx[(((y - oy) & 127) << 7) | ((x - ox) & 127)] * M.amp;
        const k = (v * 23 + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16) | 0;
        fb[i] = M.r[k < 0 ? 0 : k > 23 ? 23 : k];
      }
    }
    if (line !== false) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1, i = y * S + bx0 - 1; x <= bx1 + 1; x++, i++) {
          if (lm[i]) continue;
          const id = lm[i - S] || lm[i - 1] || lm[i + 1] || lm[i + S];
          if (id) fb[i] = line || mats[id].ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) lm.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function block(x, y, c, w, on) {
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a < LO || b < LO || a > HI || b > HI) continue;
        if (on && !fb[b * S + a]) continue;
        fb[b * S + a] = c;
      }
    }
  }
  // 以下の座標は設計座標、太さは実画素
  function dot(x, y, c, w, on) { w = w || 1; block(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w, on); }
  function stroke(x0, y0, x1, y1, c, w, on) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w, on);
  }
  function disc(cx, cy, r, c, on) {
    const X = cx * Z, Y = cy * Z, R = r * Z;
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        if ((x + 0.5 - X) * (x + 0.5 - X) + (y + 0.5 - Y) * (y + 0.5 - Y) <= R * R) block(x, y, c, 1, on);
      }
    }
  }
  function halo(cx, cy, r0, r1, c, on) {
    const X = cx * Z, Y = cy * Z, A = r0 * Z, B = r1 * Z;
    for (let y = Math.floor(Y - B); y <= Y + B; y++) {
      for (let x = Math.floor(X - B); x <= X + B; x++) {
        const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y);
        if (d < A || d > B) continue;
        if ((1 - (d - A) / (B - A)) * 13 > BAYER[((y & 3) << 2) | (x & 3)]) block(x, y, c, 1, on);
      }
    }
  }
  function gpx(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push(y * S + x, c);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    const X = Math.round(x * Z - w / 2), Y = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) gpx(X + i, Y + j, c);
  }
  function gline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w || 1);
  }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z), Y = Math.round(y * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) < R * 0.45 ? WHITE : c;
      gpx(X + k, Y, col); gpx(X, Y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) gpx(X + i, Y + j, WHITE);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    fb.fill(0);
    fn();
    const s = fb.slice();
    fb.fill(0);
    return s;
  }
  function stamp(s, dx, dy) {
    if (!dx && !dy) {
      for (let i = 0; i < s.length; i++) if (s[i]) fb[i] = s[i];
      return;
    }
    dx = dx || 0; dy = dy || 0;
    for (let y = 2; y < S - 2; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 2; x < S - 2; x++) {
        const sx = x - dx;
        if (sx >= 0 && sx < S && s[sy * S + sx]) fb[y * S + x] = s[sy * S + sx];
      }
    }
  }
  function show() {
    out.set(fb);
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  const skinD = mat(["#0b0914", "#1e1b2e", "#322e4a", "#4c4a70", "#73739e", "#a5a8d0"], "grain", 0.09);
  const belly = mat(["#08060f", "#171426", "#27233c", "#3d3a5c", "#5c5a86"], "soft", 0.14);
  const gum = mat(["#2a0412", "#6e0f1e", "#a8324f", "#d0506c", "#f0668a"], "soft", 0.16);
  const throat = mat(["#0c0210", "#22071c", "#3d0f30", "#5a1a34"], "soft", 0.1);
  const eyeW = mat(C.white), pupil = mat(C.night);
  const lamp = mat(["#a8324f", "#f0668a", "#ffb0bd", "#ffe0e6", "#ffffff"]);
  const rim = hex("#8a88bc"), pore = hex("#a5a8d0"), tooth = hex("#d4f3ff"), pink = hex("#ffb0bd"), crease = hex("#1e1b2e");
  const bA = hex("#83cdf5"), bB = hex("#d4f3ff"), bC = hex("#3f9ce0");

  function scene(f, t, ph) {
    const o = 0.5 - 0.5 * Math.cos(ph);
    const bob = Math.sin(ph) * 1.2;
    const pts = [];
    for (let k = 0; k <= 30; k++) {
      const u = k / 30;
      pts.push([34 + 25 * Math.sin(u * 2.35), 25 + bob + 34 * u * u - 4 * u + Math.sin(u * 7 - ph * 2) * 2.2 * u]);
    }
    pts.push([pts[30][0] - 6, pts[30][1] - 1 + Math.sin(ph * 2)]);
    for (let k = 0; k < 31; k++) {
      const r0 = Math.max(0.45, 5 * Math.pow(Math.max(0, 1 - k / 24), 1.3)), r1 = Math.max(0.45, 5 * Math.pow(Math.max(0, 1 - (k + 1) / 24), 1.3));
      seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r0, r1, skinD, 0.58);
    }
    done();
    for (let k = 2; k < 16; k++) dot(pts[k][0], pts[k][1] - 4 * Math.pow(1 - k / 24, 1.3) + 0.6, pore, 1, true);
    const top = 17 - 7 * o + bob, low = 40 + 3 * o + bob, bl = 42 + 13 * o + bob;
    poly([[42, 27 + bob], [30, 31 + bob], [8, low - 3], [7, low], [9, low + (bl - low) * 0.55], [13, bl - 2.5], [20, bl], [30, bl - 2], [38, bl - 9], [44, 32 + bob]], belly, 0.6);
    done();
    for (let k = 0; k < 5; k++) {
      const x = 12 + k * 5.6;
      let px = x, py = low + 1;
      for (let j = 1; j <= 6; j++) {
        const u = j / 6, qx = x + u * 5 + Math.sin(u * 3.1) * 1.6, qy = low + 1 + u * (bl - low - 3);
        stroke(px, py, qx, qy, crease, 1, true);
        stroke(px + 0.5, py, qx + 0.5, qy, mats[belly].r[15], 1, true);
        px = qx; py = qy;
      }
    }
    poly([[8, top + 3], [30, 24 + bob], [38, 29 + bob], [30, 32 + bob + o * 2], [9, low - 2]], (x) => x < 17 ? gum : x < 26 ? gum : throat, 0.5);
    done();
    poly([[20, 24 + bob], [36, 29 + bob], [29, 31 + bob + o * 2], [19, 30 + bob]], throat, 0.4);
    done(false);
    seg(15, low - 6, 30, 31 + bob + o * 3, 1.2 + o, 2.6, gum, 0.66);
    done();
    stroke(17, low - 7, 27, 33 + bob + o * 2, pink, 1, true);
    poly([[6, top + 2], [10, top - 1], [24, top + 1], [36, 19 + bob], [46, 24 + bob], [45, 31 + bob], [36, 31 + bob], [24, 24 + bob - 2 * o], [8, top + 5]], skinD, 0.56);
    done();
    stroke(11, top + 0.6, 22, top + 1.8, rim, 2, true);
    stroke(22, top + 1.8, 33, 19 + bob - 2 * o, rim, 1, true);
    for (let k = 0; k < 26; k++) {
      const u = hash(k, 3), x = 12 + u * 28;
      dot(x, top + 4 + u * (16 + bob - top) + hash(k, 4) * 3, k % 3 ? crease : pore, 1, true);
    }
    for (let k = 0; k < 3; k++) stroke(39 + k * 2, 23 + bob + k * 0.6, 38 + k * 2, 29 + bob, crease, 1, true);
    for (let k = 0; k < 8; k++) {
      const u = k / 7;
      const tx = 10 + u * 18, ty = top + 4.4 + u * (19 + bob - 2 * o - top);
      stroke(tx, ty, tx + 0.3, ty + 2.4 - (k % 2), tooth, k % 2 ? 1 : 2);
      const lx = 11 + u * 17, ly = low - 2.6 - u * (low - 33 - bob - 2 * o);
      stroke(lx, ly, lx - 0.3, ly - 2.2 + (k % 2), tooth, k % 2 ? 1 : 2);
    }
    ell(33, 23 + bob - o, 3.4, 3.4, eyeW, 0.8);
    done();
    ell(32.4, 23 + bob - o, 1.9, 2.1, pupil, 0.15, 0.2);
    done(false);
    disc(31.7, 22.1 + bob - o, 0.65, WHITE);
    const tip = pts[31];
    const glow = 0.5 + 0.5 * Math.sin(ph * 4);
    halo(tip[0], tip[1], 2.6, 5 + glow * 1.4, hex("#f0668a"));
    ell(tip[0], tip[1], 2.6 + glow * 0.8, 2.6 + glow * 0.8, lamp, 0.62, 0.7);
    done(hex("#a8324f"));
    if (glow > 0.5) spark(tip[0], tip[1], 4.6, pink);
    for (let k = 0; k < 4; k++) {
      const a = (t * 2 + k / 4) % 1;
      const x = 45 + k * 4.6 + Math.sin(a * 9) * 1.5, y = 26 - a * 17;
      const r = 0.5 + (k % 2) * 0.45;
      for (let j = 0; j < 12; j++) glint(x + Math.cos(j * 0.524) * r, y + Math.sin(j * 0.524) * r, j < 6 ? bC : bA, 1);
      glint(x - r * 0.4, y - r * 0.4, bB, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return gulper_eel_hi;
},
function(){
const plaster_trowel_hi = (() => {
  // 左官のこて板
  const S = 164, Z = S / 68, LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lm = new Uint8Array(S * S);
  const lv = new Float32Array(S * S);
  const post = [];
  const mats = [null];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const INK = hex("#1b0f22"), WHITE = hex("#ffffff");
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, px, py) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi % px, x1 = (xi + 1) % px, y0 = yi % py, y1 = (yi + 1) % py;
    const a = hash(x0, y0), b = hash(x1, y0), c = hash(x0, y1), d = hash(x1, y1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const texCache = {};
  function texture(kind) {
    if (texCache[kind]) return texCache[kind];
    const t = new Float32Array(16384);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const h = hash(x + 11, y + 37) - 0.5;
        let v = 0;
        if (kind === "grain") v = h * 0.8 + (vnoise(x / 4, y / 4, 32, 32) - 0.5) * 1.2;
        else if (kind === "soft") v = (vnoise(x / 16, y / 16, 8, 8) - 0.5) * 1.4 + (vnoise(x / 6.4, y / 6.4, 20, 20) - 0.5) * 0.7;
        else if (kind === "stone") v = (vnoise(x / 8, y / 8, 16, 16) - 0.5) * 1.6 + (vnoise(x / 3.2, y / 3.2, 40, 40) - 0.5) + (h > 0.43 ? 0.9 : h < -0.43 ? -0.9 : 0);
        else if (kind === "wood" || kind === "woodv") {
          const a = kind === "wood" ? x : y, b = kind === "wood" ? y : x;
          const w = b + vnoise(a / 16, b / 16, 8, 8) * 7;
          const s = Math.sin(w * Math.PI * 2 * 18 / 128);
          v = (s > 0.72 ? -1.1 : s * 0.25) + (vnoise(a / 8, b / 2, 16, 64) - 0.5) * 0.9;
        } else if (kind === "brush") v = (vnoise(x / 16, y / 1.6, 8, 80) - 0.5) * 1.6 + h * 0.3;
        else if (kind === "cloth") v = (((x & 3) < 2) !== ((y & 3) < 2) ? 0.45 : -0.45) + h * 0.6;
        t[y * 128 + x] = v;
      }
    }
    return (texCache[kind] = t);
  }
  const C = {
    steel: ["#2c2f45", "#3a3f55", "#5b6684", "#8893b0", "#bcc6dc", "#e8eefa", "#ffffff"],
    white: ["#73739e", "#a5a8d0", "#bcc6dc", "#d8deee", "#e8eefa", "#f6f8ff", "#ffffff"],
    night: ["#151222", "#1e1b2e", "#322e4a", "#4c4a70", "#73739e", "#a5a8d0"],
    red: ["#3c0715", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62", "#ffc2ae"],
    gold: ["#4e2c0a", "#8a5412", "#cf8d1e", "#ffc22f", "#ffe25a", "#fff6ae", "#ffffff"],
    wood: ["#2c120c", "#4a2418", "#73391f", "#9d5a2c", "#c98445", "#eab373", "#ffd9a0"],
    green: ["#0a2e22", "#14503a", "#1f7a43", "#3fa64b", "#7fcb52", "#c4ec7a"],
    blue: ["#101d4a", "#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#d4f3ff", "#ffffff"],
    skin: ["#7d4632", "#b9805f", "#e3a67c", "#ffcc9e", "#ffe9cf", "#fff6ea"],
    orange: ["#5c1c08", "#a83a10", "#e2621a", "#ff9427", "#ffc163", "#ffe6b0"],
    purple: ["#1f0b30", "#3d1b52", "#663089", "#9650b8", "#c98ae0", "#efd0fb"],
    pink: ["#5a1a34", "#a8324f", "#f0668a", "#ffb0bd", "#ffe0e6"],
    straw: ["#4f4032", "#7d6a52", "#b8a27c", "#dfcda2", "#f6ecca", "#fffbe8"]
  };
  function mat(list, tex, amp) {
    const src = list.map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    mats.push({ r: r, tx: tex ? texture(tex) : null, amp: amp === undefined ? 0.12 : amp, ink: mix(src[0], INK, 0.6) });
    return mats.length - 1;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, m, v) {
    const i = y * S + x;
    lm[i] = m; lv[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;

  function ell(cx, cy, rx, ry, m, base, k) {
    if (base === undefined) base = 0.55;
    if (k === undefined) k = 0.55;
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z;
    const ya = Math.max(LO, Math.ceil(Y - RY - 0.5)), yb = Math.min(HI, Math.floor(Y + RY - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil(X - w - 0.5)), xb = Math.min(HI, Math.floor(X + w - 0.5));
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const id = typeof m === "function" ? m((x + 0.5) / Z, (y + 0.5) / Z) : m;
        if (id) put(x, y, id, base + k * (lit(nx, ny, nz) - 0.55));
      }
    }
  }
  function fill(pts, m, shade) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < a) a = p[0];
      if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1];
      if (p[1] > d) d = p[1];
    }
    const ya = Math.max(LO, Math.ceil(b * Z - 0.5)), yb = Math.min(HI, Math.floor(d * Z - 0.5));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push(((xj - xi) * (ly - yi) / (yj - yi) + xi) * Z);
      }
      xs.sort((p, q) => p - q);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(LO, Math.ceil(xs[s] - 0.5)), xb = Math.min(HI, Math.floor(xs[s + 1] - 0.5));
        for (let x = xa; x <= xb; x++) {
          const lx = (x + 0.5) / Z;
          const id = typeof m === "function" ? m(lx, ly) : m;
          if (id) put(x, y, id, shade(lx, ly, a, b, c, d));
        }
      }
    }
  }
  function poly(pts, m, base) {
    if (base === undefined) base = 0.55;
    fill(pts, m, (x, y, a, b, c, d) => base - 0.14 * ((x - a) / (c - a || 1) - 0.5) - 0.3 * ((y - b) / (d - b || 1) - 0.5));
  }
  function cylp(pts, m, x0, x1, base) {
    if (base === undefined) base = 0.9;
    fill(pts, m, (x) => base - Math.abs(clamp((x - x0) / (x1 - x0)) - 0.32) * 0.95);
  }
  const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function rect(x, y, w, h, m, base) { poly(quad(x, y, w, h), m, base); }
  function cylr(x, y, w, h, m, base) { cylp(quad(x, y, w, h), m, x, x + w, base); }
  function rbox(x, y, w, h, r, m, base) {
    const p = [];
    const cs = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.1416]];
    for (const q of cs) for (let k = 0; k <= 4; k++) p.push([q[0] + Math.cos(q[2] + k * 0.3927) * r, q[1] + Math.sin(q[2] + k * 0.3927) * r]);
    poly(p, m, base);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, base) {
    if (base === undefined) base = 0.55;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const xa = Math.max(LO, Math.floor((Math.min(x0, x1) - R) * Z)), xb = Math.min(HI, Math.ceil((Math.max(x0, x1) + R) * Z));
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - R) * Z)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + R) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        const id = typeof m === "function" ? m(lx, ly, t) : m;
        if (id) put(x, y, id, base + 0.55 * (lit(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) - 0.55));
      }
    }
  }
  function path(pts, r, m, base) {
    for (let k = 0; k + 1 < pts.length; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r, r, m, base);
  }
  // 部品を確定する。縁の面取り陰影、質感、色付き輪郭をまとめてかける
  function done(line, ox, oy, bevel) {
    if (bx1 < bx0) return;
    if (bevel === undefined) bevel = 1;
    ox = Math.round(ox || 0); oy = Math.round(oy || 0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        const id = lm[i];
        if (!id) continue;
        const M = mats[id];
        let v = lv[i];
        if (!lm[i - S - 1] || !lm[i - S]) v += 0.17 * bevel;
        else if (!lm[i - 3 * S - 3]) v += 0.08 * bevel;
        if (!lm[i + S + 1] || !lm[i + S]) v -= 0.22 * bevel;
        else if (!lm[i + 3 * S + 3]) v -= 0.13 * bevel;
        else if (!lm[i + 6 * S + 5]) v -= 0.05 * bevel;
        if (M.tx) v += M.tx[(((y - oy) & 127) << 7) | ((x - ox) & 127)] * M.amp;
        const k = (v * 23 + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16) | 0;
        fb[i] = M.r[k < 0 ? 0 : k > 23 ? 23 : k];
      }
    }
    if (line !== false) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1, i = y * S + bx0 - 1; x <= bx1 + 1; x++, i++) {
          if (lm[i]) continue;
          const id = lm[i - S] || lm[i - 1] || lm[i + 1] || lm[i + S];
          if (id) fb[i] = line || mats[id].ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) lm.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function block(x, y, c, w, on) {
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a < LO || b < LO || a > HI || b > HI) continue;
        if (on && !fb[b * S + a]) continue;
        fb[b * S + a] = c;
      }
    }
  }
  // 以下の座標は設計座標、太さは実画素
  function dot(x, y, c, w, on) { w = w || 1; block(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w, on); }
  function stroke(x0, y0, x1, y1, c, w, on) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w, on);
  }
  function disc(cx, cy, r, c, on) {
    const X = cx * Z, Y = cy * Z, R = r * Z;
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        if ((x + 0.5 - X) * (x + 0.5 - X) + (y + 0.5 - Y) * (y + 0.5 - Y) <= R * R) block(x, y, c, 1, on);
      }
    }
  }
  function halo(cx, cy, r0, r1, c, on) {
    const X = cx * Z, Y = cy * Z, A = r0 * Z, B = r1 * Z;
    for (let y = Math.floor(Y - B); y <= Y + B; y++) {
      for (let x = Math.floor(X - B); x <= X + B; x++) {
        const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y);
        if (d < A || d > B) continue;
        if ((1 - (d - A) / (B - A)) * 13 > BAYER[((y & 3) << 2) | (x & 3)]) block(x, y, c, 1, on);
      }
    }
  }
  function gpx(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push(y * S + x, c);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    const X = Math.round(x * Z - w / 2), Y = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) gpx(X + i, Y + j, c);
  }
  function gline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w || 1);
  }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z), Y = Math.round(y * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) < R * 0.45 ? WHITE : c;
      gpx(X + k, Y, col); gpx(X, Y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) gpx(X + i, Y + j, WHITE);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    fb.fill(0);
    fn();
    const s = fb.slice();
    fb.fill(0);
    return s;
  }
  function stamp(s, dx, dy) {
    if (!dx && !dy) {
      for (let i = 0; i < s.length; i++) if (s[i]) fb[i] = s[i];
      return;
    }
    dx = dx || 0; dy = dy || 0;
    for (let y = 2; y < S - 2; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 2; x < S - 2; x++) {
        const sx = x - dx;
        if (sx >= 0 && sx < S && s[sy * S + sx]) fb[y * S + x] = s[sy * S + sx];
      }
    }
  }
  function show() {
    out.set(fb);
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  const brick = [mat(C.wood, "stone", 0.1), mat(["#3a1a10", "#6a3018", "#94481f", "#b86a34", "#d8935a"], "stone", 0.12), mat(["#402014", "#73391f", "#a86438", "#d0915a", "#eab373"], "stone", 0.11)];
  const mortar = mat(["#2c120c", "#4a2418", "#6b4a3a"], "grain", 0.2);
  const plaster = mat(["#8893b0", "#bcc6dc", "#d8deee", "#eef2fb", "#ffffff"], "soft", 0.15);
  const steel = mat(C.steel, "brush", 0.09);
  const metal = mat(C.steel);
  const wood = mat(C.wood, "wood", 0.13);
  const lump = mat(C.white, "soft", 0.16);
  const gloss = hex("#ffffff"), sheen = hex("#d4f3ff"), shade = hex("#a5a8d0"), rivet = hex("#3a3f55");
  const WALL = [[8, 22], [20, 18], [34, 20], [50, 16], [61, 23], [58, 34], [61, 46], [55, 60], [40, 58], [26, 61], [9, 57], [12, 44], [7, 34]];
  const bg = bake(() => {
    poly(WALL, mortar, 0.45);
    done();
    poly(WALL, (x, y) => {
      const row = Math.floor(y / 5), bx = (x + (row & 1) * 6) % 12;
      if (y % 5 < 0.6 || bx < 0.6) return 0;
      return brick[Math.floor(hash(row, Math.floor((x + (row & 1) * 6) / 12)) * 3)];
    }, 0.52);
    done(false);
    for (let k = 0; k < 40; k++) {
      const x = 10 + hash(k, 1) * 48, y = 20 + hash(k, 2) * 38;
      stroke(x, y, x + 1 + hash(k, 3), y + hash(k, 4) - 0.5, hex("#4a2418"), 1, true);
    }
    poly([[11, 34], [17, 27], [30, 24], [45, 24], [56, 29], [55, 42], [58, 50], [50, 54], [36, 52], [22, 55], [13, 50], [15, 42]], plaster, 0.66);
    done(hex("#7d6a52"));
    for (let r = 17; r <= 41; r += 4) {
      for (let k = 0; k < 120; k++) {
        const a = 3.6 + k / 120 * 2.2, x = 34 + Math.cos(a) * r, y = 66 + Math.sin(a) * r;
        if (x < 15 || x > 54 || y < 27 || y > 50 || hash(r, k >> 4) < 0.25) continue;
        dot(x, y, shade, 1, true);
        dot(x, y - 0.45, gloss, 1, true);
      }
    }
    for (const b of [[13, 53, 2.4], [52, 55, 1.6], [56, 51, 1.1], [20, 57, 1.2]]) { ell(b[0], b[1], b[2], b[2] * 0.7, lump, 0.6); done(hex("#7d6a52")); }
  });

  function scene(f, t, ph) {
    const s = Math.sin(ph);
    const tx = 34 + 13 * s, ty = 42 - 8 * Math.cos(s * 1.45);
    stamp(bg);
    const a0 = Math.atan2(ty - 66, tx - 34);
    for (let k = -40; k <= 40; k++) {
      const a = a0 + k * 0.0078, w = 1 - Math.abs(k) / 44;
      for (const r of [27, 35]) {
        const x = 34 + Math.cos(a) * r, y = 66 + Math.sin(a) * r;
        dot(x, y, gloss, w > 0.5 ? 2 : 1, true);
        dot(x, y + 1.1, sheen, 1, true);
        dot(x, y + 1.7, shade, 1, true);
      }
    }
    const tilt = s * 0.45, cs = Math.cos(tilt), sn = Math.sin(tilt);
    const R = (x, y) => [tx + x * cs - y * sn, ty + x * sn + y * cs];
    const ox = tx * Z, oy = ty * Z;
    const lineR = (a, b, c, d, col, w) => { const p = R(a, b), q = R(c, d); stroke(p[0], p[1], q[0], q[1], col, w, true); };
    poly([R(-15, -4), R(13, -5), R(17, 1), R(13, 5), R(-15, 6)], steel, 0.52);
    done(null, ox, oy);
    lineR(-14, -3, 12, -4, gloss, 1);
    lineR(-9, 4, -1, -3, gloss, 2);
    lineR(-6, 4, 2, -3, sheen, 1);
    lineR(-14, 4.6, 12, 3.8, rivet, 1);
    for (const p of [[-3, -2.4], [8, -2.4]]) { const q = R(p[0], p[1]); disc(q[0], q[1], 1, rivet); dot(q[0] - 0.3, q[1] - 0.3, gloss, 1); }
    const p = R(-3, -3), q = R(-3, -10), r = R(8, -10), w = R(8, -3);
    seg(p[0], p[1], q[0], q[1], 1.3, 1.3, metal, 0.55);
    seg(w[0], w[1], r[0], r[1], 1.3, 1.3, metal, 0.45);
    done();
    const a = R(-7, -11), b = R(11, -11);
    seg(a[0], a[1], b[0], b[1], 3, 2.6, wood, 0.62);
    done(null, ox, oy);
    lineR(-5, -12.6, 9, -12.4, mats[wood].r[21], 1);
    for (const x of [-5, 9]) lineR(x, -13.4, x, -8.8, mats[wood].r[3], 2);
    for (const c of [[-13, 6, 3.5, 2.5], [-6, 6, 4.5, 3], [2, 6, 3, 2]]) {
      const m = R(c[0], c[1]);
      ell(m[0], m[1], c[2], c[3], lump, 0.66);
    }
    done(hex("#8893b0"), ox, oy);
    if (f % 12 < 6) { const g = R(9, -2); spark(g[0], g[1], f % 12 < 3 ? 1.6 : 2.8, sheen); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return plaster_trowel_hi;
},
function(){
const filter_pitcher_hi = (() => {
  // 浄水ポット
  const S = 164, Z = S / 68, LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lm = new Uint8Array(S * S);
  const lv = new Float32Array(S * S);
  const post = [];
  const mats = [null];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const INK = hex("#1b0f22"), WHITE = hex("#ffffff");
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, px, py) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi % px, x1 = (xi + 1) % px, y0 = yi % py, y1 = (yi + 1) % py;
    const a = hash(x0, y0), b = hash(x1, y0), c = hash(x0, y1), d = hash(x1, y1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const texCache = {};
  function texture(kind) {
    if (texCache[kind]) return texCache[kind];
    const t = new Float32Array(16384);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const h = hash(x + 11, y + 37) - 0.5;
        let v = 0;
        if (kind === "grain") v = h * 0.8 + (vnoise(x / 4, y / 4, 32, 32) - 0.5) * 1.2;
        else if (kind === "soft") v = (vnoise(x / 16, y / 16, 8, 8) - 0.5) * 1.4 + (vnoise(x / 6.4, y / 6.4, 20, 20) - 0.5) * 0.7;
        else if (kind === "stone") v = (vnoise(x / 8, y / 8, 16, 16) - 0.5) * 1.6 + (vnoise(x / 3.2, y / 3.2, 40, 40) - 0.5) + (h > 0.43 ? 0.9 : h < -0.43 ? -0.9 : 0);
        else if (kind === "wood" || kind === "woodv") {
          const a = kind === "wood" ? x : y, b = kind === "wood" ? y : x;
          const w = b + vnoise(a / 16, b / 16, 8, 8) * 7;
          const s = Math.sin(w * Math.PI * 2 * 18 / 128);
          v = (s > 0.72 ? -1.1 : s * 0.25) + (vnoise(a / 8, b / 2, 16, 64) - 0.5) * 0.9;
        } else if (kind === "brush") v = (vnoise(x / 16, y / 1.6, 8, 80) - 0.5) * 1.6 + h * 0.3;
        else if (kind === "cloth") v = (((x & 3) < 2) !== ((y & 3) < 2) ? 0.45 : -0.45) + h * 0.6;
        t[y * 128 + x] = v;
      }
    }
    return (texCache[kind] = t);
  }
  const C = {
    steel: ["#2c2f45", "#3a3f55", "#5b6684", "#8893b0", "#bcc6dc", "#e8eefa", "#ffffff"],
    white: ["#73739e", "#a5a8d0", "#bcc6dc", "#d8deee", "#e8eefa", "#f6f8ff", "#ffffff"],
    night: ["#151222", "#1e1b2e", "#322e4a", "#4c4a70", "#73739e", "#a5a8d0"],
    red: ["#3c0715", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62", "#ffc2ae"],
    gold: ["#4e2c0a", "#8a5412", "#cf8d1e", "#ffc22f", "#ffe25a", "#fff6ae", "#ffffff"],
    wood: ["#2c120c", "#4a2418", "#73391f", "#9d5a2c", "#c98445", "#eab373", "#ffd9a0"],
    green: ["#0a2e22", "#14503a", "#1f7a43", "#3fa64b", "#7fcb52", "#c4ec7a"],
    blue: ["#101d4a", "#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#d4f3ff", "#ffffff"],
    skin: ["#7d4632", "#b9805f", "#e3a67c", "#ffcc9e", "#ffe9cf", "#fff6ea"],
    orange: ["#5c1c08", "#a83a10", "#e2621a", "#ff9427", "#ffc163", "#ffe6b0"],
    purple: ["#1f0b30", "#3d1b52", "#663089", "#9650b8", "#c98ae0", "#efd0fb"],
    pink: ["#5a1a34", "#a8324f", "#f0668a", "#ffb0bd", "#ffe0e6"],
    straw: ["#4f4032", "#7d6a52", "#b8a27c", "#dfcda2", "#f6ecca", "#fffbe8"]
  };
  function mat(list, tex, amp) {
    const src = list.map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    mats.push({ r: r, tx: tex ? texture(tex) : null, amp: amp === undefined ? 0.12 : amp, ink: mix(src[0], INK, 0.6) });
    return mats.length - 1;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, m, v) {
    const i = y * S + x;
    lm[i] = m; lv[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;

  function ell(cx, cy, rx, ry, m, base, k) {
    if (base === undefined) base = 0.55;
    if (k === undefined) k = 0.55;
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z;
    const ya = Math.max(LO, Math.ceil(Y - RY - 0.5)), yb = Math.min(HI, Math.floor(Y + RY - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil(X - w - 0.5)), xb = Math.min(HI, Math.floor(X + w - 0.5));
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const id = typeof m === "function" ? m((x + 0.5) / Z, (y + 0.5) / Z) : m;
        if (id) put(x, y, id, base + k * (lit(nx, ny, nz) - 0.55));
      }
    }
  }
  function fill(pts, m, shade) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < a) a = p[0];
      if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1];
      if (p[1] > d) d = p[1];
    }
    const ya = Math.max(LO, Math.ceil(b * Z - 0.5)), yb = Math.min(HI, Math.floor(d * Z - 0.5));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push(((xj - xi) * (ly - yi) / (yj - yi) + xi) * Z);
      }
      xs.sort((p, q) => p - q);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(LO, Math.ceil(xs[s] - 0.5)), xb = Math.min(HI, Math.floor(xs[s + 1] - 0.5));
        for (let x = xa; x <= xb; x++) {
          const lx = (x + 0.5) / Z;
          const id = typeof m === "function" ? m(lx, ly) : m;
          if (id) put(x, y, id, shade(lx, ly, a, b, c, d));
        }
      }
    }
  }
  function poly(pts, m, base) {
    if (base === undefined) base = 0.55;
    fill(pts, m, (x, y, a, b, c, d) => base - 0.14 * ((x - a) / (c - a || 1) - 0.5) - 0.3 * ((y - b) / (d - b || 1) - 0.5));
  }
  function cylp(pts, m, x0, x1, base) {
    if (base === undefined) base = 0.9;
    fill(pts, m, (x) => base - Math.abs(clamp((x - x0) / (x1 - x0)) - 0.32) * 0.95);
  }
  const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function rect(x, y, w, h, m, base) { poly(quad(x, y, w, h), m, base); }
  function cylr(x, y, w, h, m, base) { cylp(quad(x, y, w, h), m, x, x + w, base); }
  function rbox(x, y, w, h, r, m, base) {
    const p = [];
    const cs = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.1416]];
    for (const q of cs) for (let k = 0; k <= 4; k++) p.push([q[0] + Math.cos(q[2] + k * 0.3927) * r, q[1] + Math.sin(q[2] + k * 0.3927) * r]);
    poly(p, m, base);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, base) {
    if (base === undefined) base = 0.55;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const xa = Math.max(LO, Math.floor((Math.min(x0, x1) - R) * Z)), xb = Math.min(HI, Math.ceil((Math.max(x0, x1) + R) * Z));
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - R) * Z)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + R) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        const id = typeof m === "function" ? m(lx, ly, t) : m;
        if (id) put(x, y, id, base + 0.55 * (lit(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) - 0.55));
      }
    }
  }
  function path(pts, r, m, base) {
    for (let k = 0; k + 1 < pts.length; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r, r, m, base);
  }
  // 部品を確定する。縁の面取り陰影、質感、色付き輪郭をまとめてかける
  function done(line, ox, oy, bevel) {
    if (bx1 < bx0) return;
    if (bevel === undefined) bevel = 1;
    ox = Math.round(ox || 0); oy = Math.round(oy || 0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        const id = lm[i];
        if (!id) continue;
        const M = mats[id];
        let v = lv[i];
        if (!lm[i - S - 1] || !lm[i - S]) v += 0.17 * bevel;
        else if (!lm[i - 3 * S - 3]) v += 0.08 * bevel;
        if (!lm[i + S + 1] || !lm[i + S]) v -= 0.22 * bevel;
        else if (!lm[i + 3 * S + 3]) v -= 0.13 * bevel;
        else if (!lm[i + 6 * S + 5]) v -= 0.05 * bevel;
        if (M.tx) v += M.tx[(((y - oy) & 127) << 7) | ((x - ox) & 127)] * M.amp;
        const k = (v * 23 + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16) | 0;
        fb[i] = M.r[k < 0 ? 0 : k > 23 ? 23 : k];
      }
    }
    if (line !== false) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1, i = y * S + bx0 - 1; x <= bx1 + 1; x++, i++) {
          if (lm[i]) continue;
          const id = lm[i - S] || lm[i - 1] || lm[i + 1] || lm[i + S];
          if (id) fb[i] = line || mats[id].ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) lm.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function block(x, y, c, w, on) {
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a < LO || b < LO || a > HI || b > HI) continue;
        if (on && !fb[b * S + a]) continue;
        fb[b * S + a] = c;
      }
    }
  }
  // 以下の座標は設計座標、太さは実画素
  function dot(x, y, c, w, on) { w = w || 1; block(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w, on); }
  function stroke(x0, y0, x1, y1, c, w, on) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w, on);
  }
  function disc(cx, cy, r, c, on) {
    const X = cx * Z, Y = cy * Z, R = r * Z;
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        if ((x + 0.5 - X) * (x + 0.5 - X) + (y + 0.5 - Y) * (y + 0.5 - Y) <= R * R) block(x, y, c, 1, on);
      }
    }
  }
  function halo(cx, cy, r0, r1, c, on) {
    const X = cx * Z, Y = cy * Z, A = r0 * Z, B = r1 * Z;
    for (let y = Math.floor(Y - B); y <= Y + B; y++) {
      for (let x = Math.floor(X - B); x <= X + B; x++) {
        const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y);
        if (d < A || d > B) continue;
        if ((1 - (d - A) / (B - A)) * 13 > BAYER[((y & 3) << 2) | (x & 3)]) block(x, y, c, 1, on);
      }
    }
  }
  function gpx(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push(y * S + x, c);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    const X = Math.round(x * Z - w / 2), Y = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) gpx(X + i, Y + j, c);
  }
  function gline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w || 1);
  }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z), Y = Math.round(y * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) < R * 0.45 ? WHITE : c;
      gpx(X + k, Y, col); gpx(X, Y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) gpx(X + i, Y + j, WHITE);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    fb.fill(0);
    fn();
    const s = fb.slice();
    fb.fill(0);
    return s;
  }
  function stamp(s, dx, dy) {
    if (!dx && !dy) {
      for (let i = 0; i < s.length; i++) if (s[i]) fb[i] = s[i];
      return;
    }
    dx = dx || 0; dy = dy || 0;
    for (let y = 2; y < S - 2; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 2; x < S - 2; x++) {
        const sx = x - dx;
        if (sx >= 0 && sx < S && s[sy * S + sx]) fb[y * S + x] = s[sy * S + sx];
      }
    }
  }
  function show() {
    out.set(fb);
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  const lidB = mat(["#101d4a", "#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#d4f3ff"], "grain", 0.04);
  const glass = mat(["#3f9ce0", "#83cdf5", "#bfe4fa", "#d4f3ff", "#e8eefa", "#ffffff"]);
  const upperW = mat(["#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#bfe4fa"], "soft", 0.06);
  const lowerW = mat(["#101d4a", "#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5"], "soft", 0.07);
  const filt = mat(C.white);
  const carbon = mat(["#1e1b2e", "#3a3f55", "#5b6684", "#8893b0"], "stone", 0.25);
  const shine = hex("#ffffff"), pale = hex("#d4f3ff"), mid = hex("#83cdf5"), deep = hex("#2767b8"), slit = hex("#8893b0"), ink = hex("#1d3a7a");
  const BODY = [[8, 13], [17, 15], [49, 15], [48, 40], [46, 58], [43, 61], [19, 61], [16, 58], [15, 24]];
  const back = bake(() => {
    seg(46, 19, 57, 21, 3, 3, lidB); seg(57, 21, 59, 25, 3, 3, lidB); seg(58.5, 24, 58.5, 38, 3, 3, lidB, 0.62);
    seg(59, 37, 56, 42, 3, 3, lidB); seg(56, 42, 47, 46, 3, 2.5, lidB);
    done();
    stroke(57.2, 24, 57.2, 37, pale, 2, true);
    stroke(48, 18, 55, 19, mid, 1, true);
    cylp(BODY, glass, 8, 52, 1.0);
    done(ink);
  });
  const front = bake(() => {
    cylr(23, 18, 17, 4, filt, 0.95); done(slit);
    cylp([[26, 22], [38, 22], [37, 39], [34, 42], [30, 42], [27, 39]], filt, 26, 38, 0.98); done(slit);
    for (let y = 24.5; y < 38; y += 2.6) { stroke(27.4, y, 36.6, y, slit, 1); stroke(27.4, y + 0.5, 36.6, y + 0.5, shine, 1); }
    cylr(27, 30, 11, 4, carbon, 0.8); done(ink);
    poly([[10, 11], [20, 9], [46, 9], [51, 13], [51, 16], [14, 16]], lidB, 0.58); done();
    rbox(27, 6, 12, 3.6, 1.4, lidB, 0.68); done();
    stroke(14, 11.5, 46, 10.6, pale, 1, true);
    stroke(15, 14.4, 50, 14.4, ink, 1, true);
    stroke(29, 7, 36, 7, pale, 1, true);
    rbox(41, 11.4, 6, 2.6, 0.8, filt, 0.7); done(ink);
    disc(42.6, 12.7, 0.55, deep);
  });

  function scene(f, t, ph) {
    const rise = 0.5 - 0.5 * Math.cos(ph);
    const lower = 49 - 6 * rise, upper = 20 + 5 * rise;
    stamp(back);
    const surf = (x) => lower + Math.sin(x * 0.5 + ph * 4) * 0.8;
    cylp([[16.5, lower - 2], [47.6, lower - 2], [46, 57.6], [43, 60], [19, 60], [16.6, 57]], (x, y) => y < surf(x) ? 0 : lowerW, 14, 52, 1.02);
    done(false, 0, 0, 0.5);
    for (let x = 17; x < 47.4; x += 0.4) {
      const y = surf(x);
      dot(x, y, shine, 1); dot(x, y + 0.45, pale, 1); dot(x, y + 1, mid, 1);
    }
    cylp([[16.4, upper], [47.8, upper], [47, 32], [40, 35], [24, 35], [16.4, 32]], upperW, 14, 52, 1.12);
    done(false, 0, 0, 0.4);
    for (let x = 16.8; x < 47.4; x += 0.4) { const y = upper + Math.sin(x * 0.7 - ph * 3) * 0.25; dot(x, y, shine, 1); dot(x, y + 0.5, pale, 1); }
    stamp(front);
    for (let k = 0; k < 3; k++) {
      const a = (t * 4 + k / 3) % 1;
      const y = 43 + (lower - 43) * a * a;
      if (a < 0.84) {
        disc(32, y, 0.95, mid); disc(32, y + 0.25, 0.65, deep);
        stroke(32, y - 2.2 - a, 32, y - 0.8, mid, 1);
        dot(31.7, y - 0.3, shine, 1);
      } else {
        const d = (a - 0.84) * 30;
        for (const s of [-1, 1]) {
          dot(32 + s * (1.5 + d), lower - 1 - d * 0.3, pale, 2);
          stroke(32 + s * (2 + d * 1.4), lower + 0.4, 32 + s * (3.6 + d * 1.4), lower + 0.4, shine, 1);
        }
      }
    }
    for (let k = 0; k < 7; k++) {
      const a = (t * 2 + k / 7) % 1;
      const x = 20 + k * 3.9 + Math.sin(a * 8 + k) * 0.8, y = 58 - a * (56 - lower);
      const r = k % 3 === 0 ? 0.8 : 0.45;
      disc(x, y, r, pale); if (r > 0.6) { disc(x + 0.15, y + 0.15, 0.4, mid); dot(x - 0.3, y - 0.3, shine, 1); }
    }
    stroke(18.6, 19, 18.6, 45, shine, 2);
    stroke(20.6, 19, 20.6, 31, shine, 1);
    stroke(18.6, 49, 18.8, 55, pale, 2);
    stroke(45.2, 18, 44.2, 40, pale, 1);
    for (let y = 46; y < 58; y += 3) stroke(43, y, 45.6, y, pale, 1);
    stroke(20, 59.2, 42, 59.2, pale, 1);
    if (f % 24 < 8) spark(18.8, 23 + (f < 24 ? 0 : 20), f % 24 < 4 ? 2.6 : 1.6, pale);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return filter_pitcher_hi;
},
function(){
const steam_burst_hi = (() => {
  // 噴き出す蒸気の一撃
  const S = 164, Z = S / 68, LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lm = new Uint8Array(S * S);
  const lv = new Float32Array(S * S);
  const post = [];
  const mats = [null];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const INK = hex("#1b0f22"), WHITE = hex("#ffffff");
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, px, py) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi % px, x1 = (xi + 1) % px, y0 = yi % py, y1 = (yi + 1) % py;
    const a = hash(x0, y0), b = hash(x1, y0), c = hash(x0, y1), d = hash(x1, y1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const texCache = {};
  function texture(kind) {
    if (texCache[kind]) return texCache[kind];
    const t = new Float32Array(16384);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const h = hash(x + 11, y + 37) - 0.5;
        let v = 0;
        if (kind === "grain") v = h * 0.8 + (vnoise(x / 4, y / 4, 32, 32) - 0.5) * 1.2;
        else if (kind === "soft") v = (vnoise(x / 16, y / 16, 8, 8) - 0.5) * 1.4 + (vnoise(x / 6.4, y / 6.4, 20, 20) - 0.5) * 0.7;
        else if (kind === "stone") v = (vnoise(x / 8, y / 8, 16, 16) - 0.5) * 1.6 + (vnoise(x / 3.2, y / 3.2, 40, 40) - 0.5) + (h > 0.43 ? 0.9 : h < -0.43 ? -0.9 : 0);
        else if (kind === "wood" || kind === "woodv") {
          const a = kind === "wood" ? x : y, b = kind === "wood" ? y : x;
          const w = b + vnoise(a / 16, b / 16, 8, 8) * 7;
          const s = Math.sin(w * Math.PI * 2 * 18 / 128);
          v = (s > 0.72 ? -1.1 : s * 0.25) + (vnoise(a / 8, b / 2, 16, 64) - 0.5) * 0.9;
        } else if (kind === "brush") v = (vnoise(x / 16, y / 1.6, 8, 80) - 0.5) * 1.6 + h * 0.3;
        else if (kind === "cloth") v = (((x & 3) < 2) !== ((y & 3) < 2) ? 0.45 : -0.45) + h * 0.6;
        t[y * 128 + x] = v;
      }
    }
    return (texCache[kind] = t);
  }
  const C = {
    steel: ["#2c2f45", "#3a3f55", "#5b6684", "#8893b0", "#bcc6dc", "#e8eefa", "#ffffff"],
    white: ["#73739e", "#a5a8d0", "#bcc6dc", "#d8deee", "#e8eefa", "#f6f8ff", "#ffffff"],
    night: ["#151222", "#1e1b2e", "#322e4a", "#4c4a70", "#73739e", "#a5a8d0"],
    red: ["#3c0715", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62", "#ffc2ae"],
    gold: ["#4e2c0a", "#8a5412", "#cf8d1e", "#ffc22f", "#ffe25a", "#fff6ae", "#ffffff"],
    wood: ["#2c120c", "#4a2418", "#73391f", "#9d5a2c", "#c98445", "#eab373", "#ffd9a0"],
    green: ["#0a2e22", "#14503a", "#1f7a43", "#3fa64b", "#7fcb52", "#c4ec7a"],
    blue: ["#101d4a", "#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#d4f3ff", "#ffffff"],
    skin: ["#7d4632", "#b9805f", "#e3a67c", "#ffcc9e", "#ffe9cf", "#fff6ea"],
    orange: ["#5c1c08", "#a83a10", "#e2621a", "#ff9427", "#ffc163", "#ffe6b0"],
    purple: ["#1f0b30", "#3d1b52", "#663089", "#9650b8", "#c98ae0", "#efd0fb"],
    pink: ["#5a1a34", "#a8324f", "#f0668a", "#ffb0bd", "#ffe0e6"],
    straw: ["#4f4032", "#7d6a52", "#b8a27c", "#dfcda2", "#f6ecca", "#fffbe8"]
  };
  function mat(list, tex, amp) {
    const src = list.map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    mats.push({ r: r, tx: tex ? texture(tex) : null, amp: amp === undefined ? 0.12 : amp, ink: mix(src[0], INK, 0.6) });
    return mats.length - 1;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, m, v) {
    const i = y * S + x;
    lm[i] = m; lv[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;

  function ell(cx, cy, rx, ry, m, base, k) {
    if (base === undefined) base = 0.55;
    if (k === undefined) k = 0.55;
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z;
    const ya = Math.max(LO, Math.ceil(Y - RY - 0.5)), yb = Math.min(HI, Math.floor(Y + RY - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil(X - w - 0.5)), xb = Math.min(HI, Math.floor(X + w - 0.5));
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const id = typeof m === "function" ? m((x + 0.5) / Z, (y + 0.5) / Z) : m;
        if (id) put(x, y, id, base + k * (lit(nx, ny, nz) - 0.55));
      }
    }
  }
  function fill(pts, m, shade) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < a) a = p[0];
      if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1];
      if (p[1] > d) d = p[1];
    }
    const ya = Math.max(LO, Math.ceil(b * Z - 0.5)), yb = Math.min(HI, Math.floor(d * Z - 0.5));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push(((xj - xi) * (ly - yi) / (yj - yi) + xi) * Z);
      }
      xs.sort((p, q) => p - q);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(LO, Math.ceil(xs[s] - 0.5)), xb = Math.min(HI, Math.floor(xs[s + 1] - 0.5));
        for (let x = xa; x <= xb; x++) {
          const lx = (x + 0.5) / Z;
          const id = typeof m === "function" ? m(lx, ly) : m;
          if (id) put(x, y, id, shade(lx, ly, a, b, c, d));
        }
      }
    }
  }
  function poly(pts, m, base) {
    if (base === undefined) base = 0.55;
    fill(pts, m, (x, y, a, b, c, d) => base - 0.14 * ((x - a) / (c - a || 1) - 0.5) - 0.3 * ((y - b) / (d - b || 1) - 0.5));
  }
  function cylp(pts, m, x0, x1, base) {
    if (base === undefined) base = 0.9;
    fill(pts, m, (x) => base - Math.abs(clamp((x - x0) / (x1 - x0)) - 0.32) * 0.95);
  }
  const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function rect(x, y, w, h, m, base) { poly(quad(x, y, w, h), m, base); }
  function cylr(x, y, w, h, m, base) { cylp(quad(x, y, w, h), m, x, x + w, base); }
  function rbox(x, y, w, h, r, m, base) {
    const p = [];
    const cs = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.1416]];
    for (const q of cs) for (let k = 0; k <= 4; k++) p.push([q[0] + Math.cos(q[2] + k * 0.3927) * r, q[1] + Math.sin(q[2] + k * 0.3927) * r]);
    poly(p, m, base);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, base) {
    if (base === undefined) base = 0.55;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const xa = Math.max(LO, Math.floor((Math.min(x0, x1) - R) * Z)), xb = Math.min(HI, Math.ceil((Math.max(x0, x1) + R) * Z));
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - R) * Z)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + R) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        const id = typeof m === "function" ? m(lx, ly, t) : m;
        if (id) put(x, y, id, base + 0.55 * (lit(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) - 0.55));
      }
    }
  }
  function path(pts, r, m, base) {
    for (let k = 0; k + 1 < pts.length; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r, r, m, base);
  }
  // 部品を確定する。縁の面取り陰影、質感、色付き輪郭をまとめてかける
  function done(line, ox, oy, bevel) {
    if (bx1 < bx0) return;
    if (bevel === undefined) bevel = 1;
    ox = Math.round(ox || 0); oy = Math.round(oy || 0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        const id = lm[i];
        if (!id) continue;
        const M = mats[id];
        let v = lv[i];
        if (!lm[i - S - 1] || !lm[i - S]) v += 0.17 * bevel;
        else if (!lm[i - 3 * S - 3]) v += 0.08 * bevel;
        if (!lm[i + S + 1] || !lm[i + S]) v -= 0.22 * bevel;
        else if (!lm[i + 3 * S + 3]) v -= 0.13 * bevel;
        else if (!lm[i + 6 * S + 5]) v -= 0.05 * bevel;
        if (M.tx) v += M.tx[(((y - oy) & 127) << 7) | ((x - ox) & 127)] * M.amp;
        const k = (v * 23 + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16) | 0;
        fb[i] = M.r[k < 0 ? 0 : k > 23 ? 23 : k];
      }
    }
    if (line !== false) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1, i = y * S + bx0 - 1; x <= bx1 + 1; x++, i++) {
          if (lm[i]) continue;
          const id = lm[i - S] || lm[i - 1] || lm[i + 1] || lm[i + S];
          if (id) fb[i] = line || mats[id].ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) lm.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function block(x, y, c, w, on) {
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a < LO || b < LO || a > HI || b > HI) continue;
        if (on && !fb[b * S + a]) continue;
        fb[b * S + a] = c;
      }
    }
  }
  // 以下の座標は設計座標、太さは実画素
  function dot(x, y, c, w, on) { w = w || 1; block(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w, on); }
  function stroke(x0, y0, x1, y1, c, w, on) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w, on);
  }
  function disc(cx, cy, r, c, on) {
    const X = cx * Z, Y = cy * Z, R = r * Z;
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        if ((x + 0.5 - X) * (x + 0.5 - X) + (y + 0.5 - Y) * (y + 0.5 - Y) <= R * R) block(x, y, c, 1, on);
      }
    }
  }
  function halo(cx, cy, r0, r1, c, on) {
    const X = cx * Z, Y = cy * Z, A = r0 * Z, B = r1 * Z;
    for (let y = Math.floor(Y - B); y <= Y + B; y++) {
      for (let x = Math.floor(X - B); x <= X + B; x++) {
        const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y);
        if (d < A || d > B) continue;
        if ((1 - (d - A) / (B - A)) * 13 > BAYER[((y & 3) << 2) | (x & 3)]) block(x, y, c, 1, on);
      }
    }
  }
  function gpx(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push(y * S + x, c);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    const X = Math.round(x * Z - w / 2), Y = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) gpx(X + i, Y + j, c);
  }
  function gline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w || 1);
  }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z), Y = Math.round(y * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) < R * 0.45 ? WHITE : c;
      gpx(X + k, Y, col); gpx(X, Y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) gpx(X + i, Y + j, WHITE);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    fb.fill(0);
    fn();
    const s = fb.slice();
    fb.fill(0);
    return s;
  }
  function stamp(s, dx, dy) {
    if (!dx && !dy) {
      for (let i = 0; i < s.length; i++) if (s[i]) fb[i] = s[i];
      return;
    }
    dx = dx || 0; dy = dy || 0;
    for (let y = 2; y < S - 2; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 2; x < S - 2; x++) {
        const sx = x - dx;
        if (sx >= 0 && sx < S && s[sy * S + sx]) fb[y * S + x] = s[sy * S + sx];
      }
    }
  }
  function show() {
    out.set(fb);
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 24;
  const steam = mat(["#8893b0", "#bcc6dc", "#d8deee", "#eef2fb", "#ffffff", "#ffffff"], "soft", 0.11);
  const steamOld = mat(["#73739e", "#a5a8d0", "#bcc6dc", "#d8deee", "#eef2fb"], "soft", 0.13);
  const jet = mat(["#bcc6dc", "#e8eefa", "#ffffff"], "woodv", 0.14);
  const brass = mat(C.gold, "brush", 0.08);
  const brass2 = mat(C.gold);
  const hole = mat(["#1a0a06", "#4a2418", "#73391f"]);
  const mist = hex("#e8eefa"), wE = hex("#83cdf5"), wQ = hex("#d4f3ff"), wD = hex("#3f9ce0"), dk = hex("#8a5412"), lt = hex("#fff6ae"), curl = hex("#a5a8d0");

  function scene(f, t, ph) {
    const puffs = [];
    for (let k = 0; k < 15; k++) {
      const age = (t + k / 15) % 1;
      const lane = (k * 7) % 5 - 2;
      const ang = -Math.PI / 2 + lane * 0.4 + Math.sin(k * 3.1) * 0.12;
      const dist = 4 + 33 * Math.pow(age, 0.75);
      const r = age < 0.7 ? 2.5 + age * 8.5 : 8.4 * (1 - age) / 0.3;
      puffs.push({ k: k, age: age, x: 34 + Math.cos(ang) * dist * 0.92, y: 47 + Math.sin(ang) * dist, r: r });
    }
    puffs.sort((a, b) => b.age - a.age);
    for (const p of puffs) {
      if (p.r < 1.2) continue;
      const m = p.age < 0.6 ? steam : steamOld;
      const r = p.r;
      ell(p.x, p.y, r * 0.88, r * 0.8, m, 0.7);
      for (let j = 0; j < 5; j++) {
        const a = j * 1.2566 + p.k + p.age * 1.5;
        ell(p.x + Math.cos(a) * r * 0.52, p.y + Math.sin(a) * r * 0.46, r * 0.5, r * 0.47, m, 0.66);
      }
      done(hex("#8893b0"), p.x * Z, p.y * Z);
      if (r > 3) {
        for (let j = 0; j <= 14; j++) {
          const a = 0.3 + j / 14 * 1.8 + (p.k % 3) * 0.3;
          dot(p.x + Math.cos(a) * r * 0.55, p.y + Math.sin(a) * r * 0.5, curl, 1, true);
        }
        disc(p.x - r * 0.35, p.y - r * 0.38, r * 0.14, WHITE, true);
      }
    }
    poly([[29, 50], [26.5, 43], [25, 36], [29, 40], [31, 39], [32, 34], [34, 30], [36, 36], [37, 39], [40, 38], [43, 35], [41, 43], [39, 50]], jet, 0.82);
    done(hex("#a5a8d0"), 0, f * 7);
    for (let k = 0; k < 9; k++) {
      const a = (t * 3 + k / 9) % 1;
      const x = 34 + (k - 4) * (0.6 + a * 1.8), y = 49 - a * 16;
      gline(x, y, x + (k - 4) * 0.25, y - 2.4, k % 2 ? WHITE : mist, 1);
    }
    for (const p of puffs) {
      if (p.age > 0.68) {
        const x = p.x + (p.x - 34) * 0.15, y = p.y + (p.age - 0.68) * 24;
        glint(x, y - 1.3, wQ, 1); glint(x, y - 0.6, wE, 2); glint(x, y + 0.3, wD, 3); glint(x - 0.3, y, WHITE, 1);
      }
    }
    const shake = (f % 2) * 0.5;
    cylr(24, 52, 20, 10, brass, 0.92);
    done();
    for (let x = 27; x < 43; x += 4) { stroke(x, 55, x, 61, dk, 1, true); stroke(x + 0.5, 55, x + 0.5, 61, lt, 1, true); }
    cylr(22.5, 59.4, 23, 2.6, brass2, 0.95);
    done();
    cylp([[21, 49 + shake], [47, 49 + shake], [45, 54.4 + shake], [23, 54.4 + shake]], brass, 21, 47, 0.95);
    done();
    ell(34, 49 + shake, 13, 3.8, brass2, 0.72, 0.4);
    done();
    ell(34, 49 + shake, 6.4, 2.2, hole, 0.4);
    done();
    ell(34, 48.4 + shake, 4.4, 1.2, jet, 0.9);
    done(false);
    for (const x of [24.4, 28.5, 39.5, 43.6]) { disc(x, 52.6 + shake, 0.9, dk); dot(x - 0.3, 52.3 + shake, lt, 1); }
    stroke(24, 47.6 + shake, 29, 46 + shake, lt, 1, true);
    if (f % 12 < 5) spark(25.5, 55.5, f % 12 < 2 ? 2.6 : 1.6, lt);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return steam_burst_hi;
},
function(){
const ball_lightning_hi = (() => {
  // 漂う球電
  const S = 164, Z = S / 68, LO = 3, HI = S - 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lm = new Uint8Array(S * S);
  const lv = new Float32Array(S * S);
  const post = [];
  const mats = [null];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const INK = hex("#1b0f22"), WHITE = hex("#ffffff");
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, px, py) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi % px, x1 = (xi + 1) % px, y0 = yi % py, y1 = (yi + 1) % py;
    const a = hash(x0, y0), b = hash(x1, y0), c = hash(x0, y1), d = hash(x1, y1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const texCache = {};
  function texture(kind) {
    if (texCache[kind]) return texCache[kind];
    const t = new Float32Array(16384);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const h = hash(x + 11, y + 37) - 0.5;
        let v = 0;
        if (kind === "grain") v = h * 0.8 + (vnoise(x / 4, y / 4, 32, 32) - 0.5) * 1.2;
        else if (kind === "soft") v = (vnoise(x / 16, y / 16, 8, 8) - 0.5) * 1.4 + (vnoise(x / 6.4, y / 6.4, 20, 20) - 0.5) * 0.7;
        else if (kind === "stone") v = (vnoise(x / 8, y / 8, 16, 16) - 0.5) * 1.6 + (vnoise(x / 3.2, y / 3.2, 40, 40) - 0.5) + (h > 0.43 ? 0.9 : h < -0.43 ? -0.9 : 0);
        else if (kind === "wood" || kind === "woodv") {
          const a = kind === "wood" ? x : y, b = kind === "wood" ? y : x;
          const w = b + vnoise(a / 16, b / 16, 8, 8) * 7;
          const s = Math.sin(w * Math.PI * 2 * 18 / 128);
          v = (s > 0.72 ? -1.1 : s * 0.25) + (vnoise(a / 8, b / 2, 16, 64) - 0.5) * 0.9;
        } else if (kind === "brush") v = (vnoise(x / 16, y / 1.6, 8, 80) - 0.5) * 1.6 + h * 0.3;
        else if (kind === "cloth") v = (((x & 3) < 2) !== ((y & 3) < 2) ? 0.45 : -0.45) + h * 0.6;
        t[y * 128 + x] = v;
      }
    }
    return (texCache[kind] = t);
  }
  const C = {
    steel: ["#2c2f45", "#3a3f55", "#5b6684", "#8893b0", "#bcc6dc", "#e8eefa", "#ffffff"],
    white: ["#73739e", "#a5a8d0", "#bcc6dc", "#d8deee", "#e8eefa", "#f6f8ff", "#ffffff"],
    night: ["#151222", "#1e1b2e", "#322e4a", "#4c4a70", "#73739e", "#a5a8d0"],
    red: ["#3c0715", "#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a62", "#ffc2ae"],
    gold: ["#4e2c0a", "#8a5412", "#cf8d1e", "#ffc22f", "#ffe25a", "#fff6ae", "#ffffff"],
    wood: ["#2c120c", "#4a2418", "#73391f", "#9d5a2c", "#c98445", "#eab373", "#ffd9a0"],
    green: ["#0a2e22", "#14503a", "#1f7a43", "#3fa64b", "#7fcb52", "#c4ec7a"],
    blue: ["#101d4a", "#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#d4f3ff", "#ffffff"],
    skin: ["#7d4632", "#b9805f", "#e3a67c", "#ffcc9e", "#ffe9cf", "#fff6ea"],
    orange: ["#5c1c08", "#a83a10", "#e2621a", "#ff9427", "#ffc163", "#ffe6b0"],
    purple: ["#1f0b30", "#3d1b52", "#663089", "#9650b8", "#c98ae0", "#efd0fb"],
    pink: ["#5a1a34", "#a8324f", "#f0668a", "#ffb0bd", "#ffe0e6"],
    straw: ["#4f4032", "#7d6a52", "#b8a27c", "#dfcda2", "#f6ecca", "#fffbe8"]
  };
  function mat(list, tex, amp) {
    const src = list.map(hex), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    mats.push({ r: r, tx: tex ? texture(tex) : null, amp: amp === undefined ? 0.12 : amp, ink: mix(src[0], INK, 0.6) });
    return mats.length - 1;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, m, v) {
    const i = y * S + x;
    lm[i] = m; lv[i] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const lit = (nx, ny, nz) => -0.45 * nx - 0.55 * ny + 0.7 * nz;

  function ell(cx, cy, rx, ry, m, base, k) {
    if (base === undefined) base = 0.55;
    if (k === undefined) k = 0.55;
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z;
    const ya = Math.max(LO, Math.ceil(Y - RY - 0.5)), yb = Math.min(HI, Math.floor(Y + RY - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil(X - w - 0.5)), xb = Math.min(HI, Math.floor(X + w - 0.5));
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const id = typeof m === "function" ? m((x + 0.5) / Z, (y + 0.5) / Z) : m;
        if (id) put(x, y, id, base + k * (lit(nx, ny, nz) - 0.55));
      }
    }
  }
  function fill(pts, m, shade) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < a) a = p[0];
      if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1];
      if (p[1] > d) d = p[1];
    }
    const ya = Math.max(LO, Math.ceil(b * Z - 0.5)), yb = Math.min(HI, Math.floor(d * Z - 0.5));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push(((xj - xi) * (ly - yi) / (yj - yi) + xi) * Z);
      }
      xs.sort((p, q) => p - q);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(LO, Math.ceil(xs[s] - 0.5)), xb = Math.min(HI, Math.floor(xs[s + 1] - 0.5));
        for (let x = xa; x <= xb; x++) {
          const lx = (x + 0.5) / Z;
          const id = typeof m === "function" ? m(lx, ly) : m;
          if (id) put(x, y, id, shade(lx, ly, a, b, c, d));
        }
      }
    }
  }
  function poly(pts, m, base) {
    if (base === undefined) base = 0.55;
    fill(pts, m, (x, y, a, b, c, d) => base - 0.14 * ((x - a) / (c - a || 1) - 0.5) - 0.3 * ((y - b) / (d - b || 1) - 0.5));
  }
  function cylp(pts, m, x0, x1, base) {
    if (base === undefined) base = 0.9;
    fill(pts, m, (x) => base - Math.abs(clamp((x - x0) / (x1 - x0)) - 0.32) * 0.95);
  }
  const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  function rect(x, y, w, h, m, base) { poly(quad(x, y, w, h), m, base); }
  function cylr(x, y, w, h, m, base) { cylp(quad(x, y, w, h), m, x, x + w, base); }
  function rbox(x, y, w, h, r, m, base) {
    const p = [];
    const cs = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.1416]];
    for (const q of cs) for (let k = 0; k <= 4; k++) p.push([q[0] + Math.cos(q[2] + k * 0.3927) * r, q[1] + Math.sin(q[2] + k * 0.3927) * r]);
    poly(p, m, base);
  }
  function seg(x0, y0, x1, y1, r0, r1, m, base) {
    if (base === undefined) base = 0.55;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    const xa = Math.max(LO, Math.floor((Math.min(x0, x1) - R) * Z)), xb = Math.min(HI, Math.ceil((Math.max(x0, x1) + R) * Z));
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - R) * Z)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + R) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        const id = typeof m === "function" ? m(lx, ly, t) : m;
        if (id) put(x, y, id, base + 0.55 * (lit(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) - 0.55));
      }
    }
  }
  function path(pts, r, m, base) {
    for (let k = 0; k + 1 < pts.length; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r, r, m, base);
  }
  // 部品を確定する。縁の面取り陰影、質感、色付き輪郭をまとめてかける
  function done(line, ox, oy, bevel) {
    if (bx1 < bx0) return;
    if (bevel === undefined) bevel = 1;
    ox = Math.round(ox || 0); oy = Math.round(oy || 0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0, i = y * S + bx0; x <= bx1; x++, i++) {
        const id = lm[i];
        if (!id) continue;
        const M = mats[id];
        let v = lv[i];
        if (!lm[i - S - 1] || !lm[i - S]) v += 0.17 * bevel;
        else if (!lm[i - 3 * S - 3]) v += 0.08 * bevel;
        if (!lm[i + S + 1] || !lm[i + S]) v -= 0.22 * bevel;
        else if (!lm[i + 3 * S + 3]) v -= 0.13 * bevel;
        else if (!lm[i + 6 * S + 5]) v -= 0.05 * bevel;
        if (M.tx) v += M.tx[(((y - oy) & 127) << 7) | ((x - ox) & 127)] * M.amp;
        const k = (v * 23 + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16) | 0;
        fb[i] = M.r[k < 0 ? 0 : k > 23 ? 23 : k];
      }
    }
    if (line !== false) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1, i = y * S + bx0 - 1; x <= bx1 + 1; x++, i++) {
          if (lm[i]) continue;
          const id = lm[i - S] || lm[i - 1] || lm[i + 1] || lm[i + S];
          if (id) fb[i] = line || mats[id].ink;
        }
      }
    }
    for (let y = by0; y <= by1; y++) lm.fill(0, y * S + bx0, y * S + bx1 + 1);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }
  function block(x, y, c, w, on) {
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const a = x + i, b = y + j;
        if (a < LO || b < LO || a > HI || b > HI) continue;
        if (on && !fb[b * S + a]) continue;
        fb[b * S + a] = c;
      }
    }
  }
  // 以下の座標は設計座標、太さは実画素
  function dot(x, y, c, w, on) { w = w || 1; block(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), c, w, on); }
  function stroke(x0, y0, x1, y1, c, w, on) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w, on);
  }
  function disc(cx, cy, r, c, on) {
    const X = cx * Z, Y = cy * Z, R = r * Z;
    for (let y = Math.floor(Y - R); y <= Y + R; y++) {
      for (let x = Math.floor(X - R); x <= X + R; x++) {
        if ((x + 0.5 - X) * (x + 0.5 - X) + (y + 0.5 - Y) * (y + 0.5 - Y) <= R * R) block(x, y, c, 1, on);
      }
    }
  }
  function halo(cx, cy, r0, r1, c, on) {
    const X = cx * Z, Y = cy * Z, A = r0 * Z, B = r1 * Z;
    for (let y = Math.floor(Y - B); y <= Y + B; y++) {
      for (let x = Math.floor(X - B); x <= X + B; x++) {
        const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y);
        if (d < A || d > B) continue;
        if ((1 - (d - A) / (B - A)) * 13 > BAYER[((y & 3) << 2) | (x & 3)]) block(x, y, c, 1, on);
      }
    }
  }
  function gpx(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    post.push(y * S + x, c);
  }
  function glint(x, y, c, w) {
    w = w || 2;
    const X = Math.round(x * Z - w / 2), Y = Math.round(y * Z - w / 2);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) gpx(X + i, Y + j, c);
  }
  function gline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let k = 0; k <= n; k++) glint(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c, w || 1);
  }
  function spark(x, y, r, c) {
    const X = Math.round(x * Z), Y = Math.round(y * Z), R = Math.round(r * Z);
    for (let k = -R; k <= R; k++) {
      const col = Math.abs(k) < R * 0.45 ? WHITE : c;
      gpx(X + k, Y, col); gpx(X, Y + k, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) gpx(X + i, Y + j, WHITE);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function bake(fn) {
    fb.fill(0);
    fn();
    const s = fb.slice();
    fb.fill(0);
    return s;
  }
  function stamp(s, dx, dy) {
    if (!dx && !dy) {
      for (let i = 0; i < s.length; i++) if (s[i]) fb[i] = s[i];
      return;
    }
    dx = dx || 0; dy = dy || 0;
    for (let y = 2; y < S - 2; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 2; x < S - 2; x++) {
        const sx = x - dx;
        if (sx >= 0 && sx < S && s[sy * S + sx]) fb[y * S + x] = s[sy * S + sx];
      }
    }
  }
  function show() {
    out.set(fb);
    for (let k = 0; k < post.length; k += 2) out[post[k]] = post[k + 1];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  const outer = mat(["#1d3a7a", "#2767b8", "#3f9ce0", "#83cdf5", "#d4f3ff"], "soft", 0.22);
  const mid = mat(["#3f9ce0", "#83cdf5", "#bfe4fa", "#d4f3ff", "#ffffff"], "soft", 0.2);
  const core = mat(["#bfe4fa", "#eefbff", "#ffffff"]);
  const cQ = hex("#d4f3ff"), cE = hex("#83cdf5"), cD = hex("#3f9ce0"), cC = hex("#2767b8");

  function scene(f, t, ph) {
    const cx = 34 + 3 * Math.sin(ph), cy = 34 + 2.5 * Math.sin(ph * 2);
    let R = 14 + Math.sin(ph * 6) * 0.8;
    const pop = f >= 36 && f < 42;
    if (pop) R = 0;
    else if (f >= 42) R = 4 + (f - 42) * 1.7;
    const seed = f >> 1;
    function zig(x0, y0, x1, y1, k, amp, w, halo2) {
      let px = x0, py = y0;
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
      for (let i = 1; i <= 7; i++) {
        const u = i / 7, off = (hash(seed + k * 17, i) - 0.5) * amp * (i < 7 ? 1 : 0.3);
        const x = x0 + dx * u - dy / L * off, y = y0 + dy * u + dx / L * off;
        if (halo2) { gline(px, py + 0.8, x, y + 0.8, cC, w); gline(px, py - 0.5, x, y - 0.5, cD, w); }
        gline(px, py, x, y, i < 5 ? WHITE : cQ, w);
        px = x; py = y;
      }
    }
    if (!pop) {
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 + ph + (hash(seed, k) - 0.5) * 0.5;
        const r1 = Math.min(27, R + 9 + hash(k, seed) * 6);
        const mx = cx + Math.cos(a) * (R - 1), my = cy + Math.sin(a) * (R - 1);
        zig(mx, my, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, k, 5.5, 2, true);
        const bm = R + (r1 - R) * 0.45, b = a + (k % 2 ? 0.35 : -0.35);
        zig(cx + Math.cos(a) * bm, cy + Math.sin(a) * bm, cx + Math.cos(b) * (r1 - 1), cy + Math.sin(b) * (r1 - 1), k + 9, 3, 1, false);
        glint(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, WHITE, 3);
      }
      halo(cx, cy, R, R + 4.5, cD);
      halo(cx, cy, R, R + 2, cE);
      ell(cx, cy, R, R, outer, 0.6, 0.8);
      done(cC, cx * Z, cy * Z);
      ell(cx - 1, cy - 1, R * 0.7, R * 0.7, mid, 0.68, 0.7);
      done(false, f * 2, f);
      ell(cx - 2, cy - 2, R * 0.38, R * 0.38, core, 0.8);
      done(false);
      for (let k = 0; k < 6; k++) {
        const a = ph * 2 + k * 1.05;
        let px = cx + Math.cos(a) * R * 0.15, py = cy + Math.sin(a) * R * 0.15;
        for (let i = 1; i <= 5; i++) {
          const rr = R * (0.15 + 0.15 * i), aa = a + i * 0.24 + (hash(seed + k, i) - 0.5) * 0.4;
          const x = cx + Math.cos(aa) * rr, y = cy + Math.sin(aa) * rr;
          stroke(px, py, x, y, k % 2 ? WHITE : cQ, i < 3 ? 2 : 1, true);
          px = x; py = y;
        }
      }
      for (let k = 0; k < 24; k++) {
        const a = k * 0.2618 - ph * 3;
        if (hash(seed, k + 40) > 0.5) dot(cx + Math.cos(a) * (R - 0.8), cy + Math.sin(a) * (R - 0.8), cQ, 2, true);
      }
      if (R > 8) spark(cx - 6, cy - 6, 3, cQ);
      for (let k = 0; k < 10; k++) {
        const a = (t * 3 + k / 10) % 1, g = k * 2.4;
        glint(cx + Math.cos(g) * (R + 2 + a * 9), cy + Math.sin(g) * (R + 2 + a * 9), a < 0.5 ? cQ : cE, a < 0.5 ? 2 : 1);
      }
    } else {
      const u = (f - 36) / 6;
      for (let k = 0; k < 24; k++) {
        const a = k * Math.PI / 12;
        const r = 7 + u * 18 + (k % 2) * 3;
        gline(cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72, cx + Math.cos(a) * r, cy + Math.sin(a) * r, k % 2 ? cE : cQ, u < 0.5 ? 2 : 1);
        glint(cx + Math.cos(a) * r, cy + Math.sin(a) * r, WHITE, 2);
        const b = a + 0.13, q = r * 0.55;
        glint(cx + Math.cos(b) * q, cy + Math.sin(b) * q, cD, 2);
      }
      if (f < 39) {
        const r = 8 - (f - 36) * 2;
        halo(cx, cy, r, r + 5, cE);
        ell(cx, cy, r, r, mid, 0.8);
        done(cD);
      } else {
        for (let k = 0; k < 4; k++) spark(cx + (k % 2 ? 5 : -5), cy + (k < 2 ? -4 : 4), 2, cE);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    return show();
  };
})();
return ball_lightning_hi;
}
]);
