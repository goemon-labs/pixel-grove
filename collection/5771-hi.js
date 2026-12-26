window.pixelBatch("5771-hi",[
function(){
const butter_dish_hi = (() => {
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

  const china = R("CDEv"), chinaW = R("DEvW"), lid = R("CDEvW"), butter = R("nop"), butterS = R("mnop"), knife = R("iijU"), handle = R("fghh"), blue = R("789");
  const dishL = bake(() => {
    layer(() => {
      ell(34, 51, 28, 11, (nx, ny) => T(china, 0.55 - nx * 0.2 - ny * 0.1));
      ell(34, 49, 28, 10, (nx, ny) => {
        const d = Math.hypot(nx, ny);
        return T(chinaW, 0.64 - (nx + ny) * 0.2 + (d > 0.9 ? 0.2 : 0) + (Math.abs(d - 0.87) < 0.025 ? -0.3 : 0));
      });
      ell(34, 49, 23, 7.5, (nx, ny) => T(china, 0.5 + ny * 0.24));
      ell(34, 50, 22, 6.5, (nx, ny) => T(china, 0.72 + ny * 0.12 - nx * 0.06));
      for (let k = 0; k < 28; k++) {
        const a = k * TAU / 28;
        dot(34 + Math.cos(a) * 25.6, 49 + Math.sin(a) * 8.8, C[8], 2);
      }
    });
  });
  const creamy = (x, y) => nz(x * 3 + y * 3, y * 7) * 0.2;
  function scene(f) {
    const t = (f + 20) % 48;
    const ease = q => q * q * (3 - 2 * q);
    const up = t < 4 ? 0 : t < 14 ? ease((t - 4) / 10) : t < 38 ? 1 : t < 46 ? 1 - ease((t - 38) / 8) : 0;
    const ly = Math.round(-17 * up);
    stamp(dishL);
    const scooped = t >= 22 && t < 46;
    layer(() => {
      poly([[18, 38], [24, 33], [50, 33], [45, 38]], (x, y, v) => T(butter, 0.82 + v * 0.14 - (x - 34) * 0.005 + creamy(x, y)), 0.8);
      poly([[45, 38], [50, 33], [50, 46], [45, 52]], (x, y) => T(butterS, 0.42 - (y - 33) * 0.008 + creamy(x, y)), 0.8);
      poly([[18, 38], [45, 38], [45, 53], [18, 53]], (x, y, v) => T(butter, v * 0.55 + 0.26 + creamy(x, y) * 0.7 - (y > 50 ? 0.18 : 0)), 1.4);
      line(18.4, 37.8, 44.6, 37.8, C.v);
      if (scooped) {
        ell(39, 35.5, 7, 2.5, (nx, ny) => T(butterS, 0.4 + ny * 0.3));
        ell(38, 36.3, 5, 1.6, (nx, ny, n, x, y) => T(butter, 0.5 + creamy(x, y) + (Math.sin(x * 2.4) > 0.6 ? 0.16 : 0)));
      }
    }, C.m);
    line(22, 41, 30, 41, C.p, 3);
    line(21, 44, 24, 44, C.p, 2);
    layer(() => {
      poly([[11, 47 + ly], [11, 33 + ly], [14, 28 + ly], [20, 25 + ly], [48, 25 + ly], [54, 28 + ly], [57, 33 + ly], [57, 47 + ly]], (x, y) => {
        const u = (x - 34) / 23.5, q = y - ly;
        let v = 0.8 - Math.max(0, u - 0.2) * 0.62 - Math.max(0, -u - 0.82) * 0.8 + (u < -0.55 && u > -0.74 ? 0.18 : 0);
        if (q < 30) v += 0.1 - Math.abs(u) * 0.14;
        if (q > 43.6) v -= 0.14;
        if (q > 45.8) v -= 0.22;
        return T(lid, v + nz(x * 3, y * 3) * 0.06);
      }, 1.4);
      line(15.6, 30 + ly, 15.6, 38.6 + ly, C.W, 4);
      line(20.6, 27 + ly, 44, 27 + ly, C.W, 2);
      for (let x = 14; x <= 54; x += 8) {
        ell(x + 1.5, 40.4 + ly, 1.1, 1.1, C[9]); ell(x + 1.5, 40.4 + ly, 0.5, 0.5, C[7]);
        tube([[x - 1.6, 41.8 + ly], [x + 1.5, 42.6 + ly], [x + 4.6, 41.4 + ly]], 0.45, 0.45, blue);
      }
      line(11.4, 44 + ly, 56.6, 44 + ly, C[8]);
    }, C.B);
    layer(() => ell(34, 23.5 + ly, 7, 3.6, (nx, ny, n) => T(chinaW, lt(nx, ny, n) * 0.9 + 0.08)), C.B);
    let kx = 52, ky = 52;
    if (t >= 14 && t < 22) { const q = (t - 14) / 8; kx = 52 - q * 14; ky = 52 - ease(q) * 16; }
    else if (t >= 22 && t < 31) { const q = Math.min(1, (t - 22) / 6); kx = 38 + q * 3; ky = 36 - ease(q) * 3; }
    else if (t >= 31 && t < 38) { const q = (t - 31) / 7; kx = 41 + q * 11; ky = 33 + q * 19; }
    layer(() => {
      poly([[kx - 3.4, ky - 1], [kx - 1.6, ky - 2.8], [kx + 8, ky - 4.2], [kx + 8, ky + 1], [kx, ky + 2], [kx - 2.6, ky + 0.8]], (x, y, v) => T(knife, v * 0.8 + 0.04 + grain((x - kx) * 0.6, (y - ky) * 1.6)), 1.2);
      line(kx - 1.4, ky - 2, kx + 7, ky - 3.2, C.u);
    });
    layer(() => {
      seg(kx + 9, ky - 2, kx + 12, ky - 3, 2.6, 2.8, (nx, ny, n, a, side) => T(handle, lt(nx, ny, n) * 0.9 + nz(a * 3, side * 20) * 0.35));
      dot(kx + 9.4, ky - 2.6, C.o, 2); dot(kx + 11.4, ky - 3.2, C.o, 2);
    });
    if (scooped && t < 35) {
      layer(() => {
        ell(kx, ky - 3, 4.1, 3.1, (nx, ny, n, x, y) => T(butter, lt(nx, ny, n) * 0.6 + 0.36 + (Math.sin((x - kx) * 2 + (y - ky) * 3) > 0.7 ? -0.18 : 0)));
        ell(kx + 1, ky - 3.6, 1.6, 1.2, C.n);
        ell(kx + 0.6, ky - 3.8, 1, 0.7, C.p);
      }, C.m);
    }
    if (up === 1) {
      const k = f % 8 < 4 ? 2.2 : 1.2;
      sparkle(10, 33, k, C.p, C.o);
      sparkle(58, 36, 3.4 - k, C.p, C.o);
    } else if (up === 0) {
      sparkle(21, 14, f % 4 < 2 ? 2.2 : 1.2, C.p, C.o);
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
return butter_dish_hi;
},
function(){
const sonic_cone_hi = (() => {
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

  const body = R("nop"), wingT = R("BCD"), wingB = R("ABC"), ring = R("890"), mistA = R("DEv"), mistB = R("CDE"), mistC = R("890"), shade = R("C9DEv");
  const cloudL = bake(() => {
    layer(() => {
      poly([[56, 34], [37, 9], [32, 14], [31, 24], [32, 34], [31, 44], [32, 54], [37, 59]], (x, y) => {
        const half = 3 + (56 - x) * 0.85, s = (y - 34) / half;
        // 先端へ集まる筋と、上から下へ冷たくなる陰影
        const band = Math.sin(s * 13 + 1) > 0.62 ? -0.2 : 0;
        const v = 0.66 - s * 0.3 + band + nz(x * 2.4, y * 7) * 0.2 + (56 - x < 9 ? 0.14 : 0) - (x < 35 ? 0.12 : 0);
        return T(shade, v);
      }, 1.2);
    }, C[7]);
  });
  function scene(f) {
    const t = f / 48;
    const jit = f % 4 < 2 ? 0 : 1;
    for (let k = 0; k < 2; k++) {
      const p = (t * 4 + k / 2) % 1;
      const x = 26 - p * 18, rx = 3.5 + p * 1.5, ry = 12 + p * 13;
      const col = p < 0.4 ? mistB : p < 0.7 ? ring : R("789");
      area(x - rx - 0.4, 34 - ry - 0.4, x + rx + 0.4, 34 + ry + 0.4, (lx, ly) => {
        const nx = (lx - x) / rx, ny = (ly - 34) / ry, d = Math.sqrt(nx * nx + ny * ny);
        const inner = p < 0.5 ? 0.6 : 0.73;
        if (d >= 1.07 || d < inner || lx > x + 1) return 0;
        const q = (d - inner) / (1.07 - inner);
        return T(col, 0.3 + q * 0.6 - ny * 0.16);
      });
    }
    stamp(cloudL);
    for (let k = 0; k < 7; k++) {
      const y = 11 + k * 7.6, x = 36 - Math.sin(k / 6 * Math.PI) * 4 + ((k + jit) % 2);
      const r = 3.6 + ((k + jit) % 2);
      layer(() => {
        const col = k < 3 ? mistA : k < 5 ? mistB : mistC;
        const soft = (nx, ny) => T(col, 0.66 - ny * 0.34 - nx * 0.16 + nz(PX * 4, PY * 4) * 0.2);
        ell(x, y, r, 3.6, soft);
        ell(x - 1.8, y + (k < 3 ? -1.8 : 1.8), r * 0.62, 2.3, soft);
      }, mistC[14]);
    }
    ell(35, 34, 3.6, 17, (nx, ny) => T(mistC, 0.66 - nx * 0.3 + nz(PX * 2, PY * 6) * 0.3));
    ell(35.5, 34, 2.1, 11, (nx) => T(R("89"), 0.55 - nx * 0.3));
    layer(() => {
      poly([[30, 31], [34, 22.6], [41, 30]], (x, y, v) => T(wingT, v * 0.9), 1.2);
      poly([[30, 37], [34, 45.4], [41, 38]], (x, y, v) => T(wingB, v * 0.8), 1.2);
      poly([[18, 31], [44, 29], [63, 34], [44, 39], [18, 37]], (x, y) => {
        const s = (y - 34) / 5;
        return T(body, 0.64 - s * 0.55 + nz(x * 1.5, y * 14) * 0.18 - (Math.abs(x - 28) < 0.3 || Math.abs(x - 40) < 0.3 ? 0.22 : 0));
      }, 1);
      line(19, 36, 61, 34.2, C.m);
    }, C[6]);
    layer(() => ell(47, 32.6, 5.2, 1.9, (nx, ny) => T(R("789"), 0.5 - ny * 0.4 + (nx < -0.2 ? 0.2 : 0))), C.m);
    line(44, 31.8, 46.4, 31.6, C.W, 2);
    line(32, 34.4, 58, 34.2, C.W);
    sparkle(61, 34, 3.2 - jit, C.p, C.o);
    pline(52, 27 - jit, 62, 31, C[0], 2);
    pline(52, 41 + jit, 62, 37, C[0], 2);
    const len = 6 + (f % 3) * 2;
    pline(17.4, 34, 17 - len, 34, C.p, 3);
    pline(17.4, 33, 20 - len, 33, C.o, 2);
    pline(17.4, 35, 20 - len, 35, C.T, 2);
    glint(17, 34, C.W, 3);
    for (let k = 0; k < 4; k++) {
      const x = 60 - ((f * 4 + k * 13) % 52);
      const y = [8, 60, 14, 55][k];
      pline(Math.max(3, x - 7), y, Math.max(4, x), y, k % 2 ? C[9] : C[8], 2);
      glint(Math.max(4, x), y, C[0], 2);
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
return sonic_cone_hi;
},
function(){
const moonbow_hi = (() => {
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

  const rockL = R("KkA"), rockD = R("Kkk"), moonR = R("tuvv"), water = R("789"), lake = R("678"), fog = R("CDE");
  const inside = (x, y) => {
    const dx = Math.max(0, 12 - x, x - 55), dy = Math.max(0, 16 - y, y - 53);
    return dx * dx + dy * dy <= 66;
  };
  const night = (x, y) => mix(C.A, C[6], (y - 16) / 16 + nz(x * 2, y * 4) * 0.5);
  const skyL = bake(() => {
    area(4, 7, 63, 61, (x, y) => (inside(x, y) ? night(x, y) : 0));
    // 月の暈と満月
    area(7, 8, 29, 30, (x, y) => {
      if (!inside(x, y)) return 0;
      const d = Math.hypot(x - 18, y - 19);
      return d < 11 && d > 7 && BAYER[((PY & 3) << 2) | (PX & 3)] / 16 < (11 - d) / 4 ? C[7] : 0;
    });
    ell(18, 19, 8, 8, (nx, ny, n, x, y) => T(moonR, 0.66 + lt(nx, ny, n) * 0.3 + nz(x * 5, y * 5) * 0.22));
    for (const [x, y, r] of [[16, 17, 1.8], [21, 21, 2], [17, 23, 1.3], [21.6, 15.6, 1], [13.6, 21, 0.9]]) {
      ell(x, y, r, r * 0.9, (nx, ny) => T(moonR, 0.42 + (nx + ny) * 0.2));
    }
  });
  const cliffL = bake(() => {
    const stone = (r, k) => (x, y, v) => (inside(x, y) ? T(r, v * 0.6 + k + nz(x * 3, y * 7) * 0.6 + rough(0.2)) : 0);
    poly([[4, 42], [11, 39], [14, 44], [15, 61], [4, 61]], stone(rockL, 0.14), 1.6);
    poly([[63, 36], [54, 35], [52, 40], [50, 61], [63, 61]], stone(rockD, 0.3), 1.6);
    line(54, 35.4, 62, 36.4, C.C, 2);
    line(52, 40, 50, 55, C.B, 2);
    line(5, 42, 11, 39.4, C.B, 2);
    line(11, 39.4, 14, 44, C.B);
  });
  function scene(f) {
    const t = f / 48;
    stamp(skyL);
    for (const [x, y, o] of [[30, 11, 0], [44, 9, 3], [55, 17, 1], [39, 18, 5], [9, 30, 2], [58, 29, 4], [33, 25, 1.5], [49, 24, 4.5]]) {
      const b = (f + o * 4) % 24;
      dot(x, y, b < 8 ? C.W : C.C, 2);
      if (b < 4) { line(x - 1.4, y, x + 1.4, y, C.C); line(x, y - 1.4, x, y + 1.4, C.C); dot(x, y, C.W, 2); }
    }
    area(5, 21, 62, 55, (x, y) => {
      const r = Math.hypot(x - 36, (y - 53) * 1.04);
      if (r > 30.6 || r < 19.4 || !inside(x, y)) return 0;
      const a = Math.atan2(53 - y, x - 36);
      const wave = Math.sin(a * 6 - TAU * t * 2);
      const b = BAYER[((PY & 3) << 2) | (PX & 3)] / 16;
      let col, k;
      if (r > 28.6) { col = C.D; k = (30.6 - r) / 2; }
      else if (r < 21.6) { col = C.C; k = (r - 19.4) / 2.2; }
      else {
        const q = (28.6 - r) / 7;
        col = q < 0.16 ? (wave > 0.1 ? C.x : C.s) : q < 0.34 ? (wave > 0.1 ? C.p : C.u) : q < 0.58 ? (wave > 0.7 ? C.W : C.v) : q < 0.78 ? (wave > 0.1 ? C[0] : C.D) : (wave > 0.1 ? C.Z : C.C);
        return mix(col, night(x, y), 0.1 + Math.abs(q - 0.46) * 0.42 - wave * 0.06 + nz(PX * 3, PY * 3) * 0.1);
      }
      return b < k ? mix(col, night(x, y), 0.45) : 0;
    });
    stamp(cliffL);
    area(53.5, 36, 59.5, 55.5, (x, y) => {
      const col = Math.floor((x - 53.5) * 2);
      const k = (y - f * 2 + col * 2.6 + nz(col * 9, 3) * 5 + 960) % 12;
      return k < 1.6 ? C.W : k < 4.4 ? C[0] : T(water, (x > 57.4 ? 0.24 : 0.6) + nz(PX * 7, PY - f * 5) * 0.4);
    });
    area(4, 54.5, 63, 61.5, (x, y) => {
      if (!inside(x, y)) return 0;
      const row = Math.floor((y - 54.5) * 1.2);
      const w = (x + (row % 2 ? f : -f) * 1 + row * 3.7 + 480) % 12;
      return w < 2.4 && row % 2 ? (w < 1 ? C[9] : C[8]) : T(lake, 0.46 - (y - 54) * 0.02 + nz(PX, PY * 6) * 0.25);
    });
    for (let k = 0; k < 9; k++) {
      const x = 10 + ((k * 6 + t * 48) % 48);
      const y = 54 + Math.sin(TAU * t + k * 2) * 1.5 - (k % 3);
      const r = 3 + (k % 3);
      area(x - r, y - r, x + r, y + r, (lx, ly) => {
        const d = Math.hypot(lx - x, ly - y) / r;
        if (d > 1 || !inside(lx, ly)) return 0;
        if (d > 0.7 && BAYER[((PY & 3) << 2) | (PX & 3)] / 16 < (d - 0.7) * 2.6) return 0;
        return T(fog, 0.62 - (ly - y) / r * 0.34 - (lx - x) / r * 0.12 + nz(PX * 5, PY * 5) * 0.24);
      });
    }
    for (let k = 0; k < 14; k++) {
      const p = (t * 2 + k * 0.31) % 1;
      glint(10 + (k * 3.7) % 45 + Math.sin(p * 6 + k) * 2, 51 - p * 11, p < 0.5 ? C.E : C.C, p < 0.3 ? 2 : 1);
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
return moonbow_hi;
},
function(){
const adze_hi = (() => {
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

  const bark = R("fgh"), face = R("ijU"), ring = R("hijU"), shaft = R("ghij"), bind = R("fghi"), iron = R("BCDE"), chipR = R("ijU");
  const logL = bake(() => {
    layer(() => {
      box(8, 45, 46, 16, (x, y) => {
        const q = (y - 44.5) / 16;
        const ridge = nz(x * 2.2, y * 11);
        return T(bark, 0.8 - q * 0.7 + ridge * 0.9 + (Math.sin(y * 2.6 + nz(x * 4, y * 4) * 6) > 0.8 ? -0.2 : 0));
      }, 0, 0);
      ell(9, 53, 4, 8, bark);
      for (const [x, y, w] of [[14, 55, 8], [28, 58, 10], [42, 54, 7], [20, 60, 6]]) {
        tube([[x, y - 1], [x + w / 2, y - 0.6], [x + w, y - 1]], 0.55, 0.3, C.f);
        line(x + 1, y - 2, x + w - 1, y - 2, C.i);
      }
    });
    layer(() => {
      poly([[10, 45], [13, 41], [53, 41], [53, 47], [10, 47]], (x, y, v) => T(face, 0.3 + v * 0.4 + grain(x, y * 1.5) * 0.9), 0.8);
      for (let x = 14; x < 50; x += 7) {
        tube([[x, 45], [x + 2.4, 43], [x + 5, 45]], 0.5, 0.5, C.i);
        line(x + 0.4, 45.8, x + 2.6, 44, C.U);
        tube([[x + 1, 46], [x + 3, 45], [x + 4.4, 46]], 0.4, 0.4, C.U);
      }
    }, C.g);
    layer(() => {
      ell(54, 52, 7, 10.5, (nx, ny) => T(bark, 0.55 - (nx + ny) * 0.24 + nz(PX * 5, PY * 5) * 0.8));
      ell(54, 52, 5.5, 9, (nx, ny, n, x, y) => {
        const d = Math.sqrt(nx * nx + ny * ny) + nz(x * 3, y * 3) * 0.1;
        let v = 0.7 - (nx + ny) * 0.12 + (Math.sin(d * 23) > 0.55 ? -0.26 : 0);
        if (Math.abs(ny + nx * 0.9 - 0.1) < 0.05 && nx > 0.1) v -= 0.3;
        return T(ring, d < 0.13 ? 0.2 : v);
      });
    });
  });
  function scene(f) {
    const t = f % 24;
    const lift = t < 3 ? 0.1 * t : t < 16 ? 0.2 + 0.55 * Math.sin((t - 3) / 13 * Math.PI / 2) : t < 20 ? 0.75 : 0.75 * (1 - (t - 19) / 5);
    const hit = t < 3;
    const sink = t < 2 ? 1 : 0;
    stamp(logL, 0, sink);
    layer(() => {
      xf(lift, 54, 19);
      tube(curve([55, 19], [30, 7], [24, 31], 10), 2.8, 2.6, (nx, ny, n, a, side) => T(shaft, lt(nx, ny, n) * 0.8 + 0.06 + nz(a * 2, side * 24) * 0.36 + (Math.sin(side * 8 + nz(a * 4, side * 20) * 6) > 0.8 ? -0.16 : 0)));
      seg(56, 20, 50, 16.5, 3.4, 3.2, (nx, ny, n, a) => T(bind, lt(nx, ny, n) * 0.9 + (((a % 1.3) + 1.3) % 1.3 < 0.4 ? -0.3 : 0.06) + rough(0.14)));
      xf();
    });
    layer(() => {
      xf(lift, 54, 19);
      poly([[18, 27], [30, 27], [30, 33], [27, 34], [28, 42], [13, 42], [19, 34], [18, 32]], (x, y, v) => T(iron, v * 0.6 - 0.04 + grain((y - 27) * 1.2, x * 1.4) * 0.3 + rough(0.1)), 1.6);
      poly([[18.6, 40], [26.8, 39.4], [28, 42], [13, 42]], (x) => T(iron, 0.92 - Math.abs(x - 18) * 0.025), 0.5);
      line(14, 41.6, 27, 41.6, C.W, 2);
      line(20.6, 34.6, 18, 38.6, C.E, 2);
      line(19, 28.2, 29, 28.2, C.D, 2);
      box(23, 28, 3, 6, R("KAB"), 0.6);
      line(20, 31, 29, 31, C.f, 3);
      dot(21.6, 30.8, C.i, 2); dot(27.6, 30.8, C.i, 2);
      xf();
    });
    if (t < 12) {
      const q = t / 11;
      const chip = (x, y, a) => {
        const c = Math.cos(a) * 3, s = Math.sin(a) * 3;
        layer(() => {
          tube([[x - c, y - s], [x, y - 1], [x + c, y + s]], 1.35, 0.75, (nx, ny, n, along, side) => T(chipR, 0.55 - side * 0.34 + nz(along * 4, side * 14) * 0.4));
        }, C.g);
      };
      chip(17 - q * 9, 38 - Math.sin(q * 2.4) * 16 + q * 9, q * 5);
      chip(31 + q * 7, 37 - Math.sin(q * 2.6) * 11 + q * 6, -q * 6 + 1);
      chip(14 - q * 4, 41 - Math.sin(q * 2.8) * 7 + q * 14, q * 3 + 2);
    }
    if (hit) {
      pline(9, 39, 5, 36, C.R, 3);
      pline(10, 35, 8, 31, C.R, 3);
      pline(30, 39, 34, 36, C.R, 3);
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
return adze_hi;
},
function(){
const sea_spider_hi = (() => {
  const S = 76;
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

  const leg = R("QRTU"), knee = R("RTUp"), trunk = R("QRTUp"), eyeSac = R("bcd"), bubble = R("890");
  function scene(f) {
    const ph = TAU * f / 48;
    const cy = 34 + Math.round(Math.sin(ph));
    const order = [0, 4, 2, 6, 1, 5, 3, 7];
    const base = [-2.75, -2.05, -1.1, -0.38, 0.38, 1.1, 2.05, 2.75];
    const banded = (r, k) => (nx, ny, n, along, side) => T(r, lt(nx, ny, n) * 0.82 + 0.06 + k + (((along % 3.4) + 3.4) % 3.4 < 0.55 ? -0.2 : 0) + nz(PX * 5, PY * 5) * 0.2);
    for (let i = 0; i < 8; i++) {
      const a = base[i];
      const s = Math.cos(a) < 0 ? -1 : 1;
      const q = ph + order[i] * TAU / 8;
      const swing = Math.sin(q) * 0.12;
      const bend = (Math.sin(a) < 0 ? -1 : 1) * s;
      const lift = Math.max(0, Math.cos(q));
      const root = [34 + s * 3, cy + (i % 4 - 1.5) * 2.2 * (s < 0 ? -1 : 1)];
      const p = (r, ang) => [34 + Math.cos(ang) * r, cy + Math.sin(ang) * r];
      const k1 = p(15 - lift, a + swing - 0.2 * bend);
      const k2 = p(25 - lift * 2, a + swing + 0.04 * bend);
      const tip = p(27 - lift * 3, a + swing + 0.3 * bend);
      layer(() => {
        seg(root[0], root[1], k1[0], k1[1], 2.3, 1.8, banded(leg, 0));
        seg(k1[0], k1[1], k2[0], k2[1], 1.7, 1.4, banded(leg, -0.04));
        seg(k2[0], k2[1], tip[0], tip[1], 1.25, 0.55, banded(leg, -0.08));
        // 節の細かい毛
        for (let h = 1; h < 4; h++) {
          const x = k1[0] + (k2[0] - k1[0]) * h / 4, y = k1[1] + (k2[1] - k1[1]) * h / 4;
          line(x, y, x + Math.cos(a) * 0.4 - Math.sin(a) * 2.4 * bend * s, y + Math.cos(a) * 2.4 * bend * s, C.R);
        }
      });
      for (const j of [k1, k2]) layer(() => ell(j[0], j[1], 2.1, 2.1, knee), C.Q);
      dot(tip[0], tip[1], C.g, 2);
    }
    layer(() => {
      seg(34, cy - 5, 34, cy + 6, 4, 3, banded(trunk, 0));
      ell(34, cy - 1, 4.8, 4, trunk);
      ell(34, cy + 4, 4, 3, leg);
    });
    layer(() => {
      seg(34, cy - 6, 34, cy - 13, 2.6, 2, banded(knee, 0));
      ell(34, cy - 13.5, 2.5, 2.3, eyeSac);
      dot(33.2, cy - 14.4, C.x, 2);
    });
    layer(() => ell(34, cy - 5, 4.6, 3.5, (nx, ny, n, x, y) => T(knee, lt(nx, ny, n) * 0.9 + nz(x * 8, y * 8) * 0.2)), C.Q);
    for (const x of [31.5, 36.5]) { ell(x, cy - 5.4, 1.3, 1.5, C.K); dot(x - 0.6, cy - 6.2, C.W, 2); }
    tube([[31, cy + 0.6], [34, cy + 1.6], [37, cy + 0.6]], 0.4, 0.4, C.Q);
    tube([[32, cy + 4.6], [34, cy + 5.4], [36, cy + 4.6]], 0.4, 0.4, C.Q);
    for (let k = 0; k < 5; k++) {
      const p = (f / 48 + k * 0.23) % 1;
      const x = [9, 58, 23, 46, 34][k] + Math.sin(p * 8) * 1.5, y = [30, 40, 62, 12, 64][k] - p * 14;
      puff(x, y, 0.9 + (k % 3) * 0.3, bubble, true);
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
return sea_spider_hi;
},
function(){
const double_slit_hi = (() => {
  // 二重スリットの干渉縞　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const screenR = ramp("1a0a12 2c1018 55101c 8c1424 c8202e ee4a3c ff8a6a ffd0b0 fff4e8");
  // 光学台とレーザー光源
  const base = layer(() => {
    part(() => {
      box(5, 56, 58, 6, metal(steel), 1.2, 0.55);
      for (let x = 8; x < 61; x += 2) line(x, 57, x, x % 6 === 2 ? 59.4 : 58.4, hex("3a3f55"));
      for (const x of [9, 59]) { ell(x, 60, 1.2, 1.2, steel); dot(x - 0.4, 59.8, hex("23263a"), 3, 1); }
    });
    part(() => { box(7, 44, 4, 13, metal(steel, true), 0.5, 0.55); });
    part(() => { box(6, 40, 6, 5, metal(dark), 1, 0.62); ell(9, 42.5, 1.3, 1.3, gold); });
    part(() => {
      hcyl(4, 29, 11, 11, metal(steel));
      for (let x = 5; x < 7.5; x += 0.9) line(x, 29.6, x, 39.4, hex("454b66"));
      rect(10.5, 29, 0.9, 11, hex("2c1f3a"));
      ell(12.8, 31.5, 0.8, 0.8, hex("ffcb3d"));
    });
    part(() => { hcyl(15, 30.5, 3.4, 8, metal(crimson)); rect(17.8, 31.5, 0.7, 6, hex("3a0614")); });
  });
  // 二重スリット板
  const plate = layer(() => {
    part(() => {
      box(23, 10, 6, 47, metal(dark, true), 1.2, 0.56);
      line(24.2, 12, 24.2, 55, hex("8e7aa0"));
      line(27.8, 12, 27.8, 55, hex("1c1028"));
      for (const y of [13, 20, 48, 54]) { ell(26, y, 1.1, 1.1, steel); line(25.4, y, 26.6, y, hex("23263a")); }
      for (const y of [25, 39]) {
        rect(23, y - 0.4, 6, 4.8, hex("140c1c"));
        rect(23, y + 0.4, 6, 3.2, hex("ec3d3c"));
        rect(23.4, y + 1.2, 5.2, 1.6, hex("ffb8a0"));
        rect(24.2, y + 1.6, 3.6, 0.8, WHITE);
      }
    });
    part(() => { box(21.5, 55.5, 9, 3, metal(steel), 0.8, 0.62); });
  });
  const frameL = layer(() => {
    part(() => {
      poly([[46.4, 9.6], [62.6, 5.4], [62.6, 56.6], [46.4, 56.6]], wood(timber, true), (x) => 0.55 - (x - 54) * 0.008);
      line(46.8, 10, 62.2, 6, hex("e9eef8"));
    });
  });
  const foot = layer(() => { part(() => { box(51, 55.6, 7.6, 3, metal(steel), 0.8, 0.6); }); });
  const RT = 17;

  function scene(f) {
    const t = (f + 34) % N;
    stamp(base);
    dot(9, 32, f % 8 < 4 ? hex("ff7a62") : hex("6e0f1e"), 4, 4);
    // レーザー光
    for (let x = R(18.5 * Z); x < R(23 * Z); x++) {
      const run = (x + 96 - f * 2) % 8 < 4;
      set(x, R(34.4 * Z) - 3, hex("a3162a"));
      for (let j = -2; j <= 2; j++) set(x, R(34.4 * Z) + j, j === 0 ? (run ? WHITE : hex("ffc2ac")) : Math.abs(j) === 1 ? hex("ff7a62") : hex("d02432"));
      set(x, R(34.4 * Z) + 3, hex("a3162a"));
    }
    // 重なる波紋
    const shift = (f * 7 / 12) % 7;
    const cols = [hex("ffd0b0"), hex("ff7a62"), hex("d02432"), hex("8c1424")];
    for (const sy of [27, 41]) {
      for (let r = 3 + shift; r < 23; r += 7) {
        const c = cols[r < 7 ? 0 : r < 12 ? 1 : r < 18 ? 2 : 3];
        for (let a = -1.15; a <= 1.15; a += 0.3 / r) {
          const x = 28 + r * Math.cos(a), y = sy + r * Math.sin(a);
          if (x < 46.4 && y > 8 && y < 55) {
            const edge = Math.abs(a) > 0.85;
            dot(x, y, c, edge ? 1 : 2);
            if (!edge && r < 16) dot(x - 0.9, y, cols[3], 1);
          }
        }
      }
    }
    stamp(plate);
    stamp(frameL);
    // 縞の浮かぶ壁
    part(() => {
      poly([[47.8, 11.4], [61.2, 8], [61.2, 55.2], [47.8, 55.2]], (v, x, y, lx, ly) => {
        const off = Math.abs(ly - 33), k = Math.floor((off + 3) / 6);
        if (t <= 4 + k * 7) return pick(screenR, 0.07 + (h2(x, y) > 0.9 ? 0.06 : 0) - (lx < 50 ? -0.05 : 0), x, y);
        const bright = 0.5 + 0.5 * Math.cos(off * TAU / 6);
        const across = 1 - Math.pow(Math.abs(lx - 54.5) / 8, 2);
        const fade = 1 - Math.min(0.55, off * 0.022);
        return pick(screenR, 0.14 + Math.pow(bright, 1.6) * (0.35 + 0.6 * across) * fade + (vn(x * 0.5, y * 0.5) - 0.5) * 0.08, x, y);
      });
    }, 0);
    stamp(foot);
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return double_slit_hi;
},
function(){
const waistcoat_vest_hi = (() => {
  // 仕立てのいいジレ　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const wine = ramp("2c0614 4e0a1c 6e0f1e 8e1426 a3162a c42a34 e0524a");
  const grey = ramp("23263a 3a3f55 5d6580 757e9a 8d97b0 a9b2c8 c8d0e2 e9eef8");
  // ヘリンボーンの織り目
  const tweed = (base) => (v, x, y) => {
    const col = (x / 4) | 0;
    const d = ((col & 1 ? x + y : y - x + 400) % 4);
    return pick(grey, base + (v - 0.6) * 0.55 + (d === 0 ? -0.11 : d === 2 ? 0.06 : 0) + (h2(x, y) - 0.5) * 0.07, x, y);
  };
  const satin = (v, x, y, lx) => pick(wine, v - 0.12 + Math.sin(lx * 0.9) * 0.1, x, y);
  const body = layer(() => {
    part(() => {
      poly([[16, 8], [27, 5], [34, 9], [41, 5], [52, 8], [50, 22], [57, 30], [55, 59], [13, 59], [11, 30], [18, 22]], satin, (x) => 0.66 - (x - 34) * 0.012);
      poly([[28, 8], [40, 8], [34, 28]], (v, x, y) => pick(wine, ((x + y) % 7 === 0 ? 0.55 : 0.34) + (y < 31 ? -0.18 : 0), x, y));
      // 内ラベル
      rect(31.4, 11, 5.2, 2.4, hex("f4e6d0"));
      line(32.2, 12.2, 35.8, 12.2, hex("8a5412"));
    });
    part(() => {
      poly([[18, 8], [27, 6], [34, 30], [35, 54], [31, 63], [23, 56], [15, 57], [14, 32], [21, 23]], tweed(0.57),
        (x, y) => 0.7 - (x - 18) * 0.012 - (y - 30) * 0.003);
      line(19.5, 10, 15.6, 32, hex("c8d0e2"));
      line(33.4, 31, 34.2, 54, hex("3a3f55"));
      line(19, 24, 17.5, 33, hex("5d6580"));
    });
    part(() => {
      poly([[50, 8], [41, 6], [34, 30], [33, 54], [37, 63], [45, 56], [53, 57], [54, 32], [47, 23]], tweed(0.5),
        (x, y) => 0.66 - (x - 40) * 0.01 - (y - 30) * 0.003);
      line(49, 24, 51, 34, hex("3a3f55"));
      line(34.2, 31, 33.6, 54, hex("a9b2c8"));
    });
    // ラペル
    part(() => {
      poly([[27, 6], [30, 9], [34, 30], [29, 24], [24, 20], [27, 17], [23, 9]], tweed(0.76));
      line(24.6, 10, 27.8, 16.6, hex("e9eef8"));
    });
    part(() => { poly([[41, 6], [38, 9], [34, 30], [39, 24], [44, 20], [41, 17], [45, 9]], tweed(0.58)); });
    // 箱ポケット
    for (const [x, y] of [[18, 43], [41, 43]]) {
      part(() => { poly([[x, y], [x + 9.5, y - 1.2], [x + 9.5, y + 1.2], [x, y + 2.4]], tweed(0.45)); });
      line(x + 0.4, y + 2.8, x + 9.4, y + 1.7, hex("c8d0e2"));
    }
    part(() => { poly([[19, 29.4], [26.4, 28.4], [26.4, 30.4], [19, 31.4]], tweed(0.42)); });
    // 胸ポケットの白いチーフ
    part(() => { poly([[20.6, 29.6], [21.4, 26.4], [22.8, 28], [24.4, 25.8], [25, 29]], plain(cream), () => 0.75); });
    // ステッチ
    for (let y = 33; y < 54; y += 1.7) { dot(32.3, y, hex("e9eef8"), 1, 2); dot(16, y - 2, hex("5d6580"), 1, 2); dot(52, y - 2, hex("3a3f55"), 1, 2); }
  });
  const buttons = [0, 1, 2, 3].map((k) => layer(() => {
    const y = 33 + k * 6;
    part(() => {
      ell(35, y, 2.3, 2.3, gold);
      ell(35, y, 1.4, 1.4, gold, -0.14);
      dot(34.3, y - 0.2, hex("43210a"), 2, 2); dot(35.4, y - 0.2, hex("43210a"), 2, 2);
      dot(34.1, y - 1.5, WHITE, 2, 1);
    });
  }));

  function scene(f) {
    const ph = f * TAU / N;
    stamp(body);
    const done = Math.floor(f / 8);
    for (let k = 0; k < 4; k++) {
      const y = 33 + k * 6;
      if (k < done) {
        stamp(buttons[k]);
        if (f - (k + 1) * 8 < 3) spark(36, y - 1, 3.2, hex("fff09a"));
      } else {
        line(33.2, y, 36.8, y, INK, 2);
        line(33.2, y - 0.9, 36.8, y - 0.9, hex("5d6580"));
        dot(38, y - 0.4, hex("3a3f55"), 3, 3);
      }
    }
    // 金の鎖
    const sway = Math.sin(ph * 2) * 1.6;
    const at = (u) => [35 + 11 * u + Math.sin(u * Math.PI) * sway, 39 + 4 * u + Math.sin(u * Math.PI) * 10];
    part(() => {
      for (let k = 0; k <= 16; k++) {
        const q = at(k / 16), r = at(Math.min(1, (k + 0.6) / 16));
        if (k % 2) cap(q[0], q[1], r[0], r[1], 0.55, 0.55, gold, -0.08);
        else { ell(q[0], q[1], 1.05, 1.05, gold, 0.05); dot(q[0] - 0.15, q[1] - 0.1, hex("8a5412"), 2, 2); }
      }
    }, 0.6);
    part(() => {
      const x = 46 + sway * 0.3;
      cap(46, 42.6, x, 44.6, 0.7, 0.7, gold);
      ell(x, 46.4, 2.2, 2.4, gold);
      ell(x, 46.4, 1.1, 1.3, crimson);
      dot(x - 0.7, 45.6, WHITE, 2, 1);
    });
    const s = at(((f * 2) % 23) / 22);
    if (f % 24 < 12) spark(s[0], s[1], 2.2, hex("fff09a"));
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waistcoat_vest_hi;
},
function(){
const aquarium_filter_hi = (() => {
  // 水槽のろ過フィルター　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const water = ramp("14255c 1b3a80 2453a8 2a6cc0 2f86d6 46a6e6 5cc0f0 8ad8f8 bdeeff e8fcff");
  const tank = layer(() => {
    part(() => {
      poly([[6, 29], [62, 29], [62, 58], [6, 58]], (v, x, y, lx, ly) => {
        const ray = Math.sin((lx - ly * 0.45) * 0.42) * Math.sin((lx - ly * 0.3) * 0.17);
        return pick(water, 0.82 - (ly - 29) / 38 + (ray > 0.45 && ly < 49 ? 0.07 : 0), x, y);
      });
      for (let y = 32; y < 52; y += 0.4) { dot(8.6, y, hex("bdeeff"), 2, 1); if (y < 41) dot(10.6, y, hex("8ad8f8"), 1, 1); }
    }, 0);
    // 底の砂利
    part(() => {
      box(6, 55, 56, 5, stone(timber), 0.4, 0.5);
    });
    const sets = [timber, steel, gold, cream];
    for (let k = 0; k < 22; k++) {
      part(() => {
        ell(7.8 + k * 2.5, 55.2 + (k * 3) % 3 + (k % 2) * 0.6, 1.9 + (k % 3) * 0.3, 1.6 + (k % 2) * 0.3, stone(sets[k % 4]), -0.06);
      });
    }
  });
  const rim = layer(() => {
    part(() => { hcyl(5, 22, 58, 3.4, metal(steel)); });
    part(() => { hcyl(5, 59, 58, 4, metal(dark)); line(7, 60, 61, 60, hex("7a6a86")); });
    for (const x of [5, 61]) part(() => { box(x, 25, 2, 34, metal(steel, true), 0.4, 0.55); });
    // 箱形フィルター
    part(() => {
      box(38, 6, 23, 23, leather(dark), 2, 0.48);
      rect(40, 8, 19, 1.6, hex("7a6a86"));
      line(40, 8, 59, 8, hex("b8a8c8"));
      box(40.4, 12.4, 2.6, 13.6, plain(azure), 1, 0.55);
      for (let y = 15; y < 25; y += 2.8) line(40.6, y, 42.6, y, hex("e8fcff"));
      for (let y = 15; y < 26; y += 2.7) { line(46.6, y, 57.6, y, INK, 2); line(46.6, y + 0.9, 57.6, y + 0.9, hex("7a6a86")); }
      box(54.4, 10.4, 4.2, 3, dark, 0.6, 0.2);
      for (const [x, y] of [[39.8, 27.2], [59, 27.2]]) ell(x, y, 0.8, 0.8, steel);
    });
    part(() => { box(37, 3.6, 24, 4.6, metal(steel), 1.4, 0.64); line(41, 5.2, 57, 5.2, hex("454b66")); });
    part(() => {
      cyl(53, 29, 5, 24, metal(dark, true), 0.08);
      for (let y = 45; y < 52; y += 1.7) line(53.8, y, 57.2, y, INK, 2);
      line(54.3, 30, 54.3, 43, hex("7a6a86"));
    });
    part(() => { poly([[38, 18.6], [32.6, 19.8], [32.6, 23.2], [38, 23.4]], metal(dark), (x, y) => 0.8 - (y - 19) * 0.11); });
  });
  const leaves = [[17, 19, leafR, 0.52, 0], [12, 13, leafR, 0.36, 2], [22, 11, leafR, 0.72, 4]];

  function scene(f) {
    const ph = f * TAU / N;
    const surf = 29;
    stamp(tank);
    // 水面
    for (let x = R(6 * Z); x < R(62 * Z); x++) {
      const lx = x / Z;
      const y = R((surf - 0.8 + Math.sin(lx * 0.5 + ph * 4) * 0.7) * Z);
      for (let yy = R(24.6 * Z); yy < y; yy++) set(x, yy, 0);
      set(x, y, WHITE);
      set(x, y + 1, hex("e8fcff"));
      set(x, y + 2, hex("bdeeff"));
      if ((x + f) % 13 < 5) set(x, y + 4, hex("8ad8f8"));
    }
    // 水草
    for (const [bx, h, col, base, off] of leaves) {
      part(() => {
        for (let k = 0; k < h; k += 0.42) {
          const u = k / h, x = bx + Math.sin(ph * 2 + u * 3 + off) * 3 * u;
          const w = 2.3 * Math.sin(Math.min(1, u * 0.8 + 0.2) * Math.PI) * (1 - u * 0.35) + 0.35;
          const py = R((55.4 - k) * Z);
          for (let i = R((x - w) * Z); i <= R((x + w) * Z); i++) {
            const d = (i / Z - x) / w;
            set(i, py, pick(col, base + (d < -0.35 ? 0.18 : d > 0.35 ? -0.14 : Math.abs(d) < 0.14 ? 0.3 : 0) + ((py + i) % 7 === 0 ? -0.12 : 0), i, py));
          }
        }
      }, 0.5);
    }
    stamp(rim);
    dot(55.6, 11.2, f % 24 < 12 ? hex("b5e86c") : hex("3a9a48"), 4, 3);
    dot(55.6, 11.2, f % 24 < 12 ? hex("e8ffb0") : hex("6cc652"), 2, 1);
    // 滝
    part(() => {
      for (let y = R(21 * Z); y <= R((surf + 3) * Z); y++) {
        const u = cl((y / Z - 21) / 11, 0, 1);
        const cx = R((34 - 5 * Math.sqrt(u)) * Z), hw = R((2.8 + u * 0.8) * Z);
        for (let k = -hw; k <= hw; k++) {
          const s = (((y - f * 4 + Math.floor((k + 40) / 3) * 7) % 16) + 16) % 16;
          const a = Math.abs(k) / hw;
          set(cx + k, y, a > 0.82 ? hex("5cc0f0") : s < 5 ? WHITE : s < 8 ? hex("e8fcff") : a > 0.55 ? hex("8ad8f8") : hex("bdeeff"));
        }
      }
    }, 0);
    // しぶきと泡立ち
    for (let k = 0; k < 9; k++) {
      const x = 24 + k * 1.3, y = surf + 3.4 + Math.sin(ph * 6 + k * 2) * 0.7;
      ell(x, y, 1.2, 0.8, k % 3 === 0 ? hex("bdeeff") : k % 3 === 1 ? WHITE : hex("e8fcff"));
    }
    for (let k = 0; k < 11; k++) {
      const t = (f + k * 7) % 12, dir = (k - 5) * 0.75;
      const x = 29 + dir * (1 + t * 0.25), y = surf + 3 - Math.sin(t / 12 * Math.PI) * (4 + (k % 3) * 1.6);
      dot(x, y, t < 7 ? WHITE : hex("bdeeff"), t < 6 ? 3 : 2);
      dot(x + 0.6, y + 0.9, hex("5cc0f0"), 1);
    }
    // 気泡
    for (let k = 0; k < 12; k++) {
      const t = ((f * (k % 2 ? 1 : 2) + k * 11) % 24) / 24;
      const x = 29 + (k % 3 - 1) * 6 + t * (k % 9 - 4) * 1.6 + Math.sin(ph * 4 + k) * 1.2;
      const y = 49 - t * 15;
      const r = k % 3 === 0 ? 1.35 : k % 3 === 1 ? 0.9 : 0.55;
      area(x - r, y - r, x + r, y + r, (lx, ly) => {
        const d = Math.hypot(lx - x, ly - y) / r;
        return d > 1 ? 0 : d > 0.55 ? hex("bdeeff") : 0;
      });
      dot(x - r * 0.5, y - r * 0.5, WHITE, 2, 2);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aquarium_filter_hi;
},
function(){
const letter_rack_hi = (() => {
  // 仕切りのレターラック　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const whiteP = ramp("737d9a 8d97b0 bcc5d8 e9eef8 fffaf0 ffffff");
  const blueP = ramp("1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff e8fcff");
  const pinkP = ramp("8a2c55 c8457a f57fa8 ffb8cc ffe0ea");
  const yellowP = ramp("8a5412 cf8d1e ffcb3d ffe070 fff09a fffbe0");
  const paper = (r, base) => (v, x, y) => pick(r, base + (v - 0.6) * 0.45 + (h2(x, y) - 0.5) * 0.09 + (vn(x * 0.4, y * 0.12) - 0.5) * 0.06, x, y);
  const envelope = (x, y, w, h, r, lean, seal, stampR) => {
    part(() => {
      poly([[x + lean, y], [x + w + lean, y], [x + w, y + h], [x, y + h]], paper(r, 0.68));
      const mx = x + w / 2 + lean * 0.7, my = y + h * 0.3;
      poly([[x + lean, y], [x + w + lean, y], [mx, my]], paper(r, 0.82), () => 0.62);
      line(x + lean, y + 0.6, mx, my, r[1]);
      line(x + w + lean - 0.6, y + 0.6, mx, my, r[1]);
      line(x + lean, y + 1.5, mx, my + 0.9, r[r.length - 2]);
      line(x + lean * 0.4, y + h * 0.7, mx, my + 2.4, r[3]);
      line(x + w + lean * 0.4, y + h * 0.7, mx, my + 2.4, r[3]);
      if (seal) {
        ell(mx, my + 0.4, 2.1, 2.1, seal);
        ell(mx, my + 0.4, 1.1, 1.1, seal, -0.18);
        dot(mx - 0.9, my - 0.6, WHITE, 2, 1);
      }
      // 切手
      const sx = x + w - 5 + lean * 0.9, sy = y + 3;
      rect(sx - 0.5, sy - 0.5, 4, 5, hex("fffaf0"));
      for (let k = 0; k < 4.6; k += 1.1) { dot(sx - 0.7, sy - 0.3 + k, r[2]); dot(sx + 3.4, sy - 0.3 + k, r[2]); }
      rect(sx, sy, 3, 4, stampR[7]);
      ell(sx + 1.5, sy + 2, 1, 1.3, stampR, 0.2);
    });
  };
  const back = layer(() => {
    part(() => { poly([[8, 34], [60, 34], [60, 56], [8, 56]], wood(timber), (x, y) => (y < 36 ? 0.62 : 0.3) - Math.abs(x - 26) * 0.002); });
    envelope(11, 19, 18, 30, whiteP, -2, crimson, azure);
    envelope(42, 22, 15, 28, blueP, 3, gold, crimson);
    part(() => { box(9, 40, 50, 5, wood(timber), 0.5, 0.56); });
    envelope(18, 24, 17, 28, pinkP, 0, cream, leafR);
  });
  const front = layer(() => {
    part(() => { box(8, 45, 52, 4, wood(timber), 0.5, 0.66); });
    part(() => {
      poly([[7, 48], [61, 48], [60, 60], [8, 60]], wood(timber), (x, y) => (y < 49.8 ? 0.86 : y > 57.6 ? 0.34 : 0.62 - (x - 30) * 0.003));
      line(8, 50.2, 60, 50.2, hex("4a2418"));
      line(8.4, 57.4, 59.6, 57.4, hex("e8b06a"));
    });
    // 真鍮の名札
    part(() => {
      ell(34, 54, 5.4, 3.2, gold);
      box(30.6, 52.6, 6.8, 2.8, plain(cream), 0.3, 0.72);
      for (const x of [29.5, 38.5]) dot(x - 0.2, 53.8, hex("43210a"), 2, 2);
    });
    for (const x of [5, 59]) part(() => {
      poly([[x, 36], [x + 2, 33], [x + 4, 36], [x + 4, 61], [x, 61]], wood(timber, true), (X) => (X < x + 1.4 ? 0.82 : X < x + 3 ? 0.62 : 0.34));
      ell(x + 2, 38.5, 0.9, 0.9, gold);
    });
    part(() => { box(5, 60, 58, 3, wood(timber), 0.8, 0.5); });
  });
  const flying = raw(() => { envelope(31, 25, 18, 28, yellowP, 0, crimson, azure); });

  function scene(f) {
    let dy = 0, tilt = 0;
    const t = (f + 6) % N;
    if (t < 10) dy = -16 - Math.sin(t / 10 * Math.PI);
    else if (t < 17) dy = -16 + 16 * Math.pow((t - 10) / 7, 2);
    else if (t < 34) { const u = t - 17; tilt = Math.sin(u * 1.1) * 4 * Math.max(0, 1 - u / 16); dy = u < 2 ? 1 : 0; }
    else if (t >= 38) dy = -16 * (t - 38) / 10;
    stamp(back);
    part(() => { xform(flying, 40, 50, tilt * 0.035, 1, 1, 0, dy); }, 0);
    stamp(front);
    if (t >= 13 && t < 17) {
      for (const [x, k] of [[33, 0], [40, 3], [47, 1]]) line(x, 23 + dy - 4 - k, x, 23 + dy - 1, hex("8d97b0"), 1);
    }
    if (t >= 17 && t < 23) { spark(51, 22, t < 20 ? 3.2 : 2, hex("ffcb3d")); spark(29, 17, 1.6, hex("ffcb3d")); }
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return letter_rack_hi;
},
function(){
const omikuji_rack_hi = (() => {
  // おみくじ結び所　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const whiteP = ramp("8d88a8 b8b4cc dcd8e8 f4e6d0 fffaf0 ffffff");
  const straw = ramp("4a2418 71391f 9c5a2c c4813f e8b06a ffe0a0");
  const ry = (x, row) => [24, 39][row] + Math.sin((x - 13) / 41 * Math.PI) * 2;
  const frameL = layer(() => {
    for (const x of [8, 54]) {
      part(() => {
        cyl(x, 12, 6, 47, wood(timber, true));
        for (const y of [23.4, 38.4]) for (let k = 0; k < 3; k++) line(x + 0.2, y + k * 0.8, x + 5.8, y + 0.6 + k * 0.8, straw[9 - k * 2]);
      });
      part(() => { box(x - 2, 58, 10, 5, stone(steel), 1.2, 0.56); });
    }
    part(() => { hcyl(7, 14, 55, 4, wood(timber)); for (const x of [11, 57]) ell(x, 16, 0.9, 0.9, gold); });
    // 屋根
    part(() => {
      poly([[12, 6], [56, 6], [61, 12], [7, 12]], (v, x, y, lx, ly) => {
        const s = ((lx - 34) / (1 + (ly - 6) * 0.1) + 60) % 3.4;
        const row = ((ly - 6) % 2.2) > 1.7;
        return pick(crimson, v - 0.04 + (s < 0.8 ? -0.24 : s < 1.6 ? 0.12 : 0) + (row ? -0.14 : 0), x, y);
      });
      line(12, 6.4, 56, 6.4, hex("ff7a62"));
    });
    part(() => { hcyl(14, 3.4, 40, 3.4, metal(dark)); for (const x of [15, 34, 53]) ell(x, 5, 1.3, 1.9, gold); });
    // より縄
    for (let row = 0; row < 2; row++) {
      part(() => {
        for (let x = 13; x <= 55; x += 0.42) {
          const y = ry(x, row);
          for (let j = -2; j <= 2; j++) {
            const tw = ((R(x * Z) + j * 2) % 7 + 7) % 7;
            set(R(x * Z), R(y * Z) + j, straw[cl(8 - j * 2 + (tw < 2 ? -4 : tw > 4 ? 2 : 0), 0, 13)]);
          }
        }
      }, 0);
    }
  });
  const spots = [[17, 25, 0], [26, 26, 1], [34, 27, 2], [42, 26, 4], [50, 25, 6], [17, 40, 7], [25, 41, 8], [43, 41, 11], [50, 40, 13]];
  const paperM = (base) => (v, x, y) => pick(whiteP, base + (h2(x, y) - 0.5) * 0.06, x, y);
  const paper = (x, y, k, sw, squash) => {
    const hw = squash === undefined ? 1 : squash / 2;
    const long = k % 3;
    part(() => {
      poly([[x - hw, y + 1], [x + 0.2, y + 1], [x - 0.8 + sw, y + 9 - long], [x - 2.2 - hw + sw, y + 8 - long]], paperM(0.66));
      poly([[x + 0.6, y + 1], [x + 1.4 + hw, y + 1], [x + 2.6 + hw + sw, y + 7 + long], [x + 0.8 + sw, y + 8.4 + long]], paperM(0.86));
      line(x - 0.2 - hw / 2, y + 2, x - 1.4 + sw - hw / 2, y + 7 - long, whiteP[5]);
      line(x + 1.2 + hw / 2, y + 2.4, x + 1.7 + sw + hw / 2, y + 6.6 + long, whiteP[8]);
    });
    part(() => {
      box(x - hw - 0.2, y - 1.4, hw * 2 + 1.4, 3, paperM(0.95), 0.7);
      poly([[x - 0.6, y - 1], [x - 1.4, y - 3], [x + 0.6, y - 1.6]], paperM(0.8));
      line(x - hw, y + 0.6, x + hw + 0.8, y - 0.8, whiteP[6]);
      dot(x + 0.1, y - 0.1, hex("d02432"), 2, 2);
    });
  };
  const pebbles = layer(() => {
    part(() => { ell(20, 60, 4, 2, stone(steel)); });
    part(() => { ell(46, 60.4, 3, 1.8, stone(steel)); });
    part(() => { ell(26, 61.4, 2, 1.2, stone(cream)); });
  });

  function scene(f) {
    const ph = f * TAU / N;
    stamp(frameL);
    for (const s of spots) paper(s[0], ry(s[0], s[1] > 32 ? 1 : 0), s[2], Math.sin(ph * 2 + s[2] * 1.7) * 1.4);
    const t = (f + 20) % N;
    if (t < 20) {
      const u = t / 20;
      const hw = Math.abs(Math.cos(u * Math.PI * 3)) * 2;
      paper(34, 48 - 6.6 * u, 10, Math.sin(ph * 2 + 17) * 1.4, hw);
      if (t > 3) spark(27 + u * 14, 52 - u * 6, 1.4, hex("ffcb3d"));
    } else {
      paper(34, ry(34, 1), 10, Math.sin(ph * 2 + 17) * 1.4);
      if (t < 26) spark(38.4, 38.6, t < 23 ? 3 : 2, hex("ffcb3d"));
    }
    stamp(pebbles);
    // 風の筋
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % N) / N;
      if (u < 0.5) for (let j = 0; j < 7; j += 0.4) {
        const x = 14 + u * 66 + j, y = 33 + k * 19 + Math.sin(j * 0.8) * 0.7;
        if (x > 15 && x < 53) dot(x, y, hex("bcc5d8"), 1, j > 4 ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return omikuji_rack_hi;
}
]);
