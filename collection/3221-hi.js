window.pixelBatch("3221-hi",[
function(){
const teardrop_hi = (() => {
  // こぼれる大粒の涙　12fps・48コマ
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
  const waterR = ramp(["#0f3b78", "#1f5ca3", "#3b8fdc", "#7cc9f5", "#c2ecff", "#effcff"], 24);
  const D = dropLayer(34, 8.5, 38, 17.5, waterR, 0);
  const W = hex("#ffffff"), LB = hex("#d8f6ff");
  // 白い照り（ぷっくり感）
  ell(D, 26.4, 38, 2.4, 6.4, on(D, () => W));
  ell(D, 27, 29.5, 1.6, 2.4, on(D, () => W));
  ell(D, 40.6, 48.5, 2.8, 1.3, on(D, () => LB));
  ell(D, 33, 52.2, 3.2, 0.7, on(D, () => LB));
  fin(D);
  const K = [[0, 0, 1], [5, 0, 1.02], [10, -1, 1.16], [17, 5, 1.1], [23, 5, 1.0], [28, 0, 0.92], [32, 0, 1.05], [36, 0, 0.97], [40, 0, 1.02], [48, 0, 1]];
  function render(t) {
    let dy = 0, sy = 1;
    for (let i = 0; i < K.length - 1; i++) {
      if (t >= K[i][0] && t <= K[i + 1][0]) {
        const u = (t - K[i][0]) / (K[i + 1][0] - K[i][0]), e = u * u * (3 - 2 * u);
        dy = K[i][1] + (K[i + 1][1] - K[i][1]) * e; sy = K[i][2] + (K[i + 1][2] - K[i][2]) * e;
        break;
      }
    }
    blit(D, 0, 34, 38, 0, dy, 1 / Math.sqrt(sy), sy);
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
return teardrop_hi;
},
function(){
const sweatdrop_hi = (() => {
  // 焦りの汗しずく　12fps・48コマ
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
  const waterR = ramp(["#08306e", "#145ac2", "#2a90f0", "#5cc4ff", "#a6e8ff", "#effcff"], 24);
  const D = dropLayer(34, 6.5, 40, 14.2, waterR, 0);
  const W = hex("#ffffff"), LB = hex("#d8f6ff");
  ell(D, 28.4, 38, 1.8, 7.6, on(D, () => W));
  ell(D, 28.9, 24.6, 1.2, 2.6, on(D, () => W));
  ell(D, 39, 49.5, 2.0, 1.3, on(D, () => LB));
  ell(D, 34, 53, 2.6, 0.6, on(D, () => LB));
  fin(D);
  const K = [[0, 0, 1], [6, 0, 1], [12, 1, 1.14], [20, 5, 1.16], [26, 5, 1.0], [30, 0, 0.92], [35, 0, 1.05], [40, 0, 0.98], [44, 0, 1.01], [48, 0, 1]];
  function render(t) {
    let dy = 0, sy = 1;
    for (let i = 0; i < K.length - 1; i++) {
      if (t >= K[i][0] && t <= K[i + 1][0]) {
        const u = (t - K[i][0]) / (K[i + 1][0] - K[i][0]), e = u * u * (3 - 2 * u);
        dy = K[i][1] + (K[i + 1][1] - K[i][1]) * e; sy = K[i][2] + (K[i + 1][2] - K[i][2]) * e;
        break;
      }
    }
    blit(D, 0.16, 34, 40, 0, dy, 1 / Math.sqrt(sy), sy);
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
return sweatdrop_hi;
},
function(){
const ponytail_hi = (() => {
  // 揺れるポニーテール　12fps・48コマ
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
  const tgt = { d: fb };
  const hairR = ramp(["#1c0a05", "#3a1a0c", "#612f19", "#8d4a27", "#b97239", "#dea266", "#f8cf9a"], 30);
  const Pf = (t) => [16 + 30 * t + 5 * Math.sin(t * 2.2), 21 + 8 * t + 28 * t * t];
  const wd = (t) => 3.6 + 7 * Math.sin(Math.min(1, t / 0.4) * Math.PI / 2) * (1 - 0.6 * Math.pow(Math.max(0, (t - 0.4) / 0.6), 1.2));
  const hair = mk(), bow = mk();
  const hairFn = (seed) => (nx, ny, nz, u, s, r, x, y) => {
    let v = lt(nx, ny, nz) * 0.74 + 0.07;
    const sr = s * r;
    v += (vn(sr * 1.5 + seed, u * 0.18) - 0.5) * 0.34 + Math.sin(sr * 2.8 + vn(u * 0.25, sr * 0.5 + seed) * 5) * 0.07;
    v += (h2(x, y) - 0.5) * 0.04;
    if (Math.abs(s) > 0.9) v -= 0.1;
    return pick(hairR, v, x, y, 0.07);
  };
  // 頭のつけ根のふくらみ
  ell(hair, 12.5, 21.5, 8.6, 9.8, (nx, ny, nz, lx, ly, x, y) => pick(hairR, lt(nx, ny, nz) * 0.7 + 0.06 + (vn(x * 0.16, y * 0.07) - 0.5) * 0.3, x, y, 0.07));
  // 毛束の本体と先端の三つ房
  const T1 = 0.76, K = 20, q = [];
  for (let i = 0; i <= K; i++) { const t = T1 * i / K, p = Pf(t); q.push([p[0], p[1], wd(t)]); }
  const e = Pf(T1), ee = Pf(1);
  for (const j of [-1, 1, 0]) {
    const ex = ee[0] + j * 4.4, ey = ee[1] + (j === 0 ? 3 : 0), mx = (e[0] + ex) / 2 + j * 1.6, my = (e[1] + ey) / 2;
    ribbon(hair, [[e[0] + j * 1.4, e[1] - 0.5, 4.6], [mx, my, 3.5], [ex, ey, 1.0]], hairFn(j * 7 + 20));
  }
  ribbon(hair, q, hairFn(4));
  fin(hair);
  // 赤いリボン
  const redS = (nx, ny, nz, u, s, r, x, y) => redHeart(nx, ny, nz, Math.abs(s), x, y);
  ribbon(bow, [[17.2, 21.2, 1.6], [13.6, 17.2, 4.4], [10, 13.2, 4.2], [7.4, 10.4, 1.2]], redS);
  ribbon(bow, [[17.2, 22.8, 1.6], [13.6, 26.8, 4.4], [10, 30.8, 4.2], [7.4, 33.8, 1.2]], redS);
  ribbon(bow, [[18, 25, 2], [20, 30, 2.7], [22, 36, 1.4]], redS);
  ribbon(bow, [[18.5, 24, 1.8], [22.5, 28.5, 2.5], [26.5, 33, 1.2]], redS);
  ell(bow, 17.4, 22, 3.8, 5.4, (nx, ny, nz, lx, ly, x, y, d) => redHeart(nx, ny, nz, Math.sqrt(d), x, y));
  fin(bow);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const dyOf = (xd) => { const u = Math.max(0, Math.min(1.2, (xd - 16) / 34)); return -4.6 * Math.pow(u, 1.1) * Math.sin(ph - 4.2 * u); };
    blitCols(hair, (sx) => dyOf(sx / Z) * Z);
    // 表面の艶がつやつやと移ろう
    for (let k = 0; k < 3; k++) {
      const f = ((t / N) + k / 3) % 1, tt = 0.12 + 0.66 * f, p = Pf(tt), w = wd(tt);
      const py = p[1] + dyOf(p[0]);
      ell(tgt, p[0] - w * 0.2, py - w * 0.35, 3.6 + 0.6 * Math.sin(f * Math.PI), 1.1 + w * 0.1, (nx, ny, nz, lx, ly, x, y) => {
        const c = fb[y * size + x];
        return c ? mix(c, hairR[28], 0.55 * Math.sin(f * Math.PI) * (0.4 + 0.6 * nz)) : 0;
      });
    }
    blit(bow, 0, 17, 22, 0, 0);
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
return ponytail_hi;
},
function(){
const beatingheart_hi = (() => {
  // 鼓動するポップハート　12fps・48コマ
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
  const tgt = { d: fb };
  const hr = mk();
  heart(hr, 34, 35.5, 19.5, redHeart);
  // 大きな白いつやと小さな照り返し
  cap(hr, 39.5, 20.6, 46.2, 25.6, 1.9, 1.1, onc(hr, () => hex("#ffffff")));
  cap(hr, 24, 22.5, 27.5, 21.2, 1.4, 0.9, onc(hr, () => hex("#ffe6e0")));
  ell(hr, 24, 29, 2.2, 3.4, on(hr, (nx, ny, nz) => hex("#ffb8a8")));
  ell(hr, 47.4, 31.5, 0.9, 1.4, on(hr, () => hex("#ffffff")));
  ell(hr, 41, 47, 3, 1.1, on(hr, () => hex("#ff8a78")));
  fin(hr);
  const ringA = hex("#ff7a68"), ringB = hex("#ffb3a4");
  function ring(s2, dith) {
    area(tgt, 34 - s2 * 1.3, 34 - s2 * 1.3, 34 + s2 * 1.3, 34 + s2 * 1.3, (lx, ly, x, y) => {
      if (heartF(lx, ly, 34, 36.5, s2) > 0 || heartF(lx, ly, 34, 36.5, s2 - 1.8) < 0) return 0;
      if (dith && ((x + y) & 1)) return 0;
      return (y < 0.5 * size) ? ringB : ringA;
    });
  }
  const bump = (t, c, w) => { const d = (t - c) / w; return Math.abs(d) < 1 ? Math.pow(Math.cos(d * Math.PI / 2), 2) : 0; };
  function render(t) {
    const sc = 1 + 0.13 * bump(t, 6, 6) + 0.08 * bump(t, 16, 5);
    if (t >= 6 && t <= 26) {
      const u = (t - 6) / 20;
      ring(21 * (1.07 + 0.15 * u), u > 0.55);
    }
    blit(hr, 0, 34, 38, 0, 0, sc, sc);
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
return beatingheart_hi;
},
function(){
const ribcage_hi = (() => {
  // あばら骨の胸郭　12fps・48コマ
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
  const tgt = { d: fb };
  const boneR = ramp(["#4a3a28", "#7e6a4c", "#b49c74", "#dcc8a0", "#f4e8c8", "#fffaea"], 26);
  const cartR = ramp(["#6c726c", "#a2a69a", "#cfd0be", "#eeecd8", "#fdfaec"], 20);
  const Wi = [13, 18, 21, 22, 20, 16], Hi = [6.5, 8.5, 10.5, 11.5, 11.5, 10.5];
  const boneFn = (R) => (nx, ny, nz, u, s, r, x, y) => {
    let v = lt(nx, ny, nz) * 0.86 + 0.08 + (vn(x * 0.12, y * 0.12) - 0.5) * 0.09 + (h2(x, y) - 0.5) * 0.03;
    if (Math.abs(s) > 0.86) v -= 0.1;
    return pick(R, v, x, y, 0.07);
  };
  const bf = boneFn(boneR), cf = boneFn(cartR);
  const ribPts = (i, dir, b, up) => {
    const yi = 14.5 + 7.3 * i + up, W = Wi[i] * (1 + 0.11 * b), H = Hi[i], q = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      q.push([34 + dir * (3.2 + W * Math.pow(t, 0.8)), yi + H * Math.pow(t, 1.8) - 2.6 * Math.sin(t * Math.PI), 3.1 - 0.9 * t]);
    }
    return q;
  };
  const stat = mk();
  // 胸骨・胸骨柄・剣状突起
  ribbon(stat, [[34, 15, 3.6], [34, 30, 3.5], [34, 46, 2.8]], (nx, ny, nz, u, s, r, x, y) => bf(nx, ny, nz, u, s, r, x, y));
  ell(stat, 34, 12.2, 7, 3.4, (nx, ny, nz, lx, ly, x, y) => pick(boneR, lt(nx, ny, nz) * 0.86 + 0.1 + (fbm(x * 0.12, y * 0.12) - 0.5) * 0.06, x, y, 0.07));
  poly(stat, [[31.8, 46], [36.2, 46], [34, 55.5]], (lx, ly, x, y) => pick(boneR, 0.82 - 0.4 * Math.abs(lx - 34) / 2.2 - 0.2 * (ly - 46) / 9.5, x, y, 0.06));
  cap(stat, 32.8, 17, 32.8, 42, 0.5, 0.45, onc(stat, () => boneR[24]));
  fin(stat);

  // 呼吸の段階ごとに肋骨を描いておく（毎フレームの計算を軽くするため）
  const LV = 8, steps = [];
  for (let k = 0; k < LV; k++) {
    const L = mk(), b = k / (LV - 1), up = -b * 1.2;
    for (let i = 5; i >= 0; i--) {
      for (const dir of [-1, 1]) {
        const q = ribPts(i, dir, b, up);
        ribbon(L, q, (nx, ny, nz, u, s, r, x, y, lx, ly, tt) => (tt < 0.26 ? cf(nx, ny, nz, u, s, r, x, y) : bf(nx, ny, nz, u, s, r, x, y)));
        for (let j = 2; j < 9; j += 3) cap(L, q[j][0], q[j][1] - 1.0, q[j + 1][0], q[j + 1][1] - 1.0, 0.4, 0.35, onc(L, () => boneR[25]));
      }
    }
    steps.push(fin(L));
  }
  function render(t) {
    const ph = t * Math.PI * 2 / N, b = 0.5 - 0.5 * Math.cos(ph), up = -b * 1.2;
    blit(steps[Math.round(b * (LV - 1))], 0, 34, 34, 0, 0);
    blit(stat, 0, 34, 30, 0, up * 0.6);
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
return ribcage_hi;
},
function(){
const spinebone_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const B = new Uint32Array(S * S);
  const LO = 2, HI = S - 3;

  // ---- colour helpers ----
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function pk(r, g, b) { r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b; return (0xff000000 | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0)) >>> 0; }
  function mix(a, b, t) { return pk((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t); }
  function RPN(n, ...hs) { const cs = hs.map(C), r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function RP(...hs) { return RPN(8, ...hs); }
  function shift(rp, dr, dg, db) { return rp.map(c => pk((c & 255) + dr, ((c >> 8) & 255) + dg, ((c >> 16) & 255) + db)); }
  function olc(c) { return pk((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.24 + 5, ((c >> 16) & 255) * 0.3 + 18); }
  const BK = C("#20121e");

  // ---- noise ----
  const NZ = new Uint8Array(65536);
  (function () { let s = 12345; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NZ[i] = s >>> 24; } })();
  function hn(x, y) { return NZ[((y & 255) << 8) | (x & 255)] / 255; }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hn(xi, yi), b = hn(xi + 1, yi), c = hn(xi, yi + 1), d = hn(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(rp, t, x, y, dz) {
    const n = rp.length - 1;
    let i = Math.floor(t * n + 0.5 + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dz);
    return rp[i < 0 ? 0 : i > n ? n : i];
  }
  const LX = -0.5, LY = -0.6, LZ = 0.62;
  function lit(nx, ny, nz) { return cl((nx * LX + ny * LY + nz * LZ + 0.35) / 1.35, 0, 1); }

  // ---- primitives ----
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= LO && x <= HI && y >= LO && y <= HI) B[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = Math.round(y); j < Math.round(y) + h; j++) for (let i = Math.round(x); i < Math.round(x) + w; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) B[j * S + i] = c; }
  function ell(cx, cy, rx, ry, rp, o) {
    o = o || {};
    if (o.ol) ell(cx, cy, rx + 1.1, ry + 1.1, [o.ol], { rot: o.rot });
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a);
    const R = Math.max(rx, ry) + 1;
    const x0 = Math.max(LO, Math.floor(cx - R)), x1 = Math.min(HI, Math.ceil(cx + R));
    const y0 = Math.max(LO, Math.floor(cy - R)), y1 = Math.min(HI, Math.ceil(cy + R));
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.22 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      const d = u * u + v * v;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      let t = lit(u * ca - v * sa, u * sa + v * ca, nz) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, u, v, t);
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, rp, o) {
    o = o || {};
    if (o.ol) cap(x1, y1, x2, y2, r1 + 1.1, r2 + 1.1, [o.ol], { prof: o.prof, flat: o.flat });
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, qx = -ey, qy = ex;
    const R = Math.max(r1, r2) + 1;
    const xa = Math.max(LO, Math.floor(Math.min(x1, x2) - R)), xb = Math.min(HI, Math.ceil(Math.max(x1, x2) + R));
    const ya = Math.max(LO, Math.floor(Math.min(y1, y2) - R)), yb = Math.min(HI, Math.ceil(Math.max(y1, y2) + R));
    const prof = o.prof, flat = o.flat || prof;
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const ax = x + 0.5 - x1, ay = y + 0.5 - y1;
      let s = (ax * ex + ay * ey) / len;
      if (flat && (s < 0 || s > 1)) continue;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc;
      if (prof) r *= prof(s);
      const vx = ax - ex * len * sc, vy = ay - ey * len * sc;
      const dist = Math.hypot(vx, vy);
      if (dist > r) continue;
      const nx = vx / r, ny = vy / r, d = nx * nx + ny * ny;
      let t = lit(nx, ny, Math.sqrt(1 - d)) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, s, (ax * qx + ay * qy) / r, t);
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function poly(pts, rp, o) {
    o = o || {};
    let ya = 1e9, yb = -1e9, xa = 1e9, xb = -1e9;
    for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; }
    const cx = (xa + xb) / 2, cy = (ya + yb) / 2, Rb = Math.max(4, Math.hypot(xb - xa, yb - ya) * 0.3);
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, fn = o.fn;
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const sa = Math.round(xs[k]), sb = Math.round(xs[k + 1]) - 1;
        for (let x = Math.max(LO, sa); x <= Math.min(HI, sb); x++) {
          let t;
          if (fn) t = fn(x, y, x - sa, sb - x);
          else {
            t = 0.55 + 0.45 * (((x - cx) * LX + (y - cy) * LY) / Rb) + bias;
            const de = Math.min(x - sa, sb - x);
            if (de < 2) t -= rim * (2 - de) / 2;
          }
          B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
        }
      }
    }
    if (o.ol) for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; line(p[0], p[1], q[0], q[1], o.ol); }
  }
  function line(x1, y1, x2, y2, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++) px(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, c);
  }
  function cr(pts, seg, closed) {
    const r = [], n = pts.length;
    const g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      for (let k = 0; k < seg; k++) {
        const t = k / seg, t2 = t * t, t3 = t2 * t;
        r.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    if (!closed) r.push(pts[n - 1]);
    return r;
  }
  function spark(x, y, r, c, c2) {
    px(x, y, c2 || c);
    for (let i = 1; i <= r; i++) { px(x - i, y, i === r ? c : c2 || c); px(x + i, y, i === r ? c : c2 || c); px(x, y - i, i === r ? c : c2 || c); px(x, y + i, i === r ? c : c2 || c); }
  }
  function rot(x, y, cx, cy, a) { const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = B[i];
      if (c) { out[i] = c; continue; }
      const n = B[i + S] || B[i + 1] || B[i - 1] || B[i - S];
      if (n) out[i] = olc(n);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  const TAU = Math.PI * 2;
  function sm(t) { return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return t < a || t > d ? 0 : t < b ? sm((t - a) / (b - a)) : t <= c ? 1 : sm((d - t) / (d - c)); }

  // ---- mask painting (flat shapes that get one soft bevel together) ----
  const M = new Uint8Array(S * S);
  let mx0 = S, my0 = S, mx1 = 0, my1 = 0;
  function mset(x, y) { M[y * S + x] = 1; if (x < mx0) mx0 = x; if (x > mx1) mx1 = x; if (y < my0) my0 = y; if (y > my1) my1 = y; }
  function mfn(x0, y0, x1, y1, fn) { for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) if (fn(x + 0.5, y + 0.5)) mset(x, y); }
  function mell(cx, cy, rx, ry, a) {
    a = a || 0; const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    mfn(cx - R, cy - R, cx + R, cy + R, (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry; return u * u + v * v <= 1; });
  }
  function mcap(x1, y1, x2, y2, r1, r2, prof) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, R = Math.max(r1, r2) + 1;
    mfn(Math.min(x1, x2) - R, Math.min(y1, y2) - R, Math.max(x1, x2) + R, Math.max(y1, y2) + R, (x, y) => {
      const ax = x - x1, ay = y - y1, s = (ax * ex + ay * ey) / len;
      if (prof && (s < 0 || s > 1)) return false;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc; if (prof) r *= prof(s);
      return Math.hypot(ax - ex * len * sc, ay - ey * len * sc) <= r;
    });
  }
  function mpoly(pts) {
    let ya = 1e9, yb = -1e9; for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; }
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(LO, Math.round(xs[k])); x <= Math.min(HI, Math.round(xs[k + 1]) - 1); x++) mset(x, y);
    }
  }
  function mpaint(rp, o) {
    o = o || {};
    const base = o.base == null ? 0.6 : o.base, kk = o.k == null ? 0.5 : o.k, edge = o.edge == null ? 0.4 : o.edge, dz = o.dz == null ? 0.5 : o.dz, tex = o.tex, S3 = 3 * S, S2 = 2 * S;
    for (let y = my0; y <= my1; y++) for (let x = mx0; x <= mx1; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      const a = M[i - 3], b = M[i + 3], c = M[i - S3] | 0, d = M[i + S3] | 0, e1 = M[i - S2 - 2] | 0, e2 = M[i - S2 + 2] | 0, e3 = M[i + S2 - 2] | 0, e4 = M[i + S2 + 2] | 0;
      const inn = a + b + c + d + e1 + e2 + e3 + e4;
      const nx = (a - b) + 0.6 * ((e1 + e3) - (e2 + e4)), ny = (c - d) + 0.6 * ((e1 + e2) - (e3 + e4));
      let t = base + kk * (nx * LX + ny * LY) / 1.2 - edge * (8 - inn) / 8;
      if (tex) t = tex(x, y, t);
      if (o.keep) { if (!o.only || o.only(x, y)) B[i] = pick(rp, cl(t, 0, 1), x, y, dz); } else B[i] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
    if (!o.keep) mclear();
  }
  function mclear() { for (let y = my0; y <= my1; y++) M.fill(0, y * S + mx0, y * S + mx1 + 1); mx0 = S; my0 = S; mx1 = 0; my1 = 0; }
  // 連なる背骨
  const N = 48;
  const bone = RP("#5b4338", "#a8917a", "#f3e6c8", "#fffaea");
  const boneD = RP("#3a2a2e", "#7d6858", "#c4b094");
  const dark = RP("#1c1220", "#3a2a3a", "#5a4650");
  const disc = RP("#4a3a40", "#8e7a74", "#cdb9a2");
  const OL = C("#2c1c26");
  function speck(x, y, u, v, t) { const h = hn(x * 3, y * 5); return t + (h > 0.86 ? -0.1 : h < 0.1 ? 0.07 : 0) + (sn(x * 0.35, y * 0.5) - 0.5) * 0.1; }
  function scene(f) {
    const ph = f * TAU / N;
    const env = Math.pow(Math.sin(ph / 2), 2);
    const n = 7, pts = [];
    for (let i = 0; i < n; i++) pts.push([82 + 12 * env * Math.sin(2 * ph - i * 0.95), 22 + i * 16.5]);
    for (let i = 0; i < n - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      ell((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 11 + i * 1.1, 4.4, disc, { ol: OL, rim: 0.3 });
    }
    const e = pts[n - 1];
    poly([[e[0] - 12, e[1] + 6], [e[0] + 12, e[1] + 6], [e[0] + 5, e[1] + 23], [e[0] - 5, e[1] + 23]], bone, { ol: OL, rim: 0.3 });
    ell(e[0], e[1] + 14, 3, 1.5, boneD);
    for (let i = 0; i < n; i++) {
      const cx = pts[i][0], cy = pts[i][1], w = 12 + i * 1.3;
      cap(cx - w + 3, cy - 1, cx - w - 11, cy - 2.5, 3.8, 2.4, bone, { ol: OL, tex: speck });
      cap(cx + w - 3, cy - 1, cx + w + 11, cy - 2.5, 3.8, 2.4, bone, { ol: OL, tex: speck });
      ell(cx, cy, w, 6.8, bone, { ol: OL, tex: speck });
      ell(cx, cy + 0.5, w * 0.36, 3.6, dark, { rim: 0 });
      ell(cx - w * 0.45, cy - 3, w * 0.26, 1.6, [bone[6], bone[7]], { dz: 0 });
      px(cx - w * 0.5, cy - 4, bone[7]);
      rect(cx - 1, cy - 8, 3, 2, boneD[3]);
    }
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return spinebone_hi;
},
function(){
const skeletonhand_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const B = new Uint32Array(S * S);
  const LO = 2, HI = S - 3;

  // ---- colour helpers ----
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function pk(r, g, b) { r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b; return (0xff000000 | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0)) >>> 0; }
  function mix(a, b, t) { return pk((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t); }
  function RPN(n, ...hs) { const cs = hs.map(C), r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function RP(...hs) { return RPN(8, ...hs); }
  function shift(rp, dr, dg, db) { return rp.map(c => pk((c & 255) + dr, ((c >> 8) & 255) + dg, ((c >> 16) & 255) + db)); }
  function olc(c) { return pk((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.24 + 5, ((c >> 16) & 255) * 0.3 + 18); }
  const BK = C("#20121e");

  // ---- noise ----
  const NZ = new Uint8Array(65536);
  (function () { let s = 12345; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NZ[i] = s >>> 24; } })();
  function hn(x, y) { return NZ[((y & 255) << 8) | (x & 255)] / 255; }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hn(xi, yi), b = hn(xi + 1, yi), c = hn(xi, yi + 1), d = hn(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(rp, t, x, y, dz) {
    const n = rp.length - 1;
    let i = Math.floor(t * n + 0.5 + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dz);
    return rp[i < 0 ? 0 : i > n ? n : i];
  }
  const LX = -0.5, LY = -0.6, LZ = 0.62;
  function lit(nx, ny, nz) { return cl((nx * LX + ny * LY + nz * LZ + 0.35) / 1.35, 0, 1); }

  // ---- primitives ----
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= LO && x <= HI && y >= LO && y <= HI) B[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = Math.round(y); j < Math.round(y) + h; j++) for (let i = Math.round(x); i < Math.round(x) + w; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) B[j * S + i] = c; }
  function ell(cx, cy, rx, ry, rp, o) {
    o = o || {};
    if (o.ol) ell(cx, cy, rx + 1.1, ry + 1.1, [o.ol], { rot: o.rot });
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a);
    const R = Math.max(rx, ry) + 1;
    const x0 = Math.max(LO, Math.floor(cx - R)), x1 = Math.min(HI, Math.ceil(cx + R));
    const y0 = Math.max(LO, Math.floor(cy - R)), y1 = Math.min(HI, Math.ceil(cy + R));
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.22 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      const d = u * u + v * v;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      let t = lit(u * ca - v * sa, u * sa + v * ca, nz) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, u, v, t);
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, rp, o) {
    o = o || {};
    if (o.ol) cap(x1, y1, x2, y2, r1 + 1.1, r2 + 1.1, [o.ol], { prof: o.prof, flat: o.flat });
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, qx = -ey, qy = ex;
    const R = Math.max(r1, r2) + 1;
    const xa = Math.max(LO, Math.floor(Math.min(x1, x2) - R)), xb = Math.min(HI, Math.ceil(Math.max(x1, x2) + R));
    const ya = Math.max(LO, Math.floor(Math.min(y1, y2) - R)), yb = Math.min(HI, Math.ceil(Math.max(y1, y2) + R));
    const prof = o.prof, flat = o.flat || prof;
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const ax = x + 0.5 - x1, ay = y + 0.5 - y1;
      let s = (ax * ex + ay * ey) / len;
      if (flat && (s < 0 || s > 1)) continue;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc;
      if (prof) r *= prof(s);
      const vx = ax - ex * len * sc, vy = ay - ey * len * sc;
      const dist = Math.hypot(vx, vy);
      if (dist > r) continue;
      const nx = vx / r, ny = vy / r, d = nx * nx + ny * ny;
      let t = lit(nx, ny, Math.sqrt(1 - d)) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, s, (ax * qx + ay * qy) / r, t);
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function poly(pts, rp, o) {
    o = o || {};
    let ya = 1e9, yb = -1e9, xa = 1e9, xb = -1e9;
    for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; }
    const cx = (xa + xb) / 2, cy = (ya + yb) / 2, Rb = Math.max(4, Math.hypot(xb - xa, yb - ya) * 0.3);
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, fn = o.fn;
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const sa = Math.round(xs[k]), sb = Math.round(xs[k + 1]) - 1;
        for (let x = Math.max(LO, sa); x <= Math.min(HI, sb); x++) {
          let t;
          if (fn) t = fn(x, y, x - sa, sb - x);
          else {
            t = 0.55 + 0.45 * (((x - cx) * LX + (y - cy) * LY) / Rb) + bias;
            const de = Math.min(x - sa, sb - x);
            if (de < 2) t -= rim * (2 - de) / 2;
          }
          B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
        }
      }
    }
    if (o.ol) for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; line(p[0], p[1], q[0], q[1], o.ol); }
  }
  function line(x1, y1, x2, y2, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++) px(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, c);
  }
  function cr(pts, seg, closed) {
    const r = [], n = pts.length;
    const g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      for (let k = 0; k < seg; k++) {
        const t = k / seg, t2 = t * t, t3 = t2 * t;
        r.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    if (!closed) r.push(pts[n - 1]);
    return r;
  }
  function spark(x, y, r, c, c2) {
    px(x, y, c2 || c);
    for (let i = 1; i <= r; i++) { px(x - i, y, i === r ? c : c2 || c); px(x + i, y, i === r ? c : c2 || c); px(x, y - i, i === r ? c : c2 || c); px(x, y + i, i === r ? c : c2 || c); }
  }
  function rot(x, y, cx, cy, a) { const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = B[i];
      if (c) { out[i] = c; continue; }
      const n = B[i + S] || B[i + 1] || B[i - 1] || B[i - S];
      if (n) out[i] = olc(n);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  const TAU = Math.PI * 2;
  function sm(t) { return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return t < a || t > d ? 0 : t < b ? sm((t - a) / (b - a)) : t <= c ? 1 : sm((d - t) / (d - c)); }

  // ---- mask painting (flat shapes that get one soft bevel together) ----
  const M = new Uint8Array(S * S);
  let mx0 = S, my0 = S, mx1 = 0, my1 = 0;
  function mset(x, y) { M[y * S + x] = 1; if (x < mx0) mx0 = x; if (x > mx1) mx1 = x; if (y < my0) my0 = y; if (y > my1) my1 = y; }
  function mfn(x0, y0, x1, y1, fn) { for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) if (fn(x + 0.5, y + 0.5)) mset(x, y); }
  function mell(cx, cy, rx, ry, a) {
    a = a || 0; const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    mfn(cx - R, cy - R, cx + R, cy + R, (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry; return u * u + v * v <= 1; });
  }
  function mcap(x1, y1, x2, y2, r1, r2, prof) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, R = Math.max(r1, r2) + 1;
    mfn(Math.min(x1, x2) - R, Math.min(y1, y2) - R, Math.max(x1, x2) + R, Math.max(y1, y2) + R, (x, y) => {
      const ax = x - x1, ay = y - y1, s = (ax * ex + ay * ey) / len;
      if (prof && (s < 0 || s > 1)) return false;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc; if (prof) r *= prof(s);
      return Math.hypot(ax - ex * len * sc, ay - ey * len * sc) <= r;
    });
  }
  function mpoly(pts) {
    let ya = 1e9, yb = -1e9; for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; }
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(LO, Math.round(xs[k])); x <= Math.min(HI, Math.round(xs[k + 1]) - 1); x++) mset(x, y);
    }
  }
  function mpaint(rp, o) {
    o = o || {};
    const base = o.base == null ? 0.6 : o.base, kk = o.k == null ? 0.5 : o.k, edge = o.edge == null ? 0.4 : o.edge, dz = o.dz == null ? 0.5 : o.dz, tex = o.tex, S3 = 3 * S, S2 = 2 * S;
    for (let y = my0; y <= my1; y++) for (let x = mx0; x <= mx1; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      const a = M[i - 3], b = M[i + 3], c = M[i - S3] | 0, d = M[i + S3] | 0, e1 = M[i - S2 - 2] | 0, e2 = M[i - S2 + 2] | 0, e3 = M[i + S2 - 2] | 0, e4 = M[i + S2 + 2] | 0;
      const inn = a + b + c + d + e1 + e2 + e3 + e4;
      const nx = (a - b) + 0.6 * ((e1 + e3) - (e2 + e4)), ny = (c - d) + 0.6 * ((e1 + e2) - (e3 + e4));
      let t = base + kk * (nx * LX + ny * LY) / 1.2 - edge * (8 - inn) / 8;
      if (tex) t = tex(x, y, t);
      if (o.keep) { if (!o.only || o.only(x, y)) B[i] = pick(rp, cl(t, 0, 1), x, y, dz); } else B[i] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
    if (!o.keep) mclear();
  }
  function mclear() { for (let y = my0; y <= my1; y++) M.fill(0, y * S + mx0, y * S + mx1 + 1); mx0 = S; my0 = S; mx1 = 0; my1 = 0; }
  // ガイコツの手
  const N = 48, Z = 2.4;
  const bone = RP("#4e382f", "#a58f78", "#f1e4c6", "#fffaea");
  const boneD = RP("#33242a", "#7a6556", "#bfab90", "#e8d9b9");
  const OL = C("#2c1c26");
  function speck(x, y, u, v, t) { const h = hn(x * 3, y * 5); return t + (h > 0.88 ? -0.1 : h < 0.08 ? 0.07 : 0) + (sn(x * 0.4, y * 0.4) - 0.5) * 0.1; }
  const dumb = s => 0.8 + 0.4 * Math.pow(Math.abs(2 * s - 1), 2.4);
  const fingers = [
    { x: 46, y: 49, th: 0.95, L: [8, 6.5, 5.5], r: 1.9, s: -1, k: 0 },
    { x: 41, y: 38, th: 0.2, L: [9.5, 7.5, 6], r: 1.7, s: -1, k: 1 },
    { x: 35.5, y: 36.5, th: 0.02, L: [11, 8.5, 7], r: 1.8, s: -1, k: 2 },
    { x: 30, y: 37, th: -0.16, L: [10, 8, 6.5], r: 1.7, s: 1, k: 3 },
    { x: 24.5, y: 40, th: -0.36, L: [8, 6, 5], r: 1.6, s: 1, k: 4 }
  ];
  const bend = [0.8, 1.2, 0.95];
  function scene(f) {
    const t = f / N, ph = t * TAU, wa = 0.06 * Math.sin(ph);
    const T = (x, y) => rot(x * Z, y * Z, 34 * Z, 56 * Z, wa);
    // 前腕の骨
    let a = T(30, 55), b = T(29.5, 60.2);
    cap(a[0], a[1], b[0], b[1], 2.4 * Z, 2.7 * Z, bone, { prof: dumb, ol: OL, tex: speck });
    a = T(39, 55); b = T(39.5, 60.2);
    cap(a[0], a[1], b[0], b[1], 2.2 * Z, 2.5 * Z, bone, { prof: dumb, ol: OL, tex: speck });
    // 手根骨
    for (const c of [[26, 55, 3.4, 2.4], [34.5, 55.5, 3.8, 2.6], [43, 55, 3.4, 2.4]]) { const p = T(c[0], c[1]); ell(p[0], p[1], c[2] * Z, c[3] * Z, bone, { ol: OL, tex: speck }); }
    // 中手骨（てのひら）
    const base = [T(30, 53)[0], T(30, 53)[1]];
    const knuck = [[24, 41], [29.5, 38.5], [35.5, 37.5], [41.5, 39.5]];
    const root = [[27, 53], [32, 53], [37, 53], [42, 53]];
    // 手のひらの暗い背景（骨の間のすき間）
    const pp = [T(22, 41), T(47, 41), T(46, 54), T(23, 54)].map(p => [p[0], p[1]]);
    poly(pp, boneD, { rim: 0.4, ol: OL });
    for (let i = 0; i < 4; i++) {
      const p = T(root[i][0], root[i][1]), q = T(knuck[i][0], knuck[i][1]);
      cap(p[0], p[1], q[0], q[1], 2.1 * Z, 1.9 * Z, bone, { prof: dumb, ol: OL, tex: speck });
    }
    for (const c of [[26, 55, 3.4, 2.4], [34.5, 55.5, 3.8, 2.6], [43, 55, 3.4, 2.4]]) { const p = T(c[0], c[1]); ell(p[0], p[1], c[2] * Z * 0.9, c[3] * Z * 0.9, bone, { ol: OL, tex: speck }); }
    // 指（親指→小指の順にカタカタ）
    for (const fg of fingers) {
      const x = (((t - 0.07 * fg.k) % 1) + 1) % 1;
      const c = x < 0.5 ? Math.pow(Math.sin(x * TAU), 0.7) * 0.9 : 0;
      let ang = fg.th, px0 = fg.x, py0 = fg.y;
      const jn = [];
      for (let i = 0; i < 3; i++) {
        ang += fg.s * c * bend[i];
        const nx = px0 + fg.L[i] * Math.sin(ang), ny = py0 - fg.L[i] * Math.cos(ang);
        const r = fg.r * (1 - i * 0.1);
        const p = T(px0, py0), q = T(nx, ny);
        cap(p[0], p[1], q[0], q[1], r * Z, r * 0.9 * Z, bone, { prof: dumb, ol: OL, tex: speck });
        jn.push([q[0], q[1], r]);
        px0 = nx; py0 = ny;
      }
      jn.forEach((j, i) => ell(j[0], j[1], (j[2] + (i < 2 ? 0.7 : 0.2)) * Z, (j[2] + (i < 2 ? 0.7 : 0.2)) * Z, bone, { ol: OL, tex: speck }));
    }
    const g = T(24, 43); px(g[0], g[1], bone[7]); px(g[0] + 1, g[1], bone[7]);
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return skeletonhand_hi;
},
function(){
const barefootprint_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const B = new Uint32Array(S * S);
  const LO = 2, HI = S - 3;

  // ---- colour helpers ----
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function pk(r, g, b) { r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b; return (0xff000000 | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0)) >>> 0; }
  function mix(a, b, t) { return pk((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t); }
  function RPN(n, ...hs) { const cs = hs.map(C), r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function RP(...hs) { return RPN(8, ...hs); }
  function shift(rp, dr, dg, db) { return rp.map(c => pk((c & 255) + dr, ((c >> 8) & 255) + dg, ((c >> 16) & 255) + db)); }
  function olc(c) { return pk((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.24 + 5, ((c >> 16) & 255) * 0.3 + 18); }
  const BK = C("#20121e");

  // ---- noise ----
  const NZ = new Uint8Array(65536);
  (function () { let s = 12345; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NZ[i] = s >>> 24; } })();
  function hn(x, y) { return NZ[((y & 255) << 8) | (x & 255)] / 255; }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hn(xi, yi), b = hn(xi + 1, yi), c = hn(xi, yi + 1), d = hn(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(rp, t, x, y, dz) {
    const n = rp.length - 1;
    let i = Math.floor(t * n + 0.5 + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dz);
    return rp[i < 0 ? 0 : i > n ? n : i];
  }
  const LX = -0.5, LY = -0.6, LZ = 0.62;
  function lit(nx, ny, nz) { return cl((nx * LX + ny * LY + nz * LZ + 0.35) / 1.35, 0, 1); }

  // ---- primitives ----
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= LO && x <= HI && y >= LO && y <= HI) B[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = Math.round(y); j < Math.round(y) + h; j++) for (let i = Math.round(x); i < Math.round(x) + w; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) B[j * S + i] = c; }
  function ell(cx, cy, rx, ry, rp, o) {
    o = o || {};
    if (o.ol) ell(cx, cy, rx + 1.1, ry + 1.1, [o.ol], { rot: o.rot });
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a);
    const R = Math.max(rx, ry) + 1;
    const x0 = Math.max(LO, Math.floor(cx - R)), x1 = Math.min(HI, Math.ceil(cx + R));
    const y0 = Math.max(LO, Math.floor(cy - R)), y1 = Math.min(HI, Math.ceil(cy + R));
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.22 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      const d = u * u + v * v;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      let t = lit(u * ca - v * sa, u * sa + v * ca, nz) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, u, v, t);
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, rp, o) {
    o = o || {};
    if (o.ol) cap(x1, y1, x2, y2, r1 + 1.1, r2 + 1.1, [o.ol], { prof: o.prof, flat: o.flat });
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, qx = -ey, qy = ex;
    const R = Math.max(r1, r2) + 1;
    const xa = Math.max(LO, Math.floor(Math.min(x1, x2) - R)), xb = Math.min(HI, Math.ceil(Math.max(x1, x2) + R));
    const ya = Math.max(LO, Math.floor(Math.min(y1, y2) - R)), yb = Math.min(HI, Math.ceil(Math.max(y1, y2) + R));
    const prof = o.prof, flat = o.flat || prof;
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const ax = x + 0.5 - x1, ay = y + 0.5 - y1;
      let s = (ax * ex + ay * ey) / len;
      if (flat && (s < 0 || s > 1)) continue;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc;
      if (prof) r *= prof(s);
      const vx = ax - ex * len * sc, vy = ay - ey * len * sc;
      const dist = Math.hypot(vx, vy);
      if (dist > r) continue;
      const nx = vx / r, ny = vy / r, d = nx * nx + ny * ny;
      let t = lit(nx, ny, Math.sqrt(1 - d)) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, s, (ax * qx + ay * qy) / r, t);
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function poly(pts, rp, o) {
    o = o || {};
    let ya = 1e9, yb = -1e9, xa = 1e9, xb = -1e9;
    for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; }
    const cx = (xa + xb) / 2, cy = (ya + yb) / 2, Rb = Math.max(4, Math.hypot(xb - xa, yb - ya) * 0.3);
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, fn = o.fn;
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const sa = Math.round(xs[k]), sb = Math.round(xs[k + 1]) - 1;
        for (let x = Math.max(LO, sa); x <= Math.min(HI, sb); x++) {
          let t;
          if (fn) t = fn(x, y, x - sa, sb - x);
          else {
            t = 0.55 + 0.45 * (((x - cx) * LX + (y - cy) * LY) / Rb) + bias;
            const de = Math.min(x - sa, sb - x);
            if (de < 2) t -= rim * (2 - de) / 2;
          }
          B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
        }
      }
    }
    if (o.ol) for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; line(p[0], p[1], q[0], q[1], o.ol); }
  }
  function line(x1, y1, x2, y2, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++) px(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, c);
  }
  function cr(pts, seg, closed) {
    const r = [], n = pts.length;
    const g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      for (let k = 0; k < seg; k++) {
        const t = k / seg, t2 = t * t, t3 = t2 * t;
        r.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    if (!closed) r.push(pts[n - 1]);
    return r;
  }
  function spark(x, y, r, c, c2) {
    px(x, y, c2 || c);
    for (let i = 1; i <= r; i++) { px(x - i, y, i === r ? c : c2 || c); px(x + i, y, i === r ? c : c2 || c); px(x, y - i, i === r ? c : c2 || c); px(x, y + i, i === r ? c : c2 || c); }
  }
  function rot(x, y, cx, cy, a) { const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = B[i];
      if (c) { out[i] = c; continue; }
      const n = B[i + S] || B[i + 1] || B[i - 1] || B[i - S];
      if (n) out[i] = olc(n);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  const TAU = Math.PI * 2;
  function sm(t) { return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return t < a || t > d ? 0 : t < b ? sm((t - a) / (b - a)) : t <= c ? 1 : sm((d - t) / (d - c)); }

  // ---- mask painting (flat shapes that get one soft bevel together) ----
  const M = new Uint8Array(S * S);
  let mx0 = S, my0 = S, mx1 = 0, my1 = 0;
  function mset(x, y) { M[y * S + x] = 1; if (x < mx0) mx0 = x; if (x > mx1) mx1 = x; if (y < my0) my0 = y; if (y > my1) my1 = y; }
  function mfn(x0, y0, x1, y1, fn) { for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) if (fn(x + 0.5, y + 0.5)) mset(x, y); }
  function mell(cx, cy, rx, ry, a) {
    a = a || 0; const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    mfn(cx - R, cy - R, cx + R, cy + R, (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry; return u * u + v * v <= 1; });
  }
  function mcap(x1, y1, x2, y2, r1, r2, prof) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, R = Math.max(r1, r2) + 1;
    mfn(Math.min(x1, x2) - R, Math.min(y1, y2) - R, Math.max(x1, x2) + R, Math.max(y1, y2) + R, (x, y) => {
      const ax = x - x1, ay = y - y1, s = (ax * ex + ay * ey) / len;
      if (prof && (s < 0 || s > 1)) return false;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc; if (prof) r *= prof(s);
      return Math.hypot(ax - ex * len * sc, ay - ey * len * sc) <= r;
    });
  }
  function mpoly(pts) {
    let ya = 1e9, yb = -1e9; for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; }
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(LO, Math.round(xs[k])); x <= Math.min(HI, Math.round(xs[k + 1]) - 1); x++) mset(x, y);
    }
  }
  function mpaint(rp, o) {
    o = o || {};
    const base = o.base == null ? 0.6 : o.base, kk = o.k == null ? 0.5 : o.k, edge = o.edge == null ? 0.4 : o.edge, dz = o.dz == null ? 0.5 : o.dz, tex = o.tex, S3 = 3 * S, S2 = 2 * S;
    for (let y = my0; y <= my1; y++) for (let x = mx0; x <= mx1; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      const a = M[i - 3], b = M[i + 3], c = M[i - S3] | 0, d = M[i + S3] | 0, e1 = M[i - S2 - 2] | 0, e2 = M[i - S2 + 2] | 0, e3 = M[i + S2 - 2] | 0, e4 = M[i + S2 + 2] | 0;
      const inn = a + b + c + d + e1 + e2 + e3 + e4;
      const nx = (a - b) + 0.6 * ((e1 + e3) - (e2 + e4)), ny = (c - d) + 0.6 * ((e1 + e2) - (e3 + e4));
      let t = base + kk * (nx * LX + ny * LY) / 1.2 - edge * (8 - inn) / 8;
      if (tex) t = tex(x, y, t);
      if (o.keep) { if (!o.only || o.only(x, y)) B[i] = pick(rp, cl(t, 0, 1), x, y, dz); } else B[i] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
    if (!o.keep) mclear();
  }
  function mclear() { for (let y = my0; y <= my1; y++) M.fill(0, y * S + mx0, y * S + mx1 + 1); mx0 = S; my0 = S; mx1 = 0; my1 = 0; }
  // 裸足の足跡
  const N = 48, Z = 2.4;
  const sandA = RPN(6, "#a78f66", "#d2bd92", "#f3e6c4");
  const sandB = RPN(6, "#7d6238", "#b8985f", "#e6cf9c");
  const sandC = RPN(6, "#5a4222", "#94703a", "#cfae70");
  const ramps = [sandA, sandB, sandC];
  const blobs = [[6.4, 3.6, 2.5, 2.7], [2.0, 1.8, 1.9, 2.2], [-1.2, 2.4, 1.7, 1.9], [-4.1, 4.0, 1.6, 1.8], [-6.7, 6.4, 1.4, 1.6],
    [0, 14, 7.6, 5.6], [-2, 19.5, 4.6, 4.6], [-1, 24.5, 5.2, 4.4]];
  // 足型の「へこみ」を最初に計算しておく
  function build(cx, ty, m) {
    const fld = new Float32Array(S * S), list = [];
    const F = (x, y) => {
      let s = 0;
      for (const b of blobs) {
        const dx = (x - (cx + m * b[0] * Z)) / (b[2] * Z), dy = (y - (ty * Z + b[1] * Z)) / (b[3] * Z), d = dx * dx + dy * dy;
        if (d < 1) s = Math.max(s, 1 - d);
        if (d < 1.15 && b[0] < 0 || d < 1.15 && b[1] > 6) s = Math.max(s, 0);
      }
      return s;
    };
    const x0 = Math.max(LO + 2, Math.floor(cx - 20 * Z)), x1 = Math.min(HI - 2, Math.ceil(cx + 20 * Z));
    const y0 = Math.max(LO + 2, Math.floor(ty * Z - 8)), y1 = Math.min(HI - 2, Math.ceil(ty * Z + 31 * Z));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) fld[y * S + x] = F(x + 0.5, y + 0.5);
    for (let y = y0 + 1; y < y1; y++) for (let x = x0 + 1; x < x1; x++) {
      const i = y * S + x, v = fld[i];
      if (v <= 0.02) continue;
      const gx = fld[i + 1] - fld[i - 1], gy = fld[i + S] - fld[i - S];
      const t = cl(0.55 + (gx * LX + gy * LY) * -2.2 - (v < 0.2 ? (0.2 - v) * 1.2 : 0) + (sn(x * 0.5, y * 0.5) - 0.5) * 0.12, 0, 1);
      list.push([i, t, v < 0.12]);
    }
    return list;
  }
  const footL = build(22 * Z + 1, 6, 1), footR = build(45 * Z, 29, -1);
  function lev(u) { u = ((u % N) + N) % N; return u < 4 ? 0 : u < 8 ? 1 : u < 22 ? 2 : u < 27 ? 1 : 0; }
  function paint(list, rp, deep) {
    for (const e of list) {
      const i = e[0], x = i % S, y = (i / S) | 0;
      let t = e[1];
      const h = hn(x * 7, y * 3);
      if (h > 0.93) t += 0.2; else if (h < 0.05) t -= 0.16;
      B[i] = pick(rp, cl(t, 0, 1), x, y, 0.45);
    }
  }
  function scene(f) {
    const l0 = lev(f), r0 = lev(f - 8);
    paint(footL, ramps[l0]);
    paint(footR, ramps[r0]);
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return barefootprint_hi;
},
function(){
const handprint_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const B = new Uint32Array(S * S);
  const LO = 2, HI = S - 3;

  // ---- colour helpers ----
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function pk(r, g, b) { r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b; return (0xff000000 | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0)) >>> 0; }
  function mix(a, b, t) { return pk((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t); }
  function RPN(n, ...hs) { const cs = hs.map(C), r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function RP(...hs) { return RPN(8, ...hs); }
  function shift(rp, dr, dg, db) { return rp.map(c => pk((c & 255) + dr, ((c >> 8) & 255) + dg, ((c >> 16) & 255) + db)); }
  function olc(c) { return pk((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.24 + 5, ((c >> 16) & 255) * 0.3 + 18); }
  const BK = C("#20121e");

  // ---- noise ----
  const NZ = new Uint8Array(65536);
  (function () { let s = 12345; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NZ[i] = s >>> 24; } })();
  function hn(x, y) { return NZ[((y & 255) << 8) | (x & 255)] / 255; }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hn(xi, yi), b = hn(xi + 1, yi), c = hn(xi, yi + 1), d = hn(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(rp, t, x, y, dz) {
    const n = rp.length - 1;
    let i = Math.floor(t * n + 0.5 + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dz);
    return rp[i < 0 ? 0 : i > n ? n : i];
  }
  const LX = -0.5, LY = -0.6, LZ = 0.62;
  function lit(nx, ny, nz) { return cl((nx * LX + ny * LY + nz * LZ + 0.35) / 1.35, 0, 1); }

  // ---- primitives ----
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= LO && x <= HI && y >= LO && y <= HI) B[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = Math.round(y); j < Math.round(y) + h; j++) for (let i = Math.round(x); i < Math.round(x) + w; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) B[j * S + i] = c; }
  function ell(cx, cy, rx, ry, rp, o) {
    o = o || {};
    if (o.ol) ell(cx, cy, rx + 1.1, ry + 1.1, [o.ol], { rot: o.rot });
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a);
    const R = Math.max(rx, ry) + 1;
    const x0 = Math.max(LO, Math.floor(cx - R)), x1 = Math.min(HI, Math.ceil(cx + R));
    const y0 = Math.max(LO, Math.floor(cy - R)), y1 = Math.min(HI, Math.ceil(cy + R));
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.22 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      const d = u * u + v * v;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      let t = lit(u * ca - v * sa, u * sa + v * ca, nz) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, u, v, t);
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, rp, o) {
    o = o || {};
    if (o.ol) cap(x1, y1, x2, y2, r1 + 1.1, r2 + 1.1, [o.ol], { prof: o.prof, flat: o.flat });
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, qx = -ey, qy = ex;
    const R = Math.max(r1, r2) + 1;
    const xa = Math.max(LO, Math.floor(Math.min(x1, x2) - R)), xb = Math.min(HI, Math.ceil(Math.max(x1, x2) + R));
    const ya = Math.max(LO, Math.floor(Math.min(y1, y2) - R)), yb = Math.min(HI, Math.ceil(Math.max(y1, y2) + R));
    const prof = o.prof, flat = o.flat || prof;
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const ax = x + 0.5 - x1, ay = y + 0.5 - y1;
      let s = (ax * ex + ay * ey) / len;
      if (flat && (s < 0 || s > 1)) continue;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc;
      if (prof) r *= prof(s);
      const vx = ax - ex * len * sc, vy = ay - ey * len * sc;
      const dist = Math.hypot(vx, vy);
      if (dist > r) continue;
      const nx = vx / r, ny = vy / r, d = nx * nx + ny * ny;
      let t = lit(nx, ny, Math.sqrt(1 - d)) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, s, (ax * qx + ay * qy) / r, t);
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function poly(pts, rp, o) {
    o = o || {};
    let ya = 1e9, yb = -1e9, xa = 1e9, xb = -1e9;
    for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; }
    const cx = (xa + xb) / 2, cy = (ya + yb) / 2, Rb = Math.max(4, Math.hypot(xb - xa, yb - ya) * 0.3);
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, fn = o.fn;
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const sa = Math.round(xs[k]), sb = Math.round(xs[k + 1]) - 1;
        for (let x = Math.max(LO, sa); x <= Math.min(HI, sb); x++) {
          let t;
          if (fn) t = fn(x, y, x - sa, sb - x);
          else {
            t = 0.55 + 0.45 * (((x - cx) * LX + (y - cy) * LY) / Rb) + bias;
            const de = Math.min(x - sa, sb - x);
            if (de < 2) t -= rim * (2 - de) / 2;
          }
          B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
        }
      }
    }
    if (o.ol) for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; line(p[0], p[1], q[0], q[1], o.ol); }
  }
  function line(x1, y1, x2, y2, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++) px(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, c);
  }
  function cr(pts, seg, closed) {
    const r = [], n = pts.length;
    const g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      for (let k = 0; k < seg; k++) {
        const t = k / seg, t2 = t * t, t3 = t2 * t;
        r.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    if (!closed) r.push(pts[n - 1]);
    return r;
  }
  function spark(x, y, r, c, c2) {
    px(x, y, c2 || c);
    for (let i = 1; i <= r; i++) { px(x - i, y, i === r ? c : c2 || c); px(x + i, y, i === r ? c : c2 || c); px(x, y - i, i === r ? c : c2 || c); px(x, y + i, i === r ? c : c2 || c); }
  }
  function rot(x, y, cx, cy, a) { const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = B[i];
      if (c) { out[i] = c; continue; }
      const n = B[i + S] || B[i + 1] || B[i - 1] || B[i - S];
      if (n) out[i] = olc(n);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  const TAU = Math.PI * 2;
  function sm(t) { return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return t < a || t > d ? 0 : t < b ? sm((t - a) / (b - a)) : t <= c ? 1 : sm((d - t) / (d - c)); }

  // ---- mask painting (flat shapes that get one soft bevel together) ----
  const M = new Uint8Array(S * S);
  let mx0 = S, my0 = S, mx1 = 0, my1 = 0;
  function mset(x, y) { M[y * S + x] = 1; if (x < mx0) mx0 = x; if (x > mx1) mx1 = x; if (y < my0) my0 = y; if (y > my1) my1 = y; }
  function mfn(x0, y0, x1, y1, fn) { for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) if (fn(x + 0.5, y + 0.5)) mset(x, y); }
  function mell(cx, cy, rx, ry, a) {
    a = a || 0; const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    mfn(cx - R, cy - R, cx + R, cy + R, (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry; return u * u + v * v <= 1; });
  }
  function mcap(x1, y1, x2, y2, r1, r2, prof) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, R = Math.max(r1, r2) + 1;
    mfn(Math.min(x1, x2) - R, Math.min(y1, y2) - R, Math.max(x1, x2) + R, Math.max(y1, y2) + R, (x, y) => {
      const ax = x - x1, ay = y - y1, s = (ax * ex + ay * ey) / len;
      if (prof && (s < 0 || s > 1)) return false;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc; if (prof) r *= prof(s);
      return Math.hypot(ax - ex * len * sc, ay - ey * len * sc) <= r;
    });
  }
  function mpoly(pts) {
    let ya = 1e9, yb = -1e9; for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; }
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(LO, Math.round(xs[k])); x <= Math.min(HI, Math.round(xs[k + 1]) - 1); x++) mset(x, y);
    }
  }
  function mpaint(rp, o) {
    o = o || {};
    const base = o.base == null ? 0.6 : o.base, kk = o.k == null ? 0.5 : o.k, edge = o.edge == null ? 0.4 : o.edge, dz = o.dz == null ? 0.5 : o.dz, tex = o.tex, S3 = 3 * S, S2 = 2 * S;
    for (let y = my0; y <= my1; y++) for (let x = mx0; x <= mx1; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      const a = M[i - 3], b = M[i + 3], c = M[i - S3] | 0, d = M[i + S3] | 0, e1 = M[i - S2 - 2] | 0, e2 = M[i - S2 + 2] | 0, e3 = M[i + S2 - 2] | 0, e4 = M[i + S2 + 2] | 0;
      const inn = a + b + c + d + e1 + e2 + e3 + e4;
      const nx = (a - b) + 0.6 * ((e1 + e3) - (e2 + e4)), ny = (c - d) + 0.6 * ((e1 + e2) - (e3 + e4));
      let t = base + kk * (nx * LX + ny * LY) / 1.2 - edge * (8 - inn) / 8;
      if (tex) t = tex(x, y, t);
      if (o.keep) { if (!o.only || o.only(x, y)) B[i] = pick(rp, cl(t, 0, 1), x, y, dz); } else B[i] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
    if (!o.keep) mclear();
  }
  function mclear() { for (let y = my0; y <= my1; y++) M.fill(0, y * S + mx0, y * S + mx1 + 1); mx0 = S; my0 = S; mx1 = 0; my1 = 0; }
  // 鮮やかな手形
  const N = 48, Z = 2.4;
  const ink = RP("#6e0c1c", "#c01e26", "#ee5a34", "#ffb77e");
  const inkD = RPN(6, "#4a0816", "#8c1220", "#c82c28");
  const OL = C("#3a0a16");
  const bump = (u, w) => { const d = Math.abs(((u + 100.5) % 1) - 0.5); return d < w ? Math.cos(d / w * Math.PI / 2) : 0; };
  const fingers = [[[24, 45], [8, 38], 4.4], [[28, 33], [23, 13], 3.9], [[34, 31], [34, 9], 4.0], [[40, 33], [45, 13], 3.9], [[46, 38], [56, 24], 3.4]];
  const splat = [[12, 12, 0], [56, 10, 0.02], [60, 40, 0.04], [8, 58, 0.03], [50, 58, 0.01], [18, 62, 0.05], [62, 54, 0.06]];
  function scene(f) {
    const t = f / N, k = bump(t, 0.2), s = 0.93 + 0.1 * k;
    const P = (x, y) => [(34 + (x - 34) * s) * Z, (38 + (y - 38) * s) * Z - 4];
    const R = v => v * s * Z;
    const pc = P(34, 43);
    mell(pc[0], pc[1], R(13.5), R(12));
    for (const fg of fingers) { const a = P(fg[0][0], fg[0][1]), b = P(fg[1][0], fg[1][1]); mcap(a[0], a[1], b[0], b[1], R(fg[2]), R(fg[2] * 0.92)); }
    // まず外周の暗い縁、その上に本体
    mpaint(ink, { base: 0.66, k: 0.55, edge: 0.55, keep: true, tex: (x, y, tt) => tt + (sn(x * 0.18, y * 0.7) - 0.5) * 0.14 + (hn(x * 5, y * 3) > 0.95 ? 0.1 : 0) });
    mclear();
    // 手のしわ・指の付け根
    for (const c of [[27, 38, 31, 41], [35, 36, 35, 40], [42, 38, 38, 41], [22, 47, 30, 49], [30, 50, 40, 49]]) { const a = P(c[0], c[1]), b = P(c[2], c[3]); cap(a[0], a[1], b[0], b[1], 1.1, 0.8, inkD, { rim: 0, dz: 0 }); }
    // 濡れた艶
    let h = P(26, 46); ell(h[0], h[1], R(2.0), R(3.0), [ink[5], ink[6], ink[7]], { dz: 0, rim: 0 });
    h = P(30, 17); ell(h[0], h[1], R(1.1), R(3.2), [ink[5], ink[6]], { dz: 0, rim: 0 });
    h = P(40, 22); ell(h[0], h[1], R(0.9), R(2.6), [ink[5], ink[6]], { dz: 0, rim: 0 });
    // しぶき
    for (const q of splat) {
      const kk = bump(t - 0.03 - q[2], 0.24);
      if (kk > 0.25) { const rr = kk > 0.6 ? 3 : 2; ell(q[0] * Z, q[1] * Z - 3, rr, rr, ink, { dz: 0.2 }); }
    }
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return handprint_hi;
},
function(){
const angervein_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const B = new Uint32Array(S * S);
  const LO = 2, HI = S - 3;

  // ---- colour helpers ----
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function pk(r, g, b) { r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b; return (0xff000000 | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0)) >>> 0; }
  function mix(a, b, t) { return pk((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t); }
  function RPN(n, ...hs) { const cs = hs.map(C), r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function RP(...hs) { return RPN(8, ...hs); }
  function shift(rp, dr, dg, db) { return rp.map(c => pk((c & 255) + dr, ((c >> 8) & 255) + dg, ((c >> 16) & 255) + db)); }
  function olc(c) { return pk((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.24 + 5, ((c >> 16) & 255) * 0.3 + 18); }
  const BK = C("#20121e");

  // ---- noise ----
  const NZ = new Uint8Array(65536);
  (function () { let s = 12345; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NZ[i] = s >>> 24; } })();
  function hn(x, y) { return NZ[((y & 255) << 8) | (x & 255)] / 255; }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hn(xi, yi), b = hn(xi + 1, yi), c = hn(xi, yi + 1), d = hn(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(rp, t, x, y, dz) {
    const n = rp.length - 1;
    let i = Math.floor(t * n + 0.5 + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dz);
    return rp[i < 0 ? 0 : i > n ? n : i];
  }
  const LX = -0.5, LY = -0.6, LZ = 0.62;
  function lit(nx, ny, nz) { return cl((nx * LX + ny * LY + nz * LZ + 0.35) / 1.35, 0, 1); }

  // ---- primitives ----
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= LO && x <= HI && y >= LO && y <= HI) B[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = Math.round(y); j < Math.round(y) + h; j++) for (let i = Math.round(x); i < Math.round(x) + w; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) B[j * S + i] = c; }
  function ell(cx, cy, rx, ry, rp, o) {
    o = o || {};
    if (o.ol) ell(cx, cy, rx + 1.1, ry + 1.1, [o.ol], { rot: o.rot });
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a);
    const R = Math.max(rx, ry) + 1;
    const x0 = Math.max(LO, Math.floor(cx - R)), x1 = Math.min(HI, Math.ceil(cx + R));
    const y0 = Math.max(LO, Math.floor(cy - R)), y1 = Math.min(HI, Math.ceil(cy + R));
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.22 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      const d = u * u + v * v;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      let t = lit(u * ca - v * sa, u * sa + v * ca, nz) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, u, v, t);
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, rp, o) {
    o = o || {};
    if (o.ol) cap(x1, y1, x2, y2, r1 + 1.1, r2 + 1.1, [o.ol], { prof: o.prof, flat: o.flat });
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, qx = -ey, qy = ex;
    const R = Math.max(r1, r2) + 1;
    const xa = Math.max(LO, Math.floor(Math.min(x1, x2) - R)), xb = Math.min(HI, Math.ceil(Math.max(x1, x2) + R));
    const ya = Math.max(LO, Math.floor(Math.min(y1, y2) - R)), yb = Math.min(HI, Math.ceil(Math.max(y1, y2) + R));
    const prof = o.prof, flat = o.flat || prof;
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const ax = x + 0.5 - x1, ay = y + 0.5 - y1;
      let s = (ax * ex + ay * ey) / len;
      if (flat && (s < 0 || s > 1)) continue;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc;
      if (prof) r *= prof(s);
      const vx = ax - ex * len * sc, vy = ay - ey * len * sc;
      const dist = Math.hypot(vx, vy);
      if (dist > r) continue;
      const nx = vx / r, ny = vy / r, d = nx * nx + ny * ny;
      let t = lit(nx, ny, Math.sqrt(1 - d)) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, s, (ax * qx + ay * qy) / r, t);
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function poly(pts, rp, o) {
    o = o || {};
    let ya = 1e9, yb = -1e9, xa = 1e9, xb = -1e9;
    for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; }
    const cx = (xa + xb) / 2, cy = (ya + yb) / 2, Rb = Math.max(4, Math.hypot(xb - xa, yb - ya) * 0.3);
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, fn = o.fn;
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const sa = Math.round(xs[k]), sb = Math.round(xs[k + 1]) - 1;
        for (let x = Math.max(LO, sa); x <= Math.min(HI, sb); x++) {
          let t;
          if (fn) t = fn(x, y, x - sa, sb - x);
          else {
            t = 0.55 + 0.45 * (((x - cx) * LX + (y - cy) * LY) / Rb) + bias;
            const de = Math.min(x - sa, sb - x);
            if (de < 2) t -= rim * (2 - de) / 2;
          }
          B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
        }
      }
    }
    if (o.ol) for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; line(p[0], p[1], q[0], q[1], o.ol); }
  }
  function line(x1, y1, x2, y2, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++) px(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, c);
  }
  function cr(pts, seg, closed) {
    const r = [], n = pts.length;
    const g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      for (let k = 0; k < seg; k++) {
        const t = k / seg, t2 = t * t, t3 = t2 * t;
        r.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    if (!closed) r.push(pts[n - 1]);
    return r;
  }
  function spark(x, y, r, c, c2) {
    px(x, y, c2 || c);
    for (let i = 1; i <= r; i++) { px(x - i, y, i === r ? c : c2 || c); px(x + i, y, i === r ? c : c2 || c); px(x, y - i, i === r ? c : c2 || c); px(x, y + i, i === r ? c : c2 || c); }
  }
  function rot(x, y, cx, cy, a) { const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = B[i];
      if (c) { out[i] = c; continue; }
      const n = B[i + S] || B[i + 1] || B[i - 1] || B[i - S];
      if (n) out[i] = olc(n);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  const TAU = Math.PI * 2;
  function sm(t) { return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return t < a || t > d ? 0 : t < b ? sm((t - a) / (b - a)) : t <= c ? 1 : sm((d - t) / (d - c)); }

  // ---- mask painting (flat shapes that get one soft bevel together) ----
  const M = new Uint8Array(S * S);
  let mx0 = S, my0 = S, mx1 = 0, my1 = 0;
  function mset(x, y) { M[y * S + x] = 1; if (x < mx0) mx0 = x; if (x > mx1) mx1 = x; if (y < my0) my0 = y; if (y > my1) my1 = y; }
  function mfn(x0, y0, x1, y1, fn) { for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) if (fn(x + 0.5, y + 0.5)) mset(x, y); }
  function mell(cx, cy, rx, ry, a) {
    a = a || 0; const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    mfn(cx - R, cy - R, cx + R, cy + R, (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry; return u * u + v * v <= 1; });
  }
  function mcap(x1, y1, x2, y2, r1, r2, prof) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, R = Math.max(r1, r2) + 1;
    mfn(Math.min(x1, x2) - R, Math.min(y1, y2) - R, Math.max(x1, x2) + R, Math.max(y1, y2) + R, (x, y) => {
      const ax = x - x1, ay = y - y1, s = (ax * ex + ay * ey) / len;
      if (prof && (s < 0 || s > 1)) return false;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc; if (prof) r *= prof(s);
      return Math.hypot(ax - ex * len * sc, ay - ey * len * sc) <= r;
    });
  }
  function mpoly(pts) {
    let ya = 1e9, yb = -1e9; for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; }
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(LO, Math.round(xs[k])); x <= Math.min(HI, Math.round(xs[k + 1]) - 1); x++) mset(x, y);
    }
  }
  function mpaint(rp, o) {
    o = o || {};
    const base = o.base == null ? 0.6 : o.base, kk = o.k == null ? 0.5 : o.k, edge = o.edge == null ? 0.4 : o.edge, dz = o.dz == null ? 0.5 : o.dz, tex = o.tex, S3 = 3 * S, S2 = 2 * S;
    for (let y = my0; y <= my1; y++) for (let x = mx0; x <= mx1; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      const a = M[i - 3], b = M[i + 3], c = M[i - S3] | 0, d = M[i + S3] | 0, e1 = M[i - S2 - 2] | 0, e2 = M[i - S2 + 2] | 0, e3 = M[i + S2 - 2] | 0, e4 = M[i + S2 + 2] | 0;
      const inn = a + b + c + d + e1 + e2 + e3 + e4;
      const nx = (a - b) + 0.6 * ((e1 + e3) - (e2 + e4)), ny = (c - d) + 0.6 * ((e1 + e2) - (e3 + e4));
      let t = base + kk * (nx * LX + ny * LY) / 1.2 - edge * (8 - inn) / 8;
      if (tex) t = tex(x, y, t);
      if (o.keep) { if (!o.only || o.only(x, y)) B[i] = pick(rp, cl(t, 0, 1), x, y, dz); } else B[i] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
    if (!o.keep) mclear();
  }
  function mclear() { for (let y = my0; y <= my1; y++) M.fill(0, y * S + mx0, y * S + mx1 + 1); mx0 = S; my0 = S; mx1 = 0; my1 = 0; }
  // ぴくぴく怒りマーク
  const N = 48;
  const red = RP("#5a0618", "#b00f26", "#ee3a2a", "#ff8f60");
  const hi = RPN(6, "#d82a2a", "#fb5a38", "#ffe0b0");
  const bump = (u, w) => { const d = Math.abs(((u + 100.5) % 1) - 0.5); return d < w ? Math.pow(Math.cos(d / w * Math.PI / 2), 1.5) : 0; };
  function scene(f) {
    const t = f / N;
    const k = Math.max(bump(t - 0.16, 0.12), bump(t - 0.42, 0.12));
    const s = 1 + 0.14 * k;
    const cx = 82 + (k > 0.3 ? (f % 2 ? 2 : -2) : 0), cy = 82;
    const R = 58 * s, T = 28 * s, psi0 = 0.3, span = Math.PI / 2 - 2 * psi0;
    const inner = (x, y, r, th, u) => 1;
    mfn(cx - R - 2, cy - R - 2, cx + R + 2, cy + R + 2, (x, y) => {
      const dx = x - cx, dy = y - cy, r = Math.sqrt(dx * dx + dy * dy);
      if (r > R) return false;
      let a = Math.atan2(dy, dx); a = ((a % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2);
      const u = (a - psi0) / span;
      if (u < 0 || u > 1) return false;
      const th = T * Math.pow(Math.sin(u * Math.PI), 0.3);
      return r >= R - th;
    });
    mpaint(red, { base: 0.66, k: 0.5, edge: 0.45, tex: (x, y, tt) => { const dx = x - cx, dy = y - cy, r = Math.sqrt(dx * dx + dy * dy); return tt + (r < R - T * 0.5 ? 0.12 : 0) + (sn(x * 0.3, y * 0.3) - 0.5) * 0.08; } });
    // 光沢（外側の弧に沿った細い筋）
    for (let q = 0; q < 4; q++) {
      const a0 = q * Math.PI / 2 + psi0 + span * 0.2, a1 = q * Math.PI / 2 + psi0 + span * 0.5;
      for (let a = a0; a <= a1; a += 0.03) {
        const r = R - T * 0.3;
        px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, hi[3 + (a > (a0 + a1) / 2 ? 0 : 1)]);
        px(cx + Math.cos(a) * (r - 1.5), cy + Math.sin(a) * (r - 1.5), hi[2]);
      }
    }
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return angervein_hi;
}
]);
