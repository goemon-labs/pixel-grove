window.pixelBatch("4371-hi",[
function(){
const water_polo_cap_ball_hi = (() => {
  // 水球　12fps・48コマ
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

  const WATER = ramp("0c2c5c 14447c 1f68ac 2f92d0 62c0ea c4f0ff");
  const pool0 = bake(() => {
    part(() => {
      ell(35, 54, 29.4, 10.4, (nx, ny, nz, lx, ly, x, y) => pick(WATER, 0.56 - ny * 0.14 - nx * 0.06 + Math.sin(ly * 1.9 + vn(x * 0.07, y * 0.12) * 7) * 0.09, x, y));
      ell(35, 56, 27.2, 7.4, (nx, ny, nz, lx, ly, x, y) => pick(WATER, 0.36 - ny * 0.1 + Math.sin(ly * 2.3 + vn(x * 0.08, y * 0.12) * 7) * 0.1, x, y));
    });
  });
  const leather = (nx, ny, nz, lx, ly, x, y) => pick(WHITE, 0.12 + lt(nx, ny, nz) * 0.82 + satin(lx, ly, x, y), x, y);
  // 水球帽（耳当てつき）
  const cap0 = bake(() => {
    part(() => {
      area(7, 28, 35, 49, (lx, ly, x, y) => {
        const nx = (lx - 21) / 14.4, ny = (ly - 46) / 17.4, d = nx * nx + ny * ny;
        if (d > 1 || ly > 48) return 0;
        return leather(nx, ny, Math.sqrt(1 - d), lx, ly, x, y);
      });
      path([[21, 29.4], [18, 35], [17, 46]], 0.55, mat(BLUE, null, 0.1));
      path([[21, 29.4], [26.6, 34.6], [29.4, 44]], 0.55, mat(BLUE, null, 0.04));
      box(6.8, 45, 29.4, 4.2, 1.6, mat(BLUE, weave, 0.08), 1.4);
      line(8, 46, 34, 46, 0.24, BLUE[18]);
      ell(21, 29.4, 1.3, 0.9, gloss(BLUE));
    });
    part(() => {
      ell(14, 43, 5.2, 5.7, gloss(BLUE, 0.02));
      ell(14, 43, 3.2, 3.6, mat(WHITE, null, 0.1));
      for (const q of [[-1.2, -1], [1.2, -1], [0, 1.3], [-1.4, 1], [1.4, 1]]) ell(14 + q[0], 43 + q[1], 0.55, 0.55, BLUE[5]);
      path([[14, 48.4], [15, 51.4], [17.4, 54]], 0.65, mat(WHITE, null, 0.08));
    });
  });

  function scene(f) {
    const t = (f + 14) % N;
    const air = t < 34 ? Math.sin(t * Math.PI / 34) : 0;
    const by = 43 - 28 * air, bx = 45;
    const bob = 1.2 * Math.sin(f * TAU / 24);
    stamp(pool0);
    for (let i = 0; i < 6; i++) {
      const x = [11, 22, 36, 55, 29, 48][i], y = [54, 59, 61, 57, 48, 62][i];
      const dx = 2 * Math.sin(f * TAU / 24 + i);
      line(x - 3 + dx, y, x + 3 + dx, y, 0.34, WATER[i % 2 ? 15 : 20]);
      line(x + dx, y + 1.1, x + 4 + dx, y + 1.1, 0.22, WATER[11]);
    }
    const dp = Math.round(bob * Z);
    stamp(cap0, 0, dp);
    // ボール（ざらついた黄色の球に溝）
    part(() => {
      const a = t * TAU / 17, ca = Math.cos(a), sa = Math.sin(a);
      ell(bx, by, 11.7, 11.7, (nx, ny, nz, lx, ly, x, y) => {
        const u = nx * ca + ny * sa, w = -nx * sa + ny * ca;
        const v = lt(nx, ny, nz);
        // 溝は中心線と左右の曲線
        const groove = Math.min(Math.abs(w), Math.abs(u), Math.abs(Math.abs(w) - 0.62 - u * u * 0.22));
        if (groove < 0.045) return pick(ORANGE, 0.1 + v * 0.4, x, y);
        const pu = u * 14 + 40, pw = w * 14 + 40;
        const bump = ((Math.floor(pu) + Math.floor(pw)) & 1) ? 0.07 : -0.07;
        return pick(YELLOW, v * 0.74 + Math.pow(v, 7) * 0.24 + bump + (groove < 0.09 ? 0.08 : 0) + (nx * 0.6 + ny * 0.7 > 0.68 ? 0.12 : 0), x, y);
      });
    });
    glint(bx - 5, by - 6, WHITEC, 3);
    glint(bx - 3.6, by - 7.2, WHITEC);
    if (t >= 34 || t < 8) {
      const u = t >= 34 ? (t - 34) / 22 : (t + 14) / 22;
      for (const q of [[-17, -14], [-12, -19], [13, -17], [17, -10], [-19, -6], [19, -3]]) {
        const x = bx + q[0] * (0.55 + 0.45 * u), y = 50 + q[1] * Math.sin(Math.min(1, u) * 2.4);
        part(() => line(x - q[0] * 0.04, y - 1.2, x, y + 0.4, 0.3, mat(WATER, null, 0.35), 1.15));
        glint(x - 0.3, y, WHITEC);
      }
    }
    if (by > 36) {
      part(() => {
        for (const q of [[-13, 0], [-8, 2], [-2, 3], [4, 2], [9, 0]]) {
          line(bx + q[0], 53 + q[1], bx + q[0] + 5, 53 + q[1], 1.1, WATER[15]);
          ell(bx + q[0] + 2.4, 52 + q[1], 1.8, 0.8, WATER[20]);
        }
      });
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
return water_polo_cap_ball_hi;
},
function(){
const hammer_throw_hi = (() => {
  // ハンマー投げの鉄球　12fps・48コマ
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

  // 鍛えた鉄球の肌
  const steel = (nx, ny, nz, lx, ly, x, y) => {
    const v = lt(nx, ny, nz);
    const floor = Math.max(0, ny) * nz * 0.34;
    return pick(SILVER, 0.04 + v * 0.6 + Math.pow(v, 8) * 0.5 + floor + (ny > -0.06 && ny < 0.1 ? -0.14 : 0), x, y);
  };

  function scene(f) {
    const a = f * TAU / 24 - 0.75;
    const c = Math.cos(a), s = Math.sin(a);
    const R = 22;
    const bx = 35 + c * R, by = 35 + s * R;
    // 勢いの弧（後ろほど細く淡く）
    area(3, 3, 67, 67, (lx, ly, x, y) => {
      const dx = lx - 35, dy = ly - 35, d = Math.hypot(dx, dy);
      if (d < 18 || d > 27) return 0;
      let u = a - Math.atan2(dy, dx);
      u -= Math.floor(u / TAU) * TAU;
      if (u < 0.5 || u > 2.3) return 0;
      const q = (u - 0.5) / 1.8, w = 2.3 * (1 - q) + 0.3, e = (d - R) / w;
      if (Math.abs(e) > 1) return 0;
      return pick(AQUA, 0.86 - q * 0.56 - Math.abs(e) * 0.16 + (Math.abs(e - 0.4) < 0.14 ? 0.18 : 0), x, y);
    });
    const P = (u, v) => [35 + c * u - s * v, 35 + s * u + c * v];
    // 鋼線
    part(() => line(35 + c * 3, 35 + s * 3, bx - c * 6, by - s * 6, 0.62, (nx, ny, nz, lx, ly, x, y, t) => pick(SILVER, 0.5 + 0.22 * Math.sin(t * 70) + nz * 0.15, x, y)));
    // 三角の握り
    part(() => {
      const p = [P(4, 0), P(-6, -7), P(-6, 7)];
      for (let i = 0; i < 3; i++) {
        const q = p[(i + 1) % 3];
        line(p[i][0], p[i][1], q[0], q[1], 1.45, i === 1 ? mat(BLACK, (lx, ly, x, y) => ((x + y) % 4 < 2 ? 0.12 : -0.04), 0.05) : gloss(GOLD));
      }
      for (const v of p) ell(v[0], v[1], 1.65, 1.65, gloss(RED, 0.02));
      const m = P(4.4, 0);
      ell(m[0], m[1], 1, 1, SILVER[16]);
    });
    // 鉄球
    part(() => {
      ell(bx - c * 7.2, by - s * 7.2, 2.2, 2.2, gloss(SILVER, -0.06));
      ell(bx, by, 7.8, 7.8, steel);
    });
    glint(bx - 3.6, by - 3.8, WHITEC, 4);
    glint(bx - 1.6, by - 4.8, WHITEC);
    if (f % 12 < 6) sparkle(bx - 4, by - 4, f % 12 < 3 ? 3 : 1.2, SILVER[18]);
  }

  return function(frame = 0) {
    reset(fb);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hammer_throw_hi;
},
function(){
const sepak_takraw_ball_hi = (() => {
  // セパタクロー球　12fps・48コマ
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

  const g0 = 0.5257, g1 = 0.8507;
  const axes = [[0, g0, g1], [0, -g0, g1], [g0, g1, 0], [-g0, g1, 0], [g1, 0, g0], [g1, 0, -g0]];
  const b = 0.5, cb = Math.cos(b), sb = Math.sin(b);

  function scene(f) {
    const t = f % 24;
    const up = Math.sin(t * Math.PI / 24);
    const cy = 41 - 15 * up, cx = 35;
    const sq = t < 2 || t > 22 ? 2 : 0;
    const rx = 21.4 + sq, ry = 21.4 - sq;
    const a = f * TAU / N, ca = Math.cos(a), sa = Math.sin(a);
    // 一番近い帯の番号と中心からのずれ
    let which = 0, along = 0;
    const band = (nx, ny, nz) => {
      const X = nx * ca + ny * sa, Y0 = -nx * sa + ny * ca;
      const Y = Y0 * cb - nz * sb, Z0 = Y0 * sb + nz * cb;
      let best = 9;
      for (let i = 0; i < 6; i++) {
        const n = axes[i], v = X * n[0] + Y * n[1] + Z0 * n[2], av = v < 0 ? -v : v;
        if (av < best) { best = av; which = i; along = X * n[1] + Y * n[2] + Z0 * n[0]; }
      }
      return best;
    };
    part(() => {
      ell(cx, cy + sq, rx, ry, (nx, ny, nz, lx, ly, x, y) => {
        const light = lt(nx, ny, nz);
        const v = band(nx, ny, nz);
        if (v < 0.152) {
          const fiber = Math.sin((v + along * 0.04) * 150) * 0.05;
          const over = Math.sin(along * 9 + which * 1.7) * 0.07;
          let k = light * 0.8 + Math.pow(light, 7) * 0.2 + fiber + over;
          if (v > 0.125) k -= 0.34;
          else if (v < 0.018) k -= 0.26;
          else if (v > 0.09) k -= 0.1;
          return pick(YELLOW, k, x, y);
        }
        if (nz < 0.42) return pick(YELLOW, light * 0.5, x, y);
        const w = band(nx, ny, -nz);
        if (w < 0.13) return pick(ORANGE, 0.1 + light * 0.18 - (w > 0.1 ? 0.08 : 0), x, y);
        return pick(BLACK, 0.16 + (light > 0.6 ? 0.06 : 0), x, y);
      });
    });
    glint(cx - 9, cy - 11, WHITEC, 3);
    glint(cx - 7.6, cy - 12.4, WHITEC);
    if (t < 4) {
      for (const s of [-1, 1]) {
        part(() => {
          line(cx + s * 14, 62.4, cx + s * 23, 59, 0.8, ORANGE[15], 0.25);
          line(cx + s * 9, 64.4, cx + s * 17, 65.4, 0.8, GOLD[15], 0.25);
        });
      }
      sparkle(cx, 64, t < 2 ? 2 : 1, GOLD[15]);
    } else if (t < 14) {
      for (const x of [-13, 0, 13]) {
        const y1 = Math.min(63.5, cy + 29 + (x ? 0 : 3));
        for (let y = cy + 24; y <= y1; y += 0.45) glint(cx + x, y, SILVER[y < cy + 26 ? 14 : 10], 1);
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
return sepak_takraw_ball_hi;
},
function(){
const pickleball_paddle_hi = (() => {
  // ピックルボール　12fps・48コマ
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

  const HOLES = [[0, 0], [5, 0], [5, 2.09], [5, 4.19]];

  function scene(f) {
    const t = f % 24;
    const out = Math.sin(t * Math.PI / 24);
    const swing = t < 6 ? 0.28 * (1 - t / 6) : t > 18 ? -0.18 * Math.sin((t - 18) / 6 * Math.PI / 2) : 0;
    const ang = -0.62 + swing;
    const ox = 17, oy = 57;
    const ux = Math.sin(-ang), uy = -Math.cos(ang);
    const P = (u, v) => [ox + ux * u - uy * v, oy + uy * u + ux * v];
    // 握り
    part(() => {
      const a = P(-1, 0), b = P(16, 0);
      line(a[0], a[1], b[0], b[1], 3.3, (nx, ny, nz, lx, ly, x, y) => {
        const u = (lx - ox) * ux + (ly - oy) * uy, v = (ly - oy) * ux - (lx - ox) * uy;
        const wrap = ((u + v * 0.55) % 3 + 3) % 3;
        return pick(BLACK, 0.2 + lt(nx, ny, nz) * 0.45 + (wrap < 0.6 ? 0.28 : wrap > 2.4 ? -0.12 : 0), x, y);
      });
      ell(a[0], a[1], 4.1, 3.1, gloss(BLUE, 0.02));
    });
    // 打面
    part(() => {
      const a = P(13, 0), b = P(45, 0);
      slab(a[0], a[1], b[0], b[1], 14.2, 9, (u, v, sd, lx, ly, x, y) => {
        if (sd > -1.9) {
          const d = v / 14 - (u - 16) / 40;
          return pick(BLACK, 0.34 - d * 0.18 + (sd < -1.5 ? 0.16 : 0), x, y);
        }
        const q = u - 19;
        // 青の帯と白の斜め線
        const s1 = q - 4 + (v + 9) * -0.0 - (9 - v) * 0.62;
        if (s1 > -1.1 && s1 < 1.1 && v > -8 && v < 10) return pick(WHITE, 0.86 - v * 0.006, x, y);
        const s2 = s1 - 4;
        if (s2 > -0.7 && s2 < 0.7 && v > -8 && v < 10) return pick(BLUE, 0.52, x, y);
        if (Math.abs(v + 8) < 0.55 && u > 7 && u < 25) return pick(AQUA, 0.95, x, y);
        return pick(AQUA, 0.6 - v * 0.016 - (u - 16) * 0.004 + (h2(x, y) - 0.5) * 0.14, x, y);
      });
      const m = P(17, 0), e = P(11.6, 0);
      line(e[0], e[1], m[0], m[1], 2.6, mat(BLACK, null, 0.06), 4.6);
    });
    const bx = 41 + 14 * out, by = 27 - 11 * out;
    if (t > 1 && t < 12) {
      for (let k = 3; k >= 1; k--) {
        const u = Math.sin((t - k * 1.1) * Math.PI / 24);
        if (u > 0) {
          const r = 3.8 - k * 0.8;
          part(() => ell(41 + 14 * u, 27 - 11 * u, r, r, mat(YELLOW, null, 0.3 - k * 0.04)));
        }
      }
    }
    // 穴あき球
    part(() => {
      ell(bx, by, 8.8, 8.8, gloss(YELLOW, -0.02, speck));
      const a = f * TAU / 12;
      for (const h of HOLES) {
        const x = bx + Math.cos(a + h[1]) * h[0], y = by + Math.sin(a + h[1]) * h[0];
        ell(x, y, 1.8, 1.8, (nx, ny) => (nx + ny > 0.55 ? YELLOW[20] : nx + ny > 0 ? YELLOW[8] : YELLOW[1]));
      }
    });
    glint(bx - 3.6, by - 4.4, WHITEC, 3);
    if (t < 4) {
      const r = 10 + t;
      for (let i = 0; i < 5; i++) {
        const q = -2.2 + i * 0.85;
        part(() => line(bx + Math.cos(q) * r, by + Math.sin(q) * r, bx + Math.cos(q) * (r + 3.4), by + Math.sin(q) * (r + 3.4), 0.75, ORANGE[15], 0.3));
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
return pickleball_paddle_hi;
},
function(){
const road_thermometer_hi = (() => {
  // 街頭の温度塔　12fps・48コマ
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

  const TUBE = ramp("34486c 56709c 86a4c8 c4dcf0 e8f6ff ffffff");
  const post0 = bake(() => {
    part(() => box(23, 23, 25.4, 39, 5, gloss(WHITE, -0.06, speck), 2.6));
    part(() => {
      box(30.6, 26, 9.8, 30, 4.6, (nx, ny, nz, lx, ly, x, y) => pick(TUBE, 0.6 - nx * 0.3 - ny * 0.1, x, y), 2);
    });
    for (let y = 29; y <= 47; y += 1.5) {
      const k = Math.round((y - 29) / 1.5);
      const x0 = k % 6 === 0 ? 24.8 : k % 2 === 0 ? 26.8 : 28;
      line(x0, y, 29.2, y, 0.22, BLACK[8]);
      line(41, y, 41 + (29.2 - x0), y, 0.22, BLACK[8]);
    }
    part(() => {
      for (const y of [25.4, 59]) for (const x of [25.6, 44.8]) ell(x, y, 0.75, 0.75, gloss(SILVER));
    });
    part(() => {
      box(18, 60, 35.4, 4.2, 1.2, gloss(SILVER, -0.04, speck));
      line(20, 61, 51, 61, 0.24, SILVER[20]);
    });
  });
  const sun = bake(() => {
    part(() => {
      ell(35, 14, 7.8, 7.8, gloss(YELLOW, 0.06));
      for (const x of [32.2, 37.8]) { ell(x, 13.4, 0.75, 1.3, K); glint(x, 13, WHITEC, 1); }
      path([[32.6, 16.6], [34, 17.8], [36, 17.8], [37.4, 16.6]], 0.42, ORANGE[5]);
      ell(30.4, 16, 1.3, 0.85, ORANGE[14]);
      ell(39.6, 16, 1.3, 0.85, ORANGE[14]);
    });
  });

  function scene(f) {
    const ph = f * TAU / N;
    const level = 20 - 7 * Math.cos(ph);
    const spin = f * TAU / N / 2;
    part(() => {
      for (let i = 0; i < 12; i++) {
        const q = i * TAU / 12 + spin;
        const r = 10.2 + ((i + Math.floor(f / 6)) % 2);
        const col = i % 2 ? ORANGE : YELLOW;
        line(35 + Math.cos(q) * 7, 14 + Math.sin(q) * 7, 35 + Math.cos(q) * r, 14 + Math.sin(q) * r, 1.7,
          (nx, ny, nz, lx, ly, x, y, t) => pick(col, 0.5 + lt(nx, ny, nz) * 0.3 + t * 0.1, x, y), 0.35);
      }
    });
    stamp(sun);
    stamp(post0);
    // 赤い液柱
    part(() => {
      ell(35, 55, 6.7, 6.2, gloss(RED));
      cyl(32.8, 55 - level + 2, 5.4, level - 2, (nx, ny, nz, lx, ly, x, y) => pick(RED, 0.44 + nz * 0.2 - nx * 0.16 + (Math.abs(nx + 0.4) < 0.14 ? 0.3 : 0), x, y));
      ell(35.2, 55 - level + 2, 2.7, 0.9, RED[17]);
    });
    glint(32, 52, WHITEC, 3);
    glint(33.4, 50.8, WHITEC);
    line(32.2, 28.6, 32.2, 35, 0.34, WHITEC);
    line(32.2, 36.6, 32.2, 37.6, 0.34, WHITEC);
    if (f % 12 < 6) sparkle(54, 10, f % 12 < 3 ? 3 : 1.2, GOLD[15]);
    if (f % 12 >= 6) sparkle(15, 20, f % 12 < 9 ? 2.2 : 1.2, GOLD[15]);
  }

  return function(frame = 0) {
    reset(fb);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return road_thermometer_hi;
},
function(){
const steam_street_clock_hi = (() => {
// 蒸気時計　12fps・48コマ
const N = 48;
const S = 164, Z = S / 76, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const fb = new Uint32Array(S * S), pool = [];
let T = fb, depth = 0, CL = null, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
function hash(i, k = 0) {
  let h = Math.imul(i | 0, 374761393) + Math.imul(k | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vn(x, y) {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  const p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1);
  return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
}
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// 5色前後の指定色を32段の階調にする。kind は質感
function mat(cols, kind = "") {
  const src = cols.split(" ").map(s => parseInt(s, 16)), r = new Uint32Array(32);
  for (let i = 0; i < 32; i++) {
    const p = i / 31 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
    const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    r[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return { r, kind };
}
function tex(k, X, Y) {
  switch (k) {
    case "wood": { const g = Math.sin(Y * 1.05 + vn(X * 0.045, Y * 0.11) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X >> 2, Y) - 0.5) * 0.07; }
    case "woodv": { const g = Math.sin(X * 1.05 + vn(X * 0.11, Y * 0.045) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X, Y >> 2) - 0.5) * 0.07; }
    case "metal": return (hash(X, 7) - 0.5) * 0.07 + (hash(X, Y >> 3) - 0.5) * 0.045;
    case "brush": return (hash(7, Y) - 0.5) * 0.07 + (hash(X >> 3, Y) - 0.5) * 0.045;
    case "stone": { const h = hash(X, Y); return (vn(X * 0.16, Y * 0.16) - 0.5) * 0.2 + (h > 0.93 ? -0.14 : h < 0.05 ? 0.12 : 0); }
    case "cloth": return ((X + Y) % 3 === 0 ? -0.07 : (X - Y + 164) % 3 === 0 ? 0.04 : 0) + (hash(X, Y) - 0.5) * 0.05;
    case "leaf": { const n = vn(X * 0.33, Y * 0.33); return (n - 0.5) * 0.42 + (hash(X, Y) > 0.9 ? 0.14 : 0); }
    case "gloss": return 0;
    default: return (vn(X * 0.2, Y * 0.2) - 0.5) * 0.05 + (hash(X, Y) - 0.5) * 0.025;
  }
}
function pick(m, v, X, Y) {
  const k = ((v + tex(m.kind, X, Y) + (BY[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.045) * 31 + 0.5) | 0;
  return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
}
function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22); }
function set(X, Y, c) {
  if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
  if (CL && (X < CL[0] || Y < CL[1] || X > CL[2] || Y > CL[3])) return;
  T[Y * S + X] = c;
  if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
}
// 設計座標(16bit版と同じ座標系)の範囲を画素ごとに塗る
function area(x0, y0, x1, y1, fn) {
  const Xa = Math.max(0, Math.floor((x0 + 2.5) * Z - 0.5)), Xb = Math.min(S - 1, Math.ceil((x1 + 2.5) * Z));
  const Ya = Math.max(0, Math.floor((y0 + 2.5) * Z - 0.5)), Yb = Math.min(S - 1, Math.ceil((y1 + 2.5) * Z));
  for (let Y = Ya; Y <= Yb; Y++) for (let X = Xa; X <= Xb; X++) {
    const c = fn((X + 0.5) / Z - 2.5, (Y + 0.5) / Z - 2.5, X, Y);
    if (c) set(X, Y, c);
  }
}
function ink(c, k) {
  return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.85) << 8) | (24 + (c & 255) * k)) >>> 0;
}
// 描画内容を輪郭線つきの部品にする。ol=0 は輪郭なし
function spr(fn, ol) {
  const up = T, keep = [bx0, by0, bx1, by1];
  const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  bx0 = by0 = S; bx1 = by1 = -1;
  depth++; T = tmp; fn(); T = up; depth--;
  if (bx1 < 0) { [bx0, by0, bx1, by1] = keep; return null; }
  const x = Math.max(0, bx0 - 1), y = Math.max(0, by0 - 1);
  const w = Math.min(S - 1, bx1 + 1) - x + 1, h = Math.min(S - 1, by1 + 1) - y + 1;
  const d = new Uint32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = (y + j) * S + x + i;
    let c = tmp[p];
    if (!c && ol !== 0) {
      const n = tmp[p + S] || 0, m = tmp[p - 1] || tmp[p + 1] || tmp[p - S] || 0;
      if (n || m) c = ol || (n ? ink(n, 0.3) : ink(m, 0.18));
    }
    d[j * w + i] = c;
  }
  for (let j = y; j < y + h; j++) tmp.fill(0, j * S + x, j * S + x + w);
  [bx0, by0, bx1, by1] = keep;
  return { x, y, w, h, d };
}
// 部品を重ねる。dx,dy は設計座標でのずれ
function put(s, dx = 0, dy = 0) {
  if (!s) return;
  const ox = s.x + Math.round(dx * Z), oy = s.y + Math.round(dy * Z);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const c = s.d[j * s.w + i];
    if (c) set(ox + i, oy + j, c);
  }
}
function part(fn, ol) { put(spr(fn, ol)); }
function rect(x, y, w, h, c) {
  area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) =>
    lx >= x - 0.5 && lx < x + w - 0.5 && ly >= y - 0.5 && ly < y + h - 0.5 ? (typeof c === "function" ? c(lx, ly, X, Y) : c) : 0);
}
// 楕円。m が質感なら左上光源の球面陰影、数値なら単色
function ell(cx, cy, rx, ry, m, bias = 0) {
  area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof m === "number") return m;
    let v = lt(nx, ny, Math.sqrt(1 - d)) + bias;
    if (d > 0.6 && nx + ny > 0.75) v += 0.1;
    return pick(m, v, X, Y);
  });
}
// 面取りした角丸の板
function box(x, y, w, h, m, r = 1, bias = 0, b = 1.1) {
  const cx = x - 0.5 + w / 2, cy = y - 0.5 + h / 2, hw = w / 2 - r, hh = h / 2 - r;
  area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) => {
    const ax = Math.abs(lx - cx) - hw, ay = Math.abs(ly - cy) - hh;
    const qx = ax > 0 ? ax : 0, qy = ay > 0 ? ay : 0, q = Math.hypot(qx, qy);
    const d = q + Math.min(Math.max(ax, ay), 0) - r;
    if (d > 0) return 0;
    let v = 0.56 - (lx - cx) / w * 0.16 - (ly - cy) / h * 0.2 + bias;
    if (d > -b) {
      let nx, ny;
      if (q > 0) { nx = qx / q * Math.sign(lx - cx); ny = qy / q * Math.sign(ly - cy); }
      else if (ax > ay) { nx = Math.sign(lx - cx); ny = 0; }
      else { nx = 0; ny = Math.sign(ly - cy); }
      v -= nx * 0.24 + ny * 0.32;
    }
    return pick(m, v, X, Y);
  });
}
// 多角形。縁から b の幅を面取り陰影にする
function poly(p, m, v = 0.55, b = 1) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, ar = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[i], n = p[(i + 1) % p.length];
    x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    ar += q[0] * n[1] - n[0] * q[1];
  }
  const dir = ar > 0 ? 1 : -1;
  const E = p.map((q, i) => {
    const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy) || 1;
    return [q[0], q[1], dx, dy, L * L, dy / L * dir, -dx / L * dir, n[1]];
  });
  area(x0, y0, x1, y1, (lx, ly, X, Y) => {
    let ins = false, best = 1e9, nx = 0, ny = 0;
    for (const e of E) {
      if ((e[1] > ly) !== (e[7] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) ins = !ins;
      const t = cl(((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / e[4]);
      const d = Math.hypot(e[0] + e[2] * t - lx, e[1] + e[3] * t - ly);
      if (d < best) { best = d; nx = e[5]; ny = e[6]; }
    }
    if (!ins) return 0;
    let s = typeof v === "function" ? v(lx, ly, X, Y) : v - (lx - (x0 + x1) / 2) / (x1 - x0 + 1) * 0.12 - (ly - (y0 + y1) / 2) / (y1 - y0 + 1) * 0.16;
    if (best < b) s -= nx * 0.2 + ny * 0.28;
    return pick(m, s, X, Y);
  });
}
// 太さの変わる丸棒
function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
  const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
  area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
    const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2);
    const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
    if (d2 > r * r) return 0;
    if (typeof m === "number") return m;
    return pick(m, lt(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) + bias, X, Y);
  });
}
// 画素幅 w の細い線
function line(x0, y0, x1, y1, c, w = 1) {
  const ax = (x0 + 2.5) * Z, ay = (y0 + 2.5) * Z, bx = (x1 + 2.5) * Z, by = (y1 + 2.5) * Z;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), o = w / 2;
  for (let i = 0; i <= n; i++) {
    const X = Math.round(ax + (bx - ax) * i / n - o), Y = Math.round(ay + (by - ay) * i / n - o);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c);
  }
}
function dot(x, y, c, w = 2) {
  const X = Math.round((x + 2.5) * Z - w / 2), Y = Math.round((y + 2.5) * Z - w / 2);
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, c);
}
function star(x, y, r, c = hex("#fff3a8"), c2 = hex("#ffd447")) {
  const X = Math.round((x + 2.5) * Z), Y = Math.round((y + 2.5) * Z), R = Math.round(r * Z) + 1, w = hex("#ffffff");
  for (let k = 1; k <= R; k++) {
    const col = k > R * 0.6 ? c2 : c;
    set(X - k, Y, col); set(X + k, Y, col); set(X, Y - k, col); set(X, Y + k, col);
  }
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(X + i, Y + j, i && j ? c : w);
}
function wrap(v) { return v - Math.floor(v); }

const IRON = mat("06120f 0c211e 14352f 205046 347061 62a08a b4d8c4", "metal");
const GLD = mat("4a2a08 7a4a10 b97a17 eaaa22 ffd447 fff3a8 ffffff", "brush");
const WHT = mat("7d7694 c4bfd2 e4e0ea f7f4f4 ffffff");
const GRY = mat("333749 525a70 7b859c a9b3c6 dbe2ee");
const RED = mat("3e0814 94192c cc2a34 ee4b41 ff8a6a");
const NAV = mat("0e1030 181c48 262d68 39468c 6070b4", "gloss");
const STM = mat("9aa0bc c4c6da e4e4ee f7f5f8 ffffff");
const K = hex("#251728");

// 縦の円柱（左寄りに光の筋）
function cyl(x, y, w, h, m) {
  rect(x, y, w, h, (lx, ly, X, Y) => {
    const n = (lx - (x - 0.5)) / w * 2 - 1;
    return pick(m, lt(n * 0.95, 0, Math.sqrt(1 - n * n * 0.9)) + (Math.abs(n + 0.45) < 0.1 ? 0.18 : 0), X, Y);
  });
}
const base = spr(() => {
  box(23, 62, 26, 5, IRON);
  box(26, 57, 20, 5, IRON);
  rect(27, 61, 18, 1, GLD.r[18]);
});
const pole = spr(() => {
  cyl(29, 40, 14, 17, IRON);
  for (const x of [30.5, 33, 39, 41.5]) line(x, 41, x, 55.5, IRON.r[6], 1);
  cyl(28, 54, 16, 2.5, GLD);
});
const glass = spr(() => {
  box(31.5, 42.5, 9, 13, NAV, 1.5, -0.05);
  line(36, 43, 36, 54, GLD.r[14], 1);
}, GLD.r[20]);
const collar = spr(() => {
  box(27, 38, 18, 3, GLD);
  for (let x = 29; x < 44; x += 3) dot(x, 39, GLD.r[8], 2);
});
const head = spr(() => {
  poly([[19, 21], [24, 19], [24, 38], [19, 36]], IRON, 0.62);
  poly([[53, 21], [48, 19], [48, 38], [53, 36]], IRON, 0.3);
  box(24, 19, 25, 19, IRON, 1.2);
  for (const [a, b] of [[26, 21], [46.5, 21], [26, 35.5], [46.5, 35.5]]) ell(a, b, 0.9, 0.9, GLD);
});
const face = spr(() => {
  ell(21.5, 28, 1.8, 6.2, GLD); ell(21.5, 28, 1.1, 5.2, WHT, 0.1);
  ell(50.5, 28, 1.8, 6.2, GLD, -0.2); ell(50.5, 28, 1.1, 5.2, WHT, -0.05);
  line(21.5, 28, 21.5, 24, K, 1); line(50.5, 28, 50.5, 32, K, 1);
});
const dial = spr(() => {
  ell(36, 28.5, 9, 9, GLD);
  ell(36, 28.5, 7.6, 7.6, GLD, -0.35);
  ell(36, 28.5, 7, 7, WHT, 0.2);
  for (let i = 0; i < 60; i++) {
    const a = i * TAU / 60, s = Math.sin(a), c = Math.cos(a);
    if (i % 15 === 0) line(36 + 4.8 * s, 28.5 - 4.8 * c, 36 + 6.3 * s, 28.5 - 6.3 * c, K, 2);
    else if (i % 5 === 0) line(36 + 5.4 * s, 28.5 - 5.4 * c, 36 + 6.3 * s, 28.5 - 6.3 * c, K, 1);
    else dot(36 + 6.2 * s, 28.5 - 6.2 * c, GRY.r[18], 1);
  }
});
const roof = spr(() => {
  poly([[18, 19], [54, 19], [44, 12], [28, 12]], IRON, (lx, ly) => (lx < 31 ? 0.66 : lx > 43 ? 0.3 : 0.48) + (Math.floor(lx / 2.2) % 2 ? 0.07 : -0.05));
  rect(18, 18, 37, 1.5, (lx, ly, X, Y) => pick(GLD, 0.75 - lx / 140, X, Y));
  rect(28, 12, 17, 1, GLD.r[22]);
  ell(36, 11, 4, 3, GLD);
  rect(35, 6, 2, 3, GLD.r[23]);
  ell(36, 6, 1.8, 1.8, GLD);
  for (const wx of [24, 47]) {
    cyl(wx - 1, 12, 4, 6, GLD);
    box(wx - 2, 11, 6, 2, GLD, 0.5, 0.15);
    dot(wx + 0.5, 11.5, K, 3);
  }
});

function scene(f, t) {
  put(base); put(pole); put(glass);
  const by = 46 + 3 * Math.sin(TAU * t);
  part(() => {
    ell(36, by, 2.4, 2.4, GLD);
    ell(36, 97 - by, 1.7, 1.7, GLD);
  });
  line(33, 43.5, 33, 48, hex("#a8dcff"), 2); line(34.3, 43.5, 34.3, 45, hex("#51a5ea"), 1);
  put(collar); put(head); put(face); put(dial);
  const a = TAU * t;
  part(() => {
    cap(36, 28.5, 36 + 5.4 * Math.sin(a), 28.5 - 5.4 * Math.cos(a), 0.55, 0.3, K);
    cap(36, 28.5, 32.6, 26.4, 0.8, 0.55, RED);
  }, 0);
  ell(36, 28.5, 1, 1, GLD);
  put(roof);
  for (const [wx, dir, ph] of [[24.5, -1, 0], [47.5, 1, 0.5]]) {
    for (let k = 0; k < 2; k++) {
      const p = wrap(t * 2 + ph + k * 0.5);
      const r = 1.4 + 3 * p * (p < 0.8 ? 1 : (1 - p) * 5);
      if (r < 1) continue;
      const x = wx + dir * (1 + 10 * p), y = 8.5 - 1.5 * p;
      part(() => {
        ell(x, y, r, r * 0.82, STM, 0.12);
        ell(x + r * 0.45, y + r * 0.2, r * 0.62, r * 0.55, STM, 0.08);
        ell(x - r * 0.35, y - r * 0.28, r * 0.55, r * 0.48, STM, 0.3);
      }, hex("#7b859c"));
    }
  }
  if (f % 12 < 6) star(31, 34, 1.3);
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % N) + N) % N;
  fb.fill(0);
  CL = null;
  scene(f, f / N);
  out.set(fb);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return steam_street_clock_hi;
},
function(){
const disaster_speaker_tower_hi = (() => {
// 防災放送塔　12fps・48コマ
const N = 48;
const S = 164, Z = S / 76, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const fb = new Uint32Array(S * S), pool = [];
let T = fb, depth = 0, CL = null, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
function hash(i, k = 0) {
  let h = Math.imul(i | 0, 374761393) + Math.imul(k | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vn(x, y) {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  const p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1);
  return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
}
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// 5色前後の指定色を32段の階調にする。kind は質感
function mat(cols, kind = "") {
  const src = cols.split(" ").map(s => parseInt(s, 16)), r = new Uint32Array(32);
  for (let i = 0; i < 32; i++) {
    const p = i / 31 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
    const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    r[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return { r, kind };
}
function tex(k, X, Y) {
  switch (k) {
    case "wood": { const g = Math.sin(Y * 1.05 + vn(X * 0.045, Y * 0.11) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X >> 2, Y) - 0.5) * 0.07; }
    case "woodv": { const g = Math.sin(X * 1.05 + vn(X * 0.11, Y * 0.045) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X, Y >> 2) - 0.5) * 0.07; }
    case "metal": return (hash(X, 7) - 0.5) * 0.07 + (hash(X, Y >> 3) - 0.5) * 0.045;
    case "brush": return (hash(7, Y) - 0.5) * 0.07 + (hash(X >> 3, Y) - 0.5) * 0.045;
    case "stone": { const h = hash(X, Y); return (vn(X * 0.16, Y * 0.16) - 0.5) * 0.2 + (h > 0.93 ? -0.14 : h < 0.05 ? 0.12 : 0); }
    case "cloth": return ((X + Y) % 3 === 0 ? -0.07 : (X - Y + 164) % 3 === 0 ? 0.04 : 0) + (hash(X, Y) - 0.5) * 0.05;
    case "leaf": { const n = vn(X * 0.33, Y * 0.33); return (n - 0.5) * 0.42 + (hash(X, Y) > 0.9 ? 0.14 : 0); }
    case "gloss": return 0;
    default: return (vn(X * 0.2, Y * 0.2) - 0.5) * 0.05 + (hash(X, Y) - 0.5) * 0.025;
  }
}
function pick(m, v, X, Y) {
  const k = ((v + tex(m.kind, X, Y) + (BY[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.045) * 31 + 0.5) | 0;
  return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
}
function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22); }
function set(X, Y, c) {
  if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
  if (CL && (X < CL[0] || Y < CL[1] || X > CL[2] || Y > CL[3])) return;
  T[Y * S + X] = c;
  if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
}
// 設計座標(16bit版と同じ座標系)の範囲を画素ごとに塗る
function area(x0, y0, x1, y1, fn) {
  const Xa = Math.max(0, Math.floor((x0 + 2.5) * Z - 0.5)), Xb = Math.min(S - 1, Math.ceil((x1 + 2.5) * Z));
  const Ya = Math.max(0, Math.floor((y0 + 2.5) * Z - 0.5)), Yb = Math.min(S - 1, Math.ceil((y1 + 2.5) * Z));
  for (let Y = Ya; Y <= Yb; Y++) for (let X = Xa; X <= Xb; X++) {
    const c = fn((X + 0.5) / Z - 2.5, (Y + 0.5) / Z - 2.5, X, Y);
    if (c) set(X, Y, c);
  }
}
function ink(c, k) {
  return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.85) << 8) | (24 + (c & 255) * k)) >>> 0;
}
// 描画内容を輪郭線つきの部品にする。ol=0 は輪郭なし
function spr(fn, ol) {
  const up = T, keep = [bx0, by0, bx1, by1];
  const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  bx0 = by0 = S; bx1 = by1 = -1;
  depth++; T = tmp; fn(); T = up; depth--;
  if (bx1 < 0) { [bx0, by0, bx1, by1] = keep; return null; }
  const x = Math.max(0, bx0 - 1), y = Math.max(0, by0 - 1);
  const w = Math.min(S - 1, bx1 + 1) - x + 1, h = Math.min(S - 1, by1 + 1) - y + 1;
  const d = new Uint32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = (y + j) * S + x + i;
    let c = tmp[p];
    if (!c && ol !== 0) {
      const n = tmp[p + S] || 0, m = tmp[p - 1] || tmp[p + 1] || tmp[p - S] || 0;
      if (n || m) c = ol || (n ? ink(n, 0.3) : ink(m, 0.18));
    }
    d[j * w + i] = c;
  }
  for (let j = y; j < y + h; j++) tmp.fill(0, j * S + x, j * S + x + w);
  [bx0, by0, bx1, by1] = keep;
  return { x, y, w, h, d };
}
// 部品を重ねる。dx,dy は設計座標でのずれ
function put(s, dx = 0, dy = 0) {
  if (!s) return;
  const ox = s.x + Math.round(dx * Z), oy = s.y + Math.round(dy * Z);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const c = s.d[j * s.w + i];
    if (c) set(ox + i, oy + j, c);
  }
}
function part(fn, ol) { put(spr(fn, ol)); }
function rect(x, y, w, h, c) {
  area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) =>
    lx >= x - 0.5 && lx < x + w - 0.5 && ly >= y - 0.5 && ly < y + h - 0.5 ? (typeof c === "function" ? c(lx, ly, X, Y) : c) : 0);
}
// 楕円。m が質感なら左上光源の球面陰影、数値なら単色
function ell(cx, cy, rx, ry, m, bias = 0) {
  area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof m === "number") return m;
    let v = lt(nx, ny, Math.sqrt(1 - d)) + bias;
    if (d > 0.6 && nx + ny > 0.75) v += 0.1;
    return pick(m, v, X, Y);
  });
}
// 面取りした角丸の板
function box(x, y, w, h, m, r = 1, bias = 0, b = 1.1) {
  const cx = x - 0.5 + w / 2, cy = y - 0.5 + h / 2, hw = w / 2 - r, hh = h / 2 - r;
  area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) => {
    const ax = Math.abs(lx - cx) - hw, ay = Math.abs(ly - cy) - hh;
    const qx = ax > 0 ? ax : 0, qy = ay > 0 ? ay : 0, q = Math.hypot(qx, qy);
    const d = q + Math.min(Math.max(ax, ay), 0) - r;
    if (d > 0) return 0;
    let v = 0.56 - (lx - cx) / w * 0.16 - (ly - cy) / h * 0.2 + bias;
    if (d > -b) {
      let nx, ny;
      if (q > 0) { nx = qx / q * Math.sign(lx - cx); ny = qy / q * Math.sign(ly - cy); }
      else if (ax > ay) { nx = Math.sign(lx - cx); ny = 0; }
      else { nx = 0; ny = Math.sign(ly - cy); }
      v -= nx * 0.24 + ny * 0.32;
    }
    return pick(m, v, X, Y);
  });
}
// 多角形。縁から b の幅を面取り陰影にする
function poly(p, m, v = 0.55, b = 1) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, ar = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[i], n = p[(i + 1) % p.length];
    x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    ar += q[0] * n[1] - n[0] * q[1];
  }
  const dir = ar > 0 ? 1 : -1;
  const E = p.map((q, i) => {
    const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy) || 1;
    return [q[0], q[1], dx, dy, L * L, dy / L * dir, -dx / L * dir, n[1]];
  });
  area(x0, y0, x1, y1, (lx, ly, X, Y) => {
    let ins = false, best = 1e9, nx = 0, ny = 0;
    for (const e of E) {
      if ((e[1] > ly) !== (e[7] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) ins = !ins;
      const t = cl(((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / e[4]);
      const d = Math.hypot(e[0] + e[2] * t - lx, e[1] + e[3] * t - ly);
      if (d < best) { best = d; nx = e[5]; ny = e[6]; }
    }
    if (!ins) return 0;
    let s = typeof v === "function" ? v(lx, ly, X, Y) : v - (lx - (x0 + x1) / 2) / (x1 - x0 + 1) * 0.12 - (ly - (y0 + y1) / 2) / (y1 - y0 + 1) * 0.16;
    if (best < b) s -= nx * 0.2 + ny * 0.28;
    return pick(m, s, X, Y);
  });
}
// 太さの変わる丸棒
function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
  const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
  area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
    const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2);
    const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
    if (d2 > r * r) return 0;
    if (typeof m === "number") return m;
    return pick(m, lt(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) + bias, X, Y);
  });
}
// 画素幅 w の細い線
function line(x0, y0, x1, y1, c, w = 1) {
  const ax = (x0 + 2.5) * Z, ay = (y0 + 2.5) * Z, bx = (x1 + 2.5) * Z, by = (y1 + 2.5) * Z;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), o = w / 2;
  for (let i = 0; i <= n; i++) {
    const X = Math.round(ax + (bx - ax) * i / n - o), Y = Math.round(ay + (by - ay) * i / n - o);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c);
  }
}
function dot(x, y, c, w = 2) {
  const X = Math.round((x + 2.5) * Z - w / 2), Y = Math.round((y + 2.5) * Z - w / 2);
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, c);
}
function wrap(v) { return v - Math.floor(v); }

