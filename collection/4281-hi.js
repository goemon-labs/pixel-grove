window.pixelBatch("4281-hi",[
function(){
const solar_bobble_doll_hi = (() => {
  // ソーラー首振り人形　12fps・48コマ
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

  const cloth = (R0) => (u, v, x, y, nx, ny, nz) => sh(R0, light(nx, ny, nz, 0.4) + ((x + y) & 1 ? 0.03 : -0.03), x, y);
  const base = bake(() => {
    grp(() => {
      poly([[16, 45.6], [52, 45.6], [57.6, 52], [10.4, 52]], (u, v, x, y) => sh(PAPER, 0.92 - (v - 46) * 0.035 - (u - 34) * 0.004, x, y));
      rr(10.4, 51.6, 57.6, 64.4, 1.6, (u, v, x, y, d, nx, ny) => sh(STEEL, 0.55 - ny * 0.28 - nx * 0.2 - (u - 34) * 0.004 + (vn(u * 0.4, v * 6) - 0.5) * 0.1, x, y), 1.6);
      for (const u of [12.6, 55.4]) for (const v of [53.6, 62.4]) { ell(u, v, 0.8, 0.8, STEEL[12]); dot(u, v, STEEL[3]); }
    });
    ell(34, 47.6, 16, 2.2, PAPER[3]);
  });
  const legs = bake(() => {
    for (const s of [-1, 1]) {
      grp(() => { cap(34 + s * 4, 45, 34 + s * 9, 48, 3.1, 3.1, cloth(BLUE)); });
      grp(() => { ell(34 + s * 11, 48, 4, 3.1, WOOD); });
    }
  });
  const torso = bake(() => {
    grp(() => {
      ell(34, 41, 9.2, 8.2, cloth(GREEN));
      R(31, 42, 7, 6, (u, v, x, y) => sh(BLUE, 0.55 - (u - 34) * 0.04 + ((x + y) % 3 === 0 ? -0.08 : 0.02), x, y));
      line(30.6, 42, 37.4, 42, BLUE[10]);
      line(30, 36, 31.4, 42, BLUE[8], 2); line(38, 36, 36.6, 42, BLUE[6], 2);
      for (const u of [31.3, 36.7]) { ell(u, 43, 0.9, 0.9, GOLD); }
      poly([[30, 34], [34, 37.6], [38, 34]], PAPER[10]);
    });
    for (const s of [-1, 1]) {
      grp(() => {
        cap(34 + s * 7, 38, 34 + s * 13, 43, 2.5, 2.3, cloth(GREEN));
        ell(34 + s * 13.5, 43.5, 2.7, 2.7, SKIN);
      });
    }
    grp(() => { R(31.6, 34.4, 4.8, 3.2, (u, v, x, y) => sh(STEEL, ((y >> 1) & 1 ? 0.35 : 0.8) - (u - 34) * 0.08, x, y)); });
  });
  const head = bake(() => {
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12 + 0.26, c = Math.cos(a), s = Math.sin(a);
      grp(() => {
        cap(34 + c * 8, 21 + s * 8, 34 + c * 15.6, 21 + s * 15.6, 3.9, 0.8, (u, v, x, y, nx, ny, nz, t) => sh(GOLD, light(nx, ny, nz, 0.5) * 0.55 + t * 0.34 + (k > 5 ? 0.2 : 0.08), x, y));
        line(34 + c * 10, 21 + s * 10, 34 + c * 13.6, 21 + s * 13.6, GOLD[4]);
      });
    }
    grp(() => {
      ell(34, 21.5, 11.3, 11.3, (u, v, x, y, nx, ny, nz) => sh(WOOD, light(nx, ny, nz, 0.4) * 0.7 + ((x + y) % 4 < 2 && (x - y + 64) % 4 < 2 ? 0.2 : 0.02), x, y));
      for (let k = 0; k < 34; k++) { const a = k * TAU / 34; dot(34 + Math.cos(a) * 10.2, 21.7 + Math.sin(a) * 10.2, WOOD[9], 2); }
    });
    grp(() => {
      ell(34, 23, 9.6, 9.1, (u, v, x, y, nx, ny, nz) => sh(SKIN, 0.76 + (light(nx, ny, nz, 0.3) - 0.6) * 0.36, x, y));
      const hair = (u, v, x, y) => sh(WOOD, 0.3 + (vn(u * 2.2, v * 0.5) - 0.5) * 0.3 + (v < 14 && u < 33 ? 0.12 : 0), x, y);
      ell(34, 15.4, 8.2, 4.2, (u, v, x, y) => hair(u, v, x, y), true);
      poly([[29.4, 15], [34, 19.6], [35.6, 15]], hair, true);
      poly([[37, 15], [39.6, 18.6], [41, 15.4]], hair, true);
    });
    for (const u of [27.6, 40.4]) { ell(u, 27, 2.1, 1.5, hex("ff9ab0")); dot(u - 0.5, 26.6, hex("ffd0da"), 2); }
    line(32, 27.2, 33, 28.2, RED[2], 2); line(33, 28.2, 35, 28.2, RED[2], 2); line(35, 28.2, 36, 27.2, RED[2], 2);
  });
  const cells = bake(() => {
    R(14.5, 53.5, 40, 9, STEEL[11]);
  });
  function scene(f) {
    const ang = [0, 0.09, 0.15, 0.18, 0.15, 0.09, 0, -0.09, -0.15, -0.18, -0.15, -0.09][f % 12];
    put(base);
    put(cells);
    R(15, 54, 39, 8, (u, v, x, y) => {
      const a = (u - 14.5) % 8, b = (v - 53.5) % 4;
      if (a > 7.3 || b > 3.4) return STEEL[9];
      const s = ((u + v * 2 - f * 2) % 48 + 48) % 48;
      if (s < 2) return BLUE[12];
      if (s < 6) return sh(BLUE, 0.74, x, y);
      let k = 0.34 + (7 - a - b) * 0.026;
      if (Math.abs(a - 3.6) < 0.22 || Math.abs(b - 1.7) < 0.18) k += 0.18;
      return sh(BLUE, k, x, y);
    });
    put(legs);
    put(torso);
    putRot(head, ang, 34, 36);
    xf(ang, 34, 36);
    if (f % 24 === 20 || f % 24 === 21) {
      line(28, 23, 30.6, 23, INK, 2); line(37.4, 23, 40, 23, INK, 2);
    } else {
      for (const ex of [30, 39]) { ell(ex - 0.5, 22.6, 1.5, 2.3, INK); dot(ex - 0.9, 21.5, WHITE, 2); dot(ex, 23.8, WOOD[7], 1); }
    }
    line(28, 19.2, 31, 18.8, WOOD[2]); line(37, 18.8, 40, 19.2, WOOD[2]);
    xf();
    if (f % 24 < 8) spark(55, 45, 2 + (f % 8 > 3 ? 1 : 0), GOLD[8]);
    if (f % 24 >= 12 && f % 24 < 20) spark(12, 43, 2, GOLD[8]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return solar_bobble_doll_hi;
},
function(){
const snowy_japanese_garden_hi = (() => {
  // 雪見の日本庭園　12fps・48コマ
  const S = 72, P = 0, N = 48;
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

  setMask((x, y) => {
    const dx = Math.max(13 - x, 0, x - 58), dy = Math.max(13 - y, 0, y - 58);
    return x >= 4.6 && x <= 66.4 && y >= 4.6 && y <= 66.4 && dx * dx + dy * dy <= 72;
  });
  const NIGHT = ramp("0c1030 141a46 1c2a5e 2b4c96 4a68b0 7a94cc");
  const SNOW = ramp("4c5a92 7482b4 9aa8d2 bcc8e6 dce4f6 f2f6ff ffffff");
  const PINE = ramp("06181c 0c2a22 17472f 23603a 3a8244 5aa04c");
  const STONE = ramp("1c1a2e 34324a 4a4a63 6f7590 9aa4bd c6d0e2");
  const snowDome = (cx, cy, rx, ry) => ell(cx, cy, rx, ry, (u, v, x, y, nx, ny, nz) => sh(SNOW, light(nx, ny, nz, 0.6) * 0.62 + 0.4 + (vn(u * 0.9, v * 1.2) - 0.5) * 0.12, x, y));
  const stone = (u, v, x, y, d, nx, ny) => sh(STONE, 0.5 - nx * 0.25 - ny * 0.3 + (vn(u * 1.6, v * 1.6) - 0.5) * 0.3 + (h2(x, y) - 0.5) * 0.14, x, y);
  const back = bake(() => {
    R(4, 4, 64, 64, (u, v, x, y) => sh(NIGHT, 0.04 + (v - 5) / 34 * 0.62 + (vn(u * 0.1, v * 0.34) - 0.5) * 0.16, x, y, 0.16));
    for (let i = 0; i < 28; i++) dot(6 + h2(i, 1) * 60, 6 + h2(i, 2) * 16, NIGHT[h2(i, 4) > 0.6 ? 13 : 9], 1);
    ell(54, 14, 4.6, 4.6, (u, v, x, y, nx, ny) => sh(GOLD, 0.92 - (nx + ny) * 0.08 - (vn(u * 1.1, v * 1.1) > 0.6 ? 0.14 : 0), x, y));
    ell(16, 36, 20, 9.6, (u, v, x, y, nx, ny) => sh(SNOW, 0.34 - ny * 0.24 + (vn(u * 0.6, v) - 0.5) * 0.12, x, y));
    ell(52, 34, 24, 9.8, (u, v, x, y, nx, ny) => sh(SNOW, 0.3 - ny * 0.24 + (vn(u * 0.6, v) - 0.5) * 0.12, x, y));
    for (let i = 0; i < 9; i++) {
      const x = 33 + i * 3.6 + h2(i, 8), y = 31 - h2(i, 9) * 3;
      poly([[x - 2.2, y], [x, y - 5 - h2(i, 3) * 3], [x + 2.2, y]], PINE[1]);
      line(x - 0.4, y - 4.6, x - 1.6, y - 1.6, SNOW[4]);
    }
    R(4, 35.5, 64, 32, (u, v, x, y) => sh(SNOW, 0.6 + (v - 36) / 90 + (fbm(u * 0.16, v * 0.34) - 0.5) * 0.3, x, y, 0.1));
  }, true);
  const garden = bake(() => {
    // 松
    grp(() => {
      const bark = (u, v, x, y, nx, ny, nz) => sh(WOOD, light(nx, ny, nz) * 0.7 + (vn(u * 2.4, v * 0.9) - 0.5) * 0.45, x, y);
      cap(19, 50, 17, 34, 3.1, 2.1, bark); cap(17, 36, 20, 20, 2.1, 1.3, bark); cap(17, 34, 27, 30, 1.3, 1, bark);
    });
    [[19, 17, 10, 4.6], [12, 27, 9, 4.6], [27, 29, 10, 4.6], [15, 39, 9, 4.1]].forEach((p, i) => {
      grp(() => {
        ell(p[0], p[1], p[2], p[3], (u, v, x, y, nx, ny, nz) => sh(PINE, light(nx, ny, nz, 0.2) * 0.7 + (vn(u * 3, v * 1.4) - 0.5) * 0.5 + 0.06, x, y));
        for (let k = -p[2] + 1.4; k < p[2] - 1; k += 1.5) {
          const j = h2(k * 9, i);
          line(p[0] + k, p[1] + 1.4 + j, p[0] + k + (k < 0 ? -0.9 : 0.9), p[1] + 3.6 + j * 1.6, PINE[j > 0.5 ? 2 : 6]);
        }
        snowDome(p[0] - 1, p[1] - 2, p[2] - 1.6, p[3] - 1.8);
        snowDome(p[0] - p[2] * 0.45, p[1] - 1.4, p[2] * 0.34, 1.7);
        snowDome(p[0] + p[2] * 0.38, p[1] - 1.2, p[2] * 0.3, 1.5);
      });
    });
    // 池
    grp(() => {
      ell(39, 55, 24.2, 9.6, (u, v, x, y, nx, ny) => sh(STONE, 0.5 - ny * 0.3 + (vn(u * 0.9, v * 1.3) > 0.55 ? 0.22 : -0.04), x, y));
      ell(39, 55.5, 21.6, 7.6, (u, v, x, y, nx, ny) => sh(NIGHT, 0.04 + Math.max(0, ny) * 0.22 + (ny < -0.6 ? -0.04 : 0.04), x, y, 0.1));
    });
    for (let i = 0; i < 13; i++) { const a = i * TAU / 13 + 0.3; if (i % 3) snowDome(39 + Math.cos(a) * 23, 55 + Math.sin(a) * 8.8, 2.2, 1.1); }
    // 赤い橋
    const deck = (x) => 41 + Math.pow((x - 37) / 21, 2) * 13;
    grp(() => {
      for (let x = 15.6; x <= 58.4; x += 0.4) {
        const y = deck(x), seam = Math.abs((x % 4) - 2) < 0.22;
        cap(x, y + 0.2, x, y + 3.2, 0.45, 0.45, (u, v, px, py) => sh(RED, v < y + 0.9 ? 0.82 : v < y + 2.4 ? (seam ? 0.3 : 0.55) : 0.22, px, py));
      }
      for (let x = 16; x <= 58; x += 0.5) dot(x, deck(x) - 0.4, SNOW[10], 2);
    });
    grp(() => {
      for (let x = 19; x <= 55; x += 9) {
        const y = deck(x + 0.5);
        cap(x + 0.5, y - 6, x + 0.5, y - 0.4, 1.2, 1.2, RED);
        ell(x + 0.5, y - 6.8, 1.5, 1.2, GOLD);
      }
      for (let x = 19; x <= 55.5; x += 0.5) { dot(x, deck(x) - 4.6, RED[10], 2); dot(x, deck(x) - 3.9, RED[5], 2); dot(x, deck(x) - 2.2, RED[6]); }
    });
  });
  const lantern = bake(() => {
    grp(() => {
      rr(51.5, 35.5, 56.5, 41.5, 0.6, stone, 1.2);
      rr(47.5, 39.5, 60.5, 43.8, 1.2, stone, 1.4);
      rr(48.5, 25.5, 59.5, 36.5, 0.8, stone, 1.4);
    });
  });
  const roof = bake(() => {
    grp(() => {
      poly([[43.6, 27.4], [49, 23], [54, 18.6], [60, 23], [65.6, 27.4], [54, 26]], (u, v, x, y) => sh(STONE, 0.5 - (u - 54) * 0.018 - (v - 23) * 0.04 + (h2(x, y) - 0.5) * 0.15, x, y));
      poly([[46, 25.2], [54, 17.8], [63, 25.2], [59.6, 23.4], [56.6, 25.4], [52.4, 23.2], [49.4, 25]], (u, v, x, y) => sh(SNOW, 0.88 - (u - 50) * 0.022 - (v - 20) * 0.03, x, y));
      snowDome(54.5, 18, 2.6, 2);
    });
    grp(() => { snowDome(55, 44, 9, 2.4); });
    grp(() => { snowDome(12, 58, 10.4, 5.2); });
    grp(() => { snowDome(24, 63, 14.4, 4.4); });
    for (const p of [[9, 55], [14, 52.6], [19, 56]]) { line(p[0], p[1] + 2, p[0] - 1, p[1] - 2, WOOD[4]); line(p[0], p[1] + 2, p[0] + 1.6, p[1] - 1.2, WOOD[6]); }
  });
  const WINDOW = ramp("c4551a f07e22 ffab3d ffd57a fff09a fffbe4");
  function scene(f) {
    put(back);
    put(garden);
    for (let i = 0; i < 8; i++) {
      const x = 23 + i * 4.6 + Math.sin(f * TAU / 24 + i * 2) * 2, y = 54 + (i * 3) % 7;
      line(x, y, x + 3, y, NIGHT[i % 2 ? 8 : 11]);
    }
    for (let y = 56.5; y < 62.5; y += 1.2) {
      const off = Math.sin(f * TAU / 16 + y * 2) * 1.1;
      line(35 + off + (y % 2), y, 40 + off, y, y < 59 ? RED[5] : RED[3]);
      line(51 + off, y - 0.4, 55 + off, y - 0.4, ORANGE[y < 59 ? 8 : 5]);
    }
    const fl = [0, 1, 2, 1, 0, 2, 1, 2][Math.floor(f / 3) % 8];
    ell(54, 31.5, 9.4 + fl * 0.8, 8.8 + fl * 0.6, (u, v, x, y, nx, ny) => {
      const d = Math.hypot(nx, ny);
      return (BAYER[(y & 3) * 4 + (x & 3)] < (1 - d) * 15) ? ORANGE[d < 0.6 ? 6 : 4] : 0;
    });
    put(lantern);
    R(51, 28, 7, 7, (u, v, x, y) => sh(WINDOW, 0.9 + (fl - 1) * 0.08 - Math.hypot(u - 54, v - 31.6) * 0.13, x, y, 0.1));
    line(54, 27.8, 54, 34.4, STONE[3], 2); line(50.8, 31.4, 57.4, 31.4, STONE[3]);
    put(roof);
    for (let i = 0; i < 30; i++) {
      const yy = 6 + ((i * 29 + f * 60 / 48) % 60);
      const x = 7 + (i * 23) % 58 + Math.sin(f * TAU / 24 + i) * 1.1;
      if (i % 4 === 0) { glint(x, yy, WHITE, 3); glint(x + 0.5, yy + 0.5, SNOW[9], 2); }
      else if (i % 4 === 1) glint(x, yy, SNOW[10], 1);
      else glint(x, yy, WHITE, 2);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return snowy_japanese_garden_hi;
},
function(){
const skyscraper_dusk_hi = (() => {
  // 摩天楼の夕暮れ　12fps・48コマ
  const S = 72, P = 0, N = 48;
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

  setMask((x, y) => {
    const dx = Math.max(13 - x, 0, x - 58), dy = Math.max(13 - y, 0, y - 58);
    return x >= 4.6 && x <= 66.4 && y >= 4.6 && y <= 66.4 && dx * dx + dy * dy <= 72;
  });
  const SKY = ramp("26103f 33195a 59307e 8a4aa6 c46cc0 ec3d3c f07e22 ffab3d ffd57a", 24);
  const WALL = ramp("0e0b1e 181432 251d48 352861 4a3878 6a4c92");
  const towers = [[7, 27, 9], [15, 15, 10], [26, 25, 8], [33, 10, 11], [45, 24, 8], [52, 18, 10], [62, 30, 5]];
  const back = bake(() => {
    R(4, 4, 64, 43.6, (u, v, x, y) => sh(SKY, (v - 5) / 42 + (vn(u * 0.07, v * 0.45) - 0.5) * 0.1, x, y, 0.08));
    ell(47, 40, 10.4, 10.4, (u, v, x, y, nx, ny) => (v > 38 && Math.floor(v * 1.3) % 3 === 0) ? 0 : sh(GOLD, 0.92 - (ny + 1) * 0.2, x, y));
    for (const b of [[5, 33, 8], [17, 29, 7], [36, 31, 6], [56, 28, 11]]) {
      R(b[0], b[1], b[2], 47 - b[1], (u, v, x, y) => sh(PURPLE, 0.2 + (v - 28) / 60 + ((x % 4 === 0 && y % 5 === 0) ? 0.25 : 0), x, y));
    }
  }, true);
  const city = bake(() => {
    towers.forEach((t, n) => {
      const x = t[0], y = t[1], w = t[2];
      R(x, y, w, 47 - y, (u, v, px, py) => {
        const side = u > x + w - 2.6;
        let k = side ? 0.06 : 0.3 + (u - x < 0.4 ? 0.34 : 0) - (v - y) * 0.004;
        if (!side && n % 2 === 0 && px % 3 === 0) k -= 0.08;
        if (!side && n % 3 === 1 && py % 5 === 0) k += 0.1;
        if (v < y + 0.2) k += 0.45;
        return sh(WALL, k, px, py);
      });
    });
    R(20, 10, 1, 5, WALL[3]); R(38, 6, 1, 4, WALL[3]); R(57, 13, 1, 5, WALL[3]);
    R(34.5, 8.6, 8, 1.4, WALL[5]); R(16.5, 13.6, 4, 1.4, WALL[5]); R(54, 16.6, 6, 1.4, WALL[5]);
    line(7, 26, 12, 26, WALL[7]);
  }, true);
  const water = bake(() => {
    R(4, 47, 64, 21, (u, v, x, y) => sh(WALL, 0.72 - (v - 47) / 26 + (vn(u * 0.18, v * 1.5) - 0.5) * 0.3, x, y, 0.12));
    line(4.6, 46.8, 66.4, 46.8, WALL[1], 2);
    line(4.6, 47.6, 66.4, 47.6, PURPLE[6]);
  }, true);
  const lit = [hex("b4e8ff"), hex("ffcb3d"), hex("fff09a")];
  const dim = [hex("2b4c96"), hex("8a5412"), hex("cf8d1e")];
  function scene(f) {
    put(back);
    for (let i = 0; i < 9; i++) {
      if ((f + i * 7) % 16 < 11) {
        const x = 9 + (i * 17) % 56, y = 7 + (i * 5) % 9;
        glint(x, y, i % 2 ? PURPLE[11] : WHITE, (f + i * 7) % 16 < 6 ? 2 : 1);
      }
    }
    for (const c of [[12, 17, 10], [40, 12, 14]]) {
      const x = c[0] + 2 * Math.sin(f * TAU / 48 + c[1]);
      cap(x, c[1], x + c[2], c[1], 0.7, 0.7, SKY[11]); cap(x + 3, c[1] + 1.1, x + 3 + c[2], c[1] + 1.1, 0.6, 0.6, SKY[14]);
    }
    put(city);
    towers.forEach((t, n) => {
      const x = t[0], y = t[1], w = t[2];
      for (let wy = y + 3, r = 0; wy < 44; wy += 3, r++) {
        for (let wx = x + 2, c = 0; wx < x + w - 1; wx += 2, c++) {
          const h = (n * 31 + r * 17 + c * 11 + r * c * 5) % 48;
          const on = (f + h) % 48 < 27, side = wx > x + w - 3;
          const k = h % 5 === 0 ? 0 : h % 3 ? 1 : 2;
          if (on) {
            R(wx - 0.1, wy, 1.1, 1.7, side ? dim[k] : lit[k]);
            if (!side) dot(wx - 0.2, wy - 0.1, WHITE, 1);
          } else R(wx - 0.1, wy, 1.1, 1.7, side ? WALL[1] : WALL[6]);
        }
      }
    });
    if (f % 12 < 6) { glint(38, 5.6, RED[10], 3); glint(20, 9.6, RED[10], 3); glint(57, 12.6, RED[10], 3); }
    put(water);
    towers.forEach((t, n) => {
      for (let y = 48.2; y < 63; y += 0.82) {
        const off = Math.sin(f * TAU / 12 + y * 1.3) * (y - 46) / 9;
        const gap = Math.floor(y * 1.22) % 3 === 0;
        if (!gap) line(t[0] + off, y, t[0] + off + t[2] - 2, y, WALL[y < 55 ? 2 : 3]);
        const h = (n * 13 + Math.floor(y) * 7) % 48;
        if (Math.floor(y * 1.22) % 2 && (f + h) % 48 < 27) {
          const bx = t[0] + off + 2 + h % Math.max(1, t[2] - 4);
          line(bx, y, bx + 1.4, y, dim[y < 56 ? 2 : 1]);
          if (y < 54) dot(bx + 0.5, y, lit[1], 1);
        }
      }
    });
    for (let y = 49; y < 66; y += 1.3) {
      const w = 9 - (y - 49) / 3 + 2 * Math.sin(f * TAU / 16 + y * 1.4);
      if (w < 1) continue;
      line(47 - w / 2, y, 47 + w / 2, y, ORANGE[y < 55 ? 11 : 7]);
      if (w > 4) line(47 - w / 5, y, 47 + w / 5, y, y < 55 ? GOLD[11] : ORANGE[9]);
    }
    for (let i = 0; i < 9; i++) {
      const x = 8 + (i * 19 + f / 2) % 55, y = 50 + (i * 7) % 14;
      line(x, y, x + 2.6, y, PURPLE[i % 3 ? 7 : 9]);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return skyscraper_dusk_hi;
},
function(){
const underground_lake_hi = (() => {
  // 地底湖の鍾乳洞　12fps・48コマ
  const S = 72, P = 0, N = 48;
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

  setMask((x, y) => {
    const dx = (x - 35.5) / 31.6, dy = (y - 35.5) / 31.1;
    return dx * dx * dx * dx + dy * dy * dy * dy <= 1;
  });
  const CAVE = ramp("0a0a1a 141430 1c2448 123e5a 16687a 22a0a4", 18);
  const LAKE = ramp("082a3c 0f3d4a 16687a 22a0a4 55d6c4 b8fbe6 f4fffb", 20);
  const LIME = ramp("2e2c48 565474 8a84a0 bcb4c4 e4dcd8 f8f2e8 ffffff");
  const ROCK = ramp("0c0a18 181628 2a2a42 40425e 5c6480");
  const back = bake(() => {
    R(3, 4, 66, 62, (u, v, x, y) => {
      const d = Math.hypot((u - 36) / 28, (v - 42) / 26);
      return sh(CAVE, 0.92 - d * 0.82 + (fbm(u * 0.2, v * 0.16) - 0.5) * 0.3, x, y, 0.14);
    });
    for (let i = 0; i < 13; i++) {
      const x = 10 + i * 4.4 + h2(i, 2) * 2, len = 6 + h2(i, 5) * 16;
      poly([[x - 1.6, 5], [x + 1.6, 5], [x, 8 + len]], (u, v, px, py) => sh(CAVE, 0.24 + (u < x ? 0.12 : 0), px, py));
    }
  }, true);
  const water = bake(() => {
    R(3, 45, 66, 22, (u, v, x, y) => sh(LAKE, 0.76 - (v - 45) / 30 + (vn(u * 0.14, v * 0.9) - 0.5) * 0.2, x, y, 0.1));
    line(4, 44.8, 68, 44.8, LAKE[18], 2);
  }, true);
  function spike(x, y, w, len, bias) {
    grp(() => {
      const up = len < 0;
      poly([[x - w, y], [x - w * 0.62, y + len * 0.28], [x - w * 0.34, y + len * 0.6], [x - 0.8, y + len], [x + 0.8, y + len], [x + w * 0.4, y + len * 0.58], [x + w * 0.6, y + len * 0.3], [x + w, y]], (u, v, px, py) => {
        const t = cl((v - y) / len, 0, 1), half = w * (1 - t) * 0.92 + 0.8 * t, s = (u - x) / half;
        let k = 0.66 - s * 0.3 - Math.abs(s + 0.45) * 0.22 + (vn(u * 2.4, v * 0.3) - 0.5) * 0.34 + bias;
        if (((v + vn(u * 0.8, 3) * 2) % 4) < 0.5) k -= 0.14;
        if (s > 0.72) return sh(LAKE, 0.42, px, py);
        if (up ? t > 0.9 : t < 0.14) k -= 0.2;
        return sh(LIME, k, px, py);
      });
    });
  }
  const rocks = bake(() => {
    spike(14, 7, 7, 27, 0.02); spike(25, 6, 4, 17, 0.08); spike(34, 6, 3, 10, -0.16);
    spike(47, 6, 5, 22, 0.08); spike(58, 7, 7, 31, 0.02); spike(40, 6, 2, 6, -0.16);
    spike(8, 50, 6, -18, -0.1); spike(62, 49, 6, -14, -0.1); spike(53, 48, 3, -9, 0.06);
    const rock = (cx, cy, rx, ry) => ell(cx, cy, rx, ry, (u, v, x, y, nx, ny, nz) => sh(ROCK, light(nx, ny, nz, 0.1) * 0.8 + (fbm(u * 0.9, v * 0.9) - 0.5) * 0.6, x, y));
    grp(() => { for (let x = 4; x <= 67; x += 6) rock(x, 6, 5.2, 3.5 + (x * 7) % 3); });
    grp(() => { for (let y = 8; y < 64; y += 7) { rock(4, y, 4.8, 4.8); rock(67, y, 4.8, 4.8); } });
    spike(36, 6, 3, 19, 0.1);
  });
  function scene(f) {
    put(back);
    put(water);
    const cols = [[14, 13], [25, 8], [47, 11], [58, 15], [36, 6]];
    cols.forEach((c, n) => {
      for (let y = 49; y < 49 + c[1]; y += 0.86) {
        const off = Math.sin(f * TAU / 16 + y * 1.1 + n) * 1.3;
        const w = Math.max(0.6, 4.4 * (1 - (y - 49) / c[1]));
        if (Math.floor(y * 1.16) % 3) line(c[0] - w / 2 + off, y, c[0] + w / 2 + off, y, LAKE[y < 55 ? 16 : 13]);
      }
    });
    for (let i = 0; i < 12; i++) {
      const x = 9 + (i * 23) % 52 + 2 * Math.sin(f * TAU / 24 + i), y = 47.5 + (i * 7) % 16;
      line(x, y, x + 3.4, y, LAKE[i % 3 ? 11 : 14]);
      dot(x + 1, y - 0.4, LAKE[15], 1);
    }
    put(rocks);
    const t = f % 48;
    if (t < 16) {
      const y = 27 + t * t * 26 / 225;
      glint(36, y - 1.6, LAKE[14], 1); glint(36, y - 0.8, LAKE[17], 2); glint(36, y, LAKE[18], 3); glint(35.8, y - 0.3, WHITE, 2);
    } else {
      for (let k = 0; k < 3; k++) {
        const r = (t - 16 - k * 7) * 0.75 + 2;
        if (r < 2 || r > 21) continue;
        const col = r < 9 ? WHITE : r < 15 ? LAKE[17] : LAKE[14];
        for (let a = 0; a < 180; a++) {
          const an = a * TAU / 180;
          glint(36 + Math.cos(an) * r, 54 + Math.sin(an) * r * 0.36, col, r < 9 ? 2 : 1);
          if (Math.sin(an) > 0.2 && r < 17) glint(36 + Math.cos(an) * r, 54.7 + Math.sin(an) * r * 0.36, LAKE[5], 1);
        }
      }
      if (t < 21) {
        const h = t - 16;
        glint(34 - h * 0.4, 52.5 - h * 0.8 + h * h * 0.12, WHITE, 2); glint(38 + h * 0.4, 52 - h + h * h * 0.14, WHITE, 2); glint(36, 51 - h * 1.1 + h * h * 0.2, LAKE[17], 2);
      }
    }
    for (let i = 0; i < 6; i++) {
      const u = (f + i * 8) % 48;
      if (u < 10) spark(16 + (i * 29) % 42, 34 + (i * 11) % 13, 0.8 + (u > 2 && u < 7 ? 0.8 : 0), LAKE[15]);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return underground_lake_hi;
},
function(){
const rotating_gear_floor_hi = (() => {
  // 回る歯車の足場　12fps・48コマ
  const S = 72, P = 2, N = 48;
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

  const K2 = 0.5;
  function gear(cx, cy, Rr, teeth, rot, depth, holes) {
    const inside = (x, y) => {
      const u = x - cx, v = (y - cy) / K2, r2 = u * u + v * v;
      if (r2 > Rr * Rr) return false;
      if (r2 <= (Rr - 3.5) * (Rr - 3.5)) return true;
      let p = ((Math.atan2(v, u) - rot) * teeth / TAU) % 1;
      if (p < 0) p += 1;
      return r2 <= (Rr - 3.5 * cl((Math.abs(p - 0.27) - 0.21) * 9, 0, 1)) ** 2;
    };
    grp(() => {
      // 側面の厚み
      box(cx - Rr - 1, cy - Rr * K2, cx + Rr + 1, cy + Rr * K2 + depth, (x, y, px, py) => {
        for (let d = 1; d <= depth; d += 1) {
          if (inside(x, y - d)) {
            const s = (x - cx) / Rr;
            let k = 0.42 - s * 0.2 - Math.abs(s + 0.45) * 0.14 - d * 0.02;
            if (d > depth - 0.9) k -= 0.16;
            if (((px >> 1) % 5) === 0) k -= 0.07;
            return sh(BRASS, k, px, py);
          }
        }
        return 0;
      });
      // 上面
      box(cx - Rr - 1, cy - Rr * K2 - 0.5, cx + Rr + 1, cy + Rr * K2 + 0.5, (x, y, px, py) => {
        if (!inside(x, y)) return 0;
        if (!inside(x, y - 0.6) || !inside(x - 0.6, y)) return BRASS[12];
        const u = x - cx, v = (y - cy) / K2, r = Math.hypot(u, v);
        const th = Math.atan2(v, u) - rot;
        let a = (th * holes / TAU) % 1;
        if (a < 0) a += 1;
        if (r > Rr * 0.34 && r < Rr * 0.66 && a > 0.2 && a < 0.8) {
          if (r > Rr * 0.57 && v < 0) return sh(BRASS, 0.08, px, py);
          if (a < 0.25 || r < Rr * 0.39) return sh(BRASS, 0.7, px, py);
          return sh(BRASS, 0.2 + (r / Rr - 0.34) * 0.1, px, py);
        }
        let k = 0.56 - (u + v * 0.6) / Rr * 0.24;
        k += Math.sin(r * 4.4) * 0.035;
        k += Math.max(0, Math.cos(Math.atan2(v, u) * 2 + 1.9)) * 0.12;
        if (Math.abs(r - Rr * 0.74) < 0.45) k -= 0.2;
        else if (Math.abs(r - Rr * 0.74 - 0.8) < 0.4) k += 0.16;
        return sh(BRASS, k, px, py);
      });
      for (let i = 0; i < holes; i++) {
        const a = rot + i * TAU / holes;
        const x = cx + Math.cos(a) * Rr * 0.55, y = cy + Math.sin(a) * Rr * 0.55 * K2;
        ell(x, y, 1.1, 0.7, STEEL); dot(x - 0.3, y - 0.2, WHITE, 1);
      }
    });
  }
  const pillar = (x, w) => (u, v, px, py) => {
    const s = (u - x) / w;
    let k = 0.62 - Math.abs(s - 0.3) * 0.9 + (vn(u * 4, v * 0.3) - 0.5) * 0.12;
    if (Math.abs(s - 0.26) < 0.05) k += 0.25;
    return sh(STEEL, k, px, py);
  };
  const plate = (R0, lift) => (u, v, x, y, nx, ny) => sh(R0, 0.45 - nx * 0.28 - ny * 0.32 + (lift || 0), x, y);
  const stand = bake(() => {
    grp(() => { ell(27, 58, 17.2, 5.7, plate(STEEL)); });
    for (let i = 0; i < 7; i++) { const a = 0.3 + i * 0.42; dot(27 + Math.cos(a) * 14, 58 + Math.sin(a) * 4, STEEL[12], 2); dot(27.4 + Math.cos(a) * 14, 58.5 + Math.sin(a) * 4, STEEL[2]); }
    grp(() => {
      box(20.6, 31.5, 33.6, 57.5, pillar(20.6, 13));
      for (const y of [40, 48.6]) rr(20, y, 34.2, y + 2.4, 0.8, plate(BRASS, 0.05), 1);
    });
    grp(() => { box(18.6, 52, 35.6, 55.6, pillar(18.6, 17)); ell(27, 52, 9, 3, plate(STEEL, 0.15)); });
  });
  const hub = bake(() => {
    grp(() => {
      ell(27, 30, 6.2, 3.6, plate(STEEL));
      box(23.5, 24, 30.5, 30, pillar(23.5, 7));
      ell(27, 24, 3.7, 2.2, plate(STEEL, 0.3));
    });
  });
  const stand2 = bake(() => {
    grp(() => { box(47.6, 45.5, 54.6, 60, pillar(47.6, 7)); ell(51, 59.6, 8.2, 3.1, plate(STEEL)); });
  });
  const hub2 = bake(() => {
    grp(() => { box(48.6, 40, 53.6, 44, pillar(48.6, 5)); ell(51, 40, 2.9, 1.7, plate(STEEL, 0.3)); });
  });
  function scene(f) {
    put(stand);
    const a = f / 48 * TAU;
    gear(27, 29, 23, 12, a / 6, 6, 6);
    put(hub);
    const ra = a / 6;
    dot(27 + Math.cos(ra * 6) * 2.2, 24 + Math.sin(ra * 6) * 1.2, STEEL[1], 2);
    dot(27 - Math.cos(ra * 6) * 2.2, 24 - Math.sin(ra * 6) * 1.2, STEEL[1], 2);
    put(stand2);
    gear(51, 44, 13, 8, -a / 4 + 0.35, 5, 4);
    put(hub2);
    if (f % 24 < 6) spark(10, 23, 2 + (f % 24 > 2 ? 1 : 0), BRASS[11]);
    if (f % 24 >= 12 && f % 24 < 18) spark(58, 40, 2, BRASS[11]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return rotating_gear_floor_hi;
},
function(){
const terraced_earth_strata_hi = (() => {
  // 地層の断面　12fps・48コマ
  const S = 72, P = 2, N = 48;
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

  const wav = (x, b) => b + Math.sin(x * 0.23 + b) * 1.6 + Math.sin(x * 0.11 + b * 2) * 1.2 + (vn(x * 0.9, b) - 0.5) * 0.7;
  const LAYERS = [
    ramp("2a140c 3e2019 6b3620 8a4a26 ad6a34"),
    ramp("5a3410 8a5412 bb8428 e0ac50 fbd891"),
    ramp("1c1a2c 2e2a3e 4a4a63 6f7590 9aa4bd"),
    ramp("3c0a14 6e0f1e a3162a c43a34 ee7a5a")
  ];
  function strata(x, y, px, py, shade) {
    const a = wav(x, 28), b = wav(x, 38), c = wav(x, 47);
    const n = y < a ? 0 : y < b ? 1 : y < c ? 2 : 3;
    const d = Math.min(Math.abs(y - a), Math.abs(y - b), Math.abs(y - c));
    let k = 0.56 + (fbm(x * 0.5, y * 1.5) - 0.5) * 0.5 + (h2(px, py) - 0.5) * 0.18;
    if (d < 0.45) k = 0.08;
    else if (d < 1.4 && (y > a && (Math.abs(y - a) === d || y - b === d || y - c === d))) k += 0.3;
    if (Math.sin(y * 2.3 + vn(x * 0.25, y * 0.3) * 6) > 0.92) k -= 0.14;
    const g = h2(Math.floor(x * 1.2), Math.floor(y * 1.4));
    if (g > 0.95) k += 0.3; else if (g < 0.05) k -= 0.26;
    return sh(LAYERS[n], k + shade, px, py);
  }
  const block = bake(() => {
    grp(() => {
      poly([[6, 19], [49, 19], [49, 62], [42, 60], [34, 63], [24, 60], [15, 62], [6, 59]], (x, y, px, py) => strata(x, y, px, py, (x < 9 ? 0.16 : 0) - (y > 55 ? (y - 55) * 0.025 : 0) - (x - 6) * 0.0016));
      poly([[49, 19], [59, 12], [59, 53], [49, 62]], (x, y, px, py) => strata(x, y + (x - 49) * 0.7, px, py, -0.22));
      line(49, 19, 49, 61.5, INK, 2);
      line(48.3, 20, 48.3, 60, hex("f6cda0"));
    });
    // 埋まった石
    for (const s of [[13, 33, 3.1, 2.3, WOOD], [43, 43, 3.6, 2.6, STEEL], [31, 56, 3.1, 2.1, STEEL], [11, 51, 2, 1.5, WOOD], [40, 33.6, 1.8, 1.3, STEEL]]) {
      grp(() => { ell(s[0], s[1], s[2], s[3], (u, v, x, y, nx, ny, nz) => sh(s[4], light(nx, ny, nz) + (vn(u * 2, v * 2) - 0.5) * 0.25, x, y)); });
    }
    // 貝の化石
    grp(() => {
      const shell = (u, v, x, y) => {
        const a = Math.atan2(u - 22, 50 - v), r = Math.hypot(u - 22, v - 50);
        let k = 0.66 + Math.sin(a * 12) * 0.2 - (u - 22) * 0.028 - (v - 43) * 0.02;
        if (Math.abs((r % 2.6) - 1.3) < 0.22) k -= 0.14;
        return sh(SKIN, k, x, y);
      };
      ell(22, 43, 7.2, 6.6, shell);
      poly([[17.6, 47], [26.4, 47], [24.4, 51.4], [19.6, 51.4]], shell);
    });
    // 草の天面
    grp(() => {
      poly([[5, 19], [17, 10], [61, 10], [50, 19]], (x, y, px, py) => sh(GREEN, 0.62 + (y < 12 ? 0.16 : 0) + (vn(x * 1.6, y * 2.4) - 0.5) * 0.45 - (x - 5) * 0.002, px, py));
      for (let x = 6; x <= 49.4; x += 0.45) {
        const drip = 1.4 + vn(x * 1.3, 2) * 3.4;
        line(x, 18.6, x, 18.6 + drip, GREEN[x % 1.35 < 0.45 ? 9 : 7]);
        dot(x, 19, GREEN[11]);
      }
      for (let i = 0; i <= 11; i += 0.45) line(49 + i, 19 - i * 0.75, 49 + i, 21 - i * 0.75 + vn(i * 2, 7) * 2, GREEN[4]);
      for (let i = 0; i < 60; i++) {
        const t = h2(i, 21), v = h2(i, 33), x = 8 + t * 38 + (1 - v) * 11, y = 10.6 + v * 7.6;
        line(x, y, x - 0.5, y - 1.3, GREEN[h2(i, 4) > 0.5 ? 11 : 5]);
      }
    });
    for (let k = 0; k < 5; k++) { const a = k * TAU / 5; ell(37 + Math.cos(a) * 1.5, 10 + Math.sin(a) * 1.1, 1.3, 1.1, hex("ffd0da")); }
    ell(37, 10, 1.1, 1, GOLD);
  });
  const chips = [ramp("8a5412 e8ac5c fbd891"), STEEL, ramp("6b3620 c67c3a e8ac5c")];
  function scene(f) {
    put(block);
    [[13, 16], [25, 14], [42, 15], [52, 12], [33, 17], [20, 12]].forEach((p, i) => {
      const s = Math.sin(f * TAU / 24 + i);
      line(p[0], p[1], p[0] - 2 + s, p[1] - 4, GREEN[7], 2);
      line(p[0], p[1], p[0] + s, p[1] - 5, GREEN[10], 2);
      line(p[0] + 1, p[1], p[0] + 2 + s, p[1] - 3, GREEN[5]);
      dot(p[0] + s, p[1] - 5, GREEN[12]);
    });
    for (let k = -2; k <= 2; k++) line(22, 49, 22 + k * 2.8, 38 + Math.abs(k), WOOD[8]);
    const t = f % 24;
    if (t < 9) spark(18, 39, t < 3 ? 2 : t < 6 ? 4 : 2, BRASS[11]);
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const x = 59 + u * (3 - i), y = 24 + i * 5 + u * u * (38 - i * 5);
      grp(() => { ell(x + 1, y + 0.6, i === 1 ? 1.9 : 1.4, 1.3, chips[i]); });
      dot(x - 0.6, y - 2 - u * 2, chips[i][9]);
    }
    for (let i = 0; i < 2; i++) {
      const u = ((f + i * 24) % 48) / 48;
      grp(() => { ell(4.6 - i + u, 31 + u * u * 28 + i * 3, 1.3, 1.2, chips[2]); });
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return terraced_earth_strata_hi;
},
function(){
const lotus_leaf_platform_hi = (() => {
  // 蓮の葉の足場　12fps・48コマ
  const S = 72, P = 2, N = 48;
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

  const POND = ramp("101c50 1c2a5e 2b4c96 3579cc 4a96da 7cc4f0");
  const water = bake(() => {
    ell(34, 46, 30.4, 13.4, (u, v, x, y, nx, ny) => {
      const d = Math.hypot(nx, ny);
      let k = 0.46 + ny * 0.24 + (vn(u * 0.2, v * 1.1) - 0.5) * 0.42;
      if (d > 0.93) k += 0.22;
      if (Math.abs(u - 34) < 26 && Math.abs(v - 52) < 5) k -= 0.14;
      return sh(POND, k, x, y, 0.1);
    });
  });
  const leafL = bake(() => {
    const cy = 35;
    const cut = (x, y) => Math.abs(Math.atan2((y - cy) * 2, x - 34) + 0.75) < 0.16;
    const leaf = (oy, rx, ry, fn) => ell(34, oy, rx + 0.3, ry + 0.3, (u, v, x, y, nx, ny) => {
      const d = nx * nx + ny * ny;
      if (cut(u, v - (oy - cy)) && d > 0.12) return 0;
      return fn(nx, ny, d, u, v, x, y);
    });
    grp(() => {
      leaf(cy + 4, 27, 13, (nx, ny, d, u, v, x, y) => sh(GREEN, 0.14 - nx * 0.08, x, y));
      leaf(cy + 2, 27, 13, (nx, ny, d, u, v, x, y) => sh(GREEN, 0.36 - nx * 0.18 + (Math.sin(Math.atan2(ny, nx) * 34) > 0.6 ? 0.08 : 0), x, y));
      leaf(cy, 27, 13, (nx, ny, d, u, v, x, y) => {
        const a = Math.atan2(ny, nx), grain = (vn(u * 1.5, v * 2.6) - 0.5) * 0.14;
        if (d > 0.84) return sh(GREEN, 0.78 - (nx + ny) * 0.12 + Math.sin(a * 17) * 0.05, x, y);
        if (d > 0.68) return sh(GREEN, 0.5 + ny * 0.2 + grain, x, y);
        const vein = Math.abs(Math.sin((a - 0.2) * 5));
        let k = 0.67 - (nx + ny) * 0.17 + grain;
        if (vein * Math.sqrt(d) < 0.075) k -= 0.18;
        else if (vein * Math.sqrt(d) < 0.14) k += 0.09;
        return sh(GREEN, k, x, y);
      });
      for (let k = 0; k < 10; k++) {
        const a = k * TAU / 10 + 0.2 + TAU / 20;
        line(34 + Math.cos(a) * 11, cy + Math.sin(a) * 5.4, 34 + Math.cos(a + 0.16) * 19, cy + Math.sin(a + 0.16) * 9.2, GREEN[5]);
      }
      ell(34, cy, 2.8, 1.7, GREEN[11]); ell(34, cy, 1.4, 0.8, GREEN[8]);
    });
    for (const p of [[19, 38, 1.9, 1.5], [47, 40, 1.5, 1.3], [44, 29, 0.9, 0.8]]) {
      ell(p[0] + 0.5, p[1] + 0.7, p[2], p[3], GREEN[4]);
      ell(p[0], p[1], p[2], p[3], BLUE);
      dot(p[0] - p[2] * 0.4, p[1] - p[3] * 0.4, WHITE, 2);
    }
  });
  const bud = bake(() => {
    const PINK = ramp("6a2458 8a4aa6 c4508a f07aaa ff9ab0 ffd0da fff4f8");
    grp(() => {
      cap(56, 45, 57, 27, 1.2, 1.2, GREEN);
      for (let i = 0; i < 7; i++) dot(55.6 + h2(i, 3) * 2, 30 + i * 2, GREEN[2]);
    });
    const petal = (cx, k0) => (u, v, x, y) => {
      const s = u - cx;
      return sh(PINK, k0 + (v - 22) * -0.025 - s * 0.05 + (Math.sin((s + (v - 28) * (s > 0 ? 0.2 : -0.2)) * 5) > 0.7 ? 0.1 : 0), x, y);
    };
    grp(() => {
      ell(57, 22, 4.6, 7.2, petal(57, 0.66));
      poly([[57, 13.6], [59.4, 19], [58, 24], [55, 19]], petal(57, 0.84));
    });
    grp(() => { poly([[51.6, 22], [55.2, 24], [57.4, 29.4], [53.6, 27.6]], petal(54, 0.74)); });
    grp(() => { poly([[62.4, 22], [58.8, 24], [56.8, 29.4], [60.6, 27.6]], petal(60, 0.46)); });
    grp(() => { poly([[54, 27], [57, 26.4], [60.2, 27], [57, 30]], GREEN[7]); });
  });
  const bead = bake(() => {
    grp(() => {
      ell(34, 35, 5.6, 5.1, (u, v, x, y, nx, ny, nz) => {
        const d = nx * nx + ny * ny;
        let k = 0.66 + (nx + ny) * 0.14 - (d > 0.8 ? 0.22 : 0);
        if (ny > 0.35 && d < 0.72) k += 0.2;
        return sh(BLUE, k, x, y);
      });
    });
  });
  function scene(f) {
    const ph = f * TAU / 48;
    const dy = 2 * Math.sin(ph);
    put(water);
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48;
      for (let a = 0; a < 220; a++) {
        const an = a * TAU / 220;
        const x = 34 + Math.cos(an) * (26.4 + u * 3.6), y = 46 + Math.sin(an) * (10.4 + u * 2.8);
        if (y > 44.5 && (a + k * 7) % 31 > 4) dot(x, y, POND[u < 0.5 ? 13 : 10], u < 0.5 ? 2 : 1);
      }
    }
    for (let i = 0; i < 7; i++) {
      const x = 8 + (i * 17) % 50 + Math.sin(ph + i) * 1.6, y = 52.6 + (i * 3) % 6;
      line(x, y, x + 3, y, POND[i % 2 ? 9 : 12]);
    }
    put(leafL, 0, dy);
    const cy = 35 + dy;
    const x = 33 + 9 * Math.sin(ph + 1);
    const by = cy - 3 + (1 - Math.abs(Math.cos(ph + 1)));
    ell(x + 1.2, by + 4, 5.2, 2.1, GREEN[4]);
    put(bead, x - 34, by - 35);
    ell(x - 2, by - 2, 1.5, 1.3, WHITE);
    dot(x + 2, by + 2, WHITE, 2);
    dot(x + 0.6, by + 3, BLUE[12]); dot(x - 3, by + 0.6, BLUE[13], 2);
    put(bud);
    if (f % 24 < 6) spark(12, 52, 2, BLUE[11]);
    if (f % 24 >= 12 && f % 24 < 18) spark(52, 53, 2, BLUE[11]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return lotus_leaf_platform_hi;
},
function(){
const red_ink_pad_hi = (() => {
  // 朱肉　12fps・48コマ
  const S = 72, P = 2, N = 48;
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

  const BLACK = ramp("0a0810 151322 2e2a3e 4a4a63 6f7590 9aa4bd");
  const PASTE = ramp("4a0610 8a0e1c b81a24 dc2a26 f2482e ff7a50 ffb496");
  const gilt = (u, v, x, y, nx, ny) => sh(BRASS, 0.58 - nx * 0.3 - ny * 0.22 + (Math.abs(nx + 0.6) < 0.08 ? 0.3 : 0), x, y);
  const lacquer = (cx, rx) => (u, v, x, y) => {
    const s = (u - cx) / rx;
    let k = 0.2 - s * 0.1;
    if (Math.abs(s + 0.62) < 0.09) k += 0.36;
    else if (Math.abs(s + 0.45) < 0.03) k += 0.2;
    if (s > 0.86) k += 0.16;
    return Math.abs(s) > 1 ? 0 : sh(BLACK, k, x, y);
  };
  const tub = bake(() => {
    grp(() => {
      ell(34, 54, 22.6, 10.2, lacquer(34, 22.6));
      box(11.4, 44, 56.6, 54, lacquer(34, 22.6));
      for (let x = 12; x <= 56; x += 0.35) {
        const u = (x - 34) / 22.5, y = 54 + Math.sqrt(Math.max(0, 1 - u * u)) * 8;
        line(x, y - 0.4, x, y + 1.1, BRASS[cl(Math.round(9 - u * 4 + (Math.abs(u + 0.55) < 0.1 ? 4 : 0)), 2, 13)]);
      }
      // 胴の金蒔絵
      for (const p of [[22, 54.5], [46, 54.5], [34, 57.4]]) {
        for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - 1.57; ell(p[0] + Math.cos(a) * 1.7, p[1] + Math.sin(a) * 1.2, 1.1, 0.8, BRASS[8]); }
        dot(p[0], p[1], BRASS[12], 2);
      }
    });
    grp(() => {
      ell(34, 44, 22.6, 10.6, (u, v, x, y, nx, ny) => {
        const d = Math.hypot(nx, ny);
        if (d < 0.86) return BLACK[1];
        let k = 0.6 - (nx + ny) * 0.24 * (d > 0.93 ? 1 : -0.8);
        if (Math.abs(d - 0.93) < 0.015) k += 0.24;
        return sh(BRASS, k, x, y);
      });
    });
    ell(34, 44, 18.6, 7.8, (u, v, x, y, nx, ny) => sh(PASTE, 0.18 + (ny > 0.7 ? 0.12 : 0), x, y));
    ell(34, 43.4, 17.4, 6.8, (u, v, x, y, nx, ny) => sh(PASTE, 0.46 - (nx * 0.4 + ny) * 0.14 + (fbm(u * 1.1, v * 2) - 0.5) * 0.24, x, y));
    ell(34, 42.6, 14.4, 5.1, (u, v, x, y, nx, ny) => sh(PASTE, 0.56 - ny * 0.14 - nx * 0.08 + (fbm(u * 1.1, v * 2) - 0.5) * 0.24 + ((x + y * 2) % 5 === 0 ? -0.07 : 0), x, y));
    for (let i = 0; i < 46; i++) dot(21 + (i * 17) % 27 + h2(i, 1), 39.5 + (i * 7) % 8 + h2(i, 2), PASTE[i % 2 ? 4 : 10]);
  });
  function scene(f) {
    let a;
    if (f < 28) a = 1;
    else if (f < 34) a = 1 - (f - 27) / 6;
    else if (f < 40) a = 0;
    else a = (f - 39) / 8;
    const ang = a * 1.75;
    const d = 22 * (0.46 * Math.cos(ang) - 0.62 * Math.sin(ang));
    const hy = 34;
    const lid = () => {
      const cy = hy + d, ry = Math.max(2, Math.abs(d)), open = d < 0;
      const yy = cy + (open ? 0 : -4);
      grp(() => {
        ell(34, cy + (open ? -1 : -4), 22.6, ry + 0.6, lacquer(34, 22.6));
        if (!open) box(11.4, cy - 4, 56.6, cy, lacquer(34, 22.6));
        ell(34, yy, 22.6, ry, gilt);
        ell(34, yy, 20.6, Math.max(1, ry - 1.5), (u, v, x, y, nx, ny) => sh(BLACK, 0.2 - (nx + ny) * 0.08 + (Math.abs(nx * 0.8 + ny + 0.55) < 0.14 ? 0.3 : 0), x, y));
        if (ry > 6) {
          if (open) {
            ell(34, yy, 16.2, ry - 3.8, BRASS[5]);
            ell(34, yy, 15.4, ry - 4.4, (u, v, x, y, nx, ny) => {
              let k = 0.42 - (nx + ny) * 0.12;
              const s = nx * 0.9 + ny * 0.7;
              if (s > -0.75 && s < -0.45) k += 0.3; else if (s > -0.3 && s < -0.2) k += 0.2;
              return sh(BLACK, k, x, y);
            });
          } else {
            const sq = cl(ry / 9, 0, 1);
            for (let k = 0; k < 5; k++) {
              const t = k * TAU / 5 - 1.57;
              ell(34 + Math.cos(t) * 6, yy + Math.sin(t) * 3.2 * sq, 3.7, 2.4 * sq, gilt);
              line(34, yy, 34 + Math.cos(t) * 6, yy + Math.sin(t) * 3.2 * sq, BRASS[4]);
            }
            ell(34, yy, 2.6, 1.4 * sq, BRASS[11]);
            line(17, yy - 1, 24, yy - 6 * sq, BLACK[11], 2);
          }
        }
      });
    };
    if (d < 0) lid();
    put(tub);
    const gx = 22 + (Math.sin(f * TAU / 48) + 1) * 6;
    line(gx, 40.2, gx + 5.4, 40.2, PASTE[11], 2); line(gx + 1, 39.1, gx + 4, 39.1, PASTE[13], 2);
    dot(gx + 8, 41, WHITE, 2); dot(gx + 2, 39, WHITE, 2);
    if (d >= 0) lid();
    else grp(() => {
      rr(24.6, 32.6, 30.2, 36, 0.8, BRASS, 1); rr(38.6, 32.6, 44.2, 36, 0.8, BRASS, 1);
    });
    if (f < 8) spark(47, 41, f < 3 ? 2 : 3, PASTE[10]);
    if (f >= 34 && f < 38) {
      for (const l of [[8, 40, 4, 37], [60, 40, 64, 37], [8, 48, 4, 49], [60, 48, 64, 49]]) line(l[0], l[1], l[2], l[3], BRASS[6], 2);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return red_ink_pad_hi;
},
function(){
const t_square_ruler_hi = (() => {
  // T定規　12fps・48コマ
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

  const sheet = bake(() => {
    grp(() => {
      poly([[11, 6], [62, 6], [62, 62], [11, 62]], (x, y, px, py) => {
        if (x > 60.4 || y > 60.4) return sh(PAPER, 0.4, px, py);
        let k = 0.86 + (vn(x * 2, y * 2) - 0.5) * 0.08 - (x - 11 + y - 6) * 0.0012;
        const gx = (x % 7 + 7) % 7, gy = (y % 7 + 7) % 7;
        if (gx < 0.45 || gy < 0.45) return sh(BLUE, 0.86, px, py);
        if (Math.abs((x % 1.75) - 0.9) < 0.1 && gy < 0.45) k -= 0.2;
        return sh(PAPER, k, px, py, 0.05);
      });
    });
    for (const p of [[15, 10], [58, 10], [58, 58], [15, 58]]) {
      grp(() => { ell(p[0], p[1], 2.1, 2.1, RED); });
      dot(p[0] - 0.7, p[1] - 0.7, WHITE, 2);
    }
  });
  const TEAK = (u, v, x, y, d, nx, ny) => sh(WOOD, 0.62 - nx * 0.24 - ny * 0.3 + Math.sin(u * 3.4 + vn(u * 0.8, v * 0.14) * 7) * 0.09 + (vn(u * 4, v * 0.6) - 0.5) * 0.12, x, y);
  const head = bake(() => {
    grp(() => {
      rr(3.6, 13.5, 13.6, 40.5, 1.6, TEAK, 1.8);
    });
    for (const s of [23, 29]) {
      grp(() => { ell(10, s, 1.9, 1.9, BRASS); });
      line(9, s + 0.8, 11, s - 0.8, BRASS[3]);
    }
  });
  function pencil(x, yy) {
    grp(() => {
      cap(x + 3.4, yy - 6, x + 8, yy - 14, 2.6, 2.6, (u, v, px, py, nx, ny, nz, t, s) => sh(GOLD, s < -0.34 ? 0.72 : s < 0.34 ? 0.56 : 0.36, px, py));
      poly([[x, yy], [x + 1, yy - 6.6], [x + 6, yy - 4]], (u, v, px, py) => sh(SKIN, 0.7 - (u - x) * 0.06, px, py));
      poly([[x - 0.2, yy + 0.2], [x + 0.4, yy - 3.2], [x + 2.8, yy - 2]], IRON[4]);
      cap(x + 7.4, yy - 13, x + 8.2, yy - 14.4, 2.6, 2.6, STEEL);
      cap(x + 8.4, yy - 14.8, x + 9.2, yy - 16.2, 2.5, 2.4, hex("ff9ab0"));
    });
  }
  function scene(f) {
    const t = (f + 16) % 48;
    let y, p1 = 0, p2 = 0, px = -1;
    if (t < 20) { y = 22; p1 = t / 19; px = 1; }
    else if (t < 28) { p1 = 1; y = 22 + (t - 19) * 18 / 8; }
    else if (t < 44) { p1 = 1; y = 40; p2 = (t - 28) / 15; px = 2; }
    else { p1 = 1; p2 = 1; y = 40 - (t - 43) * 18 / 4; }
    put(sheet);
    const graphite = (p, yy) => {
      const w = Math.max(1, p * 40);
      line(16, yy, 16 + w, yy, IRON[4], 2);
      for (let i = 0; i < w; i += 1.3) dot(16 + i, yy + 0.8, IRON[h2(i * 7, yy) > 0.5 ? 9 : 11]);
    };
    if (p1 > 0) graphite(p1, 20.5);
    if (p2 > 0) graphite(p2, 38.5);
    const yt = Math.round(y * 2) / 2;
    grp(() => {
      box(10.6, yt - 0.5, 63.6, yt + 9.5, (u, v, x, yy) => {
        const r = v - yt;
        if (r < 0.4) return WHITE;
        if (r > 8.4) return sh(BLUE, 0.6, x, yy);
        const s = ((u - r - f) % 48 + 48) % 48;
        if (s < 1.6 || (s > 2.6 && s < 3.2)) return WHITE;
        // 透けた紙の罫線
        const gx = (u % 7 + 7) % 7, gy = (v % 7 + 7) % 7;
        if (gx < 0.45 || gy < 0.45) return sh(BLUE, 0.68, x, yy);
        const ink2 = (Math.abs(v - 20.5) < 0.45 && p1 > 0 && u > 16 && u < 16 + p1 * 40) || (Math.abs(v - 38.5) < 0.45 && p2 > 0 && u > 16 && u < 16 + p2 * 40);
        if (ink2) return TEAL[4];
        return sh(TEAL, 0.8 + (r < 1.6 ? 0.08 : 0) - (r > 7 ? 0.14 : 0) - (u - 10) * 0.0016, x, yy, 0.12);
      });
      for (let x = 16; x <= 60.5; x += 1) {
        const big = (x - 16) % 10 === 0, mid = (x - 16) % 5 === 0;
        line(x, yt + 0.6, x, yt + (big ? 4.4 : mid ? 3.2 : 1.9), TEAL[big ? 2 : 4]);
      }
      for (let x = 21; x < 58; x += 10) ell(x, yt + 6.6, 1.1, 1.1, TEAL[6]);
    });
    put(head, 0, yt - 22);
    if (px > 0) {
      const p = px === 1 ? p1 : p2;
      pencil(16 + p * 40, px === 1 ? 20 : 38);
    } else {
      const k = t < 28 ? 1 : -1;
      const off = k < 0 ? 9 : 0;
      line(34, y - 3 * k + off, 34, y - 6 * k + off, STEEL[4], 2);
      line(44, y - 3 * k + off, 44, y - 5 * k + off, STEEL[4], 2);
      line(39, y - 4 * k + off, 39, y - 7.5 * k + off, STEEL[6]);
      grp(() => {
        cap(49, 57, 58, 49, 2.6, 2.6, GOLD);
        poly([[44, 61.4], [47, 54.8], [51.2, 59]], (u, v, x, yy) => sh(SKIN, 0.68, x, yy));
        poly([[43.6, 61.8], [45.2, 58.4], [47, 60.2]], IRON[4]);
        cap(56.6, 50.2, 58, 49, 2.7, 2.7, STEEL);
        cap(58.4, 48.6, 59.4, 47.8, 2.5, 2.5, hex("ff9ab0"));
      });
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return t_square_ruler_hi;
},
function(){
const alphorn_hi = (() => {
  // アルプホルン　12fps・48コマ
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

  const pts = [];
  const bz = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
  for (let i = 0; i <= 16; i++) pts.push([6 + i * 1.7, 24 + i * 1.95]);
  for (let i = 1; i <= 20; i++) { const t = i / 20; pts.push([bz(33.2, 46, 43, t), bz(55.2, 70, 36, t)]); }
  const n = pts.length;
  const rad = (i) => 1.7 + Math.pow(i / (n - 2), 2.3) * 6.3;
  const horn = bake(() => {
    grp(() => {
      for (const x of [18, 28]) cap(22, 46, x, 62, 1.3, 1.3, (u, v, px, py, nx, ny, nz) => sh(WOOD, light(nx, ny, nz) - 0.08, px, py));
      cap(19.6, 56, 26, 56, 0.8, 0.8, WOOD);
    });
    grp(() => {
      let len = 0;
      for (let i = 0; i < n - 1; i++) {
        const a = pts[i], b = pts[i + 1], r = rad(i), r2 = rad(i + 1), from = len, seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
        len += seg;
        cap(a[0], a[1], b[0], b[1], r, r2 + 0.1, (u, v, px, py, nx, ny, nz, t, s) => {
          const q = from + t * seg;
          let k = light(nx, ny, nz, 2.6) + Math.sin(s * 11 + vn(q * 0.18, s * 3) * 5) * 0.07 + (vn(q * 0.4, s * 7) - 0.5) * 0.14;
          return sh(WOOD, k + 0.06, px, py);
        });
      }
    });
    // 巻き帯
    for (const i of [5, 11, 18, 24, 30]) {
      const r = rad(i) + 0.3;
      const dx = pts[i + 1][0] - pts[i - 1][0], dy = pts[i + 1][1] - pts[i - 1][1], l = Math.hypot(dx, dy);
      grp(() => {
        cap(pts[i][0] - dy / l * r, pts[i][1] + dx / l * r, pts[i][0] + dy / l * r, pts[i][1] - dx / l * r, 1.1, 1.1, (u, v, px, py, nx, ny, nz, t) => {
          const tw = Math.floor(t * r * 3.2) % 2 ? 0.12 : -0.08;
          return sh(i % 2 ? WOOD : RED, light(nx, ny, nz) * (i % 2 ? 0.5 : 0.9) + tw, px, py);
        });
      });
    }
    // 開いた口
    grp(() => {
      ell(43.3, 34, 9.7, 4.7, (u, v, x, y, nx, ny) => sh(WOOD, 0.72 - (nx + ny) * 0.2 + Math.sin(Math.hypot(nx, ny) * 30) * 0.04, x, y));
      ell(43.3, 34, 7.2, 3.1, (u, v, x, y, nx, ny) => sh(WOOD, 0.14 + ny * 0.18, x, y));
      ell(43.3, 35.1, 4.6, 1.9, WOOD[0]);
      for (let k = 0; k < 24; k++) { const a = k * TAU / 24; dot(43.3 + Math.cos(a) * 8.4, 34 + Math.sin(a) * 3.9, k % 3 ? GOLD[6] : RED[8], 2); }
    });
    // 花飾り
    for (const p of [[44, 47], [47.4, 50.4], [43.6, 52.4]]) {
      grp(() => {
        for (let k = 0; k < 6; k++) { const a = k * TAU / 6; ell(p[0] + Math.cos(a) * 1.4, p[1] + Math.sin(a) * 1.4, 1.1, 1.1, PAPER); }
        ell(p[0], p[1], 0.9, 0.9, GOLD);
      });
    }
    grp(() => { ell(46.6, 46.6, 1.9, 0.9, GREEN); ell(41.6, 50, 0.9, 1.8, GREEN); });
    // 吹き口
    grp(() => {
      cap(5, 23, 8, 26, 2, 2, BRASS);
      ell(5, 22, 2.7, 2.7, STEEL); ell(4.7, 21.6, 1.3, 1.3, IRON[2]);
    });
  });
  const NOTE = [BRASS[7], ORANGE[9], GOLD[9]];
  function scene(f) {
    for (let k = 0; k < 4; k++) {
      const u = (f + k * 12) % 48, r = 8 + u * 0.33;
      const c = NOTE[u < 16 ? 0 : u < 32 ? 1 : 2];
      for (let a = -112; a <= -8; a += 1.6) {
        const an = a * Math.PI / 180;
        const x = 43 + Math.cos(an) * r, y = 33 + Math.sin(an) * r;
        glint(x, y, c, u < 36 ? 2 : 1);
        if (u < 30) {
          glint(x, y + 0.9, BRASS[3], 1);
          if (a > -92 && a < -28) glint(x, y - 0.5, GOLD[12], 1);
        }
      }
    }
    put(horn);
    if (f % 24 < 8) spark(36, 44, 2, GOLD[10]);
    if (f % 24 >= 12 && f % 24 < 18) spark(17, 33, 1.6, GOLD[10]);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    finish();
    return canvas;
  };
})();
return alphorn_hi;
}
]);
