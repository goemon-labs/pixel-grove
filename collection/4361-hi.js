window.pixelBatch("4361-hi",[
function(){
const matcha_frappe_hi = (() => {
  // 抹茶フラッペ　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * t + 0.5) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map((h) => hex("#" + h)), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
  function pick(r, v, x, y) {
    const k = (v * (r.length - 1) + B4[((y & 3) << 2) | (x & 3)]) | 0;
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
  // 光源は左上
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  // 質感
  const weave = (lx, ly, x, y) => ((((x >> 1) ^ (y >> 1)) & 1) ? 0.035 : -0.035) + (h2(x, y) - 0.5) * 0.06;
  const hgrain = (lx, ly, x, y) => (vn(x * 0.07, y * 0.55) - 0.5) * 0.3 + (vn(x * 0.03 + 9, y * 0.2) - 0.5) * 0.14;
  const vgrain = (lx, ly, x, y) => (vn(x * 0.55, y * 0.07) - 0.5) * 0.3 + (vn(x * 0.2, y * 0.03 + 9) - 0.5) * 0.14;
  const speck = (lx, ly, x, y) => { const h = h2(x, y); return h > 0.93 ? 0.13 : h < 0.07 ? -0.13 : (vn(x * 0.16, y * 0.16) - 0.5) * 0.12; };
  const mottle = (lx, ly, x, y) => (vn(x * 0.33, y * 0.33) - 0.5) * 0.36 + (h2(x, y) - 0.5) * 0.1;
  const satin = (lx, ly, x, y) => (vn(x * 0.09, y * 0.09) - 0.5) * 0.07;
  function mat(r, tex, base = 0, k = 0.82) {
    return (nx, ny, nz, lx, ly, x, y) => pick(r, base + k * lt(nx, ny, nz) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  // 鏡面つきの金属・陶器
  function gloss(r, base = 0, tex) {
    return (nx, ny, nz, lx, ly, x, y) => {
      const v = lt(nx, ny, nz);
      return pick(r, base + v * 0.68 + Math.pow(v, 7) * 0.45 + (nx * 0.6 + ny * 0.7 > 0.68 ? 0.14 : 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  const sh = (s) => (typeof s === "function" ? s : typeof s === "number" ? () => s : mat(s));

  const buf = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = buf(), pool = [], post = [];
  let T = fb, depth = 0;
  function reset(b) {
    for (let y = b.y0; y <= b.y1; y++) b.d.fill(0, y * S + b.x0, y * S + b.x1 + 1);
    b.x0 = b.y0 = S; b.x1 = b.y1 = -1;
  }
  function grow(b, x, y) {
    if (x < b.x0) b.x0 = x;
    if (x > b.x1) b.x1 = x;
    if (y < b.y0) b.y0 = y;
    if (y > b.y1) b.y1 = y;
  }
  // 座標はすべて 70x70 の設計座標。画素ごとに fn が色を返す
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + 0.5) * Z - 1)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * Z - 1)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) { d[y * S + x] = c; grow(T, x, y); }
      }
    }
  }
  // すでに描いた画素だけを塗り替える
  function tint(x0, y0, x1, y1, fn) {
    const d = T.d;
    area(x0, y0, x1, y1, (lx, ly, x, y) => { const c = d[y * S + x]; return c ? fn(c, lx, ly, x, y) : 0; });
  }
  function ell(cx, cy, rx, ry, s) {
    s = sh(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : s(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, r, s, bev = 1.5) {
    s = sh(s);
    const mx = x0 - 0.5 + w / 2, my = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(mx - hw, my - hh, mx + hw, my + hh, (lx, ly, x, y) => {
      const dx = lx - mx, dy = ly - my, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const sd = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (sd > -bev) {
        const k = (1 + sd / bev) * 0.85;
        if (ax > 0 && ay > 0) { const l = Math.sqrt(ax * ax + ay * ay); nx = ax / l; ny = ay / l; }
        else if (qx > qy) nx = 1; else ny = 1;
        nx *= dx < 0 ? -k : k; ny *= dy < 0 ? -k : k;
      }
      return s(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), lx, ly, x, y);
    });
  }
  function cyl(x0, y0, w, h, s) {
    s = sh(s);
    const a = x0 - 0.5, b = y0 - 0.5;
    area(a, b, a + w, b + h, (lx, ly, x, y) => {
      const nx = ((lx - a) / w) * 2 - 1;
      if (nx < -1 || nx > 1 || ly < b || ly > b + h) return 0;
      return s(nx, 0, Math.sqrt(1 - nx * nx), lx, ly, x, y);
    });
  }
  function poly(p, s) {
    s = sh(s);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < ((xj - xi) * (ly - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const nx = ((lx - mx) / hw) * 0.45, ny = ((ly - my) / hh) * 0.45;
      return s(nx, ny, Math.sqrt(1 - nx * nx - ny * ny), lx, ly, x, y);
    });
  }
  // 太さが変わる丸い線。s には線上の位置 t と左右 side も渡る
  function line(x0, y0, x1, y1, r0, s, r1 = r0) {
    s = sh(s);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const m = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? m : -m;
      return s((-dy / len) * side, (dx / len) * side, Math.sqrt(1 - m * m), lx, ly, x, y, t, side);
    });
  }
  function path(p, r, s, r1 = r) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r + ((r1 - r) * i) / n, s, r + ((r1 - r) * (i + 1)) / n);
  }
  // より合わせた紐
  function cord(x0, y0, x1, y1, r, col, pitch = 1.6) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    line(x0, y0, x1, y1, r, (nx, ny, nz, lx, ly, x, y, t, side) =>
      pick(col, lt(nx, ny, nz) * 0.75 + 0.18 * Math.sin((t * len / pitch) * TAU + side * 2.4) + 0.04, x, y));
  }
  // 向きのある板。fn(u,v,...) は板の中の座標
  function slab(x0, y0, x1, y1, hw, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, R = hw + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = (lx - x0) * ux + (ly - y0) * uy, v = (ly - y0) * ux - (lx - x0) * uy;
      const qx = Math.abs(u - len / 2) - len / 2 + r, qy = Math.abs(v) - hw + r;
      const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      return sd > 0 ? 0 : fn(u, v, sd, lx, ly, x, y, len);
    });
  }
  const ink = (c) => pack((14 + (c & 255) * 0.25) | 0, (7 + ((c >> 8) & 255) * 0.2) | 0, (24 + ((c >> 16) & 255) * 0.27) | 0);
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function stamp(b, dx = 0, dy = 0) {
    if (b.x1 < 0) return;
    const d = T.d, s = b.d;
    const xa = Math.max(1, b.x0 - 1 + dx), xb = Math.min(S - 2, b.x1 + 1 + dx);
    const ya = Math.max(1, b.y0 - 1 + dy), yb = Math.min(S - 2, b.y1 + 1 + dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = (y - dy) * S + x - dx, i = y * S + x, c = s[j];
        if (c) { d[i] = c; grow(T, x, y); }
        else if (d[i]) {
          const n = s[j - S] || s[j - 1] || s[j + 1] || s[j + S];
          if (n) d[i] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const parent = T, b = pool[depth] || (pool[depth] = buf());
    reset(b); depth++; T = b; fn(); T = parent; depth--; stamp(b);
  }
  function bake(fn) {
    const parent = T, b = buf();
    T = b; fn(); T = parent;
    return b;
  }
  // 輪郭の後に載せる光
  const px = (v) => Math.round((v + 0.5) * Z - 0.5);
  function glint(x, y, c, w = 2) {
    const a = px(x), b = px(y);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(a + i, b + j, c);
  }
  const WHITEC = hex("#ffffff");
  function sparkle(x, y, r, c) {
    const a = px(x), b = px(y), n = Math.round(r * 2.3);
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) <= n * 0.45 ? WHITEC : c;
      post.push(a + k, b, col, a, b + k, col);
    }
    for (const i of [-1, 1]) for (const j of [-1, 1]) post.push(a + i, b + j, c);
  }
  function flush() {
    const d = fb.d;
    data.fill(0);
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { data[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = hex("#251728");
  const RED = ramp("3c0614 6e0f1e a3162a d02432 ec4a40 ff8a6e ffc4ae");
  const GOLD = ramp("4a2a08 8a5412 c2821c eeb02c ffd84a fff3a6 fffbe0");
  const WOOD = ramp("2a120e 4a2418 733828 a1552c c8793e eaa862 ffd49a");
  const TAN = ramp("5a3420 8c5a34 bd8450 dfae70 f4d097 fff0c4");
  const WHITE = ramp("6a6c94 8f93b8 bcc2de dde3f6 f3f6ff ffffff");
  const BLACK = ramp("0c0912 17131f 2a2636 403b53 5d5878 8c87aa");
  const SILVER = ramp("262c42 454d68 6f7999 9fa9c4 cfd8ea ffffff");
  const BLUE = ramp("101640 1c2766 27449a 356ccc 4d9eee a4daff e0f6ff");
  const AQUA = ramp("0e3448 1d5f7c 2b8ea8 48bccb 86e2e2 d6fffa");
  const GREEN = ramp("08241c 123c2a 1d6038 2f8a44 5ab84c a8e070");
  const LEAF = ramp("1c3812 33561c 4f8024 77aa2e a6d044 d8f27c f4ffbc");
  const PINK = ramp("641a48 9c2e66 cf4a86 f072a6 ffa4c6 ffd8e8");
  const PURPLE = ramp("220f42 3b1f68 5a2f9c 8246d0 ab72f4 d8b8ff");
  const ORANGE = ramp("54180c 8a3014 c4501c f07a24 ffa23c ffd078 ffeec0");
  const YELLOW = ramp("6e4408 a06a10 d69c16 f8c820 ffe44c fff9b0");
  const SKIN = ramp("8a5448 c28870 e6b090 ffd4b4 ffe8d4 fff8ee");

  const MAT = ramp("24400e 3d5c20 5c8628 84b034 aad04c d6ee8a f0fcc0");
  const DOME = ramp("6a94b8 9cc0dc c4e0f2 dcf0fc f4fcff ffffff");
  const cream = (nx, ny, nz, lx, ly, x, y) => pick(WHITE, 0.34 + 0.66 * lt(nx, ny, nz) + Math.sin(lx * 0.7 + ly * 1.3) * 0.05, x, y);
  const cup = bake(() => {
    // ドーム
    part(() => {
      area(15, 10, 55, 32, (lx, ly, x, y) => {
        const nx = (lx - 35) / 19.8, ny = (ly - 32) / 21.3, d = nx * nx + ny * ny;
        if (d > 1 || ly > 32) return 0;
        if (d > 0.88) return pick(DOME, lx < 35 ? 0.9 : 0.25, x, y);
        return pick(DOME, 0.62 - nx * 0.2 - ny * 0.08 - (d > 0.74 ? 0.1 : 0), x, y);
      });
    });
    part(() => {
      line(38, 28, 47, 6, 2.6, gloss(GREEN, 0.04));
      ell(47, 6, 2.5, 1.2, GREEN[7]);
    });
    for (const q of [[35, 29, 15, 6], [34, 24, 11.4, 5.6], [36, 19.2, 7.2, 4.6]]) {
      part(() => ell(q[0], q[1], q[2], q[3], cream));
    }
    part(() => poly([[32.6, 17.5], [39, 18], [38.4, 14.6], [39.6, 12.4], [36, 14]], mat(WHITE, null, 0.12)));
    // 抹茶の粉
    for (let i = 0; i < 70; i++) {
      const x = 24 + h2(i, 11) * 22, y = 15 + h2(i, 23) * 15;
      const inside = Math.hypot((x - 36) / 6.5, (y - 19) / 4) < 1 || Math.hypot((x - 34) / 10, (y - 24) / 5) < 1 || Math.hypot((x - 35) / 13, (y - 29) / 4.6) < 1;
      if (inside) ell(x, y, 0.35 + h2(i, 5) * 0.4, 0.35 + h2(i, 6) * 0.3, MAT[8 + ((h2(i, 9) * 9) | 0)]);
    }
    line(20, 26, 24, 18, 0.55, WHITEC);
    line(25.5, 16, 27.5, 14.5, 0.35, WHITEC);
    // 本体
    part(() => {
      poly([[17, 33], [53, 33], [47, 63], [23, 63]], (nx, ny, nz, lx, ly, x, y) => {
        const half = 18 - (ly - 33) * 0.2, u = (lx - 35) / half;
        const wav = ly + 2 * Math.sin(lx * 0.35) + (vn(x * 0.15, y * 0.15) - 0.5) * 2;
        let r = MAT, v = 0.5;
        if (wav < 39) v = 0.66;
        else if (wav < 45) v = 0.92;
        else if (wav < 55) v = 0.52 - (wav - 45) * 0.006;
        else v = 0.3;
        v += -u * 0.14 - u * u * u * u * 0.18 + (h2(x, y) - 0.5) * 0.09;
        if (wav >= 39 && wav < 45) v += (vn(x * 0.3, y * 0.3) - 0.5) * 0.2;
        if (Math.abs(u + 0.72) < 0.08) v += 0.3;
        if (Math.abs(u - 0.84) < 0.045) v += 0.22;
        return pick(r, v, x, y);
      });
      // 砕氷
      for (const q of [[25, 40], [38, 37], [44, 49], [29, 51], [36, 57], [42, 42], [31, 45]]) {
        const [a, b] = q;
        poly([[a, b - 3.2], [a + 4.2, b - 1], [a + 2.2, b + 3.2], [a - 2.2, b + 1.2]], (nx, ny, nz, lx, ly, x, y) =>
          pick(MAT, 0.66 - (lx - a) * 0.04 - (ly - b) * 0.03 + ((lx - a) * 0.6 + (ly - b) < 0 ? 0.12 : -0.06), x, y));
        line(a - 1.6, b - 0.2, a, b - 2.6, 0.3, MAT[20]);
        line(a, b - 2.6, a + 3, b - 1.2, 0.22, MAT[18]);
      }
      line(21.4, 37, 25.2, 59, 0.55, MAT[21]);
    });
    part(() => box(15, 30, 41, 5.2, 2.2, gloss(DOME, -0.12)));
    part(() => box(22, 62, 27, 3, 1, gloss(SILVER)));
  });

  function scene(f) {
    stamp(cup);
    for (const d of [[27.5, 38, 0], [46, 39, 20], [33, 47, 34]]) {
      const t = (f + d[2]) % N;
      const y = d[1] + t / 3;
      if (y < 60) {
        for (let k = 1; k < 5; k += 0.45) glint(d[0], y - k, MAT[k < 2.5 ? 19 : 16], 1);
        part(() => line(d[0], y, d[0], y + 1.4, 0.4, mat(AQUA, null, 0.4), 1.1));
        glint(d[0] - 0.3, y + 1, WHITEC);
      }
    }
    const q = [[29, 39], [42, 50], [38, 38], [27, 52]][Math.floor(f / 12) % 4];
    sparkle(q[0], q[1], f % 12 < 3 || f % 12 > 8 ? 1.2 : 2.8, MAT[20]);
  }

  return function(frame = 0) {
    reset(fb);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return matcha_frappe_hi;
},
function(){
const ale_wooden_mug_hi = (() => {
  // 木樽ジョッキのエール　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * t + 0.5) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map((h) => hex("#" + h)), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
  function pick(r, v, x, y) {
    const k = (v * (r.length - 1) + B4[((y & 3) << 2) | (x & 3)]) | 0;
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
  // 光源は左上
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  // 質感
  const weave = (lx, ly, x, y) => ((((x >> 1) ^ (y >> 1)) & 1) ? 0.035 : -0.035) + (h2(x, y) - 0.5) * 0.06;
  const hgrain = (lx, ly, x, y) => (vn(x * 0.07, y * 0.55) - 0.5) * 0.3 + (vn(x * 0.03 + 9, y * 0.2) - 0.5) * 0.14;
  const vgrain = (lx, ly, x, y) => (vn(x * 0.55, y * 0.07) - 0.5) * 0.3 + (vn(x * 0.2, y * 0.03 + 9) - 0.5) * 0.14;
  const speck = (lx, ly, x, y) => { const h = h2(x, y); return h > 0.93 ? 0.13 : h < 0.07 ? -0.13 : (vn(x * 0.16, y * 0.16) - 0.5) * 0.12; };
  const mottle = (lx, ly, x, y) => (vn(x * 0.33, y * 0.33) - 0.5) * 0.36 + (h2(x, y) - 0.5) * 0.1;
  const satin = (lx, ly, x, y) => (vn(x * 0.09, y * 0.09) - 0.5) * 0.07;
  function mat(r, tex, base = 0, k = 0.82) {
    return (nx, ny, nz, lx, ly, x, y) => pick(r, base + k * lt(nx, ny, nz) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  // 鏡面つきの金属・陶器
  function gloss(r, base = 0, tex) {
    return (nx, ny, nz, lx, ly, x, y) => {
      const v = lt(nx, ny, nz);
      return pick(r, base + v * 0.68 + Math.pow(v, 7) * 0.45 + (nx * 0.6 + ny * 0.7 > 0.68 ? 0.14 : 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  const sh = (s) => (typeof s === "function" ? s : typeof s === "number" ? () => s : mat(s));

  const buf = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = buf(), pool = [], post = [];
  let T = fb, depth = 0;
  function reset(b) {
    for (let y = b.y0; y <= b.y1; y++) b.d.fill(0, y * S + b.x0, y * S + b.x1 + 1);
    b.x0 = b.y0 = S; b.x1 = b.y1 = -1;
  }
  function grow(b, x, y) {
    if (x < b.x0) b.x0 = x;
    if (x > b.x1) b.x1 = x;
    if (y < b.y0) b.y0 = y;
    if (y > b.y1) b.y1 = y;
  }
  // 座標はすべて 70x70 の設計座標。画素ごとに fn が色を返す
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + 0.5) * Z - 1)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * Z - 1)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) { d[y * S + x] = c; grow(T, x, y); }
      }
    }
  }
  // すでに描いた画素だけを塗り替える
  function tint(x0, y0, x1, y1, fn) {
    const d = T.d;
    area(x0, y0, x1, y1, (lx, ly, x, y) => { const c = d[y * S + x]; return c ? fn(c, lx, ly, x, y) : 0; });
  }
  function ell(cx, cy, rx, ry, s) {
    s = sh(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : s(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, r, s, bev = 1.5) {
    s = sh(s);
    const mx = x0 - 0.5 + w / 2, my = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(mx - hw, my - hh, mx + hw, my + hh, (lx, ly, x, y) => {
      const dx = lx - mx, dy = ly - my, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const sd = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (sd > -bev) {
        const k = (1 + sd / bev) * 0.85;
        if (ax > 0 && ay > 0) { const l = Math.sqrt(ax * ax + ay * ay); nx = ax / l; ny = ay / l; }
        else if (qx > qy) nx = 1; else ny = 1;
        nx *= dx < 0 ? -k : k; ny *= dy < 0 ? -k : k;
      }
      return s(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), lx, ly, x, y);
    });
  }
  function cyl(x0, y0, w, h, s) {
    s = sh(s);
    const a = x0 - 0.5, b = y0 - 0.5;
    area(a, b, a + w, b + h, (lx, ly, x, y) => {
      const nx = ((lx - a) / w) * 2 - 1;
      if (nx < -1 || nx > 1 || ly < b || ly > b + h) return 0;
      return s(nx, 0, Math.sqrt(1 - nx * nx), lx, ly, x, y);
    });
  }
  function poly(p, s) {
    s = sh(s);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < ((xj - xi) * (ly - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const nx = ((lx - mx) / hw) * 0.45, ny = ((ly - my) / hh) * 0.45;
      return s(nx, ny, Math.sqrt(1 - nx * nx - ny * ny), lx, ly, x, y);
    });
  }
  // 太さが変わる丸い線。s には線上の位置 t と左右 side も渡る
  function line(x0, y0, x1, y1, r0, s, r1 = r0) {
    s = sh(s);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const m = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? m : -m;
      return s((-dy / len) * side, (dx / len) * side, Math.sqrt(1 - m * m), lx, ly, x, y, t, side);
    });
  }
  function path(p, r, s, r1 = r) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r + ((r1 - r) * i) / n, s, r + ((r1 - r) * (i + 1)) / n);
  }
  // より合わせた紐
  function cord(x0, y0, x1, y1, r, col, pitch = 1.6) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    line(x0, y0, x1, y1, r, (nx, ny, nz, lx, ly, x, y, t, side) =>
      pick(col, lt(nx, ny, nz) * 0.75 + 0.18 * Math.sin((t * len / pitch) * TAU + side * 2.4) + 0.04, x, y));
  }
  // 向きのある板。fn(u,v,...) は板の中の座標
  function slab(x0, y0, x1, y1, hw, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, R = hw + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = (lx - x0) * ux + (ly - y0) * uy, v = (ly - y0) * ux - (lx - x0) * uy;
      const qx = Math.abs(u - len / 2) - len / 2 + r, qy = Math.abs(v) - hw + r;
      const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      return sd > 0 ? 0 : fn(u, v, sd, lx, ly, x, y, len);
    });
  }
  const ink = (c) => pack((14 + (c & 255) * 0.25) | 0, (7 + ((c >> 8) & 255) * 0.2) | 0, (24 + ((c >> 16) & 255) * 0.27) | 0);
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function stamp(b, dx = 0, dy = 0) {
    if (b.x1 < 0) return;
    const d = T.d, s = b.d;
    const xa = Math.max(1, b.x0 - 1 + dx), xb = Math.min(S - 2, b.x1 + 1 + dx);
    const ya = Math.max(1, b.y0 - 1 + dy), yb = Math.min(S - 2, b.y1 + 1 + dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = (y - dy) * S + x - dx, i = y * S + x, c = s[j];
        if (c) { d[i] = c; grow(T, x, y); }
        else if (d[i]) {
          const n = s[j - S] || s[j - 1] || s[j + 1] || s[j + S];
          if (n) d[i] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const parent = T, b = pool[depth] || (pool[depth] = buf());
    reset(b); depth++; T = b; fn(); T = parent; depth--; stamp(b);
  }
  function bake(fn) {
    const parent = T, b = buf();
    T = b; fn(); T = parent;
    return b;
  }
  // 輪郭の後に載せる光
  const px = (v) => Math.round((v + 0.5) * Z - 0.5);
  function glint(x, y, c, w = 2) {
    const a = px(x), b = px(y);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(a + i, b + j, c);
  }
  const WHITEC = hex("#ffffff");
  function sparkle(x, y, r, c) {
    const a = px(x), b = px(y), n = Math.round(r * 2.3);
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) <= n * 0.45 ? WHITEC : c;
      post.push(a + k, b, col, a, b + k, col);
    }
    for (const i of [-1, 1]) for (const j of [-1, 1]) post.push(a + i, b + j, c);
  }
  function flush() {
    const d = fb.d;
    data.fill(0);
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { data[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = hex("#251728");
  const RED = ramp("3c0614 6e0f1e a3162a d02432 ec4a40 ff8a6e ffc4ae");
  const GOLD = ramp("4a2a08 8a5412 c2821c eeb02c ffd84a fff3a6 fffbe0");
  const WOOD = ramp("2a120e 4a2418 733828 a1552c c8793e eaa862 ffd49a");
  const TAN = ramp("5a3420 8c5a34 bd8450 dfae70 f4d097 fff0c4");
  const WHITE = ramp("6a6c94 8f93b8 bcc2de dde3f6 f3f6ff ffffff");
  const BLACK = ramp("0c0912 17131f 2a2636 403b53 5d5878 8c87aa");
  const SILVER = ramp("262c42 454d68 6f7999 9fa9c4 cfd8ea ffffff");
  const BLUE = ramp("101640 1c2766 27449a 356ccc 4d9eee a4daff e0f6ff");
  const AQUA = ramp("0e3448 1d5f7c 2b8ea8 48bccb 86e2e2 d6fffa");
  const GREEN = ramp("08241c 123c2a 1d6038 2f8a44 5ab84c a8e070");
  const LEAF = ramp("1c3812 33561c 4f8024 77aa2e a6d044 d8f27c f4ffbc");
  const PINK = ramp("641a48 9c2e66 cf4a86 f072a6 ffa4c6 ffd8e8");
  const PURPLE = ramp("220f42 3b1f68 5a2f9c 8246d0 ab72f4 d8b8ff");
  const ORANGE = ramp("54180c 8a3014 c4501c f07a24 ffa23c ffd078 ffeec0");
  const YELLOW = ramp("6e4408 a06a10 d69c16 f8c820 ffe44c fff9b0");
  const SKIN = ramp("8a5448 c28870 e6b090 ffd4b4 ffe8d4 fff8ee");

  const FOAM = ramp("a88458 c8a878 ead4a8 fff0d0 fffaec ffffff");
  const mug = bake(() => {
    // 持ち手
    part(() => {
      path([[45, 30], [55, 32], [59, 40], [55, 51], [45, 54]], 3.5, mat(WOOD, hgrain, 0.04));
      path([[47, 29], [54.6, 30.4], [59.6, 37]], 0.35, WOOD[17]);
    });
    // 樽の胴（板張り）
    part(() => {
      poly([[13, 24], [48, 24], [50, 43], [47, 63], [14, 63], [11, 43]], (nx, ny, nz, lx, ly, x, y) => {
        const half = 19.5 - Math.pow((ly - 43) / 20, 2) * 2.8, u = cl((lx - 30.5) / half, -1, 1);
        const w = Math.asin(u) * 4.6 + 20, stave = Math.floor(w), fr = w - stave;
        let v = 0.56 - u * 0.2 - u * u * 0.24 + Math.max(0, 1 - Math.abs(u + 0.5) / 0.3) * 0.14;
        v += (h2(stave, 7) - 0.5) * 0.12;
        v += (vn(x * 0.6, y * 0.06 + stave * 3) - 0.5) * 0.34;
        if (fr < 0.1) v = 0.08; else if (fr < 0.22) v += 0.14;
        const knot = Math.hypot(lx - 20, (ly - 41) * 0.6);
        if (knot < 1.4) v -= knot < 0.7 ? 0.3 : 0.14;
        return pick(WOOD, v, x, y);
      });
    });
    // 鉄の帯と鋲
    for (const y0 of [30, 52]) {
      part(() => {
        area(10.5, y0 - 0.5, 50.5, y0 + 5.5, (lx, ly, x, y) => {
          const half = 19.9 - Math.pow((ly - 43) / 20, 2) * 2.8, u = (lx - 30.5) / half;
          if (Math.abs(u) > 1) return 0;
          let v = 0.36 - u * 0.2 + Math.max(0, 1 - Math.abs(u + 0.55) / 0.22) * 0.3 + speck(lx, ly, x, y) * 0.5;
          if (ly < y0 + 0.4) v += 0.3; else if (ly > y0 + 4.4) v -= 0.18;
          return pick(BLACK, v, x, y);
        });
        for (const x of [15, 25, 36, 46]) ell(x, y0 + 2.6, 1.15, 1.15, gloss(SILVER, -0.04));
      });
    }
    part(() => box(14, 22, 34, 5.4, 1.5, (nx, ny, nz, lx, ly, x, y) => pick(GOLD, 0.56 - (lx - 31) / 60 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.3, x, y)));
  });
  const drips = [[18, 0, 16], [30, 20, 9], [44, 34, 13]];
  const foam = (nx, ny, nz, lx, ly, x, y) => {
    const v = lt(nx, ny, nz);
    return pick(FOAM, 0.3 + v * 0.66 + (vn(x * 0.3, y * 0.3) - 0.5) * 0.2, x, y);
  };

  function scene(f) {
    const ph = f * TAU / N;
    const sw = (k) => 1.3 * Math.sin(ph * 2 + k);
    stamp(mug);
    part(() => {
      for (const q of [[17, 22, 6.6, 6, 0], [47, 23, 5.6, 5, 4.5], [39, 19, 8.1, 7.6, 3], [27, 17, 9.1, 8.1, 1.5]]) {
        ell(q[0], q[1], q[2], q[3] + sw(q[4]), foam);
      }
      ell(31, 23.4, 13.4, 5, foam);
      for (const d of drips) {
        const len = Math.min(d[2], 2 + ((f + d[1]) % N) * 0.5);
        line(d[0], 24, d[0], 25 + len, 3, foam, 1.4);
        ell(d[0], 26 + len, 2.3, 2.5, foam);
        glint(d[0] - 0.9, 25.2 + len, WHITEC);
      }
      // 泡の粒
      for (let i = 0; i < 34; i++) {
        const x = 16 + h2(i, 41) * 30, y = 14 + h2(i, 57) * 11 + sw(i % 5) * 0.4;
        const r = 0.45 + h2(i, 3) * 0.75;
        tint(x - r, y - r, x + r, y + r, (c, lx, ly) => {
          const dx = (lx - x) / r, dy = (ly - y) / r, d = dx * dx + dy * dy;
          if (d > 1) return 0;
          return dx + dy > 0.35 ? FOAM[20] : d > 0.3 ? FOAM[9] : FOAM[13];
        });
      }
    });
    for (const d of drips) {
      const t = (f + d[1]) % N;
      const y = 29 + d[2] + (t - 30);
      if (t > 30 && y < 62) part(() => line(d[0], y, d[0], y + 1.2, 0.45, foam, 1.15));
    }
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 7) % 16;
      const x = [19, 29, 40, 34][i], y = [20, 14, 18, 22][i];
      if (t < 8) ell(x, y, 1, 0.9, FOAM[6]);
      else if (t < 11) sparkle(x, y - 2, 1.2, GOLD[15]);
    }
  }

  return function(frame = 0) {
    reset(fb);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ale_wooden_mug_hi;
},
function(){
const homemade_fruit_liqueur_hi = (() => {
  // 果実酒の仕込み瓶　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * t + 0.5) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map((h) => hex("#" + h)), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
  function pick(r, v, x, y) {
    const k = (v * (r.length - 1) + B4[((y & 3) << 2) | (x & 3)]) | 0;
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
  // 光源は左上
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  // 質感
  const weave = (lx, ly, x, y) => ((((x >> 1) ^ (y >> 1)) & 1) ? 0.035 : -0.035) + (h2(x, y) - 0.5) * 0.06;
  const hgrain = (lx, ly, x, y) => (vn(x * 0.07, y * 0.55) - 0.5) * 0.3 + (vn(x * 0.03 + 9, y * 0.2) - 0.5) * 0.14;
  const vgrain = (lx, ly, x, y) => (vn(x * 0.55, y * 0.07) - 0.5) * 0.3 + (vn(x * 0.2, y * 0.03 + 9) - 0.5) * 0.14;
  const speck = (lx, ly, x, y) => { const h = h2(x, y); return h > 0.93 ? 0.13 : h < 0.07 ? -0.13 : (vn(x * 0.16, y * 0.16) - 0.5) * 0.12; };
  const mottle = (lx, ly, x, y) => (vn(x * 0.33, y * 0.33) - 0.5) * 0.36 + (h2(x, y) - 0.5) * 0.1;
  const satin = (lx, ly, x, y) => (vn(x * 0.09, y * 0.09) - 0.5) * 0.07;
  function mat(r, tex, base = 0, k = 0.82) {
    return (nx, ny, nz, lx, ly, x, y) => pick(r, base + k * lt(nx, ny, nz) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  // 鏡面つきの金属・陶器
  function gloss(r, base = 0, tex) {
    return (nx, ny, nz, lx, ly, x, y) => {
      const v = lt(nx, ny, nz);
      return pick(r, base + v * 0.68 + Math.pow(v, 7) * 0.45 + (nx * 0.6 + ny * 0.7 > 0.68 ? 0.14 : 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  const sh = (s) => (typeof s === "function" ? s : typeof s === "number" ? () => s : mat(s));

  const buf = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = buf(), pool = [], post = [];
  let T = fb, depth = 0;
  function reset(b) {
    for (let y = b.y0; y <= b.y1; y++) b.d.fill(0, y * S + b.x0, y * S + b.x1 + 1);
    b.x0 = b.y0 = S; b.x1 = b.y1 = -1;
  }
  function grow(b, x, y) {
    if (x < b.x0) b.x0 = x;
    if (x > b.x1) b.x1 = x;
    if (y < b.y0) b.y0 = y;
    if (y > b.y1) b.y1 = y;
  }
  // 座標はすべて 70x70 の設計座標。画素ごとに fn が色を返す
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + 0.5) * Z - 1)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * Z - 1)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) { d[y * S + x] = c; grow(T, x, y); }
      }
    }
  }
  // すでに描いた画素だけを塗り替える
  function tint(x0, y0, x1, y1, fn) {
    const d = T.d;
    area(x0, y0, x1, y1, (lx, ly, x, y) => { const c = d[y * S + x]; return c ? fn(c, lx, ly, x, y) : 0; });
  }
  function ell(cx, cy, rx, ry, s) {
    s = sh(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : s(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, r, s, bev = 1.5) {
    s = sh(s);
    const mx = x0 - 0.5 + w / 2, my = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(mx - hw, my - hh, mx + hw, my + hh, (lx, ly, x, y) => {
      const dx = lx - mx, dy = ly - my, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const sd = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (sd > -bev) {
        const k = (1 + sd / bev) * 0.85;
        if (ax > 0 && ay > 0) { const l = Math.sqrt(ax * ax + ay * ay); nx = ax / l; ny = ay / l; }
        else if (qx > qy) nx = 1; else ny = 1;
        nx *= dx < 0 ? -k : k; ny *= dy < 0 ? -k : k;
      }
      return s(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), lx, ly, x, y);
    });
  }
  function cyl(x0, y0, w, h, s) {
    s = sh(s);
    const a = x0 - 0.5, b = y0 - 0.5;
    area(a, b, a + w, b + h, (lx, ly, x, y) => {
      const nx = ((lx - a) / w) * 2 - 1;
      if (nx < -1 || nx > 1 || ly < b || ly > b + h) return 0;
      return s(nx, 0, Math.sqrt(1 - nx * nx), lx, ly, x, y);
    });
  }
  function poly(p, s) {
    s = sh(s);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < ((xj - xi) * (ly - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const nx = ((lx - mx) / hw) * 0.45, ny = ((ly - my) / hh) * 0.45;
      return s(nx, ny, Math.sqrt(1 - nx * nx - ny * ny), lx, ly, x, y);
    });
  }
  // 太さが変わる丸い線。s には線上の位置 t と左右 side も渡る
  function line(x0, y0, x1, y1, r0, s, r1 = r0) {
    s = sh(s);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const m = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? m : -m;
      return s((-dy / len) * side, (dx / len) * side, Math.sqrt(1 - m * m), lx, ly, x, y, t, side);
    });
  }
  function path(p, r, s, r1 = r) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r + ((r1 - r) * i) / n, s, r + ((r1 - r) * (i + 1)) / n);
  }
  // より合わせた紐
  function cord(x0, y0, x1, y1, r, col, pitch = 1.6) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    line(x0, y0, x1, y1, r, (nx, ny, nz, lx, ly, x, y, t, side) =>
      pick(col, lt(nx, ny, nz) * 0.75 + 0.18 * Math.sin((t * len / pitch) * TAU + side * 2.4) + 0.04, x, y));
  }
  // 向きのある板。fn(u,v,...) は板の中の座標
  function slab(x0, y0, x1, y1, hw, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, R = hw + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = (lx - x0) * ux + (ly - y0) * uy, v = (ly - y0) * ux - (lx - x0) * uy;
      const qx = Math.abs(u - len / 2) - len / 2 + r, qy = Math.abs(v) - hw + r;
      const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      return sd > 0 ? 0 : fn(u, v, sd, lx, ly, x, y, len);
    });
  }
  const ink = (c) => pack((14 + (c & 255) * 0.25) | 0, (7 + ((c >> 8) & 255) * 0.2) | 0, (24 + ((c >> 16) & 255) * 0.27) | 0);
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function stamp(b, dx = 0, dy = 0) {
    if (b.x1 < 0) return;
    const d = T.d, s = b.d;
    const xa = Math.max(1, b.x0 - 1 + dx), xb = Math.min(S - 2, b.x1 + 1 + dx);
    const ya = Math.max(1, b.y0 - 1 + dy), yb = Math.min(S - 2, b.y1 + 1 + dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = (y - dy) * S + x - dx, i = y * S + x, c = s[j];
        if (c) { d[i] = c; grow(T, x, y); }
        else if (d[i]) {
          const n = s[j - S] || s[j - 1] || s[j + 1] || s[j + S];
          if (n) d[i] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const parent = T, b = pool[depth] || (pool[depth] = buf());
    reset(b); depth++; T = b; fn(); T = parent; depth--; stamp(b);
  }
  function bake(fn) {
    const parent = T, b = buf();
    T = b; fn(); T = parent;
    return b;
  }
  // 輪郭の後に載せる光
  const px = (v) => Math.round((v + 0.5) * Z - 0.5);
  function glint(x, y, c, w = 2) {
    const a = px(x), b = px(y);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(a + i, b + j, c);
  }
  const WHITEC = hex("#ffffff");
  function sparkle(x, y, r, c) {
    const a = px(x), b = px(y), n = Math.round(r * 2.3);
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) <= n * 0.45 ? WHITEC : c;
      post.push(a + k, b, col, a, b + k, col);
    }
    for (const i of [-1, 1]) for (const j of [-1, 1]) post.push(a + i, b + j, c);
  }
  function flush() {
    const d = fb.d;
    data.fill(0);
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { data[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = hex("#251728");
  const RED = ramp("3c0614 6e0f1e a3162a d02432 ec4a40 ff8a6e ffc4ae");
  const GOLD = ramp("4a2a08 8a5412 c2821c eeb02c ffd84a fff3a6 fffbe0");
  const WOOD = ramp("2a120e 4a2418 733828 a1552c c8793e eaa862 ffd49a");
  const TAN = ramp("5a3420 8c5a34 bd8450 dfae70 f4d097 fff0c4");
  const WHITE = ramp("6a6c94 8f93b8 bcc2de dde3f6 f3f6ff ffffff");
  const BLACK = ramp("0c0912 17131f 2a2636 403b53 5d5878 8c87aa");
  const SILVER = ramp("262c42 454d68 6f7999 9fa9c4 cfd8ea ffffff");
  const BLUE = ramp("101640 1c2766 27449a 356ccc 4d9eee a4daff e0f6ff");
  const AQUA = ramp("0e3448 1d5f7c 2b8ea8 48bccb 86e2e2 d6fffa");
  const GREEN = ramp("08241c 123c2a 1d6038 2f8a44 5ab84c a8e070");
  const LEAF = ramp("1c3812 33561c 4f8024 77aa2e a6d044 d8f27c f4ffbc");
  const PINK = ramp("641a48 9c2e66 cf4a86 f072a6 ffa4c6 ffd8e8");
  const PURPLE = ramp("220f42 3b1f68 5a2f9c 8246d0 ab72f4 d8b8ff");
  const ORANGE = ramp("54180c 8a3014 c4501c f07a24 ffa23c ffd078 ffeec0");
  const YELLOW = ramp("6e4408 a06a10 d69c16 f8c820 ffe44c fff9b0");
  const SKIN = ramp("8a5448 c28870 e6b090 ffd4b4 ffe8d4 fff8ee");

  const AMBER = ramp("6a3204 a85a0c cc7a10 eca020 ffc43c ffe078 fff4b8");
  const GLASS = ramp("3a5c7c 6a94b0 9cc4dc cce8f4 eafaff ffffff");
  const SUGAR = ramp("c89c48 ecd08c fff0bc fffbe8 ffffff");
  const jar = bake(() => {
    part(() => {
      box(11, 17, 49, 47, 11, (nx, ny, nz, lx, ly, x, y) => pick(GLASS, 0.66 - nx * 0.45 - ny * 0.1, x, y), 2.4);
      box(19, 14, 33, 6, 1, (nx, ny, nz, lx, ly, x, y) => pick(GLASS, 0.6 - (lx - 35) / 50 + (Math.abs(ly - 17) < 0.4 ? 0.3 : 0), x, y));
    });
  });
  const lid = bake(() => {
    part(() => {
      box(17, 7, 37, 9.4, 3, (nx, ny, nz, lx, ly, x, y) => {
        const rib = ly > 9.6 && ((lx - 17) % 3 < 0.9) ? -0.18 : 0;
        return pick(RED, 0.08 + lt(nx, ny, nz) * 0.7 + rib + (Math.abs(lx - 24) < 1.4 ? 0.2 : 0), x, y);
      }, 2);
      line(20, 8.2, 42, 8.2, 0.4, RED[19]);
      line(18, 13.6, 52, 13.6, 0.3, RED[4]);
    });
  });

  function scene(f) {
    const ph = f * TAU / N;
    stamp(jar);
    // 琥珀の液
    const surf = (lx) => 25 + Math.sin(lx * 0.3 + ph * 2);
    area(13.5, 24, 56.5, 60.5, (lx, ly, x, y) => {
      const dx = Math.max(22 - lx, lx - 48, 0), dy = Math.max(ly - 52, 0);
      if (dx * dx + dy * dy > 72) return 0;
      const s = surf(lx);
      if (ly < s) return 0;
      if (ly < s + 0.8) return AMBER[21];
      if (ly < s + 2) return pick(AMBER, 0.82, x, y);
      const u = (lx - 35) / 21;
      const swirl = (vn(x * 0.06 + Math.sin(ph) * 0.6, y * 0.09 - Math.cos(ph) * 0.6) - 0.5) * 0.16;
      return pick(AMBER, 0.6 - u * 0.2 - u * u * u * u * 0.14 - (ly - 45) * 0.004 + swirl, x, y);
    });
    // 氷砂糖
    for (const c of [[22, 53, 7, 0], [34, 55, 8, 2], [46, 52, 7, 4], [28, 47, 5, 1], [41, 47, 5, 3]]) {
      const s = c[2] - Math.max(0, Math.sin(ph + c[3]) - 0.2);
      const x = c[0] + 0.8 * Math.sin(ph * 3 + c[3]), y = c[1];
      part(() => {
        const a = [x - s / 2, y - 1], b = [x - 1, y - s / 2 - 1], d = [x + s / 2, y - 2], e = [x + s / 2 - 0.6, y + s / 2], g = [x - s / 2 + 1, y + s / 2 - 0.6], m = [x, y - 0.5];
        const facet = (p, q, v) => poly([m, p, q], (nx, ny, nz, lx, ly, px0, py0) => pick(SUGAR, v + (h2(px0 >> 1, py0 >> 1) - 0.5) * 0.14, px0, py0));
        facet(a, b, 0.92); facet(b, d, 0.72); facet(d, e, 0.34); facet(e, g, 0.2); facet(g, a, 0.54);
        line(b[0], b[1], m[0], m[1], 0.22, SUGAR[21]);
      });
    }
    // 青梅
    for (const u of [[23, 38, 0], [44, 34, 2.1], [34, 43, 4.2]]) {
      const y = u[1] + 3 * Math.sin(ph + u[2]), x = u[0];
      part(() => {
        ell(x, y, 6.6, 6.6, (nx, ny, nz, lx, ly, px0, py0) => {
          const v = lt(nx, ny, nz);
          return pick(LEAF, v * 0.72 + Math.pow(v, 6) * 0.2 + (h2(px0, py0) - 0.5) * 0.09 + (nx * 0.6 + ny * 0.7 > 0.66 ? 0.16 : 0), px0, py0);
        });
        path([[x + 1, y - 5.4], [x + 3, y - 1.5], [x + 2.8, y + 2], [x + 1, y + 4.6]], 0.3, LEAF[5]);
        ell(x + 0.6, y - 5, 0.9, 0.7, WOOD[4]);
      });
      glint(x - 3, y - 3, WHITEC, 3);
      glint(x - 3.8, y - 1.4, LEAF[20]);
    }
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % N;
      const x = [28, 37, 50, 18][i] + Math.sin(t * 0.5);
      const y = 52 - t / 2;
      if (y > 28) { glint(x, y, AMBER[20]); glint(x - 0.3, y - 0.3, WHITEC, 1); }
    }
    stamp(lid);
    line(14, 26, 14, 50, 0.7, hex("#fff8d8"));
    line(14, 53, 14.6, 56, 0.45, hex("#fff8d8"));
    line(17, 21, 20.5, 19.6, 0.6, WHITEC);
    line(56, 30, 56, 42, 0.45, AMBER[20]);
    if (f % 24 < 8) sparkle(50, 22.5, f % 8 < 4 ? 2.2 : 1.1, GLASS[17]);
  }

  return function(frame = 0) {
    reset(fb);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return homemade_fruit_liqueur_hi;
},
function(){
const advent_candles_hi = (() => {
  // アドベントキャンドル　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * t + 0.5) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map((h) => hex("#" + h)), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
  function pick(r, v, x, y) {
    const k = (v * (r.length - 1) + B4[((y & 3) << 2) | (x & 3)]) | 0;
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
  // 光源は左上
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  // 質感
  const weave = (lx, ly, x, y) => ((((x >> 1) ^ (y >> 1)) & 1) ? 0.035 : -0.035) + (h2(x, y) - 0.5) * 0.06;
  const hgrain = (lx, ly, x, y) => (vn(x * 0.07, y * 0.55) - 0.5) * 0.3 + (vn(x * 0.03 + 9, y * 0.2) - 0.5) * 0.14;
  const vgrain = (lx, ly, x, y) => (vn(x * 0.55, y * 0.07) - 0.5) * 0.3 + (vn(x * 0.2, y * 0.03 + 9) - 0.5) * 0.14;
  const speck = (lx, ly, x, y) => { const h = h2(x, y); return h > 0.93 ? 0.13 : h < 0.07 ? -0.13 : (vn(x * 0.16, y * 0.16) - 0.5) * 0.12; };
  const mottle = (lx, ly, x, y) => (vn(x * 0.33, y * 0.33) - 0.5) * 0.36 + (h2(x, y) - 0.5) * 0.1;
  const satin = (lx, ly, x, y) => (vn(x * 0.09, y * 0.09) - 0.5) * 0.07;
  function mat(r, tex, base = 0, k = 0.82) {
    return (nx, ny, nz, lx, ly, x, y) => pick(r, base + k * lt(nx, ny, nz) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  // 鏡面つきの金属・陶器
  function gloss(r, base = 0, tex) {
    return (nx, ny, nz, lx, ly, x, y) => {
      const v = lt(nx, ny, nz);
      return pick(r, base + v * 0.68 + Math.pow(v, 7) * 0.45 + (nx * 0.6 + ny * 0.7 > 0.68 ? 0.14 : 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  const sh = (s) => (typeof s === "function" ? s : typeof s === "number" ? () => s : mat(s));

  const buf = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = buf(), pool = [], post = [];
  let T = fb, depth = 0;
  function reset(b) {
    for (let y = b.y0; y <= b.y1; y++) b.d.fill(0, y * S + b.x0, y * S + b.x1 + 1);
    b.x0 = b.y0 = S; b.x1 = b.y1 = -1;
  }
  function grow(b, x, y) {
    if (x < b.x0) b.x0 = x;
    if (x > b.x1) b.x1 = x;
    if (y < b.y0) b.y0 = y;
    if (y > b.y1) b.y1 = y;
  }
  // 座標はすべて 70x70 の設計座標。画素ごとに fn が色を返す
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + 0.5) * Z - 1)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * Z - 1)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) { d[y * S + x] = c; grow(T, x, y); }
      }
    }
  }
  // すでに描いた画素だけを塗り替える
  function tint(x0, y0, x1, y1, fn) {
    const d = T.d;
    area(x0, y0, x1, y1, (lx, ly, x, y) => { const c = d[y * S + x]; return c ? fn(c, lx, ly, x, y) : 0; });
  }
  function ell(cx, cy, rx, ry, s) {
    s = sh(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : s(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, r, s, bev = 1.5) {
    s = sh(s);
    const mx = x0 - 0.5 + w / 2, my = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(mx - hw, my - hh, mx + hw, my + hh, (lx, ly, x, y) => {
      const dx = lx - mx, dy = ly - my, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const sd = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (sd > -bev) {
        const k = (1 + sd / bev) * 0.85;
        if (ax > 0 && ay > 0) { const l = Math.sqrt(ax * ax + ay * ay); nx = ax / l; ny = ay / l; }
        else if (qx > qy) nx = 1; else ny = 1;
        nx *= dx < 0 ? -k : k; ny *= dy < 0 ? -k : k;
      }
      return s(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), lx, ly, x, y);
    });
  }
  function cyl(x0, y0, w, h, s) {
    s = sh(s);
    const a = x0 - 0.5, b = y0 - 0.5;
    area(a, b, a + w, b + h, (lx, ly, x, y) => {
      const nx = ((lx - a) / w) * 2 - 1;
      if (nx < -1 || nx > 1 || ly < b || ly > b + h) return 0;
      return s(nx, 0, Math.sqrt(1 - nx * nx), lx, ly, x, y);
    });
  }
  function poly(p, s) {
    s = sh(s);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < ((xj - xi) * (ly - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const nx = ((lx - mx) / hw) * 0.45, ny = ((ly - my) / hh) * 0.45;
      return s(nx, ny, Math.sqrt(1 - nx * nx - ny * ny), lx, ly, x, y);
    });
  }
  // 太さが変わる丸い線。s には線上の位置 t と左右 side も渡る
  function line(x0, y0, x1, y1, r0, s, r1 = r0) {
    s = sh(s);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const m = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? m : -m;
      return s((-dy / len) * side, (dx / len) * side, Math.sqrt(1 - m * m), lx, ly, x, y, t, side);
    });
  }
  function path(p, r, s, r1 = r) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r + ((r1 - r) * i) / n, s, r + ((r1 - r) * (i + 1)) / n);
  }
  // より合わせた紐
  function cord(x0, y0, x1, y1, r, col, pitch = 1.6) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    line(x0, y0, x1, y1, r, (nx, ny, nz, lx, ly, x, y, t, side) =>
      pick(col, lt(nx, ny, nz) * 0.75 + 0.18 * Math.sin((t * len / pitch) * TAU + side * 2.4) + 0.04, x, y));
  }
  // 向きのある板。fn(u,v,...) は板の中の座標
  function slab(x0, y0, x1, y1, hw, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, R = hw + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = (lx - x0) * ux + (ly - y0) * uy, v = (ly - y0) * ux - (lx - x0) * uy;
      const qx = Math.abs(u - len / 2) - len / 2 + r, qy = Math.abs(v) - hw + r;
      const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      return sd > 0 ? 0 : fn(u, v, sd, lx, ly, x, y, len);
    });
  }
  const ink = (c) => pack((14 + (c & 255) * 0.25) | 0, (7 + ((c >> 8) & 255) * 0.2) | 0, (24 + ((c >> 16) & 255) * 0.27) | 0);
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function stamp(b, dx = 0, dy = 0) {
    if (b.x1 < 0) return;
    const d = T.d, s = b.d;
    const xa = Math.max(1, b.x0 - 1 + dx), xb = Math.min(S - 2, b.x1 + 1 + dx);
    const ya = Math.max(1, b.y0 - 1 + dy), yb = Math.min(S - 2, b.y1 + 1 + dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = (y - dy) * S + x - dx, i = y * S + x, c = s[j];
        if (c) { d[i] = c; grow(T, x, y); }
        else if (d[i]) {
          const n = s[j - S] || s[j - 1] || s[j + 1] || s[j + S];
          if (n) d[i] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const parent = T, b = pool[depth] || (pool[depth] = buf());
    reset(b); depth++; T = b; fn(); T = parent; depth--; stamp(b);
  }
  function bake(fn) {
    const parent = T, b = buf();
    T = b; fn(); T = parent;
    return b;
  }
  // 輪郭の後に載せる光
  const px = (v) => Math.round((v + 0.5) * Z - 0.5);
  function glint(x, y, c, w = 2) {
    const a = px(x), b = px(y);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(a + i, b + j, c);
  }
  const WHITEC = hex("#ffffff");
  function sparkle(x, y, r, c) {
    const a = px(x), b = px(y), n = Math.round(r * 2.3);
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) <= n * 0.45 ? WHITEC : c;
      post.push(a + k, b, col, a, b + k, col);
    }
    for (const i of [-1, 1]) for (const j of [-1, 1]) post.push(a + i, b + j, c);
  }
  function flush() {
    const d = fb.d;
    data.fill(0);
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { data[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = hex("#251728");
  const RED = ramp("3c0614 6e0f1e a3162a d02432 ec4a40 ff8a6e ffc4ae");
  const GOLD = ramp("4a2a08 8a5412 c2821c eeb02c ffd84a fff3a6 fffbe0");
  const WOOD = ramp("2a120e 4a2418 733828 a1552c c8793e eaa862 ffd49a");
  const TAN = ramp("5a3420 8c5a34 bd8450 dfae70 f4d097 fff0c4");
  const WHITE = ramp("6a6c94 8f93b8 bcc2de dde3f6 f3f6ff ffffff");
  const BLACK = ramp("0c0912 17131f 2a2636 403b53 5d5878 8c87aa");
  const SILVER = ramp("262c42 454d68 6f7999 9fa9c4 cfd8ea ffffff");
  const BLUE = ramp("101640 1c2766 27449a 356ccc 4d9eee a4daff e0f6ff");
  const AQUA = ramp("0e3448 1d5f7c 2b8ea8 48bccb 86e2e2 d6fffa");
  const GREEN = ramp("08241c 123c2a 1d6038 2f8a44 5ab84c a8e070");
  const LEAF = ramp("1c3812 33561c 4f8024 77aa2e a6d044 d8f27c f4ffbc");
  const PINK = ramp("641a48 9c2e66 cf4a86 f072a6 ffa4c6 ffd8e8");
  const PURPLE = ramp("220f42 3b1f68 5a2f9c 8246d0 ab72f4 d8b8ff");
  const ORANGE = ramp("54180c 8a3014 c4501c f07a24 ffa23c ffd078 ffeec0");
  const YELLOW = ramp("6e4408 a06a10 d69c16 f8c820 ffe44c fff9b0");
  const SKIN = ramp("8a5448 c28870 e6b090 ffd4b4 ffe8d4 fff8ee");

  const PINE = ramp("04140e 0e3026 164c38 22704a 3a9a5c 70c878");
  // 針葉の輪（奥と手前を作り置き）
  const ring = (back) => bake(() => {
    for (let i = 0; i < 40; i++) {
      const a = i * TAU / 40;
      if ((Math.sin(a) < 0) !== back) continue;
      const x = 35 + Math.cos(a) * 24, y = 52 + Math.sin(a) * 9, col = i % 2 ? GREEN : PINE;
      part(() => {
        ell(x, y, 4.4, 3.6, mat(col, mottle, -0.06));
        for (let k = 0; k < 14; k++) {
          const q = a + (k / 14) * TAU + h2(i, k) * 0.5, r = 4 + h2(k, i) * 2.6;
          line(x + Math.cos(q) * 1.4, y + Math.sin(q) * 1.2, x + Math.cos(q + 0.3) * r, y + Math.sin(q + 0.3) * r * 0.72, 0.42,
            col[cl((11 - Math.sin(q) * 5 - Math.cos(q) * 3 + h2(i + 7, k) * 5) | 0, 2, 21)], 0.2);
        }
      });
    }
  });
  const behind = ring(true), front = ring(false);
  const wax = (nx, ny, nz, lx, ly, x, y) => {
    const v = lt(nx, ny, nz);
    return pick(RED, v * 0.72 + Math.pow(v, 8) * 0.3 + satin(lx, ly, x, y), x, y);
  };
  const stick = (x, base, top, i) => bake(() => {
    part(() => {
      cyl(x - 3, top, 7, base - top, wax);
      ell(x, top, 3.4, 1.7, mat(RED, null, 0.22));
      ell(x, top, 1.9, 0.8, RED[8]);
      line(x - 2, top + 1, x - 2, top + 4 + (i % 2) * 2, 0.75, wax);
      ell(x - 2, top + 4.2 + (i % 2) * 2, 0.95, 1.1, gloss(RED, 0.08));
    });
    line(x, top - 2.8, x, top - 0.4, 0.35, K);
  });
  const rear = [stick(25, 47, 28, 1), stick(45, 47, 24, 2)];
  const fore = [stick(15, 54, 33, 0), stick(55, 54, 30, 3)];
  const trim = bake(() => {
    // 松ぼっくり
    for (const p of [[25, 58], [47, 59]]) {
      part(() => {
        ell(p[0], p[1], 4.6, 4.1, mat(WOOD, null, -0.14));
        for (let r = 0; r < 4; r++) {
          for (let k = -2; k <= 2; k++) {
            const x = p[0] + k * 2 + (r % 2), y = p[1] - 3 + r * 2;
            if (Math.hypot((x - p[0]) / 4.6, (y - p[1]) / 4.1) > 0.92) continue;
            ell(x, y, 1.2, 1, mat(WOOD, null, 0.12));
            glint(x - 0.3, y - 0.4, WOOD[18], 1);
          }
        }
      });
    }
    // リボン
    part(() => {
      const satinRed = (v) => (nx, ny, nz, lx, ly, x, y) => pick(RED, v - nx * 0.3 - ny * 0.3 + satin(lx, ly, x, y), x, y);
      poly([[36, 60], [31, 56], [27, 55], [27, 65], [31, 63.6]], satinRed(0.55));
      poly([[36, 60], [41, 56], [45, 55], [45, 65], [41, 63.6]], satinRed(0.42));
      line(34, 61, 31, 65, 1.3, mat(RED, satin, 0.02));
      line(38, 61, 41, 65, 1.3, mat(RED, satin, -0.04));
      line(28.4, 56.4, 33.4, 59, 0.45, RED[18]);
      line(43.6, 56.4, 39, 59, 0.3, RED[15]);
      box(32.8, 57, 7.2, 7, 2.4, gloss(RED, -0.02));
    });
    for (const b of [[13, 53], [57, 52], [35, 45]]) {
      part(() => ell(b[0], b[1], 2.5, 2.5, gloss(GOLD)));
      glint(b[0] - 0.9, b[1] - 1, WHITEC);
    }
  });

  function scene(f) {
    const t = (f + 36) % N;
    const count = t >= 32 ? 4 : Math.floor(t / 8) + 1;
    const all = t >= 32;
    const flame = (x, top, i) => {
      if (i >= count) return;
      const w = 1.1 * Math.sin(f * TAU / 8 + i * 2);
      part(() => {
        ell(x, top - 5.8, 3.1, 4.1, ORANGE[13]);
        poly([[x - 2.6, top - 7.4], [x + 2.8, top - 6.8], [x + w, top - 13.6]], ORANGE[14]);
        ell(x, top - 5.3, 2.1, 3.3, YELLOW[13]);
        poly([[x - 1.4, top - 6.8], [x + 1.5, top - 6.6], [x + w * 0.6, top - 10.6]], YELLOW[16]);
        ell(x, top - 4.5, 1.2, 2, YELLOW[21]);
        ell(x, top - 3, 0.8, 0.8, BLUE[15]);
      });
      if (all && (f + i * 2) % 8 < 4) {
        for (const q of [[-5, -8], [5, -8], [-6, -4], [6, -4]]) {
          glint(x + q[0], top + q[1], YELLOW[17]);
          glint(x + q[0] * 0.85, top + q[1] * 0.93, ORANGE[16], 1);
        }
      }
    };
    stamp(behind);
    stamp(rear[0]); flame(25, 28, 1);
    stamp(rear[1]); flame(45, 24, 2);
    stamp(front);
    stamp(fore[0]); flame(15, 33, 0);
    stamp(fore[1]); flame(55, 30, 3);
    stamp(trim);
    if (all) {
      sparkle(9, 34, f % 8 < 4 ? 2.2 : 1.1, GOLD[15]);
      sparkle(61, 40, f % 8 < 4 ? 1.1 : 2.2, GOLD[15]);
    }
  }

  return function(frame = 0) {
    reset(fb);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return advent_candles_hi;
},
function(){
const toro_nagashi_hi = (() => {
  // 灯籠流し　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * t + 0.5) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map((h) => hex("#" + h)), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
  function pick(r, v, x, y) {
    const k = (v * (r.length - 1) + B4[((y & 3) << 2) | (x & 3)]) | 0;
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
  // 光源は左上
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  // 質感
  const weave = (lx, ly, x, y) => ((((x >> 1) ^ (y >> 1)) & 1) ? 0.035 : -0.035) + (h2(x, y) - 0.5) * 0.06;
  const hgrain = (lx, ly, x, y) => (vn(x * 0.07, y * 0.55) - 0.5) * 0.3 + (vn(x * 0.03 + 9, y * 0.2) - 0.5) * 0.14;
  const vgrain = (lx, ly, x, y) => (vn(x * 0.55, y * 0.07) - 0.5) * 0.3 + (vn(x * 0.2, y * 0.03 + 9) - 0.5) * 0.14;
  const speck = (lx, ly, x, y) => { const h = h2(x, y); return h > 0.93 ? 0.13 : h < 0.07 ? -0.13 : (vn(x * 0.16, y * 0.16) - 0.5) * 0.12; };
  const mottle = (lx, ly, x, y) => (vn(x * 0.33, y * 0.33) - 0.5) * 0.36 + (h2(x, y) - 0.5) * 0.1;
  const satin = (lx, ly, x, y) => (vn(x * 0.09, y * 0.09) - 0.5) * 0.07;
  function mat(r, tex, base = 0, k = 0.82) {
    return (nx, ny, nz, lx, ly, x, y) => pick(r, base + k * lt(nx, ny, nz) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  // 鏡面つきの金属・陶器
  function gloss(r, base = 0, tex) {
    return (nx, ny, nz, lx, ly, x, y) => {
      const v = lt(nx, ny, nz);
      return pick(r, base + v * 0.68 + Math.pow(v, 7) * 0.45 + (nx * 0.6 + ny * 0.7 > 0.68 ? 0.14 : 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  const sh = (s) => (typeof s === "function" ? s : typeof s === "number" ? () => s : mat(s));

  const buf = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = buf(), pool = [], post = [];
  let T = fb, depth = 0;
  function reset(b) {
    for (let y = b.y0; y <= b.y1; y++) b.d.fill(0, y * S + b.x0, y * S + b.x1 + 1);
    b.x0 = b.y0 = S; b.x1 = b.y1 = -1;
  }
  function grow(b, x, y) {
    if (x < b.x0) b.x0 = x;
    if (x > b.x1) b.x1 = x;
    if (y < b.y0) b.y0 = y;
    if (y > b.y1) b.y1 = y;
  }
  // 座標はすべて 70x70 の設計座標。画素ごとに fn が色を返す
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + 0.5) * Z - 1)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * Z - 1)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) { d[y * S + x] = c; grow(T, x, y); }
      }
    }
  }
  // すでに描いた画素だけを塗り替える
  function tint(x0, y0, x1, y1, fn) {
    const d = T.d;
    area(x0, y0, x1, y1, (lx, ly, x, y) => { const c = d[y * S + x]; return c ? fn(c, lx, ly, x, y) : 0; });
  }
  function ell(cx, cy, rx, ry, s) {
    s = sh(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : s(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, r, s, bev = 1.5) {
    s = sh(s);
    const mx = x0 - 0.5 + w / 2, my = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(mx - hw, my - hh, mx + hw, my + hh, (lx, ly, x, y) => {
      const dx = lx - mx, dy = ly - my, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const sd = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (sd > -bev) {
        const k = (1 + sd / bev) * 0.85;
        if (ax > 0 && ay > 0) { const l = Math.sqrt(ax * ax + ay * ay); nx = ax / l; ny = ay / l; }
        else if (qx > qy) nx = 1; else ny = 1;
        nx *= dx < 0 ? -k : k; ny *= dy < 0 ? -k : k;
      }
      return s(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), lx, ly, x, y);
    });
  }
  function cyl(x0, y0, w, h, s) {
    s = sh(s);
    const a = x0 - 0.5, b = y0 - 0.5;
    area(a, b, a + w, b + h, (lx, ly, x, y) => {
      const nx = ((lx - a) / w) * 2 - 1;
      if (nx < -1 || nx > 1 || ly < b || ly > b + h) return 0;
      return s(nx, 0, Math.sqrt(1 - nx * nx), lx, ly, x, y);
    });
  }
  function poly(p, s) {
    s = sh(s);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < ((xj - xi) * (ly - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const nx = ((lx - mx) / hw) * 0.45, ny = ((ly - my) / hh) * 0.45;
      return s(nx, ny, Math.sqrt(1 - nx * nx - ny * ny), lx, ly, x, y);
    });
  }
  // 太さが変わる丸い線。s には線上の位置 t と左右 side も渡る
  function line(x0, y0, x1, y1, r0, s, r1 = r0) {
    s = sh(s);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const m = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? m : -m;
      return s((-dy / len) * side, (dx / len) * side, Math.sqrt(1 - m * m), lx, ly, x, y, t, side);
    });
  }
  function path(p, r, s, r1 = r) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r + ((r1 - r) * i) / n, s, r + ((r1 - r) * (i + 1)) / n);
  }
  // より合わせた紐
  function cord(x0, y0, x1, y1, r, col, pitch = 1.6) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    line(x0, y0, x1, y1, r, (nx, ny, nz, lx, ly, x, y, t, side) =>
      pick(col, lt(nx, ny, nz) * 0.75 + 0.18 * Math.sin((t * len / pitch) * TAU + side * 2.4) + 0.04, x, y));
  }
  // 向きのある板。fn(u,v,...) は板の中の座標
  function slab(x0, y0, x1, y1, hw, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, R = hw + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = (lx - x0) * ux + (ly - y0) * uy, v = (ly - y0) * ux - (lx - x0) * uy;
      const qx = Math.abs(u - len / 2) - len / 2 + r, qy = Math.abs(v) - hw + r;
      const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      return sd > 0 ? 0 : fn(u, v, sd, lx, ly, x, y, len);
    });
  }
  const ink = (c) => pack((14 + (c & 255) * 0.25) | 0, (7 + ((c >> 8) & 255) * 0.2) | 0, (24 + ((c >> 16) & 255) * 0.27) | 0);
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function stamp(b, dx = 0, dy = 0) {
    if (b.x1 < 0) return;
    const d = T.d, s = b.d;
    const xa = Math.max(1, b.x0 - 1 + dx), xb = Math.min(S - 2, b.x1 + 1 + dx);
    const ya = Math.max(1, b.y0 - 1 + dy), yb = Math.min(S - 2, b.y1 + 1 + dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = (y - dy) * S + x - dx, i = y * S + x, c = s[j];
        if (c) { d[i] = c; grow(T, x, y); }
        else if (d[i]) {
          const n = s[j - S] || s[j - 1] || s[j + 1] || s[j + S];
          if (n) d[i] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const parent = T, b = pool[depth] || (pool[depth] = buf());
    reset(b); depth++; T = b; fn(); T = parent; depth--; stamp(b);
  }
  function bake(fn) {
    const parent = T, b = buf();
    T = b; fn(); T = parent;
    return b;
  }
  // 輪郭の後に載せる光
  const px = (v) => Math.round((v + 0.5) * Z - 0.5);
  function glint(x, y, c, w = 2) {
    const a = px(x), b = px(y);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(a + i, b + j, c);
  }
  const WHITEC = hex("#ffffff");
  function sparkle(x, y, r, c) {
    const a = px(x), b = px(y), n = Math.round(r * 2.3);
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) <= n * 0.45 ? WHITEC : c;
      post.push(a + k, b, col, a, b + k, col);
    }
    for (const i of [-1, 1]) for (const j of [-1, 1]) post.push(a + i, b + j, c);
  }
  function flush() {
    const d = fb.d;
    data.fill(0);
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { data[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = hex("#251728");
  const RED = ramp("3c0614 6e0f1e a3162a d02432 ec4a40 ff8a6e ffc4ae");
  const GOLD = ramp("4a2a08 8a5412 c2821c eeb02c ffd84a fff3a6 fffbe0");
  const WOOD = ramp("2a120e 4a2418 733828 a1552c c8793e eaa862 ffd49a");
  const TAN = ramp("5a3420 8c5a34 bd8450 dfae70 f4d097 fff0c4");
  const WHITE = ramp("6a6c94 8f93b8 bcc2de dde3f6 f3f6ff ffffff");
  const BLACK = ramp("0c0912 17131f 2a2636 403b53 5d5878 8c87aa");
  const SILVER = ramp("262c42 454d68 6f7999 9fa9c4 cfd8ea ffffff");
  const BLUE = ramp("101640 1c2766 27449a 356ccc 4d9eee a4daff e0f6ff");
  const AQUA = ramp("0e3448 1d5f7c 2b8ea8 48bccb 86e2e2 d6fffa");
  const GREEN = ramp("08241c 123c2a 1d6038 2f8a44 5ab84c a8e070");
  const LEAF = ramp("1c3812 33561c 4f8024 77aa2e a6d044 d8f27c f4ffbc");
  const PINK = ramp("641a48 9c2e66 cf4a86 f072a6 ffa4c6 ffd8e8");
  const PURPLE = ramp("220f42 3b1f68 5a2f9c 8246d0 ab72f4 d8b8ff");
  const ORANGE = ramp("54180c 8a3014 c4501c f07a24 ffa23c ffd078 ffeec0");
  const YELLOW = ramp("6e4408 a06a10 d69c16 f8c820 ffe44c fff9b0");
  const SKIN = ramp("8a5448 c28870 e6b090 ffd4b4 ffe8d4 fff8ee");

  const NIGHT = ramp("0a0e30 141c4c 1f2c6e 2c4294 4466bc 80a4e4");
  const PAPERL = ramp("b85010 e07820 f8a030 ffc452 ffe488 fff8c8 fffff0");
  const water = bake(() => {
    part(() => {
      ell(35, 56, 30.4, 9.4, (nx, ny, nz, lx, ly, x, y) => pick(NIGHT, 0.34 - ny * 0.14 + Math.sin(ly * 2.6 + vn(x * 0.06, y * 0.1) * 6) * 0.1, x, y));
      ell(35, 55, 26, 6.6, (nx, ny, nz, lx, ly, x, y) => pick(NIGHT, 0.52 - ny * 0.1 + Math.sin(ly * 3 + vn(x * 0.07, y * 0.1) * 6) * 0.09, x, y));
    });
  });
  // 障子紙の灯籠は明るさ3段を作り置き
  const lantern = [0, 1, 2].map((flick) => bake(() => {
    part(() => {
      box(12, 49, 46, 5.2, 1.4, mat(WOOD, hgrain, 0.06));
      line(14, 50, 55, 50, 0.3, WOOD[17]);
      for (const x of [20, 34, 48]) line(x, 51, x, 53, 0.35, WOOD[2]);
    });
    part(() => {
      box(19, 15, 32.4, 33.4, 0.5, (nx, ny, nz, lx, ly, x, y) => {
        const d = Math.hypot((lx - 33) / 15, (ly - 35) / 18) - flick * 0.07;
        let v = 1.02 - d * 0.58 - (lx > 44 ? 0.16 : 0);
        v += (vn(x * 0.35, y * 0.12) - 0.5) * 0.1 + (h2(x, y) - 0.5) * 0.08;
        return pick(PAPERL, v, x, y);
      });
      // 灯の芯
      ell(33, 40, 2.6, 4.2 + flick * 0.6, PAPERL[19]);
      ell(33, 40.6, 1.4, 2.6 + flick * 0.4, hex("#fffef8"));
      box(30.8, 44, 5.4, 4.2, 0.8, mat(WOOD, null, 0.02));
    });
    for (const x of [19, 44, 50.6]) {
      line(x, 15, x, 48, 0.75, mat(WOOD, null, -0.04));
    }
    line(19, 31, 51, 31, 0.42, PAPERL[1]);
    part(() => {
      box(16, 12, 39, 4.2, 1.4, mat(WOOD, hgrain, 0.1));
      box(21, 8, 29, 4.2, 1.4, gloss(BLACK, 0.06));
      box(17, 47, 37, 3, 0.8, mat(WOOD, hgrain, 0.02));
    });
  }));

  function scene(f) {
    const ph = f * TAU / N;
    const bob = 1.2 * Math.sin(ph * 2);
    stamp(water);
    // 水に映る灯
    for (let y = 55.6; y < 64.4; y += 1) {
      const w = 13 - (y - 56) + 2 * Math.sin(y * 1.7 + ph * 4);
      const dx = 2 * Math.sin(y * 1.1 - ph * 3);
      const half = ((y - 55.6) | 0) % 2 ? w / 2 : w;
      line(35 - half + dx, y, 35 + half + dx, y, 0.34, y < 60 ? ORANGE[14] : ORANGE[11]);
      line(35 - half * 0.45 + dx, y, 35 + half * 0.45 + dx, y, 0.22, y < 60 ? ORANGE[19] : ORANGE[15]);
    }
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 24) / 24;
      const x = [10, 58, 15, 53][i], y = [55, 57, 60, 52][i];
      const w = 1 + t * 4;
      for (let k = -w; k <= w; k += 0.4) {
        glint(x + k, y - (1 - (k * k) / (w * w)) * w * 0.22, NIGHT[t < 0.5 ? 21 : 15], 1);
        glint(x + k, y + (1 - (k * k) / (w * w)) * w * 0.22, NIGHT[t < 0.5 ? 17 : 13], 1);
      }
    }
    const flick = [0, 1, 0, 2, 1, 0, 1, 2][Math.floor(f / 3) % 8];
    const dp = Math.round(bob * Z);
    stamp(lantern[flick], 0, dp);
    for (const s of [-1, 1]) {
      if (flick > 0) {
        glint(35 + s * 22, 22 + bob, GOLD[15]);
        glint(35 + s * 23, 30 + bob, GOLD[13]);
      }
      if (flick > 1) {
        glint(35 + s * 22, 38 + bob, GOLD[15]);
        glint(35 + s * 24.4, 30 + bob, GOLD[13]);
      }
    }
  }

  return function(frame = 0) {
    reset(fb);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return toro_nagashi_hi;
},
function(){
const totem_pole_hi = (() => {
  // トーテムポール　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * t + 0.5) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map((h) => hex("#" + h)), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
  function pick(r, v, x, y) {
    const k = (v * (r.length - 1) + B4[((y & 3) << 2) | (x & 3)]) | 0;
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
  // 光源は左上
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  // 質感
  const weave = (lx, ly, x, y) => ((((x >> 1) ^ (y >> 1)) & 1) ? 0.035 : -0.035) + (h2(x, y) - 0.5) * 0.06;
  const hgrain = (lx, ly, x, y) => (vn(x * 0.07, y * 0.55) - 0.5) * 0.3 + (vn(x * 0.03 + 9, y * 0.2) - 0.5) * 0.14;
  const vgrain = (lx, ly, x, y) => (vn(x * 0.55, y * 0.07) - 0.5) * 0.3 + (vn(x * 0.2, y * 0.03 + 9) - 0.5) * 0.14;
  const speck = (lx, ly, x, y) => { const h = h2(x, y); return h > 0.93 ? 0.13 : h < 0.07 ? -0.13 : (vn(x * 0.16, y * 0.16) - 0.5) * 0.12; };
  const mottle = (lx, ly, x, y) => (vn(x * 0.33, y * 0.33) - 0.5) * 0.36 + (h2(x, y) - 0.5) * 0.1;
  const satin = (lx, ly, x, y) => (vn(x * 0.09, y * 0.09) - 0.5) * 0.07;
  function mat(r, tex, base = 0, k = 0.82) {
    return (nx, ny, nz, lx, ly, x, y) => pick(r, base + k * lt(nx, ny, nz) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  // 鏡面つきの金属・陶器
  function gloss(r, base = 0, tex) {
    return (nx, ny, nz, lx, ly, x, y) => {
      const v = lt(nx, ny, nz);
      return pick(r, base + v * 0.68 + Math.pow(v, 7) * 0.45 + (nx * 0.6 + ny * 0.7 > 0.68 ? 0.14 : 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  const sh = (s) => (typeof s === "function" ? s : typeof s === "number" ? () => s : mat(s));

  const buf = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = buf(), pool = [], post = [];
  let T = fb, depth = 0;
  function reset(b) {
    for (let y = b.y0; y <= b.y1; y++) b.d.fill(0, y * S + b.x0, y * S + b.x1 + 1);
    b.x0 = b.y0 = S; b.x1 = b.y1 = -1;
  }
  function grow(b, x, y) {
    if (x < b.x0) b.x0 = x;
    if (x > b.x1) b.x1 = x;
    if (y < b.y0) b.y0 = y;
    if (y > b.y1) b.y1 = y;
  }
  // 座標はすべて 70x70 の設計座標。画素ごとに fn が色を返す
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + 0.5) * Z - 1)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * Z - 1)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) { d[y * S + x] = c; grow(T, x, y); }
      }
    }
  }
  // すでに描いた画素だけを塗り替える
  function tint(x0, y0, x1, y1, fn) {
    const d = T.d;
    area(x0, y0, x1, y1, (lx, ly, x, y) => { const c = d[y * S + x]; return c ? fn(c, lx, ly, x, y) : 0; });
  }
  function ell(cx, cy, rx, ry, s) {
    s = sh(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : s(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, r, s, bev = 1.5) {
    s = sh(s);
    const mx = x0 - 0.5 + w / 2, my = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(mx - hw, my - hh, mx + hw, my + hh, (lx, ly, x, y) => {
      const dx = lx - mx, dy = ly - my, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const sd = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (sd > -bev) {
        const k = (1 + sd / bev) * 0.85;
        if (ax > 0 && ay > 0) { const l = Math.sqrt(ax * ax + ay * ay); nx = ax / l; ny = ay / l; }
        else if (qx > qy) nx = 1; else ny = 1;
        nx *= dx < 0 ? -k : k; ny *= dy < 0 ? -k : k;
      }
      return s(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), lx, ly, x, y);
    });
  }
  function cyl(x0, y0, w, h, s) {
    s = sh(s);
    const a = x0 - 0.5, b = y0 - 0.5;
    area(a, b, a + w, b + h, (lx, ly, x, y) => {
      const nx = ((lx - a) / w) * 2 - 1;
      if (nx < -1 || nx > 1 || ly < b || ly > b + h) return 0;
      return s(nx, 0, Math.sqrt(1 - nx * nx), lx, ly, x, y);
    });
  }
  function poly(p, s) {
    s = sh(s);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < ((xj - xi) * (ly - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const nx = ((lx - mx) / hw) * 0.45, ny = ((ly - my) / hh) * 0.45;
      return s(nx, ny, Math.sqrt(1 - nx * nx - ny * ny), lx, ly, x, y);
    });
  }
  // 太さが変わる丸い線。s には線上の位置 t と左右 side も渡る
  function line(x0, y0, x1, y1, r0, s, r1 = r0) {
    s = sh(s);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const m = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? m : -m;
      return s((-dy / len) * side, (dx / len) * side, Math.sqrt(1 - m * m), lx, ly, x, y, t, side);
    });
  }
  function path(p, r, s, r1 = r) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r + ((r1 - r) * i) / n, s, r + ((r1 - r) * (i + 1)) / n);
  }
  // より合わせた紐
  function cord(x0, y0, x1, y1, r, col, pitch = 1.6) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    line(x0, y0, x1, y1, r, (nx, ny, nz, lx, ly, x, y, t, side) =>
      pick(col, lt(nx, ny, nz) * 0.75 + 0.18 * Math.sin((t * len / pitch) * TAU + side * 2.4) + 0.04, x, y));
  }
  // 向きのある板。fn(u,v,...) は板の中の座標
  function slab(x0, y0, x1, y1, hw, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, R = hw + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = (lx - x0) * ux + (ly - y0) * uy, v = (ly - y0) * ux - (lx - x0) * uy;
      const qx = Math.abs(u - len / 2) - len / 2 + r, qy = Math.abs(v) - hw + r;
      const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      return sd > 0 ? 0 : fn(u, v, sd, lx, ly, x, y, len);
    });
  }
  const ink = (c) => pack((14 + (c & 255) * 0.25) | 0, (7 + ((c >> 8) & 255) * 0.2) | 0, (24 + ((c >> 16) & 255) * 0.27) | 0);
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function stamp(b, dx = 0, dy = 0) {
    if (b.x1 < 0) return;
    const d = T.d, s = b.d;
    const xa = Math.max(1, b.x0 - 1 + dx), xb = Math.min(S - 2, b.x1 + 1 + dx);
    const ya = Math.max(1, b.y0 - 1 + dy), yb = Math.min(S - 2, b.y1 + 1 + dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = (y - dy) * S + x - dx, i = y * S + x, c = s[j];
        if (c) { d[i] = c; grow(T, x, y); }
        else if (d[i]) {
          const n = s[j - S] || s[j - 1] || s[j + 1] || s[j + S];
          if (n) d[i] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const parent = T, b = pool[depth] || (pool[depth] = buf());
    reset(b); depth++; T = b; fn(); T = parent; depth--; stamp(b);
  }
  function bake(fn) {
    const parent = T, b = buf();
    T = b; fn(); T = parent;
    return b;
  }
  // 輪郭の後に載せる光
  const px = (v) => Math.round((v + 0.5) * Z - 0.5);
  function glint(x, y, c, w = 2) {
    const a = px(x), b = px(y);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(a + i, b + j, c);
  }
  const WHITEC = hex("#ffffff");
  function sparkle(x, y, r, c) {
    const a = px(x), b = px(y), n = Math.round(r * 2.3);
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) <= n * 0.45 ? WHITEC : c;
      post.push(a + k, b, col, a, b + k, col);
    }
    for (const i of [-1, 1]) for (const j of [-1, 1]) post.push(a + i, b + j, c);
  }
  function flush() {
    const d = fb.d;
    data.fill(0);
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { data[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = hex("#251728");
  const RED = ramp("3c0614 6e0f1e a3162a d02432 ec4a40 ff8a6e ffc4ae");
  const GOLD = ramp("4a2a08 8a5412 c2821c eeb02c ffd84a fff3a6 fffbe0");
  const WOOD = ramp("2a120e 4a2418 733828 a1552c c8793e eaa862 ffd49a");
  const TAN = ramp("5a3420 8c5a34 bd8450 dfae70 f4d097 fff0c4");
  const WHITE = ramp("6a6c94 8f93b8 bcc2de dde3f6 f3f6ff ffffff");
  const BLACK = ramp("0c0912 17131f 2a2636 403b53 5d5878 8c87aa");
  const SILVER = ramp("262c42 454d68 6f7999 9fa9c4 cfd8ea ffffff");
  const BLUE = ramp("101640 1c2766 27449a 356ccc 4d9eee a4daff e0f6ff");
  const AQUA = ramp("0e3448 1d5f7c 2b8ea8 48bccb 86e2e2 d6fffa");
  const GREEN = ramp("08241c 123c2a 1d6038 2f8a44 5ab84c a8e070");
  const LEAF = ramp("1c3812 33561c 4f8024 77aa2e a6d044 d8f27c f4ffbc");
  const PINK = ramp("641a48 9c2e66 cf4a86 f072a6 ffa4c6 ffd8e8");
  const PURPLE = ramp("220f42 3b1f68 5a2f9c 8246d0 ab72f4 d8b8ff");
  const ORANGE = ramp("54180c 8a3014 c4501c f07a24 ffa23c ffd078 ffeec0");
  const YELLOW = ramp("6e4408 a06a10 d69c16 f8c820 ffe44c fff9b0");
  const SKIN = ramp("8a5448 c28870 e6b090 ffd4b4 ffe8d4 fff8ee");

  // 彫り跡のある木と塗装
  const chip = (lx, ly, x, y) => (vn(x * 0.45, y * 0.16) - 0.5) * 0.2 + (h2(x, y) - 0.5) * 0.07;
  const paint = (r, off = 0) => mat(r, chip, off);
  const EYES = [[29, 16, 24], [41, 16, 24], [29, 36, 14], [41, 36, 14], [28, 50, 4], [42, 50, 4]];
  const pole = bake(() => {
    // 翼
    for (const s of [-1, 1]) {
      part(() => {
        const P = (x, y) => [35 + s * x, y];
        poly([P(9, 11), P(30, 8), P(29, 15), P(26, 15), P(27, 20), P(23, 20), P(23, 25), P(18, 24), P(9, 24)], paint(RED, s < 0 ? 0.06 : -0.06));
        poly([P(9, 13), P(28, 10), P(28, 13), P(9, 18)], paint(BLUE, 0.02));
        poly([P(9, 19), P(24, 16), P(24, 18), P(9, 23)], paint(WHITE, 0.14));
        line(35 + s * 11, 12, 35 + s * 29, 9, 0.45, GOLD[15]);
        for (let k = 0; k < 4; k++) line(35 + s * (14 + k * 4), 12.6 - k * 0.55, 35 + s * (12.6 + k * 3.4), 17 - k * 0.6, 0.25, BLUE[4]);
        line(35 + s * 26, 15.4, 35 + s * 16, 18, 0.25, RED[4]);
        line(35 + s * 23, 20.4, 35 + s * 14, 22, 0.25, RED[4]);
      });
    }
    part(() => cyl(23, 6, 25, 58, mat(WOOD, vgrain)));
    // 鷲
    part(() => {
      box(24, 5, 23, 7.2, 3, paint(BLUE));
      for (const x of [28, 35, 42]) { line(x, 6, x, 9, 0.75, gloss(WHITE)); }
      line(25, 11, 45, 11, 0.3, GOLD[13]);
    });
    part(() => {
      box(25, 12, 21, 9.2, 2, paint(RED));
      line(26, 13, 33, 14, 0.5, BLACK[6]);
      line(44, 13, 37, 14, 0.5, BLACK[6]);
    });
    part(() => {
      poly([[31, 19], [40, 19], [39, 24], [35, 29], [32, 24]], (nx, ny, nz, lx, ly, x, y) =>
        pick(GOLD, (lx < 34 ? 0.82 : lx < 37 ? 0.64 : 0.34) + chip(lx, ly, x, y) * 0.5, x, y));
      line(32, 23, 39, 23, 0.35, GOLD[2]);
      ell(33.6, 20.8, 0.45, 0.35, GOLD[3]);
      ell(37.2, 20.8, 0.45, 0.35, GOLD[3]);
    });
    // 熊
    part(() => {
      for (const x of [24, 46]) { ell(x, 31, 3.6, 3.6, paint(BLACK, 0.06)); ell(x, 31.4, 1.6, 1.6, RED[10]); }
      box(23, 30, 25, 16.2, 4, paint(BLACK, 0.04));
      line(26.6, 31.8, 33, 33, 0.75, paint(RED, 0.1));
      line(43.4, 31.8, 37, 33, 0.75, paint(RED, 0.04));
      ell(35, 41, 7.2, 4.7, paint(TAN, 0.08));
      ell(35, 39, 2.7, 1.8, gloss(BLACK, 0.04));
      line(35, 40.4, 35, 42.8, 0.28, K);
      line(31, 43, 39, 43, 0.4, K);
      for (const x of [32.2, 37.8]) poly([[x - 1, 43], [x + 1, 43], [x, 45.4]], WHITE[20]);
      line(25, 44.6, 29, 44.6, 0.3, AQUA[11]);
      line(41, 44.6, 45, 44.6, 0.3, AQUA[11]);
    });
    // 蛙
    part(() => {
      box(22, 48, 27.2, 15.2, 5, paint(GREEN, 0.04));
      ell(28, 50, 4.9, 4.3, paint(GREEN, 0.08));
      ell(42, 50, 4.9, 4.3, paint(GREEN, 0.04));
      line(25, 57, 45, 57, 0.7, paint(RED));
      line(27, 59, 43, 59, 0.7, paint(RED, 0.12));
      for (const x of [27, 32, 38, 43]) ell(x, 61, 0.8, 0.7, gloss(GOLD));
      ell(33, 54, 0.6, 0.5, GREEN[1]);
      ell(37, 54, 0.6, 0.5, GREEN[1]);
    });
    for (const e of EYES) part(() => ell(e[0], e[1], 3.1, 2.7, mat(WHITE, null, 0.2)));
    part(() => box(18, 62, 35, 3.2, 1, mat(BLACK, speck, 0.06)));
    for (const s of [-1, 1]) {
      part(() => poly([[35 + s * 12, 54], [35 + s * 18.4, 58], [35 + s * 18.4, 61.4], [35 + s * 12, 61.4]], paint(GREEN, s < 0 ? 0.08 : -0.12)));
    }
  });

  function scene(f) {
    stamp(pole);
    for (const e of EYES) {
      const x = e[0], y = e[1], lit = f >= e[2] && f < 44;
      box(x - 1.3, y - 1.2, 3.6, 3.4, 1.4, lit ? gloss(YELLOW, 0.14) : gloss(BLACK, -0.04));
      ell(x, y + 0.1, lit ? 0.75 : 0.9, lit ? 0.75 : 0.9, lit ? WHITEC : BLACK[2]);
      if (!lit) glint(x - 0.8, y - 0.7, BLACK[18]);
      else sparkle(x, y, f - e[2] < 4 ? 3.6 : 2.2, YELLOW[16]);
    }
    if (f < 4) sparkle(57, 40, 2.4, GOLD[15]);
  }

  return function(frame = 0) {
    reset(fb);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return totem_pole_hi;
},
function(){
const kokedama_moss_ball_hi = (() => {
  // 苔玉　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * t + 0.5) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map((h) => hex("#" + h)), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
  function pick(r, v, x, y) {
    const k = (v * (r.length - 1) + B4[((y & 3) << 2) | (x & 3)]) | 0;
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
  // 光源は左上
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  // 質感
  const weave = (lx, ly, x, y) => ((((x >> 1) ^ (y >> 1)) & 1) ? 0.035 : -0.035) + (h2(x, y) - 0.5) * 0.06;
  const hgrain = (lx, ly, x, y) => (vn(x * 0.07, y * 0.55) - 0.5) * 0.3 + (vn(x * 0.03 + 9, y * 0.2) - 0.5) * 0.14;
  const vgrain = (lx, ly, x, y) => (vn(x * 0.55, y * 0.07) - 0.5) * 0.3 + (vn(x * 0.2, y * 0.03 + 9) - 0.5) * 0.14;
  const speck = (lx, ly, x, y) => { const h = h2(x, y); return h > 0.93 ? 0.13 : h < 0.07 ? -0.13 : (vn(x * 0.16, y * 0.16) - 0.5) * 0.12; };
  const mottle = (lx, ly, x, y) => (vn(x * 0.33, y * 0.33) - 0.5) * 0.36 + (h2(x, y) - 0.5) * 0.1;
  const satin = (lx, ly, x, y) => (vn(x * 0.09, y * 0.09) - 0.5) * 0.07;
  function mat(r, tex, base = 0, k = 0.82) {
    return (nx, ny, nz, lx, ly, x, y) => pick(r, base + k * lt(nx, ny, nz) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  // 鏡面つきの金属・陶器
  function gloss(r, base = 0, tex) {
    return (nx, ny, nz, lx, ly, x, y) => {
      const v = lt(nx, ny, nz);
      return pick(r, base + v * 0.68 + Math.pow(v, 7) * 0.45 + (nx * 0.6 + ny * 0.7 > 0.68 ? 0.14 : 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  const sh = (s) => (typeof s === "function" ? s : typeof s === "number" ? () => s : mat(s));

  const buf = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = buf(), pool = [], post = [];
  let T = fb, depth = 0;
  function reset(b) {
    for (let y = b.y0; y <= b.y1; y++) b.d.fill(0, y * S + b.x0, y * S + b.x1 + 1);
    b.x0 = b.y0 = S; b.x1 = b.y1 = -1;
  }
  function grow(b, x, y) {
    if (x < b.x0) b.x0 = x;
    if (x > b.x1) b.x1 = x;
    if (y < b.y0) b.y0 = y;
    if (y > b.y1) b.y1 = y;
  }
  // 座標はすべて 70x70 の設計座標。画素ごとに fn が色を返す
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + 0.5) * Z - 1)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * Z - 1)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) { d[y * S + x] = c; grow(T, x, y); }
      }
    }
  }
  // すでに描いた画素だけを塗り替える
  function tint(x0, y0, x1, y1, fn) {
    const d = T.d;
    area(x0, y0, x1, y1, (lx, ly, x, y) => { const c = d[y * S + x]; return c ? fn(c, lx, ly, x, y) : 0; });
  }
  function ell(cx, cy, rx, ry, s) {
    s = sh(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : s(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, r, s, bev = 1.5) {
    s = sh(s);
    const mx = x0 - 0.5 + w / 2, my = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(mx - hw, my - hh, mx + hw, my + hh, (lx, ly, x, y) => {
      const dx = lx - mx, dy = ly - my, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const sd = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (sd > -bev) {
        const k = (1 + sd / bev) * 0.85;
        if (ax > 0 && ay > 0) { const l = Math.sqrt(ax * ax + ay * ay); nx = ax / l; ny = ay / l; }
        else if (qx > qy) nx = 1; else ny = 1;
        nx *= dx < 0 ? -k : k; ny *= dy < 0 ? -k : k;
      }
      return s(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), lx, ly, x, y);
    });
  }
  function cyl(x0, y0, w, h, s) {
    s = sh(s);
    const a = x0 - 0.5, b = y0 - 0.5;
    area(a, b, a + w, b + h, (lx, ly, x, y) => {
      const nx = ((lx - a) / w) * 2 - 1;
      if (nx < -1 || nx > 1 || ly < b || ly > b + h) return 0;
      return s(nx, 0, Math.sqrt(1 - nx * nx), lx, ly, x, y);
    });
  }
  function poly(p, s) {
    s = sh(s);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < ((xj - xi) * (ly - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const nx = ((lx - mx) / hw) * 0.45, ny = ((ly - my) / hh) * 0.45;
      return s(nx, ny, Math.sqrt(1 - nx * nx - ny * ny), lx, ly, x, y);
    });
  }
  // 太さが変わる丸い線。s には線上の位置 t と左右 side も渡る
  function line(x0, y0, x1, y1, r0, s, r1 = r0) {
    s = sh(s);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const m = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? m : -m;
      return s((-dy / len) * side, (dx / len) * side, Math.sqrt(1 - m * m), lx, ly, x, y, t, side);
    });
  }
  function path(p, r, s, r1 = r) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r + ((r1 - r) * i) / n, s, r + ((r1 - r) * (i + 1)) / n);
  }
  // より合わせた紐
  function cord(x0, y0, x1, y1, r, col, pitch = 1.6) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    line(x0, y0, x1, y1, r, (nx, ny, nz, lx, ly, x, y, t, side) =>
      pick(col, lt(nx, ny, nz) * 0.75 + 0.18 * Math.sin((t * len / pitch) * TAU + side * 2.4) + 0.04, x, y));
  }
  // 向きのある板。fn(u,v,...) は板の中の座標
  function slab(x0, y0, x1, y1, hw, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, R = hw + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = (lx - x0) * ux + (ly - y0) * uy, v = (ly - y0) * ux - (lx - x0) * uy;
      const qx = Math.abs(u - len / 2) - len / 2 + r, qy = Math.abs(v) - hw + r;
      const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      return sd > 0 ? 0 : fn(u, v, sd, lx, ly, x, y, len);
    });
  }
  const ink = (c) => pack((14 + (c & 255) * 0.25) | 0, (7 + ((c >> 8) & 255) * 0.2) | 0, (24 + ((c >> 16) & 255) * 0.27) | 0);
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function stamp(b, dx = 0, dy = 0) {
    if (b.x1 < 0) return;
    const d = T.d, s = b.d;
    const xa = Math.max(1, b.x0 - 1 + dx), xb = Math.min(S - 2, b.x1 + 1 + dx);
    const ya = Math.max(1, b.y0 - 1 + dy), yb = Math.min(S - 2, b.y1 + 1 + dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = (y - dy) * S + x - dx, i = y * S + x, c = s[j];
        if (c) { d[i] = c; grow(T, x, y); }
        else if (d[i]) {
          const n = s[j - S] || s[j - 1] || s[j + 1] || s[j + S];
          if (n) d[i] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const parent = T, b = pool[depth] || (pool[depth] = buf());
    reset(b); depth++; T = b; fn(); T = parent; depth--; stamp(b);
  }
  function bake(fn) {
    const parent = T, b = buf();
    T = b; fn(); T = parent;
    return b;
  }
  // 輪郭の後に載せる光
  const px = (v) => Math.round((v + 0.5) * Z - 0.5);
  function glint(x, y, c, w = 2) {
    const a = px(x), b = px(y);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(a + i, b + j, c);
  }
  const WHITEC = hex("#ffffff");
  function sparkle(x, y, r, c) {
    const a = px(x), b = px(y), n = Math.round(r * 2.3);
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) <= n * 0.45 ? WHITEC : c;
      post.push(a + k, b, col, a, b + k, col);
    }
    for (const i of [-1, 1]) for (const j of [-1, 1]) post.push(a + i, b + j, c);
  }
  function flush() {
    const d = fb.d;
    data.fill(0);
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { data[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = hex("#251728");
  const RED = ramp("3c0614 6e0f1e a3162a d02432 ec4a40 ff8a6e ffc4ae");
  const GOLD = ramp("4a2a08 8a5412 c2821c eeb02c ffd84a fff3a6 fffbe0");
  const WOOD = ramp("2a120e 4a2418 733828 a1552c c8793e eaa862 ffd49a");
  const TAN = ramp("5a3420 8c5a34 bd8450 dfae70 f4d097 fff0c4");
  const WHITE = ramp("6a6c94 8f93b8 bcc2de dde3f6 f3f6ff ffffff");
  const BLACK = ramp("0c0912 17131f 2a2636 403b53 5d5878 8c87aa");
  const SILVER = ramp("262c42 454d68 6f7999 9fa9c4 cfd8ea ffffff");
  const BLUE = ramp("101640 1c2766 27449a 356ccc 4d9eee a4daff e0f6ff");
  const AQUA = ramp("0e3448 1d5f7c 2b8ea8 48bccb 86e2e2 d6fffa");
  const GREEN = ramp("08241c 123c2a 1d6038 2f8a44 5ab84c a8e070");
  const LEAF = ramp("1c3812 33561c 4f8024 77aa2e a6d044 d8f27c f4ffbc");
  const PINK = ramp("641a48 9c2e66 cf4a86 f072a6 ffa4c6 ffd8e8");
  const PURPLE = ramp("220f42 3b1f68 5a2f9c 8246d0 ab72f4 d8b8ff");
  const ORANGE = ramp("54180c 8a3014 c4501c f07a24 ffa23c ffd078 ffeec0");
  const YELLOW = ramp("6e4408 a06a10 d69c16 f8c820 ffe44c fff9b0");
  const SKIN = ramp("8a5448 c28870 e6b090 ffd4b4 ffe8d4 fff8ee");

  const MOSS = ramp("0e2410 1e3c18 336020 4e8a2a 78b438 b0da58 e0f490");
  const base = bake(() => {
    part(() => {
      ell(35, 58, 28.4, 6.4, gloss(WHITE, -0.06));
      ell(35, 57, 21.4, 4.6, (nx, ny, nz, lx, ly, x, y) => pick(WHITE, 0.5 + ny * 0.2 + nx * 0.08, x, y));
      line(17, 62, 52, 62, 0.45, BLUE[14]);
    });
    part(() => {
      ell(35, 45, 17.6, 14.8, (nx, ny, nz, lx, ly, x, y) => pick(MOSS, 0.04 + lt(nx, ny, nz) * 0.68 + mottle(lx, ly, x, y) * 0.6, x, y));
      // 苔の房
      for (let i = 0; i < 260; i++) {
        const q = h2(i, 71) * TAU, r = Math.sqrt(h2(i, 91));
        const x = 35 + Math.cos(q) * r * 17, y = 45 + Math.sin(q) * r * 14.2;
        const nx = (x - 35) / 18.4, ny = (y - 45) / 15.6;
        const v = lt(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) * 0.8 + (h2(i, 13) - 0.5) * 0.3;
        const rr = 0.8 + h2(i, 17) * 0.9;
        ell(x, y, rr, rr * 0.86, (ax, ay, az, lx, ly, px0, py0) => pick(MOSS, v + (-ax - ay) * 0.16, px0, py0));
      }
    });
  });
  const trunk = bake(() => {
    part(() => {
      line(35, 33, 34, 24, 1.5, mat(WOOD, vgrain, -0.04), 1.2);
      line(34, 24, 37, 14, 1.2, mat(WOOD, vgrain), 0.8);
      line(34, 25, 24, 19, 0.9, mat(WOOD, hgrain, -0.04), 0.5);
      line(35, 22, 47, 19, 0.9, mat(WOOD, hgrain, -0.08), 0.5);
    });
  });
  const maple = (cx, cy, r, rot, col) => part(() => {
    const p = [];
    for (let i = 0; i < 14; i++) {
      const a = -Math.PI / 2 + i * TAU / 14 + rot;
      const rr = i % 2 ? r * 0.45 : i === 6 || i === 8 ? r * 0.6 : r;
      p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    poly(p, (nx, ny, nz, lx, ly, x, y) => pick(col, 0.54 - ((lx - cx) + (ly - cy)) / (r * 3.4) + (vn(x * 0.3, y * 0.3) - 0.5) * 0.26, x, y));
    for (let i = 0; i < 14; i += 2) {
      if (i === 6 || i === 8) continue;
      line(cx, cy, cx + (p[i][0] - cx) * 0.76, cy + (p[i][1] - cy) * 0.76, 0.3, col[17]);
    }
    line(cx, cy, cx - Math.sin(rot) * -r * 0.55, cy + Math.cos(rot) * r * 0.55, 0.35, col[5]);
  });
  const drops = [[26, 39], [44, 43], [31, 52], [41, 36]];

  function scene(f) {
    const ph = f * TAU / N;
    const sw = (k) => 1.6 * Math.sin(ph * 2 + k);
    stamp(base);
    stamp(trunk);
    maple(23 + sw(0), 18, 9.8, -0.5 + 0.12 * Math.sin(ph * 2), RED);
    maple(48 + sw(2), 19, 9.3, 0.5 + 0.12 * Math.sin(ph * 2 + 2), ORANGE);
    maple(36 + sw(4), 15, 10.3, 0.12 * Math.sin(ph * 2 + 4), RED);
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % N, d = drops[i];
      part(() => ell(d[0], d[1], 1.15, 1.15, gloss(AQUA, 0.08)));
      glint(d[0] - 0.4, d[1] - 0.5, WHITEC);
      if (t < 10) sparkle(d[0], d[1] - 0.6, t < 3 || t > 6 ? 1.2 : 2.8, AQUA[17]);
    }
    const fall = f / N;
    const x = 55 + 4 * Math.sin(fall * TAU * 2), y = 25 + fall * 28;
    maple(x, y, 3.8, Math.sin(fall * TAU * 2) * 0.9, RED);
  }

  return function(frame = 0) {
    reset(fb);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kokedama_moss_ball_hi;
},
function(){
const rotating_bookcase_hi = (() => {
  // 回転本棚　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * t + 0.5) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map((h) => hex("#" + h)), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
  function pick(r, v, x, y) {
    const k = (v * (r.length - 1) + B4[((y & 3) << 2) | (x & 3)]) | 0;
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
  // 光源は左上
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  // 質感
  const weave = (lx, ly, x, y) => ((((x >> 1) ^ (y >> 1)) & 1) ? 0.035 : -0.035) + (h2(x, y) - 0.5) * 0.06;
  const hgrain = (lx, ly, x, y) => (vn(x * 0.07, y * 0.55) - 0.5) * 0.3 + (vn(x * 0.03 + 9, y * 0.2) - 0.5) * 0.14;
  const vgrain = (lx, ly, x, y) => (vn(x * 0.55, y * 0.07) - 0.5) * 0.3 + (vn(x * 0.2, y * 0.03 + 9) - 0.5) * 0.14;
  const speck = (lx, ly, x, y) => { const h = h2(x, y); return h > 0.93 ? 0.13 : h < 0.07 ? -0.13 : (vn(x * 0.16, y * 0.16) - 0.5) * 0.12; };
  const mottle = (lx, ly, x, y) => (vn(x * 0.33, y * 0.33) - 0.5) * 0.36 + (h2(x, y) - 0.5) * 0.1;
  const satin = (lx, ly, x, y) => (vn(x * 0.09, y * 0.09) - 0.5) * 0.07;
  function mat(r, tex, base = 0, k = 0.82) {
    return (nx, ny, nz, lx, ly, x, y) => pick(r, base + k * lt(nx, ny, nz) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  // 鏡面つきの金属・陶器
  function gloss(r, base = 0, tex) {
    return (nx, ny, nz, lx, ly, x, y) => {
      const v = lt(nx, ny, nz);
      return pick(r, base + v * 0.68 + Math.pow(v, 7) * 0.45 + (nx * 0.6 + ny * 0.7 > 0.68 ? 0.14 : 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  const sh = (s) => (typeof s === "function" ? s : typeof s === "number" ? () => s : mat(s));

  const buf = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = buf(), pool = [], post = [];
  let T = fb, depth = 0;
  function reset(b) {
    for (let y = b.y0; y <= b.y1; y++) b.d.fill(0, y * S + b.x0, y * S + b.x1 + 1);
    b.x0 = b.y0 = S; b.x1 = b.y1 = -1;
  }
  function grow(b, x, y) {
    if (x < b.x0) b.x0 = x;
    if (x > b.x1) b.x1 = x;
    if (y < b.y0) b.y0 = y;
    if (y > b.y1) b.y1 = y;
  }
  // 座標はすべて 70x70 の設計座標。画素ごとに fn が色を返す
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + 0.5) * Z - 1)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * Z - 1)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) { d[y * S + x] = c; grow(T, x, y); }
      }
    }
  }
  // すでに描いた画素だけを塗り替える
  function tint(x0, y0, x1, y1, fn) {
    const d = T.d;
    area(x0, y0, x1, y1, (lx, ly, x, y) => { const c = d[y * S + x]; return c ? fn(c, lx, ly, x, y) : 0; });
  }
  function ell(cx, cy, rx, ry, s) {
    s = sh(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : s(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, r, s, bev = 1.5) {
    s = sh(s);
    const mx = x0 - 0.5 + w / 2, my = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(mx - hw, my - hh, mx + hw, my + hh, (lx, ly, x, y) => {
      const dx = lx - mx, dy = ly - my, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const sd = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (sd > -bev) {
        const k = (1 + sd / bev) * 0.85;
        if (ax > 0 && ay > 0) { const l = Math.sqrt(ax * ax + ay * ay); nx = ax / l; ny = ay / l; }
        else if (qx > qy) nx = 1; else ny = 1;
        nx *= dx < 0 ? -k : k; ny *= dy < 0 ? -k : k;
      }
      return s(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), lx, ly, x, y);
    });
  }
  function cyl(x0, y0, w, h, s) {
    s = sh(s);
    const a = x0 - 0.5, b = y0 - 0.5;
    area(a, b, a + w, b + h, (lx, ly, x, y) => {
      const nx = ((lx - a) / w) * 2 - 1;
      if (nx < -1 || nx > 1 || ly < b || ly > b + h) return 0;
      return s(nx, 0, Math.sqrt(1 - nx * nx), lx, ly, x, y);
    });
  }
  function poly(p, s) {
    s = sh(s);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < ((xj - xi) * (ly - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const nx = ((lx - mx) / hw) * 0.45, ny = ((ly - my) / hh) * 0.45;
      return s(nx, ny, Math.sqrt(1 - nx * nx - ny * ny), lx, ly, x, y);
    });
  }
  // 太さが変わる丸い線。s には線上の位置 t と左右 side も渡る
  function line(x0, y0, x1, y1, r0, s, r1 = r0) {
    s = sh(s);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const m = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? m : -m;
      return s((-dy / len) * side, (dx / len) * side, Math.sqrt(1 - m * m), lx, ly, x, y, t, side);
    });
  }
  function path(p, r, s, r1 = r) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r + ((r1 - r) * i) / n, s, r + ((r1 - r) * (i + 1)) / n);
  }
  // より合わせた紐
  function cord(x0, y0, x1, y1, r, col, pitch = 1.6) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    line(x0, y0, x1, y1, r, (nx, ny, nz, lx, ly, x, y, t, side) =>
      pick(col, lt(nx, ny, nz) * 0.75 + 0.18 * Math.sin((t * len / pitch) * TAU + side * 2.4) + 0.04, x, y));
  }
  // 向きのある板。fn(u,v,...) は板の中の座標
  function slab(x0, y0, x1, y1, hw, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, R = hw + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = (lx - x0) * ux + (ly - y0) * uy, v = (ly - y0) * ux - (lx - x0) * uy;
      const qx = Math.abs(u - len / 2) - len / 2 + r, qy = Math.abs(v) - hw + r;
      const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      return sd > 0 ? 0 : fn(u, v, sd, lx, ly, x, y, len);
    });
  }
  const ink = (c) => pack((14 + (c & 255) * 0.25) | 0, (7 + ((c >> 8) & 255) * 0.2) | 0, (24 + ((c >> 16) & 255) * 0.27) | 0);
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function stamp(b, dx = 0, dy = 0) {
    if (b.x1 < 0) return;
    const d = T.d, s = b.d;
    const xa = Math.max(1, b.x0 - 1 + dx), xb = Math.min(S - 2, b.x1 + 1 + dx);
    const ya = Math.max(1, b.y0 - 1 + dy), yb = Math.min(S - 2, b.y1 + 1 + dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = (y - dy) * S + x - dx, i = y * S + x, c = s[j];
        if (c) { d[i] = c; grow(T, x, y); }
        else if (d[i]) {
          const n = s[j - S] || s[j - 1] || s[j + 1] || s[j + S];
          if (n) d[i] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const parent = T, b = pool[depth] || (pool[depth] = buf());
    reset(b); depth++; T = b; fn(); T = parent; depth--; stamp(b);
  }
  function bake(fn) {
    const parent = T, b = buf();
    T = b; fn(); T = parent;
    return b;
  }
  // 輪郭の後に載せる光
  const px = (v) => Math.round((v + 0.5) * Z - 0.5);
  function glint(x, y, c, w = 2) {
    const a = px(x), b = px(y);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(a + i, b + j, c);
  }
  const WHITEC = hex("#ffffff");
  function sparkle(x, y, r, c) {
    const a = px(x), b = px(y), n = Math.round(r * 2.3);
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) <= n * 0.45 ? WHITEC : c;
      post.push(a + k, b, col, a, b + k, col);
    }
    for (const i of [-1, 1]) for (const j of [-1, 1]) post.push(a + i, b + j, c);
  }
  function flush() {
    const d = fb.d;
    data.fill(0);
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { data[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = hex("#251728");
  const RED = ramp("3c0614 6e0f1e a3162a d02432 ec4a40 ff8a6e ffc4ae");
  const GOLD = ramp("4a2a08 8a5412 c2821c eeb02c ffd84a fff3a6 fffbe0");
  const WOOD = ramp("2a120e 4a2418 733828 a1552c c8793e eaa862 ffd49a");
  const TAN = ramp("5a3420 8c5a34 bd8450 dfae70 f4d097 fff0c4");
  const WHITE = ramp("6a6c94 8f93b8 bcc2de dde3f6 f3f6ff ffffff");
  const BLACK = ramp("0c0912 17131f 2a2636 403b53 5d5878 8c87aa");
  const SILVER = ramp("262c42 454d68 6f7999 9fa9c4 cfd8ea ffffff");
  const BLUE = ramp("101640 1c2766 27449a 356ccc 4d9eee a4daff e0f6ff");
  const AQUA = ramp("0e3448 1d5f7c 2b8ea8 48bccb 86e2e2 d6fffa");
  const GREEN = ramp("08241c 123c2a 1d6038 2f8a44 5ab84c a8e070");
  const LEAF = ramp("1c3812 33561c 4f8024 77aa2e a6d044 d8f27c f4ffbc");
  const PINK = ramp("641a48 9c2e66 cf4a86 f072a6 ffa4c6 ffd8e8");
  const PURPLE = ramp("220f42 3b1f68 5a2f9c 8246d0 ab72f4 d8b8ff");
  const ORANGE = ramp("54180c 8a3014 c4501c f07a24 ffa23c ffd078 ffeec0");
  const YELLOW = ramp("6e4408 a06a10 d69c16 f8c820 ffe44c fff9b0");
  const SKIN = ramp("8a5448 c28870 e6b090 ffd4b4 ffe8d4 fff8ee");

  const cols = [RED, BLUE, GREEN, YELLOW, PURPLE, ORANGE, AQUA, PINK, WHITE, LEAF];
  const back = bake(() => {
    part(() => box(11, 14, 49, 48, 2, mat(WOOD, vgrain, -0.3)));
  });
  const topper = bake(() => {
    part(() => {
      box(29, 9, 12, 7.2, 2, gloss(BLUE, 0.02));
      line(31, 10.6, 31, 13, 0.5, BLUE[19]);
    });
    part(() => {
      for (const q of [[30, 5, 3], [36, 5, 2], [41, 6, 1]]) {
        const x0 = q[0] === 30 ? 34 : q[0] === 36 ? 35 : 36;
        line(x0, 9, q[0], q[1], 1.8, mat(LEAF, mottle, q[2] * 0.04 - 0.06), 0.4);
        line(x0, 8.6, q[0], q[1], 0.24, LEAF[18]);
      }
    });
  });

  function scene(f) {
    const rot = f * TAU / N;
    stamp(back);
    const shelf = (y0, y1, off) => {
      const n = 18;
      for (let i = 0; i < n; i++) {
        const a = i * TAU / n + rot;
        if (Math.cos(a) <= 0.05) continue;
        const x = 35 + Math.sin(a) * 23;
        const w = Math.max(1, 7.6 * Math.cos(a));
        const col = cols[(i * 7 + off) % 10];
        const top = y0 + [0, 3, 1, 4, 2][(i + off) % 5];
        const x0 = x - w / 2;
        const shade = -Math.sin(a) * 0.2;
        part(() => {
          box(x0, top, w, y1 - top, 0.7, (nx, ny, nz, lx, ly, px0, py0) => {
            const u = (lx - x0 + 0.5) / w * 2 - 1;
            let v = 0.52 + shade - u * 0.16 - u * u * 0.16 + weave(lx, ly, px0, py0) * 0.7;
            if (ly < top + 0.4) v += 0.24;
            if (w > 3) {
              if ((ly > top + 2.4 && ly < top + 3.3) || (ly > y1 - 5 && ly < y1 - 4.2)) return pick(GOLD, 0.66 + shade - u * 0.14, px0, py0);
              if (ly > top + 5 && ly < y1 - 6.4 && Math.abs(u) < 0.34 && (py0 % 4) < 2) return pick(GOLD, 0.8 + shade, px0, py0);
              if (ly > y1 - 3 && ly < y1 - 2.2) v -= 0.3;
            }
            return pick(col, v, px0, py0);
          }, 0.8);
        });
      }
    };
    shelf(19, 36, 0);
    shelf(42, 58, 4);
    // 四隅の柱
    for (let i = 0; i < 4; i++) {
      const a = i * TAU / 4 + rot + TAU / 36;
      if (Math.cos(a) <= 0.1) continue;
      const x = 35 + Math.sin(a) * 24;
      part(() => cyl(x - 1, 16, 3, 44, mat(TAN, vgrain, 0.06)));
    }
    const disc = (y, h) => part(() => {
      ell(35, y + h, 28.4, 4.2, mat(WOOD, hgrain, -0.18));
      box(6.6, y, 57.8, h + 1, 0.2, (nx, ny, nz, lx, ly, x, y2) => {
        const u = (lx - 35) / 28.4;
        return pick(WOOD, 0.56 - u * 0.26 - u * u * 0.18 + hgrain(lx, ly, x, y2), x, y2);
      }, 0.1);
      ell(35, y, 28.4, 4.6, (nx, ny, nz, lx, ly, x, y2) => {
        const q = Math.hypot(nx, ny);
        const rings = Math.sin(q * 22 + (vn(x * 0.08, y2 * 0.2) - 0.5) * 3) * 0.06;
        return pick(WOOD, 0.74 - nx * 0.14 + rings + (q > 0.9 ? 0.1 : 0), x, y2);
      });
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + rot;
        if (Math.cos(a) > 0) ell(35 + Math.sin(a) * 26, y + h + 1 + 2 * Math.cos(a), 0.7, 0.7, gloss(GOLD));
      }
    });
    part(() => {
      ell(35, 41, 26.2, 3.2, mat(WOOD, hgrain, -0.16));
      box(9.6, 36, 51.8, 5, 0.3, (nx, ny, nz, lx, ly, x, y) => {
        const u = (lx - 35) / 26;
        return pick(WOOD, 0.54 - u * 0.24 - u * u * 0.16 + hgrain(lx, ly, x, y), x, y);
      }, 0.1);
      ell(35, 36.6, 25.6, 2.3, mat(WOOD, hgrain, 0.22));
    });
    disc(57, 3);
    disc(15, 3);
    stamp(topper);
  }

  return function(frame = 0) {
    reset(fb);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rotating_bookcase_hi;
},
function(){
const baby_high_chair_hi = (() => {
  // ベビーチェア　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * t + 0.5) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map((h) => hex("#" + h)), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
  function pick(r, v, x, y) {
    const k = (v * (r.length - 1) + B4[((y & 3) << 2) | (x & 3)]) | 0;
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
  // 光源は左上
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  // 質感
  const weave = (lx, ly, x, y) => ((((x >> 1) ^ (y >> 1)) & 1) ? 0.035 : -0.035) + (h2(x, y) - 0.5) * 0.06;
  const hgrain = (lx, ly, x, y) => (vn(x * 0.07, y * 0.55) - 0.5) * 0.3 + (vn(x * 0.03 + 9, y * 0.2) - 0.5) * 0.14;
  const vgrain = (lx, ly, x, y) => (vn(x * 0.55, y * 0.07) - 0.5) * 0.3 + (vn(x * 0.2, y * 0.03 + 9) - 0.5) * 0.14;
  const speck = (lx, ly, x, y) => { const h = h2(x, y); return h > 0.93 ? 0.13 : h < 0.07 ? -0.13 : (vn(x * 0.16, y * 0.16) - 0.5) * 0.12; };
  const mottle = (lx, ly, x, y) => (vn(x * 0.33, y * 0.33) - 0.5) * 0.36 + (h2(x, y) - 0.5) * 0.1;
  const satin = (lx, ly, x, y) => (vn(x * 0.09, y * 0.09) - 0.5) * 0.07;
  function mat(r, tex, base = 0, k = 0.82) {
    return (nx, ny, nz, lx, ly, x, y) => pick(r, base + k * lt(nx, ny, nz) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  // 鏡面つきの金属・陶器
  function gloss(r, base = 0, tex) {
    return (nx, ny, nz, lx, ly, x, y) => {
      const v = lt(nx, ny, nz);
      return pick(r, base + v * 0.68 + Math.pow(v, 7) * 0.45 + (nx * 0.6 + ny * 0.7 > 0.68 ? 0.14 : 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  const sh = (s) => (typeof s === "function" ? s : typeof s === "number" ? () => s : mat(s));

  const buf = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = buf(), pool = [], post = [];
  let T = fb, depth = 0;
  function reset(b) {
    for (let y = b.y0; y <= b.y1; y++) b.d.fill(0, y * S + b.x0, y * S + b.x1 + 1);
    b.x0 = b.y0 = S; b.x1 = b.y1 = -1;
  }
  function grow(b, x, y) {
    if (x < b.x0) b.x0 = x;
    if (x > b.x1) b.x1 = x;
    if (y < b.y0) b.y0 = y;
    if (y > b.y1) b.y1 = y;
  }
  // 座標はすべて 70x70 の設計座標。画素ごとに fn が色を返す
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + 0.5) * Z - 1)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * Z - 1)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) { d[y * S + x] = c; grow(T, x, y); }
      }
    }
  }
  // すでに描いた画素だけを塗り替える
  function tint(x0, y0, x1, y1, fn) {
    const d = T.d;
    area(x0, y0, x1, y1, (lx, ly, x, y) => { const c = d[y * S + x]; return c ? fn(c, lx, ly, x, y) : 0; });
  }
  function ell(cx, cy, rx, ry, s) {
    s = sh(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : s(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, r, s, bev = 1.5) {
    s = sh(s);
    const mx = x0 - 0.5 + w / 2, my = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(mx - hw, my - hh, mx + hw, my + hh, (lx, ly, x, y) => {
      const dx = lx - mx, dy = ly - my, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const sd = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (sd > -bev) {
        const k = (1 + sd / bev) * 0.85;
        if (ax > 0 && ay > 0) { const l = Math.sqrt(ax * ax + ay * ay); nx = ax / l; ny = ay / l; }
        else if (qx > qy) nx = 1; else ny = 1;
        nx *= dx < 0 ? -k : k; ny *= dy < 0 ? -k : k;
      }
      return s(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), lx, ly, x, y);
    });
  }
  function cyl(x0, y0, w, h, s) {
    s = sh(s);
    const a = x0 - 0.5, b = y0 - 0.5;
    area(a, b, a + w, b + h, (lx, ly, x, y) => {
      const nx = ((lx - a) / w) * 2 - 1;
      if (nx < -1 || nx > 1 || ly < b || ly > b + h) return 0;
      return s(nx, 0, Math.sqrt(1 - nx * nx), lx, ly, x, y);
    });
  }
  function poly(p, s) {
    s = sh(s);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < ((xj - xi) * (ly - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const nx = ((lx - mx) / hw) * 0.45, ny = ((ly - my) / hh) * 0.45;
      return s(nx, ny, Math.sqrt(1 - nx * nx - ny * ny), lx, ly, x, y);
    });
  }
  // 太さが変わる丸い線。s には線上の位置 t と左右 side も渡る
  function line(x0, y0, x1, y1, r0, s, r1 = r0) {
    s = sh(s);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const m = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? m : -m;
      return s((-dy / len) * side, (dx / len) * side, Math.sqrt(1 - m * m), lx, ly, x, y, t, side);
    });
  }
  function path(p, r, s, r1 = r) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r + ((r1 - r) * i) / n, s, r + ((r1 - r) * (i + 1)) / n);
  }
  // より合わせた紐
  function cord(x0, y0, x1, y1, r, col, pitch = 1.6) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    line(x0, y0, x1, y1, r, (nx, ny, nz, lx, ly, x, y, t, side) =>
      pick(col, lt(nx, ny, nz) * 0.75 + 0.18 * Math.sin((t * len / pitch) * TAU + side * 2.4) + 0.04, x, y));
  }
  // 向きのある板。fn(u,v,...) は板の中の座標
  function slab(x0, y0, x1, y1, hw, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, R = hw + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = (lx - x0) * ux + (ly - y0) * uy, v = (ly - y0) * ux - (lx - x0) * uy;
      const qx = Math.abs(u - len / 2) - len / 2 + r, qy = Math.abs(v) - hw + r;
      const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      return sd > 0 ? 0 : fn(u, v, sd, lx, ly, x, y, len);
    });
  }
  const ink = (c) => pack((14 + (c & 255) * 0.25) | 0, (7 + ((c >> 8) & 255) * 0.2) | 0, (24 + ((c >> 16) & 255) * 0.27) | 0);
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function stamp(b, dx = 0, dy = 0) {
    if (b.x1 < 0) return;
    const d = T.d, s = b.d;
    const xa = Math.max(1, b.x0 - 1 + dx), xb = Math.min(S - 2, b.x1 + 1 + dx);
    const ya = Math.max(1, b.y0 - 1 + dy), yb = Math.min(S - 2, b.y1 + 1 + dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = (y - dy) * S + x - dx, i = y * S + x, c = s[j];
        if (c) { d[i] = c; grow(T, x, y); }
        else if (d[i]) {
          const n = s[j - S] || s[j - 1] || s[j + 1] || s[j + S];
          if (n) d[i] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const parent = T, b = pool[depth] || (pool[depth] = buf());
    reset(b); depth++; T = b; fn(); T = parent; depth--; stamp(b);
  }
  function bake(fn) {
    const parent = T, b = buf();
    T = b; fn(); T = parent;
    return b;
  }
  // 輪郭の後に載せる光
  const px = (v) => Math.round((v + 0.5) * Z - 0.5);
  function glint(x, y, c, w = 2) {
    const a = px(x), b = px(y);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(a + i, b + j, c);
  }
  const WHITEC = hex("#ffffff");
  function sparkle(x, y, r, c) {
    const a = px(x), b = px(y), n = Math.round(r * 2.3);
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) <= n * 0.45 ? WHITEC : c;
      post.push(a + k, b, col, a, b + k, col);
    }
    for (const i of [-1, 1]) for (const j of [-1, 1]) post.push(a + i, b + j, c);
  }
  function flush() {
    const d = fb.d;
    data.fill(0);
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { data[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = hex("#251728");
  const RED = ramp("3c0614 6e0f1e a3162a d02432 ec4a40 ff8a6e ffc4ae");
  const GOLD = ramp("4a2a08 8a5412 c2821c eeb02c ffd84a fff3a6 fffbe0");
  const WOOD = ramp("2a120e 4a2418 733828 a1552c c8793e eaa862 ffd49a");
  const TAN = ramp("5a3420 8c5a34 bd8450 dfae70 f4d097 fff0c4");
  const WHITE = ramp("6a6c94 8f93b8 bcc2de dde3f6 f3f6ff ffffff");
  const BLACK = ramp("0c0912 17131f 2a2636 403b53 5d5878 8c87aa");
  const SILVER = ramp("262c42 454d68 6f7999 9fa9c4 cfd8ea ffffff");
  const BLUE = ramp("101640 1c2766 27449a 356ccc 4d9eee a4daff e0f6ff");
  const AQUA = ramp("0e3448 1d5f7c 2b8ea8 48bccb 86e2e2 d6fffa");
  const GREEN = ramp("08241c 123c2a 1d6038 2f8a44 5ab84c a8e070");
  const LEAF = ramp("1c3812 33561c 4f8024 77aa2e a6d044 d8f27c f4ffbc");
  const PINK = ramp("641a48 9c2e66 cf4a86 f072a6 ffa4c6 ffd8e8");
  const PURPLE = ramp("220f42 3b1f68 5a2f9c 8246d0 ab72f4 d8b8ff");
  const ORANGE = ramp("54180c 8a3014 c4501c f07a24 ffa23c ffd078 ffeec0");
  const YELLOW = ramp("6e4408 a06a10 d69c16 f8c820 ffe44c fff9b0");
  const SKIN = ramp("8a5448 c28870 e6b090 ffd4b4 ffe8d4 fff8ee");

  const BEECH = ramp("5c3416 8a5a2c bc8648 e0ae6a f6d294 fff0c0 fffbe2");
  const wv = mat(BEECH, vgrain, 0.02), wh = mat(BEECH, hgrain, 0.04);
  const cushion = mat(YELLOW, weave, 0.06, 0.74);
  const chair = bake(() => {
    part(() => {
      line(25, 40, 18, 62, 2.2, mat(BEECH, vgrain, -0.18));
      line(46, 40, 53, 62, 2.2, mat(BEECH, vgrain, -0.22));
    });
    part(() => {
      line(23, 42, 11, 63, 2.6, wv);
      line(48, 42, 60, 63, 2.6, mat(BEECH, vgrain, -0.08));
      line(17, 53, 54, 53, 1.8, wh);
      line(18, 52, 52, 52, 0.3, BEECH[19]);
    });
    part(() => {
      for (const x of [15.6, 55.4]) ell(x, 55.6, 0.8, 0.8, gloss(SILVER));
    });
    part(() => {
      line(22, 10, 24, 38, 2.5, wv);
      line(49, 10, 47, 38, 2.5, mat(BEECH, vgrain, -0.08));
      box(21, 6, 30, 8.4, 3, wh, 2);
      ell(35.8, 9.6, 2.6, 1.3, BEECH[5]);
      line(34, 9.2, 37.4, 9.2, 0.3, BEECH[2]);
    });
    part(() => {
      box(25, 15, 22, 21.4, 6, cushion, 3.4);
      for (const q of [[30, 21], [41, 21], [35.5, 26], [30, 31], [41, 31]]) {
        for (let i = 0; i < 4; i++) ell(q[0] + Math.cos(i * TAU / 4) * 0.9, q[1] + Math.sin(i * TAU / 4) * 0.9, 0.75, 0.75, ORANGE[i === 2 || i === 3 ? 15 : 11]);
        ell(q[0], q[1], 0.5, 0.5, ORANGE[19]);
      }
      for (let y = 16.5; y < 35; y += 1.2) { glintless(26.6, y); glintless(45, y); }
    });
    part(() => box(18, 39, 35, 6.4, 3, cushion, 2.4));
    // 食卓板
    part(() => {
      ell(35, 39, 27.4, 6.2, mat(BEECH, hgrain, -0.14));
      ell(35, 37, 27.4, 6.2, mat(BEECH, hgrain, 0.14, 0.68));
      ell(35, 37, 22.4, 4, (nx, ny, nz, lx, ly, x, y) => pick(BEECH, 0.82 + ny * 0.08 - nx * 0.05 + hgrain(lx, ly, x, y) * 0.55 - (ny < -0.72 ? 0.2 : 0), x, y));
    });
  });
  function glintless(x, y) { ell(x, y, 0.22, 0.34, YELLOW[20]); }

  function scene(f) {
    const j = [0, 1, 0, -1, 0, 1, -1, 0][f % 8];
    const up = f % 4 < 2 ? 1 : 0;
    stamp(chair);
    // 器
    part(() => {
      ell(20, 36.2, 5.8, 2.9, gloss(BLUE, 0.02));
      ell(20, 34.9, 4.6, 1.7, BLUE[17]);
      ell(20, 35, 3.9, 1.35, mat(ORANGE, mottle, 0.16));
      ell(18.8, 34.6, 1, 0.45, ORANGE[20]);
    });
    // 匙
    part(() => {
      line(34, 37 - j, 49, 36 + j - up, 1.1, gloss(SILVER));
      line(43.6, 36.2 - j * 0.3, 50, 36 + j - up, 1.7, gloss(RED, 0.04));
      ell(32, 37 - j, 4.2, 2.7, gloss(SILVER, 0.02));
      ell(32, 36.7 - j, 2.8, 1.5, (nx, ny, nz, lx, ly, x, y) => pick(SILVER, 0.48 + ny * 0.3 + nx * 0.18, x, y));
    });
    if (up) {
      for (const q of [[28, 31], [39, 31], [52, 32]]) {
        const s = q[0] < 35 ? -1 : 1;
        for (let k = 0; k <= 2; k += 0.4) glint(q[0] + s * k, q[1] - k, SILVER[11]);
      }
    }
    if (f % 24 < 8) sparkle(56, 20, f % 8 < 4 ? 2.2 : 1.1, GOLD[15]);
  }

  return function(frame = 0) {
    reset(fb);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return baby_high_chair_hi;
},
function(){
const camping_folding_chair_hi = (() => {
  // キャンプチェア　12fps・48コマ
  const S = 164, Z = S / 70, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    t = cl(t, 0, 1);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack((r + ((b & 255) - r) * t + 0.5) | 0, (g + (((b >> 8) & 255) - g) * t + 0.5) | 0, (bl + (((b >> 16) & 255) - bl) * t + 0.5) | 0);
  }
  function ramp(s) {
    const src = s.split(" ").map((h) => hex("#" + h)), out = new Uint32Array(22);
    for (let i = 0; i < 22; i++) {
      const f = (i / 21) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
  function pick(r, v, x, y) {
    const k = (v * (r.length - 1) + B4[((y & 3) << 2) | (x & 3)]) | 0;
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
  // 光源は左上
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
  // 質感
  const weave = (lx, ly, x, y) => ((((x >> 1) ^ (y >> 1)) & 1) ? 0.035 : -0.035) + (h2(x, y) - 0.5) * 0.06;
  const hgrain = (lx, ly, x, y) => (vn(x * 0.07, y * 0.55) - 0.5) * 0.3 + (vn(x * 0.03 + 9, y * 0.2) - 0.5) * 0.14;
  const vgrain = (lx, ly, x, y) => (vn(x * 0.55, y * 0.07) - 0.5) * 0.3 + (vn(x * 0.2, y * 0.03 + 9) - 0.5) * 0.14;
  const speck = (lx, ly, x, y) => { const h = h2(x, y); return h > 0.93 ? 0.13 : h < 0.07 ? -0.13 : (vn(x * 0.16, y * 0.16) - 0.5) * 0.12; };
  const mottle = (lx, ly, x, y) => (vn(x * 0.33, y * 0.33) - 0.5) * 0.36 + (h2(x, y) - 0.5) * 0.1;
  const satin = (lx, ly, x, y) => (vn(x * 0.09, y * 0.09) - 0.5) * 0.07;
  function mat(r, tex, base = 0, k = 0.82) {
    return (nx, ny, nz, lx, ly, x, y) => pick(r, base + k * lt(nx, ny, nz) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  // 鏡面つきの金属・陶器
  function gloss(r, base = 0, tex) {
    return (nx, ny, nz, lx, ly, x, y) => {
      const v = lt(nx, ny, nz);
      return pick(r, base + v * 0.68 + Math.pow(v, 7) * 0.45 + (nx * 0.6 + ny * 0.7 > 0.68 ? 0.14 : 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
    };
  }
  const sh = (s) => (typeof s === "function" ? s : typeof s === "number" ? () => s : mat(s));

  const buf = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = buf(), pool = [], post = [];
  let T = fb, depth = 0;
  function reset(b) {
    for (let y = b.y0; y <= b.y1; y++) b.d.fill(0, y * S + b.x0, y * S + b.x1 + 1);
    b.x0 = b.y0 = S; b.x1 = b.y1 = -1;
  }
  function grow(b, x, y) {
    if (x < b.x0) b.x0 = x;
    if (x > b.x1) b.x1 = x;
    if (y < b.y0) b.y0 = y;
    if (y > b.y1) b.y1 = y;
  }
  // 座標はすべて 70x70 の設計座標。画素ごとに fn が色を返す
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + 0.5) * Z - 1)), xb = Math.min(S - 2, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(1, Math.floor((y0 + 0.5) * Z - 1)), yb = Math.min(S - 2, Math.ceil((y1 + 0.5) * Z));
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - 0.5;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, ly, x, y);
        if (c) { d[y * S + x] = c; grow(T, x, y); }
      }
    }
  }
  // すでに描いた画素だけを塗り替える
  function tint(x0, y0, x1, y1, fn) {
    const d = T.d;
    area(x0, y0, x1, y1, (lx, ly, x, y) => { const c = d[y * S + x]; return c ? fn(c, lx, ly, x, y) : 0; });
  }
  function ell(cx, cy, rx, ry, s) {
    s = sh(s);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : s(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
    });
  }
  // 面取りした角丸の箱
  function box(x0, y0, w, h, r, s, bev = 1.5) {
    s = sh(s);
    const mx = x0 - 0.5 + w / 2, my = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r, hw, hh);
    area(mx - hw, my - hh, mx + hw, my + hh, (lx, ly, x, y) => {
      const dx = lx - mx, dy = ly - my, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const sd = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (sd > -bev) {
        const k = (1 + sd / bev) * 0.85;
        if (ax > 0 && ay > 0) { const l = Math.sqrt(ax * ax + ay * ay); nx = ax / l; ny = ay / l; }
        else if (qx > qy) nx = 1; else ny = 1;
        nx *= dx < 0 ? -k : k; ny *= dy < 0 ? -k : k;
      }
      return s(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), lx, ly, x, y);
    });
  }
  function cyl(x0, y0, w, h, s) {
    s = sh(s);
    const a = x0 - 0.5, b = y0 - 0.5;
    area(a, b, a + w, b + h, (lx, ly, x, y) => {
      const nx = ((lx - a) / w) * 2 - 1;
      if (nx < -1 || nx > 1 || ly < b || ly > b + h) return 0;
      return s(nx, 0, Math.sqrt(1 - nx * nx), lx, ly, x, y);
    });
  }
  function poly(p, s) {
    s = sh(s);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < ((xj - xi) * (ly - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const nx = ((lx - mx) / hw) * 0.45, ny = ((ly - my) / hh) * 0.45;
      return s(nx, ny, Math.sqrt(1 - nx * nx - ny * ny), lx, ly, x, y);
    });
  }
  // 太さが変わる丸い線。s には線上の位置 t と左右 side も渡る
  function line(x0, y0, x1, y1, r0, s, r1 = r0) {
    s = sh(s);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / l2, 0, 1);
      const ex = x0 + t * dx - lx, ey = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const m = Math.sqrt(d2) / r, side = (ly - y0) * dx - (lx - x0) * dy >= 0 ? m : -m;
      return s((-dy / len) * side, (dx / len) * side, Math.sqrt(1 - m * m), lx, ly, x, y, t, side);
    });
  }
  function path(p, r, s, r1 = r) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r + ((r1 - r) * i) / n, s, r + ((r1 - r) * (i + 1)) / n);
  }
  // より合わせた紐
  function cord(x0, y0, x1, y1, r, col, pitch = 1.6) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    line(x0, y0, x1, y1, r, (nx, ny, nz, lx, ly, x, y, t, side) =>
      pick(col, lt(nx, ny, nz) * 0.75 + 0.18 * Math.sin((t * len / pitch) * TAU + side * 2.4) + 0.04, x, y));
  }
  // 向きのある板。fn(u,v,...) は板の中の座標
  function slab(x0, y0, x1, y1, hw, r, fn) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, R = hw + 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const u = (lx - x0) * ux + (ly - y0) * uy, v = (ly - y0) * ux - (lx - x0) * uy;
      const qx = Math.abs(u - len / 2) - len / 2 + r, qy = Math.abs(v) - hw + r;
      const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      return sd > 0 ? 0 : fn(u, v, sd, lx, ly, x, y, len);
    });
  }
  const ink = (c) => pack((14 + (c & 255) * 0.25) | 0, (7 + ((c >> 8) & 255) * 0.2) | 0, (24 + ((c >> 16) & 255) * 0.27) | 0);
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function stamp(b, dx = 0, dy = 0) {
    if (b.x1 < 0) return;
    const d = T.d, s = b.d;
    const xa = Math.max(1, b.x0 - 1 + dx), xb = Math.min(S - 2, b.x1 + 1 + dx);
    const ya = Math.max(1, b.y0 - 1 + dy), yb = Math.min(S - 2, b.y1 + 1 + dy);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = (y - dy) * S + x - dx, i = y * S + x, c = s[j];
        if (c) { d[i] = c; grow(T, x, y); }
        else if (d[i]) {
          const n = s[j - S] || s[j - 1] || s[j + 1] || s[j + S];
          if (n) d[i] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const parent = T, b = pool[depth] || (pool[depth] = buf());
    reset(b); depth++; T = b; fn(); T = parent; depth--; stamp(b);
  }
  function bake(fn) {
    const parent = T, b = buf();
    T = b; fn(); T = parent;
    return b;
  }
  // 輪郭の後に載せる光
  const px = (v) => Math.round((v + 0.5) * Z - 0.5);
  function glint(x, y, c, w = 2) {
    const a = px(x), b = px(y);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(a + i, b + j, c);
  }
  const WHITEC = hex("#ffffff");
  function sparkle(x, y, r, c) {
    const a = px(x), b = px(y), n = Math.round(r * 2.3);
    for (let k = -n; k <= n; k++) {
      const col = Math.abs(k) <= n * 0.45 ? WHITEC : c;
      post.push(a + k, b, col, a, b + k, col);
    }
    for (const i of [-1, 1]) for (const j of [-1, 1]) post.push(a + i, b + j, c);
  }
  function flush() {
    const d = fb.d;
    data.fill(0);
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (d[i]) { data[i] = d[i]; continue; }
        const n = d[i - S] || d[i - 1] || d[i + 1] || d[i + S];
        if (n) data[i] = ink(n);
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const K = hex("#251728");
  const RED = ramp("3c0614 6e0f1e a3162a d02432 ec4a40 ff8a6e ffc4ae");
  const GOLD = ramp("4a2a08 8a5412 c2821c eeb02c ffd84a fff3a6 fffbe0");
  const WOOD = ramp("2a120e 4a2418 733828 a1552c c8793e eaa862 ffd49a");
  const TAN = ramp("5a3420 8c5a34 bd8450 dfae70 f4d097 fff0c4");
  const WHITE = ramp("6a6c94 8f93b8 bcc2de dde3f6 f3f6ff ffffff");
  const BLACK = ramp("0c0912 17131f 2a2636 403b53 5d5878 8c87aa");
  const SILVER = ramp("262c42 454d68 6f7999 9fa9c4 cfd8ea ffffff");
  const BLUE = ramp("101640 1c2766 27449a 356ccc 4d9eee a4daff e0f6ff");
  const AQUA = ramp("0e3448 1d5f7c 2b8ea8 48bccb 86e2e2 d6fffa");
  const GREEN = ramp("08241c 123c2a 1d6038 2f8a44 5ab84c a8e070");
  const LEAF = ramp("1c3812 33561c 4f8024 77aa2e a6d044 d8f27c f4ffbc");
  const PINK = ramp("641a48 9c2e66 cf4a86 f072a6 ffa4c6 ffd8e8");
  const PURPLE = ramp("220f42 3b1f68 5a2f9c 8246d0 ab72f4 d8b8ff");
  const ORANGE = ramp("54180c 8a3014 c4501c f07a24 ffa23c ffd078 ffeec0");
  const YELLOW = ramp("6e4408 a06a10 d69c16 f8c820 ffe44c fff9b0");
  const SKIN = ramp("8a5448 c28870 e6b090 ffd4b4 ffe8d4 fff8ee");

  const CLOTH = ramp("081c12 0f2e20 1a4a30 276a40 3a8a50 62b06c 9cd89c");
  const tube = (x0, y0, x1, y1) => {
    line(x0, y0, x1, y1, 1.85, gloss(BLACK, 0.03));
    line(x0 - 0.8, y0, x1 - 0.8, y1, 0.26, x0 < 35 ? BLACK[18] : BLACK[13]);
  };
  const behind = bake(() => {
    part(() => { tube(18, 38, 22, 57); tube(52, 38, 48, 57); });
    part(() => { tube(18, 8, 16, 38); tube(52, 8, 54, 38); });
    part(() => { for (const x of [18, 52]) ell(x, 7.6, 2.1, 1.6, gloss(SILVER, -0.08)); });
  });
  const frontFrame = bake(() => {
    part(() => {
      tube(17, 46, 53, 63);
      tube(53, 46, 17, 63);
      ell(35, 54.5, 2.3, 2.3, gloss(SILVER));
      ell(35, 54.5, 0.7, 0.7, SILVER[4]);
      box(13, 61.8, 8.2, 3.2, 1.2, mat(BLACK, speck, 0.06));
      box(50, 61.8, 8.2, 3.2, 1.2, mat(BLACK, speck, 0.02));
    });
    // 肘掛けと飲み物入れ
    part(() => {
      box(8, 33, 14, 5.2, 2.2, mat(BLACK, weave, 0.12), 1.8);
      box(49, 33, 15, 5.2, 2.2, mat(BLACK, weave, 0.08), 1.8);
      line(9.4, 34, 20, 34, 0.3, BLACK[17]);
    });
    part(() => {
      cyl(54.6, 26, 8.4, 8, gloss(RED));
      ell(58.8, 26, 4.2, 1.7, gloss(SILVER));
      ell(58.8, 26, 2.8, 0.9, SILVER[6]);
      line(55, 30, 62.6, 30, 0.4, WHITE[18]);
      box(53.8, 33, 10.2, 10, 2, mat(CLOTH, weave, 0.02));
      line(55, 35, 62.6, 35, 0.45, CLOTH[18]);
      for (let x = 55.4; x < 63; x += 1.4) ell(x, 41, 0.3, 0.3, CLOTH[17]);
    });
  });

  function scene(f) {
    const ph = f * TAU / N;
    const sag = 2.5 + 2.5 * Math.sin(ph * 2);
    const warm = f % 6 < 3 ? 1 : 0.62;
    const fire = (c, lx) => (lx > 45 ? mix(c, ORANGE[14], cl((lx - 45) / 8, 0, 1) * 0.5 * warm) : c);
    stamp(behind);
    // 背布
    part(() => {
      area(18.5, 9, 51.5, 34, (lx, ly, x, y) => {
        const u = (lx - 35) / 16.4;
        if (Math.abs(u) > 1) return 0;
        const top = 10 + (1 - u * u) * sag * 0.5, bot = 30 + (1 - u * u) * sag * 0.6;
        if (ly < top || ly > bot) return 0;
        const q = (ly - top) / (bot - top);
        let v = 0.52 - u * 0.2 - u * u * 0.14 + Math.sin(q * Math.PI) * -0.06 * (sag / 5) + Math.sin((u * 1.6 + q) * 4) * 0.05 + weave(lx, ly, x, y);
        if (q < 0.05 || q > 0.95) v += 0.1;
        if ((Math.abs(ly - top - 2) < 0.36 || Math.abs(bot - ly - 2) < 0.36) && (x % 5) < 3) return fire(CLOTH[18], lx);
        return fire(pick(CLOTH, v, x, y), lx);
      });
      const by = 17 + sag * 0.5;
      box(30.6, by, 9.8, 6.4, 1.2, mat(TAN, weave, 0.04));
      poly([[32.4, by + 3.6], [35.4, by + 0.8], [38.4, by + 3.6]], CLOTH[6]);
      line(33, by + 4.6, 38, by + 4.6, 0.35, CLOTH[6]);
    });
    // 座面
    part(() => {
      area(15.5, 36, 54.5, 54, (lx, ly, x, y) => {
        const s = (lx - 35) / 19;
        if (Math.abs(s) > 1) return 0;
        const u = Math.max(0, 1 - s * s);
        const top = 38 + u * sag, bot = 45.4 + u * sag;
        if (ly < top || ly > bot) return 0;
        let v = 0.5 - s * 0.18 - s * s * 0.14 + Math.sin(s * 9) * 0.05 + weave(lx, ly, x, y);
        if (ly < top + 0.8) v = 0.82 - s * 0.1;
        else if (ly > bot - 2) v = 0.14;
        else if (Math.abs(ly - top - 1.9) < 0.34 && (x % 5) < 3) return fire(CLOTH[17], lx);
        return fire(pick(CLOTH, v, x, y), lx);
      });
    });
    stamp(frontFrame);
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % N;
      if (t < 32) {
        const x = 63.4 + Math.sin(t * 0.4), y = 60 - t / 2;
        glint(x, y, ORANGE[t < 16 ? 17 : 13], t < 20 ? 3 : 2);
        if (t < 16) glint(x, y, ORANGE[21], 1);
      }
    }
  }

  return function(frame = 0) {
    reset(fb);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return camping_folding_chair_hi;
}
]);