const GRY = mat("262a3c 333749 525a70 7b859c a9b3c6 dbe2ee f6f9ff", "metal");
const CON = mat("333749 525a70 7b859c a9b3c6 dbe2ee", "stone");
const SLV = mat("333a58 4a5272 7a86a8 aab8d4 d6e2f4 ffffff", "brush");
const RED = mat("3e0814 94192c cc2a34 ee4b41 ff8a6a");
const ORG = ["#b74a18", "#ea701c", "#ff9a30", "#ffc766"].map(hex);
const K = hex("#251728");

function cyl(x, y, w, h, m) {
  rect(x, y, w, h, (lx, ly, X, Y) => {
    const n = (lx - (x - 0.5)) / w * 2 - 1;
    return pick(m, lt(n * 0.95, 0, Math.sqrt(1 - n * n * 0.9)), X, Y);
  });
}
const foot = spr(() => {
  box(25, 62, 22, 5, CON); box(30, 58, 12, 4, CON);
  for (const x of [28, 44]) ell(x, 64, 1, 1, SLV);
});
const pole = spr(() => {
  cyl(33, 12, 6, 46, GRY);
  for (let y = 34; y < 56; y += 5) { rect(33, y, 6, 0.6, GRY.r[9]); rect(33, y + 0.6, 6, 0.5, GRY.r[26]); }
});
const cabinet = spr(() => {
  box(31, 43, 10, 10, SLV);
  box(32.8, 44.6, 6.6, 3.6, GRY, 0.5, -0.3);
  for (let y = 45.3; y < 48; y += 0.9) line(33.5, y, 38.5, y, GRY.r[5], 1);
  dot(32, 51.5, GRY.r[6], 2); dot(40, 51.5, GRY.r[6], 2);
});
const top = spr(() => {
  cap(36, 4, 36, 13, 0.55, 0.55, GRY);
  ell(36, 5, 1.7, 1.7, RED);
  poly([[33, 17], [39, 17], [43, 9], [29, 9]], GRY, lx => lx < 33 ? 0.62 : lx > 39 ? 0.3 : 0.46);
  ell(36, 9.5, 7, 2, SLV);
  ell(36, 10, 4.2, 1, GRY, -0.5);
});
const horns = [-1, 1].map(s => spr(() => {
  const X = d => 36 + s * d;
  box(s < 0 ? 28 : 39, 21, 6, 4, GRY);
  poly([[X(7), 20], [X(17), 13], [X(17), 33], [X(7), 26]], SLV, (lx, ly) => 0.82 - (ly - 14) / 20 * 0.62 + (Math.abs(lx - X(12)) < 0.45 ? -0.16 : 0));
  ell(X(17), 23, 3.3, 10.6, SLV, s < 0 ? 0.15 : -0.05);
  ell(X(17.3), 23, 2.2, 8.2, GRY, -0.35);
  ell(X(17.3), 23, 1.1, 3.6, K);
  ell(X(17.1), 22.3, 0.6, 2, SLV, -0.1);
  rect(X(9) - 0.2, 20.4, 1.1, 6.2, RED.r[18]);
}));
const front = spr(() => {
  box(30, 17, 12, 13, GRY, 1.5);
  ell(36, 24, 8.6, 8.6, SLV);
  ell(36, 24, 6.4, 6.4, GRY, -0.3);
  ell(36, 24.5, 4.8, 4.8, GRY, -0.5);
  for (let i = 0; i < 8; i++) dot(36 + 7.4 * Math.cos(i * TAU / 8 + 0.4), 24 + 7.4 * Math.sin(i * TAU / 8 + 0.4), GRY.r[8], 2);
});
const rails = spr(() => {
  box(28, 33, 16, 3, GRY);
  for (let x = 29; x < 44; x += 4) rect(x, 35.5, 1, 3.5, GRY.r[20]);
  rect(29, 39, 14, 1, GRY.r[15]);
});

