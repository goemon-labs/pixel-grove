window.pixelBatch("5051-hi",[
function(){
const shachihoko_hi = (() => {
  // 金の鯱　12fps・48コマ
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

  const TILE = mat("15121f 2a2638 45405a 65607c 8c89a4 bcbcd0", "stone", 0.05);
  const GOLDF = mat("4a2806 8a520c c48416 edb42a ffd850 fff1a0 fffde6", "metal", 0.06);
  // 胴の画素ごとに、背骨に沿った位置と横位置を一度だけ求める
  const spine = bez([24, 44], [65, 56], [45, 21], 90);
  const arc = [0];
  for (let i = 1; i < spine.length; i++) arc.push(arc[i - 1] + Math.hypot(spine[i][0] - spine[i - 1][0], spine[i][1] - spine[i - 1][1]) * Z);
  const body = [];
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const lx = (x + 0.5) / Z - DX - 0.5, ly = (y + 0.5) / Z - DY - 0.5;
      let best = 1, k = -1;
      for (let i = 0; i < spine.length; i++) {
        const r = 11 - 6.5 * i / 90, d = Math.hypot(lx - spine[i][0], ly - spine[i][1]) / r;
        if (d < best) { best = d; k = i; }
      }
      if (k < 0) continue;
      const r = 11 - 6.5 * k / 90, nx = (lx - spine[k][0]) / r, ny = (ly - spine[k][1]) / r;
      const j = Math.min(89, k), tx = spine[j + 1][0] - spine[j][0], ty = spine[j + 1][1] - spine[j][1];
      const q = ((ly - spine[k][1]) * tx - (lx - spine[k][0]) * ty) / Math.hypot(tx, ty) * Z;
      const along = arc[k] + ((lx - spine[k][0]) * tx + (ly - spine[k][1]) * ty) / Math.hypot(tx, ty) * Z;
      // 鱗（半円の重なり）
      const row = Math.floor(along / 7), u = q + (row & 1) * 4.5;
      const cu = ((u % 9) + 9) % 9 - 4.5, cv = along - row * 7;
      const edge = cv + cu * cu * 0.2;
      let v = lite(nx, ny, Math.sqrt(Math.max(0, 1 - best * best)));
      if (edge > 5.6) v -= 0.26; else if (edge > 4.4) v += 0.14; else v += (cv - 2.5) * 0.035;
      // 腹側の蛇腹
      if (q > r * Z * 0.55) v = lite(nx, ny, Math.sqrt(Math.max(0, 1 - best * best))) + (Math.floor(along / 5) & 1 ? 0.14 : -0.06) + (along % 5 < 1 ? -0.3 : 0);
      body.push(y * S + x, v, x + y * 1.2, x, y);
    }
  }

  function scene(f) {
    const w = Math.sin(f * Math.PI / 12);
    const sway = 2 * w;
    // 尾びれ（天へ反る）
    part(() => {
      const bx = 45, by = 21;
      const tips = [[bx - 16 + sway, by - 7], [bx - 14 + sway, by - 16], [bx - 7 + sway, by - 9], [bx - 1 + sway, by - 17],
        [bx + 5 + sway, by - 9], [bx + 13 + sway, by - 14], [bx + 13 + sway, by - 5]];
      poly([[bx - 2, by + 2], ...tips, [bx + 3, by + 3]], GOLDF, (x, y) => 0.42 + (by - y) * 0.024 + Math.sin(Math.atan2(y - by - 3, x - bx) * 17) * 0.1);
      for (const t of [0, 1, 3, 5, 6]) {
        const e = tips[t], mid = [(bx + e[0]) / 2 - sway * 0.3, (by + e[1]) / 2 - 1];
        curve(bez([bx, by + 1], mid, [e[0] * 0.92 + bx * 0.08, e[1] * 0.92 + by * 0.08], 8), 0.9, 0.25, GOLD);
      }
    });
    // 背びれ
    part(() => {
      for (const q of [[52, 45], [56, 37], [54, 28]]) {
        poly([[q[0] - 4, q[1] - 4], [q[0] + 2, q[1] - 5], [q[0] + 6, q[1] - 4], [q[0] + 2, q[1] - 1], [q[0] - 1, q[1] + 4]], GOLDF);
        line(q[0] - 2, q[1] - 2, q[0] + 4, q[1] - 4, "#9a600f", 1);
        line(q[0] - 1, q[1], q[0] + 2, q[1] - 2, "#9a600f", 1);
      }
    });
    // 胴（反り上がる魚体）と流れる光
    part(() => {
      for (let i = 0; i < body.length; i += 5) {
        const x = body[i + 3], y = body[i + 4];
        const band = ((body[i + 2] / Z - f * 2) % 48 + 48) % 48;
        const boost = band < 5 ? 0.26 - Math.abs(band - 2.5) * 0.05 : 0;
        cur[body[i]] = shade(GOLD, body[i + 1] + boost, 0, 0, x, y);
      }
      clipBox(X(20), Y(18), X(60), Y(58));
    });
    // 屋根の瓦台
    still("roof", () => {
      part(() => {
        rect(9, 56, 50, 5, TILE);
        rect(9, 56, 50, 1.4, TILE, () => 0.82);
        for (let x = 12; x < 58; x += 4) line(x, 57.6, x, 60, "#2a2638", 1);
      });
      part(() => {
        for (let x = 13; x < 60; x += 8) {
          part(() => {
            ell(x, 60, 3.6, 3, TILE);
            ell(x, 60, 2.2, 1.8, IRON);
            for (let k = 0; k < 3; k++) {
              const a = k * Math.PI * 2 / 3;
              dot(x - 0.3 + Math.cos(a) * 1, 59.8 + Math.sin(a) * 0.8, "#bcbcd0", 1);
            }
          });
        }
      });
    });
    // 胸びれ
    part(() => {
      poly([[31, 47], [44, 45 + sway], [42, 50], [46, 54 + sway], [35, 55]], GOLDF, (x, y) => 0.78 - (y - 45) * 0.04 + Math.sin(Math.atan2(y - 51, x - 30) * 15) * 0.09);
      line(33, 49, 43, 46 + sway * 0.8, "#fff1a0", 2);
      line(34, 50.5, 41, 50, "#8a520c", 1);
      line(34, 52, 44, 53.5 + sway * 0.8, "#8a520c", 2);
    });
    // 虎の頭
    part(() => {
      ell(13, 30, 4, 5, GOLD, -0.4);
      ell(31, 30, 4, 5, GOLD, 0.4);
      ell(13, 31, 1.8, 2.7, mat("6a2408 b4441a e86a1c ff9a50"), -0.4);
      ell(31, 31, 1.8, 2.7, mat("6a2408 b4441a e86a1c ff9a50"), 0.4);
    });
    part(() => {
      ell(22, 42, 14, 12, GOLD);
      // 額と頬の虎縞
      const st = "#8a520c";
      for (const s of [[21.5, 30.6, 21.5, 36, 0.8], [17, 32, 18.4, 35.4, 0.7], [26.6, 32, 25.2, 35.4, 0.7], [8.4, 42.4, 12, 43.6, 0.7], [35, 42.4, 31.6, 43.6, 0.7], [9.4, 46.4, 11.6, 46.4, 0.5], [34, 46.4, 31.6, 46.4, 0.5]]) {
        curve([[s[0], s[1]], [s[2], s[3]]], s[4], 0.2, mat("5a3108 8a520c b87a18"));
      }
      line(19, 30.5, 19.6, 32, st, 1); line(24.4, 30.5, 23.8, 32, st, 1);
      // 鼻先と口
      part(() => { ell(18, 47, 9.4, 5.2, GOLDF); });
      part(() => {
        poly([[10, 49], [27.5, 49], [24.5, 54.4], [13.5, 54.4]], RED, (x, y) => 0.34 - (y - 49) * 0.04);
        ell(18.8, 53, 5, 1.8, RED);
        line(18.8, 51.6, 18.8, 53.6, "#76101f", 1);
      });
      for (const x of [11.6, 16, 21, 25.4]) poly([[x - 1.2, 48.8], [x + 1.4, 48.8], [x + 0.1, 51.8]], WHITE, () => 0.9);
      for (const x of [15.4, 22.2]) poly([[x - 1, 54.4], [x + 1.2, 54.4], [x + 0.1, 52]], WHITE, () => 0.82);
      ell(18, 44.2, 2.8, 1.8, mat("2a1210 4a241c 733828 a0542c c97c3c", "gloss"));
      dot(17, 43.6, "#e8ae66", 1);
      for (const q of [[13, 46], [12.4, 47.2], [14.4, 47], [23, 46], [23.6, 47.2], [21.6, 47]]) dot(q[0], q[1], "#8a520c", 0.8);
    });
    // 目と眉
    for (const x of [15, 26]) {
      part(() => {
        ell(x, 39, 3.6, 3.2, BLACK);
        ell(x, 39, 2.8, 2.4, WHITE);
        ell(x, 39.2, 1.7, 2.2, mat("3a1a08 8a4a0c d08a14"));
        ell(x, 39.2, 0.8, 1.8, BLACK);
        dot(x - 1, 38, "#ffffff", 1.5);
        dot(x + 0.7, 40.2, "#fff3a6", 0.8);
      });
      curve([[x - 4.2, 33.8], [x - 1, 35], [x + 0.4, 35.2]], 0.5, 1.1, WOOD);
      curve([[x + 0.4, 35.2], [x + 3.6, 33.8]], 1.1, 0.4, WOOD);
    }
    // ひげ
    const wh = w;
    curve(bez([12, 47], [6, 48], [4, 41 + wh], 10), 0.8, 0.3, GOLDF);
    curve(bez([25, 47], [33, 49], [36, 42 - wh], 10), 0.8, 0.3, GOLDF);
    if (f % 16 < 6) sparkle(50, 34, f % 16 < 3 ? 2.4 : 1.2, "#fff3a6");
    if ((f + 8) % 16 < 6) sparkle(16, 35, 1.2, "#fff3a6");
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
return shachihoko_hi;
},
function(){
const menorah_hi = (() => {
  // 七枝の燭台　12fps・48コマ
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

  const WAX = mat("8a7a9a b8aabf ded4dc f4efe8 fffdf6 ffffff");
  const FL = mat("b4441a e86a1c ff9a2a ffc44a ffe070");
  const FLC = mat("ffb830 ffd447 fff3a6 ffffff");

  function scene(f) {
    const p = (f + 30) % 48;
    // 台座
    still("base", () => {
      part(() => {
        tube(34, 26, 34, 55, 2.6, 2.6, BRASS);
        part(() => { ell(34, 58.6, 17.4, 4.4, BRASS); ell(34, 57.4, 14, 2.8, BRASS); });
        part(() => { ell(34, 54.4, 10, 3.6, BRASS); ell(34, 53.6, 7, 2, BRASS); });
        part(() => { ell(34, 49, 4.8, 3.2, BRASS); });
        part(() => { ell(34, 40, 4.2, 3.2, BRASS); });
        for (const y of [33, 44.4, 51]) part(() => { ell(34, y, 3.6, 1.2, BRASS); });
        // 彫りの点と筋
        for (let k = -6; k <= 6; k++) dot(34 + k * 2.4, 59.6 + Math.sqrt(Math.max(0, 1 - k * k / 46)) * 1.4, k < 0 ? "#fff0b0" : "#7a4a12", 1);
        for (let k = -2; k <= 2; k++) line(34 + k * 3.6, 54.6, 34 + k * 3.9, 56.4, "#7a4a12", 1);
        line(32, 49, 36, 49, "#7a4a12", 1); line(32.4, 40, 35.6, 40, "#7a4a12", 1);
      });
      // 左右の腕
      for (const r of [25, 17, 9]) {
        part(() => {
          const pts = [];
          for (let k = 0; k <= 36; k++) {
            const a = Math.PI * k / 36;
            pts.push([34 + r * Math.cos(a), 26 + r * 0.9 * Math.sin(a)]);
          }
          curve(pts, 1.8, 1.8, BRASS);
          for (const a of [0.52, 1.05, 2.09, 2.62]) ell(34 + r * Math.cos(a), 26 + r * 0.9 * Math.sin(a), 2.3, 2.3, BRASS);
        });
      }
      part(() => {
        tube(34, 26, 34, 47, 2.2, 2.2, BRASS);
        for (const y of [29, 36]) ell(34, y, 3, 1.3, BRASS);
      });
    });
    const xs = [34, 25, 43, 17, 51, 9, 59];
    const starts = [2, 8, 8, 14, 14, 20, 20];
    for (let i = 0; i < 7; i++) {
      const x = xs[i];
      still("candle" + i, () => {
        part(() => {
          rect(x - 1.3, 17.6, 3.6, 7, WAX, (px) => 0.86 - (px - x + 1) * 0.16);
          ell(x + 0.5, 17.8, 1.8, 0.7, WAX);
          line(x - 0.6, 18, x - 0.6, 20.6, "#ffffff", 2);
          part(() => {
            poly([[x - 2.8, 23.6], [x + 3.8, 23.6], [x + 2.6, 26.6], [x - 1.6, 26.6]], BRASS, (px) => 0.78 - (px - x + 2) * 0.09);
            line(x - 2.6, 23.8, x + 3.4, 23.8, "#fff0b0", 1);
          });
        });
        line(x + 0.5, 17.4, x + 0.5, 15.8, "#2f2a3c", 2);
      });
      const age = p - starts[i];
      if (age >= 0 && p < 46) {
        const h = age < 3 ? 2 + age : 5.4 + Math.sin((f + i * 5) * Math.PI / 3) * 0.7;
        const lean = Math.sin((f + i * 3) * Math.PI / 6);
        const fx = x + 0.5;
        part(() => {
          ell(fx, 14.6, 2.5, 2.4, FL);
          curve(bez([fx, 14.4], [fx + 1.2 - lean, 12], [fx + lean, 15.4 - h - 2], 8), 2.3, 0.2, FL);
          curve([[fx, 14.8], [fx + lean * 0.4, 14.6 - h * 0.55]], 1.4, 0.35, FLC);
          dot(fx, 15.4, "#7ac8ff", 1);
        });
        if (age < 3) sparkle(x, 13, 3 - age, "#fff3a6");
      }
    }
    if (f % 24 < 6) sparkle(27, 57, f % 24 < 3 ? 2.2 : 1, "#fff3a6");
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
return menorah_hi;
},
function(){
const himmeli_hi = (() => {
  // 麦わらのヒンメリ　12fps・48コマ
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

  const STRAW = mat("6a4216 9c6b30 c8964a e6bd6c f8e09a fff8d6", "straw", 0.07);
  const STRAWB = mat("3a2014 5a341c 7e5028 9c6b30 c09048", "straw", 0.07);

  function scene(f) {
    const a = f * Math.PI / 48 + 0.35;
    const sway = Math.sin(f * Math.PI / 24);
    const thread = (x0, y0, x1, y1) => {
      line(x0, y0, x1, y1, "#d02432", 2);
    };
    function octa(cx, top, mid, bot, r, turn) {
      const q = [];
      for (let k = 0; k < 4; k++) {
        const t = turn + k * Math.PI / 2;
        q.push([cx + r * Math.cos(t), mid + r * 0.26 * Math.sin(t), Math.sin(t)]);
      }
      const edges = [];
      for (let k = 0; k < 4; k++) {
        const u = q[k], w = q[(k + 1) % 4];
        edges.push([[cx, top], u, u[2]], [u, [cx, bot], u[2]], [u, w, (u[2] + w[2]) / 2]);
      }
      edges.sort((m, n) => m[2] - n[2]);
      const thick = r > 20 ? 1.05 : r > 8 ? 0.8 : 0.6;
      edges.forEach((e, i) => {
        const u = e[0], w = e[1], front = e[2] > -0.05;
        const paint = () => {
          tube(u[0], u[1], w[0], w[1], front ? thick : thick * 0.75, front ? thick : thick * 0.75, front ? STRAW : STRAWB);
          if (front) {
            const t = ((f + i * 7) % 24) / 24;
            for (let j = 0; j < 4; j++) {
              const s = t + j * 0.035;
              if (s <= 1) dot(u[0] + (w[0] - u[0]) * s, u[1] + (w[1] - u[1]) * s, j === 2 ? "#ffffff" : "#fff3a6", j === 2 ? 1.2 : 0.8);
            }
          }
        };
        if (front) part(paint); else paint();
      });
      for (const u of [[cx, top], [cx, bot], ...q]) {
        part(() => { ell(u[0], u[1], thick + 0.3, thick + 0.3, GOLD); });
      }
    }
    const s = sway;
    thread(34, 3, 34, 10);
    part(() => { ell(34, 4, 2.2, 2.2, RED); ell(34, 4, 0.9, 0.9, BLACK); });
    // 内側の小さな八面体
    thread(34, 9, 34, 17);
    octa(34, 17, 27, 37, 10, -a * 2);
    octa(34, 9, 27, 45, 24, a);
    // 下がる飾り
    for (const k of [0, 2]) {
      const t = a + k * Math.PI / 2;
      const x = 34 + 24 * Math.cos(t), y = 27 + 24 * 0.26 * Math.sin(t);
      thread(x, y + 1, x + s, y + 8);
      octa(x + s, y + 8, y + 13, y + 18, 5, a * 2);
      part(() => { for (const d of [-0.8, 0, 0.8]) tube(x + s, y + 18.6, x + s * 1.6 + d, y + 22, 0.5, 0.3, CRIMSON); });
    }
    thread(34, 45, 34 + s, 49);
    octa(34 + s, 49, 55, 62, 9, -a);
    if (f % 16 < 6) sparkle(34, 9, f % 16 < 3 ? 2 : 1, "#fff3a6");
    if ((f + 8) % 16 < 6) sparkle(34 + s, 62, 1.2, "#fff3a6");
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
return himmeli_hi;
},
function(){
const vibraphone_hi = (() => {
  // ヴィブラフォン　12fps・48コマ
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

  const BAR = mat("5a5674 807c98 a9a8c0 cfd2e2 eceef6 ffffff", "metal", 0.09);
  const LIT = mat("2b4590 3a6cc4 5aa0e8 a8dcff e4f6ff ffffff", "metal", 0.09);
  const PIPE = mat("5a3108 8a520c b87a18 e8aa28 ffd447 fff3a6", "metal", 0.04);
  const YARNR = mat("46081a 76101f a3162a d02432 ec3d3c ff7a5e", "felt", 0.16);
  const YARNB = mat("151b44 1d2a5e 2b4590 3a6cc4 5aa0e8 a8dcff", "felt", 0.16);
  const ORDER = [1, 5, 2, 6, 0, 4, 3, 7];

  function scene(f) {
    const step = Math.floor(f / 6), t = f % 6;
    const hit = ORDER[step % 8];
    // 脚と枠
    still("legs", () => {
      part(() => {
        tube(9, 36, 7, 58, 1.8, 1.8, IRON);
        tube(59, 34, 61, 58, 1.8, 1.8, IRON);
        tube(8, 54, 60, 54, 1.2, 1.2, IRON);
        tube(30, 54, 38, 54, 1.9, 1.9, BLACK);
        for (const x of [8, 60]) part(() => { ell(x, 60, 3, 3, BLACK); ell(x, 60, 1.2, 1.2, SILVER); });
        for (const x of [7.6, 60.2]) ell(x, 48, 2.3, 1.4, SILVER);
      });
      // 共鳴管
      for (let i = 0; i < 8; i++) {
        const x = 10 + i * 6, len = 52 - i * 2;
        part(() => {
          rect(x, 40, 5, len - 40, PIPE, (px) => {
            const u = (px - x) / 5;
            return 0.28 + 0.62 * Math.max(0, 1 - Math.abs(u - 0.3) * 1.7);
          });
          ell(x + 2, len, 2.5, 1.1, PIPE);
          ell(x + 2, len + 0.1, 1.7, 0.55, BLACK);
          line(x, len - 1.6, x + 4, len - 1.6, "#8a520c", 1);
        });
      }
      part(() => {
        rect(6.6, 38.6, 56, 4.4, WOOD);
        rect(6.6, 38.6, 56, 1, WOOD, () => 0.85);
        for (const x of [8.6, 33.6, 60]) { ell(x, 41, 0.9, 0.9, BRASS); }
      });
    });
    // 音板
    for (let i = 0; i < 8; i++) {
      part(() => {
        const x = 9 + Math.floor(i * 6.3), top = 24 + Math.floor(i * 0.7);
        const glow = i === hit && t < 5;
        const h = 41 - top - Math.floor(i * 0.3), m = glow ? LIT : BAR;
        const face = (px, py) => {
          const u = (px - x) / 5;
          let v = 0.78 - u * 0.34 - (py - top) * 0.008;
          if (Math.abs(u * 5 + (py - top) * 0.35 - 4) < 0.8) v += 0.2;
          if (glow && ((py - top + 10 - t) % 5) < 1.2) v += 0.3;
          return v;
        };
        poly([[x - 0.5, top + 0.7], [x + 0.5, top - 0.5], [x + 3.7, top - 0.5], [x + 4.7, top + 0.7], [x + 4.7, top + h - 1.7], [x + 3.7, top + h - 0.5], [x + 0.5, top + h - 0.5], [x - 0.5, top + h - 1.7]], m, face);
        line(x, top + 0.6, x, top + h - 2, "#ffffff", 1);
        for (const y of [top + 2.2, top + h - 3.2]) { ell(x + 1.7, y, 0.9, 0.9, IRON); }
      });
    }
    const bx = 9 + Math.floor(hit * 6.3) + 2;
    if (t < 5) {
      const r = 4 + t * 2;
      for (let k = -14; k <= 14; k++) {
        const an = -Math.PI / 2 + k * 0.061;
        glint(bx + r * Math.cos(an), 29 + r * Math.sin(an), t < 2 ? "#ffffff" : "#a8dcff", 1);
        if (t > 1 && Math.abs(k) < 9) glint(bx + (r - 3) * Math.cos(an), 29 + (r - 3) * Math.sin(an), "#5aa0e8", 0.8);
      }
      if (t < 2) sparkle(bx, 29, 3, "#fff3a6");
    }
    // 撥
    for (let side = 0; side < 2; side++) {
      const mine = step % 2 === side;
      const now = ORDER[(mine ? step : step + 1) % 8];
      const prev = ORDER[(mine ? step + 6 : step + 7) % 8];
      const m = mine ? 1 : ease(t / 5);
      const x = (9 + prev * 6.3) + (now - prev) * 6.3 * m + 2;
      const lift = mine ? [0, 3, 7, 10, 11, 11][t] : [11, 12, 11, 9, 6, 3][t];
      const hy = 30 - lift;
      const hx = side ? 57 : 11;
      part(() => {
        tube(hx, 6, x, hy, 0.85, 0.85, PALE);
        part(() => {
          const yarn = side ? YARNB : YARNR;
          ell(x, hy, 3.5, 3.5, yarn);
          for (let k = -1; k <= 1; k++) curve(bez([x - 3, hy + k * 1.6], [x, hy + k * 1.6 + 1.4], [x + 3, hy + k * 1.6 - 0.4], 6), 0.25, 0.25, yarn);
          dot(x - 1.2, hy - 1.4, side ? "#a8dcff" : "#ff7a5e", 1.5);
        });
        part(() => { ell(hx, 6, 2.1, 2.1, WOOD); });
      });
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
return vibraphone_hi;
},
function(){
const kora_harp_hi = (() => {
  // 西アフリカのコラ　12fps・48コマ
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

  const GOURD = mat("2a1210 4a241c 733828 a0542c c97c3c e8ae66", "stone", 0.06);
  const HIDE = mat("6a4420 9c6b30 c8964a e6bd6c f8e09a fff3c8", "stone", 0.045);
  const ORDER = [0, 4, 1, 5, 2, 6, 3, 7];

  function scene(f) {
    const step = Math.floor(f / 4) % 8, t = f % 4;
    const act = ORDER[step];
    still("bowl", () => {
      // 持ち手
      part(() => {
        tube(17, 22, 20, 46, 2, 2, WOOD);
        tube(51, 22, 48, 46, 2, 2, WOOD);
        for (const x of [17, 51]) part(() => { ell(x, 22, 2.9, 2.9, WOOD); ell(x, 22, 1, 1, BRASS); });
        for (const q of [[17.7, 30], [50.3, 30]]) for (let k = 0; k < 3; k++) tube(q[0] - 2, q[1] + k * 1.4, q[0] + 2, q[1] + k * 1.4 - 0.4, 0.6, 0.6, CRIMSON);
      });
      // 瓢箪の胴
      part(() => {
        ell(34, 46, 22.4, 17.3, GOURD);
        for (const q of [[15, 44, 17, 54], [53, 42, 50, 56], [24, 61, 34, 62.4]]) curve(bez([q[0], q[1]], [(q[0] + q[2]) / 2 + 1, (q[1] + q[3]) / 2 + 1], [q[2], q[3]], 6), 0.3, 0.3, mat("2a1210 4a241c 733828"));
      });
      part(() => {
        ell(34, 45, 17.2, 13.6, HIDE);
        for (const q of [[25, 40], [43, 52], [41, 38], [24, 50], [28, 54]]) { ell(q[0], q[1], 1.5, 0.8, mat("9c6b30 b8864a c8964a"), 0.5); }
        part(() => { ell(43, 46, 3.2, 3.2, WOOD); ell(43, 46, 2.1, 2.1, BLACK); });
      });
      for (let k = 0; k < 28; k++) {
        const a = k * Math.PI * 2 / 28;
        const x = 34 + 19.4 * Math.cos(a), y = 45.5 + 15.2 * Math.sin(a);
        part(() => { ell(x, y, 1.05, 1.05, BRASS); });
      }
      // 棹
      part(() => {
        tube(34, 6, 34, 34, 2.2, 2.6, WOOD);
        part(() => { ell(34, 6, 3.4, 3.4, WOOD); ell(34, 6, 1.3, 1.3, BRASS); });
        for (let y = 10; y < 30; y += 4) {
          part(() => {
            rect(30.8, y, 7.4, 2.2, CRIMSON);
            line(31, y + 0.3, 37.6, y + 0.3, "#ff7a5e", 1);
            line(31, y + 1.4, 37.6, y + 1.4, "#76101f", 1);
          });
        }
      });
      // 駒
      part(() => {
        poly([[29.6, 39.4], [38.4, 39.4], [39.4, 56], [28.6, 56]], WOOD, (x) => 0.82 - (x - 29) * 0.055);
        for (let k = 0; k < 4; k++) { dot(31, 42 + k * 3, "#e8ae66", 1); dot(37, 42 + k * 3, "#4a241c", 1); }
        rect(28.4, 55.4, 11.2, 2, WOOD);
      });
    });
    // 二列の弦
    for (let i = 0; i < 8; i++) {
      const side = i < 4 ? -1 : 1, n = i % 4;
      const x0 = 34 + side * 3, y0 = 9 + n * 5;
      const x1 = 34 + side * (15 - n * 3.4), y1 = 42 + n * 3;
      const on = i === act;
      const amp = on ? (t % 2 ? 1.1 : -1.1) * (1 - t * 0.15) : 0;
      const mx = (x0 + x1) / 2 + amp, my = (y0 + y1) / 2;
      const col = on ? "#fff3a6" : side < 0 ? "#fbf7f2" : "#d2d8e6";
      const pts = bez([x0, y0], [mx + amp, my], [x1, y1], 8);
      for (let k = 0; k < 8; k++) {
        line(pts[k][0] + 0.45, pts[k][1], pts[k + 1][0] + 0.45, pts[k + 1][1], "#4a241c", 1);
        line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], col, 1);
        if (on) line(pts[k][0] - amp, pts[k][1], pts[k + 1][0] - amp, pts[k + 1][1], "#e8aa28", 1);
      }
      part(() => { ell(x1, y1 + 0.4, 1.1, 1.1, BRASS); });
      part(() => { ell(x0, y0, 1.1, 1.1, GOLD); });
      if (on) sparkle(mx, my, t < 2 ? 2 : 1, "#ffd447");
    }
    // こぼれる金色の音の粒
    for (let k = 0; k < 6; k++) {
      const s = (step + 8 - k) % 8, age = k * 4 + t;
      const i = ORDER[s], side = i < 4 ? -1 : 1;
      const x = 34 + side * (10 + age * 0.7) + Math.sin(age * 0.6);
      const y = 16 + (i % 4) * 5 + age * 0.9;
      if (age > 1 && age < 22) {
        part(() => {
          ell(x, y, 1.6, 1.25, GOLD, -0.35);
          tube(x + 1.2, y, x + 1.2, y - 4, 0.45, 0.45, GOLD);
          curve([[x + 1.2, y - 4], [x + 3, y - 2.6], [x + 2.8, y - 1.2]], 0.6, 0.3, GOLD);
        });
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
return kora_harp_hi;
},
function(){
const duduk_hi = (() => {
  // 杏の木笛ドゥドゥク　12fps・48コマ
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

  const APRICOT = mat("2e1210 521f18 7e3420 a84e28 cc6e34 ec9c54", "wood", 0.1);
  const REED = mat("6a4a1c 9c7430 c8a24c e6c870 f8e6a0 fff6d0", "straw", 0.08);
  const FINGER = mat("8a4434 b86a52 e09a74 ffc49a ffe0bc fff0dc");

  function scene(f) {
    const u = 0.7071;
    still("body", () => {
      // 管
      part(() => {
        tube(20, 20, 56, 56, 4.6, 4.6, APRICOT);
        // 節と木目の濃い筋
        for (const d of [9, 27, 44]) {
          const x = 20 + u * d, y = 20 + u * d;
          curve(bez([x - 3, y + 3], [x + 0.4, y + 0.4], [x + 3, y - 3], 6), 0.25, 0.25, mat("2e1210 521f18 7e3420"));
        }
        line(24, 21, 52, 49, "#ec9c54", 1);
      });
      // 管の飾り輪と先端
      for (const d of [1, 49]) {
        const x = 20 + u * d, y = 20 + u * d;
        part(() => {
          tube(x - 3.4, y + 3.4, x + 3.4, y - 3.4, 1.8, 1.8, BRASS);
          for (let k = -2; k <= 2; k++) dot(x + k * 1.2, y - k * 1.2, "#7a4a12", 1);
        });
      }
      // 葦の吹き口
      part(() => {
        poly([[5, 13], [13, 5], [16.4, 9], [21, 17], [17, 21], [9, 16.4]], REED, (x, y) => 0.62 - (x - y) * 0.02 + Math.sin((x - y) * 2.4) * 0.07);
        line(7.6, 11, 17, 19.6, "#9c7430", 1); line(10.6, 8, 19.6, 17, "#9c7430", 1);
        line(9, 9.6, 18.4, 18.4, "#fff6d0", 1);
        line(6, 12.4, 12.4, 6, "#6a4a1c", 2);
      });
      part(() => {
        tube(12, 17.4, 17.4, 12, 1.5, 1.5, WOOD);
        for (let k = 0; k < 4; k++) line(12.4 + k * 1.4, 15 - k * 1.4, 14.4 + k * 1.4, 17 - k * 1.4, "#e8ae66", 1);
      });
    });
    // 指穴
    const step = Math.floor(f / 3) % 16;
    const closed = step <= 7 ? step : 15 - step;
    for (let k = 0; k < 7; k++) {
      const d = 12 + k * 5.6;
      const x = 20 + u * d, y = 20 + u * d;
      if (k < closed) {
        part(() => {
          tube(x, y, x - 3.2, y + 3.2, 1.8, 2.1, FINGER);
          ell(x + 0.2, y - 0.2, 0.9, 0.6, mat("ffc4b2 ffe0d0 fff6f0"), -0.78);
          line(x - 2.6, y + 1.4, x - 1.4, y + 2.6, "#b86a52", 1);
        });
      } else {
        part(() => {
          ell(x, y, 1.7, 1.7, APRICOT);
          ell(x, y, 1.15, 1.15, BLACK);
          dot(x + 0.7, y + 0.8, "#ec9c54", 0.8);
        });
      }
    }
    // やわらかな音の波
    for (let w = 0; w < 3; w++) {
      const r = 5 + ((f + w * 8) % 24) * 0.95;
      const col = ["#5aa0e8", "#3a6cc4", "#ff8fa8"][w];
      for (let k = -72; k <= 72; k++) {
        const an = -Math.PI / 4 + k * 0.0108;
        const rr = r + Math.sin(k * 0.19 + f * 0.5) * 1.1;
        const x = 34 + rr * Math.cos(an), y = 32 + rr * Math.sin(an);
        const fade = Math.abs(k) > 58 && (k & 1);
        if (!fade) {
          glint(x, y, col, 1);
          glint(x - 0.6, y + 0.6, r < 18 ? "#a8dcff" : col, 1);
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
return duduk_hi;
},
function(){
const slide_whistle_hi = (() => {
  // スライドホイッスル　12fps・48コマ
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

  const BARREL = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ffc0b0", "gloss", 0);
  const CHROME = mat("39344c 66627c 9a97b0 d2d8e6 f4f6ff ffffff", "metal", 0.05);
  const cyl = (top, h) => (x, y) => {
    const u = (y - top) / h;
    return 0.2 + 0.6 * Math.max(0, 1 - Math.abs(u - 0.3) * 1.5) + (Math.abs(u - 0.24) < 0.06 ? 0.3 : 0);
  };

  function scene(f) {
    const t = f / 48;
    const pull = (1 - Math.cos(t * Math.PI * 4)) / 2;
    const end = 49 + pull * 11;
    // 引き棒
    part(() => {
      tube(38, 42, end, 42, 1.8, 1.8, CHROME);
      for (let x = 46; x < end - 1; x += 3) line(x, 40.8, x, 43.2, "#9a97b0", 1);
    });
    part(() => {
      const pts = [];
      for (let k = 0; k <= 28; k++) {
        const a = k * Math.PI * 2 / 28;
        pts.push([end + 2 + 2.6 * Math.cos(a), 42 + 4.6 * Math.sin(a)]);
      }
      curve(pts, 1.4, 1.4, CHROME);
    });
    // 赤い筒
    still("barrel", () => {
      part(() => {
        rect(14, 35, 28, 15, BARREL, cyl(34.5, 15));
        line(16, 37.4, 38, 37.4, "#ffc0b0", 2);
        line(17, 38.6, 22, 38.6, "#ff9a80", 1);
      });
      part(() => {
        rect(39, 33, 5.4, 19, CHROME, cyl(32.5, 19));
        for (const y of [36, 48]) line(39, y, 44, y, "#66627c", 1);
      });
      part(() => {
        rect(24, 34, 3.4, 17, GOLD, cyl(33.5, 17));
        for (let y = 36; y < 50; y += 2) dot(25.2, y, "#9a600f", 1);
      });
      // 歌口
      part(() => {
        poly([[5, 40], [14, 35], [14, 50], [5, 46]], BLACK, (x, y) => 0.85 - (y - 36) * 0.06);
        line(6, 40.2, 13.6, 36.4, "#9a8fa8", 1);
        for (let x = 7; x < 12; x += 1.6) line(x, 43.4, x, 45.6, "#120c16", 1);
        rect(12, 35, 3, 15, CHROME, cyl(34.5, 15));
      });
      part(() => {
        poly([[29, 35], [35, 35], [35, 39], [32, 39]], BLACK, () => 0.15);
        line(29, 35, 34.6, 35, "#ff7a5e", 1);
        line(32, 39.2, 35, 39.2, "#ff6e55", 1);
      });
    });
    // 音符（棒を引くと下がり、押すと上がる）
    const ny = 12 + pull * 13;
    const note = (x, y, m, hi) => {
      part(() => {
        ell(x, y + 7, 3.3, 2.7, m, -0.3);
        tube(x + 2.6, y - 2, x + 2.6, y + 6.6, 0.95, 0.95, m);
        curve(bez([x + 2.8, y - 1.6], [x + 10.4, y + 1], [x + 7.4, y + 6], 8), 1.5, 0.4, m);
        dot(x - 1.2, y + 5.8, hi, 1.6);
      });
    };
    note(18, ny, mat("151b44 2b4590 3a6cc4 5aa0e8 a8dcff", "gloss"), "#e4f6ff");
    note(35, ny - 4 + Math.sin(f * Math.PI / 6), mat("46081a a3162a d02432 ec3d3c ff9a80", "gloss"), "#ffd0c8");
    note(51, ny + 1, mat("0e2c22 227242 3aa34e 74cc5c c0ee8c", "gloss"), "#eaffd0");
    // 出口の風
    for (let k = 0; k < 3; k++) {
      const d = (f + k * 4) % 12;
      for (let j = 0; j < 4; j++) glint(10 + d * 0.3 + j * 0.5, 32 - d * 0.8 - j * 0.3 + Math.sin(j + d) * 0.4, j < 2 ? "#a8dcff" : "#5aa0e8", 1);
    }
    if (f % 12 < 6) sparkle(20, 37, 1.4, "#ffc4d0");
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
return slide_whistle_hi;
},
function(){
const tippe_top_hi = (() => {
  // 逆立ちゴマ　12fps・48コマ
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

  const BRED = mat("3a0614 6e0f1e a3162a d02432 ec3d3c ff6e55 ffb098", "gloss", 0);
  const BWHITE = mat("7a7092 9a8fa8 c9c1d4 e9e4ee fbf7f2 ffffff", "gloss", 0);

  function scene(f) {
    let k;
    if (f < 12) k = 0;
    else if (f < 22) k = ease((f - 12) / 10);
    else if (f < 36) k = 1;
    else if (f < 46) k = 1 - ease((f - 36) / 10);
    else k = 0;
    const th = k * Math.PI;
    const wob = (k === 0 || k === 1) ? Math.sin(f * Math.PI / 3) * 0.07 : 0;
    const ang = th + wob;
    const ax = Math.sin(ang), ay = -Math.cos(ang);
    const cx = 34 + wob * 14, cy = 38 - 8 * k - Math.sin(th) * 2;
    // 影
    ell(34, 61, 12 + 5 * (1 - k), 2, mat("2f2a3c 4c4860 747290"));
    // 軸
    part(() => {
      tube(cx + ax * 8, cy + ay * 8, cx + ax * 23, cy + ay * 23, 3.4, 3.2, PALE);
      ell(cx + ax * 23, cy + ay * 23, 3.7, 3.7, PALE);
      for (const d of [20.4, 21.6]) line(cx + ax * d - ay * 3, cy + ay * d + ax * 3, cx + ax * d + ay * 3, cy + ay * d - ax * 3, "#8a5c30", 1);
    });
    // 丸い胴
    part(() => {
      const px = X(cx), py = Y(cy), R = 19.2 * Z;
      const [x0, y0, x1, y1] = clipBox(px - R, py - R, px + R, py + R);
      const spin = f * Math.PI / 12;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = (x + 0.5 - px) / Z, dy = (y + 0.5 - py) / Z;
          const u = dx * ax + dy * ay, v = -dx * ay + dy * ax, d2 = dx * dx + dy * dy;
          if (u > 11 || d2 > 368) continue;
          const nx = dx / 19.4, ny = dy / 19.4, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          const lon = Math.asin(Math.max(-1, Math.min(1, v / Math.max(1, Math.sqrt(Math.max(1, 368 - u * u))))));
          const sector = ((Math.floor((lon + spin) / (Math.PI / 4)) % 2) + 2) % 2;
          let m;
          if (u > 7) m = BRED;
          else if (u > 2) m = BWHITE;
          else if (u > -5) m = BRED;
          else if (u > -12) m = sector === 0 ? BRED : BWHITE;
          else m = BWHITE;
          let l = lite(nx, ny, nz);
          if (u > -1.8 && u < -0.4) m = GOLD;
          if (Math.abs(u - 7) < 0.45 || Math.abs(u - 2) < 0.45 || Math.abs(u + 5) < 0.45 || Math.abs(u + 12) < 0.45) l -= 0.2;
          if (u > 9.8) l += 0.18;
          if (nx * 0.6 + ny * 0.8 > 0.8) l += 0.1;
          cur[y * S + x] = shade(m, l, 0, 0, x, y);
        }
      }
    });
    // つや
    ell(cx - 9, cy - 9, 3.2, 1.9, mat("fbf7f2 ffffff"), -0.75);
    ell(cx - 11.6, cy - 4.4, 0.9, 1.2, mat("fbf7f2 ffffff"), 0.3);
    // 回転の筋
    const spin = f * Math.PI / 8;
    for (let s = 0; s < 3; s++) {
      const a0 = spin + s * Math.PI * 2 / 3;
      for (let j = 0; j < 34; j++) {
        const a = a0 + j * 0.031;
        const x = cx + 26 * Math.cos(a), y = cy + 3 + 9 * Math.sin(a) + s * 4 - 4;
        if (Math.hypot(x - cx, y - cy) > 20.8) glint(x, y, j > 24 ? "#5aa0e8" : "#a8dcff", j > 8 ? 1 : 0.5);
      }
    }
    if (f >= 23 && f < 31) sparkle(52, 15, f < 27 ? 3 : 1.4, "#ffd447");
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
return tippe_top_hi;
},
function(){
const karakuri_tea_doll_hi = (() => {
  // 茶運びからくり人形　12fps・48コマ
  const G = 69, DX = 0, DY = 0;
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

  const HAKAMA = mat("151b44 1d2a5e 2b4590 3a6cc4 5aa0e8", "cloth", 0.05);
  const KIMONO = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55", "cloth", 0.05);
  const HAIR = mat("120c16 1e1828 2f2a3c 4c4860 747290", "fur", 0.07);
  const FACE = mat("9a6458 c8907c ecc0a8 ffdcc4 ffece0 fff8f2");
  const CUP = mat("0e2c22 17452e 227242 3aa34e 74cc5c c0ee8c", "gloss", 0);
  const TABI = mat("8a82a0 b4adc6 d8d3e2 fbf7f2 ffffff", "cloth", 0.04);

  function scene(f) {
    const half = f % 24, back = f >= 24;
    flip = back;
    const walking = half < 16;
    const x = walking ? half / 16 * 6 - 3 : 3;
    const bow = walking ? 0 : [1, 3, 5, 6, 6, 5, 3, 1][half - 16];
    const stp = walking ? [0, 1, 2, 1, 0, -1, -2, -1][half % 8] : 0;
    const bob = walking && half % 4 >= 2 ? 1 : 0;
    const ox = 30 + x;
    // 足
    for (const q of [[ox - 6 - stp, 59, 5], [ox + 6 + stp, 60, 5.5]]) {
      part(() => { ell(q[0], q[1], q[2], 2.6, TABI); line(q[0] + 2.4, q[1] - 1.6, q[0] + 2.4, q[1] + 1.2, "#8a82a0", 1); });
    }
    // 袴
    part(() => {
      poly([[ox - 9, 41], [ox + 9, 41], [ox + 14, 58], [ox - 14, 58]], HAKAMA, (px, py) => {
        const u = (px - ox) / (9 + (py - 41) * 0.3);
        const fold = (u * 2.6 + 10) % 1;
        return 0.62 - u * 0.2 + (fold < 0.14 ? -0.3 : fold < 0.3 ? 0.16 : 0);
      });
      line(ox - 13, 56.8, ox + 13, 56.8, "#e8aa28", 1);
    });
    const bx = ox + Math.floor(bow / 2), by = bob + Math.floor(bow / 2);
    part(() => {
      poly([[bx - 9, 28 + by], [bx + 8, 28 + by], [bx + 11, 44], [bx - 10, 44]], KIMONO, (px, py) => 0.68 - (px - bx) * 0.022 - (py - 28) * 0.006);
      poly([[bx - 2.6, 28.6 + by], [bx + 4.6, 28.6 + by], [bx + 2, 36.6 + by]], WHITE, () => 0.82);
      line(bx - 2.6, 29 + by, bx + 1.8, 36.6 + by, "#e8aa28", 2);
      line(bx + 4.6, 29 + by, bx + 1.8, 36.6 + by, "#b87a18", 2);
      // 金の花紋
      for (const q of [[-6, 33], [-6.6, 38.4], [6.4, 37], [-2, 39.6]]) {
        const fx = bx + q[0], fy = q[1] + by;
        for (let k = 0; k < 5; k++) dot(fx + Math.cos(k * 1.257) * 1.1, fy + Math.sin(k * 1.257) * 1.1, "#ffd447", 1);
        dot(fx, fy, "#fff3a6", 0.8);
      }
    });
    part(() => {
      rect(bx - 10, 41, 21, 4.2, GOLD, (px, py) => 0.72 - (py - 41) * 0.07);
      for (let px = bx - 9; px < bx + 10; px += 2.4) { line(px, 42, px + 1.2, 43.4, "#9a600f", 1); line(px + 1.2, 43.4, px + 2.4, 42, "#9a600f", 1); }
    });
    // 頭
    const hx = ox + 1 + bow, hy = 18 + bob + bow;
    part(() => {
      part(() => { ell(hx - 2, hy - 13, 3.6, 3.6, HAIR); });
      ell(hx - 1, hy - 1, 13, 12.5, HAIR);
    });
    part(() => { ell(hx + 3, hy + 2, 9.6, 9.1, FACE); });
    part(() => {
      poly([[hx - 8, hy - 8], [hx + 10, hy - 8], [hx + 12, hy - 3], [hx + 9, hy - 4], [hx + 6, hy - 3.4], [hx + 3, hy - 3], [hx, hy - 3.6], [hx - 3, hy - 4], [hx - 8, hy + 1]], HAIR, (px, py) => 0.4 - (py - hy + 6) * 0.04 + Math.sin(px * 3.2) * 0.08);
      ell(hx - 7, hy + 3, 3.6, 7.2, HAIR);
    });
    curve(bez([hx - 9, hy - 6], [hx - 2, hy - 11.6], [hx + 6, hy - 8.6], 8), 0.4, 0.4, mat("4c4860 747290 a3a5bc"));
    part(() => { rect(hx - 4.4, hy - 13.2, 5, 1.6, CRIMSON); ell(hx - 4.4, hy - 12.4, 1.2, 1.2, CRIMSON); });
    const blink = walking ? f % 16 === 9 : bow >= 5;
    for (const ex of [hx + 1.4, hx + 8.4]) {
      if (blink) { curve(bez([ex - 1.4, hy + 2], [ex, hy + 3.2], [ex + 1.4, hy + 2], 5), 0.45, 0.45, BLACK); }
      else { ell(ex + 0.3, hy + 1.6, 1.2, 2, BLACK); dot(ex, hy + 0.8, "#ffffff", 1); dot(ex + 0.7, hy + 2.6, "#747290", 0.8); }
      line(ex - 1.2, hy - 1.4, ex + 1.4, hy - 1.8, "#4c4860", 1);
    }
    for (const c of [hx - 0.4, hx + 10]) ell(c, hy + 5.6, 1.6, 1.1, mat("ff8fa8 ffc4d0"));
    ell(hx + 5, hy + 7, 1.3, 0.8, RED);
    dot(hx + 5.4, hy + 4.4, "#c8907c", 0.8);
    // 腕・盆・茶碗
    const ty = 39 + by;
    part(() => {
      tube(bx - 2, 32 + by, bx + 10, ty - 1, 3.7, 3.1, KIMONO);
      line(bx + 7.6, ty - 3.8, bx + 5.6, ty + 0.4, "#e8aa28", 2);
    });
    part(() => {
      const LAC = mat("1e0a0e 4a1418 7a2420 b84a30", "gloss", 0);
      rect(bx + 6, ty, 20, 3, LAC, (px, py) => 0.62 - (py - ty) * 0.2);
      line(bx + 6, ty, bx + 25.6, ty, "#e8aa28", 1);
      rect(bx + 6, ty - 1.4, 2, 2, LAC); rect(bx + 24, ty - 1.4, 2, 2, LAC);
    });
    part(() => {
      poly([[bx + 12, ty - 8], [bx + 23, ty - 8], [bx + 22.4, ty - 4], [bx + 20.6, ty - 1], [bx + 14.4, ty - 1], [bx + 12.6, ty - 4]], CUP, (px) => 0.9 - (px - bx - 12) * 0.065);
      line(bx + 12.4, ty - 4.6, bx + 22.4, ty - 4.6, "#c0ee8c", 1);
      ell(bx + 17.5, ty - 8, 5.6, 1.3, WHITE);
      ell(bx + 17.5, ty - 7.8, 4.4, 0.8, mat("6a7a20 9cae38 c8d860"));
    });
    part(() => { ell(bx + 10, ty, 3.1, 2.5, FACE); for (const d of [-0.8, 0.6]) line(bx + 10 + d, ty - 0.4, bx + 10.6 + d, ty + 1.8, "#c8907c", 1); });
    // 湯気
    for (let s = 0; s < 2; s++) {
      for (let k = 0; k < 22; k++) {
        const y = ty - 10 - k * 0.38;
        const ph = (k * 0.38 + f + s * 4) % 8;
        if (ph < 6) glint(bx + 15 + s * 5 + Math.sin((k * 0.38 + f) * 0.7 + s * 2) * 1.4, y, ph < 3 ? "#d2d8e6" : "#a3a5bc", 1);
      }
    }
    // 足元の動き
    if (walking && half % 4 < 2) { line(ox - 22, 60, ox - 18, 60, "#a3a5bc", 1); line(ox - 20, 56, ox - 17, 56, "#a3a5bc", 1); }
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
return karakuri_tea_doll_hi;
},
function(){
const sarubobo_hi = (() => {
  // さるぼぼ人形　12fps・48コマ
  const G = 69, DX = 0, DY = 0;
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

  const CLOTH = mat("46081a 76101f a3162a d02432 ec3d3c ff6e55 ff9a80", "cloth", 0.06);
  const DARK = mat("100a14 1e1828 2f2a3c 4c4860 747290", "cloth", 0.06);
  const CORD = mat("7a4a12 b87a18 e8aa28 ffd447 fff3a6", "straw", 0.1);

  function scene(f) {
    const yaw = f * Math.PI * 2 / 48;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const front = c > -0.05;
    const wd = 0.55 + 0.45 * Math.abs(c);
    const sw = Math.sin(f * Math.PI / 12) * 2.5;
    const ox = 34 + sw;
    const U = (u) => ox + u * wd;
    // 紐
    part(() => {
      curve(bez([34, 3], [34 + sw * 0.2, 8], [ox, 13], 8), 0.9, 0.9, CORD);
      part(() => { ell(34, 4, 2.3, 2.3, GOLD); ell(34, 4, 0.8, 0.8, BLACK); });
    });
    // 手足
    for (const side of [-1, 1]) {
      part(() => {
        tube(U(side * 7), 37, U(side * 22), 29, 5, 2.7, CLOTH);
        ell(U(side * 22), 29, 2.7, 2.7, CLOTH);
        line(U(side * 9), 36, U(side * 20), 29.8, "#76101f", 1);
      });
      part(() => {
        tube(U(side * 7), 48, U(side * 18), 59, 5.6, 3, CLOTH);
        ell(U(side * 18), 59, 3.1, 3.1, CLOTH);
        line(U(side * 9), 50, U(side * 17), 58, "#76101f", 1);
      });
    }
    // 胴
    part(() => { ell(ox, 43, 12 * wd + 1, 12, CLOTH); });
    // 腹掛け／背中の結び
    if (front) {
      const m = ox + s * 6;
      part(() => {
        poly([[m - 6 * wd, 36], [m + 6 * wd, 36], [m + 10 * wd, 49], [m, 56], [m - 10 * wd, 49]], DARK, (x, y) => 0.55 - (x - m) * 0.025 - (y - 36) * 0.008);
        curve([[m - 8.6 * wd, 48.6], [m, 54.4], [m + 8.6 * wd, 48.6]], 0.35, 0.35, GOLD);
        // 金の刺し子の飾り
        for (let k = 0; k < 8; k++) {
          const a = k * Math.PI / 4;
          line(m, 46, m + Math.cos(a) * 3.4 * wd, 46 + Math.sin(a) * 3.4, k % 2 ? "#b87a18" : "#ffd447", 1);
        }
        dot(m, 46, "#fff3a6", 1.4);
      });
      line(m - 6 * wd, 38, m, 36.4, "#a3a5bc", 1);
      line(m + 6 * wd, 38, m, 36.4, "#747290", 1);
    } else {
      const m = ox - s * 6;
      part(() => { tube(U(-11.4), 40.4, U(11.4), 40.4, 1, 1, DARK); });
      part(() => {
        ell(m - 3, 40, 3.5, 2.5, DARK); ell(m + 3, 40, 3.5, 2.5, DARK);
        tube(m - 1, 42, m - 5, 49, 1.4, 1.3, DARK); tube(m + 1, 42, m + 5, 49, 1.4, 1.3, DARK);
        ell(m, 40.6, 1.5, 1.7, DARK);
      });
    }
    // 頭（顔はない）
    part(() => { ell(ox, 23, 14 * (0.85 + 0.15 * Math.abs(c)), 12.5, CLOTH); });
    // 頭巾
    part(() => {
      const w = 15 * (0.85 + 0.15 * Math.abs(c));
      const px = X(ox), py = Y(22);
      const [x0, y0, x1, y1] = clipBox(px - w * Z, py - 13 * Z, px + w * Z, py + 13 * Z);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const lx = (x + 0.5) / Z - 0.5, ly = (y + 0.5) / Z - 0.5;
          const nx = (lx - ox) / w, ny = (ly - 22) / 13, d = nx * nx + ny * ny;
          if (d > 1) continue;
          let l = lite(nx, ny, Math.sqrt(1 - d)) * 0.85;
          if (front) {
            const fx = (lx - ox - s * 6) / (w * 0.78), fy = (ly - 26) / 10, e = fx * fx + fy * fy;
            if (e < 1) continue;
            if (e < 1.2) l += 0.2;
          }
          cur[y * S + x] = shade(DARK, l, 0, 0, x, y);
        }
      }
    });
    const k = ox + (front ? s * 4 : -s * 4);
    part(() => {
      poly([[k - 5.4, 10.6], [k, 13], [k + 5.4, 10.6], [k + 2.4, 15.4], [k - 2.4, 15.4]], CRIMSON);
      ell(k, 13, 2.1, 2.1, CLOTH);
    });
    if (front) {
      const fx = ox + s * 6;
      ell(fx - 5 * wd, 22, 2.2, 1.4, mat("ff6e55 ff9a80 ffc4b2"), -0.5);
    }
    if (f % 24 < 6) sparkle(13, 16, f % 24 < 3 ? 2 : 1.2, "#ffd447");
    if ((f + 12) % 24 < 6) sparkle(55, 47, f % 24 < 15 ? 2 : 1.2, "#ffd447");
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
return sarubobo_hi;
}
]);
