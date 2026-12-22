window.pixelBatch("3211-hi",[
function(){
const callmehand_hi = (() => {
  // シャカサインの手　12fps・48コマ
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
  ell(hand, 34, 59.5, 10.5, 5, (nx, ny, nz, lx, ly, x, y) => sk(skin, nx, ny, nz, x, y, -0.06));
  // 親指と小指を広げる
  digit(hand, 25, 50, 13, 33.5, 6.4, 4.9, [0.5, 0.78], 1, skin);
  digit(hand, 44, 47, 55.5, 26.5, 5.5, 4.3, [0.4, 0.72], 1, skin);
  ell(hand, 34, 47, 18.2, 14.2, (nx, ny, nz, lx, ly, x, y) => sk(skin, nx, ny, nz, x, y, -0.02));
  // 握り込んだ三本指
  const xs = [26.8, 34, 41.2], tops = [27, 22.5, 25.5];
  for (let i = 0; i < 3; i++) {
    digit(hand, xs[i], 49, xs[i], tops[i] + 5.2, 5.3, 5.3, [], 0);
    crease(hand, xs[i] - 3.3, 36.5, xs[i] + 3.3, 36.7, skin);
    crease(hand, xs[i] - 2.4, 38.2, xs[i] + 2.6, 38.3, skin);
    ell(hand, xs[i] - 1.5, tops[i] + 3.8, 1.5, 2.2, (nx, ny, nz, lx, ly, x, y) => pick(skin, 0.86 + 0.1 * nz, x, y, 0.04));
  }
  crease(hand, 22, 55, 40, 55.6, skin);
  fin(hand);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    blit(hand, 0.11 * Math.sin(ph * 2), 34, 62, 0, 0);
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
return callmehand_hi;
},
function(){
const highfive_hi = (() => {
  // ハイタッチの両手　12fps・48コマ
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
  const palmR = ramp(["#4e2220", "#85402f", "#bf6f4e", "#e69c74", "#f9c29a", "#ffddbf", "#fff1e0"], 20);
  const mkHand = (cx, dir, bias) => {
    const L = mk();
    ell(L, cx, 59, 7.2, 4.4, (nx, ny, nz, lx, ly, x, y) => sk(palmR, nx, ny, nz, x, y, bias - 0.06));
    // 親指（外側）
    digit(L, cx + dir * 7, 51, cx + dir * 13.2, 41, 5.0, 4.2, [0.55], 0, palmR);
    ell(L, cx, 49, 10.6, 10.6, (nx, ny, nz, lx, ly, x, y) => sk(palmR, nx, ny, nz, x, y, bias));
    const fx = [-7.8, -2.7, 2.7, 7.8], fl = [19, 25, 24, 18], bs = [43, 41, 41, 43];
    for (let i = 0; i < 4; i++) {
      const x = cx + fx[i], tip = bs[i] - fl[i];
      digit(L, x, bs[i], x + dir * 0.4 * (i - 1.5) * -0.5, tip + 3.7, 4.0, 3.5, [0.42, 0.72], 0, palmR);
      ell(L, x - 1, tip + 4.6, 1.0, 2.2, (nx, ny, nz, lx, ly, x2, y) => pick(palmR, 0.86 + 0.1 * nz, x2, y, 0.04));
    }
    // 手のひらのしわと親指のつけ根のふくらみ
    ell(L, cx + dir * 5.4, 52, 4.6, 4.2, (nx, ny, nz, lx, ly, x, y) => pick(palmR, 0.7 + 0.12 * nz - (nx * dir > 0.4 ? 0.1 : 0), x, y, 0.05));
    crease(L, cx - 6, 47, cx + 3, 49, palmR);
    crease(L, cx - 6, 51.5, cx, 53.5, palmR);
    return fin(L);
  };
  const HL = mkHand(23, -1, 0), HR = mkHand(45, 1, 0.03);

  function render(t) {
    const ph = t * Math.PI * 2 / N, b = Math.pow(0.5 - 0.5 * Math.cos(ph), 1.4);
    // 右手を左右反転した向きにするため、左手は+、右手は-の傾き
    blit(HL, 0.1, 23, 60, -2.6 * (1 - b), 0);
    blit(HR, -0.1, 45, 60, 2.6 * (1 - b), 0);
    if (t >= 21 && t <= 30) {
      const d = t - 21, r = [2, 3, 4.5, 4.5, 4.5, 3.5, 3, 2, 2, 1.5][d];
      spark(34, 7.6, r, hex("#ffd34a"), hex("#fffbe0"));
      spark(26 - d * 0.5, 9.5 + d * 0.5, 2, hex("#ffd34a"), hex("#ffffff"));
      spark(42 + d * 0.5, 9.5 + d * 0.5, 2, hex("#ffd34a"), hex("#ffffff"));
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
return highfive_hi;
},
function(){
const muscleflex_hi = (() => {
  // 力こぶの腕　12fps・48コマ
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
  const arm = mk(), fistL = mk(), tgt = { d: fb };
  const cyl = (nx, ny, nz, s, x, y, b) => {
    let v = lt(nx, ny, nz) * 0.84 + 0.06 + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025 + (b || 0);
    if (Math.abs(s) > 0.88) v -= 0.1;
    return pick(skin, v, x, y, 0.07);
  };
  // ひじの角のまるみ
  ell(arm, 19.6, 49, 9.5, 9.5, (nx, ny, nz, lx, ly, x, y) => sk(skin, nx, ny, nz, x, y, -0.04));
  // 上腕（右から左へ）
  cap(arm, 54.5, 49, 23, 48.8, 7.2, 9.4, (nx, ny, nz, t, s, lx, ly, x, y) => cyl(nx, ny, nz, s, x, y, -0.02));
  // 前腕（上へ立つ）
  cap(arm, 19.5, 49, 19.5, 28, 9.4, 7.2, (nx, ny, nz, t, s, lx, ly, x, y) => cyl(nx, ny, nz, s, x, y, 0));
  // 前腕のつやと筋の流れ
  ell(arm, 15.4, 39, 1.4, 7.5, (nx, ny, nz, lx, ly, x, y) => pick(skin, 0.82 + 0.1 * nz, x, y, 0.04));
  cap(arm, 23.2, 33, 23.8, 44, 0.35, 0.6, () => skin[7]);
  // ひじのしわ
  crease(arm, 11.6, 53.5, 16.4, 57.2, skin);
  crease(arm, 13.0, 51.6, 17.0, 54.6, skin);
  fin(arm);
  // こぶし（正面から見た握り）
  ell(fistL, 20, 20, 10.2, 9.8, (nx, ny, nz, lx, ly, x, y) => sk(skin, nx, ny, nz, x, y, -0.02));
  for (let i = 0; i < 3; i++) {
    const x = 14.4 + i * 5.6;
    cap(fistL, x, 14.8, x, 22.5, 2.9, 2.9, (nx, ny, nz, t, s, lx, ly, xx, y) => {
      let v = lt(nx * 1.1, ny, nz) * 0.84 + 0.06 + (fbm(xx * 0.12, y * 0.12) - 0.5) * 0.05;
      if (Math.abs(s) > 0.84) v -= 0.14;
      return pick(skin, v, xx, y, 0.07);
    });
    crease(fistL, x - 1.9, 18.2, x + 1.9, 18.3, skin);
  }
  digit(fistL, 12.6, 27, 23.5, 25.2, 3.5, 3.0, [0.4], 1, skin);
  fin(fistL);

  function biceps(fl) {
    const bx = 42.5, by = 38.5 - 1.6 * fl, rx = 12.4 + 2 * fl, ry = 11.4 + 2.8 * fl;
    ell(tgt, bx, by, rx, ry, (nx, ny, nz, lx, ly, x, y) => {
      const ye = ny > 0 ? ny * 0.35 : ny;
      let v = lt(nx, ye, nz) * 0.9 + 0.04 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.025;
      v += (vn(x * 0.14, y * 0.05) - 0.5) * 0.06;
      return pick(skin, v, x, y, 0.07);
    });
    // 山の頂のつや
    ell(tgt, bx - 3.4, by - ry * 0.5, 4.8 + 1.2 * fl, 2.0 + 0.5 * fl, (nx, ny, nz, lx, ly, x, y) => pick(skin, 0.84 + 0.12 * nz, x, y, 0.04));
    ell(tgt, bx - 3.4, by - ry * 0.5, 2.5 + 0.8 * fl, 0.9, (nx, ny, nz, lx, ly, x, y) => skin[19]);
    // 筋の谷間
    cap(tgt, bx + 4.4, by - ry * 0.35, bx + 6.4, by + ry * 0.45, 0.3, 0.45, () => skin[6]);
  }

  function render(t) {
    const ph = t * Math.PI * 2 / N, fl = 0.5 - 0.5 * Math.cos(ph);
    blit(arm, 0, 20, 50, 0, 0);
    biceps(fl);
    blit(fistL, 0, 20, 20, 0, 1.0 * fl, 1 - 0.07 * fl, 1 - 0.07 * fl);
    if (fl > 0.8) spark(52.5, 17.8 - 1.6 * fl, 3.6 * fl, hex("#ffffff"), hex("#ffffff"));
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
return muscleflex_hi;
},
function(){
const blueeye_hi = (() => {
  // きらめく青い目　12fps・48コマ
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
  const cx = 34, cy = 36.5, A = 24, B = 17;
  const eye = mk(), iris = mk(), hl = mk(), lashL = mk();
  // 白目（目頭はほんのり赤み、上まぶたの影、縁の暗い線）
  eyeArea(eye, cx, cy, A, B, (dx, dv, lx, ly, x, y, top, bot) => {
    if (ly < top + 1.7 + 1.5 * dx * dx) return lashK;
    let v = 0.86 - 0.22 * Math.max(0, 1 - (ly - top - 1.7) / 4.5) - 0.16 * Math.max(0, Math.abs(dx) - 0.7) / 0.3 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.05;
    if (bot - ly < 1.5) return pick(lidR, 0.7 + (bot - ly) * 0.15, x, y, 0.05);
    if (dx < -0.82) return mix(pick(scl, v, x, y, 0.05), hex("#f4a8a4"), (-0.82 - dx) * 3.2);
    return pick(scl, v, x, y, 0.05);
  });
  // 目尻のはね
  cap(eye, cx - A + 0.6, cy + 1, cx - A - 2.6, cy + 4.4, 1.3, 0.4, () => lashK);
  lashes(eye, cx, cy, A, B, [-0.97, -0.83, -0.64, -0.42, -0.18, 0.08, 0.34, 0.6, 0.82], 0.7, 5);
  fin(eye);
  // 虹彩（上は暗く下はあざやかに、放射状のすじ）
  ell(iris, cx, 38, 13, 13, (nx, ny, nz, lx, ly, x, y, d) => {
    const r = Math.sqrt(d), ang = Math.atan2(ny, nx);
    if (r < 0.43) return pick(ramp(["#02030c", "#0b1030", "#16215a"], 6), 0.2 + 0.4 * Math.max(0, ny), x, y, 0.05);
    let v = 0.34 + 0.34 * (ny * 0.5 + 0.5) + 0.2 * (1 - r) + (vn(ang * 4.2 + 3, r * 5) - 0.5) * 0.22;
    if (r > 0.86) v -= 0.3 * (r - 0.86) / 0.14;
    if (r < 0.58) v -= 0.1;
    if (ny < -0.2) v -= 0.1 * (-ny);
    return pick(irisB, v, x, y, 0.07);
  });
  fin(iris);
  // 光（大きな白い反射と小さな反射、下の淡い映り込み）
  ell(hl, cx - 5.2, cy - 4.2, 3.7, 3.3, (nx, ny, nz, lx, ly, x, y) => (nx * nx + ny * ny > 0.72 ? hex("#cfe8ff") : hex("#ffffff")));
  ell(hl, cx + 5.8, cy + 5.4, 1.8, 1.6, () => hex("#ffffff"));
  ell(hl, cx + 1, cy + 9, 4.4, 1.0, () => hex("#bfeaff"));
  fin(hl);
  // 各列の上端・下端（まばたき用）
  const colTop = new Int16Array(size), colBot = new Int16Array(size);
  for (let x = 0; x < size; x++) {
    colTop[x] = -1; colBot[x] = -1;
    for (let y = 0; y < size; y++) if (eye.d[y * size + x]) { if (colTop[x] < 0) colTop[x] = y; colBot[x] = y; }
  }
  function lid(a) {
    for (let x = eye.bb[0]; x <= eye.bb[2]; x++) {
      if (colTop[x] < 0) continue;
      const t0 = colTop[x], b0 = colBot[x], ly = t0 + Math.round(a * (b0 - t0));
      for (let y = t0; y <= ly; y++) {
        const i = y * size + x;
        if (!eye.d[i] || eye.d[i] === lashK) continue;
        const v = 0.86 - 0.32 * (y - (cy - B) * Z) / (2 * B * Z) + (fbm(x * 0.11, y * 0.11) - 0.5) * 0.05;
        fb[i] = y > ly - 3 ? lashK : pick(lidR, v, x, y, 0.06);
      }
    }
  }

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const a = t >= 20 && t <= 27 ? [0.2, 0.55, 0.9, 1, 0.9, 0.55, 0.2, 0][t - 20] : 0;
    const ox = 1.6 * Math.sin(ph);
    blit(eye, 0, cx, cy, 0, 0);
    blit(iris, 0, cx, 38, ox, 0, 1, 1, eye);
    blit(hl, 0, cx, cy, ox, 0, 1, 1, eye);
    if (a > 0) lid(a);
    const k = (t + 24) % 48;
    if (k >= 12 && k < 22) spark(cx + ox - 12, cy - 12, [1.5, 2.5, 3.5, 3.5, 2.5, 2.5, 1.5, 1.5, 1.5, 1.5][k - 12], hex("#bfe4ff"), hex("#ffffff"));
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
return blueeye_hi;
},
function(){
const winkeye_hi = (() => {
  // ウィンクする両目　12fps・48コマ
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
  const cy = 36, A = 11.4, B = 15.2, XL = 18.8, XR = 49.2;
  const brown = ramp(["#240e06", "#552810", "#8a4a1c", "#bb7632", "#e8ab52", "#ffdc90"], 22);
  const ts = [-0.95, -0.72, -0.46, -0.12, 0.28, 0.68];
  const EL = makeEye(XL, cy, A, B, { ir: 9.2, pr: 4.2, iy: 1.2, ramp: brown, ts, ln: 3, flick: 1, hs: 1.05, glowC: hex("#ffe6b0") });
  const ER = makeEye(XR, cy, A, B, { ir: 9.2, pr: 4.2, iy: 1.2, ramp: brown, ts, ln: 3, flick: 1, hs: 1.05, glowC: hex("#ffe6b0") });
  // 閉じた右目（にっこり弓なり）
  const smile = mk();
  {
    const pts = [];
    for (let i = 0; i <= 18; i++) {
      const dx = (i - 9) / 9;
      pts.push([XR + dx * 12, cy + 4.2 - 8.6 * (1 - dx * dx)]);
    }
    const rs = pts.map((p, i) => 0.9 + 1.5 * Math.sin(Math.PI * i / 18) + 0.2);
    tube(smile, pts, rs, (nx, ny, nz, t, s) => (Math.abs(s) > 0.72 ? lashK : lashM));
    for (const q of [[-0.85, -0.5], [-0.45, -0.28], [0, -0.2], [0.45, -0.28], [0.85, -0.5]]) {
      const bx = XR + q[0] * 11.4, by = cy + 4.2 - 8.6 * (1 - q[0] * q[0]) - 1.2, a = -Math.PI / 2 + q[0] * 0.6;
      cap(smile, bx, by, bx + Math.cos(a) * 4.2, by + Math.sin(a) * 4.2, 1.2, 0.35, () => lashK);
    }
    fin(smile);
  }
  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const lr = t >= 14 && t <= 27 ? [1, 0.7, 0.35, 0.05, 0, 0, 0, 0, 0, 0, 0.05, 0.35, 0.7, 1][t - 14] : 1;
    const ox = Math.round(Math.sin(ph) * 1.2 * Z) / Z;
    eyeBlit(EL, ox, 0);
    eyeHl(EL, ox, 0);
    if (lr > 0.96) {
      blit(smile, 0, XR, 36, 0, 0);
    } else {
      eyeBlit(ER, -ox, 0);
      eyeHl(ER, -ox, 0);
      if (lr > 0) lidDraw(ER, lr);
    }
    if (t >= 30 && t <= 40) spark(26.5, 15, [1.5, 2.5, 3.5, 3.5, 2.5, 2.5, 1.5, 1.5, 1.5, 1.5, 1.5][t - 30], hex("#ffe9b0"), hex("#ffffff"));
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
return winkeye_hi;
},
function(){
const starryeyes_hi = (() => {
  // 星が輝く両目　12fps・48コマ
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
  const cy = 36, A = 11.6, B = 15.4, XL = 18.8, XR = 49.2;
  const navy = ramp(["#030524", "#0a1664", "#1a2f9e", "#3552cc", "#6f8cf0", "#b4c8ff"], 22);
  const mkE = (x, ts, dir) => makeEye(x, cy, A, B, { ir: 9.8, pr: 0, iy: 1.4, ramp: navy, ts, ln: 3, flick: 0, dir, hs: 1, glowC: hex("#a9c4ff") });
  const EL = mkE(XL, [-0.95, -0.72, -0.46, -0.12, 0.28, 0.68], 1);
  const ER = mkE(XR, [-0.68, -0.28, 0.12, 0.46, 0.72, 0.95], 1);
  // 黄金の四芒星（基準の大きさで描いて拡大縮小する）
  const star = mk();
  {
    const R = 10, r = R * 0.34, c = [34, 36], pts = [];
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? r : R;
      pts.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]);
    }
    const goldR = ramp(["#a3560a", "#e69a1c", "#ffd24a", "#fff09a", "#ffffff"], 14);
    poly(star, pts, (lx, ly, x, y) => {
      const q = Math.hypot(lx - c[0], ly - c[1]) / R;
      let v = 1 - q * 1.05 + 0.1 * (-(lx - c[0]) - (ly - c[1])) / R;
      return pick(goldR, v, x, y, 0.06);
    });
    fin(star);
  }
  function render(t) {
    const ph = t * Math.PI * 2 / N, pul = 0.5 - 0.5 * Math.cos(ph * 2);
    const k = (6.0 + 2.8 * pul) / 10;
    for (const E of [EL, ER]) {
      eyeBlit(E, 0, 0);
      blit(star, 0, 34, 36, E.cx - 34, 1.4 + (E.cy - 36), k, k, E.eye);
      eyeHl(E, 0, 0);
    }
    // 潤みのゆらぎ（下のふちのきらり）
    const k2 = t % 24;
    if (k2 >= 4 && k2 < 12) spark(t < 24 ? 10 : 58, 16, [1.5, 2.5, 2.5, 3.5, 3.5, 2.5, 1.5, 1.5][k2 - 4], hex("#cfe0ff"), hex("#ffffff"));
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
return starryeyes_hi;
},
function(){
const tongueout_hi = (() => {
  // あっかんべーの舌　12fps・48コマ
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
  const cx = 34, cy = 27.5, tgt = { d: fb };
  const lipR = ramp(["#340512", "#780e26", "#b51a3a", "#de3350", "#ff6479", "#ffb0ba"], 20);
  const moutR = ramp(["#0e0108", "#26040f", "#4e0c22", "#7a1634"], 10);
  const pinkR = ramp(["#6c1640", "#b0346a", "#e5608c", "#ff92b2", "#ffc4d6", "#ffe6ee"], 22);
  const toothR = ramp(["#aab0cf", "#d9deef", "#f4f6fd", "#ffffff"], 12);
  const face = mk();
  // 唇
  ell(face, cx, cy, 25.6, 17.6, (nx, ny, nz, lx, ly, x, y, d) => {
    const ang = Math.atan2(ny, nx);
    let v = lt(nx, ny, nz) * 0.86 + 0.08 + 0.035 * Math.sin(ang * 34) + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.05;
    if (d > 0.88) v -= 0.12;
    return pick(lipR, v, x, y, 0.07);
  });
  // 口の中
  ell(face, cx, cy + 1, 20.4, 12.8, (nx, ny, nz, lx, ly, x, y) => pick(moutR, 0.82 - 0.35 * Math.sqrt(nx * nx + ny * ny) + 0.1 * -ny + (fbm(x * 0.12, y * 0.12) - 0.5) * 0.08, x, y, 0.06));
  // 上の歯
  for (let i = 0; i < 6; i++) {
    const x0 = cx - 20.4 + i * 6.8, x1 = x0 + 6.8;
    rect(face, x0 + 0.25, cy - 13, x1 - 0.25, cy - 3.2, (lx, ly, x, y) => {
      const nx = (lx - cx) / 20.4, ny = (ly - cy - 1) / 12.8;
      if (nx * nx + ny * ny >= 1 || rr(lx, ly, x0 + 0.25, cy - 16, x1 - 0.25, cy - 3.2, 2.6) > 0) return 0;
      const u = (lx - x0) / 6.8, edge = Math.min(u, 1 - u);
      return pick(toothR, 0.92 - 0.35 * Math.max(0, 0.22 - edge) / 0.22 - 0.16 * Math.max(0, (ly - cy + 6.5) / 3.4) - 0.1 * (1 - nx * nx), x, y, 0.05);
    });
  }
  // 唇のつや
  ell(face, cx - 13.5, cy - 14.4, 6.2, 1.1, on(face, (nx, ny, nz, lx, ly, x, y) => pick(lipR, 0.9 + 0.1 * nz, x, y, 0.03)));
  ell(face, cx + 10, cy + 14.3, 8, 0.9, on(face, (nx, ny, nz, lx, ly, x, y) => pick(lipR, 0.74 + 0.1 * nz, x, y, 0.03)));
  fin(face);

  function tongue(ext, sway) {
    const tip = 33 + 25 * ext, w = 9.8, top = cy + 3;
    area(tgt, cx - 14 + sway, top - 1, cx + 14 + sway, tip + 1, (lx, ly, x, y) => {
      if (ly > tip || ly < top) return 0;
      const u = (ly - top) / Math.max(1, tip - top);
      const bxc = cx + sway * Math.pow(Math.max(0, u), 1.5), dx = lx - bxc;
      const cv = Math.max(0, (ly - (tip - w)) / w);
      let hw = w * Math.sqrt(Math.max(0, 1 - cv * cv)) * (1.12 - 0.14 * Math.min(1, u));
      if (ly - top < 3) hw *= Math.sqrt((ly - top) / 3);
      if (Math.abs(dx) > hw) return 0;
      const nx = dx / Math.max(hw, 0.5), nz = Math.sqrt(Math.max(0, 1 - nx * nx));
      let v = lt(nx * 0.95, cv * 0.8, nz) * 0.86 + 0.1 + (fbm(x * 0.12, y * 0.12) - 0.5) * 0.06;
      if (h2(x, y) > 0.94) v += 0.1;
      if (Math.abs(dx) < 0.55 && ly > top + 3 && ly < tip - 3.5) v -= 0.2 * (1 - Math.abs(dx) / 0.55);
      if (Math.abs(nx) > 0.86) v -= 0.1;
      const hx = (lx - (bxc - 3.4)) / 1.5, hy = (ly - (tip - 9.5)) / 3.2;
      if (hx * hx + hy * hy < 1 && ext > 0.5) return pick(pinkR, 0.97, x, y, 0.03);
      return pick(pinkR, v, x, y, 0.07);
    });
  }

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const ext = t < 18 ? 1 : t < 26 ? 1 - (t - 18) / 8 * 0.95 : t < 32 ? 0.05 + (t - 26) / 6 * 0.95 : 1;
    const sway = t < 18 || t >= 32 ? 1.6 * Math.sin(ph * 3) : 0;
    blit(face, 0, cx, cy, 0, 0);
    tongue(ext, sway);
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
return tongueout_hi;
},
function(){
const curlymustache_hi = (() => {
  // 立派なカイゼルひげ　12fps・48コマ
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
  const furR = ramp(["#120604", "#2e1509", "#52280f", "#7a4122", "#a56234", "#cb8c58", "#ecbc84", "#fbe0b8"], 28);
  const P = [[0, 38.5, 8.6], [8, 41, 8.4], [16, 42.6, 7.2], [22.5, 40.5, 5.8], [26.5, 35.5, 4.8], [28.2, 29.5, 4.1], [25.8, 23.8, 3.2], [21.8, 22, 2.3], [19.6, 25.4, 0.9]];
  const stat = mk(), dyn = mk();
  function pts(dir, tw) {
    return P.map((p, i) => [34 + dir * (p[0] - (i >= 4 ? tw * (i - 3) * 0.3 : 0)) * 0.9, p[1] - (i >= 3 ? tw * (i - 2) * 0.6 : 0), p[2]]);
  }
  // 点列に沿った一本の毛房。最も近い線分から、道に沿った位置uと左右位置sを求めて、毛筋の模様をつける
  function lock(L, q, seed) {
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
      return pick(furR, v, x, y, 0.07);
    });
  }
  function mus(L, tw) {
    ell(L, 34, 38, 9.5, 7.2, (nx, ny, nz, lx, ly, x, y) => pick(furR, lt(nx, ny, nz) * 0.64 + 0.05 + (vn(x * 0.13, y * 0.04) - 0.5) * 0.3, x, y, 0.07));
    lock(L, pts(-1, tw), 3);
    lock(L, pts(1, tw), 11);
    // 毛先のつや
    for (const dir of [-1, 1]) {
      const q = pts(dir, tw);
      for (let i = 0; i < q.length - 2; i++) {
        const a = q[i], b = q[i + 1];
        cap(L, a[0], a[1] - a[2] * 0.5, b[0], b[1] - b[2] * 0.5, 0.45, 0.4, onc(L, () => furR[24]));
      }
    }
  }
  mus(stat, 0);
  fin(stat);

  function render(t) {
    const ph = t * Math.PI * 2 / N, tw = Math.pow(Math.max(0, Math.sin(ph * 2)), 2);
    if (tw < 0.02) { blit(stat, 0, 34, 36, 0, 0); return; }
    dyn.d.fill(0);
    mus(dyn, tw);
    fin(dyn);
    blit(dyn, 0, 34, 36, 0, 0);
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
return curlymustache_hi;
},
function(){
const longbeard_hi = (() => {
  // ふさふさの白ひげ　12fps・48コマ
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
  const white = ramp(["#6e7899", "#97a2c4", "#c3cbe3", "#e4e9f6", "#f8faff", "#ffffff"], 26);
  const xs = [-19, -10.5, 0, 10.5, 19], ye = [49, 58, 63, 58, 49], r0 = [6.8, 7.8, 8.8, 7.8, 6.8], amp = [2.4, 3.4, 4.2, 3.4, 2.4];
  const top = mk(), locks = [];
  // あごの上のふくらみ（上端）
  ell(top, 34, 17, 24.8, 10, (nx, ny, nz, lx, ly, x, y) => pick(white, lt(nx, ny, nz) * 0.7 + 0.08 + (vn(x * 0.16, y * 0.06) - 0.5) * 0.3 + (h2(x, y) - 0.5) * 0.04, x, y, 0.07));
  fin(top);
  for (let i = 0; i < 5; i++) {
    const L = mk(), x0 = 34 + xs[i], xe = x0 + (34 - x0) * 0.16;
    const q = [], K = 7;
    for (let k = 0; k <= K; k++) {
      const u = k / K, bx = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * (x0 + (i - 2) * 1.0) + u * u * xe;
      const by = 17.5 + (ye[i] - 17.5) * u;
      q.push([bx, by, r0[i] * (u < 0.55 ? 1 - 0.08 * u : 1 - 0.08 * 0.55 - (u - 0.55) / 0.45 * 0.82) + (u > 0.95 ? 0.4 : 0)]);
    }
    q[K][2] = 1.2;
    hairLock(L, q, i * 5.3, white);
    // 房のつや
    for (let k = 0; k < K - 1; k++) cap(L, q[k][0] - q[k][2] * 0.35, q[k][1], q[k + 1][0] - q[k + 1][2] * 0.35, q[k + 1][1], 0.4, 0.35, onc(L, () => white[25]));
    locks.push(fin(L));
  }
  function render(t) {
    const ph = t * Math.PI * 2 / N;
    blit(top, 0, 34, 18, 0, 0);
    for (const i of [0, 4, 1, 3, 2]) {
      const L = locks[i];
      blitRows(L, (sy) => {
        const u = Math.max(0, (sy / Z - 17.5) / 46);
        return amp[i] * Z * Math.pow(u, 1.2) * Math.sin(ph - 0.9 * i - u * 2.2) * (1 + 0.2 * u);
      }, 0);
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
return longbeard_hi;
},
function(){
const catmouth_hi = (() => {
  // にっこり猫口　12fps・48コマ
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
  const pinkM = ramp(["#5e1240", "#9c2a68", "#d64f8c", "#ff82ae", "#ffb8d0", "#ffe0ea"], 22);
  const toothW = ramp(["#a7aecb", "#d6dbee", "#f6f8fe", "#ffffff"], 10);
  function bowl(x0, x1, s) {
    const q = [];
    for (let i = 0; i <= 16; i++) {
      const th = Math.PI * i / 16, sn = Math.sin(th);
      q.push([x0 + (x1 - x0) * (1 - Math.cos(th)) / 2, 29 + (14.5 + 3 * s) * sn - 5.5 * s * (1 - sn), 3.0 + 0.5 * sn]);
    }
    return q;
  }
  const shade = (nx, ny, nz, u, sd, r, x, y) => {
    let v = lt(nx, ny, nz) * 0.9 + 0.07 + (fbm(x * 0.1, y * 0.1) - 0.5) * 0.04;
    if (Math.abs(sd) > 0.88) v -= 0.1;
    return pick(pinkM, v, x, y, 0.06);
  };
  function render(t) {
    const ph = t * Math.PI * 2 / N, s = Math.pow(0.5 - 0.5 * Math.cos(ph), 0.8);
    const Lb = bowl(8.5, 34, s), Rb = bowl(34, 59.5, s);
    // 犬歯（口の端がもちあがる頃に下からのぞく）
    if (s > 0.3) {
      const k = Math.min(1, (s - 0.3) / 0.5), ty = 42.6 + 3 * s;
      poly(tgt, [[14.6, ty - 1], [21.6, ty - 1], [18.1, ty + 5.6 + 4.2 * k]], (lx, ly, x, y) => {
        const u = (lx - 14.6) / 7;
        return pick(toothW, 0.95 - 0.35 * Math.abs(u - 0.4) - 0.12 * (ly - ty) / 10, x, y, 0.05);
      });
    }
    ribbon(tgt, Lb, shade);
    ribbon(tgt, Rb, shade);
    cap(tgt, 34, 21.8, 34, 29.8, 2.3, 2.5, (nx, ny, nz, tt, sd, lx, ly, x, y) => shade(nx, ny, nz, 0, sd, 2.4, x, y));
    // 唇の上側のつや
    for (const q of [Lb, Rb]) {
      for (let i = 4; i < 12; i++) {
        const a = q[i], b = q[i + 1];
        cap(tgt, a[0] - 0.6, a[1] - 1.3, b[0] - 0.6, b[1] - 1.3, 0.5, 0.45, onc(tgt, () => pinkM[20]));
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
return catmouth_hi;
}
]);
