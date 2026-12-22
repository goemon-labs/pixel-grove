window.pixelBatch("3201-hi",[
function(){
const clenchedfist_hi = (() => {
  // 握りこぶし　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 点列に沿って太さが変わる管（指・毛束・縄など）
  function tube(L, pts, rs, fn) {
    for (let i = 0; i < pts.length - 1; i++) cap(L, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rs[i], rs[i + 1], fn);
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // ハート形。fn(nx,ny,nz,e,x,y,lx,ly): e=中心0〜縁1
  function heartF(lx, ly, cx, cy, s) {
    const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1, a = x * x + y * y - 1;
    return a * a * a - x * x * y * y * y;
  }
  function heart(L, cx, cy, s, fn) {
    area(L, cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly, x, y) => {
      if (heartF(lx, ly, cx, cy, s) > 0) return 0;
      let lo = 0.05, hi = 1.0;
      for (let i = 0; i < 7; i++) {
        const m = (lo + hi) / 2;
        if (heartF(lx, ly, cx, cy, s * m) < 0) hi = m; else lo = m;
      }
      const m = 1 - Math.min(1, hi * 1.0), q = cl(1 - m * 1.0, 0, 1);
      const dx = lx - cx, dy = ly - (cy + s * 0.12), dl = Math.hypot(dx, dy) || 1;
      const e = cl(hi, 0, 1), nzz = Math.sqrt(Math.max(0, 1 - e * e));
      return fn((dx / dl) * e, (dy / dl) * e, nzz, e, x, y, lx, ly);
    });
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!L.d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・拡大縮小(sx,sy)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転と拡縮の支点(設計座標)。maskを渡すとその層の形の内側だけ描く
  function blit(L, a, cx, cy, tx, ty, sx, sy, mask) {
    if (sx === undefined) sx = 1;
    if (sy === undefined) sy = sx;
    cx *= Z; cy *= Z; tx = Math.round(tx * Z); ty = Math.round(ty * Z);
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    if (bb[2] < 0) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sx, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (mask && !mask.d[y * size + x]) continue;
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sxp = Math.floor(cx + (dx * ca + dy * sa) / sx), syp = Math.floor(cy + (-dx * sa + dy * ca) / sy);
        if (sxp < bb[0] || sxp > bb[2] || syp < bb[1] || syp > bb[3]) continue;
        const c = L.d[syp * size + sxp];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（髪や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty) {
    const bb = L.bb;
    ty = Math.round(ty * Z);
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = Math.round(dxFn(sy));
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const c = L.d[sy * size + sx], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = c;
      }
    }
  }
  // きらめき（設計座標）。r=腕の長さ
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), Math.max(1, Math.round(r * Z)), c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function dot(x, y, r, c) {
    const px = Math.round(x * Z), py = Math.round(y * Z), q = Math.round(r * Z);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (i * i + j * j <= q * q + 0.5) put(px + i, py + j, c);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) { if (typeof s === "function") s(); else drawSpark(s); }
    ctx.putImageData(frameData, 0, 0);
  }
  // 肌
  const skin = ramp(["#4e2220", "#85402f", "#bf6f4e", "#e69c74", "#f9c29a", "#ffddbf", "#fff1e0"], 20);
  const skinD = ramp(["#2a120f", "#4f2616", "#7d4126", "#a8643c", "#c98a58", "#e2ab7c", "#f2c79e"], 20);
  function sk(R, nx, ny, nz, x, y, bias) {
    return pick(R, lt(nx, ny, nz) * 0.84 + 0.05 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025 + (bias || 0), x, y, 0.07);
  }
  const nailR = ramp(["#b06a5a", "#d9937f", "#f0b8a4", "#ffd6c6", "#ffeadf"], 8);
  // 指などの管。点列pts、半径rs、色の帯R
  function limb(L, pts, rs, R, bias) {
    tube(L, pts, rs, (nx, ny, nz, t, s, lx, ly, x, y) => sk(R, nx, ny, nz, x, y, bias));
  }
  // 関節のしわ（短い暗線）
  function crease(L, x0, y0, x1, y1, R) {
    cap(L, x0, y0, x1, y1, 0.45, 0.45, () => R[4]);
  }
  function nail(L, cx, cy, rx, ry) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.95 + 0.1, x, y, 0.06));
  }
  function glossy(L, cx, cy, rx, ry, R, k) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => {
      const c = L.d[y * size + x];
      return c ? mix(c, R, k * (nz * nz)) : 0;
    });
  }
  // 指一本：根元(x0,y0)→先端(x1,y1)。joints=しわの位置(0〜1)、nl=爪の大きさ(0で無し)
  function digit(L, x0, y0, x1, y1, r0, r1, joints, nl, R) {
    R = R || skin;
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, vx = -uy, vy = ux;
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.84 + 0.06 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025;
      if (Math.abs(s) > 0.84) v -= 0.12;
      return pick(R, v, x, y, 0.07);
    });
    for (const q of joints) {
      const cx = x0 + dx * q, cy = y0 + dy * q, r = r0 + (r1 - r0) * q;
      crease(L, cx - vx * r * 0.62, cy - vy * r * 0.62, cx + vx * r * 0.62, cy + vy * r * 0.62, R);
      crease(L, cx + ux * 1.5 - vx * r * 0.42, cy + uy * 1.5 - vy * r * 0.42, cx + ux * 1.5 + vx * r * 0.45, cy + uy * 1.5 + vy * r * 0.45, R);
    }
    if (nl) {
      const ex = x1 - ux * r1 * 0.55, ey = y1 - uy * r1 * 0.55;
      ell(L, ex, ey, r1 * 0.55, r1 * 0.7, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.9 + 0.1, x, y, 0.06));
    }
  }
  const redR = ramp(["#2a0612", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff6a58", "#ffc2ae"], 22);
  // つやつやの赤いハート用の色。e=縁からの距離(0中心〜1縁)
  function redHeart(nx, ny, nz, e, x, y) {
    let v = lt(nx, ny, nz) * 0.86 + 0.08 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.03;
    if (e > 0.9) v -= 0.1;
    if (e > 0.72 && nx * 0.6 + ny * 0.8 > 0.45) v += 0.1;
    const sx = nx + 0.42, sy = ny + 0.5, sp = sx * sx + sy * sy, spec = Math.max(0, 1 - sp / 0.2);
    v += 0.42 * spec * spec;
    if (spec > 0.84) return hex("#fff4ee");
    return pick(redR, v, x, y, 0.06);
  }
  // 細い光の線（設計座標）。c=芯の色 c2=ふち
  function ray(x0, y0, x1, y1, c, c2) {
    post.push(() => {
      const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
      for (let i = 0; i <= n; i++) {
        const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
        put(px + 1, py, c2); put(px, py + 1, c2); put(px, py, c);
      }
    });
  }
  // 目の形（アーモンド形）。fn(dx 左右-1〜1, dv 上0〜下1, lx, ly, x, y, 上端y, 下端y)
  function eyeArea(L, cx, cy, A, B, fn) {
    area(L, cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly, x, y) => {
      const dx = (lx - cx) / A;
      if (dx <= -1 || dx >= 1) return 0;
      const pf = Math.pow(1 - dx * dx, 0.7), top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return 0;
      return fn(dx, (ly - top) / (bot - top), lx, ly, x, y, top, bot);
    });
  }
  function eyeTop(cx, cy, A, B, dx) { return cy - B * Math.pow(1 - dx * dx, 0.7); }
  const lashK = hex("#1c1024"), lashM = hex("#3a2646");
  // まつ毛（上まぶたの縁から外へ向かう細い毛）
  function lashes(L, cx, cy, A, B, ts, spread, len, dir) {
    for (const t of ts) {
      const bx = cx + t * A, by = eyeTop(cx, cy, A, B, t) + 0.8;
      const ang = -Math.PI / 2 + t * spread * (dir || 1);
      const ln = len + 3 * Math.abs(t);
      cap(L, bx, by, bx + Math.cos(ang) * ln, by + Math.sin(ang) * ln, 1.1, 0.3, (nx, ny, nz, tt) => (tt > 0.65 ? lashM : lashK));
    }
  }
  const irisB = ramp(["#06103e", "#12308f", "#2262d8", "#4d9cf2", "#9fdcff", "#e6faff"], 22);
  const scl = ramp(["#aab3cf", "#d5dbec", "#f2f5fb", "#ffffff"], 12);
  const lidR = ramp(["#7c3a31", "#b46a50", "#e49a76", "#f9c29c", "#ffdcbf"], 14);
  // 目一個ぶんの部品を作る。o={ir:虹彩半径, pr:瞳孔半径, iy:虹彩の中心のずれ, ramp:虹彩の色, ts:まつ毛の位置, ln:まつ毛の長さ, flick:目尻のはね, hs:光の大きさ}
  function makeEye(cx, cy, A, B, o) {
    const E = { cx, cy, A, B, eye: mk(), iris: mk(), hl: mk(), colTop: new Int16Array(size), colBot: new Int16Array(size), iy: o.iy || 1 };
    const eye = E.eye, ir = o.ir, pr = o.pr;
    eyeArea(eye, cx, cy, A, B, (dx, dv, lx, ly, x, y, top, bot) => {
      if (ly < top + 1.5 + 1.4 * dx * dx) return lashK;
      let v = 0.86 - 0.22 * Math.max(0, 1 - (ly - top - 1.5) / 4.2) - 0.16 * Math.max(0, Math.abs(dx) - 0.7) / 0.3 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.05;
      if (bot - ly < 1.4) return pick(lidR, 0.7 + (bot - ly) * 0.15, x, y, 0.05);
      if (Math.abs(dx) > 0.8) v -= 0.1;
      return pick(scl, v, x, y, 0.05);
    });
    if (o.flick) cap(eye, cx - A * o.flick + 0.6, cy + 1, cx - A * o.flick - 2.4, cy + 4, 1.2, 0.4, () => lashK);
    if (o.ts) lashes(eye, cx, cy, A, B, o.ts, o.spread || 0.7, o.ln || 4, o.dir);
    fin(eye);
    ell(E.iris, cx, cy + E.iy, ir, ir, (nx, ny, nz, lx, ly, x, y, d) => {
      const r = Math.sqrt(d), ang = Math.atan2(ny, nx);
      if (pr && r < pr / ir) return pick(ramp(["#02030c", "#0b1030", "#1a1e48"], 6), 0.2 + 0.4 * Math.max(0, ny), x, y, 0.05);
      let v = 0.34 + 0.34 * (ny * 0.5 + 0.5) + 0.2 * (1 - r) + (vn(ang * 4.2 + 3, r * 5) - 0.5) * 0.22;
      if (r > 0.86) v -= 0.3 * (r - 0.86) / 0.14;
      if (ny < -0.2) v -= 0.1 * (-ny);
      return pick(o.ramp, v, x, y, 0.07);
    });
    fin(E.iris);
    const hs = o.hs || 1;
    ell(E.hl, cx - 0.4 * ir, cy + E.iy - 0.38 * ir, 0.3 * ir * hs, 0.27 * ir * hs, (nx, ny, nz) => (nx * nx + ny * ny > 0.72 ? hex("#e0eeff") : hex("#ffffff")));
    ell(E.hl, cx + 0.44 * ir, cy + E.iy + 0.4 * ir, 0.14 * ir * hs, 0.13 * ir * hs, () => hex("#ffffff"));
    if (o.glow !== 0) ell(E.hl, cx + 0.1 * ir, cy + E.iy + 0.74 * ir, 0.36 * ir, 0.08 * ir, () => (o.glowC || hex("#cdeeff")));
    fin(E.hl);
    for (let x = 0; x < size; x++) {
      E.colTop[x] = -1; E.colBot[x] = -1;
      for (let y = 0; y < size; y++) if (eye.d[y * size + x]) { if (E.colTop[x] < 0) E.colTop[x] = y; E.colBot[x] = y; }
    }
    return E;
  }
  // まぶたを上から a(0〜1) まで閉じる。tx=目全体の横ずれ(設計座標)は使わず、そのまま重ねる
  function lidDraw(E, a) {
    const eye = E.eye;
    for (let x = eye.bb[0]; x <= eye.bb[2]; x++) {
      if (E.colTop[x] < 0) continue;
      const t0 = E.colTop[x], b0 = E.colBot[x], ly = t0 + Math.round(a * (b0 - t0));
      for (let y = t0; y <= ly; y++) {
        const i = y * size + x;
        if (!eye.d[i] || eye.d[i] === lashK) continue;
        const v = 0.86 - 0.32 * (y - (E.cy - E.B) * Z) / (2 * E.B * Z) + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.05;
        fb[i] = y > ly - 3 ? lashK : pick(lidR, v, x, y, 0.06);
      }
    }
  }
  function eyeBlit(E, ox, oy) {
    blit(E.eye, 0, E.cx, E.cy, 0, 0);
    blit(E.iris, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye);
  }
  function eyeHl(E, ox, oy) { blit(E.hl, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye); }
  // 既に描いた部分の上だけに描く（はみ出し防止）
  function on(L, fn) { return (nx, ny, nz, lx, ly, x, y, d) => (L.d[y * size + x] ? fn(nx, ny, nz, lx, ly, x, y, d) : 0); }
  // 点列に沿った一本の毛房。最も近い線分から、道に沿った位置uと左右位置sを求めて、毛筋の模様をつける
  function hairLock(L, q, seed, R) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy);
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of q) { x0 = Math.min(x0, p[0] - p[2]); x1 = Math.max(x1, p[0] + p[2]); y0 = Math.min(y0, p[1] - p[2]); y1 = Math.max(y1, p[1] + p[2]); }
    area(L, x0 - 1, y0 - 1, x1 + 1, y1 + 1, (lx, ly, x, y) => {
      let best = 1e9, bi = -1, bt = 0, bs = 0;
      for (let i = 0; i < n - 1; i++) {
        const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy;
        const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
        const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, d = Math.sqrt(px * px + py * py) / r;
        if (d < best) { best = d; bi = i; bt = t; bs = ((lx - ax) * -dy + (ly - ay) * dx) / Math.sqrt(l2) / r; }
      }
      if (best >= 1) return 0;
      const r = q[bi][2] + (q[bi + 1][2] - q[bi][2]) * bt, u = cum[bi] + (cum[bi + 1] - cum[bi]) * bt;
      const d0 = vd[bi], d1 = vd[bi + 1], dd = [d0[0] + (d1[0] - d0[0]) * bt, d0[1] + (d1[1] - d0[1]) * bt];
      const s = cl(bs, -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
      const px = -dd[1] * s, py = dd[0] * s;
      let v = lt(px, py, nz) * 0.74 + 0.04;
      const sr = s * r;
      v += (vn(sr * 1.6 + seed, u * 0.22) - 0.5) * 0.36 + (Math.sin(sr * 2.9 + vn(u * 0.3, sr * 0.5 + seed) * 5) * 0.5 + 0.5 - 0.5) * 0.12;
      v += (h2(x, y) - 0.5) * 0.04;
      if (Math.abs(s) > 0.9) v -= 0.1;
      return pick(R, v, x, y, 0.07);
    });
  }
  // なめらかな帯（点列[x,y,r]に沿う管）。線分ごとに範囲だけを調べるので軽い。
  // fn(nx,ny,nz,u:道のり,s:左右-1〜1,r:半径,x,y,lx,ly,t:全体0〜1)
  const rbD = new Float32Array(size * size), rbI = new Int16Array(size * size), rbT = new Float32Array(size * size), rbS = new Float32Array(size * size);
  function ribbon(L, q, fn) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy) || 1e-6;
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let X0 = size, Y0 = size, X1 = -1, Y1 = -1;
    const seg = [];
    for (let i = 0; i < n - 1; i++) {
      const R = Math.max(q[i][2], q[i + 1][2]) + 0.3;
      const xa = Math.max(1, Math.floor((Math.min(q[i][0], q[i + 1][0]) - R) * Z)), xb = Math.min(size - 2, Math.ceil((Math.max(q[i][0], q[i + 1][0]) + R) * Z));
      const ya = Math.max(1, Math.floor((Math.min(q[i][1], q[i + 1][1]) - R) * Z)), yb = Math.min(size - 2, Math.ceil((Math.max(q[i][1], q[i + 1][1]) + R) * Z));
      seg.push([xa, ya, xb, yb]);
      if (xa < X0) X0 = xa; if (xb > X1) X1 = xb; if (ya < Y0) Y0 = ya; if (yb > Y1) Y1 = yb;
    }
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) rbD[y * size + x] = 9;
    for (let i = 0; i < n - 1; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy || 1e-6, sl = Math.sqrt(l2);
      const b = seg[i];
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
          const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
          const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
          const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t;
          const d = Math.sqrt(px * px + py * py) / r, k = y * size + x;
          if (d < rbD[k]) { rbD[k] = d; rbI[k] = i; rbT[k] = t; rbS[k] = ((lx - ax) * -dy + (ly - ay) * dx) / sl / r; }
        }
      }
    }
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const k = y * size + x;
        if (rbD[k] >= 1) continue;
        const i = rbI[k], t = rbT[k], r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, u = cum[i] + (cum[i + 1] - cum[i]) * t;
        const d0 = vd[i], d1 = vd[i + 1], ddx = d0[0] + (d1[0] - d0[0]) * t, ddy = d0[1] + (d1[1] - d0[1]) * t;
        const s = cl(rbS[k], -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
        const c = fn(-ddy * s, ddx * s, nz, u, s, r, x, y, (x + 0.5) / Z, (y + 0.5) / Z, (cum[i] + (cum[i + 1] - cum[i]) * t) / cum[n - 1]);
        if (c) L.d[k] = c;
      }
    }
  }
  // しずく形の層を作る。top=先端のy, by=ふくらみの中心y, br=ふくらみの半径, R=色の帯
  function dropLayer(cx, top, by, br, R, tilt) {
    const L = mk();
    area(L, cx - br - 1, top - 1, cx + br + 1, by + br + 1, (lx, ly, x, y) => {
      let w;
      if (ly < top) return 0;
      if (ly < by) { const t = (ly - top) / (by - top); w = br * Math.pow(t, 1.45); } else { const dd = (ly - by) / br; if (dd >= 1) return 0; w = br * Math.sqrt(1 - dd * dd); }
      const dx = lx - cx - (ly < by ? tilt * (1 - (ly - top) / (by - top)) : 0);
      if (w < 0.25 || Math.abs(dx) >= w) return 0;
      const nx = dx / w, nz = Math.sqrt(1 - nx * nx), ny = ly < by ? -0.35 * (1 - (ly - top) / (by - top)) : Math.min(1, (ly - by) / br) * 0.85;
      // 水らしい色：ふちが濃く、内側は明るく、下側に光が回り込む
      let v = 0.1 + 0.56 * Math.pow(nz, 0.95) + 0.14 * (-nx * 0.5 - ny * 0.6);
      if (ny > 0.15 && nz < 0.92) v += 0.34 * Math.min(1, (ny - 0.15) * 2) * (0.5 + 0.5 * (nx + 0.3));
      v += (fbm(x * 0.09, y * 0.09) - 0.5) * 0.05;
      return pick(R, v, x, y, 0.07);
    });
    return L;
  }
  // 列ごとに縦へずらして重ねる（髪や布の上下の波打ち用）。dyFn(元の列x)→ずらす画素数
  function blitCols(L, dyFn) {
    const bb = L.bb;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const sh = Math.round(dyFn(sx));
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const c = L.d[sy * size + sx], dy = sy + sh;
        if (!c || dy < 0 || dy >= size) continue;
        fb[dy * size + sx] = c;
      }
    }
  }
  // capの上だけに描く版
  function onc(L, fn) { return (nx, ny, nz, t, s, lx, ly, x, y) => (L.d[y * size + x] ? fn(nx, ny, nz, t, s, lx, ly, x, y) : 0); }

  const N = 48;
  const hand = mk(), thumb = mk();
  // 手の甲のかたまり
  ell(hand, 34, 37.5, 21.2, 22.5, (nx, ny, nz, lx, ly, x, y) => sk(skin, nx, ny, nz, x, y, -0.03));
  // 4本の指（曲げた中節を正面から見たところ）
  const cxs = [18.6, 28.3, 38, 47.7], tops = [15, 11.5, 12.5, 18], bots = [43, 44, 44, 42];
  for (let i = 0; i < 4; i++) {
    const cx = cxs[i], t = tops[i], b = bots[i];
    cap(hand, cx, t + 5.6, cx, b, 5.6, 5.6, (nx, ny, nz, tt, s, lx, ly, x, y) => {
      let v = lt(nx * 1.1, ny, nz) * 0.84 + 0.06 + (fbm(x * 0.12, y * 0.12) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025;
      if (Math.abs(s) > 0.84) v -= 0.14;
      return pick(skin, v, x, y, 0.07);
    });
    // 第二関節のしわ（細い線を2本、間にやわらかい影）
    const cy = 27 + (i === 3 ? 3 : 0) - (i === 1 ? 1 : 0);
    crease(hand, cx - 3.2, cy, cx + 3.0, cy + 0.15, skin);
    crease(hand, cx - 2.2, cy + 1.7, cx + 2.4, cy + 1.8, skin);
    crease(hand, cx - 1.6, cy - 2.0, cx + 1.6, cy - 1.9, skin);
    // 指先が手のひらへ食い込む爪
    ell(hand, cx, b - 2.6, 3.4, 2.1, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.9 + 0.05, x, y, 0.06));
    // 指の根元のつや
    ell(hand, cx - 1.8, t + 3.8, 1.5, 2.4, (nx, ny, nz, lx, ly, x, y) => pick(skin, 0.8 + 0.14 * nz, x, y, 0.04));
  }
  // 指と指の境目の影
  for (let i = 0; i < 3; i++) {
    const x = (cxs[i] + cxs[i + 1]) / 2;
    cap(hand, x, 21, x, 39, 0.35, 0.3, () => skin[5]);
  }
  fin(hand);
  // 親指（指の下をななめに横切る）
  cap(thumb, 11.5, 53, 44, 44.5, 6.8, 5.2, (nx, ny, nz, t, s, lx, ly, x, y) => {
    let v = lt(nx, ny, nz) * 0.84 + 0.06 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025;
    if (Math.abs(s) > 0.86) v -= 0.12;
    return pick(skin, v, x, y, 0.07);
  });
  crease(thumb, 36.2, 43.2, 37.4, 47.6, skin);
  crease(thumb, 37.6, 43.0, 38.8, 47.0, skin);
  crease(thumb, 21.5, 47.2, 22.5, 55.5, skin);
  crease(thumb, 23.2, 47.0, 24.2, 54.5, skin);
  nail(thumb, 43.4, 44.6, 2.6, 2.6);
  ell(thumb, 19, 49, 6, 1.2, (nx, ny, nz, lx, ly, x, y) => pick(skin, 0.8 + 0.1 * nz, x, y, 0.05));
  fin(thumb);

  function render(t) {
    const ph = t * Math.PI * 2 / N, sq = 0.5 - 0.5 * Math.cos(ph);
    const rot = 0.05 * Math.sin(ph * 2) * (0.4 + sq), jx = 0.35 * Math.sin(ph * 6) * sq;
    blit(hand, rot, 18, 60, jx, 1.8 * sq, 1 + 0.02 * sq, 1 - 0.03 * sq);
    blit(thumb, rot, 18, 60, jx - 0.5 * sq, 1.1 * sq, 1 + 0.02 * sq, 1 - 0.03 * sq);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return clenchedfist_hi;
},
function(){
const okhand_hi = (() => {
  // OKサインの手　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 点列に沿って太さが変わる管（指・毛束・縄など）
  function tube(L, pts, rs, fn) {
    for (let i = 0; i < pts.length - 1; i++) cap(L, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rs[i], rs[i + 1], fn);
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // ハート形。fn(nx,ny,nz,e,x,y,lx,ly): e=中心0〜縁1
  function heartF(lx, ly, cx, cy, s) {
    const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1, a = x * x + y * y - 1;
    return a * a * a - x * x * y * y * y;
  }
  function heart(L, cx, cy, s, fn) {
    area(L, cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly, x, y) => {
      if (heartF(lx, ly, cx, cy, s) > 0) return 0;
      let lo = 0.05, hi = 1.0;
      for (let i = 0; i < 7; i++) {
        const m = (lo + hi) / 2;
        if (heartF(lx, ly, cx, cy, s * m) < 0) hi = m; else lo = m;
      }
      const m = 1 - Math.min(1, hi * 1.0), q = cl(1 - m * 1.0, 0, 1);
      const dx = lx - cx, dy = ly - (cy + s * 0.12), dl = Math.hypot(dx, dy) || 1;
      const e = cl(hi, 0, 1), nzz = Math.sqrt(Math.max(0, 1 - e * e));
      return fn((dx / dl) * e, (dy / dl) * e, nzz, e, x, y, lx, ly);
    });
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!L.d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・拡大縮小(sx,sy)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転と拡縮の支点(設計座標)。maskを渡すとその層の形の内側だけ描く
  function blit(L, a, cx, cy, tx, ty, sx, sy, mask) {
    if (sx === undefined) sx = 1;
    if (sy === undefined) sy = sx;
    cx *= Z; cy *= Z; tx = Math.round(tx * Z); ty = Math.round(ty * Z);
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    if (bb[2] < 0) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sx, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (mask && !mask.d[y * size + x]) continue;
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sxp = Math.floor(cx + (dx * ca + dy * sa) / sx), syp = Math.floor(cy + (-dx * sa + dy * ca) / sy);
        if (sxp < bb[0] || sxp > bb[2] || syp < bb[1] || syp > bb[3]) continue;
        const c = L.d[syp * size + sxp];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（髪や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty) {
    const bb = L.bb;
    ty = Math.round(ty * Z);
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = Math.round(dxFn(sy));
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const c = L.d[sy * size + sx], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = c;
      }
    }
  }
  // きらめき（設計座標）。r=腕の長さ
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), Math.max(1, Math.round(r * Z)), c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function dot(x, y, r, c) {
    const px = Math.round(x * Z), py = Math.round(y * Z), q = Math.round(r * Z);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (i * i + j * j <= q * q + 0.5) put(px + i, py + j, c);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) { if (typeof s === "function") s(); else drawSpark(s); }
    ctx.putImageData(frameData, 0, 0);
  }
  // 肌
  const skin = ramp(["#4e2220", "#85402f", "#bf6f4e", "#e69c74", "#f9c29a", "#ffddbf", "#fff1e0"], 20);
  const skinD = ramp(["#2a120f", "#4f2616", "#7d4126", "#a8643c", "#c98a58", "#e2ab7c", "#f2c79e"], 20);
  function sk(R, nx, ny, nz, x, y, bias) {
    return pick(R, lt(nx, ny, nz) * 0.84 + 0.05 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025 + (bias || 0), x, y, 0.07);
  }
  const nailR = ramp(["#b06a5a", "#d9937f", "#f0b8a4", "#ffd6c6", "#ffeadf"], 8);
  // 指などの管。点列pts、半径rs、色の帯R
  function limb(L, pts, rs, R, bias) {
    tube(L, pts, rs, (nx, ny, nz, t, s, lx, ly, x, y) => sk(R, nx, ny, nz, x, y, bias));
  }
  // 関節のしわ（短い暗線）
  function crease(L, x0, y0, x1, y1, R) {
    cap(L, x0, y0, x1, y1, 0.45, 0.45, () => R[4]);
  }
  function nail(L, cx, cy, rx, ry) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.95 + 0.1, x, y, 0.06));
  }
  function glossy(L, cx, cy, rx, ry, R, k) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => {
      const c = L.d[y * size + x];
      return c ? mix(c, R, k * (nz * nz)) : 0;
    });
  }
  // 指一本：根元(x0,y0)→先端(x1,y1)。joints=しわの位置(0〜1)、nl=爪の大きさ(0で無し)
  function digit(L, x0, y0, x1, y1, r0, r1, joints, nl, R) {
    R = R || skin;
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, vx = -uy, vy = ux;
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.84 + 0.06 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025;
      if (Math.abs(s) > 0.84) v -= 0.12;
      return pick(R, v, x, y, 0.07);
    });
    for (const q of joints) {
      const cx = x0 + dx * q, cy = y0 + dy * q, r = r0 + (r1 - r0) * q;
      crease(L, cx - vx * r * 0.62, cy - vy * r * 0.62, cx + vx * r * 0.62, cy + vy * r * 0.62, R);
      crease(L, cx + ux * 1.5 - vx * r * 0.42, cy + uy * 1.5 - vy * r * 0.42, cx + ux * 1.5 + vx * r * 0.45, cy + uy * 1.5 + vy * r * 0.45, R);
    }
    if (nl) {
      const ex = x1 - ux * r1 * 0.55, ey = y1 - uy * r1 * 0.55;
      ell(L, ex, ey, r1 * 0.55, r1 * 0.7, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.9 + 0.1, x, y, 0.06));
    }
  }
  const redR = ramp(["#2a0612", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff6a58", "#ffc2ae"], 22);
  // つやつやの赤いハート用の色。e=縁からの距離(0中心〜1縁)
  function redHeart(nx, ny, nz, e, x, y) {
    let v = lt(nx, ny, nz) * 0.86 + 0.08 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.03;
    if (e > 0.9) v -= 0.1;
    if (e > 0.72 && nx * 0.6 + ny * 0.8 > 0.45) v += 0.1;
    const sx = nx + 0.42, sy = ny + 0.5, sp = sx * sx + sy * sy, spec = Math.max(0, 1 - sp / 0.2);
    v += 0.42 * spec * spec;
    if (spec > 0.84) return hex("#fff4ee");
    return pick(redR, v, x, y, 0.06);
  }
  // 細い光の線（設計座標）。c=芯の色 c2=ふち
  function ray(x0, y0, x1, y1, c, c2) {
    post.push(() => {
      const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
      for (let i = 0; i <= n; i++) {
        const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
        put(px + 1, py, c2); put(px, py + 1, c2); put(px, py, c);
      }
    });
  }
  // 目の形（アーモンド形）。fn(dx 左右-1〜1, dv 上0〜下1, lx, ly, x, y, 上端y, 下端y)
  function eyeArea(L, cx, cy, A, B, fn) {
    area(L, cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly, x, y) => {
      const dx = (lx - cx) / A;
      if (dx <= -1 || dx >= 1) return 0;
      const pf = Math.pow(1 - dx * dx, 0.7), top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return 0;
      return fn(dx, (ly - top) / (bot - top), lx, ly, x, y, top, bot);
    });
  }
  function eyeTop(cx, cy, A, B, dx) { return cy - B * Math.pow(1 - dx * dx, 0.7); }
  const lashK = hex("#1c1024"), lashM = hex("#3a2646");
  // まつ毛（上まぶたの縁から外へ向かう細い毛）
  function lashes(L, cx, cy, A, B, ts, spread, len, dir) {
    for (const t of ts) {
      const bx = cx + t * A, by = eyeTop(cx, cy, A, B, t) + 0.8;
      const ang = -Math.PI / 2 + t * spread * (dir || 1);
      const ln = len + 3 * Math.abs(t);
      cap(L, bx, by, bx + Math.cos(ang) * ln, by + Math.sin(ang) * ln, 1.1, 0.3, (nx, ny, nz, tt) => (tt > 0.65 ? lashM : lashK));
    }
  }
  const irisB = ramp(["#06103e", "#12308f", "#2262d8", "#4d9cf2", "#9fdcff", "#e6faff"], 22);
  const scl = ramp(["#aab3cf", "#d5dbec", "#f2f5fb", "#ffffff"], 12);
  const lidR = ramp(["#7c3a31", "#b46a50", "#e49a76", "#f9c29c", "#ffdcbf"], 14);
  // 目一個ぶんの部品を作る。o={ir:虹彩半径, pr:瞳孔半径, iy:虹彩の中心のずれ, ramp:虹彩の色, ts:まつ毛の位置, ln:まつ毛の長さ, flick:目尻のはね, hs:光の大きさ}
  function makeEye(cx, cy, A, B, o) {
    const E = { cx, cy, A, B, eye: mk(), iris: mk(), hl: mk(), colTop: new Int16Array(size), colBot: new Int16Array(size), iy: o.iy || 1 };
    const eye = E.eye, ir = o.ir, pr = o.pr;
    eyeArea(eye, cx, cy, A, B, (dx, dv, lx, ly, x, y, top, bot) => {
      if (ly < top + 1.5 + 1.4 * dx * dx) return lashK;
      let v = 0.86 - 0.22 * Math.max(0, 1 - (ly - top - 1.5) / 4.2) - 0.16 * Math.max(0, Math.abs(dx) - 0.7) / 0.3 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.05;
      if (bot - ly < 1.4) return pick(lidR, 0.7 + (bot - ly) * 0.15, x, y, 0.05);
      if (Math.abs(dx) > 0.8) v -= 0.1;
      return pick(scl, v, x, y, 0.05);
    });
    if (o.flick) cap(eye, cx - A * o.flick + 0.6, cy + 1, cx - A * o.flick - 2.4, cy + 4, 1.2, 0.4, () => lashK);
    if (o.ts) lashes(eye, cx, cy, A, B, o.ts, o.spread || 0.7, o.ln || 4, o.dir);
    fin(eye);
    ell(E.iris, cx, cy + E.iy, ir, ir, (nx, ny, nz, lx, ly, x, y, d) => {
      const r = Math.sqrt(d), ang = Math.atan2(ny, nx);
      if (pr && r < pr / ir) return pick(ramp(["#02030c", "#0b1030", "#1a1e48"], 6), 0.2 + 0.4 * Math.max(0, ny), x, y, 0.05);
      let v = 0.34 + 0.34 * (ny * 0.5 + 0.5) + 0.2 * (1 - r) + (vn(ang * 4.2 + 3, r * 5) - 0.5) * 0.22;
      if (r > 0.86) v -= 0.3 * (r - 0.86) / 0.14;
      if (ny < -0.2) v -= 0.1 * (-ny);
      return pick(o.ramp, v, x, y, 0.07);
    });
    fin(E.iris);
    const hs = o.hs || 1;
    ell(E.hl, cx - 0.4 * ir, cy + E.iy - 0.38 * ir, 0.3 * ir * hs, 0.27 * ir * hs, (nx, ny, nz) => (nx * nx + ny * ny > 0.72 ? hex("#e0eeff") : hex("#ffffff")));
    ell(E.hl, cx + 0.44 * ir, cy + E.iy + 0.4 * ir, 0.14 * ir * hs, 0.13 * ir * hs, () => hex("#ffffff"));
    if (o.glow !== 0) ell(E.hl, cx + 0.1 * ir, cy + E.iy + 0.74 * ir, 0.36 * ir, 0.08 * ir, () => (o.glowC || hex("#cdeeff")));
    fin(E.hl);
    for (let x = 0; x < size; x++) {
      E.colTop[x] = -1; E.colBot[x] = -1;
      for (let y = 0; y < size; y++) if (eye.d[y * size + x]) { if (E.colTop[x] < 0) E.colTop[x] = y; E.colBot[x] = y; }
    }
    return E;
  }
  // まぶたを上から a(0〜1) まで閉じる。tx=目全体の横ずれ(設計座標)は使わず、そのまま重ねる
  function lidDraw(E, a) {
    const eye = E.eye;
    for (let x = eye.bb[0]; x <= eye.bb[2]; x++) {
      if (E.colTop[x] < 0) continue;
      const t0 = E.colTop[x], b0 = E.colBot[x], ly = t0 + Math.round(a * (b0 - t0));
      for (let y = t0; y <= ly; y++) {
        const i = y * size + x;
        if (!eye.d[i] || eye.d[i] === lashK) continue;
        const v = 0.86 - 0.32 * (y - (E.cy - E.B) * Z) / (2 * E.B * Z) + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.05;
        fb[i] = y > ly - 3 ? lashK : pick(lidR, v, x, y, 0.06);
      }
    }
  }
  function eyeBlit(E, ox, oy) {
    blit(E.eye, 0, E.cx, E.cy, 0, 0);
    blit(E.iris, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye);
  }
  function eyeHl(E, ox, oy) { blit(E.hl, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye); }
  // 既に描いた部分の上だけに描く（はみ出し防止）
  function on(L, fn) { return (nx, ny, nz, lx, ly, x, y, d) => (L.d[y * size + x] ? fn(nx, ny, nz, lx, ly, x, y, d) : 0); }
  // 点列に沿った一本の毛房。最も近い線分から、道に沿った位置uと左右位置sを求めて、毛筋の模様をつける
  function hairLock(L, q, seed, R) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy);
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of q) { x0 = Math.min(x0, p[0] - p[2]); x1 = Math.max(x1, p[0] + p[2]); y0 = Math.min(y0, p[1] - p[2]); y1 = Math.max(y1, p[1] + p[2]); }
    area(L, x0 - 1, y0 - 1, x1 + 1, y1 + 1, (lx, ly, x, y) => {
      let best = 1e9, bi = -1, bt = 0, bs = 0;
      for (let i = 0; i < n - 1; i++) {
        const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy;
        const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
        const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, d = Math.sqrt(px * px + py * py) / r;
        if (d < best) { best = d; bi = i; bt = t; bs = ((lx - ax) * -dy + (ly - ay) * dx) / Math.sqrt(l2) / r; }
      }
      if (best >= 1) return 0;
      const r = q[bi][2] + (q[bi + 1][2] - q[bi][2]) * bt, u = cum[bi] + (cum[bi + 1] - cum[bi]) * bt;
      const d0 = vd[bi], d1 = vd[bi + 1], dd = [d0[0] + (d1[0] - d0[0]) * bt, d0[1] + (d1[1] - d0[1]) * bt];
      const s = cl(bs, -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
      const px = -dd[1] * s, py = dd[0] * s;
      let v = lt(px, py, nz) * 0.74 + 0.04;
      const sr = s * r;
      v += (vn(sr * 1.6 + seed, u * 0.22) - 0.5) * 0.36 + (Math.sin(sr * 2.9 + vn(u * 0.3, sr * 0.5 + seed) * 5) * 0.5 + 0.5 - 0.5) * 0.12;
      v += (h2(x, y) - 0.5) * 0.04;
      if (Math.abs(s) > 0.9) v -= 0.1;
      return pick(R, v, x, y, 0.07);
    });
  }
  // なめらかな帯（点列[x,y,r]に沿う管）。線分ごとに範囲だけを調べるので軽い。
  // fn(nx,ny,nz,u:道のり,s:左右-1〜1,r:半径,x,y,lx,ly,t:全体0〜1)
  const rbD = new Float32Array(size * size), rbI = new Int16Array(size * size), rbT = new Float32Array(size * size), rbS = new Float32Array(size * size);
  function ribbon(L, q, fn) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy) || 1e-6;
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let X0 = size, Y0 = size, X1 = -1, Y1 = -1;
    const seg = [];
    for (let i = 0; i < n - 1; i++) {
      const R = Math.max(q[i][2], q[i + 1][2]) + 0.3;
      const xa = Math.max(1, Math.floor((Math.min(q[i][0], q[i + 1][0]) - R) * Z)), xb = Math.min(size - 2, Math.ceil((Math.max(q[i][0], q[i + 1][0]) + R) * Z));
      const ya = Math.max(1, Math.floor((Math.min(q[i][1], q[i + 1][1]) - R) * Z)), yb = Math.min(size - 2, Math.ceil((Math.max(q[i][1], q[i + 1][1]) + R) * Z));
      seg.push([xa, ya, xb, yb]);
      if (xa < X0) X0 = xa; if (xb > X1) X1 = xb; if (ya < Y0) Y0 = ya; if (yb > Y1) Y1 = yb;
    }
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) rbD[y * size + x] = 9;
    for (let i = 0; i < n - 1; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy || 1e-6, sl = Math.sqrt(l2);
      const b = seg[i];
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
          const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
          const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
          const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t;
          const d = Math.sqrt(px * px + py * py) / r, k = y * size + x;
          if (d < rbD[k]) { rbD[k] = d; rbI[k] = i; rbT[k] = t; rbS[k] = ((lx - ax) * -dy + (ly - ay) * dx) / sl / r; }
        }
      }
    }
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const k = y * size + x;
        if (rbD[k] >= 1) continue;
        const i = rbI[k], t = rbT[k], r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, u = cum[i] + (cum[i + 1] - cum[i]) * t;
        const d0 = vd[i], d1 = vd[i + 1], ddx = d0[0] + (d1[0] - d0[0]) * t, ddy = d0[1] + (d1[1] - d0[1]) * t;
        const s = cl(rbS[k], -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
        const c = fn(-ddy * s, ddx * s, nz, u, s, r, x, y, (x + 0.5) / Z, (y + 0.5) / Z, (cum[i] + (cum[i + 1] - cum[i]) * t) / cum[n - 1]);
        if (c) L.d[k] = c;
      }
    }
  }
  // しずく形の層を作る。top=先端のy, by=ふくらみの中心y, br=ふくらみの半径, R=色の帯
  function dropLayer(cx, top, by, br, R, tilt) {
    const L = mk();
    area(L, cx - br - 1, top - 1, cx + br + 1, by + br + 1, (lx, ly, x, y) => {
      let w;
      if (ly < top) return 0;
      if (ly < by) { const t = (ly - top) / (by - top); w = br * Math.pow(t, 1.45); } else { const dd = (ly - by) / br; if (dd >= 1) return 0; w = br * Math.sqrt(1 - dd * dd); }
      const dx = lx - cx - (ly < by ? tilt * (1 - (ly - top) / (by - top)) : 0);
      if (w < 0.25 || Math.abs(dx) >= w) return 0;
      const nx = dx / w, nz = Math.sqrt(1 - nx * nx), ny = ly < by ? -0.35 * (1 - (ly - top) / (by - top)) : Math.min(1, (ly - by) / br) * 0.85;
      // 水らしい色：ふちが濃く、内側は明るく、下側に光が回り込む
      let v = 0.1 + 0.56 * Math.pow(nz, 0.95) + 0.14 * (-nx * 0.5 - ny * 0.6);
      if (ny > 0.15 && nz < 0.92) v += 0.34 * Math.min(1, (ny - 0.15) * 2) * (0.5 + 0.5 * (nx + 0.3));
      v += (fbm(x * 0.09, y * 0.09) - 0.5) * 0.05;
      return pick(R, v, x, y, 0.07);
    });
    return L;
  }
  // 列ごとに縦へずらして重ねる（髪や布の上下の波打ち用）。dyFn(元の列x)→ずらす画素数
  function blitCols(L, dyFn) {
    const bb = L.bb;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const sh = Math.round(dyFn(sx));
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const c = L.d[sy * size + sx], dy = sy + sh;
        if (!c || dy < 0 || dy >= size) continue;
        fb[dy * size + sx] = c;
      }
    }
  }
  // capの上だけに描く版
  function onc(L, fn) { return (nx, ny, nz, t, s, lx, ly, x, y) => (L.d[y * size + x] ? fn(nx, ny, nz, t, s, lx, ly, x, y) : 0); }

  const N = 48;
  const palm = mk(), tgt = { d: fb };
  ell(palm, 37, 50.5, 20.5, 13.2, (nx, ny, nz, lx, ly, x, y) => sk(skin, nx, ny, nz, x, y, -0.02));
  // 親指のつけ根のふくらみと手のひらのしわ
  ell(palm, 27.5, 49, 7, 6, (nx, ny, nz, lx, ly, x, y) => pick(skin, 0.74 + 0.16 * nz + (nx < -0.4 ? -0.1 : 0), x, y, 0.05));
  crease(palm, 31, 46, 45, 49.5, skin);
  crease(palm, 33, 52.5, 50, 53.8, skin);
  fin(palm);
  // 立てた三本指（つけ根・先端・太さ）
  const defs = [[34, 42, 35, 9, 5.0], [42, 43, 45, 13, 4.7], [50, 45, 54.5, 22, 4.1]];
  const fl = defs.map((d, i) => {
    const L = mk();
    const mx = (d[0] + d[2]) / 2, my = (d[1] + d[3]) / 2;
    cap(L, d[0], d[1], d[2], d[3] + d[4], d[4] + 0.5, d[4] - 0.2, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.84 + 0.06 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025;
      if (Math.abs(s) > 0.84) v -= 0.12;
      return pick(skin, v, x, y, 0.07);
    });
    // 関節のしわ（2か所）
    for (const q of [0.34, 0.66]) {
      const px = d[0] + (d[2] - d[0]) * q, py = d[1] + (d[3] + d[4] - d[1]) * q;
      crease(L, px - 2.6, py, px + 2.6, py + 0.3, skin);
      crease(L, px - 1.8, py + 1.5, px + 1.9, py + 1.7, skin);
    }
    nail(L, d[2] + 0.2, d[3] + d[4] * 0.62, d[4] * 0.55, d[4] * 0.62);
    ell(L, d[2] - 1.6, d[3] + d[4] + 1.8, 1.2, 2.2, (nx, ny, nz, lx, ly, x, y) => pick(skin, 0.82 + 0.1 * nz, x, y, 0.04));
    L.base = [d[0], d[1] + 3];
    return fin(L);
  });
  function ring(R, tube) {
    const cx = 18.4, cy = 33.2;
    area(tgt, cx - R - tube, cy - R - tube, cx + R + tube, cy + R + tube, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, d = Math.sqrt(dx * dx + dy * dy), e = (d - R) / tube;
      if (e >= 1 || e <= -1) return 0;
      const ux = dx / (d || 1), uy = dy / (d || 1), nz = Math.sqrt(1 - e * e);
      let v = lt(ux * e, uy * e, nz) * 0.84 + 0.06 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025;
      if (Math.abs(e) > 0.82) v -= 0.14;
      return pick(skin, v, x, y, 0.07);
    });
    // 指の関節のしわ
    for (const a of [3.5, 4.4]) {
      const px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R, ux = Math.cos(a), uy = Math.sin(a);
      crease(tgt, px - ux * tube * 0.6, py - uy * tube * 0.6, px + ux * tube * 0.6, py + uy * tube * 0.6, skin);
    }
    // 親指と人差し指の先がふれあう合わせ目と爪
    const a0 = 0.95, px = cx + Math.cos(a0) * R, py = cy + Math.sin(a0) * R;
    crease(tgt, px - 1.8, py + 2.8, px + 2.8, py - 1.6, skin);
    nail(tgt, cx + Math.cos(a0 + 0.3) * R, cy + Math.sin(a0 + 0.3) * R, 1.9, 1.5);
    nail(tgt, cx + Math.cos(a0 - 0.34) * R, cy + Math.sin(a0 - 0.34) * R, 1.8, 1.4);
    // 輪の外側のつや
    ell(tgt, cx - R * 0.72, cy - R * 0.72, 1.3, 2.6, (nx, ny, nz, lx, ly, x, y) => pick(skin, 0.9 + 0.1 * nz, x, y, 0.04));
  }
  function render(t) {
    const ph = t * Math.PI * 2 / N, sq = 0.5 - 0.5 * Math.cos(ph);
    blit(palm, 0, 37, 50, 0, 0);
    for (let i = 0; i < 3; i++) blit(fl[i], 0.07 * Math.sin(ph + i * 0.9), fl[i].base[0], fl[i].base[1], 0, 0);
    ring(10.2 - 1.2 * sq, 3.9 - 0.15 * sq);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return okhand_hi;
},
function(){
const rocksign_hi = (() => {
  // ロックサインの手　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 点列に沿って太さが変わる管（指・毛束・縄など）
  function tube(L, pts, rs, fn) {
    for (let i = 0; i < pts.length - 1; i++) cap(L, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rs[i], rs[i + 1], fn);
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // ハート形。fn(nx,ny,nz,e,x,y,lx,ly): e=中心0〜縁1
  function heartF(lx, ly, cx, cy, s) {
    const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1, a = x * x + y * y - 1;
    return a * a * a - x * x * y * y * y;
  }
  function heart(L, cx, cy, s, fn) {
    area(L, cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly, x, y) => {
      if (heartF(lx, ly, cx, cy, s) > 0) return 0;
      let lo = 0.05, hi = 1.0;
      for (let i = 0; i < 7; i++) {
        const m = (lo + hi) / 2;
        if (heartF(lx, ly, cx, cy, s * m) < 0) hi = m; else lo = m;
      }
      const m = 1 - Math.min(1, hi * 1.0), q = cl(1 - m * 1.0, 0, 1);
      const dx = lx - cx, dy = ly - (cy + s * 0.12), dl = Math.hypot(dx, dy) || 1;
      const e = cl(hi, 0, 1), nzz = Math.sqrt(Math.max(0, 1 - e * e));
      return fn((dx / dl) * e, (dy / dl) * e, nzz, e, x, y, lx, ly);
    });
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!L.d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・拡大縮小(sx,sy)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転と拡縮の支点(設計座標)。maskを渡すとその層の形の内側だけ描く
  function blit(L, a, cx, cy, tx, ty, sx, sy, mask) {
    if (sx === undefined) sx = 1;
    if (sy === undefined) sy = sx;
    cx *= Z; cy *= Z; tx = Math.round(tx * Z); ty = Math.round(ty * Z);
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    if (bb[2] < 0) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sx, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (mask && !mask.d[y * size + x]) continue;
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sxp = Math.floor(cx + (dx * ca + dy * sa) / sx), syp = Math.floor(cy + (-dx * sa + dy * ca) / sy);
        if (sxp < bb[0] || sxp > bb[2] || syp < bb[1] || syp > bb[3]) continue;
        const c = L.d[syp * size + sxp];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（髪や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty) {
    const bb = L.bb;
    ty = Math.round(ty * Z);
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = Math.round(dxFn(sy));
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const c = L.d[sy * size + sx], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = c;
      }
    }
  }
  // きらめき（設計座標）。r=腕の長さ
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), Math.max(1, Math.round(r * Z)), c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function dot(x, y, r, c) {
    const px = Math.round(x * Z), py = Math.round(y * Z), q = Math.round(r * Z);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (i * i + j * j <= q * q + 0.5) put(px + i, py + j, c);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) { if (typeof s === "function") s(); else drawSpark(s); }
    ctx.putImageData(frameData, 0, 0);
  }
  // 肌
  const skin = ramp(["#4e2220", "#85402f", "#bf6f4e", "#e69c74", "#f9c29a", "#ffddbf", "#fff1e0"], 20);
  const skinD = ramp(["#2a120f", "#4f2616", "#7d4126", "#a8643c", "#c98a58", "#e2ab7c", "#f2c79e"], 20);
  function sk(R, nx, ny, nz, x, y, bias) {
    return pick(R, lt(nx, ny, nz) * 0.84 + 0.05 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025 + (bias || 0), x, y, 0.07);
  }
  const nailR = ramp(["#b06a5a", "#d9937f", "#f0b8a4", "#ffd6c6", "#ffeadf"], 8);
  // 指などの管。点列pts、半径rs、色の帯R
  function limb(L, pts, rs, R, bias) {
    tube(L, pts, rs, (nx, ny, nz, t, s, lx, ly, x, y) => sk(R, nx, ny, nz, x, y, bias));
  }
  // 関節のしわ（短い暗線）
  function crease(L, x0, y0, x1, y1, R) {
    cap(L, x0, y0, x1, y1, 0.45, 0.45, () => R[4]);
  }
  function nail(L, cx, cy, rx, ry) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.95 + 0.1, x, y, 0.06));
  }
  function glossy(L, cx, cy, rx, ry, R, k) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => {
      const c = L.d[y * size + x];
      return c ? mix(c, R, k * (nz * nz)) : 0;
    });
  }
  // 指一本：根元(x0,y0)→先端(x1,y1)。joints=しわの位置(0〜1)、nl=爪の大きさ(0で無し)
  function digit(L, x0, y0, x1, y1, r0, r1, joints, nl, R) {
    R = R || skin;
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, vx = -uy, vy = ux;
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.84 + 0.06 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025;
      if (Math.abs(s) > 0.84) v -= 0.12;
      return pick(R, v, x, y, 0.07);
    });
    for (const q of joints) {
      const cx = x0 + dx * q, cy = y0 + dy * q, r = r0 + (r1 - r0) * q;
      crease(L, cx - vx * r * 0.62, cy - vy * r * 0.62, cx + vx * r * 0.62, cy + vy * r * 0.62, R);
      crease(L, cx + ux * 1.5 - vx * r * 0.42, cy + uy * 1.5 - vy * r * 0.42, cx + ux * 1.5 + vx * r * 0.45, cy + uy * 1.5 + vy * r * 0.45, R);
    }
    if (nl) {
      const ex = x1 - ux * r1 * 0.55, ey = y1 - uy * r1 * 0.55;
      ell(L, ex, ey, r1 * 0.55, r1 * 0.7, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.9 + 0.1, x, y, 0.06));
    }
  }
  const redR = ramp(["#2a0612", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff6a58", "#ffc2ae"], 22);
  // つやつやの赤いハート用の色。e=縁からの距離(0中心〜1縁)
  function redHeart(nx, ny, nz, e, x, y) {
    let v = lt(nx, ny, nz) * 0.86 + 0.08 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.03;
    if (e > 0.9) v -= 0.1;
    if (e > 0.72 && nx * 0.6 + ny * 0.8 > 0.45) v += 0.1;
    const sx = nx + 0.42, sy = ny + 0.5, sp = sx * sx + sy * sy, spec = Math.max(0, 1 - sp / 0.2);
    v += 0.42 * spec * spec;
    if (spec > 0.84) return hex("#fff4ee");
    return pick(redR, v, x, y, 0.06);
  }
  // 細い光の線（設計座標）。c=芯の色 c2=ふち
  function ray(x0, y0, x1, y1, c, c2) {
    post.push(() => {
      const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
      for (let i = 0; i <= n; i++) {
        const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
        put(px + 1, py, c2); put(px, py + 1, c2); put(px, py, c);
      }
    });
  }
  // 目の形（アーモンド形）。fn(dx 左右-1〜1, dv 上0〜下1, lx, ly, x, y, 上端y, 下端y)
  function eyeArea(L, cx, cy, A, B, fn) {
    area(L, cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly, x, y) => {
      const dx = (lx - cx) / A;
      if (dx <= -1 || dx >= 1) return 0;
      const pf = Math.pow(1 - dx * dx, 0.7), top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return 0;
      return fn(dx, (ly - top) / (bot - top), lx, ly, x, y, top, bot);
    });
  }
  function eyeTop(cx, cy, A, B, dx) { return cy - B * Math.pow(1 - dx * dx, 0.7); }
  const lashK = hex("#1c1024"), lashM = hex("#3a2646");
  // まつ毛（上まぶたの縁から外へ向かう細い毛）
  function lashes(L, cx, cy, A, B, ts, spread, len, dir) {
    for (const t of ts) {
      const bx = cx + t * A, by = eyeTop(cx, cy, A, B, t) + 0.8;
      const ang = -Math.PI / 2 + t * spread * (dir || 1);
      const ln = len + 3 * Math.abs(t);
      cap(L, bx, by, bx + Math.cos(ang) * ln, by + Math.sin(ang) * ln, 1.1, 0.3, (nx, ny, nz, tt) => (tt > 0.65 ? lashM : lashK));
    }
  }
  const irisB = ramp(["#06103e", "#12308f", "#2262d8", "#4d9cf2", "#9fdcff", "#e6faff"], 22);
  const scl = ramp(["#aab3cf", "#d5dbec", "#f2f5fb", "#ffffff"], 12);
  const lidR = ramp(["#7c3a31", "#b46a50", "#e49a76", "#f9c29c", "#ffdcbf"], 14);
  // 目一個ぶんの部品を作る。o={ir:虹彩半径, pr:瞳孔半径, iy:虹彩の中心のずれ, ramp:虹彩の色, ts:まつ毛の位置, ln:まつ毛の長さ, flick:目尻のはね, hs:光の大きさ}
  function makeEye(cx, cy, A, B, o) {
    const E = { cx, cy, A, B, eye: mk(), iris: mk(), hl: mk(), colTop: new Int16Array(size), colBot: new Int16Array(size), iy: o.iy || 1 };
    const eye = E.eye, ir = o.ir, pr = o.pr;
    eyeArea(eye, cx, cy, A, B, (dx, dv, lx, ly, x, y, top, bot) => {
      if (ly < top + 1.5 + 1.4 * dx * dx) return lashK;
      let v = 0.86 - 0.22 * Math.max(0, 1 - (ly - top - 1.5) / 4.2) - 0.16 * Math.max(0, Math.abs(dx) - 0.7) / 0.3 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.05;
      if (bot - ly < 1.4) return pick(lidR, 0.7 + (bot - ly) * 0.15, x, y, 0.05);
      if (Math.abs(dx) > 0.8) v -= 0.1;
      return pick(scl, v, x, y, 0.05);
    });
    if (o.flick) cap(eye, cx - A * o.flick + 0.6, cy + 1, cx - A * o.flick - 2.4, cy + 4, 1.2, 0.4, () => lashK);
    if (o.ts) lashes(eye, cx, cy, A, B, o.ts, o.spread || 0.7, o.ln || 4, o.dir);
    fin(eye);
    ell(E.iris, cx, cy + E.iy, ir, ir, (nx, ny, nz, lx, ly, x, y, d) => {
      const r = Math.sqrt(d), ang = Math.atan2(ny, nx);
      if (pr && r < pr / ir) return pick(ramp(["#02030c", "#0b1030", "#1a1e48"], 6), 0.2 + 0.4 * Math.max(0, ny), x, y, 0.05);
      let v = 0.34 + 0.34 * (ny * 0.5 + 0.5) + 0.2 * (1 - r) + (vn(ang * 4.2 + 3, r * 5) - 0.5) * 0.22;
      if (r > 0.86) v -= 0.3 * (r - 0.86) / 0.14;
      if (ny < -0.2) v -= 0.1 * (-ny);
      return pick(o.ramp, v, x, y, 0.07);
    });
    fin(E.iris);
    const hs = o.hs || 1;
    ell(E.hl, cx - 0.4 * ir, cy + E.iy - 0.38 * ir, 0.3 * ir * hs, 0.27 * ir * hs, (nx, ny, nz) => (nx * nx + ny * ny > 0.72 ? hex("#e0eeff") : hex("#ffffff")));
    ell(E.hl, cx + 0.44 * ir, cy + E.iy + 0.4 * ir, 0.14 * ir * hs, 0.13 * ir * hs, () => hex("#ffffff"));
    if (o.glow !== 0) ell(E.hl, cx + 0.1 * ir, cy + E.iy + 0.74 * ir, 0.36 * ir, 0.08 * ir, () => (o.glowC || hex("#cdeeff")));
    fin(E.hl);
    for (let x = 0; x < size; x++) {
      E.colTop[x] = -1; E.colBot[x] = -1;
      for (let y = 0; y < size; y++) if (eye.d[y * size + x]) { if (E.colTop[x] < 0) E.colTop[x] = y; E.colBot[x] = y; }
    }
    return E;
  }
  // まぶたを上から a(0〜1) まで閉じる。tx=目全体の横ずれ(設計座標)は使わず、そのまま重ねる
  function lidDraw(E, a) {
    const eye = E.eye;
    for (let x = eye.bb[0]; x <= eye.bb[2]; x++) {
      if (E.colTop[x] < 0) continue;
      const t0 = E.colTop[x], b0 = E.colBot[x], ly = t0 + Math.round(a * (b0 - t0));
      for (let y = t0; y <= ly; y++) {
        const i = y * size + x;
        if (!eye.d[i] || eye.d[i] === lashK) continue;
        const v = 0.86 - 0.32 * (y - (E.cy - E.B) * Z) / (2 * E.B * Z) + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.05;
        fb[i] = y > ly - 3 ? lashK : pick(lidR, v, x, y, 0.06);
      }
    }
  }
  function eyeBlit(E, ox, oy) {
    blit(E.eye, 0, E.cx, E.cy, 0, 0);
    blit(E.iris, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye);
  }
  function eyeHl(E, ox, oy) { blit(E.hl, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye); }
  // 既に描いた部分の上だけに描く（はみ出し防止）
  function on(L, fn) { return (nx, ny, nz, lx, ly, x, y, d) => (L.d[y * size + x] ? fn(nx, ny, nz, lx, ly, x, y, d) : 0); }
  // 点列に沿った一本の毛房。最も近い線分から、道に沿った位置uと左右位置sを求めて、毛筋の模様をつける
  function hairLock(L, q, seed, R) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy);
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of q) { x0 = Math.min(x0, p[0] - p[2]); x1 = Math.max(x1, p[0] + p[2]); y0 = Math.min(y0, p[1] - p[2]); y1 = Math.max(y1, p[1] + p[2]); }
    area(L, x0 - 1, y0 - 1, x1 + 1, y1 + 1, (lx, ly, x, y) => {
      let best = 1e9, bi = -1, bt = 0, bs = 0;
      for (let i = 0; i < n - 1; i++) {
        const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy;
        const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
        const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, d = Math.sqrt(px * px + py * py) / r;
        if (d < best) { best = d; bi = i; bt = t; bs = ((lx - ax) * -dy + (ly - ay) * dx) / Math.sqrt(l2) / r; }
      }
      if (best >= 1) return 0;
      const r = q[bi][2] + (q[bi + 1][2] - q[bi][2]) * bt, u = cum[bi] + (cum[bi + 1] - cum[bi]) * bt;
      const d0 = vd[bi], d1 = vd[bi + 1], dd = [d0[0] + (d1[0] - d0[0]) * bt, d0[1] + (d1[1] - d0[1]) * bt];
      const s = cl(bs, -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
      const px = -dd[1] * s, py = dd[0] * s;
      let v = lt(px, py, nz) * 0.74 + 0.04;
      const sr = s * r;
      v += (vn(sr * 1.6 + seed, u * 0.22) - 0.5) * 0.36 + (Math.sin(sr * 2.9 + vn(u * 0.3, sr * 0.5 + seed) * 5) * 0.5 + 0.5 - 0.5) * 0.12;
      v += (h2(x, y) - 0.5) * 0.04;
      if (Math.abs(s) > 0.9) v -= 0.1;
      return pick(R, v, x, y, 0.07);
    });
  }
  // なめらかな帯（点列[x,y,r]に沿う管）。線分ごとに範囲だけを調べるので軽い。
  // fn(nx,ny,nz,u:道のり,s:左右-1〜1,r:半径,x,y,lx,ly,t:全体0〜1)
  const rbD = new Float32Array(size * size), rbI = new Int16Array(size * size), rbT = new Float32Array(size * size), rbS = new Float32Array(size * size);
  function ribbon(L, q, fn) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy) || 1e-6;
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let X0 = size, Y0 = size, X1 = -1, Y1 = -1;
    const seg = [];
    for (let i = 0; i < n - 1; i++) {
      const R = Math.max(q[i][2], q[i + 1][2]) + 0.3;
      const xa = Math.max(1, Math.floor((Math.min(q[i][0], q[i + 1][0]) - R) * Z)), xb = Math.min(size - 2, Math.ceil((Math.max(q[i][0], q[i + 1][0]) + R) * Z));
      const ya = Math.max(1, Math.floor((Math.min(q[i][1], q[i + 1][1]) - R) * Z)), yb = Math.min(size - 2, Math.ceil((Math.max(q[i][1], q[i + 1][1]) + R) * Z));
      seg.push([xa, ya, xb, yb]);
      if (xa < X0) X0 = xa; if (xb > X1) X1 = xb; if (ya < Y0) Y0 = ya; if (yb > Y1) Y1 = yb;
    }
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) rbD[y * size + x] = 9;
    for (let i = 0; i < n - 1; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy || 1e-6, sl = Math.sqrt(l2);
      const b = seg[i];
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
          const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
          const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
          const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t;
          const d = Math.sqrt(px * px + py * py) / r, k = y * size + x;
          if (d < rbD[k]) { rbD[k] = d; rbI[k] = i; rbT[k] = t; rbS[k] = ((lx - ax) * -dy + (ly - ay) * dx) / sl / r; }
        }
      }
    }
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const k = y * size + x;
        if (rbD[k] >= 1) continue;
        const i = rbI[k], t = rbT[k], r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, u = cum[i] + (cum[i + 1] - cum[i]) * t;
        const d0 = vd[i], d1 = vd[i + 1], ddx = d0[0] + (d1[0] - d0[0]) * t, ddy = d0[1] + (d1[1] - d0[1]) * t;
        const s = cl(rbS[k], -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
        const c = fn(-ddy * s, ddx * s, nz, u, s, r, x, y, (x + 0.5) / Z, (y + 0.5) / Z, (cum[i] + (cum[i + 1] - cum[i]) * t) / cum[n - 1]);
        if (c) L.d[k] = c;
      }
    }
  }
  // しずく形の層を作る。top=先端のy, by=ふくらみの中心y, br=ふくらみの半径, R=色の帯
  function dropLayer(cx, top, by, br, R, tilt) {
    const L = mk();
    area(L, cx - br - 1, top - 1, cx + br + 1, by + br + 1, (lx, ly, x, y) => {
      let w;
      if (ly < top) return 0;
      if (ly < by) { const t = (ly - top) / (by - top); w = br * Math.pow(t, 1.45); } else { const dd = (ly - by) / br; if (dd >= 1) return 0; w = br * Math.sqrt(1 - dd * dd); }
      const dx = lx - cx - (ly < by ? tilt * (1 - (ly - top) / (by - top)) : 0);
      if (w < 0.25 || Math.abs(dx) >= w) return 0;
      const nx = dx / w, nz = Math.sqrt(1 - nx * nx), ny = ly < by ? -0.35 * (1 - (ly - top) / (by - top)) : Math.min(1, (ly - by) / br) * 0.85;
      // 水らしい色：ふちが濃く、内側は明るく、下側に光が回り込む
      let v = 0.1 + 0.56 * Math.pow(nz, 0.95) + 0.14 * (-nx * 0.5 - ny * 0.6);
      if (ny > 0.15 && nz < 0.92) v += 0.34 * Math.min(1, (ny - 0.15) * 2) * (0.5 + 0.5 * (nx + 0.3));
      v += (fbm(x * 0.09, y * 0.09) - 0.5) * 0.05;
      return pick(R, v, x, y, 0.07);
    });
    return L;
  }
  // 列ごとに縦へずらして重ねる（髪や布の上下の波打ち用）。dyFn(元の列x)→ずらす画素数
  function blitCols(L, dyFn) {
    const bb = L.bb;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const sh = Math.round(dyFn(sx));
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const c = L.d[sy * size + sx], dy = sy + sh;
        if (!c || dy < 0 || dy >= size) continue;
        fb[dy * size + sx] = c;
      }
    }
  }
  // capの上だけに描く版
  function onc(L, fn) { return (nx, ny, nz, t, s, lx, ly, x, y) => (L.d[y * size + x] ? fn(nx, ny, nz, t, s, lx, ly, x, y) : 0); }

  const N = 48;
  const hand = mk();
  // 手首と手のひら
  ell(hand, 34, 58, 10.5, 6.4, (nx, ny, nz, lx, ly, x, y) => sk(skin, nx, ny, nz, x, y, -0.05));
  ell(hand, 34, 44, 19.5, 16.5, (nx, ny, nz, lx, ly, x, y) => sk(skin, nx, ny, nz, x, y, -0.02));
  // 折りたたんだ中指・薬指（第二関節を正面に向けたふくらみ）
  for (const f of [[31, 42, 31, 29.5, 5.8], [39.2, 43, 39, 31.5, 5.4]]) {
    digit(hand, f[0], f[1], f[2], f[3], f[4], f[4], [], 0);
    ell(hand, f[2] - 0.8, f[3] + 1.2, 2.2, 1.3, (nx, ny, nz, lx, ly, x, y) => pick(skin, 0.82 + 0.1 * nz, x, y, 0.04));
    crease(hand, f[2] - 3.2, f[3] + 7.2, f[2] + 3.2, f[3] + 7.5, skin);
    crease(hand, f[2] - 2.4, f[3] + 8.8, f[2] + 2.6, f[3] + 9.0, skin);
  }
  cap(hand, 35.1, 33, 35.2, 41, 0.45, 0.4, () => skin[5]);
  // 立てた人差し指と小指
  digit(hand, 25, 38, 20.5, 14.5, 5.9, 4.9, [0.34, 0.66], 1, skin);
  digit(hand, 44, 39, 51, 17, 5.1, 4.2, [0.36, 0.68], 1, skin);
  // 親指（中指・薬指を上から押さえる）
  digit(hand, 12.5, 53.5, 38, 43.5, 6.4, 4.9, [0.62], 1, skin);
  ell(hand, 20, 50, 6, 1.1, (nx, ny, nz, lx, ly, x, y) => pick(skin, 0.8 + 0.1 * nz, x, y, 0.05));
  crease(hand, 23, 47, 24, 55, skin);
  fin(hand);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    blit(hand, 0.15 * Math.sin(ph * 2), 34, 63, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return rocksign_hi;
},
function(){
const prayhands_hi = (() => {
  // 祈りの合わせ手　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 点列に沿って太さが変わる管（指・毛束・縄など）
  function tube(L, pts, rs, fn) {
    for (let i = 0; i < pts.length - 1; i++) cap(L, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rs[i], rs[i + 1], fn);
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // ハート形。fn(nx,ny,nz,e,x,y,lx,ly): e=中心0〜縁1
  function heartF(lx, ly, cx, cy, s) {
    const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1, a = x * x + y * y - 1;
    return a * a * a - x * x * y * y * y;
  }
  function heart(L, cx, cy, s, fn) {
    area(L, cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly, x, y) => {
      if (heartF(lx, ly, cx, cy, s) > 0) return 0;
      let lo = 0.05, hi = 1.0;
      for (let i = 0; i < 7; i++) {
        const m = (lo + hi) / 2;
        if (heartF(lx, ly, cx, cy, s * m) < 0) hi = m; else lo = m;
      }
      const m = 1 - Math.min(1, hi * 1.0), q = cl(1 - m * 1.0, 0, 1);
      const dx = lx - cx, dy = ly - (cy + s * 0.12), dl = Math.hypot(dx, dy) || 1;
      const e = cl(hi, 0, 1), nzz = Math.sqrt(Math.max(0, 1 - e * e));
      return fn((dx / dl) * e, (dy / dl) * e, nzz, e, x, y, lx, ly);
    });
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!L.d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・拡大縮小(sx,sy)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転と拡縮の支点(設計座標)。maskを渡すとその層の形の内側だけ描く
  function blit(L, a, cx, cy, tx, ty, sx, sy, mask) {
    if (sx === undefined) sx = 1;
    if (sy === undefined) sy = sx;
    cx *= Z; cy *= Z; tx = Math.round(tx * Z); ty = Math.round(ty * Z);
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    if (bb[2] < 0) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sx, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (mask && !mask.d[y * size + x]) continue;
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sxp = Math.floor(cx + (dx * ca + dy * sa) / sx), syp = Math.floor(cy + (-dx * sa + dy * ca) / sy);
        if (sxp < bb[0] || sxp > bb[2] || syp < bb[1] || syp > bb[3]) continue;
        const c = L.d[syp * size + sxp];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（髪や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty) {
    const bb = L.bb;
    ty = Math.round(ty * Z);
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = Math.round(dxFn(sy));
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const c = L.d[sy * size + sx], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = c;
      }
    }
  }
  // きらめき（設計座標）。r=腕の長さ
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), Math.max(1, Math.round(r * Z)), c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function dot(x, y, r, c) {
    const px = Math.round(x * Z), py = Math.round(y * Z), q = Math.round(r * Z);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (i * i + j * j <= q * q + 0.5) put(px + i, py + j, c);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) { if (typeof s === "function") s(); else drawSpark(s); }
    ctx.putImageData(frameData, 0, 0);
  }
  // 肌
  const skin = ramp(["#4e2220", "#85402f", "#bf6f4e", "#e69c74", "#f9c29a", "#ffddbf", "#fff1e0"], 20);
  const skinD = ramp(["#2a120f", "#4f2616", "#7d4126", "#a8643c", "#c98a58", "#e2ab7c", "#f2c79e"], 20);
  function sk(R, nx, ny, nz, x, y, bias) {
    return pick(R, lt(nx, ny, nz) * 0.84 + 0.05 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025 + (bias || 0), x, y, 0.07);
  }
  const nailR = ramp(["#b06a5a", "#d9937f", "#f0b8a4", "#ffd6c6", "#ffeadf"], 8);
  // 指などの管。点列pts、半径rs、色の帯R
  function limb(L, pts, rs, R, bias) {
    tube(L, pts, rs, (nx, ny, nz, t, s, lx, ly, x, y) => sk(R, nx, ny, nz, x, y, bias));
  }
  // 関節のしわ（短い暗線）
  function crease(L, x0, y0, x1, y1, R) {
    cap(L, x0, y0, x1, y1, 0.45, 0.45, () => R[4]);
  }
  function nail(L, cx, cy, rx, ry) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.95 + 0.1, x, y, 0.06));
  }
  function glossy(L, cx, cy, rx, ry, R, k) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => {
      const c = L.d[y * size + x];
      return c ? mix(c, R, k * (nz * nz)) : 0;
    });
  }
  // 指一本：根元(x0,y0)→先端(x1,y1)。joints=しわの位置(0〜1)、nl=爪の大きさ(0で無し)
  function digit(L, x0, y0, x1, y1, r0, r1, joints, nl, R) {
    R = R || skin;
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, vx = -uy, vy = ux;
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.84 + 0.06 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025;
      if (Math.abs(s) > 0.84) v -= 0.12;
      return pick(R, v, x, y, 0.07);
    });
    for (const q of joints) {
      const cx = x0 + dx * q, cy = y0 + dy * q, r = r0 + (r1 - r0) * q;
      crease(L, cx - vx * r * 0.62, cy - vy * r * 0.62, cx + vx * r * 0.62, cy + vy * r * 0.62, R);
      crease(L, cx + ux * 1.5 - vx * r * 0.42, cy + uy * 1.5 - vy * r * 0.42, cx + ux * 1.5 + vx * r * 0.45, cy + uy * 1.5 + vy * r * 0.45, R);
    }
    if (nl) {
      const ex = x1 - ux * r1 * 0.55, ey = y1 - uy * r1 * 0.55;
      ell(L, ex, ey, r1 * 0.55, r1 * 0.7, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.9 + 0.1, x, y, 0.06));
    }
  }
  const redR = ramp(["#2a0612", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff6a58", "#ffc2ae"], 22);
  // つやつやの赤いハート用の色。e=縁からの距離(0中心〜1縁)
  function redHeart(nx, ny, nz, e, x, y) {
    let v = lt(nx, ny, nz) * 0.86 + 0.08 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.03;
    if (e > 0.9) v -= 0.1;
    if (e > 0.72 && nx * 0.6 + ny * 0.8 > 0.45) v += 0.1;
    const sx = nx + 0.42, sy = ny + 0.5, sp = sx * sx + sy * sy, spec = Math.max(0, 1 - sp / 0.2);
    v += 0.42 * spec * spec;
    if (spec > 0.84) return hex("#fff4ee");
    return pick(redR, v, x, y, 0.06);
  }
  // 細い光の線（設計座標）。c=芯の色 c2=ふち
  function ray(x0, y0, x1, y1, c, c2) {
    post.push(() => {
      const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
      for (let i = 0; i <= n; i++) {
        const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
        put(px + 1, py, c2); put(px, py + 1, c2); put(px, py, c);
      }
    });
  }
  // 目の形（アーモンド形）。fn(dx 左右-1〜1, dv 上0〜下1, lx, ly, x, y, 上端y, 下端y)
  function eyeArea(L, cx, cy, A, B, fn) {
    area(L, cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly, x, y) => {
      const dx = (lx - cx) / A;
      if (dx <= -1 || dx >= 1) return 0;
      const pf = Math.pow(1 - dx * dx, 0.7), top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return 0;
      return fn(dx, (ly - top) / (bot - top), lx, ly, x, y, top, bot);
    });
  }
  function eyeTop(cx, cy, A, B, dx) { return cy - B * Math.pow(1 - dx * dx, 0.7); }
  const lashK = hex("#1c1024"), lashM = hex("#3a2646");
  // まつ毛（上まぶたの縁から外へ向かう細い毛）
  function lashes(L, cx, cy, A, B, ts, spread, len, dir) {
    for (const t of ts) {
      const bx = cx + t * A, by = eyeTop(cx, cy, A, B, t) + 0.8;
      const ang = -Math.PI / 2 + t * spread * (dir || 1);
      const ln = len + 3 * Math.abs(t);
      cap(L, bx, by, bx + Math.cos(ang) * ln, by + Math.sin(ang) * ln, 1.1, 0.3, (nx, ny, nz, tt) => (tt > 0.65 ? lashM : lashK));
    }
  }
  const irisB = ramp(["#06103e", "#12308f", "#2262d8", "#4d9cf2", "#9fdcff", "#e6faff"], 22);
  const scl = ramp(["#aab3cf", "#d5dbec", "#f2f5fb", "#ffffff"], 12);
  const lidR = ramp(["#7c3a31", "#b46a50", "#e49a76", "#f9c29c", "#ffdcbf"], 14);
  // 目一個ぶんの部品を作る。o={ir:虹彩半径, pr:瞳孔半径, iy:虹彩の中心のずれ, ramp:虹彩の色, ts:まつ毛の位置, ln:まつ毛の長さ, flick:目尻のはね, hs:光の大きさ}
  function makeEye(cx, cy, A, B, o) {
    const E = { cx, cy, A, B, eye: mk(), iris: mk(), hl: mk(), colTop: new Int16Array(size), colBot: new Int16Array(size), iy: o.iy || 1 };
    const eye = E.eye, ir = o.ir, pr = o.pr;
    eyeArea(eye, cx, cy, A, B, (dx, dv, lx, ly, x, y, top, bot) => {
      if (ly < top + 1.5 + 1.4 * dx * dx) return lashK;
      let v = 0.86 - 0.22 * Math.max(0, 1 - (ly - top - 1.5) / 4.2) - 0.16 * Math.max(0, Math.abs(dx) - 0.7) / 0.3 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.05;
      if (bot - ly < 1.4) return pick(lidR, 0.7 + (bot - ly) * 0.15, x, y, 0.05);
      if (Math.abs(dx) > 0.8) v -= 0.1;
      return pick(scl, v, x, y, 0.05);
    });
    if (o.flick) cap(eye, cx - A * o.flick + 0.6, cy + 1, cx - A * o.flick - 2.4, cy + 4, 1.2, 0.4, () => lashK);
    if (o.ts) lashes(eye, cx, cy, A, B, o.ts, o.spread || 0.7, o.ln || 4, o.dir);
    fin(eye);
    ell(E.iris, cx, cy + E.iy, ir, ir, (nx, ny, nz, lx, ly, x, y, d) => {
      const r = Math.sqrt(d), ang = Math.atan2(ny, nx);
      if (pr && r < pr / ir) return pick(ramp(["#02030c", "#0b1030", "#1a1e48"], 6), 0.2 + 0.4 * Math.max(0, ny), x, y, 0.05);
      let v = 0.34 + 0.34 * (ny * 0.5 + 0.5) + 0.2 * (1 - r) + (vn(ang * 4.2 + 3, r * 5) - 0.5) * 0.22;
      if (r > 0.86) v -= 0.3 * (r - 0.86) / 0.14;
      if (ny < -0.2) v -= 0.1 * (-ny);
      return pick(o.ramp, v, x, y, 0.07);
    });
    fin(E.iris);
    const hs = o.hs || 1;
    ell(E.hl, cx - 0.4 * ir, cy + E.iy - 0.38 * ir, 0.3 * ir * hs, 0.27 * ir * hs, (nx, ny, nz) => (nx * nx + ny * ny > 0.72 ? hex("#e0eeff") : hex("#ffffff")));
    ell(E.hl, cx + 0.44 * ir, cy + E.iy + 0.4 * ir, 0.14 * ir * hs, 0.13 * ir * hs, () => hex("#ffffff"));
    if (o.glow !== 0) ell(E.hl, cx + 0.1 * ir, cy + E.iy + 0.74 * ir, 0.36 * ir, 0.08 * ir, () => (o.glowC || hex("#cdeeff")));
    fin(E.hl);
    for (let x = 0; x < size; x++) {
      E.colTop[x] = -1; E.colBot[x] = -1;
      for (let y = 0; y < size; y++) if (eye.d[y * size + x]) { if (E.colTop[x] < 0) E.colTop[x] = y; E.colBot[x] = y; }
    }
    return E;
  }
  // まぶたを上から a(0〜1) まで閉じる。tx=目全体の横ずれ(設計座標)は使わず、そのまま重ねる
  function lidDraw(E, a) {
    const eye = E.eye;
    for (let x = eye.bb[0]; x <= eye.bb[2]; x++) {
      if (E.colTop[x] < 0) continue;
      const t0 = E.colTop[x], b0 = E.colBot[x], ly = t0 + Math.round(a * (b0 - t0));
      for (let y = t0; y <= ly; y++) {
        const i = y * size + x;
        if (!eye.d[i] || eye.d[i] === lashK) continue;
        const v = 0.86 - 0.32 * (y - (E.cy - E.B) * Z) / (2 * E.B * Z) + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.05;
        fb[i] = y > ly - 3 ? lashK : pick(lidR, v, x, y, 0.06);
      }
    }
  }
  function eyeBlit(E, ox, oy) {
    blit(E.eye, 0, E.cx, E.cy, 0, 0);
    blit(E.iris, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye);
  }
  function eyeHl(E, ox, oy) { blit(E.hl, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye); }
  // 既に描いた部分の上だけに描く（はみ出し防止）
  function on(L, fn) { return (nx, ny, nz, lx, ly, x, y, d) => (L.d[y * size + x] ? fn(nx, ny, nz, lx, ly, x, y, d) : 0); }
  // 点列に沿った一本の毛房。最も近い線分から、道に沿った位置uと左右位置sを求めて、毛筋の模様をつける
  function hairLock(L, q, seed, R) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy);
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of q) { x0 = Math.min(x0, p[0] - p[2]); x1 = Math.max(x1, p[0] + p[2]); y0 = Math.min(y0, p[1] - p[2]); y1 = Math.max(y1, p[1] + p[2]); }
    area(L, x0 - 1, y0 - 1, x1 + 1, y1 + 1, (lx, ly, x, y) => {
      let best = 1e9, bi = -1, bt = 0, bs = 0;
      for (let i = 0; i < n - 1; i++) {
        const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy;
        const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
        const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, d = Math.sqrt(px * px + py * py) / r;
        if (d < best) { best = d; bi = i; bt = t; bs = ((lx - ax) * -dy + (ly - ay) * dx) / Math.sqrt(l2) / r; }
      }
      if (best >= 1) return 0;
      const r = q[bi][2] + (q[bi + 1][2] - q[bi][2]) * bt, u = cum[bi] + (cum[bi + 1] - cum[bi]) * bt;
      const d0 = vd[bi], d1 = vd[bi + 1], dd = [d0[0] + (d1[0] - d0[0]) * bt, d0[1] + (d1[1] - d0[1]) * bt];
      const s = cl(bs, -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
      const px = -dd[1] * s, py = dd[0] * s;
      let v = lt(px, py, nz) * 0.74 + 0.04;
      const sr = s * r;
      v += (vn(sr * 1.6 + seed, u * 0.22) - 0.5) * 0.36 + (Math.sin(sr * 2.9 + vn(u * 0.3, sr * 0.5 + seed) * 5) * 0.5 + 0.5 - 0.5) * 0.12;
      v += (h2(x, y) - 0.5) * 0.04;
      if (Math.abs(s) > 0.9) v -= 0.1;
      return pick(R, v, x, y, 0.07);
    });
  }
  // なめらかな帯（点列[x,y,r]に沿う管）。線分ごとに範囲だけを調べるので軽い。
  // fn(nx,ny,nz,u:道のり,s:左右-1〜1,r:半径,x,y,lx,ly,t:全体0〜1)
  const rbD = new Float32Array(size * size), rbI = new Int16Array(size * size), rbT = new Float32Array(size * size), rbS = new Float32Array(size * size);
  function ribbon(L, q, fn) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy) || 1e-6;
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let X0 = size, Y0 = size, X1 = -1, Y1 = -1;
    const seg = [];
    for (let i = 0; i < n - 1; i++) {
      const R = Math.max(q[i][2], q[i + 1][2]) + 0.3;
      const xa = Math.max(1, Math.floor((Math.min(q[i][0], q[i + 1][0]) - R) * Z)), xb = Math.min(size - 2, Math.ceil((Math.max(q[i][0], q[i + 1][0]) + R) * Z));
      const ya = Math.max(1, Math.floor((Math.min(q[i][1], q[i + 1][1]) - R) * Z)), yb = Math.min(size - 2, Math.ceil((Math.max(q[i][1], q[i + 1][1]) + R) * Z));
      seg.push([xa, ya, xb, yb]);
      if (xa < X0) X0 = xa; if (xb > X1) X1 = xb; if (ya < Y0) Y0 = ya; if (yb > Y1) Y1 = yb;
    }
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) rbD[y * size + x] = 9;
    for (let i = 0; i < n - 1; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy || 1e-6, sl = Math.sqrt(l2);
      const b = seg[i];
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
          const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
          const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
          const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t;
          const d = Math.sqrt(px * px + py * py) / r, k = y * size + x;
          if (d < rbD[k]) { rbD[k] = d; rbI[k] = i; rbT[k] = t; rbS[k] = ((lx - ax) * -dy + (ly - ay) * dx) / sl / r; }
        }
      }
    }
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const k = y * size + x;
        if (rbD[k] >= 1) continue;
        const i = rbI[k], t = rbT[k], r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, u = cum[i] + (cum[i + 1] - cum[i]) * t;
        const d0 = vd[i], d1 = vd[i + 1], ddx = d0[0] + (d1[0] - d0[0]) * t, ddy = d0[1] + (d1[1] - d0[1]) * t;
        const s = cl(rbS[k], -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
        const c = fn(-ddy * s, ddx * s, nz, u, s, r, x, y, (x + 0.5) / Z, (y + 0.5) / Z, (cum[i] + (cum[i + 1] - cum[i]) * t) / cum[n - 1]);
        if (c) L.d[k] = c;
      }
    }
  }
  // しずく形の層を作る。top=先端のy, by=ふくらみの中心y, br=ふくらみの半径, R=色の帯
  function dropLayer(cx, top, by, br, R, tilt) {
    const L = mk();
    area(L, cx - br - 1, top - 1, cx + br + 1, by + br + 1, (lx, ly, x, y) => {
      let w;
      if (ly < top) return 0;
      if (ly < by) { const t = (ly - top) / (by - top); w = br * Math.pow(t, 1.45); } else { const dd = (ly - by) / br; if (dd >= 1) return 0; w = br * Math.sqrt(1 - dd * dd); }
      const dx = lx - cx - (ly < by ? tilt * (1 - (ly - top) / (by - top)) : 0);
      if (w < 0.25 || Math.abs(dx) >= w) return 0;
      const nx = dx / w, nz = Math.sqrt(1 - nx * nx), ny = ly < by ? -0.35 * (1 - (ly - top) / (by - top)) : Math.min(1, (ly - by) / br) * 0.85;
      // 水らしい色：ふちが濃く、内側は明るく、下側に光が回り込む
      let v = 0.1 + 0.56 * Math.pow(nz, 0.95) + 0.14 * (-nx * 0.5 - ny * 0.6);
      if (ny > 0.15 && nz < 0.92) v += 0.34 * Math.min(1, (ny - 0.15) * 2) * (0.5 + 0.5 * (nx + 0.3));
      v += (fbm(x * 0.09, y * 0.09) - 0.5) * 0.05;
      return pick(R, v, x, y, 0.07);
    });
    return L;
  }
  // 列ごとに縦へずらして重ねる（髪や布の上下の波打ち用）。dyFn(元の列x)→ずらす画素数
  function blitCols(L, dyFn) {
    const bb = L.bb;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const sh = Math.round(dyFn(sx));
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const c = L.d[sy * size + sx], dy = sy + sh;
        if (!c || dy < 0 || dy >= size) continue;
        fb[dy * size + sx] = c;
      }
    }
  }
  // capの上だけに描く版
  function onc(L, fn) { return (nx, ny, nz, t, s, lx, ly, x, y) => (L.d[y * size + x] ? fn(nx, ny, nz, t, s, lx, ly, x, y) : 0); }

  const N = 48;
  const pair = mk();
  const far = ramp(["#3a1a18", "#6c3328", "#a45d44", "#cf8864", "#eaa882", "#f8c8a2", "#ffdcc0"], 20);
  const hands = (L, bases, tips, r, R) => {
    for (let i = 0; i < 4; i++) digit(L, bases[i][0], bases[i][1], tips[i][0], tips[i][1] + r * 0.9, r + 0.35, r, [0.5], 0, R);
  };
  // 奥の手（左、少し暗い）
  ell(pair, 28.5, 53, 10.6, 10.5, (nx, ny, nz, lx, ly, x, y) => sk(far, nx, ny, nz, x, y, -0.03));
  hands(pair, [[19.8, 47], [24.3, 47.5], [28.9, 47.5], [33.4, 47]], [[24.4, 26], [28.6, 17.5], [32.4, 12], [35.6, 14.5]], 3.5, far);
  ell(pair, 28, 61.5, 7.4, 3.4, (nx, ny, nz, lx, ly, x, y) => sk(far, nx, ny, nz, x, y, -0.06));
  // 手前の手（右、明るい）
  ell(pair, 43.6, 53, 11, 10.5, (nx, ny, nz, lx, ly, x, y) => sk(skin, nx, ny, nz, x, y, 0.02));
  hands(pair, [[36.2, 47], [40.8, 47.5], [45.5, 47.5], [50.3, 47]], [[36.6, 14], [40.2, 11], [44.4, 16.5], [48.6, 25.5]], 3.7, skin);
  ell(pair, 43.5, 61.5, 8, 3.4, (nx, ny, nz, lx, ly, x, y) => sk(skin, nx, ny, nz, x, y, -0.02));
  // 親指（手前の手のひらにそって）
  digit(pair, 37.6, 56, 38.8, 40.5, 4.2, 3.5, [0.5], 0, skin);
  // 合わせ目のつや
  ell(pair, 36.8, 22, 0.9, 3.6, (nx, ny, nz, lx, ly, x, y) => pick(skin, 0.88 + 0.1 * nz, x, y, 0.04));
  fin(pair);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    blit(pair, 0.06 + 0.012 * Math.sin(ph), 38, 36, 0, 1.2 * Math.sin(ph), 0.88, 0.88);
    if (t >= 22 && t <= 33) {
      const r = [2, 3, 4, 4, 3, 3, 4, 4, 3, 3, 2, 2][t - 22];
      spark(41, 9.5, r, hex("#cfe6ff"), hex("#ffffff"));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return prayhands_hi;
},
function(){
const fingerheart_hi = (() => {
  // 指ハート　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 点列に沿って太さが変わる管（指・毛束・縄など）
  function tube(L, pts, rs, fn) {
    for (let i = 0; i < pts.length - 1; i++) cap(L, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rs[i], rs[i + 1], fn);
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // ハート形。fn(nx,ny,nz,e,x,y,lx,ly): e=中心0〜縁1
  function heartF(lx, ly, cx, cy, s) {
    const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1, a = x * x + y * y - 1;
    return a * a * a - x * x * y * y * y;
  }
  function heart(L, cx, cy, s, fn) {
    area(L, cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly, x, y) => {
      if (heartF(lx, ly, cx, cy, s) > 0) return 0;
      let lo = 0.05, hi = 1.0;
      for (let i = 0; i < 7; i++) {
        const m = (lo + hi) / 2;
        if (heartF(lx, ly, cx, cy, s * m) < 0) hi = m; else lo = m;
      }
      const m = 1 - Math.min(1, hi * 1.0), q = cl(1 - m * 1.0, 0, 1);
      const dx = lx - cx, dy = ly - (cy + s * 0.12), dl = Math.hypot(dx, dy) || 1;
      const e = cl(hi, 0, 1), nzz = Math.sqrt(Math.max(0, 1 - e * e));
      return fn((dx / dl) * e, (dy / dl) * e, nzz, e, x, y, lx, ly);
    });
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!L.d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・拡大縮小(sx,sy)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転と拡縮の支点(設計座標)。maskを渡すとその層の形の内側だけ描く
  function blit(L, a, cx, cy, tx, ty, sx, sy, mask) {
    if (sx === undefined) sx = 1;
    if (sy === undefined) sy = sx;
    cx *= Z; cy *= Z; tx = Math.round(tx * Z); ty = Math.round(ty * Z);
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    if (bb[2] < 0) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sx, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (mask && !mask.d[y * size + x]) continue;
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sxp = Math.floor(cx + (dx * ca + dy * sa) / sx), syp = Math.floor(cy + (-dx * sa + dy * ca) / sy);
        if (sxp < bb[0] || sxp > bb[2] || syp < bb[1] || syp > bb[3]) continue;
        const c = L.d[syp * size + sxp];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（髪や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty) {
    const bb = L.bb;
    ty = Math.round(ty * Z);
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = Math.round(dxFn(sy));
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const c = L.d[sy * size + sx], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = c;
      }
    }
  }
  // きらめき（設計座標）。r=腕の長さ
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), Math.max(1, Math.round(r * Z)), c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function dot(x, y, r, c) {
    const px = Math.round(x * Z), py = Math.round(y * Z), q = Math.round(r * Z);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (i * i + j * j <= q * q + 0.5) put(px + i, py + j, c);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) { if (typeof s === "function") s(); else drawSpark(s); }
    ctx.putImageData(frameData, 0, 0);
  }
  // 肌
  const skin = ramp(["#4e2220", "#85402f", "#bf6f4e", "#e69c74", "#f9c29a", "#ffddbf", "#fff1e0"], 20);
  const skinD = ramp(["#2a120f", "#4f2616", "#7d4126", "#a8643c", "#c98a58", "#e2ab7c", "#f2c79e"], 20);
  function sk(R, nx, ny, nz, x, y, bias) {
    return pick(R, lt(nx, ny, nz) * 0.84 + 0.05 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025 + (bias || 0), x, y, 0.07);
  }
  const nailR = ramp(["#b06a5a", "#d9937f", "#f0b8a4", "#ffd6c6", "#ffeadf"], 8);
  // 指などの管。点列pts、半径rs、色の帯R
  function limb(L, pts, rs, R, bias) {
    tube(L, pts, rs, (nx, ny, nz, t, s, lx, ly, x, y) => sk(R, nx, ny, nz, x, y, bias));
  }
  // 関節のしわ（短い暗線）
  function crease(L, x0, y0, x1, y1, R) {
    cap(L, x0, y0, x1, y1, 0.45, 0.45, () => R[4]);
  }
  function nail(L, cx, cy, rx, ry) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.95 + 0.1, x, y, 0.06));
  }
  function glossy(L, cx, cy, rx, ry, R, k) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => {
      const c = L.d[y * size + x];
      return c ? mix(c, R, k * (nz * nz)) : 0;
    });
  }
  // 指一本：根元(x0,y0)→先端(x1,y1)。joints=しわの位置(0〜1)、nl=爪の大きさ(0で無し)
  function digit(L, x0, y0, x1, y1, r0, r1, joints, nl, R) {
    R = R || skin;
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, vx = -uy, vy = ux;
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.84 + 0.06 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025;
      if (Math.abs(s) > 0.84) v -= 0.12;
      return pick(R, v, x, y, 0.07);
    });
    for (const q of joints) {
      const cx = x0 + dx * q, cy = y0 + dy * q, r = r0 + (r1 - r0) * q;
      crease(L, cx - vx * r * 0.62, cy - vy * r * 0.62, cx + vx * r * 0.62, cy + vy * r * 0.62, R);
      crease(L, cx + ux * 1.5 - vx * r * 0.42, cy + uy * 1.5 - vy * r * 0.42, cx + ux * 1.5 + vx * r * 0.45, cy + uy * 1.5 + vy * r * 0.45, R);
    }
    if (nl) {
      const ex = x1 - ux * r1 * 0.55, ey = y1 - uy * r1 * 0.55;
      ell(L, ex, ey, r1 * 0.55, r1 * 0.7, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.9 + 0.1, x, y, 0.06));
    }
  }
  const redR = ramp(["#2a0612", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff6a58", "#ffc2ae"], 22);
  // つやつやの赤いハート用の色。e=縁からの距離(0中心〜1縁)
  function redHeart(nx, ny, nz, e, x, y) {
    let v = lt(nx, ny, nz) * 0.86 + 0.08 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.03;
    if (e > 0.9) v -= 0.1;
    if (e > 0.72 && nx * 0.6 + ny * 0.8 > 0.45) v += 0.1;
    const sx = nx + 0.42, sy = ny + 0.5, sp = sx * sx + sy * sy, spec = Math.max(0, 1 - sp / 0.2);
    v += 0.42 * spec * spec;
    if (spec > 0.84) return hex("#fff4ee");
    return pick(redR, v, x, y, 0.06);
  }
  // 細い光の線（設計座標）。c=芯の色 c2=ふち
  function ray(x0, y0, x1, y1, c, c2) {
    post.push(() => {
      const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
      for (let i = 0; i <= n; i++) {
        const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
        put(px + 1, py, c2); put(px, py + 1, c2); put(px, py, c);
      }
    });
  }
  // 目の形（アーモンド形）。fn(dx 左右-1〜1, dv 上0〜下1, lx, ly, x, y, 上端y, 下端y)
  function eyeArea(L, cx, cy, A, B, fn) {
    area(L, cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly, x, y) => {
      const dx = (lx - cx) / A;
      if (dx <= -1 || dx >= 1) return 0;
      const pf = Math.pow(1 - dx * dx, 0.7), top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return 0;
      return fn(dx, (ly - top) / (bot - top), lx, ly, x, y, top, bot);
    });
  }
  function eyeTop(cx, cy, A, B, dx) { return cy - B * Math.pow(1 - dx * dx, 0.7); }
  const lashK = hex("#1c1024"), lashM = hex("#3a2646");
  // まつ毛（上まぶたの縁から外へ向かう細い毛）
  function lashes(L, cx, cy, A, B, ts, spread, len, dir) {
    for (const t of ts) {
      const bx = cx + t * A, by = eyeTop(cx, cy, A, B, t) + 0.8;
      const ang = -Math.PI / 2 + t * spread * (dir || 1);
      const ln = len + 3 * Math.abs(t);
      cap(L, bx, by, bx + Math.cos(ang) * ln, by + Math.sin(ang) * ln, 1.1, 0.3, (nx, ny, nz, tt) => (tt > 0.65 ? lashM : lashK));
    }
  }
  const irisB = ramp(["#06103e", "#12308f", "#2262d8", "#4d9cf2", "#9fdcff", "#e6faff"], 22);
  const scl = ramp(["#aab3cf", "#d5dbec", "#f2f5fb", "#ffffff"], 12);
  const lidR = ramp(["#7c3a31", "#b46a50", "#e49a76", "#f9c29c", "#ffdcbf"], 14);
  // 目一個ぶんの部品を作る。o={ir:虹彩半径, pr:瞳孔半径, iy:虹彩の中心のずれ, ramp:虹彩の色, ts:まつ毛の位置, ln:まつ毛の長さ, flick:目尻のはね, hs:光の大きさ}
  function makeEye(cx, cy, A, B, o) {
    const E = { cx, cy, A, B, eye: mk(), iris: mk(), hl: mk(), colTop: new Int16Array(size), colBot: new Int16Array(size), iy: o.iy || 1 };
    const eye = E.eye, ir = o.ir, pr = o.pr;
    eyeArea(eye, cx, cy, A, B, (dx, dv, lx, ly, x, y, top, bot) => {
      if (ly < top + 1.5 + 1.4 * dx * dx) return lashK;
      let v = 0.86 - 0.22 * Math.max(0, 1 - (ly - top - 1.5) / 4.2) - 0.16 * Math.max(0, Math.abs(dx) - 0.7) / 0.3 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.05;
      if (bot - ly < 1.4) return pick(lidR, 0.7 + (bot - ly) * 0.15, x, y, 0.05);
      if (Math.abs(dx) > 0.8) v -= 0.1;
      return pick(scl, v, x, y, 0.05);
    });
    if (o.flick) cap(eye, cx - A * o.flick + 0.6, cy + 1, cx - A * o.flick - 2.4, cy + 4, 1.2, 0.4, () => lashK);
    if (o.ts) lashes(eye, cx, cy, A, B, o.ts, o.spread || 0.7, o.ln || 4, o.dir);
    fin(eye);
    ell(E.iris, cx, cy + E.iy, ir, ir, (nx, ny, nz, lx, ly, x, y, d) => {
      const r = Math.sqrt(d), ang = Math.atan2(ny, nx);
      if (pr && r < pr / ir) return pick(ramp(["#02030c", "#0b1030", "#1a1e48"], 6), 0.2 + 0.4 * Math.max(0, ny), x, y, 0.05);
      let v = 0.34 + 0.34 * (ny * 0.5 + 0.5) + 0.2 * (1 - r) + (vn(ang * 4.2 + 3, r * 5) - 0.5) * 0.22;
      if (r > 0.86) v -= 0.3 * (r - 0.86) / 0.14;
      if (ny < -0.2) v -= 0.1 * (-ny);
      return pick(o.ramp, v, x, y, 0.07);
    });
    fin(E.iris);
    const hs = o.hs || 1;
    ell(E.hl, cx - 0.4 * ir, cy + E.iy - 0.38 * ir, 0.3 * ir * hs, 0.27 * ir * hs, (nx, ny, nz) => (nx * nx + ny * ny > 0.72 ? hex("#e0eeff") : hex("#ffffff")));
    ell(E.hl, cx + 0.44 * ir, cy + E.iy + 0.4 * ir, 0.14 * ir * hs, 0.13 * ir * hs, () => hex("#ffffff"));
    if (o.glow !== 0) ell(E.hl, cx + 0.1 * ir, cy + E.iy + 0.74 * ir, 0.36 * ir, 0.08 * ir, () => (o.glowC || hex("#cdeeff")));
    fin(E.hl);
    for (let x = 0; x < size; x++) {
      E.colTop[x] = -1; E.colBot[x] = -1;
      for (let y = 0; y < size; y++) if (eye.d[y * size + x]) { if (E.colTop[x] < 0) E.colTop[x] = y; E.colBot[x] = y; }
    }
    return E;
  }
  // まぶたを上から a(0〜1) まで閉じる。tx=目全体の横ずれ(設計座標)は使わず、そのまま重ねる
  function lidDraw(E, a) {
    const eye = E.eye;
    for (let x = eye.bb[0]; x <= eye.bb[2]; x++) {
      if (E.colTop[x] < 0) continue;
      const t0 = E.colTop[x], b0 = E.colBot[x], ly = t0 + Math.round(a * (b0 - t0));
      for (let y = t0; y <= ly; y++) {
        const i = y * size + x;
        if (!eye.d[i] || eye.d[i] === lashK) continue;
        const v = 0.86 - 0.32 * (y - (E.cy - E.B) * Z) / (2 * E.B * Z) + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.05;
        fb[i] = y > ly - 3 ? lashK : pick(lidR, v, x, y, 0.06);
      }
    }
  }
  function eyeBlit(E, ox, oy) {
    blit(E.eye, 0, E.cx, E.cy, 0, 0);
    blit(E.iris, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye);
  }
  function eyeHl(E, ox, oy) { blit(E.hl, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye); }
  // 既に描いた部分の上だけに描く（はみ出し防止）
  function on(L, fn) { return (nx, ny, nz, lx, ly, x, y, d) => (L.d[y * size + x] ? fn(nx, ny, nz, lx, ly, x, y, d) : 0); }
  // 点列に沿った一本の毛房。最も近い線分から、道に沿った位置uと左右位置sを求めて、毛筋の模様をつける
  function hairLock(L, q, seed, R) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy);
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of q) { x0 = Math.min(x0, p[0] - p[2]); x1 = Math.max(x1, p[0] + p[2]); y0 = Math.min(y0, p[1] - p[2]); y1 = Math.max(y1, p[1] + p[2]); }
    area(L, x0 - 1, y0 - 1, x1 + 1, y1 + 1, (lx, ly, x, y) => {
      let best = 1e9, bi = -1, bt = 0, bs = 0;
      for (let i = 0; i < n - 1; i++) {
        const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy;
        const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
        const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, d = Math.sqrt(px * px + py * py) / r;
        if (d < best) { best = d; bi = i; bt = t; bs = ((lx - ax) * -dy + (ly - ay) * dx) / Math.sqrt(l2) / r; }
      }
      if (best >= 1) return 0;
      const r = q[bi][2] + (q[bi + 1][2] - q[bi][2]) * bt, u = cum[bi] + (cum[bi + 1] - cum[bi]) * bt;
      const d0 = vd[bi], d1 = vd[bi + 1], dd = [d0[0] + (d1[0] - d0[0]) * bt, d0[1] + (d1[1] - d0[1]) * bt];
      const s = cl(bs, -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
      const px = -dd[1] * s, py = dd[0] * s;
      let v = lt(px, py, nz) * 0.74 + 0.04;
      const sr = s * r;
      v += (vn(sr * 1.6 + seed, u * 0.22) - 0.5) * 0.36 + (Math.sin(sr * 2.9 + vn(u * 0.3, sr * 0.5 + seed) * 5) * 0.5 + 0.5 - 0.5) * 0.12;
      v += (h2(x, y) - 0.5) * 0.04;
      if (Math.abs(s) > 0.9) v -= 0.1;
      return pick(R, v, x, y, 0.07);
    });
  }
  // なめらかな帯（点列[x,y,r]に沿う管）。線分ごとに範囲だけを調べるので軽い。
  // fn(nx,ny,nz,u:道のり,s:左右-1〜1,r:半径,x,y,lx,ly,t:全体0〜1)
  const rbD = new Float32Array(size * size), rbI = new Int16Array(size * size), rbT = new Float32Array(size * size), rbS = new Float32Array(size * size);
  function ribbon(L, q, fn) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy) || 1e-6;
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let X0 = size, Y0 = size, X1 = -1, Y1 = -1;
    const seg = [];
    for (let i = 0; i < n - 1; i++) {
      const R = Math.max(q[i][2], q[i + 1][2]) + 0.3;
      const xa = Math.max(1, Math.floor((Math.min(q[i][0], q[i + 1][0]) - R) * Z)), xb = Math.min(size - 2, Math.ceil((Math.max(q[i][0], q[i + 1][0]) + R) * Z));
      const ya = Math.max(1, Math.floor((Math.min(q[i][1], q[i + 1][1]) - R) * Z)), yb = Math.min(size - 2, Math.ceil((Math.max(q[i][1], q[i + 1][1]) + R) * Z));
      seg.push([xa, ya, xb, yb]);
      if (xa < X0) X0 = xa; if (xb > X1) X1 = xb; if (ya < Y0) Y0 = ya; if (yb > Y1) Y1 = yb;
    }
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) rbD[y * size + x] = 9;
    for (let i = 0; i < n - 1; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy || 1e-6, sl = Math.sqrt(l2);
      const b = seg[i];
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
          const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
          const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
          const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t;
          const d = Math.sqrt(px * px + py * py) / r, k = y * size + x;
          if (d < rbD[k]) { rbD[k] = d; rbI[k] = i; rbT[k] = t; rbS[k] = ((lx - ax) * -dy + (ly - ay) * dx) / sl / r; }
        }
      }
    }
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const k = y * size + x;
        if (rbD[k] >= 1) continue;
        const i = rbI[k], t = rbT[k], r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, u = cum[i] + (cum[i + 1] - cum[i]) * t;
        const d0 = vd[i], d1 = vd[i + 1], ddx = d0[0] + (d1[0] - d0[0]) * t, ddy = d0[1] + (d1[1] - d0[1]) * t;
        const s = cl(rbS[k], -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
        const c = fn(-ddy * s, ddx * s, nz, u, s, r, x, y, (x + 0.5) / Z, (y + 0.5) / Z, (cum[i] + (cum[i + 1] - cum[i]) * t) / cum[n - 1]);
        if (c) L.d[k] = c;
      }
    }
  }
  // しずく形の層を作る。top=先端のy, by=ふくらみの中心y, br=ふくらみの半径, R=色の帯
  function dropLayer(cx, top, by, br, R, tilt) {
    const L = mk();
    area(L, cx - br - 1, top - 1, cx + br + 1, by + br + 1, (lx, ly, x, y) => {
      let w;
      if (ly < top) return 0;
      if (ly < by) { const t = (ly - top) / (by - top); w = br * Math.pow(t, 1.45); } else { const dd = (ly - by) / br; if (dd >= 1) return 0; w = br * Math.sqrt(1 - dd * dd); }
      const dx = lx - cx - (ly < by ? tilt * (1 - (ly - top) / (by - top)) : 0);
      if (w < 0.25 || Math.abs(dx) >= w) return 0;
      const nx = dx / w, nz = Math.sqrt(1 - nx * nx), ny = ly < by ? -0.35 * (1 - (ly - top) / (by - top)) : Math.min(1, (ly - by) / br) * 0.85;
      // 水らしい色：ふちが濃く、内側は明るく、下側に光が回り込む
      let v = 0.1 + 0.56 * Math.pow(nz, 0.95) + 0.14 * (-nx * 0.5 - ny * 0.6);
      if (ny > 0.15 && nz < 0.92) v += 0.34 * Math.min(1, (ny - 0.15) * 2) * (0.5 + 0.5 * (nx + 0.3));
      v += (fbm(x * 0.09, y * 0.09) - 0.5) * 0.05;
      return pick(R, v, x, y, 0.07);
    });
    return L;
  }
  // 列ごとに縦へずらして重ねる（髪や布の上下の波打ち用）。dyFn(元の列x)→ずらす画素数
  function blitCols(L, dyFn) {
    const bb = L.bb;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const sh = Math.round(dyFn(sx));
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const c = L.d[sy * size + sx], dy = sy + sh;
        if (!c || dy < 0 || dy >= size) continue;
        fb[dy * size + sx] = c;
      }
    }
  }
  // capの上だけに描く版
  function onc(L, fn) { return (nx, ny, nz, t, s, lx, ly, x, y) => (L.d[y * size + x] ? fn(nx, ny, nz, t, s, lx, ly, x, y) : 0); }

  const N = 48;
  const fist = mk(), idx = mk(), thb = mk(), hrt = mk();
  // 握った手の甲
  ell(fist, 34, 53, 20.5, 11.5, (nx, ny, nz, lx, ly, x, y) => sk(skin, nx, ny, nz, x, y, -0.03));
  // 折りたたんだ3本の指と爪
  for (let i = 0; i < 3; i++) {
    const cx = 18.5 + i * 9.6;
    cap(fist, cx, 46, cx, 55, 4.7, 4.7, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx * 1.1, ny, nz) * 0.84 + 0.06 + (fbm(x * 0.12, y * 0.12) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025;
      if (Math.abs(s) > 0.84) v -= 0.14;
      return pick(skin, v, x, y, 0.07);
    });
    crease(fist, cx - 2.6, 50, cx + 2.6, 50.2, skin);
    crease(fist, cx - 1.8, 51.6, cx + 2, 51.7, skin);
    ell(fist, cx, 58.3, 3.0, 1.8, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.9 + 0.05, x, y, 0.06));
  }
  fin(fist);
  // 人差し指（右下→左上）
  digit(idx, 47, 49, 27.5, 33.5, 5.7, 4.4, [0.45, 0.78], 1, skin);
  fin(idx);
  // 親指（左下→右上、人差し指の前）
  digit(thb, 19.5, 52, 40.5, 33, 6.3, 4.6, [0.55], 1, skin);
  ell(thb, 25, 47, 5.5, 1.1, (nx, ny, nz, lx, ly, x, y) => pick(skin, 0.8 + 0.1 * nz, x, y, 0.05));
  fin(thb);
  // 赤いハート
  heart(hrt, 34, 19.5, 9.2, redHeart);
  fin(hrt);

  function render(t) {
    const ph = t * Math.PI * 2 / N, rub = Math.sin(ph * 2), pop = Math.max(0, Math.sin(ph));
    blit(fist, 0, 34, 60, 0, 0);
    blit(idx, 0.06 * rub, 47, 49, 0, 0);
    blit(thb, -0.06 * rub, 19.5, 52, 0, 0);
    const k = 1 + 0.16 * pop;
    blit(hrt, 0, 34, 29, 0, 1.2 - 2.4 * pop, k, k);
    if (pop > 0.3) spark(24.5, 11 - 1.5 * pop, 3 * pop + 1, hex("#ffd6d0"), hex("#ffffff"));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return fingerheart_hi;
},
function(){
const pinkypromise_hi = (() => {
  // 指切りげんまん　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 点列に沿って太さが変わる管（指・毛束・縄など）
  function tube(L, pts, rs, fn) {
    for (let i = 0; i < pts.length - 1; i++) cap(L, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rs[i], rs[i + 1], fn);
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // ハート形。fn(nx,ny,nz,e,x,y,lx,ly): e=中心0〜縁1
  function heartF(lx, ly, cx, cy, s) {
    const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1, a = x * x + y * y - 1;
    return a * a * a - x * x * y * y * y;
  }
  function heart(L, cx, cy, s, fn) {
    area(L, cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly, x, y) => {
      if (heartF(lx, ly, cx, cy, s) > 0) return 0;
      let lo = 0.05, hi = 1.0;
      for (let i = 0; i < 7; i++) {
        const m = (lo + hi) / 2;
        if (heartF(lx, ly, cx, cy, s * m) < 0) hi = m; else lo = m;
      }
      const m = 1 - Math.min(1, hi * 1.0), q = cl(1 - m * 1.0, 0, 1);
      const dx = lx - cx, dy = ly - (cy + s * 0.12), dl = Math.hypot(dx, dy) || 1;
      const e = cl(hi, 0, 1), nzz = Math.sqrt(Math.max(0, 1 - e * e));
      return fn((dx / dl) * e, (dy / dl) * e, nzz, e, x, y, lx, ly);
    });
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!L.d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・拡大縮小(sx,sy)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転と拡縮の支点(設計座標)。maskを渡すとその層の形の内側だけ描く
  function blit(L, a, cx, cy, tx, ty, sx, sy, mask) {
    if (sx === undefined) sx = 1;
    if (sy === undefined) sy = sx;
    cx *= Z; cy *= Z; tx = Math.round(tx * Z); ty = Math.round(ty * Z);
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    if (bb[2] < 0) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sx, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (mask && !mask.d[y * size + x]) continue;
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sxp = Math.floor(cx + (dx * ca + dy * sa) / sx), syp = Math.floor(cy + (-dx * sa + dy * ca) / sy);
        if (sxp < bb[0] || sxp > bb[2] || syp < bb[1] || syp > bb[3]) continue;
        const c = L.d[syp * size + sxp];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（髪や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty) {
    const bb = L.bb;
    ty = Math.round(ty * Z);
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = Math.round(dxFn(sy));
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const c = L.d[sy * size + sx], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = c;
      }
    }
  }
  // きらめき（設計座標）。r=腕の長さ
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), Math.max(1, Math.round(r * Z)), c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function dot(x, y, r, c) {
    const px = Math.round(x * Z), py = Math.round(y * Z), q = Math.round(r * Z);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (i * i + j * j <= q * q + 0.5) put(px + i, py + j, c);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) { if (typeof s === "function") s(); else drawSpark(s); }
    ctx.putImageData(frameData, 0, 0);
  }
  // 肌
  const skin = ramp(["#4e2220", "#85402f", "#bf6f4e", "#e69c74", "#f9c29a", "#ffddbf", "#fff1e0"], 20);
  const skinD = ramp(["#2a120f", "#4f2616", "#7d4126", "#a8643c", "#c98a58", "#e2ab7c", "#f2c79e"], 20);
  function sk(R, nx, ny, nz, x, y, bias) {
    return pick(R, lt(nx, ny, nz) * 0.84 + 0.05 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025 + (bias || 0), x, y, 0.07);
  }
  const nailR = ramp(["#b06a5a", "#d9937f", "#f0b8a4", "#ffd6c6", "#ffeadf"], 8);
  // 指などの管。点列pts、半径rs、色の帯R
  function limb(L, pts, rs, R, bias) {
    tube(L, pts, rs, (nx, ny, nz, t, s, lx, ly, x, y) => sk(R, nx, ny, nz, x, y, bias));
  }
  // 関節のしわ（短い暗線）
  function crease(L, x0, y0, x1, y1, R) {
    cap(L, x0, y0, x1, y1, 0.45, 0.45, () => R[4]);
  }
  function nail(L, cx, cy, rx, ry) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.95 + 0.1, x, y, 0.06));
  }
  function glossy(L, cx, cy, rx, ry, R, k) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => {
      const c = L.d[y * size + x];
      return c ? mix(c, R, k * (nz * nz)) : 0;
    });
  }
  // 指一本：根元(x0,y0)→先端(x1,y1)。joints=しわの位置(0〜1)、nl=爪の大きさ(0で無し)
  function digit(L, x0, y0, x1, y1, r0, r1, joints, nl, R) {
    R = R || skin;
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, vx = -uy, vy = ux;
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.84 + 0.06 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025;
      if (Math.abs(s) > 0.84) v -= 0.12;
      return pick(R, v, x, y, 0.07);
    });
    for (const q of joints) {
      const cx = x0 + dx * q, cy = y0 + dy * q, r = r0 + (r1 - r0) * q;
      crease(L, cx - vx * r * 0.62, cy - vy * r * 0.62, cx + vx * r * 0.62, cy + vy * r * 0.62, R);
      crease(L, cx + ux * 1.5 - vx * r * 0.42, cy + uy * 1.5 - vy * r * 0.42, cx + ux * 1.5 + vx * r * 0.45, cy + uy * 1.5 + vy * r * 0.45, R);
    }
    if (nl) {
      const ex = x1 - ux * r1 * 0.55, ey = y1 - uy * r1 * 0.55;
      ell(L, ex, ey, r1 * 0.55, r1 * 0.7, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.9 + 0.1, x, y, 0.06));
    }
  }
  const redR = ramp(["#2a0612", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff6a58", "#ffc2ae"], 22);
  // つやつやの赤いハート用の色。e=縁からの距離(0中心〜1縁)
  function redHeart(nx, ny, nz, e, x, y) {
    let v = lt(nx, ny, nz) * 0.86 + 0.08 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.03;
    if (e > 0.9) v -= 0.1;
    if (e > 0.72 && nx * 0.6 + ny * 0.8 > 0.45) v += 0.1;
    const sx = nx + 0.42, sy = ny + 0.5, sp = sx * sx + sy * sy, spec = Math.max(0, 1 - sp / 0.2);
    v += 0.42 * spec * spec;
    if (spec > 0.84) return hex("#fff4ee");
    return pick(redR, v, x, y, 0.06);
  }
  // 細い光の線（設計座標）。c=芯の色 c2=ふち
  function ray(x0, y0, x1, y1, c, c2) {
    post.push(() => {
      const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
      for (let i = 0; i <= n; i++) {
        const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
        put(px + 1, py, c2); put(px, py + 1, c2); put(px, py, c);
      }
    });
  }
  // 目の形（アーモンド形）。fn(dx 左右-1〜1, dv 上0〜下1, lx, ly, x, y, 上端y, 下端y)
  function eyeArea(L, cx, cy, A, B, fn) {
    area(L, cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly, x, y) => {
      const dx = (lx - cx) / A;
      if (dx <= -1 || dx >= 1) return 0;
      const pf = Math.pow(1 - dx * dx, 0.7), top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return 0;
      return fn(dx, (ly - top) / (bot - top), lx, ly, x, y, top, bot);
    });
  }
  function eyeTop(cx, cy, A, B, dx) { return cy - B * Math.pow(1 - dx * dx, 0.7); }
  const lashK = hex("#1c1024"), lashM = hex("#3a2646");
  // まつ毛（上まぶたの縁から外へ向かう細い毛）
  function lashes(L, cx, cy, A, B, ts, spread, len, dir) {
    for (const t of ts) {
      const bx = cx + t * A, by = eyeTop(cx, cy, A, B, t) + 0.8;
      const ang = -Math.PI / 2 + t * spread * (dir || 1);
      const ln = len + 3 * Math.abs(t);
      cap(L, bx, by, bx + Math.cos(ang) * ln, by + Math.sin(ang) * ln, 1.1, 0.3, (nx, ny, nz, tt) => (tt > 0.65 ? lashM : lashK));
    }
  }
  const irisB = ramp(["#06103e", "#12308f", "#2262d8", "#4d9cf2", "#9fdcff", "#e6faff"], 22);
  const scl = ramp(["#aab3cf", "#d5dbec", "#f2f5fb", "#ffffff"], 12);
  const lidR = ramp(["#7c3a31", "#b46a50", "#e49a76", "#f9c29c", "#ffdcbf"], 14);
  // 目一個ぶんの部品を作る。o={ir:虹彩半径, pr:瞳孔半径, iy:虹彩の中心のずれ, ramp:虹彩の色, ts:まつ毛の位置, ln:まつ毛の長さ, flick:目尻のはね, hs:光の大きさ}
  function makeEye(cx, cy, A, B, o) {
    const E = { cx, cy, A, B, eye: mk(), iris: mk(), hl: mk(), colTop: new Int16Array(size), colBot: new Int16Array(size), iy: o.iy || 1 };
    const eye = E.eye, ir = o.ir, pr = o.pr;
    eyeArea(eye, cx, cy, A, B, (dx, dv, lx, ly, x, y, top, bot) => {
      if (ly < top + 1.5 + 1.4 * dx * dx) return lashK;
      let v = 0.86 - 0.22 * Math.max(0, 1 - (ly - top - 1.5) / 4.2) - 0.16 * Math.max(0, Math.abs(dx) - 0.7) / 0.3 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.05;
      if (bot - ly < 1.4) return pick(lidR, 0.7 + (bot - ly) * 0.15, x, y, 0.05);
      if (Math.abs(dx) > 0.8) v -= 0.1;
      return pick(scl, v, x, y, 0.05);
    });
    if (o.flick) cap(eye, cx - A * o.flick + 0.6, cy + 1, cx - A * o.flick - 2.4, cy + 4, 1.2, 0.4, () => lashK);
    if (o.ts) lashes(eye, cx, cy, A, B, o.ts, o.spread || 0.7, o.ln || 4, o.dir);
    fin(eye);
    ell(E.iris, cx, cy + E.iy, ir, ir, (nx, ny, nz, lx, ly, x, y, d) => {
      const r = Math.sqrt(d), ang = Math.atan2(ny, nx);
      if (pr && r < pr / ir) return pick(ramp(["#02030c", "#0b1030", "#1a1e48"], 6), 0.2 + 0.4 * Math.max(0, ny), x, y, 0.05);
      let v = 0.34 + 0.34 * (ny * 0.5 + 0.5) + 0.2 * (1 - r) + (vn(ang * 4.2 + 3, r * 5) - 0.5) * 0.22;
      if (r > 0.86) v -= 0.3 * (r - 0.86) / 0.14;
      if (ny < -0.2) v -= 0.1 * (-ny);
      return pick(o.ramp, v, x, y, 0.07);
    });
    fin(E.iris);
    const hs = o.hs || 1;
    ell(E.hl, cx - 0.4 * ir, cy + E.iy - 0.38 * ir, 0.3 * ir * hs, 0.27 * ir * hs, (nx, ny, nz) => (nx * nx + ny * ny > 0.72 ? hex("#e0eeff") : hex("#ffffff")));
    ell(E.hl, cx + 0.44 * ir, cy + E.iy + 0.4 * ir, 0.14 * ir * hs, 0.13 * ir * hs, () => hex("#ffffff"));
    if (o.glow !== 0) ell(E.hl, cx + 0.1 * ir, cy + E.iy + 0.74 * ir, 0.36 * ir, 0.08 * ir, () => (o.glowC || hex("#cdeeff")));
    fin(E.hl);
    for (let x = 0; x < size; x++) {
      E.colTop[x] = -1; E.colBot[x] = -1;
      for (let y = 0; y < size; y++) if (eye.d[y * size + x]) { if (E.colTop[x] < 0) E.colTop[x] = y; E.colBot[x] = y; }
    }
    return E;
  }
  // まぶたを上から a(0〜1) まで閉じる。tx=目全体の横ずれ(設計座標)は使わず、そのまま重ねる
  function lidDraw(E, a) {
    const eye = E.eye;
    for (let x = eye.bb[0]; x <= eye.bb[2]; x++) {
      if (E.colTop[x] < 0) continue;
      const t0 = E.colTop[x], b0 = E.colBot[x], ly = t0 + Math.round(a * (b0 - t0));
      for (let y = t0; y <= ly; y++) {
        const i = y * size + x;
        if (!eye.d[i] || eye.d[i] === lashK) continue;
        const v = 0.86 - 0.32 * (y - (E.cy - E.B) * Z) / (2 * E.B * Z) + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.05;
        fb[i] = y > ly - 3 ? lashK : pick(lidR, v, x, y, 0.06);
      }
    }
  }
  function eyeBlit(E, ox, oy) {
    blit(E.eye, 0, E.cx, E.cy, 0, 0);
    blit(E.iris, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye);
  }
  function eyeHl(E, ox, oy) { blit(E.hl, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye); }
  // 既に描いた部分の上だけに描く（はみ出し防止）
  function on(L, fn) { return (nx, ny, nz, lx, ly, x, y, d) => (L.d[y * size + x] ? fn(nx, ny, nz, lx, ly, x, y, d) : 0); }
  // 点列に沿った一本の毛房。最も近い線分から、道に沿った位置uと左右位置sを求めて、毛筋の模様をつける
  function hairLock(L, q, seed, R) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy);
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of q) { x0 = Math.min(x0, p[0] - p[2]); x1 = Math.max(x1, p[0] + p[2]); y0 = Math.min(y0, p[1] - p[2]); y1 = Math.max(y1, p[1] + p[2]); }
    area(L, x0 - 1, y0 - 1, x1 + 1, y1 + 1, (lx, ly, x, y) => {
      let best = 1e9, bi = -1, bt = 0, bs = 0;
      for (let i = 0; i < n - 1; i++) {
        const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy;
        const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
        const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, d = Math.sqrt(px * px + py * py) / r;
        if (d < best) { best = d; bi = i; bt = t; bs = ((lx - ax) * -dy + (ly - ay) * dx) / Math.sqrt(l2) / r; }
      }
      if (best >= 1) return 0;
      const r = q[bi][2] + (q[bi + 1][2] - q[bi][2]) * bt, u = cum[bi] + (cum[bi + 1] - cum[bi]) * bt;
      const d0 = vd[bi], d1 = vd[bi + 1], dd = [d0[0] + (d1[0] - d0[0]) * bt, d0[1] + (d1[1] - d0[1]) * bt];
      const s = cl(bs, -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
      const px = -dd[1] * s, py = dd[0] * s;
      let v = lt(px, py, nz) * 0.74 + 0.04;
      const sr = s * r;
      v += (vn(sr * 1.6 + seed, u * 0.22) - 0.5) * 0.36 + (Math.sin(sr * 2.9 + vn(u * 0.3, sr * 0.5 + seed) * 5) * 0.5 + 0.5 - 0.5) * 0.12;
      v += (h2(x, y) - 0.5) * 0.04;
      if (Math.abs(s) > 0.9) v -= 0.1;
      return pick(R, v, x, y, 0.07);
    });
  }
  // なめらかな帯（点列[x,y,r]に沿う管）。線分ごとに範囲だけを調べるので軽い。
  // fn(nx,ny,nz,u:道のり,s:左右-1〜1,r:半径,x,y,lx,ly,t:全体0〜1)
  const rbD = new Float32Array(size * size), rbI = new Int16Array(size * size), rbT = new Float32Array(size * size), rbS = new Float32Array(size * size);
  function ribbon(L, q, fn) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy) || 1e-6;
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let X0 = size, Y0 = size, X1 = -1, Y1 = -1;
    const seg = [];
    for (let i = 0; i < n - 1; i++) {
      const R = Math.max(q[i][2], q[i + 1][2]) + 0.3;
      const xa = Math.max(1, Math.floor((Math.min(q[i][0], q[i + 1][0]) - R) * Z)), xb = Math.min(size - 2, Math.ceil((Math.max(q[i][0], q[i + 1][0]) + R) * Z));
      const ya = Math.max(1, Math.floor((Math.min(q[i][1], q[i + 1][1]) - R) * Z)), yb = Math.min(size - 2, Math.ceil((Math.max(q[i][1], q[i + 1][1]) + R) * Z));
      seg.push([xa, ya, xb, yb]);
      if (xa < X0) X0 = xa; if (xb > X1) X1 = xb; if (ya < Y0) Y0 = ya; if (yb > Y1) Y1 = yb;
    }
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) rbD[y * size + x] = 9;
    for (let i = 0; i < n - 1; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy || 1e-6, sl = Math.sqrt(l2);
      const b = seg[i];
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
          const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
          const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
          const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t;
          const d = Math.sqrt(px * px + py * py) / r, k = y * size + x;
          if (d < rbD[k]) { rbD[k] = d; rbI[k] = i; rbT[k] = t; rbS[k] = ((lx - ax) * -dy + (ly - ay) * dx) / sl / r; }
        }
      }
    }
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const k = y * size + x;
        if (rbD[k] >= 1) continue;
        const i = rbI[k], t = rbT[k], r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, u = cum[i] + (cum[i + 1] - cum[i]) * t;
        const d0 = vd[i], d1 = vd[i + 1], ddx = d0[0] + (d1[0] - d0[0]) * t, ddy = d0[1] + (d1[1] - d0[1]) * t;
        const s = cl(rbS[k], -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
        const c = fn(-ddy * s, ddx * s, nz, u, s, r, x, y, (x + 0.5) / Z, (y + 0.5) / Z, (cum[i] + (cum[i + 1] - cum[i]) * t) / cum[n - 1]);
        if (c) L.d[k] = c;
      }
    }
  }
  // しずく形の層を作る。top=先端のy, by=ふくらみの中心y, br=ふくらみの半径, R=色の帯
  function dropLayer(cx, top, by, br, R, tilt) {
    const L = mk();
    area(L, cx - br - 1, top - 1, cx + br + 1, by + br + 1, (lx, ly, x, y) => {
      let w;
      if (ly < top) return 0;
      if (ly < by) { const t = (ly - top) / (by - top); w = br * Math.pow(t, 1.45); } else { const dd = (ly - by) / br; if (dd >= 1) return 0; w = br * Math.sqrt(1 - dd * dd); }
      const dx = lx - cx - (ly < by ? tilt * (1 - (ly - top) / (by - top)) : 0);
      if (w < 0.25 || Math.abs(dx) >= w) return 0;
      const nx = dx / w, nz = Math.sqrt(1 - nx * nx), ny = ly < by ? -0.35 * (1 - (ly - top) / (by - top)) : Math.min(1, (ly - by) / br) * 0.85;
      // 水らしい色：ふちが濃く、内側は明るく、下側に光が回り込む
      let v = 0.1 + 0.56 * Math.pow(nz, 0.95) + 0.14 * (-nx * 0.5 - ny * 0.6);
      if (ny > 0.15 && nz < 0.92) v += 0.34 * Math.min(1, (ny - 0.15) * 2) * (0.5 + 0.5 * (nx + 0.3));
      v += (fbm(x * 0.09, y * 0.09) - 0.5) * 0.05;
      return pick(R, v, x, y, 0.07);
    });
    return L;
  }
  // 列ごとに縦へずらして重ねる（髪や布の上下の波打ち用）。dyFn(元の列x)→ずらす画素数
  function blitCols(L, dyFn) {
    const bb = L.bb;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const sh = Math.round(dyFn(sx));
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const c = L.d[sy * size + sx], dy = sy + sh;
        if (!c || dy < 0 || dy >= size) continue;
        fb[dy * size + sx] = c;
      }
    }
  }
  // capの上だけに描く版
  function onc(L, fn) { return (nx, ny, nz, t, s, lx, ly, x, y) => (L.d[y * size + x] ? fn(nx, ny, nz, t, s, lx, ly, x, y) : 0); }

  const N = 48;
  const grp = mk();
  // 握りこぶし。dir=+1 は左の手（指先が右へ向かう）、-1 は右の手
  const fist = (cx, py, dir, bias) => {
    ell(grp, cx, py - 9.5, 10.8, 15.2, (nx, ny, nz, lx, ly, x, y) => sk(skin, nx, ny, nz, x, y, bias - 0.02));
    for (let i = 1; i <= 3; i++) {
      const y = py - 6.6 * i + 0.2;
      digit(grp, cx - dir * 3, y, cx + dir * 6.5, y, 3.7, 3.5, [], 0, skin);
      crease(grp, cx + dir * 1.2, y - 3, cx + dir * 1.2, y + 3, skin);
      crease(grp, cx + dir * 2.8, y - 2.8, cx + dir * 2.8, y + 2.8, skin);
      ell(grp, cx + dir * 6.4, y, 1.3, 2.4, (nx, ny, nz, lx, ly, x, y2) => pick(nailR, lt(nx, ny, nz) * 0.9 + 0.1, x, y2, 0.06));
    }
  };
  const thumb = (x, y0, y1, tilt) => {
    digit(grp, x, y0, x + tilt, y1, 5.6, 4.8, [0.55], 1, skin);
  };
  fist(14.5, 47.5, 1, 0);
  thumb(14.5, 30, 18.5, -2);
  // 小指をからめる（左の小指→右の小指の順に重ねる）
  digit(grp, 21, 47, 38, 47, 3.5, 3.5, [0.5], 0, skin);
  digit(grp, 38, 47, 38, 57.5, 3.5, 3.4, [0.5], 1, skin);
  fist(52.5, 54, -1, -0.04);
  thumb(52.5, 38, 26.5, 2);
  digit(grp, 48, 54, 30, 54, 3.5, 3.5, [0.5], 0, skin);
  digit(grp, 30, 54, 30, 43.5, 3.5, 3.4, [0.5], 1, skin);
  fin(grp);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    blit(grp, 0.03 * Math.sin(ph * 2), 34, 46, 0, 2 * Math.sin(ph * 2) - 0.5);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return pinkypromise_hi;
},
function(){
const fingersnap_hi = (() => {
  // 指パッチン　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 点列に沿って太さが変わる管（指・毛束・縄など）
  function tube(L, pts, rs, fn) {
    for (let i = 0; i < pts.length - 1; i++) cap(L, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rs[i], rs[i + 1], fn);
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // ハート形。fn(nx,ny,nz,e,x,y,lx,ly): e=中心0〜縁1
  function heartF(lx, ly, cx, cy, s) {
    const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1, a = x * x + y * y - 1;
    return a * a * a - x * x * y * y * y;
  }
  function heart(L, cx, cy, s, fn) {
    area(L, cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly, x, y) => {
      if (heartF(lx, ly, cx, cy, s) > 0) return 0;
      let lo = 0.05, hi = 1.0;
      for (let i = 0; i < 7; i++) {
        const m = (lo + hi) / 2;
        if (heartF(lx, ly, cx, cy, s * m) < 0) hi = m; else lo = m;
      }
      const m = 1 - Math.min(1, hi * 1.0), q = cl(1 - m * 1.0, 0, 1);
      const dx = lx - cx, dy = ly - (cy + s * 0.12), dl = Math.hypot(dx, dy) || 1;
      const e = cl(hi, 0, 1), nzz = Math.sqrt(Math.max(0, 1 - e * e));
      return fn((dx / dl) * e, (dy / dl) * e, nzz, e, x, y, lx, ly);
    });
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!L.d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・拡大縮小(sx,sy)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転と拡縮の支点(設計座標)。maskを渡すとその層の形の内側だけ描く
  function blit(L, a, cx, cy, tx, ty, sx, sy, mask) {
    if (sx === undefined) sx = 1;
    if (sy === undefined) sy = sx;
    cx *= Z; cy *= Z; tx = Math.round(tx * Z); ty = Math.round(ty * Z);
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    if (bb[2] < 0) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sx, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (mask && !mask.d[y * size + x]) continue;
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sxp = Math.floor(cx + (dx * ca + dy * sa) / sx), syp = Math.floor(cy + (-dx * sa + dy * ca) / sy);
        if (sxp < bb[0] || sxp > bb[2] || syp < bb[1] || syp > bb[3]) continue;
        const c = L.d[syp * size + sxp];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（髪や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty) {
    const bb = L.bb;
    ty = Math.round(ty * Z);
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = Math.round(dxFn(sy));
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const c = L.d[sy * size + sx], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = c;
      }
    }
  }
  // きらめき（設計座標）。r=腕の長さ
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), Math.max(1, Math.round(r * Z)), c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function dot(x, y, r, c) {
    const px = Math.round(x * Z), py = Math.round(y * Z), q = Math.round(r * Z);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (i * i + j * j <= q * q + 0.5) put(px + i, py + j, c);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) { if (typeof s === "function") s(); else drawSpark(s); }
    ctx.putImageData(frameData, 0, 0);
  }
  // 肌
  const skin = ramp(["#4e2220", "#85402f", "#bf6f4e", "#e69c74", "#f9c29a", "#ffddbf", "#fff1e0"], 20);
  const skinD = ramp(["#2a120f", "#4f2616", "#7d4126", "#a8643c", "#c98a58", "#e2ab7c", "#f2c79e"], 20);
  function sk(R, nx, ny, nz, x, y, bias) {
    return pick(R, lt(nx, ny, nz) * 0.84 + 0.05 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025 + (bias || 0), x, y, 0.07);
  }
  const nailR = ramp(["#b06a5a", "#d9937f", "#f0b8a4", "#ffd6c6", "#ffeadf"], 8);
  // 指などの管。点列pts、半径rs、色の帯R
  function limb(L, pts, rs, R, bias) {
    tube(L, pts, rs, (nx, ny, nz, t, s, lx, ly, x, y) => sk(R, nx, ny, nz, x, y, bias));
  }
  // 関節のしわ（短い暗線）
  function crease(L, x0, y0, x1, y1, R) {
    cap(L, x0, y0, x1, y1, 0.45, 0.45, () => R[4]);
  }
  function nail(L, cx, cy, rx, ry) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.95 + 0.1, x, y, 0.06));
  }
  function glossy(L, cx, cy, rx, ry, R, k) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => {
      const c = L.d[y * size + x];
      return c ? mix(c, R, k * (nz * nz)) : 0;
    });
  }
  // 指一本：根元(x0,y0)→先端(x1,y1)。joints=しわの位置(0〜1)、nl=爪の大きさ(0で無し)
  function digit(L, x0, y0, x1, y1, r0, r1, joints, nl, R) {
    R = R || skin;
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, vx = -uy, vy = ux;
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.84 + 0.06 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025;
      if (Math.abs(s) > 0.84) v -= 0.12;
      return pick(R, v, x, y, 0.07);
    });
    for (const q of joints) {
      const cx = x0 + dx * q, cy = y0 + dy * q, r = r0 + (r1 - r0) * q;
      crease(L, cx - vx * r * 0.62, cy - vy * r * 0.62, cx + vx * r * 0.62, cy + vy * r * 0.62, R);
      crease(L, cx + ux * 1.5 - vx * r * 0.42, cy + uy * 1.5 - vy * r * 0.42, cx + ux * 1.5 + vx * r * 0.45, cy + uy * 1.5 + vy * r * 0.45, R);
    }
    if (nl) {
      const ex = x1 - ux * r1 * 0.55, ey = y1 - uy * r1 * 0.55;
      ell(L, ex, ey, r1 * 0.55, r1 * 0.7, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.9 + 0.1, x, y, 0.06));
    }
  }
  const redR = ramp(["#2a0612", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff6a58", "#ffc2ae"], 22);
  // つやつやの赤いハート用の色。e=縁からの距離(0中心〜1縁)
  function redHeart(nx, ny, nz, e, x, y) {
    let v = lt(nx, ny, nz) * 0.86 + 0.08 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.03;
    if (e > 0.9) v -= 0.1;
    if (e > 0.72 && nx * 0.6 + ny * 0.8 > 0.45) v += 0.1;
    const sx = nx + 0.42, sy = ny + 0.5, sp = sx * sx + sy * sy, spec = Math.max(0, 1 - sp / 0.2);
    v += 0.42 * spec * spec;
    if (spec > 0.84) return hex("#fff4ee");
    return pick(redR, v, x, y, 0.06);
  }
  // 細い光の線（設計座標）。c=芯の色 c2=ふち
  function ray(x0, y0, x1, y1, c, c2) {
    post.push(() => {
      const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
      for (let i = 0; i <= n; i++) {
        const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
        put(px + 1, py, c2); put(px, py + 1, c2); put(px, py, c);
      }
    });
  }
  // 目の形（アーモンド形）。fn(dx 左右-1〜1, dv 上0〜下1, lx, ly, x, y, 上端y, 下端y)
  function eyeArea(L, cx, cy, A, B, fn) {
    area(L, cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly, x, y) => {
      const dx = (lx - cx) / A;
      if (dx <= -1 || dx >= 1) return 0;
      const pf = Math.pow(1 - dx * dx, 0.7), top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return 0;
      return fn(dx, (ly - top) / (bot - top), lx, ly, x, y, top, bot);
    });
  }
  function eyeTop(cx, cy, A, B, dx) { return cy - B * Math.pow(1 - dx * dx, 0.7); }
  const lashK = hex("#1c1024"), lashM = hex("#3a2646");
  // まつ毛（上まぶたの縁から外へ向かう細い毛）
  function lashes(L, cx, cy, A, B, ts, spread, len, dir) {
    for (const t of ts) {
      const bx = cx + t * A, by = eyeTop(cx, cy, A, B, t) + 0.8;
      const ang = -Math.PI / 2 + t * spread * (dir || 1);
      const ln = len + 3 * Math.abs(t);
      cap(L, bx, by, bx + Math.cos(ang) * ln, by + Math.sin(ang) * ln, 1.1, 0.3, (nx, ny, nz, tt) => (tt > 0.65 ? lashM : lashK));
    }
  }
  const irisB = ramp(["#06103e", "#12308f", "#2262d8", "#4d9cf2", "#9fdcff", "#e6faff"], 22);
  const scl = ramp(["#aab3cf", "#d5dbec", "#f2f5fb", "#ffffff"], 12);
  const lidR = ramp(["#7c3a31", "#b46a50", "#e49a76", "#f9c29c", "#ffdcbf"], 14);
  // 目一個ぶんの部品を作る。o={ir:虹彩半径, pr:瞳孔半径, iy:虹彩の中心のずれ, ramp:虹彩の色, ts:まつ毛の位置, ln:まつ毛の長さ, flick:目尻のはね, hs:光の大きさ}
  function makeEye(cx, cy, A, B, o) {
    const E = { cx, cy, A, B, eye: mk(), iris: mk(), hl: mk(), colTop: new Int16Array(size), colBot: new Int16Array(size), iy: o.iy || 1 };
    const eye = E.eye, ir = o.ir, pr = o.pr;
    eyeArea(eye, cx, cy, A, B, (dx, dv, lx, ly, x, y, top, bot) => {
      if (ly < top + 1.5 + 1.4 * dx * dx) return lashK;
      let v = 0.86 - 0.22 * Math.max(0, 1 - (ly - top - 1.5) / 4.2) - 0.16 * Math.max(0, Math.abs(dx) - 0.7) / 0.3 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.05;
      if (bot - ly < 1.4) return pick(lidR, 0.7 + (bot - ly) * 0.15, x, y, 0.05);
      if (Math.abs(dx) > 0.8) v -= 0.1;
      return pick(scl, v, x, y, 0.05);
    });
    if (o.flick) cap(eye, cx - A * o.flick + 0.6, cy + 1, cx - A * o.flick - 2.4, cy + 4, 1.2, 0.4, () => lashK);
    if (o.ts) lashes(eye, cx, cy, A, B, o.ts, o.spread || 0.7, o.ln || 4, o.dir);
    fin(eye);
    ell(E.iris, cx, cy + E.iy, ir, ir, (nx, ny, nz, lx, ly, x, y, d) => {
      const r = Math.sqrt(d), ang = Math.atan2(ny, nx);
      if (pr && r < pr / ir) return pick(ramp(["#02030c", "#0b1030", "#1a1e48"], 6), 0.2 + 0.4 * Math.max(0, ny), x, y, 0.05);
      let v = 0.34 + 0.34 * (ny * 0.5 + 0.5) + 0.2 * (1 - r) + (vn(ang * 4.2 + 3, r * 5) - 0.5) * 0.22;
      if (r > 0.86) v -= 0.3 * (r - 0.86) / 0.14;
      if (ny < -0.2) v -= 0.1 * (-ny);
      return pick(o.ramp, v, x, y, 0.07);
    });
    fin(E.iris);
    const hs = o.hs || 1;
    ell(E.hl, cx - 0.4 * ir, cy + E.iy - 0.38 * ir, 0.3 * ir * hs, 0.27 * ir * hs, (nx, ny, nz) => (nx * nx + ny * ny > 0.72 ? hex("#e0eeff") : hex("#ffffff")));
    ell(E.hl, cx + 0.44 * ir, cy + E.iy + 0.4 * ir, 0.14 * ir * hs, 0.13 * ir * hs, () => hex("#ffffff"));
    if (o.glow !== 0) ell(E.hl, cx + 0.1 * ir, cy + E.iy + 0.74 * ir, 0.36 * ir, 0.08 * ir, () => (o.glowC || hex("#cdeeff")));
    fin(E.hl);
    for (let x = 0; x < size; x++) {
      E.colTop[x] = -1; E.colBot[x] = -1;
      for (let y = 0; y < size; y++) if (eye.d[y * size + x]) { if (E.colTop[x] < 0) E.colTop[x] = y; E.colBot[x] = y; }
    }
    return E;
  }
  // まぶたを上から a(0〜1) まで閉じる。tx=目全体の横ずれ(設計座標)は使わず、そのまま重ねる
  function lidDraw(E, a) {
    const eye = E.eye;
    for (let x = eye.bb[0]; x <= eye.bb[2]; x++) {
      if (E.colTop[x] < 0) continue;
      const t0 = E.colTop[x], b0 = E.colBot[x], ly = t0 + Math.round(a * (b0 - t0));
      for (let y = t0; y <= ly; y++) {
        const i = y * size + x;
        if (!eye.d[i] || eye.d[i] === lashK) continue;
        const v = 0.86 - 0.32 * (y - (E.cy - E.B) * Z) / (2 * E.B * Z) + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.05;
        fb[i] = y > ly - 3 ? lashK : pick(lidR, v, x, y, 0.06);
      }
    }
  }
  function eyeBlit(E, ox, oy) {
    blit(E.eye, 0, E.cx, E.cy, 0, 0);
    blit(E.iris, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye);
  }
  function eyeHl(E, ox, oy) { blit(E.hl, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye); }
  // 既に描いた部分の上だけに描く（はみ出し防止）
  function on(L, fn) { return (nx, ny, nz, lx, ly, x, y, d) => (L.d[y * size + x] ? fn(nx, ny, nz, lx, ly, x, y, d) : 0); }
  // 点列に沿った一本の毛房。最も近い線分から、道に沿った位置uと左右位置sを求めて、毛筋の模様をつける
  function hairLock(L, q, seed, R) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy);
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of q) { x0 = Math.min(x0, p[0] - p[2]); x1 = Math.max(x1, p[0] + p[2]); y0 = Math.min(y0, p[1] - p[2]); y1 = Math.max(y1, p[1] + p[2]); }
    area(L, x0 - 1, y0 - 1, x1 + 1, y1 + 1, (lx, ly, x, y) => {
      let best = 1e9, bi = -1, bt = 0, bs = 0;
      for (let i = 0; i < n - 1; i++) {
        const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy;
        const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
        const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, d = Math.sqrt(px * px + py * py) / r;
        if (d < best) { best = d; bi = i; bt = t; bs = ((lx - ax) * -dy + (ly - ay) * dx) / Math.sqrt(l2) / r; }
      }
      if (best >= 1) return 0;
      const r = q[bi][2] + (q[bi + 1][2] - q[bi][2]) * bt, u = cum[bi] + (cum[bi + 1] - cum[bi]) * bt;
      const d0 = vd[bi], d1 = vd[bi + 1], dd = [d0[0] + (d1[0] - d0[0]) * bt, d0[1] + (d1[1] - d0[1]) * bt];
      const s = cl(bs, -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
      const px = -dd[1] * s, py = dd[0] * s;
      let v = lt(px, py, nz) * 0.74 + 0.04;
      const sr = s * r;
      v += (vn(sr * 1.6 + seed, u * 0.22) - 0.5) * 0.36 + (Math.sin(sr * 2.9 + vn(u * 0.3, sr * 0.5 + seed) * 5) * 0.5 + 0.5 - 0.5) * 0.12;
      v += (h2(x, y) - 0.5) * 0.04;
      if (Math.abs(s) > 0.9) v -= 0.1;
      return pick(R, v, x, y, 0.07);
    });
  }
  // なめらかな帯（点列[x,y,r]に沿う管）。線分ごとに範囲だけを調べるので軽い。
  // fn(nx,ny,nz,u:道のり,s:左右-1〜1,r:半径,x,y,lx,ly,t:全体0〜1)
  const rbD = new Float32Array(size * size), rbI = new Int16Array(size * size), rbT = new Float32Array(size * size), rbS = new Float32Array(size * size);
  function ribbon(L, q, fn) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy) || 1e-6;
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let X0 = size, Y0 = size, X1 = -1, Y1 = -1;
    const seg = [];
    for (let i = 0; i < n - 1; i++) {
      const R = Math.max(q[i][2], q[i + 1][2]) + 0.3;
      const xa = Math.max(1, Math.floor((Math.min(q[i][0], q[i + 1][0]) - R) * Z)), xb = Math.min(size - 2, Math.ceil((Math.max(q[i][0], q[i + 1][0]) + R) * Z));
      const ya = Math.max(1, Math.floor((Math.min(q[i][1], q[i + 1][1]) - R) * Z)), yb = Math.min(size - 2, Math.ceil((Math.max(q[i][1], q[i + 1][1]) + R) * Z));
      seg.push([xa, ya, xb, yb]);
      if (xa < X0) X0 = xa; if (xb > X1) X1 = xb; if (ya < Y0) Y0 = ya; if (yb > Y1) Y1 = yb;
    }
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) rbD[y * size + x] = 9;
    for (let i = 0; i < n - 1; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy || 1e-6, sl = Math.sqrt(l2);
      const b = seg[i];
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
          const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
          const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
          const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t;
          const d = Math.sqrt(px * px + py * py) / r, k = y * size + x;
          if (d < rbD[k]) { rbD[k] = d; rbI[k] = i; rbT[k] = t; rbS[k] = ((lx - ax) * -dy + (ly - ay) * dx) / sl / r; }
        }
      }
    }
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const k = y * size + x;
        if (rbD[k] >= 1) continue;
        const i = rbI[k], t = rbT[k], r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, u = cum[i] + (cum[i + 1] - cum[i]) * t;
        const d0 = vd[i], d1 = vd[i + 1], ddx = d0[0] + (d1[0] - d0[0]) * t, ddy = d0[1] + (d1[1] - d0[1]) * t;
        const s = cl(rbS[k], -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
        const c = fn(-ddy * s, ddx * s, nz, u, s, r, x, y, (x + 0.5) / Z, (y + 0.5) / Z, (cum[i] + (cum[i + 1] - cum[i]) * t) / cum[n - 1]);
        if (c) L.d[k] = c;
      }
    }
  }
  // しずく形の層を作る。top=先端のy, by=ふくらみの中心y, br=ふくらみの半径, R=色の帯
  function dropLayer(cx, top, by, br, R, tilt) {
    const L = mk();
    area(L, cx - br - 1, top - 1, cx + br + 1, by + br + 1, (lx, ly, x, y) => {
      let w;
      if (ly < top) return 0;
      if (ly < by) { const t = (ly - top) / (by - top); w = br * Math.pow(t, 1.45); } else { const dd = (ly - by) / br; if (dd >= 1) return 0; w = br * Math.sqrt(1 - dd * dd); }
      const dx = lx - cx - (ly < by ? tilt * (1 - (ly - top) / (by - top)) : 0);
      if (w < 0.25 || Math.abs(dx) >= w) return 0;
      const nx = dx / w, nz = Math.sqrt(1 - nx * nx), ny = ly < by ? -0.35 * (1 - (ly - top) / (by - top)) : Math.min(1, (ly - by) / br) * 0.85;
      // 水らしい色：ふちが濃く、内側は明るく、下側に光が回り込む
      let v = 0.1 + 0.56 * Math.pow(nz, 0.95) + 0.14 * (-nx * 0.5 - ny * 0.6);
      if (ny > 0.15 && nz < 0.92) v += 0.34 * Math.min(1, (ny - 0.15) * 2) * (0.5 + 0.5 * (nx + 0.3));
      v += (fbm(x * 0.09, y * 0.09) - 0.5) * 0.05;
      return pick(R, v, x, y, 0.07);
    });
    return L;
  }
  // 列ごとに縦へずらして重ねる（髪や布の上下の波打ち用）。dyFn(元の列x)→ずらす画素数
  function blitCols(L, dyFn) {
    const bb = L.bb;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const sh = Math.round(dyFn(sx));
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const c = L.d[sy * size + sx], dy = sy + sh;
        if (!c || dy < 0 || dy >= size) continue;
        fb[dy * size + sx] = c;
      }
    }
  }
  // capの上だけに描く版
  function onc(L, fn) { return (nx, ny, nz, t, s, lx, ly, x, y) => (L.d[y * size + x] ? fn(nx, ny, nz, t, s, lx, ly, x, y) : 0); }

  const N = 48;
  const base = mk(), mid = mk(), thb = mk();
  ell(base, 34, 53, 21.5, 11.5, (nx, ny, nz, lx, ly, x, y) => sk(skin, nx, ny, nz, x, y, -0.03));
  // 折りたたんだ3本の指（第二関節を前にして並ぶ）
  for (const c of [[53, 47.5, 3.8], [46, 46, 4.1], [39, 45, 4.4]]) {
    cap(base, c[0], c[1], c[0] + 0.8, 57, c[2], c[2], (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx * 1.1, ny, nz) * 0.84 + 0.06 + (fbm(x * 0.12, y * 0.12) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025;
      if (Math.abs(s) > 0.84) v -= 0.14;
      return pick(skin, v, x, y, 0.07);
    });
    crease(base, c[0] - 2.4, c[1] + 4.6, c[0] + 2.4, c[1] + 4.7, skin);
    crease(base, c[0] - 1.8, c[1] + 6.2, c[0] + 2.0, c[1] + 6.3, skin);
    ell(base, c[0] - 1, c[1] - 0.5, 1.2, 2.2, (nx, ny, nz, lx, ly, x, y) => pick(skin, 0.86 + 0.1 * nz, x, y, 0.04));
  }
  crease(base, 20, 61, 48, 62, skin);
  fin(base);
  // 中指（上向きに描いて、つけ根を軸に回す）
  digit(mid, 34, 48, 33.5, 25.5, 5.3, 4.5, [0.38, 0.7], 1, skin);
  fin(mid);
  // 親指
  digit(thb, 19, 55, 28.5, 28.5, 6.2, 4.7, [0.6], 1, skin);
  ell(thb, 22.5, 47, 5.5, 1.1, (nx, ny, nz, lx, ly, x, y) => pick(skin, 0.8 + 0.1 * nz, x, y, 0.05));
  fin(thb);

  const gold = hex("#ffcf3a"), pale = hex("#fff6bf");
  function render(t) {
    const a = t < 16 ? 0 : t < 19 ? (t - 16) / 3 : t < 28 ? 1 - (t - 19) / 9 : 0;
    const e = a * a * (3 - 2 * a);
    const shake = t < 16 ? 0.35 * Math.sin(t * Math.PI * 2 / 12) : 0;
    blit(base, 0, 34, 58, 0, 0);
    blit(mid, 1.95 * e, 34, 48, 0, 0);
    blit(thb, 0, 19, 55, shake, 0);
    if (t >= 18 && t <= 31) {
      const d = (t - 18) * 0.55;
      if (t <= 23) spark(33, 25, 4 - (t - 18) * 0.4, gold, pale);
      for (const p of [[-1.2, -1.5], [0.1, -1.9], [1.5, -1.5]]) {
        const r = d < 4 ? 2 : d < 6.5 ? 1.5 : 1;
        spark(33 + p[0] * d * 1.5, 25 + p[1] * d * 1.5, r, d < 6.5 ? gold : hex("#d8a021"), d < 4 ? pale : gold);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return fingersnap_hi;
},
function(){
const fistbump_hi = (() => {
  // グータッチの拳　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 点列に沿って太さが変わる管（指・毛束・縄など）
  function tube(L, pts, rs, fn) {
    for (let i = 0; i < pts.length - 1; i++) cap(L, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rs[i], rs[i + 1], fn);
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // ハート形。fn(nx,ny,nz,e,x,y,lx,ly): e=中心0〜縁1
  function heartF(lx, ly, cx, cy, s) {
    const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1, a = x * x + y * y - 1;
    return a * a * a - x * x * y * y * y;
  }
  function heart(L, cx, cy, s, fn) {
    area(L, cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly, x, y) => {
      if (heartF(lx, ly, cx, cy, s) > 0) return 0;
      let lo = 0.05, hi = 1.0;
      for (let i = 0; i < 7; i++) {
        const m = (lo + hi) / 2;
        if (heartF(lx, ly, cx, cy, s * m) < 0) hi = m; else lo = m;
      }
      const m = 1 - Math.min(1, hi * 1.0), q = cl(1 - m * 1.0, 0, 1);
      const dx = lx - cx, dy = ly - (cy + s * 0.12), dl = Math.hypot(dx, dy) || 1;
      const e = cl(hi, 0, 1), nzz = Math.sqrt(Math.max(0, 1 - e * e));
      return fn((dx / dl) * e, (dy / dl) * e, nzz, e, x, y, lx, ly);
    });
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!L.d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・拡大縮小(sx,sy)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転と拡縮の支点(設計座標)。maskを渡すとその層の形の内側だけ描く
  function blit(L, a, cx, cy, tx, ty, sx, sy, mask) {
    if (sx === undefined) sx = 1;
    if (sy === undefined) sy = sx;
    cx *= Z; cy *= Z; tx = Math.round(tx * Z); ty = Math.round(ty * Z);
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    if (bb[2] < 0) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sx, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (mask && !mask.d[y * size + x]) continue;
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sxp = Math.floor(cx + (dx * ca + dy * sa) / sx), syp = Math.floor(cy + (-dx * sa + dy * ca) / sy);
        if (sxp < bb[0] || sxp > bb[2] || syp < bb[1] || syp > bb[3]) continue;
        const c = L.d[syp * size + sxp];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（髪や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty) {
    const bb = L.bb;
    ty = Math.round(ty * Z);
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = Math.round(dxFn(sy));
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const c = L.d[sy * size + sx], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = c;
      }
    }
  }
  // きらめき（設計座標）。r=腕の長さ
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), Math.max(1, Math.round(r * Z)), c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function dot(x, y, r, c) {
    const px = Math.round(x * Z), py = Math.round(y * Z), q = Math.round(r * Z);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (i * i + j * j <= q * q + 0.5) put(px + i, py + j, c);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) { if (typeof s === "function") s(); else drawSpark(s); }
    ctx.putImageData(frameData, 0, 0);
  }
  // 肌
  const skin = ramp(["#4e2220", "#85402f", "#bf6f4e", "#e69c74", "#f9c29a", "#ffddbf", "#fff1e0"], 20);
  const skinD = ramp(["#2a120f", "#4f2616", "#7d4126", "#a8643c", "#c98a58", "#e2ab7c", "#f2c79e"], 20);
  function sk(R, nx, ny, nz, x, y, bias) {
    return pick(R, lt(nx, ny, nz) * 0.84 + 0.05 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025 + (bias || 0), x, y, 0.07);
  }
  const nailR = ramp(["#b06a5a", "#d9937f", "#f0b8a4", "#ffd6c6", "#ffeadf"], 8);
  // 指などの管。点列pts、半径rs、色の帯R
  function limb(L, pts, rs, R, bias) {
    tube(L, pts, rs, (nx, ny, nz, t, s, lx, ly, x, y) => sk(R, nx, ny, nz, x, y, bias));
  }
  // 関節のしわ（短い暗線）
  function crease(L, x0, y0, x1, y1, R) {
    cap(L, x0, y0, x1, y1, 0.45, 0.45, () => R[4]);
  }
  function nail(L, cx, cy, rx, ry) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.95 + 0.1, x, y, 0.06));
  }
  function glossy(L, cx, cy, rx, ry, R, k) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => {
      const c = L.d[y * size + x];
      return c ? mix(c, R, k * (nz * nz)) : 0;
    });
  }
  // 指一本：根元(x0,y0)→先端(x1,y1)。joints=しわの位置(0〜1)、nl=爪の大きさ(0で無し)
  function digit(L, x0, y0, x1, y1, r0, r1, joints, nl, R) {
    R = R || skin;
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, vx = -uy, vy = ux;
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.84 + 0.06 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025;
      if (Math.abs(s) > 0.84) v -= 0.12;
      return pick(R, v, x, y, 0.07);
    });
    for (const q of joints) {
      const cx = x0 + dx * q, cy = y0 + dy * q, r = r0 + (r1 - r0) * q;
      crease(L, cx - vx * r * 0.62, cy - vy * r * 0.62, cx + vx * r * 0.62, cy + vy * r * 0.62, R);
      crease(L, cx + ux * 1.5 - vx * r * 0.42, cy + uy * 1.5 - vy * r * 0.42, cx + ux * 1.5 + vx * r * 0.45, cy + uy * 1.5 + vy * r * 0.45, R);
    }
    if (nl) {
      const ex = x1 - ux * r1 * 0.55, ey = y1 - uy * r1 * 0.55;
      ell(L, ex, ey, r1 * 0.55, r1 * 0.7, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.9 + 0.1, x, y, 0.06));
    }
  }
  const redR = ramp(["#2a0612", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff6a58", "#ffc2ae"], 22);
  // つやつやの赤いハート用の色。e=縁からの距離(0中心〜1縁)
  function redHeart(nx, ny, nz, e, x, y) {
    let v = lt(nx, ny, nz) * 0.86 + 0.08 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.03;
    if (e > 0.9) v -= 0.1;
    if (e > 0.72 && nx * 0.6 + ny * 0.8 > 0.45) v += 0.1;
    const sx = nx + 0.42, sy = ny + 0.5, sp = sx * sx + sy * sy, spec = Math.max(0, 1 - sp / 0.2);
    v += 0.42 * spec * spec;
    if (spec > 0.84) return hex("#fff4ee");
    return pick(redR, v, x, y, 0.06);
  }
  // 細い光の線（設計座標）。c=芯の色 c2=ふち
  function ray(x0, y0, x1, y1, c, c2) {
    post.push(() => {
      const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
      for (let i = 0; i <= n; i++) {
        const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
        put(px + 1, py, c2); put(px, py + 1, c2); put(px, py, c);
      }
    });
  }
  // 目の形（アーモンド形）。fn(dx 左右-1〜1, dv 上0〜下1, lx, ly, x, y, 上端y, 下端y)
  function eyeArea(L, cx, cy, A, B, fn) {
    area(L, cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly, x, y) => {
      const dx = (lx - cx) / A;
      if (dx <= -1 || dx >= 1) return 0;
      const pf = Math.pow(1 - dx * dx, 0.7), top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return 0;
      return fn(dx, (ly - top) / (bot - top), lx, ly, x, y, top, bot);
    });
  }
  function eyeTop(cx, cy, A, B, dx) { return cy - B * Math.pow(1 - dx * dx, 0.7); }
  const lashK = hex("#1c1024"), lashM = hex("#3a2646");
  // まつ毛（上まぶたの縁から外へ向かう細い毛）
  function lashes(L, cx, cy, A, B, ts, spread, len, dir) {
    for (const t of ts) {
      const bx = cx + t * A, by = eyeTop(cx, cy, A, B, t) + 0.8;
      const ang = -Math.PI / 2 + t * spread * (dir || 1);
      const ln = len + 3 * Math.abs(t);
      cap(L, bx, by, bx + Math.cos(ang) * ln, by + Math.sin(ang) * ln, 1.1, 0.3, (nx, ny, nz, tt) => (tt > 0.65 ? lashM : lashK));
    }
  }
  const irisB = ramp(["#06103e", "#12308f", "#2262d8", "#4d9cf2", "#9fdcff", "#e6faff"], 22);
  const scl = ramp(["#aab3cf", "#d5dbec", "#f2f5fb", "#ffffff"], 12);
  const lidR = ramp(["#7c3a31", "#b46a50", "#e49a76", "#f9c29c", "#ffdcbf"], 14);
  // 目一個ぶんの部品を作る。o={ir:虹彩半径, pr:瞳孔半径, iy:虹彩の中心のずれ, ramp:虹彩の色, ts:まつ毛の位置, ln:まつ毛の長さ, flick:目尻のはね, hs:光の大きさ}
  function makeEye(cx, cy, A, B, o) {
    const E = { cx, cy, A, B, eye: mk(), iris: mk(), hl: mk(), colTop: new Int16Array(size), colBot: new Int16Array(size), iy: o.iy || 1 };
    const eye = E.eye, ir = o.ir, pr = o.pr;
    eyeArea(eye, cx, cy, A, B, (dx, dv, lx, ly, x, y, top, bot) => {
      if (ly < top + 1.5 + 1.4 * dx * dx) return lashK;
      let v = 0.86 - 0.22 * Math.max(0, 1 - (ly - top - 1.5) / 4.2) - 0.16 * Math.max(0, Math.abs(dx) - 0.7) / 0.3 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.05;
      if (bot - ly < 1.4) return pick(lidR, 0.7 + (bot - ly) * 0.15, x, y, 0.05);
      if (Math.abs(dx) > 0.8) v -= 0.1;
      return pick(scl, v, x, y, 0.05);
    });
    if (o.flick) cap(eye, cx - A * o.flick + 0.6, cy + 1, cx - A * o.flick - 2.4, cy + 4, 1.2, 0.4, () => lashK);
    if (o.ts) lashes(eye, cx, cy, A, B, o.ts, o.spread || 0.7, o.ln || 4, o.dir);
    fin(eye);
    ell(E.iris, cx, cy + E.iy, ir, ir, (nx, ny, nz, lx, ly, x, y, d) => {
      const r = Math.sqrt(d), ang = Math.atan2(ny, nx);
      if (pr && r < pr / ir) return pick(ramp(["#02030c", "#0b1030", "#1a1e48"], 6), 0.2 + 0.4 * Math.max(0, ny), x, y, 0.05);
      let v = 0.34 + 0.34 * (ny * 0.5 + 0.5) + 0.2 * (1 - r) + (vn(ang * 4.2 + 3, r * 5) - 0.5) * 0.22;
      if (r > 0.86) v -= 0.3 * (r - 0.86) / 0.14;
      if (ny < -0.2) v -= 0.1 * (-ny);
      return pick(o.ramp, v, x, y, 0.07);
    });
    fin(E.iris);
    const hs = o.hs || 1;
    ell(E.hl, cx - 0.4 * ir, cy + E.iy - 0.38 * ir, 0.3 * ir * hs, 0.27 * ir * hs, (nx, ny, nz) => (nx * nx + ny * ny > 0.72 ? hex("#e0eeff") : hex("#ffffff")));
    ell(E.hl, cx + 0.44 * ir, cy + E.iy + 0.4 * ir, 0.14 * ir * hs, 0.13 * ir * hs, () => hex("#ffffff"));
    if (o.glow !== 0) ell(E.hl, cx + 0.1 * ir, cy + E.iy + 0.74 * ir, 0.36 * ir, 0.08 * ir, () => (o.glowC || hex("#cdeeff")));
    fin(E.hl);
    for (let x = 0; x < size; x++) {
      E.colTop[x] = -1; E.colBot[x] = -1;
      for (let y = 0; y < size; y++) if (eye.d[y * size + x]) { if (E.colTop[x] < 0) E.colTop[x] = y; E.colBot[x] = y; }
    }
    return E;
  }
  // まぶたを上から a(0〜1) まで閉じる。tx=目全体の横ずれ(設計座標)は使わず、そのまま重ねる
  function lidDraw(E, a) {
    const eye = E.eye;
    for (let x = eye.bb[0]; x <= eye.bb[2]; x++) {
      if (E.colTop[x] < 0) continue;
      const t0 = E.colTop[x], b0 = E.colBot[x], ly = t0 + Math.round(a * (b0 - t0));
      for (let y = t0; y <= ly; y++) {
        const i = y * size + x;
        if (!eye.d[i] || eye.d[i] === lashK) continue;
        const v = 0.86 - 0.32 * (y - (E.cy - E.B) * Z) / (2 * E.B * Z) + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.05;
        fb[i] = y > ly - 3 ? lashK : pick(lidR, v, x, y, 0.06);
      }
    }
  }
  function eyeBlit(E, ox, oy) {
    blit(E.eye, 0, E.cx, E.cy, 0, 0);
    blit(E.iris, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye);
  }
  function eyeHl(E, ox, oy) { blit(E.hl, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye); }
  // 既に描いた部分の上だけに描く（はみ出し防止）
  function on(L, fn) { return (nx, ny, nz, lx, ly, x, y, d) => (L.d[y * size + x] ? fn(nx, ny, nz, lx, ly, x, y, d) : 0); }
  // 点列に沿った一本の毛房。最も近い線分から、道に沿った位置uと左右位置sを求めて、毛筋の模様をつける
  function hairLock(L, q, seed, R) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy);
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of q) { x0 = Math.min(x0, p[0] - p[2]); x1 = Math.max(x1, p[0] + p[2]); y0 = Math.min(y0, p[1] - p[2]); y1 = Math.max(y1, p[1] + p[2]); }
    area(L, x0 - 1, y0 - 1, x1 + 1, y1 + 1, (lx, ly, x, y) => {
      let best = 1e9, bi = -1, bt = 0, bs = 0;
      for (let i = 0; i < n - 1; i++) {
        const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy;
        const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
        const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, d = Math.sqrt(px * px + py * py) / r;
        if (d < best) { best = d; bi = i; bt = t; bs = ((lx - ax) * -dy + (ly - ay) * dx) / Math.sqrt(l2) / r; }
      }
      if (best >= 1) return 0;
      const r = q[bi][2] + (q[bi + 1][2] - q[bi][2]) * bt, u = cum[bi] + (cum[bi + 1] - cum[bi]) * bt;
      const d0 = vd[bi], d1 = vd[bi + 1], dd = [d0[0] + (d1[0] - d0[0]) * bt, d0[1] + (d1[1] - d0[1]) * bt];
      const s = cl(bs, -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
      const px = -dd[1] * s, py = dd[0] * s;
      let v = lt(px, py, nz) * 0.74 + 0.04;
      const sr = s * r;
      v += (vn(sr * 1.6 + seed, u * 0.22) - 0.5) * 0.36 + (Math.sin(sr * 2.9 + vn(u * 0.3, sr * 0.5 + seed) * 5) * 0.5 + 0.5 - 0.5) * 0.12;
      v += (h2(x, y) - 0.5) * 0.04;
      if (Math.abs(s) > 0.9) v -= 0.1;
      return pick(R, v, x, y, 0.07);
    });
  }
  // なめらかな帯（点列[x,y,r]に沿う管）。線分ごとに範囲だけを調べるので軽い。
  // fn(nx,ny,nz,u:道のり,s:左右-1〜1,r:半径,x,y,lx,ly,t:全体0〜1)
  const rbD = new Float32Array(size * size), rbI = new Int16Array(size * size), rbT = new Float32Array(size * size), rbS = new Float32Array(size * size);
  function ribbon(L, q, fn) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy) || 1e-6;
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let X0 = size, Y0 = size, X1 = -1, Y1 = -1;
    const seg = [];
    for (let i = 0; i < n - 1; i++) {
      const R = Math.max(q[i][2], q[i + 1][2]) + 0.3;
      const xa = Math.max(1, Math.floor((Math.min(q[i][0], q[i + 1][0]) - R) * Z)), xb = Math.min(size - 2, Math.ceil((Math.max(q[i][0], q[i + 1][0]) + R) * Z));
      const ya = Math.max(1, Math.floor((Math.min(q[i][1], q[i + 1][1]) - R) * Z)), yb = Math.min(size - 2, Math.ceil((Math.max(q[i][1], q[i + 1][1]) + R) * Z));
      seg.push([xa, ya, xb, yb]);
      if (xa < X0) X0 = xa; if (xb > X1) X1 = xb; if (ya < Y0) Y0 = ya; if (yb > Y1) Y1 = yb;
    }
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) rbD[y * size + x] = 9;
    for (let i = 0; i < n - 1; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy || 1e-6, sl = Math.sqrt(l2);
      const b = seg[i];
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
          const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
          const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
          const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t;
          const d = Math.sqrt(px * px + py * py) / r, k = y * size + x;
          if (d < rbD[k]) { rbD[k] = d; rbI[k] = i; rbT[k] = t; rbS[k] = ((lx - ax) * -dy + (ly - ay) * dx) / sl / r; }
        }
      }
    }
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const k = y * size + x;
        if (rbD[k] >= 1) continue;
        const i = rbI[k], t = rbT[k], r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, u = cum[i] + (cum[i + 1] - cum[i]) * t;
        const d0 = vd[i], d1 = vd[i + 1], ddx = d0[0] + (d1[0] - d0[0]) * t, ddy = d0[1] + (d1[1] - d0[1]) * t;
        const s = cl(rbS[k], -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
        const c = fn(-ddy * s, ddx * s, nz, u, s, r, x, y, (x + 0.5) / Z, (y + 0.5) / Z, (cum[i] + (cum[i + 1] - cum[i]) * t) / cum[n - 1]);
        if (c) L.d[k] = c;
      }
    }
  }
  // しずく形の層を作る。top=先端のy, by=ふくらみの中心y, br=ふくらみの半径, R=色の帯
  function dropLayer(cx, top, by, br, R, tilt) {
    const L = mk();
    area(L, cx - br - 1, top - 1, cx + br + 1, by + br + 1, (lx, ly, x, y) => {
      let w;
      if (ly < top) return 0;
      if (ly < by) { const t = (ly - top) / (by - top); w = br * Math.pow(t, 1.45); } else { const dd = (ly - by) / br; if (dd >= 1) return 0; w = br * Math.sqrt(1 - dd * dd); }
      const dx = lx - cx - (ly < by ? tilt * (1 - (ly - top) / (by - top)) : 0);
      if (w < 0.25 || Math.abs(dx) >= w) return 0;
      const nx = dx / w, nz = Math.sqrt(1 - nx * nx), ny = ly < by ? -0.35 * (1 - (ly - top) / (by - top)) : Math.min(1, (ly - by) / br) * 0.85;
      // 水らしい色：ふちが濃く、内側は明るく、下側に光が回り込む
      let v = 0.1 + 0.56 * Math.pow(nz, 0.95) + 0.14 * (-nx * 0.5 - ny * 0.6);
      if (ny > 0.15 && nz < 0.92) v += 0.34 * Math.min(1, (ny - 0.15) * 2) * (0.5 + 0.5 * (nx + 0.3));
      v += (fbm(x * 0.09, y * 0.09) - 0.5) * 0.05;
      return pick(R, v, x, y, 0.07);
    });
    return L;
  }
  // 列ごとに縦へずらして重ねる（髪や布の上下の波打ち用）。dyFn(元の列x)→ずらす画素数
  function blitCols(L, dyFn) {
    const bb = L.bb;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const sh = Math.round(dyFn(sx));
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const c = L.d[sy * size + sx], dy = sy + sh;
        if (!c || dy < 0 || dy >= size) continue;
        fb[dy * size + sx] = c;
      }
    }
  }
  // capの上だけに描く版
  function onc(L, fn) { return (nx, ny, nz, t, s, lx, ly, x, y) => (L.d[y * size + x] ? fn(nx, ny, nz, t, s, lx, ly, x, y) : 0); }

  const N = 48;
  const FL = mk(), FR = mk();
  const fist = (L, cx, dir, R) => {
    ell(L, cx - dir * 1.5, 42, 10.8, 16.8, (nx, ny, nz, lx, ly, x, y) => sk(R, nx, ny, nz, x, y, -0.03));
    for (let i = 0; i < 4; i++) {
      const y = 32.5 + 6.3 * i;
      digit(L, cx - dir * 4, y, cx + dir * 8.4, y, 3.7, 3.6, [], 0, R);
      crease(L, cx + dir * 2.4, y - 1.3, cx + dir * 2.5, y + 1.6, R);
      ell(L, cx + dir * 8.2, y - 1.4, 1.5, 1.2, (nx, ny, nz, lx, ly, x, y2) => pick(R, 0.9 + 0.08 * nz, x, y2, 0.04));
    }
    // 親指（いちばん上をおおう）
    digit(L, cx - dir * 9, 26.5, cx + dir * 6.5, 24.5, 4.6, 3.9, [0.45], 1, R);
  };
  fist(FL, 19.5, 1, skin); fin(FL);
  fist(FR, 48.5, -1, skinD); fin(FR);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const o = 2.6 * Math.pow(0.5 - 0.5 * Math.cos(ph), 0.8);
    blit(FL, 0, 34, 40, o, 0);
    blit(FR, 0, 34, 40, -o, 0);
    if (t >= 21 && t <= 28) {
      const L = [3, 4.5, 6, 7, 7, 5.5, 4, 3][t - 21];
      const dirs = [[0, -1], [0, 1], [0.7, -0.7], [-0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]];
      for (const d of dirs) {
        const r0 = 9 + (t - 21) * 0.6;
        ray(34 + d[0] * r0, 36 + d[1] * r0 * 1.0, 34 + d[0] * (r0 + L), 36 + d[1] * (r0 + L), hex("#ffffff"), hex("#cfe0ff"));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return fistbump_hi;
},
function(){
const handheart_hi = (() => {
  // 両手のハート　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 点列に沿って太さが変わる管（指・毛束・縄など）
  function tube(L, pts, rs, fn) {
    for (let i = 0; i < pts.length - 1; i++) cap(L, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rs[i], rs[i + 1], fn);
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // ハート形。fn(nx,ny,nz,e,x,y,lx,ly): e=中心0〜縁1
  function heartF(lx, ly, cx, cy, s) {
    const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1, a = x * x + y * y - 1;
    return a * a * a - x * x * y * y * y;
  }
  function heart(L, cx, cy, s, fn) {
    area(L, cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly, x, y) => {
      if (heartF(lx, ly, cx, cy, s) > 0) return 0;
      let lo = 0.05, hi = 1.0;
      for (let i = 0; i < 7; i++) {
        const m = (lo + hi) / 2;
        if (heartF(lx, ly, cx, cy, s * m) < 0) hi = m; else lo = m;
      }
      const m = 1 - Math.min(1, hi * 1.0), q = cl(1 - m * 1.0, 0, 1);
      const dx = lx - cx, dy = ly - (cy + s * 0.12), dl = Math.hypot(dx, dy) || 1;
      const e = cl(hi, 0, 1), nzz = Math.sqrt(Math.max(0, 1 - e * e));
      return fn((dx / dl) * e, (dy / dl) * e, nzz, e, x, y, lx, ly);
    });
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!L.d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・拡大縮小(sx,sy)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転と拡縮の支点(設計座標)。maskを渡すとその層の形の内側だけ描く
  function blit(L, a, cx, cy, tx, ty, sx, sy, mask) {
    if (sx === undefined) sx = 1;
    if (sy === undefined) sy = sx;
    cx *= Z; cy *= Z; tx = Math.round(tx * Z); ty = Math.round(ty * Z);
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    if (bb[2] < 0) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sx, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (mask && !mask.d[y * size + x]) continue;
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sxp = Math.floor(cx + (dx * ca + dy * sa) / sx), syp = Math.floor(cy + (-dx * sa + dy * ca) / sy);
        if (sxp < bb[0] || sxp > bb[2] || syp < bb[1] || syp > bb[3]) continue;
        const c = L.d[syp * size + sxp];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（髪や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty) {
    const bb = L.bb;
    ty = Math.round(ty * Z);
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = Math.round(dxFn(sy));
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const c = L.d[sy * size + sx], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = c;
      }
    }
  }
  // きらめき（設計座標）。r=腕の長さ
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), Math.max(1, Math.round(r * Z)), c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function dot(x, y, r, c) {
    const px = Math.round(x * Z), py = Math.round(y * Z), q = Math.round(r * Z);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (i * i + j * j <= q * q + 0.5) put(px + i, py + j, c);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) { if (typeof s === "function") s(); else drawSpark(s); }
    ctx.putImageData(frameData, 0, 0);
  }
  // 肌
  const skin = ramp(["#4e2220", "#85402f", "#bf6f4e", "#e69c74", "#f9c29a", "#ffddbf", "#fff1e0"], 20);
  const skinD = ramp(["#2a120f", "#4f2616", "#7d4126", "#a8643c", "#c98a58", "#e2ab7c", "#f2c79e"], 20);
  function sk(R, nx, ny, nz, x, y, bias) {
    return pick(R, lt(nx, ny, nz) * 0.84 + 0.05 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025 + (bias || 0), x, y, 0.07);
  }
  const nailR = ramp(["#b06a5a", "#d9937f", "#f0b8a4", "#ffd6c6", "#ffeadf"], 8);
  // 指などの管。点列pts、半径rs、色の帯R
  function limb(L, pts, rs, R, bias) {
    tube(L, pts, rs, (nx, ny, nz, t, s, lx, ly, x, y) => sk(R, nx, ny, nz, x, y, bias));
  }
  // 関節のしわ（短い暗線）
  function crease(L, x0, y0, x1, y1, R) {
    cap(L, x0, y0, x1, y1, 0.45, 0.45, () => R[4]);
  }
  function nail(L, cx, cy, rx, ry) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.95 + 0.1, x, y, 0.06));
  }
  function glossy(L, cx, cy, rx, ry, R, k) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => {
      const c = L.d[y * size + x];
      return c ? mix(c, R, k * (nz * nz)) : 0;
    });
  }
  // 指一本：根元(x0,y0)→先端(x1,y1)。joints=しわの位置(0〜1)、nl=爪の大きさ(0で無し)
  function digit(L, x0, y0, x1, y1, r0, r1, joints, nl, R) {
    R = R || skin;
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, vx = -uy, vy = ux;
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.84 + 0.06 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025;
      if (Math.abs(s) > 0.84) v -= 0.12;
      return pick(R, v, x, y, 0.07);
    });
    for (const q of joints) {
      const cx = x0 + dx * q, cy = y0 + dy * q, r = r0 + (r1 - r0) * q;
      crease(L, cx - vx * r * 0.62, cy - vy * r * 0.62, cx + vx * r * 0.62, cy + vy * r * 0.62, R);
      crease(L, cx + ux * 1.5 - vx * r * 0.42, cy + uy * 1.5 - vy * r * 0.42, cx + ux * 1.5 + vx * r * 0.45, cy + uy * 1.5 + vy * r * 0.45, R);
    }
    if (nl) {
      const ex = x1 - ux * r1 * 0.55, ey = y1 - uy * r1 * 0.55;
      ell(L, ex, ey, r1 * 0.55, r1 * 0.7, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.9 + 0.1, x, y, 0.06));
    }
  }
  const redR = ramp(["#2a0612", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff6a58", "#ffc2ae"], 22);
  // つやつやの赤いハート用の色。e=縁からの距離(0中心〜1縁)
  function redHeart(nx, ny, nz, e, x, y) {
    let v = lt(nx, ny, nz) * 0.86 + 0.08 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.03;
    if (e > 0.9) v -= 0.1;
    if (e > 0.72 && nx * 0.6 + ny * 0.8 > 0.45) v += 0.1;
    const sx = nx + 0.42, sy = ny + 0.5, sp = sx * sx + sy * sy, spec = Math.max(0, 1 - sp / 0.2);
    v += 0.42 * spec * spec;
    if (spec > 0.84) return hex("#fff4ee");
    return pick(redR, v, x, y, 0.06);
  }
  // 細い光の線（設計座標）。c=芯の色 c2=ふち
  function ray(x0, y0, x1, y1, c, c2) {
    post.push(() => {
      const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
      for (let i = 0; i <= n; i++) {
        const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
        put(px + 1, py, c2); put(px, py + 1, c2); put(px, py, c);
      }
    });
  }
  // 目の形（アーモンド形）。fn(dx 左右-1〜1, dv 上0〜下1, lx, ly, x, y, 上端y, 下端y)
  function eyeArea(L, cx, cy, A, B, fn) {
    area(L, cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly, x, y) => {
      const dx = (lx - cx) / A;
      if (dx <= -1 || dx >= 1) return 0;
      const pf = Math.pow(1 - dx * dx, 0.7), top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return 0;
      return fn(dx, (ly - top) / (bot - top), lx, ly, x, y, top, bot);
    });
  }
  function eyeTop(cx, cy, A, B, dx) { return cy - B * Math.pow(1 - dx * dx, 0.7); }
  const lashK = hex("#1c1024"), lashM = hex("#3a2646");
  // まつ毛（上まぶたの縁から外へ向かう細い毛）
  function lashes(L, cx, cy, A, B, ts, spread, len, dir) {
    for (const t of ts) {
      const bx = cx + t * A, by = eyeTop(cx, cy, A, B, t) + 0.8;
      const ang = -Math.PI / 2 + t * spread * (dir || 1);
      const ln = len + 3 * Math.abs(t);
      cap(L, bx, by, bx + Math.cos(ang) * ln, by + Math.sin(ang) * ln, 1.1, 0.3, (nx, ny, nz, tt) => (tt > 0.65 ? lashM : lashK));
    }
  }
  const irisB = ramp(["#06103e", "#12308f", "#2262d8", "#4d9cf2", "#9fdcff", "#e6faff"], 22);
  const scl = ramp(["#aab3cf", "#d5dbec", "#f2f5fb", "#ffffff"], 12);
  const lidR = ramp(["#7c3a31", "#b46a50", "#e49a76", "#f9c29c", "#ffdcbf"], 14);
  // 目一個ぶんの部品を作る。o={ir:虹彩半径, pr:瞳孔半径, iy:虹彩の中心のずれ, ramp:虹彩の色, ts:まつ毛の位置, ln:まつ毛の長さ, flick:目尻のはね, hs:光の大きさ}
  function makeEye(cx, cy, A, B, o) {
    const E = { cx, cy, A, B, eye: mk(), iris: mk(), hl: mk(), colTop: new Int16Array(size), colBot: new Int16Array(size), iy: o.iy || 1 };
    const eye = E.eye, ir = o.ir, pr = o.pr;
    eyeArea(eye, cx, cy, A, B, (dx, dv, lx, ly, x, y, top, bot) => {
      if (ly < top + 1.5 + 1.4 * dx * dx) return lashK;
      let v = 0.86 - 0.22 * Math.max(0, 1 - (ly - top - 1.5) / 4.2) - 0.16 * Math.max(0, Math.abs(dx) - 0.7) / 0.3 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.05;
      if (bot - ly < 1.4) return pick(lidR, 0.7 + (bot - ly) * 0.15, x, y, 0.05);
      if (Math.abs(dx) > 0.8) v -= 0.1;
      return pick(scl, v, x, y, 0.05);
    });
    if (o.flick) cap(eye, cx - A * o.flick + 0.6, cy + 1, cx - A * o.flick - 2.4, cy + 4, 1.2, 0.4, () => lashK);
    if (o.ts) lashes(eye, cx, cy, A, B, o.ts, o.spread || 0.7, o.ln || 4, o.dir);
    fin(eye);
    ell(E.iris, cx, cy + E.iy, ir, ir, (nx, ny, nz, lx, ly, x, y, d) => {
      const r = Math.sqrt(d), ang = Math.atan2(ny, nx);
      if (pr && r < pr / ir) return pick(ramp(["#02030c", "#0b1030", "#1a1e48"], 6), 0.2 + 0.4 * Math.max(0, ny), x, y, 0.05);
      let v = 0.34 + 0.34 * (ny * 0.5 + 0.5) + 0.2 * (1 - r) + (vn(ang * 4.2 + 3, r * 5) - 0.5) * 0.22;
      if (r > 0.86) v -= 0.3 * (r - 0.86) / 0.14;
      if (ny < -0.2) v -= 0.1 * (-ny);
      return pick(o.ramp, v, x, y, 0.07);
    });
    fin(E.iris);
    const hs = o.hs || 1;
    ell(E.hl, cx - 0.4 * ir, cy + E.iy - 0.38 * ir, 0.3 * ir * hs, 0.27 * ir * hs, (nx, ny, nz) => (nx * nx + ny * ny > 0.72 ? hex("#e0eeff") : hex("#ffffff")));
    ell(E.hl, cx + 0.44 * ir, cy + E.iy + 0.4 * ir, 0.14 * ir * hs, 0.13 * ir * hs, () => hex("#ffffff"));
    if (o.glow !== 0) ell(E.hl, cx + 0.1 * ir, cy + E.iy + 0.74 * ir, 0.36 * ir, 0.08 * ir, () => (o.glowC || hex("#cdeeff")));
    fin(E.hl);
    for (let x = 0; x < size; x++) {
      E.colTop[x] = -1; E.colBot[x] = -1;
      for (let y = 0; y < size; y++) if (eye.d[y * size + x]) { if (E.colTop[x] < 0) E.colTop[x] = y; E.colBot[x] = y; }
    }
    return E;
  }
  // まぶたを上から a(0〜1) まで閉じる。tx=目全体の横ずれ(設計座標)は使わず、そのまま重ねる
  function lidDraw(E, a) {
    const eye = E.eye;
    for (let x = eye.bb[0]; x <= eye.bb[2]; x++) {
      if (E.colTop[x] < 0) continue;
      const t0 = E.colTop[x], b0 = E.colBot[x], ly = t0 + Math.round(a * (b0 - t0));
      for (let y = t0; y <= ly; y++) {
        const i = y * size + x;
        if (!eye.d[i] || eye.d[i] === lashK) continue;
        const v = 0.86 - 0.32 * (y - (E.cy - E.B) * Z) / (2 * E.B * Z) + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.05;
        fb[i] = y > ly - 3 ? lashK : pick(lidR, v, x, y, 0.06);
      }
    }
  }
  function eyeBlit(E, ox, oy) {
    blit(E.eye, 0, E.cx, E.cy, 0, 0);
    blit(E.iris, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye);
  }
  function eyeHl(E, ox, oy) { blit(E.hl, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye); }
  // 既に描いた部分の上だけに描く（はみ出し防止）
  function on(L, fn) { return (nx, ny, nz, lx, ly, x, y, d) => (L.d[y * size + x] ? fn(nx, ny, nz, lx, ly, x, y, d) : 0); }
  // 点列に沿った一本の毛房。最も近い線分から、道に沿った位置uと左右位置sを求めて、毛筋の模様をつける
  function hairLock(L, q, seed, R) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy);
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of q) { x0 = Math.min(x0, p[0] - p[2]); x1 = Math.max(x1, p[0] + p[2]); y0 = Math.min(y0, p[1] - p[2]); y1 = Math.max(y1, p[1] + p[2]); }
    area(L, x0 - 1, y0 - 1, x1 + 1, y1 + 1, (lx, ly, x, y) => {
      let best = 1e9, bi = -1, bt = 0, bs = 0;
      for (let i = 0; i < n - 1; i++) {
        const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy;
        const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
        const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, d = Math.sqrt(px * px + py * py) / r;
        if (d < best) { best = d; bi = i; bt = t; bs = ((lx - ax) * -dy + (ly - ay) * dx) / Math.sqrt(l2) / r; }
      }
      if (best >= 1) return 0;
      const r = q[bi][2] + (q[bi + 1][2] - q[bi][2]) * bt, u = cum[bi] + (cum[bi + 1] - cum[bi]) * bt;
      const d0 = vd[bi], d1 = vd[bi + 1], dd = [d0[0] + (d1[0] - d0[0]) * bt, d0[1] + (d1[1] - d0[1]) * bt];
      const s = cl(bs, -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
      const px = -dd[1] * s, py = dd[0] * s;
      let v = lt(px, py, nz) * 0.74 + 0.04;
      const sr = s * r;
      v += (vn(sr * 1.6 + seed, u * 0.22) - 0.5) * 0.36 + (Math.sin(sr * 2.9 + vn(u * 0.3, sr * 0.5 + seed) * 5) * 0.5 + 0.5 - 0.5) * 0.12;
      v += (h2(x, y) - 0.5) * 0.04;
      if (Math.abs(s) > 0.9) v -= 0.1;
      return pick(R, v, x, y, 0.07);
    });
  }
  // なめらかな帯（点列[x,y,r]に沿う管）。線分ごとに範囲だけを調べるので軽い。
  // fn(nx,ny,nz,u:道のり,s:左右-1〜1,r:半径,x,y,lx,ly,t:全体0〜1)
  const rbD = new Float32Array(size * size), rbI = new Int16Array(size * size), rbT = new Float32Array(size * size), rbS = new Float32Array(size * size);
  function ribbon(L, q, fn) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy) || 1e-6;
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let X0 = size, Y0 = size, X1 = -1, Y1 = -1;
    const seg = [];
    for (let i = 0; i < n - 1; i++) {
      const R = Math.max(q[i][2], q[i + 1][2]) + 0.3;
      const xa = Math.max(1, Math.floor((Math.min(q[i][0], q[i + 1][0]) - R) * Z)), xb = Math.min(size - 2, Math.ceil((Math.max(q[i][0], q[i + 1][0]) + R) * Z));
      const ya = Math.max(1, Math.floor((Math.min(q[i][1], q[i + 1][1]) - R) * Z)), yb = Math.min(size - 2, Math.ceil((Math.max(q[i][1], q[i + 1][1]) + R) * Z));
      seg.push([xa, ya, xb, yb]);
      if (xa < X0) X0 = xa; if (xb > X1) X1 = xb; if (ya < Y0) Y0 = ya; if (yb > Y1) Y1 = yb;
    }
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) rbD[y * size + x] = 9;
    for (let i = 0; i < n - 1; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy || 1e-6, sl = Math.sqrt(l2);
      const b = seg[i];
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
          const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
          const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
          const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t;
          const d = Math.sqrt(px * px + py * py) / r, k = y * size + x;
          if (d < rbD[k]) { rbD[k] = d; rbI[k] = i; rbT[k] = t; rbS[k] = ((lx - ax) * -dy + (ly - ay) * dx) / sl / r; }
        }
      }
    }
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const k = y * size + x;
        if (rbD[k] >= 1) continue;
        const i = rbI[k], t = rbT[k], r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, u = cum[i] + (cum[i + 1] - cum[i]) * t;
        const d0 = vd[i], d1 = vd[i + 1], ddx = d0[0] + (d1[0] - d0[0]) * t, ddy = d0[1] + (d1[1] - d0[1]) * t;
        const s = cl(rbS[k], -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
        const c = fn(-ddy * s, ddx * s, nz, u, s, r, x, y, (x + 0.5) / Z, (y + 0.5) / Z, (cum[i] + (cum[i + 1] - cum[i]) * t) / cum[n - 1]);
        if (c) L.d[k] = c;
      }
    }
  }
  // しずく形の層を作る。top=先端のy, by=ふくらみの中心y, br=ふくらみの半径, R=色の帯
  function dropLayer(cx, top, by, br, R, tilt) {
    const L = mk();
    area(L, cx - br - 1, top - 1, cx + br + 1, by + br + 1, (lx, ly, x, y) => {
      let w;
      if (ly < top) return 0;
      if (ly < by) { const t = (ly - top) / (by - top); w = br * Math.pow(t, 1.45); } else { const dd = (ly - by) / br; if (dd >= 1) return 0; w = br * Math.sqrt(1 - dd * dd); }
      const dx = lx - cx - (ly < by ? tilt * (1 - (ly - top) / (by - top)) : 0);
      if (w < 0.25 || Math.abs(dx) >= w) return 0;
      const nx = dx / w, nz = Math.sqrt(1 - nx * nx), ny = ly < by ? -0.35 * (1 - (ly - top) / (by - top)) : Math.min(1, (ly - by) / br) * 0.85;
      // 水らしい色：ふちが濃く、内側は明るく、下側に光が回り込む
      let v = 0.1 + 0.56 * Math.pow(nz, 0.95) + 0.14 * (-nx * 0.5 - ny * 0.6);
      if (ny > 0.15 && nz < 0.92) v += 0.34 * Math.min(1, (ny - 0.15) * 2) * (0.5 + 0.5 * (nx + 0.3));
      v += (fbm(x * 0.09, y * 0.09) - 0.5) * 0.05;
      return pick(R, v, x, y, 0.07);
    });
    return L;
  }
  // 列ごとに縦へずらして重ねる（髪や布の上下の波打ち用）。dyFn(元の列x)→ずらす画素数
  function blitCols(L, dyFn) {
    const bb = L.bb;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const sh = Math.round(dyFn(sx));
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const c = L.d[sy * size + sx], dy = sy + sh;
        if (!c || dy < 0 || dy >= size) continue;
        fb[dy * size + sx] = c;
      }
    }
  }
  // capの上だけに描く版
  function onc(L, fn) { return (nx, ny, nz, t, s, lx, ly, x, y) => (L.d[y * size + x] ? fn(nx, ny, nz, t, s, lx, ly, x, y) : 0); }

  const N = 48;
  const hh = mk();
  const cx = 34, cy = 30.5, s = 21.5, kin = 0.52;
  const H = (x, y) => { const a = x * x + y * y - 1; return a * a * a - x * x * y * y * y; };
  const rays = [0.3, 0.64, 0.98, 1.34, 1.78];
  // 両手のふちが作るハートの輪
  area(hh, cx - s * 1.3, cy - s * 1.4, cx + s * 1.3, cy + s * 1.3, (lx, ly, x, y) => {
    const px = (lx - cx) / s, py = -(ly - cy) / s + 0.1;
    if (H(px, py) > 0) return 0;
    if (H(px / kin, (py - 0.1) / kin + 0.1) < 0) return 0;
    let lo = 0.2, hi = 1.2;
    for (let i = 0; i < 7; i++) {
      const m = (lo + hi) / 2;
      if (H(px / m, (py - 0.1) / m + 0.1) < 0) hi = m; else lo = m;
    }
    const q = cl((hi - kin) / (1 - kin), 0, 1), ne = 2 * q - 1, nz = Math.sqrt(Math.max(0, 1 - ne * ne));
    const dx = lx - cx, dy = ly - (cy + 3), r = Math.hypot(dx, dy) || 1;
    // 指と指の境目（放射状）
    if (dy < 6 && q > 0.07 && q < 0.93) {
      const th = Math.abs(Math.atan2(dx, -dy));
      for (const R of rays) {
        const dd = Math.abs(th - R) * r;
        if (dd < 0.5) return skin[4];
        if (dd < 1.0 && ((th - R) * dx > 0 || dx === 0)) return sk(skin, (dx / r) * ne, (dy / r) * ne, nz, x, y, -0.1);
      }
    }
    return sk(skin, (dx / r) * ne, (dy / r) * ne, nz, x, y, -0.02);
  });
  // 指先の爪（てっぺんの合わせ目）
  for (const d of [-1, 1]) {
    ell(hh, cx + d * 3.4, cy - s * 0.78, 2.3, 1.7, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.9 + 0.1, x, y, 0.06));
  }
  // 下で重なる親指
  digit(hh, cx - 6.4, cy + 23.5, cx - 1.4, cy + 12.8, 3.9, 3.3, [0.5], 1, skin);
  digit(hh, cx + 6.4, cy + 23.5, cx + 1.4, cy + 12.8, 3.9, 3.3, [0.5], 1, skin);
  fin(hh);

  function render(t) {
    const ph = t * Math.PI * 2 / N, pul = 0.5 - 0.5 * Math.cos(ph * 2);
    const k = 1 - 0.04 * pul;
    blit(hh, 0, 34, 36, 0, 0, k, k);
    if (pul > 0.5) spark(cx - 12.5, cy - 11, 3 * pul, hex("#fff0d8"), hex("#ffffff"));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return handheart_hi;
},
function(){
const crossedfinger_hi = (() => {
  // 幸運のクロス指　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [];

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    t = cl(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function ramp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function pick(r, v, x, y, d) {
    const k = Math.floor((v + (B4[y & 3][x & 3] / 16 - 0.5) * (d === undefined ? 0.07 : d)) * (r.length - 1) + 0.5);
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
  function fbm(x, y) { return vn(x, y) * 0.58 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + vn(x * 4.3 + 1, y * 4.3 + 9) * 0.14; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), bb: null }; }
  // 設計座標(0〜68)で範囲を指定し、画素ごとに色を返す
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0 * Z)), xb = Math.min(size - 1, Math.ceil(x1 * Z));
    const ya = Math.max(0, Math.floor(y0 * Z)), yb = Math.min(size - 1, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) L.d[y * size + x] = c;
      }
    }
  }
  function rect(L, x0, y0, x1, y1, fn) {
    area(L, x0, y0, x1, y1, (lx, ly, x, y) => (lx >= x0 && lx < x1 && ly >= y0 && ly < y1 ? fn(lx, ly, x, y) : 0));
  }
  function ell(L, cx, cy, rx, ry, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : fn(nx, ny, Math.sqrt(1 - d), lx, ly, x, y, d);
    });
  }
  function poly(L, p, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    area(L, a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? fn(lx, ly, x, y) : 0;
    });
  }
  // 太さが変わる棒（カプセル）。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
  function cap(L, x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(L, Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const s = Math.sqrt(d2) / r, so = ((lx - x0) * -dy + (ly - y0) * dx) / len, ss = so >= 0 ? s : -s;
      return fn((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s), t, ss, lx, ly, x, y);
    });
  }
  // 点列に沿って太さが変わる管（指・毛束・縄など）
  function tube(L, pts, rs, fn) {
    for (let i = 0; i < pts.length - 1; i++) cap(L, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], rs[i], rs[i + 1], fn);
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  // ハート形。fn(nx,ny,nz,e,x,y,lx,ly): e=中心0〜縁1
  function heartF(lx, ly, cx, cy, s) {
    const x = (lx - cx) / s, y = -(ly - cy) / s + 0.1, a = x * x + y * y - 1;
    return a * a * a - x * x * y * y * y;
  }
  function heart(L, cx, cy, s, fn) {
    area(L, cx - s * 1.3, cy - s * 1.3, cx + s * 1.3, cy + s * 1.3, (lx, ly, x, y) => {
      if (heartF(lx, ly, cx, cy, s) > 0) return 0;
      let lo = 0.05, hi = 1.0;
      for (let i = 0; i < 7; i++) {
        const m = (lo + hi) / 2;
        if (heartF(lx, ly, cx, cy, s * m) < 0) hi = m; else lo = m;
      }
      const m = 1 - Math.min(1, hi * 1.0), q = cl(1 - m * 1.0, 0, 1);
      const dx = lx - cx, dy = ly - (cy + s * 0.12), dl = Math.hypot(dx, dy) || 1;
      const e = cl(hi, 0, 1), nzz = Math.sqrt(Math.max(0, 1 - e * e));
      return fn((dx / dl) * e, (dy / dl) * e, nzz, e, x, y, lx, ly);
    });
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!L.d[y * size + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    L.bb = [x0, y0, x1, y1];
    return L;
  }
  // 層を回転(a)・拡大縮小(sx,sy)・移動(tx,ty:設計座標)して重ねる。cx,cyは回転と拡縮の支点(設計座標)。maskを渡すとその層の形の内側だけ描く
  function blit(L, a, cx, cy, tx, ty, sx, sy, mask) {
    if (sx === undefined) sx = 1;
    if (sy === undefined) sy = sx;
    cx *= Z; cy *= Z; tx = Math.round(tx * Z); ty = Math.round(ty * Z);
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    if (bb[2] < 0) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sx, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sy;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (mask && !mask.d[y * size + x]) continue;
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sxp = Math.floor(cx + (dx * ca + dy * sa) / sx), syp = Math.floor(cy + (-dx * sa + dy * ca) / sy);
        if (sxp < bb[0] || sxp > bb[2] || syp < bb[1] || syp > bb[3]) continue;
        const c = L.d[syp * size + sxp];
        if (c) fb[y * size + x] = c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（髪や布のなびき用）。dxFn(元の行)→ずらす画素数
  function blitRows(L, dxFn, ty) {
    const bb = L.bb;
    ty = Math.round(ty * Z);
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = Math.round(dxFn(sy));
      if (dy < 0 || dy >= size) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const c = L.d[sy * size + sx], dx = sx + sh;
        if (!c || dx < 0 || dx >= size) continue;
        fb[dy * size + dx] = c;
      }
    }
  }
  // きらめき（設計座標）。r=腕の長さ
  function spark(x, y, r, c1, c2) { post.push([Math.round(x * Z), Math.round(y * Z), Math.max(1, Math.round(r * Z)), c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function drawSpark(s) {
    const x = s[0], y = s[1], r = s[2], c1 = s[3], c2 = s[4];
    put(x, y, c2); put(x - 1, y, c2); put(x + 1, y, c2); put(x, y - 1, c2); put(x, y + 1, c2);
    put(x - 1, y - 1, c1); put(x + 1, y - 1, c1); put(x - 1, y + 1, c1); put(x + 1, y + 1, c1);
    for (let k = 2; k <= r; k++) {
      const c = k <= r / 2 ? c2 : c1;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function dot(x, y, r, c) {
    const px = Math.round(x * Z), py = Math.round(y * Z), q = Math.round(r * Z);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (i * i + j * j <= q * q + 0.5) put(px + i, py + j, c);
  }
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 34 + ((c >> 16) & 255) * k); }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        let n = fb[i - size];
        if (n) { data[i] = ink(n, 0.2); continue; }
        n = fb[i - 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + 1]; if (n) { data[i] = ink(n, 0.24); continue; }
        n = fb[i + size]; if (n) { data[i] = ink(n, 0.3); continue; }
        data[i] = 0;
      }
    }
    for (const s of post) { if (typeof s === "function") s(); else drawSpark(s); }
    ctx.putImageData(frameData, 0, 0);
  }
  // 肌
  const skin = ramp(["#4e2220", "#85402f", "#bf6f4e", "#e69c74", "#f9c29a", "#ffddbf", "#fff1e0"], 20);
  const skinD = ramp(["#2a120f", "#4f2616", "#7d4126", "#a8643c", "#c98a58", "#e2ab7c", "#f2c79e"], 20);
  function sk(R, nx, ny, nz, x, y, bias) {
    return pick(R, lt(nx, ny, nz) * 0.84 + 0.05 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025 + (bias || 0), x, y, 0.07);
  }
  const nailR = ramp(["#b06a5a", "#d9937f", "#f0b8a4", "#ffd6c6", "#ffeadf"], 8);
  // 指などの管。点列pts、半径rs、色の帯R
  function limb(L, pts, rs, R, bias) {
    tube(L, pts, rs, (nx, ny, nz, t, s, lx, ly, x, y) => sk(R, nx, ny, nz, x, y, bias));
  }
  // 関節のしわ（短い暗線）
  function crease(L, x0, y0, x1, y1, R) {
    cap(L, x0, y0, x1, y1, 0.45, 0.45, () => R[4]);
  }
  function nail(L, cx, cy, rx, ry) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.95 + 0.1, x, y, 0.06));
  }
  function glossy(L, cx, cy, rx, ry, R, k) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => {
      const c = L.d[y * size + x];
      return c ? mix(c, R, k * (nz * nz)) : 0;
    });
  }
  // 指一本：根元(x0,y0)→先端(x1,y1)。joints=しわの位置(0〜1)、nl=爪の大きさ(0で無し)
  function digit(L, x0, y0, x1, y1, r0, r1, joints, nl, R) {
    R = R || skin;
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, vx = -uy, vy = ux;
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) => {
      let v = lt(nx, ny, nz) * 0.84 + 0.06 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025;
      if (Math.abs(s) > 0.84) v -= 0.12;
      return pick(R, v, x, y, 0.07);
    });
    for (const q of joints) {
      const cx = x0 + dx * q, cy = y0 + dy * q, r = r0 + (r1 - r0) * q;
      crease(L, cx - vx * r * 0.62, cy - vy * r * 0.62, cx + vx * r * 0.62, cy + vy * r * 0.62, R);
      crease(L, cx + ux * 1.5 - vx * r * 0.42, cy + uy * 1.5 - vy * r * 0.42, cx + ux * 1.5 + vx * r * 0.45, cy + uy * 1.5 + vy * r * 0.45, R);
    }
    if (nl) {
      const ex = x1 - ux * r1 * 0.55, ey = y1 - uy * r1 * 0.55;
      ell(L, ex, ey, r1 * 0.55, r1 * 0.7, (nx, ny, nz, lx, ly, x, y) => pick(nailR, lt(nx, ny, nz) * 0.9 + 0.1, x, y, 0.06));
    }
  }
  const redR = ramp(["#2a0612", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff6a58", "#ffc2ae"], 22);
  // つやつやの赤いハート用の色。e=縁からの距離(0中心〜1縁)
  function redHeart(nx, ny, nz, e, x, y) {
    let v = lt(nx, ny, nz) * 0.86 + 0.08 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.03;
    if (e > 0.9) v -= 0.1;
    if (e > 0.72 && nx * 0.6 + ny * 0.8 > 0.45) v += 0.1;
    const sx = nx + 0.42, sy = ny + 0.5, sp = sx * sx + sy * sy, spec = Math.max(0, 1 - sp / 0.2);
    v += 0.42 * spec * spec;
    if (spec > 0.84) return hex("#fff4ee");
    return pick(redR, v, x, y, 0.06);
  }
  // 細い光の線（設計座標）。c=芯の色 c2=ふち
  function ray(x0, y0, x1, y1, c, c2) {
    post.push(() => {
      const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
      for (let i = 0; i <= n; i++) {
        const px = Math.round(ax + (bx - ax) * i / n), py = Math.round(ay + (by - ay) * i / n);
        put(px + 1, py, c2); put(px, py + 1, c2); put(px, py, c);
      }
    });
  }
  // 目の形（アーモンド形）。fn(dx 左右-1〜1, dv 上0〜下1, lx, ly, x, y, 上端y, 下端y)
  function eyeArea(L, cx, cy, A, B, fn) {
    area(L, cx - A - 1, cy - B - 2, cx + A + 1, cy + B + 2, (lx, ly, x, y) => {
      const dx = (lx - cx) / A;
      if (dx <= -1 || dx >= 1) return 0;
      const pf = Math.pow(1 - dx * dx, 0.7), top = cy - B * pf, bot = cy + B * pf * 0.8;
      if (ly < top || ly > bot) return 0;
      return fn(dx, (ly - top) / (bot - top), lx, ly, x, y, top, bot);
    });
  }
  function eyeTop(cx, cy, A, B, dx) { return cy - B * Math.pow(1 - dx * dx, 0.7); }
  const lashK = hex("#1c1024"), lashM = hex("#3a2646");
  // まつ毛（上まぶたの縁から外へ向かう細い毛）
  function lashes(L, cx, cy, A, B, ts, spread, len, dir) {
    for (const t of ts) {
      const bx = cx + t * A, by = eyeTop(cx, cy, A, B, t) + 0.8;
      const ang = -Math.PI / 2 + t * spread * (dir || 1);
      const ln = len + 3 * Math.abs(t);
      cap(L, bx, by, bx + Math.cos(ang) * ln, by + Math.sin(ang) * ln, 1.1, 0.3, (nx, ny, nz, tt) => (tt > 0.65 ? lashM : lashK));
    }
  }
  const irisB = ramp(["#06103e", "#12308f", "#2262d8", "#4d9cf2", "#9fdcff", "#e6faff"], 22);
  const scl = ramp(["#aab3cf", "#d5dbec", "#f2f5fb", "#ffffff"], 12);
  const lidR = ramp(["#7c3a31", "#b46a50", "#e49a76", "#f9c29c", "#ffdcbf"], 14);
  // 目一個ぶんの部品を作る。o={ir:虹彩半径, pr:瞳孔半径, iy:虹彩の中心のずれ, ramp:虹彩の色, ts:まつ毛の位置, ln:まつ毛の長さ, flick:目尻のはね, hs:光の大きさ}
  function makeEye(cx, cy, A, B, o) {
    const E = { cx, cy, A, B, eye: mk(), iris: mk(), hl: mk(), colTop: new Int16Array(size), colBot: new Int16Array(size), iy: o.iy || 1 };
    const eye = E.eye, ir = o.ir, pr = o.pr;
    eyeArea(eye, cx, cy, A, B, (dx, dv, lx, ly, x, y, top, bot) => {
      if (ly < top + 1.5 + 1.4 * dx * dx) return lashK;
      let v = 0.86 - 0.22 * Math.max(0, 1 - (ly - top - 1.5) / 4.2) - 0.16 * Math.max(0, Math.abs(dx) - 0.7) / 0.3 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.05;
      if (bot - ly < 1.4) return pick(lidR, 0.7 + (bot - ly) * 0.15, x, y, 0.05);
      if (Math.abs(dx) > 0.8) v -= 0.1;
      return pick(scl, v, x, y, 0.05);
    });
    if (o.flick) cap(eye, cx - A * o.flick + 0.6, cy + 1, cx - A * o.flick - 2.4, cy + 4, 1.2, 0.4, () => lashK);
    if (o.ts) lashes(eye, cx, cy, A, B, o.ts, o.spread || 0.7, o.ln || 4, o.dir);
    fin(eye);
    ell(E.iris, cx, cy + E.iy, ir, ir, (nx, ny, nz, lx, ly, x, y, d) => {
      const r = Math.sqrt(d), ang = Math.atan2(ny, nx);
      if (pr && r < pr / ir) return pick(ramp(["#02030c", "#0b1030", "#1a1e48"], 6), 0.2 + 0.4 * Math.max(0, ny), x, y, 0.05);
      let v = 0.34 + 0.34 * (ny * 0.5 + 0.5) + 0.2 * (1 - r) + (vn(ang * 4.2 + 3, r * 5) - 0.5) * 0.22;
      if (r > 0.86) v -= 0.3 * (r - 0.86) / 0.14;
      if (ny < -0.2) v -= 0.1 * (-ny);
      return pick(o.ramp, v, x, y, 0.07);
    });
    fin(E.iris);
    const hs = o.hs || 1;
    ell(E.hl, cx - 0.4 * ir, cy + E.iy - 0.38 * ir, 0.3 * ir * hs, 0.27 * ir * hs, (nx, ny, nz) => (nx * nx + ny * ny > 0.72 ? hex("#e0eeff") : hex("#ffffff")));
    ell(E.hl, cx + 0.44 * ir, cy + E.iy + 0.4 * ir, 0.14 * ir * hs, 0.13 * ir * hs, () => hex("#ffffff"));
    if (o.glow !== 0) ell(E.hl, cx + 0.1 * ir, cy + E.iy + 0.74 * ir, 0.36 * ir, 0.08 * ir, () => (o.glowC || hex("#cdeeff")));
    fin(E.hl);
    for (let x = 0; x < size; x++) {
      E.colTop[x] = -1; E.colBot[x] = -1;
      for (let y = 0; y < size; y++) if (eye.d[y * size + x]) { if (E.colTop[x] < 0) E.colTop[x] = y; E.colBot[x] = y; }
    }
    return E;
  }
  // まぶたを上から a(0〜1) まで閉じる。tx=目全体の横ずれ(設計座標)は使わず、そのまま重ねる
  function lidDraw(E, a) {
    const eye = E.eye;
    for (let x = eye.bb[0]; x <= eye.bb[2]; x++) {
      if (E.colTop[x] < 0) continue;
      const t0 = E.colTop[x], b0 = E.colBot[x], ly = t0 + Math.round(a * (b0 - t0));
      for (let y = t0; y <= ly; y++) {
        const i = y * size + x;
        if (!eye.d[i] || eye.d[i] === lashK) continue;
        const v = 0.86 - 0.32 * (y - (E.cy - E.B) * Z) / (2 * E.B * Z) + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.05;
        fb[i] = y > ly - 3 ? lashK : pick(lidR, v, x, y, 0.06);
      }
    }
  }
  function eyeBlit(E, ox, oy) {
    blit(E.eye, 0, E.cx, E.cy, 0, 0);
    blit(E.iris, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye);
  }
  function eyeHl(E, ox, oy) { blit(E.hl, 0, E.cx, E.cy, ox, oy || 0, 1, 1, E.eye); }
  // 既に描いた部分の上だけに描く（はみ出し防止）
  function on(L, fn) { return (nx, ny, nz, lx, ly, x, y, d) => (L.d[y * size + x] ? fn(nx, ny, nz, lx, ly, x, y, d) : 0); }
  // 点列に沿った一本の毛房。最も近い線分から、道に沿った位置uと左右位置sを求めて、毛筋の模様をつける
  function hairLock(L, q, seed, R) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy);
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of q) { x0 = Math.min(x0, p[0] - p[2]); x1 = Math.max(x1, p[0] + p[2]); y0 = Math.min(y0, p[1] - p[2]); y1 = Math.max(y1, p[1] + p[2]); }
    area(L, x0 - 1, y0 - 1, x1 + 1, y1 + 1, (lx, ly, x, y) => {
      let best = 1e9, bi = -1, bt = 0, bs = 0;
      for (let i = 0; i < n - 1; i++) {
        const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy;
        const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
        const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, d = Math.sqrt(px * px + py * py) / r;
        if (d < best) { best = d; bi = i; bt = t; bs = ((lx - ax) * -dy + (ly - ay) * dx) / Math.sqrt(l2) / r; }
      }
      if (best >= 1) return 0;
      const r = q[bi][2] + (q[bi + 1][2] - q[bi][2]) * bt, u = cum[bi] + (cum[bi + 1] - cum[bi]) * bt;
      const d0 = vd[bi], d1 = vd[bi + 1], dd = [d0[0] + (d1[0] - d0[0]) * bt, d0[1] + (d1[1] - d0[1]) * bt];
      const s = cl(bs, -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
      const px = -dd[1] * s, py = dd[0] * s;
      let v = lt(px, py, nz) * 0.74 + 0.04;
      const sr = s * r;
      v += (vn(sr * 1.6 + seed, u * 0.22) - 0.5) * 0.36 + (Math.sin(sr * 2.9 + vn(u * 0.3, sr * 0.5 + seed) * 5) * 0.5 + 0.5 - 0.5) * 0.12;
      v += (h2(x, y) - 0.5) * 0.04;
      if (Math.abs(s) > 0.9) v -= 0.1;
      return pick(R, v, x, y, 0.07);
    });
  }
  // なめらかな帯（点列[x,y,r]に沿う管）。線分ごとに範囲だけを調べるので軽い。
  // fn(nx,ny,nz,u:道のり,s:左右-1〜1,r:半径,x,y,lx,ly,t:全体0〜1)
  const rbD = new Float32Array(size * size), rbI = new Int16Array(size * size), rbT = new Float32Array(size * size), rbS = new Float32Array(size * size);
  function ribbon(L, q, fn) {
    const n = q.length, cum = [0], dirs = [];
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy) || 1e-6;
      cum.push(cum[i] + l); dirs.push([dx / l, dy / l]);
    }
    const vd = [];
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1;
      vd.push([(a[0] + b[0]) / m, (a[1] + b[1]) / m]);
    }
    let X0 = size, Y0 = size, X1 = -1, Y1 = -1;
    const seg = [];
    for (let i = 0; i < n - 1; i++) {
      const R = Math.max(q[i][2], q[i + 1][2]) + 0.3;
      const xa = Math.max(1, Math.floor((Math.min(q[i][0], q[i + 1][0]) - R) * Z)), xb = Math.min(size - 2, Math.ceil((Math.max(q[i][0], q[i + 1][0]) + R) * Z));
      const ya = Math.max(1, Math.floor((Math.min(q[i][1], q[i + 1][1]) - R) * Z)), yb = Math.min(size - 2, Math.ceil((Math.max(q[i][1], q[i + 1][1]) + R) * Z));
      seg.push([xa, ya, xb, yb]);
      if (xa < X0) X0 = xa; if (xb > X1) X1 = xb; if (ya < Y0) Y0 = ya; if (yb > Y1) Y1 = yb;
    }
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) rbD[y * size + x] = 9;
    for (let i = 0; i < n - 1; i++) {
      const ax = q[i][0], ay = q[i][1], dx = q[i + 1][0] - ax, dy = q[i + 1][1] - ay, l2 = dx * dx + dy * dy || 1e-6, sl = Math.sqrt(l2);
      const b = seg[i];
      for (let y = b[1]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[2]; x++) {
          const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
          const t = cl(((lx - ax) * dx + (ly - ay) * dy) / l2, 0, 1);
          const px = ax + dx * t - lx, py = ay + dy * t - ly, r = q[i][2] + (q[i + 1][2] - q[i][2]) * t;
          const d = Math.sqrt(px * px + py * py) / r, k = y * size + x;
          if (d < rbD[k]) { rbD[k] = d; rbI[k] = i; rbT[k] = t; rbS[k] = ((lx - ax) * -dy + (ly - ay) * dx) / sl / r; }
        }
      }
    }
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const k = y * size + x;
        if (rbD[k] >= 1) continue;
        const i = rbI[k], t = rbT[k], r = q[i][2] + (q[i + 1][2] - q[i][2]) * t, u = cum[i] + (cum[i + 1] - cum[i]) * t;
        const d0 = vd[i], d1 = vd[i + 1], ddx = d0[0] + (d1[0] - d0[0]) * t, ddy = d0[1] + (d1[1] - d0[1]) * t;
        const s = cl(rbS[k], -1, 1), nz = Math.sqrt(Math.max(0, 1 - s * s));
        const c = fn(-ddy * s, ddx * s, nz, u, s, r, x, y, (x + 0.5) / Z, (y + 0.5) / Z, (cum[i] + (cum[i + 1] - cum[i]) * t) / cum[n - 1]);
        if (c) L.d[k] = c;
      }
    }
  }
  // しずく形の層を作る。top=先端のy, by=ふくらみの中心y, br=ふくらみの半径, R=色の帯
  function dropLayer(cx, top, by, br, R, tilt) {
    const L = mk();
    area(L, cx - br - 1, top - 1, cx + br + 1, by + br + 1, (lx, ly, x, y) => {
      let w;
      if (ly < top) return 0;
      if (ly < by) { const t = (ly - top) / (by - top); w = br * Math.pow(t, 1.45); } else { const dd = (ly - by) / br; if (dd >= 1) return 0; w = br * Math.sqrt(1 - dd * dd); }
      const dx = lx - cx - (ly < by ? tilt * (1 - (ly - top) / (by - top)) : 0);
      if (w < 0.25 || Math.abs(dx) >= w) return 0;
      const nx = dx / w, nz = Math.sqrt(1 - nx * nx), ny = ly < by ? -0.35 * (1 - (ly - top) / (by - top)) : Math.min(1, (ly - by) / br) * 0.85;
      // 水らしい色：ふちが濃く、内側は明るく、下側に光が回り込む
      let v = 0.1 + 0.56 * Math.pow(nz, 0.95) + 0.14 * (-nx * 0.5 - ny * 0.6);
      if (ny > 0.15 && nz < 0.92) v += 0.34 * Math.min(1, (ny - 0.15) * 2) * (0.5 + 0.5 * (nx + 0.3));
      v += (fbm(x * 0.09, y * 0.09) - 0.5) * 0.05;
      return pick(R, v, x, y, 0.07);
    });
    return L;
  }
  // 列ごとに縦へずらして重ねる（髪や布の上下の波打ち用）。dyFn(元の列x)→ずらす画素数
  function blitCols(L, dyFn) {
    const bb = L.bb;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const sh = Math.round(dyFn(sx));
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const c = L.d[sy * size + sx], dy = sy + sh;
        if (!c || dy < 0 || dy >= size) continue;
        fb[dy * size + sx] = c;
      }
    }
  }
  // capの上だけに描く版
  function onc(L, fn) { return (nx, ny, nz, t, s, lx, ly, x, y) => (L.d[y * size + x] ? fn(nx, ny, nz, t, s, lx, ly, x, y) : 0); }

  const N = 48;
  const base = mk(), idx = mk(), mid = mk(), thb = mk();
  ell(base, 34, 60, 11, 4.6, (nx, ny, nz, lx, ly, x, y) => sk(skin, nx, ny, nz, x, y, -0.06));
  ell(base, 34, 49.5, 19, 13.5, (nx, ny, nz, lx, ly, x, y) => sk(skin, nx, ny, nz, x, y, -0.02));
  // 折りたたんだ薬指と小指
  for (const f of [[42, 51, 42, 39.5, 5.0], [49.4, 52, 49.4, 44, 4.5]]) {
    digit(base, f[0], f[1], f[2], f[3], f[4], f[4], [], 0);
    crease(base, f[2] - 3, f[3] + 5.2, f[2] + 3, f[3] + 5.4, skin);
    crease(base, f[2] - 2.2, f[3] + 6.8, f[2] + 2.4, f[3] + 6.9, skin);
    ell(base, f[2] - 1.2, f[3] + 1.4, 1.3, 2.0, (nx, ny, nz, lx, ly, x, y) => pick(skin, 0.86 + 0.1 * nz, x, y, 0.04));
  }
  fin(base);
  digit(idx, 25, 45, 38.5, 17.5, 5.4, 4.4, [0.4, 0.72], 1, skin); fin(idx);
  digit(mid, 37, 45, 27, 16, 5.6, 4.5, [0.4, 0.72], 1, skin); fin(mid);
  digit(thb, 14, 55, 33, 48.5, 6.4, 4.9, [0.65], 1, skin);
  ell(thb, 20, 51.5, 6, 1.0, (nx, ny, nz, lx, ly, x, y) => pick(skin, 0.8 + 0.1 * nz, x, y, 0.05));
  fin(thb);

  const gold = hex("#ffc933"), pale = hex("#fff4a8");
  function render(t) {
    const ph = t * Math.PI * 2 / N, sw = Math.sin(ph * 2);
    blit(base, 0, 34, 60, 0, 0);
    blit(idx, 0.04 * sw, 25, 45, 0, 0);
    blit(mid, 0.04 * sw, 37, 45, 0, 0);
    blit(thb, 0, 14, 55, 0, 0);
    const k = (t + 40) % 48;
    if (k >= 8 && k < 32) {
      const r = [1.5, 1.5, 2.5, 2.5, 3.5, 3.5, 4.3, 4.3, 4.3, 4.3, 3.5, 3.5, 2.5, 2.5, 1.5, 1.5][Math.min(15, Math.floor((k - 8) * 16 / 24))];
      spark(40.5, 9.6, r, gold, pale);
      if (r > 3) spark(47.5, 14.5, 1.5, gold, pale);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    render(t);
    finish();
    return canvas;
  };
})();
return crossedfinger_hi;
}
]);
