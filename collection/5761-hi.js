window.pixelBatch("5761-hi",[
function(){
const card_catalog_hi = (() => {
  const S = 68;
  const size = 164, N = 48, Z = size / S, O = (S - 68) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  let g = fb, depth = 0, PX = 0, PY = 0;
  let bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const pool = [], post = [], cache = [];

  const PAL = { K: "251728", k: "3a2b47", l: "5a4a6c", W: "ffffff", x: "ff9a8a",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58",
    f: "4a2320", g: "733828", h: "9c5434", i: "c47a45", j: "e3a566",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    s: "c9a98f", t: "ecd2b8", u: "fff0de", v: "fffaf2",
    1: "14453d", 2: "1f6e4a", 3: "3a9a4c", 4: "72c24e", 5: "bde66a",
    6: "1d2f6b", 7: "2a55a8", 8: "3f86d6", 9: "6fbcf0", 0: "c2ecff",
    A: "2e3346", B: "545c76", C: "8893b6", D: "b9c4de", E: "e6eefc",
    Q: "a8401c", R: "e06a22", T: "ff9c32", U: "ffc46a",
    M: "a85f4a", N: "d98e68", O: "f4b78a", P: "ffd9b3",
    V: "3a2358", X: "623a8c", Y: "9560c0", Z: "c99ae8" };
  const C = {};
  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  for (const key in PAL) {
    const n = parseInt(PAL[key], 16);
    C[key] = pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    const q = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(((a & 255) + ((b & 255) - (a & 255)) * q + 0.5) | 0,
      (((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * q + 0.5) | 0,
      (((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * q + 0.5) | 0);
  }
  // 暗から明へ並べた色を28段に補間する
  function R(keys) {
    const src = keys.split("").map(q => C[q]);
    src.unshift(mix(src[0], C.K, 0.45));
    src.push(mix(src[src.length - 1], C.W, 0.4));
    const r = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const q = i / 27 * (src.length - 1), j = Math.min(src.length - 2, q | 0);
      r[i] = mix(src[j], src[j + 1], q - j);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 現在の画素位置で誤差拡散ふうに段階色を選ぶ
  function T(r, v) {
    const q = (v * 27 + BAYER[((PY & 3) << 2) | (PX & 3)] / 16) | 0;
    return r[q < 0 ? 0 : q > 27 ? 27 : q];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const NZ = new Float32Array(16384);
  (function () {
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      let v = 0;
      for (let o = 0, s = 16, w = 0.55; o < 3; o++, s >>= 1, w *= 0.6) {
        const m = 128 / s, xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi;
        const a = hash(xi + o * 57, yi), b = hash((xi + 1) % m + o * 57, yi);
        const c = hash(xi + o * 57, (yi + 1) % m), d = hash((xi + 1) % m + o * 57, (yi + 1) % m);
        v += w * ((a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy - 0.5);
      }
      NZ[y * 128 + x] = v;
    }
  })();
  // 画素単位のなめらかな乱れ（およそ -0.5〜0.5）
  function nz(x, y) { return NZ[(((y | 0) & 127) << 7) | ((x | 0) & 127)]; }
  function lt(nx, ny, n) {
    const v = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.74 + 0.23;
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  // 木目（u:木目の流れる向き v:直交方向、いずれも設計座標）
  function grain(u, v) {
    const w = nz(u * 5, v * 21);
    return (Math.sin(v * 4.6 + w * 7 + u * 0.12) > 0.82 ? -0.15 : 0) + w * 0.2;
  }
  function rough(k) { return nz(PX * 2.3, PY * 2.3) * k + (hash(PX, PY) > 0.93 ? -k * 0.5 : 0); }
  function weave() { return ((PX + PY) & 1 ? 0.035 : -0.035) + ((PY % 3) === 0 ? -0.05 : 0); }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は16bit版と同じ。範囲内の画素ごとに fn が色を返す（0は透明）
  function area(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor((a + O + 0.5) * Z)), xb = Math.min(size - 3, Math.ceil((e + O + 0.5) * Z));
    const ya = Math.max(2, Math.floor((b + O + 0.5) * Z)), yb = Math.min(size - 3, Math.ceil((f + O + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - O - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - 0.5 - OX - TX;
        PX = x; PY = y;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA);
        if (c) {
          g[y * size + x] = c;
          if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
        }
      }
    }
  }
  // 楕円。paint は段階色 / 単色 / fn(nx,ny,nz,x,y)
  function ell(cx, cy, rx, ry, paint) {
    const kind = typeof paint;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (kind === "number") return paint;
      const n = Math.sqrt(1 - d);
      return kind === "function" ? paint(nx, ny, n, x, y) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 太さが変わる折れ線の筒。fn(nx,ny,nz,along,side,x,y)
  function tube(pts, r0, r1, paint) {
    const m = pts.length - 1, len = [0], kind = typeof paint;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const q = pts[i];
      if (i) len.push(len[i - 1] + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]));
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const total = len[m] || 1, M = Math.max(r0, r1), sg = [];
    for (let i = 0; i < m; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1];
      sg.push({ x: p[0], y: p[1], dx, dy, inv: 1 / (dx * dx + dy * dy || 1), s: len[i], ds: len[i + 1] - len[i],
        a: Math.min(p[0], q[0]) - M, b: Math.min(p[1], q[1]) - M, e: Math.max(p[0], q[0]) + M, f: Math.max(p[1], q[1]) + M });
    }
    const dr = (r1 - r0) / total;
    area(a - M, b - M, e + M, f + M, (x, y) => {
      let best = 1, hit = null, bt = 0;
      for (let i = 0; i < m; i++) {
        const o = sg[i];
        if (x < o.a || x > o.e || y < o.b || y > o.f) continue;
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - o.x - o.dx * t, ey = y - o.y - o.dy * t, r = r0 + dr * (o.s + o.ds * t);
        const d = (ex * ex + ey * ey) / (r * r);
        if (d < best) { best = d; hit = o; bt = t; }
      }
      if (!hit) return 0;
      if (kind === "number") return paint;
      const along = hit.s + hit.ds * bt, rad = r0 + dr * along;
      const nx = (x - hit.x - hit.dx * bt) / rad, ny = (y - hit.y - hit.dy * bt) / rad;
      const d = Math.sqrt(best), side = hit.dx * ny - hit.dy * nx < 0 ? -d : d;
      const n = Math.sqrt(1 - best);
      return kind === "function" ? paint(nx, ny, n, along, side, x, y, rad) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, paint) { tube([[x0, y0], [x1, y1]], r0, r1, paint); }
  // 多角形。縁から bevel 以内は面取りの陰影。fn(x,y,light)
  function poly(p, paint, bevel) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const kind = typeof paint, bv = bevel === undefined ? 1.6 : bevel, w = e - a || 1, h = f - b || 1;
    let area2 = 0;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) area2 += p[j][0] * p[i][1] - p[i][0] * p[j][1];
    const turn = area2 > 0 ? 1 : -1;
    // 辺の値は先に求めておく（毎コマの計算を軽くする）
    const ed = [];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
      ed.push({ x: p[j][0], y: p[j][1], dx, dy, inv: 1 / L2, y1: p[i][1], ex: turn * dy / L, ey: -turn * dx / L });
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        if ((o.y1 > y) !== (o.y > y) && x < o.dx * (y - o.y) / o.dy + o.x) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return paint;
      let best = bv * bv, ex = 0, ey = 0;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = x - o.x - o.dx * t, qy = y - o.y - o.dy * t, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = o.ex; ey = o.ey; }
      }
      let v = 0.62 - (x - a) / w * 0.16 - (y - b) / h * 0.2 + 0.12;
      if (best < bv * bv) v += (-0.5 * ex - 0.75 * ey) * 0.34 * (1 - Math.sqrt(best) / bv * 0.5);
      return kind === "function" ? paint(x, y, v) : T(paint, v + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 16bit の rect と同じ範囲の角丸箱
  function box(x, y, w, h, paint, r, bevel) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const rr = Math.min(r || 0, w / 2, h / 2), pts = [];
    if (!rr) pts.push([x0, y0], [x1, y0], [x1, y1], [x0, y1]);
    else for (const [cx, cy, s] of [[x1 - rr, y0 + rr, 3], [x1 - rr, y1 - rr, 0], [x0 + rr, y1 - rr, 1], [x0 + rr, y0 + rr, 2]])
      for (let k = 0; k <= 3; k++) { const q = (s + k / 3) * Math.PI / 2; pts.push([cx + Math.cos(q) * rr, cy + Math.sin(q) * rr]); }
    poly(pts, paint, bevel);
  }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= m; i++) dot(x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m, c, k);
  }
  function dot(x, y, c, k) {
    const s = k || 1, dx = x - OX, dy = y - OY;
    const X = Math.round((OX + TX + dx * CA - dy * SA + O + 0.5) * Z - s / 2);
    const Y = Math.round((OY + TY + dx * SA + dy * CA + O + 0.5) * Z - s / 2);
    for (let j = Y; j < Y + s; j++) for (let i = X; i < X + s; i++) {
      if (i < 2 || j < 2 || i > size - 3 || j > size - 3) continue;
      g[j * size + i] = c;
      if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
    }
  }
  function ink(c) { return pack((14 + (c & 255) * 0.24) | 0, (8 + ((c >> 8) & 255) * 0.19) | 0, (24 + ((c >> 16) & 255) * 0.24) | 0); }
  // 別の層に描く
  function draw(fn) {
    const top = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    const prev = g, a = bx0, b = by0, c = bx1, d = by1;
    g = top; depth++; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    depth--; g = prev;
    const res = { d: top, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    bx0 = a; by0 = b; bx1 = c; by1 = d;
    return res;
  }
  // 層を重ねる。下の絵との境目には縁取り
  function merge(L, sx, sy, edge) {
    const top = L.d;
    for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
      const Y = y + sy;
      if (Y < 2 || Y > size - 3) continue;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const X = x + sx;
        if (X < 2 || X > size - 3) continue;
        const i = y * size + x, j = Y * size + X, c = top[i];
        if (c) g[j] = c;
        else if (edge !== 0 && g[j] && (top[i - 1] || top[i + 1] || top[i - size] || top[i + size])) g[j] = edge || ink(g[j]);
        else continue;
        if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
      }
    }
  }
  function wipe(L) { for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1); }
  function layer(fn, edge) {
    const L = draw(fn);
    if (L.x1 < 0) return;
    merge(L, 0, 0, edge);
    wipe(L);
  }
  // 動かない部品は一度だけ描いて保存する
  function bake(fn) {
    const L = draw(fn), keep = { d: new Uint32Array(size * size), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
    for (let y = L.y0; y <= L.y1; y++) keep.d.set(L.d.subarray(y * size + L.x0, y * size + L.x1 + 1), y * size + L.x0);
    if (L.x1 >= 0) wipe(L);
    return keep;
  }
  function stamp(L, dx, dy, edge) { merge(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }

  // ここから下は縁取りの後に重ねる効果
  function px(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function X(x) { return Math.round((x + O + 0.5) * Z); }
  function glint(x, y, c, k) {
    const s = k || 2, a = X(x) - (s >> 1), b = X(y) - (s >> 1);
    post.push(() => { for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) px(a + i, b + j, c); });
  }
  function pline(x0, y0, x1, y1, c, k) {
    const s = k || 2, ax = X(x0), ay = X(y0), dx = X(x1) - ax, dy = X(y1) - ay;
    const m = Math.max(1, Math.abs(dx), Math.abs(dy));
    post.push(() => {
      for (let i = 0; i <= m; i++) {
        const x = Math.round(ax + dx * i / m), y = Math.round(ay + dy * i / m);
        for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) px(x + u - (s >> 1), y + v - (s >> 1), c);
      }
    });
  }
  // 煙や泡などの丸いかたまり
  function puff(cx, cy, r, ramp, hollow) {
    const a = (cx + O + 0.5) * Z, b = (cy + O + 0.5) * Z, q = r * Z;
    post.push(() => {
      for (let y = Math.floor(b - q); y <= b + q; y++) for (let x = Math.floor(a - q); x <= a + q; x++) {
        const nx = (x + 0.5 - a) / q, ny = (y + 0.5 - b) / q, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        PX = x; PY = y;
        if (hollow) {
          if (d > 0.62) px(x, y, T(ramp, 0.55 - nx * 0.25 - ny * 0.3));
          else if (nx < -0.15 && ny < -0.15 && d > 0.2 && d < 0.45) px(x, y, C.W);
        } else px(x, y, T(ramp, 0.66 - nx * 0.22 - ny * 0.34 + nz(x * 5, y * 5) * 0.25));
      }
    });
  }
  function sparkle(x, y, r, c, c2) {
    const a = X(x), b = X(y), m = Math.round(r * Z);
    post.push(() => {
      for (let k = 1; k <= m; k++) {
        const col = k > m * 0.6 ? (c2 || c) : c;
        px(a - k, b, col); px(a + k, b, col); px(a, b - k, col); px(a, b + k, col);
        if (k <= m * 0.35) { px(a - k, b - k, c); px(a + k, b - k, c); px(a - k, b + k, c); px(a + k, b + k, c); }
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(a + i, b + j, C.W);
    });
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const r = [];
    for (let i = 0; i <= k; i++) r.push(bez(a, b, c, i / k));
    return r;
  }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        out[i] = n ? ink(n) : 0;
      }
    }
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  const wood = R("fghij"), inner = R("Kff"), brass = R("mnop"), paper = R("DEuv"), bookR = R("abcd"), bookB = R("6789"), pot = R("QRTU"), leaf = R("12345");
  const plank = (x0, y0, k) => (x, y, v) => T(wood, v * 0.55 + k + grain(x + x0 * 3, y + y0) * 0.9);
  const tag = (x, y) => {
    box(x + 3.4, y + 1.8, 8.2, 3.6, brass, 0.4, 0.8);
    box(x + 4.6, y + 2.7, 5.8, 1.8, paper, 0, 0.3);
    line(x + 4.8, y + 3.4, x + 8.8, y + 3.4, C.C);
    ell(x + 7.2, y + 6.9, 1.7, 1.2, brass);
    dot(x + 6.6, y + 6.5, C.p, 2);
  };
  const cabL = bake(() => {
    for (const x of [11, 52]) box(x, 56, 5, 7, (lx, ly) => T(wood, 0.42 - (lx - x - 2) * 0.09 - (ly > 61 ? 0.2 : 0) + grain(ly, lx) * 0.7), 1);
    layer(() => {
      box(9, 23, 50, 35, plank(0, 0, 0.18), 0.5, 1.4);
      box(55, 23, 4, 35, plank(5, 9, -0.05), 0);
      box(9, 55, 50, 3, plank(2, 4, 0.02), 0);
    });
    layer(() => { box(7, 20, 54, 4, plank(1, 7, 0.38), 0.8, 1.2); line(7, 23.4, 60.4, 23.4, C.g); });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const x = 12 + c * 15, y = 26 + r * 10;
      if (r === 1 && c === 1) continue;
      box(x, y, 14, 9, C.f, 0.6);
      box(x + 0.8, y + 0.8, 12.6, 7.6, plank(c * 7, r * 5, 0.24), 0.6, 1.3);
      tag(x, y);
    }
    box(27, 36, 14, 9, (x, y) => T(inner, 0.2 + (y - 36) * 0.03 + grain(x, y) * 0.3), 0.6);
  });
  const topL = bake(() => {
    layer(() => {
      box(12, 14, 13, 3, bookR, 0.6);
      box(13, 14.8, 11.6, 1.4, paper, 0, 0.3);
      box(11, 17, 14, 3, bookB, 0.6);
      box(12.4, 17.8, 12, 1.4, paper, 0, 0.3);
      line(14, 13.8, 14, 16, C.p); line(13, 16.8, 13, 19, C.o);
    });
    layer(() => {
      box(46, 14, 8, 6, (x, y) => T(pot, 0.74 - Math.abs(x - 48) * 0.1 + rough(0.14)), 1.4);
      box(45.5, 13.6, 9, 1.8, pot, 0.6);
    });
    for (const [x, y, rx, ry, a] of [[47, 10, 3, 4, -0.5], [53, 11, 3, 3.5, 0.6], [50, 8, 2.6, 4.6, 0]]) {
      layer(() => {
        ell(x, y, rx, ry, (nx, ny, n) => T(leaf, lt(nx, ny, n) * 0.85 + (Math.abs(nx - ny * a) < 0.14 ? 0.2 : 0) + nz(PX * 4, PY * 4) * 0.14));
      }, C[1]);
    }
  });
  function scene(f) {
    const o = f < 30 ? 1 : f < 36 ? (36 - f) / 6 : f < 42 ? 0 : (f - 41) / 7;
    stamp(cabL);
    const d = Math.round(o * 11);
    const fx = 27, fy = 36 + d;
    if (d === 0) {
      box(27.4, 36.4, 13.2, 8.2, plank(7, 5, 0.24), 0.6, 1.3);
    }
    if (d > 0) {
      layer(() => {
        poly([[26.6, 36.6], [41.4, 36.6], [44.4, fy + 1.4], [23.6, fy + 1.4]], (x, y, v) => T(wood, v * 0.5 + grain(y, x) * 0.7), 1);
        poly([[29, 38], [39, 38], [41, fy], [27, fy]], (x, y) => T(inner, 0.25 + (y - 38) * 0.035), 0);
      });
      for (let k = 0; k < 4; k++) {
        const wave = f < 30 ? Math.sin(TAU * f / 16 - k * 1.6) * 3 : 0;
        const up = o * (20 - k * 4 + wave);
        const y = 38 + d * (k + 1) / 5;
        const x = 29 + Math.round((k - 1.5) * o * 3);
        if (up > 1) layer(() => {
          const top = Math.round(y - up);
          const tab = [R("bde"), R("nop"), R("345"), R("890")][k];
          box(x + 1 + k * 2, top - 2.2, 4, 3, tab, 0.8);
          box(x, top, 11, Math.round(up), (lx, ly, v) => T(paper, v * 0.6 + (k % 2 ? 0.14 : 0.36) + nz(PX * 4, PY * 4) * 0.1), 0.6, 0.8);
          line(x + 1, top + 1.8, x + 8.4, top + 1.8, C.e);
          for (let j = 0; j < 3; j++) if (up > 6 + j * 2) line(x + 1, top + 3.8 + j * 2, x + 8 - ((j + k) % 3) * 1.4, top + 3.8 + j * 2, C.C);
        });
      }
      layer(() => {
        const wide = d > 3 ? 3 : 0;
        box(fx - wide, fy + 1, 14 + wide * 2, 8, plank(3, 2, 0.34), 0.8, 1.4);
        line(fx - wide, fy + 8.2, fx + 13 + wide, fy + 8.2, C.h, 2);
        tag(fx, fy + 1);
      });
    }
    stamp(topL);
    if (o === 1 && f < 30) {
      sparkle(19, 8, f % 8 < 4 ? 2.4 : 1.4, C.p, C.o);
      sparkle(37, 12, f % 8 < 4 ? 1.4 : 2.4, C.p, C.o);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    fb.fill(0);
    post.length = 0;
    xf();
    scene(f);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return card_catalog_hi;
},
function(){
const jaljeera_hi = (() => {
  const S = 70;
  const size = 164, N = 48, Z = size / S, O = (S - 68) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  let g = fb, depth = 0, PX = 0, PY = 0;
  let bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const pool = [], post = [], cache = [];

  const PAL = { K: "251728", k: "3a2b47", l: "5a4a6c", W: "ffffff", x: "ff9a8a",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58",
    f: "4a2320", g: "733828", h: "9c5434", i: "c47a45", j: "e3a566",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    s: "c9a98f", t: "ecd2b8", u: "fff0de", v: "fffaf2",
    1: "14453d", 2: "1f6e4a", 3: "3a9a4c", 4: "72c24e", 5: "bde66a",
    6: "1d2f6b", 7: "2a55a8", 8: "3f86d6", 9: "6fbcf0", 0: "c2ecff",
    A: "2e3346", B: "545c76", C: "8893b6", D: "b9c4de", E: "e6eefc",
    Q: "a8401c", R: "e06a22", T: "ff9c32", U: "ffc46a",
    M: "a85f4a", N: "d98e68", O: "f4b78a", P: "ffd9b3",
    V: "3a2358", X: "623a8c", Y: "9560c0", Z: "c99ae8" };
  const C = {};
  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  for (const key in PAL) {
    const n = parseInt(PAL[key], 16);
    C[key] = pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    const q = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(((a & 255) + ((b & 255) - (a & 255)) * q + 0.5) | 0,
      (((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * q + 0.5) | 0,
      (((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * q + 0.5) | 0);
  }
  // 暗から明へ並べた色を28段に補間する
  function R(keys) {
    const src = keys.split("").map(q => C[q]);
    src.unshift(mix(src[0], C.K, 0.45));
    src.push(mix(src[src.length - 1], C.W, 0.4));
    const r = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const q = i / 27 * (src.length - 1), j = Math.min(src.length - 2, q | 0);
      r[i] = mix(src[j], src[j + 1], q - j);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 現在の画素位置で誤差拡散ふうに段階色を選ぶ
  function T(r, v) {
    const q = (v * 27 + BAYER[((PY & 3) << 2) | (PX & 3)] / 16) | 0;
    return r[q < 0 ? 0 : q > 27 ? 27 : q];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const NZ = new Float32Array(16384);
  (function () {
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      let v = 0;
      for (let o = 0, s = 16, w = 0.55; o < 3; o++, s >>= 1, w *= 0.6) {
        const m = 128 / s, xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi;
        const a = hash(xi + o * 57, yi), b = hash((xi + 1) % m + o * 57, yi);
        const c = hash(xi + o * 57, (yi + 1) % m), d = hash((xi + 1) % m + o * 57, (yi + 1) % m);
        v += w * ((a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy - 0.5);
      }
      NZ[y * 128 + x] = v;
    }
  })();
  // 画素単位のなめらかな乱れ（およそ -0.5〜0.5）
  function nz(x, y) { return NZ[(((y | 0) & 127) << 7) | ((x | 0) & 127)]; }
  function lt(nx, ny, n) {
    const v = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.74 + 0.23;
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  // 木目（u:木目の流れる向き v:直交方向、いずれも設計座標）
  function grain(u, v) {
    const w = nz(u * 5, v * 21);
    return (Math.sin(v * 4.6 + w * 7 + u * 0.12) > 0.82 ? -0.15 : 0) + w * 0.2;
  }
  function rough(k) { return nz(PX * 2.3, PY * 2.3) * k + (hash(PX, PY) > 0.93 ? -k * 0.5 : 0); }
  function weave() { return ((PX + PY) & 1 ? 0.035 : -0.035) + ((PY % 3) === 0 ? -0.05 : 0); }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は16bit版と同じ。範囲内の画素ごとに fn が色を返す（0は透明）
  function area(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor((a + O + 0.5) * Z)), xb = Math.min(size - 3, Math.ceil((e + O + 0.5) * Z));
    const ya = Math.max(2, Math.floor((b + O + 0.5) * Z)), yb = Math.min(size - 3, Math.ceil((f + O + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - O - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - 0.5 - OX - TX;
        PX = x; PY = y;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA);
        if (c) {
          g[y * size + x] = c;
          if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
        }
      }
    }
  }
  // 楕円。paint は段階色 / 単色 / fn(nx,ny,nz,x,y)
  function ell(cx, cy, rx, ry, paint) {
    const kind = typeof paint;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (kind === "number") return paint;
      const n = Math.sqrt(1 - d);
      return kind === "function" ? paint(nx, ny, n, x, y) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 太さが変わる折れ線の筒。fn(nx,ny,nz,along,side,x,y)
  function tube(pts, r0, r1, paint) {
    const m = pts.length - 1, len = [0], kind = typeof paint;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const q = pts[i];
      if (i) len.push(len[i - 1] + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]));
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const total = len[m] || 1, M = Math.max(r0, r1), sg = [];
    for (let i = 0; i < m; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1];
      sg.push({ x: p[0], y: p[1], dx, dy, inv: 1 / (dx * dx + dy * dy || 1), s: len[i], ds: len[i + 1] - len[i],
        a: Math.min(p[0], q[0]) - M, b: Math.min(p[1], q[1]) - M, e: Math.max(p[0], q[0]) + M, f: Math.max(p[1], q[1]) + M });
    }
    const dr = (r1 - r0) / total;
    area(a - M, b - M, e + M, f + M, (x, y) => {
      let best = 1, hit = null, bt = 0;
      for (let i = 0; i < m; i++) {
        const o = sg[i];
        if (x < o.a || x > o.e || y < o.b || y > o.f) continue;
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - o.x - o.dx * t, ey = y - o.y - o.dy * t, r = r0 + dr * (o.s + o.ds * t);
        const d = (ex * ex + ey * ey) / (r * r);
        if (d < best) { best = d; hit = o; bt = t; }
      }
      if (!hit) return 0;
      if (kind === "number") return paint;
      const along = hit.s + hit.ds * bt, rad = r0 + dr * along;
      const nx = (x - hit.x - hit.dx * bt) / rad, ny = (y - hit.y - hit.dy * bt) / rad;
      const d = Math.sqrt(best), side = hit.dx * ny - hit.dy * nx < 0 ? -d : d;
      const n = Math.sqrt(1 - best);
      return kind === "function" ? paint(nx, ny, n, along, side, x, y, rad) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, paint) { tube([[x0, y0], [x1, y1]], r0, r1, paint); }
  // 多角形。縁から bevel 以内は面取りの陰影。fn(x,y,light)
  function poly(p, paint, bevel) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const kind = typeof paint, bv = bevel === undefined ? 1.6 : bevel, w = e - a || 1, h = f - b || 1;
    let area2 = 0;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) area2 += p[j][0] * p[i][1] - p[i][0] * p[j][1];
    const turn = area2 > 0 ? 1 : -1;
    // 辺の値は先に求めておく（毎コマの計算を軽くする）
    const ed = [];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
      ed.push({ x: p[j][0], y: p[j][1], dx, dy, inv: 1 / L2, y1: p[i][1], ex: turn * dy / L, ey: -turn * dx / L });
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        if ((o.y1 > y) !== (o.y > y) && x < o.dx * (y - o.y) / o.dy + o.x) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return paint;
      let best = bv * bv, ex = 0, ey = 0;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = x - o.x - o.dx * t, qy = y - o.y - o.dy * t, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = o.ex; ey = o.ey; }
      }
      let v = 0.62 - (x - a) / w * 0.16 - (y - b) / h * 0.2 + 0.12;
      if (best < bv * bv) v += (-0.5 * ex - 0.75 * ey) * 0.34 * (1 - Math.sqrt(best) / bv * 0.5);
      return kind === "function" ? paint(x, y, v) : T(paint, v + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 16bit の rect と同じ範囲の角丸箱
  function box(x, y, w, h, paint, r, bevel) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const rr = Math.min(r || 0, w / 2, h / 2), pts = [];
    if (!rr) pts.push([x0, y0], [x1, y0], [x1, y1], [x0, y1]);
    else for (const [cx, cy, s] of [[x1 - rr, y0 + rr, 3], [x1 - rr, y1 - rr, 0], [x0 + rr, y1 - rr, 1], [x0 + rr, y0 + rr, 2]])
      for (let k = 0; k <= 3; k++) { const q = (s + k / 3) * Math.PI / 2; pts.push([cx + Math.cos(q) * rr, cy + Math.sin(q) * rr]); }
    poly(pts, paint, bevel);
  }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= m; i++) dot(x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m, c, k);
  }
  function dot(x, y, c, k) {
    const s = k || 1, dx = x - OX, dy = y - OY;
    const X = Math.round((OX + TX + dx * CA - dy * SA + O + 0.5) * Z - s / 2);
    const Y = Math.round((OY + TY + dx * SA + dy * CA + O + 0.5) * Z - s / 2);
    for (let j = Y; j < Y + s; j++) for (let i = X; i < X + s; i++) {
      if (i < 2 || j < 2 || i > size - 3 || j > size - 3) continue;
      g[j * size + i] = c;
      if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
    }
  }
  function ink(c) { return pack((14 + (c & 255) * 0.24) | 0, (8 + ((c >> 8) & 255) * 0.19) | 0, (24 + ((c >> 16) & 255) * 0.24) | 0); }
  // 別の層に描く
  function draw(fn) {
    const top = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    const prev = g, a = bx0, b = by0, c = bx1, d = by1;
    g = top; depth++; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    depth--; g = prev;
    const res = { d: top, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    bx0 = a; by0 = b; bx1 = c; by1 = d;
    return res;
  }
  // 層を重ねる。下の絵との境目には縁取り
  function merge(L, sx, sy, edge) {
    const top = L.d;
    for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
      const Y = y + sy;
      if (Y < 2 || Y > size - 3) continue;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const X = x + sx;
        if (X < 2 || X > size - 3) continue;
        const i = y * size + x, j = Y * size + X, c = top[i];
        if (c) g[j] = c;
        else if (edge !== 0 && g[j] && (top[i - 1] || top[i + 1] || top[i - size] || top[i + size])) g[j] = edge || ink(g[j]);
        else continue;
        if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
      }
    }
  }
  function wipe(L) { for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1); }
  function layer(fn, edge) {
    const L = draw(fn);
    if (L.x1 < 0) return;
    merge(L, 0, 0, edge);
    wipe(L);
  }
  // 動かない部品は一度だけ描いて保存する
  function bake(fn) {
    const L = draw(fn), keep = { d: new Uint32Array(size * size), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
    for (let y = L.y0; y <= L.y1; y++) keep.d.set(L.d.subarray(y * size + L.x0, y * size + L.x1 + 1), y * size + L.x0);
    if (L.x1 >= 0) wipe(L);
    return keep;
  }
  function stamp(L, dx, dy, edge) { merge(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }

  // ここから下は縁取りの後に重ねる効果
  function px(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function X(x) { return Math.round((x + O + 0.5) * Z); }
  function glint(x, y, c, k) {
    const s = k || 2, a = X(x) - (s >> 1), b = X(y) - (s >> 1);
    post.push(() => { for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) px(a + i, b + j, c); });
  }
  function pline(x0, y0, x1, y1, c, k) {
    const s = k || 2, ax = X(x0), ay = X(y0), dx = X(x1) - ax, dy = X(y1) - ay;
    const m = Math.max(1, Math.abs(dx), Math.abs(dy));
    post.push(() => {
      for (let i = 0; i <= m; i++) {
        const x = Math.round(ax + dx * i / m), y = Math.round(ay + dy * i / m);
        for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) px(x + u - (s >> 1), y + v - (s >> 1), c);
      }
    });
  }
  // 煙や泡などの丸いかたまり
  function puff(cx, cy, r, ramp, hollow) {
    const a = (cx + O + 0.5) * Z, b = (cy + O + 0.5) * Z, q = r * Z;
    post.push(() => {
      for (let y = Math.floor(b - q); y <= b + q; y++) for (let x = Math.floor(a - q); x <= a + q; x++) {
        const nx = (x + 0.5 - a) / q, ny = (y + 0.5 - b) / q, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        PX = x; PY = y;
        if (hollow) {
          if (d > 0.62) px(x, y, T(ramp, 0.55 - nx * 0.25 - ny * 0.3));
          else if (nx < -0.15 && ny < -0.15 && d > 0.2 && d < 0.45) px(x, y, C.W);
        } else px(x, y, T(ramp, 0.66 - nx * 0.22 - ny * 0.34 + nz(x * 5, y * 5) * 0.25));
      }
    });
  }
  function sparkle(x, y, r, c, c2) {
    const a = X(x), b = X(y), m = Math.round(r * Z);
    post.push(() => {
      for (let k = 1; k <= m; k++) {
        const col = k > m * 0.6 ? (c2 || c) : c;
        px(a - k, b, col); px(a + k, b, col); px(a, b - k, col); px(a, b + k, col);
        if (k <= m * 0.35) { px(a - k, b - k, c); px(a + k, b - k, c); px(a - k, b + k, c); px(a + k, b + k, c); }
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(a + i, b + j, C.W);
    });
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const r = [];
    for (let i = 0; i <= k; i++) r.push(bez(a, b, c, i / k));
    return r;
  }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        out[i] = n ? ink(n) : 0;
      }
    }
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  const mat = R("abc"), clay = R("ghij"), drink = R("1234"), lemon = R("nop"), pith = R("puv"), mint = R("12345"), mintD = R("1234"), ball = R("mnop"), ice = R("890");
  const cupL = bake(() => {
    ell(34, 58, 26, 5.2, (nx, ny, n, x, y) => {
      const d = Math.hypot(nx, ny);
      return T(mat, 0.55 - ny * 0.3 + weave() * 2 + (Math.abs(d - 0.82) < 0.05 ? 0.3 : 0));
    });
    for (let x = 12; x < 58; x += 3.4) dot(x, 61 - Math.abs(x - 34) * 0.06, C.o, 2);
    layer(() => {
      poly([[14, 24], [54, 24], [51, 40], [45, 55], [42, 59], [26, 59], [23, 55], [17, 40]], (x, y) => {
        const u = (x - 34) / (21 - (y - 24) * 0.3);
        const n = Math.sqrt(Math.max(0, 1 - u * u));
        const ring = Math.sin(y * 2.3 + nz(x * 3, y * 3) * 3) > 0.9 ? -0.06 : 0;
        return T(clay, lt(u, 0.15, n) * 0.85 + 0.06 + ring + rough(0.2) - (y > 56 ? 0.16 : 0));
      }, 0);
      for (let x = 17.6; x <= 50.6; x += 0.4) {
        const u = (x - 34) / 17, y = 40 + (1 - u * u) * 4;
        dot(x, y, C.g, 2); dot(x, y + 0.9, C.j, 2);
      }
      for (let k = 0; k < 6; k++) {
        const x = 20 + k * 5.6, u = (x - 34) / 17, y = 46 + (1 - u * u) * 4;
        ell(x, y, 0.9, 1.3, C.u); ell(x - 1.4, y + 1.6, 0.9, 0.8, C.u); ell(x + 1.4, y + 1.6, 0.9, 0.8, C.t);
      }
    });
    layer(() => ell(34, 24, 21, 8, (nx, ny) => T(clay, 0.62 - nx * 0.2 + ny * 0.22 + rough(0.12))));
    ell(34, 24, 18, 6, (nx, ny) => T(clay, 0.12 - ny * 0.2));
  });
  function scene(f) {
    const t = f / 48;
    stamp(cupL);
    ell(34, 25.2, 17.2, 5.1, (nx, ny, n, x, y) => {
      const d = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
      let v = 0.56 - ny * 0.12 + Math.sin(d * 9 - a * 2 + TAU * t * 2) * 0.09 + nz(x * 7, y * 14) * 0.3;
      if (d > 0.88) v += ny > 0 ? 0.22 : -0.24;
      return T(drink, v);
    });
    // レモン
    layer(() => {
      ell(52, 20, 7, 7, (nx, ny) => T(lemon, 0.55 - (nx + ny) * 0.22 + rough(0.2)));
      ell(52, 20, 5.6, 5.6, pith);
      ell(52, 20, 4.6, 4.6, (nx, ny) => {
        const a = (Math.atan2(ny, nx) + Math.PI) * 6 / TAU;
        if (Math.abs(a - Math.round(a)) < 0.09 || nx * nx + ny * ny < 0.04) return C.v;
        return T(lemon, 0.84 - Math.hypot(nx, ny) * 0.22 + nz(PX * 6, PY * 6) * 0.45);
      });
    });
    const sway = Math.sin(TAU * t) * 1.2;
    const leafAt = (x, y, rx, ry, r, horizontal) => layer(() => ell(x, y, rx, ry, (nx, ny, n) => {
      const serr = Math.sin(Math.atan2(ny, nx) * 14);
      if (nx * nx + ny * ny > 0.8 && serr < -0.3) return 0;
      const mid = horizontal ? ny : nx, along = horizontal ? nx : ny;
      let v = lt(nx, ny, n) * 0.82 + 0.06;
      if (Math.abs(mid) < 0.1) v += 0.24;
      else if (((along * 3 + Math.abs(mid) * 1.6) % 1 + 1) % 1 < 0.18) v -= 0.16;
      return T(r, v);
    }), C[1]);
    layer(() => seg(23, 25, 20, 14, 0.7, 0.6, C[2]));
    leafAt(14 + sway, 17, 6.4, 3.8, mint, true);
    leafAt(20 + sway * 0.6, 11, 4.2, 6.2, mint, false);
    leafAt(27 + sway, 17, 5.8, 3.8, mintD, true);
    for (let k = 0; k < 5; k++) {
      const x = [30, 39, 45, 34, 25][k], y = [25, 23, 26, 28, 27][k] + Math.round(Math.sin(TAU * t * 3 + k * 1.7) * Z) / Z;
      layer(() => ell(x, y, 2.3, 2, (nx, ny, n) => T(ball, lt(nx, ny, n) * 0.8 + 0.08 + nz(PX * 6 + k * 9, PY * 6) * 0.45)), C.m);
      line(x - 2.4, y + 2, x + 2.4, y + 2, C[5]);
    }
    for (let k = 0; k < 4; k++) {
      const p = (t * 2 + k * 0.25) % 1;
      const x = [31, 41, 36, 46][k], y = 4 + p * p * 19;
      if (p < 0.85) {
        layer(() => ell(x, y, 2.4, 2.4, (nx, ny, n) => T(ball, lt(nx, ny, n) * 0.85 + 0.1 + nz(PX * 6, PY * 6) * 0.4)), C.m);
        if (p > 0.3) { pline(x - 0.6, y - 4, x - 0.6, y - 3, C.D, 1); pline(x + 0.8, y - 5, x + 0.8, y - 3.4, C.D, 1); }
      } else {
        pline(x - 3, 22, x - 4, 20, C[0]); pline(x + 3, 22, x + 4, 20, C[0]);
        glint(x, 18.6, C[0]);
      }
    }
    for (let k = 0; k < 6; k++) {
      const p = (t * 3 + k * 0.17) % 1;
      const x = 22 + k * 5, y = 27 - Math.sin(p * Math.PI) * 3;
      if (p < 0.7) puff(x, y, 0.8 + Math.sin(p * 4.4) * 0.45, R("345"), p > 0.2 && p < 0.5);
    }
    for (const [x, y, o] of [[21, 34, 0], [47, 36, 0.5], [26, 49, 0.3]]) {
      const dy = ((t * 2 + o) % 1) * 7;
      puff(x, y + dy, 1.1, ice);
      glint(x, y + dy - 1.4, C[9]);
      glint(x - 0.4, y + dy - 0.2, C.W, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    fb.fill(0);
    post.length = 0;
    xf();
    scene(f);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return jaljeera_hi;
},
function(){
const straw_rocket_hi = (() => {
  const S = 74;
  const size = 164, N = 48, Z = size / S, O = (S - 68) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  let g = fb, depth = 0, PX = 0, PY = 0;
  let bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const pool = [], post = [], cache = [];

  const PAL = { K: "251728", k: "3a2b47", l: "5a4a6c", W: "ffffff", x: "ff9a8a",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58",
    f: "4a2320", g: "733828", h: "9c5434", i: "c47a45", j: "e3a566",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    s: "c9a98f", t: "ecd2b8", u: "fff0de", v: "fffaf2",
    1: "14453d", 2: "1f6e4a", 3: "3a9a4c", 4: "72c24e", 5: "bde66a",
    6: "1d2f6b", 7: "2a55a8", 8: "3f86d6", 9: "6fbcf0", 0: "c2ecff",
    A: "2e3346", B: "545c76", C: "8893b6", D: "b9c4de", E: "e6eefc",
    Q: "a8401c", R: "e06a22", T: "ff9c32", U: "ffc46a",
    M: "a85f4a", N: "d98e68", O: "f4b78a", P: "ffd9b3",
    V: "3a2358", X: "623a8c", Y: "9560c0", Z: "c99ae8" };
  const C = {};
  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  for (const key in PAL) {
    const n = parseInt(PAL[key], 16);
    C[key] = pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    const q = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(((a & 255) + ((b & 255) - (a & 255)) * q + 0.5) | 0,
      (((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * q + 0.5) | 0,
      (((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * q + 0.5) | 0);
  }
  // 暗から明へ並べた色を28段に補間する
  function R(keys) {
    const src = keys.split("").map(q => C[q]);
    src.unshift(mix(src[0], C.K, 0.45));
    src.push(mix(src[src.length - 1], C.W, 0.4));
    const r = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const q = i / 27 * (src.length - 1), j = Math.min(src.length - 2, q | 0);
      r[i] = mix(src[j], src[j + 1], q - j);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 現在の画素位置で誤差拡散ふうに段階色を選ぶ
  function T(r, v) {
    const q = (v * 27 + BAYER[((PY & 3) << 2) | (PX & 3)] / 16) | 0;
    return r[q < 0 ? 0 : q > 27 ? 27 : q];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const NZ = new Float32Array(16384);
  (function () {
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      let v = 0;
      for (let o = 0, s = 16, w = 0.55; o < 3; o++, s >>= 1, w *= 0.6) {
        const m = 128 / s, xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi;
        const a = hash(xi + o * 57, yi), b = hash((xi + 1) % m + o * 57, yi);
        const c = hash(xi + o * 57, (yi + 1) % m), d = hash((xi + 1) % m + o * 57, (yi + 1) % m);
        v += w * ((a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy - 0.5);
      }
      NZ[y * 128 + x] = v;
    }
  })();
  // 画素単位のなめらかな乱れ（およそ -0.5〜0.5）
  function nz(x, y) { return NZ[(((y | 0) & 127) << 7) | ((x | 0) & 127)]; }
  function lt(nx, ny, n) {
    const v = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.74 + 0.23;
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  // 木目（u:木目の流れる向き v:直交方向、いずれも設計座標）
  function grain(u, v) {
    const w = nz(u * 5, v * 21);
    return (Math.sin(v * 4.6 + w * 7 + u * 0.12) > 0.82 ? -0.15 : 0) + w * 0.2;
  }
  function rough(k) { return nz(PX * 2.3, PY * 2.3) * k + (hash(PX, PY) > 0.93 ? -k * 0.5 : 0); }
  function weave() { return ((PX + PY) & 1 ? 0.035 : -0.035) + ((PY % 3) === 0 ? -0.05 : 0); }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は16bit版と同じ。範囲内の画素ごとに fn が色を返す（0は透明）
  function area(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor((a + O + 0.5) * Z)), xb = Math.min(size - 3, Math.ceil((e + O + 0.5) * Z));
    const ya = Math.max(2, Math.floor((b + O + 0.5) * Z)), yb = Math.min(size - 3, Math.ceil((f + O + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - O - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - 0.5 - OX - TX;
        PX = x; PY = y;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA);
        if (c) {
          g[y * size + x] = c;
          if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
        }
      }
    }
  }
  // 楕円。paint は段階色 / 単色 / fn(nx,ny,nz,x,y)
  function ell(cx, cy, rx, ry, paint) {
    const kind = typeof paint;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (kind === "number") return paint;
      const n = Math.sqrt(1 - d);
      return kind === "function" ? paint(nx, ny, n, x, y) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 太さが変わる折れ線の筒。fn(nx,ny,nz,along,side,x,y)
  function tube(pts, r0, r1, paint) {
    const m = pts.length - 1, len = [0], kind = typeof paint;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const q = pts[i];
      if (i) len.push(len[i - 1] + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]));
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const total = len[m] || 1, M = Math.max(r0, r1), sg = [];
    for (let i = 0; i < m; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1];
      sg.push({ x: p[0], y: p[1], dx, dy, inv: 1 / (dx * dx + dy * dy || 1), s: len[i], ds: len[i + 1] - len[i],
        a: Math.min(p[0], q[0]) - M, b: Math.min(p[1], q[1]) - M, e: Math.max(p[0], q[0]) + M, f: Math.max(p[1], q[1]) + M });
    }
    const dr = (r1 - r0) / total;
    area(a - M, b - M, e + M, f + M, (x, y) => {
      let best = 1, hit = null, bt = 0;
      for (let i = 0; i < m; i++) {
        const o = sg[i];
        if (x < o.a || x > o.e || y < o.b || y > o.f) continue;
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - o.x - o.dx * t, ey = y - o.y - o.dy * t, r = r0 + dr * (o.s + o.ds * t);
        const d = (ex * ex + ey * ey) / (r * r);
        if (d < best) { best = d; hit = o; bt = t; }
      }
      if (!hit) return 0;
      if (kind === "number") return paint;
      const along = hit.s + hit.ds * bt, rad = r0 + dr * along;
      const nx = (x - hit.x - hit.dx * bt) / rad, ny = (y - hit.y - hit.dy * bt) / rad;
      const d = Math.sqrt(best), side = hit.dx * ny - hit.dy * nx < 0 ? -d : d;
      const n = Math.sqrt(1 - best);
      return kind === "function" ? paint(nx, ny, n, along, side, x, y, rad) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, paint) { tube([[x0, y0], [x1, y1]], r0, r1, paint); }
  // 多角形。縁から bevel 以内は面取りの陰影。fn(x,y,light)
  function poly(p, paint, bevel) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const kind = typeof paint, bv = bevel === undefined ? 1.6 : bevel, w = e - a || 1, h = f - b || 1;
    let area2 = 0;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) area2 += p[j][0] * p[i][1] - p[i][0] * p[j][1];
    const turn = area2 > 0 ? 1 : -1;
    // 辺の値は先に求めておく（毎コマの計算を軽くする）
    const ed = [];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
      ed.push({ x: p[j][0], y: p[j][1], dx, dy, inv: 1 / L2, y1: p[i][1], ex: turn * dy / L, ey: -turn * dx / L });
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        if ((o.y1 > y) !== (o.y > y) && x < o.dx * (y - o.y) / o.dy + o.x) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return paint;
      let best = bv * bv, ex = 0, ey = 0;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = x - o.x - o.dx * t, qy = y - o.y - o.dy * t, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = o.ex; ey = o.ey; }
      }
      let v = 0.62 - (x - a) / w * 0.16 - (y - b) / h * 0.2 + 0.12;
      if (best < bv * bv) v += (-0.5 * ex - 0.75 * ey) * 0.34 * (1 - Math.sqrt(best) / bv * 0.5);
      return kind === "function" ? paint(x, y, v) : T(paint, v + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 16bit の rect と同じ範囲の角丸箱
  function box(x, y, w, h, paint, r, bevel) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const rr = Math.min(r || 0, w / 2, h / 2), pts = [];
    if (!rr) pts.push([x0, y0], [x1, y0], [x1, y1], [x0, y1]);
    else for (const [cx, cy, s] of [[x1 - rr, y0 + rr, 3], [x1 - rr, y1 - rr, 0], [x0 + rr, y1 - rr, 1], [x0 + rr, y0 + rr, 2]])
      for (let k = 0; k <= 3; k++) { const q = (s + k / 3) * Math.PI / 2; pts.push([cx + Math.cos(q) * rr, cy + Math.sin(q) * rr]); }
    poly(pts, paint, bevel);
  }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= m; i++) dot(x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m, c, k);
  }
  function dot(x, y, c, k) {
    const s = k || 1, dx = x - OX, dy = y - OY;
    const X = Math.round((OX + TX + dx * CA - dy * SA + O + 0.5) * Z - s / 2);
    const Y = Math.round((OY + TY + dx * SA + dy * CA + O + 0.5) * Z - s / 2);
    for (let j = Y; j < Y + s; j++) for (let i = X; i < X + s; i++) {
      if (i < 2 || j < 2 || i > size - 3 || j > size - 3) continue;
      g[j * size + i] = c;
      if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
    }
  }
  function ink(c) { return pack((14 + (c & 255) * 0.24) | 0, (8 + ((c >> 8) & 255) * 0.19) | 0, (24 + ((c >> 16) & 255) * 0.24) | 0); }
  // 別の層に描く
  function draw(fn) {
    const top = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    const prev = g, a = bx0, b = by0, c = bx1, d = by1;
    g = top; depth++; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    depth--; g = prev;
    const res = { d: top, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    bx0 = a; by0 = b; bx1 = c; by1 = d;
    return res;
  }
  // 層を重ねる。下の絵との境目には縁取り
  function merge(L, sx, sy, edge) {
    const top = L.d;
    for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
      const Y = y + sy;
      if (Y < 2 || Y > size - 3) continue;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const X = x + sx;
        if (X < 2 || X > size - 3) continue;
        const i = y * size + x, j = Y * size + X, c = top[i];
        if (c) g[j] = c;
        else if (edge !== 0 && g[j] && (top[i - 1] || top[i + 1] || top[i - size] || top[i + size])) g[j] = edge || ink(g[j]);
        else continue;
        if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
      }
    }
  }
  function wipe(L) { for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1); }
  function layer(fn, edge) {
    const L = draw(fn);
    if (L.x1 < 0) return;
    merge(L, 0, 0, edge);
    wipe(L);
  }
  // 動かない部品は一度だけ描いて保存する
  function bake(fn) {
    const L = draw(fn), keep = { d: new Uint32Array(size * size), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
    for (let y = L.y0; y <= L.y1; y++) keep.d.set(L.d.subarray(y * size + L.x0, y * size + L.x1 + 1), y * size + L.x0);
    if (L.x1 >= 0) wipe(L);
    return keep;
  }
  function stamp(L, dx, dy, edge) { merge(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }

  // ここから下は縁取りの後に重ねる効果
  function px(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function X(x) { return Math.round((x + O + 0.5) * Z); }
  function glint(x, y, c, k) {
    const s = k || 2, a = X(x) - (s >> 1), b = X(y) - (s >> 1);
    post.push(() => { for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) px(a + i, b + j, c); });
  }
  function pline(x0, y0, x1, y1, c, k) {
    const s = k || 2, ax = X(x0), ay = X(y0), dx = X(x1) - ax, dy = X(y1) - ay;
    const m = Math.max(1, Math.abs(dx), Math.abs(dy));
    post.push(() => {
      for (let i = 0; i <= m; i++) {
        const x = Math.round(ax + dx * i / m), y = Math.round(ay + dy * i / m);
        for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) px(x + u - (s >> 1), y + v - (s >> 1), c);
      }
    });
  }
  // 煙や泡などの丸いかたまり
  function puff(cx, cy, r, ramp, hollow) {
    const a = (cx + O + 0.5) * Z, b = (cy + O + 0.5) * Z, q = r * Z;
    post.push(() => {
      for (let y = Math.floor(b - q); y <= b + q; y++) for (let x = Math.floor(a - q); x <= a + q; x++) {
        const nx = (x + 0.5 - a) / q, ny = (y + 0.5 - b) / q, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        PX = x; PY = y;
        if (hollow) {
          if (d > 0.62) px(x, y, T(ramp, 0.55 - nx * 0.25 - ny * 0.3));
          else if (nx < -0.15 && ny < -0.15 && d > 0.2 && d < 0.45) px(x, y, C.W);
        } else px(x, y, T(ramp, 0.66 - nx * 0.22 - ny * 0.34 + nz(x * 5, y * 5) * 0.25));
      }
    });
  }
  function sparkle(x, y, r, c, c2) {
    const a = X(x), b = X(y), m = Math.round(r * Z);
    post.push(() => {
      for (let k = 1; k <= m; k++) {
        const col = k > m * 0.6 ? (c2 || c) : c;
        px(a - k, b, col); px(a + k, b, col); px(a, b - k, col); px(a, b + k, col);
        if (k <= m * 0.35) { px(a - k, b - k, c); px(a + k, b - k, c); px(a - k, b + k, c); px(a + k, b + k, c); }
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(a + i, b + j, C.W);
    });
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const r = [];
    for (let i = 0; i <= k; i++) r.push(bez(a, b, c, i / k));
    return r;
  }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        out[i] = n ? ink(n) : 0;
      }
    }
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  const straw = R("67899"), red = R("abcde"), paper = R("DEvW"), gold = R("nop"), glass = R("789"), air = R("890"), dust = R("BCDE");
  const strawL = bake(() => {
    const S0 = [9, 59], S1 = [15, 48], S2 = [23, 37];
    layer(() => tube([S0, S1, S2], 4, 4, (nx, ny, n, t, side, x, y) => {
      const stripe = (((t + side * 2.4) % 6) + 6) % 6 < 2;
      const v = lt(nx, ny, n) * 0.85 + (Math.abs(side + 0.4) < 0.14 ? 0.26 : 0) + nz(PX * 3, PY * 3) * 0.06;
      return stripe ? T(paper, v) : T(straw, v + 0.04);
    }));
    layer(() => {
      ell(23, 37, 4.1, 3.1, straw);
      ell(23, 37, 2.6, 1.9, C[6]);
    }, C[6]);
  });
  function scene(f) {
    const t = (f + 30) % 48;
    stamp(strawL);
    if (t < 16) {
      const q = t / 15;
      const x = 9 + 14 * q, y = 59 - 22 * q;
      layer(() => ell(x, y, 5.1, 5.1, (nx, ny) => {
        const d = Math.hypot(nx, ny);
        return T(air, 0.45 - (nx + ny) * 0.3 + (d < 0.55 ? 0.3 : 0) + (d > 0.8 ? 0.16 : 0));
      }), C[7]);
      dot(x - 2, y - 2.4, C.W, 3);
      const k = t % 4;
      pline(3 + k * 0.5, 52 - k, 5 + k * 0.5, 49 - k, C[8]);
      pline(16 + k * 0.5, 62 - k, 19 + k * 0.5, 59 - k, C[8]);
    }
    const P = q => bez([27, 34], [38, -8], [56, 52], q);
    const rocket = (x, y, a) => {
      layer(() => {
        xf(a, x, y);
        poly([[x - 4, y + 2], [x - 10.5, y + 10.5], [x - 3, y + 8]], (lx, ly, v) => T(red, v * 0.85 + nz(PX * 3, PY * 3) * 0.1), 1.2);
        poly([[x + 4, y + 2], [x + 10.5, y + 10.5], [x + 3, y + 8]], (lx, ly, v) => T(red, v * 0.7 - 0.08), 1.2);
        poly([[x - 4.5, y - 5.5], [x + 4.5, y - 5.5], [x + 4.5, y + 8.5], [x - 4.5, y + 8.5]], (lx) => {
          const u = (lx - x) / 4.6;
          return T(paper, lt(u, 0, Math.sqrt(Math.max(0, 1 - u * u))) * 0.9 + 0.08 + nz(PX * 4, PY * 4) * 0.1);
        }, 0);
        poly([[x - 4.8, y - 4.8], [x - 2.6, y - 9.6], [x, y - 12.6], [x + 2.6, y - 9.6], [x + 4.8, y - 4.8]], (lx) => {
          const u = (lx - x) / 4.8;
          return T(red, 0.72 - u * 0.36 - (Math.abs(u + 0.3) < 0.1 ? -0.22 : 0));
        }, 0.6);
        box(x - 4, y + 4.8, 9, 2.2, gold, 0, 0.6);
        ell(x, y - 0.6, 2.9, 2.9, (nx, ny) => T(gold, 0.6 - (nx + ny) * 0.32));
        ell(x, y - 0.6, 2, 2, (nx, ny) => T(glass, 0.55 - (nx + ny) * 0.3));
        dot(x - 0.8, y - 1.4, C.W, 2);
        line(x, y + 3.4, x, y + 11, C.d, 3);
        line(x + 0.6, y + 7, x + 0.6, y + 10.6, C.b);
        xf();
      });
    };
    if (t < 16) {
      const sq = t > 11 ? (t % 2) : 0;
      rocket(28 + sq, 30, 0.62);
    } else if (t < 40) {
      const q = (t - 16) / 24;
      for (let s = q - 0.07; s > 0; s -= 0.07) {
        const p = P(s), p2 = P(Math.max(0, s - 0.022));
        pline(p[0], p[1], p2[0], p2[1], C[8], 3);
        glint(p[0], p[1], C[9], 2);
      }
      const p = P(q), a = P(Math.max(0, q - 0.03)), b = P(Math.min(1, q + 0.03));
      const ang = Math.atan2(b[0] - a[0], a[1] - b[1]);
      const x = Math.max(16, Math.min(52, p[0])), y = Math.max(15, Math.min(51, p[1]));
      rocket(x, y, ang);
    } else {
      rocket(48, 53, 2.2 + (t < 43 ? (t % 2) * 0.15 : 0));
      for (let k = 1; k < 24; k += 2) {
        const p = P(1 - k * 0.035), p2 = P(1 - k * 0.035 - 0.014);
        if (k > (t - 40) * 3) { pline(p[0], p[1], p2[0], p2[1], C[8], 3); glint(p[0], p[1], C[9], 2); }
      }
      if (t < 44) { puff(37 - (t - 40), 60, 2.2, dust); puff(59 + (t - 40), 60, 2.2, dust); puff(39 - (t - 40), 61, 1.4, dust); }
    }
    if (t >= 16 && t < 22) {
      const r = t - 16;
      for (const [x, y] of [[20 - r, 30 - r], [31 + r, 40 + r * 0.5]]) {
        puff(x, y, 2.6 - r * 0.3, dust);
        puff(x + 1.8, y + 0.6, 1.6 - r * 0.2, dust);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    fb.fill(0);
    post.length = 0;
    xf();
    scene(f);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return straw_rocket_hi;
},
function(){
const wheelchair_basket_hi = (() => {
  const S = 74;
  const size = 164, N = 48, Z = size / S, O = (S - 68) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  let g = fb, depth = 0, PX = 0, PY = 0;
  let bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const pool = [], post = [], cache = [];

  const PAL = { K: "251728", k: "3a2b47", l: "5a4a6c", W: "ffffff", x: "ff9a8a",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58",
    f: "4a2320", g: "733828", h: "9c5434", i: "c47a45", j: "e3a566",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    s: "c9a98f", t: "ecd2b8", u: "fff0de", v: "fffaf2",
    1: "14453d", 2: "1f6e4a", 3: "3a9a4c", 4: "72c24e", 5: "bde66a",
    6: "1d2f6b", 7: "2a55a8", 8: "3f86d6", 9: "6fbcf0", 0: "c2ecff",
    A: "2e3346", B: "545c76", C: "8893b6", D: "b9c4de", E: "e6eefc",
    Q: "a8401c", R: "e06a22", T: "ff9c32", U: "ffc46a",
    M: "a85f4a", N: "d98e68", O: "f4b78a", P: "ffd9b3",
    V: "3a2358", X: "623a8c", Y: "9560c0", Z: "c99ae8" };
  const C = {};
  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  for (const key in PAL) {
    const n = parseInt(PAL[key], 16);
    C[key] = pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    const q = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(((a & 255) + ((b & 255) - (a & 255)) * q + 0.5) | 0,
      (((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * q + 0.5) | 0,
      (((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * q + 0.5) | 0);
  }
  // 暗から明へ並べた色を28段に補間する
  function R(keys) {
    const src = keys.split("").map(q => C[q]);
    src.unshift(mix(src[0], C.K, 0.45));
    src.push(mix(src[src.length - 1], C.W, 0.4));
    const r = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const q = i / 27 * (src.length - 1), j = Math.min(src.length - 2, q | 0);
      r[i] = mix(src[j], src[j + 1], q - j);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 現在の画素位置で誤差拡散ふうに段階色を選ぶ
  function T(r, v) {
    const q = (v * 27 + BAYER[((PY & 3) << 2) | (PX & 3)] / 16) | 0;
    return r[q < 0 ? 0 : q > 27 ? 27 : q];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const NZ = new Float32Array(16384);
  (function () {
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      let v = 0;
      for (let o = 0, s = 16, w = 0.55; o < 3; o++, s >>= 1, w *= 0.6) {
        const m = 128 / s, xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi;
        const a = hash(xi + o * 57, yi), b = hash((xi + 1) % m + o * 57, yi);
        const c = hash(xi + o * 57, (yi + 1) % m), d = hash((xi + 1) % m + o * 57, (yi + 1) % m);
        v += w * ((a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy - 0.5);
      }
      NZ[y * 128 + x] = v;
    }
  })();
  // 画素単位のなめらかな乱れ（およそ -0.5〜0.5）
  function nz(x, y) { return NZ[(((y | 0) & 127) << 7) | ((x | 0) & 127)]; }
  function lt(nx, ny, n) {
    const v = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.74 + 0.23;
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  // 木目（u:木目の流れる向き v:直交方向、いずれも設計座標）
  function grain(u, v) {
    const w = nz(u * 5, v * 21);
    return (Math.sin(v * 4.6 + w * 7 + u * 0.12) > 0.82 ? -0.15 : 0) + w * 0.2;
  }
  function rough(k) { return nz(PX * 2.3, PY * 2.3) * k + (hash(PX, PY) > 0.93 ? -k * 0.5 : 0); }
  function weave() { return ((PX + PY) & 1 ? 0.035 : -0.035) + ((PY % 3) === 0 ? -0.05 : 0); }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は16bit版と同じ。範囲内の画素ごとに fn が色を返す（0は透明）
  function area(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor((a + O + 0.5) * Z)), xb = Math.min(size - 3, Math.ceil((e + O + 0.5) * Z));
    const ya = Math.max(2, Math.floor((b + O + 0.5) * Z)), yb = Math.min(size - 3, Math.ceil((f + O + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - O - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - 0.5 - OX - TX;
        PX = x; PY = y;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA);
        if (c) {
          g[y * size + x] = c;
          if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
        }
      }
    }
  }
  // 楕円。paint は段階色 / 単色 / fn(nx,ny,nz,x,y)
  function ell(cx, cy, rx, ry, paint) {
    const kind = typeof paint;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (kind === "number") return paint;
      const n = Math.sqrt(1 - d);
      return kind === "function" ? paint(nx, ny, n, x, y) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 太さが変わる折れ線の筒。fn(nx,ny,nz,along,side,x,y)
  function tube(pts, r0, r1, paint) {
    const m = pts.length - 1, len = [0], kind = typeof paint;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const q = pts[i];
      if (i) len.push(len[i - 1] + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]));
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const total = len[m] || 1, M = Math.max(r0, r1), sg = [];
    for (let i = 0; i < m; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1];
      sg.push({ x: p[0], y: p[1], dx, dy, inv: 1 / (dx * dx + dy * dy || 1), s: len[i], ds: len[i + 1] - len[i],
        a: Math.min(p[0], q[0]) - M, b: Math.min(p[1], q[1]) - M, e: Math.max(p[0], q[0]) + M, f: Math.max(p[1], q[1]) + M });
    }
    const dr = (r1 - r0) / total;
    area(a - M, b - M, e + M, f + M, (x, y) => {
      let best = 1, hit = null, bt = 0;
      for (let i = 0; i < m; i++) {
        const o = sg[i];
        if (x < o.a || x > o.e || y < o.b || y > o.f) continue;
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - o.x - o.dx * t, ey = y - o.y - o.dy * t, r = r0 + dr * (o.s + o.ds * t);
        const d = (ex * ex + ey * ey) / (r * r);
        if (d < best) { best = d; hit = o; bt = t; }
      }
      if (!hit) return 0;
      if (kind === "number") return paint;
      const along = hit.s + hit.ds * bt, rad = r0 + dr * along;
      const nx = (x - hit.x - hit.dx * bt) / rad, ny = (y - hit.y - hit.dy * bt) / rad;
      const d = Math.sqrt(best), side = hit.dx * ny - hit.dy * nx < 0 ? -d : d;
      const n = Math.sqrt(1 - best);
      return kind === "function" ? paint(nx, ny, n, along, side, x, y, rad) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, paint) { tube([[x0, y0], [x1, y1]], r0, r1, paint); }
  // 多角形。縁から bevel 以内は面取りの陰影。fn(x,y,light)
  function poly(p, paint, bevel) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const kind = typeof paint, bv = bevel === undefined ? 1.6 : bevel, w = e - a || 1, h = f - b || 1;
    let area2 = 0;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) area2 += p[j][0] * p[i][1] - p[i][0] * p[j][1];
    const turn = area2 > 0 ? 1 : -1;
    // 辺の値は先に求めておく（毎コマの計算を軽くする）
    const ed = [];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
      ed.push({ x: p[j][0], y: p[j][1], dx, dy, inv: 1 / L2, y1: p[i][1], ex: turn * dy / L, ey: -turn * dx / L });
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        if ((o.y1 > y) !== (o.y > y) && x < o.dx * (y - o.y) / o.dy + o.x) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return paint;
      let best = bv * bv, ex = 0, ey = 0;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = x - o.x - o.dx * t, qy = y - o.y - o.dy * t, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = o.ex; ey = o.ey; }
      }
      let v = 0.62 - (x - a) / w * 0.16 - (y - b) / h * 0.2 + 0.12;
      if (best < bv * bv) v += (-0.5 * ex - 0.75 * ey) * 0.34 * (1 - Math.sqrt(best) / bv * 0.5);
      return kind === "function" ? paint(x, y, v) : T(paint, v + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 16bit の rect と同じ範囲の角丸箱
  function box(x, y, w, h, paint, r, bevel) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const rr = Math.min(r || 0, w / 2, h / 2), pts = [];
    if (!rr) pts.push([x0, y0], [x1, y0], [x1, y1], [x0, y1]);
    else for (const [cx, cy, s] of [[x1 - rr, y0 + rr, 3], [x1 - rr, y1 - rr, 0], [x0 + rr, y1 - rr, 1], [x0 + rr, y0 + rr, 2]])
      for (let k = 0; k <= 3; k++) { const q = (s + k / 3) * Math.PI / 2; pts.push([cx + Math.cos(q) * rr, cy + Math.sin(q) * rr]); }
    poly(pts, paint, bevel);
  }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= m; i++) dot(x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m, c, k);
  }
  function dot(x, y, c, k) {
    const s = k || 1, dx = x - OX, dy = y - OY;
    const X = Math.round((OX + TX + dx * CA - dy * SA + O + 0.5) * Z - s / 2);
    const Y = Math.round((OY + TY + dx * SA + dy * CA + O + 0.5) * Z - s / 2);
    for (let j = Y; j < Y + s; j++) for (let i = X; i < X + s; i++) {
      if (i < 2 || j < 2 || i > size - 3 || j > size - 3) continue;
      g[j * size + i] = c;
      if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
    }
  }
  function ink(c) { return pack((14 + (c & 255) * 0.24) | 0, (8 + ((c >> 8) & 255) * 0.19) | 0, (24 + ((c >> 16) & 255) * 0.24) | 0); }
  // 別の層に描く
  function draw(fn) {
    const top = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    const prev = g, a = bx0, b = by0, c = bx1, d = by1;
    g = top; depth++; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    depth--; g = prev;
    const res = { d: top, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    bx0 = a; by0 = b; bx1 = c; by1 = d;
    return res;
  }
  // 層を重ねる。下の絵との境目には縁取り
  function merge(L, sx, sy, edge) {
    const top = L.d;
    for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
      const Y = y + sy;
      if (Y < 2 || Y > size - 3) continue;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const X = x + sx;
        if (X < 2 || X > size - 3) continue;
        const i = y * size + x, j = Y * size + X, c = top[i];
        if (c) g[j] = c;
        else if (edge !== 0 && g[j] && (top[i - 1] || top[i + 1] || top[i - size] || top[i + size])) g[j] = edge || ink(g[j]);
        else continue;
        if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
      }
    }
  }
  function wipe(L) { for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1); }
  function layer(fn, edge) {
    const L = draw(fn);
    if (L.x1 < 0) return;
    merge(L, 0, 0, edge);
    wipe(L);
  }
  // 動かない部品は一度だけ描いて保存する
  function bake(fn) {
    const L = draw(fn), keep = { d: new Uint32Array(size * size), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
    for (let y = L.y0; y <= L.y1; y++) keep.d.set(L.d.subarray(y * size + L.x0, y * size + L.x1 + 1), y * size + L.x0);
    if (L.x1 >= 0) wipe(L);
    return keep;
  }
  function stamp(L, dx, dy, edge) { merge(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }

  // ここから下は縁取りの後に重ねる効果
  function px(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function X(x) { return Math.round((x + O + 0.5) * Z); }
  function glint(x, y, c, k) {
    const s = k || 2, a = X(x) - (s >> 1), b = X(y) - (s >> 1);
    post.push(() => { for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) px(a + i, b + j, c); });
  }
  function pline(x0, y0, x1, y1, c, k) {
    const s = k || 2, ax = X(x0), ay = X(y0), dx = X(x1) - ax, dy = X(y1) - ay;
    const m = Math.max(1, Math.abs(dx), Math.abs(dy));
    post.push(() => {
      for (let i = 0; i <= m; i++) {
        const x = Math.round(ax + dx * i / m), y = Math.round(ay + dy * i / m);
        for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) px(x + u - (s >> 1), y + v - (s >> 1), c);
      }
    });
  }
  // 煙や泡などの丸いかたまり
  function puff(cx, cy, r, ramp, hollow) {
    const a = (cx + O + 0.5) * Z, b = (cy + O + 0.5) * Z, q = r * Z;
    post.push(() => {
      for (let y = Math.floor(b - q); y <= b + q; y++) for (let x = Math.floor(a - q); x <= a + q; x++) {
        const nx = (x + 0.5 - a) / q, ny = (y + 0.5 - b) / q, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        PX = x; PY = y;
        if (hollow) {
          if (d > 0.62) px(x, y, T(ramp, 0.55 - nx * 0.25 - ny * 0.3));
          else if (nx < -0.15 && ny < -0.15 && d > 0.2 && d < 0.45) px(x, y, C.W);
        } else px(x, y, T(ramp, 0.66 - nx * 0.22 - ny * 0.34 + nz(x * 5, y * 5) * 0.25));
      }
    });
  }
  function sparkle(x, y, r, c, c2) {
    const a = X(x), b = X(y), m = Math.round(r * Z);
    post.push(() => {
      for (let k = 1; k <= m; k++) {
        const col = k > m * 0.6 ? (c2 || c) : c;
        px(a - k, b, col); px(a + k, b, col); px(a, b - k, col); px(a, b + k, col);
        if (k <= m * 0.35) { px(a - k, b - k, c); px(a + k, b - k, c); px(a - k, b + k, c); px(a + k, b + k, c); }
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(a + i, b + j, C.W);
    });
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const r = [];
    for (let i = 0; i <= k; i++) r.push(bez(a, b, c, i / k));
    return r;
  }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        out[i] = n ? ink(n) : 0;
      }
    }
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  const skin = R("MNOOP"), hair = R("fghhi"), jersey = R("bcdde"), shorts = R("6778"), shoe = R("fgh"), tire = R("KAB"), rimB = R("BCDE"), rimR = R("bde"), steel = R("CDEv"), hub = R("mnop"), ball = R("QRTTU"), board = R("DEvW"), pole = R("ABC"), hoop = R("QRT");
  const goalL = bake(() => {
    layer(() => box(61, 20, 2, 42, pole, 0));
    layer(() => {
      box(56, 6, 6, 18, (x, y, v) => T(board, v * 0.55 + 0.34 + (Math.abs((x + y * 0.6) % 9 - 4) < 0.7 ? 0.25 : 0)), 0.5, 1);
      box(60, 6, 2, 18, R("BCD"), 0);
      line(56, 11, 56, 18.4, C.d, 3); line(56, 11, 59.4, 11, C.d, 2); line(56, 18.4, 59.4, 18.4, C.d, 2);
    });
    ell(34, 62, 30, 1.7, (nx, ny) => T(pole, 0.5 - ny * 0.3 + rough(0.2)));
  });
  function scene(f) {
    const t = (f + 14) % 48;
    const throwing = t >= 8;
    const roll = f * Math.PI / 12;
    const dx = Math.round(Math.sin(TAU * f / 48));
    stamp(goalL);
    const wheel = (cx, cy, rx, ry, tone, dim) => {
      layer(() => {
        area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
          const nx = (x - cx) / rx, ny = (y - cy) / ry, d = Math.sqrt(nx * nx + ny * ny);
          if (d >= 1) return 0;
          const lit = -(nx + ny) * 0.3 / (d || 1);
          if (d > 0.82) {
            const tread = Math.sin((Math.atan2(ny, nx) - roll) * 18) > 0.6 ? 0.16 : 0;
            return T(tire, 0.34 + lit + tread + (Math.abs(d - 0.91) < 0.03 ? 0.2 : 0) - dim);
          }
          if (d > 0.77) return C.K;
          if (d > 0.66) return T(tone, 0.56 + lit * 1.2 - dim);
          return 0;
        });
        for (let k = 0; k < 6; k++) {
          const a = roll + k * Math.PI / 3;
          line(cx, cy, cx + Math.cos(a) * rx * 0.7, cy + Math.sin(a) * ry * 0.7, k % 3 === 0 ? C.E : C.C, 2);
          const b = a + Math.PI / 6;
          line(cx, cy, cx + Math.cos(b) * rx * 0.68, cy + Math.sin(b) * ry * 0.68, C.B);
        }
        ell(cx, cy, 2.7, 2.7, hub);
        dot(cx, cy, C.m, 2);
      });
    };
    wheel(32 + dx, 46, 9, 13, rimB, 0.14);
    const flesh = k => (nx, ny, n) => T(skin, lt(nx, ny, n) * 0.62 + 0.28 + k);
    const knit = (r, k) => (nx, ny, n, a, side, x, y) => T(r, lt(nx, ny, n) * 0.82 + k + weave() + nz(x * 4 - y * 2, y * 8) * 0.14);
    layer(() => {
      seg(19 + dx, 43, 33 + dx, 44, 4, 3.6, knit(shorts, 0.04));
      seg(33 + dx, 44, 36 + dx, 56, 3.4, 2.4, knit(shorts, -0.08));
      ell(38 + dx, 57, 4.6, 2.7, (nx, ny, n) => T(shoe, lt(nx, ny, n) * 0.95 + rough(0.12)));
      line(34 + dx, 58.8, 42 + dx, 58.8, C.D, 2);
      line(37 + dx, 55.4, 40 + dx, 56, C.u);
    });
    const up = throwing && t < 40;
    layer(() => {
      seg(20 + dx, 41, 22 + dx, 30, 6, 7, knit(jersey, 0));
      box(19 + dx, 32.6, 7, 1.6, board, 0.3);
      box(22 + dx, 35.6, 2.4, 5.4, board, 0.3);
    });
    layer(() => tube(up ? [[25 + dx, 30], [33 + dx, 29], [37 + dx, 20]] : [[25 + dx, 30], [31 + dx, 34], [34 + dx, 28]], 2.4, 1.8, flesh(-0.2)));
    layer(() => {
      ell(20 + dx, 19, 8, 8, flesh(0));
      const locks = (nx, ny, n) => T(hair, lt(nx, ny, n) * 0.76 + nz(PX * 5 - PY, PY * 1.8 + PX * 0.6) * 0.38);
      ell(18.5 + dx, 15, 8.5, 5.5, locks);
      ell(14 + dx, 19, 3.5, 5, locks);
      box(12 + dx, 14.8, 16, 2.2, (x, y) => T(hub, (y < 15.8 ? 0.75 : 0.45) + weave()), 0.8);
    });
    ell(24 + dx, 19.2, 1.2, 1.8, C.K); dot(23.6 + dx, 18.3, C.W, 2);
    line(22.4 + dx, 17.6, 25.6 + dx, 17.4, C.f, 2);
    ell(24.6 + dx, 22.4, 1.4, 0.8, C.x);
    line(25 + dx, 24.2, 27 + dx, up ? 23.2 : 24.2, C.g, 2);
    ell(19 + dx, 20.5, 1.5, 1.9, flesh(-0.05));
    layer(() => {
      tube(up ? [[21 + dx, 31], [29 + dx, 31], [33 + dx, 21]] : [[20 + dx, 31], [24 + dx, 39], [32 + dx, 30]], 2.8, 2, flesh(0.02));
      ell(up ? 34 + dx : 33 + dx, up ? 19 : 29, 2.7, 2.7, flesh(0.02));
      seg(20 + dx, 31, 24 + dx, up ? 31 : 35, 3.4, 3, knit(jersey, 0.1));
    });
    wheel(20 + dx, 48, 13, 13, rimR, 0);
    layer(() => {
      seg(34 + dx, 55, 48 + dx, 55, 1.2, 1.2, steel);
      ell(46 + dx, 59, 2.9, 2.9, tire); ell(46 + dx, 59, 1.2, 1.2, steel);
    });
    let bx, by;
    if (!throwing) { bx = 36 + dx; by = 27; }
    else if (t < 32) { const p = bez([34, 14], [44, -6], [49.5, 18], (t - 8) / 24); bx = p[0]; by = p[1]; }
    else if (t < 40) { bx = 49.5; by = 18 + (t - 32) * 2.6; }
    else { const q = (t - 40) / 8; bx = 49.5 - q * (13.5 - dx); by = 39 - q * 12 + Math.sin(q * Math.PI) * 12; }
    const spin = throwing ? t * 0.4 : 0;
    layer(() => {
      ell(bx, by, 4.7, 4.7, (nx, ny, n) => T(ball, lt(nx, ny, n) * 0.92 + 0.02 + nz(PX * 6, PY * 6) * 0.22));
      const c = Math.cos(spin), s = Math.sin(spin);
      const rot = (u, v) => [bx + u * c - v * s, by + u * s + v * c];
      for (const pts of [[[-4.4, 0], [4.4, 0]], [[0, -4.4], [0, 4.4]], [[-3, -3.2], [-1.6, 0], [-3, 3.2]], [[3, -3.2], [1.6, 0], [3, 3.2]]]) {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = rot(pts[i][0], pts[i][1]), b = rot(pts[i + 1][0], pts[i + 1][1]);
          line(a[0], a[1], b[0], b[1], C.g);
        }
      }
    });
    layer(() => {
      seg(43, 22.4, 56.4, 22.4, 1, 1, hoop);
    });
    const sh = t >= 32 && t < 40 ? (f % 2) * 2 - 1 : 0;
    for (let k = 0; k <= 4; k++) {
      pline(44 + k * 3, 23.8, 46 + k * 2 + sh, 31, k % 2 ? C.D : C.E, 1);
      pline(44 + k * 3, 23.8, 48 + k * 1.6 - 1 + sh, 31, C.C, 1);
    }
    pline(45, 27, 55, 27, C.C, 1);
    pline(46 + sh, 31, 54 + sh, 31, C.D, 2);
    if (t >= 33 && t < 39) sparkle(50, 8, t % 2 ? 3 : 2, C.o, C.n);
    if (throwing && t < 20) { pline(36, 11, 39, 7, C.R, 3); pline(27, 9, 27, 6, C.R, 3); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    fb.fill(0);
    post.length = 0;
    xf();
    scene(f);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return wheelchair_basket_hi;
},
function(){
const gazpacho_hi = (() => {
  const S = 68;
  const size = 164, N = 48, Z = size / S, O = (S - 68) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  let g = fb, depth = 0, PX = 0, PY = 0;
  let bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const pool = [], post = [], cache = [];

  const PAL = { K: "251728", k: "3a2b47", l: "5a4a6c", W: "ffffff", x: "ff9a8a",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58",
    f: "4a2320", g: "733828", h: "9c5434", i: "c47a45", j: "e3a566",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    s: "c9a98f", t: "ecd2b8", u: "fff0de", v: "fffaf2",
    1: "14453d", 2: "1f6e4a", 3: "3a9a4c", 4: "72c24e", 5: "bde66a",
    6: "1d2f6b", 7: "2a55a8", 8: "3f86d6", 9: "6fbcf0", 0: "c2ecff",
    A: "2e3346", B: "545c76", C: "8893b6", D: "b9c4de", E: "e6eefc",
    Q: "a8401c", R: "e06a22", T: "ff9c32", U: "ffc46a",
    M: "a85f4a", N: "d98e68", O: "f4b78a", P: "ffd9b3",
    V: "3a2358", X: "623a8c", Y: "9560c0", Z: "c99ae8" };
  const C = {};
  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  for (const key in PAL) {
    const n = parseInt(PAL[key], 16);
    C[key] = pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    const q = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(((a & 255) + ((b & 255) - (a & 255)) * q + 0.5) | 0,
      (((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * q + 0.5) | 0,
      (((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * q + 0.5) | 0);
  }
  // 暗から明へ並べた色を28段に補間する
  function R(keys) {
    const src = keys.split("").map(q => C[q]);
    src.unshift(mix(src[0], C.K, 0.45));
    src.push(mix(src[src.length - 1], C.W, 0.4));
    const r = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const q = i / 27 * (src.length - 1), j = Math.min(src.length - 2, q | 0);
      r[i] = mix(src[j], src[j + 1], q - j);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 現在の画素位置で誤差拡散ふうに段階色を選ぶ
  function T(r, v) {
    const q = (v * 27 + BAYER[((PY & 3) << 2) | (PX & 3)] / 16) | 0;
    return r[q < 0 ? 0 : q > 27 ? 27 : q];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const NZ = new Float32Array(16384);
  (function () {
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      let v = 0;
      for (let o = 0, s = 16, w = 0.55; o < 3; o++, s >>= 1, w *= 0.6) {
        const m = 128 / s, xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi;
        const a = hash(xi + o * 57, yi), b = hash((xi + 1) % m + o * 57, yi);
        const c = hash(xi + o * 57, (yi + 1) % m), d = hash((xi + 1) % m + o * 57, (yi + 1) % m);
        v += w * ((a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy - 0.5);
      }
      NZ[y * 128 + x] = v;
    }
  })();
  // 画素単位のなめらかな乱れ（およそ -0.5〜0.5）
  function nz(x, y) { return NZ[(((y | 0) & 127) << 7) | ((x | 0) & 127)]; }
  function lt(nx, ny, n) {
    const v = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.74 + 0.23;
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  // 木目（u:木目の流れる向き v:直交方向、いずれも設計座標）
  function grain(u, v) {
    const w = nz(u * 5, v * 21);
    return (Math.sin(v * 4.6 + w * 7 + u * 0.12) > 0.82 ? -0.15 : 0) + w * 0.2;
  }
  function rough(k) { return nz(PX * 2.3, PY * 2.3) * k + (hash(PX, PY) > 0.93 ? -k * 0.5 : 0); }
  function weave() { return ((PX + PY) & 1 ? 0.035 : -0.035) + ((PY % 3) === 0 ? -0.05 : 0); }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は16bit版と同じ。範囲内の画素ごとに fn が色を返す（0は透明）
  function area(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor((a + O + 0.5) * Z)), xb = Math.min(size - 3, Math.ceil((e + O + 0.5) * Z));
    const ya = Math.max(2, Math.floor((b + O + 0.5) * Z)), yb = Math.min(size - 3, Math.ceil((f + O + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - O - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - 0.5 - OX - TX;
        PX = x; PY = y;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA);
        if (c) {
          g[y * size + x] = c;
          if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
        }
      }
    }
  }
  // 楕円。paint は段階色 / 単色 / fn(nx,ny,nz,x,y)
  function ell(cx, cy, rx, ry, paint) {
    const kind = typeof paint;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (kind === "number") return paint;
      const n = Math.sqrt(1 - d);
      return kind === "function" ? paint(nx, ny, n, x, y) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 太さが変わる折れ線の筒。fn(nx,ny,nz,along,side,x,y)
  function tube(pts, r0, r1, paint) {
    const m = pts.length - 1, len = [0], kind = typeof paint;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const q = pts[i];
      if (i) len.push(len[i - 1] + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]));
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const total = len[m] || 1, M = Math.max(r0, r1), sg = [];
    for (let i = 0; i < m; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1];
      sg.push({ x: p[0], y: p[1], dx, dy, inv: 1 / (dx * dx + dy * dy || 1), s: len[i], ds: len[i + 1] - len[i],
        a: Math.min(p[0], q[0]) - M, b: Math.min(p[1], q[1]) - M, e: Math.max(p[0], q[0]) + M, f: Math.max(p[1], q[1]) + M });
    }
    const dr = (r1 - r0) / total;
    area(a - M, b - M, e + M, f + M, (x, y) => {
      let best = 1, hit = null, bt = 0;
      for (let i = 0; i < m; i++) {
        const o = sg[i];
        if (x < o.a || x > o.e || y < o.b || y > o.f) continue;
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - o.x - o.dx * t, ey = y - o.y - o.dy * t, r = r0 + dr * (o.s + o.ds * t);
        const d = (ex * ex + ey * ey) / (r * r);
        if (d < best) { best = d; hit = o; bt = t; }
      }
      if (!hit) return 0;
      if (kind === "number") return paint;
      const along = hit.s + hit.ds * bt, rad = r0 + dr * along;
      const nx = (x - hit.x - hit.dx * bt) / rad, ny = (y - hit.y - hit.dy * bt) / rad;
      const d = Math.sqrt(best), side = hit.dx * ny - hit.dy * nx < 0 ? -d : d;
      const n = Math.sqrt(1 - best);
      return kind === "function" ? paint(nx, ny, n, along, side, x, y, rad) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, paint) { tube([[x0, y0], [x1, y1]], r0, r1, paint); }
  // 多角形。縁から bevel 以内は面取りの陰影。fn(x,y,light)
  function poly(p, paint, bevel) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const kind = typeof paint, bv = bevel === undefined ? 1.6 : bevel, w = e - a || 1, h = f - b || 1;
    let area2 = 0;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) area2 += p[j][0] * p[i][1] - p[i][0] * p[j][1];
    const turn = area2 > 0 ? 1 : -1;
    // 辺の値は先に求めておく（毎コマの計算を軽くする）
    const ed = [];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
      ed.push({ x: p[j][0], y: p[j][1], dx, dy, inv: 1 / L2, y1: p[i][1], ex: turn * dy / L, ey: -turn * dx / L });
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        if ((o.y1 > y) !== (o.y > y) && x < o.dx * (y - o.y) / o.dy + o.x) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return paint;
      let best = bv * bv, ex = 0, ey = 0;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = x - o.x - o.dx * t, qy = y - o.y - o.dy * t, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = o.ex; ey = o.ey; }
      }
      let v = 0.62 - (x - a) / w * 0.16 - (y - b) / h * 0.2 + 0.12;
      if (best < bv * bv) v += (-0.5 * ex - 0.75 * ey) * 0.34 * (1 - Math.sqrt(best) / bv * 0.5);
      return kind === "function" ? paint(x, y, v) : T(paint, v + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 16bit の rect と同じ範囲の角丸箱
  function box(x, y, w, h, paint, r, bevel) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const rr = Math.min(r || 0, w / 2, h / 2), pts = [];
    if (!rr) pts.push([x0, y0], [x1, y0], [x1, y1], [x0, y1]);
    else for (const [cx, cy, s] of [[x1 - rr, y0 + rr, 3], [x1 - rr, y1 - rr, 0], [x0 + rr, y1 - rr, 1], [x0 + rr, y0 + rr, 2]])
      for (let k = 0; k <= 3; k++) { const q = (s + k / 3) * Math.PI / 2; pts.push([cx + Math.cos(q) * rr, cy + Math.sin(q) * rr]); }
    poly(pts, paint, bevel);
  }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= m; i++) dot(x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m, c, k);
  }
  function dot(x, y, c, k) {
    const s = k || 1, dx = x - OX, dy = y - OY;
    const X = Math.round((OX + TX + dx * CA - dy * SA + O + 0.5) * Z - s / 2);
    const Y = Math.round((OY + TY + dx * SA + dy * CA + O + 0.5) * Z - s / 2);
    for (let j = Y; j < Y + s; j++) for (let i = X; i < X + s; i++) {
      if (i < 2 || j < 2 || i > size - 3 || j > size - 3) continue;
      g[j * size + i] = c;
      if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
    }
  }
  function ink(c) { return pack((14 + (c & 255) * 0.24) | 0, (8 + ((c >> 8) & 255) * 0.19) | 0, (24 + ((c >> 16) & 255) * 0.24) | 0); }
  // 別の層に描く
  function draw(fn) {
    const top = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    const prev = g, a = bx0, b = by0, c = bx1, d = by1;
    g = top; depth++; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    depth--; g = prev;
    const res = { d: top, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    bx0 = a; by0 = b; bx1 = c; by1 = d;
    return res;
  }
  // 層を重ねる。下の絵との境目には縁取り
  function merge(L, sx, sy, edge) {
    const top = L.d;
    for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
      const Y = y + sy;
      if (Y < 2 || Y > size - 3) continue;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const X = x + sx;
        if (X < 2 || X > size - 3) continue;
        const i = y * size + x, j = Y * size + X, c = top[i];
        if (c) g[j] = c;
        else if (edge !== 0 && g[j] && (top[i - 1] || top[i + 1] || top[i - size] || top[i + size])) g[j] = edge || ink(g[j]);
        else continue;
        if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
      }
    }
  }
  function wipe(L) { for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1); }
  function layer(fn, edge) {
    const L = draw(fn);
    if (L.x1 < 0) return;
    merge(L, 0, 0, edge);
    wipe(L);
  }
  // 動かない部品は一度だけ描いて保存する
  function bake(fn) {
    const L = draw(fn), keep = { d: new Uint32Array(size * size), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
    for (let y = L.y0; y <= L.y1; y++) keep.d.set(L.d.subarray(y * size + L.x0, y * size + L.x1 + 1), y * size + L.x0);
    if (L.x1 >= 0) wipe(L);
    return keep;
  }
  function stamp(L, dx, dy, edge) { merge(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }

  // ここから下は縁取りの後に重ねる効果
  function px(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function X(x) { return Math.round((x + O + 0.5) * Z); }
  function glint(x, y, c, k) {
    const s = k || 2, a = X(x) - (s >> 1), b = X(y) - (s >> 1);
    post.push(() => { for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) px(a + i, b + j, c); });
  }
  function pline(x0, y0, x1, y1, c, k) {
    const s = k || 2, ax = X(x0), ay = X(y0), dx = X(x1) - ax, dy = X(y1) - ay;
    const m = Math.max(1, Math.abs(dx), Math.abs(dy));
    post.push(() => {
      for (let i = 0; i <= m; i++) {
        const x = Math.round(ax + dx * i / m), y = Math.round(ay + dy * i / m);
        for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) px(x + u - (s >> 1), y + v - (s >> 1), c);
      }
    });
  }
  // 煙や泡などの丸いかたまり
  function puff(cx, cy, r, ramp, hollow) {
    const a = (cx + O + 0.5) * Z, b = (cy + O + 0.5) * Z, q = r * Z;
    post.push(() => {
      for (let y = Math.floor(b - q); y <= b + q; y++) for (let x = Math.floor(a - q); x <= a + q; x++) {
        const nx = (x + 0.5 - a) / q, ny = (y + 0.5 - b) / q, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        PX = x; PY = y;
        if (hollow) {
          if (d > 0.62) px(x, y, T(ramp, 0.55 - nx * 0.25 - ny * 0.3));
          else if (nx < -0.15 && ny < -0.15 && d > 0.2 && d < 0.45) px(x, y, C.W);
        } else px(x, y, T(ramp, 0.66 - nx * 0.22 - ny * 0.34 + nz(x * 5, y * 5) * 0.25));
      }
    });
  }
  function sparkle(x, y, r, c, c2) {
    const a = X(x), b = X(y), m = Math.round(r * Z);
    post.push(() => {
      for (let k = 1; k <= m; k++) {
        const col = k > m * 0.6 ? (c2 || c) : c;
        px(a - k, b, col); px(a + k, b, col); px(a, b - k, col); px(a, b + k, col);
        if (k <= m * 0.35) { px(a - k, b - k, c); px(a + k, b - k, c); px(a - k, b + k, c); px(a + k, b + k, c); }
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(a + i, b + j, C.W);
    });
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const r = [];
    for (let i = 0; i <= k; i++) r.push(bez(a, b, c, i / k));
    return r;
  }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        out[i] = n ? ink(n) : 0;
      }
    }
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  const napkin = R("CDEv"), glass = R("890"), rim = R("90EW"), soup = R("cQRT"), top = R("cQRT"), cuc = R("2345"), pep = R("abde"), ice = R("90EW"), basil = R("12345");
  const bowlL = bake(() => {
    ell(34, 56, 27, 7, (nx, ny, n, x, y) => {
      const d = Math.hypot(nx, ny);
      return T(napkin, 0.6 - ny * 0.28 - nx * 0.1 + weave() * 2 - (Math.abs(d - 0.8) < 0.05 ? 0.3 : 0));
    });
    layer(() => {
      area(7, 27, 61, 57, (x, y) => {
        const u = (x - 34) / 27, v = (y - 29) / 27, d = u * u + v * v;
        if (d >= 1) return 0;
        return T(glass, 0.62 - u * 0.2 + (d > 0.84 ? -0.2 : 0) + (d > 0.93 ? 0.34 : 0));
      });
    });
    area(10, 29, 58, 52, (x, y) => {
      const u = (x - 34) / 23.5, v = (y - 29) / 23, d = u * u + v * v;
      if (d >= 1) return 0;
      return T(soup, lt(u * 0.8, v * 0.6, Math.sqrt(1 - d * 0.8)) * 0.9 + 0.04 + nz(x * 4, y * 4) * 0.18 + (hash(PX, PY) > 0.965 ? -0.18 : 0));
    });
    layer(() => ell(34, 28, 28, 12.5, (nx, ny) => T(rim, 0.6 - nx * 0.22 + ny * 0.24)), C[8]);
    ell(34, 28.5, 24.5, 10, (nx, ny) => T(top, 0.1 - ny * 0.12));
  });
  function scene(f) {
    const t = f / 48;
    stamp(bowlL);
    ell(34, 29.5, 23.2, 8.6, (nx, ny, n, x, y) => {
      const d = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
      let v = 0.62 - ny * 0.14 - nx * 0.06 + Math.sin(a * 3 + d * 10 - TAU * t * 2) * 0.07 + nz(x * 5, y * 12) * 0.22;
      if (d > 0.9) v -= 0.16;
      return T(top, v);
    });
    for (let k = 0; k < 90; k++) {
      const r = 0.18 + k / 90 * 0.72;
      const a = k * 0.132 + TAU * t;
      const x = 34 + Math.cos(a) * r * 22, y = 29.5 + Math.sin(a) * r * 8;
      dot(x, y, k % 9 < 2 ? C.p : C.o, k % 3 ? 2 : 1);
      if (k > 40 && k % 2) dot(x + 1, y + 0.3, C.T, 2);
    }
    const items = [];
    for (let k = 0; k < 3; k++) items.push({ a: TAU * (t + k / 3), r: 0.55, type: 0 });
    for (let k = 0; k < 6; k++) items.push({ a: TAU * (t + k / 6 + 0.09), r: k % 2 ? 0.8 : 0.3, type: 1 + k % 2 });
    items.sort((a, b) => Math.sin(a.a) - Math.sin(b.a));
    for (const it of items) {
      const x = Math.round((34 + Math.cos(it.a) * it.r * 22) * Z) / Z, y = Math.round((29 + Math.sin(it.a) * it.r * 8) * Z) / Z;
      layer(() => {
        if (it.type === 0) {
          poly([[x - 5, y - 2], [x, y - 5], [x + 5, y - 2], [x, y + 1]], (lx, ly) => T(ice, 0.9 - (ly - y + 5) * 0.035 + ((lx + ly - x - y) % 4 > 2.8 ? 0.1 : 0)), 0.5);
          poly([[x - 5, y - 2], [x, y + 1], [x, y + 4], [x - 5, y + 1]], (lx, ly) => T(ice, 0.58 - (ly - y) * 0.03 + nz(PX * 4, PY * 4) * 0.2), 0.7);
          poly([[x + 5, y - 2], [x, y + 1], [x, y + 4], [x + 5, y + 1]], (lx, ly) => T(ice, 0.3 - (ly - y) * 0.02 + nz(PX * 4, PY * 4) * 0.2), 0.7);
          line(x - 4.4, y - 2.2, x - 1, y - 4.2, C.W, 2);
          dot(x + 2, y - 1.6, C.W, 2);
        } else if (it.type === 1) {
          box(x - 2, y - 2, 5, 4, (lx, ly, v) => T(cuc, v * 0.7 + 0.3 + nz(PX * 5, PY * 5) * 0.2), 1.2);
          box(x - 2, y + 0.9, 5, 1.2, basil, 0.4);
          box(x - 2, y - 2, 1.2, 3.2, cuc, 0.3);
          dot(x - 0.2, y - 1, C.v, 2); dot(x + 1.2, y - 0.2, C.u, 2);
        } else {
          box(x - 2, y - 2, 4, 4, (lx, ly, v) => T(pep, v * 0.8 + 0.08), 1, 1.2);
          line(x - 1.6, y - 1.8, x + 0.8, y - 1.8, C.x, 2);
        }
      }, it.type ? C.b : C[8]);
    }
    for (const [x, y, rx, ry, r] of [[34, 27, 4.1, 2.7, basil], [38.2, 25, 2.8, 2.1, basil]]) {
      layer(() => ell(x, y, rx, ry, (nx, ny, n) => T(r, lt(nx, ny, n) * 0.85 + (Math.abs(ny + nx * 0.4) < 0.14 ? 0.22 : 0) + nz(PX * 4, PY * 4) * 0.1)), C[1]);
    }
    pline(10, 36, 13, 43, C.W, 3); pline(12.2, 37, 14.6, 43, C.W, 1); pline(14, 46, 17, 49, C.W, 3);
    pline(56, 36, 54, 41, C.E, 2);
    if (f % 24 < 8) sparkle(14, 23, f % 24 < 4 ? 2.2 : 1.2, C.E, C.D);
    for (let k = 0; k < 3; k++) {
      const p = (t * 2 + k / 3) % 1;
      const x = [17, 32, 50][k], y = 14 - p * 8;
      pline(x, y, x, y + 2.6, C[0], 1); pline(x - 1.3, y + 1.3, x + 1.3, y + 1.3, C[0], 1);
      glint(x, y + 1.3, C.W, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    fb.fill(0);
    post.length = 0;
    xf();
    scene(f);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return gazpacho_hi;
},
function(){
const laser_engraver_hi = (() => {
  const S = 68;
  const size = 164, N = 48, Z = size / S, O = (S - 68) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  let g = fb, depth = 0, PX = 0, PY = 0;
  let bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const pool = [], post = [], cache = [];

  const PAL = { K: "251728", k: "3a2b47", l: "5a4a6c", W: "ffffff", x: "ff9a8a",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58",
    f: "4a2320", g: "733828", h: "9c5434", i: "c47a45", j: "e3a566",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    s: "c9a98f", t: "ecd2b8", u: "fff0de", v: "fffaf2",
    1: "14453d", 2: "1f6e4a", 3: "3a9a4c", 4: "72c24e", 5: "bde66a",
    6: "1d2f6b", 7: "2a55a8", 8: "3f86d6", 9: "6fbcf0", 0: "c2ecff",
    A: "2e3346", B: "545c76", C: "8893b6", D: "b9c4de", E: "e6eefc",
    Q: "a8401c", R: "e06a22", T: "ff9c32", U: "ffc46a",
    M: "a85f4a", N: "d98e68", O: "f4b78a", P: "ffd9b3",
    V: "3a2358", X: "623a8c", Y: "9560c0", Z: "c99ae8" };
  const C = {};
  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  for (const key in PAL) {
    const n = parseInt(PAL[key], 16);
    C[key] = pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    const q = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(((a & 255) + ((b & 255) - (a & 255)) * q + 0.5) | 0,
      (((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * q + 0.5) | 0,
      (((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * q + 0.5) | 0);
  }
  // 暗から明へ並べた色を28段に補間する
  function R(keys) {
    const src = keys.split("").map(q => C[q]);
    src.unshift(mix(src[0], C.K, 0.45));
    src.push(mix(src[src.length - 1], C.W, 0.4));
    const r = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const q = i / 27 * (src.length - 1), j = Math.min(src.length - 2, q | 0);
      r[i] = mix(src[j], src[j + 1], q - j);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 現在の画素位置で誤差拡散ふうに段階色を選ぶ
  function T(r, v) {
    const q = (v * 27 + BAYER[((PY & 3) << 2) | (PX & 3)] / 16) | 0;
    return r[q < 0 ? 0 : q > 27 ? 27 : q];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const NZ = new Float32Array(16384);
  (function () {
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      let v = 0;
      for (let o = 0, s = 16, w = 0.55; o < 3; o++, s >>= 1, w *= 0.6) {
        const m = 128 / s, xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi;
        const a = hash(xi + o * 57, yi), b = hash((xi + 1) % m + o * 57, yi);
        const c = hash(xi + o * 57, (yi + 1) % m), d = hash((xi + 1) % m + o * 57, (yi + 1) % m);
        v += w * ((a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy - 0.5);
      }
      NZ[y * 128 + x] = v;
    }
  })();
  // 画素単位のなめらかな乱れ（およそ -0.5〜0.5）
  function nz(x, y) { return NZ[(((y | 0) & 127) << 7) | ((x | 0) & 127)]; }
  function lt(nx, ny, n) {
    const v = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.74 + 0.23;
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  // 木目（u:木目の流れる向き v:直交方向、いずれも設計座標）
  function grain(u, v) {
    const w = nz(u * 5, v * 21);
    return (Math.sin(v * 4.6 + w * 7 + u * 0.12) > 0.82 ? -0.15 : 0) + w * 0.2;
  }
  function rough(k) { return nz(PX * 2.3, PY * 2.3) * k + (hash(PX, PY) > 0.93 ? -k * 0.5 : 0); }
  function weave() { return ((PX + PY) & 1 ? 0.035 : -0.035) + ((PY % 3) === 0 ? -0.05 : 0); }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は16bit版と同じ。範囲内の画素ごとに fn が色を返す（0は透明）
  function area(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor((a + O + 0.5) * Z)), xb = Math.min(size - 3, Math.ceil((e + O + 0.5) * Z));
    const ya = Math.max(2, Math.floor((b + O + 0.5) * Z)), yb = Math.min(size - 3, Math.ceil((f + O + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - O - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - 0.5 - OX - TX;
        PX = x; PY = y;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA);
        if (c) {
          g[y * size + x] = c;
          if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
        }
      }
    }
  }
  // 楕円。paint は段階色 / 単色 / fn(nx,ny,nz,x,y)
  function ell(cx, cy, rx, ry, paint) {
    const kind = typeof paint;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (kind === "number") return paint;
      const n = Math.sqrt(1 - d);
      return kind === "function" ? paint(nx, ny, n, x, y) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 太さが変わる折れ線の筒。fn(nx,ny,nz,along,side,x,y)
  function tube(pts, r0, r1, paint) {
    const m = pts.length - 1, len = [0], kind = typeof paint;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const q = pts[i];
      if (i) len.push(len[i - 1] + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]));
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const total = len[m] || 1, M = Math.max(r0, r1), sg = [];
    for (let i = 0; i < m; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1];
      sg.push({ x: p[0], y: p[1], dx, dy, inv: 1 / (dx * dx + dy * dy || 1), s: len[i], ds: len[i + 1] - len[i],
        a: Math.min(p[0], q[0]) - M, b: Math.min(p[1], q[1]) - M, e: Math.max(p[0], q[0]) + M, f: Math.max(p[1], q[1]) + M });
    }
    const dr = (r1 - r0) / total;
    area(a - M, b - M, e + M, f + M, (x, y) => {
      let best = 1, hit = null, bt = 0;
      for (let i = 0; i < m; i++) {
        const o = sg[i];
        if (x < o.a || x > o.e || y < o.b || y > o.f) continue;
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - o.x - o.dx * t, ey = y - o.y - o.dy * t, r = r0 + dr * (o.s + o.ds * t);
        const d = (ex * ex + ey * ey) / (r * r);
        if (d < best) { best = d; hit = o; bt = t; }
      }
      if (!hit) return 0;
      if (kind === "number") return paint;
      const along = hit.s + hit.ds * bt, rad = r0 + dr * along;
      const nx = (x - hit.x - hit.dx * bt) / rad, ny = (y - hit.y - hit.dy * bt) / rad;
      const d = Math.sqrt(best), side = hit.dx * ny - hit.dy * nx < 0 ? -d : d;
      const n = Math.sqrt(1 - best);
      return kind === "function" ? paint(nx, ny, n, along, side, x, y, rad) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, paint) { tube([[x0, y0], [x1, y1]], r0, r1, paint); }
  // 多角形。縁から bevel 以内は面取りの陰影。fn(x,y,light)
  function poly(p, paint, bevel) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const kind = typeof paint, bv = bevel === undefined ? 1.6 : bevel, w = e - a || 1, h = f - b || 1;
    let area2 = 0;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) area2 += p[j][0] * p[i][1] - p[i][0] * p[j][1];
    const turn = area2 > 0 ? 1 : -1;
    // 辺の値は先に求めておく（毎コマの計算を軽くする）
    const ed = [];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
      ed.push({ x: p[j][0], y: p[j][1], dx, dy, inv: 1 / L2, y1: p[i][1], ex: turn * dy / L, ey: -turn * dx / L });
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        if ((o.y1 > y) !== (o.y > y) && x < o.dx * (y - o.y) / o.dy + o.x) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return paint;
      let best = bv * bv, ex = 0, ey = 0;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = x - o.x - o.dx * t, qy = y - o.y - o.dy * t, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = o.ex; ey = o.ey; }
      }
      let v = 0.62 - (x - a) / w * 0.16 - (y - b) / h * 0.2 + 0.12;
      if (best < bv * bv) v += (-0.5 * ex - 0.75 * ey) * 0.34 * (1 - Math.sqrt(best) / bv * 0.5);
      return kind === "function" ? paint(x, y, v) : T(paint, v + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 16bit の rect と同じ範囲の角丸箱
  function box(x, y, w, h, paint, r, bevel) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const rr = Math.min(r || 0, w / 2, h / 2), pts = [];
    if (!rr) pts.push([x0, y0], [x1, y0], [x1, y1], [x0, y1]);
    else for (const [cx, cy, s] of [[x1 - rr, y0 + rr, 3], [x1 - rr, y1 - rr, 0], [x0 + rr, y1 - rr, 1], [x0 + rr, y0 + rr, 2]])
      for (let k = 0; k <= 3; k++) { const q = (s + k / 3) * Math.PI / 2; pts.push([cx + Math.cos(q) * rr, cy + Math.sin(q) * rr]); }
    poly(pts, paint, bevel);
  }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= m; i++) dot(x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m, c, k);
  }
  function dot(x, y, c, k) {
    const s = k || 1, dx = x - OX, dy = y - OY;
    const X = Math.round((OX + TX + dx * CA - dy * SA + O + 0.5) * Z - s / 2);
    const Y = Math.round((OY + TY + dx * SA + dy * CA + O + 0.5) * Z - s / 2);
    for (let j = Y; j < Y + s; j++) for (let i = X; i < X + s; i++) {
      if (i < 2 || j < 2 || i > size - 3 || j > size - 3) continue;
      g[j * size + i] = c;
      if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
    }
  }
  function ink(c) { return pack((14 + (c & 255) * 0.24) | 0, (8 + ((c >> 8) & 255) * 0.19) | 0, (24 + ((c >> 16) & 255) * 0.24) | 0); }
  // 別の層に描く
  function draw(fn) {
    const top = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    const prev = g, a = bx0, b = by0, c = bx1, d = by1;
    g = top; depth++; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    depth--; g = prev;
    const res = { d: top, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    bx0 = a; by0 = b; bx1 = c; by1 = d;
    return res;
  }
  // 層を重ねる。下の絵との境目には縁取り
  function merge(L, sx, sy, edge) {
    const top = L.d;
    for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
      const Y = y + sy;
      if (Y < 2 || Y > size - 3) continue;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const X = x + sx;
        if (X < 2 || X > size - 3) continue;
        const i = y * size + x, j = Y * size + X, c = top[i];
        if (c) g[j] = c;
        else if (edge !== 0 && g[j] && (top[i - 1] || top[i + 1] || top[i - size] || top[i + size])) g[j] = edge || ink(g[j]);
        else continue;
        if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
      }
    }
  }
  function wipe(L) { for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1); }
  function layer(fn, edge) {
    const L = draw(fn);
    if (L.x1 < 0) return;
    merge(L, 0, 0, edge);
    wipe(L);
  }
  // 動かない部品は一度だけ描いて保存する
  function bake(fn) {
    const L = draw(fn), keep = { d: new Uint32Array(size * size), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
    for (let y = L.y0; y <= L.y1; y++) keep.d.set(L.d.subarray(y * size + L.x0, y * size + L.x1 + 1), y * size + L.x0);
    if (L.x1 >= 0) wipe(L);
    return keep;
  }
  function stamp(L, dx, dy, edge) { merge(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }

  // ここから下は縁取りの後に重ねる効果
  function px(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function X(x) { return Math.round((x + O + 0.5) * Z); }
  function glint(x, y, c, k) {
    const s = k || 2, a = X(x) - (s >> 1), b = X(y) - (s >> 1);
    post.push(() => { for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) px(a + i, b + j, c); });
  }
  function pline(x0, y0, x1, y1, c, k) {
    const s = k || 2, ax = X(x0), ay = X(y0), dx = X(x1) - ax, dy = X(y1) - ay;
    const m = Math.max(1, Math.abs(dx), Math.abs(dy));
    post.push(() => {
      for (let i = 0; i <= m; i++) {
        const x = Math.round(ax + dx * i / m), y = Math.round(ay + dy * i / m);
        for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) px(x + u - (s >> 1), y + v - (s >> 1), c);
      }
    });
  }
  // 煙や泡などの丸いかたまり
  function puff(cx, cy, r, ramp, hollow) {
    const a = (cx + O + 0.5) * Z, b = (cy + O + 0.5) * Z, q = r * Z;
    post.push(() => {
      for (let y = Math.floor(b - q); y <= b + q; y++) for (let x = Math.floor(a - q); x <= a + q; x++) {
        const nx = (x + 0.5 - a) / q, ny = (y + 0.5 - b) / q, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        PX = x; PY = y;
        if (hollow) {
          if (d > 0.62) px(x, y, T(ramp, 0.55 - nx * 0.25 - ny * 0.3));
          else if (nx < -0.15 && ny < -0.15 && d > 0.2 && d < 0.45) px(x, y, C.W);
        } else px(x, y, T(ramp, 0.66 - nx * 0.22 - ny * 0.34 + nz(x * 5, y * 5) * 0.25));
      }
    });
  }
  function sparkle(x, y, r, c, c2) {
    const a = X(x), b = X(y), m = Math.round(r * Z);
    post.push(() => {
      for (let k = 1; k <= m; k++) {
        const col = k > m * 0.6 ? (c2 || c) : c;
        px(a - k, b, col); px(a + k, b, col); px(a, b - k, col); px(a, b + k, col);
        if (k <= m * 0.35) { px(a - k, b - k, c); px(a + k, b - k, c); px(a - k, b + k, c); px(a + k, b + k, c); }
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(a + i, b + j, C.W);
    });
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const r = [];
    for (let i = 0; i <= k; i++) r.push(bez(a, b, c, i / k));
    return r;
  }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        out[i] = n ? ink(n) : 0;
      }
    }
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  const cabinet = R("BCDE"), foot = R("KAB"), cover = R("QRTU"), inside = R("Kfg"), wood = R("hij"), rail = R("BCDE"), head = R("ABCD"), btn = R("bcde"), lamp = R("2345"), smoke = R("CDE"), steam = R("DEW");
  const star = [];
  for (let k = 0; k <= 10; k++) {
    const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.45 : 1;
    star.push([34 + Math.cos(a) * r * 11, 39.8 + Math.sin(a) * r * 5.4]);
  }
  const caseL = bake(() => {
    for (const x of [10, 53]) box(x, 58, 5, 4, foot, 0.8);
    layer(() => {
      box(7, 47, 54, 12, (x, y, v) => T(cabinet, v * 0.55 + 0.18 + grain(x * 0.3, y * 3) * 0.25 + (y < 49 ? 0.24 : y > 56.6 ? -0.18 : 0)), 1.4, 1.4);
      box(57, 49, 4, 10, R("ABC"), 0.6);
      for (let x = 36; x < 41; x += 1.4) line(x, 51, x, 55, C.B);
    });
    box(12, 51, 20, 4, foot, 0.6, 0.6);
    ell(45, 53, 3.2, 3.2, (nx, ny, n) => T(btn, lt(nx, ny, n) * 0.9 + (nx * nx + ny * ny > 0.7 ? -0.25 : 0)));
    ell(53, 53, 3, 3, foot);
    layer(() => {
      poly([[9, 47], [9, 18], [15, 11], [53, 11], [59, 18], [59, 47]], (x, y, v) => T(cover, v * 0.6 + 0.1 + nz(x * 3, y * 3) * 0.08 + (Math.abs(x + y * 0.7 - 74) < 1.6 ? 0.16 : 0)), 2.2);
      poly([[15, 11], [53, 11], [59, 18], [9, 18]], (x, y, v) => T(cover, 0.82 - (y - 11) * 0.025 + nz(x * 4, y * 4) * 0.08), 1.4);
      line(16, 12, 51, 12, C.P, 2);
      line(10, 18, 58, 18, C.Q);
      for (const [x, y] of [[11, 20], [57, 20], [11, 45], [57, 45]]) { ell(x, y, 0.9, 0.9, C.Q); dot(x - 0.3, y - 0.3, C.U); }
    });
    layer(() => box(13, 20, 42, 26, (x, y) => T(inside, 0.34 + (y - 20) * 0.012 + nz(x * 3, y * 3) * 0.14 - (y < 23 ? 0.2 : 0)), 1.4, 0.8), C.Q);
  });
  const plankL = bake(() => {
    layer(() => {
      poly([[20, 34], [48, 34], [52, 45], [16, 45]], (x, y, v) => T(wood, v * 0.4 + 0.45 + grain(x, y * 1.6) * 0.9), 0.8);
      poly([[16, 45], [52, 45], [52, 46.4], [16, 46.4]], C.g);
    }, C.f);
  });
  function scene(f) {
    const t = f / 48;
    const prog = Math.min(1, ((f + 14) % 48) / 40);
    const hx = 34 + Math.round(Math.sin(TAU * f / 16) * 13 * Z) / Z;
    stamp(caseL);
    box(13, 52, Math.max(1, 18 * prog), 2, (x, y) => T(lamp, (y < 52.4 ? 0.82 : 0.56) - (((x - 13) % 3) < 0.5 ? 0.3 : 0)), 0);
    ell(53, 53, 2, 2, f % 8 < 4 ? lamp : R("112"));
    if (f % 8 < 4) dot(52.3, 52.3, C.W, 2);
    stamp(plankL);
    const n = prog * 10;
    for (let k = 0; k < Math.min(10, Math.ceil(n)); k++) {
      const q = Math.min(1, n - k);
      const a = star[k], b = star[k + 1];
      const x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q;
      line(a[0], a[1] + 0.5, x, y + 0.5, C.U);
      line(a[0], a[1], x, y, C.f, 2);
    }
    if (prog >= 1) {
      poly(star.slice(0, 10), (x, y) => T(R("fgh"), 0.55 + nz(x * 9, y * 9) * 0.6), 0);
      for (let k = 0; k < 10; k++) line(star[k][0], star[k][1], star[k + 1][0], star[k + 1][1], C.f, 2);
    }
    layer(() => {
      box(13, 23, 42, 3, (x, y) => T(rail, y < 23.4 ? 0.86 : y < 24.6 ? 0.6 : 0.3), 0);
      for (let x = 16; x < 54; x += 4) dot(x, 24.2, C.A, 2);
    });
    layer(() => {
      box(hx - 5, 21, 11, 9, (x, y, v) => T(head, v * 0.75 + grain(y, x * 2) * 0.2 + (y < 23 ? 0.2 : 0)), 1.6, 1.4);
      box(hx - 2, 30, 5, 2, foot, 0.6);
      for (let k = 0; k < 3; k++) line(hx + 0.6, 24.6 + k * 1.5, hx + 3.6, 24.6 + k * 1.5, C.A);
    });
    ell(hx - 2.4, 25.6, 1.3, 1.3, f % 4 < 2 ? C.e : C.d);
    dot(hx - 3, 25, C.W, 2);
    pline(hx, 32, hx, 39.6, C.d, 3);
    pline(hx, 32, hx, 39.6, C.x, 1);
    pline(hx - 1, 33, hx - 1, 38, C.b, 1);
    const s = f % 3;
    sparkle(hx, 40, s === 0 ? 2.4 : 1.4, C.p, C.o);
    glint(hx - 3 - s, 39 - s, C.o);
    glint(hx + 3 + s, 38 + s, C.p);
    glint(hx - 2 - s * 1.4, 41 + s * 0.4, C.T);
    pline(48, 27, 52, 22, C.U, 2);
    pline(50, 31, 53, 27, C.U, 1);
    pline(15, 33, 17, 29, C.g, 1);
    for (let k = 0; k < 4; k++) {
      const p = (t * 4 + k / 4) % 1;
      const x = 34 + Math.sin(TAU * t * 3 - p * 2) * 9 + p * 4, y = 35 - p * 9;
      puff(x, y, 0.8 + p * 1.3, smoke);
      puff(x + 0.9, y - 0.6, 0.5 + p * 0.7, smoke);
    }
    for (let k = 0; k < 2; k++) {
      const p = (t * 2 + k / 2) % 1;
      const x = 47 + p * 6 + Math.sin(p * 6), y = 9 - p * 4, r = 1.4 + p * 1.4;
      puff(x, y, r, steam);
      puff(x - r * 0.8, y + r * 0.4, r * 0.6, steam);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    fb.fill(0);
    post.length = 0;
    xf();
    scene(f);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return laser_engraver_hi;
},
function(){
const sunflower_field_hi = (() => {
  const S = 70;
  const size = 164, N = 48, Z = size / S, O = (S - 68) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  let g = fb, depth = 0, PX = 0, PY = 0;
  let bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const pool = [], post = [], cache = [];

  const PAL = { K: "251728", k: "3a2b47", l: "5a4a6c", W: "ffffff", x: "ff9a8a",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58",
    f: "4a2320", g: "733828", h: "9c5434", i: "c47a45", j: "e3a566",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    s: "c9a98f", t: "ecd2b8", u: "fff0de", v: "fffaf2",
    1: "14453d", 2: "1f6e4a", 3: "3a9a4c", 4: "72c24e", 5: "bde66a",
    6: "1d2f6b", 7: "2a55a8", 8: "3f86d6", 9: "6fbcf0", 0: "c2ecff",
    A: "2e3346", B: "545c76", C: "8893b6", D: "b9c4de", E: "e6eefc",
    Q: "a8401c", R: "e06a22", T: "ff9c32", U: "ffc46a",
    M: "a85f4a", N: "d98e68", O: "f4b78a", P: "ffd9b3",
    V: "3a2358", X: "623a8c", Y: "9560c0", Z: "c99ae8" };
  const C = {};
  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  for (const key in PAL) {
    const n = parseInt(PAL[key], 16);
    C[key] = pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    const q = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(((a & 255) + ((b & 255) - (a & 255)) * q + 0.5) | 0,
      (((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * q + 0.5) | 0,
      (((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * q + 0.5) | 0);
  }
  // 暗から明へ並べた色を28段に補間する
  function R(keys) {
    const src = keys.split("").map(q => C[q]);
    src.unshift(mix(src[0], C.K, 0.45));
    src.push(mix(src[src.length - 1], C.W, 0.4));
    const r = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const q = i / 27 * (src.length - 1), j = Math.min(src.length - 2, q | 0);
      r[i] = mix(src[j], src[j + 1], q - j);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 現在の画素位置で誤差拡散ふうに段階色を選ぶ
  function T(r, v) {
    const q = (v * 27 + BAYER[((PY & 3) << 2) | (PX & 3)] / 16) | 0;
    return r[q < 0 ? 0 : q > 27 ? 27 : q];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const NZ = new Float32Array(16384);
  (function () {
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      let v = 0;
      for (let o = 0, s = 16, w = 0.55; o < 3; o++, s >>= 1, w *= 0.6) {
        const m = 128 / s, xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi;
        const a = hash(xi + o * 57, yi), b = hash((xi + 1) % m + o * 57, yi);
        const c = hash(xi + o * 57, (yi + 1) % m), d = hash((xi + 1) % m + o * 57, (yi + 1) % m);
        v += w * ((a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy - 0.5);
      }
      NZ[y * 128 + x] = v;
    }
  })();
  // 画素単位のなめらかな乱れ（およそ -0.5〜0.5）
  function nz(x, y) { return NZ[(((y | 0) & 127) << 7) | ((x | 0) & 127)]; }
  function lt(nx, ny, n) {
    const v = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.74 + 0.23;
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  // 木目（u:木目の流れる向き v:直交方向、いずれも設計座標）
  function grain(u, v) {
    const w = nz(u * 5, v * 21);
    return (Math.sin(v * 4.6 + w * 7 + u * 0.12) > 0.82 ? -0.15 : 0) + w * 0.2;
  }
  function rough(k) { return nz(PX * 2.3, PY * 2.3) * k + (hash(PX, PY) > 0.93 ? -k * 0.5 : 0); }
  function weave() { return ((PX + PY) & 1 ? 0.035 : -0.035) + ((PY % 3) === 0 ? -0.05 : 0); }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は16bit版と同じ。範囲内の画素ごとに fn が色を返す（0は透明）
  function area(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor((a + O + 0.5) * Z)), xb = Math.min(size - 3, Math.ceil((e + O + 0.5) * Z));
    const ya = Math.max(2, Math.floor((b + O + 0.5) * Z)), yb = Math.min(size - 3, Math.ceil((f + O + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - O - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - 0.5 - OX - TX;
        PX = x; PY = y;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA);
        if (c) {
          g[y * size + x] = c;
          if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
        }
      }
    }
  }
  // 楕円。paint は段階色 / 単色 / fn(nx,ny,nz,x,y)
  function ell(cx, cy, rx, ry, paint) {
    const kind = typeof paint;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (kind === "number") return paint;
      const n = Math.sqrt(1 - d);
      return kind === "function" ? paint(nx, ny, n, x, y) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 太さが変わる折れ線の筒。fn(nx,ny,nz,along,side,x,y)
  function tube(pts, r0, r1, paint) {
    const m = pts.length - 1, len = [0], kind = typeof paint;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const q = pts[i];
      if (i) len.push(len[i - 1] + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]));
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const total = len[m] || 1, M = Math.max(r0, r1), sg = [];
    for (let i = 0; i < m; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1];
      sg.push({ x: p[0], y: p[1], dx, dy, inv: 1 / (dx * dx + dy * dy || 1), s: len[i], ds: len[i + 1] - len[i],
        a: Math.min(p[0], q[0]) - M, b: Math.min(p[1], q[1]) - M, e: Math.max(p[0], q[0]) + M, f: Math.max(p[1], q[1]) + M });
    }
    const dr = (r1 - r0) / total;
    area(a - M, b - M, e + M, f + M, (x, y) => {
      let best = 1, hit = null, bt = 0;
      for (let i = 0; i < m; i++) {
        const o = sg[i];
        if (x < o.a || x > o.e || y < o.b || y > o.f) continue;
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - o.x - o.dx * t, ey = y - o.y - o.dy * t, r = r0 + dr * (o.s + o.ds * t);
        const d = (ex * ex + ey * ey) / (r * r);
        if (d < best) { best = d; hit = o; bt = t; }
      }
      if (!hit) return 0;
      if (kind === "number") return paint;
      const along = hit.s + hit.ds * bt, rad = r0 + dr * along;
      const nx = (x - hit.x - hit.dx * bt) / rad, ny = (y - hit.y - hit.dy * bt) / rad;
      const d = Math.sqrt(best), side = hit.dx * ny - hit.dy * nx < 0 ? -d : d;
      const n = Math.sqrt(1 - best);
      return kind === "function" ? paint(nx, ny, n, along, side, x, y, rad) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, paint) { tube([[x0, y0], [x1, y1]], r0, r1, paint); }
  // 多角形。縁から bevel 以内は面取りの陰影。fn(x,y,light)
  function poly(p, paint, bevel) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const kind = typeof paint, bv = bevel === undefined ? 1.6 : bevel, w = e - a || 1, h = f - b || 1;
    let area2 = 0;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) area2 += p[j][0] * p[i][1] - p[i][0] * p[j][1];
    const turn = area2 > 0 ? 1 : -1;
    // 辺の値は先に求めておく（毎コマの計算を軽くする）
    const ed = [];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
      ed.push({ x: p[j][0], y: p[j][1], dx, dy, inv: 1 / L2, y1: p[i][1], ex: turn * dy / L, ey: -turn * dx / L });
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        if ((o.y1 > y) !== (o.y > y) && x < o.dx * (y - o.y) / o.dy + o.x) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return paint;
      let best = bv * bv, ex = 0, ey = 0;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = x - o.x - o.dx * t, qy = y - o.y - o.dy * t, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = o.ex; ey = o.ey; }
      }
      let v = 0.62 - (x - a) / w * 0.16 - (y - b) / h * 0.2 + 0.12;
      if (best < bv * bv) v += (-0.5 * ex - 0.75 * ey) * 0.34 * (1 - Math.sqrt(best) / bv * 0.5);
      return kind === "function" ? paint(x, y, v) : T(paint, v + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 16bit の rect と同じ範囲の角丸箱
  function box(x, y, w, h, paint, r, bevel) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const rr = Math.min(r || 0, w / 2, h / 2), pts = [];
    if (!rr) pts.push([x0, y0], [x1, y0], [x1, y1], [x0, y1]);
    else for (const [cx, cy, s] of [[x1 - rr, y0 + rr, 3], [x1 - rr, y1 - rr, 0], [x0 + rr, y1 - rr, 1], [x0 + rr, y0 + rr, 2]])
      for (let k = 0; k <= 3; k++) { const q = (s + k / 3) * Math.PI / 2; pts.push([cx + Math.cos(q) * rr, cy + Math.sin(q) * rr]); }
    poly(pts, paint, bevel);
  }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= m; i++) dot(x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m, c, k);
  }
  function dot(x, y, c, k) {
    const s = k || 1, dx = x - OX, dy = y - OY;
    const X = Math.round((OX + TX + dx * CA - dy * SA + O + 0.5) * Z - s / 2);
    const Y = Math.round((OY + TY + dx * SA + dy * CA + O + 0.5) * Z - s / 2);
    for (let j = Y; j < Y + s; j++) for (let i = X; i < X + s; i++) {
      if (i < 2 || j < 2 || i > size - 3 || j > size - 3) continue;
      g[j * size + i] = c;
      if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
    }
  }
  function ink(c) { return pack((14 + (c & 255) * 0.24) | 0, (8 + ((c >> 8) & 255) * 0.19) | 0, (24 + ((c >> 16) & 255) * 0.24) | 0); }
  // 別の層に描く
  function draw(fn) {
    const top = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    const prev = g, a = bx0, b = by0, c = bx1, d = by1;
    g = top; depth++; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    depth--; g = prev;
    const res = { d: top, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    bx0 = a; by0 = b; bx1 = c; by1 = d;
    return res;
  }
  // 層を重ねる。下の絵との境目には縁取り
  function merge(L, sx, sy, edge) {
    const top = L.d;
    for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
      const Y = y + sy;
      if (Y < 2 || Y > size - 3) continue;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const X = x + sx;
        if (X < 2 || X > size - 3) continue;
        const i = y * size + x, j = Y * size + X, c = top[i];
        if (c) g[j] = c;
        else if (edge !== 0 && g[j] && (top[i - 1] || top[i + 1] || top[i - size] || top[i + size])) g[j] = edge || ink(g[j]);
        else continue;
        if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
      }
    }
  }
  function wipe(L) { for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1); }
  function layer(fn, edge) {
    const L = draw(fn);
    if (L.x1 < 0) return;
    merge(L, 0, 0, edge);
    wipe(L);
  }
  // 動かない部品は一度だけ描いて保存する
  function bake(fn) {
    const L = draw(fn), keep = { d: new Uint32Array(size * size), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
    for (let y = L.y0; y <= L.y1; y++) keep.d.set(L.d.subarray(y * size + L.x0, y * size + L.x1 + 1), y * size + L.x0);
    if (L.x1 >= 0) wipe(L);
    return keep;
  }
  function stamp(L, dx, dy, edge) { merge(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }

  // ここから下は縁取りの後に重ねる効果
  function px(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function X(x) { return Math.round((x + O + 0.5) * Z); }
  function glint(x, y, c, k) {
    const s = k || 2, a = X(x) - (s >> 1), b = X(y) - (s >> 1);
    post.push(() => { for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) px(a + i, b + j, c); });
  }
  function pline(x0, y0, x1, y1, c, k) {
    const s = k || 2, ax = X(x0), ay = X(y0), dx = X(x1) - ax, dy = X(y1) - ay;
    const m = Math.max(1, Math.abs(dx), Math.abs(dy));
    post.push(() => {
      for (let i = 0; i <= m; i++) {
        const x = Math.round(ax + dx * i / m), y = Math.round(ay + dy * i / m);
        for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) px(x + u - (s >> 1), y + v - (s >> 1), c);
      }
    });
  }
  // 煙や泡などの丸いかたまり
  function puff(cx, cy, r, ramp, hollow) {
    const a = (cx + O + 0.5) * Z, b = (cy + O + 0.5) * Z, q = r * Z;
    post.push(() => {
      for (let y = Math.floor(b - q); y <= b + q; y++) for (let x = Math.floor(a - q); x <= a + q; x++) {
        const nx = (x + 0.5 - a) / q, ny = (y + 0.5 - b) / q, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        PX = x; PY = y;
        if (hollow) {
          if (d > 0.62) px(x, y, T(ramp, 0.55 - nx * 0.25 - ny * 0.3));
          else if (nx < -0.15 && ny < -0.15 && d > 0.2 && d < 0.45) px(x, y, C.W);
        } else px(x, y, T(ramp, 0.66 - nx * 0.22 - ny * 0.34 + nz(x * 5, y * 5) * 0.25));
      }
    });
  }
  function sparkle(x, y, r, c, c2) {
    const a = X(x), b = X(y), m = Math.round(r * Z);
    post.push(() => {
      for (let k = 1; k <= m; k++) {
        const col = k > m * 0.6 ? (c2 || c) : c;
        px(a - k, b, col); px(a + k, b, col); px(a, b - k, col); px(a, b + k, col);
        if (k <= m * 0.35) { px(a - k, b - k, c); px(a + k, b - k, c); px(a - k, b + k, c); px(a + k, b + k, c); }
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(a + i, b + j, C.W);
    });
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const r = [];
    for (let i = 0; i <= k; i++) r.push(bez(a, b, c, i / k));
    return r;
  }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        out[i] = n ? ink(n) : 0;
      }
    }
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  const sky = R("789"), far = R("123"), leaf = R("12345"), leafD = R("1234"), petal = R("mnop"), petalD = R("mno"), seed = R("fgh"), cloud = R("DEW");
  const inside = (x, y) => {
    const dx = Math.max(0, 11 - x, x - 56), dy = Math.max(0, 14 - y, y - 55);
    return dx * dx + dy * dy <= 40;
  };
  const skyL = bake(() => {
    area(4, 7, 63, 61, (x, y) => {
      if (!inside(x, y)) return 0;
      const hill = 29 + Math.sin(x * 0.14) * 2 + Math.sin(x * 1.9) * 0.3;
      if (y < hill) return mix(mix(C[7], C[8], (y - 7) / 8), mix(C[9], C[0], (y - 21) / 9), (y - 13) / 10);
      if (y < 33) return T(far, 0.55 - (y - hill) * 0.05 + nz(PX * 5, PY * 5) * 0.5);
      return T(leafD, 0.6 - (y - 33) * 0.014 + nz(PX * 3.3, PY * 2.2) * 0.55);
    });
  });
  const big = [[24, 46, 7, 0.5], [46, 48, 7.5, 1], [13, 52, 7.5, 0], [57, 45, 4.5, 1.4], [34, 53, 8, 0.25]];
  // 大輪の花は形が変わらないので一度だけ描いて左右に揺らす
  const heads = big.map(([x, y, r]) => bake(() => {
    layer(() => {
      for (const [n, off, len, col, k] of [[14, 0.42, 1.02, petalD, -0.1], [14, 0.2, 0.93, petal, 0.04]]) {
        for (let j = 0; j < n; j++) {
          const a = j * TAU / n + off, c = Math.cos(a), s = Math.sin(a);
          tube([[x + c * r * 0.42, y + s * r * 0.42], [x + c * r * 0.72, y + s * r * 0.72], [x + c * r * len, y + s * r * len]], r * 0.21, r * 0.06,
            (nx, ny, nn, t, side) => T(col, 0.64 + k - s * 0.2 - c * 0.08 - side * 0.14 + (Math.abs(side) < 0.16 ? -0.12 : 0) + t / r * 0.14));
        }
      }
    }, C.m);
    layer(() => ell(x, y, r * 0.52, r * 0.52, (nx, ny) => {
      const d = Math.sqrt(nx * nx + ny * ny), a = Math.atan2(ny, nx);
      const seeds = Math.sin(d * 16 + a * 5) * Math.sin(d * 16 - a * 8);
      return T(seed, 0.42 - (nx + ny) * 0.22 + (seeds > 0.2 ? 0.26 : -0.08) + (d > 0.82 ? 0.14 : 0));
    }), C.m);
  }));
  function scene(f) {
    const ph = TAU * f / 48;
    stamp(skyL);
    for (const [bx, y, s] of [[10, 17, 1], [44, 13, 0.75], [30, 25, 0.5]]) {
      const x = ((bx + f) % 48) * 1.5 - 2;
      const lobes = [[-6, 1, 3.5], [-2.6, -0.8, 3.8], [1, -1.6, 4.6], [6, 1, 3.5], [1, 2, 4], [-3, 2, 3.4]];
      area(x - 10 * s, y - 7 * s, x + 10 * s, y + 3 * s, (lx, ly) => {
        if (!inside(lx, ly)) return 0;
        let best = 0, lit = 0;
        for (const [ox, oy, r] of lobes) {
          const nx = (lx - x - ox * s) / (r * s), ny = (ly - y - oy * s) / (r * s), d = nx * nx + ny * ny;
          if (d < 1) { const h = 1 - d; if (h > best) { best = h; lit = -ny * 0.3 - nx * 0.12; } }
        }
        return best ? T(cloud, 0.62 + lit + nz(PX * 5, PY * 5) * 0.2 - (ly > y + s ? 0.22 : 0)) : 0;
      });
    }
    // 奥へ続く花の列
    for (let r = 0; r < 5; r++) {
      const y = 30.6 + r * 2.5 + r * r * 0.12, gap = 2.6 + r * 0.75, rad = 0.75 + r * 0.34;
      const sw = Math.sin(ph + r * 0.6) * (r > 2 ? 1 : 0.6);
      let k = 0;
      for (let x = 6 + (r % 2) * 1.6; x <= 61; x += gap, k++) {
        const qx = x + sw, qy = y + (hash(k, r) - 0.5) * 1.4;
        if (!inside(qx - 2, qy) || !inside(qx + 2, qy)) continue;
        line(qx, qy, qx - sw * 0.4, qy + rad * 2.4, C[3]);
        ell(qx - rad, qy + rad * 1.6, rad, rad * 0.5, C[4]);
        ell(qx, qy, rad * 1.25, rad * 1.05, (nx, ny) => {
          const a = Math.atan2(ny, nx), d = nx * nx + ny * ny;
          if (d > 0.45 && Math.sin(a * 8 + k) < -0.55) return 0;
          return T(petal, 0.72 - ny * 0.28);
        });
        ell(qx, qy + 0.1, rad * 0.52, rad * 0.46, C.g);
        if (r > 1) dot(qx - 0.4, qy - 0.3, C.h);
      }
    }
    for (let i = 0; i < big.length; i++) {
      const [bx, by, r, o] = big[i];
      const sw = Math.round(Math.sin(ph + o * 0.8) * 2 * Z) / Z;
      const x = bx + sw, y = by;
      const blade = (lx, ly, rx, ry, a) => ell(lx, ly, rx, ry, (nx, ny) => T(leaf, 0.56 - ny * 0.26 + (Math.abs(ny + nx * a) < 0.14 ? 0.24 : 0) + nz(PX * 4, PY * 4) * 0.18));
      layer(() => {
        tube([[bx, 60.5], [(bx + x) / 2, (y + 60) / 2], [x, y]], 1.2, 1.1, leafD);
        blade(bx - 4, 58, 4.2, 2.3, -0.3);
        if (bx < 55) blade(bx + 4, 59, 4.2, 2.3, 0.3);
      }, C[1]);
      stamp(heads[i], sw, 0, C.m);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    fb.fill(0);
    post.length = 0;
    xf();
    scene(f);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return sunflower_field_hi;
},
function(){
const tundra_polygons_hi = (() => {
  const S = 68;
  const size = 164, N = 48, Z = size / S, O = (S - 68) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  let g = fb, depth = 0, PX = 0, PY = 0;
  let bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const pool = [], post = [], cache = [];

  const PAL = { K: "251728", k: "3a2b47", l: "5a4a6c", W: "ffffff", x: "ff9a8a",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58",
    f: "4a2320", g: "733828", h: "9c5434", i: "c47a45", j: "e3a566",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    s: "c9a98f", t: "ecd2b8", u: "fff0de", v: "fffaf2",
    1: "14453d", 2: "1f6e4a", 3: "3a9a4c", 4: "72c24e", 5: "bde66a",
    6: "1d2f6b", 7: "2a55a8", 8: "3f86d6", 9: "6fbcf0", 0: "c2ecff",
    A: "2e3346", B: "545c76", C: "8893b6", D: "b9c4de", E: "e6eefc",
    Q: "a8401c", R: "e06a22", T: "ff9c32", U: "ffc46a",
    M: "a85f4a", N: "d98e68", O: "f4b78a", P: "ffd9b3",
    V: "3a2358", X: "623a8c", Y: "9560c0", Z: "c99ae8" };
  const C = {};
  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  for (const key in PAL) {
    const n = parseInt(PAL[key], 16);
    C[key] = pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    const q = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(((a & 255) + ((b & 255) - (a & 255)) * q + 0.5) | 0,
      (((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * q + 0.5) | 0,
      (((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * q + 0.5) | 0);
  }
  // 暗から明へ並べた色を28段に補間する
  function R(keys) {
    const src = keys.split("").map(q => C[q]);
    src.unshift(mix(src[0], C.K, 0.45));
    src.push(mix(src[src.length - 1], C.W, 0.4));
    const r = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const q = i / 27 * (src.length - 1), j = Math.min(src.length - 2, q | 0);
      r[i] = mix(src[j], src[j + 1], q - j);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 現在の画素位置で誤差拡散ふうに段階色を選ぶ
  function T(r, v) {
    const q = (v * 27 + BAYER[((PY & 3) << 2) | (PX & 3)] / 16) | 0;
    return r[q < 0 ? 0 : q > 27 ? 27 : q];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const NZ = new Float32Array(16384);
  (function () {
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      let v = 0;
      for (let o = 0, s = 16, w = 0.55; o < 3; o++, s >>= 1, w *= 0.6) {
        const m = 128 / s, xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi;
        const a = hash(xi + o * 57, yi), b = hash((xi + 1) % m + o * 57, yi);
        const c = hash(xi + o * 57, (yi + 1) % m), d = hash((xi + 1) % m + o * 57, (yi + 1) % m);
        v += w * ((a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy - 0.5);
      }
      NZ[y * 128 + x] = v;
    }
  })();
  // 画素単位のなめらかな乱れ（およそ -0.5〜0.5）
  function nz(x, y) { return NZ[(((y | 0) & 127) << 7) | ((x | 0) & 127)]; }
  function lt(nx, ny, n) {
    const v = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.74 + 0.23;
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  // 木目（u:木目の流れる向き v:直交方向、いずれも設計座標）
  function grain(u, v) {
    const w = nz(u * 5, v * 21);
    return (Math.sin(v * 4.6 + w * 7 + u * 0.12) > 0.82 ? -0.15 : 0) + w * 0.2;
  }
  function rough(k) { return nz(PX * 2.3, PY * 2.3) * k + (hash(PX, PY) > 0.93 ? -k * 0.5 : 0); }
  function weave() { return ((PX + PY) & 1 ? 0.035 : -0.035) + ((PY % 3) === 0 ? -0.05 : 0); }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は16bit版と同じ。範囲内の画素ごとに fn が色を返す（0は透明）
  function area(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor((a + O + 0.5) * Z)), xb = Math.min(size - 3, Math.ceil((e + O + 0.5) * Z));
    const ya = Math.max(2, Math.floor((b + O + 0.5) * Z)), yb = Math.min(size - 3, Math.ceil((f + O + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - O - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - 0.5 - OX - TX;
        PX = x; PY = y;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA);
        if (c) {
          g[y * size + x] = c;
          if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
        }
      }
    }
  }
  // 楕円。paint は段階色 / 単色 / fn(nx,ny,nz,x,y)
  function ell(cx, cy, rx, ry, paint) {
    const kind = typeof paint;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (kind === "number") return paint;
      const n = Math.sqrt(1 - d);
      return kind === "function" ? paint(nx, ny, n, x, y) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 太さが変わる折れ線の筒。fn(nx,ny,nz,along,side,x,y)
  function tube(pts, r0, r1, paint) {
    const m = pts.length - 1, len = [0], kind = typeof paint;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const q = pts[i];
      if (i) len.push(len[i - 1] + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]));
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const total = len[m] || 1, M = Math.max(r0, r1), sg = [];
    for (let i = 0; i < m; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1];
      sg.push({ x: p[0], y: p[1], dx, dy, inv: 1 / (dx * dx + dy * dy || 1), s: len[i], ds: len[i + 1] - len[i],
        a: Math.min(p[0], q[0]) - M, b: Math.min(p[1], q[1]) - M, e: Math.max(p[0], q[0]) + M, f: Math.max(p[1], q[1]) + M });
    }
    const dr = (r1 - r0) / total;
    area(a - M, b - M, e + M, f + M, (x, y) => {
      let best = 1, hit = null, bt = 0;
      for (let i = 0; i < m; i++) {
        const o = sg[i];
        if (x < o.a || x > o.e || y < o.b || y > o.f) continue;
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - o.x - o.dx * t, ey = y - o.y - o.dy * t, r = r0 + dr * (o.s + o.ds * t);
        const d = (ex * ex + ey * ey) / (r * r);
        if (d < best) { best = d; hit = o; bt = t; }
      }
      if (!hit) return 0;
      if (kind === "number") return paint;
      const along = hit.s + hit.ds * bt, rad = r0 + dr * along;
      const nx = (x - hit.x - hit.dx * bt) / rad, ny = (y - hit.y - hit.dy * bt) / rad;
      const d = Math.sqrt(best), side = hit.dx * ny - hit.dy * nx < 0 ? -d : d;
      const n = Math.sqrt(1 - best);
      return kind === "function" ? paint(nx, ny, n, along, side, x, y, rad) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, paint) { tube([[x0, y0], [x1, y1]], r0, r1, paint); }
  // 多角形。縁から bevel 以内は面取りの陰影。fn(x,y,light)
  function poly(p, paint, bevel) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const kind = typeof paint, bv = bevel === undefined ? 1.6 : bevel, w = e - a || 1, h = f - b || 1;
    let area2 = 0;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) area2 += p[j][0] * p[i][1] - p[i][0] * p[j][1];
    const turn = area2 > 0 ? 1 : -1;
    // 辺の値は先に求めておく（毎コマの計算を軽くする）
    const ed = [];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
      ed.push({ x: p[j][0], y: p[j][1], dx, dy, inv: 1 / L2, y1: p[i][1], ex: turn * dy / L, ey: -turn * dx / L });
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        if ((o.y1 > y) !== (o.y > y) && x < o.dx * (y - o.y) / o.dy + o.x) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return paint;
      let best = bv * bv, ex = 0, ey = 0;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = x - o.x - o.dx * t, qy = y - o.y - o.dy * t, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = o.ex; ey = o.ey; }
      }
      let v = 0.62 - (x - a) / w * 0.16 - (y - b) / h * 0.2 + 0.12;
      if (best < bv * bv) v += (-0.5 * ex - 0.75 * ey) * 0.34 * (1 - Math.sqrt(best) / bv * 0.5);
      return kind === "function" ? paint(x, y, v) : T(paint, v + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 16bit の rect と同じ範囲の角丸箱
  function box(x, y, w, h, paint, r, bevel) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const rr = Math.min(r || 0, w / 2, h / 2), pts = [];
    if (!rr) pts.push([x0, y0], [x1, y0], [x1, y1], [x0, y1]);
    else for (const [cx, cy, s] of [[x1 - rr, y0 + rr, 3], [x1 - rr, y1 - rr, 0], [x0 + rr, y1 - rr, 1], [x0 + rr, y0 + rr, 2]])
      for (let k = 0; k <= 3; k++) { const q = (s + k / 3) * Math.PI / 2; pts.push([cx + Math.cos(q) * rr, cy + Math.sin(q) * rr]); }
    poly(pts, paint, bevel);
  }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= m; i++) dot(x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m, c, k);
  }
  function dot(x, y, c, k) {
    const s = k || 1, dx = x - OX, dy = y - OY;
    const X = Math.round((OX + TX + dx * CA - dy * SA + O + 0.5) * Z - s / 2);
    const Y = Math.round((OY + TY + dx * SA + dy * CA + O + 0.5) * Z - s / 2);
    for (let j = Y; j < Y + s; j++) for (let i = X; i < X + s; i++) {
      if (i < 2 || j < 2 || i > size - 3 || j > size - 3) continue;
      g[j * size + i] = c;
      if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
    }
  }
  function ink(c) { return pack((14 + (c & 255) * 0.24) | 0, (8 + ((c >> 8) & 255) * 0.19) | 0, (24 + ((c >> 16) & 255) * 0.24) | 0); }
  // 別の層に描く
  function draw(fn) {
    const top = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    const prev = g, a = bx0, b = by0, c = bx1, d = by1;
    g = top; depth++; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    depth--; g = prev;
    const res = { d: top, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    bx0 = a; by0 = b; bx1 = c; by1 = d;
    return res;
  }
  // 層を重ねる。下の絵との境目には縁取り
  function merge(L, sx, sy, edge) {
    const top = L.d;
    for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
      const Y = y + sy;
      if (Y < 2 || Y > size - 3) continue;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const X = x + sx;
        if (X < 2 || X > size - 3) continue;
        const i = y * size + x, j = Y * size + X, c = top[i];
        if (c) g[j] = c;
        else if (edge !== 0 && g[j] && (top[i - 1] || top[i + 1] || top[i - size] || top[i + size])) g[j] = edge || ink(g[j]);
        else continue;
        if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
      }
    }
  }
  function wipe(L) { for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1); }
  function layer(fn, edge) {
    const L = draw(fn);
    if (L.x1 < 0) return;
    merge(L, 0, 0, edge);
    wipe(L);
  }
  // 動かない部品は一度だけ描いて保存する
  function bake(fn) {
    const L = draw(fn), keep = { d: new Uint32Array(size * size), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
    for (let y = L.y0; y <= L.y1; y++) keep.d.set(L.d.subarray(y * size + L.x0, y * size + L.x1 + 1), y * size + L.x0);
    if (L.x1 >= 0) wipe(L);
    return keep;
  }
  function stamp(L, dx, dy, edge) { merge(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }

  // ここから下は縁取りの後に重ねる効果
  function px(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function X(x) { return Math.round((x + O + 0.5) * Z); }
  function glint(x, y, c, k) {
    const s = k || 2, a = X(x) - (s >> 1), b = X(y) - (s >> 1);
    post.push(() => { for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) px(a + i, b + j, c); });
  }
  function pline(x0, y0, x1, y1, c, k) {
    const s = k || 2, ax = X(x0), ay = X(y0), dx = X(x1) - ax, dy = X(y1) - ay;
    const m = Math.max(1, Math.abs(dx), Math.abs(dy));
    post.push(() => {
      for (let i = 0; i <= m; i++) {
        const x = Math.round(ax + dx * i / m), y = Math.round(ay + dy * i / m);
        for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) px(x + u - (s >> 1), y + v - (s >> 1), c);
      }
    });
  }
  // 煙や泡などの丸いかたまり
  function puff(cx, cy, r, ramp, hollow) {
    const a = (cx + O + 0.5) * Z, b = (cy + O + 0.5) * Z, q = r * Z;
    post.push(() => {
      for (let y = Math.floor(b - q); y <= b + q; y++) for (let x = Math.floor(a - q); x <= a + q; x++) {
        const nx = (x + 0.5 - a) / q, ny = (y + 0.5 - b) / q, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        PX = x; PY = y;
        if (hollow) {
          if (d > 0.62) px(x, y, T(ramp, 0.55 - nx * 0.25 - ny * 0.3));
          else if (nx < -0.15 && ny < -0.15 && d > 0.2 && d < 0.45) px(x, y, C.W);
        } else px(x, y, T(ramp, 0.66 - nx * 0.22 - ny * 0.34 + nz(x * 5, y * 5) * 0.25));
      }
    });
  }
  function sparkle(x, y, r, c, c2) {
    const a = X(x), b = X(y), m = Math.round(r * Z);
    post.push(() => {
      for (let k = 1; k <= m; k++) {
        const col = k > m * 0.6 ? (c2 || c) : c;
        px(a - k, b, col); px(a + k, b, col); px(a, b - k, col); px(a, b + k, col);
        if (k <= m * 0.35) { px(a - k, b - k, c); px(a + k, b - k, c); px(a - k, b + k, c); px(a + k, b + k, c); }
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(a + i, b + j, C.W);
    });
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const r = [];
    for (let i = 0; i <= k; i++) r.push(bez(a, b, c, i / k));
    return r;
  }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        out[i] = n ? ink(n) : 0;
      }
    }
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  const moss = R("1234"), mossL = R("2345"), lichen = R("mnop"), rim = R("345"), frost = R("DEvW"), frostD = R("CDE"), soil = R("fghi"), ice = R("C90"), water = R("6789");
  const seeds = [];
  for (let r = -1; r <= 4; r++) for (let c = -1; c <= 6; c++) {
    seeds.push([c * 13 + (r & 1) * 6.5 + 4 + Math.sin(r * 5 + c * 3) * 1.6, r * 11 + 9 + Math.cos(r * 2 + c * 7) * 1.4]);
  }
  const top = [[5, 28], [18, 13], [49, 12], [63, 27], [53, 48], [17, 49]];
  // 画素ごとの割れ目までの距離と区画番号は最初に一度だけ求める
  const gap = new Float32Array(size * size), ids = new Uint8Array(size * size), mask = [];
  area(5, 12, 63, 49, (x, y) => {
    let inPoly = false;
    for (let i = 0, j = 5; i < 6; j = i++) {
      const xi = top[i][0], yi = top[i][1], xj = top[j][0], yj = top[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inPoly = !inPoly;
    }
    if (!inPoly) return 0;
    const wx = x + nz(PX * 2, PY * 2) * 1.6, v = 30 + (y - 30) * 1.45 + nz(PY * 2 + 40, PX * 2) * 1.6;
    let a = 1e9, b = 1e9, id = 0;
    for (let i = 0; i < seeds.length; i++) {
      const dx = wx - seeds[i][0], dy = v - seeds[i][1], d = dx * dx + dy * dy;
      if (d < a) { b = a; a = d; id = i; } else if (d < b) b = d;
    }
    const k = PY * size + PX;
    gap[k] = Math.sqrt(b) - Math.sqrt(a);
    ids[k] = id;
    mask.push(PX, PY, x, y);
    return 0;
  });
  const soilL = bake(() => {
    poly([[5, 28], [17, 49], [53, 48], [63, 27], [63, 36], [53, 58], [17, 59], [5, 37]], (x, y) => {
      const u = y + Math.sin(x * 0.5) * 1.5 + nz(x * 4, y * 4) * 1.6;
      const side = x < 17 ? -0.1 : x > 53 ? -0.24 : 0.02;
      if (x >= 17 && x <= 53 && u > 53 && u < 55.6) return T(ice, 0.7 + side + nz(x * 6, y * 14) * 0.5);
      return T(soil, 0.52 + side + rough(0.3) + nz(x * 2, y * 9) * 0.35 - (u > 45 && x < 17 ? 0.14 : 0));
    }, 1);
    for (const [x, y] of [[11, 40], [24, 53], [37, 52], [46, 54], [57, 42], [31, 56], [20, 57]]) {
      ell(x, y, 1.9, 1.3, soil); dot(x - 0.8, y - 0.8, C.j, 2);
    }
    line(17, 50.6, 17, 58.6, C.f);
  });
  function scene(f) {
    const ph = TAU * f / 48;
    stamp(soilL);
    const cover = 0.5 - 0.5 * Math.cos(ph + 1.6);
    const edge = -4 + cover * 70;
    for (let m = 0; m < mask.length; m += 4) {
      const qx = mask[m], qy = mask[m + 1], x = mask[m + 2], y = mask[m + 3];
      PX = qx; PY = qy;
      const k = qy * size + qx, g0 = gap[k], id = ids[k];
      const fd = edge - (x + (y - 30) * 0.5 + Math.sin(y * 0.8) * 3 + Math.sin(x * 0.6) * 2 + nz(qx * 4, qy * 4) * 5);
      const h = hash(qx >> 1, qy >> 1);
      let c;
      if (g0 < 1.5) {
        if (fd > 0) c = T(ice, 0.82 + nz(qx * 5, qy * 5) * 0.3);
        else {
          const w = (x + y * 0.6 - f * 1.5 + 480) % 20;
          c = w < 1.4 ? C.W : w < 4 ? C[0] : T(water, (g0 < 0.7 ? 0.42 : 0.66) + nz(qx * 2, qy * 6) * 0.4);
        }
      } else if (g0 < 3.4) {
        const lip = g0 < 2 ? -0.28 : 0;
        c = fd > 0 ? T(frost, 0.78 + lip + nz(qx * 4, qy * 4) * 0.4) : T(rim, 0.6 + lip + nz(qx * 3, qy * 3) * 0.7 + (h > 0.86 ? 0.2 : 0));
      } else if (fd > 0) {
        c = h > 0.95 ? C.W : h > 0.9 ? T(frostD, 0.3) : T(fd < 2.5 ? frostD : frost, 0.62 + nz(qx * 2, qy * 3) * 0.55);
      } else {
        const base = id % 4 === 1 ? mossL : moss;
        c = h > 0.965 && id % 3 === 0 ? T(lichen, 0.6 + nz(qx * 6, qy * 6)) : T(base, 0.5 + nz(qx * 2.4, qy * 3) * 0.75 + (h > 0.84 ? 0.24 : h < 0.14 ? -0.22 : 0) + (g0 < 4.4 ? -0.1 : 0));
      }
      fb[k] = c;
    }
    line(5, 29, 17, 50, C[5], 2);
    line(17, 50, 53, 49, C[4], 2);
    line(53, 49, 63, 28, C[3], 2);
    for (const [x, y, o] of [[14, 27, 0], [49, 38, 2], [39, 18, 4]]) {
      const s = Math.round(Math.sin(ph * 2 + o) * Z) / Z;
      layer(() => {
        tube([[x, y], [x + s * 0.4, y - 3], [x + s, y - 5]], 0.5, 0.4, C[2]);
        line(x + 2, y, x + 3 + s, y - 4, C[4], 2);
        line(x - 0.4, y, x - 2 + s * 0.5, y - 3, C[5]);
      }, C[1]);
      layer(() => {
        for (let k = 0; k < 7; k++) {
          const a = k * TAU / 7;
          ell(x + s + Math.cos(a) * 1.3, y - 6 + Math.sin(a) * 1.3, 1, 1, R("uvW"));
        }
        ell(x + s, y - 6, 0.8, 0.8, C.p);
      });
      ell(x + 3 + s, y - 5, 0.9, 0.9, C.p);
    }
    for (let k = 0; k < 6; k++) {
      const p = (f / 48 + k * 0.29) % 1;
      const x = 10 + k * 10 + Math.sin(p * 8 + k) * 2, y = 4 + p * 14;
      if (k % 2 === 0) {
        pline(x - 1.3, y, x + 1.3, y, C[9], 1); pline(x, y - 1.3, x, y + 1.3, C[9], 1);
        pline(x - 0.8, y - 0.8, x + 0.8, y + 0.8, C[9], 1); pline(x - 0.8, y + 0.8, x + 0.8, y - 0.8, C[9], 1);
      }
      glint(x, y, C[0], 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    fb.fill(0);
    post.length = 0;
    xf();
    scene(f);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return tundra_polygons_hi;
},
function(){
const revolving_lantern_hi = (() => {
  const S = 68;
  const size = 164, N = 48, Z = size / S, O = (S - 68) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  let g = fb, depth = 0, PX = 0, PY = 0;
  let bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const pool = [], post = [], cache = [];

  const PAL = { K: "251728", k: "3a2b47", l: "5a4a6c", W: "ffffff", x: "ff9a8a",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58",
    f: "4a2320", g: "733828", h: "9c5434", i: "c47a45", j: "e3a566",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    s: "c9a98f", t: "ecd2b8", u: "fff0de", v: "fffaf2",
    1: "14453d", 2: "1f6e4a", 3: "3a9a4c", 4: "72c24e", 5: "bde66a",
    6: "1d2f6b", 7: "2a55a8", 8: "3f86d6", 9: "6fbcf0", 0: "c2ecff",
    A: "2e3346", B: "545c76", C: "8893b6", D: "b9c4de", E: "e6eefc",
    Q: "a8401c", R: "e06a22", T: "ff9c32", U: "ffc46a",
    M: "a85f4a", N: "d98e68", O: "f4b78a", P: "ffd9b3",
    V: "3a2358", X: "623a8c", Y: "9560c0", Z: "c99ae8" };
  const C = {};
  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  for (const key in PAL) {
    const n = parseInt(PAL[key], 16);
    C[key] = pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    const q = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(((a & 255) + ((b & 255) - (a & 255)) * q + 0.5) | 0,
      (((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * q + 0.5) | 0,
      (((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * q + 0.5) | 0);
  }
  // 暗から明へ並べた色を28段に補間する
  function R(keys) {
    const src = keys.split("").map(q => C[q]);
    src.unshift(mix(src[0], C.K, 0.45));
    src.push(mix(src[src.length - 1], C.W, 0.4));
    const r = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const q = i / 27 * (src.length - 1), j = Math.min(src.length - 2, q | 0);
      r[i] = mix(src[j], src[j + 1], q - j);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 現在の画素位置で誤差拡散ふうに段階色を選ぶ
  function T(r, v) {
    const q = (v * 27 + BAYER[((PY & 3) << 2) | (PX & 3)] / 16) | 0;
    return r[q < 0 ? 0 : q > 27 ? 27 : q];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const NZ = new Float32Array(16384);
  (function () {
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      let v = 0;
      for (let o = 0, s = 16, w = 0.55; o < 3; o++, s >>= 1, w *= 0.6) {
        const m = 128 / s, xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi;
        const a = hash(xi + o * 57, yi), b = hash((xi + 1) % m + o * 57, yi);
        const c = hash(xi + o * 57, (yi + 1) % m), d = hash((xi + 1) % m + o * 57, (yi + 1) % m);
        v += w * ((a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy - 0.5);
      }
      NZ[y * 128 + x] = v;
    }
  })();
  // 画素単位のなめらかな乱れ（およそ -0.5〜0.5）
  function nz(x, y) { return NZ[(((y | 0) & 127) << 7) | ((x | 0) & 127)]; }
  function lt(nx, ny, n) {
    const v = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.74 + 0.23;
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  // 木目（u:木目の流れる向き v:直交方向、いずれも設計座標）
  function grain(u, v) {
    const w = nz(u * 5, v * 21);
    return (Math.sin(v * 4.6 + w * 7 + u * 0.12) > 0.82 ? -0.15 : 0) + w * 0.2;
  }
  function rough(k) { return nz(PX * 2.3, PY * 2.3) * k + (hash(PX, PY) > 0.93 ? -k * 0.5 : 0); }
  function weave() { return ((PX + PY) & 1 ? 0.035 : -0.035) + ((PY % 3) === 0 ? -0.05 : 0); }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は16bit版と同じ。範囲内の画素ごとに fn が色を返す（0は透明）
  function area(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor((a + O + 0.5) * Z)), xb = Math.min(size - 3, Math.ceil((e + O + 0.5) * Z));
    const ya = Math.max(2, Math.floor((b + O + 0.5) * Z)), yb = Math.min(size - 3, Math.ceil((f + O + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - O - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - 0.5 - OX - TX;
        PX = x; PY = y;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA);
        if (c) {
          g[y * size + x] = c;
          if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
        }
      }
    }
  }
  // 楕円。paint は段階色 / 単色 / fn(nx,ny,nz,x,y)
  function ell(cx, cy, rx, ry, paint) {
    const kind = typeof paint;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (kind === "number") return paint;
      const n = Math.sqrt(1 - d);
      return kind === "function" ? paint(nx, ny, n, x, y) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 太さが変わる折れ線の筒。fn(nx,ny,nz,along,side,x,y)
  function tube(pts, r0, r1, paint) {
    const m = pts.length - 1, len = [0], kind = typeof paint;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const q = pts[i];
      if (i) len.push(len[i - 1] + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]));
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const total = len[m] || 1, M = Math.max(r0, r1), sg = [];
    for (let i = 0; i < m; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1];
      sg.push({ x: p[0], y: p[1], dx, dy, inv: 1 / (dx * dx + dy * dy || 1), s: len[i], ds: len[i + 1] - len[i],
        a: Math.min(p[0], q[0]) - M, b: Math.min(p[1], q[1]) - M, e: Math.max(p[0], q[0]) + M, f: Math.max(p[1], q[1]) + M });
    }
    const dr = (r1 - r0) / total;
    area(a - M, b - M, e + M, f + M, (x, y) => {
      let best = 1, hit = null, bt = 0;
      for (let i = 0; i < m; i++) {
        const o = sg[i];
        if (x < o.a || x > o.e || y < o.b || y > o.f) continue;
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - o.x - o.dx * t, ey = y - o.y - o.dy * t, r = r0 + dr * (o.s + o.ds * t);
        const d = (ex * ex + ey * ey) / (r * r);
        if (d < best) { best = d; hit = o; bt = t; }
      }
      if (!hit) return 0;
      if (kind === "number") return paint;
      const along = hit.s + hit.ds * bt, rad = r0 + dr * along;
      const nx = (x - hit.x - hit.dx * bt) / rad, ny = (y - hit.y - hit.dy * bt) / rad;
      const d = Math.sqrt(best), side = hit.dx * ny - hit.dy * nx < 0 ? -d : d;
      const n = Math.sqrt(1 - best);
      return kind === "function" ? paint(nx, ny, n, along, side, x, y, rad) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, paint) { tube([[x0, y0], [x1, y1]], r0, r1, paint); }
  // 多角形。縁から bevel 以内は面取りの陰影。fn(x,y,light)
  function poly(p, paint, bevel) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const kind = typeof paint, bv = bevel === undefined ? 1.6 : bevel, w = e - a || 1, h = f - b || 1;
    let area2 = 0;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) area2 += p[j][0] * p[i][1] - p[i][0] * p[j][1];
    const turn = area2 > 0 ? 1 : -1;
    // 辺の値は先に求めておく（毎コマの計算を軽くする）
    const ed = [];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
      ed.push({ x: p[j][0], y: p[j][1], dx, dy, inv: 1 / L2, y1: p[i][1], ex: turn * dy / L, ey: -turn * dx / L });
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        if ((o.y1 > y) !== (o.y > y) && x < o.dx * (y - o.y) / o.dy + o.x) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return paint;
      let best = bv * bv, ex = 0, ey = 0;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = x - o.x - o.dx * t, qy = y - o.y - o.dy * t, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = o.ex; ey = o.ey; }
      }
      let v = 0.62 - (x - a) / w * 0.16 - (y - b) / h * 0.2 + 0.12;
      if (best < bv * bv) v += (-0.5 * ex - 0.75 * ey) * 0.34 * (1 - Math.sqrt(best) / bv * 0.5);
      return kind === "function" ? paint(x, y, v) : T(paint, v + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 16bit の rect と同じ範囲の角丸箱
  function box(x, y, w, h, paint, r, bevel) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const rr = Math.min(r || 0, w / 2, h / 2), pts = [];
    if (!rr) pts.push([x0, y0], [x1, y0], [x1, y1], [x0, y1]);
    else for (const [cx, cy, s] of [[x1 - rr, y0 + rr, 3], [x1 - rr, y1 - rr, 0], [x0 + rr, y1 - rr, 1], [x0 + rr, y0 + rr, 2]])
      for (let k = 0; k <= 3; k++) { const q = (s + k / 3) * Math.PI / 2; pts.push([cx + Math.cos(q) * rr, cy + Math.sin(q) * rr]); }
    poly(pts, paint, bevel);
  }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= m; i++) dot(x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m, c, k);
  }
  function dot(x, y, c, k) {
    const s = k || 1, dx = x - OX, dy = y - OY;
    const X = Math.round((OX + TX + dx * CA - dy * SA + O + 0.5) * Z - s / 2);
    const Y = Math.round((OY + TY + dx * SA + dy * CA + O + 0.5) * Z - s / 2);
    for (let j = Y; j < Y + s; j++) for (let i = X; i < X + s; i++) {
      if (i < 2 || j < 2 || i > size - 3 || j > size - 3) continue;
      g[j * size + i] = c;
      if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
    }
  }
  function ink(c) { return pack((14 + (c & 255) * 0.24) | 0, (8 + ((c >> 8) & 255) * 0.19) | 0, (24 + ((c >> 16) & 255) * 0.24) | 0); }
  // 別の層に描く
  function draw(fn) {
    const top = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    const prev = g, a = bx0, b = by0, c = bx1, d = by1;
    g = top; depth++; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    depth--; g = prev;
    const res = { d: top, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    bx0 = a; by0 = b; bx1 = c; by1 = d;
    return res;
  }
  // 層を重ねる。下の絵との境目には縁取り
  function merge(L, sx, sy, edge) {
    const top = L.d;
    for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
      const Y = y + sy;
      if (Y < 2 || Y > size - 3) continue;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const X = x + sx;
        if (X < 2 || X > size - 3) continue;
        const i = y * size + x, j = Y * size + X, c = top[i];
        if (c) g[j] = c;
        else if (edge !== 0 && g[j] && (top[i - 1] || top[i + 1] || top[i - size] || top[i + size])) g[j] = edge || ink(g[j]);
        else continue;
        if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
      }
    }
  }
  function wipe(L) { for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1); }
  function layer(fn, edge) {
    const L = draw(fn);
    if (L.x1 < 0) return;
    merge(L, 0, 0, edge);
    wipe(L);
  }
  // 動かない部品は一度だけ描いて保存する
  function bake(fn) {
    const L = draw(fn), keep = { d: new Uint32Array(size * size), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
    for (let y = L.y0; y <= L.y1; y++) keep.d.set(L.d.subarray(y * size + L.x0, y * size + L.x1 + 1), y * size + L.x0);
    if (L.x1 >= 0) wipe(L);
    return keep;
  }
  function stamp(L, dx, dy, edge) { merge(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }

  // ここから下は縁取りの後に重ねる効果
  function px(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function X(x) { return Math.round((x + O + 0.5) * Z); }
  function glint(x, y, c, k) {
    const s = k || 2, a = X(x) - (s >> 1), b = X(y) - (s >> 1);
    post.push(() => { for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) px(a + i, b + j, c); });
  }
  function pline(x0, y0, x1, y1, c, k) {
    const s = k || 2, ax = X(x0), ay = X(y0), dx = X(x1) - ax, dy = X(y1) - ay;
    const m = Math.max(1, Math.abs(dx), Math.abs(dy));
    post.push(() => {
      for (let i = 0; i <= m; i++) {
        const x = Math.round(ax + dx * i / m), y = Math.round(ay + dy * i / m);
        for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) px(x + u - (s >> 1), y + v - (s >> 1), c);
      }
    });
  }
  // 煙や泡などの丸いかたまり
  function puff(cx, cy, r, ramp, hollow) {
    const a = (cx + O + 0.5) * Z, b = (cy + O + 0.5) * Z, q = r * Z;
    post.push(() => {
      for (let y = Math.floor(b - q); y <= b + q; y++) for (let x = Math.floor(a - q); x <= a + q; x++) {
        const nx = (x + 0.5 - a) / q, ny = (y + 0.5 - b) / q, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        PX = x; PY = y;
        if (hollow) {
          if (d > 0.62) px(x, y, T(ramp, 0.55 - nx * 0.25 - ny * 0.3));
          else if (nx < -0.15 && ny < -0.15 && d > 0.2 && d < 0.45) px(x, y, C.W);
        } else px(x, y, T(ramp, 0.66 - nx * 0.22 - ny * 0.34 + nz(x * 5, y * 5) * 0.25));
      }
    });
  }
  function sparkle(x, y, r, c, c2) {
    const a = X(x), b = X(y), m = Math.round(r * Z);
    post.push(() => {
      for (let k = 1; k <= m; k++) {
        const col = k > m * 0.6 ? (c2 || c) : c;
        px(a - k, b, col); px(a + k, b, col); px(a, b - k, col); px(a, b + k, col);
        if (k <= m * 0.35) { px(a - k, b - k, c); px(a + k, b - k, c); px(a - k, b + k, c); px(a + k, b + k, c); }
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(a + i, b + j, C.W);
    });
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const r = [];
    for (let i = 0; i <= k; i++) r.push(bez(a, b, c, i / k));
    return r;
  }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        out[i] = n ? ink(n) : 0;
      }
    }
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  const horse = [
    "............##....", "...........####...", "..........######..", "..........###.###.", ".##......####.....", "###.#########.....",
    "#.###########.....", "..###########.....", "..##########......", "..###....####.....", ".##.##...##..##...", ".#...##..#....##..", "##...#...##......."];
  const boat = [
    "........#.........", "........##........", "......#.###.......", ".....##.####......", "....###.#####.....", "...####.######....",
    "..#####.#######...", "........#.........", "##################", ".################.", "..##############..", "...############...", ".................."];
  // 影絵は斜めの角を補って滑らかに拡大する
  const bit = (art, i, j) => (i >= 0 && i < 18 && j >= 0 && j < 13 && art[j][i] === "#" ? 1 : 0);
  const shadow = (art, u, v) => {
    const a = u - 0.5, b = v - 0.5, i = Math.floor(a), j = Math.floor(b), fx = a - i, fy = b - j;
    const s = (bit(art, i, j) * (1 - fx) + bit(art, i + 1, j) * fx) * (1 - fy) + (bit(art, i, j + 1) * (1 - fx) + bit(art, i + 1, j + 1) * fx) * fy;
    return s > 0.46;
  };
  const wood = R("fghij"), gold = R("mnop"), paperL = R("RTUop"), paperS = R("QRTU"), silk = R("abcde");
  const frameL = bake(() => {
    layer(() => ell(34, 7, 3.2, 3.2, (nx, ny) => {
      const d = Math.hypot(nx, ny);
      return d < 0.42 ? 0 : T(gold, 0.6 - (nx + ny) * 0.4);
    }));
    layer(() => {
      poly([[9, 20], [18, 12], [50, 12], [59, 20], [55, 22], [13, 22]], (x, y, v) => T(wood, v * 0.6 + grain(x, y) * 0.8), 1.4);
      poly([[18, 12], [50, 12], [53, 15], [15, 15]], (x, y, v) => T(wood, v * 0.5 + 0.4 + grain(x, y) * 0.7), 0.8);
      line(21, 13.6, 20, 21, C.f, 2); line(47, 13.6, 48, 21, C.f, 2); line(34, 15.4, 34, 21, C.f);
      box(27, 9, 15, 4, (x, y, v) => T(wood, v * 0.8 + grain(x, y) * 0.7), 0.8, 1);
      box(30, 10.4, 9, 1.4, gold, 0.4);
    });
    layer(() => {
      tube([[9, 20], [6, 17], [7, 13.6]], 1.6, 1, wood);
      tube([[59, 20], [62, 17], [61, 13.6]], 1.6, 1, wood);
      ell(7, 13.4, 1.3, 1.3, gold); ell(61, 13.4, 1.3, 1.3, gold);
    });
    layer(() => box(12, 20, 45, 1.4, gold, 0, 0.5));
    layer(() => {
      poly([[11, 47], [57, 47], [52, 54], [16, 54]], (x, y, v) => T(wood, v * 0.62 + grain(x, y * 1.4) * 0.8), 1.6);
      box(11, 47, 47, 2, (x, y, v) => T(wood, v * 0.6 + 0.4 + grain(x, y)), 0.6, 0.8);
      box(21, 50, 27, 2, (x, y) => T(gold, 0.6 + Math.sin(x * 2.2) * 0.24 - (y - 50) * 0.12), 0.5);
    });
  });
  function scene(f) {
    const flick = [0, 1, 0, 0, 1, 1, 0, 1][Math.floor(f / 2) % 8];
    const sil = (u, y) => {
      const m = ((u + f) % 48 + 48) % 48;
      const row = y - 26.5;
      if (row < 0 || row >= 13) return false;
      if (m >= 3 && m < 21) return shadow(horse, m - 3, row);
      if (m >= 27 && m < 45) return shadow(boat, m - 27, row);
      return false;
    };
    layer(() => box(13, 20, 43, 29, (x, y) => {
      const d = x - 34, a = Math.abs(d);
      const u = a <= 13 ? d : Math.sign(d) * (13 + (a - 13) * 2);
      const fibre = nz(PX * 4 + PY, PY * 2) * 0.16 + (hash(PX >> 1, PY) > 0.93 ? 0.08 : 0);
      const r = Math.sqrt(d * d * 0.64 + (y - 34) * (y - 34)) + (flick ? -1.5 : 0);
      let v = 0.92 - r * 0.028 + fibre;
      if (y >= 23 && y < 45 && sil(u + 12, y - 2)) return T(R("fgh"), (a > 13 ? 0.45 : 0.18) + r * 0.012 + fibre);
      if (y < 23.6 || y > 46.4) v -= 0.14;
      if (a > 13) return T(paperS, v + (d < 0 ? 0.08 : -0.1) - (a - 13) * 0.012);
      return T(paperL, v + 0.04);
    }, 0, 0));
    for (const x of [13, 20.4, 47.6, 55]) {
      box(x - 0.2, 20.6, 1.4, 27.8, (lx, ly) => T(wood, (lx < x + 0.3 ? 0.6 : 0.28) + grain(ly, lx) * 0.6), 0, 0);
    }
    for (const y of [22.4, 45.6]) for (let x = 15; x <= 53; x += 2.4) if (x < 19.6 || x > 22 && x < 46.6 || x > 49) dot(x, y, C.h, 2);
    stamp(frameL);
    const sw = Math.round(Math.sin(TAU * f / 48) * 2 * Z) / Z;
    layer(() => {
      line(34, 54, 34 + sw, 57, C.n, 3);
      ell(34 + sw, 57, 2.5, 2.1, gold);
      poly([[32 + sw, 58], [36 + sw, 58], [38 + sw * 1.5, 63], [30 + sw * 1.5, 63]], (x, y) => {
        const u = (x - 34 - sw * (1 + (y - 58) * 0.1));
        return T(silk, 0.6 - u * 0.07 + (Math.sin(u * 4.6) > 0.5 ? 0.2 : -0.08) - (y - 58) * 0.02);
      }, 0);
      box(32 + sw, 58, 4.4, 1.2, gold, 0.3);
    });
    const k = flick ? 1 : 0;
    for (const [x, y] of [[6, 31], [61, 31], [7, 43], [60, 43]]) {
      pline(x + (x < 34 ? -k : k), y, x + (x < 34 ? 2 - k : -2 + k), y, C.U, 2);
      glint(x + (x < 34 ? 1 : -1), y - 2.4 + k, C.p, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    fb.fill(0);
    post.length = 0;
    xf();
    scene(f);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return revolving_lantern_hi;
},
function(){
const crumhorn_hi = (() => {
  const S = 72;
  const size = 164, N = 48, Z = size / S, O = (S - 68) / 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size);
  let g = fb, depth = 0, PX = 0, PY = 0;
  let bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const pool = [], post = [], cache = [];

  const PAL = { K: "251728", k: "3a2b47", l: "5a4a6c", W: "ffffff", x: "ff9a8a",
    a: "6e0f1e", b: "a3162a", c: "d02432", d: "ec3d3c", e: "ff6a58",
    f: "4a2320", g: "733828", h: "9c5434", i: "c47a45", j: "e3a566",
    m: "8a5412", n: "cf8d1e", o: "ffcb3d", p: "fff09a",
    s: "c9a98f", t: "ecd2b8", u: "fff0de", v: "fffaf2",
    1: "14453d", 2: "1f6e4a", 3: "3a9a4c", 4: "72c24e", 5: "bde66a",
    6: "1d2f6b", 7: "2a55a8", 8: "3f86d6", 9: "6fbcf0", 0: "c2ecff",
    A: "2e3346", B: "545c76", C: "8893b6", D: "b9c4de", E: "e6eefc",
    Q: "a8401c", R: "e06a22", T: "ff9c32", U: "ffc46a",
    M: "a85f4a", N: "d98e68", O: "f4b78a", P: "ffd9b3",
    V: "3a2358", X: "623a8c", Y: "9560c0", Z: "c99ae8" };
  const C = {};
  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  for (const key in PAL) {
    const n = parseInt(PAL[key], 16);
    C[key] = pack(n >> 16, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    const q = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(((a & 255) + ((b & 255) - (a & 255)) * q + 0.5) | 0,
      (((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * q + 0.5) | 0,
      (((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * q + 0.5) | 0);
  }
  // 暗から明へ並べた色を28段に補間する
  function R(keys) {
    const src = keys.split("").map(q => C[q]);
    src.unshift(mix(src[0], C.K, 0.45));
    src.push(mix(src[src.length - 1], C.W, 0.4));
    const r = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const q = i / 27 * (src.length - 1), j = Math.min(src.length - 2, q | 0);
      r[i] = mix(src[j], src[j + 1], q - j);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 現在の画素位置で誤差拡散ふうに段階色を選ぶ
  function T(r, v) {
    const q = (v * 27 + BAYER[((PY & 3) << 2) | (PX & 3)] / 16) | 0;
    return r[q < 0 ? 0 : q > 27 ? 27 : q];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const NZ = new Float32Array(16384);
  (function () {
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      let v = 0;
      for (let o = 0, s = 16, w = 0.55; o < 3; o++, s >>= 1, w *= 0.6) {
        const m = 128 / s, xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi;
        const a = hash(xi + o * 57, yi), b = hash((xi + 1) % m + o * 57, yi);
        const c = hash(xi + o * 57, (yi + 1) % m), d = hash((xi + 1) % m + o * 57, (yi + 1) % m);
        v += w * ((a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy - 0.5);
      }
      NZ[y * 128 + x] = v;
    }
  })();
  // 画素単位のなめらかな乱れ（およそ -0.5〜0.5）
  function nz(x, y) { return NZ[(((y | 0) & 127) << 7) | ((x | 0) & 127)]; }
  function lt(nx, ny, n) {
    const v = (-0.45 * nx - 0.55 * ny + 0.7 * n) * 0.74 + 0.23;
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  // 木目（u:木目の流れる向き v:直交方向、いずれも設計座標）
  function grain(u, v) {
    const w = nz(u * 5, v * 21);
    return (Math.sin(v * 4.6 + w * 7 + u * 0.12) > 0.82 ? -0.15 : 0) + w * 0.2;
  }
  function rough(k) { return nz(PX * 2.3, PY * 2.3) * k + (hash(PX, PY) > 0.93 ? -k * 0.5 : 0); }
  function weave() { return ((PX + PY) & 1 ? 0.035 : -0.035) + ((PY % 3) === 0 ? -0.05 : 0); }

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // 設計座標は16bit版と同じ。範囲内の画素ごとに fn が色を返す（0は透明）
  function area(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor((a + O + 0.5) * Z)), xb = Math.min(size - 3, Math.ceil((e + O + 0.5) * Z));
    const ya = Math.max(2, Math.floor((b + O + 0.5) * Z)), yb = Math.min(size - 3, Math.ceil((f + O + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - O - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - 0.5 - OX - TX;
        PX = x; PY = y;
        const c = fn(OX + dx * CA + dy * SA, OY - dx * SA + dy * CA);
        if (c) {
          g[y * size + x] = c;
          if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
        }
      }
    }
  }
  // 楕円。paint は段階色 / 単色 / fn(nx,ny,nz,x,y)
  function ell(cx, cy, rx, ry, paint) {
    const kind = typeof paint;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (kind === "number") return paint;
      const n = Math.sqrt(1 - d);
      return kind === "function" ? paint(nx, ny, n, x, y) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 太さが変わる折れ線の筒。fn(nx,ny,nz,along,side,x,y)
  function tube(pts, r0, r1, paint) {
    const m = pts.length - 1, len = [0], kind = typeof paint;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const q = pts[i];
      if (i) len.push(len[i - 1] + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]));
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const total = len[m] || 1, M = Math.max(r0, r1), sg = [];
    for (let i = 0; i < m; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1];
      sg.push({ x: p[0], y: p[1], dx, dy, inv: 1 / (dx * dx + dy * dy || 1), s: len[i], ds: len[i + 1] - len[i],
        a: Math.min(p[0], q[0]) - M, b: Math.min(p[1], q[1]) - M, e: Math.max(p[0], q[0]) + M, f: Math.max(p[1], q[1]) + M });
    }
    const dr = (r1 - r0) / total;
    area(a - M, b - M, e + M, f + M, (x, y) => {
      let best = 1, hit = null, bt = 0;
      for (let i = 0; i < m; i++) {
        const o = sg[i];
        if (x < o.a || x > o.e || y < o.b || y > o.f) continue;
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - o.x - o.dx * t, ey = y - o.y - o.dy * t, r = r0 + dr * (o.s + o.ds * t);
        const d = (ex * ex + ey * ey) / (r * r);
        if (d < best) { best = d; hit = o; bt = t; }
      }
      if (!hit) return 0;
      if (kind === "number") return paint;
      const along = hit.s + hit.ds * bt, rad = r0 + dr * along;
      const nx = (x - hit.x - hit.dx * bt) / rad, ny = (y - hit.y - hit.dy * bt) / rad;
      const d = Math.sqrt(best), side = hit.dx * ny - hit.dy * nx < 0 ? -d : d;
      const n = Math.sqrt(1 - best);
      return kind === "function" ? paint(nx, ny, n, along, side, x, y, rad) : T(paint, lt(nx, ny, n) + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, paint) { tube([[x0, y0], [x1, y1]], r0, r1, paint); }
  // 多角形。縁から bevel 以内は面取りの陰影。fn(x,y,light)
  function poly(p, paint, bevel) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const kind = typeof paint, bv = bevel === undefined ? 1.6 : bevel, w = e - a || 1, h = f - b || 1;
    let area2 = 0;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) area2 += p[j][0] * p[i][1] - p[i][0] * p[j][1];
    const turn = area2 > 0 ? 1 : -1;
    // 辺の値は先に求めておく（毎コマの計算を軽くする）
    const ed = [];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
      ed.push({ x: p[j][0], y: p[j][1], dx, dy, inv: 1 / L2, y1: p[i][1], ex: turn * dy / L, ey: -turn * dx / L });
    }
    area(a, b, e, f, (x, y) => {
      let inside = false;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        if ((o.y1 > y) !== (o.y > y) && x < o.dx * (y - o.y) / o.dy + o.x) inside = !inside;
      }
      if (!inside) return 0;
      if (kind === "number") return paint;
      let best = bv * bv, ex = 0, ey = 0;
      for (let i = 0; i < ed.length; i++) {
        const o = ed[i];
        let t = ((x - o.x) * o.dx + (y - o.y) * o.dy) * o.inv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = x - o.x - o.dx * t, qy = y - o.y - o.dy * t, d = qx * qx + qy * qy;
        if (d < best) { best = d; ex = o.ex; ey = o.ey; }
      }
      let v = 0.62 - (x - a) / w * 0.16 - (y - b) / h * 0.2 + 0.12;
      if (best < bv * bv) v += (-0.5 * ex - 0.75 * ey) * 0.34 * (1 - Math.sqrt(best) / bv * 0.5);
      return kind === "function" ? paint(x, y, v) : T(paint, v + nz(PX * 3, PY * 3) * 0.08);
    });
  }
  // 16bit の rect と同じ範囲の角丸箱
  function box(x, y, w, h, paint, r, bevel) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x + w - 0.5, y1 = y + h - 0.5;
    const rr = Math.min(r || 0, w / 2, h / 2), pts = [];
    if (!rr) pts.push([x0, y0], [x1, y0], [x1, y1], [x0, y1]);
    else for (const [cx, cy, s] of [[x1 - rr, y0 + rr, 3], [x1 - rr, y1 - rr, 0], [x0 + rr, y1 - rr, 1], [x0 + rr, y0 + rr, 2]])
      for (let k = 0; k <= 3; k++) { const q = (s + k / 3) * Math.PI / 2; pts.push([cx + Math.cos(q) * rr, cy + Math.sin(q) * rr]); }
    poly(pts, paint, bevel);
  }
  // 細い線（太さは画素数）
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z));
    for (let i = 0; i <= m; i++) dot(x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m, c, k);
  }
  function dot(x, y, c, k) {
    const s = k || 1, dx = x - OX, dy = y - OY;
    const X = Math.round((OX + TX + dx * CA - dy * SA + O + 0.5) * Z - s / 2);
    const Y = Math.round((OY + TY + dx * SA + dy * CA + O + 0.5) * Z - s / 2);
    for (let j = Y; j < Y + s; j++) for (let i = X; i < X + s; i++) {
      if (i < 2 || j < 2 || i > size - 3 || j > size - 3) continue;
      g[j * size + i] = c;
      if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
    }
  }
  function ink(c) { return pack((14 + (c & 255) * 0.24) | 0, (8 + ((c >> 8) & 255) * 0.19) | 0, (24 + ((c >> 16) & 255) * 0.24) | 0); }
  // 別の層に描く
  function draw(fn) {
    const top = pool[depth] || (pool[depth] = new Uint32Array(size * size));
    const prev = g, a = bx0, b = by0, c = bx1, d = by1;
    g = top; depth++; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    depth--; g = prev;
    const res = { d: top, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    bx0 = a; by0 = b; bx1 = c; by1 = d;
    return res;
  }
  // 層を重ねる。下の絵との境目には縁取り
  function merge(L, sx, sy, edge) {
    const top = L.d;
    for (let y = L.y0 - 1; y <= L.y1 + 1; y++) {
      const Y = y + sy;
      if (Y < 2 || Y > size - 3) continue;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const X = x + sx;
        if (X < 2 || X > size - 3) continue;
        const i = y * size + x, j = Y * size + X, c = top[i];
        if (c) g[j] = c;
        else if (edge !== 0 && g[j] && (top[i - 1] || top[i + 1] || top[i - size] || top[i + size])) g[j] = edge || ink(g[j]);
        else continue;
        if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
      }
    }
  }
  function wipe(L) { for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1); }
  function layer(fn, edge) {
    const L = draw(fn);
    if (L.x1 < 0) return;
    merge(L, 0, 0, edge);
    wipe(L);
  }
  // 動かない部品は一度だけ描いて保存する
  function bake(fn) {
    const L = draw(fn), keep = { d: new Uint32Array(size * size), x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
    for (let y = L.y0; y <= L.y1; y++) keep.d.set(L.d.subarray(y * size + L.x0, y * size + L.x1 + 1), y * size + L.x0);
    if (L.x1 >= 0) wipe(L);
    return keep;
  }
  function stamp(L, dx, dy, edge) { merge(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), edge); }

  // ここから下は縁取りの後に重ねる効果
  function px(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function X(x) { return Math.round((x + O + 0.5) * Z); }
  function glint(x, y, c, k) {
    const s = k || 2, a = X(x) - (s >> 1), b = X(y) - (s >> 1);
    post.push(() => { for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) px(a + i, b + j, c); });
  }
  function pline(x0, y0, x1, y1, c, k) {
    const s = k || 2, ax = X(x0), ay = X(y0), dx = X(x1) - ax, dy = X(y1) - ay;
    const m = Math.max(1, Math.abs(dx), Math.abs(dy));
    post.push(() => {
      for (let i = 0; i <= m; i++) {
        const x = Math.round(ax + dx * i / m), y = Math.round(ay + dy * i / m);
        for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) px(x + u - (s >> 1), y + v - (s >> 1), c);
      }
    });
  }
  // 煙や泡などの丸いかたまり
  function puff(cx, cy, r, ramp, hollow) {
    const a = (cx + O + 0.5) * Z, b = (cy + O + 0.5) * Z, q = r * Z;
    post.push(() => {
      for (let y = Math.floor(b - q); y <= b + q; y++) for (let x = Math.floor(a - q); x <= a + q; x++) {
        const nx = (x + 0.5 - a) / q, ny = (y + 0.5 - b) / q, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        PX = x; PY = y;
        if (hollow) {
          if (d > 0.62) px(x, y, T(ramp, 0.55 - nx * 0.25 - ny * 0.3));
          else if (nx < -0.15 && ny < -0.15 && d > 0.2 && d < 0.45) px(x, y, C.W);
        } else px(x, y, T(ramp, 0.66 - nx * 0.22 - ny * 0.34 + nz(x * 5, y * 5) * 0.25));
      }
    });
  }
  function sparkle(x, y, r, c, c2) {
    const a = X(x), b = X(y), m = Math.round(r * Z);
    post.push(() => {
      for (let k = 1; k <= m; k++) {
        const col = k > m * 0.6 ? (c2 || c) : c;
        px(a - k, b, col); px(a + k, b, col); px(a, b - k, col); px(a, b + k, col);
        if (k <= m * 0.35) { px(a - k, b - k, c); px(a + k, b - k, c); px(a - k, b + k, c); px(a + k, b + k, c); }
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(a + i, b + j, C.W);
    });
  }
  function bez(a, b, c, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  function curve(a, b, c, k) {
    const r = [];
    for (let i = 0; i <= k; i++) r.push(bez(a, b, c, i / k));
    return r;
  }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        out[i] = n ? ink(n) : 0;
      }
    }
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
  }

  const bone = R("stuv"), wood = R("fghij"), pipe = R("ghhij"), gold = R("mnop"), skin = R("MNOOPP");
  const turned = (r, k) => (nx, ny, n, t, side) => T(r, lt(nx, ny, n) * 0.82 + k + (Math.abs(side + 0.42) < 0.12 ? 0.24 : 0) + nz(t * 2.2, side * 22) * 0.36 + (Math.sin(side * 9 + nz(t * 3, side * 30) * 5) > 0.85 ? -0.14 : 0));
  function scene(f) {
    const closed = Math.floor((f % 48) / 6);
    const bob = Math.round(Math.sin(TAU * f / 24));
    const cx = 30, cyb = 45 + bob, rad = 14;
    layer(() => {
      seg(16, 5 + bob, 16, 9 + bob, 2, 2.4, bone);
      seg(16, 9 + bob, 16, 18 + bob, 3.8, 4.4, turned(wood, 0));
      for (const y of [9.6, 11.4]) line(12.6, y + bob, 19.4, y + bob, C.f);
    });
    layer(() => {
      const pts = [[16, 18 + bob], [16, cyb]];
      for (let k = 1; k <= 10; k++) {
        const a = Math.PI - k * Math.PI / 10;
        pts.push([cx + Math.cos(a) * rad, cyb + Math.sin(a) * rad]);
      }
      pts.push([44, 37 + bob]);
      tube(pts, 4.6, 5, turned(pipe, 0));
    });
    layer(() => seg(44, 38 + bob, 44, 32 + bob, 5.2, 6.8, turned(wood, 0.04)));
    layer(() => ell(44, 32 + bob, 7.1, 3.1, (nx, ny) => T(gold, 0.6 - (nx + ny) * 0.34)));
    ell(44, 32 + bob, 4.9, 1.9, (nx, ny) => T(R("Kff"), 0.3 + ny * 0.3));
    for (const y of [17, 44]) layer(() => {
      box(11, y + bob, 11, 3, (x, ly) => {
        const u = (x - 16) / 5.6;
        return T(gold, lt(u, (ly - y - bob - 1) * 0.3, Math.sqrt(Math.max(0, 1 - u * u))) * 0.95 + (Math.abs(u + 0.4) < 0.12 ? 0.3 : 0));
      }, 0.8);
      line(11.4, y + 1 + bob, 20.8, y + 1 + bob, C.m);
    }, C.m);
    layer(() => {
      seg(28, 54 + bob, 28, 62 + bob, 1.4, 1.4, gold);
      ell(28, 62 + bob, 1.6, 1.6, gold);
    }, C.m);
    for (let k = 0; k < 6; k++) {
      const y = 22 + bob + k * 4;
      if (k < closed) {
        layer(() => {
          seg(15.4, y, 27, y + 1, 1.9, 2.2, (nx, ny, n) => T(skin, lt(nx, ny, n) * 0.66 + 0.28));
          line(19.6, y - 0.6, 19.8, y + 1.2, C.N);
        }, C.M);
        ell(15.2, y - 0.4, 1, 0.8, C.v);
      } else {
        ell(16, y, 1.9, 1.9, C.j);
        ell(16.2, y + 0.2, 1.4, 1.4, C.K);
        dot(16.6, y + 0.8, C.g);
      }
    }
    if (closed > 0) {
      const hyy = 24 + bob + Math.min(closed, 6) * 2;
      layer(() => {
        ell(29, hyy, 3.8, 3 + closed * 1.5, (nx, ny, n) => T(skin, lt(nx, ny, n) * 0.7 + 0.22));
        for (let k = 1; k < closed; k++) line(27.6, 23 + bob + k * 4, 30.4, 23.6 + bob + k * 4, C.N);
      }, C.M);
    }
    const note = (x, y, ramp, dbl) => {
      layer(() => {
        const head = (hx, hy) => ell(hx, hy, 2, 1.5, (nx, ny) => T(ramp, 0.6 - (nx + ny) * 0.34));
        const col = ramp[17];
        head(x + 0.4, y + 0.6);
        line(x + 2, y + 0.4, x + 2, y - 5.4, col, 3);
        if (dbl) {
          head(x + 6.8, y - 0.4);
          line(x + 8.4, y - 0.6, x + 8.4, y - 6.4, col, 3);
          seg(x + 2, y - 5.2, x + 8.4, y - 6.2, 0.9, 0.9, col);
        } else tube([[x + 2.2, y - 5.2], [x + 4.6, y - 3.8], [x + 4.4, y - 1.6]], 0.9, 0.35, col);
      }, C.K);
    };
    for (let k = 0; k < 3; k++) {
      const p = (f / 48 * 2 + k / 3) % 1;
      const x = 43 + p * 10 + Math.sin(p * 7 + k) * 3 - (k === 1 ? 7 : 0);
      const y = 27 - p * 19;
      note(Math.round(x), Math.round(y), [R("890"), R("nop"), R("dex")][k], k === 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    fb.fill(0);
    post.length = 0;
    xf();
    scene(f);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return crumhorn_hi;
}
]);
