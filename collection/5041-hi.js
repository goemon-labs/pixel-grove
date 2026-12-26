window.pixelBatch("5041-hi",[
function(){
const egg_coffee_hi = (() => {
  // ベトナムのたまごコーヒー　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function stroke(pts, r, fn) {
    for (let k = 1; k < pts.length; k++) cap(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], r, r, fn);
  }
  function dot(lx, ly, c, w) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = w || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) set(x + i, y + j, c);
  }
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const gls = ramp("3c4c74 5c7098 94acd0 d0e0f4 ffffff");
  const cof = ramp("0e0604 1c0c0c 3a1a10 5e2e18 8c4c24");
  const crm = ramp("8c5408 c07a14 eaa822 ffd038 ffe874 fff8c4");
  const spn = ramp("5c6480 8890a8 c4cce0 eef2fc ffffff");
  const hi = crm[crm.length - 1];
  const saucer = layer(() => {
    ell(36, 60, 27, 6, M(gls, 0.72, 0.8));
    ell(36, 59.4, 23, 4.4, M(gls, 0.86, 0, (lx) => (36 - lx) * 0.008));
    ell(36, 59, 18, 3, M(gls, 0.55, 0, (lx) => (lx - 36) * 0.012));
    line(spline([[12, 62], [24, 65], [36, 65.6], [48, 65], [60, 62]], false, 8), gls[11], true);
  });
  const glass = layer(() => {
    poly([[20, 25], [52, 25], [48, 60], [45, 62], [27, 62], [24, 60]], (l, x, y, lx) => tone(gls, 0.78 - Math.max(0, lx - 40) * 0.02, x, y));
    poly([[23, 36], [49, 36], [46, 56], [26, 56]], (l, x, y, lx, ly) => tone(cof, (ly < 39 ? 0.7 : 0.46) - (lx - 30) * 0.014 - Math.max(0, ly - 48) * 0.025 + (vn(lx * 0.6, ly * 0.4) - 0.5) * 0.14, x, y));
    cap(26.6, 42, 28.6, 53, 0.6, 0.6, cof[cof.length - 1]);
    poly([[24, 57], [48, 57], [46, 60], [26, 60]], M(gls, 0.56, 0, (lx) => Math.sin(lx * 1.3) * 0.16));
    line([[27, 58], [34, 58]], WHITE);
  }, 0.5);
  function render(f) {
    const ph = f * TAU / 48;
    const wob = Math.sin(ph * 2);
    const sink = 2.5 - 2.5 * Math.cos(ph);
    stamp(saucer); stamp(glass);
    part(() => {
      const top = [];
      for (let i = 0; i <= 8; i++) top.push([21 + i * 3.75, 23 - 8 * Math.sin(i / 8 * Math.PI) + 1.3 * Math.sin(i * 1.9 + ph * 2)]);
      const cream = spline(top, false, 8).concat([[51, 28], [50, 37], [44, 39 + wob], [37, 37 - wob], [30, 39 + wob], [22, 37], [21, 28]]);
      poly(cream, (l, x, y, lx, ly) => {
        const v = 0.72 - (lx - 36) / 44 - (ly - 25) / 36 + 0.07 * Math.sin(lx * 0.7 + ly * 0.9 + ph) + (h2(x, y) - 0.5) * 0.06;
        return tone(crm, v, x, y);
      });
      const swirl = spline([[28, 24], [34, 19 + wob], [43, 20], [44, 25], [37, 27], [34, 24], [38, 22]], false, 12);
      line(swirl.map((q) => [q[0], q[1] + 1.3]), crm[5], true);
      stroke(swirl, 0.6, hi);
      const band = spline([[24, 33], [31, 31 + wob], [38, 33], [47, 31]], false, 10);
      line(band, crm[crm.length - 3], true);
      line(band.map((q) => [q[0], q[1] + 1]), crm[5], true);
      for (let k = 0; k < 9; k++) {
        const x = 24 + (k * 11) % 24, y = 28 + (k * 5) % 10;
        if ((f + k * 8) % 24 < 14) { ell(x, y, 1, 1, crm[4]); ell(x - 0.15, y - 0.15, 0.7, 0.7, crm[11]); dot(x - 0.6, y - 0.6, hi, 1); }
      }
    }, 0.5);
    for (let y = 26; y < 57; y += 0.4) {
      const x = 22 + (y - 25) * 0.11;
      dot(x, y, y > 37 ? gls[7] : crm[14], 1);
      if (y > 28 && y < 46) dot(x + 0.9, y, WHITE, 1);
    }
    line([[52, 25], [48, 59]], gls[2]);
    line([[20, 25], [24, 60], [27, 62]], gls[3]);
    part(() => {
      cap(58, 7 + sink, 45, 18 + sink, 1.9, 1.4, M(spn, 0.68, 1.1));
      ell(58.5, 8 + sink, 3.6, 3.6, M(spn, 0.66, 1.1));
      ell(58.5, 8 + sink, 1.7, 1.7, M(spn, 0.56, -0.7));
      ell(44, 19 + sink, 2.9, 2.3, M(spn, 0.6, 1));
    });
    fx(42, 21 + sink, hi); fx(46, 21 + sink, hi); fx(43, 22.4 + sink, crm[11], 1);
    for (let j = 0; j < 2; j++) {
      for (let k = 0; k < 12; k += 0.5) {
        const y = 14 - ((k + f / 2) % 12);
        const x = 20 + j * 10 + Math.sin(y * 0.6 + j * 2) * 2;
        if (k % 6 < 4 && y > 3) fx(x, y, y < 7 ? gls[7] : gls[10], y < 7 ? 1 : 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return egg_coffee_hi;
},
function(){
const tequila_sunrise_hi = (() => {
  // 朝焼けカクテル　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  function rect(x0, y0, x1, y1, fn) {
    const flat = typeof fn === "number";
    for (let y = Math.ceil(y0 * Z - 0.5); y < y1 * Z - 0.5; y++) {
      for (let x = Math.ceil(x0 * Z - 0.5); x < x1 * Z - 0.5; x++) {
        set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, (y + 0.5) / Z));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function rot(pts, cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map((q) => [cx + (q[0] - cx) * c - (q[1] - cy) * s + (dx || 0), cy + (q[0] - cx) * s + (q[1] - cy) * c + (dy || 0)]);
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function spark(lx, ly, r, c1, c2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n / 2 ? c2 : c1;
      post.push([x + k, y, c, 1], [x - k, y, c, 1], [x, y + k, c, 1], [x, y - k, c, 1]);
    }
    post.push([x + 1, y + 1, c1, 1], [x - 1, y - 1, c1, 1], [x + 1, y - 1, c1, 1], [x - 1, y + 1, c1, 1]);
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const gls = ramp("4c5c88 6a7ca8 a4bcdc dcecfa ffffff");
  const sun = ramp("5c0418 7c0c24 b81428 e83024 ff6018 ff8c14 ffb420 ffd838 fff088", 26);
  const rind = ramp("a44808 e86c0c ff9c1c ffd060 fff4c0");
  const stg = C("2c8434"), stl = C("5cc444");
  const straw = layer(() => {
    cap(34, 40, 21, 5.4, 1.6, 1.6, (l, x, y, lx, ly) => mix((lx + ly) % 7 < 3 ? stg : stl, l > 0.6 ? WHITE : SHADE, Math.abs(l - 0.6) * 0.7));
  });
  const glass = layer(() => {
    poly([[20, 15], [50, 15], [47, 62], [44, 65], [26, 65], [23, 62]], M(gls, 0.74, 0, (lx) => (35 - lx) * 0.004));
  }, 0.4);
  const fruit = layer(() => {
    ell(50, 17, 11, 11, M(rind, 0.34, 0.7, TX.leather));
    ell(50, 17, 9.5, 9.5, rind[rind.length - 2]);
    ell(50, 17, 8.2, 8.2, (l, x, y, lx, ly) => {
      const a = Math.atan2(ly - 17, lx - 50), d = Math.hypot(lx - 50, ly - 17);
      return tone(rind, 0.5 - (d / 8) * 0.14 + Math.sin(a * 24 + d * 2) * 0.07 + (h2(x, y) - 0.5) * 0.18, x, y);
    });
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + 0.3;
      cap(50, 17, 50 + Math.cos(a) * 8, 17 + Math.sin(a) * 8, 0.5, 0.5, rind[rind.length - 1]);
    }
    ell(50, 17, 1.7, 1.7, rind[rind.length - 1]);
  }, 0.5);
  function render(f) {
    const ph = f * TAU / 48;
    stamp(straw); stamp(glass);
    part(() => {
      const blobs = [];
      for (let k = 0; k < 3; k++) {
        const t = ((f + k * 16) % 48) / 48;
        blobs.push([28 + k * 7 + Math.sin(t * 5 + k) * 2, 30 + t * 26, 2.6 - t, 1 - t * 0.6]);
      }
      poly([[22, 20], [48, 20], [46, 59], [24, 59]], (l, x, y, lx, ly) => {
        const wave = Math.sin(lx * 0.35 + ph * 2) * 1.6 + Math.sin(lx * 0.8 - ph) * 0.8;
        let v = (59 - ly - wave) / 37;
        for (const b of blobs) {
          const dx = (lx - b[0]) / b[2], dy = (ly - b[1]) / 7;
          const d = dx * dx + dy * dy;
          if (d < 1) v -= 0.36 * b[3] * (1 - d * 0.5);
        }
        const u = (lx - 35) / 13;
        return tone(sun, v * 0.94 + 0.06 - u * u * 0.08 + (u > -0.75 && u < -0.55 ? 0.09 : 0), x, y);
      });
      rect(22, 19, 49, 21, (l, x, y, lx, ly) => tone(sun, ly < 19.9 ? 1 : 0.84, x, y));
    }, 0, 0);
    const ice = (x, y, a) => {
      const dy = Math.sin(ph + a * 3) * 1.2;
      const p = rot([[x - 5, y - 5 + dy], [x + 5, y - 5 + dy], [x + 5, y + 5 + dy], [x - 5, y + 5 + dy]], x, y + dy, a);
      for (let yy = Math.floor((y - 8) * Z); yy < (y + 9) * Z; yy++) {
        for (let xx = Math.floor((x - 8) * Z); xx < (x + 8) * Z; xx++) {
          const q = rot([[(xx + 0.5) / Z, (yy + 0.5) / Z]], x, y + dy, -a)[0];
          const u = Math.abs(q[0] - x), v = Math.abs(q[1] - y - dy), i = yy * S + xx;
          if (u < 5 && v < 5 && fb[i]) fb[i] = mix(fb[i], WHITE, Math.max(u, v) > 4 ? 0.5 : (q[0] - x) + (q[1] - y - dy) < -4 ? 0.34 : 0.14);
        }
      }
      line([p[0], p[1]], WHITE); line([p[0], p[3]], WHITE); line([p[1], p[2], p[3]], sun[sun.length - 2]);
    };
    ice(30, 25, 0.35);
    ice(40, 33, -0.3);
    part(() => {
      poly([[24, 60], [46, 60], [44, 63], [26, 63]], M(gls, 0.56, 0, (lx) => Math.sin(lx * 1.4) * 0.18));
      line([[27, 61], [34, 61]], WHITE);
    }, 0, 0);
    cap(23.4, 18, 25.2, 56, 0.55, 0.55, gls[10]);
    line([[24.8, 18], [26.6, 50]], WHITE);
    line([[46, 22], [44, 55]], sun[sun.length - 3]);
    line([[20, 15], [23, 62], [26, 65]], gls[2]);
    line([[50, 15], [47, 62], [44, 65]], gls[2]);
    line([[21, 15], [49, 15]], WHITE); line([[21, 16], [49, 16]], gls[9]);
    stamp(fruit);
    for (let k = 0; k < 7; k++) {
      const t = ((f + k * 7) % 48) / 48;
      const y = 56 - t * 34, x = 27 + (k * 7) % 18 + Math.sin(t * 9);
      fx(x, y, sun[sun.length - 1], 1 + (k % 2)); fx(x - 0.4, y - 0.4, WHITE, 1);
    }
    const d = (f % 48) / 48;
    part(() => { cap(48, 40 + d * 16, 48, 41.6 + d * 16, 0.4, 0.9, gls[12]); }, 0, 1);
    if (f % 24 < 6) spark(58, 8, 1 + (f % 3 === 0 ? 2 : 1), sun[21], WHITE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return tequila_sunrise_hi;
},
function(){
const baobab_dusk_hi = (() => {
  // バオバブ並木の夕暮れ　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  function rect(x0, y0, x1, y1, fn) {
    const flat = typeof fn === "number";
    for (let y = Math.ceil(y0 * Z - 0.5); y < y1 * Z - 0.5; y++) {
      for (let x = Math.ceil(x0 * Z - 0.5); x < x1 * Z - 0.5; x++) {
        set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, (y + 0.5) / Z));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  function mask(x0, y0, x1, y1, r) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
        if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > r) T[y * S + x] = 0;
      }
    }
  }
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const sky = ramp("2a1c54 56286c 8c3474 c4486c ec6c54 ff9c48 ffc854", 25);
  const sunR = ramp("ffb048 ffc854 ffe078 fff0a0 fffadc");
  const land = ramp("1c0818 2a1024 4c1c28 6c2824 8c3828");
  const road = ramp("5c1c20 7c2c24 a84428 cc6430 e8904c ffb470");
  const bark = ramp("14060e 2a1024 3c182a 5c2830 8c4030 c86434");
  const grass = C("5c3438"), bird = C("2a1024");
  const backdrop = layer(() => {
    rect(5, 5, 67, 47, (l, x, y, lx, ly) => tone(sky, (ly - 5) / 42 + (vn(lx * 0.06, ly * 0.4) - 0.5) * 0.08, x, y));
    ell(36, 43, 11.4, 11.4, (l, x, y, lx, ly, nx, ny) => tone(sunR, 0.75 - Math.hypot(nx, ny) * 0.55, x, y));
    ell(36, 44, 7, 7, (l, x, y, lx, ly, nx, ny) => tone(sunR, 1 - Math.hypot(nx, ny) * 0.3, x, y));
    // 遠い丘と大地
    poly([[5, 46], [12, 44.4], [20, 45.6], [27, 44.8], [32, 46], [40, 46], [47, 44.6], [57, 45.8], [67, 44], [67, 47], [5, 47]], land[1]);
    rect(5, 46, 67, 67, (l, x, y, lx, ly) => tone(land, 0.9 - (ly - 46) / 22 + TX.stone(lx, ly, x, y), x, y));
    line([[5, 46.2], [67, 46.2]], grass);
    poly([[33, 46], [39, 46], [60, 67], [12, 67]], (l, x, y, lx, ly) => tone(road, 0.82 - (ly - 46) / 32 - Math.abs(lx - 36) * 0.004 + TX.stone(lx, ly, x, y) * 0.9, x, y));
    for (const q of [[[34, 47], [22, 67]], [[38, 47], [50, 67]]]) { cap(q[0][0], q[0][1], q[1][0], q[1][1], 0.15, 1.1, road[2]); }
    line([[35, 47], [25.6, 67]], road[12], true); line([[37, 47], [46.4, 67]], road[12], true);
    for (let k = 0; k < 30; k++) {
      const y = 49 + h2(k, 7) * 16, w = 0.3 + (y - 46) * 0.03, x = 36 + (h2(7, k) - 0.5) * (6 + (y - 46) * 2);
      ell(x, y, w, w * 0.7, road[k % 2 ? 12 : 3]);
    }
    for (let k = 0; k < 60; k++) {
      const x = 6 + h2(k, 11) * 60, y = 49 + h2(11, k) * 16;
      if (Math.abs(x - 36) > 5 + (y - 46) * 1.2) line([[x, y], [x + (k % 3 - 1) * 0.8, y - 1 - (y - 46) * 0.08]], k % 3 ? grass : road[4]);
    }
  }, 0, 0);
  const tree = (x, base, s, side) => layer(() => {
    const top = base - 30 * s;
    const tex = (lx, ly, px, py) => {
      const u = (lx - x) / (6 * s);
      return Math.max(0, u * side - 0.45) * 1.1 + (Math.sin(lx * 3.6 + vn(lx, ly * 0.3) * 4) > 0.7 ? -0.1 : 0) + (vn(lx * 1.4, ly * 0.5) - 0.5) * 0.2;
    };
    const m = (l, px, py, lx, ly) => tone(bark, 0.2 + tex(lx, ly, px, py), px, py);
    poly(spline([[x - 6 * s, base], [x - 5 * s, base - 9 * s], [x - 5.5 * s, base - 19 * s], [x - 2.5 * s, top], [x + 2.5 * s, top], [x + 5.5 * s, base - 19 * s], [x + 5 * s, base - 9 * s], [x + 6.5 * s, base]], true, 8), m);
    for (const q of [[-12, -7], [-7, -10], [0, -11], [7, -10], [12, -6]]) {
      const ex = x + q[0] * s, ey = top + q[1] * s;
      cap(x + q[0] * s * 0.15, top + 2 * s, ex, ey, 2.2 * s, 0.8 * s, bark[2]);
      cap((x + ex) / 2, (top + ey) / 2, ex + (q[0] < 0 ? -1 : 1) * 2.4 * s, (top + ey) / 2 - 3 * s, 0.7 * s, 0.4 * s, bark[2]);
      for (let k = 0; k < 9; k++) {
        const ox = (h2(k, q[0]) - 0.5) * 7 * s, oy = (h2(q[0], k) - 0.6) * 2.6 * s;
        ell(ex + ox, ey - 1 + oy, 2 * s, 1.2 * s, bark[1]);
      }
      line([[ex - 2.4 * s, ey - 2.4 * s - 0.6], [ex + 2 * s, ey - 2.2 * s - 0.8]], bark[4], true);
    }
    cap(x + side * 4.6 * s, base - 3 * s, x + side * 4.6 * s, base - 17 * s, 0.35 * s, 0.35 * s, bark[bark.length - 1]);
    for (const q of [[-4, 1], [4, 1], [-7, 0.4], [7, 0.4]]) cap(x + q[0] * s * 0.6, base - 2 * s, x + q[0] * s * 1.2, base + q[1] * s, 1.2 * s, 0.5 * s, bark[1]);
  }, 0, 0);
  const trees = [tree(27, 48, 0.42, 1), tree(46, 48, 0.42, -1), tree(20, 53, 0.68, 1), tree(54, 53, 0.68, -1), tree(11, 63, 1, 1), tree(62, 63, 1, -1)];
  function render(f) {
    stamp(backdrop);
    const cloud = (x0, y, w, v, speed) => {
      const x = ((x0 + f * speed) % 96 + 96) % 96 - 14;
      part(() => {
        const c = (l, px, py, lx, ly) => tone(sky, v + (ly - y) * 0.06 + (vn(lx * 0.6, ly) - 0.5) * 0.08, px, py);
        ell(x, y, w, 2.2, c);
        ell(x + w * 0.4, y - 1.5, w * 0.5, 2, c);
        ell(x - w * 0.4, y - 0.8, w * 0.35, 1.5, c);
        ell(x + w * 0.05, y - 1, w * 0.4, 1.8, c);
        line([[x - w * 0.8, y + 1.7], [x + w * 0.8, y + 1.7]], sky[Math.min(24, (v * 24 + 8) | 0)], true);
      }, 0, 0);
    };
    cloud(20, 13, 11, 0.3, 1);
    cloud(68, 21, 9, 0.46, 1);
    cloud(44, 30, 13, 0.64, 1);
    for (const t of trees) stamp(t);
    for (let k = 0; k < 3; k++) {
      const x = ((f * 2 + 34 - k * 7) % 96 + 96) % 96 - 8, y = 18 + [0, 4, -4][k] + Math.sin((f + k * 4) * TAU / 16);
      const w = (f + k * 3) % 8 < 4 ? -1.4 : 1.2;
      part(() => {
        ell(x, y, 0.9, 0.7, bird);
        line(spline([[x - 3.6, y + w], [x - 1.8, y + w * 0.1 - 0.4], [x, y]], false, 6), bird);
        line(spline([[x, y], [x + 1.8, y + w * 0.1 - 0.4], [x + 3.6, y + w]], false, 6), bird);
        line([[x - 1.6, y + 0.2], [x, y + 0.5], [x + 1.6, y + 0.2]], bird);
      }, 0, 0);
    }
    mask(5, 5, 67, 67, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return baobab_dusk_hi;
},
function(){
const glow_shroom_forest_hi = (() => {
  // 光るキノコの幻想林　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  function rect(x0, y0, x1, y1, fn) {
    const flat = typeof fn === "number";
    for (let y = Math.ceil(y0 * Z - 0.5); y < y1 * Z - 0.5; y++) {
      for (let x = Math.ceil(x0 * Z - 0.5); x < x1 * Z - 0.5; x++) {
        set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, (y + 0.5) / Z));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function dot(lx, ly, c, w) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = w || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) set(x + i, y + j, c);
  }
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  // 角丸の枠で背景を切り抜く
  function mask(x0, y0, x1, y1, r) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
        if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > r) T[y * S + x] = 0;
      }
    }
  }
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const night = ramp("110c30 1e1650 332472 503698 7454bc", 20);
  const teal = ramp("0c4450 0c6470 14a4a4 38dcc8 90fce0 e8fff4");
  const rose = ramp("50105c 8c1c80 d038ac ff70cc ffb8e8 fff0fa");
  const stem = ramp("6c5c90 b8a8d8 e4dcf4 ffffff");
  const moss = ramp("081c24 104c48 1c7860 38a870");
  const violet = C("7454bc");
  const backdrop = layer(() => {
    rect(5, 5, 67, 67, (l, x, y, lx, ly) => tone(night, (ly - 5) / 70 + 0.13 * Math.sin(lx * 0.13 + vn(lx * 0.1, ly * 0.1) * 3), x, y));
    for (const t of [[13, 4], [28, 2], [47, 3], [61, 4]]) {
      cap(t[0], 4, t[0] + 1, 52, t[1] * 0.8, t[1], (l, x, y, lx, ly) => tone(night, 0.08 + l * 0.2 + (Math.sin(lx * 3 + vn(lx, ly * 0.2) * 5) > 0.6 ? -0.08 : 0), x, y));
      cap(t[0], 22, t[0] + 8, 13, 1.4, 0.5, night[3]);
      cap(t[0], 34, t[0] - 6, 27, 1.1, 0.4, night[3]);
    }
    rect(5, 58, 67, 67, (l, x, y, lx, ly) => (ly - 58 + Math.sin(lx * 0.4) * 2 > 3 ? tone(night, 0.04, x, y) : tone(moss, 0.36 + TX.stone(lx, ly, x, y), x, y)));
    for (let x = 6; x < 67; x += 1.7) {
      const h = 2 + h2(x * 10, 3) * 4;
      line([[x, 61], [x + (h2(3, x * 10) - 0.5) * 3, 61 - h]], moss[(h2(x * 7, 1) * 8 + 2) | 0]);
    }
    for (let k = 0; k < 40; k++) dot(6 + h2(k, 5) * 60, 6 + h2(5, k) * 46, night[(h2(k, k) * 8 + 9) | 0], 1);
  }, 0, 0);
  const shrooms = [
    [52, 25, 11, 10, 60, teal, 0], [12, 34, 7, 7, 58, rose, 1.3], [30, 31, 18, 16, 62, rose, 2.6], [56, 48, 8, 8, 62, rose, 3.9],
    [44, 53, 6, 6, 63, teal, 5.2], [15, 55, 6, 6, 64, teal, 4.4], [24, 60, 3.5, 3.5, 65, rose, 0.8]
  ].map((d, idx) => {
    const [cx, cy, rx, ry, base, r] = d;
    const stalk = layer(() => {
      poly(spline([[cx - rx * 0.22, cy], [cx + rx * 0.22, cy], [cx + rx * 0.18, (cy + base) / 2], [cx + rx * 0.34, base], [cx - rx * 0.34, base], [cx - rx * 0.12, (cy + base) / 2]], true, 8), (l, x, y, lx, ly) => tone(stem, 0.66 - (lx - cx) / rx * 1.1 + (Math.sin(lx * 5 + ly * 0.2) > 0.7 ? -0.1 : 0) - Math.max(0, 1 - (ly - cy) / (ry * 0.7)) * 0.3, x, y));
      line([[cx - rx * 0.25, cy + (base - cy) * 0.5], [cx + rx * 0.25, cy + (base - cy) * 0.54]], stem[3], true);
    }, 0.5);
    // 傘は明るさ4段階で焼いておく
    const caps = [0, 0.33, 0.66, 1].map((glow) => layer(() => {
      ell(cx, cy + 1, rx * 0.86, ry * 0.34, (l, x, y, lx, ly) => tone(stem, 0.34 + glow * 0.3 + (Math.sin(Math.atan2((ly - cy + ry * 0.2) * 3, lx - cx) * 30) > 0 ? 0.22 : 0), x, y));
      const pts = [];
      for (let i = 0; i <= 24; i++) { const a = Math.PI + i / 24 * Math.PI; pts.push([cx + Math.cos(a) * rx, cy + 0.5 + Math.sin(a) * ry]); }
      for (let i = 1; i < 12; i++) pts.push([cx + rx - i / 6 * rx, cy + 0.8 + Math.sin(i / 12 * Math.PI) * ry * 0.1]);
      poly(pts, (l, x, y, lx, ly) => {
        const nx = (lx - cx) / rx, ny = (ly - cy - 0.5) / ry;
        let v = 0.46 - nx * 0.3 - ny * 0.22 + glow * 0.24 + (vn(lx * 0.9, ly * 0.9) - 0.5) * 0.14;
        if (ny > -0.14) v = 0.82 + glow * 0.18;
        else if (nx * nx + ny * ny > 0.8 && nx > 0.2) v += 0.16;
        return tone(r, v, x, y);
      });
      for (let k = 0; k < 5; k++) {
        const x = cx + [-0.55, -0.15, 0.35, 0.62, 0.05][k] * rx, y = cy - [0.3, 0.72, 0.55, 0.22, 0.34][k] * ry;
        const sr = Math.max(0.6, rx * 0.1);
        ell(x, y, sr, sr * 0.85, glow > 0.5 ? WHITE : r[r.length - 2]);
        ell(x + 0.15, y + 0.15, sr * 0.45, sr * 0.4, WHITE);
      }
    }, 0.6));
    return { cx, cy, rx, ry, r, beat: d[6], stalk, caps };
  });
  function render(f) {
    const ph = f * TAU / 48;
    stamp(backdrop);
    for (const s of shrooms) {
      const glow = Math.max(0, Math.sin(ph * 2 - s.beat));
      const hr = s.rx + 3 + glow * 3, hy = s.ry + 3 + glow * 2;
      const c = glow > 0.3 ? s.r[3] : violet;
      for (let y = Math.floor((s.cy - hy) * Z); y <= (s.cy + hy * 0.6) * Z; y++) {
        for (let x = Math.floor((s.cx - hr) * Z); x <= (s.cx + hr) * Z; x++) {
          const d = Math.pow(((x + 0.5) / Z - s.cx) / hr, 2) + Math.pow(((y + 0.5) / Z - s.cy) / hy, 2);
          if (d > 1 || (x + y) % 2) continue;
          if (d > 0.72 && (x % 4 || y % 2)) continue;
          set(x, y, c);
        }
      }
      stamp(s.stalk);
      stamp(s.caps[Math.round(glow * 3)]);
    }
    for (let k = 0; k < 22; k++) {
      const t = ((f + k * 8) % 48) / 48;
      const x = 8 + (k * 23) % 56 + Math.sin(t * TAU + k) * 3;
      const y = 8 + (((k * 17) % 56 - t * 56) % 56 + 56) % 56;
      const c = k % 3 === 0 ? teal[teal.length - 3] : k % 3 === 1 ? rose[rose.length - 3] : teal[teal.length - 1];
      dot(x, y, c, 2);
      if (k % 4 === 0) { dot(x - 0.9, y, teal[5], 1); dot(x + 1.3, y, teal[5], 1); dot(x, y - 0.9, teal[5], 1); dot(x, y + 1.3, teal[5], 1); }
    }
    mask(5, 5, 67, 67, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return glow_shroom_forest_hi;
},
function(){
const witch_study_hi = (() => {
  // 魔女の調合部屋　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  function rect(x0, y0, x1, y1, fn) {
    const flat = typeof fn === "number";
    for (let y = Math.ceil(y0 * Z - 0.5); y < y1 * Z - 0.5; y++) {
      for (let x = Math.ceil(x0 * Z - 0.5); x < x1 * Z - 0.5; x++) {
        set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, (y + 0.5) / Z));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function stroke(pts, r, fn) {
    for (let k = 1; k < pts.length; k++) cap(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], r, r, fn);
  }
  function dot(lx, ly, c, w) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = w || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) set(x + i, y + j, c);
  }
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  function mask(x0, y0, x1, y1, r) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
        if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > r) T[y * S + x] = 0;
      }
    }
  }
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const stone = ramp("161224 1e1a30 35304a 4c4662 66607c 88829a");
  const wd = ramp("241008 4a2418 7a4024 a86434 d4924c f0bc78");
  const green = ramp("04301c 0c4c28 178a34 38c83c 90f450 e4ffa0");
  const fire = ramp("8c2010 e8481c ff6c24 ffb430 fff29a ffffe0");
  const iron = ramp("08060e 141020 1e1a30 35304a 4c4662 66607c 9c96b4");
  const violetR = ramp("381858 7c3ca8 c478e8"), redR = ramp("681428 c42c40 ff7868"), blueR = ramp("14447c 2c78c4 8cd4f4"), greenR = ramp("0c4c28 178a34 90f450"), amberR = ramp("8c3c08 e88420 fff29a");
  const herbA = C("5c7a34"), herbB = C("8ca448"), twine = C("d4924c"), flame = C("a86434"), spk = C("e4ffa0"), dk = C("0c4c28");
  function bottle(x, y, w, h, r) {
    const glassM = M(r, 0.55, 0.9);
    if (w > 5) ell(x + w / 2 - 0.5, y - h / 2, w / 2, h / 2, glassM);
    else rect(x, y - h, x + w, y, (l, px, py, lx) => tone(r, 0.72 - (lx - x) / w * 0.6, px, py));
    const n = x + Math.floor(w / 2) - 1;
    rect(n, y - h - 2.6, n + 3, y - h + 0.6, M(blueR, 0.85, 0, (lx) => (n + 1.5 - lx) * 0.12));
    rect(n - 0.2, y - h - 4.2, n + 3.2, y - h - 2.4, M(wd, 0.68, 0, TX.stone));
    cap(x + 1.4, y - h + 1.8, x + 1.4, y - h / 2, 0.4, 0.4, WHITE);
    if (w > 5) rect(x + 1.8, y - h * 0.44, x + w - 2.6, y - h * 0.2, stone[11]);
  }
  function shelf(x0, x1, y) {
    rect(x0, y, x1, y + 3.2, (l, px, py, lx, ly) => tone(wd, (ly < y + 0.9 ? 0.82 : ly > y + 2.2 ? 0.22 : 0.5) + TX.wood(0)(lx, ly), px, py));
  }
  const wall = layer(() => {
    rect(5, 5, 67, 67, (l, x, y, lx, ly) => {
      const row = Math.floor(ly / 7), sx = (lx + (row % 2) * 6) % 12, my = ly % 7;
      if (my < 0.8 || sx < 0.8) return tone(stone, 0.1, x, y);
      const id = Math.floor((lx + (row % 2) * 6) / 12);
      let v = 0.36 + h2(id, row) * 0.16 + TX.stone(lx, ly, x, y) * 0.8;
      if (my < 1.6 || sx < 1.6) v += 0.2;
      else if (my > 6.2 || sx > 11.2) v -= 0.14;
      return tone(stone, v, x, y);
    });
    rect(5, 5, 67, 10, (l, x, y, lx, ly) => tone(wd, (ly < 6 ? 0.7 : ly > 9 ? 0.16 : 0.46) + TX.wood(0, 1.2)(lx, ly), x, y));
    for (const x of [8, 36, 64]) ell(x, 7.4, 0.9, 0.9, iron[10]);
    rect(5, 60, 67, 67, (l, x, y, lx, ly) => tone(stone, (ly < 60.8 ? 0.82 : (lx + (ly > 63.4 ? 8 : 0)) % 16 < 0.8 || Math.abs(ly - 63.4) < 0.4 ? 0.08 : 0.32) + TX.stone(lx, ly, x, y) * 0.7, x, y));
  }, 0, 0);
  const shelves = layer(() => {
    shelf(5, 27, 36); shelf(45, 67, 36);
    bottle(7, 36, 7, 7, violetR); bottle(15, 36, 4, 8, blueR); bottle(20, 36, 6, 6, redR);
    bottle(46, 36, 6, 6, greenR); bottle(54, 36, 4, 9, amberR); bottle(59, 36, 7, 7, blueR);
    shelf(29, 43, 24);
    bottle(30, 24, 6, 6, redR); bottle(37, 24, 4, 7, violetR);
  }, 0.7);
  const cauldron = layer(() => {
    rect(23, 59, 27, 63, M(iron, 0.34, 0)); rect(45, 59, 49, 63, M(iron, 0.24, 0));
    ell(36, 49, 19, 13, M(iron, 0.42, 0.75, TX.stone));
    ell(36, 40, 18, 4.6, M(iron, 0.55, 0.9));
    ell(36, 40.5, 15.4, 3.2, iron[1]);
    ell(36, 40.9, 15, 2.8, (l, x, y, lx, ly) => tone(green, 0.5 - Math.hypot((lx - 34) / 15, (ly - 40.6) / 3) * 0.22 + (vn(lx * 0.6, ly * 2) - 0.5) * 0.2, x, y));
    const band = spline([[18.4, 47], [27, 51.4], [36, 52.6], [45, 51.4], [53.6, 47]], false, 10);
    stroke(band, 0.8, iron[8]);
    line(band.map((q) => [q[0], q[1] - 0.6]), iron[13], true);
    for (const q of [[23, 50], [36, 52.6], [49, 50]]) ell(q[0], q[1], 1, 1, M(iron, 0.7, 1));
    ell(25.6, 46, 1.8, 3.2, M(iron, 0.72, 0.4));
    dot(24.6, 43.8, iron[iron.length - 1], 2);
  }, 0.6);
  function herb(x, len, k, f) {
    const sw = Math.sin(f * TAU / 48 + k) * 1.4;
    part(() => {
      line([[x, 10], [x + sw * 0.4, 14]], twine);
      for (let i = -3; i <= 3; i++) {
        const ex = x + sw + i * 1.5, ey = 14 + len - Math.abs(i);
        cap(x + sw * 0.4, 14, ex, ey, 0.5, 0.45, herbA);
        for (let j = 1; j <= 3; j++) {
          const t = j / 3, px = x + sw * 0.4 + (ex - x - sw * 0.4) * t, py = 14 + (ey - 14) * t;
          ell(px + (j % 2 ? 0.8 : -0.8), py, 1.1, 0.7, (i + j) % 2 ? herbA : herbB);
        }
      }
      if (k === 1) for (let i = -2; i <= 2; i += 2) ell(x + sw + i * 1.6, 13 + len - Math.abs(i), 1.6, 1.6, M(violetR, 0.66, 1));
      if (k === 3) for (let i = -2; i <= 2; i += 2) ell(x + sw + i * 1.6, 13 + len - Math.abs(i), 1.5, 1.5, M(redR, 0.66, 1));
      rect(x - 1.4 + sw * 0.4, 13, x + 1.6 + sw * 0.4, 15, M(wd, 0.78, 0));
    }, 0.4);
  }
  function candle(x, y, k, f) {
    const fl = [0, 1, 1, 0, -1, 0, 1, -1][(f + k) % 8];
    for (let py = Math.floor((y - 14) * Z); py < (y + 1) * Z; py++) {
      for (let px = Math.floor((x - 6) * Z); px < (x + 9) * Z; px++) {
        const d = Math.pow((px + 0.5) / Z - x - 1.5, 2) + Math.pow((py + 0.5) / Z - y + 5, 2);
        if (d < 36 + fl * 6 && (px + py) % 2 === 0 && (d < 18 || px % 2 === 0)) set(px, py, flame);
      }
    }
    part(() => {
      rect(x, y, x + 3, 60, (l, px, py, lx) => tone(fire, 0.92 - (lx - x) * 0.14, px, py));
      cap(x + 2.4, y, x + 2.4, y + 3 + k, 0.5, 0.7, fire[fire.length - 1]);
      rect(x - 1.2, 58.6, x + 4.2, 60.8, M(amberR, 0.55, 0, (lx) => (x + 1.5 - lx) * 0.09));
    }, 0.4);
    part(() => {
      poly(spline([[x + 1.5 + fl, y - 8.4 - (k % 2)], [x + 3.6, y - 3], [x + 1.5, y - 0.4], [x - 0.6, y - 3]], true, 8), (l, px, py, lx, ly) => tone(fire, 0.2 + (ly - y + 9) * 0.05, px, py));
      ell(x + 1.5, y - 2.8, 1.3, 2.4, fire[13]);
      ell(x + 1.5, y - 2, 0.6, 1.2, fire[fire.length - 1]);
    }, 0, 0);
  }
  function render(f) {
    stamp(wall);
    herb(12, 10, 1, f); herb(23, 8, 2, f); herb(50, 8, 3, f); herb(61, 10, 4, f);
    stamp(shelves);
    candle(9, 48, 0, f); candle(60, 45, 3, f);
    part(() => {
      for (let k = 0; k < 4; k++) {
        const x = 26 + k * 7, h = 4 + ((f + k * 3) % 6 < 3 ? 2 : 0);
        poly(spline([[x - 3, 64], [x - 1.6, 63 - h * 0.6], [x + 0.4, 63 - h - 2.4], [x + 1.4, 63 - h * 0.6], [x + 3, 64]], true, 6), (l, px, py, lx, ly) => tone(fire, 0.24 + (ly - 63 + h) * 0.06, px, py));
        ell(x, 63.4 - h * 0.2, 1.2, h * 0.34, fire[13]);
      }
    }, 0, 0);
    stamp(cauldron);
    for (let k = 0; k < 8; k++) {
      const t = ((f + k * 6) % 24) / 24;
      const x = 25 + (k * 9) % 23 + Math.sin(t * 6 + k) * 1.5, y = 40 - t * 13;
      const r = k % 3 === 0 ? 2.4 : 1.6;
      if (t < 0.75) {
        part(() => {
          ell(x, y, r, r, M(green, 0.66, 0.8));
          ell(x + 0.3, y + 0.3, r * 0.45, r * 0.45, green[8]);
          dot(x - r * 0.6, y - r * 0.6, spk, 2);
        }, 0, 1);
      } else {
        for (const d of [[-2, -1], [2, -1], [0, -3], [-2, 2], [2, 2]]) { dot(x + d[0], y + d[1], green[11], 2); dot(x + d[0] * 0.6, y + d[1] * 0.6, spk, 1); }
      }
    }
    for (let k = 0; k < 26; k++) {
      const y = 38 - ((k * 3 + f) % 24), x = 28 + (k * 11) % 17 + Math.sin(y * 0.3 + k) * 2;
      dot(x, y, k % 2 ? green[11] : dk, k % 4 ? 1 : 2);
    }
    mask(5, 5, 67, 67, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return witch_study_hi;
},
function(){
const rainbow_mountain_hi = (() => {
  // 虹色の縞模様の山　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function rect(x0, y0, x1, y1, fn) {
    const flat = typeof fn === "number";
    for (let y = Math.ceil(y0 * Z - 0.5); y < y1 * Z - 0.5; y++) {
      for (let x = Math.ceil(x0 * Z - 0.5); x < x1 * Z - 0.5; x++) {
        set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, (y + 0.5) / Z));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function spark(lx, ly, r, c1, c2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n / 2 ? c2 : c1;
      post.push([x + k, y, c, 1], [x - k, y, c, 1], [x, y + k, c, 1], [x, y - k, c, 1]);
    }
    post.push([x + 1, y + 1, c1, 1], [x - 1, y - 1, c1, 1], [x + 1, y - 1, c1, 1], [x - 1, y + 1, c1, 1]);
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const strata = [
    "4c0c1c 7c1c24 c0342c ee5c3c ff9468", "7c4010 a8681c e8a424 ffd444 fff090", "143c30 2c6440 489c50 80cc60 bcec8c",
    "3c1844 5c2c64 94448c c86cac f0a0d4", "583420 8c5434 c0844c e8b474 ffdca8", "103c4c 1c646c 2c989c 54c8c0 a0f0e0"
  ].map((s) => ramp(s, 17));
  const rockR = ramp("3c2018 6c3c28 8c5434 c0844c e8b474");
  const cloudR = ramp("7888bc a8b8dc dce8fc ffffff");
  const gold = C("ffd444"), ridgeHi = C("fff6b0");
  const ridge = [[5, 56], [10, 47], [15, 43], [18, 35], [21, 30], [25, 31], [29, 23], [33, 17], [37, 14], [41, 20], [46, 24], [50, 33], [56, 35], [61, 47], [67, 56]];
  // 画素ごとの地層番号と明るさを一度だけ計算する
  const cell = [];
  layer(() => {
    poly(ridge.concat([[64, 61], [56, 64], [36, 65], [16, 64], [7, 61]]), (l, x, y, lx, ly) => {
      const v = ly + (lx - 36) * 0.55 + Math.sin(lx * 0.24 + ly * 0.09) * 2.4;
      const band = Math.floor((v + 40) / 6);
      const idx = ((band % 6) + 6) % 6;
      const spur = lx - 37 - (ly - 14) * 0.18 - Math.sin(ly * 0.33) * 2.5 + (vn(lx * 0.7, ly * 0.4) - 0.5) * 3;
      let lv = spur < 0 ? 0.6 : 0.36;
      const gully = Math.sin((lx - 36) * 0.9 / (1 + Math.max(0, ly - 14) * 0.045) + Math.sin(ly * 0.4) * 0.5 + (vn(lx * 0.5, ly * 0.5) - 0.5) * 1.4);
      if (gully > 0.7) lv -= (gully - 0.7) * 0.8;
      else if (gully < -0.7) lv += (-0.7 - gully) * 0.8;
      const inner = (v + 40) % 6;
      if (inner < 0.7) lv += 0.22;
      else if (inner > 5.3) lv -= 0.16;
      lv += TX.stone(lx, ly, x, y) * 0.7;
      cell.push([y * S + x, idx, lv]);
      return 1;
    });
  }, 0);
  const outlineL = layer(() => { poly(ridge.concat([[64, 61], [56, 64], [36, 65], [16, 64], [7, 61]]), C("3c2018")); }, 0);
  const rocks = [[11, 61, 5, 3], [23, 64, 4, 2.4], [52, 63, 6, 3], [62, 60, 3.5, 2.6], [32, 65, 2.6, 1.6]].map((q) => layer(() => {
    ell(q[0], q[1], q[2], q[3], M(rockR, 0.55, 0.9, TX.stone));
    line([[q[0] - q[2] * 0.3, q[1] - q[3] * 0.5], [q[0] + 0.4, q[1]], [q[0] + q[2] * 0.2, q[1] + q[3] * 0.6]], rockR[2], true);
  }));
  function render(f) {
    const ph = f * TAU / 48;
    const hot = Math.floor(f / 8) % 6;
    const shadowX = ((f * 2) % 96) - 12;
    stamp(outlineL);
    for (let k = 0; k < cell.length; k++) {
      const c = cell[k], i = c[0], x = i % S, y = (i / S) | 0;
      const lx = x / Z, ly = y / Z;
      let lv = c[2];
      if (c[1] === hot) lv += 0.2;
      const sx = lx - shadowX + (ly - 40) * 0.3, sy = ly - 36;
      const d = sx * sx / 190 + sy * sy / 300;
      if (d < 1) lv -= d < 0.75 ? 0.24 : 0.12;
      fb[i] = tone(strata[c[1]], lv, x, y);
    }
    line(ridge.slice(0, 9), ridgeHi, true);
    line(ridge.slice(0, 9).map((q) => [q[0], q[1] + 0.5]), ridgeHi, true);
    for (const r of rocks) stamp(r);
    const cloud = (x0, y, s) => {
      const x = x0 + Math.sin(ph + x0) * 2;
      part(() => {
        const puff = (l, px, py, lx, ly) => tone(cloudR, 0.72 + (l - 0.6) * 0.5 - Math.max(0, ly - y) * 0.09 + (vn(lx * 0.6, ly * 0.6) - 0.5) * 0.12, px, py);
        ell(x, y, 8 * s, 3.4 * s, puff);
        ell(x - 1, y - 2.5 * s, 4.4 * s, 3.6 * s, puff);
        ell(x + 5 * s, y - s, 3.6 * s, 2.8 * s, puff);
        ell(x - 5 * s, y - 0.4 * s, 3 * s, 2.4 * s, puff);
        rect(x - 7 * s, y + 1, x + 7 * s, y + 3 * s, M(cloudR, 0.62, 0));
      }, 0.3);
    };
    cloud(17, 17, 1);
    cloud(54, 13, 0.85);
    if (f % 16 < 5) spark(37, 9, f % 16 === 2 ? 3 : 2, gold, WHITE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return rainbow_mountain_hi;
},
function(){
const chain_platform_hi = (() => {
  // 鎖で吊られた足場　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function dot(lx, ly, c, w) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = w || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) set(x + i, y + j, c);
  }
  function rot(pts, cx, cy, a, dx, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map((q) => [cx + (q[0] - cx) * c - (q[1] - cy) * s + (dx || 0), cy + (q[0] - cx) * s + (q[1] - cy) * c + (dy || 0)]);
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const stone = ramp("242030 3c3848 5c586a 827e8c a8a4ac d0ccc8 f4f0e8");
  const iron = ramp("181826 2c2c3c 50546c 8890a8 c8d0e0 ffffff");
  const moss = ramp("183c24 2c5c30 4c8c38 88bc48 c8e470");
  const creak = C("ffe468");
  function render(f) {
    const ph = f * TAU / 48;
    const a = 0.1 * Math.sin(ph);
    const P = (x, y) => rot([[36 + x, 8 + y]], 36, 8, a)[0];
    const top = P(0, 0);
    const BL = P(-14, 33), BR = P(14, 33), FL = P(-22, 45), FR = P(22, 45);
    const down = (q, h) => [q[0] - Math.sin(a) * h, q[1] + h];
    const mid = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    // 石の質感は足場と一緒に揺れる座標で決める
    const C0 = Math.cos(a), S0 = Math.sin(a);
    const rock = (base) => (l, x, y, lx, ly) => {
      const u = (lx - 36) * C0 + (ly - 8) * S0, v = -(lx - 36) * S0 + (ly - 8) * C0;
      return tone(stone, base + (vn(u * 0.55, v * 0.8) - 0.5) * 0.24 + (vn(u * 1.8, v * 1.8) - 0.5) * 0.14 - u * 0.002 + (h2(Math.floor(u * 2.3), Math.floor(v * 2.3)) > 0.93 ? -0.16 : 0), x, y);
    };
    const chain = (to, dim) => {
      const dx = to[0] - top[0], dy = to[1] - top[1], len = Math.hypot(dx, dy);
      const ux = dx / len, uy = dy / len, n = Math.round(len / 5.4);
      for (let k = 0; k < n; k++) {
        const t = (k + 0.6) * len / n;
        const cx = top[0] + ux * t, cy = top[1] + uy * t;
        part(() => {
          if (k % 2 === 0) {
            const nx = -uy * 1.7, ny = ux * 1.7;
            for (const s of [1, -1]) cap(cx - ux * 1.8 + nx * s, cy - uy * 1.8 + ny * s, cx + ux * 1.8 + nx * s, cy + uy * 1.8 + ny * s, 0.9, 0.9, M(iron, dim ? 0.42 : 0.6, 1));
            for (const s of [1, -1]) cap(cx + ux * 2.4 * s - nx * 0.7, cy + uy * 2.4 * s - ny * 0.7, cx + ux * 2.4 * s + nx * 0.7, cy + uy * 2.4 * s + ny * 0.7, 0.9, 0.9, M(iron, dim ? 0.4 : 0.58, 1));
          } else {
            cap(cx - ux * 2.8, cy - uy * 2.8, cx + ux * 2.8, cy + uy * 2.8, 1.1, 1.1, M(iron, dim ? 0.48 : 0.68, 1.1));
          }
        }, 0.3);
      }
    };
    const staple = (q) => part(() => {
      ell(q[0], q[1], 3.3, 2.5, M(iron, 0.5, 1.1, TX.stone));
      ell(q[0], q[1] - 0.2, 1.3, 0.9, iron[1]);
    });
    part(() => {
      poly([FL, FR, down(FR, 10), down(FL, 10)], rock(0.36));
      poly([BL, BR, FR, FL], rock(0.68));
      line([FL, FR], stone[stone.length - 2]);
      line([down(FL, 0.7), down(FR, 0.7)], stone[9], true);
      for (const t of [0.34, 0.68]) {
        line([mid(BL, BR, t), mid(FL, FR, t)], stone[6], true);
        line([mid(BL, BR, t + 0.012), mid(FL, FR, t + 0.012)], stone[14], true);
        line([down(mid(FL, FR, t), 1.4), down(mid(FL, FR, t), 10)], stone[2], true);
        line([down(mid(FL, FR, t + 0.012), 1.4), down(mid(FL, FR, t + 0.012), 10)], stone[9], true);
      }
      line([mid(BL, FL, 0.5), mid(BR, FR, 0.5)], stone[6], true);
      line([down(mid(FL, FR, 0.34), 6), down(mid(FL, FR, 0.68), 6)], stone[2], true);
      line([mid(BL, FR, 0.45), mid(BL, FR, 0.5), mid(BL, FR, 0.56), mid(BR, FR, 0.62)], stone[3], true);
      line([down(FR, 3), down(mid(FL, FR, 0.9), 5), down(mid(FL, FR, 0.88), 10)], stone[2], true);
    }, 0.8);
    staple(BL); staple(BR);
    chain(BL, true); chain(BR, true);
    part(() => {
      for (const q of [mid(FL, FR, 0.18), mid(FL, FR, 0.55), mid(FL, FR, 0.86), mid(BL, BR, 0.42)]) {
        ell(q[0], q[1], 3.8, 1.6, M(moss, 0.55, 0.8, TX.stone));
        for (let k = 0; k < 7; k++) dot(q[0] - 3 + k, q[1] - 0.8 + (k % 3) * 0.6, moss[k % 2 ? 9 : 5], 1);
        cap(q[0] - 1, q[1] + 1, q[0] - 1.2, q[1] + 4.4, 0.6, 0.4, moss[4]);
        cap(q[0] + 2, q[1] + 1, q[0] + 2.2, q[1] + 2.6, 0.6, 0.4, moss[7]);
      }
    }, 0.4);
    staple(FL); staple(FR);
    chain(FL); chain(FR);
    part(() => {
      ell(top[0], top[1], 4.5, 4.5, M(iron, 0.55, 1.1, TX.brush(0.6)));
      ell(top[0], top[1], 1.8, 1.8, iron[1]);
      dot(top[0] - 2.6, top[1] - 2.6, WHITE, 2);
    });
    if (Math.abs(Math.sin(ph)) > 0.88) {
      const s = Math.sin(ph) > 0 ? 1 : -1;
      const x = top[0] + s * 9, y = top[1] + 4;
      for (let k = 0; k < 3; k += 0.5) { fx(x + s * k, y - k, creak); fx(x + s + s * k, y + 3, k < 1 ? WHITE : creak); }
    }
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 17) % 48) / 16;
      if (t > 1) continue;
      const x = [17, 33, 55][k], y = 57 + t * t * 7;
      part(() => { ell(x, y, 1.1, 0.9, M(stone, 0.64, 1)); ell(x + 1.4, y - 1.4, 0.6, 0.5, stone[9]); }, 0, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return chain_platform_hi;
},
function(){
const nixie_clock_hi = (() => {
  // ニキシー管時計　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  function rect(x0, y0, x1, y1, fn) {
    const flat = typeof fn === "number";
    for (let y = Math.ceil(y0 * Z - 0.5); y < y1 * Z - 0.5; y++) {
      for (let x = Math.ceil(x0 * Z - 0.5); x < x1 * Z - 0.5; x++) {
        set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, (y + 0.5) / Z));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function stroke(pts, r, fn) {
    for (let k = 1; k < pts.length; k++) cap(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], r, r, fn);
  }
  function dot(lx, ly, c, w) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = w || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) set(x + i, y + j, c);
  }
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const wd = ramp("240e06 46200f 6e3618 9a5224 c47634 e8a454 ffd090");
  const tube = ramp("161018 2c2430 4a3840 74606c b0a0b0 ece4f0");
  const brass = ramp("5c3c10 8c6420 c89c3c ffe08c fff8d0");
  const neon = ramp("4c1804 8c3008 e05c08 ff9420 ffd464 fff8d0");
  const GL = {
    0: [[1, 0], [4, 0], [5, 2], [5, 10], [4, 12], [1, 12], [0, 10], [0, 2], [1, 0]],
    1: [[1, 2], [3, 0], [3, 12]],
    2: [[0, 2], [1, 0], [4, 0], [5, 2], [5, 4], [0, 12], [5, 12]],
    3: [[0, 0], [5, 0], [2, 5], [4, 5], [5, 7], [5, 10], [4, 12], [1, 12], [0, 10]],
    4: [[4, 12], [4, 0], [0, 8], [5, 8]],
    7: [[0, 0], [5, 0], [2, 12]],
    8: [[1, 0], [4, 0], [5, 2], [4, 5], [1, 5], [0, 2], [1, 0], [1, 5], [0, 8], [0, 10], [1, 12], [4, 12], [5, 10], [5, 8], [4, 5]],
    9: [[5, 4], [4, 6], [1, 6], [0, 4], [0, 2], [1, 0], [4, 0], [5, 2], [5, 8], [3, 12]]
  };
  const sets = [[1, 0], [2, 9], [4, 3], [7, 8]];
  const stand = layer(() => {
    const g = TX.wood(0, 1.2);
    poly([[9, 45], [63, 45], [66, 50], [6, 50]], M(wd, 0.68, 0, g));
    line([[9, 45.2], [63, 45.2]], wd[15]);
    rect(6, 50, 67, 62, (l, x, y, lx, ly) => tone(wd, (ly < 51 ? 0.86 : ly > 59.6 ? 0.18 : lx < 9 ? 0.7 : 0.48 - (lx - 36) * 0.003) + g(lx, ly), x, y));
    line([[8, 59.4], [65, 59.4]], wd[3], true); line([[8, 60.2], [65, 60.2]], wd[12], true);
    rect(9, 62, 17, 65, M(wd, 0.22, 0, g)); rect(55, 62, 63, 65, M(wd, 0.16, 0, g));
  });
  const plate = layer(() => {
    rect(24, 53, 48, 59, M(brass, 0.56, 0, (lx, ly) => TX.brush(0)(lx, ly) + (lx - 36) * -0.006 + (ly - 56) * -0.03));
    line([[24, 53.2], [48, 53.2]], brass[brass.length - 1]);
    for (const q of [[25.4, 54.4], [46.6, 54.4], [25.4, 57.6], [46.6, 57.6]]) dot(q[0] - 0.4, q[1] - 0.4, brass[2], 2);
  });
  const knobs = layer(() => {
    for (const x of [14, 57]) {
      ell(x, 56, 3.5, 3.5, M(tube, 0.55, 1.1, TX.brush(0.8)));
      ell(x, 56, 2, 2, M(tube, 0.66, -0.6));
      line([[x, 53], [x, 55.4]], tube[1]);
    }
  });
  const glass = [0, 1, 2, 3].map((k) => {
    const x = 8 + k * 15;
    const back = layer(() => {
      rect(x, 17, x + 12, 44, (l, px, py, lx) => tone(tube, 0.1 + Math.pow(Math.abs(lx - x - 6) / 6, 3) * 0.34, px, py));
      ell(x + 6, 17, 6, 7.4, (l, px, py, lx, ly, nx, ny) => tone(tube, 0.1 + Math.pow(nx * nx + ny * ny, 1.6) * 0.36, px, py));
      rect(x + 4.4, 6.6, x + 7.6, 11, M(tube, 0.56, 0, (lx) => (x + 6 - lx) * 0.16));
      dot(x + 5.4, 5.8, tube[11], 2);
      for (let y = 18; y < 42; y += 3) line([[x + 2, y], [x + 10, y]], tube[3], true);
      for (let lx = x + 3; lx < x + 10; lx += 3) line([[lx, 18], [lx, 41]], tube[3], true);
      line([[x + 4, 36], [x + 4, 42]], tube[6]); line([[x + 8, 36], [x + 8, 42]], tube[6]);
    }, 0.3);
    const front = layer(() => {
      line([[x + 1.2, 17], [x + 1.2, 40]], tube[10]);
      line([[x + 2.2, 14], [x + 2.2, 34]], tube[14]);
      line(spline([[x + 2, 15], [x + 3.4, 12], [x + 5.6, 11]], false, 6), WHITE);
      line([[x + 10.6, 18], [x + 10.6, 36]], tube[7]);
      line([[x + 2.2, 36], [x + 2.2, 39]], WHITE);
    }, 0, 0);
    const base = layer(() => {
      rect(x - 1, 42, x + 13, 46.4, (l, px, py, lx, ly) => {
        const u = (lx - x - 6) / 7;
        return tone(tube, (ly < 43 ? 0.86 : 0.5) - u * 0.22 + (ly > 45.4 ? -0.18 : 0) + (vn(lx * 0.3, ly * 3) - 0.5) * 0.12, px, py);
      });
      line([[x - 1, 44.2], [x + 13, 44.2]], tube[3], true);
    });
    return { x, back, front, base };
  });
  function render(f) {
    stamp(stand); stamp(plate); stamp(knobs);
    for (let i = 0; i < 4; i++) {
      const on = (f + i * 12) % 48 < 24, x = 29 + i * 5;
      part(() => {
        ell(x, 56, 1.4, 1.4, on ? M(neon, 0.66, 0.8) : M(wd, 0.2, 0.6));
        if (on) dot(x - 0.6, 55.4, neon[neon.length - 1], 1);
      }, 0, 1);
    }
    for (let k = 0; k < 4; k++) {
      const g = glass[k], x = g.x;
      const since = (f - k * 6 + 48) % 24;
      const d = sets[k][Math.floor((f - k * 6 + 48) / 24) % 2];
      stamp(g.back);
      const q = GL[d].map((v) => [x + 3.5 + v[0], 22 + v[1]]);
      // 橙の放電の光暈
      const halo = since < 2 ? neon[1] : neon[3];
      for (let i = 1; i < q.length; i++) {
        const a = q[i - 1], b = q[i];
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const cx = Math.round((a[0] + (b[0] - a[0]) * j / n) * Z), cy = Math.round((a[1] + (b[1] - a[1]) * j / n) * Z);
          for (let oy = -4; oy <= 4; oy++) for (let ox = -4; ox <= 4; ox++) {
            const r = ox * ox + oy * oy, px = cx + ox, py = cy + oy;
            if (r <= 18 && px > (x + 1.4) * Z && px < (x + 10.4) * Z && (r < 9 ? (px + py) % 2 === 0 : px % 2 === 0 && py % 2 === 0)) set(px, py, halo);
          }
        }
      }
      stroke(q, 0.72, since < 2 ? neon[7] : neon[9]);
      line(q, since < 2 ? neon[9] : neon[13]);
      if (since >= 2 && (f + k * 5) % 12 < 6) dot(q[0][0] - 0.4, q[0][1] - 0.4, neon[neon.length - 1], 2);
      stamp(g.front); stamp(g.base);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return nixie_clock_hi;
},
function(){
const telegraph_key_hi = (() => {
  // モールス電鍵　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  function rect(x0, y0, x1, y1, fn) {
    const flat = typeof fn === "number";
    for (let y = Math.ceil(y0 * Z - 0.5); y < y1 * Z - 0.5; y++) {
      for (let x = Math.ceil(x0 * Z - 0.5); x < x1 * Z - 0.5; x++) {
        set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, (y + 0.5) / Z));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function stroke(pts, r, fn) {
    for (let k = 1; k < pts.length; k++) cap(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], r, r, fn);
  }
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function spark(lx, ly, r, c1, c2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n / 2 ? c2 : c1;
      post.push([x + k, y, c, 1], [x - k, y, c, 1], [x, y + k, c, 1], [x, y - k, c, 1]);
    }
    post.push([x + 1, y + 1, c1, 1], [x - 1, y - 1, c1, 1], [x + 1, y - 1, c1, 1], [x - 1, y + 1, c1, 1]);
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const blk = ramp("08060e 16121e 2c2838 46425a 6c6884 a09cb4 e0dcf0");
  const brass = ramp("3c2204 6c440c a87418 dca828 ffd85c fff6b8");
  const red = ramp("5c1010 b42c24 ec5434 ff9070");
  const ylw = C("ffe84c"), ylw2 = C("fff6b8"), blu = C("4cc8ff");
  const marks = [[0, 3], [6, 3], [12, 9], [24, 3], [30, 9], [42, 3]];
  const wire = spline([[14, 53], [8, 46], [7, 32], [10, 18], [20, 10], [34, 9], [48, 11], [60, 8], [64, 14]], false, 24);
  const cable = layer(() => {
    stroke(wire, 1.25, M(red, 0.52, 0.9, (lx, ly) => (((lx + ly) * 1.4 % 2) < 0.6 ? -0.14 : 0)));
    ell(64.4, 14, 2, 2, M(brass, 0.6, 1.1));
  }, 0.4);
  const base = layer(() => {
    poly([[13, 45], [60, 45], [66, 54], [7, 54]], M(blk, 0.46, 0, (lx, ly) => (36 - lx) * 0.003 + Math.max(0, Math.sin((lx + ly * 2) * 0.16) - 0.82) * 0.9));
    line([[13, 45.2], [60, 45.2]], blk[blk.length - 3]); line([[13, 46], [58, 46]], blk[11], true);
    rect(7, 54, 67, 63, (l, x, y, lx, ly) => tone(blk, (ly < 55 ? 0.64 : ly > 60.6 ? 0.1 : lx < 10 ? 0.46 : 0.28) + (lx > 14 && lx < 30 && Math.abs(ly - 57) < 0.8 ? 0.22 : 0) + (h2(x, y) - 0.5) * 0.05, x, y));
    line([[7, 54.2], [67, 54.2]], blk[12]);
    for (const x of [11, 62]) { ell(x, 58.6, 1.2, 1.2, M(brass, 0.6, 1.1)); line([[x - 0.8, 59], [x + 0.8, 58.2]], brass[2]); }
  });
  function postPart(x, y, h) {
    rect(x - 3, y - h, x + 4, y, (l, px, py, lx, ly) => {
      const u = (lx - x - 0.5) / 3.6;
      return tone(brass, lit(u * 0.9, 0, Math.sqrt(Math.max(0, 1 - u * u * 0.81))) * 0.86 + (vn(lx * 3, ly * 0.3) - 0.5) * 0.14, px, py);
    });
    rect(x - 4, y - 2, x + 5, y + 1, M(brass, 0.46, 0, (lx) => (x - lx) * 0.05));
    ell(x + 0.5, y - h, 3.5, 2, M(brass, 0.74, 0.8));
  }
  const posts = layer(() => { postPart(14, 52, 6); postPart(56, 51, 3); }, 0.8);
  const post2 = layer(() => { postPart(28, 51, 15); }, 0.8);
  function render(f) {
    let down = false;
    for (const m of marks) if (f >= m[0] && f < m[0] + m[1]) down = true;
    const dy = down ? 4 : 0;
    stamp(cable); stamp(base); stamp(posts);
    part(() => {
      const y0 = 34 + Math.round(dy / 2);
      for (let y = y0; y < 47; y += 2.4) {
        cap(38.6, y + 1.2, 43.4, y, 0.75, 0.75, M(blk, 0.82, 1));
        cap(43.4, y, 38.6, y - 1.1, 0.6, 0.6, M(blk, 0.46, 0.8));
      }
    }, 0, 1);
    stamp(post2);
    const piv = 29, Y = (x) => 33 + (x - piv) * dy / (56 - piv);
    part(() => {
      cap(12, Y(12), 56, Y(56), 2.8, 2.8, M(brass, 0.6, 0.95, TX.brush(Math.atan2(dy, 44))));
    }, 0.4);
    part(() => {
      cap(17, Y(17) - 6, 17, Y(17) + 6, 1.8, 1.8, M(brass, 0.54, 1));
      ell(17.2, Y(17) - 7, 3.1, 2.4, M(brass, 0.66, 1.1));
      line([[15.4, Y(17) - 7], [19, Y(17) - 7]], brass[2]);
      ell(29, 34, 4.5, 4.5, M(brass, 0.56, 1.1));
      ell(29, 34, 2.6, 2.6, M(brass, 0.66, -0.7));
      ell(29, 34, 1.2, 1.2, brass[3]);
    }, 0.6);
    const ky = Y(54);
    part(() => {
      cap(54, ky - 7, 54, ky - 1, 2.2, 2.6, M(brass, 0.6, 1.1));
      ell(54, ky - 8, 9, 3.6, M(blk, 0.36, 0.9, TX.soft));
      ell(54, ky - 11, 7, 4.6, M(blk, 0.42, 0.95, TX.soft));
      ell(51.4, ky - 13, 2.2, 1.1, blk[blk.length - 5]);
    }, 0.6);
    fx(50, ky - 13.4, WHITE); fx(51, ky - 14, WHITE); fx(52.6, ky - 14, blk[15], 1);
    if (down) {
      const t = marks.filter((m) => f >= m[0]).pop();
      if (f - t[0] < 2) { spark(56.5, 47, 2.4, ylw, WHITE); fx(64, 43, ylw); fx(62, 41, ylw); fx(65.4, 46, ylw2, 1); }
    }
    for (const m of marks) {
      const age = (f - m[0] + 48) % 48;
      if (age >= 24) continue;
      const head = Math.round(age / 24 * (wire.length - 1));
      const len = m[1] > 3 ? 18 : 3;
      for (let i = Math.max(0, head - len); i <= head; i++) {
        const v = wire[i];
        fx(v[0] - 0.9, v[1] - 0.4, ylw, 2); fx(v[0] + 0.5, v[1] - 0.9, ylw, 2); fx(v[0] - 0.4, v[1] + 0.5, ylw, 2); fx(v[0] + 0.5, v[1] + 0.4, ylw, 1);
        fx(v[0] - 0.4, v[1] - 0.4, i > head - 3 ? WHITE : ylw2, 2);
      }
    }
    if (f % 24 < 6) spark(64, 14, 3, blu, WHITE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return telegraph_key_hi;
},
function(){
const tlr_camera_hi = (() => {
  // 二眼レフカメラ　12fps・48コマ
  const S = 164, Z = S / 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const scratch = new Uint32Array(S * S);
  let T = fb, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) { const n = parseInt(h, 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return rgb((r0 + ((b & 255) - r0) * t) | 0, (g0 + (((b >> 8) & 255) - g0) * t) | 0, (b0 + (((b >> 16) & 255) - b0) * t) | 0);
  }
  // 暗→明の色指定を多段階の階調に補間する
  function ramp(str, steps) {
    const src = str.split(" ").map(C), n = steps || Math.max(10, src.length * 3 - 2), out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.9);
  function tone(r, v, x, y) {
    const k = (v * (r.length - 1) + 0.5 + BAYER[(y & 3) * 4 + (x & 3)]) | 0;
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  // 質感（明るさの増減を返す）
  const TX = {
    wood: (ang, amp) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0), a = amp || 1;
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s, w = vn(u * 0.16, v * 0.9);
        const g = Math.sin(v * 3.1 + w * 7);
        return ((g > 0.82 ? -0.16 : g < -0.9 ? 0.09 : 0) + (vn(u * 0.5, v * 2.6) - 0.5) * 0.14) * a;
      };
    },
    stone: (lx, ly, x, y) => (vn(lx * 0.55, ly * 0.55) - 0.5) * 0.2 + (vn(lx * 1.7, ly * 1.7) - 0.5) * 0.12 + (h2(x, y) > 0.94 ? -0.15 : h2(y, x) > 0.96 ? 0.12 : 0),
    brush: (ang) => {
      const c = Math.cos(ang || 0), s = Math.sin(ang || 0);
      return (lx, ly) => {
        const u = lx * c + ly * s, v = ly * c - lx * s;
        return (vn(u * 0.25, v * 3) - 0.5) * 0.14 + Math.max(0, Math.sin(u * 0.33 + v * 0.08) - 0.8) * 0.8;
      };
    },
    weave: (lx, ly, x, y) => ((x + y) % 2 ? 0.025 : -0.025) + (y % 3 === 0 ? -0.025 : 0),
    leather: (lx, ly, x, y) => (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.17 + (h2(x, y) > 0.9 ? -0.07 : 0),
    soft: (lx, ly) => (vn(lx * 0.35, ly * 0.35) - 0.5) * 0.08
  };
  // 素材: 形状の光(l)に質感を足して階調を引く
  function M(r, base, k, tex) {
    const kk = k === undefined ? 0.7 : k;
    return tex ? (l, x, y, lx, ly) => tone(r, base + (l - 0.6) * kk + tex(lx, ly, x, y), x, y)
      : (l, x, y) => tone(r, base + (l - 0.6) * kk, x, y);
  }
  function set(x, y, c) {
    if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1 || !c) return;
    T[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz) {
    const v = 0.18 + 0.82 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function ell(cx, cy, rx, ry, fn) {
    const X = cx * Z, Y = cy * Z, RX = rx * Z, RY = ry * Z, flat = typeof fn === "number";
    for (let y = Math.floor(Y - RY); y <= Math.ceil(Y + RY); y++) {
      const ny = (y + 0.5 - Y) / RY;
      if (ny * ny > 1) continue;
      const w = RX * Math.sqrt(1 - ny * ny);
      for (let x = Math.ceil(X - w - 0.5); x <= Math.floor(X + w - 0.5); x++) {
        if (flat) { set(x, y, fn); continue; }
        const nx = (x + 0.5 - X) / RX, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        set(x, y, fn(lit(nx, ny, nz), x, y, (x + 0.5) / Z, (y + 0.5) / Z, nx, ny));
      }
    }
  }
  function poly(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const flat = typeof fn === "number", xs = [];
    for (let y = Math.max(0, Math.floor(lo * Z)); y <= Math.min(S - 1, Math.ceil(hi * Z)); y++) {
      const yc = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push((b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5); x <= Math.floor(xs[k + 1] * Z - 0.5); x++) {
          set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, yc));
        }
      }
    }
  }
  // 太さの変わる丸棒。fn(l, x, y, lx, ly, t)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof fn === "number";
    const xa = Math.floor((Math.min(x0, x1) - R) * Z), xb = Math.ceil((Math.max(x0, x1) + R) * Z);
    const ya = Math.floor((Math.min(y0, y1) - R) * Z), yb = Math.ceil((Math.max(y0, y1) + R) * Z);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5) / Z;
        let t = ((lx - x0) * dx + (ly - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = lx - x0 - t * dx, py = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d = px * px + py * py;
        if (d > r * r) continue;
        if (flat) { set(x, y, fn); continue; }
        set(x, y, fn(lit(px / r, py / r, Math.sqrt(1 - d / (r * r))), x, y, lx, ly, t));
      }
    }
  }
  function rect(x0, y0, x1, y1, fn) {
    const flat = typeof fn === "number";
    for (let y = Math.ceil(y0 * Z - 0.5); y < y1 * Z - 0.5; y++) {
      for (let x = Math.ceil(x0 * Z - 0.5); x < x1 * Z - 0.5; x++) {
        set(x, y, flat ? fn : fn(0.6, x, y, (x + 0.5) / Z, (y + 0.5) / Z));
      }
    }
  }
  // 画素単位の細線。over=true は描かれている上だけ
  function line(pts, c, over) {
    for (let k = 1; k < pts.length; k++) {
      const x0 = pts[k - 1][0] * Z, y0 = pts[k - 1][1] * Z, x1 = pts[k][0] * Z, y1 = pts[k][1] * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
        if (over && !T[y * S + x]) continue;
        set(x, y, c);
      }
    }
  }
  function stroke(pts, r, fn) {
    for (let k = 1; k < pts.length; k++) cap(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], r, r, fn);
  }
  function dot(lx, ly, c, w) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = w || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) set(x + i, y + j, c);
  }
  function spline(p, closed, step) {
    const n = p.length, out = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  function ink(c) {
    return rgb(12 + (c & 255) * 0.26 | 0, 7 + ((c >> 8) & 255) * 0.21 | 0, 22 + ((c >> 16) & 255) * 0.28 | 0);
  }
  const WHITE = C("fff8e6"), SHADE = C("1c1030");
  // 部品を buf に描き、左上の縁を明るく右下の縁を暗くする
  function capture(buf, draw, bev) {
    const prev = T, sv = [bx0, by0, bx1, by1];
    T = buf; bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    draw();
    const bb = [bx0, by0, bx1, by1];
    if (bev) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * S + x, c = buf[i];
          if (!c) continue;
          if (!buf[i - S] || !buf[i - 1]) buf[i] = mix(c, WHITE, 0.3 * bev);
          else if (!buf[i + S] || !buf[i + 1]) buf[i] = mix(c, SHADE, 0.38 * bev);
          else if (!buf[i + S * 2] || !buf[i + 2]) buf[i] = mix(c, SHADE, 0.18 * bev);
        }
      }
    }
    T = prev; bx0 = sv[0]; by0 = sv[1]; bx1 = sv[2]; by1 = sv[3];
    return bb;
  }
  function eachRing(buf, bb, fn) {
    for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 1); y++) {
      for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 1); x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) fn(i);
      }
    }
  }
  // 静止部品を先に焼き込む
  function layer(draw, bev, edge) {
    const buf = new Uint32Array(S * S), bb = capture(buf, draw, bev === undefined ? 1 : bev);
    const at = [], col = [], ring = [];
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (buf[i]) { at.push(i); col.push(buf[i]); }
      }
    }
    if (edge !== 0) eachRing(buf, bb, (i) => ring.push(i));
    return { at: Int32Array.from(at), col: Uint32Array.from(col), ring: Int32Array.from(ring) };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), d = oy * S + ox;
    for (let k = 0; k < L.ring.length; k++) {
      const j = L.ring[k] + d;
      if (fb[j]) fb[j] = ink(fb[j]);
    }
    for (let k = 0; k < L.at.length; k++) {
      const x = (L.at[k] % S) + ox, j = L.at[k] + d;
      if (x > 0 && x < S - 1 && j >= S && j < S * S - S) fb[j] = L.col[k];
    }
  }
  // 毎コマ描き直す部品
  function part(draw, bev, edge) {
    const bb = capture(scratch, draw, bev === undefined ? 1 : bev);
    if (bb[2] < 0) return;
    if (edge !== 0) eachRing(scratch, bb, (i) => { if (fb[i]) fb[i] = ink(fb[i]); });
    for (let y = bb[1]; y <= bb[3]; y++) {
      for (let x = bb[0]; x <= bb[2]; x++) {
        const i = y * S + x;
        if (scratch[i]) { fb[i] = scratch[i]; scratch[i] = 0; }
      }
    }
  }
  // 角丸の枠で背景を切り抜く
  // 輪郭を付けない最前面の粒
  function fx(lx, ly, c, w) { post.push([Math.round(lx * Z), Math.round(ly * Z), c, w || 2]); }
  function put1(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = c; }
  function spark(lx, ly, r, c1, c2) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z), n = Math.round(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n / 2 ? c2 : c1;
      post.push([x + k, y, c, 1], [x - k, y, c, 1], [x, y + k, c, 1], [x, y - k, c, 1]);
    }
    post.push([x + 1, y + 1, c1, 1], [x - 1, y - 1, c1, 1], [x + 1, y - 1, c1, 1], [x - 1, y + 1, c1, 1]);
  }
  function finish() {
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (const p of post) for (let j = 0; j < p[3]; j++) for (let i = 0; i < p[3]; i++) put1(p[0] + i, p[1] + j, p[2]);
    ctx.putImageData(img, 0, 0);
  }

  const blk = ramp("0a0810 14101c 2a2634 423e50 605c70 8884a0 b8b4cc");
  const stl = ramp("2c3044 585e74 8c94a8 c0c8d8 eef2fa ffffff");
  const gls = ramp("060a20 0c1438 1c3470 2c68b0 64b4e4 c4f0ff");
  const strap = ramp("2c140c 6e3c20 a0602c d08c4c");
  const coat = C("7c3c90"), lensHi = C("c4f0ff"), lensLo = C("64b4e4");
  const hood = layer(() => {
    poly([[22, 16], [20, 6], [27, 5], [27, 16]], M(blk, 0.56, 0, TX.leather));
    poly([[45, 16], [52, 6], [45, 5], [45, 16]], M(blk, 0.32, 0, TX.leather));
    poly([[26, 5], [46, 5], [44, 16], [28, 16]], blk[2]);
    rect(29, 8, 43, 15, (l, x, y, lx, ly) => {
      const d = (lx - ly + 40) % 13;
      return tone(gls, d < 3 ? 0.9 : d < 4.4 ? 0.66 : ly < 11 ? 0.56 : 0.34, x, y);
    });
    line([[36, 8], [36, 15]], gls[3], true); line([[29, 11.5], [43, 11.5]], gls[3], true);
    line([[20, 6], [27, 5]], stl[11]); line([[45, 5], [52, 6]], stl[8]); line([[27, 5], [45, 5]], stl[13]);
  }, 0.7);
  const belt = layer(() => {
    const m = M(strap, 0.56, 0.8, TX.leather);
    stroke(spline([[14, 23], [9.4, 30], [8.8, 39], [10, 48], [15, 55]], false, 10), 1.7, m);
    line(spline([[14, 23], [9.4, 30], [8.8, 39], [10, 48], [15, 55]], false, 10), strap[strap.length - 1], true);
    ell(15, 22, 2.5, 2.5, M(stl, 0.6, 1.1)); ell(15, 22, 1, 1, stl[0]);
  }, 0.5);
  const body = layer(() => {
    rect(16, 17, 54, 65, (l, x, y, lx, ly) => tone(blk, (lx < 19 ? 0.6 : lx > 50 ? 0.16 : 0.34) + TX.leather(lx, ly, x, y), x, y));
    const br = TX.brush(0);
    rect(16, 15, 54, 21, (l, x, y, lx, ly) => tone(stl, (ly < 16 ? 0.95 : ly > 19.6 ? 0.42 : 0.68) - (lx - 35) * 0.006 + br(lx, ly), x, y));
    rect(16, 60, 54, 65, (l, x, y, lx, ly) => tone(stl, (ly < 61 ? 0.9 : ly > 63.4 ? 0.3 : 0.56) - (lx - 35) * 0.006 + br(lx, ly), x, y));
    for (const x of [19, 51]) { ell(x, 18, 0.9, 0.9, M(stl, 0.5, 1.2)); ell(x, 62.6, 0.9, 0.9, M(stl, 0.5, 1.2)); }
  });
  const panel = layer(() => {
    poly([[25, 19], [45, 19], [48, 25], [48, 57], [44, 61], [26, 61], [22, 57], [22, 25]], (l, x, y, lx, ly) => tone(blk, (lx < 25 ? 0.68 : lx > 45 ? 0.26 : 0.46 - (ly - 40) * 0.002) + (vn(lx * 0.3, ly * 3) - 0.5) * 0.1, x, y));
    ell(19, 24, 1.1, 1.1, M(stl, 0.66, 1.1)); ell(19, 56, 1.1, 1.1, M(stl, 0.66, 1.1));
    ell(19, 40, 2.7, 2.7, M(stl, 0.56, 1.2));
    ell(19, 40, 1.2, 1.2, M(blk, 0.3, 0.8));
  });
  const lensAt = (cx, cy, r) => layer(() => {
    ell(cx, cy, r, r, M(stl, 0.6, 1.1));
    ell(cx, cy, r - 1.2, r - 1.2, M(stl, 0.5, -0.9));
    ell(cx, cy, r - 2, r - 2, blk[1]);
    ell(cx, cy, r - 3.2, r - 3.2, (l, x, y, lx, ly, nx, ny) => {
      const d = Math.hypot(nx, ny);
      return tone(gls, 0.14 + Math.max(0, nx * 0.7 + ny * 0.7) * 0.55 + (d > 0.86 ? 0.2 : d > 0.5 && d < 0.6 ? 0.14 : 0), x, y);
    });
    ell(cx + 1.5, cy + 1.5, r * 0.22, r * 0.22, coat);
    ell(cx + 1.8, cy + 1.8, r * 0.1, r * 0.1, gls[9]);
  }, 0.4);
  const top = lensAt(35, 29, 9), bot = lensAt(35, 48, 11.5);
  const crank = layer(() => {
    rect(54, 32, 58, 48, (l, x, y, lx, ly) => tone(stl, (ly < 35 ? 0.86 : lx > 56 ? 0.3 : 0.58) + (Math.floor(ly * 1.4) % 2 ? -0.12 : 0.04), x, y));
    ell(58, 40, 5, 6, M(stl, 0.56, 1.1, TX.brush(1.2)));
    ell(58, 40, 3.2, 4, M(stl, 0.62, -0.5));
  });
  const nameplate = layer(() => {
    rect(29, 20, 42, 21.6, M(stl, 0.82, 0, (lx) => (35 - lx) * 0.02));
  }, 0.4);
  function ringMarks(cx, cy, r, ph) {
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24 + ph;
      line([[cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3)], [cx + Math.cos(a) * (r - 2.1), cy + Math.sin(a) * (r - 2.1)]], i % 2 ? blk[12] : blk[6]);
    }
  }
  function glare(cx, cy, r, k, ph) {
    const a = -2.3 + Math.sin(ph + k) * 0.5;
    const arc = [];
    for (let i = -4; i <= 4; i++) arc.push([cx + Math.cos(a + i * 0.11) * (r - 4.6), cy + Math.sin(a + i * 0.11) * (r - 4.6)]);
    line(arc, lensHi);
    const gx = cx + Math.cos(a) * (r - 5.4), gy = cy + Math.sin(a) * (r - 5.4);
    dot(gx - 0.4, gy - 0.4, WHITE, 3);
    dot(cx - Math.cos(a) * (r - 5) - 0.4, cy - Math.sin(a) * (r - 5) - 0.4, lensLo, 2);
  }
  function render(f) {
    const ph = f * TAU / 48;
    stamp(hood); stamp(belt); stamp(body); stamp(panel);
    stamp(top); ringMarks(35, 29, 9, ph); glare(35, 29, 9, 1, ph);
    stamp(bot); ringMarks(35, 48, 11.5, -ph); glare(35, 48, 11.5, -1, ph);
    stamp(crank); stamp(nameplate);
    const a = f * TAU / 24;
    const hx = 58 + Math.cos(a) * 5, hy = 40 + Math.sin(a) * 9;
    part(() => {
      cap(58, 40, hx, hy, 1.7, 1.4, M(stl, 0.68, 1));
      ell(hx, hy, 2.9, 2.9, M(blk, 0.46, 1.1, TX.soft));
      dot(hx - 1.4, hy - 1.4, blk[blk.length - 1], 2);
      ell(58, 40, 1.4, 1.4, M(stl, 0.34, 1));
    }, 0.5);
    const sh = f % 24;
    if (sh < 6) spark(31, 44, sh < 3 ? 2 + sh : 7 - sh, lensHi, WHITE);
    else if (sh >= 12 && sh < 17) spark(31, 26, sh === 14 ? 3 : 2, lensHi, WHITE);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    T = fb;
    fb.fill(0);
    post.length = 0;
    render(f);
    finish();
    return canvas;
  };
})();
return tlr_camera_hi;
}
]);