function scene(f, t) {
  for (let k = 0; k < 3; k++) {
    const r = 4 + k * 4.5;
    if (wrap(t * 2 - k * 0.16) >= 0.6) continue;
    const hot = wrap(t * 3 - k / 3) < 0.5;
    for (const s of [-1, 1]) {
      for (let a = -0.85; a <= 0.85; a += 0.025) {
        const c = Math.cos(a), x = 36 + s * (17 + c * r), y = 23 + Math.sin(a) * (r + 2);
        const taper = Math.abs(a) < 0.65 ? 2 : 1;
        dot(x, y, hot && Math.abs(a) < 0.35 ? ORG[3] : ORG[2], taper + 1);
        dot(x + s * 0.9, y, ORG[1], taper);
        if (Math.abs(a) < 0.5) dot(x + s * 1.5, y, ORG[0], 1);
      }
    }
  }
  put(foot); put(pole); put(cabinet);
  dot(34, 50, f % 16 < 8 ? hex("#aee372") : hex("#22673a"), 4);
  dot(37.5, 50, RED.r[22], 4);
  put(top);
  const shake = f % 4 < 2 && wrap(t * 2) < 0.6 ? 1 : 0;
  put(horns[0], -shake * 0.6); put(horns[1], shake * 0.6);
  put(front);
  part(() => ell(36, 24, 2.5 + shake * 0.5, 2.5 + shake * 0.5, SLV));
  put(rails);
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % N) + N) % N;
  fb.fill(0);
  CL = null;
  scene(f, f / N);
  out.set(fb);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return disaster_speaker_tower_hi;
},
function(){
const kataka_push_cart_hi = (() => {
// カタカタ押し車　12fps・48コマ
const N = 48;
const S = 164, Z = S / 76, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const fb = new Uint32Array(S * S), pool = [];
let T = fb, depth = 0, CL = null, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
function hash(i, k = 0) {
  let h = Math.imul(i | 0, 374761393) + Math.imul(k | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vn(x, y) {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  const p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1);
  return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
}
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// 5色前後の指定色を32段の階調にする。kind は質感
function mat(cols, kind = "") {
  const src = cols.split(" ").map(s => parseInt(s, 16)), r = new Uint32Array(32);
  for (let i = 0; i < 32; i++) {
    const p = i / 31 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
    const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    r[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return { r, kind };
}
function tex(k, X, Y) {
  switch (k) {
    case "wood": { const g = Math.sin(Y * 1.05 + vn(X * 0.045, Y * 0.11) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X >> 2, Y) - 0.5) * 0.07; }
    case "woodv": { const g = Math.sin(X * 1.05 + vn(X * 0.11, Y * 0.045) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X, Y >> 2) - 0.5) * 0.07; }
    case "metal": return (hash(X, 7) - 0.5) * 0.07 + (hash(X, Y >> 3) - 0.5) * 0.045;
    case "brush": return (hash(7, Y) - 0.5) * 0.07 + (hash(X >> 3, Y) - 0.5) * 0.045;
    case "stone": { const h = hash(X, Y); return (vn(X * 0.16, Y * 0.16) - 0.5) * 0.2 + (h > 0.93 ? -0.14 : h < 0.05 ? 0.12 : 0); }
    case "cloth": return ((X + Y) % 3 === 0 ? -0.07 : (X - Y + 164) % 3 === 0 ? 0.04 : 0) + (hash(X, Y) - 0.5) * 0.05;
    case "leaf": { const n = vn(X * 0.33, Y * 0.33); return (n - 0.5) * 0.42 + (hash(X, Y) > 0.9 ? 0.14 : 0); }
    case "gloss": return 0;
    default: return (vn(X * 0.2, Y * 0.2) - 0.5) * 0.05 + (hash(X, Y) - 0.5) * 0.025;
  }
}
function pick(m, v, X, Y) {
  const k = ((v + tex(m.kind, X, Y) + (BY[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.045) * 31 + 0.5) | 0;
  return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
}
function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22); }
function set(X, Y, c) {
  if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
  if (CL && (X < CL[0] || Y < CL[1] || X > CL[2] || Y > CL[3])) return;
  T[Y * S + X] = c;
  if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
}
// 設計座標(16bit版と同じ座標系)の範囲を画素ごとに塗る
function area(x0, y0, x1, y1, fn) {
  const Xa = Math.max(0, Math.floor((x0 + 2.5) * Z - 0.5)), Xb = Math.min(S - 1, Math.ceil((x1 + 2.5) * Z));
  const Ya = Math.max(0, Math.floor((y0 + 2.5) * Z - 0.5)), Yb = Math.min(S - 1, Math.ceil((y1 + 2.5) * Z));
  for (let Y = Ya; Y <= Yb; Y++) for (let X = Xa; X <= Xb; X++) {
    const c = fn((X + 0.5) / Z - 2.5, (Y + 0.5) / Z - 2.5, X, Y);
    if (c) set(X, Y, c);
  }
}
function ink(c, k) {
  return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.85) << 8) | (24 + (c & 255) * k)) >>> 0;
}
// 描画内容を輪郭線つきの部品にする。ol=0 は輪郭なし
function spr(fn, ol) {
  const up = T, keep = [bx0, by0, bx1, by1];
  const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  bx0 = by0 = S; bx1 = by1 = -1;
  depth++; T = tmp; fn(); T = up; depth--;
  if (bx1 < 0) { [bx0, by0, bx1, by1] = keep; return null; }
  const x = Math.max(0, bx0 - 1), y = Math.max(0, by0 - 1);
  const w = Math.min(S - 1, bx1 + 1) - x + 1, h = Math.min(S - 1, by1 + 1) - y + 1;
  const d = new Uint32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = (y + j) * S + x + i;
    let c = tmp[p];
    if (!c && ol !== 0) {
      const n = tmp[p + S] || 0, m = tmp[p - 1] || tmp[p + 1] || tmp[p - S] || 0;
      if (n || m) c = ol || (n ? ink(n, 0.3) : ink(m, 0.18));
    }
    d[j * w + i] = c;
  }
  for (let j = y; j < y + h; j++) tmp.fill(0, j * S + x, j * S + x + w);
  [bx0, by0, bx1, by1] = keep;
  return { x, y, w, h, d };
}
// 部品を重ねる。dx,dy は設計座標でのずれ
function put(s, dx = 0, dy = 0) {
  if (!s) return;
  const ox = s.x + Math.round(dx * Z), oy = s.y + Math.round(dy * Z);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const c = s.d[j * s.w + i];
    if (c) set(ox + i, oy + j, c);
  }
}
function part(fn, ol) { put(spr(fn, ol)); }
function rect(x, y, w, h, c) {
  area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) =>
    lx >= x - 0.5 && lx < x + w - 0.5 && ly >= y - 0.5 && ly < y + h - 0.5 ? (typeof c === "function" ? c(lx, ly, X, Y) : c) : 0);
}
// 楕円。m が質感なら左上光源の球面陰影、数値なら単色
function ell(cx, cy, rx, ry, m, bias = 0) {
  area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof m === "number") return m;
    let v = lt(nx, ny, Math.sqrt(1 - d)) + bias;
    if (d > 0.6 && nx + ny > 0.75) v += 0.1;
    return pick(m, v, X, Y);
  });
}
// 面取りした角丸の板
function box(x, y, w, h, m, r = 1, bias = 0, b = 1.1) {
  const cx = x - 0.5 + w / 2, cy = y - 0.5 + h / 2, hw = w / 2 - r, hh = h / 2 - r;
  area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) => {
    const ax = Math.abs(lx - cx) - hw, ay = Math.abs(ly - cy) - hh;
    const qx = ax > 0 ? ax : 0, qy = ay > 0 ? ay : 0, q = Math.hypot(qx, qy);
    const d = q + Math.min(Math.max(ax, ay), 0) - r;
    if (d > 0) return 0;
    let v = 0.56 - (lx - cx) / w * 0.16 - (ly - cy) / h * 0.2 + bias;
    if (d > -b) {
      let nx, ny;
      if (q > 0) { nx = qx / q * Math.sign(lx - cx); ny = qy / q * Math.sign(ly - cy); }
      else if (ax > ay) { nx = Math.sign(lx - cx); ny = 0; }
      else { nx = 0; ny = Math.sign(ly - cy); }
      v -= nx * 0.24 + ny * 0.32;
    }
    return pick(m, v, X, Y);
  });
}
// 多角形。縁から b の幅を面取り陰影にする
function poly(p, m, v = 0.55, b = 1) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, ar = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[i], n = p[(i + 1) % p.length];
    x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    ar += q[0] * n[1] - n[0] * q[1];
  }
  const dir = ar > 0 ? 1 : -1;
  const E = p.map((q, i) => {
    const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy) || 1;
    return [q[0], q[1], dx, dy, L * L, dy / L * dir, -dx / L * dir, n[1]];
  });
  area(x0, y0, x1, y1, (lx, ly, X, Y) => {
    let ins = false, best = 1e9, nx = 0, ny = 0;
    for (const e of E) {
      if ((e[1] > ly) !== (e[7] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) ins = !ins;
      const t = cl(((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / e[4]);
      const d = Math.hypot(e[0] + e[2] * t - lx, e[1] + e[3] * t - ly);
      if (d < best) { best = d; nx = e[5]; ny = e[6]; }
    }
    if (!ins) return 0;
    let s = typeof v === "function" ? v(lx, ly, X, Y) : v - (lx - (x0 + x1) / 2) / (x1 - x0 + 1) * 0.12 - (ly - (y0 + y1) / 2) / (y1 - y0 + 1) * 0.16;
    if (best < b) s -= nx * 0.2 + ny * 0.28;
    return pick(m, s, X, Y);
  });
}
// 太さの変わる丸棒
function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
  const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
  area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
    const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2);
    const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
    if (d2 > r * r) return 0;
    if (typeof m === "number") return m;
    return pick(m, lt(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) + bias, X, Y);
  });
}
// 画素幅 w の細い線
function line(x0, y0, x1, y1, c, w = 1) {
  const ax = (x0 + 2.5) * Z, ay = (y0 + 2.5) * Z, bx = (x1 + 2.5) * Z, by = (y1 + 2.5) * Z;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), o = w / 2;
  for (let i = 0; i <= n; i++) {
    const X = Math.round(ax + (bx - ax) * i / n - o), Y = Math.round(ay + (by - ay) * i / n - o);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c);
  }
}
function dot(x, y, c, w = 2) {
  const X = Math.round((x + 2.5) * Z - w / 2), Y = Math.round((y + 2.5) * Z - w / 2);
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, c);
}

