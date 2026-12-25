window.pixelBatch("4351-hi",[
function(){
const graduation_cap_hi = (() => {
  // 角帽　12fps・48コマ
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

  function scene(f) {
    const ph = f * TAU / N;
    const lift = (k) => 11 * Math.max(0, Math.sin(k * TAU / N));
    const cy = 34 - lift(f), lag = 34 - lift(f - 5);
    const a = ph + 0.5, tilt = 0.16 * Math.sin(ph);
    const pt = (ang, r = 1) => {
      const x = Math.cos(ang) * 27 * r, y = Math.sin(ang) * 11.5 * r;
      return [35 + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)];
    };
    const c = [0, 1, 2, 3].map((i) => pt(a + i * TAU / 4));
    // かぶり部分
    part(() => {
      poly([[22, cy + 3], [48, cy + 3], [47, cy + 17], [42, cy + 20], [35, cy + 21], [28, cy + 20], [23, cy + 17]], (nx, ny, nz, lx, ly, x, y) => {
        const u = (lx - 35) / 13.5;
        let v = 0.42 - u * 0.34 - (ly - cy < 9 ? (9 - ly + cy) * 0.03 : 0) + weave(lx, ly, x, y);
        v += Math.max(0, 0.22 - Math.abs(u + 0.55)) * 0.9;
        const band = ly - cy - 14.5 + u * u * 2.6;
        if (band > 0 && band < 2.6) v += band < 0.6 ? 0.28 : -0.04;
        return pick(BLACK, v, x, y);
      });
    });
    // 四角い天板（厚みと金の縁取り）
    part(() => {
      for (const d of [2.6, 1.8, 1]) poly(c.map((p) => [p[0], p[1] + d]), (nx, ny, nz, lx, ly, x, y) => pick(BLACK, 0.12 + (lx < 35 ? 0.12 : 0), x, y));
      poly(c, (nx, ny, nz, lx, ly, x, y) =>
        pick(BLACK, 0.55 - (lx - 35) * 0.006 - (ly - cy) * 0.02 + weave(lx, ly, x, y) * 1.3, x, y));
      for (let i = 0; i < 4; i++) {
        const p = c[i], q = c[(i + 1) % 4];
        line(p[0], p[1], q[0], q[1], 0.45, (p[1] + q[1]) / 2 > cy ? BLACK[18] : BLACK[13]);
      }
    });
    const e = pt(a + 0.7, 0.86);
    const ex = cl(e[0] + 3 * Math.sin(ph - 1.2), 10, 60);
    const ey = Math.max(e[1] + 8, lag + 15);
    // 房の紐と房
    part(() => {
      cord(35, cy - 1, e[0], e[1], 0.95, GOLD, 1.5);
      cord(e[0], e[1], ex, ey, 0.95, GOLD, 1.5);
    });
    part(() => {
      for (let i = 0; i < 9; i++) {
        const u = i - 4, len = 10.5 + h2(i, 3) * 1.6 - Math.abs(u) * 0.2;
        const sway = Math.sin(ph * 2 - i * 0.5) * 0.5;
        line(ex + u * 0.35, ey + 1, ex + u * 1.15 + sway, ey + len, 0.65,
          (nx, ny, nz, lx, ly, x, y, t) => pick(GOLD, 0.72 - u * 0.06 - (i & 1) * 0.16 - t * 0.08 + nz * 0.12, x, y), 0.45);
      }
      box(ex - 2.6, ey - 1, 6.2, 3, 1, gloss(GOLD));
      line(ex - 2.4, ey + 0.4, ex + 2.8, ey + 0.4, 0.3, GOLD[6]);
    });
    part(() => {
      ell(35, cy - 1, 3.8, 2.4, gloss(GOLD));
      ell(35, cy - 1.3, 1.5, 0.9, GOLD[9]);
    });
    if (f % 24 < 8) sparkle(c[2][0] + 6, cy - 6, f % 8 < 4 ? 2.4 : 1.2, GOLD[15]);
  }

  return function(frame = 0) {
    reset(fb);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return graduation_cap_hi;
},
function(){
const junihitoe_hi = (() => {
  // 十二単　12fps・48コマ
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

  const cols = [WHITE, PINK, YELLOW, LEAF];
  // 小花の文様
  const crest = (cx, cy, r, petal, core) => {
    for (let i = 0; i < 5; i++) {
      const q = i * TAU / 5 - Math.PI / 2;
      ell(cx + Math.cos(q) * r, cy + Math.sin(q) * r, r * 0.66, r * 0.66, petal);
    }
    ell(cx, cy, r * 0.55, r * 0.55, core);
  };
  // 上半身は光る色（4段）ごとに作り置き
  const upper = [0, 1, 2, 3].map((lit) => bake(() => {
    const tone = (i) => {
      const r = cols[i], add = lit === i ? 0.3 : 0;
      return (nx, ny, nz, lx, ly, x, y) => pick(r, 0.38 + add + 0.28 * lt(nx, ny, nz) + weave(lx, ly, x, y), x, y);
    };
    part(() => {
      poly([[27, 9], [31, 6], [39, 6], [43, 9], [47, 22], [48, 46], [45, 50], [42, 47], [28, 47], [25, 50], [22, 46], [23, 22]], (nx, ny, nz, lx, ly, x, y) => {
        const strand = vn(x * 0.7, y * 0.06);
        const sheen = Math.max(0, 1 - Math.abs(ly - 15 - Math.abs(lx - 35) * 0.5) / 3);
        return pick(BLACK, 0.22 - (lx - 35) * 0.01 + (strand - 0.5) * 0.5 + sheen * 0.35, x, y);
      });
    });
    for (const s of [-1, 1]) {
      part(() => {
        const P = (x, y) => [35 + s * x, y];
        poly([P(4, 26), P(12, 29), P(20, 37), P(27, 44), P(26, 47), P(8, 47)], (nx, ny, nz, lx, ly, x, y) => {
          const u = s * (lx - 35), fold = Math.sin((u - (ly - 26) * 0.75) * 0.75);
          return pick(PURPLE, (s < 0 ? 0.56 : 0.44) + fold * 0.14 + weave(lx, ly, x, y), x, y);
        });
        line(35 + s * 8, 30, 35 + s * 24, 43, 0.5, PURPLE[16]);
        for (let i = 0; i < 4; i++) poly([P(8, 45 + i * 2), P(26 - i, 45 + i * 2), P(25 - i, 47.2 + i * 2), P(8, 47.2 + i * 2)], tone(i));
        for (let i = 1; i < 4; i++) line(35 + s * 8, 45 + i * 2, 35 + s * (26 - i), 45 + i * 2, 0.22, ink(cols[i][9]));
        crest(35 + s * 17, 39.5, 2, GOLD[15], RED[10]);
        crest(35 + s * 11, 34, 1.1, GOLD[13], PURPLE[4]);
      });
    }
    // 胴と重ね襟
    part(() => {
      poly([[29, 24], [41, 24], [45, 46], [25, 46]], (nx, ny, nz, lx, ly, x, y) =>
        pick(PURPLE, 0.52 - (lx - 35) * 0.025 + weave(lx, ly, x, y), x, y));
      for (let i = 3; i >= 0; i--) {
        line(28.6 + i * 1.3, 24, 35, 33 + i * 1.6, 0.65, tone(i));
        line(41.4 - i * 1.3, 24, 35, 33 + i * 1.6, 0.65, tone(i));
      }
      poly([[32, 23], [38, 23], [35, 29]], mat(RED, weave));
      crest(29, 41, 1.3, GOLD[14], RED[9]);
      crest(41, 41, 1.3, GOLD[12], RED[8]);
    });
    // 顔
    part(() => {
      ell(35, 16.6, 7.2, 8, (nx, ny, nz, lx, ly, x, y) => pick(SKIN, 0.5 + 0.4 * lt(nx * 0.7, ny * 0.6, nz), x, y));
      poly([[27.6, 17], [27.6, 11], [31.5, 7.8], [38.5, 7.8], [42.4, 11], [42.4, 17], [40.6, 14], [39.5, 12.6], [36, 11.9], [35, 10.6], [34, 11.9], [30.5, 12.8], [29.4, 14]], (nx, ny, nz, lx, ly, x, y) =>
        pick(BLACK, 0.2 + (vn(x * 0.75, y * 0.1) - 0.5) * 0.55 + Math.max(0, 1 - Math.abs(ly - 10) / 1.6) * 0.3, x, y));
      line(27.8, 14, 27.2, 25, 0.8, BLACK[5]);
      line(42.2, 14, 42.8, 25, 0.8, BLACK[3]);
      for (const x of [32, 38]) {
        line(x - 1.2, 15, x + 1.2, 14.8, 0.3, BLACK[8]);
        ell(x + (x < 35 ? -1.2 : 1.2), 20, 1.5, 0.9, PINK[14]);
      }
      line(35.4, 17.6, 35.2, 19, 0.25, SKIN[7]);
      ell(35, 21.6, 1.1, 0.7, RED[11]);
      ell(34.7, 21.4, 0.4, 0.3, RED[18]);
    });
    part(() => {
      ell(35, 7, 4.2, 2.3, gloss(GOLD));
      for (const x of [32.5, 35, 37.5]) line(35, 7, x, 4.2, 0.45, GOLD[14]);
      ell(35, 5, 1.1, 1.1, gloss(RED));
    });
    // 檜扇
    part(() => {
      const base = [35, 45.5], A = -Math.PI * 0.84, W = Math.PI * 0.68, fan = [base];
      for (let i = 0; i <= 16; i++) {
        const q = A + W * i / 16, r = 12.4 + (i % 2 ? 0 : 0.7);
        fan.push([base[0] + Math.cos(q) * r, base[1] + Math.sin(q) * r]);
      }
      poly(fan, (nx, ny, nz, lx, ly, x, y) => {
        const q = (Math.atan2(ly - base[1], lx - base[0]) - A) / W * 8, fr = q - Math.floor(q), rr = Math.hypot(lx - base[0], ly - base[1]);
        let v = 0.82 - fr * 0.2 - (lx - 35) * 0.008 + hgrain(lx, ly, x, y) * 0.35;
        if (fr < 0.1) v = 0.36;
        if (Math.abs(rr - 10.4) < 0.4) return pick(GOLD, 0.65, x, y);
        return pick(TAN, v, x, y);
      });
      crest(31.6, 37.5, 1.5, PINK[14], GOLD[15]);
      crest(39, 38.4, 1.2, RED[11], GOLD[15]);
      line(35, 41, 35, 45.5, 0.8, mat(WOOD));
      ell(35, 45.5, 2.6, 2.1, mat(SKIN, null, 0.2));
      line(33.4, 45.2, 36.6, 45.2, 0.22, SKIN[6]);
    });
  }));

  function scene(f) {
    const ph = f * TAU / N;
    const sw = 1.4 * Math.sin(ph);
    const lit = Math.floor(f / 6) % 4;
    // 長い裾（下ほど大きく揺れる）
    part(() => {
      for (let i = 3; i >= 0; i--) {
        const w = i * 2, r = i ? cols[i - 1] : RED, add = i && lit === i - 1 ? 0.28 : 0;
        poly([[24, 34], [46, 34], [52 + w + sw * 0.7, 52 + i * 2], [55 + w + sw, 55 + i * 2], [52 + w + sw, 58 + i * 2], [18 - w + sw, 58 + i * 2], [15 - w + sw, 55 + i * 2], [18 - w + sw * 0.7, 52 + i * 2]], (nx, ny, nz, lx, ly, x, y) => {
          const k = (ly - 34) / 26, u = (lx - 35 - sw * k) / (8 + k * 17);
          const fold = Math.sin(u * 9 + ph * 0 + 0.6);
          return pick(r, 0.44 + add - u * 0.14 + fold * 0.13 + weave(lx, ly, x, y), x, y);
        });
      }
      for (const q of [[17, 52], [23, 48], [48, 50], [53, 54], [27, 55]]) crest(q[0] + sw, q[1], 1.4, GOLD[14], RED[6]);
    });
    stamp(upper[lit]);
    sparkle(14 + lit * 14, 44 - (lit % 2) * 14, f % 6 < 3 ? 2.2 : 1.1, GOLD[15]);
  }

  return function(frame = 0) {
    reset(fb);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return junihitoe_hi;
},
function(){
const wetsuit_hi = (() => {
  // ウェットスーツ　12fps・48コマ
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

  const body = [[30, 13], [40, 13], [41, 16], [46, 17], [49, 19], [47, 30], [44, 38], [46, 42], [47, 47], [46, 62], [39, 62], [37, 52], [36, 46], [34, 46], [33, 52], [31, 62], [24, 62], [23, 47], [24, 42], [26, 38], [23, 30], [21, 19], [24, 17], [29, 16]];
  // ネオプレンのざらつきと縦の光沢
  const neo = (nx, ny, nz, lx, ly, x, y) => {
    const u = lx - 35;
    let v = 0.3 - u * 0.012 + (h2(x, y) - 0.5) * 0.1;
    v += Math.max(0, 1 - Math.abs(u + 7 - (ly - 30) * 0.04) / 2.4) * 0.34;
    v += Math.max(0, 1 - Math.abs(u - 8) / 1.2) * 0.12;
    if (ly > 40) v += Math.max(0, 1 - Math.abs(Math.abs(u) - 7) / 3) * 0.14 - Math.max(0, 1 - Math.abs(u) / 3) * 0.14;
    v -= Math.max(0, 1 - Math.abs(ly - 39 - Math.sin(lx * 0.9)) / 0.6) * 0.14;
    return pick(BLACK, v, x, y);
  };
  const blue = mat(BLUE, satin, 0.12);
  const suit = bake(() => {
    part(() => {
      path([[35, 13], [35, 9.5], [37.5, 8], [39.5, 6.5], [39, 4], [36.5, 3], [33.5, 3.8], [32.3, 6]], 0.9, gloss(SILVER));
    });
    part(() => {
      line(12, 20.5, 35, 11.5, 2.1, mat(WOOD, hgrain, 0.12));
      line(35, 11.5, 58, 20.5, 2.1, mat(WOOD, hgrain, 0.06));
      ell(35, 12, 3, 2.4, gloss(SILVER));
    });
    for (const s of [-1, 1]) {
      part(() => {
        line(35 + s * 12, 20, 35 + s * 19, 39.5, 4.1, mat(BLACK, weave, s < 0 ? 0.08 : 0), 2.8);
        line(35 + s * 13.6, 19, 35 + s * 19.8, 38, 0.8, blue);
        line(35 + s * 14.9, 19.6, 35 + s * 20.8, 37.2, 0.22, BLUE[17]);
        line(35 + s * 18.7, 38.4, 35 + s * 19.6, 41, 2.9, blue);
        line(35 + s * 17, 39.8, 35 + s * 21.4, 38.3, 0.3, BLUE[5]);
      });
    }
    part(() => {
      poly(body, neo);
      for (const s of [-1, 1]) {
        const P = (p) => p.map((q) => [35 + s * q[0], q[1]]);
        path(P([[6, 17], [4.4, 29], [6, 34], [8, 44]]), 0.95, blue);
        path(P([[8, 44], [7.4, 52], [7, 61]]), 0.95, blue);
        path(P([[7.4, 17.4], [5.8, 29], [9.4, 44], [8.4, 61]]), 0.2, BLUE[17]);
        path(P([[10, 18.5], [12, 22], [12, 29]]), 0.22, BLACK[14]);
        box(35 + s * 7.6 - 3, 46.5, 6, 5.5, 2.5, (nx, ny, nz, lx, ly, x, y) => pick(BLACK, 0.3 + lt(nx, ny, nz) * 0.25 + (((x + y) % 4) < 2 ? 0.1 : -0.06), x, y));
        box(35 + s * 7.4 - 3.5, 59.6, 8, 3, 1, blue);
      }
      box(30, 12.6, 11, 3.6, 1.4, blue);
      line(31, 15.6, 39, 15.6, 0.22, BLUE[18]);
      line(35, 17, 35, 34.5, 0.75, SILVER[5]);
      for (let y = 17.5; y < 34; y += 1.2) glintDot(35, y);
      box(33.9, 16, 2.8, 4.2, 1, gloss(SILVER));
      line(35, 20, 35, 22.5, 0.45, SILVER[16]);
    });
  });
  function glintDot(x, y) { ell(x, y, 0.45, 0.35, SILVER[17]); }
  const drops = [[28, 22, 0], [44, 30, 17], [30, 40, 31], [41, 46, 9], [17, 30, 24], [52.5, 28, 39]];
  const SHINE = hex("#a8b4e0");

  function scene(f) {
    stamp(suit);
    // 走る光沢（黒い生地の上だけ）
    const band = (f * 2) % 96;
    tint(12, 17, 58, 60, (c, lx, ly) => {
      const d = lx + ly - band - 41;
      if (d < 0 || d > 3.4) return 0;
      const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
      if (r > 110 || b - r > 80 || g > 110) return 0;
      return mix(c, SHINE, d > 1 && d < 2.2 ? 0.7 : 0.35);
    });
    for (const d of drops) {
      const t = (f + d[2]) % N;
      const y = d[1] + Math.max(0, t - 16) / 2;
      if (t > 17) for (let k = 0.6; k < Math.min(4, (t - 16) / 2); k += 0.45) glint(d[0] + 0.2, y - k, AQUA[k < 1.8 ? 12 : 7], 1);
      part(() => {
        line(d[0], y - 0.6, d[0], y + 0.7, 0.35, mat(AQUA, null, 0.3), 1.15);
      });
      glint(d[0] - 0.4, y + 0.3, WHITEC);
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
return wetsuit_hi;
},
function(){
const playing_card_tower_hi = (() => {
  // トランプタワー　12fps・48コマ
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

  // 白ふちと菱形の背模様をもつ札
  const card = (x0, y0, x1, y1, col) => part(() => {
    slab(x0, y0, x1, y1, 2.7, 0.9, (u, v, sd, lx, ly, x, y, len) => {
      const side = v < 0 ? 0.04 : -0.04;
      if (sd > -0.75) return pick(WHITE, 0.82 + side * 3, x, y);
      if (sd > -1.05) return pick(col, 0.3, x, y);
      const a = (u + v) * 0.62, b = (u - v) * 0.62;
      const mu = Math.abs(u - len / 2);
      if (mu + Math.abs(v) * 1.3 < 2.4) return pick(mu + Math.abs(v) * 1.3 < 1.2 ? GOLD : WHITE, 0.72, x, y);
      const fa = a - Math.floor(a), fb2 = b - Math.floor(b);
      const lat = fa < 0.22 || fb2 < 0.22;
      return pick(col, (lat ? 0.72 : 0.46) + side + satin(lx, ly, x, y), x, y);
    });
  });
  const house = (ox, x, y, n, dy) => {
    const red = n % 2 === 0;
    const s = (px0, py0) => px0 + ox(py0);
    card(s(x - 1, y - 13 - dy), y - 13 - dy, s(x - 7.2, y - dy), y - dy, red ? RED : BLUE);
    card(s(x + 1, y - 13 - dy), y - 13 - dy, s(x + 7.2, y - dy), y - dy, red ? BLUE : RED);
  };

  function scene(f) {
    const lift = f >= 28 && f < 42 ? 5 * Math.sin((f - 28) * Math.PI / 14) : 0;
    const since = (f - 42 + N) % N;
    const amp = since < 30 ? 2.6 * (1 - since / 30) * Math.sin(since * TAU / 10) : 0;
    const ox = (y) => amp * Math.max(0, 62 - y) / 46;
    const flat = (a, b, y, col) => card(a + ox(y), y, b + ox(y), y, col);
    house(ox, 17, 62, 0, 0);
    house(ox, 35, 62, 1, 0);
    house(ox, 53, 62, 0, 0);
    flat(16, 34.5, 47, BLUE);
    flat(35.5, 54, 47, RED);
    house(ox, 26, 44.6, 1, 0);
    house(ox, 44, 44.6, 0, 0);
    flat(25, 45, 29.8, RED);
    house(ox, 35, 27.6, 1, lift);
    if (lift > 1) {
      for (const s of [-1, 1]) {
        for (let k = 0; k < 3; k++) glint(35 + s * (10 + k), 23 - lift - k, GOLD[15]);
        for (let k = 0; k < 3; k++) glint(35 + s * (11 + k), 27 - lift, GOLD[13]);
      }
    }
    if (since > 2 && since < 14) {
      for (const s of [-1, 1]) {
        for (let k = 0; k <= 8; k += 0.6) glint(35 + s * (16 + k * 0.25 + Math.sin(k * 0.4)), 26 + k, SILVER[15], 1);
        for (let k = 0; k <= 5; k += 0.6) glint(35 + s * (19 + k * 0.25), 28 + k, SILVER[11], 1);
      }
    }
    if (f % 16 < 6) sparkle(53, 16, f % 16 < 3 ? 2.2 : 1.1, GOLD[15]);
  }

  return function(frame = 0) {
    reset(fb);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return playing_card_tower_hi;
},
function(){
const hopping_pogo_hi = (() => {
  // ホッピング　12fps・48コマ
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

  // ゴムの滑り止め
  const grip = (nx, ny, nz, lx, ly, x, y) => pick(BLACK, 0.1 + lt(nx, ny, nz) * 0.55 + (x % 4 < 2 ? 0.12 : -0.06), x, y);
  const metal = gloss(SILVER, 0.04, (lx, ly, x, y) => (vn(x * 0.5, y * 0.04) - 0.5) * 0.16);
  const paint = gloss(RED, 0.05);

  function scene(f) {
    const t = (f % 24) / 24;
    const air = t > 0.45 ? Math.sin((t - 0.45) / 0.55 * Math.PI) : 0;
    const comp = t <= 0.45 ? 8 * Math.sin(t / 0.45 * Math.PI) : 0;
    const h = 6 * air;
    const tip = 63 - h;
    const foot = tip - 31 + comp;
    const top = foot - 21;
    part(() => cyl(32, top + 3, 7, foot - top - 3, metal));
    part(() => {
      cyl(31, top + 8, 9, foot - top - 11, paint);
      box(31, top + 8, 9, 1.6, 0.6, metal);
      box(31, foot - 4.4, 9, 1.6, 0.6, metal);
      box(32.6, top + 11.5, 1, 5.5, 0.4, RED[18]);
    });
    part(() => {
      box(20, top + 1, 31, 5, 2, paint);
      line(22, top + 2.2, 29, top + 2.2, 0.35, RED[18]);
      box(16.5, top, 9.5, 7, 2.6, grip);
      box(45, top, 9.5, 7, 2.6, grip);
      for (const x of [25, 44.6]) box(x, top - 0.4, 2, 7.8, 0.8, metal);
    });
    part(() => {
      box(31, top - 1, 9, 8.4, 3, paint);
      ell(35, top + 3, 2, 2, metal);
      ell(35, top + 3, 0.7, 0.7, SILVER[4]);
    });
    // ばね（奥の巻き → 手前の巻き）
    const y0 = foot + 5.5, step = (tip - 7 - y0) / 4;
    part(() => cyl(33.5, foot + 4, 4, tip - foot - 9, mat(SILVER, null, -0.12)));
    for (let i = 0; i < 4; i++) {
      const y = y0 + i * step;
      line(43, y, 27, y + step / 2, 0.75, mat(SILVER, null, -0.1));
      part(() => line(27, y + step / 2, 43, y + step, 1.3, metal));
    }
    part(() => {
      box(19, foot, 32, 5, 2, paint);
      for (const x0 of [20, 41]) {
        box(x0, foot - 0.3, 9.4, 3, 1, grip);
        for (let x = x0 + 1.5; x < x0 + 9; x += 2.3) ell(x, foot + 1, 0.6, 0.6, BLACK[14]);
      }
      ell(35, foot + 2.4, 1.3, 1.3, metal);
    });
    part(() => {
      box(31, tip - 6, 9, 3.4, 1, metal);
      poly([[31.4, tip - 3], [39.6, tip - 3], [43, tip + 1.2], [28, tip + 1.2]], grip);
      line(29, tip + 0.6, 42, tip + 0.6, 0.3, BLACK[2]);
    });
    if (h > 3) {
      for (const x of [23, 35.2, 47]) for (let y = 63 - h + 4; y < 64.5; y += 0.5) glint(x, y, SILVER[y < 62 ? 9 : 13], 1);
    }
    if (t < 0.12) {
      for (const s of [-1, 1]) {
        part(() => {
          line(35 + s * 12, 62, 35 + s * 18, 58, 0.7, TAN[15], 0.25);
          line(35 + s * 14, 64, 35 + s * 21, 64, 0.7, TAN[12], 0.25);
          ell(35 + s * 17, 61.5, 1.6, 1.3, mat(TAN, mottle, 0.25));
        });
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
return hopping_pogo_hi;
},
function(){
const amidakuji_hi = (() => {
  // あみだくじ　12fps・48コマ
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

  const PAPER = ramp("b8ae98 dcd5c4 eee5d0 fffaf0 ffffff");
  const xs = [14, 27, 40, 53];
  const paper = bake(() => {
    part(() => {
      box(8, 6, 55, 59, 2, mat(PAPER, null, -0.05));
    });
    part(() => {
      poly([[6.5, 4.5], [60.5, 4.5], [60.5, 53], [52.5, 62.5], [6.5, 62.5]], (nx, ny, nz, lx, ly, x, y) =>
        pick(PAPER, 0.8 - (lx + ly - 68) * 0.0022 + (vn(x * 0.3, y * 0.3) - 0.5) * 0.09 + (h2(x, y) - 0.5) * 0.05, x, y));
      // 折れた角
      poly([[53, 62], [60.5, 53.5], [54, 54]], (nx, ny, nz, lx, ly, x, y) => pick(PAPER, 0.3 + (lx - 53) * 0.04, x, y));
      line(53.6, 61, 59.8, 54.2, 0.28, PAPER[20]);
    });
    const inkCol = hex("#4a4668"), soft = hex("#d8d0c4");
    const rule = (a, b, c, d) => { line(a + 0.4, b + 0.4, c + 0.4, d + 0.4, 0.55, soft); line(a, b, c, d, 0.6, inkCol); };
    for (const x of xs) rule(x, 11, x, 46);
    for (const r of [[0, 17], [2, 21], [1, 27], [0, 34], [2, 37], [1, 42]]) rule(xs[r[0]], r[1], xs[r[0] + 1], r[1]);
    for (let i = 0; i < 4; i++) part(() => ell(xs[i], 9.8, 2.8, 2.8, gloss([BLUE, GREEN, ORANGE, PURPLE][i])));
    for (const x of [14, 40]) {
      for (const s of [-1, 1]) line(x - 3 * s, 52, x + 3 * s, 58, 0.75, mat(SILVER, speck, -0.02));
    }
  });
  const way = [[14, 11], [14, 17], [27, 17], [27, 27], [40, 27], [40, 37], [53, 37], [53, 47]];

  function scene(f) {
    const t = (f + 22) % N;
    stamp(paper);
    let dist = Math.min(t, 34) / 34 * 75, pos = way[0];
    for (let i = 1; i < way.length; i++) {
      const a = way[i - 1], b = way[i];
      const l = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
      const u = Math.min(1, dist / l);
      pos = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      line(a[0], a[1], pos[0], pos[1], 1.05, RED[13]);
      line(a[0] - 0.3, a[1] - 0.3, pos[0] - 0.3, pos[1] - 0.3, 0.3, RED[17]);
      dist -= l;
      if (dist <= 0) break;
    }
    const win = t >= 34;
    if (win && t % 4 < 2) {
      for (let i = 0; i < 12; i++) {
        const q = i * TAU / 12;
        line(52 + Math.cos(q) * 6, 54 + Math.sin(q) * 5, 52 + Math.cos(q) * 10, 54 + Math.sin(q) * 9, 1, YELLOW[18], 0.25);
      }
      ell(52, 54, 8.6, 7.6, YELLOW[19]);
    }
    // 宝箱
    part(() => {
      box(45.6, 53, 13.8, 8.4, 1, mat(WOOD, hgrain));
      box(45.6, 48.6, 13.8, 5.6, 2.6, mat(RED, hgrain, 0.1));
      line(46, 54, 58.6, 54, 0.6, gloss(GOLD));
      for (const x of [48.6, 55.4]) {
        line(x, 49.5, x, 60.6, 0.65, gloss(GOLD));
        for (const y of [50.5, 56, 59.5]) ell(x, y, 0.3, 0.3, GOLD[4]);
      }
      box(50.6, 52.8, 3.8, 4.6, 1, gloss(GOLD, 0.08));
      ell(52, 54.4, 0.65, 0.65, K);
      line(52, 54.8, 52, 56.2, 0.3, K);
      if (win) line(47, 52.6, 57, 52.6, 0.55, YELLOW[20]);
    });
    // 星
    part(() => {
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.3 : 7.4;
        const a2 = -Math.PI / 2 + (i + 1) * Math.PI / 5, r2 = i % 2 ? 7.4 : 3.3;
        const v = 0.62 - 0.22 * Math.sin((a + a2) / 2) - 0.16 * Math.cos((a + a2) / 2) + (i % 2 ? 0.1 : -0.08);
        poly([[27, 55], [27 + Math.cos(a) * r, 55 + Math.sin(a) * r], [27 + Math.cos(a2) * r2, 55 + Math.sin(a2) * r2]], (nx, ny, nz, lx, ly, x, y) => pick(YELLOW, v, x, y));
      }
      ell(25.6, 53.4, 1.1, 1, YELLOW[21]);
    });
    if (!win) part(() => { ell(pos[0], pos[1], 3.3, 3.3, gloss(RED)); ell(pos[0] - 1.1, pos[1] - 1.2, 0.8, 0.7, WHITEC); });
    else {
      sparkle(48, 46, t % 4 < 2 ? 3 : 2, GOLD[12]);
      sparkle(59, 47, t % 4 < 2 ? 1.2 : 2, GOLD[12]);
      sparkle(44, 58, t % 4 < 2 ? 2 : 1.2, GOLD[12]);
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
return amidakuji_hi;
},
function(){
const electric_blanket_hi = (() => {
  // 電気毛布　12fps・48コマ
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

  // ふかふかの格子柄
  const plaid = (nx, ny, nz, lx, ly, x, y, edge) => {
    const a = ((lx + 3) % 12 + 12) % 12, b = ((ly + 1) % 9 + 9) % 9;
    const v = a < 4, h = b < 3;
    const twill = ((x + y) % 4 < 2 ? 0.045 : -0.045);
    const fluff = (vn(x * 0.45, y * 0.45) - 0.5) * 0.2 + (h2(x, y) - 0.5) * 0.14 + edge;
    if ((a >= 7 && a < 7.8) || (b >= 6 && b < 6.7)) return pick(TAN, 0.8 + fluff, x, y);
    const base = v && h ? 0.2 : v || h ? 0.38 + twill : 0.6;
    return pick(RED, base + fluff, x, y);
  };
  const fold = (x0, y0, w, h) => part(() => {
    const mx = x0 + w / 2, my = y0 + h / 2;
    area(x0 - 0.5, y0 - 0.5, x0 + w + 0.5, y0 + h + 0.5, (lx, ly, x, y) => {
      const dx = Math.max(x0 + 6 - lx, lx - (x0 + w - 6), 0), dy = Math.max(y0 + 5 - ly, ly - (y0 + h - 5), 0);
      const tuft = (h2((lx * 2.2) | 0, (ly * 2.2) | 0) - 0.5) * 0.08;
      if (dx * dx / 36 + dy * dy / 25 > 1.05 + tuft) return 0;
      const u = (ly - my) / (h / 2), s = (lx - mx) / (w / 2);
      const edge = -u * Math.abs(u) * 0.24 - Math.pow(Math.abs(s), 4) * 0.2 - s * 0.05;
      return plaid(0, 0, 1, lx, ly, x, y, edge);
    });
  });
  const stack = bake(() => {
    fold(5, 49, 49, 14);
    fold(7, 38, 47, 13);
    fold(6, 29, 46, 12);
    part(() => {
      line(8, 35, 8, 38.5, 2.2, mat(TAN, mottle, 0.1));
      for (let x = 10; x < 50; x += 4) {
        ell(x, 40, 2.1, 1.7, mat(TAN, mottle, 0.12));
        line(x, 41, x + 0.3, 42.6, 0.35, TAN[9]);
      }
    });
    part(() => {
      path([[50, 56], [53, 60], [56, 61.5], [59, 59], [60, 56], [59, 53], [57, 51]], 0.85, mat(BLACK, (lx, ly, x, y) => ((x + y) % 5 < 2 ? 0.12 : 0), 0.05));
    });
    part(() => {
      box(49, 36, 15, 18, 5, gloss(WHITE, -0.02));
      box(51, 37.6, 11, 6.4, 2.6, mat(SILVER, null, 0.15));
      ell(56.5, 48.2, 3.8, 3.8, mat(SILVER, null, -0.1));
      ell(56.5, 48.2, 3, 3, gloss(SILVER));
      line(56.5, 45.8, 56.5, 48, 0.4, K);
      for (let i = 0; i < 7; i++) {
        const q = Math.PI * 0.8 + i * Math.PI * 1.4 / 6;
        ell(56.5 + Math.cos(q) * 5, 48.2 + Math.sin(q) * 5, 0.3, 0.3, SILVER[5]);
      }
    });
  });

  function scene(f) {
    stamp(stack);
    const on = f % 16 < 12;
    part(() => {
      ell(56.5, 40.7, 2.7, 2.5, gloss(ORANGE, on ? 0.18 : -0.22));
      if (on) ell(55.8, 40, 1, 0.8, ORANGE[21]);
    });
    if (on) {
      for (const d of [[50.5, 39], [62.5, 39], [56.5, 34]]) {
        const dx = (d[0] - 56.5) / 6, dy = (d[1] - 40.5) / 6;
        for (let k = 0; k < 2.2; k += 0.5) glint(d[0] + dx * k, d[1] + dy * k, ORANGE[15]);
      }
    }
    for (let i = 0; i < 3; i++) {
      const rise = (f + i * 5) % 12;
      const x = 16 + i * 13;
      for (let k = 0; k < 14; k += 0.4) {
        const y = 25 - k - rise / 2;
        const dx = 2.4 * Math.sin((k + f / 2) * 0.7 + i);
        const c = k < 5 ? ORANGE[13] : k < 10 ? ORANGE[16] : ORANGE[19];
        glint(x + dx, y, c, k > 11 ? 2 : 3);
        if (k < 11) glint(x + dx - 0.2, y, ORANGE[19], 1);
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
return electric_blanket_hi;
},
function(){
const mosquito_zapper_hi = (() => {
  // 電撃殺虫灯　12fps・48コマ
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

  const VIO = ramp("140a2c 2a1650 432078 5e2ca8 8a46dc b070ff d8b0ff f4e8ff ffffff");
  const frameMat = gloss(BLACK, 0.02, speck);
  const front = bake(() => {
    // 格子
    for (let x = 18; x <= 52; x += 6.8) line(x, 24, x, 54, 0.6, (nx, ny, nz, lx, ly, px0, py0) => pick(BLACK, (ly < 34 ? 0.6 : 0.4) - nx * 0.3, px0, py0));
    line(17, 39, 53, 39, 0.6, mat(BLACK));
    part(() => {
      box(14.8, 22, 4.4, 34, 1.4, frameMat);
      box(50.8, 22, 4.4, 34, 1.4, frameMat);
    });
    part(() => {
      poly([[30, 13], [40, 13], [56, 22], [59.4, 26.4], [10.6, 26.4], [14, 22]], (nx, ny, nz, lx, ly, x, y) => {
        let v = 0.55 - (lx - 35) / 52 + speck(lx, ly, x, y) * 0.5;
        if (ly >= 23.4) v -= 0.22;
        if (Math.abs(ly - 23.2) < 0.4) v += 0.45;
        const rib = Math.abs(((lx - 35) / (ly - 8)) * 9 % 3);
        if (ly < 22.6 && rib < 0.35) v -= 0.16;
        return pick(BLACK, v, x, y);
      });
      box(30.6, 12.6, 9.4, 3.6, 1.2, gloss(BLACK, 0.12));
    });
    part(() => {
      box(13, 53, 45, 6.4, 2.4, frameMat);
      line(16, 54.4, 54, 54.4, 0.3, BLACK[16]);
      poly([[20, 59], [50, 59], [45, 63.4], [25, 63.4]], mat(BLACK, speck, -0.05));
    });
  });
  const top = bake(() => {
    part(() => {
      area(30, 3.5, 40, 12.5, (lx, ly, x, y) => {
        const nx = (lx - 35) / 4.7, ny = (ly - 8) / 4.3, d = Math.hypot(nx, ny);
        if (d > 1 || d < 0.52) return 0;
        const s = (d - 0.76) / 0.24;
        return gloss(SILVER)(nx / d * s, ny / d * s, Math.sqrt(Math.max(0, 1 - s * s)), lx, ly, x, y);
      });
      line(35, 11.5, 35, 15, 1.1, gloss(SILVER));
    });
  });

  function scene(f) {
    const ph = f * TAU / N;
    const p = 1.5 + 1.5 * Math.sin(ph * 4);
    stamp(top);
    // 紫の光
    part(() => {
      box(17, 24, 37, 31, 1, (nx, ny, nz, lx, ly, x, y) => {
        const d = Math.hypot((lx - 35) / (14 + p * 1.5), (ly - 39) / 19);
        return pick(VIO, 0.56 - d * 0.44 + p * 0.025 + (((x + y) & 1) ? 0.01 : -0.01), x, y);
      });
    });
    part(() => {
      for (const x0 of [29, 37]) {
        cyl(x0, 28, 5, 23, (nx, ny, nz, lx, ly, x, y) => pick(VIO, 0.36 + nz * 0.46 + p * 0.06 - Math.abs(nx + 0.3) * 0.08 + (Math.abs(nx + 0.35) < 0.16 ? 0.24 : 0), x, y));
      }
      box(28, 25.8, 15, 3.2, 1, gloss(SILVER));
      box(28, 50, 15, 3.2, 1, gloss(SILVER));
    });
    stamp(front);
    const s = f % 12;
    if (s < 4) {
      const i0 = Math.floor(f / 12) % 4;
      const bx = [22, 46, 24, 44][i0], by = [34, 45, 47, 32][i0];
      const pts = [[-4, -5], [0, -2], [-2, 1], [3, 3], [1, 6]];
      for (let i = 1; i < pts.length; i++) {
        line(bx + pts[i - 1][0], by + pts[i - 1][1], bx + pts[i][0], by + pts[i][1], 0.95, BLUE[18]);
        line(bx + pts[i - 1][0], by + pts[i - 1][1], bx + pts[i][0], by + pts[i][1], 0.4, s < 2 ? WHITEC : BLUE[20]);
      }
      sparkle(bx, by, s < 2 ? 5 : 2, BLUE[17]);
      for (const q of [[-6, 2], [5, -4], [6, 5]]) glint(bx + q[0] * (1 + s * 0.15), by + q[1] * (1 + s * 0.15), BLUE[19]);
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
return mosquito_zapper_hi;
},
function(){
const water_flosser_hi = (() => {
  // 口腔洗浄器　12fps・48コマ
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

  const GLASS = ramp("2c4a6c 5a86ac 88b4d4 c4e4f6 e8f8ff ffffff");
  const plastic = gloss(WHITE, -0.04);
  const unit = bake(() => {
    part(() => box(9, 11, 21, 6.4, 2.2, plastic));
    part(() => {
      box(5, 37, 29, 27, 4.4, plastic);
      line(7, 58.5, 32, 58.5, 0.3, WHITE[6]);
      box(8, 40, 23, 4.4, 1.6, gloss(BLUE, 0.02));
      ell(19.5, 53, 6.4, 6.4, gloss(SILVER));
      ell(19.5, 53, 4.3, 4.3, mat(SILVER, null, -0.25));
      ell(19.5, 53, 3.6, 3.6, gloss(BLUE, 0.05));
      line(19.5, 50.3, 19.5, 52.6, 0.45, WHITEC);
      for (let i = 0; i < 8; i++) {
        const q = Math.PI * 0.75 + i * Math.PI * 1.5 / 7;
        ell(19.5 + Math.cos(q) * 7.8, 53 + Math.sin(q) * 7.8, 0.35, 0.35, SILVER[6]);
      }
    });
    // ホース
    part(() => {
      let prev = [32, 58];
      for (let i = 1; i <= 16; i++) {
        const u = i / 16, v = 1 - u;
        const x = v * v * 32 + 2 * u * v * 40 + u * u * 43;
        const y = v * v * 58 + 2 * u * v * 72 + u * u * 55;
        line(prev[0], prev[1], x, y, 1.35, gloss(SILVER, i % 2 ? -0.14 : 0.04));
        prev = [x, y];
      }
    });
    // ノズル
    part(() => {
      line(43, 53, 43, 33, 4.5, plastic);
      box(38.6, 39, 9.6, 4.2, 1.6, gloss(BLUE, 0.02));
      for (let y = 45; y <= 52; y += 1.6) line(40, y, 41.6, y, 0.3, WHITE[7]);
      ell(43.4, 34.4, 1.9, 2.3, gloss(BLUE));
      line(43, 47, 43, 50.4, 1.2, gloss(SILVER));
    });
    part(() => {
      box(39.8, 25, 7.2, 5.4, 1.6, gloss(SILVER));
      path([[43, 25], [43, 20.5], [44, 18.5], [46, 17.2], [50.4, 17]], 1.3, gloss(SILVER), 1);
    });
  });
  const jet = (x) => 17 + (x - 50) * (x - 50) / 28;

  function scene(f) {
    const wl = 22 + Math.sin(f * TAU / 24);
    // 水タンク
    part(() => {
      box(7, 15, 25, 23.4, 4, (nx, ny, nz, lx, ly, x, y) => pick(GLASS, 0.66 - nx * 0.2 + (Math.abs(lx - 9.6) < 0.7 ? 0.3 : 0), x, y));
      const surf = (lx) => wl + 0.5 * Math.sin(lx * 0.6 + f * TAU / 16);
      area(8.6, wl - 1, 29.4, 36.4, (lx, ly, x, y) => {
        const s = surf(lx);
        if (ly < s) return 0;
        if (ly < s + 0.9) return pick(AQUA, 0.92, x, y);
        const u = (lx - 19) / 10.5;
        return pick(AQUA, 0.62 - u * u * u * 0.22 - u * 0.1 - (ly - wl) * 0.014 + (Math.abs(lx - 11) < 0.8 ? 0.28 : 0) + (vn(x * 0.12, y * 0.12 - f * 0) - 0.5) * 0.12, x, y);
      });
      line(10.6, 18.5, 10.6, 33, 0.5, WHITEC);
      line(27.6, 18.5, 27.6, 21, 0.3, GLASS[20]);
      for (let y = 25; y <= 34; y += 3) line(25.4, y, 28, y, 0.22, AQUA[19]);
      for (let i = 0; i < 4; i++) {
        const y = 35 - ((f + i * 12) % 48) / 4;
        if (y > wl + 1.5) {
          const x = 14 + i * 3.8 + 0.6 * Math.sin((f + i * 9) * TAU / 16);
          ell(x, y, 0.85 + (i % 2) * 0.25, 0.85 + (i % 2) * 0.25, AQUA[19]);
          glint(x - 0.3, y - 0.3, WHITEC, 1);
        }
      }
    });
    stamp(unit);
    ell(10.6, 48.4, 1.3, 1.1, f % 16 < 10 ? LEAF[19] : LEAF[9]);
    if (f % 16 < 10) glint(10.2, 48, WHITEC, 1);
    // 水流
    for (let x = 50.6; x <= 63.5; x += 0.4) {
      const k = (x - f * 2 + 600) % 6;
      const y = jet(x);
      glint(x, y - 0.1, k < 2.4 ? WHITEC : AQUA[18]);
      glint(x, y + 0.7, k < 2.4 ? AQUA[17] : AQUA[13]);
    }
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 3) % 12;
      const x = [62, 56, 63.5, 58][i], y = [28, 29, 19, 9][i];
      if (t < 8) {
        const r = 1 + t * 0.28;
        part(() => {
          area(x - r - 1, y - r - 1, x + r + 1, y + r + 1, (lx, ly) => {
            const d = Math.hypot(lx - x, ly - y);
            return d <= r && d > r - 0.6 ? (ly < y ? AQUA[18] : AQUA[13]) : 0;
          });
        });
        glint(x - r * 0.4, y - r * 0.4, WHITEC);
      } else if (t < 10) {
        for (const q of [[-2.3, -2.3], [2.3, -2.3], [-2.3, 2.3], [2.3, 2.3]]) glint(x + q[0], y + q[1], AQUA[15]);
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
return water_flosser_hi;
},
function(){
const coconut_water_hi = (() => {
  // ココナッツジュース　12fps・48コマ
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

  const HUSK = ramp("102a10 1f4a1c 34701f 549a28 82c236 bde660 ecfca0");
  const fruit = bake(() => {
    part(() => {
      ell(35, 44, 24.4, 20.4, (nx, ny, nz, lx, ly, x, y) => {
        const v = lt(nx, ny, nz);
        const streak = (vn(x * 0.32 + nx * nx * 6 * nx, y * 0.05) - 0.5) * 0.18;
        return pick(HUSK, v * 0.76 + Math.pow(v, 6) * 0.2 + streak + speck(lx, ly, x, y) * 0.5 + (nx > 0.55 && ny > 0.35 ? 0.1 : 0), x, y);
      });
      poly([[23, 59], [47, 59], [42, 64.4], [28, 64.4]], mat(HUSK, mottle, -0.12));
      for (const s of [-1, 0, 1]) {
        path([[35 + s * 9, 33], [35 + s * 13, 41], [35 + s * 15, 50]], 0.5, HUSK[s < 0 ? 17 : 5], 0.7);
        path([[35 + s * 15, 50], [35 + s * 12, 57], [35 + s * 7, 62]], 0.7, HUSK[s < 0 ? 6 : 4], 0.4);
        if (s <= 0) line(35 + s * 9 - 0.8, 34, 35 + s * 15 - 0.8, 49, 0.25, HUSK[19]);
      }
    });
    part(() => {
      ell(35, 28, 17.3, 7.2, mat(TAN, (lx, ly, x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.3, 0.12));
      ell(35, 28.6, 12.6, 4.8, (nx, ny, nz, lx, ly, x, y) => pick(TAN, 0.96 - Math.max(0, -ny) * 0.14 + speck(lx, ly, x, y) * 0.3, x, y));
      ell(35, 29.1, 9.4, 3.2, (nx, ny, nz, lx, ly, x, y) => pick(AQUA, 0.82 + ny * 0.14 - Math.max(0, -ny - 0.4) * 0.5, x, y));
      line(29, 28.4, 34, 28, 0.35, WHITEC);
      line(37, 30.6, 41, 30, 0.25, AQUA[21]);
    });
  });
  const petalMat = (nx, ny, nz, lx, ly, x, y) => pick(PINK, 0.36 + 0.5 * lt(nx, ny, nz) + (vn(x * 0.4, y * 0.4) - 0.5) * 0.16, x, y);

  function scene(f) {
    const ph = f * TAU / N;
    const d = 1.3 * Math.sin(ph * 2);
    const dp = Math.round(d * Z);
    stamp(fruit, dp, 0);
    // 縞ストロー
    const run = (f * 2) % 24;
    part(() => {
      line(36 + d, 29, 47 + d, 8, 2.2, (nx, ny, nz, lx, ly, x, y, t) => {
        const u = t * 24;
        const l = lt(nx, ny, nz);
        if (Math.abs(u - run) < 3) return pick(AQUA, (u < run ? 0.75 : 0.95) + nz * 0.1, x, y);
        return (((u + (nx + ny) * 1.2) / 3.2) | 0) % 2 ? pick(RED, 0.2 + 0.7 * l, x, y) : pick(WHITE, 0.35 + 0.65 * l, x, y);
      });
      line(47 + d, 8, 56 + d, 7, 2.2, (nx, ny, nz, lx, ly, x, y) => (((lx - d + ny * 2) / 3) | 0) % 2 ? pick(RED, 0.2 + 0.7 * lt(nx, ny, nz), x, y) : pick(WHITE, 0.35 + 0.65 * lt(nx, ny, nz), x, y));
      ell(56.4 + d, 7, 1.1, 2.1, mat(RED, null, -0.1));
    });
    // 蘭の花
    part(() => {
      const cx = 19 + d, cy = 28;
      line(cx, cy, cx - 8, cy + 8, 3.1, mat(LEAF, mottle, 0.02), 0.4);
      line(cx - 1, cy + 1, cx - 7.4, cy + 7.4, 0.3, LEAF[18]);
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + i * TAU / 5 + 0.08 * Math.sin(ph);
        part(() => {
          ell(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, 4.7, 4.7, petalMat);
          line(cx + Math.cos(a) * 2, cy + Math.sin(a) * 2, cx + Math.cos(a) * 7.6, cy + Math.sin(a) * 7.6, 0.3, PINK[8]);
          for (const s of [-0.4, 0.4]) line(cx + Math.cos(a) * 2, cy + Math.sin(a) * 2, cx + Math.cos(a + s) * 6.4, cy + Math.sin(a + s) * 6.4, 0.22, PINK[10]);
        });
      }
      ell(cx, cy, 2.9, 2.9, gloss(YELLOW, -0.02, speck));
      ell(cx, cy, 0.9, 0.9, RED[10]);
      for (let i = 0; i < 5; i++) ell(cx + Math.cos(i * 1.26) * 1.7, cy + Math.sin(i * 1.26) * 1.7, 0.35, 0.35, ORANGE[10]);
    });
    if (f % 16 < 8) sparkle(21 + d, 43, f % 16 < 4 ? 2.2 : 1.1, HUSK[18]);
    if (run > 16) sparkle(60 + d, 12, 1.4, AQUA[16]);
  }

  return function(frame = 0) {
    reset(fb);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return coconut_water_hi;
}
]);
