window.pixelBatch("5061-hi",[
function(){
const finger_puppets_hi = (() => {
  // 動物の指人形　12fps・48コマ
  const G = 72, DX = 2, DY = 2;
  const S = 164, Z = S / G, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N);
  const zb = new Float32Array(N).fill(9);
  const pool = [], post = [], stills = {};
  let flip = false;
  let cur = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hexCache = {};
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  // 色の段階（暗→明）を32段に展開する
  function mat(stops, tex, amp) {
    const src = stops.split(" ").map((s) => hex("#" + s)), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = i / 31 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t));
    }
    return { r, t: tex || "", a: amp === undefined ? 0.1 : amp };
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0, s = 12345; i < 16384; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    HT[i] = (s >>> 16) / 65535 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 2, gy = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (i, j) => HT[((j & 31) * 131 + (i & 31) * 7) & 16383];
      const a = h(gx, gy) + (h(gx + 1, gy) - h(gx, gy)) * fx;
      const b = h(gx, gy + 1) + (h(gx + 1, gy + 1) - h(gx, gy + 1)) * fx;
      NT[y * 128 + x] = a + (b - a) * fy;
    }
  }
  const noise = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const grain = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];

  function shade(m, v, a, b, x, y) {
    const t = m.t, k = m.a;
    if (t) {
      if (t === "wood") v += Math.sin(b * 1.15 + noise(a * 0.3, b * 0.7) * 7) * k + noise(a * 0.5, b * 2) * k;
      else if (t === "metal") { v += noise(a * 0.15, b * 1.7) * k; if (v > 0.74) v += (v - 0.74) * 0.9; }
      else if (t === "gloss") { if (v > 0.72) v += (v - 0.72) * 1.3; }
      else if (t === "cloth") v += (((x ^ y) & 1) ? k * 0.6 : -k * 0.6) + noise(x, y * 2) * k;
      else if (t === "stone") { v += noise(x, y) * k * 2; const g = grain(x, y); if (g > 0.42) v += k * 1.6; else if (g < -0.43) v -= k * 1.8; }
      else if (t === "fur") v += noise(a * 0.7 + b * 0.2, b * 2.6) * k * 2.2;
      else if (t === "straw") v += Math.sin(b * 2.1 + noise(a * 0.4, b) * 2) * k;
      else if (t === "felt") v += grain(x, y) * k + noise(x * 2, y * 2) * k;
    }
    const i = (v * 31 + BAYER[((y & 3) << 2) | (x & 3)] + 0.5) | 0;
    return m.r[i < 0 ? 0 : i > 31 ? 31 : i];
  }
  const lite = (nx, ny, nz) => 0.2 + 0.74 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);

  const X = (x) => (x + DX + 0.5) * Z, Y = (y) => (y + DY + 0.5) * Z;
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function clipBox(x0, y0, x1, y1) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    grow(a, b, c, d);
    return [a, b, c, d];
  }

  // 立体の楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0;
    const px = X(cx), py = Y(cy), RX = Math.max(0.6, rx * Z), RY = Math.max(0.6, ry * Z), R = Math.max(RX, RY);
    const [x0, y0, x1, y1] = clipBox(px - R, py - R, px + R, py + R);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - px, dy = y + 0.5 - py;
        const u = (dx * ca + dy * sa) / RX, v = (dy * ca - dx * sa) / RY, d = u * u + v * v;
        if (d > 1) continue;
        cur[y * S + x] = shade(m, lite(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), u * RX, v * RY, x, y);
      }
    }
  }

  // 折れ線に沿った丸棒（太さは r0→r1）
  function curve(pts, r0, r1, m) {
    const n = pts.length - 1;
    let total = 0;
    const lens = [];
    for (let i = 0; i < n; i++) {
      lens.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) * Z);
      total += lens[i];
    }
    let done = 0, ux0 = S, uy0 = S, ux1 = 0, uy1 = 0;
    for (let i = 0; i < n; i++) {
      const ax = X(pts[i][0]), ay = Y(pts[i][1]), ex = X(pts[i + 1][0]) - ax, ey = Y(pts[i + 1][1]) - ay;
      const L2 = ex * ex + ey * ey || 1, len = lens[i];
      const ra = (r0 + (r1 - r0) * done / (total || 1)) * Z, rb = (r0 + (r1 - r0) * (done + len) / (total || 1)) * Z;
      const R = Math.max(ra, rb, 0.7);
      const [x0, y0, x1, y1] = clipBox(Math.min(ax, ax + ex) - R, Math.min(ay, ay + ey) - R, Math.max(ax, ax + ex) + R, Math.max(ay, ay + ey) + R);
      ux0 = Math.min(ux0, x0); uy0 = Math.min(uy0, y0); ux1 = Math.max(ux1, x1); uy1 = Math.max(uy1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x + 0.5 - ax, dy = y + 0.5 - ay;
          let t = (dx * ex + dy * ey) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = dx - ex * t, qy = dy - ey * t, r = Math.max(0.7, ra + (rb - ra) * t), d = (qx * qx + qy * qy) / (r * r);
          const k = y * S + x;
          if (d > 1 || d >= zb[k]) continue;
          zb[k] = d;
          const across = (dy * ex - dx * ey) / Math.sqrt(L2);
          cur[k] = shade(m, lite(qx / r, qy / r, Math.sqrt(1 - d)), done + len * t, across, x, y);
        }
      }
      done += len;
    }
    for (let y = uy0; y <= uy1; y++) zb.fill(9, y * S + ux0, y * S + ux1 + 1);
  }
  const tube = (x0, y0, x1, y1, r0, r1, m) => curve([[x0, y0], [x1, y1]], r0, r1, m);
  function bez(a, b, c, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }

  // 多角形。sh(x,y) で明るさ(0〜1)を指定。省略時は左上が明るい面
  function poly(p, m, sh) {
    const P = p.map((q) => [X(q[0]), Y(q[1])]);
    let mx = 1e9, my = 1e9, Mx = -1e9, My = -1e9;
    for (const q of P) { mx = Math.min(mx, q[0]); my = Math.min(my, q[1]); Mx = Math.max(Mx, q[0]); My = Math.max(My, q[1]); }
    const [, y0, , y1] = clipBox(mx, my, Mx, My);
    const w = Mx - mx || 1, h = My - my || 1, xs = [];
    for (let y = y0; y <= y1; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push(a[0] + (b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xe = Math.min(S - 2, Math.ceil(xs[i + 1] - 0.5) - 1);
        for (let x = Math.max(1, Math.ceil(xs[i] - 0.5)); x <= xe; x++) {
          const v = sh ? sh((x + 0.5) / Z - DX - 0.5, yc / Z - DY - 0.5) : 0.66 - 0.3 * ((x - mx) / w - 0.5) - 0.34 * ((y - my) / h - 0.5);
          cur[y * S + x] = shade(m, v, x - mx, y - my, x, y);
        }
      }
    }
  }
  function rect(x, y, w, h, m, sh) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], m, sh);
  }

  // 平塗りの線（w は画素の太さ）
  function line(x0, y0, x1, y1, color, w) {
    const c = hex(color), r = (w || 2) / 2;
    const ax = X(x0), ay = Y(y0), ex = X(x1) - ax, ey = Y(y1) - ay, n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let k = 0; k <= n; k++) stamp(ax + ex * k / n, ay + ey * k / n, r, c, cur);
    grow(Math.max(1, Math.floor(Math.min(ax, ax + ex) - r)), Math.max(1, Math.floor(Math.min(ay, ay + ey) - r)),
      Math.min(S - 2, Math.ceil(Math.max(ax, ax + ex) + r)), Math.min(S - 2, Math.ceil(Math.max(ay, ay + ey) + r)));
  }
  function stamp(px, py, r, c, buf) {
    const x0 = Math.round(px - r), y0 = Math.round(py - r), n = Math.max(1, Math.round(r * 2));
    for (let y = y0; y < y0 + n; y++) {
      for (let x = x0; x < x0 + n; x++) {
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, color, r) {
    const px = X(x), py = Y(y), R = r || 1;
    stamp(px, py, R, hex(color), cur);
    clipBox(px - R - 1, py - R - 1, px + R + 1, py + R + 1);
  }

  const rimLight = (c) => {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return pack(r + (((255 - r) * 60) >> 8), g + (((248 - g) * 60) >> 8), b + (((220 - b) * 50) >> 8));
  };
  const rimDark = (c) => pack(((c & 255) * 184) >> 8, (((c >> 8) & 255) * 176) >> 8, (((c >> 16) & 255) * 196) >> 8);
  const ink = (c) => pack(24 + (((c & 255) * 52) >> 8), 12 + ((((c >> 8) & 255) * 44) >> 8), 30 + ((((c >> 16) & 255) * 52) >> 8));

  // 部品を重ねる。下の絵との境目に輪郭を入れ、縁に光と影を足す
  function merge(src, x0, y0, x1, y1, dst) {
    x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(S - 2, x1 + 1); y1 = Math.min(S - 2, y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
        const c = src[i];
        if (c) {
          dst[i] = !src[i - S] ? rimLight(c) : !src[i + S] || !src[i + 1] ? rimDark(c) : c;
        } else if (dst[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[i] = ink(n);
        }
      }
    }
  }
  function layer(fn) {
    const t = pool.pop() || new Uint32Array(N);
    const save = [cur, bx0, by0, bx1, by1];
    cur = t; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const res = { t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    [cur, bx0, by0, bx1, by1] = save;
    return res;
  }
  function place(L) {
    if (L.x1 < 0) return;
    merge(L.t, L.x0, L.y0, L.x1, L.y1, cur);
    grow(L.x0, L.y0, L.x1, L.y1);
  }
  function part(fn) {
    const L = layer(fn);
    place(L);
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    pool.push(L.t);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    place(stills[key] || (stills[key] = layer(fn)));
  }

  // 輪郭を付けない光の粒
  function glint(x, y, color, r) {
    post.push([X(x), Y(y), r || 1, hex(color)]);
  }
  function sparkle(x, y, r, color) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), n = Math.round(r * Z), c = hex(color), w = hex("#ffffff");
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) * 2 < n ? w : c, th = Math.abs(k) * 3 < n ? 2 : 1;
      post.push([px + k + 0.5, py + 0.5, th / 2, col], [px + 0.5, py + k + 0.5, th / 2, col]);
    }
    for (const [i, j] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) if (n > 3) post.push([px + i + 0.5, py + j + 0.5, 0.5, c]);
  }
  function rot(x, y, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    return [cx + (x - cx) * ca - (y - cy) * sa, cy + (x - cx) * sa + (y - cy) * ca];
  }
  function ease(t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  }

  // よく使う材質
  const GOLD = mat("5a3108 9a600f cf8f18 f2bc2c ffdc58 fff3a6 fffdea", "metal", 0.07);
  const BRASS = mat("4a2a10 7a4a12 b87a18 e0a32c ffd05a fff0b0 fffbe6", "metal", 0.08);
  const SILVER = mat("39344c 66627c 9a97b0 c4c4d8 e4e8f2 ffffff", "metal", 0.07);
  const IRON = mat("1c1826 2f2a3c 4c4860 6e6b86 9a9ab4 d2d8e6", "metal", 0.08);
  const BLACK = mat("120c16 221a2a 342c40 4c4458 6e667c", "gloss", 0);
  const RED = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ffb098", "gloss", 0);
  const CRIMSON = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ff9a80", "cloth", 0.05);
  const BLUE = mat("151b44 1d2a5e 2b4590 3a6cc4 5aa0e8 a8dcff", "cloth", 0.05);
  const GREEN = mat("0e2c22 17452e 227242 3aa34e 74cc5c c0ee8c", "cloth", 0.05);
  const SKIN = mat("6e3830 9a5444 c87c5c e8a47c ffc49a ffdcb8 fff0dc");
  const WHITE = mat("8a82a0 b4adc6 d8d3e2 efebf2 fbf7f2 ffffff");
  const WOOD = mat("2e1412 4a241c 733828 a0542c c97c3c e8ae66", "wood", 0.07);
  const PALE = mat("5a3820 8a5c30 b8864a d8ac68 efcf90 fbeabc", "wood", 0.07);

  const HAND = mat("6e3830 9a5444 c87c5c e8a47c ffc49a ffdcb8 fff0dc");
  const FRABBIT = mat("6a6284 8a82a0 b4adc6 d8d3e2 f4f0f8 ffffff", "felt", 0.11);
  const FBEAR = mat("2e1412 4a241c 733828 a0542c c97c3c e8ae66", "felt", 0.11);
  const FFROG = mat("0e2c22 17452e 227242 3aa34e 74cc5c c0ee8c", "felt", 0.11);
  const FPINK = mat("a83a5c d8577a ff8fa8 ffc4d0", "felt", 0.08);
  const FMUZ = mat("8a5a30 c8964a e6bd6c f8e09a fff3c8", "felt", 0.08);
  const specs = [
    { x: 13, m: FRABBIT, i: 0, kind: 0, trim: "#ff8fa8" },
    { x: 34, m: FBEAR, i: 1, kind: 1, trim: "#e6bd6c" },
    { x: 54, m: FFROG, i: 2, kind: 2, trim: "#ffd447" }
  ];

  function scene(f) {
    const bowOf = (i) => {
      const t = (f - i * 12 + 48) % 48;
      return t < 12 ? Math.sin(t / 12 * Math.PI) * 6 : 0;
    };
    const hopOf = (i) => {
      const t = (f - i * 12 + 48) % 48;
      return t >= 12 && t < 18 ? [1, 3, 4, 4, 3, 1][t - 12] : 0;
    };
    // 手のひらと指
    still("hand", () => {
      part(() => {
        tube(14, 42, 17, 56, 5.5, 6, HAND);
        tube(34, 40, 34, 55, 5.5, 6, HAND);
        tube(54, 42, 51, 56, 5.5, 6, HAND);
        ell(34, 61, 23, 4.6, HAND);
        for (const q of [[15.6, 51], [34, 50], [52.4, 51]]) {
          curve(bez([q[0] - 4, q[1]], [q[0], q[1] + 1.4], [q[0] + 4, q[1]], 8), 0.25, 0.25, mat("9a5444 c87c5c"));
          curve(bez([q[0] - 3, q[1] + 2], [q[0], q[1] + 3], [q[0] + 3, q[1] + 2], 8), 0.2, 0.2, mat("9a5444 c87c5c"));
        }
        curve(bez([22, 52], [25, 56], [26, 60], 8), 0.4, 0.3, mat("6e3830 9a5444 c87c5c"));
        curve(bez([46, 52], [43, 56], [42, 60], 8), 0.4, 0.3, mat("6e3830 9a5444 c87c5c"));
      });
    });
    for (const sp of specs) {
      const bow = bowOf(sp.i), hop = hopOf(sp.i);
      const x = sp.x, top = 29 - hop + bow;
      part(() => {
        poly([[x - 6, 34 - hop + bow / 2], [x + 6, 34 - hop + bow / 2], [x + 8, 49 - hop], [x - 8, 49 - hop]], sp.m,
          (px) => 0.62 - (px - x) * 0.04);
        for (let k = -6; k <= 6; k += 1.5) line(x + k, 46.6 - hop, x + k + 0.7, 48 - hop, sp.trim, 1);
        // 縫い目
        for (let y = 38; y < 46; y += 2) { dot(x - 4.6 - (y - 38) * 0.12, y - hop, sp.trim, 0.8); dot(x + 4.6 + (y - 38) * 0.12, y - hop, sp.trim, 0.8); }
        ell(x, 41 - hop + bow / 4, 2.2, 2.2, sp.kind === 0 ? FPINK : sp.kind === 1 ? FMUZ : GOLD);
      });
      if (sp.kind === 0) {
        const droop = bow * 0.7;
        for (const d of [-1, 1]) {
          part(() => {
            ell(x + d * 4, top - 13 + droop, 3.1, 9.1, sp.m, d * 0.2);
            ell(x + d * 4, top - 13 + droop, 1.3, 6.4, FPINK, d * 0.2);
          });
        }
      } else if (sp.kind === 1) {
        for (const d of [-1, 1]) part(() => { ell(x + d * 7, top - 8, 4.1, 4.1, sp.m); ell(x + d * 7, top - 8, 2, 2, FMUZ); });
      } else {
        for (const d of [-1, 1]) part(() => { ell(x + d * 5, top - 8, 4.6, 4.6, sp.m); });
      }
      part(() => { ell(x, top, 9.6, 8.6, sp.m); });
      const ey = top - 1 + bow / 3;
      const shut = bow >= 4;
      const eye = (ex, y) => {
        if (shut) curve(bez([ex - 1.3, y], [ex, y + 1.3], [ex + 1.3, y], 5), 0.45, 0.45, BLACK);
        else { ell(ex, y, 1.15, 1.55, BLACK); dot(ex - 0.4, y - 0.6, "#ffffff", 1); }
      };
      if (sp.kind === 2) {
        for (const ex of [x - 5, x + 5]) {
          part(() => { ell(ex, top - 8, 2.5, 2.5, WHITE); eye(ex, top - 7.8); });
        }
        curve(bez([x - 4.4, ey + 2], [x, ey + 6.4], [x + 4.4, ey + 2], 10), 0.45, 0.45, BLACK);
        dot(x - 1.4, ey - 0.4, "#17452e", 1); dot(x + 1.4, ey - 0.4, "#17452e", 1);
      } else {
        for (const ex of [x - 3.6, x + 3.6]) eye(ex, ey);
        if (sp.kind === 1) {
          part(() => { ell(x, ey + 4, 4.1, 3.1, FMUZ); });
          ell(x, ey + 2.7, 1.6, 1.1, BLACK); dot(x - 0.5, ey + 2.4, "#9a8fa8", 0.8);
          line(x, ey + 3.6, x, ey + 4.6, "#4a241c", 1);
          curve(bez([x - 1.6, ey + 4.8], [x, ey + 6], [x + 1.6, ey + 4.8], 5), 0.25, 0.25, WOOD);
        } else {
          ell(x, ey + 2.6, 1.3, 0.9, FPINK);
          line(x, ey + 3.2, x - 1.4, ey + 4.4, "#8a82a0", 1); line(x, ey + 3.2, x + 1.4, ey + 4.4, "#8a82a0", 1);
          for (const d of [-1, 1]) { line(x + d * 3, ey + 3, x + d * 7.6, ey + 2.2, "#8a82a0", 1); line(x + d * 3, ey + 3.8, x + d * 7.4, ey + 4.6, "#8a82a0", 1); }
        }
      }
      for (const d of [-7, 7]) ell(x + d, ey + 3.4, 1.4, 1, FPINK);
      if (hop >= 3) sparkle(x + 8, top - 13, 2.2, "#ffd447");
    }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    cur = base; bx0 = by0 = S; bx1 = by1 = -1;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    out.set(base);
    // 外周の輪郭
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1), i = y * S + x; x <= Math.min(S - 2, bx1 + 1); x++, i++) {
        if (base[i]) continue;
        const c = base[i - 1] || base[i + 1] || base[i - S] || base[i + S];
        if (c) out[i] = ink(c);
      }
    }
    for (const p of post) stamp(p[0], p[1], p[2], p[3], out);
    if (flip) for (let y = 0; y < S; y++) out.subarray(y * S, y * S + S).reverse();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return finger_puppets_hi;
},
function(){
const yabusame_hi = (() => {
  // 流鏑馬の駆け射ち　12fps・48コマ
  const G = 76, DX = 2, DY = 2;
  const S = 164, Z = S / G, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N);
  const zb = new Float32Array(N).fill(9);
  const pool = [], post = [], stills = {};
  let flip = false;
  let cur = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hexCache = {};
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  // 色の段階（暗→明）を32段に展開する
  function mat(stops, tex, amp) {
    const src = stops.split(" ").map((s) => hex("#" + s)), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = i / 31 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t));
    }
    return { r, t: tex || "", a: amp === undefined ? 0.1 : amp };
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0, s = 12345; i < 16384; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    HT[i] = (s >>> 16) / 65535 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 2, gy = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (i, j) => HT[((j & 31) * 131 + (i & 31) * 7) & 16383];
      const a = h(gx, gy) + (h(gx + 1, gy) - h(gx, gy)) * fx;
      const b = h(gx, gy + 1) + (h(gx + 1, gy + 1) - h(gx, gy + 1)) * fx;
      NT[y * 128 + x] = a + (b - a) * fy;
    }
  }
  const noise = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const grain = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];

  function shade(m, v, a, b, x, y) {
    const t = m.t, k = m.a;
    if (t) {
      if (t === "wood") v += Math.sin(b * 1.15 + noise(a * 0.3, b * 0.7) * 7) * k + noise(a * 0.5, b * 2) * k;
      else if (t === "metal") { v += noise(a * 0.15, b * 1.7) * k; if (v > 0.74) v += (v - 0.74) * 0.9; }
      else if (t === "gloss") { if (v > 0.72) v += (v - 0.72) * 1.3; }
      else if (t === "cloth") v += (((x ^ y) & 1) ? k * 0.6 : -k * 0.6) + noise(x, y * 2) * k;
      else if (t === "stone") { v += noise(x, y) * k * 2; const g = grain(x, y); if (g > 0.42) v += k * 1.6; else if (g < -0.43) v -= k * 1.8; }
      else if (t === "fur") v += noise(a * 0.7 + b * 0.2, b * 2.6) * k * 2.2;
      else if (t === "straw") v += Math.sin(b * 2.1 + noise(a * 0.4, b) * 2) * k;
      else if (t === "felt") v += grain(x, y) * k + noise(x * 2, y * 2) * k;
    }
    const i = (v * 31 + BAYER[((y & 3) << 2) | (x & 3)] + 0.5) | 0;
    return m.r[i < 0 ? 0 : i > 31 ? 31 : i];
  }
  const lite = (nx, ny, nz) => 0.2 + 0.74 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);

  const X = (x) => (x + DX + 0.5) * Z, Y = (y) => (y + DY + 0.5) * Z;
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function clipBox(x0, y0, x1, y1) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    grow(a, b, c, d);
    return [a, b, c, d];
  }

  // 立体の楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0;
    const px = X(cx), py = Y(cy), RX = Math.max(0.6, rx * Z), RY = Math.max(0.6, ry * Z), R = Math.max(RX, RY);
    const [x0, y0, x1, y1] = clipBox(px - R, py - R, px + R, py + R);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - px, dy = y + 0.5 - py;
        const u = (dx * ca + dy * sa) / RX, v = (dy * ca - dx * sa) / RY, d = u * u + v * v;
        if (d > 1) continue;
        cur[y * S + x] = shade(m, lite(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), u * RX, v * RY, x, y);
      }
    }
  }

  // 折れ線に沿った丸棒（太さは r0→r1）
  function curve(pts, r0, r1, m) {
    const n = pts.length - 1;
    let total = 0;
    const lens = [];
    for (let i = 0; i < n; i++) {
      lens.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) * Z);
      total += lens[i];
    }
    let done = 0, ux0 = S, uy0 = S, ux1 = 0, uy1 = 0;
    for (let i = 0; i < n; i++) {
      const ax = X(pts[i][0]), ay = Y(pts[i][1]), ex = X(pts[i + 1][0]) - ax, ey = Y(pts[i + 1][1]) - ay;
      const L2 = ex * ex + ey * ey || 1, len = lens[i];
      const ra = (r0 + (r1 - r0) * done / (total || 1)) * Z, rb = (r0 + (r1 - r0) * (done + len) / (total || 1)) * Z;
      const R = Math.max(ra, rb, 0.7);
      const [x0, y0, x1, y1] = clipBox(Math.min(ax, ax + ex) - R, Math.min(ay, ay + ey) - R, Math.max(ax, ax + ex) + R, Math.max(ay, ay + ey) + R);
      ux0 = Math.min(ux0, x0); uy0 = Math.min(uy0, y0); ux1 = Math.max(ux1, x1); uy1 = Math.max(uy1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x + 0.5 - ax, dy = y + 0.5 - ay;
          let t = (dx * ex + dy * ey) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = dx - ex * t, qy = dy - ey * t, r = Math.max(0.7, ra + (rb - ra) * t), d = (qx * qx + qy * qy) / (r * r);
          const k = y * S + x;
          if (d > 1 || d >= zb[k]) continue;
          zb[k] = d;
          const across = (dy * ex - dx * ey) / Math.sqrt(L2);
          cur[k] = shade(m, lite(qx / r, qy / r, Math.sqrt(1 - d)), done + len * t, across, x, y);
        }
      }
      done += len;
    }
    for (let y = uy0; y <= uy1; y++) zb.fill(9, y * S + ux0, y * S + ux1 + 1);
  }
  const tube = (x0, y0, x1, y1, r0, r1, m) => curve([[x0, y0], [x1, y1]], r0, r1, m);
  function bez(a, b, c, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }

  // 多角形。sh(x,y) で明るさ(0〜1)を指定。省略時は左上が明るい面
  function poly(p, m, sh) {
    const P = p.map((q) => [X(q[0]), Y(q[1])]);
    let mx = 1e9, my = 1e9, Mx = -1e9, My = -1e9;
    for (const q of P) { mx = Math.min(mx, q[0]); my = Math.min(my, q[1]); Mx = Math.max(Mx, q[0]); My = Math.max(My, q[1]); }
    const [, y0, , y1] = clipBox(mx, my, Mx, My);
    const w = Mx - mx || 1, h = My - my || 1, xs = [];
    for (let y = y0; y <= y1; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push(a[0] + (b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xe = Math.min(S - 2, Math.ceil(xs[i + 1] - 0.5) - 1);
        for (let x = Math.max(1, Math.ceil(xs[i] - 0.5)); x <= xe; x++) {
          const v = sh ? sh((x + 0.5) / Z - DX - 0.5, yc / Z - DY - 0.5) : 0.66 - 0.3 * ((x - mx) / w - 0.5) - 0.34 * ((y - my) / h - 0.5);
          cur[y * S + x] = shade(m, v, x - mx, y - my, x, y);
        }
      }
    }
  }
  function rect(x, y, w, h, m, sh) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], m, sh);
  }

  // 平塗りの線（w は画素の太さ）
  function line(x0, y0, x1, y1, color, w) {
    const c = hex(color), r = (w || 2) / 2;
    const ax = X(x0), ay = Y(y0), ex = X(x1) - ax, ey = Y(y1) - ay, n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let k = 0; k <= n; k++) stamp(ax + ex * k / n, ay + ey * k / n, r, c, cur);
    grow(Math.max(1, Math.floor(Math.min(ax, ax + ex) - r)), Math.max(1, Math.floor(Math.min(ay, ay + ey) - r)),
      Math.min(S - 2, Math.ceil(Math.max(ax, ax + ex) + r)), Math.min(S - 2, Math.ceil(Math.max(ay, ay + ey) + r)));
  }
  function stamp(px, py, r, c, buf) {
    const x0 = Math.round(px - r), y0 = Math.round(py - r), n = Math.max(1, Math.round(r * 2));
    for (let y = y0; y < y0 + n; y++) {
      for (let x = x0; x < x0 + n; x++) {
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, color, r) {
    const px = X(x), py = Y(y), R = r || 1;
    stamp(px, py, R, hex(color), cur);
    clipBox(px - R - 1, py - R - 1, px + R + 1, py + R + 1);
  }

  const rimLight = (c) => {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return pack(r + (((255 - r) * 60) >> 8), g + (((248 - g) * 60) >> 8), b + (((220 - b) * 50) >> 8));
  };
  const rimDark = (c) => pack(((c & 255) * 184) >> 8, (((c >> 8) & 255) * 176) >> 8, (((c >> 16) & 255) * 196) >> 8);
  const ink = (c) => pack(24 + (((c & 255) * 52) >> 8), 12 + ((((c >> 8) & 255) * 44) >> 8), 30 + ((((c >> 16) & 255) * 52) >> 8));

  // 部品を重ねる。下の絵との境目に輪郭を入れ、縁に光と影を足す
  function merge(src, x0, y0, x1, y1, dst) {
    x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(S - 2, x1 + 1); y1 = Math.min(S - 2, y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
        const c = src[i];
        if (c) {
          dst[i] = !src[i - S] ? rimLight(c) : !src[i + S] || !src[i + 1] ? rimDark(c) : c;
        } else if (dst[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[i] = ink(n);
        }
      }
    }
  }
  function layer(fn) {
    const t = pool.pop() || new Uint32Array(N);
    const save = [cur, bx0, by0, bx1, by1];
    cur = t; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const res = { t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    [cur, bx0, by0, bx1, by1] = save;
    return res;
  }
  function place(L) {
    if (L.x1 < 0) return;
    merge(L.t, L.x0, L.y0, L.x1, L.y1, cur);
    grow(L.x0, L.y0, L.x1, L.y1);
  }
  function part(fn) {
    const L = layer(fn);
    place(L);
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    pool.push(L.t);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    place(stills[key] || (stills[key] = layer(fn)));
  }

  // 輪郭を付けない光の粒
  function glint(x, y, color, r) {
    post.push([X(x), Y(y), r || 1, hex(color)]);
  }
  function sparkle(x, y, r, color) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), n = Math.round(r * Z), c = hex(color), w = hex("#ffffff");
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) * 2 < n ? w : c, th = Math.abs(k) * 3 < n ? 2 : 1;
      post.push([px + k + 0.5, py + 0.5, th / 2, col], [px + 0.5, py + k + 0.5, th / 2, col]);
    }
    for (const [i, j] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) if (n > 3) post.push([px + i + 0.5, py + j + 0.5, 0.5, c]);
  }
  function rot(x, y, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    return [cx + (x - cx) * ca - (y - cy) * sa, cy + (x - cx) * sa + (y - cy) * ca];
  }
  function ease(t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  }

  // よく使う材質
  const GOLD = mat("5a3108 9a600f cf8f18 f2bc2c ffdc58 fff3a6 fffdea", "metal", 0.07);
  const BRASS = mat("4a2a10 7a4a12 b87a18 e0a32c ffd05a fff0b0 fffbe6", "metal", 0.08);
  const SILVER = mat("39344c 66627c 9a97b0 c4c4d8 e4e8f2 ffffff", "metal", 0.07);
  const IRON = mat("1c1826 2f2a3c 4c4860 6e6b86 9a9ab4 d2d8e6", "metal", 0.08);
  const BLACK = mat("120c16 221a2a 342c40 4c4458 6e667c", "gloss", 0);
  const RED = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ffb098", "gloss", 0);
  const CRIMSON = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ff9a80", "cloth", 0.05);
  const BLUE = mat("151b44 1d2a5e 2b4590 3a6cc4 5aa0e8 a8dcff", "cloth", 0.05);
  const GREEN = mat("0e2c22 17452e 227242 3aa34e 74cc5c c0ee8c", "cloth", 0.05);
  const SKIN = mat("6e3830 9a5444 c87c5c e8a47c ffc49a ffdcb8 fff0dc");
  const WHITE = mat("8a82a0 b4adc6 d8d3e2 efebf2 fbf7f2 ffffff");
  const WOOD = mat("2e1412 4a241c 733828 a0542c c97c3c e8ae66", "wood", 0.07);
  const PALE = mat("5a3820 8a5c30 b8864a d8ac68 efcf90 fbeabc", "wood", 0.07);

  const HORSE = mat("2a1210 4a241c 6e3220 944a28 b86a34 dc9450", "fur", 0.07);
  const HORSE2 = mat("1e0c0c 36181a 4a241c 6e3220 8a4428", "fur", 0.07);
  const MANE = mat("120a0c 2a1614 4a241c 6a3824", "fur", 0.12);
  const HOOF = mat("15101c 2f2a3c 4c4860 747290");
  const HUNT = mat("0e2c22 17452e 227242 3aa34e 74cc5c", "cloth", 0.06);
  const MUKABAKI = mat("4a2c14 7a5024 9c6b30 c8964a e6bd6c f8e09a", "fur", 0.08);
  const HAT = mat("4a3010 9c6b30 c8964a e6bd6c f8e09a", "straw", 0.14);

  function scene(f) {
    const gph = f * Math.PI * 2 / 12;
    const bob = Math.sin(gph) * 1.4;
    const shot = f >= 20 && f < 44;
    const broke = f >= 24 && f < 42;
    // 的
    part(() => { rect(62, 31, 3, 36, WOOD, (x) => 0.85 - (x - 62) * 0.2); });
    const board = (pts, v) => {
      part(() => {
        poly(pts, PALE, (x, y) => v + Math.sin((x - y) * 1.6) * 0.05);
      });
    };
    if (!broke) {
      board([[57, 23], [63, 17], [69, 23], [63, 30]], 0.82);
      ell(63, 23.5, 3, 3, RED); ell(63, 23.5, 1.6, 1.6, WHITE); ell(63, 23.5, 0.7, 0.7, BLACK);
    } else {
      const k = f - 24;
      const dx = Math.min(5, k), dy = k * k * 0.09;
      board([[58 - dx, 22 - dx + dy], [63 - dx, 17 - dx + dy], [61 - dx, 20 - dx + dy], [63 - dx, 23 - dx + dy], [62 - dx, 29 - dx + dy]], 0.84);
      board([[65 + Math.min(1, k), 16 + dy], [69, 23 + dy], [64 + Math.min(1, k), 29 + dy], [66, 24 + dy], [63 + Math.min(1, k), 21 + dy]], 0.62);
      ell(61 - dx, 23 - dx + dy, 1.2, 2, RED);
      if (k < 5) sparkle(62, 22, 5 - k, "#fff3a6");
    }
    const hy = 48 + bob;
    const leg = (rx, ry, ph, m) => {
      const a = Math.sin(ph) * 0.85;
      const lift = Math.max(0, Math.cos(ph));
      const kx = rx + Math.sin(a) * 8, ky = ry + Math.cos(a) * 6;
      const fx = kx + Math.sin(a - lift * 1.3) * 8, fy = Math.min(65, ky + Math.cos(a - lift * 1.3) * 8);
      part(() => {
        curve([[rx, ry], [kx, ky]], 3.3, 1.8, m);
        curve([[kx, ky], [fx, fy]], 1.6, 1.3, m);
        ell(kx, ky, 1.9, 1.9, m);
        part(() => { ell(fx, fy + 1, 2.3, 1.8, HOOF); });
      });
    };
    leg(17, hy + 3, gph + 1.2, HORSE2);
    leg(36, hy + 3, gph + 4.2, HORSE2);
    // 尾
    part(() => {
      const w = Math.sin(gph) * 3;
      for (let k = -1; k <= 1; k++) curve(bez([14, hy - 4], [3 + k, hy - 9 + k * 2], [5 + k * 2, hy + 8 + w + k], 14), 2.6, 0.7, MANE);
    });
    // 胴と首
    part(() => {
      ell(25, hy, 15, 8.5, HORSE);
      ell(16, hy - 1, 8, 8, HORSE);
      tube(34, hy - 2, 46, hy - 14, 6.6, 4, HORSE);
      ell(34, hy - 0.4, 6.6, 7.4, HORSE);
      curve(bez([13, hy + 2], [17, hy - 7], [24, hy - 2], 8), 0.3, 0.2, mat("4a241c 6e3220"));
    });
    part(() => {
      tube(46, hy - 15, 54, hy - 8, 4.2, 2.8, HORSE);
      poly([[43, hy - 18], [44, hy - 24.4], [48, hy - 18]], HORSE, () => 0.6);
      line(44.6, hy - 22, 45.6, hy - 19, "#2a1210", 1);
      ell(48.4, hy - 14.4, 1.2, 1.4, BLACK); dot(48, hy - 15, "#ffffff", 0.8);
      dot(54.6, hy - 7.6, "#2a1210", 1.4);
      line(50, hy - 6.6, 55, hy - 6, "#2a1210", 1);
    });
    // たてがみ
    part(() => {
      for (let k = 0; k < 3; k++) curve(bez([45 - k, hy - 19.4 + k], [35 - k * 2, hy - 18 + Math.sin(gph + k) * 1.2], [32 - k, hy - 8 + k * 2], 10), 1.8, 0.5, MANE);
    });
    // 手綱と面繋
    line(47, hy - 17.4, 53, hy - 10, "#d02432", 2);
    line(50.6, hy - 13, 55, hy - 9.4, "#d02432", 2);
    curve(bez([53, hy - 8], [42, hy - 6], [32, hy - 8], 10), 0.35, 0.35, RED);
    leg(19, hy + 3, gph, HORSE);
    leg(34, hy + 3, gph + 3, HORSE);
    // 鞍
    part(() => {
      poly([[19, hy - 9], [31, hy - 9], [32, hy - 1], [18, hy - 1]], CRIMSON, (x, y) => 0.7 - (y - hy + 9) * 0.02 - (x - 19) * 0.012);
      poly([[18.4, hy - 3], [31.8, hy - 3], [32, hy - 1], [18, hy - 1]], GOLD, () => 0.62);
      for (let x = 19; x < 32; x += 2.2) line(x, hy - 1, x, hy + 1.6, "#e8aa28", 1);
    });
    // 射手の脚（行縢）
    part(() => {
      curve([[24, hy - 11], [31, hy - 5]], 4, 3, MUKABAKI);
      curve([[31, hy - 5], [30, hy + 4]], 2.7, 2.2, MUKABAKI);
      ell(31, hy + 5, 3.1, 2, HOOF);
      for (const q of [[26, -10], [29, -7], [30, -2], [23.6, -10.4], [28.4, -5]]) ell(q[0], hy + q[1], 0.7, 0.7, WOOD);
    });
    // 胴
    const ry = hy - 20;
    part(() => {
      poly([[20, ry - 4], [30, ry - 4], [29, ry + 11], [20, ry + 11]], HUNT, (x) => 0.78 - (x - 20) * 0.045);
      line(27.4, ry - 3.4, 23.6, ry + 5, "#fbf7f2", 2);
      rect(20, ry + 7, 10, 2.2, GOLD);
    });
    part(() => {
      tube(21, ry - 1, 14, ry + 8, 1.3, 1.3, WOOD);
      for (const q of [[13, -7, "#fbf7f2"], [16.6, -8, "#d2d8e6"]]) {
        tube(q[0], ry + q[1] + 2, q[0] + 1.6, ry + q[1] + 11, 0.4, 0.4, PALE);
        poly([[q[0] - 1.2, ry + q[1]], [q[0] + 1, ry + q[1] - 0.6], [q[0] + 1.6, ry + q[1] + 4.6], [q[0] - 0.4, ry + q[1] + 5]], WHITE);
        line(q[0] - 0.6, ry + q[1] + 1.6, q[0] + 1.2, ry + q[1] + 1.2, "#d02432", 1);
      }
    });
    // 頭と綾藺笠
    part(() => {
      ell(27, ry - 9, 5.1, 5.1, SKIN);
      ell(24, ry - 8.4, 2.2, 3.6, MANE);
      ell(30, ry - 9.6, 0.7, 1.1, BLACK); line(28.8, ry - 11.4, 31.4, ry - 11.2, "#2a1614", 1);
      line(30, ry - 6.6, 31.4, ry - 6.6, "#9a5444", 1);
      line(25.4, ry - 12, 28.4, ry - 4.4, "#733828", 1);
    });
    part(() => {
      ell(26, ry - 14, 10.2, 2.9, HAT);
      part(() => { ell(26, ry - 16.2, 5, 3.1, HAT); });
      line(21.6, ry - 14.4, 30.6, ry - 14.4, "#d02432", 2);
    });
    // 弓と弦
    const ax = 40, ay = ry - 2;
    part(() => {
      curve(bez([36, ay - 18], [50, ay - 3], [36, ay + 15], 20), 1.25, 1.25, mat("15101c 2f2a3c 4a241c 7a2420 b84a30", "gloss"));
      for (const t of [0.14, 0.3, 0.72, 0.86]) {
        const s = 1 - t, bx = s * s * 36 + 2 * s * t * 50 + t * t * 36, by = s * s * (ay - 18) + 2 * s * t * (ay - 3) + t * t * (ay + 15);
        ell(bx, by, 1.4, 0.8, GOLD);
      }
    });
    const nock = shot ? 37 : 26;
    line(36, ay - 18, nock, ay, "#fbf7f2", 1);
    line(nock, ay, 36, ay + 15, "#fbf7f2", 1);
    // 腕
    part(() => { tube(27, ry - 2, 42, ay + 1, 2.9, 2.2, HUNT); ell(43, ay + 1, 2.1, 2.1, SKIN); line(38, ay - 1, 38.4, ay + 3, "#e8aa28", 2); });
    part(() => {
      if (shot) { tube(23, ry - 1, 17, ry - 3, 2.9, 2, HUNT); ell(16, ry - 3, 1.9, 1.9, SKIN); }
      else { tube(22, ry, 24, ay + 2, 2.7, 2, HUNT); ell(26, ay + 1, 2.1, 2.1, SKIN); }
    });
    // 矢
    const arrow = (x, y) => {
      part(() => {
        tube(x, y, x + 17, y, 0.55, 0.55, PALE);
        poly([[x + 16, y - 2], [x + 20.6, y], [x + 16, y + 2]], SILVER);
        poly([[x - 0.5, y - 2], [x + 3.4, y - 2], [x + 5, y], [x + 1, y]], WHITE);
        poly([[x + 1, y], [x + 5, y], [x + 3.4, y + 2], [x - 0.5, y + 2]], RED);
      });
    };
    if (!shot) arrow(27, ay);
    else if (f < 24) {
      const k = (f - 19) / 5;
      const x = 27 + 21 * k, y = ay + (23 - ay) * k;
      arrow(x, y);
      for (let j = 1; j < 18; j++) glint(x - j * 0.5, y, j < 9 ? "#fff3a6" : "#ffd447", j < 9 ? 1 : 0.6);
    }
    // 土煙
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 3) % 12;
      if (t < 8) {
        const x = 14 - t + (k % 2) * 3, y = 65 - (k % 3) - t / 3;
        part(() => { ell(x, y, 2 - t * 0.17, 1.6 - t * 0.12, HAT); });
        glint(x - 2, y - 1.6, "#e6bd6c", 1); glint(x + 1, y - 2.4, "#f8e09a", 0.8);
      }
    }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    cur = base; bx0 = by0 = S; bx1 = by1 = -1;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    out.set(base);
    // 外周の輪郭
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1), i = y * S + x; x <= Math.min(S - 2, bx1 + 1); x++, i++) {
        if (base[i]) continue;
        const c = base[i - 1] || base[i + 1] || base[i - S] || base[i + S];
        if (c) out[i] = ink(c);
      }
    }
    for (const p of post) stamp(p[0], p[1], p[2], p[3], out);
    if (flip) for (let y = 0; y < S; y++) out.subarray(y * S, y * S + S).reverse();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return yabusame_hi;
},
function(){
const kemari_hi = (() => {
  // 蹴鞠の鹿革鞠　12fps・48コマ
  const G = 72, DX = 2, DY = 2;
  const S = 164, Z = S / G, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N);
  const zb = new Float32Array(N).fill(9);
  const pool = [], post = [], stills = {};
  let flip = false;
  let cur = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hexCache = {};
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  // 色の段階（暗→明）を32段に展開する
  function mat(stops, tex, amp) {
    const src = stops.split(" ").map((s) => hex("#" + s)), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = i / 31 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t));
    }
    return { r, t: tex || "", a: amp === undefined ? 0.1 : amp };
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0, s = 12345; i < 16384; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    HT[i] = (s >>> 16) / 65535 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 2, gy = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (i, j) => HT[((j & 31) * 131 + (i & 31) * 7) & 16383];
      const a = h(gx, gy) + (h(gx + 1, gy) - h(gx, gy)) * fx;
      const b = h(gx, gy + 1) + (h(gx + 1, gy + 1) - h(gx, gy + 1)) * fx;
      NT[y * 128 + x] = a + (b - a) * fy;
    }
  }
  const noise = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const grain = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];

  function shade(m, v, a, b, x, y) {
    const t = m.t, k = m.a;
    if (t) {
      if (t === "wood") v += Math.sin(b * 1.15 + noise(a * 0.3, b * 0.7) * 7) * k + noise(a * 0.5, b * 2) * k;
      else if (t === "metal") { v += noise(a * 0.15, b * 1.7) * k; if (v > 0.74) v += (v - 0.74) * 0.9; }
      else if (t === "gloss") { if (v > 0.72) v += (v - 0.72) * 1.3; }
      else if (t === "cloth") v += (((x ^ y) & 1) ? k * 0.6 : -k * 0.6) + noise(x, y * 2) * k;
      else if (t === "stone") { v += noise(x, y) * k * 2; const g = grain(x, y); if (g > 0.42) v += k * 1.6; else if (g < -0.43) v -= k * 1.8; }
      else if (t === "fur") v += noise(a * 0.7 + b * 0.2, b * 2.6) * k * 2.2;
      else if (t === "straw") v += Math.sin(b * 2.1 + noise(a * 0.4, b) * 2) * k;
      else if (t === "felt") v += grain(x, y) * k + noise(x * 2, y * 2) * k;
    }
    const i = (v * 31 + BAYER[((y & 3) << 2) | (x & 3)] + 0.5) | 0;
    return m.r[i < 0 ? 0 : i > 31 ? 31 : i];
  }
  const lite = (nx, ny, nz) => 0.2 + 0.74 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);

  const X = (x) => (x + DX + 0.5) * Z, Y = (y) => (y + DY + 0.5) * Z;
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function clipBox(x0, y0, x1, y1) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    grow(a, b, c, d);
    return [a, b, c, d];
  }

  // 立体の楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0;
    const px = X(cx), py = Y(cy), RX = Math.max(0.6, rx * Z), RY = Math.max(0.6, ry * Z), R = Math.max(RX, RY);
    const [x0, y0, x1, y1] = clipBox(px - R, py - R, px + R, py + R);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - px, dy = y + 0.5 - py;
        const u = (dx * ca + dy * sa) / RX, v = (dy * ca - dx * sa) / RY, d = u * u + v * v;
        if (d > 1) continue;
        cur[y * S + x] = shade(m, lite(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), u * RX, v * RY, x, y);
      }
    }
  }

  // 折れ線に沿った丸棒（太さは r0→r1）
  function curve(pts, r0, r1, m) {
    const n = pts.length - 1;
    let total = 0;
    const lens = [];
    for (let i = 0; i < n; i++) {
      lens.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) * Z);
      total += lens[i];
    }
    let done = 0, ux0 = S, uy0 = S, ux1 = 0, uy1 = 0;
    for (let i = 0; i < n; i++) {
      const ax = X(pts[i][0]), ay = Y(pts[i][1]), ex = X(pts[i + 1][0]) - ax, ey = Y(pts[i + 1][1]) - ay;
      const L2 = ex * ex + ey * ey || 1, len = lens[i];
      const ra = (r0 + (r1 - r0) * done / (total || 1)) * Z, rb = (r0 + (r1 - r0) * (done + len) / (total || 1)) * Z;
      const R = Math.max(ra, rb, 0.7);
      const [x0, y0, x1, y1] = clipBox(Math.min(ax, ax + ex) - R, Math.min(ay, ay + ey) - R, Math.max(ax, ax + ex) + R, Math.max(ay, ay + ey) + R);
      ux0 = Math.min(ux0, x0); uy0 = Math.min(uy0, y0); ux1 = Math.max(ux1, x1); uy1 = Math.max(uy1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x + 0.5 - ax, dy = y + 0.5 - ay;
          let t = (dx * ex + dy * ey) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = dx - ex * t, qy = dy - ey * t, r = Math.max(0.7, ra + (rb - ra) * t), d = (qx * qx + qy * qy) / (r * r);
          const k = y * S + x;
          if (d > 1 || d >= zb[k]) continue;
          zb[k] = d;
          const across = (dy * ex - dx * ey) / Math.sqrt(L2);
          cur[k] = shade(m, lite(qx / r, qy / r, Math.sqrt(1 - d)), done + len * t, across, x, y);
        }
      }
      done += len;
    }
    for (let y = uy0; y <= uy1; y++) zb.fill(9, y * S + ux0, y * S + ux1 + 1);
  }
  const tube = (x0, y0, x1, y1, r0, r1, m) => curve([[x0, y0], [x1, y1]], r0, r1, m);
  function bez(a, b, c, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }

  // 多角形。sh(x,y) で明るさ(0〜1)を指定。省略時は左上が明るい面
  function poly(p, m, sh) {
    const P = p.map((q) => [X(q[0]), Y(q[1])]);
    let mx = 1e9, my = 1e9, Mx = -1e9, My = -1e9;
    for (const q of P) { mx = Math.min(mx, q[0]); my = Math.min(my, q[1]); Mx = Math.max(Mx, q[0]); My = Math.max(My, q[1]); }
    const [, y0, , y1] = clipBox(mx, my, Mx, My);
    const w = Mx - mx || 1, h = My - my || 1, xs = [];
    for (let y = y0; y <= y1; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push(a[0] + (b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xe = Math.min(S - 2, Math.ceil(xs[i + 1] - 0.5) - 1);
        for (let x = Math.max(1, Math.ceil(xs[i] - 0.5)); x <= xe; x++) {
          const v = sh ? sh((x + 0.5) / Z - DX - 0.5, yc / Z - DY - 0.5) : 0.66 - 0.3 * ((x - mx) / w - 0.5) - 0.34 * ((y - my) / h - 0.5);
          cur[y * S + x] = shade(m, v, x - mx, y - my, x, y);
        }
      }
    }
  }
  function rect(x, y, w, h, m, sh) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], m, sh);
  }

  // 平塗りの線（w は画素の太さ）
  function line(x0, y0, x1, y1, color, w) {
    const c = hex(color), r = (w || 2) / 2;
    const ax = X(x0), ay = Y(y0), ex = X(x1) - ax, ey = Y(y1) - ay, n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let k = 0; k <= n; k++) stamp(ax + ex * k / n, ay + ey * k / n, r, c, cur);
    grow(Math.max(1, Math.floor(Math.min(ax, ax + ex) - r)), Math.max(1, Math.floor(Math.min(ay, ay + ey) - r)),
      Math.min(S - 2, Math.ceil(Math.max(ax, ax + ex) + r)), Math.min(S - 2, Math.ceil(Math.max(ay, ay + ey) + r)));
  }
  function stamp(px, py, r, c, buf) {
    const x0 = Math.round(px - r), y0 = Math.round(py - r), n = Math.max(1, Math.round(r * 2));
    for (let y = y0; y < y0 + n; y++) {
      for (let x = x0; x < x0 + n; x++) {
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, color, r) {
    const px = X(x), py = Y(y), R = r || 1;
    stamp(px, py, R, hex(color), cur);
    clipBox(px - R - 1, py - R - 1, px + R + 1, py + R + 1);
  }

  const rimLight = (c) => {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return pack(r + (((255 - r) * 60) >> 8), g + (((248 - g) * 60) >> 8), b + (((220 - b) * 50) >> 8));
  };
  const rimDark = (c) => pack(((c & 255) * 184) >> 8, (((c >> 8) & 255) * 176) >> 8, (((c >> 16) & 255) * 196) >> 8);
  const ink = (c) => pack(24 + (((c & 255) * 52) >> 8), 12 + ((((c >> 8) & 255) * 44) >> 8), 30 + ((((c >> 16) & 255) * 52) >> 8));

  // 部品を重ねる。下の絵との境目に輪郭を入れ、縁に光と影を足す
  function merge(src, x0, y0, x1, y1, dst) {
    x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(S - 2, x1 + 1); y1 = Math.min(S - 2, y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
        const c = src[i];
        if (c) {
          dst[i] = !src[i - S] ? rimLight(c) : !src[i + S] || !src[i + 1] ? rimDark(c) : c;
        } else if (dst[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[i] = ink(n);
        }
      }
    }
  }
  function layer(fn) {
    const t = pool.pop() || new Uint32Array(N);
    const save = [cur, bx0, by0, bx1, by1];
    cur = t; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const res = { t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    [cur, bx0, by0, bx1, by1] = save;
    return res;
  }
  function place(L) {
    if (L.x1 < 0) return;
    merge(L.t, L.x0, L.y0, L.x1, L.y1, cur);
    grow(L.x0, L.y0, L.x1, L.y1);
  }
  function part(fn) {
    const L = layer(fn);
    place(L);
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    pool.push(L.t);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    place(stills[key] || (stills[key] = layer(fn)));
  }

  // 輪郭を付けない光の粒
  function glint(x, y, color, r) {
    post.push([X(x), Y(y), r || 1, hex(color)]);
  }
  function sparkle(x, y, r, color) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), n = Math.round(r * Z), c = hex(color), w = hex("#ffffff");
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) * 2 < n ? w : c, th = Math.abs(k) * 3 < n ? 2 : 1;
      post.push([px + k + 0.5, py + 0.5, th / 2, col], [px + 0.5, py + k + 0.5, th / 2, col]);
    }
    for (const [i, j] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) if (n > 3) post.push([px + i + 0.5, py + j + 0.5, 0.5, c]);
  }
  function rot(x, y, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    return [cx + (x - cx) * ca - (y - cy) * sa, cy + (x - cx) * sa + (y - cy) * ca];
  }
  function ease(t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  }

  // よく使う材質
  const GOLD = mat("5a3108 9a600f cf8f18 f2bc2c ffdc58 fff3a6 fffdea", "metal", 0.07);
  const BRASS = mat("4a2a10 7a4a12 b87a18 e0a32c ffd05a fff0b0 fffbe6", "metal", 0.08);
  const SILVER = mat("39344c 66627c 9a97b0 c4c4d8 e4e8f2 ffffff", "metal", 0.07);
  const IRON = mat("1c1826 2f2a3c 4c4860 6e6b86 9a9ab4 d2d8e6", "metal", 0.08);
  const BLACK = mat("120c16 221a2a 342c40 4c4458 6e667c", "gloss", 0);
  const RED = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ffb098", "gloss", 0);
  const CRIMSON = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ff9a80", "cloth", 0.05);
  const BLUE = mat("151b44 1d2a5e 2b4590 3a6cc4 5aa0e8 a8dcff", "cloth", 0.05);
  const GREEN = mat("0e2c22 17452e 227242 3aa34e 74cc5c c0ee8c", "cloth", 0.05);
  const SKIN = mat("6e3830 9a5444 c87c5c e8a47c ffc49a ffdcb8 fff0dc");
  const WHITE = mat("8a82a0 b4adc6 d8d3e2 efebf2 fbf7f2 ffffff");
  const WOOD = mat("2e1412 4a241c 733828 a0542c c97c3c e8ae66", "wood", 0.07);
  const PALE = mat("5a3820 8a5c30 b8864a d8ac68 efcf90 fbeabc", "wood", 0.07);

  const PANTS = mat("0e2c22 17452e 227242 3aa34e 74cc5c", "cloth", 0.06);
  const NAVY = mat("101434 1d2a5e 2b4590 3a6cc4 5aa0e8 a8dcff", "cloth", 0.06);
  const ROBE = mat("46081a 76101f a3162a d02432 ec3d3c ff7a5e", "cloth", 0.06);
  const DEER = mat("6a5a7c 9a8fa8 c9c1d4 e9e4ee fbf7f2 ffffff", "stone", 0.028);
  const SHOE = mat("100a14 1e1828 2f2a3c 4c4860 8a86a4", "gloss", 0);
  const TABI = mat("8a82a0 b4adc6 d8d3e2 fbf7f2 ffffff", "cloth", 0.04);

  function scene(f) {
    const t = f / 48;
    const hgt = 4 * t * (1 - t);
    const bx = 44 + Math.sin(t * Math.PI * 2) * 5;
    const by = 39 - hgt * 25;
    const kick = f >= 40 ? ease((f - 40) / 8) : f < 12 ? 1 - ease((f - 2) / 10) : 0;
    // 軸足
    part(() => {
      poly([[7, 30], [18, 30], [19, 45], [17, 55], [9, 55], [5, 45]], PANTS, (x, y) => 0.72 - (x - 8) * 0.035 + (Math.abs(x - 11 - (y - 30) * 0.04) < 0.6 || Math.abs(x - 15) < 0.5 ? -0.24 : 0));
    });
    part(() => { rect(10, 55, 6, 4, TABI); line(10, 55.4, 15.6, 55.4, "#e8aa28", 2); });
    part(() => { ell(15, 60, 7, 2.9, SHOE); line(12, 58.6, 16, 58.6, "#9a8fa8", 1); });
    // 蹴り足（裾をしぼった袴）
    const fx = 29 + kick * 7, fy = 57 - kick * 5;
    const kx = 23 + kick * 3, ky = 46 - kick * 2;
    part(() => {
      curve([[15, 34], [kx, ky]], 6, 7.5, NAVY);
      curve([[kx, ky], [fx - 4, fy - 3]], 7.5, 3, NAVY);
      curve(bez([16, 36], [kx - 2, ky - 1], [fx - 4, fy - 4], 10), 0.5, 0.3, mat("101434 1d2a5e 2b4590"));
      curve(bez([14, 40], [kx - 5, ky + 1], [fx - 6, fy - 1], 10), 0.4, 0.2, mat("101434 1d2a5e 2b4590"));
      for (const q of [[19, 39], [23.4, 46], [18, 45.4]]) {
        const cx = q[0] + kick * 2, cy = q[1] - kick;
        for (let k = 0; k < 6; k++) dot(cx + Math.cos(k * 1.047) * 1.6, cy + Math.sin(k * 1.047) * 1.6, "#ffd447", 1);
        dot(cx, cy, "#fff3a6", 1);
      }
    });
    part(() => { tube(fx - 3, fy - 2, fx, fy, 2.6, 2.4, TABI); });
    part(() => { curve([[fx - 5, fy - 1.6], [fx - 1.4, fy - 5]], 0.9, 0.9, GOLD); });
    part(() => {
      tube(fx, fy + 1, fx + 7, fy, 3, 2.6, SHOE);
      tube(fx + 7, fy, fx + 9, fy - 3, 2.2, 1.4, SHOE);
      line(fx + 1.6, fy - 1, fx + 4, fy - 1.3, "#d2d8e6", 1);
      line(fx + 3, fy - 1.6, fx + 3, fy + 3, "#d02432", 2);
    });
    // 装束の裾と帯
    part(() => {
      poly([[5, 17], [18, 17], [23, 35], [14, 33], [4, 36]], ROBE, (x, y) => 0.78 - (x - 5) * 0.028 + (Math.abs(x - 10 - (y - 17) * 0.05) < 0.6 || Math.abs(x - 14 - (y - 17) * 0.3) < 0.55 ? -0.22 : 0));
      for (const q of [[9, 22], [15, 26], [8, 29]]) {
        for (let k = 0; k < 5; k++) dot(q[0] + Math.cos(k * 1.257 - 1.57) * 1.5, q[1] + Math.sin(k * 1.257 - 1.57) * 1.5, "#ffd447", 1.2);
        dot(q[0], q[1], "#fff3a6", 1);
      }
      line(4.6, 34.8, 13.8, 32.2, "#ffd447", 1); line(14.4, 32.2, 22, 34, "#ffd447", 1);
    });
    part(() => {
      rect(6, 30, 15, 3.2, GOLD);
      for (let x = 7; x < 20; x += 2.4) dot(x, 31.6, "#9a600f", 1.2);
    });
    // 鹿革の鞠
    const spin = f * Math.PI / 12;
    const squash = f < 3 || f > 46 ? 1 : 0;
    part(() => {
      ell(bx, by - 3, 10, 7 - squash, DEER);
      ell(bx, by + 4, 10, 7 - squash, DEER);
      // くびれの革帯と縫い目
      const pts = [];
      for (let k = 0; k <= 16; k++) {
        const x = -9 + k * 18 / 16;
        pts.push([bx + x, by - 0.6 + Math.sqrt(Math.max(0, 1 - x * x / 100)) * 1.8]);
      }
      curve(pts, 1.2, 1.2, PALE);
      for (let k = 0; k < 14; k++) {
        const ph = ((k / 14 * Math.PI * 2 + spin) % (Math.PI * 2));
        if (Math.cos(ph) <= 0) continue;
        const x = Math.sin(ph) * 9;
        const y = by - 0.6 + Math.sqrt(Math.max(0, 1 - x * x / 100)) * 1.8;
        line(bx + x - 0.3, y - 1.4, bx + x + 0.3, y + 1.4, "#5a3820", 1);
      }
      for (let k = 0; k < 3; k++) {
        const u = Math.sin(spin + k * 2.1) * 7;
        if (Math.cos(spin + k * 2.1) > 0) {
          curve(bez([bx + u * 0.3, by - 9.4], [bx + u * 1.15, by - 6], [bx + u, by - 2], 8), 0.25, 0.25, mat("9a8fa8 c9c1d4"));
          curve(bez([bx + u, by + 2.4], [bx + u * 1.15, by + 7], [bx + u * 0.3, by + 10.2], 8), 0.25, 0.25, mat("9a8fa8 c9c1d4"));
        }
      }
    });
    ell(bx - 4, by - 6, 2.3, 1.4, mat("fbf7f2 ffffff"), -0.5);
    // 勢いの線
    if (f > 2 && f < 18) {
      for (const d of [-6, 0, 6]) line(bx + d, by + 14, bx + d, by + 16 + (d === 0 ? 3 : 0), "#d2d8e6", 2);
    }
    if (f >= 30 && f < 44) {
      for (const d of [-6, 0, 6]) line(bx + d, by - 14, bx + d, by - 11, "#d2d8e6", 2);
    }
    if (f < 6) sparkle(bx + 8, by + 13, 3 - f / 2, "#ffd447");
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    cur = base; bx0 = by0 = S; bx1 = by1 = -1;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    out.set(base);
    // 外周の輪郭
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1), i = y * S + x; x <= Math.min(S - 2, bx1 + 1); x++, i++) {
        if (base[i]) continue;
        const c = base[i - 1] || base[i + 1] || base[i - S] || base[i + S];
        if (c) out[i] = ink(c);
      }
    }
    for (const p of post) stamp(p[0], p[1], p[2], p[3], out);
    if (flip) for (let y = 0; y < S; y++) out.subarray(y * S, y * S + S).reverse();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kemari_hi;
},
function(){
const dragon_boat_hi = (() => {
  // 龍舟競漕　12fps・48コマ
  const G = 76, DX = 2, DY = 2;
  const S = 164, Z = S / G, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N);
  const zb = new Float32Array(N).fill(9);
  const pool = [], post = [], stills = {};
  let flip = false;
  let cur = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hexCache = {};
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  // 色の段階（暗→明）を32段に展開する
  function mat(stops, tex, amp) {
    const src = stops.split(" ").map((s) => hex("#" + s)), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = i / 31 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t));
    }
    return { r, t: tex || "", a: amp === undefined ? 0.1 : amp };
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0, s = 12345; i < 16384; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    HT[i] = (s >>> 16) / 65535 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 2, gy = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (i, j) => HT[((j & 31) * 131 + (i & 31) * 7) & 16383];
      const a = h(gx, gy) + (h(gx + 1, gy) - h(gx, gy)) * fx;
      const b = h(gx, gy + 1) + (h(gx + 1, gy + 1) - h(gx, gy + 1)) * fx;
      NT[y * 128 + x] = a + (b - a) * fy;
    }
  }
  const noise = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const grain = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];

  function shade(m, v, a, b, x, y) {
    const t = m.t, k = m.a;
    if (t) {
      if (t === "wood") v += Math.sin(b * 1.15 + noise(a * 0.3, b * 0.7) * 7) * k + noise(a * 0.5, b * 2) * k;
      else if (t === "metal") { v += noise(a * 0.15, b * 1.7) * k; if (v > 0.74) v += (v - 0.74) * 0.9; }
      else if (t === "gloss") { if (v > 0.72) v += (v - 0.72) * 1.3; }
      else if (t === "cloth") v += (((x ^ y) & 1) ? k * 0.6 : -k * 0.6) + noise(x, y * 2) * k;
      else if (t === "stone") { v += noise(x, y) * k * 2; const g = grain(x, y); if (g > 0.42) v += k * 1.6; else if (g < -0.43) v -= k * 1.8; }
      else if (t === "fur") v += noise(a * 0.7 + b * 0.2, b * 2.6) * k * 2.2;
      else if (t === "straw") v += Math.sin(b * 2.1 + noise(a * 0.4, b) * 2) * k;
      else if (t === "felt") v += grain(x, y) * k + noise(x * 2, y * 2) * k;
    }
    const i = (v * 31 + BAYER[((y & 3) << 2) | (x & 3)] + 0.5) | 0;
    return m.r[i < 0 ? 0 : i > 31 ? 31 : i];
  }
  const lite = (nx, ny, nz) => 0.2 + 0.74 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);

  const X = (x) => (x + DX + 0.5) * Z, Y = (y) => (y + DY + 0.5) * Z;
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function clipBox(x0, y0, x1, y1) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    grow(a, b, c, d);
    return [a, b, c, d];
  }

  // 立体の楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0;
    const px = X(cx), py = Y(cy), RX = Math.max(0.6, rx * Z), RY = Math.max(0.6, ry * Z), R = Math.max(RX, RY);
    const [x0, y0, x1, y1] = clipBox(px - R, py - R, px + R, py + R);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - px, dy = y + 0.5 - py;
        const u = (dx * ca + dy * sa) / RX, v = (dy * ca - dx * sa) / RY, d = u * u + v * v;
        if (d > 1) continue;
        cur[y * S + x] = shade(m, lite(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), u * RX, v * RY, x, y);
      }
    }
  }

  // 折れ線に沿った丸棒（太さは r0→r1）
  function curve(pts, r0, r1, m) {
    const n = pts.length - 1;
    let total = 0;
    const lens = [];
    for (let i = 0; i < n; i++) {
      lens.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) * Z);
      total += lens[i];
    }
    let done = 0, ux0 = S, uy0 = S, ux1 = 0, uy1 = 0;
    for (let i = 0; i < n; i++) {
      const ax = X(pts[i][0]), ay = Y(pts[i][1]), ex = X(pts[i + 1][0]) - ax, ey = Y(pts[i + 1][1]) - ay;
      const L2 = ex * ex + ey * ey || 1, len = lens[i];
      const ra = (r0 + (r1 - r0) * done / (total || 1)) * Z, rb = (r0 + (r1 - r0) * (done + len) / (total || 1)) * Z;
      const R = Math.max(ra, rb, 0.7);
      const [x0, y0, x1, y1] = clipBox(Math.min(ax, ax + ex) - R, Math.min(ay, ay + ey) - R, Math.max(ax, ax + ex) + R, Math.max(ay, ay + ey) + R);
      ux0 = Math.min(ux0, x0); uy0 = Math.min(uy0, y0); ux1 = Math.max(ux1, x1); uy1 = Math.max(uy1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x + 0.5 - ax, dy = y + 0.5 - ay;
          let t = (dx * ex + dy * ey) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = dx - ex * t, qy = dy - ey * t, r = Math.max(0.7, ra + (rb - ra) * t), d = (qx * qx + qy * qy) / (r * r);
          const k = y * S + x;
          if (d > 1 || d >= zb[k]) continue;
          zb[k] = d;
          const across = (dy * ex - dx * ey) / Math.sqrt(L2);
          cur[k] = shade(m, lite(qx / r, qy / r, Math.sqrt(1 - d)), done + len * t, across, x, y);
        }
      }
      done += len;
    }
    for (let y = uy0; y <= uy1; y++) zb.fill(9, y * S + ux0, y * S + ux1 + 1);
  }
  const tube = (x0, y0, x1, y1, r0, r1, m) => curve([[x0, y0], [x1, y1]], r0, r1, m);
  function bez(a, b, c, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }

  // 多角形。sh(x,y) で明るさ(0〜1)を指定。省略時は左上が明るい面
  function poly(p, m, sh) {
    const P = p.map((q) => [X(q[0]), Y(q[1])]);
    let mx = 1e9, my = 1e9, Mx = -1e9, My = -1e9;
    for (const q of P) { mx = Math.min(mx, q[0]); my = Math.min(my, q[1]); Mx = Math.max(Mx, q[0]); My = Math.max(My, q[1]); }
    const [, y0, , y1] = clipBox(mx, my, Mx, My);
    const w = Mx - mx || 1, h = My - my || 1, xs = [];
    for (let y = y0; y <= y1; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push(a[0] + (b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xe = Math.min(S - 2, Math.ceil(xs[i + 1] - 0.5) - 1);
        for (let x = Math.max(1, Math.ceil(xs[i] - 0.5)); x <= xe; x++) {
          const v = sh ? sh((x + 0.5) / Z - DX - 0.5, yc / Z - DY - 0.5) : 0.66 - 0.3 * ((x - mx) / w - 0.5) - 0.34 * ((y - my) / h - 0.5);
          cur[y * S + x] = shade(m, v, x - mx, y - my, x, y);
        }
      }
    }
  }
  function rect(x, y, w, h, m, sh) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], m, sh);
  }

  // 平塗りの線（w は画素の太さ）
  function line(x0, y0, x1, y1, color, w) {
    const c = hex(color), r = (w || 2) / 2;
    const ax = X(x0), ay = Y(y0), ex = X(x1) - ax, ey = Y(y1) - ay, n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let k = 0; k <= n; k++) stamp(ax + ex * k / n, ay + ey * k / n, r, c, cur);
    grow(Math.max(1, Math.floor(Math.min(ax, ax + ex) - r)), Math.max(1, Math.floor(Math.min(ay, ay + ey) - r)),
      Math.min(S - 2, Math.ceil(Math.max(ax, ax + ex) + r)), Math.min(S - 2, Math.ceil(Math.max(ay, ay + ey) + r)));
  }
  function stamp(px, py, r, c, buf) {
    const x0 = Math.round(px - r), y0 = Math.round(py - r), n = Math.max(1, Math.round(r * 2));
    for (let y = y0; y < y0 + n; y++) {
      for (let x = x0; x < x0 + n; x++) {
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, color, r) {
    const px = X(x), py = Y(y), R = r || 1;
    stamp(px, py, R, hex(color), cur);
    clipBox(px - R - 1, py - R - 1, px + R + 1, py + R + 1);
  }

  const rimLight = (c) => {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return pack(r + (((255 - r) * 60) >> 8), g + (((248 - g) * 60) >> 8), b + (((220 - b) * 50) >> 8));
  };
  const rimDark = (c) => pack(((c & 255) * 184) >> 8, (((c >> 8) & 255) * 176) >> 8, (((c >> 16) & 255) * 196) >> 8);
  const ink = (c) => pack(24 + (((c & 255) * 52) >> 8), 12 + ((((c >> 8) & 255) * 44) >> 8), 30 + ((((c >> 16) & 255) * 52) >> 8));

  // 部品を重ねる。下の絵との境目に輪郭を入れ、縁に光と影を足す
  function merge(src, x0, y0, x1, y1, dst) {
    x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(S - 2, x1 + 1); y1 = Math.min(S - 2, y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
        const c = src[i];
        if (c) {
          dst[i] = !src[i - S] ? rimLight(c) : !src[i + S] || !src[i + 1] ? rimDark(c) : c;
        } else if (dst[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[i] = ink(n);
        }
      }
    }
  }
  function layer(fn) {
    const t = pool.pop() || new Uint32Array(N);
    const save = [cur, bx0, by0, bx1, by1];
    cur = t; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const res = { t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    [cur, bx0, by0, bx1, by1] = save;
    return res;
  }
  function place(L) {
    if (L.x1 < 0) return;
    merge(L.t, L.x0, L.y0, L.x1, L.y1, cur);
    grow(L.x0, L.y0, L.x1, L.y1);
  }
  function part(fn) {
    const L = layer(fn);
    place(L);
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    pool.push(L.t);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    place(stills[key] || (stills[key] = layer(fn)));
  }

  // 輪郭を付けない光の粒
  function glint(x, y, color, r) {
    post.push([X(x), Y(y), r || 1, hex(color)]);
  }
  function sparkle(x, y, r, color) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), n = Math.round(r * Z), c = hex(color), w = hex("#ffffff");
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) * 2 < n ? w : c, th = Math.abs(k) * 3 < n ? 2 : 1;
      post.push([px + k + 0.5, py + 0.5, th / 2, col], [px + 0.5, py + k + 0.5, th / 2, col]);
    }
    for (const [i, j] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) if (n > 3) post.push([px + i + 0.5, py + j + 0.5, 0.5, c]);
  }
  function rot(x, y, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    return [cx + (x - cx) * ca - (y - cy) * sa, cy + (x - cx) * sa + (y - cy) * ca];
  }
  function ease(t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  }

  // よく使う材質
  const GOLD = mat("5a3108 9a600f cf8f18 f2bc2c ffdc58 fff3a6 fffdea", "metal", 0.07);
  const BRASS = mat("4a2a10 7a4a12 b87a18 e0a32c ffd05a fff0b0 fffbe6", "metal", 0.08);
  const SILVER = mat("39344c 66627c 9a97b0 c4c4d8 e4e8f2 ffffff", "metal", 0.07);
  const IRON = mat("1c1826 2f2a3c 4c4860 6e6b86 9a9ab4 d2d8e6", "metal", 0.08);
  const BLACK = mat("120c16 221a2a 342c40 4c4458 6e667c", "gloss", 0);
  const RED = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ffb098", "gloss", 0);
  const CRIMSON = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ff9a80", "cloth", 0.05);
  const BLUE = mat("151b44 1d2a5e 2b4590 3a6cc4 5aa0e8 a8dcff", "cloth", 0.05);
  const GREEN = mat("0e2c22 17452e 227242 3aa34e 74cc5c c0ee8c", "cloth", 0.05);
  const SKIN = mat("6e3830 9a5444 c87c5c e8a47c ffc49a ffdcb8 fff0dc");
  const WHITE = mat("8a82a0 b4adc6 d8d3e2 efebf2 fbf7f2 ffffff");
  const WOOD = mat("2e1412 4a241c 733828 a0542c c97c3c e8ae66", "wood", 0.07);
  const PALE = mat("5a3820 8a5c30 b8864a d8ac68 efcf90 fbeabc", "wood", 0.07);

  const DSCALE = mat("0e2c22 17452e 227242 3aa34e 74cc5c c0ee8c", "gloss", 0);
  const HULL = mat("46081a 76101f a3162a d02432 ec3d3c ff7a5e", "wood", 0.04);
  const SHIRTA = mat("46081a a3162a d02432 ec3d3c ff7a5e", "cloth", 0.05);
  const SHIRTB = mat("151b44 2b4590 3a6cc4 5aa0e8 a8dcff", "cloth", 0.05);
  const WATER = mat("101c4e 1d2a5e 2b4590 3a6cc4 5aa0e8 a8dcff", "gloss", 0);
  const DRUM = mat("2e1412 4a241c 733828 a0542c c97c3c e8ae66", "wood", 0.07);

  function scene(f) {
    const t = (f % 12) / 12, a = t * Math.PI * 2;
    const bob = Math.sin(a - 1);
    const y = 49 + bob;
    const lean = Math.cos(a) * 2;
    const beat = f % 12 < 3;
    // 尾
    part(() => {
      curve(bez([13, y + 4], [3, y], [5, y - 16], 14), 3.6, 1.8, DSCALE);
      poly([[5, y - 14], [3, y - 24], [7, y - 19], [11, y - 23], [9, y - 14]], CRIMSON);
      for (const q of [[9, 1], [6.8, -2.4], [5.4, -6], [5, -10]]) curve(bez([q[0] - 2.4, y + q[1]], [q[0], y + q[1] + 2], [q[0] + 2.2, y + q[1] - 0.4], 5), 0.3, 0.3, mat("17452e 227242"));
      line(5, y - 15, 3.6, y - 22, "#ff7a5e", 1); line(7, y - 15, 10, y - 21, "#ff7a5e", 1);
    });
    // 漕ぎ手
    for (let i = 0; i < 4; i++) {
      const x = 25 + i * 8;
      part(() => {
        tube(x, y - 2, x + lean, y - 10, 3.5, 3.5, i % 2 ? SHIRTA : SHIRTB);
        part(() => {
          ell(x + lean, y - 16, 3.7, 3.7, SKIN);
          poly([[x + lean - 4, y - 16.6], [x + lean - 3, y - 20], [x + lean - 1, y - 21], [x + lean + 2, y - 21], [x + lean + 3.6, y - 19.4], [x + lean + 4, y - 16.8]], WHITE);
          line(x + lean - 4, y - 17.6, x + lean + 4, y - 17.6, "#d02432", 2);
          ell(x + lean + 2, y - 14.8, 0.6, 0.9, BLACK);
          line(x + lean + 1.6, y - 13, x + lean + 3.2, y - 13.2, "#9a5444", 1);
        });
      });
    }
    // 太鼓と打ち手
    part(() => {
      tube(14, y - 3, 14, y - 11, 3.5, 3.5, GOLD);
      ell(14, y - 17, 3.7, 3.7, SKIN);
      rect(10.2, y - 20.6, 8, 2.2, CRIMSON);
      line(10.4, y - 19, 7.6, y - 17, "#d02432", 2);
      ell(16.2, y - 16, 0.6, 0.9, BLACK);
    });
    part(() => {
      ell(20, y - 6, 4.6, 5.1, DRUM);
      for (const d of [-9.8, -1.4]) {
        rect(16, y + d - 0.8, 9, 2, WHITE);
        for (let x = 16.6; x < 25; x += 2) dot(x, y + d + 0.6, "#e8aa28", 1.2);
      }
    });
    part(() => {
      const ey = beat ? y - 12 : y - 19;
      tube(15, y - 9, 20, ey, 1.6, 1.4, SKIN);
      tube(20, ey, 23, ey - (beat ? -1 : 3), 0.8, 0.8, PALE);
      ell(23, ey - (beat ? -1 : 3), 1.1, 1.1, CRIMSON);
    });
    if (beat) sparkle(23, y - 13, 2.2, "#ffd447");
    // 舟体
    part(() => {
      poly([[8, y - 2], [58, y - 3], [63, y], [56, y + 9], [15, y + 9]], HULL, (px, py) => 0.72 - (py - y) * 0.05);
      poly([[8, y - 2], [58, y - 3], [63, y], [8.6, y + 0.4]], GOLD, (px, py) => 0.76 - (py - y + 2) * 0.1);
      // 龍の鱗模様
      for (let row = 0; row < 2; row++) {
        for (let px = 13 + row * 2; px < 57 - row * 2; px += 4) {
          curve(bez([px, y + 1.6 + row * 2.4], [px + 2, y + 5 + row * 2.4], [px + 4, y + 1.6 + row * 2.4], 6), 0.32, 0.32, GOLD);
        }
      }
      poly([[13, y + 6.6], [57.4, y + 6.6], [56, y + 9], [15, y + 9]], DSCALE, (px, py) => 0.64 - (py - y - 6) * 0.12);
    });
    // 龍の頭
    part(() => {
      tube(57, y - 1, 58, y - 13, 4.3, 3.6, DSCALE);
      for (let k = 0; k < 5; k++) curve(bez([55.6, y - 2 - k * 2.4], [58, y - k * 2.4], [61.2, y - 3 - k * 2.4], 5), 0.3, 0.3, mat("ffd447 fff3a6"));
      tube(56, y - 18, 54.6, y - 25, 1.4, 0.6, BRASS);
      tube(54.8, y - 22.6, 52.6, y - 24, 0.8, 0.4, BRASS);
      tube(60, y - 18, 61, y - 26, 1.4, 0.6, BRASS);
      tube(60.6, y - 23, 63, y - 24.8, 0.8, 0.4, BRASS);
      for (let k = 0; k < 4; k++) curve(bez([55, y - 16 + k * 2], [51, y - 17 + k * 3], [50.6 - Math.sin(a + k) * 1, y - 13 + k * 3], 8), 1.1, 0.2, CRIMSON);
    });
    part(() => {
      ell(59, y - 15, 6.6, 5.6, DSCALE);
      poly([[59, y - 11], [67, y - 11], [65, y - 7], [59, y - 8]], DSCALE, () => 0.45);
      rect(60, y - 11.4, 8, 1.6, RED);
      tube(60, y - 14, 66, y - 14, 3.3, 2.6, DSCALE);
      for (const x of [61.4, 63.4, 65.4]) poly([[x - 0.8, y - 11.4], [x + 0.9, y - 11.4], [x, y - 9.6]], WHITE);
      ell(59, y - 17, 2.5, 2.3, WHITE); ell(59.6, y - 16.8, 1.2, 1.5, BLACK); dot(59, y - 17.6, "#ffffff", 0.8);
      curve(bez([56.4, y - 19], [59, y - 21], [62, y - 18.6], 6), 0.8, 0.5, GOLD);
      ell(66.6, y - 15.8, 0.7, 0.7, BLACK);
    });
    curve(bez([65, y - 13], [69, y - 15], [68, y - 19 + Math.sin(a)], 8), 0.55, 0.3, GOLD);
    // 櫂
    const reach = Math.cos(a) * 5, lift = Math.max(0, -Math.sin(a)) * 6;
    for (let i = 0; i < 4; i++) {
      const x = 25 + i * 8;
      part(() => {
        const ex = x + reach + 1, ey = y + 11 - lift;
        tube(x + lean + 1, y - 9, ex, ey - 2, 0.9, 0.9, PALE);
        tube(ex, ey - 3, ex - reach * 0.2, ey + 1, 1.7, 2.3, PALE);
        line(ex - reach * 0.03, ey - 2, ex - reach * 0.16, ey + 1.4, "#d02432", 2);
        ell(x + lean + 1 + (ex - x) * 0.25, y - 6, 1.7, 1.7, SKIN);
      });
    }
    // 水面としぶき
    part(() => {
      const [x0, y0, x1, y1] = clipBox(X(4.5), Y(57), X(66), Y(65));
      for (let py = y0; py <= y1; py++) {
        const ly = py / Z - DY;
        for (let px = x0; px <= x1; px++) {
          const lx = px / Z - DX;
          const top = 59 + Math.sin((lx + f * 2) * Math.PI / 12) * 1.2;
          if (ly < top || ly > 65.4 || lx < 5 + Math.max(0, ly - 61) * 2 || lx > 66 - Math.max(0, ly - 61) * 2) continue;
          const d = ly - top;
          let v = 0.72 - d * 0.08 + Math.sin((lx * 1.1 + f * Math.PI / 6 * 2.2) + ly * 2) * 0.09;
          if (d < 0.6) v = 1;
          cur[py * S + px] = shade(WATER, v, 0, 0, px, py);
        }
      }
    });
    if (lift < 2) {
      for (let i = 0; i < 4; i++) {
        const x = 25 + i * 8 + reach;
        const s = (f % 4) + 1;
        glint(x - s, 58 - s, "#ffffff", 1.5); glint(x + s + 1, 58 - s, "#a8dcff", 1.5); glint(x - 1, 57 - s, "#a8dcff", 1);
        glint(x + 2, 58 - s * 2 + 1, "#ffffff", 1); glint(x - s * 1.5, 59 - s * 0.5, "#e4f6ff", 1);
      }
    }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    cur = base; bx0 = by0 = S; bx1 = by1 = -1;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    out.set(base);
    // 外周の輪郭
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1), i = y * S + x; x <= Math.min(S - 2, bx1 + 1); x++, i++) {
        if (base[i]) continue;
        const c = base[i - 1] || base[i + 1] || base[i - S] || base[i + S];
        if (c) out[i] = ink(c);
      }
    }
    for (const p of post) stamp(p[0], p[1], p[2], p[3], out);
    if (flip) for (let y = 0; y < S; y++) out.subarray(y * S, y * S + S).reverse();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dragon_boat_hi;
},
function(){
const high_jump_hi = (() => {
  // 走り高跳びの背面跳び　12fps・48コマ
  const G = 75, DX = 3, DY = 0;
  const S = 164, Z = S / G, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N);
  const zb = new Float32Array(N).fill(9);
  const pool = [], post = [], stills = {};
  let flip = false;
  let cur = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hexCache = {};
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  // 色の段階（暗→明）を32段に展開する
  function mat(stops, tex, amp) {
    const src = stops.split(" ").map((s) => hex("#" + s)), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = i / 31 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t));
    }
    return { r, t: tex || "", a: amp === undefined ? 0.1 : amp };
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0, s = 12345; i < 16384; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    HT[i] = (s >>> 16) / 65535 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 2, gy = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (i, j) => HT[((j & 31) * 131 + (i & 31) * 7) & 16383];
      const a = h(gx, gy) + (h(gx + 1, gy) - h(gx, gy)) * fx;
      const b = h(gx, gy + 1) + (h(gx + 1, gy + 1) - h(gx, gy + 1)) * fx;
      NT[y * 128 + x] = a + (b - a) * fy;
    }
  }
  const noise = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const grain = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];

  function shade(m, v, a, b, x, y) {
    const t = m.t, k = m.a;
    if (t) {
      if (t === "wood") v += Math.sin(b * 1.15 + noise(a * 0.3, b * 0.7) * 7) * k + noise(a * 0.5, b * 2) * k;
      else if (t === "metal") { v += noise(a * 0.15, b * 1.7) * k; if (v > 0.74) v += (v - 0.74) * 0.9; }
      else if (t === "gloss") { if (v > 0.72) v += (v - 0.72) * 1.3; }
      else if (t === "cloth") v += (((x ^ y) & 1) ? k * 0.6 : -k * 0.6) + noise(x, y * 2) * k;
      else if (t === "stone") { v += noise(x, y) * k * 2; const g = grain(x, y); if (g > 0.42) v += k * 1.6; else if (g < -0.43) v -= k * 1.8; }
      else if (t === "fur") v += noise(a * 0.7 + b * 0.2, b * 2.6) * k * 2.2;
      else if (t === "straw") v += Math.sin(b * 2.1 + noise(a * 0.4, b) * 2) * k;
      else if (t === "felt") v += grain(x, y) * k + noise(x * 2, y * 2) * k;
    }
    const i = (v * 31 + BAYER[((y & 3) << 2) | (x & 3)] + 0.5) | 0;
    return m.r[i < 0 ? 0 : i > 31 ? 31 : i];
  }
  const lite = (nx, ny, nz) => 0.2 + 0.74 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);

  const X = (x) => (x + DX + 0.5) * Z, Y = (y) => (y + DY + 0.5) * Z;
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function clipBox(x0, y0, x1, y1) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    grow(a, b, c, d);
    return [a, b, c, d];
  }

  // 立体の楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0;
    const px = X(cx), py = Y(cy), RX = Math.max(0.6, rx * Z), RY = Math.max(0.6, ry * Z), R = Math.max(RX, RY);
    const [x0, y0, x1, y1] = clipBox(px - R, py - R, px + R, py + R);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - px, dy = y + 0.5 - py;
        const u = (dx * ca + dy * sa) / RX, v = (dy * ca - dx * sa) / RY, d = u * u + v * v;
        if (d > 1) continue;
        cur[y * S + x] = shade(m, lite(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), u * RX, v * RY, x, y);
      }
    }
  }

  // 折れ線に沿った丸棒（太さは r0→r1）
  function curve(pts, r0, r1, m) {
    const n = pts.length - 1;
    let total = 0;
    const lens = [];
    for (let i = 0; i < n; i++) {
      lens.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) * Z);
      total += lens[i];
    }
    let done = 0, ux0 = S, uy0 = S, ux1 = 0, uy1 = 0;
    for (let i = 0; i < n; i++) {
      const ax = X(pts[i][0]), ay = Y(pts[i][1]), ex = X(pts[i + 1][0]) - ax, ey = Y(pts[i + 1][1]) - ay;
      const L2 = ex * ex + ey * ey || 1, len = lens[i];
      const ra = (r0 + (r1 - r0) * done / (total || 1)) * Z, rb = (r0 + (r1 - r0) * (done + len) / (total || 1)) * Z;
      const R = Math.max(ra, rb, 0.7);
      const [x0, y0, x1, y1] = clipBox(Math.min(ax, ax + ex) - R, Math.min(ay, ay + ey) - R, Math.max(ax, ax + ex) + R, Math.max(ay, ay + ey) + R);
      ux0 = Math.min(ux0, x0); uy0 = Math.min(uy0, y0); ux1 = Math.max(ux1, x1); uy1 = Math.max(uy1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x + 0.5 - ax, dy = y + 0.5 - ay;
          let t = (dx * ex + dy * ey) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = dx - ex * t, qy = dy - ey * t, r = Math.max(0.7, ra + (rb - ra) * t), d = (qx * qx + qy * qy) / (r * r);
          const k = y * S + x;
          if (d > 1 || d >= zb[k]) continue;
          zb[k] = d;
          const across = (dy * ex - dx * ey) / Math.sqrt(L2);
          cur[k] = shade(m, lite(qx / r, qy / r, Math.sqrt(1 - d)), done + len * t, across, x, y);
        }
      }
      done += len;
    }
    for (let y = uy0; y <= uy1; y++) zb.fill(9, y * S + ux0, y * S + ux1 + 1);
  }
  const tube = (x0, y0, x1, y1, r0, r1, m) => curve([[x0, y0], [x1, y1]], r0, r1, m);
  function bez(a, b, c, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }

  // 多角形。sh(x,y) で明るさ(0〜1)を指定。省略時は左上が明るい面
  function poly(p, m, sh) {
    const P = p.map((q) => [X(q[0]), Y(q[1])]);
    let mx = 1e9, my = 1e9, Mx = -1e9, My = -1e9;
    for (const q of P) { mx = Math.min(mx, q[0]); my = Math.min(my, q[1]); Mx = Math.max(Mx, q[0]); My = Math.max(My, q[1]); }
    const [, y0, , y1] = clipBox(mx, my, Mx, My);
    const w = Mx - mx || 1, h = My - my || 1, xs = [];
    for (let y = y0; y <= y1; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push(a[0] + (b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xe = Math.min(S - 2, Math.ceil(xs[i + 1] - 0.5) - 1);
        for (let x = Math.max(1, Math.ceil(xs[i] - 0.5)); x <= xe; x++) {
          const v = sh ? sh((x + 0.5) / Z - DX - 0.5, yc / Z - DY - 0.5) : 0.66 - 0.3 * ((x - mx) / w - 0.5) - 0.34 * ((y - my) / h - 0.5);
          cur[y * S + x] = shade(m, v, x - mx, y - my, x, y);
        }
      }
    }
  }
  function rect(x, y, w, h, m, sh) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], m, sh);
  }

  // 平塗りの線（w は画素の太さ）
  function line(x0, y0, x1, y1, color, w) {
    const c = hex(color), r = (w || 2) / 2;
    const ax = X(x0), ay = Y(y0), ex = X(x1) - ax, ey = Y(y1) - ay, n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let k = 0; k <= n; k++) stamp(ax + ex * k / n, ay + ey * k / n, r, c, cur);
    grow(Math.max(1, Math.floor(Math.min(ax, ax + ex) - r)), Math.max(1, Math.floor(Math.min(ay, ay + ey) - r)),
      Math.min(S - 2, Math.ceil(Math.max(ax, ax + ex) + r)), Math.min(S - 2, Math.ceil(Math.max(ay, ay + ey) + r)));
  }
  function stamp(px, py, r, c, buf) {
    const x0 = Math.round(px - r), y0 = Math.round(py - r), n = Math.max(1, Math.round(r * 2));
    for (let y = y0; y < y0 + n; y++) {
      for (let x = x0; x < x0 + n; x++) {
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, color, r) {
    const px = X(x), py = Y(y), R = r || 1;
    stamp(px, py, R, hex(color), cur);
    clipBox(px - R - 1, py - R - 1, px + R + 1, py + R + 1);
  }

  const rimLight = (c) => {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return pack(r + (((255 - r) * 60) >> 8), g + (((248 - g) * 60) >> 8), b + (((220 - b) * 50) >> 8));
  };
  const rimDark = (c) => pack(((c & 255) * 184) >> 8, (((c >> 8) & 255) * 176) >> 8, (((c >> 16) & 255) * 196) >> 8);
  const ink = (c) => pack(24 + (((c & 255) * 52) >> 8), 12 + ((((c >> 8) & 255) * 44) >> 8), 30 + ((((c >> 16) & 255) * 52) >> 8));

  // 部品を重ねる。下の絵との境目に輪郭を入れ、縁に光と影を足す
  function merge(src, x0, y0, x1, y1, dst) {
    x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(S - 2, x1 + 1); y1 = Math.min(S - 2, y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
        const c = src[i];
        if (c) {
          dst[i] = !src[i - S] ? rimLight(c) : !src[i + S] || !src[i + 1] ? rimDark(c) : c;
        } else if (dst[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[i] = ink(n);
        }
      }
    }
  }
  function layer(fn) {
    const t = pool.pop() || new Uint32Array(N);
    const save = [cur, bx0, by0, bx1, by1];
    cur = t; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const res = { t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    [cur, bx0, by0, bx1, by1] = save;
    return res;
  }
  function place(L) {
    if (L.x1 < 0) return;
    merge(L.t, L.x0, L.y0, L.x1, L.y1, cur);
    grow(L.x0, L.y0, L.x1, L.y1);
  }
  function part(fn) {
    const L = layer(fn);
    place(L);
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    pool.push(L.t);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    place(stills[key] || (stills[key] = layer(fn)));
  }

  // 輪郭を付けない光の粒
  function glint(x, y, color, r) {
    post.push([X(x), Y(y), r || 1, hex(color)]);
  }
  function sparkle(x, y, r, color) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), n = Math.round(r * Z), c = hex(color), w = hex("#ffffff");
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) * 2 < n ? w : c, th = Math.abs(k) * 3 < n ? 2 : 1;
      post.push([px + k + 0.5, py + 0.5, th / 2, col], [px + 0.5, py + k + 0.5, th / 2, col]);
    }
    for (const [i, j] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) if (n > 3) post.push([px + i + 0.5, py + j + 0.5, 0.5, c]);
  }
  function rot(x, y, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    return [cx + (x - cx) * ca - (y - cy) * sa, cy + (x - cx) * sa + (y - cy) * ca];
  }
  function ease(t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  }

  // よく使う材質
  const GOLD = mat("5a3108 9a600f cf8f18 f2bc2c ffdc58 fff3a6 fffdea", "metal", 0.07);
  const BRASS = mat("4a2a10 7a4a12 b87a18 e0a32c ffd05a fff0b0 fffbe6", "metal", 0.08);
  const SILVER = mat("39344c 66627c 9a97b0 c4c4d8 e4e8f2 ffffff", "metal", 0.07);
  const IRON = mat("1c1826 2f2a3c 4c4860 6e6b86 9a9ab4 d2d8e6", "metal", 0.08);
  const BLACK = mat("120c16 221a2a 342c40 4c4458 6e667c", "gloss", 0);
  const RED = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ffb098", "gloss", 0);
  const CRIMSON = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ff9a80", "cloth", 0.05);
  const BLUE = mat("151b44 1d2a5e 2b4590 3a6cc4 5aa0e8 a8dcff", "cloth", 0.05);
  const GREEN = mat("0e2c22 17452e 227242 3aa34e 74cc5c c0ee8c", "cloth", 0.05);
  const SKIN = mat("6e3830 9a5444 c87c5c e8a47c ffc49a ffdcb8 fff0dc");
  const WHITE = mat("8a82a0 b4adc6 d8d3e2 efebf2 fbf7f2 ffffff");
  const WOOD = mat("2e1412 4a241c 733828 a0542c c97c3c e8ae66", "wood", 0.07);
  const PALE = mat("5a3820 8a5c30 b8864a d8ac68 efcf90 fbeabc", "wood", 0.07);

  const MAT = mat("101c4e 1d2a5e 2b4590 3a6cc4 5aa0e8 a8dcff", "cloth", 0.04);
  const POLE = mat("39344c 66627c a3a5bc d2d8e6 ffffff", "metal", 0.05);
  const UNI = mat("5a3108 9a600f cf8f18 f2bc2c ffdc58 fff3a6", "cloth", 0.05);
  const SHORTS = mat("151b44 1d2a5e 2b4590 3a6cc4 5aa0e8", "cloth", 0.05);
  const SPIKE = mat("46081a a3162a d02432 ec3d3c ff9a80", "gloss", 0);
  const HAIR = mat("1e0c0c 36181a 5a2c1c 8a4a2c b86a34", "fur", 0.1);

  function scene(f) {
    const p = (f + 20) % 48;
    let cx, cy, ang, sink = 0, show = true;
    if (p < 12) {
      const t = p / 12;
      cx = 15 + t * 5; cy = 41 - t * 10; ang = -0.9 + t * 0.5;
    } else if (p < 30) {
      const t = (p - 12) / 18;
      cx = 20 + t * 22; cy = 31 - Math.sin(t * Math.PI) * 14 + t * 4; ang = -0.4 + t * 0.9;
    } else if (p < 36) {
      const t = (p - 30) / 6;
      cx = 42 + t * 2; cy = 35 + t * t * 12; ang = 0.5 - t * 0.3;
    } else {
      cx = 44; cy = 47; ang = 0.2;
      if (p >= 44) show = false;
    }
    if (p >= 35 && p < 44) sink = [3, 5, 4, 3, 2, 2, 1, 1, 1][p - 35];
    const wob = p >= 24 && p < 40 ? Math.sin(p * 1.9) * (40 - p) / 9 : 0;
    // 青いマット
    part(() => {
      const top = [];
      for (let x = 8; x <= 62; x += 3) top.push([x, 45 + sink * Math.max(0, 1 - Math.abs(x - 43) / 17)]);
      poly([...top, [62.4, 45], [62.4, 62.4], [8, 62.4]], MAT, (x, y) => {
        const s = 45 + sink * Math.max(0, 1 - Math.abs(x - 43) / 17);
        if (y < s + 5) return 0.8 - (y - s) * 0.02 - (x - 8) * 0.002 - (sink && Math.abs(x - 43) < 10 ? (10 - Math.abs(x - 43)) * sink * 0.004 : 0);
        if (y < s + 6) return 0.16;
        let v = 0.54 - (x - 8) * 0.004 - (y - s - 6) * 0.008;
        const seam = (x + 1) % 14;
        if (seam < 0.8) v -= 0.24; else if (seam < 1.6) v += 0.12;
        return v;
      });
      rect(14, 55.6, 16, 2, WHITE); rect(14, 57.8, 16, 1.2, WHITE, () => 0.45);
    });
    // 支柱
    for (const x of [7, 61]) {
      still("pole" + x, () => {
        part(() => {
          tube(x, 24, x, 62, 1.5, 1.5, POLE);
          for (let y = 27; y < 58; y += 3) line(x - 1, y, x, y, "#4c4860", 1);
          rect(x - 3, 61.6, 7, 3.4, IRON);
          part(() => { rect(x - 1.8, 32.6, 4.6, 3.4, CRIMSON); });
          ell(x, 24, 2, 1.4, GOLD);
        });
      });
    }
    // 横棒
    part(() => {
      for (let k = 0; k < 8; k++) {
        const pts = [];
        for (let j = 0; j <= 3; j++) {
          const x = 8 + Math.min(52, (k + j / 3) * 7);
          pts.push([x, 34.6 + wob * Math.sin((x - 8) / 52 * Math.PI) * 1.4]);
        }
        curve(pts, 1.1, 1.1, k % 2 ? WHITE : RED);
      }
    });
    // 選手
    if (show) {
      const P = (u, v) => rot(cx + u, cy + v, cx, cy, ang);
      const limb = (a, b, r0, r1, m) => { const s = P(a[0], a[1]), e = P(b[0], b[1]); curve([s, e], r0, r1, m); };
      const joint = (a, r, m) => { const s = P(a[0], a[1]); ell(s[0], s[1], r, r, m); };
      const kick = p >= 24 && p < 36 ? Math.min(6, p - 24) : 0;
      part(() => {
        limb([-3, -1], [-11, 1 - kick], 3, 2.4, SKIN);
        limb([-11, 1 - kick], [-13, 11 - kick * 2], 2.2, 1.6, SKIN);
        limb([-13, 11 - kick * 2], [-17, 12 - kick * 2], 1.8, 1.8, SPIKE);
      });
      part(() => {
        limb([-1, 0], [-9, 4 - kick], 3.2, 2.6, SKIN);
        limb([-9, 4 - kick], [-9, 14 - kick * 2], 2.4, 1.7, SKIN);
        limb([-9, 12.4 - kick * 2], [-9, 14 - kick * 2], 2, 2, WHITE);
        limb([-9, 14 - kick * 2], [-13, 16 - kick * 2], 2.1, 2, SPIKE);
      });
      part(() => {
        limb([1, -2], [10, 2], 4.2, 4.7, UNI);
        limb([-3, -0.6], [1.6, -2], 4.3, 4.3, SHORTS);
        const a = P(1.6, -6), b = P(1.6, 2);
        line(a[0], a[1], b[0], b[1], "#fbf7f2", 2);
        const n = P(6.4, -0.6);
        ell(n[0], n[1], 2.2, 2.6, WHITE, ang);
        const n0 = P(6.4, -1.8), n1 = P(6.4, 0.8);
        line(n0[0], n0[1], n1[0], n1[1], "#251728", 1);
      });
      const h = P(17, 7);
      part(() => { ell(h[0], h[1], 4.7, 4.7, SKIN); });
      const k = P(18, 8);
      part(() => {
        ell(k[0], k[1] + 1, 4.3, 3.7, HAIR);
        curve(bez(P(20, 8), P(23, 12), P(22, 15 + Math.sin(p) * 0.8), 8), 1.7, 0.6, HAIR);
      });
      const eye = P(16, 5);
      ell(eye[0], eye[1], 0.6, 0.9, BLACK, ang);
      const mouth = P(14, 7.6);
      dot(mouth[0], mouth[1], "#9a5444", 1);
      part(() => { limb([10, 1], [12, 10], 2, 1.6, SKIN); limb([12, 10], [9, 14], 1.6, 1.4, SKIN); joint([9, 14], 1.7, SKIN); });
    }
    if (p >= 14 && p < 28) {
      for (let k = 2; k < 14; k++) if (cx - 14 - k > 4) glint(cx - 14 - k, cy - 2 + k, k % 4 < 2 ? "#a8dcff" : "#d2d8e6", 1);
    }
    if (p >= 35 && p < 41) {
      for (const d of [-1, 1]) {
        part(() => { ell(43 + d * (14 + p - 35), 42 - (p - 35) * 0.4, 2.2 - (p - 35) * 0.25, 1.8 - (p - 35) * 0.2, WHITE); });
        glint(43 + d * (16 + p - 35), 39, "#a8dcff", 1.5);
      }
    }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    cur = base; bx0 = by0 = S; bx1 = by1 = -1;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    out.set(base);
    // 外周の輪郭
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1), i = y * S + x; x <= Math.min(S - 2, bx1 + 1); x++, i++) {
        if (base[i]) continue;
        const c = base[i - 1] || base[i + 1] || base[i - S] || base[i + S];
        if (c) out[i] = ink(c);
      }
    }
    for (const p of post) stamp(p[0], p[1], p[2], p[3], out);
    if (flip) for (let y = 0; y < S; y++) out.subarray(y * S, y * S + S).reverse();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return high_jump_hi;
},
function(){
const molten_glass_hi = (() => {
  // 吹き竿の溶けガラス　12fps・48コマ
  const G = 68, DX = 0, DY = 0;
  const S = 164, Z = S / G, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N);
  const zb = new Float32Array(N).fill(9);
  const pool = [], post = [], stills = {};
  let flip = false;
  let cur = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hexCache = {};
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  // 色の段階（暗→明）を32段に展開する
  function mat(stops, tex, amp) {
    const src = stops.split(" ").map((s) => hex("#" + s)), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = i / 31 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t));
    }
    return { r, t: tex || "", a: amp === undefined ? 0.1 : amp };
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0, s = 12345; i < 16384; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    HT[i] = (s >>> 16) / 65535 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 2, gy = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (i, j) => HT[((j & 31) * 131 + (i & 31) * 7) & 16383];
      const a = h(gx, gy) + (h(gx + 1, gy) - h(gx, gy)) * fx;
      const b = h(gx, gy + 1) + (h(gx + 1, gy + 1) - h(gx, gy + 1)) * fx;
      NT[y * 128 + x] = a + (b - a) * fy;
    }
  }
  const noise = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const grain = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];

  function shade(m, v, a, b, x, y) {
    const t = m.t, k = m.a;
    if (t) {
      if (t === "wood") v += Math.sin(b * 1.15 + noise(a * 0.3, b * 0.7) * 7) * k + noise(a * 0.5, b * 2) * k;
      else if (t === "metal") { v += noise(a * 0.15, b * 1.7) * k; if (v > 0.74) v += (v - 0.74) * 0.9; }
      else if (t === "gloss") { if (v > 0.72) v += (v - 0.72) * 1.3; }
      else if (t === "cloth") v += (((x ^ y) & 1) ? k * 0.6 : -k * 0.6) + noise(x, y * 2) * k;
      else if (t === "stone") { v += noise(x, y) * k * 2; const g = grain(x, y); if (g > 0.42) v += k * 1.6; else if (g < -0.43) v -= k * 1.8; }
      else if (t === "fur") v += noise(a * 0.7 + b * 0.2, b * 2.6) * k * 2.2;
      else if (t === "straw") v += Math.sin(b * 2.1 + noise(a * 0.4, b) * 2) * k;
      else if (t === "felt") v += grain(x, y) * k + noise(x * 2, y * 2) * k;
    }
    const i = (v * 31 + BAYER[((y & 3) << 2) | (x & 3)] + 0.5) | 0;
    return m.r[i < 0 ? 0 : i > 31 ? 31 : i];
  }
  const lite = (nx, ny, nz) => 0.2 + 0.74 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);

  const X = (x) => (x + DX + 0.5) * Z, Y = (y) => (y + DY + 0.5) * Z;
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function clipBox(x0, y0, x1, y1) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    grow(a, b, c, d);
    return [a, b, c, d];
  }

  // 立体の楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0;
    const px = X(cx), py = Y(cy), RX = Math.max(0.6, rx * Z), RY = Math.max(0.6, ry * Z), R = Math.max(RX, RY);
    const [x0, y0, x1, y1] = clipBox(px - R, py - R, px + R, py + R);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - px, dy = y + 0.5 - py;
        const u = (dx * ca + dy * sa) / RX, v = (dy * ca - dx * sa) / RY, d = u * u + v * v;
        if (d > 1) continue;
        cur[y * S + x] = shade(m, lite(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), u * RX, v * RY, x, y);
      }
    }
  }

  // 折れ線に沿った丸棒（太さは r0→r1）
  function curve(pts, r0, r1, m) {
    const n = pts.length - 1;
    let total = 0;
    const lens = [];
    for (let i = 0; i < n; i++) {
      lens.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) * Z);
      total += lens[i];
    }
    let done = 0, ux0 = S, uy0 = S, ux1 = 0, uy1 = 0;
    for (let i = 0; i < n; i++) {
      const ax = X(pts[i][0]), ay = Y(pts[i][1]), ex = X(pts[i + 1][0]) - ax, ey = Y(pts[i + 1][1]) - ay;
      const L2 = ex * ex + ey * ey || 1, len = lens[i];
      const ra = (r0 + (r1 - r0) * done / (total || 1)) * Z, rb = (r0 + (r1 - r0) * (done + len) / (total || 1)) * Z;
      const R = Math.max(ra, rb, 0.7);
      const [x0, y0, x1, y1] = clipBox(Math.min(ax, ax + ex) - R, Math.min(ay, ay + ey) - R, Math.max(ax, ax + ex) + R, Math.max(ay, ay + ey) + R);
      ux0 = Math.min(ux0, x0); uy0 = Math.min(uy0, y0); ux1 = Math.max(ux1, x1); uy1 = Math.max(uy1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x + 0.5 - ax, dy = y + 0.5 - ay;
          let t = (dx * ex + dy * ey) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = dx - ex * t, qy = dy - ey * t, r = Math.max(0.7, ra + (rb - ra) * t), d = (qx * qx + qy * qy) / (r * r);
          const k = y * S + x;
          if (d > 1 || d >= zb[k]) continue;
          zb[k] = d;
          const across = (dy * ex - dx * ey) / Math.sqrt(L2);
          cur[k] = shade(m, lite(qx / r, qy / r, Math.sqrt(1 - d)), done + len * t, across, x, y);
        }
      }
      done += len;
    }
    for (let y = uy0; y <= uy1; y++) zb.fill(9, y * S + ux0, y * S + ux1 + 1);
  }
  const tube = (x0, y0, x1, y1, r0, r1, m) => curve([[x0, y0], [x1, y1]], r0, r1, m);
  function bez(a, b, c, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }

  // 多角形。sh(x,y) で明るさ(0〜1)を指定。省略時は左上が明るい面
  function poly(p, m, sh) {
    const P = p.map((q) => [X(q[0]), Y(q[1])]);
    let mx = 1e9, my = 1e9, Mx = -1e9, My = -1e9;
    for (const q of P) { mx = Math.min(mx, q[0]); my = Math.min(my, q[1]); Mx = Math.max(Mx, q[0]); My = Math.max(My, q[1]); }
    const [, y0, , y1] = clipBox(mx, my, Mx, My);
    const w = Mx - mx || 1, h = My - my || 1, xs = [];
    for (let y = y0; y <= y1; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push(a[0] + (b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xe = Math.min(S - 2, Math.ceil(xs[i + 1] - 0.5) - 1);
        for (let x = Math.max(1, Math.ceil(xs[i] - 0.5)); x <= xe; x++) {
          const v = sh ? sh((x + 0.5) / Z - DX - 0.5, yc / Z - DY - 0.5) : 0.66 - 0.3 * ((x - mx) / w - 0.5) - 0.34 * ((y - my) / h - 0.5);
          cur[y * S + x] = shade(m, v, x - mx, y - my, x, y);
        }
      }
    }
  }
  function rect(x, y, w, h, m, sh) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], m, sh);
  }

  // 平塗りの線（w は画素の太さ）
  function line(x0, y0, x1, y1, color, w) {
    const c = hex(color), r = (w || 2) / 2;
    const ax = X(x0), ay = Y(y0), ex = X(x1) - ax, ey = Y(y1) - ay, n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let k = 0; k <= n; k++) stamp(ax + ex * k / n, ay + ey * k / n, r, c, cur);
    grow(Math.max(1, Math.floor(Math.min(ax, ax + ex) - r)), Math.max(1, Math.floor(Math.min(ay, ay + ey) - r)),
      Math.min(S - 2, Math.ceil(Math.max(ax, ax + ex) + r)), Math.min(S - 2, Math.ceil(Math.max(ay, ay + ey) + r)));
  }
  function stamp(px, py, r, c, buf) {
    const x0 = Math.round(px - r), y0 = Math.round(py - r), n = Math.max(1, Math.round(r * 2));
    for (let y = y0; y < y0 + n; y++) {
      for (let x = x0; x < x0 + n; x++) {
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, color, r) {
    const px = X(x), py = Y(y), R = r || 1;
    stamp(px, py, R, hex(color), cur);
    clipBox(px - R - 1, py - R - 1, px + R + 1, py + R + 1);
  }

  const rimLight = (c) => {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return pack(r + (((255 - r) * 60) >> 8), g + (((248 - g) * 60) >> 8), b + (((220 - b) * 50) >> 8));
  };
  const rimDark = (c) => pack(((c & 255) * 184) >> 8, (((c >> 8) & 255) * 176) >> 8, (((c >> 16) & 255) * 196) >> 8);
  const ink = (c) => pack(24 + (((c & 255) * 52) >> 8), 12 + ((((c >> 8) & 255) * 44) >> 8), 30 + ((((c >> 16) & 255) * 52) >> 8));

  // 部品を重ねる。下の絵との境目に輪郭を入れ、縁に光と影を足す
  function merge(src, x0, y0, x1, y1, dst) {
    x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(S - 2, x1 + 1); y1 = Math.min(S - 2, y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
        const c = src[i];
        if (c) {
          dst[i] = !src[i - S] ? rimLight(c) : !src[i + S] || !src[i + 1] ? rimDark(c) : c;
        } else if (dst[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[i] = ink(n);
        }
      }
    }
  }
  function layer(fn) {
    const t = pool.pop() || new Uint32Array(N);
    const save = [cur, bx0, by0, bx1, by1];
    cur = t; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const res = { t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    [cur, bx0, by0, bx1, by1] = save;
    return res;
  }
  function place(L) {
    if (L.x1 < 0) return;
    merge(L.t, L.x0, L.y0, L.x1, L.y1, cur);
    grow(L.x0, L.y0, L.x1, L.y1);
  }
  function part(fn) {
    const L = layer(fn);
    place(L);
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    pool.push(L.t);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    place(stills[key] || (stills[key] = layer(fn)));
  }

  // 輪郭を付けない光の粒
  function glint(x, y, color, r) {
    post.push([X(x), Y(y), r || 1, hex(color)]);
  }
  function sparkle(x, y, r, color) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), n = Math.round(r * Z), c = hex(color), w = hex("#ffffff");
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) * 2 < n ? w : c, th = Math.abs(k) * 3 < n ? 2 : 1;
      post.push([px + k + 0.5, py + 0.5, th / 2, col], [px + 0.5, py + k + 0.5, th / 2, col]);
    }
    for (const [i, j] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) if (n > 3) post.push([px + i + 0.5, py + j + 0.5, 0.5, c]);
  }
  function rot(x, y, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    return [cx + (x - cx) * ca - (y - cy) * sa, cy + (x - cx) * sa + (y - cy) * ca];
  }
  function ease(t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  }

  // よく使う材質
  const GOLD = mat("5a3108 9a600f cf8f18 f2bc2c ffdc58 fff3a6 fffdea", "metal", 0.07);
  const BRASS = mat("4a2a10 7a4a12 b87a18 e0a32c ffd05a fff0b0 fffbe6", "metal", 0.08);
  const SILVER = mat("39344c 66627c 9a97b0 c4c4d8 e4e8f2 ffffff", "metal", 0.07);
  const IRON = mat("1c1826 2f2a3c 4c4860 6e6b86 9a9ab4 d2d8e6", "metal", 0.08);
  const BLACK = mat("120c16 221a2a 342c40 4c4458 6e667c", "gloss", 0);
  const RED = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ffb098", "gloss", 0);
  const CRIMSON = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ff9a80", "cloth", 0.05);
  const BLUE = mat("151b44 1d2a5e 2b4590 3a6cc4 5aa0e8 a8dcff", "cloth", 0.05);
  const GREEN = mat("0e2c22 17452e 227242 3aa34e 74cc5c c0ee8c", "cloth", 0.05);
  const SKIN = mat("6e3830 9a5444 c87c5c e8a47c ffc49a ffdcb8 fff0dc");
  const WHITE = mat("8a82a0 b4adc6 d8d3e2 efebf2 fbf7f2 ffffff");
  const WOOD = mat("2e1412 4a241c 733828 a0542c c97c3c e8ae66", "wood", 0.07);
  const PALE = mat("5a3820 8a5c30 b8864a d8ac68 efcf90 fbeabc", "wood", 0.07);

  const HOT = mat("8a2410 b4441a e86a1c ff9a2a ffc44a ffe27a fffbe0", "gloss", 0);
  const HOT2 = mat("e86a1c ff9a2a ffc44a ffe27a fff3a6 ffffff");

  function scene(f) {
    const a = f * Math.PI * 2 / 24;
    const stretch = (1 - Math.cos(f * Math.PI * 2 / 48)) / 2;
    const cx = 43, cy = 33;
    // 鉄の竿
    still("rod", () => {
      part(() => {
        tube(7, 9, 36, 29, 2.2, 2.2, IRON);
        tube(32, 26.2, 36, 29, 3.4, 3.4, IRON);
        part(() => {
          tube(8, 10, 17, 16.2, 3.5, 3.5, WOOD);
          for (let k = 0; k < 5; k++) line(9.4 + k * 1.9, 13.6 + k * 1.3, 12.4 + k * 1.9, 9 + k * 1.3, "#2e1412", 1);
        });
        for (const q of [[7, 9.3], [17.6, 16.6]]) tube(q[0] - 2, q[1] + 2.9, q[0] + 2, q[1] - 2.9, 0.9, 0.9, BRASS);
      });
      line(26, 20.6, 33, 25.4, "#e86a1c", 2);
      line(30, 23.4, 34, 26.2, "#ffc44a", 1);
    });
    // ガラス玉と雫
    part(() => {
      const rx = 14 + Math.sin(a) * 1.2, ry = 13 - Math.sin(a) * 1.2;
      const len = 4 + stretch * 16;
      const dx = cx + 3 + Math.sin(a) * 1.4;
      const tip = cy + 9 + len;
      ell(cx, cy, rx, ry, HOT);
      curve(bez([cx + 2, cy + 6], [cx + 3, cy + 12 + len * 0.3], [dx, tip], 10), 6, 1.4, HOT);
      ell(dx, tip, 2.4 + stretch, 2.8 + stretch * 0.6, HOT);
      // 内側の熱い芯
      ell(cx + 2, cy + 2, 7 + Math.sin(a * 2), 6 + Math.sin(a * 2), mat("ffc44a ffd860 ffe27a fff3a6"));
      ell(cx + 2.4, cy + 2.4, 3.4 + Math.sin(a * 2) * 0.6, 3 + Math.sin(a * 2) * 0.6, HOT2);
      // 回転で流れる筋
      for (let s = 0; s < 3; s++) {
        const ph = a + s * Math.PI * 2 / 3;
        if (Math.cos(ph) > -0.2) {
          const pts = [];
          for (let v = -10; v <= 10; v += 2) {
            const w = Math.sqrt(1 - v * v / 120);
            pts.push([cx + Math.sin(ph) * rx * 0.84 * w + v * 0.18, cy + v * ry / 13]);
          }
          curve(pts, 0.55, 0.8, HOT2);
        }
      }
      line(dx - 0.6, tip - len * 0.7, dx - 0.4, tip - 2, "#fff3a6", 1);
      ell(cx - 6, cy - 6, 3.6, 2.3, mat("fff3a6 ffffff"), -0.6);
      ell(cx - 9.4, cy - 0.6, 0.8, 1.6, mat("fff3a6 ffffff"));
      dot(dx - 1, tip - 1, "#ffffff", 1.4);
    });
    // 熱の粒
    for (let k = 0; k < 7; k++) {
      const t = (f + k * 7) % 24;
      const x = cx + [-18, 17, -10, 14, 4, -16, 19][k] + Math.sin(t * 0.5 + k);
      const y = [44, 40, 20, 24, 19, 32, 52][k] - t * 0.5;
      if (t < 16) {
        glint(x, y, t < 8 ? "#ffc44a" : "#e86a1c", t < 8 ? 1 : 0.5);
        if (t < 6) glint(x, y - 0.8, "#fff3a6", 0.5);
        if (t < 10) glint(x, y + 0.9, "#b4441a", 0.5);
      }
    }
    // ゆらめく熱気
    for (let k = 0; k < 3; k++) {
      for (let j = 0; j < 14; j++) {
        const y = 15 - j * 0.5 - ((f + k * 8) % 24) * 0.2;
        if ((j + f) % 12 < 8) glint(34 + k * 9 + Math.sin(j * 0.6 + f * Math.PI / 6 + k) * 1.2, y + 4, "#ffc44a", 0.5);
      }
    }
    if (f % 16 < 6) sparkle(cx + 7, cy - 8, f % 16 < 3 ? 3 : 1.2, "#fff3a6");
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    cur = base; bx0 = by0 = S; bx1 = by1 = -1;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    out.set(base);
    // 外周の輪郭
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1), i = y * S + x; x <= Math.min(S - 2, bx1 + 1); x++, i++) {
        if (base[i]) continue;
        const c = base[i - 1] || base[i + 1] || base[i - S] || base[i + S];
        if (c) out[i] = ink(c);
      }
    }
    for (const p of post) stamp(p[0], p[1], p[2], p[3], out);
    if (flip) for (let y = 0; y < S; y++) out.subarray(y * S, y * S + S).reverse();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return molten_glass_hi;
},
function(){
const indigo_balls_hi = (() => {
  // 藍玉の染料　12fps・48コマ
  const G = 72, DX = 2, DY = 2;
  const S = 164, Z = S / G, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N);
  const zb = new Float32Array(N).fill(9);
  const pool = [], post = [], stills = {};
  let flip = false;
  let cur = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hexCache = {};
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  // 色の段階（暗→明）を32段に展開する
  function mat(stops, tex, amp) {
    const src = stops.split(" ").map((s) => hex("#" + s)), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = i / 31 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t));
    }
    return { r, t: tex || "", a: amp === undefined ? 0.1 : amp };
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0, s = 12345; i < 16384; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    HT[i] = (s >>> 16) / 65535 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 2, gy = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (i, j) => HT[((j & 31) * 131 + (i & 31) * 7) & 16383];
      const a = h(gx, gy) + (h(gx + 1, gy) - h(gx, gy)) * fx;
      const b = h(gx, gy + 1) + (h(gx + 1, gy + 1) - h(gx, gy + 1)) * fx;
      NT[y * 128 + x] = a + (b - a) * fy;
    }
  }
  const noise = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const grain = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];

  function shade(m, v, a, b, x, y) {
    const t = m.t, k = m.a;
    if (t) {
      if (t === "wood") v += Math.sin(b * 1.15 + noise(a * 0.3, b * 0.7) * 7) * k + noise(a * 0.5, b * 2) * k;
      else if (t === "metal") { v += noise(a * 0.15, b * 1.7) * k; if (v > 0.74) v += (v - 0.74) * 0.9; }
      else if (t === "gloss") { if (v > 0.72) v += (v - 0.72) * 1.3; }
      else if (t === "cloth") v += (((x ^ y) & 1) ? k * 0.6 : -k * 0.6) + noise(x, y * 2) * k;
      else if (t === "stone") { v += noise(x, y) * k * 2; const g = grain(x, y); if (g > 0.42) v += k * 1.6; else if (g < -0.43) v -= k * 1.8; }
      else if (t === "fur") v += noise(a * 0.7 + b * 0.2, b * 2.6) * k * 2.2;
      else if (t === "straw") v += Math.sin(b * 2.1 + noise(a * 0.4, b) * 2) * k;
      else if (t === "felt") v += grain(x, y) * k + noise(x * 2, y * 2) * k;
    }
    const i = (v * 31 + BAYER[((y & 3) << 2) | (x & 3)] + 0.5) | 0;
    return m.r[i < 0 ? 0 : i > 31 ? 31 : i];
  }
  const lite = (nx, ny, nz) => 0.2 + 0.74 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);

  const X = (x) => (x + DX + 0.5) * Z, Y = (y) => (y + DY + 0.5) * Z;
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function clipBox(x0, y0, x1, y1) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    grow(a, b, c, d);
    return [a, b, c, d];
  }

  // 立体の楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0;
    const px = X(cx), py = Y(cy), RX = Math.max(0.6, rx * Z), RY = Math.max(0.6, ry * Z), R = Math.max(RX, RY);
    const [x0, y0, x1, y1] = clipBox(px - R, py - R, px + R, py + R);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - px, dy = y + 0.5 - py;
        const u = (dx * ca + dy * sa) / RX, v = (dy * ca - dx * sa) / RY, d = u * u + v * v;
        if (d > 1) continue;
        cur[y * S + x] = shade(m, lite(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), u * RX, v * RY, x, y);
      }
    }
  }

  // 折れ線に沿った丸棒（太さは r0→r1）
  function curve(pts, r0, r1, m) {
    const n = pts.length - 1;
    let total = 0;
    const lens = [];
    for (let i = 0; i < n; i++) {
      lens.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) * Z);
      total += lens[i];
    }
    let done = 0, ux0 = S, uy0 = S, ux1 = 0, uy1 = 0;
    for (let i = 0; i < n; i++) {
      const ax = X(pts[i][0]), ay = Y(pts[i][1]), ex = X(pts[i + 1][0]) - ax, ey = Y(pts[i + 1][1]) - ay;
      const L2 = ex * ex + ey * ey || 1, len = lens[i];
      const ra = (r0 + (r1 - r0) * done / (total || 1)) * Z, rb = (r0 + (r1 - r0) * (done + len) / (total || 1)) * Z;
      const R = Math.max(ra, rb, 0.7);
      const [x0, y0, x1, y1] = clipBox(Math.min(ax, ax + ex) - R, Math.min(ay, ay + ey) - R, Math.max(ax, ax + ex) + R, Math.max(ay, ay + ey) + R);
      ux0 = Math.min(ux0, x0); uy0 = Math.min(uy0, y0); ux1 = Math.max(ux1, x1); uy1 = Math.max(uy1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x + 0.5 - ax, dy = y + 0.5 - ay;
          let t = (dx * ex + dy * ey) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = dx - ex * t, qy = dy - ey * t, r = Math.max(0.7, ra + (rb - ra) * t), d = (qx * qx + qy * qy) / (r * r);
          const k = y * S + x;
          if (d > 1 || d >= zb[k]) continue;
          zb[k] = d;
          const across = (dy * ex - dx * ey) / Math.sqrt(L2);
          cur[k] = shade(m, lite(qx / r, qy / r, Math.sqrt(1 - d)), done + len * t, across, x, y);
        }
      }
      done += len;
    }
    for (let y = uy0; y <= uy1; y++) zb.fill(9, y * S + ux0, y * S + ux1 + 1);
  }
  const tube = (x0, y0, x1, y1, r0, r1, m) => curve([[x0, y0], [x1, y1]], r0, r1, m);
  function bez(a, b, c, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }

  // 多角形。sh(x,y) で明るさ(0〜1)を指定。省略時は左上が明るい面
  function poly(p, m, sh) {
    const P = p.map((q) => [X(q[0]), Y(q[1])]);
    let mx = 1e9, my = 1e9, Mx = -1e9, My = -1e9;
    for (const q of P) { mx = Math.min(mx, q[0]); my = Math.min(my, q[1]); Mx = Math.max(Mx, q[0]); My = Math.max(My, q[1]); }
    const [, y0, , y1] = clipBox(mx, my, Mx, My);
    const w = Mx - mx || 1, h = My - my || 1, xs = [];
    for (let y = y0; y <= y1; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push(a[0] + (b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xe = Math.min(S - 2, Math.ceil(xs[i + 1] - 0.5) - 1);
        for (let x = Math.max(1, Math.ceil(xs[i] - 0.5)); x <= xe; x++) {
          const v = sh ? sh((x + 0.5) / Z - DX - 0.5, yc / Z - DY - 0.5) : 0.66 - 0.3 * ((x - mx) / w - 0.5) - 0.34 * ((y - my) / h - 0.5);
          cur[y * S + x] = shade(m, v, x - mx, y - my, x, y);
        }
      }
    }
  }
  function rect(x, y, w, h, m, sh) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], m, sh);
  }

  // 平塗りの線（w は画素の太さ）
  function line(x0, y0, x1, y1, color, w) {
    const c = hex(color), r = (w || 2) / 2;
    const ax = X(x0), ay = Y(y0), ex = X(x1) - ax, ey = Y(y1) - ay, n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let k = 0; k <= n; k++) stamp(ax + ex * k / n, ay + ey * k / n, r, c, cur);
    grow(Math.max(1, Math.floor(Math.min(ax, ax + ex) - r)), Math.max(1, Math.floor(Math.min(ay, ay + ey) - r)),
      Math.min(S - 2, Math.ceil(Math.max(ax, ax + ex) + r)), Math.min(S - 2, Math.ceil(Math.max(ay, ay + ey) + r)));
  }
  function stamp(px, py, r, c, buf) {
    const x0 = Math.round(px - r), y0 = Math.round(py - r), n = Math.max(1, Math.round(r * 2));
    for (let y = y0; y < y0 + n; y++) {
      for (let x = x0; x < x0 + n; x++) {
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, color, r) {
    const px = X(x), py = Y(y), R = r || 1;
    stamp(px, py, R, hex(color), cur);
    clipBox(px - R - 1, py - R - 1, px + R + 1, py + R + 1);
  }

  const rimLight = (c) => {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return pack(r + (((255 - r) * 60) >> 8), g + (((248 - g) * 60) >> 8), b + (((220 - b) * 50) >> 8));
  };
  const rimDark = (c) => pack(((c & 255) * 184) >> 8, (((c >> 8) & 255) * 176) >> 8, (((c >> 16) & 255) * 196) >> 8);
  const ink = (c) => pack(24 + (((c & 255) * 52) >> 8), 12 + ((((c >> 8) & 255) * 44) >> 8), 30 + ((((c >> 16) & 255) * 52) >> 8));

  // 部品を重ねる。下の絵との境目に輪郭を入れ、縁に光と影を足す
  function merge(src, x0, y0, x1, y1, dst) {
    x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(S - 2, x1 + 1); y1 = Math.min(S - 2, y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
        const c = src[i];
        if (c) {
          dst[i] = !src[i - S] ? rimLight(c) : !src[i + S] || !src[i + 1] ? rimDark(c) : c;
        } else if (dst[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[i] = ink(n);
        }
      }
    }
  }
  function layer(fn) {
    const t = pool.pop() || new Uint32Array(N);
    const save = [cur, bx0, by0, bx1, by1];
    cur = t; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const res = { t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    [cur, bx0, by0, bx1, by1] = save;
    return res;
  }
  function place(L) {
    if (L.x1 < 0) return;
    merge(L.t, L.x0, L.y0, L.x1, L.y1, cur);
    grow(L.x0, L.y0, L.x1, L.y1);
  }
  function part(fn) {
    const L = layer(fn);
    place(L);
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    pool.push(L.t);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    place(stills[key] || (stills[key] = layer(fn)));
  }

  // 輪郭を付けない光の粒
  function glint(x, y, color, r) {
    post.push([X(x), Y(y), r || 1, hex(color)]);
  }
  function sparkle(x, y, r, color) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), n = Math.round(r * Z), c = hex(color), w = hex("#ffffff");
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) * 2 < n ? w : c, th = Math.abs(k) * 3 < n ? 2 : 1;
      post.push([px + k + 0.5, py + 0.5, th / 2, col], [px + 0.5, py + k + 0.5, th / 2, col]);
    }
    for (const [i, j] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) if (n > 3) post.push([px + i + 0.5, py + j + 0.5, 0.5, c]);
  }
  function rot(x, y, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    return [cx + (x - cx) * ca - (y - cy) * sa, cy + (x - cx) * sa + (y - cy) * ca];
  }
  function ease(t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  }

  // よく使う材質
  const GOLD = mat("5a3108 9a600f cf8f18 f2bc2c ffdc58 fff3a6 fffdea", "metal", 0.07);
  const BRASS = mat("4a2a10 7a4a12 b87a18 e0a32c ffd05a fff0b0 fffbe6", "metal", 0.08);
  const SILVER = mat("39344c 66627c 9a97b0 c4c4d8 e4e8f2 ffffff", "metal", 0.07);
  const IRON = mat("1c1826 2f2a3c 4c4860 6e6b86 9a9ab4 d2d8e6", "metal", 0.08);
  const BLACK = mat("120c16 221a2a 342c40 4c4458 6e667c", "gloss", 0);
  const RED = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ffb098", "gloss", 0);
  const CRIMSON = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ff9a80", "cloth", 0.05);
  const BLUE = mat("151b44 1d2a5e 2b4590 3a6cc4 5aa0e8 a8dcff", "cloth", 0.05);
  const GREEN = mat("0e2c22 17452e 227242 3aa34e 74cc5c c0ee8c", "cloth", 0.05);
  const SKIN = mat("6e3830 9a5444 c87c5c e8a47c ffc49a ffdcb8 fff0dc");
  const WHITE = mat("8a82a0 b4adc6 d8d3e2 efebf2 fbf7f2 ffffff");
  const WOOD = mat("2e1412 4a241c 733828 a0542c c97c3c e8ae66", "wood", 0.07);
  const PALE = mat("5a3820 8a5c30 b8864a d8ac68 efcf90 fbeabc", "wood", 0.07);

  const INDIGO = mat("14102a 1d2250 24306c 2b4590 3a62b0 5a8cd8", "stone", 0.09);
  const CHIP = mat("1d2a5e 2b4590 3a6cc4 5aa0e8 a8dcff", "stone", 0.1);
  const BAMBOO = mat("4a3010 7a5424 9c6b30 c8964a e6bd6c f8e09a", "straw", 0.09);
  const DROP = mat("2b4590 3a6cc4 5aa0e8 a8dcff ffffff", "gloss", 0);

  function scene(f) {
    // 竹ざる
    still("basket", () => {
      part(() => {
        ell(34, 47, 29, 15, BAMBOO);
        part(() => {
          ell(34, 45, 25, 11, BAMBOO);
          // 編み目
          const [x0, y0, x1, y1] = clipBox(X(8), Y(33), X(60), Y(57));
          for (let y = y0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
              const i = y * S + x;
              if (!cur[i]) continue;
              const u = x + y * 2, v = x - y * 2 + 1000;
              const over = (Math.floor(u / 8) + Math.floor(v / 8)) & 1;
              const p = (over ? u : v) % 8;
              let l = over ? 0.64 : 0.5;
              if (p === 0) l -= 0.3; else if (p < 3) l += 0.14;
              l -= Math.max(0, (Y(41) - y) * 0.012);
              cur[i] = shade(BAMBOO, l, x, y, x, y);
            }
          }
        });
        for (let k = 0; k < 44; k++) {
          const an = k * Math.PI / 22;
          const x = 34 + 27 * Math.cos(an), y = 46 + 13 * Math.sin(an);
          line(x - Math.cos(an) * 1.6 - 1, y - Math.sin(an) * 1.6, x + Math.cos(an) * 1.2 + 0.8, y + Math.sin(an) * 1.4, "#f8e09a", 2);
          line(x - Math.cos(an) * 1.6, y - Math.sin(an) * 1.6, x + Math.cos(an) * 1.2 + 1.8, y + Math.sin(an) * 1.4, "#4a3010", 1);
        }
      });
    });
    const ball = (x, y, r) => {
      part(() => {
        ell(x, y, r, r, INDIGO);
        for (let k = 0; k < 4; k++) {
          const a = k * 1.9 + x, d = r * (0.3 + (k % 3) * 0.18);
          ell(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.8, 0.6, mat("14102a 1d2250"));
        }
        curve(bez([x - r * 0.1, y - r * 0.2], [x + r * 0.3, y + r * 0.1], [x + r * 0.35, y + r * 0.55], 6), 0.22, 0.15, mat("14102a 1d2250"));
        dot(x - r * 0.45, y - r * 0.5, "#a8dcff", 1.4); dot(x - r * 0.3, y - r * 0.62, "#5aa0e8", 1.4);
      });
    };
    still("pile", () => {
      ball(34, 23, 8);
      ball(23, 31, 8.5);
      ball(45, 31, 8.5);
      ball(15, 42, 8);
      ball(34, 37, 9);
      ball(24, 46, 8.5);
    });
    // 崩れる玉
    const t = (f + 40) % 48;
    if (t < 14 || t >= 46) {
      ball(46, 44, 9.5);
      if (t >= 8 && t < 14) {
        const crack = (p) => { for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], "#0a0816", 2); };
        crack([[46, 35], [44.6, 38], [45.4, 39.4], [44, 40], [48, 44], [46.6, 47], [45, 51]]);
        if (t >= 11) { crack([[44, 40], [41.4, 40.4], [39, 42]]); crack([[48, 44], [50.6, 43.6], [53, 45]]); }
      }
    } else {
      const k = Math.min(5, t - 13);
      const chunk = (x, y, r) => {
        part(() => {
          poly([[x - r, y + 1], [x - r * 0.4, y - r], [x + r * 0.8, y - r * 0.6], [x + r, y + r * 0.6], [x, y + r]], CHIP, (px, py) => 0.5 - ((px - x) + (py - y)) * 0.045);
          poly([[x - r * 0.4, y - r], [x + r * 0.8, y - r * 0.6], [x + 0.4, y - 0.4]], CHIP, () => 0.68);
          line(x + 0.4, y - 0.4, x, y + r - 0.6, "#1d2a5e", 1);
          dot(x - 1, y - 1.6, "#a8dcff", 1);
        });
      };
      chunk(43 - k * 0.6, 44 + k * 0.6, 6);
      chunk(52 + k * 0.6, 45 + k, 5);
      chunk(48, 40 + k * 1.4, 4.5);
      // 青い粉
      part(() => {
        const rx = 2 + k * 1.7, ry = 1 + k * 0.45;
        ell(48 + k * 0.4, 54, rx, ry, CHIP);
        for (let j = 0; j < 26; j++) {
          const an = j * 2.4, d = 0.5 + (j % 7) / 6;
          dot(48 + k * 0.4 + Math.cos(an) * rx * d, 54 + Math.sin(an) * ry * d, j % 3 ? "#3a6cc4" : "#a8dcff", 0.8);
        }
      });
    }
    if (t >= 13 && t < 30) {
      for (let k = 0; k < 28; k++) {
        const s = t - 13;
        const x = 48 + ((k * 7) % 17 - 8) * (0.4 + s * 0.09) + (k > 13 ? 1.3 : 0);
        const y = 42 + s * (0.5 + (k % 4) * 0.25) - (k % 3) * 2 + (k > 13 ? 1.7 : 0);
        if (y < 58 && x < 61) glint(x, y, k % 3 ? "#5aa0e8" : "#a8dcff", k % 5 ? 0.5 : 1);
      }
    }
    // 水滴
    const d = (f + 4) % 24;
    const dx = 16;
    if (d < 12) {
      const y = 5 + d * d * 0.21;
      part(() => {
        curve([[dx, y - 4], [dx, y + 1.4]], 0.3, 2.4, DROP);
        ell(dx, y + 2, 2.8, 2.8, DROP);
        dot(dx - 1, y + 1, "#ffffff", 1.6);
      });
    } else if (d < 20) {
      const s = d - 12;
      for (const q of [[-1, -1], [1, -1], [-1.6, -0.3], [1.6, -0.3], [0, -1.6]]) {
        const x = dx + q[0] * (2 + s * 0.7), y = 36 + q[1] * (2 + s) + s * s * 0.15;
        glint(x, y, "#3a6cc4", 1.5); glint(x - 0.4, y - 0.6, "#a8dcff", 1);
      }
      const pts = [];
      for (let k = 0; k <= 24; k++) {
        const an = k * Math.PI / 12;
        pts.push([dx + Math.cos(an) * (2 + s * 0.6), 37 + Math.sin(an) * (1 + s * 0.25)]);
      }
      curve(pts, 0.5, 0.5, CHIP);
      ell(dx, 37, 1 + s * 0.3, 0.8 + s * 0.12, DROP);
    }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    cur = base; bx0 = by0 = S; bx1 = by1 = -1;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    out.set(base);
    // 外周の輪郭
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1), i = y * S + x; x <= Math.min(S - 2, bx1 + 1); x++, i++) {
        if (base[i]) continue;
        const c = base[i - 1] || base[i + 1] || base[i - S] || base[i + S];
        if (c) out[i] = ink(c);
      }
    }
    for (const p of post) stamp(p[0], p[1], p[2], p[3], out);
    if (flip) for (let y = 0; y < S; y++) out.subarray(y * S, y * S + S).reverse();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return indigo_balls_hi;
},
function(){
const binchotan_hi = (() => {
  // 備長炭　12fps・48コマ
  const G = 72, DX = 2, DY = 1;
  const S = 164, Z = S / G, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N);
  const zb = new Float32Array(N).fill(9);
  const pool = [], post = [], stills = {};
  let flip = false;
  let cur = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hexCache = {};
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  // 色の段階（暗→明）を32段に展開する
  function mat(stops, tex, amp) {
    const src = stops.split(" ").map((s) => hex("#" + s)), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = i / 31 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t));
    }
    return { r, t: tex || "", a: amp === undefined ? 0.1 : amp };
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0, s = 12345; i < 16384; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    HT[i] = (s >>> 16) / 65535 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 2, gy = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (i, j) => HT[((j & 31) * 131 + (i & 31) * 7) & 16383];
      const a = h(gx, gy) + (h(gx + 1, gy) - h(gx, gy)) * fx;
      const b = h(gx, gy + 1) + (h(gx + 1, gy + 1) - h(gx, gy + 1)) * fx;
      NT[y * 128 + x] = a + (b - a) * fy;
    }
  }
  const noise = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const grain = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];

  function shade(m, v, a, b, x, y) {
    const t = m.t, k = m.a;
    if (t) {
      if (t === "wood") v += Math.sin(b * 1.15 + noise(a * 0.3, b * 0.7) * 7) * k + noise(a * 0.5, b * 2) * k;
      else if (t === "metal") { v += noise(a * 0.15, b * 1.7) * k; if (v > 0.74) v += (v - 0.74) * 0.9; }
      else if (t === "gloss") { if (v > 0.72) v += (v - 0.72) * 1.3; }
      else if (t === "cloth") v += (((x ^ y) & 1) ? k * 0.6 : -k * 0.6) + noise(x, y * 2) * k;
      else if (t === "stone") { v += noise(x, y) * k * 2; const g = grain(x, y); if (g > 0.42) v += k * 1.6; else if (g < -0.43) v -= k * 1.8; }
      else if (t === "fur") v += noise(a * 0.7 + b * 0.2, b * 2.6) * k * 2.2;
      else if (t === "straw") v += Math.sin(b * 2.1 + noise(a * 0.4, b) * 2) * k;
      else if (t === "felt") v += grain(x, y) * k + noise(x * 2, y * 2) * k;
    }
    const i = (v * 31 + BAYER[((y & 3) << 2) | (x & 3)] + 0.5) | 0;
    return m.r[i < 0 ? 0 : i > 31 ? 31 : i];
  }
  const lite = (nx, ny, nz) => 0.2 + 0.74 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);

  const X = (x) => (x + DX + 0.5) * Z, Y = (y) => (y + DY + 0.5) * Z;
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function clipBox(x0, y0, x1, y1) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    grow(a, b, c, d);
    return [a, b, c, d];
  }

  // 立体の楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0;
    const px = X(cx), py = Y(cy), RX = Math.max(0.6, rx * Z), RY = Math.max(0.6, ry * Z), R = Math.max(RX, RY);
    const [x0, y0, x1, y1] = clipBox(px - R, py - R, px + R, py + R);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - px, dy = y + 0.5 - py;
        const u = (dx * ca + dy * sa) / RX, v = (dy * ca - dx * sa) / RY, d = u * u + v * v;
        if (d > 1) continue;
        cur[y * S + x] = shade(m, lite(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), u * RX, v * RY, x, y);
      }
    }
  }

  // 折れ線に沿った丸棒（太さは r0→r1）
  function curve(pts, r0, r1, m) {
    const n = pts.length - 1;
    let total = 0;
    const lens = [];
    for (let i = 0; i < n; i++) {
      lens.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) * Z);
      total += lens[i];
    }
    let done = 0, ux0 = S, uy0 = S, ux1 = 0, uy1 = 0;
    for (let i = 0; i < n; i++) {
      const ax = X(pts[i][0]), ay = Y(pts[i][1]), ex = X(pts[i + 1][0]) - ax, ey = Y(pts[i + 1][1]) - ay;
      const L2 = ex * ex + ey * ey || 1, len = lens[i];
      const ra = (r0 + (r1 - r0) * done / (total || 1)) * Z, rb = (r0 + (r1 - r0) * (done + len) / (total || 1)) * Z;
      const R = Math.max(ra, rb, 0.7);
      const [x0, y0, x1, y1] = clipBox(Math.min(ax, ax + ex) - R, Math.min(ay, ay + ey) - R, Math.max(ax, ax + ex) + R, Math.max(ay, ay + ey) + R);
      ux0 = Math.min(ux0, x0); uy0 = Math.min(uy0, y0); ux1 = Math.max(ux1, x1); uy1 = Math.max(uy1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x + 0.5 - ax, dy = y + 0.5 - ay;
          let t = (dx * ex + dy * ey) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = dx - ex * t, qy = dy - ey * t, r = Math.max(0.7, ra + (rb - ra) * t), d = (qx * qx + qy * qy) / (r * r);
          const k = y * S + x;
          if (d > 1 || d >= zb[k]) continue;
          zb[k] = d;
          const across = (dy * ex - dx * ey) / Math.sqrt(L2);
          cur[k] = shade(m, lite(qx / r, qy / r, Math.sqrt(1 - d)), done + len * t, across, x, y);
        }
      }
      done += len;
    }
    for (let y = uy0; y <= uy1; y++) zb.fill(9, y * S + ux0, y * S + ux1 + 1);
  }
  const tube = (x0, y0, x1, y1, r0, r1, m) => curve([[x0, y0], [x1, y1]], r0, r1, m);
  function bez(a, b, c, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }

  // 多角形。sh(x,y) で明るさ(0〜1)を指定。省略時は左上が明るい面
  function poly(p, m, sh) {
    const P = p.map((q) => [X(q[0]), Y(q[1])]);
    let mx = 1e9, my = 1e9, Mx = -1e9, My = -1e9;
    for (const q of P) { mx = Math.min(mx, q[0]); my = Math.min(my, q[1]); Mx = Math.max(Mx, q[0]); My = Math.max(My, q[1]); }
    const [, y0, , y1] = clipBox(mx, my, Mx, My);
    const w = Mx - mx || 1, h = My - my || 1, xs = [];
    for (let y = y0; y <= y1; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push(a[0] + (b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xe = Math.min(S - 2, Math.ceil(xs[i + 1] - 0.5) - 1);
        for (let x = Math.max(1, Math.ceil(xs[i] - 0.5)); x <= xe; x++) {
          const v = sh ? sh((x + 0.5) / Z - DX - 0.5, yc / Z - DY - 0.5) : 0.66 - 0.3 * ((x - mx) / w - 0.5) - 0.34 * ((y - my) / h - 0.5);
          cur[y * S + x] = shade(m, v, x - mx, y - my, x, y);
        }
      }
    }
  }
  function rect(x, y, w, h, m, sh) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], m, sh);
  }

  // 平塗りの線（w は画素の太さ）
  function line(x0, y0, x1, y1, color, w) {
    const c = hex(color), r = (w || 2) / 2;
    const ax = X(x0), ay = Y(y0), ex = X(x1) - ax, ey = Y(y1) - ay, n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let k = 0; k <= n; k++) stamp(ax + ex * k / n, ay + ey * k / n, r, c, cur);
    grow(Math.max(1, Math.floor(Math.min(ax, ax + ex) - r)), Math.max(1, Math.floor(Math.min(ay, ay + ey) - r)),
      Math.min(S - 2, Math.ceil(Math.max(ax, ax + ex) + r)), Math.min(S - 2, Math.ceil(Math.max(ay, ay + ey) + r)));
  }
  function stamp(px, py, r, c, buf) {
    const x0 = Math.round(px - r), y0 = Math.round(py - r), n = Math.max(1, Math.round(r * 2));
    for (let y = y0; y < y0 + n; y++) {
      for (let x = x0; x < x0 + n; x++) {
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, color, r) {
    const px = X(x), py = Y(y), R = r || 1;
    stamp(px, py, R, hex(color), cur);
    clipBox(px - R - 1, py - R - 1, px + R + 1, py + R + 1);
  }

  const rimLight = (c) => {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return pack(r + (((255 - r) * 60) >> 8), g + (((248 - g) * 60) >> 8), b + (((220 - b) * 50) >> 8));
  };
  const rimDark = (c) => pack(((c & 255) * 184) >> 8, (((c >> 8) & 255) * 176) >> 8, (((c >> 16) & 255) * 196) >> 8);
  const ink = (c) => pack(24 + (((c & 255) * 52) >> 8), 12 + ((((c >> 8) & 255) * 44) >> 8), 30 + ((((c >> 16) & 255) * 52) >> 8));

  // 部品を重ねる。下の絵との境目に輪郭を入れ、縁に光と影を足す
  function merge(src, x0, y0, x1, y1, dst) {
    x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(S - 2, x1 + 1); y1 = Math.min(S - 2, y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
        const c = src[i];
        if (c) {
          dst[i] = !src[i - S] ? rimLight(c) : !src[i + S] || !src[i + 1] ? rimDark(c) : c;
        } else if (dst[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[i] = ink(n);
        }
      }
    }
  }
  function layer(fn) {
    const t = pool.pop() || new Uint32Array(N);
    const save = [cur, bx0, by0, bx1, by1];
    cur = t; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const res = { t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    [cur, bx0, by0, bx1, by1] = save;
    return res;
  }
  function place(L) {
    if (L.x1 < 0) return;
    merge(L.t, L.x0, L.y0, L.x1, L.y1, cur);
    grow(L.x0, L.y0, L.x1, L.y1);
  }
  function part(fn) {
    const L = layer(fn);
    place(L);
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    pool.push(L.t);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    place(stills[key] || (stills[key] = layer(fn)));
  }

  // 輪郭を付けない光の粒
  function glint(x, y, color, r) {
    post.push([X(x), Y(y), r || 1, hex(color)]);
  }
  function sparkle(x, y, r, color) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), n = Math.round(r * Z), c = hex(color), w = hex("#ffffff");
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) * 2 < n ? w : c, th = Math.abs(k) * 3 < n ? 2 : 1;
      post.push([px + k + 0.5, py + 0.5, th / 2, col], [px + 0.5, py + k + 0.5, th / 2, col]);
    }
    for (const [i, j] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) if (n > 3) post.push([px + i + 0.5, py + j + 0.5, 0.5, c]);
  }
  function rot(x, y, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    return [cx + (x - cx) * ca - (y - cy) * sa, cy + (x - cx) * sa + (y - cy) * ca];
  }
  function ease(t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  }

  // よく使う材質
  const GOLD = mat("5a3108 9a600f cf8f18 f2bc2c ffdc58 fff3a6 fffdea", "metal", 0.07);
  const BRASS = mat("4a2a10 7a4a12 b87a18 e0a32c ffd05a fff0b0 fffbe6", "metal", 0.08);
  const SILVER = mat("39344c 66627c 9a97b0 c4c4d8 e4e8f2 ffffff", "metal", 0.07);
  const IRON = mat("1c1826 2f2a3c 4c4860 6e6b86 9a9ab4 d2d8e6", "metal", 0.08);
  const BLACK = mat("120c16 221a2a 342c40 4c4458 6e667c", "gloss", 0);
  const RED = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ffb098", "gloss", 0);
  const CRIMSON = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ff9a80", "cloth", 0.05);
  const BLUE = mat("151b44 1d2a5e 2b4590 3a6cc4 5aa0e8 a8dcff", "cloth", 0.05);
  const GREEN = mat("0e2c22 17452e 227242 3aa34e 74cc5c c0ee8c", "cloth", 0.05);
  const SKIN = mat("6e3830 9a5444 c87c5c e8a47c ffc49a ffdcb8 fff0dc");
  const WHITE = mat("8a82a0 b4adc6 d8d3e2 efebf2 fbf7f2 ffffff");
  const WOOD = mat("2e1412 4a241c 733828 a0542c c97c3c e8ae66", "wood", 0.07);
  const PALE = mat("5a3820 8a5c30 b8864a d8ac68 efcf90 fbeabc", "wood", 0.07);

  const COAL = mat("0c0a12 1a1624 2a2638 3e3a50 58546c 7a768e", "stone", 0.07);
  const ASH = mat("6e6b86 9a9ab4 c4c4d8 e4e8f2 ffffff", "stone", 0.09);
  const END = mat("4c4860 747290 a3a5bc d2d8e6 ffffff", "metal", 0.07);
  const EMBER = mat("6e0f1e d02432 e86a1c ff9a2a ffc44a fff3a6");

  function scene(f) {
    const glow = (Math.sin(f * Math.PI / 12) + 1) / 2;
    const stick = (id, x0, y0, x1, y1, r, seed) => {
      const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
      const at = (d, o) => [x0 + ux * d + uy * o, y0 + uy * d - ux * o];
      still(id, () => {
        part(() => {
          tube(x0, y0, x1, y1, r, r, COAL);
          // 縦の割れ目
          for (let k = -2; k <= 1; k++) {
            const pts = [];
            for (let d = 1 + ((k + seed) % 3); d < len - 3; d += 4) pts.push(at(d, k * r * 0.34 + Math.sin(d * 0.9 + seed + k) * 0.7));
            curve(pts, 0.24, 0.24, mat("0c0a12 1a1624"));
          }
          // 白い灰
          for (let j = 0; j < 9; j++) {
            const d = 3 + ((j * 7 + seed * 3) % (len - 8 | 0)), o = ((j * 5 + seed) % 9 - 4) * r * 0.17;
            const q = at(d, o);
            ell(q[0], q[1], 1.6 + (j % 3) * 0.7, 0.8 + (j % 2) * 0.4, ASH, Math.atan2(uy, ux));
            for (let m = 0; m < 4; m++) {
              const s = at(d + ((m * 3 + j) % 7 - 3), o + ((m * 5 + j) % 5 - 2) * 0.8);
              dot(s[0], s[1], m % 2 ? "#c4c4d8" : "#9a9ab4", 0.8);
            }
          }
          for (let d = 2; d < len - 4; d += 0.6) {
            if ((d | 0) % 9 < 6) { const q = at(d, r * 0.55); dot(q[0], q[1], "#a3a5bc", 0.6); }
          }
        });
      });
      // 断面
      part(() => {
        const ang = Math.atan2(uy, ux);
        ell(x1, y1, r * 0.68, r + 0.3, END, ang);
        ell(x1, y1, r * 0.68 - 1.1, r - 1.1, mat("2a2638 4c4860 747290 9a9ab4"), ang);
        ell(x1 - 0.4, y1 - 0.4, r * 0.68 - 2.2, r - 2.4, BLACK, ang);
        for (let k = 0; k < 9; k++) {
          const a = k * 0.7 + seed;
          line(x1 + Math.cos(a) * 1.5, y1 + Math.sin(a) * 2, x1 + Math.cos(a) * r * 0.5, y1 + Math.sin(a) * (r - 1.6), k % 3 ? "#747290" : "#a3a5bc", 1);
        }
        const h = glow;
        ell(x1, y1, 1.8 + h, 2.4 + h, mat("46081a 76101f a3162a d02432"), ang);
        ell(x1, y1, 1 + h * 0.7, 1.5 + h * 0.7, h > 0.55 ? EMBER : mat("a3162a d02432 e86a1c ff9a2a"), ang);
        if (h > 0.6) dot(x1, y1, "#fff3a6", 0.8 + h);
        for (let k = -6; k <= -1; k++) dot(x1 + k * 0.35, y1 - r + 1.4 - k * 0.12, "#ffffff", 1);
      });
    };
    stick("s1", 11, 34, 47, 28, 7, 3);
    stick("s2", 56, 48, 22, 40, 7, 11);
    stick("s3", 12, 46, 46, 55, 7, 5);
    stick("s4", 22, 16, 54, 37, 7, 9);
    // ひび割れの赤熱
    const hot = glow > 0.5 ? "#e86a1c" : "#d02432";
    const seam = (p) => {
      for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], hot, 2);
      if (glow > 0.7) dot(p[1][0], p[1][1], "#fff3a6", 1);
    };
    seam([[18, 49], [19.4, 51.4], [21, 52], [23, 50.8], [25, 51]]);
    seam([[33, 23], [34, 25.6], [35, 26], [37, 27.6], [39, 27]]);
    // 火の粉
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 8) % 24;
      const x = [46, 23, 54, 40, 14, 33][k] + Math.sin(t * 0.45 + k * 2) * 2;
      const y = [52, 35, 31, 17, 27, 14][k] - t * 0.55;
      if (t < 14) {
        glint(x, y, t < 5 ? "#fff3a6" : t < 10 ? "#ff9a2a" : "#d02432", t < 10 ? 1 : 0.5);
        if (t < 8) glint(x, y + 0.9, "#e86a1c", 0.5);
      }
    }
    if ((f + 6) % 24 < 6) sparkle(17, 29, f % 24 < 21 ? 2 : 1.2, "#d2d8e6");
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    cur = base; bx0 = by0 = S; bx1 = by1 = -1;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    out.set(base);
    // 外周の輪郭
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1), i = y * S + x; x <= Math.min(S - 2, bx1 + 1); x++, i++) {
        if (base[i]) continue;
        const c = base[i - 1] || base[i + 1] || base[i - S] || base[i + S];
        if (c) out[i] = ink(c);
      }
    }
    for (const p of post) stamp(p[0], p[1], p[2], p[3], out);
    if (flip) for (let y = 0; y < S; y++) out.subarray(y * S, y * S + S).reverse();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return binchotan_hi;
},
function(){
const earplugs_hi = (() => {
  // 耳栓とケース　12fps・48コマ
  const G = 68, DX = 0, DY = 0;
  const S = 164, Z = S / G, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N);
  const zb = new Float32Array(N).fill(9);
  const pool = [], post = [], stills = {};
  let flip = false;
  let cur = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hexCache = {};
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  // 色の段階（暗→明）を32段に展開する
  function mat(stops, tex, amp) {
    const src = stops.split(" ").map((s) => hex("#" + s)), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = i / 31 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t));
    }
    return { r, t: tex || "", a: amp === undefined ? 0.1 : amp };
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0, s = 12345; i < 16384; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    HT[i] = (s >>> 16) / 65535 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 2, gy = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (i, j) => HT[((j & 31) * 131 + (i & 31) * 7) & 16383];
      const a = h(gx, gy) + (h(gx + 1, gy) - h(gx, gy)) * fx;
      const b = h(gx, gy + 1) + (h(gx + 1, gy + 1) - h(gx, gy + 1)) * fx;
      NT[y * 128 + x] = a + (b - a) * fy;
    }
  }
  const noise = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const grain = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];

  function shade(m, v, a, b, x, y) {
    const t = m.t, k = m.a;
    if (t) {
      if (t === "wood") v += Math.sin(b * 1.15 + noise(a * 0.3, b * 0.7) * 7) * k + noise(a * 0.5, b * 2) * k;
      else if (t === "metal") { v += noise(a * 0.15, b * 1.7) * k; if (v > 0.74) v += (v - 0.74) * 0.9; }
      else if (t === "gloss") { if (v > 0.72) v += (v - 0.72) * 1.3; }
      else if (t === "cloth") v += (((x ^ y) & 1) ? k * 0.6 : -k * 0.6) + noise(x, y * 2) * k;
      else if (t === "stone") { v += noise(x, y) * k * 2; const g = grain(x, y); if (g > 0.42) v += k * 1.6; else if (g < -0.43) v -= k * 1.8; }
      else if (t === "fur") v += noise(a * 0.7 + b * 0.2, b * 2.6) * k * 2.2;
      else if (t === "straw") v += Math.sin(b * 2.1 + noise(a * 0.4, b) * 2) * k;
      else if (t === "felt") v += grain(x, y) * k + noise(x * 2, y * 2) * k;
    }
    const i = (v * 31 + BAYER[((y & 3) << 2) | (x & 3)] + 0.5) | 0;
    return m.r[i < 0 ? 0 : i > 31 ? 31 : i];
  }
  const lite = (nx, ny, nz) => 0.2 + 0.74 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);

  const X = (x) => (x + DX + 0.5) * Z, Y = (y) => (y + DY + 0.5) * Z;
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function clipBox(x0, y0, x1, y1) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    grow(a, b, c, d);
    return [a, b, c, d];
  }

  // 立体の楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0;
    const px = X(cx), py = Y(cy), RX = Math.max(0.6, rx * Z), RY = Math.max(0.6, ry * Z), R = Math.max(RX, RY);
    const [x0, y0, x1, y1] = clipBox(px - R, py - R, px + R, py + R);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - px, dy = y + 0.5 - py;
        const u = (dx * ca + dy * sa) / RX, v = (dy * ca - dx * sa) / RY, d = u * u + v * v;
        if (d > 1) continue;
        cur[y * S + x] = shade(m, lite(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), u * RX, v * RY, x, y);
      }
    }
  }

  // 折れ線に沿った丸棒（太さは r0→r1）
  function curve(pts, r0, r1, m) {
    const n = pts.length - 1;
    let total = 0;
    const lens = [];
    for (let i = 0; i < n; i++) {
      lens.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) * Z);
      total += lens[i];
    }
    let done = 0, ux0 = S, uy0 = S, ux1 = 0, uy1 = 0;
    for (let i = 0; i < n; i++) {
      const ax = X(pts[i][0]), ay = Y(pts[i][1]), ex = X(pts[i + 1][0]) - ax, ey = Y(pts[i + 1][1]) - ay;
      const L2 = ex * ex + ey * ey || 1, len = lens[i];
      const ra = (r0 + (r1 - r0) * done / (total || 1)) * Z, rb = (r0 + (r1 - r0) * (done + len) / (total || 1)) * Z;
      const R = Math.max(ra, rb, 0.7);
      const [x0, y0, x1, y1] = clipBox(Math.min(ax, ax + ex) - R, Math.min(ay, ay + ey) - R, Math.max(ax, ax + ex) + R, Math.max(ay, ay + ey) + R);
      ux0 = Math.min(ux0, x0); uy0 = Math.min(uy0, y0); ux1 = Math.max(ux1, x1); uy1 = Math.max(uy1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x + 0.5 - ax, dy = y + 0.5 - ay;
          let t = (dx * ex + dy * ey) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = dx - ex * t, qy = dy - ey * t, r = Math.max(0.7, ra + (rb - ra) * t), d = (qx * qx + qy * qy) / (r * r);
          const k = y * S + x;
          if (d > 1 || d >= zb[k]) continue;
          zb[k] = d;
          const across = (dy * ex - dx * ey) / Math.sqrt(L2);
          cur[k] = shade(m, lite(qx / r, qy / r, Math.sqrt(1 - d)), done + len * t, across, x, y);
        }
      }
      done += len;
    }
    for (let y = uy0; y <= uy1; y++) zb.fill(9, y * S + ux0, y * S + ux1 + 1);
  }
  const tube = (x0, y0, x1, y1, r0, r1, m) => curve([[x0, y0], [x1, y1]], r0, r1, m);
  function bez(a, b, c, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }

  // 多角形。sh(x,y) で明るさ(0〜1)を指定。省略時は左上が明るい面
  function poly(p, m, sh) {
    const P = p.map((q) => [X(q[0]), Y(q[1])]);
    let mx = 1e9, my = 1e9, Mx = -1e9, My = -1e9;
    for (const q of P) { mx = Math.min(mx, q[0]); my = Math.min(my, q[1]); Mx = Math.max(Mx, q[0]); My = Math.max(My, q[1]); }
    const [, y0, , y1] = clipBox(mx, my, Mx, My);
    const w = Mx - mx || 1, h = My - my || 1, xs = [];
    for (let y = y0; y <= y1; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push(a[0] + (b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xe = Math.min(S - 2, Math.ceil(xs[i + 1] - 0.5) - 1);
        for (let x = Math.max(1, Math.ceil(xs[i] - 0.5)); x <= xe; x++) {
          const v = sh ? sh((x + 0.5) / Z - DX - 0.5, yc / Z - DY - 0.5) : 0.66 - 0.3 * ((x - mx) / w - 0.5) - 0.34 * ((y - my) / h - 0.5);
          cur[y * S + x] = shade(m, v, x - mx, y - my, x, y);
        }
      }
    }
  }
  function rect(x, y, w, h, m, sh) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], m, sh);
  }

  // 平塗りの線（w は画素の太さ）
  function line(x0, y0, x1, y1, color, w) {
    const c = hex(color), r = (w || 2) / 2;
    const ax = X(x0), ay = Y(y0), ex = X(x1) - ax, ey = Y(y1) - ay, n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let k = 0; k <= n; k++) stamp(ax + ex * k / n, ay + ey * k / n, r, c, cur);
    grow(Math.max(1, Math.floor(Math.min(ax, ax + ex) - r)), Math.max(1, Math.floor(Math.min(ay, ay + ey) - r)),
      Math.min(S - 2, Math.ceil(Math.max(ax, ax + ex) + r)), Math.min(S - 2, Math.ceil(Math.max(ay, ay + ey) + r)));
  }
  function stamp(px, py, r, c, buf) {
    const x0 = Math.round(px - r), y0 = Math.round(py - r), n = Math.max(1, Math.round(r * 2));
    for (let y = y0; y < y0 + n; y++) {
      for (let x = x0; x < x0 + n; x++) {
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, color, r) {
    const px = X(x), py = Y(y), R = r || 1;
    stamp(px, py, R, hex(color), cur);
    clipBox(px - R - 1, py - R - 1, px + R + 1, py + R + 1);
  }

  const rimLight = (c) => {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return pack(r + (((255 - r) * 60) >> 8), g + (((248 - g) * 60) >> 8), b + (((220 - b) * 50) >> 8));
  };
  const rimDark = (c) => pack(((c & 255) * 184) >> 8, (((c >> 8) & 255) * 176) >> 8, (((c >> 16) & 255) * 196) >> 8);
  const ink = (c) => pack(24 + (((c & 255) * 52) >> 8), 12 + ((((c >> 8) & 255) * 44) >> 8), 30 + ((((c >> 16) & 255) * 52) >> 8));

  // 部品を重ねる。下の絵との境目に輪郭を入れ、縁に光と影を足す
  function merge(src, x0, y0, x1, y1, dst) {
    x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(S - 2, x1 + 1); y1 = Math.min(S - 2, y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
        const c = src[i];
        if (c) {
          dst[i] = !src[i - S] ? rimLight(c) : !src[i + S] || !src[i + 1] ? rimDark(c) : c;
        } else if (dst[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[i] = ink(n);
        }
      }
    }
  }
  function layer(fn) {
    const t = pool.pop() || new Uint32Array(N);
    const save = [cur, bx0, by0, bx1, by1];
    cur = t; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const res = { t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    [cur, bx0, by0, bx1, by1] = save;
    return res;
  }
  function place(L) {
    if (L.x1 < 0) return;
    merge(L.t, L.x0, L.y0, L.x1, L.y1, cur);
    grow(L.x0, L.y0, L.x1, L.y1);
  }
  function part(fn) {
    const L = layer(fn);
    place(L);
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    pool.push(L.t);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    place(stills[key] || (stills[key] = layer(fn)));
  }

  // 輪郭を付けない光の粒
  function glint(x, y, color, r) {
    post.push([X(x), Y(y), r || 1, hex(color)]);
  }
  function sparkle(x, y, r, color) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), n = Math.round(r * Z), c = hex(color), w = hex("#ffffff");
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) * 2 < n ? w : c, th = Math.abs(k) * 3 < n ? 2 : 1;
      post.push([px + k + 0.5, py + 0.5, th / 2, col], [px + 0.5, py + k + 0.5, th / 2, col]);
    }
    for (const [i, j] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) if (n > 3) post.push([px + i + 0.5, py + j + 0.5, 0.5, c]);
  }
  function rot(x, y, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    return [cx + (x - cx) * ca - (y - cy) * sa, cy + (x - cx) * sa + (y - cy) * ca];
  }
  function ease(t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  }

  // よく使う材質
  const GOLD = mat("5a3108 9a600f cf8f18 f2bc2c ffdc58 fff3a6 fffdea", "metal", 0.07);
  const BRASS = mat("4a2a10 7a4a12 b87a18 e0a32c ffd05a fff0b0 fffbe6", "metal", 0.08);
  const SILVER = mat("39344c 66627c 9a97b0 c4c4d8 e4e8f2 ffffff", "metal", 0.07);
  const IRON = mat("1c1826 2f2a3c 4c4860 6e6b86 9a9ab4 d2d8e6", "metal", 0.08);
  const BLACK = mat("120c16 221a2a 342c40 4c4458 6e667c", "gloss", 0);
  const RED = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ffb098", "gloss", 0);
  const CRIMSON = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ff9a80", "cloth", 0.05);
  const BLUE = mat("151b44 1d2a5e 2b4590 3a6cc4 5aa0e8 a8dcff", "cloth", 0.05);
  const GREEN = mat("0e2c22 17452e 227242 3aa34e 74cc5c c0ee8c", "cloth", 0.05);
  const SKIN = mat("6e3830 9a5444 c87c5c e8a47c ffc49a ffdcb8 fff0dc");
  const WHITE = mat("8a82a0 b4adc6 d8d3e2 efebf2 fbf7f2 ffffff");
  const WOOD = mat("2e1412 4a241c 733828 a0542c c97c3c e8ae66", "wood", 0.07);
  const PALE = mat("5a3820 8a5c30 b8864a d8ac68 efcf90 fbeabc", "wood", 0.07);

  const FOAM = mat("8a2410 b4441a e86a1c ff9a2a ffc44a ffe27a", "stone", 0.055);
  const BOX = mat("151b44 1d2a5e 2b4590 3a6cc4 5aa0e8 a8dcff", "gloss", 0);
  const INNER = mat("4c4860 747290 a9a8c0 d2d8e6 ffffff");

  function scene(f) {
    const sq = f < 16 ? Math.sin(f / 16 * Math.PI) : 0;
    const bounce = f >= 16 && f < 22 ? [-2, -1, 1, 0, -1, 0][f - 16] : 0;
    let close = 0;
    if (f >= 22 && f < 30) close = ease((f - 22) / 8);
    else if (f >= 30 && f < 40) close = 1;
    else if (f >= 40) close = 1 - ease((f - 40) / 8);
    // 影
    ell(43, 60, 19, 2.5, mat("6e6b86 9a8fa8"));
    const bx = 43, by = 45;
    const lidY = by - 17 + close * 15;
    const lidRy = 6 + Math.abs(close - 0.5) * 8;
    // 奥に立つふた
    if (close < 0.5) {
      part(() => {
        ell(bx, lidY, 18, lidRy + 1, BOX);
        part(() => { ell(bx, lidY, 15, lidRy - 1.5, INNER); });
        ell(bx, lidY, 10, Math.max(1, lidRy - 4), mat("8a86a4 c4c4d8 eceef6"));
        line(bx - 11, lidY - lidRy * 0.5, bx - 6, lidY - lidRy * 0.75, "#ffffff", 2);
      });
    }
    // 丸い小箱
    const side = (y0, h) => (x, y) => {
      const u = (x - bx) / 18.5;
      return 0.52 - u * 0.3 + (Math.abs(u + 0.55) < 0.09 ? 0.34 : 0) - (y - y0) / h * 0.12;
    };
    part(() => {
      const pts = [];
      for (let k = 0; k <= 20; k++) {
        const an = k * Math.PI / 20;
        pts.push([bx - 18 * Math.cos(an), by + 7 + 7 * Math.sin(an)]);
      }
      poly([[bx - 18, by], ...pts, [bx + 18, by]], BOX, side(by, 14));
      part(() => {
        ell(bx, by, 18, 7, BOX);
        ell(bx, by + 0.4, 15.2, 5.3, mat("101434 1d2a5e 2b4590"));
        ell(bx, by + 1.6, 14, 4, mat("101434 151b44 1d2a5e"));
      });
      const rim = [];
      for (let k = 2; k <= 18; k++) {
        const an = k * Math.PI / 20;
        rim.push([bx - 17.4 * Math.cos(an), by + 4.6 + 7 * Math.sin(an)]);
      }
      curve(rim, 0.35, 0.35, BOX);
      line(bx - 12, by + 10, bx - 7, by + 11.8, "#e4f6ff", 2);
    });
    if (close >= 0.5) {
      part(() => {
        const pts = [];
        for (let k = 0; k <= 20; k++) {
          const an = k * Math.PI / 20;
          pts.push([bx - 18.5 * Math.cos(an), lidY + 3 + lidRy * Math.sin(an)]);
        }
        poly([[bx - 18.5, lidY], ...pts, [bx + 18.5, lidY]], BOX, side(lidY, 10));
        part(() => {
          ell(bx, lidY, 18.5, lidRy, BOX);
          const ring = [];
          for (let k = 0; k <= 32; k++) {
            const an = k * Math.PI / 16;
            ring.push([bx + 13 * Math.cos(an), lidY + lidRy * 0.68 * Math.sin(an)]);
          }
          curve(ring, 0.4, 0.4, mat("1d2a5e 2b4590 3a6cc4"));
          ell(bx - 7, lidY - lidRy * 0.36, 4.6, 1.3, mat("a8dcff e4f6ff ffffff"), -0.15);
        });
      });
    }
    // スポンジの耳栓
    const plug = (x, y, ang, k) => {
      part(() => {
        const r = 7.2 - k * 2.8, len = 15 + k * 4;
        const ux = Math.cos(ang), uy = Math.sin(ang);
        const x0 = x - ux * len / 2, y0 = y - uy * len / 2, x1 = x + ux * len / 2, y1 = y + uy * len / 2;
        curve([[x0, y0], [x1, y1]], r * 1.1, r * 0.8, FOAM);
        for (let j = 0; j < 22; j++) {
          const d = ((j * 7) % 23) / 23 - 0.5, o = (((j * 11) % 13) / 13 - 0.5) * r * 1.4;
          dot(x + ux * d * len - uy * o, y + uy * d * len + ux * o, j % 3 ? "#b4441a" : "#ffe27a", 0.8);
        }
        // 縮んだしわ
        if (k > 0.3) {
          for (const d of [-0.25, 0.05, 0.3]) {
            const cx = x + ux * d * len, cy = y + uy * d * len;
            curve(bez([cx - uy * r * 0.8, cy + ux * r * 0.8], [cx + ux * 1.6, cy + uy * 1.6], [cx + uy * r * 0.8, cy - ux * r * 0.8], 6), 0.3, 0.3, mat("8a2410 b4441a"));
          }
        }
      });
    };
    plug(15, 24 + bounce, -1.15, sq);
    plug(20, 47 + bounce, -0.55, sq);
    if (sq > 0.3) {
      for (const d of [-1, 1]) {
        line(15 + d * 11, 22, 15 + d * 8, 23, "#2f2a3c", 2);
        line(15 + d * 11, 28, 15 + d * 8, 27, "#2f2a3c", 2);
      }
    }
    if (f >= 18 && f < 24) sparkle(24, 13, f < 21 ? 3 : 1.2, "#ffd447");
    if (f >= 30 && f < 36) sparkle(56, 33, f < 33 ? 3 : 1.2, "#ffd447");
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    cur = base; bx0 = by0 = S; bx1 = by1 = -1;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    out.set(base);
    // 外周の輪郭
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1), i = y * S + x; x <= Math.min(S - 2, bx1 + 1); x++, i++) {
        if (base[i]) continue;
        const c = base[i - 1] || base[i + 1] || base[i - S] || base[i + S];
        if (c) out[i] = ink(c);
      }
    }
    for (const p of post) stamp(p[0], p[1], p[2], p[3], out);
    if (flip) for (let y = 0; y < S; y++) out.subarray(y * S, y * S + S).reverse();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return earplugs_hi;
},
function(){
const fly_swatter_hi = (() => {
  // はえ叩き　12fps・48コマ
  const G = 76, DX = 4, DY = 4;
  const S = 164, Z = S / G, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N);
  const zb = new Float32Array(N).fill(9);
  const pool = [], post = [], stills = {};
  let flip = false;
  let cur = base, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hexCache = {};
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return c;
  }
  // 色の段階（暗→明）を32段に展開する
  function mat(stops, tex, amp) {
    const src = stops.split(" ").map((s) => hex("#" + s)), r = new Uint32Array(32);
    for (let i = 0; i < 32; i++) {
      const f = i / 31 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      r[i] = pack(
        Math.round((a & 255) + ((b & 255) - (a & 255)) * t),
        Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t),
        Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t));
    }
    return { r, t: tex || "", a: amp === undefined ? 0.1 : amp };
  }

  // 質感用の乱数表
  const HT = new Float32Array(16384), NT = new Float32Array(16384);
  for (let i = 0, s = 12345; i < 16384; i++) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    HT[i] = (s >>> 16) / 65535 - 0.5;
  }
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 2, gy = y >> 2, fx = (x & 3) / 4, fy = (y & 3) / 4;
      const h = (i, j) => HT[((j & 31) * 131 + (i & 31) * 7) & 16383];
      const a = h(gx, gy) + (h(gx + 1, gy) - h(gx, gy)) * fx;
      const b = h(gx, gy + 1) + (h(gx + 1, gy + 1) - h(gx, gy + 1)) * fx;
      NT[y * 128 + x] = a + (b - a) * fy;
    }
  }
  const noise = (x, y) => NT[((y & 127) << 7) | (x & 127)];
  const grain = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  const BAYER = [-0.47, 0.03, -0.34, 0.16, 0.28, -0.22, 0.41, -0.09, -0.28, 0.22, -0.41, 0.09, 0.47, -0.03, 0.34, -0.16];

  function shade(m, v, a, b, x, y) {
    const t = m.t, k = m.a;
    if (t) {
      if (t === "wood") v += Math.sin(b * 1.15 + noise(a * 0.3, b * 0.7) * 7) * k + noise(a * 0.5, b * 2) * k;
      else if (t === "metal") { v += noise(a * 0.15, b * 1.7) * k; if (v > 0.74) v += (v - 0.74) * 0.9; }
      else if (t === "gloss") { if (v > 0.72) v += (v - 0.72) * 1.3; }
      else if (t === "cloth") v += (((x ^ y) & 1) ? k * 0.6 : -k * 0.6) + noise(x, y * 2) * k;
      else if (t === "stone") { v += noise(x, y) * k * 2; const g = grain(x, y); if (g > 0.42) v += k * 1.6; else if (g < -0.43) v -= k * 1.8; }
      else if (t === "fur") v += noise(a * 0.7 + b * 0.2, b * 2.6) * k * 2.2;
      else if (t === "straw") v += Math.sin(b * 2.1 + noise(a * 0.4, b) * 2) * k;
      else if (t === "felt") v += grain(x, y) * k + noise(x * 2, y * 2) * k;
    }
    const i = (v * 31 + BAYER[((y & 3) << 2) | (x & 3)] + 0.5) | 0;
    return m.r[i < 0 ? 0 : i > 31 ? 31 : i];
  }
  const lite = (nx, ny, nz) => 0.2 + 0.74 * (-0.45 * nx - 0.55 * ny + 0.7 * nz);

  const X = (x) => (x + DX + 0.5) * Z, Y = (y) => (y + DY + 0.5) * Z;
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function clipBox(x0, y0, x1, y1) {
    const a = Math.max(1, Math.floor(x0)), b = Math.max(1, Math.floor(y0));
    const c = Math.min(S - 2, Math.ceil(x1)), d = Math.min(S - 2, Math.ceil(y1));
    grow(a, b, c, d);
    return [a, b, c, d];
  }

  // 立体の楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = ang ? Math.cos(ang) : 1, sa = ang ? Math.sin(ang) : 0;
    const px = X(cx), py = Y(cy), RX = Math.max(0.6, rx * Z), RY = Math.max(0.6, ry * Z), R = Math.max(RX, RY);
    const [x0, y0, x1, y1] = clipBox(px - R, py - R, px + R, py + R);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - px, dy = y + 0.5 - py;
        const u = (dx * ca + dy * sa) / RX, v = (dy * ca - dx * sa) / RY, d = u * u + v * v;
        if (d > 1) continue;
        cur[y * S + x] = shade(m, lite(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), u * RX, v * RY, x, y);
      }
    }
  }

  // 折れ線に沿った丸棒（太さは r0→r1）
  function curve(pts, r0, r1, m) {
    const n = pts.length - 1;
    let total = 0;
    const lens = [];
    for (let i = 0; i < n; i++) {
      lens.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) * Z);
      total += lens[i];
    }
    let done = 0, ux0 = S, uy0 = S, ux1 = 0, uy1 = 0;
    for (let i = 0; i < n; i++) {
      const ax = X(pts[i][0]), ay = Y(pts[i][1]), ex = X(pts[i + 1][0]) - ax, ey = Y(pts[i + 1][1]) - ay;
      const L2 = ex * ex + ey * ey || 1, len = lens[i];
      const ra = (r0 + (r1 - r0) * done / (total || 1)) * Z, rb = (r0 + (r1 - r0) * (done + len) / (total || 1)) * Z;
      const R = Math.max(ra, rb, 0.7);
      const [x0, y0, x1, y1] = clipBox(Math.min(ax, ax + ex) - R, Math.min(ay, ay + ey) - R, Math.max(ax, ax + ex) + R, Math.max(ay, ay + ey) + R);
      ux0 = Math.min(ux0, x0); uy0 = Math.min(uy0, y0); ux1 = Math.max(ux1, x1); uy1 = Math.max(uy1, y1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x + 0.5 - ax, dy = y + 0.5 - ay;
          let t = (dx * ex + dy * ey) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = dx - ex * t, qy = dy - ey * t, r = Math.max(0.7, ra + (rb - ra) * t), d = (qx * qx + qy * qy) / (r * r);
          const k = y * S + x;
          if (d > 1 || d >= zb[k]) continue;
          zb[k] = d;
          const across = (dy * ex - dx * ey) / Math.sqrt(L2);
          cur[k] = shade(m, lite(qx / r, qy / r, Math.sqrt(1 - d)), done + len * t, across, x, y);
        }
      }
      done += len;
    }
    for (let y = uy0; y <= uy1; y++) zb.fill(9, y * S + ux0, y * S + ux1 + 1);
  }
  const tube = (x0, y0, x1, y1, r0, r1, m) => curve([[x0, y0], [x1, y1]], r0, r1, m);
  function bez(a, b, c, n) {
    const p = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }

  // 多角形。sh(x,y) で明るさ(0〜1)を指定。省略時は左上が明るい面
  function poly(p, m, sh) {
    const P = p.map((q) => [X(q[0]), Y(q[1])]);
    let mx = 1e9, my = 1e9, Mx = -1e9, My = -1e9;
    for (const q of P) { mx = Math.min(mx, q[0]); my = Math.min(my, q[1]); Mx = Math.max(Mx, q[0]); My = Math.max(My, q[1]); }
    const [, y0, , y1] = clipBox(mx, my, Mx, My);
    const w = Mx - mx || 1, h = My - my || 1, xs = [];
    for (let y = y0; y <= y1; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const a = P[i], b = P[j];
        if ((a[1] > yc) !== (b[1] > yc)) xs.push(a[0] + (b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xe = Math.min(S - 2, Math.ceil(xs[i + 1] - 0.5) - 1);
        for (let x = Math.max(1, Math.ceil(xs[i] - 0.5)); x <= xe; x++) {
          const v = sh ? sh((x + 0.5) / Z - DX - 0.5, yc / Z - DY - 0.5) : 0.66 - 0.3 * ((x - mx) / w - 0.5) - 0.34 * ((y - my) / h - 0.5);
          cur[y * S + x] = shade(m, v, x - mx, y - my, x, y);
        }
      }
    }
  }
  function rect(x, y, w, h, m, sh) {
    const a = x - 0.5, b = y - 0.5;
    poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], m, sh);
  }

  // 平塗りの線（w は画素の太さ）
  function line(x0, y0, x1, y1, color, w) {
    const c = hex(color), r = (w || 2) / 2;
    const ax = X(x0), ay = Y(y0), ex = X(x1) - ax, ey = Y(y1) - ay, n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let k = 0; k <= n; k++) stamp(ax + ex * k / n, ay + ey * k / n, r, c, cur);
    grow(Math.max(1, Math.floor(Math.min(ax, ax + ex) - r)), Math.max(1, Math.floor(Math.min(ay, ay + ey) - r)),
      Math.min(S - 2, Math.ceil(Math.max(ax, ax + ex) + r)), Math.min(S - 2, Math.ceil(Math.max(ay, ay + ey) + r)));
  }
  function stamp(px, py, r, c, buf) {
    const x0 = Math.round(px - r), y0 = Math.round(py - r), n = Math.max(1, Math.round(r * 2));
    for (let y = y0; y < y0 + n; y++) {
      for (let x = x0; x < x0 + n; x++) {
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
      }
    }
  }
  function dot(x, y, color, r) {
    const px = X(x), py = Y(y), R = r || 1;
    stamp(px, py, R, hex(color), cur);
    clipBox(px - R - 1, py - R - 1, px + R + 1, py + R + 1);
  }

  const rimLight = (c) => {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return pack(r + (((255 - r) * 60) >> 8), g + (((248 - g) * 60) >> 8), b + (((220 - b) * 50) >> 8));
  };
  const rimDark = (c) => pack(((c & 255) * 184) >> 8, (((c >> 8) & 255) * 176) >> 8, (((c >> 16) & 255) * 196) >> 8);
  const ink = (c) => pack(24 + (((c & 255) * 52) >> 8), 12 + ((((c >> 8) & 255) * 44) >> 8), 30 + ((((c >> 16) & 255) * 52) >> 8));

  // 部品を重ねる。下の絵との境目に輪郭を入れ、縁に光と影を足す
  function merge(src, x0, y0, x1, y1, dst) {
    x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(S - 2, x1 + 1); y1 = Math.min(S - 2, y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
        const c = src[i];
        if (c) {
          dst[i] = !src[i - S] ? rimLight(c) : !src[i + S] || !src[i + 1] ? rimDark(c) : c;
        } else if (dst[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[i] = ink(n);
        }
      }
    }
  }
  function layer(fn) {
    const t = pool.pop() || new Uint32Array(N);
    const save = [cur, bx0, by0, bx1, by1];
    cur = t; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    const res = { t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    [cur, bx0, by0, bx1, by1] = save;
    return res;
  }
  function place(L) {
    if (L.x1 < 0) return;
    merge(L.t, L.x0, L.y0, L.x1, L.y1, cur);
    grow(L.x0, L.y0, L.x1, L.y1);
  }
  function part(fn) {
    const L = layer(fn);
    place(L);
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    pool.push(L.t);
  }
  // 動かない部品は一度だけ描いて使い回す
  function still(key, fn) {
    place(stills[key] || (stills[key] = layer(fn)));
  }

  // 輪郭を付けない光の粒
  function glint(x, y, color, r) {
    post.push([X(x), Y(y), r || 1, hex(color)]);
  }
  function sparkle(x, y, r, color) {
    const px = Math.round(X(x)), py = Math.round(Y(y)), n = Math.round(r * Z), c = hex(color), w = hex("#ffffff");
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) * 2 < n ? w : c, th = Math.abs(k) * 3 < n ? 2 : 1;
      post.push([px + k + 0.5, py + 0.5, th / 2, col], [px + 0.5, py + k + 0.5, th / 2, col]);
    }
    for (const [i, j] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) if (n > 3) post.push([px + i + 0.5, py + j + 0.5, 0.5, c]);
  }
  function rot(x, y, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    return [cx + (x - cx) * ca - (y - cy) * sa, cy + (x - cx) * sa + (y - cy) * ca];
  }
  function ease(t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  }

  // よく使う材質
  const GOLD = mat("5a3108 9a600f cf8f18 f2bc2c ffdc58 fff3a6 fffdea", "metal", 0.07);
  const BRASS = mat("4a2a10 7a4a12 b87a18 e0a32c ffd05a fff0b0 fffbe6", "metal", 0.08);
  const SILVER = mat("39344c 66627c 9a97b0 c4c4d8 e4e8f2 ffffff", "metal", 0.07);
  const IRON = mat("1c1826 2f2a3c 4c4860 6e6b86 9a9ab4 d2d8e6", "metal", 0.08);
  const BLACK = mat("120c16 221a2a 342c40 4c4458 6e667c", "gloss", 0);
  const RED = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ffb098", "gloss", 0);
  const CRIMSON = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ff9a80", "cloth", 0.05);
  const BLUE = mat("151b44 1d2a5e 2b4590 3a6cc4 5aa0e8 a8dcff", "cloth", 0.05);
  const GREEN = mat("0e2c22 17452e 227242 3aa34e 74cc5c c0ee8c", "cloth", 0.05);
  const SKIN = mat("6e3830 9a5444 c87c5c e8a47c ffc49a ffdcb8 fff0dc");
  const WHITE = mat("8a82a0 b4adc6 d8d3e2 efebf2 fbf7f2 ffffff");
  const WOOD = mat("2e1412 4a241c 733828 a0542c c97c3c e8ae66", "wood", 0.07);
  const PALE = mat("5a3820 8a5c30 b8864a d8ac68 efcf90 fbeabc", "wood", 0.07);

  const MESH = mat("0e2c22 17452e 227242 3aa34e 74cc5c c0ee8c", "gloss", 0);
  const WING = mat("8a86a4 c9c1d4 e9e4ee ffffff");
  const FLY = mat("120c16 221a2a 2f2a3c 4c4860 747290", "fur", 0.1);

  function scene(f) {
    const up = -1.95, down = -3.12;
    let a, hit = false;
    if (f < 14) a = up + Math.sin(f / 14 * Math.PI) * 0.12;
    else if (f < 20) a = up + 0.25 * ease((f - 14) / 6);
    else if (f < 24) a = up + 0.25 + (down - up - 0.25) * [0.25, 0.6, 1, 1][f - 20];
    else if (f < 32) a = down + (f % 2 && f < 27 ? 0.05 : 0);
    else a = down + (up - down) * ease((f - 32) / 14);
    if (f >= 46) a = up;
    if (f >= 22 && f < 27) hit = true;
    const px = 55, py = 51;
    const ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
    const P = (d, s) => [px + ux * d + vx * s, py + uy * d + vy * s];
    // 長い柄
    part(() => {
      const m = P(24, 0), e = P(-6, 0);
      tube(px, py, m[0], m[1], 1.6, 1.3, SILVER);
      part(() => {
        curve([e, [px, py]], 3.5, 2.7, GREEN);
        for (let d = -4.4; d < 0; d += 1.5) { const q = P(d, -2.8), r = P(d - 0.8, 2.8); line(q[0], q[1], r[0], r[1], "#0e2c22", 1); }
        const h = P(-5.4, 0); ell(h[0], h[1], 1, 1, BLACK);
      });
    });
    // 網の平板
    part(() => {
      poly([P(22, -5), P(26, -10), P(44, -10), P(46, -8), P(46, 8), P(44, 10), P(26, 10), P(22, 5)], MESH, (x, y) => {
        const d = (x - px) * ux + (y - py) * uy, s = (x - px) * vx + (y - py) * vy;
        if (d < 26 || d > 43 || Math.abs(s) > 7.4) return 0.62 - s * 0.028;
        const i = ((d % 2.7) + 2.7) % 2.7, j = ((s % 2.7) + 2.7) % 2.7;
        if (i < 0.8 || j < 0.8) return 0.66 - s * 0.024 + (i < 0.4 || j < 0.4 ? 0.14 : 0);
        return 0.14;
      });
      for (const s of [-7.6, 7.6]) { const q = P(26, s), r = P(43, s); line(q[0], q[1], r[0], r[1], "#17452e", 1); }
      for (const s of [-2.6, 2.6]) { const q = P(23.6, s); ell(q[0], q[1], 0.9, 0.9, SILVER); }
    });
    // 蠅
    let fx = 15, fy = 49;
    if (f >= 18 && f < 24) { const t = ease((f - 18) / 5); fx = 15 - t * 4; fy = 49 - t * 37; }
    else if (f >= 24 && f < 34) { fx = 11 + Math.sin(f * 0.9) * 3; fy = 12 + Math.cos(f * 1.3) * 2; }
    else if (f >= 34) { const t = ease((f - 34) / 14); fx = 11 + t * 4 + Math.sin(t * Math.PI * 3) * 6; fy = 12 + t * 37; }
    else { fx = 15 + Math.sin(f * Math.PI / 7) * 3; fy = 49 + Math.sin(f * Math.PI / 3.5) * 2; }
    const fl = f % 2;
    part(() => {
      const w = fl ? -0.9 : -0.3;
      for (const q of [[-4, -3 + fl, -w * 0.8], [3, -4 + fl, w]]) {
        ell(fx + q[0], fy + q[1], 3.7, 2.1, WING, q[2]);
        line(fx + q[0] * 0.3, fy + q[1] * 0.4, fx + q[0] * 1.6, fy + q[1] * 1.25, "#8a86a4", 1);
      }
    });
    for (let k = -1; k <= 1; k++) curve([[fx + k * 1.6, fy + 2], [fx + k * 2.6, fy + 3.6], [fx + k * 3 + 0.8, fy + 4.6]], 0.32, 0.25, BLACK);
    part(() => {
      ell(fx + 0.6, fy, 3.6, 3, FLY);
      line(fx + 1, fy - 2.6, fx + 1.4, fy + 2.6, "#747290", 1);
      line(fx + 2.6, fy - 2, fx + 2.8, fy + 2, "#747290", 1);
      part(() => { ell(fx - 3, fy - 0.8, 2.3, 2.3, FLY); });
      for (const d of [-4.2, -2]) { ell(fx + d, fy - 1.8, 1.05, 1.2, RED); dot(fx + d - 0.4, fy - 2.3, "#ffb098", 0.8); }
    });
    // 逃げ跡
    if (f >= 20 && f < 28) {
      for (let k = 0; k < 27; k++) if (k % 9 < 5) glint(14 - Math.sin(k / 27 * Math.PI) * 5, fy + 8 + k, "#747290", 1);
    }
    // 衝撃
    if (hit) {
      const r = f - 21;
      for (const q of [[-1, -1], [0, -1.2], [-1.3, 0.1], [-0.8, 0.8]]) {
        line(15 + q[0] * (7 + r * 0.5), 49 + q[1] * (7 + r * 0.5), 15 + q[0] * (9.4 + r * 0.5), 49 + q[1] * (9.4 + r * 0.5), "#ffd447", 3);
      }
      sparkle(14, 50, 6 - r, "#fff3a6");
    }
    // 振りの残像
    if (f >= 21 && f < 24) {
      for (let k = 0; k < 40; k++) {
        const q = a + 0.15 + k * 0.017;
        glint(px + Math.cos(q) * 44, py + Math.sin(q) * 44, "#c0ee8c", k < 26 ? 1 : 0.5);
        glint(px + Math.cos(q) * 31, py + Math.sin(q) * 31, "#74cc5c", k < 20 ? 1 : 0.5);
      }
    }
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    cur = base; bx0 = by0 = S; bx1 = by1 = -1;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    out.set(base);
    // 外周の輪郭
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1), i = y * S + x; x <= Math.min(S - 2, bx1 + 1); x++, i++) {
        if (base[i]) continue;
        const c = base[i - 1] || base[i + 1] || base[i - S] || base[i + S];
        if (c) out[i] = ink(c);
      }
    }
    for (const p of post) stamp(p[0], p[1], p[2], p[3], out);
    if (flip) for (let y = 0; y < S; y++) out.subarray(y * S, y * S + S).reverse();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fly_swatter_hi;
}
]);