const RED = mat("3e0814 5e1022 94192c cc2a34 ee4b41 ff8a6a ffd0bc", "");
const GLD = mat("6a3c0c 7a4a10 b97a17 eaaa22 ffd447 fff3a8 ffffff");
const FEA = mat("7a4a10 b97a17 eaaa22 ffd447 ffe776 fff7c0", "leaf");
const ORG = mat("5e2010 b74a18 ea701c ff9a30 ffc766");
const WOD = mat("2e140e 4a2418 754024 a26030 cb8a47 efbb72 ffe0a8", "wood");
const TAN = mat("8a5c3c bb8a58 dfb47c f4d6a0 fff0cc", "wood");
const K = hex("#251728"), W = hex("#ffffff"), PNK = hex("#ee7ea0"), MO = hex("#7b859c");

const backW = spr(() => { for (const wx of [23, 56]) { ell(wx, 55, 7, 7, WOD, -0.3); ell(wx, 55, 4.8, 4.8, WOD, -0.45); } });
const handle = spr(() => {
  cap(18, 47, 8, 18, 1.9, 1.9, RED);
});
const grip = spr(() => {
  cap(4.5, 18, 15, 14, 2.4, 2.4, RED, 0.05);
  ell(4.8, 18, 2.7, 2.7, GLD); ell(15, 14, 2.7, 2.7, GLD);
});
const deck = spr(() => {
  box(13, 45, 53, 8, WOD, 1.5, 0.08);
  line(15, 48, 63, 48, WOD.r[7], 1); line(15, 48.6, 63, 48.6, WOD.r[25], 1);
  for (let x = 20; x < 62; x += 11) rect(x, 50, 5, 0.8, WOD.r[23]);
  for (const x of [15.5, 63]) { ell(x, 46.5, 0.9, 0.9, GLD); ell(x, 50.8, 0.9, 0.9, GLD); }
});
const ducks = [27, 48].map(dx => ({
  dx,
  body: spr(() => {
    poly([[dx - 8, 32.5], [dx - 3, 37], [dx - 7.5, 42]], FEA, 0.5);
    ell(dx, 39, 9, 6.6, FEA, 0.03);
  }),
  wing: spr(() => {
    ell(dx - 2, 39, 4.8, 3.2, FEA, -0.14);
    for (let i = 0; i < 3; i++) line(dx - 5.5 + i, 39.5 + i * 0.7, dx - 0.5 + i, 40 + i * 0.6, FEA.r[9], 1);
  })
}));
const hubs = [21, 54].map(wx => spr(() => {
  ell(wx, 58, 8.6, 8.6, RED);
  ell(wx, 58, 6.6, 6.6, RED, -0.35);
  ell(wx, 58, 5.8, 5.8, TAN, 0.1);
}));

