window.pixelBatch("5071-hi",[
function(){
const arrow_rain_hi = (() => {
  // 降り注ぐ矢の雨　12fps・48コマ
  const G = 76, DX = 4, DY = 3;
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

  const SOIL = mat("2a1410 4a241c 733828 8a5434 a87448", "stone", 0.11);
  const DUST = mat("6a4420 9c6b30 c8964a e6bd6c f8e09a", "felt", 0.1);
  const FLETCH = { c: CRIMSON, h: BLUE, H: GREEN, d: CRIMSON };

  function scene(f) {
    // 地面
    still("ground", () => {
      part(() => {
        ell(34, 57, 29, 6.2, SOIL);
        for (let x = 8; x < 62; x += 5) {
          const y = 57 + (x % 3);
          ell(x + 1, y, 1.3, 0.8, PALE);
          ell(x + 3, 60 - (x % 2), 0.9, 0.6, SOIL);
          line(x, y + 1, x + 3, y + 1.2, "#2a1410", 1);
        }
        for (const x of [12, 30, 55]) for (const d of [-1, 0, 1]) curve([[x + d * 0.6, 55], [x + d * 1.8, 52.4 + Math.abs(d)]], 0.35, 0.2, GREEN);
      });
    });
    const ux = 0.42, uy = 0.91;
    const arrow = (tx, ty, buried, shake, fl) => {
      part(() => {
        const ex = tx - ux * 20 + shake, ey = ty - uy * 20;
        const sx = tx - ux * (buried ? 3 : 0), sy = ty - uy * (buried ? 3 : 0);
        tube(ex, ey, sx, sy, 0.7, 0.7, PALE);
        if (!buried) {
          poly([[tx + 1.6, ty + 3.4], [tx - 3.6, ty - 1.8], [tx - ux * 3, ty - uy * 3], [tx + 3, ty - 3.6]], SILVER);
          line(tx - ux * 2.6, ty - uy * 2.6, tx + 1.2, ty + 2.6, "#66627c", 1);
        }
        const vane = (s, m) => poly([
          [ex - ux * 0.6, ey - uy * 0.6], [ex + ux * 0.8 - uy * s, ey + uy * 0.8 + ux * s],
          [ex + ux * 6.4 - uy * s, ey + uy * 6.4 + ux * s], [ex + ux * 5.6, ey + uy * 5.6]], m, () => s > 0 ? 0.68 : 0.82);
        vane(2.6, FLETCH[fl]);
        vane(-2.6, WHITE);
        for (let k = 1.4; k < 6; k += 1.5) {
          line(ex + ux * k, ey + uy * k, ex + ux * (k + 0.9) - uy * 2.2, ey + uy * (k + 0.9) + ux * 2.2, "#4a241c", 1);
          line(ex + ux * k, ey + uy * k, ex + ux * (k + 0.9) + uy * 2.2, ey + uy * (k + 0.9) - ux * 2.2, "#b4adc6", 1);
        }
        ell(ex, ey, 0.9, 0.9, GOLD);
      });
    };
    const list = [[23, 57], [43, 55], [32, 59], [52, 58], [37, 56], [49, 60], [27, 55], [46, 58], [40, 60]]
      .map((q, i) => ({ x: q[0], y: q[1], o: (i * 16 + i / 3 | 0) % 48, c: "chHchdhcH"[i] }));
    const order = list.slice().sort((a, b) => a.y - b.y);
    for (const q of order) {
      const t = (f - q.o + 48 + 12) % 48;
      if (t >= 16 && t < 36) {
        const s = t < 22 ? [2, -2, 1, -1, 1, 0][t - 16] : 0;
        arrow(q.x, q.y, true, s, q.c);
        line(q.x - 3, q.y, q.x + 2, q.y, "#2a1410", 2);
        line(q.x - 3.4, q.y + 1, q.x - 1, q.y + 1.2, "#a87448", 1);
      }
    }
    for (const q of order) {
      const t = (f - q.o + 48 + 12) % 48;
      if (t < 16) {
        const d = (16 - t) * 1.9;
        const x = q.x - ux * d, y = q.y - uy * d;
        arrow(x, y, false, 0, q.c);
        for (let k = 0; k < 14; k++) glint(x - ux * (22 + k * 0.6), y - uy * (22 + k * 0.6), "#a3a5bc", k < 8 ? 1 : 0.5);
      }
    }
    // 土煙
    for (const q of list) {
      const t = (f - q.o + 48 + 12) % 48 - 16;
      if (t >= 0 && t < 8) {
        const r = 3.4 - t * 0.3;
        for (const d of [-1, 1]) {
          part(() => {
            const x = q.x + d * (3 + t * 0.9), y = q.y - 1 - t * 0.35;
            ell(x, y, r * 0.95, r * 0.9, DUST);
            ell(x + d * r * 0.7, y + r * 0.3, r * 0.6, r * 0.55, DUST);
          });
        }
        if (t < 3) {
          glint(q.x - 2, q.y - 6 - t, "#f8e09a", 1); glint(q.x + 4, q.y - 5 - t, "#e6bd6c", 1);
          sparkle(q.x, q.y - 1, 2 - t / 2, "#fff3a6");
        }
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
return arrow_rain_hi;
},
function(){
const orbiting_rocks_hi = (() => {
  // 周回する岩の盾　12fps・48コマ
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

  const ROCK = mat("1e1418 3a2420 5c3a2c 82563a a87850 d0a070 f0cc9c", "stone", 0.09);
  const ROCKB = mat("1a121a 2e1e22 44302c 5c4034 785440 926c50", "stone", 0.09);
  const CORE = mat("e8aa28 ffd447 ffe27a fff3a6 fffbe4 ffffff");

  function scene(f) {
    const rotA = f * Math.PI * 2 / 48;
    const tilt = -0.18;
    const orbit = (a) => rot(34 + 25 * Math.cos(a), 34 + 11 * Math.sin(a), 34, 34, tilt);
    const ring = (front) => {
      for (let k = 0; k < 440; k++) {
        const a = k * Math.PI * 2 / 440;
        if ((Math.sin(a) >= 0) !== front) continue;
        const q = orbit(a);
        const lit = ((k / 2 - f * 55 / 12) % 55 + 55) % 55 < 8;
        glint(q[0], q[1] - 0.1, lit ? "#ffffff" : "#fff3a6", 1);
        glint(q[0], q[1] + 0.8, lit ? "#fff3a6" : "#f8e09a", 1);
        if (front && !lit) glint(q[0], q[1] + 1.4, "#e6bd6c", 0.5);
      }
    };
    const rocks = [];
    for (let k = 0; k < 6; k++) {
      const a = rotA + k * Math.PI / 3 + 0.25;
      rocks.push({ k, a, z: Math.sin(a), q: orbit(a) });
    }
    rocks.sort((m, n) => m.z - n.z);
    const rock = (o) => {
      const s = 6 + o.z * 2.2, x = o.q[0], y = o.q[1] + Math.sin(rotA * 3 + o.k * 2);
      const shapes = [
        [[-1, -0.3], [-0.4, -1], [0.6, -0.8], [1, 0.1], [0.5, 0.9], [-0.6, 0.8]],
        [[-0.9, -0.7], [0.2, -1], [1, -0.3], [0.7, 0.7], [-0.2, 1], [-1, 0.3]],
        [[-1, 0], [-0.5, -0.9], [0.4, -1], [0.9, -0.4], [0.8, 0.6], [-0.4, 0.9]]
      ];
      const sh = shapes[o.k % 3].map((p) => [x + p[0] * s * 1.05, y + p[1] * s]);
      const m = o.z < -0.3 ? ROCKB : ROCK;
      const c = [x - s * 0.15, y - s * 0.12];
      part(() => {
        // 面ごとに明るさを変えた多面体
        for (let i = 0; i < sh.length; i++) {
          const p = sh[i], n = sh[(i + 1) % sh.length];
          const nx = (p[0] + n[0]) / 2 - x, ny = (p[1] + n[1]) / 2 - y, d = Math.hypot(nx, ny) || 1;
          const l = 0.55 - (nx / d) * 0.2 - (ny / d) * 0.3;
          poly([c, p, n], m, () => l);
          line(c[0], c[1], p[0] * 0.86 + c[0] * 0.14, p[1] * 0.86 + c[1] * 0.14, i < 3 ? "#d0a070" : "#3a2420", 1);
        }
        line(x - s * 0.1, y + s * 0.1, x + s * 0.2, y + s * 0.34, "#1e1418", 1);
        line(x + s * 0.2, y + s * 0.34, x + s * 0.14, y + s * 0.6, "#1e1418", 1);
        dot(x - s * 0.42, y - s * 0.6, "#f8e09a", 1.6);
      });
      for (let j = 0; j < 8; j++) {
        const t = (f + j * 1.5 + o.k * 5) % 12;
        const gx = x - 3.4 + j + Math.sin(j * 3) * 0.6, gy = y + s + 1 + t * 0.8;
        if (t < 9) glint(gx, gy, t < 4 ? "#e6bd6c" : "#c8964a", t < 5 ? 1 : 0.5);
      }
    };
    ring(false);
    for (const o of rocks) if (o.z < 0) rock(o);
    // 中心の光
    const pl = Math.sin(f * Math.PI / 6);
    part(() => {
      ell(34, 34, 7.6 + pl * 0.8, 7.6 + pl * 0.8, mat("b87a18 e8aa28 ffd447 ffe27a fff3a6"));
      ell(33.4, 33.4, 5 + pl * 0.6, 5 + pl * 0.6, CORE);
    });
    sparkle(34, 34, 3.4 + pl, "#fff3a6");
    for (let k = 0; k < 16; k++) {
      const a = k * Math.PI / 8 - rotA / 2;
      const r = 11 + ((f + k * 2) % 6);
      glint(34 + Math.cos(a) * r, 34 + Math.sin(a) * r * 0.9, "#ffd447", k % 2 ? 0.5 : 1);
    }
    ring(true);
    for (const o of rocks) if (o.z >= 0) rock(o);
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 12) % 48;
      if (t < 10) sparkle([12, 55, 20, 49][k], [15, 19, 53, 55][k], t < 5 ? 2 : 1.2, "#ffd447");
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
return orbiting_rocks_hi;
},
function(){
const kei_truck_hi = (() => {
  // 白い軽トラック　12fps・48コマ
  const G = 72, DX = 1, DY = 2;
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

  const BODY = mat("66627c 8a86a4 b4b2c8 dcdce8 f4f4fa ffffff", "gloss", 0);
  const GLASS = mat("2b4590 3a6cc4 5aa0e8 a8dcff e4f6ff", "gloss", 0);
  const TIRE = mat("0c0a12 1a1624 2f2a3c 4c4860 6e6b86");
  const RADISH = mat("8a82a0 b4adc6 d8d3e2 f4f2ee fbf9f4 ffffff", "straw", 0.035);
  const LEAF = mat("0e2c22 17452e 227242 3aa34e 74cc5c c0ee8c");

  function scene(f) {
    const b = [0, 1, 1, 0, 0, -1, 0, 0][f % 8];
    const hop = [0, -2, -4, -5, -4, -2, 0, 1, 0, 0, 0, 0][f % 12];
    // 大根
    const daikon = (x, y) => {
      part(() => {
        for (const q of [[9, -9], [11.4, -3], [5, -9.4]]) {
          curve(bez([x + 3, y - 2.4], [x + q[0] * 0.5 + 2, y + q[1] * 0.9], [x + q[0], y + q[1]], 8), 0.8, 1.9, LEAF);
          line(x + 3.6, y - 3, x + q[0], y + q[1], "#c0ee8c", 1);
        }
      });
      part(() => {
        curve([[x - 11.4, y + 1.2], [x - 8, y + 0.6], [x + 3, y - 2]], 0.6, 3.6, RADISH);
        for (const d of [-6, -3, -0.6]) curve(bez([x + d, y - 2.6], [x + d + 0.7, y - 1.4], [x + d + 0.6, y], 4), 0.2, 0.2, mat("9a8fa8 c9c1d4"));
      });
    };
    daikon(48, 34 + b + hop);
    daikon(51, 39 + b + Math.round(hop / 2));
    daikon(43, 40 + b);
    // 車台
    part(() => { rect(10, 49 + b, 52, 4, IRON); });
    // 荷台
    part(() => {
      rect(30, 40 + b, 33, 10, BODY, (x, y) => {
        const d = y - (40 + b);
        return d < 0.6 ? 1 : d < 2.6 ? 0.84 : d < 8 ? 0.72 - (d - 2.6) * 0.02 : 0.46;
      });
      line(31, 43 + b, 62, 43 + b, "#8a86a4", 1);
      line(31, 46 + b, 61, 46 + b, "#b4b2c8", 2);
      for (const x of [41, 51]) { line(x, 42.4 + b, x, 48.4 + b, "#8a86a4", 1); line(x + 0.6, 42.4 + b, x + 0.6, 48.4 + b, "#ffffff", 1); }
      for (const x of [33, 57]) { line(x, 41 + b, x + 2, 41 + b, "#4c4860", 2); }
      rect(61, 43 + b, 2, 4, RED);
    });
    // 運転台
    part(() => {
      poly([[6, 34 + b], [10, 19 + b], [11.6, 17 + b], [14, 16 + b], [29, 16 + b], [29, 50 + b], [6, 50 + b]], BODY, (x, y) => {
        const d = y - b;
        return d < 18.4 ? 0.98 : d < 35 ? 0.82 - (x - 6) * 0.006 : d < 36 ? 0.98 : d < 45 ? 0.72 - (d - 36) * 0.012 : 0.44;
      });
      line(27.6, 19 + b, 27.6, 48 + b, "#b4b2c8", 2);
    });
    // 窓と運転席
    part(() => {
      poly([[10, 32 + b], [13, 20 + b], [24, 20 + b], [24, 32 + b]], GLASS, (x, y) => {
        const s = (x + y - b) % 13;
        return (s < 2 || (s > 3 && s < 4)) && x < 21 ? 0.98 : 0.66 - (y - b - 20) * 0.022;
      });
      poly([[18.6, 32 + b], [19.4, 27.4 + b], [22.6, 27 + b], [23.4, 32 + b]], BLUE, () => 0.34);
      ell(21, 25.6 + b, 2, 2.2, SKIN);
      ell(21, 24.2 + b, 2.3, 1.3, mat("120c16 2f2a3c 4c4860"));
      curve(bez([14.6, 32 + b], [15, 28 + b], [18, 29 + b], 6), 0.55, 0.55, IRON);
    });
    line(15, 34.4 + b, 25, 34.4 + b, "#8a86a4", 1); line(25.2, 19 + b, 25.2, 47 + b, "#8a86a4", 1); line(9, 34.6 + b, 9, 47 + b, "#b4b2c8", 1);
    part(() => { rect(20.6, 37 + b, 3.6, 1.8, IRON); });
    part(() => { tube(8.4, 27 + b, 10.4, 30 + b, 0.5, 0.5, IRON); rect(5, 24.6 + b, 4, 7.4, IRON); line(5.4, 25.4 + b, 5.4, 30.6 + b, "#d2d8e6", 1); });
    part(() => { ell(7, 40 + b, 2.3, 2.2, GOLD); dot(6.2, 39.2 + b, "#ffffff", 1.4); });
    part(() => { ell(7.6, 43.8 + b, 1.2, 0.9, mat("b4441a e86a1c ffc44a")); });
    part(() => { rect(4, 46 + b, 8, 4, SILVER, (x, y) => 0.74 - (y - 46 - b) * 0.11); line(5, 48.4 + b, 11, 48.4 + b, "#4c4860", 1); });
    // 車輪
    const spin = f * Math.PI / 8;
    for (const x of [18, 51]) {
      part(() => {
        ell(x, 54, 8.1, 8.1, TIRE);
        for (let k = 0; k < 16; k++) {
          const a = spin + k * Math.PI / 8;
          line(x + Math.cos(a) * 6.6, 54 + Math.sin(a) * 6.6, x + Math.cos(a) * 7.8, 54 + Math.sin(a) * 7.8, "#6e6b86", 1);
        }
        part(() => {
          ell(x, 54, 4.5, 4.5, SILVER);
          for (let k = 0; k < 4; k++) {
            const a = spin + k * Math.PI / 2;
            ell(x + Math.cos(a) * 2.7, 54 + Math.sin(a) * 2.7, 0.9, 0.9, IRON);
          }
          ell(x, 54, 1.3, 1.3, BODY);
        });
      });
    }
    // 土ぼこりと風
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 4) % 12;
      if (t < 8) {
        const x = 60 + t * 0.4, y = 61 - k - t * 0.5;
        glint(x, y, "#c9c1d4", 1.5); glint(x + 1.2, y + 0.3, "#9a8fa8", 1); glint(x + 0.2, y - 1, "#e9e4ee", 1);
      }
      const w = (f + k * 5) % 12;
      line(46 + w, 12 + k * 4, 50 + w, 12 + k * 4, "#a3a5bc", 1);
    }
    if (f % 24 < 6) sparkle(13, 18 + b, f % 24 < 3 ? 2 : 1.2, "#a8dcff");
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
return kei_truck_hi;
},
function(){
const rice_transplanter_hi = (() => {
  // 田植え機　12fps・48コマ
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

  const PADDY = mat("2e1c14 4a3020 2b4590 3a6cc4 5aa0e8 a8dcff", "gloss", 0);
  const RICE = mat("17452e 227242 3aa34e 74cc5c c0ee8c");
  const BODYR = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ffb098", "gloss", 0);
  const TIRE = mat("0c0a12 1a1624 2f2a3c 4c4860 6e6b86");
  const SHIRT = mat("151b44 2b4590 3a6cc4 5aa0e8 a8dcff", "cloth", 0.05);
  const HAT = mat("4a3010 9c6b30 c8964a e6bd6c f8e09a", "straw", 0.14);

  function scene(f) {
    const b = f % 8 < 4 ? 0 : 1;
    const scroll = f % 12;
    // 水田
    part(() => {
      const [x0, y0, x1, y1] = clipBox(X(3), Y(55.6), X(64), Y(65));
      for (let y = y0; y <= y1; y++) {
        const ly = (y + 0.5) / Z - DY - 0.5;
        if (ly < 55.6 || ly > 64.6) continue;
        const inset = Math.max(0, ly - 62) * 2;
        for (let x = x0; x <= x1; x++) {
          const lx = (x + 0.5) / Z - DX - 0.5;
          if (lx < 3.6 + inset || lx > 63.4 - inset) continue;
          let v = 0.82 - (ly - 55.6) * 0.066;
          if (ly < 56.4) v = 0.96;
          else if (((lx + scroll * 2 + Math.floor(ly * 1.3) * 5) % 24 + 24) % 24 < 6 && Math.floor(ly * 1.3) % 3 === 0) v = 0.98;
          if (ly > 62.6) v = 0.16 + grain(x + scroll * 5, y) * 0.3;
          cur[y * S + x] = shade(PADDY, v, 0, 0, x, y);
        }
      }
    });
    // 植わった苗の列
    const seedling = (x, y, s) => {
      part(() => {
        for (const q of [[-3, -5, 0.55], [-1.4, -6.4, 0.5], [0, -5.4, 0.6], [1.6, -6, 0.5], [3, -4, 0.55]]) {
          curve(bez([x, y], [x + q[0] * 0.2 * s, y + q[1] * 0.75 * s], [x + q[0] * s, y + q[1] * s], 7), q[2] * s + 0.2, 0.2, RICE);
        }
      });
      line(x - 2, y + 1, x + 2, y + 1, "#a8dcff", 1);
    };
    for (let k = 0; k < 2; k++) {
      const x = 18 - k * 12 - scroll;
      if (x >= 7) seedling(x, 59, 1);
    }
    if (scroll < 11) seedling(30 - scroll, 59, scroll < 3 ? 0.6 : 1);
    // 苗の載る台
    part(() => {
      poly([[6, 30 + b], [13, 25 + b], [28, 41 + b], [22, 47 + b]], SILVER, (x, y) => x - y > -30 ? 0.62 : 0.46);
      for (let k = 0; k < 4; k++) line(8.4 + k * 3.6, 30.4 + b + k * 3.8, 14 + k * 3.2, 27.4 + b + k * 3.6, "#66627c", 1);
      line(9, 30 + b, 23, 45 + b, "#4c4860", 2);
    });
    for (let k = 0; k < 5; k++) {
      const x = 9 + k * 3.4, y = 27 + k * 3.6 + b - (f % 6 < 3 ? 0 : 1);
      part(() => {
        poly([[x - 2, y], [x + 4, y], [x + 3, y + 3], [x - 1, y + 3]], WOOD, () => 0.3);
        for (const q of [[-3, -7], [-1.4, -5.4], [1, -9], [3, -6], [6, -7]]) {
          curve(bez([x + 1, y + 0.4], [x + 1 + (q[0] - 1) * 0.2, y + q[1] * 0.8], [x + q[0], y + q[1]], 6), 0.6, 0.22, RICE);
        }
      });
    }
    // 交互に動く植え付け爪
    for (let k = 0; k < 2; k++) {
      const a = f * Math.PI / 6 + k * Math.PI;
      const tx = 20 + k * 7 + Math.cos(a) * 3, ty = 52 + Math.sin(a) * 5;
      part(() => {
        tube(23 + k * 4, 43 + b, tx, ty - 2, 1.4, 1.2, IRON);
        ell(23 + k * 4, 43 + b, 1.8, 1.8, SILVER);
        tube(tx - 1, ty - 2, tx - 2, ty + 2, 0.55, 0.3, SILVER);
        tube(tx + 1, ty - 2, tx + 1, ty + 2, 0.55, 0.3, SILVER);
        if (Math.sin(a) > 0) { curve([[tx, ty + 1], [tx - 0.6, ty - 1], [tx - 1.6, ty - 3.4]], 0.6, 0.25, RICE); }
      });
      if (Math.sin(a) > 0.8) { glint(tx - 3, 55, "#ffffff", 1.5); glint(tx + 3, 54, "#a8dcff", 1.5); glint(tx + 4, 56, "#ffffff", 1); glint(tx - 4, 54, "#a8dcff", 1); }
    }
    // 車体
    part(() => { rect(26, 43 + b, 30, 5, IRON); line(27, 43.6 + b, 54, 43.6 + b, "#9a9ab4", 1); });
    part(() => {
      poly([[29, 37 + b], [42, 37 + b], [46, 31 + b], [58, 33 + b], [62, 38 + b], [62, 45 + b], [29, 45 + b]], BODYR, (x, y) => {
        const d = y - b;
        return d < 34 ? 0.86 : d < 35 ? 0.98 : d < 39 ? 0.7 : d < 43 ? 0.54 - (x - 29) * 0.002 : 0.34;
      });
      for (const y of [39, 41]) { line(48, y + b, 56, y + b, "#46081a", 2); line(48, y + 0.8 + b, 56, y + 0.8 + b, "#ff6e55", 1); }
      line(31, 39 + b, 44, 39 + b, "#fbf7f2", 2);
      part(() => { ell(60.2, 37.4 + b, 1.7, 1.7, GOLD); });
    });
    // 運転手
    part(() => { rect(30, 33 + b, 5, 5, BLACK); rect(29, 29 + b, 2, 8, IRON); });
    part(() => {
      tube(35, 35 + b, 36, 27 + b, 4, 4, SHIRT);
      tube(36, 35 + b, 43, 35 + b, 2.4, 2, WOOD);
    });
    part(() => {
      ell(37, 20 + b, 4.7, 4.7, SKIN);
      ell(33.6, 20.6 + b, 1.6, 2.8, mat("120c16 2a1614 4a241c"));
      ell(40, 19.8 + b, 0.6, 1, BLACK);
      line(39.4, 22.6 + b, 41, 22.4 + b, "#9a5444", 1);
      ell(38, 21.8 + b, 1, 0.6, mat("ff8fa8 ffc4d0"));
    });
    part(() => {
      ell(37, 16 + b, 8.6, 2.5, HAT);
      part(() => { ell(37, 14 + b, 4.1, 3.1, HAT); });
      line(33.4, 15.2 + b, 40.6, 15.2 + b, "#d02432", 2);
    });
    part(() => { tube(37, 28 + b, 45, 29 + b, 1.8, 1.4, SHIRT); ell(46, 29 + b, 1.9, 1.9, SKIN); });
    part(() => { tube(46.4, 26 + b, 48, 33 + b, 0.55, 0.55, SILVER); tube(44, 25 + b, 49, 28 + b, 0.7, 0.7, IRON); });
    // 車輪
    const spin = f * Math.PI / 24;
    for (const [x, r] of [[35, 9], [55, 8]]) {
      part(() => {
        for (let k = 0; k < 8; k++) {
          const a = spin * 2 + k * Math.PI / 4;
          tube(x + Math.cos(a) * (r - 2), 52 + Math.sin(a) * (r - 2), x + Math.cos(a) * (r + 0.4), 52 + Math.sin(a) * (r + 0.4), 1.5, 1.2, TIRE);
        }
        ell(x, 52, r - 1, r - 1, TIRE);
        part(() => {
          ell(x, 52, r - 3.8, r - 3.8, GOLD);
          for (let k = 0; k < 4; k++) {
            const a = spin * 2 + k * Math.PI / 2;
            ell(x + Math.cos(a) * (r - 6), 52 + Math.sin(a) * (r - 6), 0.8, 0.8, WOOD);
          }
          ell(x, 52, 1.1, 1.1, SILVER);
        });
      });
    }
    // 水はね
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 2) % 6;
      glint(26 - t, 58 - t * (k % 2 ? 1 : 0.5) - 1, "#ffffff", 1.5);
      glint(27 - t, 58.6 - t * 0.7, "#a8dcff", 1);
      glint(45 - t, 59 - t, "#a8dcff", 1.5);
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
return rice_transplanter_hi;
},
function(){
const junk_ship_hi = (() => {
  // 扇帆のジャンク船　12fps・48コマ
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

  const SAIL = mat("46081a 76101f 98201e c03a22 de5a2c f08448", "cloth", 0.06);
  const BATTEN = mat("2e1412 4a241c 733828 a0542c c97c3c e8ae66", "wood", 0.08);
  const HULL = mat("1e0c0c 3a1a16 5c2a1e 824026 a85c30 cc8844", "wood", 0.11);
  const SEA = mat("101c4e 1d2a5e 2b4590 3a6cc4 5aa0e8 a8dcff", "gloss", 0);

  function scene(f) {
    const a = f * Math.PI * 2 / 48;
    const bob = Math.sin(a * 2) * 1.4;
    const tilt = Math.sin(a * 2 - 1.2) * 0.035;
    const puff = (Math.sin(a * 2 + 0.6) + 1) / 2;
    const P = (x, y) => {
      const q = rot(x, y, 34, 50, tilt);
      return [q[0], q[1] + bob];
    };
    const L = (x0, y0, x1, y1, c, w) => { const m = P(x0, y0), n = P(x1, y1); line(m[0], m[1], n[0], n[1], c, w || 1); };
    const T = (x0, y0, x1, y1, r, m) => { const s = P(x0, y0), e = P(x1, y1); tube(s[0], s[1], e[0], e[1], r, r, m); };
    // 扇形の帆
    const sail = (mx, top, bot, wl, wr) => {
      part(() => { T(mx, top - 3, mx, 46, 1.2, WOOD); const q = P(mx, top - 3); ell(q[0], q[1], 1.5, 1.5, GOLD); });
      const h = bot - top;
      const front = [], rear = [];
      for (let k = 0; k <= 4; k++) {
        const t = k / 4;
        const y = top + h * t;
        rear.push([mx - wl * (0.55 + 0.45 * t), y + (k === 0 ? 3 : 0)]);
        front.push([mx + wr * (0.5 + 0.5 * Math.sin(0.4 + t * 2.1)) + puff * 2 * Math.sin(t * Math.PI), y - (k === 0 ? 4 : 2)]);
      }
      part(() => {
        for (let k = 0; k < 4; k++) {
          const fa = front[k], fb = front[k + 1], ra = rear[k], rb = rear[k + 1];
          const belly = [(fa[0] + fb[0]) / 2 + 1 + puff * 1.6, (fa[1] + fb[1]) / 2];
          const pts = [P(ra[0], ra[1]), P(fa[0], fa[1]), P(belly[0], belly[1]), P(fb[0], fb[1]), P(rb[0], rb[1])];
          const y0 = P(mx, ra[1])[1];
          poly(pts, SAIL, (x, y) => {
            const d = (y - y0 - (x - mx) * (fa[1] - ra[1]) / (wl + wr)) / (h / 4);
            const u = (x - mx + wl) / (wl + wr);
            return 0.86 - d * 0.34 - u * 0.16 + Math.sin(u * 12.5 + k) * 0.07;
          });
          line(...P(mx, ra[1] + (fa[1] - ra[1]) * 0.5 + 1), ...P(mx + wr * 0.45, rb[1] + (fb[1] - rb[1]) * 0.7 - 1), "#76101f", 1);
        }
        for (let k = 0; k <= 4; k++) {
          T(rear[k][0], rear[k][1] + 0.3, front[k][0], front[k][1] + 0.3, 0.75, BATTEN);
          const q = P(mx, rear[k][1] + (front[k][1] - rear[k][1]) * wl / (wl + wr) + 0.3);
          ell(q[0], q[1], 1, 1, PALE);
        }
      });
      const tip = P(front[0][0], front[0][1]), deck = P(mx + wr * 0.9, 45);
      line(tip[0], tip[1], deck[0], deck[1], "#e6bd6c", 1);
    };
    sail(48, 20, 41, 6, 11);
    sail(27, 9, 41, 15, 10);
    // 旗
    const fl = Math.sin(a * 4);
    part(() => {
      poly([P(27, 4), P(22, 4.4 + fl * 0.5), P(17, 5 + fl), P(20, 7 + fl), P(17, 9 + fl), P(22, 8.4 + fl * 0.5), P(27, 8)], GOLD, (x, y) => 0.66 + Math.sin(x * 0.8 + a * 4) * 0.16);
    });
    // 船体
    part(() => {
      const hull = [P(5, 34), P(13, 37), P(16, 45), P(48, 46), P(64, 40), P(58, 52), P(50, 58), P(19, 58), P(9, 50)];
      poly(hull, HULL, (x, y) => {
        const d = y - bob - (x - 34) * tilt;
        if (d < 42) return 0.76;
        if (d < 46) return 0.62;
        const s = (d - 46) % 3;
        return 0.56 - (d - 46) * 0.022 + (s < 0.6 ? -0.24 : s < 1.3 ? 0.14 : 0);
      });
      poly([P(9.6, 46), P(56.6, 46), P(56, 48), P(10, 48)], GOLD, (x, y) => 0.7 - (y - bob - 46) * 0.14);
      poly([P(10.2, 48), P(55.6, 48), P(54.4, 50), P(10.6, 50)], CRIMSON);
      L(5, 34, 13, 37, "#f2bc2c", 2); L(5, 35.2, 13, 38.2, "#fff3a6");
      T(16, 45, 48, 46, 0.7, BATTEN); T(48, 46, 64, 40, 0.8, BATTEN);
      for (let x = 20; x < 46; x += 5) { L(x, 45, x, 43, "#4a241c", 2); }
      L(17, 43, 46, 43.4, "#c97c3c", 2);
    });
    // 船尾楼と船首の目
    part(() => {
      poly([P(8, 39.6), P(14, 39.6), P(14, 45.8), P(9, 45.8)], PALE, () => 0.72);
      L(11, 40, 11, 45.6, "#4a241c"); L(8.4, 42.8, 13.6, 42.8, "#4a241c");
      L(7.4, 39.4, 14.6, 39.4, "#d02432", 2);
    });
    part(() => { const q = P(53, 49.4); ell(q[0], q[1], 2.9, 2.7, WHITE); ell(q[0] + 0.5, q[1], 1.3, 1.5, BLACK); dot(q[0], q[1] - 0.7, "#ffffff", 1); });
    for (let x = 20; x <= 44; x += 8) { const q = P(x, 52.6); part(() => { ell(q[0], q[1], 1.9, 1.9, BRASS); ell(q[0], q[1], 1.1, 1.1, BLACK); }); }
    // 波
    part(() => {
      const [x0, y0, x1, y1] = clipBox(X(2.6), Y(53), X(65.4), Y(64.8));
      for (let y = y0; y <= y1; y++) {
        const ly = (y + 0.5) / Z - DY - 0.5;
        const edge = Math.max(0, ly - 62) * 3;
        for (let x = x0; x <= x1; x++) {
          const lx = (x + 0.5) / Z - DX - 0.5;
          const top = 56 + Math.sin((lx + f * 1.5) * Math.PI / 9) * 1.8;
          if (ly < top || ly > 64.4 || lx < 3 + edge || lx > 64 - edge) continue;
          const d = ly - top;
          let v = 0.66 - d * 0.06 + Math.sin((lx + f * 1.5) * Math.PI / 4.5 + d * 1.6) * 0.1;
          if (d < 0.6) v = 1; else if (d < 1.5) v = 0.86;
          cur[y * S + x] = shade(SEA, v, 0, 0, x, y);
        }
      }
    });
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 4) % 12;
      if (t < 7) { glint(58 + t * 0.7, 53 - t + k * 2, "#ffffff", 1.5); glint(61 - k * 2 + t * 0.3, 54 - t * 0.6, "#a8dcff", 1); }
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
return junk_ship_hi;
},
function(){
const loot_beam_hi = (() => {
const N = 48;
const S = 164, Z = S / 76;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const U = new Uint32Array(S * S), B = new Uint32Array(S * S), O = new Uint32Array(S * S), T = new Uint32Array(S * S);
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round, abs = Math.abs;
const min = Math.min, max = Math.max, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
const HEX = {
  K: "251728", Q: "2c2234", R: "4a3a50", W: "ffffff", a: "6e1423", b: "a8202c", c: "dc3a36", d: "ff7058",
  e: "4a2420", f: "7a4028", g: "ab6434", h: "d89452", i: "a5600f", j: "e0961f", k: "ffcb3d", l: "fff09a",
  m: "1f4f3a", n: "34793f", o: "62ac45", p: "aedb5c", q: "23386e", r: "2f64b4", s: "4fa4e4", t: "a6dcff",
  u: "3b2466", v: "6a3ea8", w: "9a68dc", x: "cfa6ff", y: "3d3a52", z: "6c6a86", A: "a7a8c0", B: "d9dce8",
  C: "b8446c", D: "f07a9c", E: "ffc0cc", F: "9a5540", G: "d58a62", H: "f6b88a", I: "ffdcb8",
  J: "c9a46e", L: "ecd09a", M: "fff2cc", N: "1e5a66", O: "2f9a9a", P: "8ce0d0",
  T: "34201e", U: "553228", V: "7c4c34", X: "f2a81d", Y: "ffe94a", Z: "ff8a2a"
};
function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
function col(s) {
  if (typeof s === "number") return s;
  const n = parseInt(s.length === 1 ? HEX[s] : s.slice(1), 16);
  return pack(n >> 16, n >> 8, n);
}
function mix(a, b, t) {
  const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
  return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
}
const INK = col("#1c0e28"), WHITE = col("#fffdf2");
function ink(c) { return mix(c, INK, 0.7); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function hash(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
function h2(x, y) { return hash(x, y) / 4294967295; }
const RN = new Float32Array(4096);
for (let i = 0; i < 4096; i++) RN[i] = h2(i & 63, i >> 6);
function vn(x, y) {
  const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
  const a = RN[((yi & 63) << 6) | (xi & 63)], b = RN[((yi & 63) << 6) | ((xi + 1) & 63)];
  const c = RN[(((yi + 1) & 63) << 6) | (xi & 63)], d = RN[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
// textures: brightness offset from local pixel coordinates
const TX = {
  wood: (i, j) => (vn(i * 0.07, j * 0.55) - 0.5) * 0.3 + (sin(j * 1.25 + vn(i * 0.09, j * 0.12) * 7) > 0.86 ? -0.16 : 0),
  woodv: (i, j) => (vn(i * 0.55, j * 0.07) - 0.5) * 0.3 + (sin(i * 1.25 + vn(i * 0.12, j * 0.09) * 7) > 0.86 ? -0.16 : 0),
  stone: (i, j) => (vn(i * 0.24, j * 0.24) - 0.5) * 0.34 + (h2(i, j) > 0.92 ? -0.14 : h2(i, j) < 0.06 ? 0.1 : 0),
  cloth: (i, j) => (((i + j) & 3) === 0 ? -0.06 : ((i - j) & 3) === 0 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
  fur: (i, j) => (vn(i * 0.75, j * 0.2) - 0.5) * 0.34 + (vn(i * 0.14, j * 0.14) - 0.5) * 0.12,
  metal: (i, j) => (sin((i + j) * 0.17) > 0.9 ? 0.16 : 0) + (vn(i * 0.04, j * 0.6) - 0.5) * 0.08,
  food: (i, j) => (vn(i * 0.33, j * 0.33) - 0.5) * 0.28 + (h2(i, j) > 0.95 ? 0.18 : 0),
  soft: (i, j) => (vn(i * 0.11, j * 0.11) - 0.5) * 0.09
};
const PAINTS = new Map();
function P(spec, tex) {
  const key = String(spec) + "|" + (tex || "");
  let p = typeof tex === "function" ? null : PAINTS.get(key);
  if (p) return p;
  const src = (Array.isArray(spec) ? spec : spec.split("")).map(col);
  const flat = src.length === 1;
  const stops = flat ? [mix(src[0], INK, 0.5), src[0], mix(src[0], WHITE, 0.4)]
    : [mix(src[0], INK, 0.3)].concat(src, [mix(src[src.length - 1], WHITE, 0.4)]);
  const r = new Uint32Array(15);
  for (let i = 0; i < 15; i++) {
    const at = i / 14 * (stops.length - 1), k = min(stops.length - 2, at | 0);
    r[i] = mix(stops[k], stops[k + 1], at - k);
  }
  p = { r, flat, tex: typeof tex === "function" ? tex : TX[tex] || null, mid: flat ? src[0] : src[src.length >> 1] };
  if (typeof tex !== "function") PAINTS.set(key, p);
  return p;
}
function paintOf(c) { return typeof c === "string" || Array.isArray(c) ? P(c) : c; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
let G = B, only = false, dx0 = S, dy0 = S, dx1 = 0, dy1 = 0;
function X(x) { return (x + 4.5) * Z; }
function mark(a, b, c, d) { if (a < dx0) dx0 = a; if (b < dy0) dy0 = b; if (c > dx1) dx1 = c; if (d > dy1) dy1 = d; }
function set(i, j, c) {
  if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
  const k = j * S + i;
  if (only && !G[k]) return;
  G[k] = c;
}
function tone(p, v, i, j, ox, oy) {
  if (p.tex) v += p.tex(i - ox, j - oy);
  const k = ((v + BAYER[((j & 3) << 2) | (i & 3)]) * 14 + 0.5) | 0;
  return p.r[k < 0 ? 0 : k > 14 ? 14 : k];
}
function light(p, nx, ny, nz) {
  const lam = -0.48 * nx - 0.58 * ny + 0.66 * nz;
  if (p.flat) return 0.5 + (lam - 0.62) * 0.46;
  let v = 0.1 + 0.78 * (lam > 0 ? lam : 0);
  if (nx * 0.65 + ny * 0.65 > 0.6) v += 0.12;
  if (lam > 0.965) v += 0.14;
  return v;
}
function ell(cx, cy, rx, ry, c, ang) {
  const p = paintOf(c), ca = cos(ang || 0), sa = sin(ang || 0);
  const PX = X(cx), PY = X(cy), RX = (rx + 0.3) * Z, RY = (ry + 0.3) * Z, m = max(RX, RY);
  const x0 = max(1, floor(PX - m)), x1 = min(S - 2, ceil(PX + m)), y0 = max(1, floor(PY - m)), y1 = min(S - 2, ceil(PY + m));
  const ox = rd(PX), oy = rd(PY);
  mark(x0, y0, x1, y1);
  for (let j = y0; j <= y1; j++) {
    for (let i = x0; i <= x1; i++) {
      const x = i + 0.5 - PX, y = j + 0.5 - PY;
      const a = (x * ca + y * sa) / RX, b = (y * ca - x * sa) / RY, d = a * a + b * b;
      if (d > 1) continue;
      set(i, j, tone(p, light(p, a * ca - b * sa, a * sa + b * ca, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
function seg(ax, ay, bx, by, r0, r1, c) {
  const p = paintOf(c), x0 = X(ax), y0 = X(ay), x1 = X(bx), y1 = X(by);
  const R0 = (r0 + 0.2) * Z, R1 = (r1 + 0.2) * Z, m = max(R0, R1);
  const ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
  const lo = max(1, floor(min(x0, x1) - m)), hi = min(S - 2, ceil(max(x0, x1) + m));
  const top = max(1, floor(min(y0, y1) - m)), bot = min(S - 2, ceil(max(y0, y1) + m));
  const ox = rd(x0), oy = rd(y0);
  mark(lo, top, hi, bot);
  for (let j = top; j <= bot; j++) {
    for (let i = lo; i <= hi; i++) {
      let t = ((i + 0.5 - x0) * ux + (j + 0.5 - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const x = i + 0.5 - x0 - ux * t, y = j + 0.5 - y0 - uy * t, r = R0 + (R1 - R0) * t;
      const d = (x * x + y * y) / (r * r);
      if (d > 1) continue;
      set(i, j, tone(p, light(p, x / r, y / r, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
// polygon with a lit bevel along its edges
function poly(pts, c, bev) {
  const fn = typeof c === "function" ? c : null;
  let p = fn ? null : paintOf(c);
  const n = pts.length, qx = new Array(n), qy = new Array(n);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < n; k++) {
    qx[k] = X(pts[k][0]); qy[k] = X(pts[k][1]);
    x0 = min(x0, qx[k]); x1 = max(x1, qx[k]); y0 = min(y0, qy[k]); y1 = max(y1, qy[k]);
  }
  const bw = (bev === undefined ? 1.6 : bev) * Z, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
  const ox = rd(qx[0]), oy = rd(qy[0]);
  mark(max(1, floor(x0)), max(1, floor(y0)), min(S - 2, ceil(x1)), min(S - 2, ceil(y1)));
  const cut = [];
  for (let j = max(1, floor(y0)); j <= min(S - 2, ceil(y1)); j++) {
    const y = j + 0.5;
    cut.length = 0;
    for (let a = 0, b = n - 1; a < n; b = a++) {
      if ((qy[a] > y) !== (qy[b] > y)) cut.push((qx[b] - qx[a]) * (y - qy[a]) / (qy[b] - qy[a]) + qx[a]);
    }
    cut.sort((a, b) => a - b);
    for (let s = 0; s + 1 < cut.length; s += 2) {
      for (let i = max(1, ceil(cut[s] - 0.5)); i <= min(S - 2, floor(cut[s + 1] - 0.5)); i++) {
        const x = i + 0.5;
        if (fn) p = paintOf(fn(x / Z - 4.5, y / Z - 4.5));
        let v = 0.55 + (mx - x) / w * 0.14 + (my - y) / h * 0.2;
        if (bw > 0) {
          let best = bw * bw, nx = 0, ny = 0;
          for (let a = 0, b = n - 1; a < n; b = a++) {
            const ex = qx[b] - qx[a], ey = qy[b] - qy[a];
            let t = ((x - qx[a]) * ex + (y - qy[a]) * ey) / (ex * ex + ey * ey || 1);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const gx = qx[a] + ex * t - x, gy = qy[a] + ey * t - y, d = gx * gx + gy * gy;
            if (d < best) { best = d; nx = gx; ny = gy; }
          }
          const d = sqrt(best);
          if (d < bw && d > 0) v += (1 - d / bw) * (-0.55 * nx - 0.68 * ny) / d * 0.42;
        }
        if (p.flat) v = 0.5 + (v - 0.55) * 0.6;
        set(i, j, tone(p, v, i, j, ox, oy));
      }
    }
  }
}
function rect(x, y, w, h, c, bev) {
  poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c, bev === undefined ? 0.9 : bev);
}
function blk(i, j, w, c) {
  mark(i, j, i + w - 1, j + w - 1);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) set(i + x, j + y, c);
}
function inkOf(c) { return typeof c === "object" ? c.mid : col(c); }
function dot(x, y, c, w) { w = w || 2; blk(rd(X(x) - w / 2), rd(X(y) - w / 2), w, inkOf(c)); }
function line(ax, ay, bx, by, c, w) {
  w = w || 2;
  const k = inkOf(c), x0 = X(ax) - w / 2, y0 = X(ay) - w / 2, x1 = X(bx) - w / 2, y1 = X(by) - w / 2;
  const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0))));
  for (let i = 0; i <= n; i++) blk(rd(x0 + (x1 - x0) * i / n), rd(y0 + (y1 - y0) * i / n), w, k);
}
function curve(pts, r0, r1, c) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
  }
}
function bez(a, b, c, n) {
  const res = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    res.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return res;
}
// draw a group and separate it from what lies behind with a dark seam
function part(fn, edge) {
  const prev = G;
  G = T; dx0 = S; dy0 = S; dx1 = 0; dy1 = 0;
  fn();
  G = prev;
  const e = edge ? col(edge) : 0;
  const ax = max(1, dx0 - 1), bx = min(S - 2, dx1 + 1), ay = max(1, dy0 - 1), by = min(S - 2, dy1 + 1);
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (!T[k] && prev[k] && (T[k - 1] || T[k + 1] || T[k - S] || T[k + S])) prev[k] = e || mix(prev[k], INK, 0.58);
    }
  }
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (T[k]) { prev[k] = T[k]; T[k] = 0; }
    }
  }
}
function back(fn) { const prev = G; G = U; fn(); G = prev; }
function front(fn) { const prev = G; G = O; fn(); G = prev; }
function clip(fn) { only = true; fn(); only = false; }
// pre-rendered layer
function bake(fn) {
  const buf = new Uint32Array(S * S), prev = G;
  G = buf; fn(); G = prev;
  const at = [], cs = [], ring = [];
  let x0 = S, y0 = S, x1 = 0, y1 = 0;
  for (let j = 1; j < S - 1; j++) {
    for (let i = 1; i < S - 1; i++) {
      const k = j * S + i;
      if (buf[k]) {
        at.push(k); cs.push(buf[k]);
        x0 = min(x0, i); x1 = max(x1, i); y0 = min(y0, j); y1 = max(y1, j);
      } else if (buf[k - 1] || buf[k + 1] || buf[k - S] || buf[k + S]) ring.push(k);
    }
  }
  return { buf, at: Int32Array.from(at), cs: Uint32Array.from(cs), ring: Int32Array.from(ring), x0, y0, x1, y1 };
}
// stamp a layer, offset in scene units
function put(L, x, y, noSeam) {
  const ox = rd((x || 0) * Z), oy = rd((y || 0) * Z), off = oy * S + ox;
  if (!noSeam) {
    for (let n = 0; n < L.ring.length; n++) {
      const k = L.ring[n] + off;
      if (k >= 0 && k < S * S && G[k]) G[k] = mix(G[k], INK, 0.58);
    }
  }
  if (L.x0 + ox > 0 && L.x1 + ox < S - 1 && L.y0 + oy > 0 && L.y1 + oy < S - 1) {
    for (let n = 0; n < L.at.length; n++) G[L.at[n] + off] = L.cs[n];
  } else {
    for (let n = 0; n < L.at.length; n++) set(L.at[n] % S + ox, (L.at[n] / S | 0) + oy, L.cs[n]);
  }
}
// stamp a layer rotated / scaled around (cx, cy)
function spin(L, ang, cx, cy, x, y, sx, sy) {
  const ca = cos(ang), sa = sin(ang), px = X(cx), py = X(cy), tx = (x || 0) * Z, ty = (y || 0) * Z;
  sx = sx || 1; sy = sy || 1;
  let ax = S, ay = S, bx = 0, by = 0;
  for (let n = 0; n < 4; n++) {
    const u = ((n & 1 ? L.x1 + 1 : L.x0) - px) * sx, v = ((n & 2 ? L.y1 + 1 : L.y0) - py) * sy;
    const qx = px + tx + u * ca - v * sa, qy = py + ty + u * sa + v * ca;
    ax = min(ax, floor(qx)); bx = max(bx, ceil(qx)); ay = min(ay, floor(qy)); by = max(by, ceil(qy));
  }
  mark(max(1, ax), max(1, ay), min(S - 2, bx), min(S - 2, by));
  for (let j = max(1, ay); j <= min(S - 2, by); j++) {
    for (let i = max(1, ax); i <= min(S - 2, bx); i++) {
      const u = i + 0.5 - px - tx, v = j + 0.5 - py - ty;
      const a = floor(px + (u * ca + v * sa) / sx), b = floor(py + (v * ca - u * sa) / sy);
      if (a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
      const c = L.buf[b * S + a];
      if (c) set(i, j, c);
    }
  }
}
function spark(x, y, r, c, c2) {
  const prev = G;
  G = O;
  const i = rd(X(x)), j = rd(X(y)), n = rd(r * Z) + 1, a = col(c), b = col(c2 || c);
  for (let k = 1; k <= n; k++) {
    const q = k > n * 0.6 ? a : b;
    set(i - k, j, q); set(i + k, j, q); set(i, j - k, q); set(i, j + k, q);
  }
  for (let k = 1; k <= (n >> 2) + 1; k++) { set(i - k, j - k, a); set(i + k, j - k, a); set(i - k, j + k, a); set(i + k, j + k, a); }
  blk(i - 1, j - 1, 3, WHITE);
  G = prev;
}
function steam(x0, yb, h, t, off) {
  const prev = G;
  G = U;
  const hiC = col("B"), loC = col("A");
  for (let q = 0; q < h * Z; q++) {
    const k = q / Z, s = (((k - t * 24 / TAU + off) % 12) + 12) % 12;
    if (s >= 8.4) continue;
    const i = rd(X(x0 + 2 * sin(k * 0.42 - 2 * t + off))), j = rd(X(yb)) - q;
    const w = 1 + rd(2.6 * sin(s / 8.4 * PI));
    for (let n = 0; n < w; n++) set(i - (w >> 1) + n, j, n * 2 < w ? hiC : loC);
  }
  G = prev;
}
function finish() {
  for (let k = S + 1; k < S * S - S - 1; k++) {
    let c = O[k] || B[k];
    if (!c) {
      const n = B[k - S] || B[k - 1] || B[k + 1] || B[k + S];
      c = n ? ink(n) : U[k];
    }
    out[k] = c;
  }
  ctx.putImageData(img, 0, 0);
}

const sack = bake(() => {
  const burlap = P(["#4a2420", "#7a4028", "#ab6434", "#d89452", "#eeb878"], "cloth");
  part(() => {
    ell(34, 51, 13, 10, burlap);
    poly([[28, 45], [40, 45], [38, 41], [30, 41]], burlap);
    poly([[27, 36], [31, 39], [34, 36], [37, 39], [41, 36], [38, 42], [30, 42]], P("fghL", "cloth"), 1);
  });
  for (const d of [-7, -2, 4, 8]) line(34 + d * 0.45, 45, 34 + d, 55 - abs(d) * 0.3, "f", 1);
  line(30, 37, 32, 41, "f", 1); line(38, 37, 36, 41, "f", 1);
  part(() => {
    rect(28, 41, 13, 3, P("ijkl", "metal"));
    for (let x = 29; x < 41; x += 2) line(x, 41, x - 1, 43, "j", 1);
  });
  part(() => { ell(38, 44, 2, 2, "ijkl"); });
  part(() => {
    poly([[34, 47.5], [38.5, 52], [34, 56.5], [29.5, 52]], "uvwx", 2.4);
    poly([[34, 49], [37, 52], [34, 52]], "x", 0);
    poly([[31, 52], [34, 52], [34, 55]], "w", 0);
    dot(32.6, 50.6, "W", 3);
  }, "i");
  line(25, 49, 24.5, 54, "L", 1); dot(24.5, 56, "h", 2);
  for (let k = 0; k < 14; k++) dot(23 + k * 1.7, 57 + 2.6 * sin(k / 13 * PI), "L", 1);
});
const core = P("iXkl"), rim = P("uvwx");
function scene(f, t) {
  back(() => {
    for (let j = rd(X(9)); j <= rd(X(54)); j++) {
      const y = j / Z - 4.5;
      const w = 9 + (y - 9) * 0.07 + 1.5 * sin(y * 0.3 + t * 3);
      const top = y < 16 ? (y - 7) * 1.7 : 99;
      for (let i = rd(X(34 - w - 3)); i <= rd(X(34 + w + 3)); i++) {
        const dx = (i + 0.5) / Z - 4.5 - 34, a = abs(dx);
        if (a > top) continue;
        const flow = ((y + f * 2 + 1.2 * sin(dx * 1.1)) % 8 + 8) % 8;
        let c = 0;
        if (a <= 2.2) c = a < 1 && flow < 4 ? WHITE : core.r[flow < 3 ? 13 : 11];
        else if (a <= 5.4) c = core.r[clamp(rd(10 - (a - 2.2) * 1.2 + (flow < 2 ? 2 : 0)), 0, 14)];
        else if (a <= w - 1.8) c = rim.r[sin(dx * 2.4 + y * 0.12) > 0.5 ? 12 : flow < 3 ? 10 : 8];
        else if (a <= w) c = rim.r[((i + j) & 1) ? 6 : 4];
        else if (hash(i >> 1, (j + f * 4) >> 2) % 11 === 0 && a < w + 3) c = rim.r[7];
        if (c) set(i, j, c);
      }
    }
    ell(34, 57, 24, 6, "u");
    ell(34, 57, 22, 5.2, "v");
    ell(34, 57, 20, 4.6, "w");
    ell(34, 57, 16, 3.5, "X");
    ell(34, 57, 12, 2.6, "k");
    for (let k = 0; k < 28; k++) {
      const a = k * TAU / 28 + t;
      dot(34 + cos(a) * 21, 57 + sin(a) * 4.9, k % 2 ? "x" : "l", 2);
    }
  });
  put(sack);
  part(() => {
    curve([[39, 45], [40 + sin(t * 2) * 0.6, 48], [41 + sin(t * 2), 51]], 0.6, 0.6, "jk");
    ell(41 + sin(t * 2), 52, 1.4, 1.8, "ijkl");
  });
  for (let n = 0; n < 16; n++) {
    const s = (f / 48 + n / 16) % 1;
    const a = s * 4 * PI + n * 1.9;
    const draw = () => {
      const x = 34 + cos(a) * (19 - s * 9), y = 53 - s * 42;
      const c = n % 2 ? "k" : "x", hi = n % 2 ? "l" : "W";
      for (let q = 1; q < 5; q++) {
        const s2 = s - q * 0.008, a2 = a - q * 0.1;
        dot(34 + cos(a2) * (19 - s2 * 9), 53 - s2 * 42, q < 3 ? c : "v", 1);
      }
      dot(x, y, c, n % 3 ? 3 : 4); dot(x, y, hi, 2);
    };
    if (sin(a) > 0) front(draw); else back(draw);
  }
  const r = [3, 4, 5, 6, 5, 4][floor(f / 4) % 6];
  spark(34, 10, r, "k", "l");
  if (f % 24 < 12) spark(17, 22, f % 24 < 6 ? 2 : 1, "x", "W");
  else spark(52, 30, f % 24 < 18 ? 2 : 1, "k", "l");
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return loot_beam_hi;
},
function(){
const ammo_magazine_hi = (() => {
const N = 60;
const S = 164, Z = S / 76;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const U = new Uint32Array(S * S), B = new Uint32Array(S * S), O = new Uint32Array(S * S), T = new Uint32Array(S * S);
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round, abs = Math.abs;
const min = Math.min, max = Math.max, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
const HEX = {
  K: "251728", Q: "2c2234", R: "4a3a50", W: "ffffff", a: "6e1423", b: "a8202c", c: "dc3a36", d: "ff7058",
  e: "4a2420", f: "7a4028", g: "ab6434", h: "d89452", i: "a5600f", j: "e0961f", k: "ffcb3d", l: "fff09a",
  m: "1f4f3a", n: "34793f", o: "62ac45", p: "aedb5c", q: "23386e", r: "2f64b4", s: "4fa4e4", t: "a6dcff",
  u: "3b2466", v: "6a3ea8", w: "9a68dc", x: "cfa6ff", y: "3d3a52", z: "6c6a86", A: "a7a8c0", B: "d9dce8",
  C: "b8446c", D: "f07a9c", E: "ffc0cc", F: "9a5540", G: "d58a62", H: "f6b88a", I: "ffdcb8",
  J: "c9a46e", L: "ecd09a", M: "fff2cc", N: "1e5a66", O: "2f9a9a", P: "8ce0d0",
  T: "34201e", U: "553228", V: "7c4c34", X: "f2a81d", Y: "ffe94a", Z: "ff8a2a"
};
function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
function col(s) {
  if (typeof s === "number") return s;
  const n = parseInt(s.length === 1 ? HEX[s] : s.slice(1), 16);
  return pack(n >> 16, n >> 8, n);
}
function mix(a, b, t) {
  const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
  return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
}
const INK = col("#1c0e28"), WHITE = col("#fffdf2");
function ink(c) { return mix(c, INK, 0.7); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function hash(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
function h2(x, y) { return hash(x, y) / 4294967295; }
const RN = new Float32Array(4096);
for (let i = 0; i < 4096; i++) RN[i] = h2(i & 63, i >> 6);
function vn(x, y) {
  const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
  const a = RN[((yi & 63) << 6) | (xi & 63)], b = RN[((yi & 63) << 6) | ((xi + 1) & 63)];
  const c = RN[(((yi + 1) & 63) << 6) | (xi & 63)], d = RN[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
// textures: brightness offset from local pixel coordinates
const TX = {
  wood: (i, j) => (vn(i * 0.07, j * 0.55) - 0.5) * 0.3 + (sin(j * 1.25 + vn(i * 0.09, j * 0.12) * 7) > 0.86 ? -0.16 : 0),
  woodv: (i, j) => (vn(i * 0.55, j * 0.07) - 0.5) * 0.3 + (sin(i * 1.25 + vn(i * 0.12, j * 0.09) * 7) > 0.86 ? -0.16 : 0),
  stone: (i, j) => (vn(i * 0.24, j * 0.24) - 0.5) * 0.34 + (h2(i, j) > 0.92 ? -0.14 : h2(i, j) < 0.06 ? 0.1 : 0),
  cloth: (i, j) => (((i + j) & 3) === 0 ? -0.06 : ((i - j) & 3) === 0 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
  fur: (i, j) => (vn(i * 0.75, j * 0.2) - 0.5) * 0.34 + (vn(i * 0.14, j * 0.14) - 0.5) * 0.12,
  metal: (i, j) => (sin((i + j) * 0.17) > 0.9 ? 0.16 : 0) + (vn(i * 0.04, j * 0.6) - 0.5) * 0.08,
  food: (i, j) => (vn(i * 0.33, j * 0.33) - 0.5) * 0.28 + (h2(i, j) > 0.95 ? 0.18 : 0),
  soft: (i, j) => (vn(i * 0.11, j * 0.11) - 0.5) * 0.09
};
const PAINTS = new Map();
function P(spec, tex) {
  const key = String(spec) + "|" + (tex || "");
  let p = typeof tex === "function" ? null : PAINTS.get(key);
  if (p) return p;
  const src = (Array.isArray(spec) ? spec : spec.split("")).map(col);
  const flat = src.length === 1;
  const stops = flat ? [mix(src[0], INK, 0.5), src[0], mix(src[0], WHITE, 0.4)]
    : [mix(src[0], INK, 0.3)].concat(src, [mix(src[src.length - 1], WHITE, 0.4)]);
  const r = new Uint32Array(15);
  for (let i = 0; i < 15; i++) {
    const at = i / 14 * (stops.length - 1), k = min(stops.length - 2, at | 0);
    r[i] = mix(stops[k], stops[k + 1], at - k);
  }
  p = { r, flat, tex: typeof tex === "function" ? tex : TX[tex] || null, mid: flat ? src[0] : src[src.length >> 1] };
  if (typeof tex !== "function") PAINTS.set(key, p);
  return p;
}
function paintOf(c) { return typeof c === "string" || Array.isArray(c) ? P(c) : c; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
let G = B, only = false, dx0 = S, dy0 = S, dx1 = 0, dy1 = 0;
function X(x) { return (x + 4.5) * Z; }
function mark(a, b, c, d) { if (a < dx0) dx0 = a; if (b < dy0) dy0 = b; if (c > dx1) dx1 = c; if (d > dy1) dy1 = d; }
function set(i, j, c) {
  if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
  const k = j * S + i;
  if (only && !G[k]) return;
  G[k] = c;
}
function tone(p, v, i, j, ox, oy) {
  if (p.tex) v += p.tex(i - ox, j - oy);
  const k = ((v + BAYER[((j & 3) << 2) | (i & 3)]) * 14 + 0.5) | 0;
  return p.r[k < 0 ? 0 : k > 14 ? 14 : k];
}
function light(p, nx, ny, nz) {
  const lam = -0.48 * nx - 0.58 * ny + 0.66 * nz;
  if (p.flat) return 0.5 + (lam - 0.62) * 0.46;
  let v = 0.1 + 0.78 * (lam > 0 ? lam : 0);
  if (nx * 0.65 + ny * 0.65 > 0.6) v += 0.12;
  if (lam > 0.965) v += 0.14;
  return v;
}
function ell(cx, cy, rx, ry, c, ang) {
  const p = paintOf(c), ca = cos(ang || 0), sa = sin(ang || 0);
  const PX = X(cx), PY = X(cy), RX = (rx + 0.3) * Z, RY = (ry + 0.3) * Z, m = max(RX, RY);
  const x0 = max(1, floor(PX - m)), x1 = min(S - 2, ceil(PX + m)), y0 = max(1, floor(PY - m)), y1 = min(S - 2, ceil(PY + m));
  const ox = rd(PX), oy = rd(PY);
  mark(x0, y0, x1, y1);
  for (let j = y0; j <= y1; j++) {
    for (let i = x0; i <= x1; i++) {
      const x = i + 0.5 - PX, y = j + 0.5 - PY;
      const a = (x * ca + y * sa) / RX, b = (y * ca - x * sa) / RY, d = a * a + b * b;
      if (d > 1) continue;
      set(i, j, tone(p, light(p, a * ca - b * sa, a * sa + b * ca, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
function seg(ax, ay, bx, by, r0, r1, c) {
  const p = paintOf(c), x0 = X(ax), y0 = X(ay), x1 = X(bx), y1 = X(by);
  const R0 = (r0 + 0.2) * Z, R1 = (r1 + 0.2) * Z, m = max(R0, R1);
  const ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
  const lo = max(1, floor(min(x0, x1) - m)), hi = min(S - 2, ceil(max(x0, x1) + m));
  const top = max(1, floor(min(y0, y1) - m)), bot = min(S - 2, ceil(max(y0, y1) + m));
  const ox = rd(x0), oy = rd(y0);
  mark(lo, top, hi, bot);
  for (let j = top; j <= bot; j++) {
    for (let i = lo; i <= hi; i++) {
      let t = ((i + 0.5 - x0) * ux + (j + 0.5 - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const x = i + 0.5 - x0 - ux * t, y = j + 0.5 - y0 - uy * t, r = R0 + (R1 - R0) * t;
      const d = (x * x + y * y) / (r * r);
      if (d > 1) continue;
      set(i, j, tone(p, light(p, x / r, y / r, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
// polygon with a lit bevel along its edges
function poly(pts, c, bev) {
  const fn = typeof c === "function" ? c : null;
  let p = fn ? null : paintOf(c);
  const n = pts.length, qx = new Array(n), qy = new Array(n);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < n; k++) {
    qx[k] = X(pts[k][0]); qy[k] = X(pts[k][1]);
    x0 = min(x0, qx[k]); x1 = max(x1, qx[k]); y0 = min(y0, qy[k]); y1 = max(y1, qy[k]);
  }
  const bw = (bev === undefined ? 1.6 : bev) * Z, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
  const ox = rd(qx[0]), oy = rd(qy[0]);
  mark(max(1, floor(x0)), max(1, floor(y0)), min(S - 2, ceil(x1)), min(S - 2, ceil(y1)));
  const cut = [];
  for (let j = max(1, floor(y0)); j <= min(S - 2, ceil(y1)); j++) {
    const y = j + 0.5;
    cut.length = 0;
    for (let a = 0, b = n - 1; a < n; b = a++) {
      if ((qy[a] > y) !== (qy[b] > y)) cut.push((qx[b] - qx[a]) * (y - qy[a]) / (qy[b] - qy[a]) + qx[a]);
    }
    cut.sort((a, b) => a - b);
    for (let s = 0; s + 1 < cut.length; s += 2) {
      for (let i = max(1, ceil(cut[s] - 0.5)); i <= min(S - 2, floor(cut[s + 1] - 0.5)); i++) {
        const x = i + 0.5;
        if (fn) p = paintOf(fn(x / Z - 4.5, y / Z - 4.5));
        let v = 0.55 + (mx - x) / w * 0.14 + (my - y) / h * 0.2;
        if (bw > 0) {
          let best = bw * bw, nx = 0, ny = 0;
          for (let a = 0, b = n - 1; a < n; b = a++) {
            const ex = qx[b] - qx[a], ey = qy[b] - qy[a];
            let t = ((x - qx[a]) * ex + (y - qy[a]) * ey) / (ex * ex + ey * ey || 1);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const gx = qx[a] + ex * t - x, gy = qy[a] + ey * t - y, d = gx * gx + gy * gy;
            if (d < best) { best = d; nx = gx; ny = gy; }
          }
          const d = sqrt(best);
          if (d < bw && d > 0) v += (1 - d / bw) * (-0.55 * nx - 0.68 * ny) / d * 0.42;
        }
        if (p.flat) v = 0.5 + (v - 0.55) * 0.6;
        set(i, j, tone(p, v, i, j, ox, oy));
      }
    }
  }
}
function rect(x, y, w, h, c, bev) {
  poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c, bev === undefined ? 0.9 : bev);
}
function blk(i, j, w, c) {
  mark(i, j, i + w - 1, j + w - 1);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) set(i + x, j + y, c);
}
function inkOf(c) { return typeof c === "object" ? c.mid : col(c); }
function dot(x, y, c, w) { w = w || 2; blk(rd(X(x) - w / 2), rd(X(y) - w / 2), w, inkOf(c)); }
function line(ax, ay, bx, by, c, w) {
  w = w || 2;
  const k = inkOf(c), x0 = X(ax) - w / 2, y0 = X(ay) - w / 2, x1 = X(bx) - w / 2, y1 = X(by) - w / 2;
  const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0))));
  for (let i = 0; i <= n; i++) blk(rd(x0 + (x1 - x0) * i / n), rd(y0 + (y1 - y0) * i / n), w, k);
}
function curve(pts, r0, r1, c) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
  }
}
function bez(a, b, c, n) {
  const res = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    res.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return res;
}
// draw a group and separate it from what lies behind with a dark seam
function part(fn, edge) {
  const prev = G;
  G = T; dx0 = S; dy0 = S; dx1 = 0; dy1 = 0;
  fn();
  G = prev;
  const e = edge ? col(edge) : 0;
  const ax = max(1, dx0 - 1), bx = min(S - 2, dx1 + 1), ay = max(1, dy0 - 1), by = min(S - 2, dy1 + 1);
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (!T[k] && prev[k] && (T[k - 1] || T[k + 1] || T[k - S] || T[k + S])) prev[k] = e || mix(prev[k], INK, 0.58);
    }
  }
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (T[k]) { prev[k] = T[k]; T[k] = 0; }
    }
  }
}
function back(fn) { const prev = G; G = U; fn(); G = prev; }
function front(fn) { const prev = G; G = O; fn(); G = prev; }
function clip(fn) { only = true; fn(); only = false; }
// pre-rendered layer
function bake(fn) {
  const buf = new Uint32Array(S * S), prev = G;
  G = buf; fn(); G = prev;
  const at = [], cs = [], ring = [];
  let x0 = S, y0 = S, x1 = 0, y1 = 0;
  for (let j = 1; j < S - 1; j++) {
    for (let i = 1; i < S - 1; i++) {
      const k = j * S + i;
      if (buf[k]) {
        at.push(k); cs.push(buf[k]);
        x0 = min(x0, i); x1 = max(x1, i); y0 = min(y0, j); y1 = max(y1, j);
      } else if (buf[k - 1] || buf[k + 1] || buf[k - S] || buf[k + S]) ring.push(k);
    }
  }
  return { buf, at: Int32Array.from(at), cs: Uint32Array.from(cs), ring: Int32Array.from(ring), x0, y0, x1, y1 };
}
// stamp a layer, offset in scene units
function put(L, x, y, noSeam) {
  const ox = rd((x || 0) * Z), oy = rd((y || 0) * Z), off = oy * S + ox;
  if (!noSeam) {
    for (let n = 0; n < L.ring.length; n++) {
      const k = L.ring[n] + off;
      if (k >= 0 && k < S * S && G[k]) G[k] = mix(G[k], INK, 0.58);
    }
  }
  if (L.x0 + ox > 0 && L.x1 + ox < S - 1 && L.y0 + oy > 0 && L.y1 + oy < S - 1) {
    for (let n = 0; n < L.at.length; n++) G[L.at[n] + off] = L.cs[n];
  } else {
    for (let n = 0; n < L.at.length; n++) set(L.at[n] % S + ox, (L.at[n] / S | 0) + oy, L.cs[n]);
  }
}
// stamp a layer rotated / scaled around (cx, cy)
function spin(L, ang, cx, cy, x, y, sx, sy) {
  const ca = cos(ang), sa = sin(ang), px = X(cx), py = X(cy), tx = (x || 0) * Z, ty = (y || 0) * Z;
  sx = sx || 1; sy = sy || 1;
  let ax = S, ay = S, bx = 0, by = 0;
  for (let n = 0; n < 4; n++) {
    const u = ((n & 1 ? L.x1 + 1 : L.x0) - px) * sx, v = ((n & 2 ? L.y1 + 1 : L.y0) - py) * sy;
    const qx = px + tx + u * ca - v * sa, qy = py + ty + u * sa + v * ca;
    ax = min(ax, floor(qx)); bx = max(bx, ceil(qx)); ay = min(ay, floor(qy)); by = max(by, ceil(qy));
  }
  mark(max(1, ax), max(1, ay), min(S - 2, bx), min(S - 2, by));
  for (let j = max(1, ay); j <= min(S - 2, by); j++) {
    for (let i = max(1, ax); i <= min(S - 2, bx); i++) {
      const u = i + 0.5 - px - tx, v = j + 0.5 - py - ty;
      const a = floor(px + (u * ca + v * sa) / sx), b = floor(py + (v * ca - u * sa) / sy);
      if (a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
      const c = L.buf[b * S + a];
      if (c) set(i, j, c);
    }
  }
}
function spark(x, y, r, c, c2) {
  const prev = G;
  G = O;
  const i = rd(X(x)), j = rd(X(y)), n = rd(r * Z) + 1, a = col(c), b = col(c2 || c);
  for (let k = 1; k <= n; k++) {
    const q = k > n * 0.6 ? a : b;
    set(i - k, j, q); set(i + k, j, q); set(i, j - k, q); set(i, j + k, q);
  }
  for (let k = 1; k <= (n >> 2) + 1; k++) { set(i - k, j - k, a); set(i + k, j - k, a); set(i - k, j + k, a); set(i + k, j + k, a); }
  blk(i - 1, j - 1, 3, WHITE);
  G = prev;
}
function steam(x0, yb, h, t, off) {
  const prev = G;
  G = U;
  const hiC = col("B"), loC = col("A");
  for (let q = 0; q < h * Z; q++) {
    const k = q / Z, s = (((k - t * 24 / TAU + off) % 12) + 12) % 12;
    if (s >= 8.4) continue;
    const i = rd(X(x0 + 2 * sin(k * 0.42 - 2 * t + off))), j = rd(X(yb)) - q;
    const w = 1 + rd(2.6 * sin(s / 8.4 * PI));
    for (let n = 0; n < w; n++) set(i - (w >> 1) + n, j, n * 2 < w ? hiC : loC);
  }
  G = prev;
}
function finish() {
  for (let k = S + 1; k < S * S - S - 1; k++) {
    let c = O[k] || B[k];
    if (!c) {
      const n = B[k - S] || B[k - 1] || B[k + 1] || B[k + S];
      c = n ? ink(n) : U[k];
    }
    out[k] = c;
  }
  ctx.putImageData(img, 0, 0);
}

const steel = P(["#2c2234", "#3d3a52", "#6c6a86", "#a7a8c0"], "metal");
const mag = bake(() => {
  part(() => {
    poly([[14, 8], [46, 8], [46, 58], [14, 58]], steel, 2.2);
    rect(17, 11, 27, 46, P(["#1a2450", "#23386e", "#2f64b4"], "soft"), 0);
    for (let y = 11; y < 57; y++) { dot(18, y, "r"); dot(19, y, "s", 1); dot(42, y, "R"); }
    for (let y = 14; y < 56; y += 7) { ell(15.4, y, 0.7, 0.7, "K"); ell(44.6, y, 0.7, 0.7, "K"); dot(45.2, y + 0.6, "A", 1); }
  });
  part(() => {
    poly([[14, 4], [22, 4], [20, 10], [14, 11]], P("zAB", "metal"), 1.4);
    poly([[38, 4], [46, 4], [46, 11], [40, 10]], P("yzA", "metal"), 1.4);
  });
  line(21, 13, 27, 13, "t", 1); line(20, 14, 20, 24, "t", 1); line(20, 27, 20, 29, "s", 1);
});
const plate = bake(() => {
  part(() => {
    poly([[11, 58], [49, 58], [51, 64], [9, 64]], P("yzAB", "metal"), 1.6);
    line(12, 59.5, 47, 59.5, "A", 1); line(12, 62.5, 47, 62.5, "y", 1);
    for (const x of [15, 45]) { ell(x, 61, 1.2, 1.2, "yzA"); line(x - 0.7, 61, x + 0.7, 61, "K", 1); }
  });
  part(() => {
    rect(52, 9, 10, 46, steel, 1.4);
    rect(53.4, 10.4, 7.2, 43.2, "Q", 0);
  });
});
function bulletAt(x, y) {
  return bake(() => {
    part(() => {
      const brass = P(["#a5600f", "#e0961f", "#ffcb3d", "#fff09a"], (i, j) => (j >= 0 && j < 3 ? 0.14 : j > 8 ? -0.2 : 0));
      rect(x + 2, y, 14, 6, brass, 1.2);
      rect(x, y, 2, 6, P("ijk", "metal"), 0.8);
      line(x + 4, y, x + 4, y + 5, "i", 2); line(x + 5, y, x + 5, y + 5, "l", 1);
      line(x + 7, y + 1, x + 14, y + 1, "l", 2);
      line(x + 8, y + 4.6, x + 15, y + 4.6, "i", 1);
      poly([[x + 15.5, y - 0.5], [x + 20, y - 0.3], [x + 23, y + 1], [x + 24, y + 2.5], [x + 23, y + 4], [x + 20, y + 5.3], [x + 15.5, y + 5.5]], P(["#7a4028", "#ab6434", "#d89452", "#ffdcb8"], "metal"), 2.4);
      line(x + 17, y + 1, x + 21, y + 1.3, "I", 1);
    });
  });
}
const rounds = [bulletAt(18, 11), bulletAt(21, 11)];
const lamps = ["o", "c", "off"].map(k => bake(() => {
  const main = k === "o" ? P("nop") : k === "c" ? P("bcd") : P(["#2c2234", "#4a3a50"]);
  rect(54, 11, 6, 5, main, 1.3);
  if (k !== "off") line(54.2, 11.2, 58, 11.2, k === "o" ? "p" : "d", 1);
}));
function scene(f, t) {
  put(mag);
  const gone = f < 48 ? min(7, floor(f / 6)) : 0;
  const lift = f >= 48 ? rd(48 * Math.pow(1 - (f - 47) / 13, 2)) : 0;
  for (let n = gone; n < 7; n++) {
    const y = n * 7 + lift;
    if (11 + y > 52) continue;
    put(rounds[n % 2], 0, y);
  }
  if (f < 48 && f % 6 >= 4 && gone < 7) {
    const y = 11 + gone * 7;
    front(() => { for (let k = 0; k < 3; k++) line(47 + k, y + k * 2, 49 + k, y + k * 2, "l", 1); });
  }
  if (f >= 42 && f < 48) part(() => { rect(18, 55, 25, 4, f % 4 < 2 ? P("bcd") : P("abc")); });
  put(plate);
  const left = f >= 48 ? (f >= 54 ? 7 : 0) : 7 - gone;
  for (let n = 0; n < 7; n++) put(lamps[n >= 7 - left ? (left <= 2 ? 1 : 0) : 2], 0, n * 6, true);
  if (f >= 54) spark(40, 14, 3 - floor((f - 54) / 2), "l", "W");
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return ammo_magazine_hi;
},
function(){
const stave_church_hi = (() => {
const N = 64;
const S = 164, Z = S / 76;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const U = new Uint32Array(S * S), B = new Uint32Array(S * S), O = new Uint32Array(S * S), T = new Uint32Array(S * S);
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round, abs = Math.abs;
const min = Math.min, max = Math.max, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
const HEX = {
  K: "251728", Q: "2c2234", R: "4a3a50", W: "ffffff", a: "6e1423", b: "a8202c", c: "dc3a36", d: "ff7058",
  e: "4a2420", f: "7a4028", g: "ab6434", h: "d89452", i: "a5600f", j: "e0961f", k: "ffcb3d", l: "fff09a",
  m: "1f4f3a", n: "34793f", o: "62ac45", p: "aedb5c", q: "23386e", r: "2f64b4", s: "4fa4e4", t: "a6dcff",
  u: "3b2466", v: "6a3ea8", w: "9a68dc", x: "cfa6ff", y: "3d3a52", z: "6c6a86", A: "a7a8c0", B: "d9dce8",
  C: "b8446c", D: "f07a9c", E: "ffc0cc", F: "9a5540", G: "d58a62", H: "f6b88a", I: "ffdcb8",
  J: "c9a46e", L: "ecd09a", M: "fff2cc", N: "1e5a66", O: "2f9a9a", P: "8ce0d0",
  T: "34201e", U: "553228", V: "7c4c34", X: "f2a81d", Y: "ffe94a", Z: "ff8a2a"
};
function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
function col(s) {
  if (typeof s === "number") return s;
  const n = parseInt(s.length === 1 ? HEX[s] : s.slice(1), 16);
  return pack(n >> 16, n >> 8, n);
}
function mix(a, b, t) {
  const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
  return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
}
const INK = col("#1c0e28"), WHITE = col("#fffdf2");
function ink(c) { return mix(c, INK, 0.7); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function hash(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
function h2(x, y) { return hash(x, y) / 4294967295; }
const RN = new Float32Array(4096);
for (let i = 0; i < 4096; i++) RN[i] = h2(i & 63, i >> 6);
function vn(x, y) {
  const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
  const a = RN[((yi & 63) << 6) | (xi & 63)], b = RN[((yi & 63) << 6) | ((xi + 1) & 63)];
  const c = RN[(((yi + 1) & 63) << 6) | (xi & 63)], d = RN[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
// textures: brightness offset from local pixel coordinates
const TX = {
  wood: (i, j) => (vn(i * 0.07, j * 0.55) - 0.5) * 0.3 + (sin(j * 1.25 + vn(i * 0.09, j * 0.12) * 7) > 0.86 ? -0.16 : 0),
  woodv: (i, j) => (vn(i * 0.55, j * 0.07) - 0.5) * 0.3 + (sin(i * 1.25 + vn(i * 0.12, j * 0.09) * 7) > 0.86 ? -0.16 : 0),
  stone: (i, j) => (vn(i * 0.24, j * 0.24) - 0.5) * 0.34 + (h2(i, j) > 0.92 ? -0.14 : h2(i, j) < 0.06 ? 0.1 : 0),
  cloth: (i, j) => (((i + j) & 3) === 0 ? -0.06 : ((i - j) & 3) === 0 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
  fur: (i, j) => (vn(i * 0.75, j * 0.2) - 0.5) * 0.34 + (vn(i * 0.14, j * 0.14) - 0.5) * 0.12,
  metal: (i, j) => (sin((i + j) * 0.17) > 0.9 ? 0.16 : 0) + (vn(i * 0.04, j * 0.6) - 0.5) * 0.08,
  food: (i, j) => (vn(i * 0.33, j * 0.33) - 0.5) * 0.28 + (h2(i, j) > 0.95 ? 0.18 : 0),
  soft: (i, j) => (vn(i * 0.11, j * 0.11) - 0.5) * 0.09
};
const PAINTS = new Map();
function P(spec, tex) {
  const key = String(spec) + "|" + (tex || "");
  let p = typeof tex === "function" ? null : PAINTS.get(key);
  if (p) return p;
  const src = (Array.isArray(spec) ? spec : spec.split("")).map(col);
  const flat = src.length === 1;
  const stops = flat ? [mix(src[0], INK, 0.5), src[0], mix(src[0], WHITE, 0.4)]
    : [mix(src[0], INK, 0.3)].concat(src, [mix(src[src.length - 1], WHITE, 0.4)]);
  const r = new Uint32Array(15);
  for (let i = 0; i < 15; i++) {
    const at = i / 14 * (stops.length - 1), k = min(stops.length - 2, at | 0);
    r[i] = mix(stops[k], stops[k + 1], at - k);
  }
  p = { r, flat, tex: typeof tex === "function" ? tex : TX[tex] || null, mid: flat ? src[0] : src[src.length >> 1] };
  if (typeof tex !== "function") PAINTS.set(key, p);
  return p;
}
function paintOf(c) { return typeof c === "string" || Array.isArray(c) ? P(c) : c; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
let G = B, only = false, dx0 = S, dy0 = S, dx1 = 0, dy1 = 0;
function X(x) { return (x + 4.5) * Z; }
function mark(a, b, c, d) { if (a < dx0) dx0 = a; if (b < dy0) dy0 = b; if (c > dx1) dx1 = c; if (d > dy1) dy1 = d; }
function set(i, j, c) {
  if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
  const k = j * S + i;
  if (only && !G[k]) return;
  G[k] = c;
}
function tone(p, v, i, j, ox, oy) {
  if (p.tex) v += p.tex(i - ox, j - oy);
  const k = ((v + BAYER[((j & 3) << 2) | (i & 3)]) * 14 + 0.5) | 0;
  return p.r[k < 0 ? 0 : k > 14 ? 14 : k];
}
function light(p, nx, ny, nz) {
  const lam = -0.48 * nx - 0.58 * ny + 0.66 * nz;
  if (p.flat) return 0.5 + (lam - 0.62) * 0.46;
  let v = 0.1 + 0.78 * (lam > 0 ? lam : 0);
  if (nx * 0.65 + ny * 0.65 > 0.6) v += 0.12;
  if (lam > 0.965) v += 0.14;
  return v;
}
function ell(cx, cy, rx, ry, c, ang) {
  const p = paintOf(c), ca = cos(ang || 0), sa = sin(ang || 0);
  const PX = X(cx), PY = X(cy), RX = (rx + 0.3) * Z, RY = (ry + 0.3) * Z, m = max(RX, RY);
  const x0 = max(1, floor(PX - m)), x1 = min(S - 2, ceil(PX + m)), y0 = max(1, floor(PY - m)), y1 = min(S - 2, ceil(PY + m));
  const ox = rd(PX), oy = rd(PY);
  mark(x0, y0, x1, y1);
  for (let j = y0; j <= y1; j++) {
    for (let i = x0; i <= x1; i++) {
      const x = i + 0.5 - PX, y = j + 0.5 - PY;
      const a = (x * ca + y * sa) / RX, b = (y * ca - x * sa) / RY, d = a * a + b * b;
      if (d > 1) continue;
      set(i, j, tone(p, light(p, a * ca - b * sa, a * sa + b * ca, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
function seg(ax, ay, bx, by, r0, r1, c) {
  const p = paintOf(c), x0 = X(ax), y0 = X(ay), x1 = X(bx), y1 = X(by);
  const R0 = (r0 + 0.2) * Z, R1 = (r1 + 0.2) * Z, m = max(R0, R1);
  const ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
  const lo = max(1, floor(min(x0, x1) - m)), hi = min(S - 2, ceil(max(x0, x1) + m));
  const top = max(1, floor(min(y0, y1) - m)), bot = min(S - 2, ceil(max(y0, y1) + m));
  const ox = rd(x0), oy = rd(y0);
  mark(lo, top, hi, bot);
  for (let j = top; j <= bot; j++) {
    for (let i = lo; i <= hi; i++) {
      let t = ((i + 0.5 - x0) * ux + (j + 0.5 - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const x = i + 0.5 - x0 - ux * t, y = j + 0.5 - y0 - uy * t, r = R0 + (R1 - R0) * t;
      const d = (x * x + y * y) / (r * r);
      if (d > 1) continue;
      set(i, j, tone(p, light(p, x / r, y / r, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
// polygon with a lit bevel along its edges
function poly(pts, c, bev) {
  const fn = typeof c === "function" ? c : null;
  let p = fn ? null : paintOf(c);
  const n = pts.length, qx = new Array(n), qy = new Array(n);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < n; k++) {
    qx[k] = X(pts[k][0]); qy[k] = X(pts[k][1]);
    x0 = min(x0, qx[k]); x1 = max(x1, qx[k]); y0 = min(y0, qy[k]); y1 = max(y1, qy[k]);
  }
  const bw = (bev === undefined ? 1.6 : bev) * Z, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
  const ox = rd(qx[0]), oy = rd(qy[0]);
  mark(max(1, floor(x0)), max(1, floor(y0)), min(S - 2, ceil(x1)), min(S - 2, ceil(y1)));
  const cut = [];
  for (let j = max(1, floor(y0)); j <= min(S - 2, ceil(y1)); j++) {
    const y = j + 0.5;
    cut.length = 0;
    for (let a = 0, b = n - 1; a < n; b = a++) {
      if ((qy[a] > y) !== (qy[b] > y)) cut.push((qx[b] - qx[a]) * (y - qy[a]) / (qy[b] - qy[a]) + qx[a]);
    }
    cut.sort((a, b) => a - b);
    for (let s = 0; s + 1 < cut.length; s += 2) {
      for (let i = max(1, ceil(cut[s] - 0.5)); i <= min(S - 2, floor(cut[s + 1] - 0.5)); i++) {
        const x = i + 0.5;
        if (fn) p = paintOf(fn(x / Z - 4.5, y / Z - 4.5));
        let v = 0.55 + (mx - x) / w * 0.14 + (my - y) / h * 0.2;
        if (bw > 0) {
          let best = bw * bw, nx = 0, ny = 0;
          for (let a = 0, b = n - 1; a < n; b = a++) {
            const ex = qx[b] - qx[a], ey = qy[b] - qy[a];
            let t = ((x - qx[a]) * ex + (y - qy[a]) * ey) / (ex * ex + ey * ey || 1);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const gx = qx[a] + ex * t - x, gy = qy[a] + ey * t - y, d = gx * gx + gy * gy;
            if (d < best) { best = d; nx = gx; ny = gy; }
          }
          const d = sqrt(best);
          if (d < bw && d > 0) v += (1 - d / bw) * (-0.55 * nx - 0.68 * ny) / d * 0.42;
        }
        if (p.flat) v = 0.5 + (v - 0.55) * 0.6;
        set(i, j, tone(p, v, i, j, ox, oy));
      }
    }
  }
}
function rect(x, y, w, h, c, bev) {
  poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c, bev === undefined ? 0.9 : bev);
}
function blk(i, j, w, c) {
  mark(i, j, i + w - 1, j + w - 1);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) set(i + x, j + y, c);
}
function inkOf(c) { return typeof c === "object" ? c.mid : col(c); }
function dot(x, y, c, w) { w = w || 2; blk(rd(X(x) - w / 2), rd(X(y) - w / 2), w, inkOf(c)); }
function line(ax, ay, bx, by, c, w) {
  w = w || 2;
  const k = inkOf(c), x0 = X(ax) - w / 2, y0 = X(ay) - w / 2, x1 = X(bx) - w / 2, y1 = X(by) - w / 2;
  const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0))));
  for (let i = 0; i <= n; i++) blk(rd(x0 + (x1 - x0) * i / n), rd(y0 + (y1 - y0) * i / n), w, k);
}
function curve(pts, r0, r1, c) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
  }
}
function bez(a, b, c, n) {
  const res = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    res.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return res;
}
// draw a group and separate it from what lies behind with a dark seam
function part(fn, edge) {
  const prev = G;
  G = T; dx0 = S; dy0 = S; dx1 = 0; dy1 = 0;
  fn();
  G = prev;
  const e = edge ? col(edge) : 0;
  const ax = max(1, dx0 - 1), bx = min(S - 2, dx1 + 1), ay = max(1, dy0 - 1), by = min(S - 2, dy1 + 1);
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (!T[k] && prev[k] && (T[k - 1] || T[k + 1] || T[k - S] || T[k + S])) prev[k] = e || mix(prev[k], INK, 0.58);
    }
  }
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (T[k]) { prev[k] = T[k]; T[k] = 0; }
    }
  }
}
function back(fn) { const prev = G; G = U; fn(); G = prev; }
function front(fn) { const prev = G; G = O; fn(); G = prev; }
function clip(fn) { only = true; fn(); only = false; }
// pre-rendered layer
function bake(fn) {
  const buf = new Uint32Array(S * S), prev = G;
  G = buf; fn(); G = prev;
  const at = [], cs = [], ring = [];
  let x0 = S, y0 = S, x1 = 0, y1 = 0;
  for (let j = 1; j < S - 1; j++) {
    for (let i = 1; i < S - 1; i++) {
      const k = j * S + i;
      if (buf[k]) {
        at.push(k); cs.push(buf[k]);
        x0 = min(x0, i); x1 = max(x1, i); y0 = min(y0, j); y1 = max(y1, j);
      } else if (buf[k - 1] || buf[k + 1] || buf[k - S] || buf[k + S]) ring.push(k);
    }
  }
  return { buf, at: Int32Array.from(at), cs: Uint32Array.from(cs), ring: Int32Array.from(ring), x0, y0, x1, y1 };
}
// stamp a layer, offset in scene units
function put(L, x, y, noSeam) {
  const ox = rd((x || 0) * Z), oy = rd((y || 0) * Z), off = oy * S + ox;
  if (!noSeam) {
    for (let n = 0; n < L.ring.length; n++) {
      const k = L.ring[n] + off;
      if (k >= 0 && k < S * S && G[k]) G[k] = mix(G[k], INK, 0.58);
    }
  }
  if (L.x0 + ox > 0 && L.x1 + ox < S - 1 && L.y0 + oy > 0 && L.y1 + oy < S - 1) {
    for (let n = 0; n < L.at.length; n++) G[L.at[n] + off] = L.cs[n];
  } else {
    for (let n = 0; n < L.at.length; n++) set(L.at[n] % S + ox, (L.at[n] / S | 0) + oy, L.cs[n]);
  }
}
// stamp a layer rotated / scaled around (cx, cy)
function spin(L, ang, cx, cy, x, y, sx, sy) {
  const ca = cos(ang), sa = sin(ang), px = X(cx), py = X(cy), tx = (x || 0) * Z, ty = (y || 0) * Z;
  sx = sx || 1; sy = sy || 1;
  let ax = S, ay = S, bx = 0, by = 0;
  for (let n = 0; n < 4; n++) {
    const u = ((n & 1 ? L.x1 + 1 : L.x0) - px) * sx, v = ((n & 2 ? L.y1 + 1 : L.y0) - py) * sy;
    const qx = px + tx + u * ca - v * sa, qy = py + ty + u * sa + v * ca;
    ax = min(ax, floor(qx)); bx = max(bx, ceil(qx)); ay = min(ay, floor(qy)); by = max(by, ceil(qy));
  }
  mark(max(1, ax), max(1, ay), min(S - 2, bx), min(S - 2, by));
  for (let j = max(1, ay); j <= min(S - 2, by); j++) {
    for (let i = max(1, ax); i <= min(S - 2, bx); i++) {
      const u = i + 0.5 - px - tx, v = j + 0.5 - py - ty;
      const a = floor(px + (u * ca + v * sa) / sx), b = floor(py + (v * ca - u * sa) / sy);
      if (a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
      const c = L.buf[b * S + a];
      if (c) set(i, j, c);
    }
  }
}
function spark(x, y, r, c, c2) {
  const prev = G;
  G = O;
  const i = rd(X(x)), j = rd(X(y)), n = rd(r * Z) + 1, a = col(c), b = col(c2 || c);
  for (let k = 1; k <= n; k++) {
    const q = k > n * 0.6 ? a : b;
    set(i - k, j, q); set(i + k, j, q); set(i, j - k, q); set(i, j + k, q);
  }
  for (let k = 1; k <= (n >> 2) + 1; k++) { set(i - k, j - k, a); set(i + k, j - k, a); set(i - k, j + k, a); set(i + k, j + k, a); }
  blk(i - 1, j - 1, 3, WHITE);
  G = prev;
}
function steam(x0, yb, h, t, off) {
  const prev = G;
  G = U;
  const hiC = col("B"), loC = col("A");
  for (let q = 0; q < h * Z; q++) {
    const k = q / Z, s = (((k - t * 24 / TAU + off) % 12) + 12) % 12;
    if (s >= 8.4) continue;
    const i = rd(X(x0 + 2 * sin(k * 0.42 - 2 * t + off))), j = rd(X(yb)) - q;
    const w = 1 + rd(2.6 * sin(s / 8.4 * PI));
    for (let n = 0; n < w; n++) set(i - (w >> 1) + n, j, n * 2 < w ? hiC : loC);
  }
  G = prev;
}
function finish() {
  for (let k = S + 1; k < S * S - S - 1; k++) {
    let c = O[k] || B[k];
    if (!c) {
      const n = B[k - S] || B[k - 1] || B[k + 1] || B[k + S];
      c = n ? ink(n) : U[k];
    }
    out[k] = c;
  }
  ctx.putImageData(img, 0, 0);
}

const tar = P(["#34201e", "#4a2420", "#7a4028", "#ab6434"], "woodv");
const trim = P("fghL", "wood");
function roof(cx, top, bot, tw, bw) {
  part(() => {
    const shingle = P(["#24141a", "#34201e", "#553228", "#7c4c34", "#a06c4c"], (i, j) => {
      const row = floor((j + 40) / 4), m = (j + 40) % 4, q = (i + 200 + (row & 1) * 3) % 6;
      return (m === 3 ? -0.3 : m === 0 ? 0.12 : 0) + (q === 0 ? -0.2 : q === 1 ? 0.09 : 0) + (h2(floor((i + 200 + (row & 1) * 3) / 6), row) - 0.5) * 0.18;
    });
    poly([[cx - tw, top], [cx + tw, top], [cx + bw, bot], [cx - bw, bot]], shingle, 1.2);
  });
  line(cx - bw + 0.6, bot - 0.8, cx - tw, top, "W", 2);
  line(cx + bw - 0.6, bot - 0.8, cx + tw, top, "A", 1);
  for (let x = cx - bw + 1; x < cx + bw - 1; x += 0.5) {
    if (hash(x * 2, bot) % 5 < 3) {
      dot(x, bot - 0.8, x < cx ? "W" : "B", 2);
      if (hash(x * 2, bot + 3) % 7 === 0) line(x, bot, x, bot + 1.2, "B", 1);
    }
  }
  line(cx - tw, top, cx + tw, top, "B", 2);
  line(cx - tw, top - 0.4, cx + 1, top - 0.4, "W", 2);
}
function dragon(x, y, d) {
  part(() => {
    curve(bez([x, y + 3], [x + d * 4, y + 1], [x + d * 5, y - 4], 8), 1.3, 0.9, "fgh");
    ell(x + d * 5.6, y - 5, 1.8, 1.4, "fghL", d * 0.3);
    seg(x + d * 6, y - 5.2, x + d * 8, y - 6, 0.7, 0.3, "ghL");
    seg(x + d * 6, y - 4.2, x + d * 7.4, y - 3, 0.5, 0.3, "fgh");
    seg(x + d * 5, y - 6, x + d * 3, y - 8.2, 0.7, 0.2, "ghL");
    dot(x + d * 5.6, y - 5.4, "Y", 2);
    dot(x + d * 2, y + 1, "h", 1); dot(x + d * 4, y - 1, "h", 1);
  });
}
const church = bake(() => {
  part(() => {
    rect(32.6, 8, 3, 8, tar);
    rect(33.6, 4, 1.2, 5, "k", 0.3);
    rect(32, 5, 4.6, 1.2, "k", 0.3);
  });
  part(() => { rect(29, 17, 11, 8, tar); line(32, 19, 32, 24, "T", 1); line(36, 19, 36, 24, "T", 1); });
  roof(34, 12, 19, 1, 10);
  dragon(42, 17, 1);
  dragon(26, 17, -1);
  part(() => {
    rect(24, 28, 21, 9, tar);
    for (let x = 27.5; x < 45; x += 3) line(x, 29, x, 36, "T", 1);
  });
  roof(34, 21, 29, 4, 16);
  dragon(47, 26, 1);
  dragon(21, 26, -1);
  part(() => {
    rect(14, 43, 41, 18, tar);
    for (let x = 17; x < 54; x += 3) { line(x, 44, x, 60, "T", 1); line(x + 0.6, 44, x + 0.6, 60, "V", 1); }
    rect(14, 58, 41, 3, P("eUV", "stone"));
    for (let x = 17; x < 54; x += 5) line(x, 58, x, 60, "T", 1);
  });
  roof(34, 34, 45, 8, 27);
  dragon(57, 41, 1);
  dragon(11, 41, -1);
  part(() => { poly([[27, 49], [34, 40], [41, 49]], tar); rect(28, 48, 13, 13, trim); });
  line(27, 49, 34, 40.6, "W", 2);
  line(34, 40.6, 41, 49, "B", 2);
  ell(34.5, 45.5, 1.6, 1.6, "ijk");
  part(() => {
    ell(34.5, 52, 4, 4, "T");
    rect(31, 52, 8, 9, "T", 0);
    ell(34.5, 53, 2.6, 3, tar);
    rect(32, 53, 6, 8, P("efg", "woodv"));
    line(34.6, 50.5, 34.6, 60, "T", 1);
    for (const y of [53, 58]) line(32.4, y, 37, y, "y", 1);
    dot(36.4, 56, "k", 3);
  });
});
const panes = ["k", "Y"].map(warm => bake(() => {
  const glow = P(warm === "k" ? ["#e0961f", "#ffcb3d", "#fff09a"] : ["#ffcb3d", "#ffe94a", "#ffffff"]);
  for (const x of [31, 36]) {
    part(() => { rect(x, 28.6, 3, 3.4, glow, 1); });
    line(x + 1, 28.6, x + 1, 31.4, "f", 1);
  }
  for (const x of [18, 24, 45, 51]) {
    part(() => { rect(x - 1, 50, 4, 6, glow, 1.4); }, "T");
    line(x + 0.5, 50, x + 0.5, 55.4, "f", 1);
    line(x - 1, 52.5, x + 2.4, 52.5, "f", 1);
    line(x - 1.4, 49.2, x + 2.8, 49.2, "h", 2);
    line(x - 1.4, 56.2, x + 2.8, 56.2, "W", 2);
  }
}));
const drift = bake(() => {
  part(() => {
    const snow = P(["#8a8cb0", "#a7a8c0", "#d9dce8", "#ffffff"], "soft");
    ell(20, 63, 16, 3, snow);
    ell(48, 63, 16, 3, snow);
    rect(20, 62, 29, 3, snow);
    ell(34, 61.6, 10, 1.4, snow);
    for (let i = 0; i < 26; i++) dot(8 + hash(i, 2) % 52, 62 + hash(i, 5) % 3, i % 2 ? "W" : "t", 1);
  });
});
function scene(f, t) {
  put(church);
  put(panes[f % 16 < 8 ? 0 : 1], 0, 0, true);
  put(drift);
  front(() => {
    for (let i = 0; i < 28; i++) {
      const x = 3 + hash(i, 7) % 61 + 1.6 * sin(t * 2 + i);
      const y = 2 + (hash(i, 3) % 64 + f) % 64;
      dot(x, y, "W", i % 3 ? 2 : 3);
      if (i % 4 === 0) { dot(x + 0.8, y, "t", 1); dot(x, y + 0.8, "t", 1); }
    }
  });
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return stave_church_hi;
},
function(){
const noborigama_hi = (() => {
const N = 48;
const S = 164, Z = S / 76;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const U = new Uint32Array(S * S), B = new Uint32Array(S * S), O = new Uint32Array(S * S), T = new Uint32Array(S * S);
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round, abs = Math.abs;
const min = Math.min, max = Math.max, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
const HEX = {
  K: "251728", Q: "2c2234", R: "4a3a50", W: "ffffff", a: "6e1423", b: "a8202c", c: "dc3a36", d: "ff7058",
  e: "4a2420", f: "7a4028", g: "ab6434", h: "d89452", i: "a5600f", j: "e0961f", k: "ffcb3d", l: "fff09a",
  m: "1f4f3a", n: "34793f", o: "62ac45", p: "aedb5c", q: "23386e", r: "2f64b4", s: "4fa4e4", t: "a6dcff",
  u: "3b2466", v: "6a3ea8", w: "9a68dc", x: "cfa6ff", y: "3d3a52", z: "6c6a86", A: "a7a8c0", B: "d9dce8",
  C: "b8446c", D: "f07a9c", E: "ffc0cc", F: "9a5540", G: "d58a62", H: "f6b88a", I: "ffdcb8",
  J: "c9a46e", L: "ecd09a", M: "fff2cc", N: "1e5a66", O: "2f9a9a", P: "8ce0d0",
  T: "34201e", U: "553228", V: "7c4c34", X: "f2a81d", Y: "ffe94a", Z: "ff8a2a"
};
function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
function col(s) {
  if (typeof s === "number") return s;
  const n = parseInt(s.length === 1 ? HEX[s] : s.slice(1), 16);
  return pack(n >> 16, n >> 8, n);
}
function mix(a, b, t) {
  const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
  return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
}
const INK = col("#1c0e28"), WHITE = col("#fffdf2");
function ink(c) { return mix(c, INK, 0.7); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function hash(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
function h2(x, y) { return hash(x, y) / 4294967295; }
const RN = new Float32Array(4096);
for (let i = 0; i < 4096; i++) RN[i] = h2(i & 63, i >> 6);
function vn(x, y) {
  const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
  const a = RN[((yi & 63) << 6) | (xi & 63)], b = RN[((yi & 63) << 6) | ((xi + 1) & 63)];
  const c = RN[(((yi + 1) & 63) << 6) | (xi & 63)], d = RN[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
// textures: brightness offset from local pixel coordinates
const TX = {
  wood: (i, j) => (vn(i * 0.07, j * 0.55) - 0.5) * 0.3 + (sin(j * 1.25 + vn(i * 0.09, j * 0.12) * 7) > 0.86 ? -0.16 : 0),
  woodv: (i, j) => (vn(i * 0.55, j * 0.07) - 0.5) * 0.3 + (sin(i * 1.25 + vn(i * 0.12, j * 0.09) * 7) > 0.86 ? -0.16 : 0),
  stone: (i, j) => (vn(i * 0.24, j * 0.24) - 0.5) * 0.34 + (h2(i, j) > 0.92 ? -0.14 : h2(i, j) < 0.06 ? 0.1 : 0),
  cloth: (i, j) => (((i + j) & 3) === 0 ? -0.06 : ((i - j) & 3) === 0 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
  fur: (i, j) => (vn(i * 0.75, j * 0.2) - 0.5) * 0.34 + (vn(i * 0.14, j * 0.14) - 0.5) * 0.12,
  metal: (i, j) => (sin((i + j) * 0.17) > 0.9 ? 0.16 : 0) + (vn(i * 0.04, j * 0.6) - 0.5) * 0.08,
  food: (i, j) => (vn(i * 0.33, j * 0.33) - 0.5) * 0.28 + (h2(i, j) > 0.95 ? 0.18 : 0),
  soft: (i, j) => (vn(i * 0.11, j * 0.11) - 0.5) * 0.09
};
const PAINTS = new Map();
function P(spec, tex) {
  const key = String(spec) + "|" + (tex || "");
  let p = typeof tex === "function" ? null : PAINTS.get(key);
  if (p) return p;
  const src = (Array.isArray(spec) ? spec : spec.split("")).map(col);
  const flat = src.length === 1;
  const stops = flat ? [mix(src[0], INK, 0.5), src[0], mix(src[0], WHITE, 0.4)]
    : [mix(src[0], INK, 0.3)].concat(src, [mix(src[src.length - 1], WHITE, 0.4)]);
  const r = new Uint32Array(15);
  for (let i = 0; i < 15; i++) {
    const at = i / 14 * (stops.length - 1), k = min(stops.length - 2, at | 0);
    r[i] = mix(stops[k], stops[k + 1], at - k);
  }
  p = { r, flat, tex: typeof tex === "function" ? tex : TX[tex] || null, mid: flat ? src[0] : src[src.length >> 1] };
  if (typeof tex !== "function") PAINTS.set(key, p);
  return p;
}
function paintOf(c) { return typeof c === "string" || Array.isArray(c) ? P(c) : c; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
let G = B, only = false, dx0 = S, dy0 = S, dx1 = 0, dy1 = 0;
function X(x) { return (x + 4.5) * Z; }
function mark(a, b, c, d) { if (a < dx0) dx0 = a; if (b < dy0) dy0 = b; if (c > dx1) dx1 = c; if (d > dy1) dy1 = d; }
function set(i, j, c) {
  if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
  const k = j * S + i;
  if (only && !G[k]) return;
  G[k] = c;
}
function tone(p, v, i, j, ox, oy) {
  if (p.tex) v += p.tex(i - ox, j - oy);
  const k = ((v + BAYER[((j & 3) << 2) | (i & 3)]) * 14 + 0.5) | 0;
  return p.r[k < 0 ? 0 : k > 14 ? 14 : k];
}
function light(p, nx, ny, nz) {
  const lam = -0.48 * nx - 0.58 * ny + 0.66 * nz;
  if (p.flat) return 0.5 + (lam - 0.62) * 0.46;
  let v = 0.1 + 0.78 * (lam > 0 ? lam : 0);
  if (nx * 0.65 + ny * 0.65 > 0.6) v += 0.12;
  if (lam > 0.965) v += 0.14;
  return v;
}
function ell(cx, cy, rx, ry, c, ang) {
  const p = paintOf(c), ca = cos(ang || 0), sa = sin(ang || 0);
  const PX = X(cx), PY = X(cy), RX = (rx + 0.3) * Z, RY = (ry + 0.3) * Z, m = max(RX, RY);
  const x0 = max(1, floor(PX - m)), x1 = min(S - 2, ceil(PX + m)), y0 = max(1, floor(PY - m)), y1 = min(S - 2, ceil(PY + m));
  const ox = rd(PX), oy = rd(PY);
  mark(x0, y0, x1, y1);
  for (let j = y0; j <= y1; j++) {
    for (let i = x0; i <= x1; i++) {
      const x = i + 0.5 - PX, y = j + 0.5 - PY;
      const a = (x * ca + y * sa) / RX, b = (y * ca - x * sa) / RY, d = a * a + b * b;
      if (d > 1) continue;
      set(i, j, tone(p, light(p, a * ca - b * sa, a * sa + b * ca, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
function seg(ax, ay, bx, by, r0, r1, c) {
  const p = paintOf(c), x0 = X(ax), y0 = X(ay), x1 = X(bx), y1 = X(by);
  const R0 = (r0 + 0.2) * Z, R1 = (r1 + 0.2) * Z, m = max(R0, R1);
  const ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
  const lo = max(1, floor(min(x0, x1) - m)), hi = min(S - 2, ceil(max(x0, x1) + m));
  const top = max(1, floor(min(y0, y1) - m)), bot = min(S - 2, ceil(max(y0, y1) + m));
  const ox = rd(x0), oy = rd(y0);
  mark(lo, top, hi, bot);
  for (let j = top; j <= bot; j++) {
    for (let i = lo; i <= hi; i++) {
      let t = ((i + 0.5 - x0) * ux + (j + 0.5 - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const x = i + 0.5 - x0 - ux * t, y = j + 0.5 - y0 - uy * t, r = R0 + (R1 - R0) * t;
      const d = (x * x + y * y) / (r * r);
      if (d > 1) continue;
      set(i, j, tone(p, light(p, x / r, y / r, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
// polygon with a lit bevel along its edges
function poly(pts, c, bev) {
  const fn = typeof c === "function" ? c : null;
  let p = fn ? null : paintOf(c);
  const n = pts.length, qx = new Array(n), qy = new Array(n);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < n; k++) {
    qx[k] = X(pts[k][0]); qy[k] = X(pts[k][1]);
    x0 = min(x0, qx[k]); x1 = max(x1, qx[k]); y0 = min(y0, qy[k]); y1 = max(y1, qy[k]);
  }
  const bw = (bev === undefined ? 1.6 : bev) * Z, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
  const ox = rd(qx[0]), oy = rd(qy[0]);
  mark(max(1, floor(x0)), max(1, floor(y0)), min(S - 2, ceil(x1)), min(S - 2, ceil(y1)));
  const cut = [];
  for (let j = max(1, floor(y0)); j <= min(S - 2, ceil(y1)); j++) {
    const y = j + 0.5;
    cut.length = 0;
    for (let a = 0, b = n - 1; a < n; b = a++) {
      if ((qy[a] > y) !== (qy[b] > y)) cut.push((qx[b] - qx[a]) * (y - qy[a]) / (qy[b] - qy[a]) + qx[a]);
    }
    cut.sort((a, b) => a - b);
    for (let s = 0; s + 1 < cut.length; s += 2) {
      for (let i = max(1, ceil(cut[s] - 0.5)); i <= min(S - 2, floor(cut[s + 1] - 0.5)); i++) {
        const x = i + 0.5;
        if (fn) p = paintOf(fn(x / Z - 4.5, y / Z - 4.5));
        let v = 0.55 + (mx - x) / w * 0.14 + (my - y) / h * 0.2;
        if (bw > 0) {
          let best = bw * bw, nx = 0, ny = 0;
          for (let a = 0, b = n - 1; a < n; b = a++) {
            const ex = qx[b] - qx[a], ey = qy[b] - qy[a];
            let t = ((x - qx[a]) * ex + (y - qy[a]) * ey) / (ex * ex + ey * ey || 1);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const gx = qx[a] + ex * t - x, gy = qy[a] + ey * t - y, d = gx * gx + gy * gy;
            if (d < best) { best = d; nx = gx; ny = gy; }
          }
          const d = sqrt(best);
          if (d < bw && d > 0) v += (1 - d / bw) * (-0.55 * nx - 0.68 * ny) / d * 0.42;
        }
        if (p.flat) v = 0.5 + (v - 0.55) * 0.6;
        set(i, j, tone(p, v, i, j, ox, oy));
      }
    }
  }
}
function rect(x, y, w, h, c, bev) {
  poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c, bev === undefined ? 0.9 : bev);
}
function blk(i, j, w, c) {
  mark(i, j, i + w - 1, j + w - 1);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) set(i + x, j + y, c);
}
function inkOf(c) { return typeof c === "object" ? c.mid : col(c); }
function dot(x, y, c, w) { w = w || 2; blk(rd(X(x) - w / 2), rd(X(y) - w / 2), w, inkOf(c)); }
function line(ax, ay, bx, by, c, w) {
  w = w || 2;
  const k = inkOf(c), x0 = X(ax) - w / 2, y0 = X(ay) - w / 2, x1 = X(bx) - w / 2, y1 = X(by) - w / 2;
  const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0))));
  for (let i = 0; i <= n; i++) blk(rd(x0 + (x1 - x0) * i / n), rd(y0 + (y1 - y0) * i / n), w, k);
}
function curve(pts, r0, r1, c) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
  }
}
function bez(a, b, c, n) {
  const res = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    res.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return res;
}
// draw a group and separate it from what lies behind with a dark seam
function part(fn, edge) {
  const prev = G;
  G = T; dx0 = S; dy0 = S; dx1 = 0; dy1 = 0;
  fn();
  G = prev;
  const e = edge ? col(edge) : 0;
  const ax = max(1, dx0 - 1), bx = min(S - 2, dx1 + 1), ay = max(1, dy0 - 1), by = min(S - 2, dy1 + 1);
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (!T[k] && prev[k] && (T[k - 1] || T[k + 1] || T[k - S] || T[k + S])) prev[k] = e || mix(prev[k], INK, 0.58);
    }
  }
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (T[k]) { prev[k] = T[k]; T[k] = 0; }
    }
  }
}
function back(fn) { const prev = G; G = U; fn(); G = prev; }
function front(fn) { const prev = G; G = O; fn(); G = prev; }
function clip(fn) { only = true; fn(); only = false; }
// pre-rendered layer
function bake(fn) {
  const buf = new Uint32Array(S * S), prev = G;
  G = buf; fn(); G = prev;
  const at = [], cs = [], ring = [];
  let x0 = S, y0 = S, x1 = 0, y1 = 0;
  for (let j = 1; j < S - 1; j++) {
    for (let i = 1; i < S - 1; i++) {
      const k = j * S + i;
      if (buf[k]) {
        at.push(k); cs.push(buf[k]);
        x0 = min(x0, i); x1 = max(x1, i); y0 = min(y0, j); y1 = max(y1, j);
      } else if (buf[k - 1] || buf[k + 1] || buf[k - S] || buf[k + S]) ring.push(k);
    }
  }
  return { buf, at: Int32Array.from(at), cs: Uint32Array.from(cs), ring: Int32Array.from(ring), x0, y0, x1, y1 };
}
// stamp a layer, offset in scene units
function put(L, x, y, noSeam) {
  const ox = rd((x || 0) * Z), oy = rd((y || 0) * Z), off = oy * S + ox;
  if (!noSeam) {
    for (let n = 0; n < L.ring.length; n++) {
      const k = L.ring[n] + off;
      if (k >= 0 && k < S * S && G[k]) G[k] = mix(G[k], INK, 0.58);
    }
  }
  if (L.x0 + ox > 0 && L.x1 + ox < S - 1 && L.y0 + oy > 0 && L.y1 + oy < S - 1) {
    for (let n = 0; n < L.at.length; n++) G[L.at[n] + off] = L.cs[n];
  } else {
    for (let n = 0; n < L.at.length; n++) set(L.at[n] % S + ox, (L.at[n] / S | 0) + oy, L.cs[n]);
  }
}
// stamp a layer rotated / scaled around (cx, cy)
function spin(L, ang, cx, cy, x, y, sx, sy) {
  const ca = cos(ang), sa = sin(ang), px = X(cx), py = X(cy), tx = (x || 0) * Z, ty = (y || 0) * Z;
  sx = sx || 1; sy = sy || 1;
  let ax = S, ay = S, bx = 0, by = 0;
  for (let n = 0; n < 4; n++) {
    const u = ((n & 1 ? L.x1 + 1 : L.x0) - px) * sx, v = ((n & 2 ? L.y1 + 1 : L.y0) - py) * sy;
    const qx = px + tx + u * ca - v * sa, qy = py + ty + u * sa + v * ca;
    ax = min(ax, floor(qx)); bx = max(bx, ceil(qx)); ay = min(ay, floor(qy)); by = max(by, ceil(qy));
  }
  mark(max(1, ax), max(1, ay), min(S - 2, bx), min(S - 2, by));
  for (let j = max(1, ay); j <= min(S - 2, by); j++) {
    for (let i = max(1, ax); i <= min(S - 2, bx); i++) {
      const u = i + 0.5 - px - tx, v = j + 0.5 - py - ty;
      const a = floor(px + (u * ca + v * sa) / sx), b = floor(py + (v * ca - u * sa) / sy);
      if (a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
      const c = L.buf[b * S + a];
      if (c) set(i, j, c);
    }
  }
}
function spark(x, y, r, c, c2) {
  const prev = G;
  G = O;
  const i = rd(X(x)), j = rd(X(y)), n = rd(r * Z) + 1, a = col(c), b = col(c2 || c);
  for (let k = 1; k <= n; k++) {
    const q = k > n * 0.6 ? a : b;
    set(i - k, j, q); set(i + k, j, q); set(i, j - k, q); set(i, j + k, q);
  }
  for (let k = 1; k <= (n >> 2) + 1; k++) { set(i - k, j - k, a); set(i + k, j - k, a); set(i - k, j + k, a); set(i + k, j + k, a); }
  blk(i - 1, j - 1, 3, WHITE);
  G = prev;
}
function steam(x0, yb, h, t, off) {
  const prev = G;
  G = U;
  const hiC = col("B"), loC = col("A");
  for (let q = 0; q < h * Z; q++) {
    const k = q / Z, s = (((k - t * 24 / TAU + off) % 12) + 12) % 12;
    if (s >= 8.4) continue;
    const i = rd(X(x0 + 2 * sin(k * 0.42 - 2 * t + off))), j = rd(X(yb)) - q;
    const w = 1 + rd(2.6 * sin(s / 8.4 * PI));
    for (let n = 0; n < w; n++) set(i - (w >> 1) + n, j, n * 2 < w ? hiC : loC);
  }
  G = prev;
}
function finish() {
  for (let k = S + 1; k < S * S - S - 1; k++) {
    let c = O[k] || B[k];
    if (!c) {
      const n = B[k - S] || B[k - 1] || B[k + 1] || B[k + S];
      c = n ? ink(n) : U[k];
    }
    out[k] = c;
  }
  ctx.putImageData(img, 0, 0);
}

const slope = bake(() => {
  part(() => {
    poly([[3, 56], [18, 49], [34, 42], [50, 33], [65, 29], [65, 63], [3, 63]], P(["#4a2420", "#7c4c34", "#ab6434", "#d89452"], "stone"), 2);
    for (let i = 0; i < 90; i++) {
      const x = 6 + hash(i, 1) % 57, y = 33 + hash(i, 2) % 29;
      if (y > 62 - (x - 3) * 0.5) { dot(x, y, i % 3 ? "f" : "h", 2); dot(x, y + 0.8, "U", 1); }
    }
  });
  for (let i = 0; i < 9; i++) {
    const x = 5 + i * 7;
    part(() => { ell(x, 61, 3.4, 2.4, P("yzAB", "stone")); line(x - 1, 60.4, x + 1, 61.6, "z", 1); });
  }
  part(() => {
    const brick = P(["#4a2420", "#7a4028", "#ab6434", "#d89452"], (i, j) => {
      const row = floor((j + 80) / 5), m = (j + 80) % 5;
      return m === 0 || (i + 80 + (row & 1) * 4) % 8 === 0 ? -0.3 : (h2(floor((i + 80 + (row & 1) * 4) / 8), row) - 0.5) * 0.3;
    });
    rect(54, 14, 8, 21, brick, 2.4);
    rect(53, 12, 10, 3, P("UVgh", "stone"));
    line(54, 12.4, 61, 12.4, "h", 1);
    line(55, 11.8, 60, 11.8, "T", 2);
  });
});
const clay = P(["#4a2420", "#7c4c34", "#ab6434", "#d89452", "#ecd09a"], "stone");
const domes = [[48, 34, 9, 11], [37, 40, 10, 12], [26, 46, 10, 12], [14, 53, 11, 13]].map(([cx, cy, rx, ry]) => bake(() => {
  part(() => {
    poly([[cx - rx, cy], [cx - rx + 1, cy - ry * 0.55], [cx - rx * 0.55, cy - ry * 0.9], [cx, cy - ry], [cx + rx * 0.55, cy - ry * 0.9], [cx + rx - 1, cy - ry * 0.55], [cx + rx, cy], [cx + rx, cy + 4], [cx - rx, cy + 5]], clay, 5);
    for (let k = 0; k <= 20; k++) {
      const a = PI + k * PI / 20;
      dot(cx + cos(a) * (rx - 2.6), cy + sin(a) * (ry - 3), "f", 1);
    }
    line(cx - rx, cy + 1, cx + rx, cy + 1, "f", 2);
    line(cx - rx * 0.6, cy - ry * 0.72, cx - rx * 0.2, cy - ry * 0.86, "L", 1);
  });
  part(() => { ell(cx, cy - 2, 4.6, 5.4, P("eUfg", "stone")); rect(cx - 4, cy - 2, 9, 6, P("eUf", "stone")); });
  ell(cx, cy - 1.4, 3.4, 4.4, "T");
  rect(cx - 3, cy - 1, 7, 5, "T", 0);
}));
const logs = bake(() => {
  part(() => { seg(3, 52, 9, 58, 1.6, 1.6, P("UVgh", "wood")); ell(3, 52, 1.2, 1.2, "hJL"); });
  part(() => { seg(3, 58, 9, 53, 1.6, 1.6, P("UVgh", "wood")); ell(9, 53, 1.2, 1.2, "hJL"); });
});
function scene(f, t) {
  put(slope);
  for (let i = 0; i < 3; i++) {
    const s = (f / 48 + i / 3) % 1;
    const x = 58 - s * 24, y = 9 - s * 2 + sin(s * 6) * 1.5, r = 2.2 + sin(s * PI) * 2.6;
    part(() => {
      const smoke = P(["#6c6a86", "#a7a8c0", "#d9dce8"], "soft");
      ell(x, y, r, r * 0.85, smoke);
      ell(x - r * 0.6, y + r * 0.3, r * 0.55, r * 0.5, smoke);
      ell(x + r * 0.55, y - r * 0.2, r * 0.6, r * 0.55, smoke);
    });
  }
  for (let n = 0; n < 4; n++) {
    const [cx, cy] = [[48, 34], [37, 40], [26, 46], [14, 53]][n];
    const lv = 1 + cos(t - (3 - n) * 1.3);
    const hot = lv > 1.4 ? 2 : lv > 0.6 ? 1 : 0;
    put(domes[n]);
    ell(cx, cy, 2.8, 3.6, ["a", "c", "Z"][hot]);
    rect(cx - 2, cy, 5, 3.6, ["a", "c", "Z"][hot], 0);
    const flick = sin((f + n * 3) * TAU / 6);
    const mid = ["b", "Z", "k"][hot], core = ["c", "k", "l"][hot];
    poly([[cx - 2, cy + 3.4], [cx - 1.4, cy + 0.6], [cx - 1 + flick * 0.4, cy - 1.8 - flick], [cx + 0.2, cy + 0.6], [cx + 1.4, cy - 0.8 + flick], [cx + 2.2, cy + 1.6], [cx + 2, cy + 3.4]], mid, 0);
    poly([[cx - 1, cy + 3.4], [cx + flick * 0.5, cy + 0.6 - flick * 0.5], [cx + 1.2, cy + 3.4]], core, 0);
    line(cx - 3, cy + 3.6, cx + 3, cy + 3.6, "e", 2);
    if (hot === 2) {
      front(() => { dot(cx - 3, cy - 6 - (f % 4), "Z"); dot(cx + 3, cy - 7 - ((f + 2) % 4), "k"); dot(cx + 0.5, cy - 8 - ((f + 1) % 4), "l", 1); });
      line(cx - 4, cy + 4.6, cx + 4, cy + 4.6, "j", 1);
    }
  }
  put(logs);
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return noborigama_hi;
},
function(){
const roadside_market_hi = (() => {
const N = 48;
const S = 164, Z = S / 76;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const U = new Uint32Array(S * S), B = new Uint32Array(S * S), O = new Uint32Array(S * S), T = new Uint32Array(S * S);
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, rd = Math.round, abs = Math.abs;
const min = Math.min, max = Math.max, sqrt = Math.sqrt, floor = Math.floor, ceil = Math.ceil;
const HEX = {
  K: "251728", Q: "2c2234", R: "4a3a50", W: "ffffff", a: "6e1423", b: "a8202c", c: "dc3a36", d: "ff7058",
  e: "4a2420", f: "7a4028", g: "ab6434", h: "d89452", i: "a5600f", j: "e0961f", k: "ffcb3d", l: "fff09a",
  m: "1f4f3a", n: "34793f", o: "62ac45", p: "aedb5c", q: "23386e", r: "2f64b4", s: "4fa4e4", t: "a6dcff",
  u: "3b2466", v: "6a3ea8", w: "9a68dc", x: "cfa6ff", y: "3d3a52", z: "6c6a86", A: "a7a8c0", B: "d9dce8",
  C: "b8446c", D: "f07a9c", E: "ffc0cc", F: "9a5540", G: "d58a62", H: "f6b88a", I: "ffdcb8",
  J: "c9a46e", L: "ecd09a", M: "fff2cc", N: "1e5a66", O: "2f9a9a", P: "8ce0d0",
  T: "34201e", U: "553228", V: "7c4c34", X: "f2a81d", Y: "ffe94a", Z: "ff8a2a"
};
function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
function col(s) {
  if (typeof s === "number") return s;
  const n = parseInt(s.length === 1 ? HEX[s] : s.slice(1), 16);
  return pack(n >> 16, n >> 8, n);
}
function mix(a, b, t) {
  const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
  return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, l + (((b >> 16) & 255) - l) * t + 0.5);
}
const INK = col("#1c0e28"), WHITE = col("#fffdf2");
function ink(c) { return mix(c, INK, 0.7); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function hash(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
function h2(x, y) { return hash(x, y) / 4294967295; }
const RN = new Float32Array(4096);
for (let i = 0; i < 4096; i++) RN[i] = h2(i & 63, i >> 6);
function vn(x, y) {
  const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
  const a = RN[((yi & 63) << 6) | (xi & 63)], b = RN[((yi & 63) << 6) | ((xi + 1) & 63)];
  const c = RN[(((yi + 1) & 63) << 6) | (xi & 63)], d = RN[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
// textures: brightness offset from local pixel coordinates
const TX = {
  wood: (i, j) => (vn(i * 0.07, j * 0.55) - 0.5) * 0.3 + (sin(j * 1.25 + vn(i * 0.09, j * 0.12) * 7) > 0.86 ? -0.16 : 0),
  woodv: (i, j) => (vn(i * 0.55, j * 0.07) - 0.5) * 0.3 + (sin(i * 1.25 + vn(i * 0.12, j * 0.09) * 7) > 0.86 ? -0.16 : 0),
  stone: (i, j) => (vn(i * 0.24, j * 0.24) - 0.5) * 0.34 + (h2(i, j) > 0.92 ? -0.14 : h2(i, j) < 0.06 ? 0.1 : 0),
  cloth: (i, j) => (((i + j) & 3) === 0 ? -0.06 : ((i - j) & 3) === 0 ? 0.05 : 0) + (vn(i * 0.13, j * 0.13) - 0.5) * 0.1,
  fur: (i, j) => (vn(i * 0.75, j * 0.2) - 0.5) * 0.34 + (vn(i * 0.14, j * 0.14) - 0.5) * 0.12,
  metal: (i, j) => (sin((i + j) * 0.17) > 0.9 ? 0.16 : 0) + (vn(i * 0.04, j * 0.6) - 0.5) * 0.08,
  food: (i, j) => (vn(i * 0.33, j * 0.33) - 0.5) * 0.28 + (h2(i, j) > 0.95 ? 0.18 : 0),
  soft: (i, j) => (vn(i * 0.11, j * 0.11) - 0.5) * 0.09
};
const PAINTS = new Map();
function P(spec, tex) {
  const key = String(spec) + "|" + (tex || "");
  let p = typeof tex === "function" ? null : PAINTS.get(key);
  if (p) return p;
  const src = (Array.isArray(spec) ? spec : spec.split("")).map(col);
  const flat = src.length === 1;
  const stops = flat ? [mix(src[0], INK, 0.5), src[0], mix(src[0], WHITE, 0.4)]
    : [mix(src[0], INK, 0.3)].concat(src, [mix(src[src.length - 1], WHITE, 0.4)]);
  const r = new Uint32Array(15);
  for (let i = 0; i < 15; i++) {
    const at = i / 14 * (stops.length - 1), k = min(stops.length - 2, at | 0);
    r[i] = mix(stops[k], stops[k + 1], at - k);
  }
  p = { r, flat, tex: typeof tex === "function" ? tex : TX[tex] || null, mid: flat ? src[0] : src[src.length >> 1] };
  if (typeof tex !== "function") PAINTS.set(key, p);
  return p;
}
function paintOf(c) { return typeof c === "string" || Array.isArray(c) ? P(c) : c; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
let G = B, only = false, dx0 = S, dy0 = S, dx1 = 0, dy1 = 0;
function X(x) { return (x + 4.5) * Z; }
function mark(a, b, c, d) { if (a < dx0) dx0 = a; if (b < dy0) dy0 = b; if (c > dx1) dx1 = c; if (d > dy1) dy1 = d; }
function set(i, j, c) {
  if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
  const k = j * S + i;
  if (only && !G[k]) return;
  G[k] = c;
}
function tone(p, v, i, j, ox, oy) {
  if (p.tex) v += p.tex(i - ox, j - oy);
  const k = ((v + BAYER[((j & 3) << 2) | (i & 3)]) * 14 + 0.5) | 0;
  return p.r[k < 0 ? 0 : k > 14 ? 14 : k];
}
function light(p, nx, ny, nz) {
  const lam = -0.48 * nx - 0.58 * ny + 0.66 * nz;
  if (p.flat) return 0.5 + (lam - 0.62) * 0.46;
  let v = 0.1 + 0.78 * (lam > 0 ? lam : 0);
  if (nx * 0.65 + ny * 0.65 > 0.6) v += 0.12;
  if (lam > 0.965) v += 0.14;
  return v;
}
function ell(cx, cy, rx, ry, c, ang) {
  const p = paintOf(c), ca = cos(ang || 0), sa = sin(ang || 0);
  const PX = X(cx), PY = X(cy), RX = (rx + 0.3) * Z, RY = (ry + 0.3) * Z, m = max(RX, RY);
  const x0 = max(1, floor(PX - m)), x1 = min(S - 2, ceil(PX + m)), y0 = max(1, floor(PY - m)), y1 = min(S - 2, ceil(PY + m));
  const ox = rd(PX), oy = rd(PY);
  mark(x0, y0, x1, y1);
  for (let j = y0; j <= y1; j++) {
    for (let i = x0; i <= x1; i++) {
      const x = i + 0.5 - PX, y = j + 0.5 - PY;
      const a = (x * ca + y * sa) / RX, b = (y * ca - x * sa) / RY, d = a * a + b * b;
      if (d > 1) continue;
      set(i, j, tone(p, light(p, a * ca - b * sa, a * sa + b * ca, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
function seg(ax, ay, bx, by, r0, r1, c) {
  const p = paintOf(c), x0 = X(ax), y0 = X(ay), x1 = X(bx), y1 = X(by);
  const R0 = (r0 + 0.2) * Z, R1 = (r1 + 0.2) * Z, m = max(R0, R1);
  const ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
  const lo = max(1, floor(min(x0, x1) - m)), hi = min(S - 2, ceil(max(x0, x1) + m));
  const top = max(1, floor(min(y0, y1) - m)), bot = min(S - 2, ceil(max(y0, y1) + m));
  const ox = rd(x0), oy = rd(y0);
  mark(lo, top, hi, bot);
  for (let j = top; j <= bot; j++) {
    for (let i = lo; i <= hi; i++) {
      let t = ((i + 0.5 - x0) * ux + (j + 0.5 - y0) * uy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const x = i + 0.5 - x0 - ux * t, y = j + 0.5 - y0 - uy * t, r = R0 + (R1 - R0) * t;
      const d = (x * x + y * y) / (r * r);
      if (d > 1) continue;
      set(i, j, tone(p, light(p, x / r, y / r, sqrt(1 - d)), i, j, ox, oy));
    }
  }
}
// polygon with a lit bevel along its edges
function poly(pts, c, bev) {
  const fn = typeof c === "function" ? c : null;
  let p = fn ? null : paintOf(c);
  const n = pts.length, qx = new Array(n), qy = new Array(n);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < n; k++) {
    qx[k] = X(pts[k][0]); qy[k] = X(pts[k][1]);
    x0 = min(x0, qx[k]); x1 = max(x1, qx[k]); y0 = min(y0, qy[k]); y1 = max(y1, qy[k]);
  }
  const bw = (bev === undefined ? 1.6 : bev) * Z, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
  const ox = rd(qx[0]), oy = rd(qy[0]);
  mark(max(1, floor(x0)), max(1, floor(y0)), min(S - 2, ceil(x1)), min(S - 2, ceil(y1)));
  const cut = [];
  for (let j = max(1, floor(y0)); j <= min(S - 2, ceil(y1)); j++) {
    const y = j + 0.5;
    cut.length = 0;
    for (let a = 0, b = n - 1; a < n; b = a++) {
      if ((qy[a] > y) !== (qy[b] > y)) cut.push((qx[b] - qx[a]) * (y - qy[a]) / (qy[b] - qy[a]) + qx[a]);
    }
    cut.sort((a, b) => a - b);
    for (let s = 0; s + 1 < cut.length; s += 2) {
      for (let i = max(1, ceil(cut[s] - 0.5)); i <= min(S - 2, floor(cut[s + 1] - 0.5)); i++) {
        const x = i + 0.5;
        if (fn) p = paintOf(fn(x / Z - 4.5, y / Z - 4.5));
        let v = 0.55 + (mx - x) / w * 0.14 + (my - y) / h * 0.2;
        if (bw > 0) {
          let best = bw * bw, nx = 0, ny = 0;
          for (let a = 0, b = n - 1; a < n; b = a++) {
            const ex = qx[b] - qx[a], ey = qy[b] - qy[a];
            let t = ((x - qx[a]) * ex + (y - qy[a]) * ey) / (ex * ex + ey * ey || 1);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const gx = qx[a] + ex * t - x, gy = qy[a] + ey * t - y, d = gx * gx + gy * gy;
            if (d < best) { best = d; nx = gx; ny = gy; }
          }
          const d = sqrt(best);
          if (d < bw && d > 0) v += (1 - d / bw) * (-0.55 * nx - 0.68 * ny) / d * 0.42;
        }
        if (p.flat) v = 0.5 + (v - 0.55) * 0.6;
        set(i, j, tone(p, v, i, j, ox, oy));
      }
    }
  }
}
function rect(x, y, w, h, c, bev) {
  poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], c, bev === undefined ? 0.9 : bev);
}
function blk(i, j, w, c) {
  mark(i, j, i + w - 1, j + w - 1);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) set(i + x, j + y, c);
}
function inkOf(c) { return typeof c === "object" ? c.mid : col(c); }
function dot(x, y, c, w) { w = w || 2; blk(rd(X(x) - w / 2), rd(X(y) - w / 2), w, inkOf(c)); }
function line(ax, ay, bx, by, c, w) {
  w = w || 2;
  const k = inkOf(c), x0 = X(ax) - w / 2, y0 = X(ay) - w / 2, x1 = X(bx) - w / 2, y1 = X(by) - w / 2;
  const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0))));
  for (let i = 0; i <= n; i++) blk(rd(x0 + (x1 - x0) * i / n), rd(y0 + (y1 - y0) * i / n), w, k);
}
function curve(pts, r0, r1, c) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
  }
}
function bez(a, b, c, n) {
  const res = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    res.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
  }
  return res;
}
// draw a group and separate it from what lies behind with a dark seam
function part(fn, edge) {
  const prev = G;
  G = T; dx0 = S; dy0 = S; dx1 = 0; dy1 = 0;
  fn();
  G = prev;
  const e = edge ? col(edge) : 0;
  const ax = max(1, dx0 - 1), bx = min(S - 2, dx1 + 1), ay = max(1, dy0 - 1), by = min(S - 2, dy1 + 1);
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (!T[k] && prev[k] && (T[k - 1] || T[k + 1] || T[k - S] || T[k + S])) prev[k] = e || mix(prev[k], INK, 0.58);
    }
  }
  for (let j = ay; j <= by; j++) {
    for (let i = ax; i <= bx; i++) {
      const k = j * S + i;
      if (T[k]) { prev[k] = T[k]; T[k] = 0; }
    }
  }
}
function back(fn) { const prev = G; G = U; fn(); G = prev; }
function front(fn) { const prev = G; G = O; fn(); G = prev; }
function clip(fn) { only = true; fn(); only = false; }
// pre-rendered layer
function bake(fn) {
  const buf = new Uint32Array(S * S), prev = G;
  G = buf; fn(); G = prev;
  const at = [], cs = [], ring = [];
  let x0 = S, y0 = S, x1 = 0, y1 = 0;
  for (let j = 1; j < S - 1; j++) {
    for (let i = 1; i < S - 1; i++) {
      const k = j * S + i;
      if (buf[k]) {
        at.push(k); cs.push(buf[k]);
        x0 = min(x0, i); x1 = max(x1, i); y0 = min(y0, j); y1 = max(y1, j);
      } else if (buf[k - 1] || buf[k + 1] || buf[k - S] || buf[k + S]) ring.push(k);
    }
  }
  return { buf, at: Int32Array.from(at), cs: Uint32Array.from(cs), ring: Int32Array.from(ring), x0, y0, x1, y1 };
}
// stamp a layer, offset in scene units
function put(L, x, y, noSeam) {
  const ox = rd((x || 0) * Z), oy = rd((y || 0) * Z), off = oy * S + ox;
  if (!noSeam) {
    for (let n = 0; n < L.ring.length; n++) {
      const k = L.ring[n] + off;
      if (k >= 0 && k < S * S && G[k]) G[k] = mix(G[k], INK, 0.58);
    }
  }
  if (L.x0 + ox > 0 && L.x1 + ox < S - 1 && L.y0 + oy > 0 && L.y1 + oy < S - 1) {
    for (let n = 0; n < L.at.length; n++) G[L.at[n] + off] = L.cs[n];
  } else {
    for (let n = 0; n < L.at.length; n++) set(L.at[n] % S + ox, (L.at[n] / S | 0) + oy, L.cs[n]);
  }
}
// stamp a layer rotated / scaled around (cx, cy)
function spin(L, ang, cx, cy, x, y, sx, sy) {
  const ca = cos(ang), sa = sin(ang), px = X(cx), py = X(cy), tx = (x || 0) * Z, ty = (y || 0) * Z;
  sx = sx || 1; sy = sy || 1;
  let ax = S, ay = S, bx = 0, by = 0;
  for (let n = 0; n < 4; n++) {
    const u = ((n & 1 ? L.x1 + 1 : L.x0) - px) * sx, v = ((n & 2 ? L.y1 + 1 : L.y0) - py) * sy;
    const qx = px + tx + u * ca - v * sa, qy = py + ty + u * sa + v * ca;
    ax = min(ax, floor(qx)); bx = max(bx, ceil(qx)); ay = min(ay, floor(qy)); by = max(by, ceil(qy));
  }
  mark(max(1, ax), max(1, ay), min(S - 2, bx), min(S - 2, by));
  for (let j = max(1, ay); j <= min(S - 2, by); j++) {
    for (let i = max(1, ax); i <= min(S - 2, bx); i++) {
      const u = i + 0.5 - px - tx, v = j + 0.5 - py - ty;
      const a = floor(px + (u * ca + v * sa) / sx), b = floor(py + (v * ca - u * sa) / sy);
      if (a < 1 || b < 1 || a > S - 2 || b > S - 2) continue;
      const c = L.buf[b * S + a];
      if (c) set(i, j, c);
    }
  }
}
function spark(x, y, r, c, c2) {
  const prev = G;
  G = O;
  const i = rd(X(x)), j = rd(X(y)), n = rd(r * Z) + 1, a = col(c), b = col(c2 || c);
  for (let k = 1; k <= n; k++) {
    const q = k > n * 0.6 ? a : b;
    set(i - k, j, q); set(i + k, j, q); set(i, j - k, q); set(i, j + k, q);
  }
  for (let k = 1; k <= (n >> 2) + 1; k++) { set(i - k, j - k, a); set(i + k, j - k, a); set(i - k, j + k, a); set(i + k, j + k, a); }
  blk(i - 1, j - 1, 3, WHITE);
  G = prev;
}
function steam(x0, yb, h, t, off) {
  const prev = G;
  G = U;
  const hiC = col("B"), loC = col("A");
  for (let q = 0; q < h * Z; q++) {
    const k = q / Z, s = (((k - t * 24 / TAU + off) % 12) + 12) % 12;
    if (s >= 8.4) continue;
    const i = rd(X(x0 + 2 * sin(k * 0.42 - 2 * t + off))), j = rd(X(yb)) - q;
    const w = 1 + rd(2.6 * sin(s / 8.4 * PI));
    for (let n = 0; n < w; n++) set(i - (w >> 1) + n, j, n * 2 < w ? hiC : loC);
  }
  G = prev;
}
function finish() {
  for (let k = S + 1; k < S * S - S - 1; k++) {
    let c = O[k] || B[k];
    if (!c) {
      const n = B[k - S] || B[k - 1] || B[k + 1] || B[k + S];
      c = n ? ink(n) : U[k];
    }
    out[k] = c;
  }
  ctx.putImageData(img, 0, 0);
}

const stall = bake(() => {
  part(() => {
    rect(17, 27, 42, 33, P("fgh", "woodv"), 1.2);
    for (let x = 17; x < 59; x += 5) { line(x, 28, x, 59, "f", 1); line(x + 0.6, 28, x + 0.6, 59, "h", 1); }
    rect(21, 35, 34, 14, P(["#34201e", "#4a2420", "#7a4028"], "soft"), 0);
    for (const y of [38.4, 45.4]) { rect(23, y, 30, 1.2, P("fVg", "wood"), 0.4); line(23, y + 1.2, 52, y + 1.2, "T", 1); }
  });
  for (let i = 0; i < 6; i++) {
    const c = P(["abcd", "ijkl", "mnop"][i % 3], "soft");
    part(() => { ell(25 + i * 5, 43.4, 1.9, 1.9, c); ell(28 + i * 5, 43.8, 1.4, 1.5, c); });
    part(() => { rect(24 + i * 5, 36, 3, 2.2, P("JLM", "cloth"), 0.6); });
  }
  part(() => {
    const tile = P(["#6e1423", "#a8202c", "#dc3a36", "#ff7058"], (i, j) => ((j + 200) % 5 === 0 ? -0.28 : (j + 200) % 5 === 1 ? 0.12 : 0) + ((i + 200 + floor((j + 200) / 5) * 3) % 6 === 0 ? -0.2 : 0));
    poly([[38, 6], [65, 27], [62, 30], [38, 12], [14, 30], [11, 27]], tile, 1.2);
    line(38, 6.2, 64.4, 27, "d", 1);
    line(38, 6.2, 11.6, 27, "d", 2);
  });
  part(() => {
    poly([[38, 12], [57, 27], [19, 27]], P("JLM", (i, j) => (j + 200) % 6 === 0 ? -0.25 : 0), 1);
    line(38, 13, 38, 16, "J", 1);
  });
  part(() => { ell(38, 21, 6, 5, "JMMW"); });
  part(() => {
    ell(37, 22, 2.5, 3, "ABW");
    seg(39, 19, 41.4, 16.8, 1, 0.5, "nop");
    seg(37, 19, 34.6, 16.8, 1, 0.5, "mno");
    line(36, 21, 36.4, 23.6, "A", 1);
  }, "g");
  part(() => {
    for (let n = 0; n < 9; n++) {
      const x = 16 + n * 5, w = min(x + 5, 60);
      const c = n % 2 ? P("ABW", "cloth") : P("nop", "cloth");
      rect(x, 28, w - x, 5.5, c, 0.6);
      ell((x + w) / 2 - 0.5, 33.2, (w - x) / 2 - 0.4, 1.6, c);
    }
    line(16, 28, 59, 28, "p", 1);
  });
  part(() => {
    rect(15, 53, 46, 3, P("ghL", "wood"));
    rect(17, 56, 3, 7, P("efg", "woodv"));
    rect(56, 56, 3, 7, P("efg", "woodv"));
    rect(20, 58, 36, 1.4, P("efg", "wood"), 0.3);
  });
  const veg = [[22, 0], [34, 1], [46, 2], [56, 3]];
  for (const [x, kind] of veg) {
    part(() => {
      if (kind === 0) {
        for (const [dx, y] of [[-3, 47], [3, 47], [0, 45]]) {
          part(() => { ell(x + dx, y, 3, 3, "abcd"); dot(x + dx - 1, y - 1, "W", 2); line(x + dx, y - 3, x + dx + 0.6, y - 2, "o", 2); });
        }
      } else if (kind === 1) {
        ell(x - 2, 46, 4, 4, P("nopp", "food"));
        ell(x + 4, 47, 3, 3, P("mnop", "food"));
        curve(bez([x - 5, 46], [x - 2, 43], [x - 1, 48], 5), 0.3, 0.3, "p");
        line(x - 2, 43, x - 2, 48, "p", 1);
      } else if (kind === 2) {
        part(() => { seg(x - 5, 48, x + 3, 43, 2.2, 0.8, "cZZk"); });
        part(() => { seg(x - 2, 49, x + 5, 45, 2.2, 0.8, "cZZk"); });
        line(x - 6, 48, x - 7.4, 43.6, "o"); line(x - 4, 49, x - 6.4, 46.6, "n");
        line(x - 2, 45.6, x - 1, 47, "c", 1);
      } else {
        part(() => { seg(x - 2, 47, x + 1, 43, 2.8, 1.8, "uvwx"); });
        line(x + 1, 43, x + 2.6, 41, "o", 2); ell(x + 1.2, 42.6, 1.4, 0.8, "mno");
      }
    });
    part(() => {
      poly([[x - 6, 48], [x + 6, 48], [x + 5, 54], [x - 5, 54]], P("fJL", (i, j) => ((floor((i + 90) / 3) + floor((j + 90) / 3)) % 2 ? 0.16 : -0.14)), 1);
      line(x - 6, 48.2, x + 5.6, 48.2, "L", 2);
    });
  }
  part(() => { rect(4, 9, 2, 54, P("zAB", "metal")); rect(4, 9.6, 12, 1.2, "A", 0.3); ell(5, 8.4, 1.4, 1.4, "ijkl"); });
});
const shade = bake(() => { part(() => { ell(38, 63, 24, 1.6, P("yzA", "stone")); }); });
function scene(f, t) {
  put(stall);
  part(() => {
    const i0 = rd(X(6.5)), j0 = rd(X(11.5)), j1 = rd(X(46)), w = rd(9 * Z);
    for (let j = j0; j < j1; j++) {
      const y = j / Z - 4.5, ph = y * 0.22 - t * 2;
      const d = sin(ph) * min(1, (y - 11) / 14) * Z;
      const sh = cos(ph);
      for (let n = 0; n < w; n++) {
        const x = n / Z;
        let c = sh > 0.5 ? "b" : sh < -0.5 ? "d" : "c";
        if ((y >= 14.6 && y < 16.8) || (y >= 41 && y < 43)) c = sh > 0.4 ? "B" : "W";
        const dx = x - 4.4, dy = y - 29;
        if (dx * dx + dy * dy < 13) c = sh > 0.4 ? "L" : "M";
        if (dx * dx + (dy - 0.8) * (dy - 0.8) < 4 || (abs(dx - 0.2) < 0.6 && dy < -0.6 && dy > -2.8)) c = "n";
        set(i0 + n + (x > 2.5 ? rd(d * min(1, (x - 2.5) / 3)) : 0), j, col(c));
      }
    }
    mark(i0 - 3, j0, i0 + w + 3, j1);
  });
  for (const y of [14, 24, 34, 43]) rect(5.4, y, 2.2, 1.2, "y", 0);
  const gl = [[20, 45], [34, 43], [47, 44], [55, 43]][floor(f / 12)];
  const s = f % 12;
  if (s < 8) spark(gl[0], gl[1], s < 2 || s > 5 ? 1 : 2, "l", "W");
  put(shade);
}

return function(frame = 0) {
  U.fill(0); B.fill(0); O.fill(0); G = B;
  const f = ((Math.floor(frame) % N) + N) % N;
  scene(f, f * TAU / N);
  finish();
  return canvas;
};
})();
return roadside_market_hi;
}
]);
