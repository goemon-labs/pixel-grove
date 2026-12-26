window.pixelBatch("5701-hi",[
function(){
const laser_level_hi = (() => {
  // 墨出しレーザー器　12fps・48コマ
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

  const Y = mat("#5c2e08 #9a5a0e #d98e12 #ffc423 #ffe877 #fff8c8", "grain", 0.4);
  const SIDE = mat("#4a2606 #7a4408 #9a5a0e #c4820f #e8a41c", "grain");
  const RUB = mat("#101018 #1c1e2c #30344a #4c5270", "leather");

  function scene(f, ph) {
    const o = 3 * Math.sin(ph);
    keep("legs", () => {
      tube([[34, 45], [33, 62]], 1.5, 1.1, DARK);
      tube([[31, 45], [16, 61]], 2.1, 1.3, STEEL);
      tube([[37, 45], [52, 61]], 2.1, 1.3, STEEL);
      for (const [a, b] of [[[31, 45], [16, 61]], [[37, 45], [52, 61]]]) {
        const at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        part(() => tube([at(0.46), at(0.56)], 2.4, 2.3, DARK));
        line(a[0], a[1], at(0.45)[0], at(0.45)[1], "#454a66", 0.45);
      }
      part(() => { box(13.5, 61, 6, 3, RUB); box(49.5, 61, 6, 3, RUB); box(30.5, 62, 5, 2.4, RUB); });
      part(() => box(26, 42, 17, 5, DARK));
      part(() => ell(34.5, 46, 2.6, 2.2, STEEL));
    });
    // 本体（首振りで側面が見える）
    part(() => {
      box(23 + o, 20, 22, 21, Y, { r: 2.4, bv: 2.4 });
      if (o > 0.4) box(23, 22, o + 1, 18, SIDE, { r: 1 });
      if (o < -0.4) box(44 + o, 22, 1 - o, 18, SIDE, { r: 1 });
      box(23 + o, 35.5, 22, 3.8, RUB, { r: 0.6 });
      for (let i = 0; i < 9; i++) line(24.5 + o + i * 2.3, 36, 24.5 + o + i * 2.3, 38.4, "#14141f", 0.5);
      for (const [x, y] of [[25, 33], [43, 33], [43, 22]]) { ell(x + o, y, 0.7, 0.7, STEEL); }
    });
    part(() => { box(26 + o, 16, 16, 4.4, DARK); for (let i = 0; i < 7; i++) line(28 + o + i * 2, 17, 28 + o + i * 2, 19, "#262a3c", 0.45); });
    part(() => ell(34 + o, 13, 4, 3, DARK));
    ell(34 + o, 12.3, 1.8, 1, "#c6cee4");
    // レンズ
    const cx = 34 + 2 * o, cy = 28;
    part(() => {
      ell(cx, cy, 5.8, 5.8, STEEL);
      ell(cx, cy, 4.4, 4.4, DARK, -0.15);
      ell(cx, cy, 3, 3, RED, 0.1);
      ell(cx - 1, cy - 1.2, 0.9, 0.8, "#ffd8d0");
      ell(cx + 1.2, cy + 1.3, 0.45, 0.45, "#ff9a88");
    });
    ell(27 + o, 23, 0.9, 0.9, f % 12 < 8 ? "#b8ffa8" : "#3fae52");
    box(36.5 + o, 21.5, 6.6, 3.8, "#2a4a3a", { r: 0.5 });
    rect(37.2 + o, 22.2, 5.2, 2.4, "#c9f5d0");
    line(37.6 + o, 23.4, 42 + o, 23.4, "#3fae52", 0.45);
    ell(39.8 + o, 23.4, 0.6, 0.6, "#1f7a3a");
    // 十字の光
    const t = f < 16 ? f / 15 : f < 38 ? 1 : 1 - (f - 38) / 12;
    const L = 6 + 25 * t, V = 5 + 19 * t;
    const c = f % 4 < 2 ? "#ff2a4d" : "#ff4f6a";
    const rays = [[cx - 2.4, cy, Math.max(3, cx - L), cy], [cx + 2.4, cy, Math.min(64, cx + L), cy], [cx, cy - 2.4, cx, cy - V], [cx, cy + 2.4, cx, cy + 3 + 10 * t]];
    for (const r of rays) {
      beam(r[0], r[1], r[2], r[3], c, 0.95);
      beam(r[0], r[1], r[2], r[3], "#ffb3bd", 0.3);
      dot(r[2], r[3], 0.8, "#ff7d90");
    }
    for (let k = 8; k < L; k += 6) {
      if ((k + f) % 12 < 3) { dot(cx - k, cy, 0.9, "#ffe0e4"); dot(cx + k, cy, 0.9, "#ffe0e4"); }
    }
    star(cx, cy, f % 12 < 6 ? 2 : 2.8, "#ff9aa6");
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
return laser_level_hi;
},
function(){
const gearwork_room_hi = (() => {
  // 時計塔の歯車部屋　12fps・48コマ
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

  const BRASS = mat("#4a2a0c #7a4a16 #b0741f #dda032 #ffd56a #fff2b8", "metal", 0.6);
  const COPPER = mat("#44160f #6e2e1e #a04a28 #cd6f38 #f4a064 #ffd0a0", "metal", 0.5);
  const BRICK = mat("#1f1220 #2c1a2a #43263a #5a3544 #744850 #93606a", "stone");
  const GLASS = mat("#c98a3a #f0b452 #ffd27a #ffe9a8 #fff6cf #fffdf0", "grain");

  function gear(cx, cy, R, teeth, spokes, rot, m) {
    part(() => {
      raster(cx - R - 3, cy - R - 3, cx + R + 3, cy + R + 3, (u, v, x, y) => {
        if (u < 3.6 || u > 64 || v < 3.6 || v > 60) return 0;
        const dx = u - cx, dy = v - cy, d = Math.sqrt(dx * dx + dy * dy);
        if (d > R + 2.4) return 0;
        const a = Math.atan2(dy, dx) - rot;
        const tw = Math.cos(a * teeth);
        const outer = R + Math.max(0, Math.min(1, tw * 2.4 + 0.5)) * 2.3;
        if (d > outer) return 0;
        const arm = Math.abs(Math.sin(a * spokes / 2)) * d;
        const rimIn = R - 2.7, hub = R * 0.33;
        if (d < rimIn && d > hub && arm > 1.4) return 0;
        const li = (-dx - dy) / (R * 1.5);
        let s = 0.5 + li * 0.34;
        if (d > outer - 0.7) s += li > 0 ? 0.22 : -0.22;
        else if (Math.abs(d - (R - 0.9)) < 0.35) s -= 0.22;
        else if (Math.abs(d - (R - 1.5)) < 0.3) s += 0.14;
        else if (d < rimIn + 0.6 && d > rimIn) s += li > 0 ? -0.2 : 0.2;
        else if (d < rimIn && d > hub) s += arm > 0.85 ? -0.18 : arm < 0.4 ? 0.12 : 0;
        return mc(m, s, x, y);
      });
      const h = Math.max(2, R * 0.23);
      ell(cx, cy, h, h, STEEL);
      ell(cx, cy, h * 0.4, h * 0.4, K);
      for (let i = 0; i < spokes && R > 7; i++) {
        const a = rot + i * TAU / spokes;
        ell(cx + R * 0.34 * Math.cos(a), cy + R * 0.34 * Math.sin(a), 0.4, 0.4, "#fff2b8");
      }
    });
  }

  function scene(f, ph) {
    keep("wall", () => {
      raster(4, 4, 63, 59, (u, v, x, y) => {
        const row = Math.floor((v + 0.5) / 5), off = (row & 1) * 4.5;
        const bx = (u + 40 - off) % 9, by = (v + 0.5) % 5;
        const id = h2(Math.floor((u + 40 - off) / 9), row);
        let s = 0.34 + (id - 0.5) * 0.22;
        if (by < 0.8 || bx < 0.7) s = 0.06;
        else if (by < 1.45 || bx < 1.3) s += 0.17;
        else if (by > 4.3) s -= 0.12;
        const dl = Math.hypot(u - 34, v - 21);
        if (dl < 26) s += (26 - dl) * 0.012;
        return mc(BRICK, s, x, y);
      });
    });
    // 裏返しの文字盤の光窓
    keep("dial", () => {
      ell(34, 21, 17, 17, BRASS);
      ell(34, 21, 14.6, 14.6, DARK, -0.2);
      ell(34, 21, 14, 14, GLASS, -0.22);
      ell(34, 21, 11.4, 11.4, "#c98a3a");
      ell(34, 21, 10.8, 10.8, GLASS, 0);
      for (let i = 0; i < 16; i++) {
        const a = i * TAU / 16;
        ell(34 + 15.8 * Math.cos(a), 21 + 15.8 * Math.sin(a), 0.5, 0.5, "#fff2b8");
      }
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12, r0 = i % 3 ? 11.6 : 9.6;
        line(34 + r0 * Math.cos(a), 21 + r0 * Math.sin(a), 34 + 13.4 * Math.cos(a), 21 + 13.4 * Math.sin(a), "#6e3a1a", i % 3 ? 0.7 : 1.4);
      }
    });
    ell(32, 19, 5 + Math.sin(ph * 2), 5 + Math.sin(ph * 2), "#fff6cf");
    part(() => {
      tube([[34, 21], [26, 17]], 1.1, 0.4, "#4a2418");
      tube([[34, 21], [34, 11]], 0.9, 0.3, "#4a2418");
      ell(34, 21, 1.7, 1.7, COPPER);
    });
    const t = f / N;
    gear(14, 41, 11, 12, 4, t * TAU / 4, BRASS);
    gear(27, 51, 6, 8, 4, -t * TAU / 4, COPPER);
    gear(53, 40, 10, 12, 6, -t * TAU / 3, COPPER);
    gear(56, 15, 6, 8, 4, t * TAU / 4, BRASS);
    gear(11, 13, 5, 8, 4, -t * TAU / 4, COPPER);
    // 振り子
    const sw = 0.42 * Math.sin(ph * 2);
    const bx = 39 + 17 * Math.sin(sw), by = 36 + 17 * Math.cos(sw);
    part(() => tube([[39, 36], [bx, by]], 0.8, 0.8, BRASS));
    part(() => {
      ell(bx, by, 5.2, 5.2, BRASS);
      ell(bx, by, 3.4, 3.4, BRASS, -0.18);
      ell(bx, by, 2.1, 2.1, COPPER);
    });
    keep("beam", () => {
      part(() => { box(36, 33.6, 7, 4.4, STEEL); ell(39.5, 36, 0.8, 0.8, K); });
      part(() => {
        box(4, 59, 60, 5.4, WOOD);
        for (let x = 10; x < 62; x += 12) { ell(x, 61.5, 1.1, 1.1, STEEL); ell(x, 61.5, 0.35, 0.35, K); }
      });
    });
    for (let i = 0; i < 6; i++) {
      const y = 8 + ((f + i * 8) % 48);
      dot(20 + i * 5.4 + 2 * Math.sin(ph + i), y, (f + i * 7) % 16 < 8 ? 0.65 : 0.35, "#ffe9a8");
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
return gearwork_room_hi;
},
function(){
const glowworm_cave_hi = (() => {
  // 土ボタルの光る洞窟　12fps・48コマ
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

  const ROCK = mat("#0e0c1a #1c1830 #2d2848 #433d63 #625c85 #8a84a8", "stone");
  const VOID = mat("#100e20 #17142c #1d1c3c #25284c", "stone");
  const WATER = mat("#0a1e34 #123350 #174260 #235a78 #3a7a90", "grain");
  const TH = [[13, 20, 17], [18, 14, 14], [22, 17, 22], [26, 12, 14], [30, 11, 26], [34, 12, 17], [38, 12, 28], [42, 14, 15], [46, 14, 23], [50, 18, 12], [55, 18, 20]];

  function scene(f, ph) {
    keep("back", () => {
      raster(4, 5, 64, 60, (u, v, x, y) => {
        const dx = (u - 34) / 29, dy = (v - 33) / 28, d = dx * dx + dy * dy;
        if (d > 1) return 0;
        const e = (u - 34) * (u - 34) / 440 + (v - 34) * (v - 34) / 360;
        return mc(VOID, e < 1 ? 0.55 + (1 - e) * 0.3 : 0.25, x, y);
      });
      part(() => {
        ell(34, 53, 29, 10, WATER, -0.2);
        ell(34, 54, 25, 7, WATER, -0.08);
      });
      part(() => {
        poly([[4, 26], [5, 14], [11, 8], [20, 5], [31, 3], [45, 4], [55, 8], [62, 15], [64, 27], [58, 22], [55, 16], [51, 19], [48, 12], [43, 14], [40, 9], [36, 16], [33, 10], [27, 12], [23, 19], [20, 12], [15, 15], [12, 24], [9, 20]], ROCK, { b: -0.14, bv: 2.2 });
        tube([[12, 9], [23, 6], [34, 5], [45, 6], [56, 10]], 2.2, 2.2, ROCK, -0.1);
        for (const [x, y, r] of [[14, 11, 3], [26, 7, 3.4], [44, 8, 3], [54, 12, 3.2], [8, 18, 2.6], [61, 20, 2.4]]) part(() => ell(x, y, r, r * 0.75, ROCK, -0.08));
      });
      part(() => {
        poly([[3, 30], [8, 24], [10, 36], [13, 44], [15, 52], [9, 55], [4, 46]], ROCK, { b: -0.14, bv: 2.4 });
        poly([[65, 28], [59, 24], [58, 34], [54, 45], [52, 52], [60, 55], [64, 45]], ROCK, { b: -0.24, bv: 2.4 });
      });
      part(() => ell(10, 56, 7, 5, ROCK, -0.05));
      part(() => ell(60, 57, 6, 4.5, ROCK, -0.12));
      part(() => ell(19, 60, 5, 3, ROCK, -0.05));
    });
    // 水面の映り込み
    for (let i = 0; i < 6; i++) {
      const y = 47 + i * 2.6, x = 13 + ((i * 13 + f * 0.5) % 24);
      line(x, y, x + 5, y, "#2b6d86", 0.45);
      line(x + 22, y + 1, x + 26, y + 1, "#2b6d86", 0.45);
    }
    // 光る糸としずく
    TH.forEach((t, i) => {
      const x = t[0], y0 = t[1], len = t[2];
      const sx = k => x + Math.sin(ph + i + k * 0.1) * k / len;
      for (let k = 0; k < len; k += 3) line(sx(k), y0 + k, sx(Math.min(len, k + 3)), y0 + Math.min(len, k + 3), "#3b7f8e", 0.4);
      for (let k = 2; k < len - 1; k += 3.2) ell(sx(k), y0 + k, 0.3, 0.3, (k + f) % 9 < 3 ? "#c8fff0" : "#6ccfc6");
    });
    TH.forEach((t, i) => {
      const x = t[0], y0 = t[1], len = t[2];
      for (let j = 0; j < 3; j++) {
        const k = j === 0 ? len : len * (j === 1 ? 0.6 : 0.2);
        const sx = x + Math.sin(ph + i + k * 0.1) * k / len, y = y0 + k;
        const w = Math.sin(ph * 2 - x * 0.19 - j);
        const c = w > 0.5 ? "#e8fff6" : w > -0.3 ? "#5ff5cf" : "#2fb5ad";
        ell(sx, y, w > 0.5 ? 0.9 : 0.55, w > 0.5 ? 1 : 0.7, c);
        if (w > 0.5 && j === 0) star(sx, y, 1.2, "#5ff5cf", "#ffffff");
        else if (w > -0.3) {
          dot(sx - 1.5, y, 0.25, "#2fb5ad"); dot(sx + 1.5, y, 0.25, "#2fb5ad");
          dot(sx, y + 1.7, 0.25, "#2fb5ad");
        }
        if (j < 2) {
          const ry = 63 - (y - 8) * 0.34, rx = sx + 0.8 * Math.sin(ph * 2 + ry * 0.9);
          beam(rx - (w > 0 ? 1.4 : 0.6), ry, rx + (w > 0 ? 1.4 : 0.6), ry, w > 0.5 ? "#8ff0dc" : "#2f9aa0", 0.5);
          if (w > 0.2) beam(rx - 0.5, ry + 1.2, rx + 0.5, ry + 1.2, "#2f9aa0", 0.45);
        }
      }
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
return glowworm_cave_hi;
},
function(){
const lucky_rake_hi = (() => {
  // 酉の市の縁起熊手　12fps・48コマ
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

  const BAM = mat("#4e360e #7c5a1c #b08a2c #dcb848 #f7e083 #fff6c0", "woodv", 0.2);
  const PINE = mat("#0a2c20 #14452f #1f6b3c #2f9648 #6cc55c #b4ea8a", "grain");
  const FACE = mat("#b47c68 #d9a98e #f3cdb0 #fde6d2 #fff7ec", "grain");
  const HAIR = mat("#140e1e #2e2238 #4a3a58 #6e5c80", "woodv", 0.4);

  function koban(x, y, s, f, ph) {
    const d = 1.6 * Math.sin(ph * 2 + s);
    line(x, y - 7, x + d, y - 4, "#bd2233", 0.9);
    part(() => {
      ell(x + d, y + 1, 4.2, 5.6, GOLD);
      ell(x + d, y + 1, 3.1, 4.4, GOLD, -0.14);
      for (let i = -2; i <= 2; i++) line(x + d - 2, y + 1 + i * 1.5, x + d + 2, y + 1 + i * 1.5, "#cf8d1e", 0.4);
      ell(x + d, y - 2, 1.1, 1.1, GOLD, 0.1);
      ell(x + d, y + 4, 1.1, 1.1, GOLD, 0.1);
    });
    if ((f + Math.round(s * 9)) % 24 < 4) star(x + d - 1.6, y - 1.6, 1.2, "#ffe477");
  }

  function scene(f, ph) {
    const rim = [];
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * (1 + i / 10);
      rim.push([34 + 27 * Math.cos(a), 35 + 23 * Math.sin(a)]);
    }
    keep("base", () => {
      part(() => {
        tube([[34, 50], [34, 63]], 2.5, 2.5, BAM);
        for (const y of [57, 61]) { line(31.6, y, 36.4, y, "#4e360e", 0.6); line(31.6, y + 0.8, 36.4, y + 0.8, "#f7e083", 0.4); }
      });
      part(() => {
        raster(6, 11, 62, 55, (u, v, x, y) => {
          const dx = (u - 34) / 27, dy = (v - 35) / 23;
          const inside = v <= 35 ? dx * dx + dy * dy <= 1 : Math.abs(u - 34) <= 27 * (55 - v) / 20;
          if (!inside) return 0;
          const a = Math.atan2(55 - v, u - 34), r = Math.hypot(u - 34, 55 - v);
          const stripe = Math.floor(a * 14), ring = Math.floor(r / 2.4);
          let s = ((stripe + ring) & 1) ? 0.42 : 0.62;
          s += ((a * 14 - stripe) - 0.5) * -0.2 + ((r / 2.4 - ring) < 0.2 ? -0.14 : 0);
          return mc(BAM, s - (u - 34) * 0.003, x, y);
        });
        for (let i = 1; i < 10; i++) line(34, 54, rim[i][0], rim[i][1], "#7c5a1c", 0.7);
        tube(rim, 1.7, 1.7, BAM);
      });
      part(() => {
        rim.forEach(t => {
          const s = t[0] < 33 ? -1 : t[0] > 35 ? 1 : 0;
          const hx = t[0] + s * 2, hy = t[1] - (s ? 3 : 4);
          tube([t, [hx, hy], [hx + s * 2, hy + 2], [hx + s, hy + 4]], 1.15, 0.7, BAM);
          ell(t[0], t[1], 0.8, 0.8, RED);
        });
      });
      for (const [x, y, rx, ry] of [[20, 31, 6, 5], [48, 31, 6, 5], [23, 24, 4.5, 4], [45, 24, 4.5, 4]]) {
        part(() => {
          ell(x, y, rx, ry, PINE, -0.08);
          for (let i = 0; i < 15; i++) {
            const a = i * TAU / 15;
            line(x, y, x + (rx - 0.5) * Math.cos(a), y + (ry - 0.5) * Math.sin(a), i > 7 && i < 13 ? "#6cc55c" : "#14452f", 0.4);
          }
          ell(x, y, 1, 1, GOLD);
        });
      }
      // 紅白の扇
      for (const d of [-1, 1]) {
        part(() => {
          const p = [[34, 27], [34 + d * 14, 18], [34 + d * 9, 13], [34 + d * 2, 11]];
          poly(p, d < 0 ? RED : WHITE, { bv: 0.8 });
          for (let i = 0; i < 3; i++) {
            const a = 0.18 + i * 0.3;
            const e = [p[1][0] + (p[3][0] - p[1][0]) * a, p[1][1] + (p[3][1] - p[1][1]) * a - 1];
            const e2 = [p[1][0] + (p[3][0] - p[1][0]) * (a + 0.14), p[1][1] + (p[3][1] - p[1][1]) * (a + 0.14) - 1];
            poly([[34, 27], e, e2], d < 0 ? WHITE : RED, { bv: 0 });
          }
          path([p[1], p[2], p[3]], "#ffcb3d", 0.9);
        });
      }
    });
    // 鶴
    const wing = Math.sin(ph * 2);
    part(() => {
      poly([[32, 16], [22.4, 10.6 - wing], [25, 18], [30, 21]], WHITE, { b: -0.04 });
      poly([[36, 16], [45.6, 10.6 - wing], [43, 18], [38, 21]], WHITE, { b: 0.06 });
      for (let i = 0; i < 3; i++) {
        line(24 + i * 0.9, 13 - wing + i * 1.8, 31, 17 + i, "#a9a6c4", 0.4);
        line(44 - i * 0.9, 13 - wing + i * 1.8, 37, 17 + i, "#a9a6c4", 0.4);
      }
      line(22.6, 11 - wing, 25, 14, "#33304a", 1.4); line(45.4, 11 - wing, 43, 14, "#33304a", 1.4);
    });
    part(() => {
      ell(34, 18, 4.8, 4.8, WHITE);
      tube([[34, 15], [33, 12], [33, 10], [35, 7]], 1.5, 1.3, WHITE);
      ell(36, 7, 2.5, 2.3, WHITE);
      ell(36, 5.3, 1.8, 1.1, RED);
      tube([[38, 7.6], [42.4, 9.2]], 0.7, 0.2, GOLD);
      ell(36.6, 6.9, 0.55, 0.55, K);
    });
    // お多福
    keep("face", () => {
      part(() => {
        ell(34, 32, 9.6, 10.2, FACE);
        poly([[24.5, 32], [24.5, 26], [29, 21.6], [34, 20.8], [39, 21.6], [43.5, 26], [43.5, 32], [40, 27], [36, 25], [34, 26.2], [32, 25], [28, 27]], HAIR, { bv: 1.6, b: -0.1 });
        for (const d of [-1, 1]) line(34 + d * 1, 22, 34 + d * 7, 25, "#6e5c80", 0.4);
      });
      for (const d of [-1, 1]) {
        path(curve([34 + d * 6.4, 30.2], [34 + d * 4.4, 28], [34 + d * 2.6, 30.2], 6), K, 0.8);
        path(curve([34 + d * 6, 27.6], [34 + d * 4.4, 26.4], [34 + d * 3, 27.4], 5), "#6e5c80", 0.6);
        ell(34 + d * 6, 34.8, 2.1, 1.7, "#ff8d86");
        line(34 + d * 6.6, 34, 34 + d * 5.8, 35.6, "#ffc0b4", 0.4);
      }
      ell(34, 33, 0.8, 0.9, "#d9a98e");
      poly([[31.6, 36.6], [34, 37.4], [36.4, 36.6], [35.2, 39.6], [32.8, 39.6]], RED, { bv: 0.6 });
      line(32.2, 37.8, 35.8, 37.8, "#7a1228", 0.4);
    });
    koban(17, 41, 0, f, ph);
    koban(51, 41, 1.6, f, ph);
    koban(25, 46, 3, f, ph);
    koban(43, 46, 4.4, f, ph);
    keep("tawara", () => {
      part(() => {
        ell(34, 48, 7.6, 5.2, GOLD);
        for (let i = -3; i <= 3; i++) line(34 + i * 2, 43.6 + Math.abs(i) * 0.5, 34 + i * 2, 52.4 - Math.abs(i) * 0.5, "#cf8d1e", 0.4);
        box(29.8, 43.6, 2.2, 9, RED); box(36.6, 43.6, 2.2, 9, RED);
        ell(34, 48, 2.7, 2.7, WHITE);
        ell(34, 48, 1.2, 1.2, RED);
      });
    });
    [[8, 7], [60, 7], [26, 28], [56, 54], [13, 54], [47, 5]].forEach((s, i) => {
      const t = (f + i * 8) % 24;
      if (t < 8) star(s[0], s[1], t < 2 || t > 5 ? 1 : 2.2, "#ffb200", "#fff7c0");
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
return lucky_rake_hi;
},
function(){
const shofar_hi = (() => {
  // 羊の角笛ショファル　12fps・48コマ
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

  const AMB = mat("#3b1a10 #6b3414 #a25a1c #d28a2c #f6bd55 #ffe29a #fff6d0", "grain", 0.7);
  const BORE = mat("#1c0a08 #3b1a10 #6b3414 #8a4a20", "grain");

  function scene(f, ph) {
    const bob = Math.sin(ph);
    const pts = curve([21, 27], [20, 46], [34, 52], 10).concat(curve([34, 52], [52, 60], [55, 28], 12).slice(1));
    const at = (i, k) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], c = pts[i];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      return [c[0] - dy / l * k, c[1] + dx / l * k, dx / l, dy / l];
    };
    const rad = i => 2.2 + 6.3 * i / (pts.length - 1);
    keep("horn", () => {
      part(() => {
        tube(pts, 2.2, 8.5, AMB);
        // 角の縦すじ
        for (const [s, c, w] of [[-0.55, "#ffe29a", 0.45], [-0.1, "#a25a1c", 0.35], [0.35, "#a25a1c", 0.45], [0.68, "#6b3414", 0.4]]) {
          const p = [];
          for (let i = 1; i < pts.length - 1; i++) p.push(at(i, -rad(i) * s));
          for (let i = 0; i + 1 < p.length; i += 1) if ((i + Math.round(s * 10)) % 5 !== 0) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w);
        }
        for (let i = 3; i < pts.length - 2; i += 2) {
          const r = rad(i), p = [], q = [];
          for (let j = -5; j <= 5; j++) {
            const s = j / 5.4, c = at(i, r * s), bend = 2 * (1 - s * s);
            p.push([c[0] + c[2] * bend, c[1] + c[3] * bend]);
            q.push([c[0] + c[2] * (bend + 0.9), c[1] + c[3] * (bend + 0.9)]);
          }
          path(p, "#8a4a1c", 0.7);
          path(q, "#f6bd55", 0.55);
        }
      });
    }, 0, bob);
    // 節の光が順に走る
    const hi = Math.floor((f % 24) / 2);
    const li = 3 + hi * 2;
    if (li < pts.length - 2) {
      const r = rad(li), p = [];
      for (let j = -4; j <= 4; j++) {
        const s = j / 5.4, c = at(li, r * s), bend = 2 * (1 - s * s) + 0.5;
        p.push([c[0] + c[2] * bend, c[1] + c[3] * bend + bob]);
      }
      path(p, "#fff3c4", 0.9);
      star(p[2][0], p[2][1], 1.2, "#ffe29a");
    }
    keep("ends", () => {
      part(() => {
        ell(55, 27, 9.6, 5.1, AMB);
        ell(55, 27, 8, 3.8, AMB, 0.2);
        ell(55, 27, 7, 3.1, BORE, -0.3);
        ell(56.2, 28, 4.4, 1.7, BORE, 0.05);
      });
      part(() => {
        ell(21, 26.2, 3.8, 2.4, AMB);
        ell(21, 25.4, 2.2, 1, BORE, -0.3);
        line(18.4, 28.4, 23.8, 28, "#ffcb3d", 1);
      });
    }, 0, bob);
    // 音の扇形
    const cols = ["#ff7a18", "#ffab1f", "#e2557a"];
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 4) % 12) / 12;
      const r = 6 + (i + t) * 4.6;
      const a0 = Math.PI * 1.04, a1 = Math.PI * 1.62;
      arc(21, 25 + bob, r, a0 + 0.05, a1 - 0.05, cols[i], 0.8);
      arc(21, 25 + bob, r + 1.1, a0 + 0.16, a1 - 0.16, cols[i], 0.55);
      dot(21 + r * Math.cos(a1 + 0.08), 25 + bob + r * Math.sin(a1 + 0.08), 0.35, cols[i]);
    }
    beam(14, 21, 11, 20, "#ff7a18", 0.7);
    beam(18, 17, 17, 14, "#ff7a18", 0.7);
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
return shofar_hi;
},
function(){
const blinking_lashes_hi = (() => {
  // ぱちぱちまつげ　12fps・48コマ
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

  const LASH = mat("#08040e #100a18 #251728 #3d2a4a #6a4d78 #9a7ab0", null, 0.4);
  const SKIN = mat("#b86a62 #d98a78 #f2b29a #ffd3bb #ffe8d8 #fff6ee", "grain");
  const BROW = mat("#2e161e #4a2630 #6e3a3a #8e5044 #b26d52", "woodv");

  function scene(f, ph) {
    let shut = 0;
    for (const s of [14, 32]) {
      const t = f - s;
      if (t >= 0 && t < 6) shut = [0.55, 1, 1, 1, 0.6, 0.25][t];
    }
    const cy = 36;
    for (const side of [-1, 1]) {
      const cx = 34 + side * 13;
      const top = cy - 10 + shut * 15;
      if (shut < 1) {
        part(() => {
          raster(cx - 11, cy - 11, cx + 11, cy + 9, (u, v, x, y) => {
            const s = (u - cx) / 10.6, k = 1 - s * s;
            if (k < 0) return 0;
            const a = top + (cy - 1 - top) * (1 - k), b = cy - 1 + 9.4 * Math.sqrt(k);
            if (v < a || v > b) return 0;
            const dx = u - cx, dy = v - (cy - 1), d = dx * dx / 42 + dy * dy / 60;
            if (d <= 1) {
              const pd = dx * dx / 8 + (dy + 0.3) * (dy + 0.3) / 12;
              if (pd <= 1) return col(pd > 0.72 ? "#2a1650" : "#0e0620");
              if (d > 0.82) return col("#2c1852");
              const ray = Math.sin(Math.atan2(dy, dx) * 22 + d * 5);
              let ir = dy < -3 ? "#35205e" : dy < 0.6 ? "#5a37a0" : dy < 4 ? "#8a5fd6" : "#c9a2ff";
              if (ray > 0.7 && dy > -2) ir = dy < 2.5 ? "#8a5fd6" : "#e4ccff";
              return col(ir);
            }
            if (v < a + 1.6) return col("#b6aed0");
            if (v < a + 3) return col("#ddd6ee");
            return col(k < 0.3 || d < 1.14 ? "#e8e4f6" : "#ffffff");
          });
          if (shut < 0.5) {
            ell(cx - 2.6, cy - 3, 1.7, 1.7, "#ffffff");
            ell(cx + 2.8, cy + 3.4, 1, 1, "#ffffff");
            ell(cx + 1, cy + 4.6, 0.4, 0.4, "#e4ccff");
          }
        });
      }
      if (shut > 0 && shut < 1) {
        const p = [];
        for (let i = 0; i <= 12; i++) {
          const u = -1 + i / 6;
          p.push([cx + u * 10.5, cy - 1 - 9 * Math.sqrt(Math.max(0, 1 - u * u))]);
        }
        for (let i = 12; i >= 0; i--) {
          const u = -1 + i / 6;
          p.push([cx + u * 10.5, top + (cy - 1 - top) * u * u]);
        }
        part(() => poly(p, SKIN, { b: 0.1, bv: 1.4 }));
      }
      const lid = [];
      for (let i = 0; i <= 12; i++) {
        const u = -1 + i / 6;
        lid.push([cx + u * 10.5, shut < 1 ? top + (cy - 1 - top) * u * u : cy + 4 - u * u * 4]);
      }
      // 二重の線
      if (shut < 0.5) path(lid.slice(2, 11).map(p => [p[0], p[1] - 3.4]), "#d98a78", 0.6);
      part(() => tube(lid, 1.75, 1.75, LASH));
      const tips = [];
      for (let i = 0; i < 4; i++) {
        const k = side < 0 ? 1 + i * 3 : 11 - i * 3;
        const root = lid[k];
        const flick = f % 24 < 12 ? 0 : 1;
        const open = shut < 0.8;
        const end = open
          ? [root[0] + side * [8, 5, 3, 1][i], root[1] - [6, 9, 10, 9][i] - flick * (i % 2)]
          : [root[0] + side * [5, 3, 1, 0][i], root[1] + [5, 7, 7, 6][i]];
        const mid = open ? [root[0] + side, root[1] - 5] : [root[0], root[1] + 5];
        part(() => tube(curve(root, mid, end, 8), 1.15, 0.2, LASH));
        tips.push(end);
        // 細いまつげ
        const near = lid[Math.max(0, Math.min(12, k + side))];
        path(curve(near, [(near[0] + mid[0]) / 2 + side, (near[1] + mid[1]) / 2], [(near[0] + end[0]) / 2 + side * 1.5, (near[1] + end[1]) / 2 + (open ? -1 : 1)], 5), "#251728", 0.5);
      }
      if (shut < 0.8) {
        for (let i = 0; i < 4; i++) {
          const x = cx + side * (1 + i * 2.6);
          const y = cy - 1 + 9.2 * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / 10.6, 2)));
          path(curve([x, y + 0.6], [x + side * 0.6, y + 2.8], [x + side * 2.4, y + 3.8], 5), "#3d2a4a", 0.55);
        }
      }
      const up = shut > 0 ? 1 : 0;
      part(() => {
        const brow = curve([cx - 9, 12 + up + (side < 0 ? 2 : 0)], [cx, 6 + up], [cx + 9, 12 + up + (side > 0 ? 2 : 0)], 10);
        tube(brow, 1.35, 1.35, BROW);
        for (let i = 1; i < 10; i += 2) line(brow[i][0] - 0.6, brow[i][1] + 0.6, brow[i][0] + 0.6 * side, brow[i][1] - 0.7, "#8e5044", 0.4);
      });
      [0, 2].forEach((i, j) => {
        const t = (f + j * 9 + (side > 0 ? 5 : 0)) % 16;
        const hop = 3 * Math.sin(Math.PI * t / 16);
        star(tips[i][0] - side * 0.8, tips[i][1] - 2 - hop, t > 3 && t < 12 ? 1.4 : 0.8, j ? "#ff6fae" : "#ffb200", "#fff7c0");
      });
      // ほお
      raster(cx + side * 4 - 6, 50, cx + side * 4 + 6, 56, (u, v, x, y) => {
        const d = Math.pow((u - cx - side * 4) / 5.4, 2) + Math.pow((v - 53) / 2.6, 2);
        if (d > 1 || (d > 0.5 && ((x + y) & 1))) return 0;
        return col(d < 0.25 ? "#ff7f90" : "#ff9aa4");
      });
      for (let i = -1; i <= 1; i++) line(cx + side * 4 + i * 2.6, 52, cx + side * 4 + i * 2.6 - 1, 54, "#ffd0d0", 0.5);
    }
    if (f % 24 < 14) star(34, 58 - (f % 24) / 4, 1.2, "#ff6fae", "#ffffff");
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
return blinking_lashes_hi;
},
function(){
const kagome_circle_hi = (() => {
  // かごめかごめの輪　12fps・48コマ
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

  const SKIN = mat("#a8624a #cf8a68 #eab08a #ffd0ac #ffe6cf #fff4e8", "grain");
  const HAIR = mat("#10081a #1d1224 #2e1f34 #4a3350 #6c4c6c #94749a", "woodv", 0.5);
  const KIM = [
    RED,
    mat("#0a1e48 #143a78 #2560b4 #3e8fe0 #86c4ff #c0e4ff", "cloth"),
    mat("#5e3608 #8a5412 #cf8d1e #ffcb3d #fff09a", "cloth"),
    mat("#082a1c #14523a #218556 #38b56e #8ae29c #c8ffd4", "cloth"),
    mat("#380e40 #6a2070 #a036a0 #d45cc4 #ff9ce4 #ffd0f4", "cloth"),
    mat("#4a1c04 #8a3a10 #c96018 #f4892a #ffbb6a #ffe0a8", "cloth")
  ];
  const CENTER = mat("#1c1830 #35304e #55507a #7a76a8 #b2aedc", "cloth");

  function scene(f, ph) {
    const moving = f < 36;
    const rot = moving ? f / 36 * TAU : 0;
    const list = [];
    for (let i = 0; i < 6; i++) {
      const a = rot + i * TAU / 6 + 0.02;
      list.push({ i, a, x: 34 + 25 * Math.cos(a), y: 40 + 17 * Math.sin(a) });
    }
    function kid(k) {
      const x = k.x, hop = moving && ((f >> 1) + k.i) % 2 ? 1 : 0;
      const y = k.y - hop;
      const r = KIM[k.i];
      part(() => {
        tube([[x - 2, y + 6], [x - 2, y + 8.4 + hop]], 0.9, 0.8, SKIN);
        tube([[x + 2.4, y + 6], [x + 2.4, y + 8.4 + hop]], 0.9, 0.8, SKIN);
        box(x - 3.4, y + 8 + hop, 3.2, 1.6, WOOD, { r: 0.5 });
        box(x + 1.4, y + 8 + hop, 3.2, 1.6, WOOD, { r: 0.5 });
      });
      part(() => {
        poly([[x - 3, y - 3.4], [x + 4, y - 3.4], [x + 6.2, y + 7], [x - 5.2, y + 7]], r, { bv: 1.6, gr: 0.6 });
        // 襟と帯
        line(x - 1.6, y - 3, x + 0.8, y + 0.6, "#ffffff", 0.7);
        line(x + 2.6, y - 3, x + 0.6, y + 0.6, "#d5d3e6", 0.7);
        box(x - 4, y + 0.6, 9, 2.4, k.i === 2 ? RED : GOLD, { r: 0.4 });
        line(x - 3.6, y + 1.8, x + 4.6, y + 1.8, k.i === 2 ? "#ffcb3d" : "#bd2233", 0.4);
        for (const [dx, dy] of [[-2.4, 4.6], [2.4, 5.2], [0.2, 4]]) {
          for (let q = 0; q < 4; q++) ell(x + dx + 0.6 * Math.cos(q * TAU / 4), y + dy + 0.6 * Math.sin(q * TAU / 4), 0.2, 0.2, "#ffffff");
          ell(x + dx, y + dy, 0.15, 0.15, "#ffcb3d");
        }
      });
      part(() => {
        ell(x, y - 8, 5.6, 5.6, HAIR);
        if (Math.sin(k.a) < 0.5) {
          ell(x, y - 6.8, 4.3, 4.1, SKIN, 0.08);
          poly([[x - 4.4, y - 8.4], [x - 3.4, y - 11.6], [x + 3.4, y - 11.6], [x + 4.4, y - 8.4], [x + 2, y - 9.4], [x, y - 9], [x - 2, y - 9.4]], HAIR, { bv: 0.7, b: -0.1 });
          for (const d of [-1, 1]) {
            ell(x + d * 1.9, y - 6.9, 0.6, 0.75, K);
            ell(x + d * 3, y - 5.2, 0.8, 0.5, "#ff8d86");
          }
          line(x - 0.7, y - 4.2, x + 0.7, y - 4.2, "#bd2233", 0.6);
        } else {
          box(x - 2.4, y - 3.2, 4.8, 1.2, SKIN, { r: 0.4 });
          line(x, y - 12, x, y - 6, "#4a3350", 0.5);
          path(curve([x - 3.4, y - 10], [x, y - 8], [x + 3.4, y - 10], 6), "#6c4c6c", 0.5);
        }
        if (k.i % 2) {
          ell(x + 2.6, y - 12, 1.7, 1.2, r, 0.1);
          ell(x + 5, y - 12, 1.7, 1.2, r);
          ell(x + 3.8, y - 12, 0.7, 0.7, GOLD);
        }
      });
    }
    part(() => {
      for (let i = 0; i < 6; i++) {
        const a = list[i], b = list[(i + 1) % 6];
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + 2;
        tube([[a.x, a.y], [mx, my]], 0.9, 0.7, SKIN);
        tube([[b.x, b.y], [mx, my]], 0.9, 0.7, SKIN);
        ell(mx, my, 1.1, 1, SKIN);
      }
    });
    const sorted = list.slice().sort((a, b) => a.y - b.y);
    sorted.filter(k => k.y < 42).forEach(kid);
    keep("center", () => {
      part(() => {
        ell(34, 42, 8.2, 6.2, CENTER);
        path(curve([29, 39], [34, 43], [39, 39], 8), "#35304e", 0.5);
        box(28.6, 44.6, 11.4, 2.4, RED, { r: 0.4 });
        ell(34, 34, 6.6, 6.1, HAIR);
        line(34, 29, 34, 34, "#2e1f34", 0.5);
        path(curve([30, 30], [34, 28.4], [38, 30.6], 8), "#94749a", 0.5);
        for (const d of [-1, 1]) {
          ell(34 + d * 4, 37.2, 2.7, 2.6, SKIN);
          for (let i = 0; i < 2; i++) line(34 + d * (3 + i * 1.3), 35.4, 34 + d * (3.6 + i * 1.3), 38, "#cf8a68", 0.4);
          ell(34 + d * 5, 48, 3.1, 1.7, SKIN);
        }
        box(31.8, 26.6, 4.6, 2.2, RED, { r: 0.6 });
      });
    });
    sorted.filter(k => k.y >= 42).forEach(kid);
    if (!moving) {
      const t = f - 36;
      [[11, 12], [57, 12], [21, 34], [47, 34], [8, 60], [60, 60]].forEach((s, i) => {
        const u = (t + i * 2) % 8;
        star(s[0], s[1], u < 2 ? 1 : u < 6 ? 2.8 : 1.9, "#ffb200", "#fff7c0");
      });
    } else {
      for (let k = 0; k < 2; k++) {
        arc(34, 37, 30, rot + k * Math.PI - 0.25, rot + k * Math.PI + 0.2, "#8a7ac8", 0.8);
        arc(34, 37, 28.4, rot + k * Math.PI - 0.15, rot + k * Math.PI + 0.08, "#b4a8e0", 0.45);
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
return kagome_circle_hi;
},
function(){
const standing_desk_hi = (() => {
  // 昇降式の立ち机　12fps・48コマ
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

  const BLUE = mat("#0a1e48 #143a78 #2560b4 #3e8fe0 #86c4ff #d0ecff", "grain", 0.7);
  const LEAF = mat("#0a3424 #14523a #218556 #38b56e #8ae29c #d0ffd8", "grain", 0.3);
  const POT = mat("#6a2818 #a8482c #d8683c #f49a6a #ffc8a0", "stone");

  function scene(f, ph) {
    const ease = t => t * t * (3 - 2 * t);
    const up = f < 6 ? 0 : f < 20 ? ease((f - 6) / 14) : f < 30 ? 1 : f < 44 ? 1 - ease((f - 30) / 14) : 0;
    const top = 40 - 14 * up;
    for (const x of [13, 49]) {
      cyl(x + 1, top + 4, 4, 57 - top - 4, STEEL);
      part(() => { cyl(x, 48, 6, 11, DARK); box(x - 0.4, 47.4, 6.8, 2, DARK, { r: 0.4 }); });
      part(() => { box(x - 6, 58, 18, 4.2, DARK, { r: 1.6 }); ell(x - 3.5, 62.4, 1.6, 0.6, K); ell(x + 9.5, 62.4, 1.6, 0.6, K); });
    }
    box(19, 50.8, 30, 2.6, DARK, { r: 0.3 });
    part(() => {
      box(5, top, 58, 6.2, WOOD, { r: 1.2 });
      line(6, top + 1, 62, top + 1, "#ffc880", 0.5);
      for (const [x, y, w] of [[9, 2.6, 10], [24, 3.8, 8], [38, 2.4, 12], [52, 3.6, 8]]) line(x, top + y, x + w, top + y, "#8a4626", 0.45);
      ell(33, top + 3, 1.4, 0.7, "#8a4626");
    });
    const moving = (f >= 6 && f < 20) || (f >= 30 && f < 44);
    part(() => {
      box(43, top + 6, 15, 5.2, DARK, { r: 1.2 });
      rect(44.8, top + 7, 6.6, 3, "#10304a");
      rect(45.4, top + 7.6, 5.4, 1.8, moving && f % 4 < 2 ? "#d8fbff" : "#4fd6f0");
      for (let i = 0; i < 3; i++) rect(46 + i * 1.6, top + 8, 0.5, 1, "#10304a");
      ell(53.4, top + 8.6, 0.85, 0.85, f >= 6 && f < 20 ? "#8dff7a" : "#2f7a46");
      ell(55.8, top + 8.6, 0.85, 0.85, f >= 30 && f < 44 ? "#ff8a5a" : "#8a3a2a");
    });
    // 植物
    part(() => {
      const s = Math.sin(ph * 2);
      for (const [ex, ey, b] of [[11, -17, 0], [22, -16, -0.04], [16, -21, 0.08]]) {
        part(() => {
          tube([[16, top - 9], [(16 + ex) / 2 + s * 0.4 + (ex - 16) * 0.15, top + (ey - 9) / 2], [ex + s, top + ey]], 3, 0.4, LEAF, b);
          path([[16, top - 9], [(16 + ex) / 2 + s * 0.4 + (ex - 16) * 0.15, top + (ey - 9) / 2], [ex + s, top + ey]], "#8ae29c", 0.45);
        });
      }
    });
    part(() => {
      poly([[10, top - 9], [23, top - 9], [20, top - 0.6], [13, top - 0.6]], POT, { bv: 1.4, gr: 0.8 });
      box(9.6, top - 10.4, 13.8, 2.8, POT, { r: 0.6, b: 0.1 });
      line(13, top - 4.6, 20, top - 4.6, "#ffc8a0", 0.6);
    });
    // マグ
    part(() => {
      tube([[49, top - 7.4], [53.4, top - 7], [53.4, top - 3.4], [49, top - 2.6]], 1.1, 1.1, BLUE);
    });
    part(() => {
      cyl(41, top - 9, 10, 9.4, BLUE);
      ell(45.5, top - 8.8, 4.7, 1.4, BLUE, 0.2);
      ell(45.5, top - 8.6, 3.8, 0.8, "#6a3420");
      ell(44.4, top - 8.8, 1.2, 0.35, "#b0704a");
      // 白いハート
      ell(43.8, top - 5, 1, 1, "#f4f1f8"); ell(45.4, top - 5, 1, 1, "#f4f1f8");
      poly([[43, top - 4.4], [46.4, top - 4.4], [44.7, top - 2.4]], "#f4f1f8");
    });
    for (let k = 0; k < 6; k++) {
      const y = top - 11 - ((k * 2 + (f >> 1)) % 11);
      dot(45 + 1.5 * Math.sin(k + ph * 3), y, 0.5, "#9a98bc");
    }
    if (moving) {
      const dir = f < 20 ? -1 : 1;
      const o = (f % 6) / 2;
      for (const x of [31, 34]) {
        const y = top - 9 + dir * o - (x === 34 ? 5 : 0);
        beam(x - 2.4, y - dir * 2.4, x, y, "#2aa8d8", 1.1);
        beam(x + 2.4, y - dir * 2.4, x, y, "#2aa8d8", 1.1);
        beam(x - 1.6, y - dir * 1.9, x, y - dir * 0.4, "#9be4ff", 0.4);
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
return standing_desk_hi;
},
function(){
const sbiten_hi = (() => {
  // 蜂蜜香るスビテン　12fps・48コマ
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

  const COP = mat("#3e100c #6e2718 #a84522 #de7132 #ffb067 #ffe0b8", "metal", 0.8);
  const HON = mat("#6e3804 #a85808 #e08a10 #ffbb2a #ffe37a #fff6c0", "grain", 0.6);

  function scene(f, ph) {
    keep("samovar", () => {
      part(() => box(14, 57, 28, 6.2, COP, { r: 1.6 }));
      part(() => { cyl(21, 50, 14, 8, COP); line(21, 53, 35, 53, "#ffb067", 0.6); line(21, 54, 35, 54, "#6e2718", 0.5); });
      part(() => tube(curve([13, 27], [2, 34], [13, 43], 10), 1.8, 1.8, GOLD));
      part(() => {
        ell(28, 37, 18, 16.2, COP);
        for (const y of [29, 46]) {
          const hw = 18 * Math.sqrt(1 - Math.pow((y + 1 - 37) / 16.2, 2));
          box(28 - hw, y, hw * 2, 2.4, GOLD, { r: 0.6, bv: 0.8 });
          for (let i = -3; i <= 3; i++) ell(28 + i * hw / 3.6, y + 1.2, 0.35, 0.35, "#8a5412");
        }
        ell(28, 38, 5.4, 5.4, GOLD);
        for (let i = 0; i < 8; i++) ell(28 + 3.6 * Math.cos(i * TAU / 8), 38 + 3.6 * Math.sin(i * TAU / 8), 0.9, 0.9, COP, 0.1);
        ell(28, 38, 1.8, 1.8, COP);
      });
      part(() => {
        ell(28, 21.4, 12.2, 4.6, COP);
        line(18, 22.6, 38, 22.6, "#ffcb3d", 0.6);
        ell(28, 17, 5.2, 3.6, COP, 0.06);
        ell(28, 12.4, 3, 3, GOLD);
      });
      part(() => {
        box(47, 33, 3, 6, GOLD, { r: 0.4 });
        box(44.6, 31.6, 7.8, 2.4, GOLD, { r: 1 });
        tube([[43, 39], [48, 39], [51, 39.6], [52, 43.6]], 2.4, 1.9, GOLD);
        ell(44.6, 39, 1.4, 3.2, GOLD);
      });
    });
    ell(18, 33.6, 1.6, 4.2, "#ffd2a0"); ell(18.6, 40, 0.6, 0.9, "#ffd2a0");
    keep("cup", () => {
      part(() => tube(curve([59, 55], [67, 56], [58, 61], 8), 1.4, 1.4, STEEL));
      part(() => {
        poly([[43, 54], [61, 54], [58, 64], [46, 64]], GOLD, { bv: 1.6, gr: 0.7 });
        box(45.4, 57.6, 13.2, 2.6, RED, { r: 0.3 });
        for (let i = 0; i < 4; i++) ell(47.6 + i * 3, 58.9, 0.5, 0.5, "#fff09a");
        ell(52, 54, 9.2, 2.7, GOLD, 0.2);
        ell(52, 54, 7.6, 1.8, HON, -0.1);
        ell(50, 53.6, 2.6, 0.6, "#ffe37a");
      });
    });
    // 注がれる流れ
    beam(52, 44.6, 52, 54, "#e08a10", 2.4);
    beam(51.6, 44.6, 51.6, 54, "#ffbb2a", 1.2);
    for (let y = 45; y <= 54; y++) {
      const w = Math.sin(y * 1.3 - f * TAU / 8);
      if (w > 0.2) beam(51.2 + 0.4 * w, y, 51.2 + 0.4 * w, y + 0.9, "#fff6c0", 0.45);
      if (w > 0.8) dot(50.3, y, 0.4, "#ffbb2a");
    }
    const sp = (f % 8) / 4;
    dot(48 - sp * 1.6, 53 - sp * 2 + sp * sp * 0.7, 0.55, "#ffbb2a");
    dot(56.4 + sp * 1.6, 53 - sp * 2 + sp * sp * 0.7, 0.55, "#ffbb2a");
    [[48, 0], [57, 2.6]].forEach(s => {
      const x = s[0] + Math.sin(ph * 2 + s[1]), y = 54 - 0.6 - 0.6 * Math.sin(ph * 4 + s[1]);
      star(x, y, 0.9, "#8a3a14", "#d8782c");
    });
    [[58, 24, 0], [53, 13, 16], [62, 37, 32]].forEach(s => {
      const t = (f + s[2]) % 48;
      if (t < 30) star(s[0] + Math.sin(t / 5), s[1] - t / 8, t % 10 < 5 ? 2 : 1.2, "#c25a18", "#ffd45a");
    });
    for (const s of [[12, 0], [44, 5], [59, 9]]) {
      const base = s[0] > 50 ? 50 : 24;
      for (let k = 0; k < 14; k++) {
        const x = s[0] + 2 * Math.sin(k / 2.5 - ph * 3 + s[1]), y = base - k;
        if ((k - (f >> 1) + 48 + s[1]) % 12 < 8) puff(x + 0.8, y, 1.4 - k * 0.04, "#9c98c4", "#d4d2ea");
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
return sbiten_hi;
},
function(){
const sock_monkey_hi = (() => {
  // 靴下で作ったおさるさん　12fps・48コマ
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

  const SOCK = mat("#2e1a14 #4a2c22 #6e4632 #946248 #b98a68 #dcb894", "knit");
  const CREAM = mat("#9c8670 #bda88e #dccab0 #f4e8d2 #fffaf0", "knit");
  const HEEL = mat("#4a0a1c #7a1228 #bd2233 #ea4138 #ff7d62", "knit");
  const BTN = mat("#06040a #161020 #251728 #4a3a5a #8a7a9a", null, 0.8);

  function scene(f, ph) {
    const s = Math.sin(ph), s2 = Math.sin(ph * 2);
    const bob = s2;
    const sway = 3 * s;
    function paw(x, y) {
      ell(x, y, 4.1, 3.7, CREAM);
      box(x - 4.2, y - 4.4, 8.6, 2.4, HEEL, { r: 0.9 });
      for (let i = -1; i <= 1; i++) line(x + i * 1.8, y + 1.2, x + i * 2.1, y + 3, "#bda88e", 0.45);
    }
    part(() => {
      tube(curve([43, 48 + bob], [62 + sway, 52], [57 + sway, 28 + bob], 14), 2.6, 2, SOCK);
      ell(57 + sway, 28 + bob, 3.1, 3.1, HEEL);
    });
    for (const d of [-1, 1]) {
      const fx = 34 + d * 12 + 2.6 * Math.sin(ph + d), fy = 58 + (d > 0 ? s2 : -s2);
      part(() => tube(curve([34 + d * 6, 49 + bob], [34 + d * 12, 50], [fx, fy], 10), 3.4, 3, SOCK));
      part(() => paw(fx, fy + 2));
    }
    part(() => {
      ell(34, 43 + bob, 11.2, 11.7, SOCK);
      ell(34, 46 + bob, 6.2, 6.7, CREAM);
      for (const y of [43, 47.4]) {
        ell(34, y + bob, 1.2, 1.2, HEEL);
        line(33.6, y - 0.4 + bob, 34.4, y + 0.4 + bob, "#4a0a1c", 0.4);
      }
    });
    for (const d of [-1, 1]) {
      const hx = 34 + d * 23 + 2 * Math.sin(ph * 2 + d), hy = 46 + 4 * Math.sin(ph + (d > 0 ? Math.PI : 0));
      part(() => tube(curve([34 + d * 8, 38 + bob], [34 + d * 19, 35 + bob], [hx, hy], 10), 3, 2.6, SOCK));
      part(() => paw(hx, hy + 2));
    }
    for (const d of [-1, 1]) {
      part(() => {
        ell(34 + d * 16, 22 + bob, 6.1, 6.6, SOCK);
        ell(34 + d * 16, 22 + bob, 3.2, 3.7, CREAM, -0.08);
        arc(34 + d * 16, 22 + bob, 4.4, -1, 1, "#4a2c22", 0.4);
      });
    }
    part(() => {
      ell(34, 23 + bob, 14.2, 13.2, SOCK);
      for (let y = 17; y < 27; y += 2) line(33.4, y + bob, 34.6, y + 0.8 + bob, "#dcb894", 0.4);
    });
    part(() => {
      const hat = [[23.6, 15.4], [27, 9], [34, 5.8], [42, 9], [44.4, 15.4]];
      raster(23, 5, 45, 17, (u, v, x, y) => {
        const yy = v - bob, k = (u - 34) / 10.6;
        if (yy > 15.6 || yy < 5.6) return 0;
        const edge = 5.8 + 9.6 * Math.pow(Math.abs(k), 1.9);
        if (yy < edge || Math.abs(k) > 1) return 0;
        const stripe = Math.floor((yy - k * k * 3) / 2.1) % 2;
        return mc(stripe ? HEEL : CREAM, 0.68 - k * 0.24, x, y);
      });
      box(hat[0][0], 14.2 + bob, 20.8, 2.2, CREAM, { r: 0.8 });
      ell(34, 6 + bob, 3.1, 3.1, HEEL);
      for (let i = 0; i < 9; i++) line(34, 6 + bob, 34 + 2.8 * Math.cos(i * TAU / 9), 6 + bob + 2.8 * Math.sin(i * TAU / 9), i % 2 ? "#ea4138" : "#7a1228", 0.35);
    });
    part(() => {
      ell(34, 31 + bob, 11.2, 7.2, CREAM);
      for (let i = 0; i < 20; i++) {
        const a = i * TAU / 20;
        ell(34 + 9.9 * Math.cos(a), 31 + bob + 6 * Math.sin(a), 0.22, 0.22, "#9c8670");
      }
    });
    part(() => ell(34, 33 + bob, 8.7, 4.8, HEEL));
    path(curve([26.6, 32 + bob], [34, 35.4 + bob], [41.4, 32 + bob], 10), "#4a0a1c", 0.9);
    for (let x = 28.6; x < 40; x += 2.6) line(x, 32.8 + bob, x, 35 + bob, "#fffaf0", 0.35);
    for (const d of [-1, 1]) ell(34 + d * 2.6, 28 + bob, 0.7, 0.9, "#4a2c22");
    const blink = f % 24 > 21;
    for (const x of [28, 40]) {
      part(() => ell(x, 22 + bob, 3.7, 3.7, CREAM));
      if (blink) line(x - 2.2, 22.2 + bob, x + 2.2, 22.2 + bob, K, 0.9);
      else {
        ell(x, 22 + bob, 2.2, 2.2, BTN);
        for (const d of [-1, 1]) ell(x + d * 0.65, 22.2 + bob, 0.28, 0.28, "#dccab0");
        line(x - 0.65, 22.2 + bob, x + 0.65, 22.2 + bob, "#dccab0", 0.3);
        ell(x - 0.9, 20.9 + bob, 0.5, 0.5, "#ffffff");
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
return sock_monkey_hi;
}
]);