function scene(f, t) {
  const spin = TAU * t * 2;
  put(backW); put(handle); put(grip); put(deck);
  ducks.forEach((d, i) => {
    const nod = Math.sin(spin + i * Math.PI), hx = 2 * nod, hy = Math.abs(nod), dx = d.dx;
    put(d.body); put(d.wing);
    part(() => {
      cap(dx + 3, 36, dx + 4 + hx, 29 + hy, 2.7, 2.5, FEA);
      ell(dx + 5 + hx, 27 + hy, 6, 5.6, FEA, 0.08);
    });
    part(() => {
      poly([[dx + 9 + hx, 26.8 + hy], [dx + 13 + hx, 27.8 + hy], [dx + 15.3 + hx, 29.3 + hy], [dx + 9 + hx, 32 + hy]], ORG, 0.6);
      line(dx + 9.5 + hx, 29.6 + hy, dx + 14 + hx, 29.6 + hy, ORG.r[5], 1);
    });
    ell(dx + 6.6 + hx, 26 + hy, 1.1, 1.6, K);
    dot(dx + 6.2 + hx, 25.2 + hy, W, 2);
    ell(dx + 4.6 + hx, 29.4 + hy, 1.4, 0.8, PNK);
    line(dx + 3 + hx, 21.8 + hy, dx + 1.5 + hx, 19.8 + hy, FEA.r[22], 2);
    line(dx + 3.8 + hx, 21.6 + hy, dx + 3.8 + hx, 19.6 + hy, FEA.r[25], 2);
  });
  [21, 54].forEach((wx, i) => {
    put(hubs[i]);
    for (let k = 0; k < 4; k++) {
      const a = spin / 2 + k * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
      cap(wx - 5.2 * c, 58 - 5.2 * s, wx + 5.2 * c, 58 + 5.2 * s, 0.5, 0.5, WOD, 0.05);
    }
    part(() => ell(wx, 58, 2.3, 2.3, GLD));
  });
  if (f % 12 < 6) { line(64, 40, 67, 37, MO, 2); line(65, 45, 68, 44, MO, 2); }
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % N) + N) % N;
  fb.fill(0);
  CL = null;
  scene(f, f / N);
  out.set(fb);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return kataka_push_cart_hi;
},
function(){
const magnet_fishing_game_hi = (() => {
// 磁石の魚釣り玩具　12fps・48コマ
const N = 48;
const S = 164, Z = S / 76, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const fb = new Uint32Array(S * S), pool = [];
let T = fb, depth = 0, CL = null, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
function hash(i, k = 0) {
  let h = Math.imul(i | 0, 374761393) + Math.imul(k | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vn(x, y) {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  const p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1);
  return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
}
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// 5色前後の指定色を32段の階調にする。kind は質感
function mat(cols, kind = "") {
  const src = cols.split(" ").map(s => parseInt(s, 16)), r = new Uint32Array(32);
  for (let i = 0; i < 32; i++) {
    const p = i / 31 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
    const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    r[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return { r, kind };
}
function tex(k, X, Y) {
  switch (k) {
    case "wood": { const g = Math.sin(Y * 1.05 + vn(X * 0.045, Y * 0.11) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X >> 2, Y) - 0.5) * 0.07; }
    case "woodv": { const g = Math.sin(X * 1.05 + vn(X * 0.11, Y * 0.045) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X, Y >> 2) - 0.5) * 0.07; }
    case "metal": return (hash(X, 7) - 0.5) * 0.07 + (hash(X, Y >> 3) - 0.5) * 0.045;
    case "brush": return (hash(7, Y) - 0.5) * 0.07 + (hash(X >> 3, Y) - 0.5) * 0.045;
    case "stone": { const h = hash(X, Y); return (vn(X * 0.16, Y * 0.16) - 0.5) * 0.2 + (h > 0.93 ? -0.14 : h < 0.05 ? 0.12 : 0); }
    case "cloth": return ((X + Y) % 3 === 0 ? -0.07 : (X - Y + 164) % 3 === 0 ? 0.04 : 0) + (hash(X, Y) - 0.5) * 0.05;
    case "leaf": { const n = vn(X * 0.33, Y * 0.33); return (n - 0.5) * 0.42 + (hash(X, Y) > 0.9 ? 0.14 : 0); }
    case "gloss": return 0;
    default: return (vn(X * 0.2, Y * 0.2) - 0.5) * 0.05 + (hash(X, Y) - 0.5) * 0.025;
  }
}
function pick(m, v, X, Y) {
  const k = ((v + tex(m.kind, X, Y) + (BY[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.045) * 31 + 0.5) | 0;
  return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
}
function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22); }
function set(X, Y, c) {
  if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
  if (CL && (X < CL[0] || Y < CL[1] || X > CL[2] || Y > CL[3])) return;
  T[Y * S + X] = c;
  if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
}
// 設計座標(16bit版と同じ座標系)の範囲を画素ごとに塗る
function area(x0, y0, x1, y1, fn) {
  const Xa = Math.max(0, Math.floor((x0 + 2.5) * Z - 0.5)), Xb = Math.min(S - 1, Math.ceil((x1 + 2.5) * Z));
  const Ya = Math.max(0, Math.floor((y0 + 2.5) * Z - 0.5)), Yb = Math.min(S - 1, Math.ceil((y1 + 2.5) * Z));
  for (let Y = Ya; Y <= Yb; Y++) for (let X = Xa; X <= Xb; X++) {
    const c = fn((X + 0.5) / Z - 2.5, (Y + 0.5) / Z - 2.5, X, Y);
    if (c) set(X, Y, c);
  }
}
function ink(c, k) {
  return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.85) << 8) | (24 + (c & 255) * k)) >>> 0;
}
// 描画内容を輪郭線つきの部品にする。ol=0 は輪郭なし
function spr(fn, ol) {
  const up = T, keep = [bx0, by0, bx1, by1];
  const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  bx0 = by0 = S; bx1 = by1 = -1;
  depth++; T = tmp; fn(); T = up; depth--;
  if (bx1 < 0) { [bx0, by0, bx1, by1] = keep; return null; }
  const x = Math.max(0, bx0 - 1), y = Math.max(0, by0 - 1);
  const w = Math.min(S - 1, bx1 + 1) - x + 1, h = Math.min(S - 1, by1 + 1) - y + 1;
  const d = new Uint32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = (y + j) * S + x + i;
    let c = tmp[p];
    if (!c && ol !== 0) {
      const n = tmp[p + S] || 0, m = tmp[p - 1] || tmp[p + 1] || tmp[p - S] || 0;
      if (n || m) c = ol || (n ? ink(n, 0.3) : ink(m, 0.18));
    }
    d[j * w + i] = c;
  }
  for (let j = y; j < y + h; j++) tmp.fill(0, j * S + x, j * S + x + w);
  [bx0, by0, bx1, by1] = keep;
  return { x, y, w, h, d };
}
// 部品を重ねる。dx,dy は設計座標でのずれ
function put(s, dx = 0, dy = 0) {
  if (!s) return;
  const ox = s.x + Math.round(dx * Z), oy = s.y + Math.round(dy * Z);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const c = s.d[j * s.w + i];
    if (c) set(ox + i, oy + j, c);
  }
}
function part(fn, ol) { put(spr(fn, ol)); }
// 楕円。m が質感なら左上光源の球面陰影、数値なら単色
function ell(cx, cy, rx, ry, m, bias = 0) {
  area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof m === "number") return m;
    let v = lt(nx, ny, Math.sqrt(1 - d)) + bias;
    if (d > 0.6 && nx + ny > 0.75) v += 0.1;
    return pick(m, v, X, Y);
  });
}
// 面取りした角丸の板
function box(x, y, w, h, m, r = 1, bias = 0, b = 1.1) {
  const cx = x - 0.5 + w / 2, cy = y - 0.5 + h / 2, hw = w / 2 - r, hh = h / 2 - r;
  area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) => {
    const ax = Math.abs(lx - cx) - hw, ay = Math.abs(ly - cy) - hh;
    const qx = ax > 0 ? ax : 0, qy = ay > 0 ? ay : 0, q = Math.hypot(qx, qy);
    const d = q + Math.min(Math.max(ax, ay), 0) - r;
    if (d > 0) return 0;
    let v = 0.56 - (lx - cx) / w * 0.16 - (ly - cy) / h * 0.2 + bias;
    if (d > -b) {
      let nx, ny;
      if (q > 0) { nx = qx / q * Math.sign(lx - cx); ny = qy / q * Math.sign(ly - cy); }
      else if (ax > ay) { nx = Math.sign(lx - cx); ny = 0; }
      else { nx = 0; ny = Math.sign(ly - cy); }
      v -= nx * 0.24 + ny * 0.32;
    }
    return pick(m, v, X, Y);
  });
}
// 多角形。縁から b の幅を面取り陰影にする
function poly(p, m, v = 0.55, b = 1) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, ar = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[i], n = p[(i + 1) % p.length];
    x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    ar += q[0] * n[1] - n[0] * q[1];
  }
  const dir = ar > 0 ? 1 : -1;
  const E = p.map((q, i) => {
    const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy) || 1;
    return [q[0], q[1], dx, dy, L * L, dy / L * dir, -dx / L * dir, n[1]];
  });
  area(x0, y0, x1, y1, (lx, ly, X, Y) => {
    let ins = false, best = 1e9, nx = 0, ny = 0;
    for (const e of E) {
      if ((e[1] > ly) !== (e[7] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) ins = !ins;
      const t = cl(((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / e[4]);
      const d = Math.hypot(e[0] + e[2] * t - lx, e[1] + e[3] * t - ly);
      if (d < best) { best = d; nx = e[5]; ny = e[6]; }
    }
    if (!ins) return 0;
    let s = typeof v === "function" ? v(lx, ly, X, Y) : v - (lx - (x0 + x1) / 2) / (x1 - x0 + 1) * 0.12 - (ly - (y0 + y1) / 2) / (y1 - y0 + 1) * 0.16;
    if (best < b) s -= nx * 0.2 + ny * 0.28;
    return pick(m, s, X, Y);
  });
}
// 太さの変わる丸棒
function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
  const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
  area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
    const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2);
    const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
    if (d2 > r * r) return 0;
    if (typeof m === "number") return m;
    return pick(m, lt(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) + bias, X, Y);
  });
}
// 画素幅 w の細い線
function line(x0, y0, x1, y1, c, w = 1) {
  const ax = (x0 + 2.5) * Z, ay = (y0 + 2.5) * Z, bx = (x1 + 2.5) * Z, by = (y1 + 2.5) * Z;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), o = w / 2;
  for (let i = 0; i <= n; i++) {
    const X = Math.round(ax + (bx - ax) * i / n - o), Y = Math.round(ay + (by - ay) * i / n - o);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c);
  }
}
function dot(x, y, c, w = 2) {
  const X = Math.round((x + 2.5) * Z - w / 2), Y = Math.round((y + 2.5) * Z - w / 2);
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, c);
}
function star(x, y, r, c = hex("#fff3a8"), c2 = hex("#ffd447")) {
  const X = Math.round((x + 2.5) * Z), Y = Math.round((y + 2.5) * Z), R = Math.round(r * Z) + 1, w = hex("#ffffff");
  for (let k = 1; k <= R; k++) {
    const col = k > R * 0.6 ? c2 : c;
    set(X - k, Y, col); set(X + k, Y, col); set(X, Y - k, col); set(X, Y + k, col);
  }
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(X + i, Y + j, i && j ? c : w);
}
function ease(v) { v = cl(v); return v * v * (3 - 2 * v); }

