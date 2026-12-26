window.pixelBatch("5711-hi",[
function(){
const steeplechase_hi = (() => {
  // 水濠を跳ぶ障害走　12fps・48コマ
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

  const SKIN = mat("#5e2e1c #8a4a30 #b56a44 #dc9064 #f6b88c #ffd8b8", "grain", 0.3);
  const SKINB = mat("#4a2418 #6e3a26 #8a4a30 #b56a44 #dc9064", "grain");
  const SHIRT = mat("#4a0a1c #7a1228 #bd2233 #ea4138 #ff7d62 #ffb49a", "cloth");
  const SHORT = mat("#08102c #10204a #1c3a7a #2e5cb0 #5a8ee0 #90bcff", "cloth");
  const BLUE = mat("#0c3260 #14508c #1f7fc4 #39aee8 #9be4ff #e0f8ff", "grain", 0.5);
  const TRACK = mat("#3a1a14 #5a2a1c #a8482c #d0663a #ee8a54 #ffac78", "stone");
  const SHOE = mat("#44466a #8a8cb4 #c9cbe8 #ffffff", null, 0.5);
  const HAIR = mat("#160a12 #2a1620 #48262a #6e3a30 #95563a", "woodv", 0.4);
  const END = mat("#6a4420 #9a6a34 #c99452 #eec07a #ffdca0", "grain");

  function scene(f, ph) {
    const lerp = (a, b, t) => a + (b - a) * t;
    keep("course", () => {
      part(() => poly([[28, 53], [63, 53], [60, 63.6], [28, 63.6]], BLUE, { b: -0.14, gr: 0.9 }));
      part(() => {
        box(6, 56, 16, 7.4, TRACK, { r: 0.8 });
        line(6.6, 58.4, 21.4, 58.4, "#ffffff", 0.6);
      });
      part(() => {
        box(23, 46, 5.2, 17.4, WOOD, { r: 0.6 });
        box(18, 40, 15.4, 7.2, WOOD, { r: 2, bv: 2 });
        line(19.4, 42, 27, 42, "#8a4626", 0.45); line(20, 44.4, 28, 44.4, "#8a4626", 0.45);
        ell(31, 43.6, 2.3, 3, END);
        ell(31, 43.6, 1.4, 1.9, "#9a6a34"); ell(31, 43.6, 0.9, 1.3, END); ell(31, 43.6, 0.3, 0.4, "#6a4420");
        ell(25.6, 49, 0.6, 0.6, STEEL); ell(25.6, 60, 0.6, 0.6, STEEL);
      });
    });
    for (let i = 0; i < 6; i++) {
      const x = 32 + ((i * 11 + f * 0.5) % 27), y = 55 + (i % 3) * 2.4;
      line(x, y, x + 3.6, y, i % 2 ? "#9be4ff" : "#e0f8ff", 0.45);
    }
    let x, y, pose;
    if (f < 10) { x = lerp(14, 19, f / 10); y = lerp(37, 30, f / 10); pose = "run"; }
    else if (f < 18) { x = lerp(18, 28, (f - 10) / 8); y = lerp(27, 23, (f - 10) / 8); pose = "step"; }
    else if (f < 30) { const t = (f - 18) / 12; x = lerp(28, 45, t); y = lerp(23, 39, t) - 12 * Math.sin(Math.PI * t); pose = "air"; }
    else if (f < 42) { x = lerp(45, 49, (f - 30) / 12); y = 40 - (f - 30) / 4; pose = "land"; }
    else { const t = (f - 42) / 6; x = lerp(49, 14, t); y = 37 - 12 * Math.sin(Math.PI * t); pose = "air"; }
    const sw = Math.sin(f * TAU / 8);
    let legF, legB, armF, armB;
    if (pose === "run") {
      legF = [[x, y + 6], [x + 4 + 3 * sw, y + 11], [x + 2 + 7 * sw, y + 18]];
      legB = [[x - 1, y + 6], [x - 3 - 3 * sw, y + 12], [x - 6 - 5 * sw, y + 16]];
      armF = [[x + 2, y - 5], [x - 3 * sw, y], [x + 4 - 6 * sw, y + 1]];
      armB = [[x + 2, y - 5], [x + 4 + 3 * sw, y - 1], [x + 6 + 5 * sw, y - 4]];
    } else if (pose === "step") {
      legF = [[x, y + 6], [x + 7, y + 7], [26, 38]];
      legB = [[x - 1, y + 6], [x - 6, y + 12], [x - 12, y + 12]];
      armF = [[x + 2, y - 5], [x + 7, y - 2], [x + 10, y - 6]];
      armB = [[x + 2, y - 5], [x - 4, y - 4], [x - 7, y]];
    } else if (pose === "air") {
      legF = [[x, y + 6], [x + 8, y + 8], [x + 13, y + 13]];
      legB = [[x - 1, y + 6], [x - 7, y + 10], [x - 12, y + 7]];
      armF = [[x + 2, y - 5], [x + 8, y - 6], [x + 12, y - 11]];
      armB = [[x + 2, y - 5], [x - 5, y - 6], [x - 8, y - 2]];
    } else {
      legF = [[x, y + 6], [x + 6, y + 10], [x + 4, y + 18]];
      legB = [[x - 1, y + 6], [x - 6, y + 11], [x - 7, y + 17]];
      armF = [[x + 2, y - 5], [x + 8, y - 2], [x + 11, y + 2]];
      armB = [[x + 2, y - 5], [x - 4, y - 8], [x - 6, y - 12]];
    }
    function leg(l, m) {
      tube(l, 2.7, 1.7, m);
      const fx = l[2][0], fy = l[2][1];
      tube([[fx, fy - 2.6], [fx, fy - 0.6]], 1.5, 1.6, "#f4f1f8");
      ell(fx + 1, fy, 3.1, 2.1, SHOE);
      line(fx - 1.6, fy + 1.4, fx + 3.4, fy + 1.4, "#ea4138", 0.6);
    }
    part(() => { tube(armB, 1.9, 1.4, SKINB); ell(armB[2][0], armB[2][1], 1.6, 1.6, SKINB); leg(legB, SKINB); });
    part(() => {
      tube([[x + 3, y - 6], [x, y + 3]], 4.6, 3.8, SHIRT);
      ell(x - 0.5, y + 5, 4.5, 3.5, SHORT);
      box(x - 1.4, y - 3.6, 4.8, 4.6, WHITE, { r: 0.4, bv: 0.6 });
      line(x + 0.2, y - 2.6, x + 1.8, y - 2.6, K, 0.5);
      line(x + 1.8, y - 2.6, x + 0.6, y, K, 0.5);
    });
    part(() => leg(legF, SKIN));
    part(() => {
      tube(armF, 1.9, 1.4, SKIN);
      ell(armF[2][0], armF[2][1], 1.7, 1.7, SKIN);
      ell((armF[0][0] + armF[1][0]) / 2, (armF[0][1] + armF[1][1]) / 2 - 0.6, 1.7, 1.7, SHIRT);
    });
    part(() => {
      ell(x + 5, y - 13, 4.9, 4.9, SKIN);
      ell(x + 3.5, y - 15.6, 5, 3.1, HAIR);
      ell(x + 1.6, y - 13, 1.8, 2.6, HAIR);
      box(x + 0.6, y - 15.4, 9.4, 1.4, WHITE, { r: 0.4, bv: 0.4 });
      ell(x + 7.2, y - 12.8, 0.6, 0.8, K);
      line(x + 7.4, y - 10.8, x + 8.8, y - 11.2, "#8a3a2a", 0.6);
      ell(x + 9.6, y - 12, 0.7, 0.8, SKIN);
    });
    // しぶき
    if (f >= 28 && f < 46) {
      const t = (f - 28) / 17;
      const h = Math.sin(Math.PI * Math.min(1, t * 1.15));
      if (h > 0.15) {
        part(() => {
          for (const d of [-2, -1, 1, 2]) {
            const ex = 47 + d * (4 + 4 * t), ey = 55 - h * (Math.abs(d) === 1 ? 19 : 12);
            tube([[47 + d * 3, 55], [47 + d * (3.6 + 2 * t), (55 + ey) / 2 - 2 * h], [ex, ey]], 2.2 * h + 0.6, 0.3, BLUE, 0.14);
            ell(ex + d * 0.6, ey - 2, 0.9 * h, 1.1 * h, BLUE, 0.2);
          }
          ell(47, 55, 11 * h + 2, 3 * h + 1, BLUE, 0.1);
          ell(45, 54.4, 6 * h, 1.2 * h, "#e0f8ff");
        });
      }
      for (let i = 0; i < 13; i++) {
        const vx = (i - 6) * 2.5, vy = 26 + (i * 7) % 11;
        const dx = 47 + vx * t, dy = 52 - vy * t + 26 * t * t;
        dot(dx, dy, i % 3 ? 0.7 : 1, "#39aee8"); dot(dx - 0.3, dy - 0.3, 0.3, "#e0f8ff");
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
return steeplechase_hi;
},
function(){
const yorkshire_pudding_hi = (() => {
  // ふくらむヨークシャープディング　12fps・48コマ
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

  const DOUGH = mat("#5a2608 #8a4210 #c06a18 #e89a2a #ffc850 #ffe58c #fff4bc", "stone", 0.3);
  const TIN = mat("#1e2034 #33364e #555b78 #8a93b0 #c6cde2 #f0f4ff", "metal", 0.6);
  const GRAVY = mat("#2a0e08 #4a1e10 #773314 #a85422 #d8843c #ffc078", "grain", 0.8);
  const BOAT = mat("#7a769c #a9a6c4 #d5d3e6 #f4f1f8 #ffffff", "grain", 0.5);

  function scene(f, ph) {
    const ease = t => t * t * (3 - 2 * t);
    const rise = f < 18 ? ease(f / 18) : f < 40 ? 1 : 1 - ease((f - 40) / 8);
    const top = 38 - 11 * rise;
    const w = 19 + 2 * rise;
    keep("tin", () => {
      part(() => {
        poly([[5, 47], [63, 47], [59, 55.4], [9, 55.4]], TIN, { gr: 0.6 });
        box(4.6, 45.6, 59.8, 2.6, TIN, { r: 1.2, b: 0.1 });
      });
      part(() => {
        poly([[13, 48], [55, 48], [49, 63.6], [19, 63.6]], TIN, { bv: 1.8, gr: 0.9 });
        for (let i = 1; i < 8; i++) {
          const x0 = 13 + i * 5.25, x1 = 19 + i * 3.75;
          line(x0, 49.6, x1, 62, "#555b78", 0.6);
          line(x0 + 0.9, 49.6, x1 + 0.8, 62, "#c6cde2", 0.45);
        }
        box(12.6, 47.6, 43.8, 2.4, TIN, { r: 0.8, b: 0.12 });
        line(20, 62, 48, 62, "#33364e", 0.8);
      });
    });
    part(() => {
      poly([[18, 49], [34 - w, top + 4], [34 + w, top + 4], [50, 49]], DOUGH, { b: -0.05, gr: 0.7, bv: 2 });
      for (const [x, y, rx, ry, b] of [[34 - w + 5, top + 6, 8.1, 8.1, 0.04], [34 + w - 5, top + 6, 8.1, 8.1, -0.08], [23, top + 14, 8.1, 7.1, 0], [45, top + 15, 8.1, 7.1, -0.1], [34, top + 16, 9.1, 7.1, -0.02], [34, 47, 15.2, 4.2, -0.14]]) {
        ell(x, Math.min(y, 49.5 - ry), rx, ry, DOUGH, b);
      }
    });
    // 中空のくぼみ
    part(() => {
      ell(34, top + 3, w - 5.6, 5.8, DOUGH, 0.14);
      ell(34, top + 3.4, w - 7, 4.8, DOUGH, -0.3);
      ell(34, top + 4.4, w - 8.6, 3.6, GRAVY, -0.02);
      const lv = Math.max(0, Math.min(1, (f - 12) / 24)) * (f < 42 ? 1 : (48 - f) / 6);
      if (lv > 0.05) {
        ell(34, top + 5.5, (w - 9) * (0.4 + 0.6 * lv), 2.9 * (0.4 + 0.6 * lv), GRAVY, 0.16);
        line(29, top + 5, 33.4, top + 4.6, "#ffc078", 0.7);
        ell(38, top + 5.8, 0.6, 0.4, "#ffc078");
      }
    });
    // 焼き目と気泡
    for (let i = 0; i < 18; i++) {
      const x = 17 + (i * 17) % 34, y = top + 11 + (i * 7) % 14;
      ell(x, y, 0.8 + (i % 3) * 0.3, 0.6, i % 4 ? "#c06a18" : "#8a4210");
      ell(x - 0.4, y - 0.8, 0.5, 0.3, "#ffe58c");
    }
    // 肉汁の器と流れ
    const pour = f >= 12 && f < 36;
    const x = 50 + (pour ? 0 : 3), y = 13 + (pour ? 0 : -2);
    part(() => tube(curve([x + 8, y - 4], [x + 15.4, y - 3], [x + 10, y + 4], 10), 1.4, 1.4, BOAT));
    part(() => {
      const p = pour ? [[x - 8.6, y + 3], [x + 4, y - 8], [x + 9, y - 5.4], [x + 12, y], [x + 10, y + 4.4], [x + 4, y + 8], [x - 1, y + 7]] : [[x - 7, y - 3], [x + 11, y - 5], [x + 11, y], [x + 9, y + 6], [x + 4, y + 7.6], [x, y + 7]];
      poly(p, BOAT, { bv: 2.4, gr: 0.8 });
      line(x, y + 2, x + 8, y - 2, "#3e78d0", 1);
      line(x + 0.6, y + 3.8, x + 8.6, y - 0.2, "#86b0f0", 0.5);
      if (pour) line(x - 7.6, y + 2.6, x + 4, y - 7, "#a85422", 1.4);
      else ell(x + 2, y - 3.6, 8, 1.2, GRAVY);
    });
    if (pour) {
      const end = top + 5;
      const p = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10, yy = 16 + (end - 16) * t;
        p.push([41.6 - 4 * Math.sqrt(t) + 0.4 * Math.sin(yy * 0.9 - f * TAU / 6), yy]);
      }
      for (let i = 0; i < 10; i++) {
        beam(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], "#773314", 2);
        beam(p[i][0] - 0.3, p[i][1], p[i + 1][0] - 0.3, p[i + 1][1], "#a85422", 1);
        if ((i + (f >> 1)) % 3 === 0) beam(p[i][0] - 0.5, p[i][1], p[i + 1][0] - 0.5, p[i + 1][1], "#ffc078", 0.4);
      }
      dot(33.4 - (f % 3), end - 2 - (f % 3), 0.55, "#a85422");
      dot(41.4 + (f % 3), end - 2 - (f % 2), 0.55, "#a85422");
    }
    for (let j = 0; j < 3; j++) {
      for (let k = 0; k < 9; k++) {
        const sx = 11.6 + j * 9 + 2 * Math.sin(k / 2 - ph * 3 + j * 2);
        const sy = top - 2 - k - j * 2;
        if (sy > 3 && (k + (f >> 1)) % 7 < 5) puff(sx, sy, 1.45 - k * 0.07, "#b4b0d0", "#e4e2f2");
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
return yorkshire_pudding_hi;
},
function(){
const season_reward_track_hi = (() => {
  // 段階報酬の季節道　12fps・48コマ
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

  const PANEL = mat("#12163a #1d2250 #2c3470 #3f4a94 #6270c4 #90a0e8", "grain", 0.3);
  const ON = mat("#0a3e3c #14605a #1f9a7a #34d696 #b4ffd4 #e8fff4", null, 0.6);
  const OFF = mat("#1e2034 #33364e #555b78 #7a82a0 #aab3cf #d0d6ec", "metal", 0.3);
  const PURPLE = mat("#380e40 #6a2070 #a036a0 #d45cc4 #ff9ce4 #ffd8f4", null, 0.8);
  const GEM = mat("#10407a #1f78c8 #3ec6f4 #b8f4ff #ffffff", null, 0.5);

  function scene(f, ph) {
    keep("panel", () => {
      part(() => {
        box(3, 13, 62, 42, PANEL, { r: 3, bv: 2.2, b: -0.08 });
        box(5, 15, 58, 38, PANEL, { r: 2, bv: 0.8, b: -0.22 });
        for (const [x, y] of [[6.4, 16.4], [61.6, 16.4], [6.4, 51.6], [61.6, 51.6]]) ell(x, y, 0.8, 0.8, GOLD);
      });
      part(() => {
        poly([[14, 7], [54, 7], [50, 12.4], [54, 18], [14, 18], [18, 12.4]], RED, { bv: 1.6 });
        line(17, 8.8, 51, 8.8, "#ffcb3d", 0.5); line(17, 16.2, 51, 16.2, "#ffcb3d", 0.5);
      });
      part(() => {
        const p = [[34, 4.6], [37, 10.6], [43.4, 11.8], [38.4, 15], [40.4, 20.4], [34, 17], [27.6, 20.4], [29.6, 15], [24.6, 11.8], [31, 10.6]];
        poly(p, GOLD, { bv: 1.6, b: 0.05 });
        ell(34, 12.8, 3, 3, GOLD, 0.1);
        for (let i = 0; i < 10; i += 2) line(34, 12.8, p[i][0], p[i][1], "#fff09a", 0.35);
      });
    });
    const prog = Math.min(1, f / 32);
    const end = 9 + 40 * prog;
    part(() => {
      box(8, 38, 42, 6.2, OFF, { r: 2, b: -0.2 });
      if (end - 9 > 0.6) {
        box(9, 39, end - 9, 4.2, ON, { r: 1.2 });
        for (let x = 10 + (f % 4); x + 1.6 < end - 0.4; x += 4) line(x, 42.4, x + 1.6, 39.8, "#b4ffd4", 0.6);
      }
    });
    if (prog < 1) star(end, 41, 2.2, "#b4ffd4");
    [11, 24, 37].forEach((x, i) => {
      const lit = end >= x;
      const t = f - Math.ceil((x - 9) / 40 * 32);
      const pop = lit && t < 4 ? 1 : 0;
      part(() => {
        ell(x, 41, 6.1 + pop, 6.1 + pop, lit ? GOLD : OFF);
        ell(x, 41, 4.4 + pop, 4.4 + pop, lit ? GOLD : OFF, -0.2);
        ell(x, 41, 3.5, 3.5, lit ? ON : PANEL);
        if (lit) path([[x - 1.8, 41], [x - 0.4, 42.6], [x + 2.2, 39.4]], "#ffffff", 1);
      });
      if (lit && t < 8) {
        for (let k = 0; k < 8; k++) {
          const a = k * TAU / 8, r = 6.6 + t * 0.4;
          beam(x + r * Math.cos(a), 41 + r * Math.sin(a), x + (r + 1.6) * Math.cos(a), 41 + (r + 1.6) * Math.sin(a), "#ffe477", 0.6);
        }
      }
      const y = 26 - (lit ? Math.abs(Math.sin(ph * 2 + i)) : 0);
      part(() => {
        if (i === 0) {
          ell(x, y, 4.6, 4.6, GOLD);
          ell(x, y, 3.2, 3.2, GOLD, -0.14);
          box(x - 0.7, y - 2.2, 1.4, 4.4, GOLD, { r: 0.3, b: 0.15 });
        }
        if (i === 1) {
          poly([[x - 5.2, y - 2], [x - 2, y - 5.2], [x + 3, y - 5.2], [x + 6.2, y - 2], [x + 0.5, y + 5.4]], GEM, { bv: 1.2, gr: 1 });
          poly([[x - 2, y - 2], [x + 3, y - 2], [x + 0.5, y + 4.6]], GEM, { b: 0.1, bv: 0 });
          path([[x - 5, y - 2], [x + 6, y - 2]], "#e8fcff", 0.4);
          line(x - 2, y - 5, x - 2, y - 2, "#e8fcff", 0.4); line(x + 3, y - 5, x + 3, y - 2, "#3ec6f4", 0.4);
        }
        if (i === 2) {
          ell(x, y + 1, 3.6, 4.1, PURPLE);
          box(x - 1.8, y - 5, 4.2, 2.8, WHITE, { r: 0.4 });
          box(x - 1.3, y - 6.4, 3.2, 2, WOOD, { r: 0.4 });
          line(x - 1.8, y - 3, x + 2.4, y - 3, "#cf8d1e", 0.6);
          ell(x - 1.4, y, 0.7, 1.1, "#ffd8f4");
        }
      });
      line(x + 0.5, 32.6, x + 0.5, 34.4, lit ? "#ffcb3d" : "#555b78", 0.9);
    });
    // 宝箱
    const open = f >= 33;
    part(() => {
      box(46, 36, 17.4, 14.2, RED, { r: 1.2 });
      for (const y of [43.4, 46.8]) line(47, y, 62.4, y, "#7a1228", 0.45);
      box(46, 39, 17.4, 2.4, GOLD, { r: 0.4, bv: 0.6 });
      box(48.6, 36, 2.4, 14.2, GOLD, { r: 0.4, bv: 0.6 });
      box(58.4, 36, 2.4, 14.2, GOLD, { r: 0.4, bv: 0.6 });
      for (const x of [49.8, 59.6]) for (const y of [37.4, 44, 48.6]) ell(x, y, 0.35, 0.35, "#fffbe0");
      if (open) {
        box(47, 33, 15.4, 4.4, "#4a1020", { r: 0.6 });
        ell(54.7, 36, 6.6, 2.6, GOLD);
        for (const [x, y] of [[51, 35.4], [54, 34.6], [57, 35.6], [59, 36]]) ell(x, y, 1.6, 0.9, GOLD, 0.12);
      }
    });
    part(() => {
      if (open) {
        const lift = f < 35 ? 2 : 0;
        box(46, 22 + lift, 17.4, 7.2, RED, { r: 2.6 });
        box(48.6, 22 + lift, 2.4, 7.2, GOLD, { r: 0.4, bv: 0.6 });
        box(58.4, 22 + lift, 2.4, 7.2, GOLD, { r: 0.4, bv: 0.6 });
        box(46, 27 + lift, 17.4, 2.4, GOLD, { r: 0.4, bv: 0.6 });
      } else {
        const shake = f >= 27 ? (f % 2 ? 1 : -1) * 0.8 : 0;
        ell(54.7 + shake, 36, 8.7, 5.1, RED);
        box(46 + shake, 35, 17.4, 3.2, GOLD, { r: 0.4, bv: 0.6 });
        box(52.2 + shake, 34.6, 5, 6.4, GOLD, { r: 1 });
        ell(54.7 + shake, 37, 0.8, 0.8, K);
        line(54.7 + shake, 37.4, 54.7 + shake, 39.4, K, 0.8);
      }
    });
    if (open) {
      box(52.2, 41, 5, 4.4, GOLD, { r: 1 });
      const t = f - 33;
      for (let k = 0; k < 7; k++) {
        const a = Math.PI + (k + 0.5) * Math.PI / 7, r = 4 + (t % 8) * 0.8;
        star(54.7 + r * Math.cos(a), 34 + r * Math.sin(a) * 0.7, k % 3 === 0 ? 1.1 : 0.4, "#ffc423", "#fff09a");
      }
    }
    for (let i = 0; i < 7; i++) box(13.8 + i * 6, 48.6, 3.4, 2.6, i <= prog * 6 ? GOLD : PANEL, { r: 1.1 });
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
return season_reward_track_hi;
},
function(){
const golden_spurs_hi = (() => {
  // 金の拍車　12fps・48コマ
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

  const LEA = mat("#24100c #3e1c14 #66301c #93492a #c06e3e #e89a64", "leather");
  const AU = mat("#4a2804 #8a5412 #cf8d1e #ffcb3d #fff09a #fffce8", "metal", 1);

  function scene(f, ph) {
    const t = f / N;
    function spur(key, ox, oy, dir) {
      keep(key, () => {
        part(() => {
          const belt = curve([ox - 1, oy - 14], [ox + 12, oy - 4], [ox + 2, oy + 10], 14);
          tube(belt, 2.7, 2.7, LEA);
          for (let i = 1; i < belt.length - 1; i++) {
            ell(belt[i][0] - 1.5, belt[i][1], 0.25, 0.25, "#e89a64");
            ell(belt[i][0] + 1.3, belt[i][1], 0.25, 0.25, "#e89a64");
          }
        });
        part(() => {
          const a = curve([ox - 9, oy - 10], [ox + 15, oy - 6], [ox + 14, oy + 1], 12);
          const b = curve([ox + 14, oy + 1], [ox + 13, oy + 9], [ox - 7, oy + 9], 12);
          tube(a, 2.1, 3, AU);
          tube(b, 3, 2.1, AU);
          path(a.slice(2, 11).map(p => [p[0] - 0.3, p[1] + 0.5]), "#cf8d1e", 0.45);
          path(b.slice(2, 11).map(p => [p[0] - 0.3, p[1] - 0.5]), "#cf8d1e", 0.45);
          for (const p of [a[4], a[8], b[4], b[8]]) { ell(p[0], p[1], 0.8, 0.8, AU, 0.15); ell(p[0], p[1], 0.25, 0.25, "#8a5412"); }
          for (const [x, y] of [[ox - 9, oy - 10], [ox - 7, oy + 9]]) {
            ell(x, y, 3.1, 3.1, AU);
            ell(x, y, 1.1, 1.1, "#3e1c14");
          }
        });
        part(() => {
          box(ox + 2, oy - 13, 6.2, 6.2, STEEL, { r: 1.2 });
          box(ox + 3.6, oy - 11.4, 3, 3, LEA, { r: 0.6, b: -0.2 });
          line(ox + 5.1, oy - 10, ox + 8.6, oy - 9.4, "#e6ecfb", 0.8);
        });
      });
      const cx = ox + 25, cy = oy + 3;
      part(() => {
        tube([[ox + 14, oy + 1], [ox + 20, oy + 1], [cx, cy]], 2.4, 1.6, AU);
      });
      part(() => {
        const rot = dir * t * TAU / 3;
        for (let i = 0; i < 8; i++) {
          const a = rot + i * TAU / 8;
          const tip = [cx + 8.9 * Math.cos(a), cy + 8.9 * Math.sin(a)];
          const l = [cx + 4 * Math.cos(a - 0.42), cy + 4 * Math.sin(a - 0.42)];
          const r = [cx + 4 * Math.cos(a + 0.42), cy + 4 * Math.sin(a + 0.42)];
          const lit = -0.5 * Math.cos(a) - 0.65 * Math.sin(a);
          poly([[cx, cy], l, tip], AU, { b: lit * 0.2 + 0.1, bv: 0 });
          poly([[cx, cy], tip, r], AU, { b: lit * 0.2 - 0.14, bv: 0 });
        }
        ell(cx, cy, 4, 4, AU);
        ell(cx, cy, 2.5, 2.5, STEEL);
        ell(cx, cy, 0.8, 0.8, K);
      });
    }
    spur("top", 16, 19, 1);
    spur("bottom", 23, 45, -1);
    const k = f % 12;
    if (k < 6) {
      arc(41, 22, 11 + k * 0.6, -0.9, -0.3, "#e89a10", 0.8);
      arc(41, 22, 13 + k * 0.6, -0.76, -0.44, "#ffcb3d", 0.5);
      arc(48, 48, 11 + k * 0.6, 0.3, 0.9, "#e89a10", 0.8);
      arc(48, 48, 13 + k * 0.6, 0.44, 0.76, "#ffcb3d", 0.5);
    }
    [[41, 17, 0], [52, 43, 12], [13, 13, 24], [18, 55, 36], [57, 17, 30], [8, 37, 6]].forEach(s => {
      const u = (f + s[2]) % 24;
      if (u < 8) star(s[0], s[1], u < 2 || u > 5 ? 1 : 2.8, "#ffb200", "#fff7c0");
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
return golden_spurs_hi;
},
function(){
const cochlear_implant_hi = (() => {
  // 人工内耳の体外機　12fps・48コマ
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

  const SHELL = mat("#343a5a #565d80 #8089ac #b4bdda #e2e8f8 #ffffff", "grain", 0.7);
  const HOOK = mat("#5a628a #8a93b0 #b4bdda #d8def0 #ffffff", "grain", 0.8);
  const WIRE = mat("#10101c #262a3c #3e445c #636b87 #98a1bd", null, 0.5);

  function scene(f, ph) {
    const b = Math.sin(ph);
    part(() => {
      tube(curve([26, 22 + b], [34, 3], [46, 17], 18), 1.3, 1.3, WIRE);
      tube(curve([46, 17], [52, 24], [49, 34], 10), 1.3, 1.3, WIRE);
    });
    keep("body", () => {
      part(() => {
        const hook = curve([25, 24], [9, 12], [8, 30], 16);
        tube(hook, 2.6, 1.3, HOOK);
        path(hook.slice(2, 13).map(p => [p[0] + 0.2, p[1] - 0.8]), "#ffffff", 0.45);
      });
      part(() => {
        const main0 = curve([24, 26], [39, 34], [28, 52], 16);
        tube(main0, 7, 6.4, SHELL);
        path(main0.slice(2, 14).map(p => [p[0] + 3.4, p[1] - 0.6]), "#8089ac", 0.45);
      });
      part(() => {
        tube([[28, 52], [23, 57]], 6, 5, DARK);
        line(24, 52.4, 30, 56, "#14141f", 0.6);
      });
      path(curve([25, 27], [31, 28.6], [34.4, 33], 8), "#565d80", 0.6);
      path(curve([23, 46], [27, 51], [33.4, 52], 8), "#565d80", 0.6);
      // 音量と表示
      box(29.4, 36.4, 4.2, 7, DARK, { r: 1.6 });
      ell(31.4, 38.4, 1.2, 1.2, "#5ff5ff"); ell(31, 38, 0.4, 0.4, "#ffffff");
      for (let i = 0; i < 2; i++) line(30.2, 40.8 + i * 1.2, 32.8, 40.8 + i * 1.2, "#98a1bd", 0.45);
      // マイク口
      ell(23, 25, 2.1, 2.1, STEEL); ell(23, 25, 1.1, 1.1, "#262a3c");
      for (let i = 0; i < 3; i++) ell(27.4 + i * 1.5, 27.2 + i * 0.9, 0.35, 0.35, "#3e445c");
    }, 0, b);
    ell(22, 57 + b, 0.8, 0.8, f % 16 < 10 ? "#8dff7a" : "#3fae52");
    keep("coil", () => {
      part(() => {
        ell(49, 44, 13.2, 13.2, SHELL);
        ell(49, 44, 11.4, 11.4, SHELL, -0.1);
        ell(49, 44, 9.6, 9.6, DARK, -0.06);
        ell(49, 44, 5.2, 5.2, SHELL);
        path(curve([38.1, 38.6], [40.6, 31.8], [50.1, 31.8], 8), "#ffffff", 0.5);
      });
      part(() => {
        box(45.8, 29.6, 7.4, 5.4, DARK, { r: 1.2 });
        for (let i = 0; i < 3; i++) line(47.4 + i * 2, 31, 47.4 + i * 2, 34, "#14141f", 0.45);
      });
    });
    const step = Math.floor((f % 24) / 3);
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + i * TAU / 8;
      const x = 49 + 7.4 * Math.cos(a), y = 44 + 7.4 * Math.sin(a);
      const on = i === step, near = i === (step + 7) % 8;
      if (on) ell(x, y, 1.7, 1.7, "#1f78c8");
      ell(x, y, 1.1, 1.1, on ? "#d8fbff" : near ? "#3ec6f4" : "#1c4a7a");
      if (on) star(x, y, 2.2, "#3ec6f4");
    }
    ell(49, 44, 2.3, 2.3, step < 4 ? "#3ec6f4" : "#1f78c8");
    ell(48.3, 43.3, 0.7, 0.7, "#d8fbff");
    for (let i = 0; i < 3; i++) {
      const t = ((f % 16) / 16 + i / 3) % 1;
      const r = 15 - t * 11;
      arc(6 + r * 0.2, 45, r, -0.75, 0.75, t > 0.6 ? "#1f78c8" : "#3ea6f4", 0.9);
      arc(6 + r * 0.2, 45, r - 1.1, -0.5, 0.5, "#9be4ff", 0.4);
    }
    const cable = curve([26, 22 + b], [34, 3], [46, 17], 24).concat(curve([46, 17], [52, 24], [49, 30], 8));
    const k = Math.floor((f % 16) / 16 * cable.length);
    star(cable[k][0], cable[k][1], 1.2, "#3ec6f4");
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
return cochlear_implant_hi;
},
function(){
const peat_block_hi = (() => {
  // 切り出した泥炭の塊　12fps・48コマ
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

  const PEAT = mat("#0e0806 #1e120e #37211a #53342a #75503a #9a7050 #c99a62", "stone");
  const MOSS = mat("#0c2a14 #1f4a22 #35702a #5aa036 #9ad24c #d8f488", "stone", 0.2);

  function block(x, y, w, h, d, seed) {
    part(() => {
      const top = (u, v) => (h2(Math.floor(u * 1.3) + seed, Math.floor(v * 2.4)) - 0.5) * 0.24;
      raster(x, y - d, x + w + d, y + h, (u, v, px, py) => {
        const inFront = u >= x && u < x + w && v >= y && v < y + h;
        const tt = (y - v) / d, inTop = v < y && v >= y - d && u >= x + tt * d && u < x + w + tt * d;
        const ts = (u - x - w) / d, inSide = u >= x + w && u < x + w + d && v >= y - ts * d && v < y + h - ts * d;
        const fib = vn((u + seed) * 0.35, (v + seed) * 1.5) - 0.5;
        const pit = vn(u * 0.9 + seed, v * 0.9) - 0.5;
        if (inFront) {
          const layer = Math.sin((v + vn(u * 0.18 + seed, v * 0.1) * 3) * 1.9);
          let s = 0.36 + fib * 0.42 + pit * 0.2 + (layer > 0.8 ? -0.14 : layer < -0.85 ? 0.1 : 0);
          if (v < y + 0.9) s += 0.3;
          if (v > y + h - 2) s -= 0.16;
          if (u < x + 0.8) s += 0.14;
          return mc(PEAT, s, px, py);
        }
        if (inTop) return mc(PEAT, 0.55 + top(u, v) + pit * 0.3 + (u < x + tt * d + 0.8 ? 0.12 : 0), px, py);
        if (inSide) return mc(PEAT, 0.19 + fib * 0.26 + pit * 0.14, px, py);
        return 0;
      });
      for (let i = 0; i < w * 0.5; i++) {
        const fx = x + 1 + h2(i, seed) * (w - 4), fy = y + 1.5 + h2(seed, i) * (h - 3.5);
        const l = 0.8 + h2(i, i + seed) * 1.8;
        line(fx, fy, fx + l, fy + (h2(i + 3, seed) - 0.5), i % 3 ? "#9a7050" : "#c99a62", 0.4);
      }
    });
  }

  function scene(f, ph) {
    keep("blocks", () => {
      block(5, 49, 27, 13, 6, 3);
      block(33, 50, 23, 12, 6, 11);
      block(16, 34, 30, 14, 8, 23);
      for (const [mx, my, rx, ry] of [[26, 30, 6, 3.4], [33, 29, 5, 4], [40, 28, 4, 2.6], [20, 33, 3.5, 2.5], [10, 46, 4, 2.4], [53, 46, 3.5, 2]]) {
        part(() => {
          ell(mx, my, rx, ry, MOSS, -0.06);
          for (let i = 0; i < 14; i++) {
            const a = h2(i, mx) * TAU, r = Math.sqrt(h2(mx, i));
            ell(mx + rx * r * Math.cos(a), my + ry * r * Math.sin(a), 0.5, 0.5, MOSS, h2(i, my) * 0.4 - 0.2);
          }
        });
      }
      for (const m of [[23, 34, 3], [30, 33, 2], [37, 32, 4], [9, 48, 2]]) {
        part(() => tube([[m[0] + 0.5, m[1]], [m[0] + 0.5, m[1] + m[2]]], 1, 0.8, MOSS, -0.08));
      }
    });
    const s = Math.sin(ph);
    part(() => {
      tube([[33, 27], [33.3 + s * 0.4, 23], [34 + s, 19]], 0.9, 0.7, MOSS);
      ell(31 + s, 18, 3.1, 2, MOSS, 0.1);
      ell(37 + s, 16, 3.5, 2.2, MOSS, 0.16);
      line(31 + s - 2, 18.2, 33.6 + s, 18.6, "#35702a", 0.35);
      line(34.6 + s, 16.8, 39 + s, 15.4, "#35702a", 0.35);
    });
    // 根
    const root = (p, c, w) => { path(p, "#4a2c18", w + 0.6); path(p, c, w); };
    root([[44, 40], [47, 41 + s * 0.5], [50, 43 + s], [54, 42 + s]], "#d4a870", 0.55);
    root([[50, 43 + s], [52, 47 + s]], "#d4a870", 0.4);
    root([[16, 41], [13.6, 39.4 + s * 0.5], [11, 39 + s], [8, 41 + s]], "#d4a870", 0.55);
    root([[11, 39 + s], [10, 36.6 + s]], "#d4a870", 0.35);
    root([[28, 47], [30, 50], [30, 52], [27, 55]], "#a87c4c", 0.5);
    root([[30, 52], [32, 54.6]], "#a87c4c", 0.35);
    function drop(x, y, floor, off) {
      const t = (f + off) % 24;
      if (t < 12) {
        const r = 0.6 + t * 0.085;
        ell(x + 0.5, y + 0.4 + t * 0.08, r, r * 1.25, "#2a86c8");
        ell(x + 0.4, y + 0.3 + t * 0.08, r * 0.65, r * 0.8, "#5ac8f4");
        dot(x + 0.1, y - 0.1, 0.3, "#e8fbff");
      } else if (t < 19) {
        const k = t - 12;
        const dy = y + 2 + k * k * (floor - y - 2) / 36;
        beam(x + 0.5, dy - 1.6, x + 0.5, dy, "#9be4ff", 0.55);
        dot(x + 0.5, dy + 0.3, 1, "#2a86c8");
        dot(x + 0.3, dy, 0.6, "#5ac8f4");
      } else {
        const k = t - 19;
        for (const d of [-1, 1]) dot(x + 0.5 + d * (1.4 + k), floor - (k < 2 ? k * 1.2 : 1), k < 2 ? 0.55 : 0.35, "#5ac8f4");
        beam(x + 0.5 - 1 - k * 0.4, floor + 0.4, x + 0.5 + 1 + k * 0.4, floor + 0.4, "#2a86c8", 0.6);
      }
    }
    drop(48, 38, 43, 0);
    drop(61, 47, 63, 9);
    drop(11, 52, 63, 17);
    [[22, 40], [40, 55], [29, 38]].forEach((p, i) => {
      if ((f + i * 16) % 48 < 8) star(p[0], p[1], 1.1, "#9be4ff");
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
return peat_block_hi;
},
function(){
const traction_engine_hi = (() => {
  // 蒸気のけん引自動車　12fps・48コマ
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

  const BLK = mat("#0c0a16 #1c1a2c #302e46 #4a4a68 #7c80a4 #c0c4e0", "metal", 0.9);
  const IRON = mat("#22243a #3a3c54 #5c607e #868cac #c0c6de #f0f2ff", "metal", 0.5);
  const SMOKE = mat("#6a6888 #8a88a8 #b4b2cc #d8d6e8 #f6f5fc", "stone");

  function wheel(cx, cy, R, spokes, rot, rimR, lugs) {
    part(() => {
      raster(cx - R - 2, cy - R - 2, cx + R + 2, cy + R + 2, (u, v, x, y) => {
        const dx = u - cx, dy = v - cy, d = Math.sqrt(dx * dx + dy * dy);
        if (d > R + 1.3) return 0;
        const a = Math.atan2(dy, dx) - rot;
        if (d > R + (lugs && Math.cos(a * lugs) > 0.35 ? 1.1 : 0.15)) return 0;
        const li = d > 0 ? (-0.6 * dx - 0.75 * dy) / d : 0;
        if (d > R - rimR) {
          let s = 0.52 + li * 0.3;
          const e = (d - (R - rimR)) / rimR;
          if (e > 0.72) s += li * 0.22;
          if (e < 0.22) s -= li * 0.3;
          if (e > 0.4 && e < 0.55) s -= 0.12;
          return mc(IRON, s, x, y);
        }
        if (d > R - rimR - 0.8) return col("#1c1a2c");
        const arm = Math.abs(Math.sin(a * spokes / 2)) * d;
        if (arm < 1.25) return mc(RED, (li > 0 ? 0.72 : 0.5) - arm * 0.12, x, y);
        return mc(BLK, 0.12, x, y);
      });
      ell(cx, cy, R * 0.26, R * 0.26, GOLD);
      ell(cx, cy, R * 0.1, R * 0.1, K);
      for (let i = 0; i < 5 && R > 8; i++) ell(cx + R * 0.17 * Math.cos(rot + i * TAU / 5), cy + R * 0.17 * Math.sin(rot + i * TAU / 5), 0.3, 0.3, "#8a5412");
    });
  }

  function scene(f, ph) {
    const vib = (f >> 1) % 2 * 0.8;
    for (let i = 0; i < 3; i++) {
      const t = ((f % 24) / 24 + i / 3) % 1;
      const x = 53 - t * 24, y = 14 - 6 * t;
      const r = 2.5 + t * 3;
      part(() => {
        ell(x, y, r, r * 0.85, SMOKE, 0.12);
        ell(x + r * 0.7, y + 1, r * 0.6, r * 0.6, SMOKE, 0.04);
        ell(x - r * 0.55, y - r * 0.2, r * 0.55, r * 0.55, SMOKE, 0.18);
      });
    }
    keep("upper", () => {
      part(() => {
        cyl(50, 18, 7, 16, BLK);
        cyl(48, 15, 11, 4, GOLD);
        cyl(49.4, 22, 8.2, 1.8, GOLD);
      });
      part(() => {
        cyl(9, 21, 2.2, 20, IRON);
        cyl(24, 21, 2.2, 16, IRON, -0.1);
        box(4, 17, 26, 5.2, RED, { r: 2 });
        line(5.6, 19, 28.4, 19, "#ff7d62", 0.45);
        line(6, 22.8, 28, 22.8, "#ffcb3d", 0.8);
        for (let x = 7; x < 29; x += 4) ell(x, 23.8, 0.7, 0.8, GOLD);
      });
    }, 0, -vib);
    keep("boiler", () => {
      part(() => {
        cyl(20, 32, 39, 17, BLK, 0, true);
        for (const x of [28, 37, 46]) {
          cyl(x, 32, 2.2, 17, GOLD, 0, true);
          for (let y = 34; y < 48; y += 3) ell(x + 1.1, y, 0.3, 0.3, "#fffbe0");
        }
        cyl(53, 31, 8.2, 19, IRON, 0, true);
        ell(60, 40.5, 3.1, 9.2, BLK);
        ell(60.4, 40.5, 1.7, 5.4, BLK, -0.15);
        ell(60.4, 40.5, 0.6, 0.8, GOLD);
      });
      part(() => {
        box(6, 37, 19, 14.2, RED, { r: 1.4 });
        box(8.4, 41.4, 14.2, 5, RED, { r: 1, b: -0.14, bv: 0.6 });
        line(8, 40, 22.4, 40, "#ffcb3d", 0.7); line(8, 48.2, 22.4, 48.2, "#ffcb3d", 0.7);
        ell(15.5, 43.9, 1.6, 1.6, GOLD);
      });
      part(() => {
        box(31.4, 25.6, 5.2, 3, GOLD, { r: 1 });
        ell(34, 30.4, 5.2, 4.1, GOLD);
        line(29.4, 31.6, 38.6, 31.6, "#8a5412", 0.5);
      });
    }, 0, -vib);
    const t = f / N;
    wheel(51, 53, 9, 6, t * TAU * 8 / 6, 2.6, 10);
    wheel(19, 48, 14, 8, t * TAU * 5 / 8, 3.4, 15);
    wheel(42, 27 - vib, 8, 4, t * TAU * 8 / 4, 2, 0);
    const a = t * TAU * 8;
    part(() => {
      tube([[42 + 3 * Math.cos(a), 27 - vib + 3 * Math.sin(a)], [55, 33 - vib]], 1.2, 1.2, STEEL);
      ell(42 + 3 * Math.cos(a), 27 - vib + 3 * Math.sin(a), 1.4, 1.4, GOLD);
      ell(55, 33 - vib, 1.6, 1.6, STEEL);
    });
    for (let i = 0; i < 4; i++) {
      const u = (f + i * 3) % 12;
      if (u < 8) puff(61.6 + u * 0.25, 50 - u * 0.2 + i, 0.8 + u * 0.13, "#b4b2cc", "#e8e7f4");
      if (u < 7 && f % 24 < 14) puff(30 - u * 0.5 + i, 27 - u - vib, 0.8 + u * 0.16, "#a7a4c8", "#dcdaee");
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
return traction_engine_hi;
},
function(){
const maple_sugar_shack_hi = (() => {
  // 楓蜜の煮詰め小屋　12fps・48コマ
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

  const CAB = mat("#2e0c0a #5a1e18 #8a3020 #b4482a #d8703c #f4a064", "wood");
  const SNOW = mat("#6c84b4 #8ea6d0 #b8cdee #dcebff #ffffff", "grain", 0.3);
  const STEAM = mat("#8a88ac #a4a2c4 #c8c7e0 #e8e8f6 #ffffff", "stone");
  const BARK = mat("#22120e #3e2420 #624034 #8a6048 #b08460", "woodv");
  const LEAF = mat("#5a1406 #8a2410 #c43c18 #ee6420 #ffa23a #ffd470", "stone");

  function scene(f, ph) {
    keep("house", () => {
      part(() => {
        ell(34, 57, 30.2, 7.2, SNOW, 0.06);
        path(curve([12, 61], [26, 63], [40, 61], 10), "#b8cdee", 0.6);
      });
      part(() => {
        box(9, 35, 36.4, 21, CAB, { r: 0.5 });
        for (let y = 37; y < 56; y += 4) {
          line(9.6, y, 44.6, y, "#5a1e18", 0.6);
          line(9.6, y + 0.9, 44.6, y + 0.9, "#d8703c", 0.4);
          ell(10.6, y + 2.2, 1, 1.5, BARK); ell(43.6, y + 2.2, 1, 1.5, BARK);
        }
        box(9, 35, 36.4, 2.4, CAB, { r: 0.2, b: -0.34 });
      });
      part(() => {
        box(14, 42, 10.4, 14.2, WOOD, { r: 1 });
        for (const x of [17.4, 20.8]) line(x, 43.4, x, 55.4, "#5a2a1c", 0.5);
        line(14.8, 45.4, 23.6, 45.4, "#454a66", 0.8); line(14.8, 52.6, 23.6, 52.6, "#454a66", 0.8);
        ell(21.8, 49.4, 0.9, 0.9, GOLD);
      });
      part(() => box(29, 41, 11.4, 9.2, WOOD, { r: 0.8 }));
      part(() => {
        poly([[3, 38], [27, 20], [51, 38], [47, 40.4], [27, 26], [7, 40.4]], SNOW, { bv: 1.8, b: 0.08 });
        for (let i = 0; i < 6; i++) {
          ell(8 + i * 3.6, 36.4 - i * 2.7, 2.2, 1.6, SNOW, 0.12);
          ell(46 - i * 3.6, 36.4 - i * 2.7, 2.2, 1.6, SNOW, -0.06);
        }
      });
      part(() => {
        poly([[10, 37], [27, 25], [44, 37]], CAB, { b: -0.14, bv: 0.6 });
        line(15, 35, 39, 35, "#5a1e18", 0.6); line(21, 31, 33, 31, "#5a1e18", 0.6);
        ell(27, 30, 2.2, 2.2, WOOD); ell(27, 30, 1.2, 1.2, "#2e0c0a");
      });
      for (const i of [[8, 40, 3], [12, 37.4, 2], [43, 38.4, 3], [47, 40, 2]]) {
        poly([[i[0] - 0.1, i[1]], [i[0] + 1.7, i[1]], [i[0] + 0.7, i[1] + i[2] + 1]], "#7fb0e8");
        line(i[0] + 0.4, i[1] + 0.5, i[0] + 0.6, i[1] + i[2], "#dcebff", 0.4);
      }
      part(() => {
        box(20, 15, 14.4, 10.2, CAB, { r: 0.6 });
        for (let y = 18; y < 24; y += 2) {
          line(22.6, y, 31.6, y, "#2e0c0a", 0.9);
          line(22.6, y + 0.8, 31.6, y + 0.8, "#d8703c", 0.4);
        }
        poly([[16.6, 16.4], [27, 9.6], [37.8, 16.4], [35, 16.8], [27, 13.4], [19.4, 16.8]], SNOW, { bv: 1.2, b: 0.08 });
      });
    });
    // 窓の灯り
    const glow = f % 16 < 8;
    box(30.8, 42.8, 7.8, 5.8, glow ? "#ffe066" : "#ffcf3a", { r: 0.3 });
    ell(33, 45, 1.8, 1.6, glow ? "#fff6c0" : "#ffe066");
    line(34.6, 42.8, 34.6, 48.6, "#5a2a1c", 0.8); line(30.8, 45.8, 38.6, 45.8, "#5a2a1c", 0.8);
    keep("sill", () => { part(() => box(28, 49.6, 13.4, 2.4, SNOW, { r: 1.1 })); });
    for (let i = 0; i < 4; i++) {
      const t = ((f % 24) / 24 + i / 4) % 1;
      const x = 27 + t * 17 + 2 * Math.sin(t * 6), y = 13 - t * 5;
      const r = 2 + t * 4;
      part(() => {
        ell(x, y, r, r * 0.8, STEAM, 0.14);
        ell(x - r * 0.6, y + 1.5, r * 0.6, r * 0.55, STEAM, 0.08);
        ell(x + r * 0.45, y - r * 0.4, r * 0.5, r * 0.45, STEAM, 0.2);
      });
    }
    keep("tree", () => {
      part(() => {
        cyl(57, 24, 7.2, 34, BARK);
        for (let y = 27; y < 56; y += 5) {
          line(58 + (y % 3), y, 58.4 + (y % 3), y + 2.6, "#22120e", 0.7);
          line(62 - (y % 4) * 0.5, y + 2, 62 - (y % 4) * 0.5, y + 4, "#b08460", 0.4);
        }
      });
      part(() => {
        ell(60, 24, 6.1, 5.1, LEAF);
        ell(55, 27, 3.6, 3.1, LEAF, -0.05);
        for (let i = 0; i < 16; i++) {
          const a = h2(i, 7) * TAU, r = Math.sqrt(h2(9, i));
          ell(59 + 5.4 * r * Math.cos(a), 24.6 + 4.4 * r * Math.sin(a), 0.9, 0.7, LEAF, h2(i, i) * 0.4 - 0.15);
        }
      });
      part(() => {
        box(52, 36, 6, 2.2, STEEL, { r: 0.6 });
        box(52, 37.6, 2.2, 2.6, STEEL, { r: 0.5, b: -0.1 });
      });
      part(() => {
        poly([[46, 49], [60.4, 49], [58.4, 61.4], [48, 61.4]], WOOD, { bv: 1.6, gr: 0.8 });
        for (const x of [49.6, 53.2, 56.8]) line(x, 50.4, x - (x - 53.2) * 0.16, 60.6, "#5a2a1c", 0.45);
        box(47, 52, 12.6, 1.4, STEEL, { r: 0.3, bv: 0.4 }); box(48, 57.8, 10.6, 1.4, STEEL, { r: 0.3, bv: 0.4 });
        ell(53.2, 49, 7.2, 2.1, WOOD, 0.1);
        ell(53.2, 49, 5.6, 1.3, "#d8860e");
        ell(51.4, 48.7, 1.8, 0.5, "#ffd45a");
      });
    });
    const t = f % 12;
    const dy = 40 + t * t * 0.11;
    if (t < 9) {
      dot(52.6, dy, 0.85, "#a86008"); dot(52.4, dy - 0.3, 0.55, "#f0a014"); dot(52.2, dy - 0.6, 0.2, "#ffd45a");
      beam(52.6, dy - 1.8, 52.6, dy - 0.6, "#f0a014", 0.45);
    } else {
      dot(49.6 - (t - 9), 47, 0.55, "#ffc423"); dot(56.4 + (t - 9), 47, 0.55, "#ffc423");
      beam(51 - (t - 9) * 0.7, 49.2, 54.4 + (t - 9) * 0.7, 49.2, "#ffe37a", 0.45);
    }
    for (let i = 0; i < 11; i++) {
      const y = 3 + ((i * 17 + f) % 48);
      const x = 4 + (i * 23) % 60 + Math.sin(ph * 2 + i);
      dot(x, y, i % 3 ? 0.5 : 0.75, "#8fb4e8");
      if (!(i % 3)) dot(x - 0.3, y - 0.3, 0.25, "#e8f4ff");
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
return maple_sugar_shack_hi;
},
function(){
const ems_ab_belt_hi = (() => {
  // 腹筋を刺激する電気ベルト　12fps・48コマ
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

  const SHEET = mat("#08060f #12101e #242234 #3a3a52 #60647e #8c90ac", "cloth");
  const PAD = mat("#24283e #3a3e5a #565c7c #777e9e #a6aecb #d4daf0", "stone", 0.4);
  const ON = mat("#0a3260 #14508c #1f7fc4 #39aee8 #9be4ff #e8fbff", "grain", 0.6);
  const SCREEN = mat("#08102c #10204a #1c3a7a #2e5cb0 #5a8ee0", null, 0.8);
  const HALF = [[34, 15], [44, 6], [58, 5], [65, 13], [61, 21], [52, 24], [66, 28], [66, 39], [52, 42], [60, 48], [62, 58], [54, 63], [42, 60], [34, 51]];

  function scene(f, ph) {
    const step = Math.floor((f % 24) / 4);
    const row = step % 3;
    const tw = (f % 4 < 2 ? 1 : -1) * 0.8;
    keep("sheet", () => {
      part(() => {
        for (const d of [-1, 1]) {
          const p = HALF.map(q => [34 + d * (q[0] - 34), q[1]]);
          poly(p, SHEET, { b: d < 0 ? -0.1 : -0.2, bv: 2 });
          // 縫い目
          const inner = p.map(q => [34 + (q[0] - 34) * 0.91, 33 + (q[1] - 33) * 0.92]);
          for (let i = 1; i + 2 < inner.length; i++) {
            const a = inner[i], b = inner[i + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.4);
            for (let k = 0; k < n; k++) {
              line(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[0] + (b[0] - a[0]) * (k + 0.5) / n, a[1] + (b[1] - a[1]) * (k + 0.5) / n, "#60647e", 0.4);
            }
          }
        }
        box(33, 14, 2.2, 38, SHEET, { r: 0.5, b: -0.06 });
      });
    });
    for (let r = 0; r < 3; r++) {
      for (const d of [-1, 1]) {
        const on = r === row;
        const x = 34 + d * [18, 23, 17][r] + (on ? tw : 0);
        const y = [14, 33, 53][r];
        part(() => {
          ell(x, y, 7.6, 5.6, on ? ON : PAD);
          ell(x, y, 5.8, 4.1, on ? ON : PAD, -0.12);
          ell(x, y, 4, 2.7, on ? ON : PAD, on ? 0.34 : -0.04);
          for (let i = -2; i <= 2; i++) ell(x + i * 1.5, y, 0.32, 0.32, on ? "#1f7fc4" : "#a6aecb");
        });
        if (on) {
          const e = (f % 4) / 2;
          for (const k of [-1, 1]) {
            beam(x + d * 6, y + k * 6, x + d * (7 + e * 0.5), y + k * (7.6 + e), "#2a9ae8", 0.8);
            beam(x + d * 7.4, y + k * 3.2, x + d * (8 + e * 0.4), y + k * (3.6 + e * 0.4), "#9be4ff", 0.55);
          }
        }
      }
    }
    keep("unit", () => {
      part(() => {
        ell(34, 33, 8.1, 10.1, STEEL);
        ell(34, 33, 6.6, 8.6, STEEL, -0.16);
        ell(34, 33, 5.6, 7.6, SCREEN);
        line(31.6, 28.4, 36.4, 28.4, "#ffffff", 0.8); line(34, 26.4, 34, 30.4, "#ffffff", 0.8);
        line(31.6, 38.6, 36.4, 38.6, "#ffffff", 0.8);
        path(curve([28, 30.8], [28.6, 27.4], [32, 26.9], 6), "#d0ecff", 0.5);
      });
    });
    box(32.2, 31.4, 3.8, 3.8, f % 8 < 4 ? "#5ff5ff" : "#2a9ae8", { r: 1 });
    ell(33.2, 32.4, 0.5, 0.5, "#ffffff");
    for (let r = 0; r < 3; r++) {
      const y1 = [14, 33, 53][r], x1 = [18, 23, 17][r] - 7;
      for (const d of [-1, 1]) {
        const ax = 34 + d * 7, ay = [27, 33, 39][r], bx = 34 + d * x1, by = y1;
        const n = Math.max(4, Math.round(Math.hypot(bx - ax, by - ay) * 1.6));
        const at = i => [ax + (bx - ax) * i / n, ay + (by - ay) * i / n + Math.sin(i * 0.9) * 0.9];
        for (let i = 0; i < n; i++) {
          const p = at(i), q = at(i + 1);
          const on = r === row && ((i - f * 1.6) % 8 + 8) % 8 < 5;
          if (on) { line(p[0], p[1], q[0], q[1], "#1f7fc4", 1.6); line(p[0], p[1], q[0], q[1], "#5ff5ff", 0.65); }
          else line(p[0], p[1], q[0], q[1], "#1c4a7a", 0.7);
        }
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
return ems_ab_belt_hi;
},
function(){
const glitter_glue_hi = (() => {
  // きらきらラメのり　12fps・48コマ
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

  const CLEAR = mat("#3a6298 #5a86c4 #86b4e8 #b8dcff #e8f6ff #ffffff", "grain", 0.8);
  const CAP = mat("#380e40 #6a2070 #a036a0 #d45cc4 #ff9ce4 #ffd8f4", "grain", 0.8);
  const GLUE = mat("#5a1458 #8a2a86 #c046b0 #ee74cc #ffb0e4 #ffe0f6", "grain", 1.2);

  function scene(f, ph) {
    const prog = f < 36 ? f / 35 : 1;
    const track = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      track.push([9 + 48 * t, 52 + 6 * Math.sin(t * TAU * 1.5) - 2 * t]);
    }
    const n = Math.max(2, Math.round(prog * 60));
    const tip = track[n];
    part(() => {
      tube(track.slice(0, n + 1), 3.7, 3.7, GLUE);
      for (let i = 1; i + 2 < n; i += 2) line(track[i][0], track[i][1] - 1.8, track[i + 2][0], track[i + 2][1] - 1.8, "#ffb0e4", 0.55);
    });
    for (let i = 2; i < n; i += 2) {
      const p = track[i];
      const k = (i + (f >> 2)) % 3;
      const x = p[0] + ((i * 7) % 5 - 2) * 0.55, y = p[1] + ((i * 11) % 7 - 3) * 0.75;
      const c = ["#ffe066", "#ffffff", "#6ff0ff"][k];
      line(x - 0.5, y, x + 0.5, y, c, 0.5); line(x, y - 0.5, x, y + 0.5, c, 0.5);
      if (i % 5 === 3 && (i * 7 + f) % 24 < 6) star(p[0], p[1] - 1, 2, "#ffc423", "#ffffff");
    }
    const tx = tip[0], ty = tip[1] - 3;
    const lean = 1 - 0.9 * prog;
    const ux = 0.62 * (2 * lean - 1);
    const len = Math.sqrt(ux * ux + 1);
    const dx = ux / len, dy = -1 / len;
    const at = (d, s) => [tx + dx * d - dy * (s || 0), ty + dy * d + dx * (s || 0)];
    const squeeze = f < 36 ? (f % 8 < 4 ? 0 : 1.2) : 0;
    part(() => {
      const body0 = [at(9, -4), at(14, -8 + squeeze), at(24, -7.6 + squeeze * 0.6), at(33, -7.5), at(33, 7.5), at(24, 7.6 - squeeze * 0.6), at(14, 8 - squeeze), at(9, 4)];
      raster(tx - 40, ty - 44, tx + 40, ty + 4, (u, v, x, y) => {
        const d = (u - tx) * dx + (v - ty) * dy, s = -(u - tx) * dy + (v - ty) * dx;
        if (d < 9 || d > 33) return 0;
        const half = d < 14 ? 4 + (d - 9) / 5 * (4 - squeeze) : 8 - squeeze * Math.max(0, 1 - (d - 14) / 16) - (d > 24 ? (d - 24) * 0.05 : 0);
        if (Math.abs(s) > half) return 0;
        const q = s / half;
        let val = 0.66 - q * 0.26;
        if (q > -0.72 && q < -0.46) val += 0.24;
        if (Math.abs(q) > 0.86) val -= 0.18;
        if (q > 0.6 && q < 0.74) val += 0.14;
        return mc(CLEAR, val, x, y);
      });
      poly([at(33, -7.6), at(37, -8.6), at(37, 8.6), at(33, 7.6)], CAP, { bv: 1 });
      for (let s = -6; s <= 6; s += 2) line(at(33.4, s)[0], at(33.4, s)[1], at(36.6, s * 1.1)[0], at(36.6, s * 1.1)[1], "#6a2070", 0.45);
      tube([at(37, -7.5), at(37, 7.5)], 1.6, 1.6, CAP);
      tube([at(1), at(9)], 1.2, 2.7, CAP);
      line(body0[1][0], body0[1][1], body0[3][0], body0[3][1], "#e8f6ff", 0.4);
    });
    for (let i = 0; i < 20; i++) {
      const d = 12 + ((i * 13) % 20) - (f < 36 ? ((f + i * 3) % 12) / 4 : 0);
      const s = ((i * 7) % 11) - 5 + Math.sin(ph + i);
      const p = at(d, s);
      const gold = i % 2 === 0;
      ell(p[0], p[1], 0.55, 0.55, gold ? "#f4ae10" : "#8e94b8");
      ell(p[0] - 0.2, p[1] - 0.3, 0.2, 0.2, gold ? "#fff09a" : "#ffffff");
      if ((i * 5 + f) % 24 < 4) star(p[0], p[1], 1.1, gold ? "#ffc423" : "#8e94b8");
    }
    const l0 = at(14, -5), l1 = at(29, -5), l2 = at(30.6, -5);
    line(l0[0], l0[1], l1[0], l1[1], "#ffffff", 1);
    ell(l2[0], l2[1], 0.4, 0.4, "#ffffff");
    if (f < 36) star(tip[0], tip[1] - 1, 1.2, "#ffffff", "#ffe066");
    else {
      [[14, 40], [36, 40], [59, 41], [24, 61], [50, 62]].forEach((s, i) => {
        const u = (f + i * 3) % 12;
        star(s[0], s[1], u < 4 ? 1 : u < 8 ? 2 : 0.3, i % 2 ? "#e040b0" : "#ffb200", "#fff7c0");
      });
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
return glitter_glue_hi;
}
]);
