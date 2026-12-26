window.pixelBatch("5751-hi",[
function(){
const stamina_bolt_hi = (() => {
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

  const gold = R("mnop"), steel = R("ABCD"), slot = R("Kkl"), lime = R("234");
  const bolt = [[37, 6], [20, 28], [31, 28], [25, 44], [48, 20], [36, 20], [45, 6]];
  const boltL = bake(() => {
    poly(bolt, (x, y, v) => T(gold, v * 0.6 + 0.05 + grain(y, x) * 0.2), 2);
    poly([[38, 7.5], [22.5, 27], [33, 27], [28.5, 38.5], [45, 21], [34, 21], [42.5, 7.5]], (x, y, v) => {
      const d = x + y * 0.6 - 49;
      let q = d < 0 ? 0.92 - y * 0.004 : 0.66 - d * 0.012;
      if (Math.abs(((x - y * 0.55) % 7 + 7) % 7 - 3) < 0.5) q += 0.08;
      return T(gold, q + (v - 0.55) * 0.5 + nz(PX * 2, PY * 2) * 0.09);
    }, 1.4);
    line(36.5, 9, 26, 23, C.W, 3);
    line(25, 24.5, 24, 25.8, C.W, 2);
    line(33, 29.5, 30, 36, C.p, 2);
  });
  const frameL = bake(() => {
    box(6, 49, 56, 13, (x, y, v) => T(steel, v + grain(x * 0.3, y * 3) * 0.35), 3, 1.8);
    box(8, 51, 52, 9, (x, y) => T(slot, 0.12 + (y - 50.5) * 0.035), 1.5, 0.1);
    line(9, 50.6, 58, 50.6, C.K);
    line(8, 60, 59, 60, C.D);
    for (const x of [6.8, 60.2]) for (const y of [50, 60]) { ell(x, y, 0.9, 0.9, steel); }
    for (let k = 0; k < 5; k++) {
      const x = 9 + k * 10;
      box(x, 52, 9, 7, (lx, ly) => T(slot, 0.45 - (ly - 52) * 0.04 + weave()), 1, 0.8);
    }
  });
  function scene(f) {
    const hop = [0, -2, -3, -2, 0, 0, -1, 0];
    let cells = 5, partial = 0, by = 0, lost = false;
    if (f >= 12 && f < 24) { cells = 4; lost = f < 18; }
    else if (f >= 24 && f < 40) { cells = 4; partial = Math.floor((f - 23) / 2); }
    if (f >= 40 || f < 8) by = hop[f % 8];
    const full = cells === 5;
    stamp(boltL, 0, by);
    if (full) {
      const s = (f * 3) % 48;
      layer(() => area(20, 6 + by, 48, 44 + by, (x, y) => {
        const d = x + (y - by) * 0.7 - 30 - s * 1.2;
        const i = PY * size + PX;
        return d > 0 && d < 2 && fb[i] && fb[i] !== C.K ? mix(fb[i], C.W, 0.6) : 0;
      }), 0);
    }
    const gy = full ? Math.round(by / 2) : 0;
    stamp(frameL, 0, gy);
    for (let k = 0; k < 5; k++) {
      const x = 9 + k * 10;
      const w = k < cells ? 9 : k === cells ? Math.min(9, partial) : 0;
      const flash = lost && k === 4;
      if (w > 0 || flash) {
        box(x, 52 + gy, flash ? 9 : w, 7, (lx, ly) => {
          const q = (ly - 51.5 - gy) / 7;
          let v = q < 0.3 ? 0.88 - q * 0.3 : q < 0.72 ? 0.7 - q * 0.1 : 0.44;
          if (((lx + ly * 0.8) % 5 + 5) % 5 < 1.1) v += 0.07;
          if (flash) return T(gold, f % 2 ? v - 0.3 : v + 0.2);
          return T(gold, v);
        }, 1, 0.8);
        if (w > 3) line(x + 0.6, 52.3 + gy, x + 3.4, 52.3 + gy, C.W, 2);
        if (w > 5) dot(x + 6, 52.4 + gy, C.W, 2);
      }
      if (w > 0 && w < 9) line(x + w - 0.6, 52 + gy, x + w - 0.6, 58 + gy, C.W, 2);
    }
    if (lost) {
      const d = f - 12;
      puff(52 + d, 47 - d, 1.6, gold);
      puff(57 - d * 0.3, 46 - d * 1.3, 1.1, gold);
      glint(48 + d * 0.6, 46 - d * 1.6, C.p, 3);
    }
    const tw = Math.floor(f / 4) % 3;
    if (full) {
      sparkle(13, 16 + tw * 2, tw === 1 ? 3.2 : 2.2, C.p, C.o);
      sparkle(55, 30 - tw * 2, tw === 2 ? 3.2 : 2.2, C.p, C.o);
      sparkle(53, 8 + tw, 1.4, C.p);
    } else {
      sparkle(14, 36, tw === 0 ? 2 : 1.2, C.p, C.o);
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
return stamina_bolt_hi;
},
function(){
const sauna_hut_hi = (() => {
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

  const water = R("6789"), wood = R("fghij"), black = R("KklB"), metal = R("ABCD"), roof = R("ABCD"), warm = R("nop"), mist = R("DEW"), smoke = R("CDE");
  const baseL = bake(() => {
    ell(34, 57, 29, 6, (nx, ny, n, x, y) => {
      let v = 0.42 - ny * 0.12 + nz(x * 4, y * 22) * 0.45;
      if (Math.abs(x - 24) < 7 && y > 55 && (PY & 3) === 0) return T(warm, 0.35 + nz(x * 9, y * 9) * 0.5);
      return T(water, v);
    });
    for (const x of [14, 30, 46, 56]) box(x, 52, 3, 9, (lx, ly, v) => T(wood, v * 0.4 + grain(ly, lx) - (ly > 58 ? 0.2 : 0)), 0.8);
  });
  const hutL = bake(() => {
    layer(() => {
      box(7, 49, 55, 5, (x, y, v) => {
        const u = ((x - 7) % 7 + 7) % 7;
        return T(wood, (y < 50 ? 0.82 : y > 52.4 ? 0.3 : 0.55) + grain(y * 2, x * 0.5) - (u < 0.5 ? 0.3 : 0));
      }, 0, 0.8);
      for (let x = 10; x < 62; x += 7) dot(x, 50.6, C.f, 2);
    });
    layer(() => {
      box(39, 12, 7, 14, (x, y) => T(metal, 0.82 - Math.abs(x - 40.6) * 0.12 - ((y % 4) < 0.45 ? 0.2 : 0) + rough(0.12)), 0.5);
      box(38, 10, 9, 3, metal, 1);
    });
    layer(() => {
      poly([[13, 49], [13, 29], [30, 16.5], [48, 29], [48, 49]], (x, y) => {
        const u = ((x - 13) % 4.4 + 4.4) % 4.4;
        let v = (u < 0.55 ? 0.06 : u < 1.4 ? 0.56 : 0.34) + grain(y, x * 1.4) * 0.8 - (x > 40 ? 0.08 : 0);
        if (y < 30 - Math.max(0, x < 30 ? (x - 14) : (47 - x)) * 0.62 + 6) v -= 0.14;
        return T(black, v);
      }, 1);
      for (let x = 17; x < 47; x += 4.4) { dot(x, 47, C.l, 2); }
    });
    layer(() => {
      for (const [a, b, s] of [[[7, 32], [30, 15.5], 1], [[30, 15.5], [54, 32], 0]]) {
        tube([a, b], 2.9, 2.9, (nx, ny, n, t, side, x, y) => {
          const sh = ((t % 3.6) + 3.6) % 3.6;
          return T(roof, lt(nx, ny, n) * 0.7 + (s ? 0.18 : 0) - (sh < 0.45 ? 0.3 : 0) + (sh < 1.4 ? 0.08 : 0) + rough(0.14));
        });
      }
    });
    layer(() => {
      ell(23, 37, 7.2, 7.2, (nx, ny, n, x, y) => {
        const d = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
        return T(wood, 0.55 - (nx + ny) * 0.28 + (d > 0.88 ? -0.15 : 0) + (((a * 4) % 3.14 + 3.14) % 3.14 < 0.16 ? -0.3 : 0) + nz(PX * 4, PY * 4) * 0.2);
      });
    });
    ell(23, 37, 4.9, 4.9, (nx, ny) => T(warm, 0.95 - Math.hypot(nx + 0.25, ny + 0.3) * 0.55));
    line(23, 32.3, 23, 41.7, C.g, 3);
    line(18.3, 37, 27.7, 37, C.g, 3);
    line(23.4, 32.5, 23.4, 41.5, C.i);
    line(19.6, 35.4, 21.4, 33.6, C.W, 2);
    layer(() => {
      box(34, 32, 11, 17, (x, y, v) => {
        const u = ((x - 33.5) % 2.8 + 2.8) % 2.8;
        return T(wood, v * 0.75 + grain(y, x) - (u < 0.45 ? 0.28 : 0));
      }, 0.6, 1.2);
      for (const y of [35.6, 44.6]) { box(34, y, 11, 1.4, black, 0.4); for (const x of [35, 39, 43]) dot(x, y + 0.2, C.C, 2); }
      box(42, 39.5, 1.6, 3.4, warm, 0.6);
    });
    layer(() => {
      box(52, 43, 6, 6.4, (x, y) => {
        const u = (x - 54.5) / 3.4;
        return T(wood, 0.82 - (u + 0.4) * (u + 0.4) * 0.45 - (((x - 51.5) % 1.5) < 0.4 ? 0.18 : 0));
      }, 1);
      box(52, 44.4, 6, 1, black);
      box(52, 47.6, 6, 1, black);
      line(52.4, 42.4, 57.2, 42.4, C.j, 2);
    });
  });
  function scene(f) {
    const t = f / 48;
    stamp(baseL);
    for (let k = 0; k < 9; k++) {
      const x = 8 + k * 6 + Math.round(2 * Math.sin(TAU * t * 2 + k));
      const y = 55.6 + (k % 3) * 2.2;
      line(x, y, x + 3.6, y, k % 2 ? C[9] : C[8]);
      line(x + 1, y + 0.6, x + 2.4, y + 0.6, C[0]);
    }
    stamp(hutL);
    const gl = f % 8 < 4;
    line(45.4, 33, 45.4, 48, C.o, 4);
    line(45.4, gl ? 36 : 38, 45.4, gl ? 46 : 44, C.p, 2);
    line(46.4, 40, 46.4, 43, C.n);
    for (let k = 0; k < 3; k++) {
      const p = (t * 2 + k / 3) % 1;
      const x = 43 + p * 13 + Math.sin(p * 7) * 1.5, y = 9 - p * 4, r = 2 + Math.sin(p * Math.PI) * 2.2;
      puff(x, y, r, smoke);
      puff(x - r * 0.6, y + r * 0.35, r * 0.62, smoke);
      puff(x + r * 0.2, y - r * 0.45, r * 0.6, smoke);
    }
    for (let k = 0; k < 3; k++) {
      const p = (t * 3 + k / 3) % 1;
      const x = 47 + p * 8, y = 46 - p * 14 + Math.sin(p * 9 + k) * 1.2, r = 1 + Math.sin(p * Math.PI) * 1.8;
      puff(x, y, r, mist);
      puff(x + r * 0.7, y - r * 0.4, r * 0.55, mist);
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
return sauna_hut_hi;
},
function(){
const bandolier_hi = (() => {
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

  const leather = R("fghhi"), brass = R("mnop"), copper = R("QRTU"), hot = R("opW"), loop = R("fghi"), steel = R("ABCDE");
  function scene(f) {
    const ph = TAU * f / 48;
    const sway = Math.sin(ph) * 3;
    const A = [13, 11], B = [30 - sway, 40 + sway], D = [56, 55];
    const at = t => bez(A, B, D, t);
    const dir = t => {
      const p = at(t - 0.02), q = at(t + 0.02), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy);
      return [dx / l, dy / l];
    };
    layer(() => tube(curve(A, B, D, 12), 7.3, 7.3, (nx, ny, n, t, side, x, y) => {
      const q = Math.abs(side);
      if (q > 0.72 && q < 0.82 && ((t % 2.2) + 2.2) % 2.2 < 1.2) return T(brass, 0.55 - side * 0.2);
      return T(leather, 0.55 - side * 0.28 - (q > 0.88 ? 0.22 : 0) - (q > 0.66 && q < 0.86 ? 0.1 : 0) + nz(PX * 3.1, PY * 3.1) * 0.24);
    }));
    const lit = Math.floor(f / 4) % 8;
    for (let k = 0; k < 7; k++) {
      const t = 0.13 + k * 0.123;
      const p = at(t), d = dir(t), n = [d[1], -d[0]];
      const P = (s, o) => [p[0] + n[0] * s + d[0] * (o || 0), p[1] + n[1] * s + d[1] * (o || 0)];
      const on = k === lit;
      const metal = (r, shift) => (nx, ny, nz_, al, side) => T(r, (on ? 0.3 : 0) + shift + lt(nx, ny, nz_) * 0.8 + (Math.abs(side + 0.4) < 0.14 ? 0.28 : 0) - (Math.abs(side - 0.6) < 0.1 ? 0.12 : 0));
      layer(() => {
        tube([P(-5.6), P(4.4)], 2.35, 2.35, metal(on ? hot : brass, 0));
        tube([P(4.4), P(6.6)], 1.9, 1.7, metal(on ? brass : copper, -0.15));
        tube([P(6.6), P(9.4)], 1.6, 0.5, metal(on ? brass : copper, 0.05));
        tube([P(-6.2), P(-5.2)], 2.75, 2.75, metal(brass, -0.05));
        const a = P(4, -2), b = P(4, 2), c = P(-3.4, -2), e = P(-3.4, 2);
        line(a[0], a[1], b[0], b[1], C.m);
        line(c[0], c[1], e[0], e[1], C.m);
        const h0 = P(-4.4, -1), h1 = P(2.8, -1);
        line(h0[0], h0[1], h1[0], h1[1], on ? C.W : C.p);
      });
      layer(() => {
        const a = P(-1.7, -3), b = P(-1.7, 3), c = P(1.7, -3), e = P(1.7, 3);
        poly([a, b, e, c], (x, y, v) => T(loop, v * 0.75 + nz(PX * 3, PY * 3) * 0.22), 0.9);
        for (const s of [-1, 1]) for (const o of [-2.2, 2.2]) { const q = P(s, o); dot(q[0], q[1], C.j, 2); }
      }, C.f);
      if (on) { const q = P(3); sparkle(q[0], q[1], 2.6, C.p, C.o); }
    }
    const e = at(0.02), z = at(0.98);
    layer(() => {
      ell(e[0], e[1], 6.5, 6.5, (nx, ny, n) => {
        const d = Math.hypot(nx, ny);
        return T(brass, 0.55 - (nx * 0.4 + ny * 0.5) * (d > 0.62 ? 0.9 : -0.6) + (d > 0.88 || Math.abs(d - 0.6) < 0.06 ? -0.2 : 0) + nz(PX * 4, PY * 4) * 0.12);
      });
      ell(e[0], e[1], 3.2, 3.2, (nx, ny) => T(leather, 0.35 + (nx + ny) * 0.18 + nz(PX * 3, PY * 3) * 0.2));
      seg(e[0], e[1] - 5.6, e[0], e[1] + 1.4, 1, 1, brass);
    });
    layer(() => {
      ell(z[0], z[1], 5.2, 5.2, (nx, ny) => {
        const d = Math.hypot(nx, ny);
        if (d < 0.4) return T(steel, 0.12 + (nx + ny) * 0.2);
        return T(steel, 0.6 - (nx * 0.4 + ny * 0.55) + (d > 0.85 ? -0.18 : 0) + nz(PX * 5, PY * 2) * 0.15);
      });
      for (let k = 0; k < 4; k++) dot(z[0] + Math.cos(k * 1.571 + 0.8) * 3.4, z[1] + Math.sin(k * 1.571 + 0.8) * 3.4, C.A, 2);
    });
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
return bandolier_hi;
},
function(){
const tatzelwurm_hi = (() => {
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

  const skinS = R("12334"), belly = R("mnoop"), fur = R("ghiij"), furD = R("fghhi"), muzzle = R("stuv"), rock = R("ABCD"), moss = R("1234"), pink = R("cexx"), eyeR = R("3op");
  // 胴の筒にうろこを描く
  const scales = (nx, ny, n, t, side, x, y, rad) => {
    const u = t / 2.1, v = side * rad / 1.7;
    const row = Math.floor(v), uu = u + (row & 1) * 0.5;
    const du = uu - Math.floor(uu) - 0.5, dv = v - row - 0.5, d = Math.hypot(du * 1.1, dv);
    return T(skinS, lt(nx, ny, n) * 0.82 + (d > 0.52 ? -0.22 : du < -0.1 ? 0.13 : 0) + nz(PX * 3, PY * 3) * 0.1);
  };
  const rockL = bake(() => {
    const stone = (k) => (x, y, v) => T(rock, v * 0.7 + k + rough(0.22) + nz(x * 3, y * 4) * 0.3);
    poly([[6, 62], [9, 54], [19, 50], [28, 53], [34, 49], [46, 52], [55, 50], [61, 57], [62, 62]], stone(-0.05), 2.4);
    poly([[9, 55], [19, 51], [27, 54], [20, 57]], stone(0.24), 1);
    poly([[34, 50], [45, 53], [40, 57], [30, 54]], stone(0.12), 1);
    poly([[55, 51], [60, 57], [53, 56]], stone(0.12), 1);
    poly([[20, 57], [27, 54], [30, 61], [22, 61]], stone(-0.3), 1);
    poly([[45, 54], [53, 56], [50, 61], [42, 61]], stone(-0.3), 1);
    line(20, 57, 14, 61, C.k); line(40, 57, 37, 61, C.k); line(53, 56, 57, 62, C.k);
    for (const [x, y, rx] of [[12, 60, 4], [37, 60, 3], [49, 53, 2.6]]) {
      ell(x, y, rx, 1.5, (nx, ny, n) => T(moss, 0.55 - ny * 0.35 + nz(PX * 6, PY * 6) * 0.8));
    }
  });
  function scene(f) {
    const ph = TAU * f / 48;
    const rise = Math.round(2.5 + 2.5 * Math.cos(ph));
    const hy = 23 - rise;
    const hiss = f < 16 || f >= 44;
    const wag = Math.sin(ph * 2) * 2;
    layer(() => tube(curve([50, 56], [66, 50], [58 + wag, 40], 10), 5.5, 1.2, scales));
    layer(() => tube([[34, 48], [34, 44], [38, 38], [45, 36], [51, 39], [54, 46], [53, 54]], 6, 6, scales));
    layer(() => {
      tube(curve([36, 46], [22, 44], [23, hy + 9], 10), 6, 6, scales);
      tube(curve([33, 47], [21, 45], [21, hy + 10], 10), 2.3, 2.5, (nx, ny, n, t) => T(belly, lt(nx, ny, n) * 0.85 + 0.05 - (((t % 2.4) + 2.4) % 2.4 < 0.55 ? 0.28 : 0)));
    });
    // 頭
    const furry = (ramp, k) => (nx, ny, n, x, y) => {
      const strand = nz(PX * 5 - PY * 1.5, PY * 1.3 + PX * 0.4);
      return T(ramp, lt(nx, ny, n) * 0.78 + k + strand * 0.3);
    };
    layer(() => {
      poly([[11, hy - 3], [11, hy - 15.5], [20.5, hy - 8]], (x, y, v) => T(fur, v * 0.8 + nz(PX * 4, PY) * 0.2), 1.6);
      poly([[24.5, hy - 8], [34, hy - 15.5], [34, hy - 2]], (x, y, v) => T(furD, v * 0.8 + nz(PX * 4, PY) * 0.2), 1.6);
      poly([[12.8, hy - 6], [12.8, hy - 11.5], [17, hy - 8]], pink, 0.8);
      poly([[28, hy - 8], [32.2, hy - 11.5], [32.2, hy - 6]], pink, 0.8);
      ell(11.5, hy + 3, 3, 3.5, furry(fur, 0));
      ell(33.5, hy + 3, 3, 3.5, furry(furD, 0));
      ell(22.5, hy, 12, 10, furry(fur, 0.08));
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
        const bx = 22.5 + s * (10.4 - k * 0.5), by = hy + 2 + k * 2;
        seg(bx, by, bx + s * 3.2, by + 1.6, 1.1, 0.25, s < 0 ? fur : furD);
      }
    });
    for (const x of [19.4, 22.5, 25.6]) seg(x, hy - 9, x, x === 22.5 ? hy - 4.6 : hy - 6.4, 1, 0.3, C.g);
    ell(22.5, hy + 4.5, 6.6, 4.6, furry(muzzle, 0.12));
    for (const ex of [17, 28]) {
      ell(ex, hy - 1, 3.7, 3.3, C.K);
      ell(ex, hy - 1, 2.9, 2.6, (nx, ny) => T(eyeR, 0.66 + ny * 0.3 - Math.hypot(nx, ny) * 0.25));
      ell(ex, hy - 1, 0.7, 2.4, C.K);
      dot(ex - 1.3, hy - 2.1, C.W, 3);
      dot(ex + 1.2, hy + 0.2, C.p, 2);
    }
    line(13, hy - 6, 20, hy - 3.8, C.f, 3);
    line(32, hy - 6, 25, hy - 3.8, C.f, 3);
    ell(22.5, hy + 2.6, 1.7, 1.2, pink);
    if (hiss) {
      ell(22.5, hy + 6.7, 4.1, 3.3, C.K);
      ell(22.5, hy + 8.2, 2.5, 1.5, pink);
      line(22.5, hy + 7.4, 22.5, hy + 8.8, C.b);
      for (const [x, s] of [[20, 1], [25, -1]]) poly([[x - 0.8, hy + 3.8], [x + 0.8, hy + 3.8], [x + s * 0.3, hy + 7]], C.W);
      line(21.4, hy + 9.4, 21.8, hy + 8.6, C.W, 2); line(23.6, hy + 9.4, 23.2, hy + 8.6, C.W, 2);
      const k = Math.floor(f / 2) % 2;
      pline(8 - k, hy + 9, 5 - k, hy + 11, C.C, 3);
      pline(9 - k, hy + 13, 6 - k, hy + 16, C.C, 3);
      pline(37 + k, hy + 9, 41 + k, hy + 11, C.C, 3);
    } else {
      line(22.5, hy + 3.6, 22.5, hy + 5, C.g, 2);
      line(20, hy + 6, 22.5, hy + 5, C.g, 2);
      line(22.5, hy + 5, 25, hy + 6, C.g, 2);
    }
    for (const s of [-1, 1]) {
      for (const [x, y] of [[18.5, 4], [19, 5.4], [18, 6.4]]) dot(22.5 + s * (x - 16), hy + y - 0.4, C.h, 2);
      pline(22.5 + s * 7, hy + 3, 22.5 + s * 15.5, hy + 1, C.E, 1);
      pline(22.5 + s * 7, hy + 5, 22.5 + s * 14.5, hy + 6.2, C.E, 1);
    }
    // 短い前脚
    for (const [sx, qx] of [[21, 13], [27, 36]]) {
      layer(() => {
        tube([[sx, hy + 15], [qx, hy + 19]], 3.1, 2.7, scales);
        ell(qx, hy + 20.4, 3.8, 3.1, furry(fur, 0.05));
        for (const d of [-1.2, 1.2]) line(qx + d, hy + 21, qx + d, hy + 23, C.g);
      });
      for (const d of [-2.2, 0, 2.2]) pline(qx + d, hy + 23, qx + d, hy + 24, C.W);
    }
    stamp(rockL);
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
return tatzelwurm_hi;
},
function(){
const locksmith_hi = (() => {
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

  const brass = R("mnnoop"), steel = R("BCDE"), pants = R("66788"), shirt = R("12334"), vest = R("fghh"), boots = R("fgh"), skin = R("MNOOP"), hair = R("fghhi"), cap = R("67788"), floor = R("ABC"), pick = R("CDE");
  const floorL = bake(() => ell(34, 60, 28, 3.2, (nx, ny, n, x, y) => T(floor, 0.5 - ny * 0.25 + rough(0.2) - (((x + 3) % 9) < 0.5 ? 0.3 : 0))));
  const cloth = r => (nx, ny, n, t, side, x, y) => T(r, lt(nx, ny, n) * 0.85 + weave() + nz(x * 5 + y * 3, y * 9) * 0.22);
  const lockL = bake(() => {
    poly([[37, 29], [62, 29], [62, 52], [57, 59], [42, 59], [37, 52]], (x, y, v) => T(brass, v * 0.66 + grain(x, y) * 0.15), 2.6);
    poly([[39.5, 31.5], [59.5, 31.5], [59.5, 50], [55, 56], [44, 56], [39.5, 50]], (x, y, v) => {
      let q = 0.82 - (x - 39) * 0.009 - (y - 31) * 0.011 + nz(x * 3, y * 25) * 0.16;
      if (Math.abs(x + y * 0.7 - 66) < 1.6) q += 0.14;
      return T(brass, q + (v - 0.55) * 0.3);
    }, 1.2);
    for (const [x, y] of [[43.5, 36], [55.5, 36], [44.5, 52], [54.5, 52]]) {
      ell(x, y, 1.6, 1.6, C.m); ell(x - 0.2, y - 0.2, 1.1, 1.1, brass); line(x - 0.7, y + 0.4, x + 0.5, y - 0.8, C.m);
    }
    ell(49.5, 42.5, 5.8, 5.8, (nx, ny) => T(brass, 0.45 + (nx + ny) * (Math.hypot(nx, ny) > 0.75 ? -0.35 : 0.3)));
    ell(49.5, 42, 3.4, 3.4, C.K);
    poly([[48, 43], [51, 43], [53, 50.5], [46, 50.5]], C.K);
    line(46.4, 51.2, 52.8, 51.2, C.p);
  });
  function scene(f) {
    const open = f >= 28;
    const lift = !open ? 0 : f === 28 ? 3 : f === 29 ? 6 : f < 44 ? 5 : Math.max(0, 5 - (f - 43));
    const jig = f < 26 ? Math.round(Math.sin(f * Math.PI / 3)) : 0;
    stamp(floorL);
    layer(() => tube([[42, 33], [42, 20 - lift], [45, 15 - lift], [50, 13 - lift], [55, 15 - lift], [57, 20 - lift], [57, open ? 27 - lift : 33]], 2.6, 2.6,
      (nx, ny, n, t, side) => T(steel, lt(nx, ny, n) * 0.9 + (Math.abs(side + 0.35) < 0.14 ? 0.3 : 0) + nz(PX * 4, PY * 4) * 0.08)));
    stamp(lockL);
    // 脚
    layer(() => {
      tube([[16, 50], [10, 57]], 4.5, 3, cloth(pants));
      tube([[16, 49], [28, 49]], 4.5, 4, cloth(pants));
      tube([[28, 49], [27, 57]], 4, 3.2, cloth(pants));
      for (const x of [30, 10]) {
        ell(x, 58, 5.2, 3.1, (nx, ny, n) => T(boots, lt(nx, ny, n) * 0.95 + rough(0.15)));
        line(x - 4.4, 59.8, x + 4.4, 59.8, C.K, 2);
        line(x - 2, 56, x + 1, 55.8, C.j);
      }
      line(24, 47, 29, 52, C[6]);
    });
    // 胴
    layer(() => {
      tube([[16, 47], [24, 36]], 7, 7.5, cloth(shirt));
      poly([[20, 37], [29, 36], [28, 49], [18, 50]], (x, y, v) => T(vest, v * 0.85 + nz(PX * 3, PY * 3) * 0.2), 1.4);
      line(24, 38, 23, 48, C.f);
      for (const y of [40, 43]) dot(25, y, C.o, 2);
      box(19.6, 44.4, 8.4, 2, boots, 0.4);
      box(23, 44.2, 2.4, 2.4, brass, 0.4);
    });
    const sw = Math.round(Math.sin(TAU * f / 16) * 1.5);
    layer(() => ell(16, 48, 3.9, 3.9, (nx, ny) => {
      const d = Math.hypot(nx, ny);
      return d < 0.6 ? 0 : T(brass, 0.6 - (nx + ny) * 0.4);
    }));
    layer(() => {
      for (const [dx, len, r] of [[-3, 6, brass], [0, 8.4, steel], [3, 7, brass]]) {
        const tx = 16 + dx + sw, ty = 51 + len;
        seg(16 + dx * 0.5, 51.5, tx, ty, 0.7, 0.7, r);
        ell(16 + dx * 0.6 + sw * 0.15, 52.4, 1.4, 1.4, r);
        box(tx + 0.4, ty - 1.6, 1.8, 1, r);
        box(tx + 0.4, ty, 1.4, 0.9, r);
      }
    });
    // 頭
    const locks = (r, k) => (nx, ny, n) => T(r, lt(nx, ny, n) * 0.8 + k + nz(PX * 6 + PY * 2, PY * 1.6) * 0.34);
    layer(() => {
      ell(28, 28, 10, 9.5, skin);
      ell(26, 22, 11, 6, locks(hair, 0));
      ell(19.5, 27, 4, 6, locks(hair, 0));
      ell(27, 19, 9, 4.5, (nx, ny, n) => T(cap, lt(nx, ny, n) * 0.9 + weave()));
      box(27, 20, 14, 3, cap, 1.4);
      line(19, 20.6, 34, 20, C[6], 2);
      line(28, 20, 40, 20, C[9]);
      ell(27, 15, 1.6, 1.2, cap);
    });
    layer(() => ell(25, 30, 2.9, 3.1, skin));
    line(25.4, 29, 24.4, 30.6, C.M, 2);
    if (open) {
      line(31, 28, 32.5, 27, C.K, 2); line(32.5, 27, 34, 28, C.K, 2);
    } else {
      ell(32.5, 27.8, 1.2, 1.7, C.K);
      dot(32, 27.2, C.W, 2);
    }
    line(31, 25, 35, 24 + (open ? 0 : 1), C.f, 3);
    ell(30.5, 31.8, 1.8, 1, C.x);
    line(36.8, 28.5, 37.6, 30.4, C.M);
    line(34, 34, 36, open ? 33 : 34, C.g, 2);
    // 腕と道具
    layer(() => {
      tube([[22, 37], [29, 45], [38, 45 + jig]], 3.8, 2.8, cloth(shirt));
      seg(35.6, 45 + jig * 0.8, 36.8, 45 + jig * 0.9, 3.2, 3.2, boots);
      ell(39.4, 45 + jig, 3, 2.8, skin);
      line(38.6, 45.6 + jig, 41.4, 45.6 + jig, C.M);
      line(38.6, 46.8 + jig, 40.6, 46.8 + jig, C.M);
    });
    layer(() => {
      seg(41, 44 + jig, 49.5, 43, 0.6, 0.45, pick);
      tube([[41, 48 - jig], [46, 48], [49, 46]], 0.6, 0.5, pick);
    });
    if (!open && f % 8 < 4) {
      pline(34, 14, 33, 11, C.B, 3); pline(38, 16, 40, 13, C.B, 3);
      pline(30, 16, 28, 14, C.C);
    }
    if (open && f < 40) {
      const r = f % 4 < 2 ? 3.2 : 2.2;
      sparkle(59, 11, r, C.o, C.n);
      sparkle(35, 13, 5 - r, C.p, C.o);
      pline(62, 22, 64, 20, C.n, 3);
      pline(62, 27, 65, 27, C.n, 3);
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
return locksmith_hi;
},
function(){
const storage_full_hi = (() => {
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

  const body = R("BCDE"), paper = R("DEuv"), dark = R("KAk"), red = R("bde"), amber = R("nop"), green = R("234"), sign = R("mnop"), grey = R("ABC");
  const boxL = bake(() => {
    poly([[14, 28], [20, 21], [51, 21], [45, 28]], (x, y, v) => T(body, v * 0.5 + 0.45 + rough(0.08)), 1);
    poly([[45, 28], [51, 21], [51, 53], [45, 61]], (x, y, v) => T(body, v * 0.5 - 0.02 - (y - 21) * 0.004 + grain(y * 0.3, x * 3) * 0.25), 1);
    poly([[13.5, 27.5], [45.5, 27.5], [45.5, 61.5], [13.5, 61.5]], (x, y, v) => T(body, v * 0.75 + 0.06 + grain(y * 0.4, x * 2) * 0.22 - (y > 58.5 ? 0.18 : 0)), 1.8);
    poly([[21, 22.6], [44, 22.6], [44, 25.6], [21, 25.6]], (x, y) => T(dark, 0.15 + (y - 22.6) * 0.14), 0);
    line(21, 26, 44, 26, C.W);
    box(18, 32, 19, 26, (x, y) => T(dark, 0.3 - (y - 32) * 0.004 + weave()), 1.5);
    line(17.5, 58, 36.8, 58, C.E);
    for (const [x, y] of [[15.4, 29.8], [43.2, 29.8], [15.4, 57.8], [43.2, 57.8]]) { ell(x, y, 1, 1, grey); line(x - 0.6, y, x + 0.6, y, C.A); }
    for (let k = 0; k < 3; k++) box(40, 46 + k * 4, 3, 2, dark, 0.6);
  });
  function scene(f) {
    const t = (f + 30) % 48;
    const level = Math.min(1, 0.12 + t / 30);
    const over = t >= 27;
    const hot = level > 0.72;
    const shake = over && t < 42 ? (f % 2) : 0;
    const doc = (x, y, a) => {
      layer(() => {
        xf(a, x, y, 0, 0);
        poly([[x - 4.5, y - 5.5], [x + 2, y - 5.5], [x + 4.5, y - 3], [x + 4.5, y + 5.5], [x - 4.5, y + 5.5]], (lx, ly, v) => T(paper, v + 0.14 + nz(PX * 4, PY * 4) * 0.12), 1);
        poly([[x + 2, y - 5.5], [x + 4.5, y - 3], [x + 2, y - 3]], C.C);
        box(x - 2.4, y - 2.6, 4.4, 1.3, C[8], 0.3);
        for (let k = 0; k < 3; k++) line(x - 2.6, y - 0.2 + k * 1.6, x + 2.8 - (k === 2 ? 2 : 0), y - 0.2 + k * 1.6, C.C, 2);
        xf();
      });
    };
    if (over) {
      const p = (t - 27) / 21;
      doc(24 - p * 14, 18 - Math.sin(p * 2.6) * 9 + p * p * 30, -p * 4);
    }
    stamp(boxL, shake, 0);
    const h = 24 * level;
    const col = hot ? red : level > 0.45 ? amber : green;
    const top = 56.5 - h;
    box(19 + shake, 57 - h, 17, h, (x, y) => {
      const u = (x - 18.5 - shake) / 17;
      let v = u < 0.12 ? 0.82 : u < 0.6 ? 0.64 : u < 0.78 ? 0.54 : 0.36;
      if (y - top < 1.6) v += 0.24;
      v += Math.sin(x * 1.3 + y * 0.4 - f * TAU / 12) > 0.9 ? 0.08 : 0;
      return T(col, v + nz(PX * 2, PY * 2 + f * 2) * 0.12);
    }, 0.5);
    for (let k = 0; k < 5; k++) {
      const bx = (k * 7.3) % 13, by = 56 - ((k * 9.1 + f * 0.5) % 24);
      if (by > top + 2) dot(21 + shake + bx, by, mix(col[24], C.W, 0.4), 2);
    }
    for (let y = 37; y < 57; y += 5) { line(18.8 + shake, y, 23.6 + shake, y, C.K, 2); line(18.8 + shake, y + 0.8, 22 + shake, y + 0.8, C.D); }
    line(33 + shake, 34.6, 33 + shake, 46, C.E, 2);
    line(33 + shake, 49, 33 + shake, 51, C.E, 2);
    for (let k = 0; k < 3; k++) {
      const on = k === 0 && hot && f % 4 < 2;
      if (on || k === 1) {
        box(40 + shake, 46 + k * 4, 3, 2, on ? red : green, 0.6);
        dot(40.4 + shake, 46 + k * 4, C.W, 2);
      }
    }
    if (over) {
      const p = ((t - 30 + 48) % 48) / 18;
      if (p < 1) doc(36 + p * 20, 17 - Math.sin(p * 2.4) * 8 + p * p * 36, p * 4);
      doc(30 + shake, 17 - (t % 4 < 2 ? 2 : 0), 0.3);
    } else if (t < 22) {
      doc(30, 9 + (t % 11), 0);
    }
    // 三角の注意
    const lit = over && t % 6 < 4;
    layer(() => {
      poly([[53, 23.4], [63.8, 42.8], [42.4, 42.8]], (x, y, v) => T(lit ? sign : hot ? amber : grey, lit ? v * 0.7 + 0.25 : v * 0.6 + 0.05), 2.2);
      poly([[51.4, 29], [54.8, 29], [53.9, 36], [52.3, 36]], C.K);
      ell(53.1, 39, 1.6, 1.6, C.K);
    });
    if (lit) {
      pline(52.6, 19, 52.6, 16, C.n, 3);
      pline(61, 26, 64, 23, C.n, 3);
      pline(63, 34, 65.6, 34, C.n, 3);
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
return storage_full_hi;
},
function(){
const yeti_crab_hi = (() => {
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

  const rock = R("AABC"), shell = R("Cstuvv"), legs = R("Ctuv"), furM = R("mnoop"), claw = R("stuv"), water = R("789");
  const ventL = bake(() => {
    const stone = k => (x, y, v) => T(rock, v * 0.66 + k + nz(x * 4, y * 4) * 0.55 + rough(0.2));
    poly([[5, 62], [9, 52], [8, 45], [13, 46], [14, 53], [21, 57], [47, 57], [54, 52], [55, 41], [61, 42], [60, 51], [63, 62]], stone(-0.1), 2);
    poly([[9, 52], [8, 46], [11, 47], [13, 58], [9, 60]], stone(0.14), 1);
    poly([[55.5, 42], [58.5, 43], [57, 55], [53, 58]], stone(0.14), 1);
    poly([[22, 58], [42, 58], [44, 60], [20, 60]], stone(0.1), 0.8);
    for (const [x, y, w] of [[10.5, 45.6, 2.6], [58, 41.6, 3]]) {
      ell(x, y, w, 1.3, C.Q); ell(x, y - 0.2, w * 0.6, 0.7, C.T); dot(x - 0.4, y - 0.5, C.p, 2);
    }
    for (const [x, y] of [[9, 56], [12, 59], [59, 52], [57, 59], [30, 61]]) { ell(x, y, 1.1, 0.8, rock); dot(x - 0.4, y - 0.4, C.C); }
  });
  const hairy = (r, k) => (nx, ny, n, x, y) => T(r, lt(nx, ny, n) * 0.76 + k + nz(PX * 5 + PY, PY * 1.4) * 0.34);
  function scene(f) {
    const ph = TAU * f / 48;
    stamp(ventL);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const m = Math.sin(ph * 2 + k * 2 + s) * 1.2;
        const kx = 34 + s * (16 + k * 1.5), ky = 40 + k * 5 + m;
        const root = [34 + s * 8, 41 + k * 3], tip = [34 + s * (19 - k), 50 + k * 4];
        layer(() => {
          seg(root[0], root[1], kx, ky, 2.1, 1.7, legs);
          seg(kx, ky, tip[0], tip[1], 1.6, 0.8, legs);
          ell(kx, ky, 1.9, 1.9, shell);
          dot(tip[0], tip[1], C.h, 2);
          for (let h = 1; h < 4; h++) {
            const x = root[0] + (kx - root[0]) * h / 4, y = root[1] + (ky - root[1]) * h / 4 + 1.4;
            line(x, y, x + s * 0.7, y + 1.8, h % 2 ? C.o : C.p);
          }
        });
      }
    }
    for (const s of [-1, 1]) {
      const w = Math.sin(ph + (s > 0 ? Math.PI : 0));
      const sh = [34 + s * 9, 38];
      const el = [34 + s * (22 + w), 34 - w * 2];
      const wr = [34 + s * (18 - w * 2), 19 - w * 4];
      layer(() => { seg(sh[0], sh[1], el[0], el[1], 3.5, 3.5, claw); ell(el[0], el[1], 3.4, 3.4, claw); });
      layer(() => {
        tube([el, wr], 4.2, 5, (nx, ny, n, t, side) => T(furM, lt(nx, ny, n) * 0.8 + nz(PX * 1.5 - PY * s, t * 14 + side * 9) * 0.45));
        ell(wr[0], wr[1], 5.5, 6, hairy(furM, 0.03));
        const o = 1 + (Math.sin(ph * 2 + s) > 0 ? 2 : 0);
        for (const [d, r] of [[-1, claw], [1, legs]]) {
          tube([[wr[0] + d * 3, wr[1] - 3], [wr[0] + d * (4.2 + o * 0.5), wr[1] - 9], [wr[0] + d, wr[1] - 12.4]], 2.5, 0.6, r);
          for (let k = 0; k < 3; k++) dot(wr[0] + d * (2.6 - k * 0.3), wr[1] - 6 - k * 1.7, C.s, 2);
          dot(wr[0] + d, wr[1] - 12.4, C.h, 2);
        }
      });
      for (let k = 0; k <= 16; k++) {
        const q = k / 16;
        const x = el[0] + (wr[0] - el[0]) * q, y = el[1] + (wr[1] - el[1]) * q;
        const j = Math.sin(k * 2.3 + ph * 3);
        seg(x + s * 2.6, y, x + s * (6.4 + j), y + 3.4, 0.75, 0.2, k % 2 ? C.o : C.p);
        if (k % 3 === 0) seg(x - s * 2, y, x - s * 5.4, y + 3.2, 0.7, 0.2, C.n);
        if (k % 2) line(x + j - 1, y - 1, x + j + s, y + 1.6, C.p);
      }
    }
    layer(() => {
      ell(34, 43, 12.5, 11, (nx, ny, n, x, y) => T(shell, lt(nx, ny, n) * 0.92 + nz(x * 6, y * 6) * 0.2 + (hash(PX, PY) > 0.94 ? -0.15 : 0)));
      ell(34, 34, 7, 6, shell);
    });
    tube([[24, 41], [29, 45.4], [34, 47], [39, 45.4], [44, 41]], 0.45, 0.45, C.s);
    line(28, 51.4, 40, 51.4, C.s, 2);
    for (const [x, y] of [[26, 46], [30, 49], [38, 49], [42, 46], [34, 52], [23, 44], [45, 44]]) {
      seg(x, y, x - 0.6, y + 3, 0.6, 0.2, C.o); seg(x + 1.2, y - 0.4, x + 1.6, y + 2.4, 0.6, 0.2, C.p);
    }
    for (const x of [30.5, 37.5]) { ell(x, 34, 1.5, 2, C.K); dot(x - 0.5, 33, C.W, 3); dot(x + 0.5, 35, C.l, 2); }
    ell(28.5, 37.4, 1.6, 0.9, C.x); ell(39.5, 37.4, 1.6, 0.9, C.x);
    tube([[32.6, 37.8], [34, 38.8], [35.4, 37.8]], 0.4, 0.4, C.M);
    for (let k = 0; k < 7; k++) {
      const p = (f / 48 * (1 + k % 2) + k * 0.37) % 1;
      const bx = (k % 2 ? 58 : 10) + Math.sin(p * 9 + k) * 2 + (k === 4 ? 24 : 0);
      const by = k === 4 ? 22 - p * 18 : 42 - p * 36;
      puff(bx, by, 1.1 + (k % 3) * 0.6, water, true);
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
return yeti_crab_hi;
},
function(){
const vascular_stent_hi = (() => {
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

  const flesh = R("abc"), wall = R("cde"), lumen = R("aab"), cell = R("cdee"), metal = R("BCDEv");
  function scene(f) {
    const t = (f + 30) % 48;
    const o = t < 6 ? 0 : t < 22 ? (t - 6) / 16 : t < 42 ? 1 : (48 - t) / 6;
    const e = o * o * (3 - 2 * o);
    const cy = 34;
    const half = x => {
      const d = Math.abs(x - 34);
      const k = d < 13 ? 1 : d > 22 ? 0 : 0.5 + 0.5 * Math.cos((d - 13) / 9 * Math.PI);
      return 14 + (6 + 12 * e - 14) * k;
    };
    area(5.5, 8, 61.5, 60, (x, y) => {
      const h = half(x), dy = y - cy, q = Math.abs(dy);
      if (q > h + 5.6) return 0;
      if (q > h) {
        const k = (q - h) / 5.6;
        const fib = nz(x * 3, k * 60) * 0.3;
        if (k > 0.66) return T(wall, 0.62 - (dy > 0 ? 0.24 : -0.14) - (k - 0.66) * 0.7 + fib);
        if (k > 0.58) return flesh[3];
        return T(wall, (dy > 0 ? 0.26 : 0.4) + fib + (Math.sin(x * 1.8) > 0.9 ? 0.12 : 0));
      }
      const k = q / h;
      return T(lumen, 0.18 + k * k * 0.52 + nz(x * 2 - f * 2.6666667 * 2, y * 8) * 0.14);
    });
    for (const x of [7, 60]) {
      const h = half(x);
      layer(() => {
        ell(x, cy, 3.8, h + 5.8, (nx, ny) => T(wall, 0.6 - ny * 0.25 - nx * 0.15 + (Math.abs(Math.hypot(nx, ny) - 0.78) < 0.06 ? -0.3 : 0) + rough(0.1)));
        ell(x, cy, 2.1, h + 0.4, (nx, ny) => T(lumen, 0.2 + Math.hypot(nx, ny) * 0.35));
      });
    }
    // 網の筒（菱目）
    const r = half(34) - 0.6;
    const wire = (pts, k) => layer(() => tube(pts, 0.62, 0.62, (nx, ny, n) => T(metal, lt(nx, ny, n) * 0.8 + k)), C.a);
    for (let k = 0; k < 3; k++) {
      const x = 19 + k * 10;
      wire([[x, cy - r], [x + 5, cy], [x + 10, cy + r]], 0);
      wire([[x, cy], [x + 5, cy + r], [x + 10, cy]], -0.08);
      wire([[x, cy], [x + 5, cy - r], [x + 10, cy]], 0.12);
      wire([[x, cy + r], [x + 5, cy], [x + 10, cy - r]], 0.06);
    }
    wire([[19, cy - r], [49, cy - r]], 0.2);
    wire([[19, cy + r], [49, cy + r]], -0.05);
    for (let k = 0; k < 5; k++) {
      const x = 11 + ((k * 48 / 5 + f * (k % 2 ? 2 : 1)) % 48);
      const lane = [-0.45, 0.4, -0.05, -0.5, 0.45][k];
      const y = cy + lane * (half(x) - 2);
      layer(() => ell(x, y, 4, 3.2, (nx, ny) => {
        const d = Math.hypot(nx, ny);
        const dent = d < 0.55 ? -0.24 + (nx + ny) * 0.24 : 0;
        return T(cell, 0.66 - nx * 0.18 - ny * 0.26 + dent + (d > 0.82 && ny > 0.2 ? -0.2 : 0));
      }), C.x);
      dot(x - 2, y - 1.6, C.P, 2);
    }
    if (o > 0 && o < 1) {
      const d = f % 4 < 2 ? 0 : 1;
      for (const x of [27, 41]) {
        pline(x, 10 - d, x, 5 - d, C.c, 3); pline(x - 2.4, 7.6 - d, x, 5 - d, C.c, 3); pline(x + 2.4, 7.6 - d, x, 5 - d, C.c, 3);
        pline(x, 58 + d, x, 63 + d, C.c, 3); pline(x - 2.4, 60.4 + d, x, 63 + d, C.c, 3); pline(x + 2.4, 60.4 + d, x, 63 + d, C.c, 3);
      }
    } else if (o === 1) {
      sparkle(22, cy - half(34) + 1, f % 8 < 4 ? 2.4 : 1.4, C.E, C.D);
      sparkle(46, cy + half(34) - 1, f % 8 < 4 ? 1.4 : 2.4, C.E, C.D);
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
return vascular_stent_hi;
},
function(){
const belly_button_hi = (() => {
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

  const skin = R("MNNOOPP"), deep = R("gMN"), pants = R("6778"), shirt = R("1234"), trim = R("tuv"), gold = R("mnop");
  const pantsL = bake(() => {
    poly([[11, 52], [22, 54], [33, 55], [45, 54], [55, 52], [53, 62], [13, 62]], (x, y, v) => T(pants, v * 0.65 + weave() * 1.5 + (Math.sin(x * 0.55 + y * 0.2) > 0.85 ? -0.12 : 0)), 1.6);
    poly([[11, 52], [22, 54], [33, 55], [45, 54], [55, 52], [55, 55.4], [33, 58.4], [11, 55.4]], (x, y, v) => T(pants, v * 0.7 + 0.22 + weave()), 1);
    for (let x = 14; x < 54; x += 2.6) dot(x, 56.6 + Math.sin((x - 11) / 44 * Math.PI) * 2.6, C[0], 2);
    ell(33, 58, 2.5, 2.5, gold);
    dot(32.2, 57.4, C.K, 2); dot(33.4, 57.4, C.K, 2);
  });
  const shirtShade = (x, y, v) => T(shirt, v * 0.66 + 0.06 + weave() + Math.sin(x * 0.45 + y * 0.12) * 0.07);
  function scene(f) {
    const wob = f >= 10 && f < 34 ? Math.sin((f - 10) * Math.PI / 4) * (1 - (f - 10) / 24) : 0;
    const breath = Math.sin(TAU * f / 48) * 0.6;
    const rx = 23 + wob * 2.2 + breath, ry = 22 - wob * 2 - breath * 0.5;
    const cy = 35 + Math.round(wob);
    const poke = f < 10 ? (f < 4 ? (f + 1) / 4 : f < 7 ? 1 : (10 - f) / 4) : 0;
    const dent = f < 4 ? 0 : f < 18 ? 1 - (f - 4) / 14 : 0;
    const ny = cy + 3 + Math.round(wob);
    const ex = rx - 2, ey = ry - 3;
    poly([[17, 12], [49, 12], [47, 24], [53, 55], [13, 55], [19, 24]], (x, y) => {
      const u = (x - 33) / (15 + (y - 24) * 0.16);
      let v = 0.66 - u * u * 0.32 - u * 0.08 + nz(x * 3, y * 3) * 0.1;
      const bx = (x - 33) / ex, by = (y - cy - 2) / ey, d = bx * bx + by * by;
      if (d < 1) {
        const n = Math.sqrt(1 - d);
        v += (1 - d) * (0.14 - bx * 0.2 - by * 0.22) + (n < 0.45 && by > 0 ? -0.08 : 0);
      } else if (d < 1.22 && by > 0.2) v -= 0.12;
      // おへその周りのくぼみと中心線
      const qx = (x - 33) / 7, qy = (y - ny) / 6, q = qx * qx + qy * qy;
      if (q < 1) v -= (1 - q) * 0.14;
      if (Math.abs(x - 33) < 0.35 && y < ny - 4 && y > ny - 13) v -= 0.09;
      return T(skin, v);
    });
    line(19, 22, 17, 32, C.N, 2); line(47, 22, 49, 32, C.M, 2);
    stamp(pantsL);
    layer(() => {
      poly([[14, 6], [52, 6], [57, 17], [48, 19], [33, 17 + wob], [18, 19], [9, 17]], shirtShade, 2);
      poly([[9.4, 15], [18, 17], [33, 15 + wob], [48, 17], [56, 15], [57, 17.2], [48, 19.4], [33, 17.4 + wob], [18, 19.4], [9, 17.2]], (x, y) => T(trim, 0.72 - (Math.sin(x * 2.4) > 0.3 ? 0.22 : 0)), 0.5);
      box(20, 6, 3, 10, trim, 0, 0.6);
      box(43, 6, 3, 10, shirtShade, 0, 0.6);
      tube([[25, 7], [33, 9.4], [41, 7]], 0.6, 0.6, C[1]);
      line(14, 12, 18, 17, C[2], 2); line(51, 12, 48, 17, C[1], 2); line(36, 10, 39, 15, C[2], 2);
    });
    // おへそ
    ell(33, ny, 4.6, 3.8, (nx, qy) => T(skin, 0.34 + qy * 0.22 + nx * 0.06));
    ell(33, ny + 0.5, 3, 2.6, (nx, qy) => T(deep, 0.66 + qy * 0.28));
    ell(33, ny, 1.8, 1.5, (nx, qy) => T(deep, 0.24 + qy * 0.2));
    tube([[30, ny - 3.6], [33, ny - 4.4], [36, ny - 3.6]], 0.45, 0.45, C.M);
    tube([[31, ny + 4.6], [33, ny + 5.2], [35, ny + 4.6]], 0.6, 0.6, C.P);
    ell(22, cy - 6, 3.6, 5.2, (nx, qy) => (nx * nx + qy * qy < 0.8 + nz(PX * 5, PY * 5) ? T(skin, 0.93 - (nx * nx + qy * qy) * 0.14) : 0));
    dot(21, cy - 9, C.v, 3); dot(20, cy - 7, C.v, 2);
    if (dent > 0) {
      ell(46, cy + 6, 4 * dent + 0.5, 3.2 * dent + 0.5, (nx, qy) => T(skin, 0.3 + qy * 0.3 + nx * 0.1));
      ell(46.5, cy + 6.5, 2.8 * dent, 2.2 * dent, (nx, qy) => T(skin, 0.4 + qy * 0.2));
    }
    if (f < 12 || f >= 44) {
      const k = f >= 44 ? (f - 44) / 6 : f < 7 ? poke || 0.5 : Math.max(0, (12 - f) / 6);
      const tx = 56 - k * 9, ty = cy + 14 - k * 7;
      layer(() => {
        seg(tx, ty, 59, cy + 17, 3, 3.8, skin);
        ell(59, cy + 19, 4.6, 4.6, skin);
        line(55.4, cy + 17.4, 58, cy + 20.4, C.M);
      });
      ell(tx - 0.8, ty - 1, 1.5, 1.2, trim);
    }
    if (f >= 10 && f < 30 && f % 4 < 3) {
      pline(7, cy - 4, 5, cy - 1, C.N, 3); pline(5, cy - 1, 7, cy + 2, C.N, 3);
      pline(60, cy - 4, 62, cy - 1, C.N, 3); pline(62, cy - 1, 60, cy + 2, C.N, 3);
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
return belly_button_hi;
},
function(){
const blindfold_tag_hi = (() => {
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

  const skin = R("MNOOPP"), hair = R("fghhi"), shirt = R("mnoop"), stripe = R("789"), pants = R("66778"), shoe = R("fgh"), cloth = R("abcde"), floor = R("ABC");
  const floorL = bake(() => ell(28, 61, 17, 2.6, (nx, ny) => T(floor, 0.45 - ny * 0.3 + rough(0.2))));
  function scene(f) {
    const ph = TAU * f / 24;
    const step = Math.sin(ph);
    const bob = Math.abs(step) > 0.7 ? 0 : -1;
    const lean = Math.round(Math.sin(TAU * f / 48) * 2);
    const x0 = 26 + lean;
    stamp(floorL, lean, 0);
    const flesh = (r, k) => (nx, ny, n) => T(r, lt(nx, ny, n) * 0.6 + 0.3 + k);
    const weft = (r, k) => (nx, ny, n) => T(r, lt(nx, ny, n) * 0.82 + k + weave());
    const shoeAt = (x, y, rx) => {
      ell(x, y, rx, 2.7, (nx, ny, n) => T(shoe, lt(nx, ny, n) * 0.95 + rough(0.14)));
      line(x - rx + 0.8, y + 1.6, x + rx - 0.8, y + 1.6, C.D);
      line(x - 1, y - 1.4, x + 1.6, y - 1, C.u);
    };
    layer(() => {
      tube([[x0 + 3, 36 + bob], [x0 + 16, 36 + bob - step * 2], [x0 + 24, 34 + bob - step * 3]], 3, 2.4, flesh(skin, -0.2));
      ell(x0 + 26, 34 + bob - step * 3, 3.1, 3.1, flesh(skin, -0.12));
      seg(x0, 46 + bob, x0 - 6 * step, 58 - Math.max(0, -step) * 3, 3.5, 2.6, weft(pants, -0.18));
      shoeAt(x0 - 6 * step + 2, 59 - Math.max(0, -step) * 3, 4.5);
    });
    layer(() => {
      seg(x0, 46 + bob, x0 + 6 * step, 58 - Math.max(0, step) * 3, 3.8, 2.8, weft(pants, 0.02));
      shoeAt(x0 + 6 * step + 2, 59 - Math.max(0, step) * 3, 4.8);
    });
    layer(() => seg(x0, 35 + bob, x0, 45 + bob, 6.5, 7, (nx, ny, n, t, side, x, y) => {
      const v = lt(nx, ny, n) * 0.8 + weave() + Math.sin(x * 0.9 + y * 0.25) * 0.05;
      const q = ((y - 39 - bob) % 4 + 4) % 4;
      return y > 38.5 + bob && y < 46.5 + bob && q < 1.7 ? T(stripe, v) : T(shirt, v + 0.08);
    }));
    const fl = Math.round(Math.sin(ph * 2) * 2);
    layer(() => {
      tube([[x0 - 10, 21 + bob], [x0 - 15, 23 + bob + fl], [x0 - 19, 22 + bob - fl]], 2.6, 1.4, weft(cloth, 0.04));
      tube([[x0 - 10, 22 + bob], [x0 - 13, 29 + bob - fl], [x0 - 17, 31 + bob + fl]], 2.4, 1.2, weft(cloth, -0.1));
    });
    const locks = k => (nx, ny, n) => T(hair, lt(nx, ny, n) * 0.78 + k + nz(PX * 5 - PY * 2, PY * 1.8 + PX) * 0.36);
    layer(() => {
      ell(x0 + 1, 21 + bob, 12, 12, flesh(skin, 0.02));
      ell(x0 - 1, 14 + bob, 13, 8, locks(0));
      ell(x0 - 8, 22 + bob, 5.5, 9, locks(-0.05));
      poly([[x0 + 2, 9 + bob], [x0 + 13, 14 + bob], [x0 + 12, 19 + bob], [x0 + 8, 15.4 + bob], [x0 + 7, 18 + bob], [x0 + 4, 14 + bob]], (x, y, v) => T(hair, v * 0.8 + nz(PX * 3, PY * 6) * 0.3), 1);
      tube([[x0 - 1, 8 + bob], [x0 + 3, 4 + bob], [x0 + 7, 6 + bob]], 1.6, 0.6, locks(0.06));
    });
    layer(() => ell(x0 - 2, 25 + bob, 2.8, 3, skin));
    line(x0 - 2.2, 24 + bob, x0 - 2.8, 26 + bob, C.M, 2);
    layer(() => {
      poly([[x0 - 11.5, 17.6 + bob], [x0 + 13.4, 18 + bob], [x0 + 13.2, 23.6 + bob], [x0 - 11.5, 23.6 + bob]], (x, y) => {
        const q = y - 17.6 - bob;
        return T(cloth, (q < 1.6 ? 0.74 : q > 4.6 ? 0.22 : 0.5) + weave() + (Math.sin((x - x0) * 0.7 + q * 0.8) > 0.86 ? -0.14 : 0) - (x - x0) * 0.004);
      }, 0.8);
      ell(x0 - 10, 21 + bob, 3, 3.4, cloth);
    });
    tube([[x0 + 4, 20 + bob], [x0 + 8, 19.6 + bob], [x0 + 11.4, 20.2 + bob]], 0.45, 0.45, C.e);
    ell(x0 + 7, 27 + bob, 2, 1.2, (nx, ny) => (nx * nx + ny * ny < 0.5 + nz(PX * 7, PY * 7) ? C.x : 0));
    ell(x0 + 10, 29 + bob, 1.7, f % 24 < 12 ? 1.9 : 1, C.a);
    if (f % 24 < 12) ell(x0 + 10, 29.8 + bob, 1, 0.8, C.e);
    const hy = 37 + bob + step * 3;
    layer(() => {
      tube([[x0, 36 + bob], [x0 + 11, 41 + bob + step], [x0 + 20, hy + 2]], 3.6, 2.6, (nx, ny, n, t) => (t < 7 ? T(shirt, lt(nx, ny, n) * 0.85 + weave()) : T(skin, lt(nx, ny, n) * 0.6 + 0.3)));
      seg(x0 + 17, hy + 2, x0 + 23, hy + 1, 2.4, 2.4, flesh(skin, 0));
      ell(x0 + 24, hy + 1, 3.4, 3.4, flesh(skin, 0.04));
      seg(x0 + 24, hy - 1, x0 + 27, hy - 4, 1.2, 0.9, flesh(skin, 0.08));
      seg(x0 + 25, hy + 1, x0 + 29, hy, 1.2, 0.9, flesh(skin, 0.04));
      seg(x0 + 24.6, hy + 2.8, x0 + 28, hy + 2.6, 1.1, 0.8, flesh(skin, -0.06));
    });
    const clap = (x, y, p) => {
      const gap = p < 4 ? 3 - p : 1;
      layer(() => {
        for (const s of [-1, 1]) {
          seg(x + s * (gap + 1.6), y + 2.4, x + s * (gap + 1), y - 2.4, 1.6, 1.2, flesh(skin, 0.05));
          seg(x + s * (gap + 1.8), y + 1, x + s * (gap + 3.4), y - 1, 0.8, 0.6, flesh(skin, -0.05));
        }
      });
      if (p >= 3 && p < 8) {
        pline(x, y - 5.4, x, y - 8, C.R, 3);
        pline(x - 4.6, y - 4.6, x - 6, y - 7, C.R, 3);
        pline(x + 4.6, y - 4.6, x + 6, y - 7, C.R, 3);
      }
    };
    clap(57, 14, (f + 2) % 12);
    clap(56, 54, (f + 8) % 12);
    clap(8, 47, (f + 5) % 12);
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
return blindfold_tag_hi;
}
]);