const BLU = mat("101c44 172a5c 23489a 2f73cc 51a5ea a8dcff e8f8ff");
const WAT = mat("172a5c 23489a 2568bc 2f80d4 51a5ea a8dcff", "gloss");
const RED = mat("5e1022 94192c cc2a34 ee4b41 ff8a6a ffd0bc", "cloth");
const GLD = mat("7a4a10 b97a17 eaaa22 ffd447 fff3a8", "cloth");
const GRN = mat("173f2c 22673a 369447 62bd50 aee372", "cloth");
const PNK = mat("8c2f5c c4507c ee7ea0 ffaec0 ffdbe2", "cloth");
const ORG = mat("7c2e14 b74a18 ea701c ff9a30 ffc766 ffe8b8", "cloth");
const SLV = mat("4a5272 7a86a8 aab8d4 d6e2f4 ffffff", "metal");
const WOD = mat("4a2418 754024 a26030 cb8a47 efbb72", "wood");
const GRP = mat("5e1022 94192c cc2a34 ee4b41 ff8a6a", "");
const K = hex("#251728"), W = hex("#ffffff"), THR = hex("#c4bfd2");

const pond = spr(() => {
  ell(34, 53, 29, 14, BLU, -0.3);
  ell(34, 49, 29, 14, BLU, 0.02);
  ell(34, 49.5, 25.6, 11.4, BLU, -0.45);
  area(9, 41, 59, 61, (lx, ly, X, Y) => {
    const nx = (lx - 34) / 24.4, ny = (ly - 51) / 9.8;
    if (nx * nx + ny * ny > 1) return 0;
    const sh = (lx - 34) / 24.4, top = (ly - 49.5) / 11.4;
    let v = 0.34 + (ly - 42) / 19 * 0.22 + (vn(lx * 0.3, ly * 0.8) - 0.5) * 0.14;
    if (sh * sh + ((ly - 52.6) / 10) ** 2 > 0.93) v -= 0.16;
    return pick(WAT, v, X, Y);
  });
  line(10, 45, 17, 40, BLU.r[29], 2); line(48, 37.3, 57, 42, BLU.r[27], 2);
  line(14, 58, 24, 62, BLU.r[24], 1);
});
function fish(x, y, m, dir, vert) {
  part(() => {
    if (vert) {
      poly([[x - 4.4, y + 11], [x, y + 5], [x + 4.4, y + 11], [x, y + 9.4]], m, 0.5);
      ell(x, y + 2, 4.1, 6, m);
      for (let j = 0; j < 3; j++) for (let i = -1; i <= 1; i++) dot(x + i * 1.6 + (j % 2) * 0.8, y + 2.4 + j * 1.5, m.r[25], 2);
      line(x - 2.6, y + 1.2, x + 2.6, y + 1.2, m.r[8], 1);
      ell(x, y - 3, 1.5, 1.1, SLV);
      ell(x - 1.4, y - 0.8, 1.1, 1.1, W); dot(x - 1.2, y - 0.8, K, 2);
    } else {
      poly([[x - dir * 10.2, y - 4.4], [x - dir * 4.5, y], [x - dir * 10.2, y + 4.4], [x - dir * 8.6, y]], m, 0.48);
      poly([[x - dir * 1.5, y - 3], [x - dir * 4, y - 6], [x + dir * 2.5, y - 3.4]], m, 0.42, 0.5);
      ell(x, y, 7.1, 4.1, m);
      for (let j = -1; j <= 1; j++) for (let i = 0; i < 3; i++) {
        const sx = x - dir * (3.6 - i * 1.9) + (j ? 0.6 : 0), sy = y + j * 1.7;
        line(sx, sy - 0.6, sx - dir * 0.6, sy, m.r[24], 1); line(sx - dir * 0.6, sy, sx, sy + 0.6, m.r[10], 1);
      }
      line(x + dir * 2, y - 2.6, x + dir * 2, y + 2.6, m.r[7], 1);
      ell(x + dir * 4, y - 0.8, 1.2, 1.2, W); dot(x + dir * 4.3, y - 0.8, K, 2);
      ell(x + dir * 6.3, y + 0.6, 0.9, 0.9, SLV);
    }
  });
}
const rod = spr(() => {
  cap(66, 33, 47, 7, 1.1, 0.8, WOD);
  cap(66, 33, 60, 24.8, 2.2, 1.9, GRP);
  for (let i = 1; i < 6; i++) line(66.8 - i * 1, 30.6 - i * 1.36, 64.8 - i * 1, 32.2 - i * 1.36, GRP.r[6], 1);
  ell(47, 7, 1.2, 1.2, SLV);
});

