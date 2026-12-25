window.pixelBatch("4291-hi",[
function(){
const tabla_drums_hi = (() => {
  // タブラ　12fps・24コマ
  const S = 68, P = 0, N = 24;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  // 色
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  function ramp(list, steps) {
    const src = list.split(" ").map(hex), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(r, v, x, y, d) {
    const k = Math.floor((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // ノイズ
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 光源は左上
  function light(nx, ny, nz, gloss) {
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2;
    const s = -0.29 * nx - 0.36 * ny + 0.887 * nz;
    if (s > 0.9) v += (s - 0.9) * (gloss === undefined ? 1.8 : gloss);
    if (nx * 0.62 + ny * 0.78 > 0.72) v += 0.08;
    return v;
  }

  // 層
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const F = { d: fb, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let cur = F;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function toPx(u, v) {
    const cx = u - OX, cy = v - OY;
    return [(OX + TX + cx * CA - cy * SA + P + 0.5) * Z, (OY + TY + cx * SA + cy * CA + P + 0.5) * Z];
  }
  function setPx(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    cur.d[y * size + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // 設計座標の範囲を画素ごとに塗る。over=true は描いてある所だけ
  function area(u0, v0, u1, v1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = toPx(k & 1 ? u1 : u0, k & 2 ? v1 : v0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(size - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(size - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - P - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < u0 || u > u1 || v < v0 || v > v1) continue;
        if (over && !cur.d[y * size + x]) continue;
        const c = fn(u, v, x, y);
        if (c) setPx(x, y, c);
      }
    }
  }
  function box(u0, v0, u1, v1, col, over) {
    area(u0, v0, u1, v1, typeof col === "function" ? col : () => col, over);
  }
  // 16bit版と同じマス指定の矩形
  function R(x, y, w, h, col, over) { box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, over); }
  function ell(cx, cy, rx, ry, col, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof col === "number") return col;
      const nz = Math.sqrt(1 - d);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, col, over) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - u, py = y0 + t * dy - v, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof col === "number") return col;
      const s = Math.sqrt(d2) / r, side = (u - x0) * -dy + (v - y0) * dx >= 0 ? s : -s;
      const nx = (-dy / len) * side, ny = (dx / len) * side, nz = Math.sqrt(1 - s * s);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz, t, side);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  function poly(p, col, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(u, v, x, y) : col) : 0;
    }, over);
  }
  // 角丸の面取り箱。d は縁からの距離、nx ny は縁の向き
  function rr(x0, y0, x1, y1, rad, col, bev, over) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, b = bev || 1.6;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      const ax = Math.abs(u - mx) - (hw - rad), ay = Math.abs(v - my) - (hh - rad);
      const qx = Math.max(ax, 0), qy = Math.max(ay, 0), d = Math.hypot(qx, qy) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (-d < b) {
        const k = 1 + d / b, l = Math.hypot(qx, qy);
        if (l > 0) { nx = qx / l; ny = qy / l; } else if (ax > ay) nx = 1; else ny = 1;
        nx *= k * (u < mx ? -1 : 1); ny *= k * (v < my ? -1 : 1);
      }
      if (typeof col === "function") return col(u, v, x, y, -d, nx, ny);
      return sh(col, 0.55 - nx * 0.22 - ny * 0.34 + ((mx - u) / hw + (my - v) / hh) * 0.07, x, y);
    }, over);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w) {
    const a = toPx(x0, y0), b = toPx(x1, y1), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (k - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (k - 1) / 2);
      for (let j = 0; j < k * k; j++) setPx(x + (j % k), y + ((j / k) | 0), c);
    }
  }
  function dot(u, v, c, w) { line(u, v, u, v, c, w); }
  function ink(c, k) { return pack((18 + (c & 255) * k) | 0, (9 + ((c >> 8) & 255) * k * 0.85) | 0, (27 + ((c >> 16) & 255) * k) | 0); }
  function outline(L) {
    const d = L.d, add = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1), ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        let n;
        if ((n = d[i - size])) add.push(i, ink(n, 0.17));
        else if ((n = d[i - 1]) || (n = d[i + 1])) add.push(i, ink(n, 0.23));
        else if ((n = d[i + size])) add.push(i, ink(n, 0.32));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = size; L.y0 = size; L.x1 = -1; L.y1 = -1;
  }
  // 層を重ねる。dx dy は設計座標の移動量
  function put(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x + ox, y + oy, c);
      }
    }
  }
  // 支点(ox,oy)で回して重ねる
  function putRot(L, a, ox, oy, tx, ty) {
    const px = (ox + P + 0.5) * Z, py = (oy + P + 0.5) * Z, mx = Math.round((tx || 0) * Z), my = Math.round((ty || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? L.x1 + 1 : L.x0) - px, dy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + mx + dx * ca - dy * sa, Y = py + my + dx * sa + dy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) setPx(x, y, c);
      }
    }
  }
  // 初期化時に一度だけ描く部品
  function bake(fn, plain) {
    const L = mk(), back = cur, t = [CA, SA, OX, OY, TX, TY];
    cur = L; xf();
    fn();
    if (!plain) outline(L);
    cur = back; [CA, SA, OX, OY, TX, TY] = t;
    return L;
  }
  // 毎コマ描く部品（輪郭付き）
  const pool = [];
  let depth = 0;
  function grp(fn) {
    const L = pool[depth] || (pool[depth] = mk()), back = cur;
    depth++; cur = L;
    fn();
    outline(L);
    cur = back; depth--;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x, y, c);
      }
    }
    wipe(L);
  }
  // 輪郭なしの光（最後に重ねる）
  function glint(u, v, c, w) {
    const p = toPx(u, v), k = w || 2;
    post.push([Math.floor(p[0] - (k - 1) / 2), Math.floor(p[1] - (k - 1) / 2), c, k]);
  }
  function spark(u, v, r, c, c2) {
    const p = toPx(u, v), x = Math.floor(p[0]), y = Math.floor(p[1]), n = Math.round(r * Z), w = c2 || 0xffffffff;
    post.push([x - 1, y - 1, w, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k <= n * 0.55 ? w : c;
      post.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
    }
    for (let k = 2; k <= n * 0.35; k++) post.push([x - k, y - k, c, 1], [x + k, y - k, c, 1], [x - k, y + k, c, 1], [x + k, y + k, c, 1]);
  }
  let maskMap = null;
  function setMask(pred) {
    maskMap = new Uint8Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) maskMap[y * size + x] = pred((x + 0.5) / Z - P - 0.5, (y + 0.5) / Z - P - 0.5) ? 1 : 0;
    }
    const m = maskMap.slice();
    for (let i = size; i < size * (size - 1); i++) if (!m[i] && (m[i - 1] || m[i + 1] || m[i - size] || m[i + size])) maskMap[i] = 2;
  }
  function begin() { wipe(F); post.length = 0; cur = F; depth = 0; xf(); }
  function finish() {
    data.set(fb);
    if (maskMap) {
      const edge = hex("251728");
      for (let i = 0; i < size * size; i++) if (maskMap[i] !== 1) data[i] = maskMap[i] === 2 ? edge : 0;
    }
    for (const q of post) {
      for (let j = 0; j < q[3] * q[3]; j++) {
        const x = q[0] + (j % q[3]), y = q[1] + ((j / q[3]) | 0);
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1 && (!maskMap || maskMap[y * size + x] === 1)) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  // 共通の色階調
  const INK = hex("251728"), WHITE = hex("ffffff");
  const RED = ramp("3a0714 6e0f1e a3162a d02432 ec3d3c ff7a64 ffc4ac");
  const GOLD = ramp("4a2608 8a5412 cf8d1e ffcb3d fff09a fffbe4");
  const BRASS = ramp("3a2208 6e4410 a86e18 d89a28 f4c84c ffee9a fffbe4");
  const STEEL = ramp("26243a 4a4a63 6f7590 9aa4bd c6d0e2 eef3fc ffffff");
  const IRON = ramp("0c0a16 1c1928 2e2a3e 4a4a63 6f7590 9aa4bd");
  const GREEN = ramp("0c2a22 17472f 23703a 3a9e42 6cca48 b6ee6a eaffc4");
  const BLUE = ramp("121a42 1c2a5e 2b4c96 3579cc 5cb4ee b4e8ff ffffff");
  const TEAL = ramp("06202c 0f3d4a 16687a 22a0a4 55d6c4 b8fbe6 f0fff8");
  const PURPLE = ramp("1c0e36 33195a 59307e 8a4aa6 c46cc0 f4a6d8 fff0fa");
  const WOOD = ramp("241009 3e2019 6b3620 9a5529 c67c3a e8ac5c fbd891");
  const SKIN = ramp("5a3430 8a5a48 b8805e d9a47e f6cda0 ffe9cc fff8ea");
  const ORANGE = ramp("4a1c0c 8a3412 c4551a f07e22 ffab3d ffd57a fff6b0");
  const PAPER = ramp("7a7894 a8a6c0 d0cee0 ece9f2 faf8fc ffffff");

  const ROPE = ramp("6a4a30 a8845a e0c090 f8e4bc");
  function cushion(cx, rx) {
    const cols = [RED, BLUE, GOLD];
    grp(() => {
      const paint = (u, v, x, y) => {
        const nx = (u - cx) / rx, ny = (v - 55) / 8;
        const a = (Math.atan2(ny, nx) + 3.2) * 3, k = Math.floor(a) % 3;
        const top = ny < 0.35;
        let l = (top ? 0.66 : 0.4) - nx * 0.2 + ((x + y) & 1 ? 0.04 : -0.04) + (a % 1 < 0.12 ? -0.14 : 0);
        if (Math.abs(ny - 0.62) < 0.07) l += 0.2;
        return sh(cols[k], l, x, y);
      };
      ell(cx, 55, rx, 8.2, paint);
      box(cx - rx, 47, cx + rx + 0.4, 63, (u, v, x, y) => ((u - cx) / rx) ** 2 + ((v - 55) / 8) ** 2 > 1 ? 0 : paint(u, v, x, y));
    });
  }
  function shell(cx, ty, wall, R0, metal) {
    grp(() => {
      box(cx - 20, ty, cx + 20, 56, (u, v, x, y) => {
        const t = (v - ty) / (55 - ty), w = wall(cl(t, 0, 1)), s = (u - cx) / w;
        if (Math.abs(s) > 1) return 0;
        let k = 0.58 - s * 0.26 - Math.abs(s + 0.42) * 0.22;
        if (metal) {
          if (Math.abs(s + 0.45) < 0.08) k += 0.34;
          if (Math.abs(s - 0.78) < 0.06) k += 0.2;
          k += (vn(u * 3.4, v * 0.35) - 0.5) * 0.14;
        } else k += Math.sin(u * 3 + vn(u * 0.6, v * 0.18) * 6) * 0.09 + (vn(u * 4, v * 0.5) - 0.5) * 0.12;
        return sh(R0, k, x, y);
      });
      ell(cx, 54, wall(0.96), 4, (u, v, x, y, nx) => sh(R0, 0.24 - nx * 0.12, x, y));
    });
  }
  const specs = [
    { cx: 19, ty: 30, rx: 14, ry: 5.5, wall: (t) => 13 + Math.sin(Math.min(1, t * 1.15) * 3.14) * 3 - t * 4, ramp: STEEL, metal: true },
    { cx: 48, ty: 23, rx: 11.5, ry: 5, wall: (t) => 11.5 + Math.sin(t * 2.7) * 3, ramp: WOOD, metal: false }
  ];
  const base = specs.map((d) => bake(() => {
    cushion(d.cx, d.cx === 19 ? 14.4 : 13.4);
    shell(d.cx, d.ty, d.wall, d.ramp, d.metal);
    const { cx, ty, rx, ry, wall } = d;
    for (let k = -3; k < 3; k++) {
      const a = k / 3, b = (k + 0.5) / 3, c = (k + 1) / 3, my = ty + (55 - ty) * 0.68;
      line(cx + a * rx, ty + ry * 0.8, cx + b * wall(0.7), my, ROPE[9], 2);
      line(cx + b * wall(0.7), my, cx + c * rx, ty + ry * 0.8, ROPE[6], 2);
    }
    if (!d.metal) for (let k = -2; k <= 2; k++) {
      grp(() => { cap(cx + k * 4.3, ty + (55 - ty) * 0.42, cx + k * 4.5, ty + (55 - ty) * 0.58, 1.2, 1.2, BRASS); });
    }
    for (let x = cx - wall(0.7) + 0.6; x < cx + wall(0.7); x += 0.45) {
      const y = ty + (55 - ty) * 0.72 + (1 - ((x - cx) / rx) ** 2);
      dot(x, y, ROPE[Math.floor(x * 1.4) % 2 ? 4 : 11], 2);
    }
  }));
  const heads = specs.map((d) => [false, true].map((hit) => bake(() => {
    const { cx, ty, rx, ry } = d;
    grp(() => {
      ell(cx, ty + 1, rx + 1.6, ry + 1.3, (u, v, x, y, nx, ny) => sh(WOOD, 0.62 - nx * 0.24 - ny * 0.2 + (Math.floor(Math.atan2(ny, nx) * 9) & 1 ? 0.1 : -0.08), x, y));
      ell(cx, ty, rx - 0.5, ry - 0.3, (u, v, x, y, nx, ny) => {
        const r = Math.hypot(nx, ny);
        let k = 0.72 - (nx + ny) * 0.1 + (fbm(u * 1.3, v * 2.4) - 0.5) * 0.16 + (hit ? 0.16 : 0);
        if (r > 0.86) k -= 0.14;
        return sh(SKIN, k, x, y);
      });
      ell(cx, ty, rx * 0.5, ry * 0.52, (u, v, x, y, nx, ny) => {
        const r = Math.hypot(nx, ny);
        let k = 0.12 + (Math.abs(r - 0.68) < 0.1 ? 0.14 : 0) + (hit ? 0.14 : 0);
        if (nx + ny < -0.5 && r < 0.75) k += 0.18;
        return sh(IRON, k, x, y);
      });
    });
    dot(cx - rx * 0.22, ty - ry * 0.2, STEEL[hit ? 9 : 6], 2);
    for (let k = 0; k < 16; k++) {
      const a = k * TAU / 16;
      ell(cx + Math.cos(a) * rx, ty + 1 + Math.sin(a) * ry, 0.8, 0.6, ROPE[10]);
    }
  })));
  function scene(f) {
    const hits = [f % 12 < 4, f % 12 >= 6 && f % 12 < 10];
    specs.forEach((d, i) => {
      put(base[i]);
      const hit = hits[i];
      put(heads[i][hit ? 1 : 0], 0, hit && f % 2 ? 0.8 : 0);
      if (hit) {
        const u = f % 6;
        for (const s of [-1, 0, 1]) {
          const x = d.cx + s * (d.rx * 0.66), y = d.ty - d.ry - 3.5 - u * 0.7 - (s ? 0 : 1.2);
          line(x + s * u * 0.35, y, x + s * (u * 0.35 + 1.2), y - 2.5, BRASS[7], 2);
          dot(x + s * (u * 0.35 + 1.2), y - 2.5, GOLD[12], 2);
        }
        for (let a = 0; a < 40; a++) {
          const an = Math.PI + a * Math.PI / 39, k = 1.06 + u * 0.022;
          if (a % 10 < 7) glint(d.cx + Math.cos(an) * d.rx * k, d.ty + Math.sin(an) * d.ry * (k + 0.25), GOLD[u < 2 ? 11 : 8], 1);
        }
      }
    });
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return tabla_drums_hi;
},
function(){
const hand_crank_organ_hi = (() => {
  // 手回しオルガン　12fps・48コマ
  const S = 76, P = 4, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  // 色
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  function ramp(list, steps) {
    const src = list.split(" ").map(hex), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(r, v, x, y, d) {
    const k = Math.floor((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // ノイズ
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 光源は左上
  function light(nx, ny, nz, gloss) {
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2;
    const s = -0.29 * nx - 0.36 * ny + 0.887 * nz;
    if (s > 0.9) v += (s - 0.9) * (gloss === undefined ? 1.8 : gloss);
    if (nx * 0.62 + ny * 0.78 > 0.72) v += 0.08;
    return v;
  }

  // 層
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const F = { d: fb, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let cur = F;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function toPx(u, v) {
    const cx = u - OX, cy = v - OY;
    return [(OX + TX + cx * CA - cy * SA + P + 0.5) * Z, (OY + TY + cx * SA + cy * CA + P + 0.5) * Z];
  }
  function setPx(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    cur.d[y * size + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // 設計座標の範囲を画素ごとに塗る。over=true は描いてある所だけ
  function area(u0, v0, u1, v1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = toPx(k & 1 ? u1 : u0, k & 2 ? v1 : v0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(size - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(size - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - P - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < u0 || u > u1 || v < v0 || v > v1) continue;
        if (over && !cur.d[y * size + x]) continue;
        const c = fn(u, v, x, y);
        if (c) setPx(x, y, c);
      }
    }
  }
  function box(u0, v0, u1, v1, col, over) {
    area(u0, v0, u1, v1, typeof col === "function" ? col : () => col, over);
  }
  // 16bit版と同じマス指定の矩形
  function R(x, y, w, h, col, over) { box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, over); }
  function ell(cx, cy, rx, ry, col, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof col === "number") return col;
      const nz = Math.sqrt(1 - d);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, col, over) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - u, py = y0 + t * dy - v, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof col === "number") return col;
      const s = Math.sqrt(d2) / r, side = (u - x0) * -dy + (v - y0) * dx >= 0 ? s : -s;
      const nx = (-dy / len) * side, ny = (dx / len) * side, nz = Math.sqrt(1 - s * s);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz, t, side);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  function poly(p, col, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(u, v, x, y) : col) : 0;
    }, over);
  }
  // 角丸の面取り箱。d は縁からの距離、nx ny は縁の向き
  function rr(x0, y0, x1, y1, rad, col, bev, over) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, b = bev || 1.6;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      const ax = Math.abs(u - mx) - (hw - rad), ay = Math.abs(v - my) - (hh - rad);
      const qx = Math.max(ax, 0), qy = Math.max(ay, 0), d = Math.hypot(qx, qy) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (-d < b) {
        const k = 1 + d / b, l = Math.hypot(qx, qy);
        if (l > 0) { nx = qx / l; ny = qy / l; } else if (ax > ay) nx = 1; else ny = 1;
        nx *= k * (u < mx ? -1 : 1); ny *= k * (v < my ? -1 : 1);
      }
      if (typeof col === "function") return col(u, v, x, y, -d, nx, ny);
      return sh(col, 0.55 - nx * 0.22 - ny * 0.34 + ((mx - u) / hw + (my - v) / hh) * 0.07, x, y);
    }, over);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w) {
    const a = toPx(x0, y0), b = toPx(x1, y1), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (k - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (k - 1) / 2);
      for (let j = 0; j < k * k; j++) setPx(x + (j % k), y + ((j / k) | 0), c);
    }
  }
  function dot(u, v, c, w) { line(u, v, u, v, c, w); }
  function ink(c, k) { return pack((18 + (c & 255) * k) | 0, (9 + ((c >> 8) & 255) * k * 0.85) | 0, (27 + ((c >> 16) & 255) * k) | 0); }
  function outline(L) {
    const d = L.d, add = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1), ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        let n;
        if ((n = d[i - size])) add.push(i, ink(n, 0.17));
        else if ((n = d[i - 1]) || (n = d[i + 1])) add.push(i, ink(n, 0.23));
        else if ((n = d[i + size])) add.push(i, ink(n, 0.32));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = size; L.y0 = size; L.x1 = -1; L.y1 = -1;
  }
  // 層を重ねる。dx dy は設計座標の移動量
  function put(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x + ox, y + oy, c);
      }
    }
  }
  // 支点(ox,oy)で回して重ねる
  function putRot(L, a, ox, oy, tx, ty) {
    const px = (ox + P + 0.5) * Z, py = (oy + P + 0.5) * Z, mx = Math.round((tx || 0) * Z), my = Math.round((ty || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? L.x1 + 1 : L.x0) - px, dy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + mx + dx * ca - dy * sa, Y = py + my + dx * sa + dy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) setPx(x, y, c);
      }
    }
  }
  // 初期化時に一度だけ描く部品
  function bake(fn, plain) {
    const L = mk(), back = cur, t = [CA, SA, OX, OY, TX, TY];
    cur = L; xf();
    fn();
    if (!plain) outline(L);
    cur = back; [CA, SA, OX, OY, TX, TY] = t;
    return L;
  }
  // 毎コマ描く部品（輪郭付き）
  const pool = [];
  let depth = 0;
  function grp(fn) {
    const L = pool[depth] || (pool[depth] = mk()), back = cur;
    depth++; cur = L;
    fn();
    outline(L);
    cur = back; depth--;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x, y, c);
      }
    }
    wipe(L);
  }
  // 輪郭なしの光（最後に重ねる）
  function glint(u, v, c, w) {
    const p = toPx(u, v), k = w || 2;
    post.push([Math.floor(p[0] - (k - 1) / 2), Math.floor(p[1] - (k - 1) / 2), c, k]);
  }
  function spark(u, v, r, c, c2) {
    const p = toPx(u, v), x = Math.floor(p[0]), y = Math.floor(p[1]), n = Math.round(r * Z), w = c2 || 0xffffffff;
    post.push([x - 1, y - 1, w, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k <= n * 0.55 ? w : c;
      post.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
    }
    for (let k = 2; k <= n * 0.35; k++) post.push([x - k, y - k, c, 1], [x + k, y - k, c, 1], [x - k, y + k, c, 1], [x + k, y + k, c, 1]);
  }
  let maskMap = null;
  function setMask(pred) {
    maskMap = new Uint8Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) maskMap[y * size + x] = pred((x + 0.5) / Z - P - 0.5, (y + 0.5) / Z - P - 0.5) ? 1 : 0;
    }
    const m = maskMap.slice();
    for (let i = size; i < size * (size - 1); i++) if (!m[i] && (m[i - 1] || m[i + 1] || m[i - size] || m[i + size])) maskMap[i] = 2;
  }
  function begin() { wipe(F); post.length = 0; cur = F; depth = 0; xf(); }
  function finish() {
    data.set(fb);
    if (maskMap) {
      const edge = hex("251728");
      for (let i = 0; i < size * size; i++) if (maskMap[i] !== 1) data[i] = maskMap[i] === 2 ? edge : 0;
    }
    for (const q of post) {
      for (let j = 0; j < q[3] * q[3]; j++) {
        const x = q[0] + (j % q[3]), y = q[1] + ((j / q[3]) | 0);
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1 && (!maskMap || maskMap[y * size + x] === 1)) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  // 共通の色階調
  const INK = hex("251728"), WHITE = hex("ffffff");
  const RED = ramp("3a0714 6e0f1e a3162a d02432 ec3d3c ff7a64 ffc4ac");
  const GOLD = ramp("4a2608 8a5412 cf8d1e ffcb3d fff09a fffbe4");
  const BRASS = ramp("3a2208 6e4410 a86e18 d89a28 f4c84c ffee9a fffbe4");
  const STEEL = ramp("26243a 4a4a63 6f7590 9aa4bd c6d0e2 eef3fc ffffff");
  const IRON = ramp("0c0a16 1c1928 2e2a3e 4a4a63 6f7590 9aa4bd");
  const GREEN = ramp("0c2a22 17472f 23703a 3a9e42 6cca48 b6ee6a eaffc4");
  const BLUE = ramp("121a42 1c2a5e 2b4c96 3579cc 5cb4ee b4e8ff ffffff");
  const TEAL = ramp("06202c 0f3d4a 16687a 22a0a4 55d6c4 b8fbe6 f0fff8");
  const PURPLE = ramp("1c0e36 33195a 59307e 8a4aa6 c46cc0 f4a6d8 fff0fa");
  const WOOD = ramp("241009 3e2019 6b3620 9a5529 c67c3a e8ac5c fbd891");
  const SKIN = ramp("5a3430 8a5a48 b8805e d9a47e f6cda0 ffe9cc fff8ea");
  const ORANGE = ramp("4a1c0c 8a3412 c4551a f07e22 ffab3d ffd57a fff6b0");
  const PAPER = ramp("7a7894 a8a6c0 d0cee0 ece9f2 faf8fc ffffff");

  const pipes = bake(() => {
    [11, 14, 17, 19, 17, 14, 11].forEach((h, i) => {
      const x = 12 + i * 5;
      grp(() => {
        box(x - 0.4, 30 - h, x + 4.4, 33, (u, v, px, py) => {
          const s = (u - x - 2) / 2.4;
          let k = 0.62 - s * 0.22 - Math.abs(s + 0.35) * 0.28 + (vn(u * 4, v * 0.3) - 0.5) * 0.1;
          if (Math.abs(s + 0.4) < 0.13) k += 0.34;
          return sh(BRASS, k, px, py);
        });
        ell(x + 2, 30 - h, 2.5, 1.6, (u, v, px, py, nx, ny) => sh(BRASS, 0.82 - (nx + ny) * 0.14, px, py));
        ell(x + 2, 30 - h, 1.4, 0.8, BRASS[2]);
        // 歌口
        const my = 28.4 - Math.floor(h / 3);
        poly([[x + 0.6, my + 1.6], [x + 2, my - 0.4], [x + 3.4, my + 1.6]], BRASS[1]);
        line(x + 0.6, my + 2, x + 3.4, my + 2, BRASS[12]);
      });
    });
  });
  const body = bake(() => {
    const paint = (R0, base) => (u, v, x, y, d, nx, ny) => sh(R0, base - nx * 0.24 - ny * 0.3 - (u - 30) * 0.003 + (vn(u * 0.5, v * 4) - 0.5) * 0.1, x, y);
    grp(() => { rr(7.5, 30.5, 51.5, 53.5, 1.2, paint(RED, 0.48), 2); });
    grp(() => { rr(5.5, 28.5, 53.5, 33.5, 1.4, paint(BRASS, 0.6), 1.6); });
    grp(() => { rr(6.5, 51.5, 52.5, 55.5, 1.2, paint(WOOD, 0.55), 1.4); });
    rr(10.5, 35.5, 48.5, 49.5, 1.4, (u, v, x, y, d) => sh(BRASS, d < 0.5 ? 0.45 : d < 1.2 ? 0.8 : 0.55, x, y), 1);
    rr(12, 37, 47, 48, 1, paint(RED, 0.3), 1);
    for (let x = 8; x < 52; x += 2.2) { dot(x, 31, BRASS[3]); dot(x + 1, 31, BRASS[12]); }
    const flower = (x, y, R0, core, r) => {
      for (let k = 0; k < 5; k++) {
        const an = k * TAU / 5 - 1.57;
        const px = x + Math.cos(an) * 3 * r, py = y + Math.sin(an) * 3 * r;
        ell(px, py, 2.3 * r, 2.3 * r, R0);
        line(x + Math.cos(an) * 1.6 * r, y + Math.sin(an) * 1.6 * r, x + Math.cos(an) * 3.6 * r, y + Math.sin(an) * 3.6 * r, R0[4]);
      }
      ell(x, y, 1.7 * r, 1.7 * r, core);
      dot(x - 0.4, y - 0.5, WHITE, 1);
    };
    for (const p of [[22, 39, -0.6], [23, 46.4, 0.6], [37, 39, 0.6], [36, 46.4, -0.6]]) {
      grp(() => { cap(p[0] - 2, p[1] - p[2], p[0] + 2, p[1] + p[2], 1.3, 0.6, GREEN); });
    }
    grp(() => { flower(29.5, 42.8, PURPLE, GOLD, 1); });
    grp(() => { flower(17, 42.8, GOLD, RED, 0.92); });
    grp(() => { flower(42.5, 42.8, BLUE, GOLD, 0.92); });
  });
  const wheel = bake(() => {
    for (const wx of [16, 44]) {
      grp(() => {
        ell(wx, 57, 7.1, 7.1, (u, v, x, y, nx, ny) => {
          const d = Math.hypot(nx, ny);
          if (d > 0.7) return sh(WOOD, 0.5 - (nx + ny) * 0.32 + (Math.abs(d - 0.92) < 0.04 ? 0.25 : 0), x, y);
          const a = Math.atan2(ny, nx) * 8 / TAU;
          if (Math.abs(a - Math.round(a)) * d < 0.11) return sh(WOOD, 0.7 - (nx + ny) * 0.3, x, y);
          return IRON[2];
        });
        ell(wx, 57, 2.1, 2.1, BRASS);
      });
    }
  });
  const axle = bake(() => { grp(() => { cap(51, 42, 57, 42, 2, 2, STEEL); }); });
  const notes = [BLUE, RED, GREEN, PURPLE];
  function scene(f) {
    put(pipes);
    put(body);
    put(wheel);
    const a = f * TAU / 24;
    const kx = 57 + Math.cos(a) * 5, ky = 42 + Math.sin(a) * 7;
    put(axle);
    grp(() => { cap(57, 42, kx, ky, 1.7, 1.7, STEEL); ell(57, 42, 3.1, 3.1, STEEL); ell(57, 42, 1.1, 1.1, IRON); ell(kx, ky, 1.9, 1.9, STEEL); });
    grp(() => { cap(kx, ky, kx + 3.2, ky, 2.4, 2.4, WOOD); ell(kx + 3.6, ky, 1.2, 1.9, BRASS); });
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 12) % 48) / 48;
      const left = i % 2 === 0;
      const x = (left ? 10 : 52) + (left ? -3 : 5) * u + Math.sin(u * 9) * 2;
      const y = 26 - u * 19;
      const c = notes[i];
      grp(() => {
        cap(x + 2, y - 7, x + 2, y - 0.4, 0.9, 0.9, c[6]);
        cap(x + 2.4, y - 6.8, x + 4.4, y - 4.6, 0.9, 0.8, c[7]);
        cap(x + 4.4, y - 4.6, x + 4, y - 2.8, 0.8, 0.5, c[7]);
        ell(x, y, 2.8, 2.2, c);
      });
      glint(x - 1.1, y - 0.9, WHITE, 2);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return hand_crank_organ_hi;
},
function(){
const tape_reel_deck_hi = (() => {
  // オープンリールデッキ　12fps・48コマ
  const S = 70, P = 1, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  // 色
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  function ramp(list, steps) {
    const src = list.split(" ").map(hex), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(r, v, x, y, d) {
    const k = Math.floor((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // ノイズ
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 光源は左上
  function light(nx, ny, nz, gloss) {
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2;
    const s = -0.29 * nx - 0.36 * ny + 0.887 * nz;
    if (s > 0.9) v += (s - 0.9) * (gloss === undefined ? 1.8 : gloss);
    if (nx * 0.62 + ny * 0.78 > 0.72) v += 0.08;
    return v;
  }

  // 層
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const F = { d: fb, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let cur = F;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function toPx(u, v) {
    const cx = u - OX, cy = v - OY;
    return [(OX + TX + cx * CA - cy * SA + P + 0.5) * Z, (OY + TY + cx * SA + cy * CA + P + 0.5) * Z];
  }
  function setPx(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    cur.d[y * size + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // 設計座標の範囲を画素ごとに塗る。over=true は描いてある所だけ
  function area(u0, v0, u1, v1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = toPx(k & 1 ? u1 : u0, k & 2 ? v1 : v0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(size - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(size - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - P - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < u0 || u > u1 || v < v0 || v > v1) continue;
        if (over && !cur.d[y * size + x]) continue;
        const c = fn(u, v, x, y);
        if (c) setPx(x, y, c);
      }
    }
  }
  function box(u0, v0, u1, v1, col, over) {
    area(u0, v0, u1, v1, typeof col === "function" ? col : () => col, over);
  }
  // 16bit版と同じマス指定の矩形
  function R(x, y, w, h, col, over) { box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, over); }
  function ell(cx, cy, rx, ry, col, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof col === "number") return col;
      const nz = Math.sqrt(1 - d);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, col, over) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - u, py = y0 + t * dy - v, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof col === "number") return col;
      const s = Math.sqrt(d2) / r, side = (u - x0) * -dy + (v - y0) * dx >= 0 ? s : -s;
      const nx = (-dy / len) * side, ny = (dx / len) * side, nz = Math.sqrt(1 - s * s);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz, t, side);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  function poly(p, col, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(u, v, x, y) : col) : 0;
    }, over);
  }
  // 角丸の面取り箱。d は縁からの距離、nx ny は縁の向き
  function rr(x0, y0, x1, y1, rad, col, bev, over) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, b = bev || 1.6;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      const ax = Math.abs(u - mx) - (hw - rad), ay = Math.abs(v - my) - (hh - rad);
      const qx = Math.max(ax, 0), qy = Math.max(ay, 0), d = Math.hypot(qx, qy) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (-d < b) {
        const k = 1 + d / b, l = Math.hypot(qx, qy);
        if (l > 0) { nx = qx / l; ny = qy / l; } else if (ax > ay) nx = 1; else ny = 1;
        nx *= k * (u < mx ? -1 : 1); ny *= k * (v < my ? -1 : 1);
      }
      if (typeof col === "function") return col(u, v, x, y, -d, nx, ny);
      return sh(col, 0.55 - nx * 0.22 - ny * 0.34 + ((mx - u) / hw + (my - v) / hh) * 0.07, x, y);
    }, over);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w) {
    const a = toPx(x0, y0), b = toPx(x1, y1), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (k - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (k - 1) / 2);
      for (let j = 0; j < k * k; j++) setPx(x + (j % k), y + ((j / k) | 0), c);
    }
  }
  function dot(u, v, c, w) { line(u, v, u, v, c, w); }
  function ink(c, k) { return pack((18 + (c & 255) * k) | 0, (9 + ((c >> 8) & 255) * k * 0.85) | 0, (27 + ((c >> 16) & 255) * k) | 0); }
  function outline(L) {
    const d = L.d, add = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1), ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        let n;
        if ((n = d[i - size])) add.push(i, ink(n, 0.17));
        else if ((n = d[i - 1]) || (n = d[i + 1])) add.push(i, ink(n, 0.23));
        else if ((n = d[i + size])) add.push(i, ink(n, 0.32));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = size; L.y0 = size; L.x1 = -1; L.y1 = -1;
  }
  // 層を重ねる。dx dy は設計座標の移動量
  function put(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x + ox, y + oy, c);
      }
    }
  }
  // 支点(ox,oy)で回して重ねる
  function putRot(L, a, ox, oy, tx, ty) {
    const px = (ox + P + 0.5) * Z, py = (oy + P + 0.5) * Z, mx = Math.round((tx || 0) * Z), my = Math.round((ty || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? L.x1 + 1 : L.x0) - px, dy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + mx + dx * ca - dy * sa, Y = py + my + dx * sa + dy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) setPx(x, y, c);
      }
    }
  }
  // 初期化時に一度だけ描く部品
  function bake(fn, plain) {
    const L = mk(), back = cur, t = [CA, SA, OX, OY, TX, TY];
    cur = L; xf();
    fn();
    if (!plain) outline(L);
    cur = back; [CA, SA, OX, OY, TX, TY] = t;
    return L;
  }
  // 毎コマ描く部品（輪郭付き）
  const pool = [];
  let depth = 0;
  function grp(fn) {
    const L = pool[depth] || (pool[depth] = mk()), back = cur;
    depth++; cur = L;
    fn();
    outline(L);
    cur = back; depth--;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x, y, c);
      }
    }
    wipe(L);
  }
  // 輪郭なしの光（最後に重ねる）
  function glint(u, v, c, w) {
    const p = toPx(u, v), k = w || 2;
    post.push([Math.floor(p[0] - (k - 1) / 2), Math.floor(p[1] - (k - 1) / 2), c, k]);
  }
  function spark(u, v, r, c, c2) {
    const p = toPx(u, v), x = Math.floor(p[0]), y = Math.floor(p[1]), n = Math.round(r * Z), w = c2 || 0xffffffff;
    post.push([x - 1, y - 1, w, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k <= n * 0.55 ? w : c;
      post.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
    }
    for (let k = 2; k <= n * 0.35; k++) post.push([x - k, y - k, c, 1], [x + k, y - k, c, 1], [x - k, y + k, c, 1], [x + k, y + k, c, 1]);
  }
  let maskMap = null;
  function setMask(pred) {
    maskMap = new Uint8Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) maskMap[y * size + x] = pred((x + 0.5) / Z - P - 0.5, (y + 0.5) / Z - P - 0.5) ? 1 : 0;
    }
    const m = maskMap.slice();
    for (let i = size; i < size * (size - 1); i++) if (!m[i] && (m[i - 1] || m[i + 1] || m[i - size] || m[i + size])) maskMap[i] = 2;
  }
  function begin() { wipe(F); post.length = 0; cur = F; depth = 0; xf(); }
  function finish() {
    data.set(fb);
    if (maskMap) {
      const edge = hex("251728");
      for (let i = 0; i < size * size; i++) if (maskMap[i] !== 1) data[i] = maskMap[i] === 2 ? edge : 0;
    }
    for (const q of post) {
      for (let j = 0; j < q[3] * q[3]; j++) {
        const x = q[0] + (j % q[3]), y = q[1] + ((j / q[3]) | 0);
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1 && (!maskMap || maskMap[y * size + x] === 1)) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  // 共通の色階調
  const INK = hex("251728"), WHITE = hex("ffffff");
  const RED = ramp("3a0714 6e0f1e a3162a d02432 ec3d3c ff7a64 ffc4ac");
  const GOLD = ramp("4a2608 8a5412 cf8d1e ffcb3d fff09a fffbe4");
  const BRASS = ramp("3a2208 6e4410 a86e18 d89a28 f4c84c ffee9a fffbe4");
  const STEEL = ramp("26243a 4a4a63 6f7590 9aa4bd c6d0e2 eef3fc ffffff");
  const IRON = ramp("0c0a16 1c1928 2e2a3e 4a4a63 6f7590 9aa4bd");
  const GREEN = ramp("0c2a22 17472f 23703a 3a9e42 6cca48 b6ee6a eaffc4");
  const BLUE = ramp("121a42 1c2a5e 2b4c96 3579cc 5cb4ee b4e8ff ffffff");
  const TEAL = ramp("06202c 0f3d4a 16687a 22a0a4 55d6c4 b8fbe6 f0fff8");
  const PURPLE = ramp("1c0e36 33195a 59307e 8a4aa6 c46cc0 f4a6d8 fff0fa");
  const WOOD = ramp("241009 3e2019 6b3620 9a5529 c67c3a e8ac5c fbd891");
  const SKIN = ramp("5a3430 8a5a48 b8805e d9a47e f6cda0 ffe9cc fff8ea");
  const ORANGE = ramp("4a1c0c 8a3412 c4551a f07e22 ffab3d ffd57a fff6b0");
  const PAPER = ramp("7a7894 a8a6c0 d0cee0 ece9f2 faf8fc ffffff");

  const TAPE = ramp("241008 4a2414 7a4020 a86030");
  const brushed = (base) => (u, v, x, y, d, nx, ny) => sh(STEEL, base - nx * 0.22 - ny * 0.3 + (vn(u * 0.3, v * 7) - 0.5) * 0.13 - (u - 34) * 0.0025, x, y);
  const body = bake(() => {
    R(9, 62, 7, 3, IRON[3]); R(52, 62, 7, 3, IRON[3]);
    grp(() => { rr(5.5, 4.5, 61.5, 61.5, 2.6, brushed(0.62), 2.2); });
    line(8, 43.6, 59, 43.6, STEEL[3], 2); line(8, 44.6, 59, 44.6, STEEL[13]);
    for (const p of [[9, 9], [58, 9], [9, 58], [58, 58]]) { ell(p[0], p[1], 1.5, 1.5, STEEL); line(p[0] - 0.8, p[1] - 0.8, p[0] + 0.8, p[1] + 0.8, IRON[2]); }
    // テープ経路
    for (const l of [[9, 23, 17, 40], [58, 23, 50, 40], [17, 40.4, 50, 40.4]]) {
      line(l[0], l[1], l[2], l[3], TAPE[6], 3);
      line(l[0], l[1] - 0.3, l[2], l[3] - 0.3, TAPE[11]);
    }
    grp(() => { rr(25.5, 35.5, 41.5, 42.5, 1.2, brushed(0.45), 1.4); });
    for (const x of [30.5, 36.5]) { rr(x - 1, 38.6, x + 1, 42, 0.5, IRON[1]); dot(x - 0.4, 39.2, STEEL[10]); }
    for (const x of [18, 49]) grp(() => { ell(x, 39, 2.7, 2.7, STEEL); ell(x, 39, 1, 1, IRON[3]); });
  });
  const reels = [[21, 21, 10.6], [47, 21, 8.6]];
  const reelBase = bake(() => {
    reels.forEach((r) => {
      const [cx, cy, tr] = r;
      grp(() => {
        ell(cx, cy, 13.2, 13.2, (u, v, x, y, nx, ny) => sh(STEEL, 0.62 - (nx + ny) * 0.3, x, y));
        ell(cx, cy, 11.7, 11.7, IRON[2]);
        ell(cx, cy, tr, tr, (u, v, x, y, nx, ny) => {
          const d = Math.hypot(nx, ny);
          const sheen = Math.pow(Math.abs(Math.cos(Math.atan2(ny, nx) - 0.9)), 8) * 0.34;
          return sh(TAPE, 0.34 + Math.sin(d * tr * 4.2) * 0.09 + sheen, x, y);
        });
      });
    });
  });
  const knobs = bake(() => {
    [13, 22, 46, 55].forEach((x, i) => {
      grp(() => {
        ell(x, 58, 2.9, 2.9, (u, v, px, py, nx, ny, nz) => sh(IRON, light(nx, ny, nz) + (Math.floor(Math.atan2(ny, nx) * 7) & 1 && nx * nx + ny * ny > 0.6 ? 0.14 : 0), px, py));
        ell(x, 58, 1.6, 1.6, STEEL);
      });
      line(x, 58, x + (i % 2 ? 1.3 : -1.3), 56.6, IRON[1], 2);
    });
    for (let i = 0; i < 4; i++) grp(() => { rr(27.6 + i * 3.1, 56.5, 30 + i * 3.1, 60.5, 0.6, (u, v, x, y, d, nx, ny) => sh(i === 1 ? RED : IRON, 0.55 - ny * 0.35 - nx * 0.2, x, y), 1); });
    [10, 37].forEach((x) => {
      grp(() => {
        rr(x - 0.8, 44.4, x + 21.8, 55.2, 1.2, brushed(0.4), 1.2);
        box(x, 45.4, x + 21, 54, (u, v, px, py) => sh(SKIN, 0.95 - (v - 45) * 0.028 - Math.abs(u - x - 10) * 0.008, px, py, 0.05));
      });
      for (let k = 0; k <= 16; k++) {
        const a = -2.36 + k * 0.098;
        const r0 = k % 2 ? 8.8 : 8;
        line(x + 10 + Math.cos(a) * r0, 55 + Math.sin(a) * 8, x + 10 + Math.cos(a) * 9.6, 55 + Math.sin(a) * 8.8, k > 11 ? RED[7] : IRON[4]);
      }
    });
    rr(31.6, 7.6, 36.4, 12.4, 1, STEEL, 1);
  });
  function scene(f) {
    put(body);
    put(reelBase);
    const rot = f * TAU / 24;
    reels.forEach((r, n) => {
      const [cx, cy] = r;
      grp(() => {
        ell(cx, cy, 11.9, 11.9, (u, v, x, y, nx, ny) => {
          const d = Math.hypot(nx, ny) * 11.9;
          let p = ((Math.atan2(ny, nx) - rot - n) * 3 / TAU) % 1;
          if (p < 0) p += 1;
          if (d > 4 && p < 0.34) {
            let k = 0.66 - (nx + ny) * 0.2 + (p < 0.06 ? 0.3 : p > 0.27 ? -0.18 : 0);
            if (d > 6 && d < 9.4 && Math.abs(p - 0.17) < 0.07) k -= 0.3;
            return sh(STEEL, k, x, y);
          }
          return d > 10.9 ? sh(STEEL, 0.78 - (nx + ny) * 0.2, x, y) : 0;
        });
        ell(cx, cy, 4.6, 4.6, STEEL);
        for (let k = 0; k < 3; k++) {
          const a = rot + n + k * TAU / 3;
          ell(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, 0.8, 0.8, IRON[2]);
        }
        ell(cx, cy, 1.6, 1.6, RED);
      });
      glint(cx - 0.6, cy - 0.7, WHITE, 2);
    });
    put(knobs);
    [10, 37].forEach((x, n) => {
      const sw = -1.75 + 0.45 * Math.sin(f * TAU / 12 + n * 1.7) + 0.25 * Math.sin(f * TAU / 8 + n);
      line(x + 10, 54, x + 10 + Math.cos(sw) * 8, 54 + Math.sin(sw) * 8, RED[4], 2);
      ell(x + 10.5, 54, 1.8, 1.2, IRON);
      line(x + 1.5, 46.4, x + 6, 46.4, WHITE);
    });
    const on = Math.floor(f / 6) % 2;
    ell(34, 10, 1.8, 1.8, (u, v, x, y, nx, ny, nz) => sh(GREEN, on ? 0.68 + nz * 0.25 : 0.12 + light(nx, ny, nz) * 0.3, x, y));
    if (on) {
      glint(33.3, 9.3, WHITE, 2);
      for (const o of [[-3.2, 0], [3.2, 0]]) glint(34 + o[0], 10 + o[1], GREEN[10], 2);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return tape_reel_deck_hi;
},
function(){
const barcode_scanner_gun_hi = (() => {
  // バーコードリーダー　12fps・24コマ
  const S = 70, P = 1, N = 24;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  // 色
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  function ramp(list, steps) {
    const src = list.split(" ").map(hex), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(r, v, x, y, d) {
    const k = Math.floor((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // ノイズ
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 光源は左上
  function light(nx, ny, nz, gloss) {
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2;
    const s = -0.29 * nx - 0.36 * ny + 0.887 * nz;
    if (s > 0.9) v += (s - 0.9) * (gloss === undefined ? 1.8 : gloss);
    if (nx * 0.62 + ny * 0.78 > 0.72) v += 0.08;
    return v;
  }

  // 層
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const F = { d: fb, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let cur = F;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function toPx(u, v) {
    const cx = u - OX, cy = v - OY;
    return [(OX + TX + cx * CA - cy * SA + P + 0.5) * Z, (OY + TY + cx * SA + cy * CA + P + 0.5) * Z];
  }
  function setPx(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    cur.d[y * size + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // 設計座標の範囲を画素ごとに塗る。over=true は描いてある所だけ
  function area(u0, v0, u1, v1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = toPx(k & 1 ? u1 : u0, k & 2 ? v1 : v0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(size - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(size - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - P - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < u0 || u > u1 || v < v0 || v > v1) continue;
        if (over && !cur.d[y * size + x]) continue;
        const c = fn(u, v, x, y);
        if (c) setPx(x, y, c);
      }
    }
  }
  function box(u0, v0, u1, v1, col, over) {
    area(u0, v0, u1, v1, typeof col === "function" ? col : () => col, over);
  }
  // 16bit版と同じマス指定の矩形
  function R(x, y, w, h, col, over) { box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, over); }
  function ell(cx, cy, rx, ry, col, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof col === "number") return col;
      const nz = Math.sqrt(1 - d);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, col, over) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - u, py = y0 + t * dy - v, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof col === "number") return col;
      const s = Math.sqrt(d2) / r, side = (u - x0) * -dy + (v - y0) * dx >= 0 ? s : -s;
      const nx = (-dy / len) * side, ny = (dx / len) * side, nz = Math.sqrt(1 - s * s);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz, t, side);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  function poly(p, col, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(u, v, x, y) : col) : 0;
    }, over);
  }
  // 角丸の面取り箱。d は縁からの距離、nx ny は縁の向き
  function rr(x0, y0, x1, y1, rad, col, bev, over) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, b = bev || 1.6;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      const ax = Math.abs(u - mx) - (hw - rad), ay = Math.abs(v - my) - (hh - rad);
      const qx = Math.max(ax, 0), qy = Math.max(ay, 0), d = Math.hypot(qx, qy) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (-d < b) {
        const k = 1 + d / b, l = Math.hypot(qx, qy);
        if (l > 0) { nx = qx / l; ny = qy / l; } else if (ax > ay) nx = 1; else ny = 1;
        nx *= k * (u < mx ? -1 : 1); ny *= k * (v < my ? -1 : 1);
      }
      if (typeof col === "function") return col(u, v, x, y, -d, nx, ny);
      return sh(col, 0.55 - nx * 0.22 - ny * 0.34 + ((mx - u) / hw + (my - v) / hh) * 0.07, x, y);
    }, over);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w) {
    const a = toPx(x0, y0), b = toPx(x1, y1), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (k - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (k - 1) / 2);
      for (let j = 0; j < k * k; j++) setPx(x + (j % k), y + ((j / k) | 0), c);
    }
  }
  function dot(u, v, c, w) { line(u, v, u, v, c, w); }
  function ink(c, k) { return pack((18 + (c & 255) * k) | 0, (9 + ((c >> 8) & 255) * k * 0.85) | 0, (27 + ((c >> 16) & 255) * k) | 0); }
  function outline(L) {
    const d = L.d, add = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1), ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        let n;
        if ((n = d[i - size])) add.push(i, ink(n, 0.17));
        else if ((n = d[i - 1]) || (n = d[i + 1])) add.push(i, ink(n, 0.23));
        else if ((n = d[i + size])) add.push(i, ink(n, 0.32));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = size; L.y0 = size; L.x1 = -1; L.y1 = -1;
  }
  // 層を重ねる。dx dy は設計座標の移動量
  function put(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x + ox, y + oy, c);
      }
    }
  }
  // 支点(ox,oy)で回して重ねる
  function putRot(L, a, ox, oy, tx, ty) {
    const px = (ox + P + 0.5) * Z, py = (oy + P + 0.5) * Z, mx = Math.round((tx || 0) * Z), my = Math.round((ty || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? L.x1 + 1 : L.x0) - px, dy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + mx + dx * ca - dy * sa, Y = py + my + dx * sa + dy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) setPx(x, y, c);
      }
    }
  }
  // 初期化時に一度だけ描く部品
  function bake(fn, plain) {
    const L = mk(), back = cur, t = [CA, SA, OX, OY, TX, TY];
    cur = L; xf();
    fn();
    if (!plain) outline(L);
    cur = back; [CA, SA, OX, OY, TX, TY] = t;
    return L;
  }
  // 毎コマ描く部品（輪郭付き）
  const pool = [];
  let depth = 0;
  function grp(fn) {
    const L = pool[depth] || (pool[depth] = mk()), back = cur;
    depth++; cur = L;
    fn();
    outline(L);
    cur = back; depth--;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x, y, c);
      }
    }
    wipe(L);
  }
  // 輪郭なしの光（最後に重ねる）
  function glint(u, v, c, w) {
    const p = toPx(u, v), k = w || 2;
    post.push([Math.floor(p[0] - (k - 1) / 2), Math.floor(p[1] - (k - 1) / 2), c, k]);
  }
  function spark(u, v, r, c, c2) {
    const p = toPx(u, v), x = Math.floor(p[0]), y = Math.floor(p[1]), n = Math.round(r * Z), w = c2 || 0xffffffff;
    post.push([x - 1, y - 1, w, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k <= n * 0.55 ? w : c;
      post.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
    }
    for (let k = 2; k <= n * 0.35; k++) post.push([x - k, y - k, c, 1], [x + k, y - k, c, 1], [x - k, y + k, c, 1], [x + k, y + k, c, 1]);
  }
  let maskMap = null;
  function setMask(pred) {
    maskMap = new Uint8Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) maskMap[y * size + x] = pred((x + 0.5) / Z - P - 0.5, (y + 0.5) / Z - P - 0.5) ? 1 : 0;
    }
    const m = maskMap.slice();
    for (let i = size; i < size * (size - 1); i++) if (!m[i] && (m[i - 1] || m[i + 1] || m[i - size] || m[i + size])) maskMap[i] = 2;
  }
  function begin() { wipe(F); post.length = 0; cur = F; depth = 0; xf(); }
  function finish() {
    data.set(fb);
    if (maskMap) {
      const edge = hex("251728");
      for (let i = 0; i < size * size; i++) if (maskMap[i] !== 1) data[i] = maskMap[i] === 2 ? edge : 0;
    }
    for (const q of post) {
      for (let j = 0; j < q[3] * q[3]; j++) {
        const x = q[0] + (j % q[3]), y = q[1] + ((j / q[3]) | 0);
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1 && (!maskMap || maskMap[y * size + x] === 1)) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  // 共通の色階調
  const INK = hex("251728"), WHITE = hex("ffffff");
  const RED = ramp("3a0714 6e0f1e a3162a d02432 ec3d3c ff7a64 ffc4ac");
  const GOLD = ramp("4a2608 8a5412 cf8d1e ffcb3d fff09a fffbe4");
  const BRASS = ramp("3a2208 6e4410 a86e18 d89a28 f4c84c ffee9a fffbe4");
  const STEEL = ramp("26243a 4a4a63 6f7590 9aa4bd c6d0e2 eef3fc ffffff");
  const IRON = ramp("0c0a16 1c1928 2e2a3e 4a4a63 6f7590 9aa4bd");
  const GREEN = ramp("0c2a22 17472f 23703a 3a9e42 6cca48 b6ee6a eaffc4");
  const BLUE = ramp("121a42 1c2a5e 2b4c96 3579cc 5cb4ee b4e8ff ffffff");
  const TEAL = ramp("06202c 0f3d4a 16687a 22a0a4 55d6c4 b8fbe6 f0fff8");
  const PURPLE = ramp("1c0e36 33195a 59307e 8a4aa6 c46cc0 f4a6d8 fff0fa");
  const WOOD = ramp("241009 3e2019 6b3620 9a5529 c67c3a e8ac5c fbd891");
  const SKIN = ramp("5a3430 8a5a48 b8805e d9a47e f6cda0 ffe9cc fff8ea");
  const ORANGE = ramp("4a1c0c 8a3412 c4551a f07e22 ffab3d ffd57a fff6b0");
  const PAPER = ramp("7a7894 a8a6c0 d0cee0 ece9f2 faf8fc ffffff");

  const gloss = (R0, base) => (u, v, x, y, d, nx, ny) => sh(R0, base - nx * 0.22 - ny * 0.3 + (h2(x, y) - 0.5) * 0.04, x, y);
  const tag = bake(() => {
    grp(() => {
      rr(54.5, 11.5, 66.5, 48, 1.4, gloss(PAPER, 0.78), 1.4);
      const w = [2, 1, 1, 2, 1, 1, 3, 1, 2, 1, 1, 2, 1, 2];
      let y = 16;
      for (let i = 0; i < w.length && y < 44; i++) {
        if (i % 2 === 0) box(56.6, y - 0.4, 64.4, y + w[i] - 0.5, IRON[1]);
        else if (w[i] > 0) line(56.8, y, 64, y, IRON[4]);
        y += w[i] + 1;
      }
      ell(60.5, 13.6, 1.1, 1.1, IRON[3]);
    });
  });
  const grip = bake(() => {
    grp(() => {
      poly([[14, 29], [30, 29], [24, 55], [22, 61], [8, 61], [7, 56]], (x, y, px, py) => {
        const u = x + (y - 29) * 0.3;
        let k = u < 17 ? 0.44 : u < 20 ? 0.36 : u < 28 ? 0.24 : 0.12;
        if (Math.abs(u - 15.6) < 0.5) k += 0.3;
        if (u > 20 && u < 28 && (px % 3 === 0) && (py % 3 === 0)) k += 0.2;
        return sh(IRON, k, px, py);
      });
      for (let k = 0; k < 5; k++) {
        cap(13 - k, 37 + k * 4, 19 - k, 38.4 + k * 4, 0.9, 0.9, IRON[0]);
        line(13 - k, 38.2 + k * 4, 19 - k, 39.6 + k * 4, IRON[8]);
      }
    });
    grp(() => { rr(5.5, 56.5, 26.5, 64, 1.8, gloss(IRON, 0.42), 1.8); line(8, 60.6, 24, 60.6, IRON[1], 2); });
    grp(() => { cap(34, 33, 36, 44, 1.3, 1.3, IRON); cap(36, 44, 26, 47, 1.3, 1.3, IRON); });
  });
  const trigger = bake(() => {
    grp(() => { cap(31, 32, 30, 40, 2.3, 1.7, RED); line(30.2, 33.4, 29.5, 38, RED[10]); });
  });
  const head = bake(() => {
    grp(() => {
      poly([[8, 16], [14, 10], [36, 10], [45, 15], [45, 30], [36, 33], [13, 32], [8, 27]], (x, y, px, py) => {
        let k = 0.72 - (y - 10) * 0.022 - (x - 8) * 0.0018;
        if (y < 12) k += 0.14;
        if (y > 29.5) k -= 0.1;
        if (x < 10) k += 0.1;
        if (Math.abs(y - 13.6 - (x - 14) * 0.01) < 0.55 && x > 14 && x < 34) k += 0.18;
        return sh(STEEL, k + (vn(x * 2.6, y * 2.6) - 0.5) * 0.07, px, py);
      });
      line(12, 24, 40.5, 24, STEEL[3], 2); line(12, 25.2, 40.5, 25.2, STEEL[11]);
      for (let k = 0; k < 4; k++) {
        cap(13 + k * 3, 16, 11 + k * 3, 21, 0.55, 0.55, STEEL[2]);
        line(13.8 + k * 3, 16.4, 11.8 + k * 3, 21.2, STEEL[11]);
      }
      for (const p of [[37, 28], [15, 28.6]]) { ell(p[0], p[1], 1.1, 1.1, STEEL); dot(p[0], p[1], STEEL[2], 2); }
    });
    grp(() => {
      poly([[42, 13], [48.4, 14], [48.4, 31], [42, 32]], (x, y, px, py) => sh(IRON, x < 43.4 ? 0.62 : x < 46 ? 0.32 : 0.16, px, py));
    });
  });
  const PIX = [hex("ffffff"), hex("ffb0a0"), hex("ff4a3c"), hex("d02432"), hex("a3162a")];
  function scene(f) {
    put(tag);
    put(grip);
    const pull = f >= 6 && f < 14 ? 2 : 0;
    put(trigger, -pull, 0);
    put(head);
    const firing = f >= 6 && f < 16;
    rr(45.6, 17, 48, 28, 0.8, (u, v, x, y) => sh(RED, (firing ? 0.76 : 0.34) - Math.abs(v - 21.5) * 0.04, x, y), 0.8);
    const pip = f >= 14 && f < 20;
    grp(() => { rr(29.5, 10.5, 37, 15, 1.2, (u, v, x, y, d, nx, ny) => sh(GREEN, (pip ? 0.82 : 0.34) - ny * 0.24 - nx * 0.1, x, y), 1.2); });
    line(30.8, 11.6, 33.6, 11.6, pip ? WHITE : GREEN[8], 2);
    const sweep = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1][(f + 5) % 24];
    for (const ey of [14, 45]) {
      for (let x = 49; x < 57; x += 0.45) {
        const t = (x - 48) / 8;
        glint(x, 22 + (ey - 22) * t, PIX[3], 1);
      }
    }
    for (let x = 49.5; x < 54.4; x += 0.45) {
      const t = (x - 48) / 8;
      for (let y = 22 - 8 * t + 1; y < 22 + 23 * t - 0.5; y += 0.45) {
        if ((Math.floor(x * 4.4) + Math.floor(y * 2.2) + f) % 6 === 0) glint(x, y, PIX[2], 1);
      }
    }
    const ty = 16 + sweep * 2.3;
    for (let x = 48.6; x <= 65.4; x += 0.4) {
      const y = 22 + (ty - 22) * Math.min(1, (x - 48) / 8);
      glint(x, y - 0.3, PIX[1], 1);
      glint(x, y + 0.2, PIX[2], 2);
      glint(x, y + 1.1, x > 53 ? PIX[3] : PIX[4], 1);
    }
    glint(48.6, 22, PIX[0], 3);
    if (pip) spark(33, 6, 3, GREEN[9], GREEN[12]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return barcode_scanner_gun_hi;
},
function(){
const silicon_wafer_hi = (() => {
  // シリコンウエハー　12fps・48コマ
  const S = 68, P = 0, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  // 色
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  function ramp(list, steps) {
    const src = list.split(" ").map(hex), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(r, v, x, y, d) {
    const k = Math.floor((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // ノイズ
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 光源は左上
  function light(nx, ny, nz, gloss) {
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2;
    const s = -0.29 * nx - 0.36 * ny + 0.887 * nz;
    if (s > 0.9) v += (s - 0.9) * (gloss === undefined ? 1.8 : gloss);
    if (nx * 0.62 + ny * 0.78 > 0.72) v += 0.08;
    return v;
  }

  // 層
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const F = { d: fb, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let cur = F;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function toPx(u, v) {
    const cx = u - OX, cy = v - OY;
    return [(OX + TX + cx * CA - cy * SA + P + 0.5) * Z, (OY + TY + cx * SA + cy * CA + P + 0.5) * Z];
  }
  function setPx(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    cur.d[y * size + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // 設計座標の範囲を画素ごとに塗る。over=true は描いてある所だけ
  function area(u0, v0, u1, v1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = toPx(k & 1 ? u1 : u0, k & 2 ? v1 : v0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(size - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(size - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - P - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < u0 || u > u1 || v < v0 || v > v1) continue;
        if (over && !cur.d[y * size + x]) continue;
        const c = fn(u, v, x, y);
        if (c) setPx(x, y, c);
      }
    }
  }
  function box(u0, v0, u1, v1, col, over) {
    area(u0, v0, u1, v1, typeof col === "function" ? col : () => col, over);
  }
  // 16bit版と同じマス指定の矩形
  function R(x, y, w, h, col, over) { box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, over); }
  function ell(cx, cy, rx, ry, col, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof col === "number") return col;
      const nz = Math.sqrt(1 - d);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, col, over) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - u, py = y0 + t * dy - v, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof col === "number") return col;
      const s = Math.sqrt(d2) / r, side = (u - x0) * -dy + (v - y0) * dx >= 0 ? s : -s;
      const nx = (-dy / len) * side, ny = (dx / len) * side, nz = Math.sqrt(1 - s * s);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz, t, side);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  function poly(p, col, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(u, v, x, y) : col) : 0;
    }, over);
  }
  // 角丸の面取り箱。d は縁からの距離、nx ny は縁の向き
  function rr(x0, y0, x1, y1, rad, col, bev, over) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, b = bev || 1.6;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      const ax = Math.abs(u - mx) - (hw - rad), ay = Math.abs(v - my) - (hh - rad);
      const qx = Math.max(ax, 0), qy = Math.max(ay, 0), d = Math.hypot(qx, qy) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (-d < b) {
        const k = 1 + d / b, l = Math.hypot(qx, qy);
        if (l > 0) { nx = qx / l; ny = qy / l; } else if (ax > ay) nx = 1; else ny = 1;
        nx *= k * (u < mx ? -1 : 1); ny *= k * (v < my ? -1 : 1);
      }
      if (typeof col === "function") return col(u, v, x, y, -d, nx, ny);
      return sh(col, 0.55 - nx * 0.22 - ny * 0.34 + ((mx - u) / hw + (my - v) / hh) * 0.07, x, y);
    }, over);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w) {
    const a = toPx(x0, y0), b = toPx(x1, y1), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (k - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (k - 1) / 2);
      for (let j = 0; j < k * k; j++) setPx(x + (j % k), y + ((j / k) | 0), c);
    }
  }
  function dot(u, v, c, w) { line(u, v, u, v, c, w); }
  function ink(c, k) { return pack((18 + (c & 255) * k) | 0, (9 + ((c >> 8) & 255) * k * 0.85) | 0, (27 + ((c >> 16) & 255) * k) | 0); }
  function outline(L) {
    const d = L.d, add = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1), ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        let n;
        if ((n = d[i - size])) add.push(i, ink(n, 0.17));
        else if ((n = d[i - 1]) || (n = d[i + 1])) add.push(i, ink(n, 0.23));
        else if ((n = d[i + size])) add.push(i, ink(n, 0.32));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = size; L.y0 = size; L.x1 = -1; L.y1 = -1;
  }
  // 層を重ねる。dx dy は設計座標の移動量
  function put(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x + ox, y + oy, c);
      }
    }
  }
  // 支点(ox,oy)で回して重ねる
  function putRot(L, a, ox, oy, tx, ty) {
    const px = (ox + P + 0.5) * Z, py = (oy + P + 0.5) * Z, mx = Math.round((tx || 0) * Z), my = Math.round((ty || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? L.x1 + 1 : L.x0) - px, dy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + mx + dx * ca - dy * sa, Y = py + my + dx * sa + dy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) setPx(x, y, c);
      }
    }
  }
  // 初期化時に一度だけ描く部品
  function bake(fn, plain) {
    const L = mk(), back = cur, t = [CA, SA, OX, OY, TX, TY];
    cur = L; xf();
    fn();
    if (!plain) outline(L);
    cur = back; [CA, SA, OX, OY, TX, TY] = t;
    return L;
  }
  // 毎コマ描く部品（輪郭付き）
  const pool = [];
  let depth = 0;
  function grp(fn) {
    const L = pool[depth] || (pool[depth] = mk()), back = cur;
    depth++; cur = L;
    fn();
    outline(L);
    cur = back; depth--;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x, y, c);
      }
    }
    wipe(L);
  }
  // 輪郭なしの光（最後に重ねる）
  function glint(u, v, c, w) {
    const p = toPx(u, v), k = w || 2;
    post.push([Math.floor(p[0] - (k - 1) / 2), Math.floor(p[1] - (k - 1) / 2), c, k]);
  }
  function spark(u, v, r, c, c2) {
    const p = toPx(u, v), x = Math.floor(p[0]), y = Math.floor(p[1]), n = Math.round(r * Z), w = c2 || 0xffffffff;
    post.push([x - 1, y - 1, w, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k <= n * 0.55 ? w : c;
      post.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
    }
    for (let k = 2; k <= n * 0.35; k++) post.push([x - k, y - k, c, 1], [x + k, y - k, c, 1], [x - k, y + k, c, 1], [x + k, y + k, c, 1]);
  }
  let maskMap = null;
  function setMask(pred) {
    maskMap = new Uint8Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) maskMap[y * size + x] = pred((x + 0.5) / Z - P - 0.5, (y + 0.5) / Z - P - 0.5) ? 1 : 0;
    }
    const m = maskMap.slice();
    for (let i = size; i < size * (size - 1); i++) if (!m[i] && (m[i - 1] || m[i + 1] || m[i - size] || m[i + size])) maskMap[i] = 2;
  }
  function begin() { wipe(F); post.length = 0; cur = F; depth = 0; xf(); }
  function finish() {
    data.set(fb);
    if (maskMap) {
      const edge = hex("251728");
      for (let i = 0; i < size * size; i++) if (maskMap[i] !== 1) data[i] = maskMap[i] === 2 ? edge : 0;
    }
    for (const q of post) {
      for (let j = 0; j < q[3] * q[3]; j++) {
        const x = q[0] + (j % q[3]), y = q[1] + ((j / q[3]) | 0);
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1 && (!maskMap || maskMap[y * size + x] === 1)) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  // 共通の色階調
  const INK = hex("251728"), WHITE = hex("ffffff");
  const RED = ramp("3a0714 6e0f1e a3162a d02432 ec3d3c ff7a64 ffc4ac");
  const GOLD = ramp("4a2608 8a5412 cf8d1e ffcb3d fff09a fffbe4");
  const BRASS = ramp("3a2208 6e4410 a86e18 d89a28 f4c84c ffee9a fffbe4");
  const STEEL = ramp("26243a 4a4a63 6f7590 9aa4bd c6d0e2 eef3fc ffffff");
  const IRON = ramp("0c0a16 1c1928 2e2a3e 4a4a63 6f7590 9aa4bd");
  const GREEN = ramp("0c2a22 17472f 23703a 3a9e42 6cca48 b6ee6a eaffc4");
  const BLUE = ramp("121a42 1c2a5e 2b4c96 3579cc 5cb4ee b4e8ff ffffff");
  const TEAL = ramp("06202c 0f3d4a 16687a 22a0a4 55d6c4 b8fbe6 f0fff8");
  const PURPLE = ramp("1c0e36 33195a 59307e 8a4aa6 c46cc0 f4a6d8 fff0fa");
  const WOOD = ramp("241009 3e2019 6b3620 9a5529 c67c3a e8ac5c fbd891");
  const SKIN = ramp("5a3430 8a5a48 b8805e d9a47e f6cda0 ffe9cc fff8ea");
  const ORANGE = ramp("4a1c0c 8a3412 c4551a f07e22 ffab3d ffd57a fff6b0");
  const PAPER = ramp("7a7894 a8a6c0 d0cee0 ece9f2 faf8fc ffffff");

  const cx = 34, cy = 33, rx = 28, ry = 26;
  const inD = (x, y, oy) => {
    const nx = (x - cx) / rx, ny = (y - cy - oy) / ry;
    return nx * nx + ny * ny <= 1 && y - oy < cy + ry - 2;
  };
  const full = (oy, fn) => box(cx - rx, cy - ry + oy, cx + rx, cy + ry + oy, (u, v, x, y) => inD(u, v, oy) ? fn(u, v, x, y) : 0);
  const rim = bake(() => {
    grp(() => {
      full(4, (u, v, x, y) => sh(STEEL, 0.14 - (u - cx) * 0.003, x, y));
      full(3, (u, v, x, y) => sh(STEEL, 0.46 - (u - cx) * 0.008 + (Math.abs(u - 20) < 1.4 ? 0.3 : 0), x, y));
      full(1.6, (u, v, x, y) => sh(STEEL, 0.68 - (u - cx) * 0.008 + (Math.abs(u - 21) < 1.4 ? 0.26 : 0), x, y));
      full(0, (u, v, x, y) => sh(STEEL, 0.76 - ((u - cx) / rx + (v - cy) / ry) * 0.2, x, y));
    });
  });
  // 虹の帯は色相順。[基本色, 明るい縁, 暗い素子]
  const hues = ["8a4aa6", "3579cc", "3aa8d8", "34c4a8", "6cca48", "e8d850", "f49a38", "f4607a", "c46cc0", "9a5ac0", "5560c0", "3579cc"].map(hex);
  const BAND = [];
  for (let k = 0; k < 96; k++) {
    const i = Math.floor(k / 8), c = mix(hues[i], hues[(i + 1) % 12], (k % 8) / 8);
    BAND.push([c, mix(c, WHITE, 0.42), mix(c, INK, 0.3), mix(c, INK, 0.55), mix(c, WHITE, 0.82)]);
  }
  // 素子の格子は固定なので先に画素ごとの種類を決める
  const cell = new Uint8Array(size * size), sx = new Float32Array(size * size), sy = new Float32Array(size * size), ix = [];
  area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
    const nx = (u - cx) / rx, ny = (v - cy) / ry;
    if (nx * nx + ny * ny > 0.9 || v >= cy + ry - 2) return 0;
    const i = y * size + x;
    const gx = ((u + 1.5) % 5.6 + 5.6) % 5.6, gy = ((v + 4.4) % 5.6 + 5.6) % 5.6;
    let t = 1;
    if (gx < 0.55 || gy < 0.55) t = 4;
    else if (gx < 1.05 || gy < 1.05) t = 2;
    else if (gx > 4.9 || gy > 4.9) t = 3;
    else {
      const a = Math.floor(gx * 2), b = Math.floor(gy * 2), h = h2(a + Math.floor((u + 1.5) / 5.6) * 3, b + Math.floor((v + 4.4) / 5.6) * 7);
      if (gx > 2.2 && gx < 3.9 && gy > 2.2 && gy < 3.9) t = 3;
      else if (h > 0.76) t = 2;
      else if (h < 0.2) t = 3;
      if (nx * nx + ny * ny > 0.8) t = 4;
    }
    cell[i] = t; sx[i] = u - cx; sy[i] = v - cy; ix.push(i);
    return 0;
  });
  const flare = bake(() => {
    for (let k = 0; k <= 60; k++) { const a = 3.45 + k * 0.022; dot(cx + Math.cos(a) * 26.7, cy + Math.sin(a) * 24.7, WHITE, k > 12 && k < 48 ? 2 : 1); }
    for (let k = 0; k <= 30; k++) { const a = 0.45 + k * 0.022; dot(cx + Math.cos(a) * 26.7, cy + Math.sin(a) * 24.7, BLUE[11]); }
  }, true);
  function scene(f) {
    put(rim);
    const th = f * TAU / 48;
    const dir = 0.7 + 0.5 * Math.sin(th);
    const ux = Math.cos(dir), uy = Math.sin(dir);
    for (let k = 0; k < ix.length; k++) {
      const i = ix[k], t = cell[i];
      const s = (sx[i] * ux + sy[i] * uy) / 4.5 + f / 4;
      const b = BAND[((Math.floor(s * 8) % 96) + 96) % 96];
      const d = sx[i] * -uy + sy[i] * ux;
      const sheen = Math.abs(d - 7 * Math.sin(th)) < 4.2;
      let c;
      if (t === 4) c = b[3];
      else if (t === 2) c = sheen ? b[4] : b[1];
      else if (t === 3) c = sheen ? b[0] : b[2];
      else c = sheen ? b[1] : b[0];
      setPx(i % size, (i / size) | 0, c);
    }
    put(flare);
    const t = f % 24;
    if (t < 8) spark(19, 17, t < 3 ? 2 : t < 5 ? 4 : 2, BLUE[11]);
    if (t >= 12 && t < 20) spark(49, 45, t < 15 ? 2 : t < 17 ? 3 : 2, BLUE[11]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return silicon_wafer_hi;
},
function(){
const beeswax_cakes_hi = (() => {
  // 蜜蝋の塊　12fps・48コマ
  const S = 68, P = 0, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  // 色
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  function ramp(list, steps) {
    const src = list.split(" ").map(hex), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(r, v, x, y, d) {
    const k = Math.floor((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // ノイズ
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 光源は左上
  function light(nx, ny, nz, gloss) {
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2;
    const s = -0.29 * nx - 0.36 * ny + 0.887 * nz;
    if (s > 0.9) v += (s - 0.9) * (gloss === undefined ? 1.8 : gloss);
    if (nx * 0.62 + ny * 0.78 > 0.72) v += 0.08;
    return v;
  }

  // 層
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const F = { d: fb, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let cur = F;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function toPx(u, v) {
    const cx = u - OX, cy = v - OY;
    return [(OX + TX + cx * CA - cy * SA + P + 0.5) * Z, (OY + TY + cx * SA + cy * CA + P + 0.5) * Z];
  }
  function setPx(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    cur.d[y * size + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // 設計座標の範囲を画素ごとに塗る。over=true は描いてある所だけ
  function area(u0, v0, u1, v1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = toPx(k & 1 ? u1 : u0, k & 2 ? v1 : v0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(size - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(size - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - P - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < u0 || u > u1 || v < v0 || v > v1) continue;
        if (over && !cur.d[y * size + x]) continue;
        const c = fn(u, v, x, y);
        if (c) setPx(x, y, c);
      }
    }
  }
  function box(u0, v0, u1, v1, col, over) {
    area(u0, v0, u1, v1, typeof col === "function" ? col : () => col, over);
  }
  // 16bit版と同じマス指定の矩形
  function R(x, y, w, h, col, over) { box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, over); }
  function ell(cx, cy, rx, ry, col, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof col === "number") return col;
      const nz = Math.sqrt(1 - d);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, col, over) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - u, py = y0 + t * dy - v, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof col === "number") return col;
      const s = Math.sqrt(d2) / r, side = (u - x0) * -dy + (v - y0) * dx >= 0 ? s : -s;
      const nx = (-dy / len) * side, ny = (dx / len) * side, nz = Math.sqrt(1 - s * s);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz, t, side);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  function poly(p, col, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(u, v, x, y) : col) : 0;
    }, over);
  }
  // 角丸の面取り箱。d は縁からの距離、nx ny は縁の向き
  function rr(x0, y0, x1, y1, rad, col, bev, over) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, b = bev || 1.6;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      const ax = Math.abs(u - mx) - (hw - rad), ay = Math.abs(v - my) - (hh - rad);
      const qx = Math.max(ax, 0), qy = Math.max(ay, 0), d = Math.hypot(qx, qy) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (-d < b) {
        const k = 1 + d / b, l = Math.hypot(qx, qy);
        if (l > 0) { nx = qx / l; ny = qy / l; } else if (ax > ay) nx = 1; else ny = 1;
        nx *= k * (u < mx ? -1 : 1); ny *= k * (v < my ? -1 : 1);
      }
      if (typeof col === "function") return col(u, v, x, y, -d, nx, ny);
      return sh(col, 0.55 - nx * 0.22 - ny * 0.34 + ((mx - u) / hw + (my - v) / hh) * 0.07, x, y);
    }, over);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w) {
    const a = toPx(x0, y0), b = toPx(x1, y1), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (k - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (k - 1) / 2);
      for (let j = 0; j < k * k; j++) setPx(x + (j % k), y + ((j / k) | 0), c);
    }
  }
  function dot(u, v, c, w) { line(u, v, u, v, c, w); }
  function ink(c, k) { return pack((18 + (c & 255) * k) | 0, (9 + ((c >> 8) & 255) * k * 0.85) | 0, (27 + ((c >> 16) & 255) * k) | 0); }
  function outline(L) {
    const d = L.d, add = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1), ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        let n;
        if ((n = d[i - size])) add.push(i, ink(n, 0.17));
        else if ((n = d[i - 1]) || (n = d[i + 1])) add.push(i, ink(n, 0.23));
        else if ((n = d[i + size])) add.push(i, ink(n, 0.32));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = size; L.y0 = size; L.x1 = -1; L.y1 = -1;
  }
  // 層を重ねる。dx dy は設計座標の移動量
  function put(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x + ox, y + oy, c);
      }
    }
  }
  // 支点(ox,oy)で回して重ねる
  function putRot(L, a, ox, oy, tx, ty) {
    const px = (ox + P + 0.5) * Z, py = (oy + P + 0.5) * Z, mx = Math.round((tx || 0) * Z), my = Math.round((ty || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? L.x1 + 1 : L.x0) - px, dy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + mx + dx * ca - dy * sa, Y = py + my + dx * sa + dy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) setPx(x, y, c);
      }
    }
  }
  // 初期化時に一度だけ描く部品
  function bake(fn, plain) {
    const L = mk(), back = cur, t = [CA, SA, OX, OY, TX, TY];
    cur = L; xf();
    fn();
    if (!plain) outline(L);
    cur = back; [CA, SA, OX, OY, TX, TY] = t;
    return L;
  }
  // 毎コマ描く部品（輪郭付き）
  const pool = [];
  let depth = 0;
  function grp(fn) {
    const L = pool[depth] || (pool[depth] = mk()), back = cur;
    depth++; cur = L;
    fn();
    outline(L);
    cur = back; depth--;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x, y, c);
      }
    }
    wipe(L);
  }
  // 輪郭なしの光（最後に重ねる）
  function glint(u, v, c, w) {
    const p = toPx(u, v), k = w || 2;
    post.push([Math.floor(p[0] - (k - 1) / 2), Math.floor(p[1] - (k - 1) / 2), c, k]);
  }
  function spark(u, v, r, c, c2) {
    const p = toPx(u, v), x = Math.floor(p[0]), y = Math.floor(p[1]), n = Math.round(r * Z), w = c2 || 0xffffffff;
    post.push([x - 1, y - 1, w, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k <= n * 0.55 ? w : c;
      post.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
    }
    for (let k = 2; k <= n * 0.35; k++) post.push([x - k, y - k, c, 1], [x + k, y - k, c, 1], [x - k, y + k, c, 1], [x + k, y + k, c, 1]);
  }
  let maskMap = null;
  function setMask(pred) {
    maskMap = new Uint8Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) maskMap[y * size + x] = pred((x + 0.5) / Z - P - 0.5, (y + 0.5) / Z - P - 0.5) ? 1 : 0;
    }
    const m = maskMap.slice();
    for (let i = size; i < size * (size - 1); i++) if (!m[i] && (m[i - 1] || m[i + 1] || m[i - size] || m[i + size])) maskMap[i] = 2;
  }
  function begin() { wipe(F); post.length = 0; cur = F; depth = 0; xf(); }
  function finish() {
    data.set(fb);
    if (maskMap) {
      const edge = hex("251728");
      for (let i = 0; i < size * size; i++) if (maskMap[i] !== 1) data[i] = maskMap[i] === 2 ? edge : 0;
    }
    for (const q of post) {
      for (let j = 0; j < q[3] * q[3]; j++) {
        const x = q[0] + (j % q[3]), y = q[1] + ((j / q[3]) | 0);
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1 && (!maskMap || maskMap[y * size + x] === 1)) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  // 共通の色階調
  const INK = hex("251728"), WHITE = hex("ffffff");
  const RED = ramp("3a0714 6e0f1e a3162a d02432 ec3d3c ff7a64 ffc4ac");
  const GOLD = ramp("4a2608 8a5412 cf8d1e ffcb3d fff09a fffbe4");
  const BRASS = ramp("3a2208 6e4410 a86e18 d89a28 f4c84c ffee9a fffbe4");
  const STEEL = ramp("26243a 4a4a63 6f7590 9aa4bd c6d0e2 eef3fc ffffff");
  const IRON = ramp("0c0a16 1c1928 2e2a3e 4a4a63 6f7590 9aa4bd");
  const GREEN = ramp("0c2a22 17472f 23703a 3a9e42 6cca48 b6ee6a eaffc4");
  const BLUE = ramp("121a42 1c2a5e 2b4c96 3579cc 5cb4ee b4e8ff ffffff");
  const TEAL = ramp("06202c 0f3d4a 16687a 22a0a4 55d6c4 b8fbe6 f0fff8");
  const PURPLE = ramp("1c0e36 33195a 59307e 8a4aa6 c46cc0 f4a6d8 fff0fa");
  const WOOD = ramp("241009 3e2019 6b3620 9a5529 c67c3a e8ac5c fbd891");
  const SKIN = ramp("5a3430 8a5a48 b8805e d9a47e f6cda0 ffe9cc fff8ea");
  const ORANGE = ramp("4a1c0c 8a3412 c4551a f07e22 ffab3d ffd57a fff6b0");
  const PAPER = ramp("7a7894 a8a6c0 d0cee0 ece9f2 faf8fc ffffff");

  const WAX = ramp("5a2a08 8a3e0c b86410 e08a18 f8b428 ffd450 ffec90 fffbe0", 20);
  const grain = (u, v) => (fbm(u * 0.8, v * 1.1) - 0.5) * 0.2;
  const specs = [[21, 41, 8], [45, 43, 0], [33, 24, 16]];
  const shape = (cx, cy) => {
    const rx = 15, ry = 7;
    return [[cx - rx, cy], [cx - rx / 2, cy - ry], [cx + rx / 2, cy - ry], [cx + rx, cy], [cx + rx / 2, cy + ry], [cx - rx / 2, cy + ry]];
  };
  const blocks = specs.map(([cx, cy]) => bake(() => {
    const h = 11, q = shape(cx, cy);
    const face = (a, b, base) => poly([a, b, [b[0], b[1] + h], [a[0], a[1] + h]], (u, v, x, y) => {
      const top = a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0] || 1), d = v - top;
      let k = base + grain(u, v * 0.6) - d * 0.012;
      if (d > h - 1.6) k -= 0.14;
      else if (Math.abs(d - h * 0.55 - Math.sin(u * 0.8) * 0.5) < 0.35) k -= 0.09;
      if (h2(x, y) > 0.975) k += 0.18;
      return sh(WAX, k, x, y);
    });
    grp(() => {
      face(q[0], q[5], 0.52); face(q[5], q[4], 0.38); face(q[4], q[3], 0.24);
      line(q[5][0], q[5][1], q[5][0], q[5][1] + h - 1, WAX[15]);
      line(q[4][0], q[4][1], q[4][0], q[4][1] + h - 1, WAX[11]);
      poly(q, (u, v, x, y) => {
        const s = (u - cx) / 15 + (v - cy) / 7;
        return sh(WAX, 0.74 - s * 0.13 + grain(u, v), x, y);
      });
      line(q[0][0] + 0.8, cy, q[5][0], q[5][1], WAX[17]);
      line(q[5][0], q[5][1], q[4][0], q[4][1], WAX[17]);
      line(q[4][0], q[4][1], q[3][0] - 0.6, q[3][1], WAX[14]);
      ell(cx, cy, 6.2, 2.6, (u, v, x, y, nx, ny) => sh(WAX, 0.66 + (nx + ny) * 0.16, x, y));
      for (let k = 0; k < 6; k++) { const a = k * TAU / 6; line(cx + Math.cos(a) * 1.4, cy + Math.sin(a) * 0.6, cx + Math.cos(a) * 3.8, cy + Math.sin(a) * 1.6, WAX[11]); }
    });
  }));
  // 光が移る面の画素
  const lit = specs.map(([cx, cy], n) => {
    const list = [], L = blocks[n];
    area(cx - 15, cy - 7, cx + 15, cy + 18, (u, v, x, y) => {
      const i = y * size + x, c = L.d[i];
      if (c && (c & 255) > 150) list.push([i, u + (v - cy) * 0.6]);
      return 0;
    });
    return list;
  });
  const combs = bake(() => {
    for (const p of [[48, 54], [55, 58], [41, 58], [12, 57]]) {
      const [x, y] = p;
      grp(() => {
        poly([[x - 4.6, y], [x - 2.2, y - 4.1], [x + 2.2, y - 4.1], [x + 4.6, y], [x + 2.2, y + 4.1], [x - 2.2, y + 4.1]], (u, v, px, py) => sh(WAX, 0.62 - (u - x) * 0.02 - (v - y) * 0.035, px, py));
        poly([[x - 2.8, y], [x - 1.3, y - 2.4], [x + 1.3, y - 2.4], [x + 2.8, y], [x + 1.3, y + 2.4], [x - 1.3, y + 2.4]], (u, v, px, py) => sh(WAX, 0.14 + (v - y + 2.4) * 0.1, px, py));
        line(x - 2.2, y - 3.7, x + 2.2, y - 3.7, WAX[17]);
        dot(x + 0.2, y + 1, WAX[18], 2);
      });
    }
  });
  const honey = (u, v, x, y, nx, ny, nz) => sh(ORANGE, light(nx, ny, nz, 3) * 0.75 + 0.2, x, y);
  function scene(f) {
    for (let n = 0; n < 3; n++) {
      put(blocks[n]);
      const [cx, , phase] = specs[n];
      const lx = cx - 19 + ((f + phase) % 48) * 1.3;
      for (const [i, q] of lit[n]) {
        const d = q - lx;
        if (d >= 0 && d < 3.4) fb[i] = d < 0.8 || d > 2.4 ? mix(fb[i], WAX[17], 0.35) : mix(fb[i], WAX[19], 0.6);
      }
    }
    const t = f % 24;
    grp(() => {
      cap(25, 29, 33, 32, 1.6, 2.1, honey);
      cap(31, 31, 31, 37, 1.5, 1, honey);
      if (t < 8) ell(31, 37 + t * 0.4, 1.6 + t * 0.1, 1.8 + t * 0.15, honey);
      else ell(31, 36.5, 1.5, 1.5, honey);
    });
    if (t >= 8) {
      const y = 40 + (t - 8) * (t - 8) * 0.09;
      if (y < 61) {
        grp(() => { ell(31, y, 2, 2.6, honey); cap(31, y - 3.6, 31, y - 1, 0.4, 1.3, honey); });
        glint(30.3, y - 0.6, WHITE, 2);
      }
    }
    glint(30.2, 31, WHITE, 2); glint(26, 28.6, WAX[19], 3);
    put(combs);
    if (t < 8 && f % 48 < 48) spark(24, 19, t < 4 ? 2 : 3, WAX[16]);
    if (t >= 12 && t < 20) spark(55, 38, 2, WAX[16]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return beeswax_cakes_hi;
},
function(){
const hunger_gauge_meat_hi = (() => {
  // 満腹度ゲージ　12fps・60コマ
  const S = 76, P = 0, N = 60;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  // 色
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  function ramp(list, steps) {
    const src = list.split(" ").map(hex), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(r, v, x, y, d) {
    const k = Math.floor((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // ノイズ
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 光源は左上
  function light(nx, ny, nz, gloss) {
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2;
    const s = -0.29 * nx - 0.36 * ny + 0.887 * nz;
    if (s > 0.9) v += (s - 0.9) * (gloss === undefined ? 1.8 : gloss);
    if (nx * 0.62 + ny * 0.78 > 0.72) v += 0.08;
    return v;
  }

  // 層
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const F = { d: fb, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let cur = F;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function toPx(u, v) {
    const cx = u - OX, cy = v - OY;
    return [(OX + TX + cx * CA - cy * SA + P + 0.5) * Z, (OY + TY + cx * SA + cy * CA + P + 0.5) * Z];
  }
  function setPx(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    cur.d[y * size + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // 設計座標の範囲を画素ごとに塗る。over=true は描いてある所だけ
  function area(u0, v0, u1, v1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = toPx(k & 1 ? u1 : u0, k & 2 ? v1 : v0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(size - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(size - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - P - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < u0 || u > u1 || v < v0 || v > v1) continue;
        if (over && !cur.d[y * size + x]) continue;
        const c = fn(u, v, x, y);
        if (c) setPx(x, y, c);
      }
    }
  }
  function box(u0, v0, u1, v1, col, over) {
    area(u0, v0, u1, v1, typeof col === "function" ? col : () => col, over);
  }
  // 16bit版と同じマス指定の矩形
  function R(x, y, w, h, col, over) { box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, over); }
  function ell(cx, cy, rx, ry, col, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof col === "number") return col;
      const nz = Math.sqrt(1 - d);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, col, over) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - u, py = y0 + t * dy - v, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof col === "number") return col;
      const s = Math.sqrt(d2) / r, side = (u - x0) * -dy + (v - y0) * dx >= 0 ? s : -s;
      const nx = (-dy / len) * side, ny = (dx / len) * side, nz = Math.sqrt(1 - s * s);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz, t, side);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  function poly(p, col, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(u, v, x, y) : col) : 0;
    }, over);
  }
  // 角丸の面取り箱。d は縁からの距離、nx ny は縁の向き
  function rr(x0, y0, x1, y1, rad, col, bev, over) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, b = bev || 1.6;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      const ax = Math.abs(u - mx) - (hw - rad), ay = Math.abs(v - my) - (hh - rad);
      const qx = Math.max(ax, 0), qy = Math.max(ay, 0), d = Math.hypot(qx, qy) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (-d < b) {
        const k = 1 + d / b, l = Math.hypot(qx, qy);
        if (l > 0) { nx = qx / l; ny = qy / l; } else if (ax > ay) nx = 1; else ny = 1;
        nx *= k * (u < mx ? -1 : 1); ny *= k * (v < my ? -1 : 1);
      }
      if (typeof col === "function") return col(u, v, x, y, -d, nx, ny);
      return sh(col, 0.55 - nx * 0.22 - ny * 0.34 + ((mx - u) / hw + (my - v) / hh) * 0.07, x, y);
    }, over);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w) {
    const a = toPx(x0, y0), b = toPx(x1, y1), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (k - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (k - 1) / 2);
      for (let j = 0; j < k * k; j++) setPx(x + (j % k), y + ((j / k) | 0), c);
    }
  }
  function dot(u, v, c, w) { line(u, v, u, v, c, w); }
  function ink(c, k) { return pack((18 + (c & 255) * k) | 0, (9 + ((c >> 8) & 255) * k * 0.85) | 0, (27 + ((c >> 16) & 255) * k) | 0); }
  function outline(L) {
    const d = L.d, add = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1), ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        let n;
        if ((n = d[i - size])) add.push(i, ink(n, 0.17));
        else if ((n = d[i - 1]) || (n = d[i + 1])) add.push(i, ink(n, 0.23));
        else if ((n = d[i + size])) add.push(i, ink(n, 0.32));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = size; L.y0 = size; L.x1 = -1; L.y1 = -1;
  }
  // 層を重ねる。dx dy は設計座標の移動量
  function put(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x + ox, y + oy, c);
      }
    }
  }
  // 支点(ox,oy)で回して重ねる
  function putRot(L, a, ox, oy, tx, ty) {
    const px = (ox + P + 0.5) * Z, py = (oy + P + 0.5) * Z, mx = Math.round((tx || 0) * Z), my = Math.round((ty || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? L.x1 + 1 : L.x0) - px, dy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + mx + dx * ca - dy * sa, Y = py + my + dx * sa + dy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) setPx(x, y, c);
      }
    }
  }
  // 初期化時に一度だけ描く部品
  function bake(fn, plain) {
    const L = mk(), back = cur, t = [CA, SA, OX, OY, TX, TY];
    cur = L; xf();
    fn();
    if (!plain) outline(L);
    cur = back; [CA, SA, OX, OY, TX, TY] = t;
    return L;
  }
  // 毎コマ描く部品（輪郭付き）
  const pool = [];
  let depth = 0;
  function grp(fn) {
    const L = pool[depth] || (pool[depth] = mk()), back = cur;
    depth++; cur = L;
    fn();
    outline(L);
    cur = back; depth--;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x, y, c);
      }
    }
    wipe(L);
  }
  // 輪郭なしの光（最後に重ねる）
  function glint(u, v, c, w) {
    const p = toPx(u, v), k = w || 2;
    post.push([Math.floor(p[0] - (k - 1) / 2), Math.floor(p[1] - (k - 1) / 2), c, k]);
  }
  function spark(u, v, r, c, c2) {
    const p = toPx(u, v), x = Math.floor(p[0]), y = Math.floor(p[1]), n = Math.round(r * Z), w = c2 || 0xffffffff;
    post.push([x - 1, y - 1, w, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k <= n * 0.55 ? w : c;
      post.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
    }
    for (let k = 2; k <= n * 0.35; k++) post.push([x - k, y - k, c, 1], [x + k, y - k, c, 1], [x - k, y + k, c, 1], [x + k, y + k, c, 1]);
  }
  let maskMap = null;
  function setMask(pred) {
    maskMap = new Uint8Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) maskMap[y * size + x] = pred((x + 0.5) / Z - P - 0.5, (y + 0.5) / Z - P - 0.5) ? 1 : 0;
    }
    const m = maskMap.slice();
    for (let i = size; i < size * (size - 1); i++) if (!m[i] && (m[i - 1] || m[i + 1] || m[i - size] || m[i + size])) maskMap[i] = 2;
  }
  function begin() { wipe(F); post.length = 0; cur = F; depth = 0; xf(); }
  function finish() {
    data.set(fb);
    if (maskMap) {
      const edge = hex("251728");
      for (let i = 0; i < size * size; i++) if (maskMap[i] !== 1) data[i] = maskMap[i] === 2 ? edge : 0;
    }
    for (const q of post) {
      for (let j = 0; j < q[3] * q[3]; j++) {
        const x = q[0] + (j % q[3]), y = q[1] + ((j / q[3]) | 0);
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1 && (!maskMap || maskMap[y * size + x] === 1)) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  // 共通の色階調
  const INK = hex("251728"), WHITE = hex("ffffff");
  const RED = ramp("3a0714 6e0f1e a3162a d02432 ec3d3c ff7a64 ffc4ac");
  const GOLD = ramp("4a2608 8a5412 cf8d1e ffcb3d fff09a fffbe4");
  const BRASS = ramp("3a2208 6e4410 a86e18 d89a28 f4c84c ffee9a fffbe4");
  const STEEL = ramp("26243a 4a4a63 6f7590 9aa4bd c6d0e2 eef3fc ffffff");
  const IRON = ramp("0c0a16 1c1928 2e2a3e 4a4a63 6f7590 9aa4bd");
  const GREEN = ramp("0c2a22 17472f 23703a 3a9e42 6cca48 b6ee6a eaffc4");
  const BLUE = ramp("121a42 1c2a5e 2b4c96 3579cc 5cb4ee b4e8ff ffffff");
  const TEAL = ramp("06202c 0f3d4a 16687a 22a0a4 55d6c4 b8fbe6 f0fff8");
  const PURPLE = ramp("1c0e36 33195a 59307e 8a4aa6 c46cc0 f4a6d8 fff0fa");
  const WOOD = ramp("241009 3e2019 6b3620 9a5529 c67c3a e8ac5c fbd891");
  const SKIN = ramp("5a3430 8a5a48 b8805e d9a47e f6cda0 ffe9cc fff8ea");
  const ORANGE = ramp("4a1c0c 8a3412 c4551a f07e22 ffab3d ffd57a fff6b0");
  const PAPER = ramp("7a7894 a8a6c0 d0cee0 ece9f2 faf8fc ffffff");

  const MEAT = ramp("3a140c 6b2c16 9a4a20 c4702c e89c44 ffcc78 ffeab4");
  const EMPTY = ramp("181628 2e2a3e 4a4a63 6f7590");
  const FLASH = ramp("cf8d1e ffd57a fff09a ffffff");
  const frame = bake(() => {
    grp(() => {
      rr(4.5, 26.5, 71, 51, 2.4, (u, v, x, y, d, nx, ny) => sh(WOOD, 0.58 - nx * 0.26 - ny * 0.34 + Math.sin(v * 3.6 + vn(u * 0.18, v * 0.8) * 6) * 0.08 + (vn(u * 0.7, v * 4) - 0.5) * 0.1, x, y), 2.2);
      rr(6.6, 28.6, 69, 49, 1.6, (u, v, x, y, d) => d < 0.6 ? BRASS[5] : sh(IRON, 0.14 + (v - 29) * 0.006 + ((x + y) % 6 === 0 ? 0.07 : 0), x, y), 1);
    });
    for (const p of [[5.8, 27.8], [69.7, 27.8], [5.8, 49.7], [69.7, 49.7]]) grp(() => { ell(p[0], p[1], 1.3, 1.3, BRASS); });
  });
  const icons = [0, 1, 2].map((kind) => bake(() => {
    const x = 36, y = 37;
    const full = kind === 1, flash = kind === 2;
    grp(() => {
      const bone = full ? PAPER : flash ? FLASH : EMPTY;
      cap(x, y + 3, x - 3, y + 8, 1.35, 1.35, bone);
      ell(x - 4.6, y + 7.6, 2, 2, bone);
      ell(x - 2.4, y + 10, 2, 2, bone);
    });
    grp(() => {
      const R0 = full ? MEAT : flash ? FLASH : EMPTY;
      const paint = (u, v, px, py, nx, ny, nz) => {
        let k = light(nx, ny, nz, full ? 2.4 : 0.6) * (full ? 0.92 : 0.8) + 0.04;
        if (full) k += (fbm(u * 1.5, v * 1.5) - 0.5) * 0.32;
        return sh(R0, k, px, py);
      };
      ell(x + 1, y - 3, 5.3, 6.3, paint);
      cap(x, y, x - 1, y + 4, 4.1, 1.8, paint);
    });
    if (full) {
      ell(x - 1.4, y - 6, 1.5, 1.1, MEAT[11]); dot(x - 1.8, y - 6.4, WHITE, 2);
      for (const l of [[-1, 1.4, 3.4, -3], [1.6, 2.6, 4.4, -0.6], [-2.6, -1.6, 0.8, -5]]) {
        line(x + l[0], y + l[1], x + l[2], y + l[3], MEAT[3]);
        line(x + l[0] + 0.5, y + l[1] + 0.4, x + l[2] + 0.5, y + l[3] + 0.4, MEAT[10]);
      }
    }
  }));
  const lamps = [EMPTY, RED, GREEN].map((R0, kind) => bake(() => {
    grp(() => {
      rr(17 - 0.5, 54.5, 17 + 5.5, 59, 1.2, (u, v, x, y, d, nx, ny) => sh(R0, (kind ? 0.64 : 0.42) - ny * 0.3 - nx * 0.18, x, y), 1.3);
    });
    if (kind) line(17.6, 55.6, 20, 55.6, R0[12]);
  }));
  function scene(f) {
    put(frame);
    let filled = 0;
    const level = [1, 1, 1, 1, 1], jump = [0, 0, 0, 0, 0];
    for (let i = 0; i < 5; i++) {
      // 右から順に減る
      const gone = 4 + (4 - i) * 5, back = 33 + i * 5;
      if (f >= gone && f < back) level[i] = 0;
      if (f >= gone && f < gone + 2) level[i] = 2;
      const u = f - back;
      if (u >= 0 && u < 6) jump[i] = [2, 5, 6, 5, 2, -1][u];
      if (level[i] === 1) filled++;
    }
    for (let i = 0; i < 5; i++) {
      const x = 13 + i * 12.5, y = 37 - jump[i];
      put(icons[level[i]], x - 36, -jump[i]);
      if (jump[i] > 3) spark(x + 3, y - 12, 2, GOLD[8]);
      if (level[i] === 2) {
        for (const l of [[-5, -8, -7, -10.5], [5, -8.5, 7, -10.5], [0, -11, 0, -13.5]]) {
          line(x + l[0], y + l[1], x + l[2], y + l[3], RED[9], 2);
        }
      }
    }
    for (let i = 0; i < 5; i++) put(lamps[i < filled ? (filled < 3 ? 1 : 2) : 0], i * 9, 0);
    if (filled === 5 && f % 12 < 6) { spark(9, 22, 2, GOLD[8]); spark(66, 20, 3, GOLD[8]); }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return hunger_gauge_meat_hi;
},
function(){
const music_note_flurry_hi = (() => {
  // 音符の舞　12fps・48コマ
  const S = 74, P = 3, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  // 色
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  function ramp(list, steps) {
    const src = list.split(" ").map(hex), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(r, v, x, y, d) {
    const k = Math.floor((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // ノイズ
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 光源は左上
  function light(nx, ny, nz, gloss) {
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2;
    const s = -0.29 * nx - 0.36 * ny + 0.887 * nz;
    if (s > 0.9) v += (s - 0.9) * (gloss === undefined ? 1.8 : gloss);
    if (nx * 0.62 + ny * 0.78 > 0.72) v += 0.08;
    return v;
  }

  // 層
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const F = { d: fb, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let cur = F;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function toPx(u, v) {
    const cx = u - OX, cy = v - OY;
    return [(OX + TX + cx * CA - cy * SA + P + 0.5) * Z, (OY + TY + cx * SA + cy * CA + P + 0.5) * Z];
  }
  function setPx(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    cur.d[y * size + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // 設計座標の範囲を画素ごとに塗る。over=true は描いてある所だけ
  function area(u0, v0, u1, v1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = toPx(k & 1 ? u1 : u0, k & 2 ? v1 : v0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(size - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(size - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - P - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < u0 || u > u1 || v < v0 || v > v1) continue;
        if (over && !cur.d[y * size + x]) continue;
        const c = fn(u, v, x, y);
        if (c) setPx(x, y, c);
      }
    }
  }
  function box(u0, v0, u1, v1, col, over) {
    area(u0, v0, u1, v1, typeof col === "function" ? col : () => col, over);
  }
  // 16bit版と同じマス指定の矩形
  function R(x, y, w, h, col, over) { box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, over); }
  function ell(cx, cy, rx, ry, col, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof col === "number") return col;
      const nz = Math.sqrt(1 - d);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, col, over) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - u, py = y0 + t * dy - v, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof col === "number") return col;
      const s = Math.sqrt(d2) / r, side = (u - x0) * -dy + (v - y0) * dx >= 0 ? s : -s;
      const nx = (-dy / len) * side, ny = (dx / len) * side, nz = Math.sqrt(1 - s * s);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz, t, side);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  function poly(p, col, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(u, v, x, y) : col) : 0;
    }, over);
  }
  // 角丸の面取り箱。d は縁からの距離、nx ny は縁の向き
  function rr(x0, y0, x1, y1, rad, col, bev, over) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, b = bev || 1.6;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      const ax = Math.abs(u - mx) - (hw - rad), ay = Math.abs(v - my) - (hh - rad);
      const qx = Math.max(ax, 0), qy = Math.max(ay, 0), d = Math.hypot(qx, qy) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (-d < b) {
        const k = 1 + d / b, l = Math.hypot(qx, qy);
        if (l > 0) { nx = qx / l; ny = qy / l; } else if (ax > ay) nx = 1; else ny = 1;
        nx *= k * (u < mx ? -1 : 1); ny *= k * (v < my ? -1 : 1);
      }
      if (typeof col === "function") return col(u, v, x, y, -d, nx, ny);
      return sh(col, 0.55 - nx * 0.22 - ny * 0.34 + ((mx - u) / hw + (my - v) / hh) * 0.07, x, y);
    }, over);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w) {
    const a = toPx(x0, y0), b = toPx(x1, y1), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (k - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (k - 1) / 2);
      for (let j = 0; j < k * k; j++) setPx(x + (j % k), y + ((j / k) | 0), c);
    }
  }
  function dot(u, v, c, w) { line(u, v, u, v, c, w); }
  function ink(c, k) { return pack((18 + (c & 255) * k) | 0, (9 + ((c >> 8) & 255) * k * 0.85) | 0, (27 + ((c >> 16) & 255) * k) | 0); }
  function outline(L) {
    const d = L.d, add = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1), ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        let n;
        if ((n = d[i - size])) add.push(i, ink(n, 0.17));
        else if ((n = d[i - 1]) || (n = d[i + 1])) add.push(i, ink(n, 0.23));
        else if ((n = d[i + size])) add.push(i, ink(n, 0.32));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = size; L.y0 = size; L.x1 = -1; L.y1 = -1;
  }
  // 層を重ねる。dx dy は設計座標の移動量
  function put(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x + ox, y + oy, c);
      }
    }
  }
  // 支点(ox,oy)で回して重ねる
  function putRot(L, a, ox, oy, tx, ty) {
    const px = (ox + P + 0.5) * Z, py = (oy + P + 0.5) * Z, mx = Math.round((tx || 0) * Z), my = Math.round((ty || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? L.x1 + 1 : L.x0) - px, dy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + mx + dx * ca - dy * sa, Y = py + my + dx * sa + dy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) setPx(x, y, c);
      }
    }
  }
  // 初期化時に一度だけ描く部品
  function bake(fn, plain) {
    const L = mk(), back = cur, t = [CA, SA, OX, OY, TX, TY];
    cur = L; xf();
    fn();
    if (!plain) outline(L);
    cur = back; [CA, SA, OX, OY, TX, TY] = t;
    return L;
  }
  // 毎コマ描く部品（輪郭付き）
  const pool = [];
  let depth = 0;
  function grp(fn) {
    const L = pool[depth] || (pool[depth] = mk()), back = cur;
    depth++; cur = L;
    fn();
    outline(L);
    cur = back; depth--;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x, y, c);
      }
    }
    wipe(L);
  }
  // 輪郭なしの光（最後に重ねる）
  function glint(u, v, c, w) {
    const p = toPx(u, v), k = w || 2;
    post.push([Math.floor(p[0] - (k - 1) / 2), Math.floor(p[1] - (k - 1) / 2), c, k]);
  }
  function spark(u, v, r, c, c2) {
    const p = toPx(u, v), x = Math.floor(p[0]), y = Math.floor(p[1]), n = Math.round(r * Z), w = c2 || 0xffffffff;
    post.push([x - 1, y - 1, w, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k <= n * 0.55 ? w : c;
      post.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
    }
    for (let k = 2; k <= n * 0.35; k++) post.push([x - k, y - k, c, 1], [x + k, y - k, c, 1], [x - k, y + k, c, 1], [x + k, y + k, c, 1]);
  }
  let maskMap = null;
  function setMask(pred) {
    maskMap = new Uint8Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) maskMap[y * size + x] = pred((x + 0.5) / Z - P - 0.5, (y + 0.5) / Z - P - 0.5) ? 1 : 0;
    }
    const m = maskMap.slice();
    for (let i = size; i < size * (size - 1); i++) if (!m[i] && (m[i - 1] || m[i + 1] || m[i - size] || m[i + size])) maskMap[i] = 2;
  }
  function begin() { wipe(F); post.length = 0; cur = F; depth = 0; xf(); }
  function finish() {
    data.set(fb);
    if (maskMap) {
      const edge = hex("251728");
      for (let i = 0; i < size * size; i++) if (maskMap[i] !== 1) data[i] = maskMap[i] === 2 ? edge : 0;
    }
    for (const q of post) {
      for (let j = 0; j < q[3] * q[3]; j++) {
        const x = q[0] + (j % q[3]), y = q[1] + ((j / q[3]) | 0);
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1 && (!maskMap || maskMap[y * size + x] === 1)) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  // 共通の色階調
  const INK = hex("251728"), WHITE = hex("ffffff");
  const RED = ramp("3a0714 6e0f1e a3162a d02432 ec3d3c ff7a64 ffc4ac");
  const GOLD = ramp("4a2608 8a5412 cf8d1e ffcb3d fff09a fffbe4");
  const BRASS = ramp("3a2208 6e4410 a86e18 d89a28 f4c84c ffee9a fffbe4");
  const STEEL = ramp("26243a 4a4a63 6f7590 9aa4bd c6d0e2 eef3fc ffffff");
  const IRON = ramp("0c0a16 1c1928 2e2a3e 4a4a63 6f7590 9aa4bd");
  const GREEN = ramp("0c2a22 17472f 23703a 3a9e42 6cca48 b6ee6a eaffc4");
  const BLUE = ramp("121a42 1c2a5e 2b4c96 3579cc 5cb4ee b4e8ff ffffff");
  const TEAL = ramp("06202c 0f3d4a 16687a 22a0a4 55d6c4 b8fbe6 f0fff8");
  const PURPLE = ramp("1c0e36 33195a 59307e 8a4aa6 c46cc0 f4a6d8 fff0fa");
  const WOOD = ramp("241009 3e2019 6b3620 9a5529 c67c3a e8ac5c fbd891");
  const SKIN = ramp("5a3430 8a5a48 b8805e d9a47e f6cda0 ffe9cc fff8ea");
  const ORANGE = ramp("4a1c0c 8a3412 c4551a f07e22 ffab3d ffd57a fff6b0");
  const PAPER = ramp("7a7894 a8a6c0 d0cee0 ece9f2 faf8fc ffffff");

  const ramps = [RED, BLUE, GOLD, GREEN, RED, BLUE];
  const pos = (u) => [34 + Math.sin(u * TAU * 1.5) * (9 + u * 11), 56 - u * 40];
  const glossy = (R0) => (u, v, x, y, nx, ny, nz) => sh(R0, light(nx, ny, nz, 3) * 0.86 + 0.1, x, y);
  const notes = ramps.map((r, i) => bake(() => {
    const x = 34, y = 45, paint = glossy(r);
    grp(() => {
      if (i % 3 === 1) {
        const stem = (sx, sy) => cap(sx, sy - 10, sx, sy - 0.4, 1.1, 1.1, paint);
        ell(x - 4, y, 3.7, 3, paint); ell(x + 5, y - 2, 3.7, 3, paint);
        stem(x - 1.4, y); stem(x + 7.6, y - 2);
        poly([[x - 2.4, y - 11.4], [x + 8.6, y - 13.6], [x + 8.6, y - 9.6], [x - 2.4, y - 7.4]], (u, v, px, py) => {
          const d = v - (y - 11.4 - (u - x + 2.4) * 0.2);
          return sh(r, 0.82 - d * 0.14, px, py);
        });
      } else {
        ell(x - 1, y, 4.7, 3.7, paint);
        cap(x + 2.6, y - 12, x + 2.6, y - 0.6, 1.1, 1.1, paint);
        cap(x + 3, y - 11, x + 7, y - 7, 1.7, 1.4, paint);
        cap(x + 7, y - 7, x + 6, y - 3.6, 1.4, 0.6, paint);
      }
    });
    const hx = x - (i % 3 === 1 ? 5 : 2.6);
    ell(hx, y - 1.2, 1.2, 0.8, r[12]);
    dot(hx - 0.3, y - 1.5, WHITE, 2);
  }));
  const spring = bake(() => {
    ell(34, 61, 13.4, 2.8, PURPLE[4]);
    ell(34, 60.8, 10, 1.9, PURPLE[8]);
    ell(34, 60.7, 6, 1.1, PURPLE[11]);
    ell(34, 60.6, 2.6, 0.6, PURPLE[13]);
  });
  const glow = [GOLD[9], GOLD[12], hex("ff9ab0"), GREEN[11]];
  function scene(f) {
    put(spring);
    for (let i = 0; i < 8; i++) {
      const u = (f * 2 + i * 6) % 24;
      glint(24 + i * 2.9, 59.5 - u * 0.28, PURPLE[11], u < 14 ? 2 : 1);
    }
    for (let i = 0; i < 12; i++) {
      const u = ((f + i * 4) % 48) / 48;
      const p = pos(Math.max(0, u - 0.09));
      const x = p[0] + ((i * 7) % 5) - 2, y = p[1] + 4;
      if ((i + Math.floor(f / 3)) % 3 === 0) spark(x, y, 2, glow[i % 4]);
      else { glint(x, y, glow[i % 4], 3); glint(x, y, WHITE, 1); }
      const q = pos(Math.max(0, u - 0.14));
      glint(q[0] + ((i * 3) % 4) - 1.5, q[1] + 3, glow[i % 4], 1);
    }
    for (let i = 0; i < 6; i++) {
      const u = ((f + i * 8) % 48) / 48;
      const p = pos(u);
      const x = p[0], y = p[1] - Math.abs(Math.sin(u * TAU * 4)) * 2;
      putRot(notes[i], 0.3 * Math.sin(u * TAU * 4), 34, 41, x - 34, y - 45);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return music_note_flurry_hi;
},
function(){
const kongo_jitte_hi = (() => {
  // 十手　12fps・48コマ
  const S = 68, P = 0, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  // 色
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  function ramp(list, steps) {
    const src = list.split(" ").map(hex), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(r, v, x, y, d) {
    const k = Math.floor((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // ノイズ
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 光源は左上
  function light(nx, ny, nz, gloss) {
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2;
    const s = -0.29 * nx - 0.36 * ny + 0.887 * nz;
    if (s > 0.9) v += (s - 0.9) * (gloss === undefined ? 1.8 : gloss);
    if (nx * 0.62 + ny * 0.78 > 0.72) v += 0.08;
    return v;
  }

  // 層
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const F = { d: fb, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let cur = F;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function toPx(u, v) {
    const cx = u - OX, cy = v - OY;
    return [(OX + TX + cx * CA - cy * SA + P + 0.5) * Z, (OY + TY + cx * SA + cy * CA + P + 0.5) * Z];
  }
  function setPx(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    cur.d[y * size + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // 設計座標の範囲を画素ごとに塗る。over=true は描いてある所だけ
  function area(u0, v0, u1, v1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = toPx(k & 1 ? u1 : u0, k & 2 ? v1 : v0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(size - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(size - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - P - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < u0 || u > u1 || v < v0 || v > v1) continue;
        if (over && !cur.d[y * size + x]) continue;
        const c = fn(u, v, x, y);
        if (c) setPx(x, y, c);
      }
    }
  }
  function box(u0, v0, u1, v1, col, over) {
    area(u0, v0, u1, v1, typeof col === "function" ? col : () => col, over);
  }
  // 16bit版と同じマス指定の矩形
  function R(x, y, w, h, col, over) { box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, over); }
  function ell(cx, cy, rx, ry, col, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof col === "number") return col;
      const nz = Math.sqrt(1 - d);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, col, over) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - u, py = y0 + t * dy - v, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof col === "number") return col;
      const s = Math.sqrt(d2) / r, side = (u - x0) * -dy + (v - y0) * dx >= 0 ? s : -s;
      const nx = (-dy / len) * side, ny = (dx / len) * side, nz = Math.sqrt(1 - s * s);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz, t, side);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  function poly(p, col, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(u, v, x, y) : col) : 0;
    }, over);
  }
  // 角丸の面取り箱。d は縁からの距離、nx ny は縁の向き
  function rr(x0, y0, x1, y1, rad, col, bev, over) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, b = bev || 1.6;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      const ax = Math.abs(u - mx) - (hw - rad), ay = Math.abs(v - my) - (hh - rad);
      const qx = Math.max(ax, 0), qy = Math.max(ay, 0), d = Math.hypot(qx, qy) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (-d < b) {
        const k = 1 + d / b, l = Math.hypot(qx, qy);
        if (l > 0) { nx = qx / l; ny = qy / l; } else if (ax > ay) nx = 1; else ny = 1;
        nx *= k * (u < mx ? -1 : 1); ny *= k * (v < my ? -1 : 1);
      }
      if (typeof col === "function") return col(u, v, x, y, -d, nx, ny);
      return sh(col, 0.55 - nx * 0.22 - ny * 0.34 + ((mx - u) / hw + (my - v) / hh) * 0.07, x, y);
    }, over);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w) {
    const a = toPx(x0, y0), b = toPx(x1, y1), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (k - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (k - 1) / 2);
      for (let j = 0; j < k * k; j++) setPx(x + (j % k), y + ((j / k) | 0), c);
    }
  }
  function dot(u, v, c, w) { line(u, v, u, v, c, w); }
  function ink(c, k) { return pack((18 + (c & 255) * k) | 0, (9 + ((c >> 8) & 255) * k * 0.85) | 0, (27 + ((c >> 16) & 255) * k) | 0); }
  function outline(L) {
    const d = L.d, add = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1), ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        let n;
        if ((n = d[i - size])) add.push(i, ink(n, 0.17));
        else if ((n = d[i - 1]) || (n = d[i + 1])) add.push(i, ink(n, 0.23));
        else if ((n = d[i + size])) add.push(i, ink(n, 0.32));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = size; L.y0 = size; L.x1 = -1; L.y1 = -1;
  }
  // 層を重ねる。dx dy は設計座標の移動量
  function put(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x + ox, y + oy, c);
      }
    }
  }
  // 支点(ox,oy)で回して重ねる
  function putRot(L, a, ox, oy, tx, ty) {
    const px = (ox + P + 0.5) * Z, py = (oy + P + 0.5) * Z, mx = Math.round((tx || 0) * Z), my = Math.round((ty || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? L.x1 + 1 : L.x0) - px, dy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + mx + dx * ca - dy * sa, Y = py + my + dx * sa + dy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) setPx(x, y, c);
      }
    }
  }
  // 初期化時に一度だけ描く部品
  function bake(fn, plain) {
    const L = mk(), back = cur, t = [CA, SA, OX, OY, TX, TY];
    cur = L; xf();
    fn();
    if (!plain) outline(L);
    cur = back; [CA, SA, OX, OY, TX, TY] = t;
    return L;
  }
  // 毎コマ描く部品（輪郭付き）
  const pool = [];
  let depth = 0;
  function grp(fn) {
    const L = pool[depth] || (pool[depth] = mk()), back = cur;
    depth++; cur = L;
    fn();
    outline(L);
    cur = back; depth--;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x, y, c);
      }
    }
    wipe(L);
  }
  // 輪郭なしの光（最後に重ねる）
  function glint(u, v, c, w) {
    const p = toPx(u, v), k = w || 2;
    post.push([Math.floor(p[0] - (k - 1) / 2), Math.floor(p[1] - (k - 1) / 2), c, k]);
  }
  function spark(u, v, r, c, c2) {
    const p = toPx(u, v), x = Math.floor(p[0]), y = Math.floor(p[1]), n = Math.round(r * Z), w = c2 || 0xffffffff;
    post.push([x - 1, y - 1, w, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k <= n * 0.55 ? w : c;
      post.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
    }
    for (let k = 2; k <= n * 0.35; k++) post.push([x - k, y - k, c, 1], [x + k, y - k, c, 1], [x - k, y + k, c, 1], [x + k, y + k, c, 1]);
  }
  let maskMap = null;
  function setMask(pred) {
    maskMap = new Uint8Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) maskMap[y * size + x] = pred((x + 0.5) / Z - P - 0.5, (y + 0.5) / Z - P - 0.5) ? 1 : 0;
    }
    const m = maskMap.slice();
    for (let i = size; i < size * (size - 1); i++) if (!m[i] && (m[i - 1] || m[i + 1] || m[i - size] || m[i + size])) maskMap[i] = 2;
  }
  function begin() { wipe(F); post.length = 0; cur = F; depth = 0; xf(); }
  function finish() {
    data.set(fb);
    if (maskMap) {
      const edge = hex("251728");
      for (let i = 0; i < size * size; i++) if (maskMap[i] !== 1) data[i] = maskMap[i] === 2 ? edge : 0;
    }
    for (const q of post) {
      for (let j = 0; j < q[3] * q[3]; j++) {
        const x = q[0] + (j % q[3]), y = q[1] + ((j / q[3]) | 0);
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1 && (!maskMap || maskMap[y * size + x] === 1)) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  // 共通の色階調
  const INK = hex("251728"), WHITE = hex("ffffff");
  const RED = ramp("3a0714 6e0f1e a3162a d02432 ec3d3c ff7a64 ffc4ac");
  const GOLD = ramp("4a2608 8a5412 cf8d1e ffcb3d fff09a fffbe4");
  const BRASS = ramp("3a2208 6e4410 a86e18 d89a28 f4c84c ffee9a fffbe4");
  const STEEL = ramp("26243a 4a4a63 6f7590 9aa4bd c6d0e2 eef3fc ffffff");
  const IRON = ramp("0c0a16 1c1928 2e2a3e 4a4a63 6f7590 9aa4bd");
  const GREEN = ramp("0c2a22 17472f 23703a 3a9e42 6cca48 b6ee6a eaffc4");
  const BLUE = ramp("121a42 1c2a5e 2b4c96 3579cc 5cb4ee b4e8ff ffffff");
  const TEAL = ramp("06202c 0f3d4a 16687a 22a0a4 55d6c4 b8fbe6 f0fff8");
  const PURPLE = ramp("1c0e36 33195a 59307e 8a4aa6 c46cc0 f4a6d8 fff0fa");
  const WOOD = ramp("241009 3e2019 6b3620 9a5529 c67c3a e8ac5c fbd891");
  const SKIN = ramp("5a3430 8a5a48 b8805e d9a47e f6cda0 ffe9cc fff8ea");
  const ORANGE = ramp("4a1c0c 8a3412 c4551a f07e22 ffab3d ffd57a fff6b0");
  const PAPER = ramp("7a7894 a8a6c0 d0cee0 ece9f2 faf8fc ffffff");

  const BLADE = ramp("100e1e 2e2a3e 4a4a63 6f7590 9aa4bd c6d0e2 ffffff");
  const steel = (u, v, x, y, nx, ny, nz, t, s) => {
    let k = 0.36 + light(nx, ny, nz, 3) * 0.34 + (vn((u + v) * 3.4, (u - v) * 0.3) - 0.5) * 0.09;
    if (Math.abs(s + 0.45) < 0.14) k += 0.34;
    else if (Math.abs(s - 0.1) < 0.1) k -= 0.2;
    else if (Math.abs(s - 0.78) < 0.1) k += 0.18;
    return sh(BLADE, k, x, y);
  };
  const hook = bake(() => {
    grp(() => {
      cap(36, 29, 28, 22, 2.4, 2.2, steel);
      cap(28, 22, 30, 19, 2.2, 2.1, steel);
      cap(30, 19, 40, 9, 2.1, 0.9, steel);
    });
    grp(() => { cap(30, 35, 57, 8, 3.2, 2.6, steel); ell(57.5, 7.5, 2.9, 2.9, BLADE); });
    for (let k = 0; k < 3; k++) { const x = 37.5 + k * 1.5, y = 27.5 - k * 1.5; line(x - 1.4, y - 1.4, x + 1, y + 1, BRASS[9]); }
  });
  const handle = bake(() => {
    grp(() => {
      cap(30, 35, 18, 47, 3.7, 3.7, (u, v, x, y, nx, ny, nz, t, s) => {
        const a = (u - v) * 0.5, b = (u + v - 65) * 0.45 + 40;
        const da = Math.abs((a % 3) + Math.abs(s) * 1.4 - 1.8), l = light(nx, ny, nz, 0.6);
        const ph = ((b % 3) + 3) % 3;
        if (ph < 1.9) return sh(RED, l * 0.82 + 0.08 - (ph < 0.35 || ph > 1.55 ? 0.22 : 0) + (da < 0.3 ? -0.1 : 0), x, y);
        return sh(IRON, l * 0.6 + ((x + y) & 1 ? 0.06 : -0.02), x, y);
      });
    });
    grp(() => { cap(27.5, 32.5, 33, 38, 2.5, 2.5, BRASS); line(28, 33.6, 31.8, 37.4, BRASS[4]); });
    grp(() => {
      ell(16.5, 48, 3.9, 3.9, BRASS);
      ell(16.5, 48, 1.5, 1.5, IRON[0]);
    });
  });
  const knot = bake(() => {
    grp(() => {
      ell(17, 53, 3.6, 3.1, (u, v, x, y, nx, ny, nz) => sh(RED, light(nx, ny, nz) + (Math.floor((u + v) * 1.4) % 2 ? 0.1 : -0.06), x, y));
      R(14, 55, 7, 1, (u, v, x, y) => sh(BRASS, 0.75 - (u - 17) * 0.1, x, y));
    });
  });
  function scene(f) {
    const sw = Math.sin(f * TAU / 48 * 2);
    const kx = 17 + sw * 3, ky = 52;
    const cord = (x0, y0, x1, y1) => cap(x0, y0, x1, y1, 1.25, 1.25, (u, v, x, y, nx, ny, nz) => sh(RED, light(nx, ny, nz) * 0.8 + (Math.floor((u - v) * 1.6) % 2 ? 0.16 : -0.04), x, y));
    grp(() => {
      cord(16, 47, 14 + sw, 50); cord(14 + sw, 50, kx, ky);
      cord(16, 47, 20 + sw * 1.5, 49); cord(20 + sw * 1.5, 49, kx, ky);
    });
    grp(() => {
      poly([[kx - 3, ky + 2], [kx + 3, ky + 2], [kx + 6.2 + sw * 3, 63], [kx + 3 + sw * 3, 64], [kx + sw * 3, 63], [kx - 3 + sw * 3, 64.4], [kx - 6.2 + sw * 3, 63]], (u, v, x, y) => {
        const d = (v - ky) / 12, q = (u - kx - sw * 3 * d) / (3 + d * 3.2);
        const strand = (q * 6 + vn(q * 9, v * 0.2)) % 1;
        let k = 0.56 - q * 0.16 - d * 0.06 + (Math.abs(strand) < 0.3 ? -0.2 : Math.abs(strand) > 0.7 ? 0.1 : 0);
        return sh(RED, k, x, y);
      });
    });
    put(knot, sw * 3, 0);
    put(hook);
    put(handle);
    const t = f % 48;
    if (t < 20) {
      const u = t / 19;
      const x = 33 + u * 24, y = 31 - u * 24;
      for (let k = 0; k < 14; k++) glint(x - k * 0.45, y + k * 0.45, k < 5 ? WHITE : BLUE[11], k < 9 ? 2 : 1);
      glint(x - 1.2, y - 0.4, BLUE[11], 2); glint(x, y, WHITE, 3);
      if (t > 14) spark(57, 8, t < 17 ? 3 : 4, BLUE[11]);
    }
    if (t >= 26 && t < 34) spark(40, 10, t < 30 ? 2 : 3, BLUE[9]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return kongo_jitte_hi;
},
function(){
const back_scratcher_hi = (() => {
  // 孫の手　12fps・24コマ
  const S = 72, P = 2, N = 24;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  // 色
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t) | 0, (g + (((b >> 8) & 255) - g) * t) | 0, (bl + (((b >> 16) & 255) - bl) * t) | 0);
  }
  function ramp(list, steps) {
    const src = list.split(" ").map(hex), n = steps || 14, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(r, v, x, y, d) {
    const k = Math.floor((v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // ノイズ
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 光源は左上
  function light(nx, ny, nz, gloss) {
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2;
    const s = -0.29 * nx - 0.36 * ny + 0.887 * nz;
    if (s > 0.9) v += (s - 0.9) * (gloss === undefined ? 1.8 : gloss);
    if (nx * 0.62 + ny * 0.78 > 0.72) v += 0.08;
    return v;
  }

  // 層
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  const F = { d: fb, x0: 0, y0: 0, x1: size - 1, y1: size - 1 };
  let cur = F;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function toPx(u, v) {
    const cx = u - OX, cy = v - OY;
    return [(OX + TX + cx * CA - cy * SA + P + 0.5) * Z, (OY + TY + cx * SA + cy * CA + P + 0.5) * Z];
  }
  function setPx(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    cur.d[y * size + x] = c;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x; if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // 設計座標の範囲を画素ごとに塗る。over=true は描いてある所だけ
  function area(u0, v0, u1, v1, fn, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = toPx(k & 1 ? u1 : u0, k & 2 ? v1 : v0);
      if (p[0] < a) a = p[0]; if (p[0] > e) e = p[0]; if (p[1] < b) b = p[1]; if (p[1] > f) f = p[1];
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(size - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(size - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - P - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - P - 0.5 - OX - TX;
        const u = OX + dx * CA + dy * SA, v = OY - dx * SA + dy * CA;
        if (u < u0 || u > u1 || v < v0 || v > v1) continue;
        if (over && !cur.d[y * size + x]) continue;
        const c = fn(u, v, x, y);
        if (c) setPx(x, y, c);
      }
    }
  }
  function box(u0, v0, u1, v1, col, over) {
    area(u0, v0, u1, v1, typeof col === "function" ? col : () => col, over);
  }
  // 16bit版と同じマス指定の矩形
  function R(x, y, w, h, col, over) { box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, over); }
  function ell(cx, cy, rx, ry, col, over) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof col === "number") return col;
      const nz = Math.sqrt(1 - d);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, col, over) {
    const M = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - u, py = y0 + t * dy - v, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      if (typeof col === "number") return col;
      const s = Math.sqrt(d2) / r, side = (u - x0) * -dy + (v - y0) * dx >= 0 ? s : -s;
      const nx = (-dy / len) * side, ny = (dx / len) * side, nz = Math.sqrt(1 - s * s);
      if (typeof col === "function") return col(u, v, x, y, nx, ny, nz, t, side);
      return sh(col, light(nx, ny, nz), x, y);
    }, over);
  }
  function poly(p, col, over) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    area(a, b, e, f, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(u, v, x, y) : col) : 0;
    }, over);
  }
  // 角丸の面取り箱。d は縁からの距離、nx ny は縁の向き
  function rr(x0, y0, x1, y1, rad, col, bev, over) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2, hh = (y1 - y0) / 2, b = bev || 1.6;
    area(x0, y0, x1, y1, (u, v, x, y) => {
      const ax = Math.abs(u - mx) - (hw - rad), ay = Math.abs(v - my) - (hh - rad);
      const qx = Math.max(ax, 0), qy = Math.max(ay, 0), d = Math.hypot(qx, qy) + Math.min(Math.max(ax, ay), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (-d < b) {
        const k = 1 + d / b, l = Math.hypot(qx, qy);
        if (l > 0) { nx = qx / l; ny = qy / l; } else if (ax > ay) nx = 1; else ny = 1;
        nx *= k * (u < mx ? -1 : 1); ny *= k * (v < my ? -1 : 1);
      }
      if (typeof col === "function") return col(u, v, x, y, -d, nx, ny);
      return sh(col, 0.55 - nx * 0.22 - ny * 0.34 + ((mx - u) / hw + (my - v) / hh) * 0.07, x, y);
    }, over);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w) {
    const a = toPx(x0, y0), b = toPx(x1, y1), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(a[0] + (b[0] - a[0]) * i / n - (k - 1) / 2), y = Math.floor(a[1] + (b[1] - a[1]) * i / n - (k - 1) / 2);
      for (let j = 0; j < k * k; j++) setPx(x + (j % k), y + ((j / k) | 0), c);
    }
  }
  function dot(u, v, c, w) { line(u, v, u, v, c, w); }
  function ink(c, k) { return pack((18 + (c & 255) * k) | 0, (9 + ((c >> 8) & 255) * k * 0.85) | 0, (27 + ((c >> 16) & 255) * k) | 0); }
  function outline(L) {
    const d = L.d, add = [];
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(size - 2, L.x1 + 1), ya = Math.max(1, L.y0 - 1), yb = Math.min(size - 2, L.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (d[i]) continue;
        let n;
        if ((n = d[i - size])) add.push(i, ink(n, 0.17));
        else if ((n = d[i - 1]) || (n = d[i + 1])) add.push(i, ink(n, 0.23));
        else if ((n = d[i + size])) add.push(i, ink(n, 0.32));
      }
    }
    for (let k = 0; k < add.length; k += 2) d[add[k]] = add[k + 1];
    L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = size; L.y0 = size; L.x1 = -1; L.y1 = -1;
  }
  // 層を重ねる。dx dy は設計座標の移動量
  function put(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x + ox, y + oy, c);
      }
    }
  }
  // 支点(ox,oy)で回して重ねる
  function putRot(L, a, ox, oy, tx, ty) {
    const px = (ox + P + 0.5) * Z, py = (oy + P + 0.5) * Z, mx = Math.round((tx || 0) * Z), my = Math.round((ty || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const dx = (k & 1 ? L.x1 + 1 : L.x0) - px, dy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + mx + dx * ca - dy * sa, Y = py + my + dx * sa + dy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const dx = x + 0.5 - px - mx, dy = y + 0.5 - py - my;
        const sx = Math.floor(px + dx * ca + dy * sa), sy = Math.floor(py - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * size + sx];
        if (c) setPx(x, y, c);
      }
    }
  }
  // 初期化時に一度だけ描く部品
  function bake(fn, plain) {
    const L = mk(), back = cur, t = [CA, SA, OX, OY, TX, TY];
    cur = L; xf();
    fn();
    if (!plain) outline(L);
    cur = back; [CA, SA, OX, OY, TX, TY] = t;
    return L;
  }
  // 毎コマ描く部品（輪郭付き）
  const pool = [];
  let depth = 0;
  function grp(fn) {
    const L = pool[depth] || (pool[depth] = mk()), back = cur;
    depth++; cur = L;
    fn();
    outline(L);
    cur = back; depth--;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (c) setPx(x, y, c);
      }
    }
    wipe(L);
  }
  // 輪郭なしの光（最後に重ねる）
  function glint(u, v, c, w) {
    const p = toPx(u, v), k = w || 2;
    post.push([Math.floor(p[0] - (k - 1) / 2), Math.floor(p[1] - (k - 1) / 2), c, k]);
  }
  function spark(u, v, r, c, c2) {
    const p = toPx(u, v), x = Math.floor(p[0]), y = Math.floor(p[1]), n = Math.round(r * Z), w = c2 || 0xffffffff;
    post.push([x - 1, y - 1, w, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k <= n * 0.55 ? w : c;
      post.push([x - k, y, col, 1], [x + k, y, col, 1], [x, y - k, col, 1], [x, y + k, col, 1]);
    }
    for (let k = 2; k <= n * 0.35; k++) post.push([x - k, y - k, c, 1], [x + k, y - k, c, 1], [x - k, y + k, c, 1], [x + k, y + k, c, 1]);
  }
  let maskMap = null;
  function setMask(pred) {
    maskMap = new Uint8Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) maskMap[y * size + x] = pred((x + 0.5) / Z - P - 0.5, (y + 0.5) / Z - P - 0.5) ? 1 : 0;
    }
    const m = maskMap.slice();
    for (let i = size; i < size * (size - 1); i++) if (!m[i] && (m[i - 1] || m[i + 1] || m[i - size] || m[i + size])) maskMap[i] = 2;
  }
  function begin() { wipe(F); post.length = 0; cur = F; depth = 0; xf(); }
  function finish() {
    data.set(fb);
    if (maskMap) {
      const edge = hex("251728");
      for (let i = 0; i < size * size; i++) if (maskMap[i] !== 1) data[i] = maskMap[i] === 2 ? edge : 0;
    }
    for (const q of post) {
      for (let j = 0; j < q[3] * q[3]; j++) {
        const x = q[0] + (j % q[3]), y = q[1] + ((j / q[3]) | 0);
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1 && (!maskMap || maskMap[y * size + x] === 1)) data[y * size + x] = q[2];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  // 共通の色階調
  const INK = hex("251728"), WHITE = hex("ffffff");
  const RED = ramp("3a0714 6e0f1e a3162a d02432 ec3d3c ff7a64 ffc4ac");
  const GOLD = ramp("4a2608 8a5412 cf8d1e ffcb3d fff09a fffbe4");
  const BRASS = ramp("3a2208 6e4410 a86e18 d89a28 f4c84c ffee9a fffbe4");
  const STEEL = ramp("26243a 4a4a63 6f7590 9aa4bd c6d0e2 eef3fc ffffff");
  const IRON = ramp("0c0a16 1c1928 2e2a3e 4a4a63 6f7590 9aa4bd");
  const GREEN = ramp("0c2a22 17472f 23703a 3a9e42 6cca48 b6ee6a eaffc4");
  const BLUE = ramp("121a42 1c2a5e 2b4c96 3579cc 5cb4ee b4e8ff ffffff");
  const TEAL = ramp("06202c 0f3d4a 16687a 22a0a4 55d6c4 b8fbe6 f0fff8");
  const PURPLE = ramp("1c0e36 33195a 59307e 8a4aa6 c46cc0 f4a6d8 fff0fa");
  const WOOD = ramp("241009 3e2019 6b3620 9a5529 c67c3a e8ac5c fbd891");
  const SKIN = ramp("5a3430 8a5a48 b8805e d9a47e f6cda0 ffe9cc fff8ea");
  const ORANGE = ramp("4a1c0c 8a3412 c4551a f07e22 ffab3d ffd57a fff6b0");
  const PAPER = ramp("7a7894 a8a6c0 d0cee0 ece9f2 faf8fc ffffff");

  const AMBER = ramp("3a1c0a 6b3614 9a5520 c67c30 e8a848 fbd480 fff0c0", 18);
  const bamboo = (u, v, x, y, nx, ny, nz) => {
    let k = light(nx, ny, nz, 2.8) * 0.86 + 0.09 + (vn((u - v * 0.56) * 2.2, (u * 0.56 + v) * 0.14) - 0.5) * 0.22;
    if (h2(x, y) > 0.965) k -= 0.16;
    return sh(AMBER, k, x, y);
  };
  const tool = bake(() => {
    for (let i = 0; i < 4; i++) {
      const bx = 34 + i * 5.2, by = 12 + i * 2.6;
      grp(() => {
        cap(bx, by + 4, bx + 2.5, by - 3, 2.8, 2.6, bamboo);
        cap(bx + 2.5, by - 3, bx + 6.5, by - 2, 2.6, 2.3, bamboo);
        cap(bx + 6.5, by - 2, bx + 7, by + 2, 2.3, 1.6, bamboo);
        line(bx + 1.6, by - 0.6, bx + 4, by + 0.2, AMBER[6]);
      });
    }
    grp(() => {
      cap(19, 54, 37, 22, 3.5, 3.5, bamboo);
      poly([[33, 21], [34, 14], [39, 16], [53, 23], [52, 27], [41, 29]], (u, v, x, y) => sh(AMBER, 0.96 - (u + v - 46) * 0.018 + (vn((u - v * 0.5) * 2, v * 0.2) - 0.5) * 0.18, x, y));
      for (let i = 0; i < 3; i++) {
        line(39 + i * 5, 18 + i * 2.6, 36 + i * 5, 23 + i * 2, AMBER[4], 2);
        line(39.8 + i * 5, 18.4 + i * 2.6, 36.8 + i * 5, 23.4 + i * 2, AMBER[15]);
      }
      for (const q of [0.28, 0.72]) {
        const x = 19 + 18 * q, y = 54 - 32 * q;
        line(x - 3, y - 1.8, x + 3, y + 1.6, AMBER[2], 2);
        line(x - 2.4, y - 2.8, x + 3.4, y + 0.4, AMBER[15]);
      }
    });
    ell(20, 51, 1.6, 1.6, AMBER[1]); ell(20.3, 51.3, 0.7, 0.7, AMBER[6]);
  });
  const cordPaint = (u, v, x, y, nx, ny, nz) => sh(RED, light(nx, ny, nz) * 0.8 + (Math.floor((u + v) * 1.6) % 2 ? 0.16 : -0.04), x, y);
  function scene(f) {
    const dy = [0, 1, 3, 3, 1, 0, -1, -3, -3, -1, 0, 0][f % 12];
    const sw = Math.sin(f * TAU / 24 * 2 - 1);
    const hx = 20, hy = 50 + dy, kx = 33 + sw * 3, ky = 53 + dy;
    grp(() => {
      cap(hx, hy, 27, 47 + dy + sw, 1.15, 1.15, cordPaint);
      cap(27, 47 + dy + sw, kx, ky - 1, 1.15, 1.15, cordPaint);
      cap(hx, hy, 26 + sw, 54 + dy, 1.15, 1.15, cordPaint);
      cap(26 + sw, 54 + dy, kx, ky, 1.15, 1.15, cordPaint);
    });
    grp(() => {
      poly([[kx - 2, ky + 1], [kx + 3, ky + 1], [kx + 5.4 + sw * 2, ky + 9], [kx + 3 + sw * 2, ky + 10], [kx + 1 + sw * 2, ky + 9], [kx - 1 + sw * 2, ky + 10.2], [kx - 3.2 + sw * 2, ky + 9]], (u, v, x, y) => {
        const d = (v - ky) / 9, q = u - kx - sw * 2 * d;
        const s = ((q * 1.3) % 1 + 1) % 1;
        return sh(RED, 0.58 - q * 0.045 - d * 0.08 + (s < 0.3 ? -0.2 : s > 0.7 ? 0.1 : 0), x, y);
      });
    });
    grp(() => {
      ell(kx, ky, 2.9, 2.7, (u, v, x, y, nx, ny, nz) => sh(RED, light(nx, ny, nz) + (Math.floor((u - v) * 1.4) % 2 ? 0.1 : -0.06), x, y));
      line(kx - 1.6, ky + 2.4, kx + 2.2, ky + 2.4, BRASS[9], 2);
    });
    put(tool, 0, dy);
    if (Math.abs(dy) >= 1) {
      for (const l of [[59, 28, 63, 27], [58, 33, 62, 34], [54, 36, 56, 39]]) line(l[0], l[1], l[2], l[3], STEEL[5], 2);
    }
    if (f % 24 < 6) spark(24, 24, 2 + (f % 24 > 2 ? 1 : 0), GOLD[7], GOLD[11]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return back_scratcher_hi;
}
]);