function scene(f, t) {
  put(pond);
  for (let i = 0; i < 5; i++) {
    const x = 16 + i * 9, y = 47 + (i % 2) * 8 + Math.sin(TAU * t * 2 + i);
    line(x - 2.4, y, x + 2.4, y, BLU.r[26], 1); line(x - 1, y + 1, x + 1, y + 1, BLU.r[21], 1);
  }
  const wob = i => Math.sin(TAU * t + i * 2);
  fish(21 + wob(1), 47, RED, 1);
  fish(44 + wob(2), 45, GLD, -1);
  fish(20 - wob(3), 56, GRN, -1);
  fish(47 + wob(4), 55, PNK, 1);
  const caught = f >= 10 && f < 38;
  let my;
  if (f < 10) my = 22 + 22 * ease(f / 10);
  else if (f < 22) my = 44 - 24 * ease((f - 10) / 12);
  else if (f < 32) my = 20;
  else if (f < 40) my = 20 + 24 * ease((f - 32) / 8);
  else my = 44 - 22 * ease((f - 40) / 8);
  const sw = caught && f >= 18 && f < 32 ? 2.5 * Math.sin((f - 18) * Math.PI / 4) : 0;
  const mx = 34 + sw;
  if (caught) fish(mx, my + 6, ORG, 1, true); else fish(34, 50, ORG, 1);
  put(rod);
  line(47, 7, 34, 8, hex("#e4e0ea"), 1);
  line(34, 8, mx, my - 3, THR, 1);
  part(() => {
    box(mx - 3, my - 3.2, 7, 3.6, GRP, 1.6, 0.05);
    box(mx - 3, my - 0.6, 2.2, 3, GRP, 0.2); box(mx + 1.8, my - 0.6, 2.2, 3, GRP, 0.2);
    box(mx - 3, my + 2.2, 2.2, 2, SLV, 0.2, 0.15); box(mx + 1.8, my + 2.2, 2.2, 2, SLV, 0.2, 0.15);
  });
  if (f >= 10 && f < 18) { star(mx - 9, my + 3, 2); star(mx + 9, my + 1, 2); }
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % N) + N) % N;
  fb.fill(0);
  CL = null;
  scene(f, f / N);
  out.set(fb);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return magnet_fishing_game_hi;
},
function(){
const push_puppet_hi = (() => {
// くにゃくにゃ人形　12fps・48コマ
const N = 48;
const S = 164, Z = S / 76, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const fb = new Uint32Array(S * S), pool = [];
let T = fb, depth = 0, CL = null, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
function hash(i, k = 0) {
  let h = Math.imul(i | 0, 374761393) + Math.imul(k | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vn(x, y) {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  const p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1);
  return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
}
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// 5色前後の指定色を32段の階調にする。kind は質感
function mat(cols, kind = "") {
  const src = cols.split(" ").map(s => parseInt(s, 16)), r = new Uint32Array(32);
  for (let i = 0; i < 32; i++) {
    const p = i / 31 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
    const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    r[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return { r, kind };
}
function tex(k, X, Y) {
  switch (k) {
    case "wood": { const g = Math.sin(Y * 1.05 + vn(X * 0.045, Y * 0.11) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X >> 2, Y) - 0.5) * 0.07; }
    case "woodv": { const g = Math.sin(X * 1.05 + vn(X * 0.11, Y * 0.045) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X, Y >> 2) - 0.5) * 0.07; }
    case "metal": return (hash(X, 7) - 0.5) * 0.07 + (hash(X, Y >> 3) - 0.5) * 0.045;
    case "brush": return (hash(7, Y) - 0.5) * 0.07 + (hash(X >> 3, Y) - 0.5) * 0.045;
    case "stone": { const h = hash(X, Y); return (vn(X * 0.16, Y * 0.16) - 0.5) * 0.2 + (h > 0.93 ? -0.14 : h < 0.05 ? 0.12 : 0); }
    case "cloth": return ((X + Y) % 3 === 0 ? -0.07 : (X - Y + 164) % 3 === 0 ? 0.04 : 0) + (hash(X, Y) - 0.5) * 0.05;
    case "leaf": { const n = vn(X * 0.33, Y * 0.33); return (n - 0.5) * 0.42 + (hash(X, Y) > 0.9 ? 0.14 : 0); }
    case "gloss": return 0;
    default: return (vn(X * 0.2, Y * 0.2) - 0.5) * 0.05 + (hash(X, Y) - 0.5) * 0.025;
  }
}
function pick(m, v, X, Y) {
  const k = ((v + tex(m.kind, X, Y) + (BY[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.045) * 31 + 0.5) | 0;
  return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
}
function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22); }
function set(X, Y, c) {
  if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
  if (CL && (X < CL[0] || Y < CL[1] || X > CL[2] || Y > CL[3])) return;
  T[Y * S + X] = c;
  if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
}
// 設計座標(16bit版と同じ座標系)の範囲を画素ごとに塗る
function area(x0, y0, x1, y1, fn) {
  const Xa = Math.max(0, Math.floor((x0 + 2.5) * Z - 0.5)), Xb = Math.min(S - 1, Math.ceil((x1 + 2.5) * Z));
  const Ya = Math.max(0, Math.floor((y0 + 2.5) * Z - 0.5)), Yb = Math.min(S - 1, Math.ceil((y1 + 2.5) * Z));
  for (let Y = Ya; Y <= Yb; Y++) for (let X = Xa; X <= Xb; X++) {
    const c = fn((X + 0.5) / Z - 2.5, (Y + 0.5) / Z - 2.5, X, Y);
    if (c) set(X, Y, c);
  }
}
function ink(c, k) {
  return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.85) << 8) | (24 + (c & 255) * k)) >>> 0;
}
// 描画内容を輪郭線つきの部品にする。ol=0 は輪郭なし
function spr(fn, ol) {
  const up = T, keep = [bx0, by0, bx1, by1];
  const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  bx0 = by0 = S; bx1 = by1 = -1;
  depth++; T = tmp; fn(); T = up; depth--;
  if (bx1 < 0) { [bx0, by0, bx1, by1] = keep; return null; }
  const x = Math.max(0, bx0 - 1), y = Math.max(0, by0 - 1);
  const w = Math.min(S - 1, bx1 + 1) - x + 1, h = Math.min(S - 1, by1 + 1) - y + 1;
  const d = new Uint32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = (y + j) * S + x + i;
    let c = tmp[p];
    if (!c && ol !== 0) {
      const n = tmp[p + S] || 0, m = tmp[p - 1] || tmp[p + 1] || tmp[p - S] || 0;
      if (n || m) c = ol || (n ? ink(n, 0.3) : ink(m, 0.18));
    }
    d[j * w + i] = c;
  }
  for (let j = y; j < y + h; j++) tmp.fill(0, j * S + x, j * S + x + w);
  [bx0, by0, bx1, by1] = keep;
  return { x, y, w, h, d };
}
// 部品を重ねる。dx,dy は設計座標でのずれ
function put(s, dx = 0, dy = 0) {
  if (!s) return;
  const ox = s.x + Math.round(dx * Z), oy = s.y + Math.round(dy * Z);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const c = s.d[j * s.w + i];
    if (c) set(ox + i, oy + j, c);
  }
}
function part(fn, ol) { put(spr(fn, ol)); }
// 楕円。m が質感なら左上光源の球面陰影、数値なら単色
function ell(cx, cy, rx, ry, m, bias = 0) {
  area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof m === "number") return m;
    let v = lt(nx, ny, Math.sqrt(1 - d)) + bias;
    if (d > 0.6 && nx + ny > 0.75) v += 0.1;
    return pick(m, v, X, Y);
  });
}
// 面取りした角丸の板
function box(x, y, w, h, m, r = 1, bias = 0, b = 1.1) {
  const cx = x - 0.5 + w / 2, cy = y - 0.5 + h / 2, hw = w / 2 - r, hh = h / 2 - r;
  area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) => {
    const ax = Math.abs(lx - cx) - hw, ay = Math.abs(ly - cy) - hh;
    const qx = ax > 0 ? ax : 0, qy = ay > 0 ? ay : 0, q = Math.hypot(qx, qy);
    const d = q + Math.min(Math.max(ax, ay), 0) - r;
    if (d > 0) return 0;
    let v = 0.56 - (lx - cx) / w * 0.16 - (ly - cy) / h * 0.2 + bias;
    if (d > -b) {
      let nx, ny;
      if (q > 0) { nx = qx / q * Math.sign(lx - cx); ny = qy / q * Math.sign(ly - cy); }
      else if (ax > ay) { nx = Math.sign(lx - cx); ny = 0; }
      else { nx = 0; ny = Math.sign(ly - cy); }
      v -= nx * 0.24 + ny * 0.32;
    }
    return pick(m, v, X, Y);
  });
}
// 太さの変わる丸棒
function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
  const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
  area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
    const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2);
    const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
    if (d2 > r * r) return 0;
    if (typeof m === "number") return m;
    return pick(m, lt(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) + bias, X, Y);
  });
}
// 画素幅 w の細い線
function line(x0, y0, x1, y1, c, w = 1) {
  const ax = (x0 + 2.5) * Z, ay = (y0 + 2.5) * Z, bx = (x1 + 2.5) * Z, by = (y1 + 2.5) * Z;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), o = w / 2;
  for (let i = 0; i <= n; i++) {
    const X = Math.round(ax + (bx - ax) * i / n - o), Y = Math.round(ay + (by - ay) * i / n - o);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c);
  }
}
function dot(x, y, c, w = 2) {
  const X = Math.round((x + 2.5) * Z - w / 2), Y = Math.round((y + 2.5) * Z - w / 2);
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, c);
}
function star(x, y, r, c = hex("#fff3a8"), c2 = hex("#ffd447")) {
  const X = Math.round((x + 2.5) * Z), Y = Math.round((y + 2.5) * Z), R = Math.round(r * Z) + 1, w = hex("#ffffff");
  for (let k = 1; k <= R; k++) {
    const col = k > R * 0.6 ? c2 : c;
    set(X - k, Y, col); set(X + k, Y, col); set(X, Y - k, col); set(X, Y + k, col);
  }
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(X + i, Y + j, i && j ? c : w);
}
function ease(v) { v = cl(v); return v * v * (3 - 2 * v); }

const RED = mat("3e0814 5e1022 94192c cc2a34 ee4b41 ff8a6a", "");
const GRN = mat("0f2a20 173f2c 22673a 369447 62bd50 aee372 e4ffc0", "");
const GLD = mat("7a4a10 b97a17 eaaa22 ffd447 fff3a8 ffffff", "brush");
const TAN = mat("5c3a2a 8a5c3c bb8a58 dfb47c f4d6a0 fff0cc fffbf0", "wood");
const WOD = mat("2e140e 4a2418 754024 a26030 cb8a47 efbb72", "wood");
const SNT = mat("bb8a58 dfb47c f4d6a0 fff0cc ffffff");
const BLK = mat("141019 231d2e 383148 534c68 a9a2c4", "gloss");
const K = hex("#251728"), W = hex("#ffffff"), PNK = hex("#ee7ea0"), STR = hex("#4a2418"), MO = hex("#7b859c");

const stand = spr(() => {
  ell(36, 60, 27.4, 5.2, RED, -0.3);
  area(8.5, 51.5, 63.5, 60, (lx, ly, X, Y) => {
    const n = (lx - 36) / 27.4;
    if (Math.abs(n) > 1) return 0;
    const e = Math.sqrt(1 - n * n) * 5;
    if (ly < 52 || ly > 59.5 + e * 0.6) return 0;
    const m = ly > 56.6 + e * 0.45 && ly < 58.4 + e * 0.5 ? GLD : GRN;
    return pick(m, lt(n * 0.9, 0.1, Math.sqrt(1 - n * n * 0.81)), X, Y);
  });
  ell(36, 52, 27.4, 5.6, GRN, 0.05);
  ell(36, 52, 22.4, 3.9, GRN, -0.08);
  ell(36, 52.3, 21.4, 3.3, GRN, 0.12);
});

function scene(f, t) {
  const c = f < 10 ? 0 : f < 16 ? ease((f - 10) / 6) : f < 30 ? 1 : f < 35 ? 1.12 - 1.12 * ease((f - 30) / 5) : f < 39 ? -0.12 * Math.sin((f - 35) / 4 * Math.PI) : 0;
  const press = 3 * cl(c);
  part(() => { box(30, 63 - press, 12, 5, RED, 1.5, 0.08); });
  put(stand);
  const L = (a, b) => [a[0] + (b[0] - a[0]) * c, a[1] + (b[1] - a[1]) * c];
  const bead = (p, rx, ry = rx, m = TAN) => {
    part(() => { ell(p[0], p[1], rx, ry, m); }, WOD.r[5]);
    dot(p[0] - rx * 0.4, p[1] - ry * 0.45, m.r[31], 2);
  };
  const string = (a, b) => line(a[0], a[1], b[0], b[1], STR, 1);
  const leg = (x, fx) => {
    const a = L([x, 49], [fx, 49]), b = L([x, 44], [fx + 3, 47]), d = L([x, 39], [x + 2, 47]);
    string(a, b); string(b, d);
    bead(a, 3.4, 2.6, WOD); bead(b, 2.7); bead(d, 2.7);
  };
  const tl = [[15, 30], [13, 25], [12, 20]], tc = [[13, 49], [10, 50], [7, 50]];
  for (let i = 0; i < 3; i++) {
    const p = L(tl[i], tc[i]);
    string(L(i ? tl[i - 1] : [22, 33], i ? tc[i - 1] : [19, 45]), p);
    bead(p, 2.4, 2.4, i === 2 ? RED : TAN);
  }
  leg(25, 19);
  leg(46, 50);
  bead(L([23, 34], [20, 45]), 6, 6);
  leg(20, 14);
  bead(L([31, 34], [31, 46]), 6, 6);
  bead(L([39, 34], [41, 45]), 6.5, 6.5);
  leg(41, 44);
  bead(L([43, 29], [48, 44]), 4, 4);
  const h = L([49, 21], [56, 40]);
  part(() => { ell(h[0] - 7, h[1] - 1 + c * 3, 3.5, 7, WOD, -0.1); }, WOD.r[4]);
  part(() => { ell(h[0], h[1], 9, 8.5, TAN); }, WOD.r[5]);
  part(() => {
    ell(h[0] + 6, h[1] + 3, 5, 3.8, SNT, -0.02);
    ell(h[0] + 10, h[1] + 1, 2.1, 1.8, BLK);
  }, WOD.r[5]);
  dot(h[0] + 9.4, h[1] + 0.2, W, 2);
  line(h[0] + 5, h[1] + 4.6, h[0] + 8.6, h[1] + 4.6, WOD.r[9], 1);
  if (c > 0.7) line(h[0], h[1] - 2, h[0] + 3, h[1] - 2, K, 2);
  else { ell(h[0] + 1.6, h[1] - 2, 1.3, 1.8, K); dot(h[0] + 1.2, h[1] - 2.9, W, 2); }
  ell(h[0] + 1.6, h[1] + 3, 1.5, 0.9, PNK);
  part(() => { ell(h[0] - 4, h[1] + c * 2, 3.3, 6.6, WOD, 0.04); }, WOD.r[4]);
  const n = L([43, 30], [48, 45]);
  part(() => cap(n[0] - 1, n[1] - 3, n[0] + 3, n[1] + 2, 1.1, 1.1, RED, 0.1));
  part(() => ell(n[0] + 2, n[1] + 3, 1.9, 1.9, GLD));
  if (f >= 35 && f < 42) { star(62, 12, 2); star(36, 17, 1.3); }
  if (press > 1) { line(25, 66, 22, 67, MO, 2); line(47, 66, 50, 67, MO, 2); }
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % N) + N) % N;
  fb.fill(0);
  CL = null;
  scene(f, f / N);
  out.set(fb);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return push_puppet_hi;
}
]);
