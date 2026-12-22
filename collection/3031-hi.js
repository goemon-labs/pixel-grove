window.pixelBatch("3031-hi",[
function(){
const senko_sparkler_hi = (() => {
  // 線香花火　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], pxl = [];
  let GK = 0;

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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.38; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  const FB = { d: fb, gl: new Uint8Array(size * size) };
  let SS = 1, OYY = 0;
  function setScale(s, oy) { SS = s; OYY = oy || 0; }
  function wxy(x, y) { return [34 + (x - 34) * SS, 34 + (y - 34) * SS + OYY]; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((34 + (x0 - 34) * SS) * Z)), xb = Math.min(size - 2, Math.ceil((34 + (x1 - 34) * SS) * Z));
    const ya = Math.max(1, Math.floor((34 + (y0 - 34) * SS + OYY) * Z)), yb = Math.min(size - 2, Math.ceil((34 + (y1 - 34) * SS + OYY) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn(34 + ((x + 0.5) / Z - 34) / SS, 34 + ((y + 0.5) / Z - OYY - 34) / SS, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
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
  // 太さが変わる棒。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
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
  // 筒（円柱）を点で描く。ramp=暗→明、tex(x,y,lx,ly)=明るさの補正
  function tube(L, x0, y0, x1, y1, r0, r1, rc, tex, dd) {
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(t, s, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.06 : dd));
  }
  // 球・楕円体を点で描く
  function ball(L, cx, cy, rx, ry, rc, tex, dd) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(nx, ny, nz, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.07 : dd));
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)・拡縮(sx,sy)して重ねる。cx,cyは回転の支点(設計座標)
  function blit(L, a, cx, cy, tx, ty, band, bw, sxs, sys) {
    cx *= Z; cy *= Z;
    sxs = sxs || 1; sys = sys || 1;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sxs, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sys;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + (dx * ca + dy * sa) / sxs), sy = Math.floor(cy + (-dx * sa + dy * ca) / sys);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 1 || dy >= size - 1) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 1 || dx >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 列ごとに縦へずらして重ねる（波打ちや吹き流し用）。dyFn(元の列)→ずらす画素数
  function blitCols(L, dyFn, tx, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const dx = sx + tx, sh = dyFn(sx);
      if (dx < 1 || dx >= size - 1) continue;
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const si = sy * size + sx, c = L.d[si], dy = sy + sh;
        if (!c || dy < 1 || dy >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
  // 輪郭の外に直接置く点（湯気・煙・火花など）。設計座標で指定
  function pp(lx, ly, c) { pxl.push([Math.round(lx * Z), Math.round(ly * Z), c]); }
  // やわらかい煙のかたまり。rc は暗→明
  function puff(lx, ly, r, rc, k) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (d > 0.55 && B4[y & 3][x & 3] / 16 < (d - 0.55) * 1.6) continue;
        pxl.push([x, y, pick(rc, lt(nx, ny, Math.sqrt(1 - d)) * (k === undefined ? 1 : k), x, y, 0.1)]);
      }
    }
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
    for (const q of pxl) put(q[0], q[1], q[2]);
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }
  function frameBegin() { fb.fill(0); post.length = 0; pxl.length = 0; }
  const sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const cGold = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8", "#ffffff"], 14);
  const cMetal = ramp(["#23253a", "#4d5168", "#8a90a8", "#c6cbdc", "#f6f8ff"], 12);
  const cWood = ramp(["#2a1408", "#5a3118", "#8c5a2b", "#bd8548", "#e3b26f", "#f8dfa8"], 14);
  const cRed = ramp(["#260410", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff7a62", "#ffc2ae"], 14);
  const cWhite = ramp(["#8d8aa6", "#bdbbd2", "#e6e4f2", "#fbfaff", "#ffffff"], 10);
  const cBlack = ramp(["#07050c", "#15101e", "#262033", "#3d3550", "#5f5778", "#9890b0"], 12);
  const cInk = hex("#120a1c");
  // 木目：lx,ly から 0〜1 の縞を返す
  function grain(lx, ly, f, w) { return Math.sin(ly * f + fbm(lx * 0.3, ly * 0.8) * (w || 6)) * 0.5 + 0.5; }
  // 輪郭なしの発光する玉（火・光）。rc は暗→明。中心ほど明るい
  function pball(lx, ly, r, rc) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        pxl.push([x, y, pick(rc, 1 - Math.sqrt(d) * 0.95 - (ny > 0 ? ny * 0.06 : 0), x, y, 0.09)]);
      }
    }
  }
  // 画素座標の線。cs は 始点→終点 の色の並び
  function pline(x0, y0, x1, y1, cs) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pxl.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), cs[Math.min(cs.length - 1, Math.floor(t * cs.length))]]);
    }
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  // 回転させた多角形。fn には回転前の座標が渡される
  function rpoly(L, p, cx, cy, a, fn) {
    const ca = Math.cos(a), sa = Math.sin(a);
    poly(L, p.map((q) => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]), (wx, wy, x, y) => {
      const dx = wx - cx, dy = wy - cy;
      return fn(cx + dx * ca + dy * sa, cy - dx * sa + dy * ca, x, y);
    });
  }
  function clearL(L) { L.d.fill(0); L.gl.fill(0); }

  const N = 48;
  const paperR = ramp(["#4a0612", "#8a1224", "#c02a36", "#ee5446", "#ff9a80"], 12);
  const fireR = ramp(["#8a2a08", "#d85a10", "#ff9a2e", "#ffcf5a", "#fff3a8", "#ffffff"], 12);
  const P = mk();
  // こより（ねじった赤い紙）
  for (let y = 12; y < 37; y++) {
    const w = y < 20 ? 1.9 : 1.15;
    rect(P, 34.5 - w, y, 34.5 + w, y + 1.02, (lx, ly, x, y2) => {
      const tw = (Math.sin((ly - 12) * 1.6 + (lx - 34.5) * 1.4) * 0.5 + 0.5);
      return pick(paperR, 0.28 + tw * 0.4 - (lx - 34.5) * 0.06 + (vn(lx * 5, ly * 2) - 0.5) * 0.05, x, y2, 0.07);
    });
  }
  // 持ち手の紙（ひらひら）
  poly(P, [[31.6, 5], [38.4, 5], [37.6, 14], [32.8, 14]], (lx, ly, x, y) => pick(paperR, 0.74 - (lx - 31.6) * 0.07 - (ly - 5) * 0.015 + (vn(lx * 5, ly * 1.5) - 0.5) * 0.06, x, y, 0.07));
  poly(P, [[30.6, 6], [33, 12], [30.8, 15]], (lx, ly, x, y) => pick(paperR, 0.4 + (lx - 30.6) * 0.1, x, y, 0.07));
  poly(P, [[39.4, 6], [37, 12], [39.2, 15]], (lx, ly, x, y) => pick(paperR, 0.25, x, y, 0.07));
  tube(P, 34, 6, 36, 13, 0.4, 0.4, paperR, () => 0.3);
  fin(P);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    blit(P, 0, 0, 0, 0, 0);
    const rr_ = 5.4 + 0.9 * Math.sin(ph * 3);
    pball(34.5, 38, rr_ + 1.8, ramp(["#7a2206", "#c8480e", "#ff8a24"], 6));
    pball(34.5, 38, rr_, fireR);
    for (let j = 0; j < 22; j++) {
      const a = j * Math.PI * 2 / 22 + (j % 3) * 0.07;
      const u = (((t / N * 3 + (j * 7 % 22) / 22) % 1) + 1) % 1;
      if (u > 0.9) continue;
      const r0 = rr_ + 3 + u * (j % 2 ? 14 : 17), ca = Math.cos(a), sa = Math.sin(a), gr = u * u * 5;
      const hx = (34.5 + ca * r0) * Z, hy = (38 + sa * r0 + gr) * Z;
      const tl = 7.5 * Z * (1 - u * 0.4);
      pline(hx - ca * tl, hy - sa * tl - gr * 0.4 * Z * 0.2, hx, hy, [hex("#d85a10"), hex("#ff9a2e"), hex("#ffcf5a"), hex("#fff3a8"), hex("#ffffff")]);
      if (u > 0.2 && u < 0.65) {
        const bx = hx, by = hy;
        pline(bx - sa * 5, by + ca * 5, bx + sa * 5, by - ca * 5, [hex("#ff9a2e"), hex("#ffe27a"), hex("#ff9a2e")]);
        pline(bx - ca * 3, by - sa * 3, bx + ca * 3, by + sa * 3, [hex("#ffcf5a"), hex("#ffffff"), hex("#ffcf5a")]);
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return senko_sparkler_hi;
},
function(){
const tsukimi_dango_hi = (() => {
  // 月見団子　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], pxl = [];
  let GK = 0;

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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.38; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  const FB = { d: fb, gl: new Uint8Array(size * size) };
  let SS = 1, OYY = 0;
  function setScale(s, oy) { SS = s; OYY = oy || 0; }
  function wxy(x, y) { return [34 + (x - 34) * SS, 34 + (y - 34) * SS + OYY]; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((34 + (x0 - 34) * SS) * Z)), xb = Math.min(size - 2, Math.ceil((34 + (x1 - 34) * SS) * Z));
    const ya = Math.max(1, Math.floor((34 + (y0 - 34) * SS + OYY) * Z)), yb = Math.min(size - 2, Math.ceil((34 + (y1 - 34) * SS + OYY) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn(34 + ((x + 0.5) / Z - 34) / SS, 34 + ((y + 0.5) / Z - OYY - 34) / SS, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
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
  // 太さが変わる棒。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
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
  // 筒（円柱）を点で描く。ramp=暗→明、tex(x,y,lx,ly)=明るさの補正
  function tube(L, x0, y0, x1, y1, r0, r1, rc, tex, dd) {
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(t, s, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.06 : dd));
  }
  // 球・楕円体を点で描く
  function ball(L, cx, cy, rx, ry, rc, tex, dd) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(nx, ny, nz, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.07 : dd));
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)・拡縮(sx,sy)して重ねる。cx,cyは回転の支点(設計座標)
  function blit(L, a, cx, cy, tx, ty, band, bw, sxs, sys) {
    cx *= Z; cy *= Z;
    sxs = sxs || 1; sys = sys || 1;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sxs, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sys;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + (dx * ca + dy * sa) / sxs), sy = Math.floor(cy + (-dx * sa + dy * ca) / sys);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 1 || dy >= size - 1) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 1 || dx >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 列ごとに縦へずらして重ねる（波打ちや吹き流し用）。dyFn(元の列)→ずらす画素数
  function blitCols(L, dyFn, tx, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const dx = sx + tx, sh = dyFn(sx);
      if (dx < 1 || dx >= size - 1) continue;
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const si = sy * size + sx, c = L.d[si], dy = sy + sh;
        if (!c || dy < 1 || dy >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
  // 輪郭の外に直接置く点（湯気・煙・火花など）。設計座標で指定
  function pp(lx, ly, c) { pxl.push([Math.round(lx * Z), Math.round(ly * Z), c]); }
  // やわらかい煙のかたまり。rc は暗→明
  function puff(lx, ly, r, rc, k) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (d > 0.55 && B4[y & 3][x & 3] / 16 < (d - 0.55) * 1.6) continue;
        pxl.push([x, y, pick(rc, lt(nx, ny, Math.sqrt(1 - d)) * (k === undefined ? 1 : k), x, y, 0.1)]);
      }
    }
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
    for (const q of pxl) put(q[0], q[1], q[2]);
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }
  function frameBegin() { fb.fill(0); post.length = 0; pxl.length = 0; }
  const sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const cGold = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8", "#ffffff"], 14);
  const cMetal = ramp(["#23253a", "#4d5168", "#8a90a8", "#c6cbdc", "#f6f8ff"], 12);
  const cWood = ramp(["#2a1408", "#5a3118", "#8c5a2b", "#bd8548", "#e3b26f", "#f8dfa8"], 14);
  const cRed = ramp(["#260410", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff7a62", "#ffc2ae"], 14);
  const cWhite = ramp(["#8d8aa6", "#bdbbd2", "#e6e4f2", "#fbfaff", "#ffffff"], 10);
  const cBlack = ramp(["#07050c", "#15101e", "#262033", "#3d3550", "#5f5778", "#9890b0"], 12);
  const cInk = hex("#120a1c");
  // 木目：lx,ly から 0〜1 の縞を返す
  function grain(lx, ly, f, w) { return Math.sin(ly * f + fbm(lx * 0.3, ly * 0.8) * (w || 6)) * 0.5 + 0.5; }
  // 輪郭なしの発光する玉（火・光）。rc は暗→明。中心ほど明るい
  function pball(lx, ly, r, rc) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        pxl.push([x, y, pick(rc, 1 - Math.sqrt(d) * 0.95 - (ny > 0 ? ny * 0.06 : 0), x, y, 0.09)]);
      }
    }
  }
  // 画素座標の線。cs は 始点→終点 の色の並び
  function pline(x0, y0, x1, y1, cs) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pxl.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), cs[Math.min(cs.length - 1, Math.floor(t * cs.length))]]);
    }
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  // 回転させた多角形。fn には回転前の座標が渡される
  function rpoly(L, p, cx, cy, a, fn) {
    const ca = Math.cos(a), sa = Math.sin(a);
    poly(L, p.map((q) => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]), (wx, wy, x, y) => {
      const dx = wx - cx, dy = wy - cy;
      return fn(cx + dx * ca + dy * sa, cy - dx * sa + dy * ca, x, y);
    });
  }
  function clearL(L) { L.d.fill(0); L.gl.fill(0); }

  const N = 48;
  const mochi = ramp(["#8f92b8", "#bfc2de", "#e6e8f6", "#f9faff", "#ffffff"], 14);
  const hino = ramp(["#7a5a30", "#b08850", "#dcb87c", "#f2dca4", "#fff4d0"], 14);
  const susu = ramp(["#6a5a3a", "#a89466", "#d8c898", "#f6ecc8", "#ffffff"], 10);
  const leafR = ramp(["#0a2e14", "#1a6a2a", "#34a43e", "#72d462"], 8);
  const B = mk();
  // 三方（白木）
  area(B, 10, 59, 54, 62, (lx, ly, x, y) => (rr(lx, ly, 10, 59, 54, 62.4, 0.8) < 0 ? pick(hino, 0.45 - (ly - 59) * 0.1 + (grain(lx, ly, 4, 4) - 0.5) * 0.1, x, y, 0.07) : 0));
  rect(B, 13, 50, 51, 60, (lx, ly, x, y) => {
    let v = 0.62 - (lx - 13) * 0.004 + (lx < 16 ? 0.1 : 0) + (lx > 47 ? -0.18 : 0) + (grain(lx, ly, 3.2, 5) - 0.5) * 0.14;
    if (ly > 56) v -= 0.1;
    return pick(hino, v, x, y, 0.07);
  });
  ell(B, 32, 61, 6.5, 7, (nx, ny, nz, lx, ly, x, y) => (ly < 61 ? pick(hino, 0.2, x, y, 0.05) : 0));
  ell(B, 32, 61, 4.8, 5.4, (nx, ny, nz, lx, ly, x, y) => (ly < 61 ? cInk : 0));
  area(B, 8, 46, 55, 51, (lx, ly, x, y) => (rr(lx, ly, 8, 46, 55, 51, 0.7) < 0 ? pick(hino, 0.95 - (ly - 46) * 0.17 + (grain(lx, ly, 3.4, 5) - 0.5) * 0.12, x, y, 0.07) : 0));
  rect(B, 8, 46, 55, 47.2, (lx, ly, x, y) => pick(hino, 1.0, x, y, 0.05));
  // 団子のピラミッド
  const sp = [];
  [4, 3, 2, 1].forEach((n, ri) => { const cy = 41.4 - ri * 8.6; for (let k = 0; k < n; k++) sp.push([31 + (k - (n - 1) / 2) * 10.1, cy, ri]); });
  sp.slice().reverse().forEach((p) => {
    ball(B, p[0], p[1], 5.5, 5.5, mochi, (nx, ny, nz, lx, ly, x, y) => (fbm(x * 0.15, y * 0.15) - 0.5) * 0.05 + (ny > 0.5 ? -0.05 : 0));
    ell(B, p[0] - 2, p[1] - 2.6, 1.3, 0.7, () => mochi[4]);
  });
  // すすきの葉
  tube(B, 51, 49, 46, 39, 0.9, 0.4, leafR, (t) => 0.2 - t * 0.2); tube(B, 51, 49, 58, 41, 0.9, 0.4, leafR, (t) => 0.1 - t * 0.2);
  tube(B, 51, 49, 53.5, 31, 0.95, 0.75, susu, (t, s) => s * 0.04); tube(B, 53.5, 31, 55, 20, 0.75, 0.6, susu, () => 0);
  fin(B);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    blit(B, 0, 0, 0, 0, 0);
    const sx = 1.6 * Math.sin(ph), sx2 = 1.2 * Math.sin(ph - 0.9);
    const hx = 55 + sx, hy = 20;
    for (let k = 0; k < 9; k++) {
      const tt = (k - 4) / 4, a = -Math.PI / 2 + tt * 0.34, len = 14 - Math.abs(tt) * 3 + (k % 2);
      const ex = hx + Math.cos(a) * len + sx2 + tt * 1.5, ey = hy + 1 + Math.sin(a) * len + Math.abs(tt) * 1.5;
      const mx = hx + Math.cos(a) * len * 0.5 + sx2 * 0.2, my = hy + Math.sin(a) * len * 0.5;
      const kk = k % 3 === 0 ? 0.55 : k % 3 === 1 ? 0.35 : 0.2;
      tube(FB, hx, hy + 2, mx, my, 0.7, 0.8, susu, () => kk); tube(FB, mx, my, ex, ey, 0.8, 0.5, susu, () => kk + 0.1);
    }
    tube(FB, hx, hy + 2, hx + sx2 * 0.4, hy - 11, 0.8, 0.5, susu, () => 0.5);
    // 月の光（一番上の団子）
    const tw = Math.max(0, Math.round(1.3 + 2.6 * Math.sin(ph)));
    if (tw >= 1) spark(27 * Z, 12 * Z, Math.round(tw * 2.2), hex("#fff3a8"), hex("#ffffff"));
    if (Math.sin(ph + 1.5) > 0.2) spark(33 * Z, 9.5 * Z, 3, hex("#fff3a8"), hex("#ffffff"));
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return tsukimi_dango_hi;
},
function(){
const snow_rabbit_hi = (() => {
  // 雪うさぎ　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], pxl = [];
  let GK = 0;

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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.38; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  const FB = { d: fb, gl: new Uint8Array(size * size) };
  let SS = 1, OYY = 0;
  function setScale(s, oy) { SS = s; OYY = oy || 0; }
  function wxy(x, y) { return [34 + (x - 34) * SS, 34 + (y - 34) * SS + OYY]; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((34 + (x0 - 34) * SS) * Z)), xb = Math.min(size - 2, Math.ceil((34 + (x1 - 34) * SS) * Z));
    const ya = Math.max(1, Math.floor((34 + (y0 - 34) * SS + OYY) * Z)), yb = Math.min(size - 2, Math.ceil((34 + (y1 - 34) * SS + OYY) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn(34 + ((x + 0.5) / Z - 34) / SS, 34 + ((y + 0.5) / Z - OYY - 34) / SS, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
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
  // 太さが変わる棒。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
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
  // 筒（円柱）を点で描く。ramp=暗→明、tex(x,y,lx,ly)=明るさの補正
  function tube(L, x0, y0, x1, y1, r0, r1, rc, tex, dd) {
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(t, s, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.06 : dd));
  }
  // 球・楕円体を点で描く
  function ball(L, cx, cy, rx, ry, rc, tex, dd) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(nx, ny, nz, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.07 : dd));
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)・拡縮(sx,sy)して重ねる。cx,cyは回転の支点(設計座標)
  function blit(L, a, cx, cy, tx, ty, band, bw, sxs, sys) {
    cx *= Z; cy *= Z;
    sxs = sxs || 1; sys = sys || 1;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sxs, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sys;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + (dx * ca + dy * sa) / sxs), sy = Math.floor(cy + (-dx * sa + dy * ca) / sys);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 1 || dy >= size - 1) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 1 || dx >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 列ごとに縦へずらして重ねる（波打ちや吹き流し用）。dyFn(元の列)→ずらす画素数
  function blitCols(L, dyFn, tx, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const dx = sx + tx, sh = dyFn(sx);
      if (dx < 1 || dx >= size - 1) continue;
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const si = sy * size + sx, c = L.d[si], dy = sy + sh;
        if (!c || dy < 1 || dy >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
  // 輪郭の外に直接置く点（湯気・煙・火花など）。設計座標で指定
  function pp(lx, ly, c) { pxl.push([Math.round(lx * Z), Math.round(ly * Z), c]); }
  // やわらかい煙のかたまり。rc は暗→明
  function puff(lx, ly, r, rc, k) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (d > 0.55 && B4[y & 3][x & 3] / 16 < (d - 0.55) * 1.6) continue;
        pxl.push([x, y, pick(rc, lt(nx, ny, Math.sqrt(1 - d)) * (k === undefined ? 1 : k), x, y, 0.1)]);
      }
    }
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
    for (const q of pxl) put(q[0], q[1], q[2]);
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }
  function frameBegin() { fb.fill(0); post.length = 0; pxl.length = 0; }
  const sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const cGold = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8", "#ffffff"], 14);
  const cMetal = ramp(["#23253a", "#4d5168", "#8a90a8", "#c6cbdc", "#f6f8ff"], 12);
  const cWood = ramp(["#2a1408", "#5a3118", "#8c5a2b", "#bd8548", "#e3b26f", "#f8dfa8"], 14);
  const cRed = ramp(["#260410", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff7a62", "#ffc2ae"], 14);
  const cWhite = ramp(["#8d8aa6", "#bdbbd2", "#e6e4f2", "#fbfaff", "#ffffff"], 10);
  const cBlack = ramp(["#07050c", "#15101e", "#262033", "#3d3550", "#5f5778", "#9890b0"], 12);
  const cInk = hex("#120a1c");
  // 木目：lx,ly から 0〜1 の縞を返す
  function grain(lx, ly, f, w) { return Math.sin(ly * f + fbm(lx * 0.3, ly * 0.8) * (w || 6)) * 0.5 + 0.5; }
  // 輪郭なしの発光する玉（火・光）。rc は暗→明。中心ほど明るい
  function pball(lx, ly, r, rc) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        pxl.push([x, y, pick(rc, 1 - Math.sqrt(d) * 0.95 - (ny > 0 ? ny * 0.06 : 0), x, y, 0.09)]);
      }
    }
  }
  // 画素座標の線。cs は 始点→終点 の色の並び
  function pline(x0, y0, x1, y1, cs) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pxl.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), cs[Math.min(cs.length - 1, Math.floor(t * cs.length))]]);
    }
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  // 回転させた多角形。fn には回転前の座標が渡される
  function rpoly(L, p, cx, cy, a, fn) {
    const ca = Math.cos(a), sa = Math.sin(a);
    poly(L, p.map((q) => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]), (wx, wy, x, y) => {
      const dx = wx - cx, dy = wy - cy;
      return fn(cx + dx * ca + dy * sa, cy - dx * sa + dy * ca, x, y);
    });
  }
  function clearL(L) { L.d.fill(0); L.gl.fill(0); }

  const N = 48;
  const snow = ramp(["#6a8cc4", "#9fbde8", "#d2e4fa", "#f2f8ff", "#ffffff"], 14);
  const leaf = ramp(["#0c3018", "#1c6a30", "#3aa24a", "#7ad26a", "#c4f2a4"], 12);
  const berry = ramp(["#3a0610", "#7a0f1e", "#b8182a", "#e03438", "#ff6a58"], 10);
  const cy = 60 - 18.5, rx0 = 23, ry0 = 18.5;
  // 体（雪）
  const Bd = mk();
  ball(Bd, 34, cy, rx0, ry0, snow, (nx, ny, nz, lx, ly, x, y) => {
    let v = (fbm(x * 0.13, y * 0.13) - 0.5) * 0.12 + (h2(x, y) > 0.985 ? 0.18 : 0) - (ny > 0.55 ? (ny - 0.55) * 0.22 : 0);
    GK = h2(x * 3, y * 5) > 0.96 ? 1 : 0;
    return v;
  });
  // 南天の赤い目
  for (const ex of [24.5, 43.5]) {
    ball(Bd, ex, cy + 2, 3.5, 3.8, berry, () => 0);
    ell(Bd, ex - 1.1, cy + 0.6, 0.8, 0.7, () => cWhite[4]);
    ell(Bd, ex + 1, cy + 4, 1.0, 0.5, () => berry[4]);
  }
  tube(Bd, 31, cy + 8, 34, cy + 10, 0.5, 0.5, berry, () => -0.2); tube(Bd, 34, cy + 10, 37, cy + 8, 0.5, 0.5, berry, () => -0.2);
  fin(Bd);
  // 笹の葉の耳（上向きに描いて回す）
  function earLayer() {
    const L = mk(), len = 24, wid = 4.0, bx = 34, by = 40;
    poly(L, [[bx, by], [bx - wid * 0.9, by - len * 0.42], [bx, by - len], [bx + wid * 0.9, by - len * 0.42]], (lx, ly, x, y) => {
      const side = lx - bx, al = (by - ly) / len;
      let v = 0.55 + (side < 0 ? 0.14 : -0.1) + al * 0.1 - Math.abs(side) * 0.03 + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.08;
      if (Math.abs(side) < 0.4) v = 0.95;
      else if (Math.abs(Math.abs(side) / (wid * 0.9 * (1 - Math.abs(al - 0.42)))) % 0.28 < 0.03) v -= 0.1;
      return pick(leaf, v, x, y, 0.07);
    });
    return fin(L);
  }
  const ear = earLayer();

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const sq = Math.sin(ph * 2);
    const sx = 1 + 0.04 * sq, sy = 1 - 0.045 * sq;
    // 耳は体の後ろ
    for (const [ex, dir, w] of [[26, -0.4, 0], [42, 0.4, 1.6]]) {
      const a = dir + 0.1 * Math.sin(ph * 2 + w);
      // 耳の根元（設計座標 ex, cy-10 → 層の (34,40) に対応）
      blit(ear, a, 34, 40, (ex - 34) * Z, (cy - 10 - 40) * Z);
    }
    blit(Bd, 0, 34, 60, 0, 0, undefined, undefined, sx, sy);
    const tw = Math.max(0, Math.round(1.3 + 1.5 * Math.sin(ph + 2)));
    if (tw >= 1) spark(13 * Z, (cy - 6) * Z, Math.round(tw * 2.2), hex("#cfe6ff"), hex("#ffffff"));
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return snow_rabbit_hi;
},
function(){
const yuzu_bath_bucket_hi = (() => {
  // ゆず湯の木桶　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], pxl = [];
  let GK = 0;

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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.38; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  const FB = { d: fb, gl: new Uint8Array(size * size) };
  let SS = 1, OYY = 0;
  function setScale(s, oy) { SS = s; OYY = oy || 0; }
  function wxy(x, y) { return [34 + (x - 34) * SS, 34 + (y - 34) * SS + OYY]; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((34 + (x0 - 34) * SS) * Z)), xb = Math.min(size - 2, Math.ceil((34 + (x1 - 34) * SS) * Z));
    const ya = Math.max(1, Math.floor((34 + (y0 - 34) * SS + OYY) * Z)), yb = Math.min(size - 2, Math.ceil((34 + (y1 - 34) * SS + OYY) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn(34 + ((x + 0.5) / Z - 34) / SS, 34 + ((y + 0.5) / Z - OYY - 34) / SS, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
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
  // 太さが変わる棒。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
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
  // 筒（円柱）を点で描く。ramp=暗→明、tex(x,y,lx,ly)=明るさの補正
  function tube(L, x0, y0, x1, y1, r0, r1, rc, tex, dd) {
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(t, s, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.06 : dd));
  }
  // 球・楕円体を点で描く
  function ball(L, cx, cy, rx, ry, rc, tex, dd) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(nx, ny, nz, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.07 : dd));
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)・拡縮(sx,sy)して重ねる。cx,cyは回転の支点(設計座標)
  function blit(L, a, cx, cy, tx, ty, band, bw, sxs, sys) {
    cx *= Z; cy *= Z;
    sxs = sxs || 1; sys = sys || 1;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sxs, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sys;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + (dx * ca + dy * sa) / sxs), sy = Math.floor(cy + (-dx * sa + dy * ca) / sys);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 1 || dy >= size - 1) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 1 || dx >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 列ごとに縦へずらして重ねる（波打ちや吹き流し用）。dyFn(元の列)→ずらす画素数
  function blitCols(L, dyFn, tx, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const dx = sx + tx, sh = dyFn(sx);
      if (dx < 1 || dx >= size - 1) continue;
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const si = sy * size + sx, c = L.d[si], dy = sy + sh;
        if (!c || dy < 1 || dy >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
  // 輪郭の外に直接置く点（湯気・煙・火花など）。設計座標で指定
  function pp(lx, ly, c) { pxl.push([Math.round(lx * Z), Math.round(ly * Z), c]); }
  // やわらかい煙のかたまり。rc は暗→明
  function puff(lx, ly, r, rc, k) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (d > 0.55 && B4[y & 3][x & 3] / 16 < (d - 0.55) * 1.6) continue;
        pxl.push([x, y, pick(rc, lt(nx, ny, Math.sqrt(1 - d)) * (k === undefined ? 1 : k), x, y, 0.1)]);
      }
    }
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
    for (const q of pxl) put(q[0], q[1], q[2]);
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }
  function frameBegin() { fb.fill(0); post.length = 0; pxl.length = 0; }
  const sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const cGold = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8", "#ffffff"], 14);
  const cMetal = ramp(["#23253a", "#4d5168", "#8a90a8", "#c6cbdc", "#f6f8ff"], 12);
  const cWood = ramp(["#2a1408", "#5a3118", "#8c5a2b", "#bd8548", "#e3b26f", "#f8dfa8"], 14);
  const cRed = ramp(["#260410", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff7a62", "#ffc2ae"], 14);
  const cWhite = ramp(["#8d8aa6", "#bdbbd2", "#e6e4f2", "#fbfaff", "#ffffff"], 10);
  const cBlack = ramp(["#07050c", "#15101e", "#262033", "#3d3550", "#5f5778", "#9890b0"], 12);
  const cInk = hex("#120a1c");
  // 木目：lx,ly から 0〜1 の縞を返す
  function grain(lx, ly, f, w) { return Math.sin(ly * f + fbm(lx * 0.3, ly * 0.8) * (w || 6)) * 0.5 + 0.5; }
  // 輪郭なしの発光する玉（火・光）。rc は暗→明。中心ほど明るい
  function pball(lx, ly, r, rc) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        pxl.push([x, y, pick(rc, 1 - Math.sqrt(d) * 0.95 - (ny > 0 ? ny * 0.06 : 0), x, y, 0.09)]);
      }
    }
  }
  // 画素座標の線。cs は 始点→終点 の色の並び
  function pline(x0, y0, x1, y1, cs) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pxl.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), cs[Math.min(cs.length - 1, Math.floor(t * cs.length))]]);
    }
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  // 回転させた多角形。fn には回転前の座標が渡される
  function rpoly(L, p, cx, cy, a, fn) {
    const ca = Math.cos(a), sa = Math.sin(a);
    poly(L, p.map((q) => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]), (wx, wy, x, y) => {
      const dx = wx - cx, dy = wy - cy;
      return fn(cx + dx * ca + dy * sa, cy - dx * sa + dy * ca, x, y);
    });
  }
  function clearL(L) { L.d.fill(0); L.gl.fill(0); }

  const N = 48;
  const waterR = ramp(["#0a3c62", "#1a6a9a", "#34a4d0", "#74d4f0", "#c8f6ff"], 14);
  const yuzuR = ramp(["#9a6a00", "#d8a000", "#ffd21a", "#ffe85a", "#fff6a8"], 14);
  const brass = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8"], 12);
  const steam = ramp(["#b4bad0", "#dde0ec", "#f6f8fe", "#ffffff"], 8);
  const cx = 34, ty0 = 29, by0 = 54, trx = 27, brx = 24, tr = 8, br = 6.5;
  const topY = (x) => ty0 + tr * Math.sqrt(Math.max(0, 1 - ((x - cx) / trx) ** 2));
  const botY = (x) => by0 + br * Math.sqrt(Math.max(0, 1 - ((x - cx) / brx) ** 2));
  const B = mk();
  const pts = [];
  for (let x = cx - trx; x <= cx + trx; x += 1) pts.push([x, topY(x)]);
  for (let x = cx + brx; x >= cx - brx; x -= 1) pts.push([x, botY(x)]);
  poly(B, pts, (lx, ly, x, y) => {
    const d = (lx - cx) / trx, stave = (((lx - 7) % 6) + 6) % 6, rt = ly - topY(lx);
    const band = (rt > 3.2 && rt < 6.2) || (rt > 17.5 && rt < 20.5);
    if (band) {
      const bb = rt < 10 ? rt - 3.2 : rt - 17.5;
      GK = 1;
      return pick(brass, 0.78 - Math.abs(bb / 3 - 0.35) * 0.8 - Math.abs(d + 0.28) * 0.5 + (vn(lx * 3, ly * 3) - 0.5) * 0.05, x, y, 0.06);
    }
    let v = 0.82 - Math.abs(d + 0.28) * 0.95 + (grain(lx, ly, 1.2, 6) - 0.5) * 0.1 + (h2(x >> 1, y) - 0.5) * 0.03;
    if (stave < 0.9) v -= 0.3; else if (stave < 1.8) v += 0.07;
    if (rt < 2.6) v -= 0.1;
    return pick(cWood, v, x, y, 0.07);
  });
  // 縁と湯面
  ell(B, cx, ty0, trx + 0.5, tr + 0.5, (nx, ny, nz, lx, ly, x, y) => pick(cWood, 0.82 - ny * 0.2 - (lx > 40 ? 0.1 : 0), x, y, 0.06));
  ell(B, cx, ty0 + 0.3, trx - 1.8, tr - 1.8, (nx, ny, nz, lx, ly, x, y) => pick(cWood, 0.22 + ny * -0.1, x, y, 0.06));
  ell(B, cx, ty0 + 0.6, trx - 2.6, tr - 2.6, (nx, ny, nz, lx, ly, x, y) => pick(waterR, 0.58 - ny * 0.3 + (nx < -0.4 ? 0.1 : 0) + (fbm(x * 0.12, y * 0.3) - 0.5) * 0.12, x, y, 0.08));
  tube(B, 10, ty0 - 2, 22, ty0 - 7, 0.5, 0.5, cWood, () => 0.45);
  fin(B);

  function yuzu(x, y) {
    // 湯面の波紋
    ring(FB, x, y + 3.4, 9.2, 4.4, 0.22, (nx, ny, nz, lx, ly, xx, yy) => (ny > -0.15 ? pick(waterR, 0.92, xx, yy, 0.05) : pick(waterR, 0.72, xx, yy, 0.05)));
    ball(FB, x, y, 5.9, 5.6, yuzuR, (nx, ny, nz, lx, ly, xx, yy) => (h2(xx >> 1, yy >> 1) > 0.86 ? -0.14 : 0) + (fbm(xx * 0.2, yy * 0.2) - 0.5) * 0.08);
    ell(FB, x - 2.4, y - 2.6, 1.2, 0.7, () => yuzuR[4]);
    tube(FB, x, y - 5.4, x + 2, y - 7, 0.6, 0.6, cWood, () => -0.2);
  }
  function render(t) {
    const ph = t * Math.PI * 2 / N;
    blit(B, 0, 0, 0, 0, 0);
    yuzu(26, 30 + 1.0 * Math.sin(ph * 2));
    yuzu(41.5, 31 + 1.0 * Math.sin(ph * 2 + Math.PI));
    // 湯気
    for (let w = 0; w < 3; w++) {
      const base = 24 + w * 10, top = ((t / N * 2 + w / 3) % 1 + 1) % 1;
      for (let y = 21; y > 6; y -= 1.6) {
        const s = (21 - y) / 15, vis = top * 1.2 - s;
        if (vis < 0 || vis > 0.6) continue;
        const xx = base + 3 * Math.sin(y * 0.42 + ph * 2 + w * 2) * (0.4 + s);
        puff(xx, y, 1.5 + s * 1.4, steam, 1.1);
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return yuzu_bath_bucket_hi;
},
function(){
const mikoshi_shrine_hi = (() => {
  // お神輿　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], pxl = [];
  let GK = 0;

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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.38; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  const FB = { d: fb, gl: new Uint8Array(size * size) };
  let SS = 1, OYY = 0;
  function setScale(s, oy) { SS = s; OYY = oy || 0; }
  function wxy(x, y) { return [34 + (x - 34) * SS, 34 + (y - 34) * SS + OYY]; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((34 + (x0 - 34) * SS) * Z)), xb = Math.min(size - 2, Math.ceil((34 + (x1 - 34) * SS) * Z));
    const ya = Math.max(1, Math.floor((34 + (y0 - 34) * SS + OYY) * Z)), yb = Math.min(size - 2, Math.ceil((34 + (y1 - 34) * SS + OYY) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn(34 + ((x + 0.5) / Z - 34) / SS, 34 + ((y + 0.5) / Z - OYY - 34) / SS, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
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
  // 太さが変わる棒。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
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
  // 筒（円柱）を点で描く。ramp=暗→明、tex(x,y,lx,ly)=明るさの補正
  function tube(L, x0, y0, x1, y1, r0, r1, rc, tex, dd) {
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(t, s, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.06 : dd));
  }
  // 球・楕円体を点で描く
  function ball(L, cx, cy, rx, ry, rc, tex, dd) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(nx, ny, nz, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.07 : dd));
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)・拡縮(sx,sy)して重ねる。cx,cyは回転の支点(設計座標)
  function blit(L, a, cx, cy, tx, ty, band, bw, sxs, sys) {
    cx *= Z; cy *= Z;
    sxs = sxs || 1; sys = sys || 1;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sxs, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sys;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + (dx * ca + dy * sa) / sxs), sy = Math.floor(cy + (-dx * sa + dy * ca) / sys);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 1 || dy >= size - 1) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 1 || dx >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 列ごとに縦へずらして重ねる（波打ちや吹き流し用）。dyFn(元の列)→ずらす画素数
  function blitCols(L, dyFn, tx, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const dx = sx + tx, sh = dyFn(sx);
      if (dx < 1 || dx >= size - 1) continue;
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const si = sy * size + sx, c = L.d[si], dy = sy + sh;
        if (!c || dy < 1 || dy >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
  // 輪郭の外に直接置く点（湯気・煙・火花など）。設計座標で指定
  function pp(lx, ly, c) { pxl.push([Math.round(lx * Z), Math.round(ly * Z), c]); }
  // やわらかい煙のかたまり。rc は暗→明
  function puff(lx, ly, r, rc, k) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (d > 0.55 && B4[y & 3][x & 3] / 16 < (d - 0.55) * 1.6) continue;
        pxl.push([x, y, pick(rc, lt(nx, ny, Math.sqrt(1 - d)) * (k === undefined ? 1 : k), x, y, 0.1)]);
      }
    }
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
    for (const q of pxl) put(q[0], q[1], q[2]);
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }
  function frameBegin() { fb.fill(0); post.length = 0; pxl.length = 0; }
  const sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const cGold = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8", "#ffffff"], 14);
  const cMetal = ramp(["#23253a", "#4d5168", "#8a90a8", "#c6cbdc", "#f6f8ff"], 12);
  const cWood = ramp(["#2a1408", "#5a3118", "#8c5a2b", "#bd8548", "#e3b26f", "#f8dfa8"], 14);
  const cRed = ramp(["#260410", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff7a62", "#ffc2ae"], 14);
  const cWhite = ramp(["#8d8aa6", "#bdbbd2", "#e6e4f2", "#fbfaff", "#ffffff"], 10);
  const cBlack = ramp(["#07050c", "#15101e", "#262033", "#3d3550", "#5f5778", "#9890b0"], 12);
  const cInk = hex("#120a1c");
  // 木目：lx,ly から 0〜1 の縞を返す
  function grain(lx, ly, f, w) { return Math.sin(ly * f + fbm(lx * 0.3, ly * 0.8) * (w || 6)) * 0.5 + 0.5; }
  // 輪郭なしの発光する玉（火・光）。rc は暗→明。中心ほど明るい
  function pball(lx, ly, r, rc) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        pxl.push([x, y, pick(rc, 1 - Math.sqrt(d) * 0.95 - (ny > 0 ? ny * 0.06 : 0), x, y, 0.09)]);
      }
    }
  }
  // 画素座標の線。cs は 始点→終点 の色の並び
  function pline(x0, y0, x1, y1, cs) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pxl.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), cs[Math.min(cs.length - 1, Math.floor(t * cs.length))]]);
    }
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  // 回転させた多角形。fn には回転前の座標が渡される
  function rpoly(L, p, cx, cy, a, fn) {
    const ca = Math.cos(a), sa = Math.sin(a);
    poly(L, p.map((q) => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]), (wx, wy, x, y) => {
      const dx = wx - cx, dy = wy - cy;
      return fn(cx + dx * ca + dy * sa, cy - dx * sa + dy * ca, x, y);
    });
  }
  function clearL(L) { L.d.fill(0); L.gl.fill(0); }

  const N = 48;
  const lacq = ramp(["#050309", "#120c1c", "#241a34", "#3a2e52", "#5a4c78", "#a49cc4"], 14);
  const cDoor = cRed;
  setScale(0.93, 0);
  const B = mk();
  // 担ぎ棒
  for (const py of [54, 58]) {
    tube(B, 5, py + 1.5, 63, py + 1.5, 1.6, 1.6, cWood, (t, s, lx, ly, x, y) => (grain(lx, ly, 3, 5) - 0.5) * 0.12);
    ball(B, 5.4, py + 1.5, 1.7, 1.7, cGold, () => 0); ball(B, 62.6, py + 1.5, 1.7, 1.7, cGold, () => -0.1);
  }
  // 土台
  rect(B, 13, 47, 55, 54, (lx, ly, x, y) => {
    let v = 0.55 - (ly - 47) * 0.07 + (vn(lx * 3, ly * 3) - 0.5) * 0.05;
    GK = 0;
    if (ly < 48.2 || ly > 52.8) return pick(cGold, ly < 48.2 ? 0.92 : 0.45, x, y, 0.06);
    return pick(lacq, v, x, y, 0.07);
  });
  for (const bx of [16, 33, 50]) rect(B, bx, 48, bx + 3, 53, (lx, ly, x, y) => pick(cGold, 0.75 - (lx - bx) * 0.12, x, y, 0.06));
  // 胴（黒漆の社）
  rect(B, 18, 29, 50, 47, (lx, ly, x, y) => {
    const v = 0.5 - (lx - 18) * 0.012 + (lx < 22 ? 0.1 : 0) + (1 - (ly - 29) / 18) * 0.1 + (vn(lx * 2, ly * 2) - 0.5) * 0.05;
    return pick(lacq, v, x, y, 0.07);
  });
  tube(B, 19.5, 30, 19.5, 47, 1.5, 1.5, cGold, () => 0.04); tube(B, 48.5, 30, 48.5, 47, 1.5, 1.5, cGold, () => -0.14);
  rect(B, 18, 29, 50, 32, (lx, ly, x, y) => pick(cGold, 0.85 - (ly - 29) * 0.18, x, y, 0.06));
  // 観音扉と金具
  for (const dx of [23, 35]) {
    rect(B, dx, 34, dx + 10, 46, (lx, ly, x, y) => {
      const edge = ly < 36 || ly > 44 || lx < dx + 1 || lx > dx + 8;
      let v = edge ? 0.3 : 0.62 - (lx - dx) * 0.035 + (fbm(x * 0.18, y * 0.18) - 0.5) * 0.06;
      if (!edge && ((Math.floor((lx - dx) * 1.1) + Math.floor((ly - 36) * 1.1)) % 2 === 0) && Math.abs(ly - 40) > 2.2) v -= 0.05;
      return pick(cDoor, v, x, y, 0.07);
    });
  }
  rect(B, 23, 34, 45, 35, (lx, ly, x, y) => pick(cGold, 0.8, x, y, 0.06));
  rect(B, 33, 34, 35, 46, (lx, ly, x, y) => pick(cGold, lx < 34 ? 0.7 : 0.45, x, y, 0.06));
  for (const ox of [26, 28, 38, 40]) for (const oy of [38, 42]) ball(B, ox, oy, 0.55, 0.55, cGold, () => 0.1);
  ball(B, 31.2, 40, 0.7, 0.7, cGold, () => 0.15); ball(B, 36.8, 40, 0.7, 0.7, cGold, () => 0.15);
  // 屋根
  poly(B, [[5, 24], [10, 30], [58, 30], [63, 24], [55, 22], [47, 14], [21, 14], [13, 22]], (lx, ly, x, y) => {
    let v = 0.62 - (ly - 14) * 0.022 - (lx > 34 ? 0.1 : 0) + (vn(lx * 3, ly * 1.2) - 0.5) * 0.06;
    // 瓦の筋
    if (Math.abs(((lx - 5) % 4.6) - 2.3) < 0.28 && ly > 14) v -= 0.1;
    if (ly > 27.5) v -= 0.12;
    return pick(lacq, v, x, y, 0.07);
  });
  tube(B, 10, 29.6, 58, 29.6, 0.8, 0.8, cGold, (t, s) => 0.06 - s * 0.12 + (GK = 1, 0));
  for (const [x0, y0, x1, y1, k] of [[5, 24, 10, 30, 0.06], [63, 24, 58, 30, -0.15], [21, 14, 13, 22, 0.05], [47, 14, 55, 22, -0.12], [13, 22, 5, 24, 0.05], [55, 22, 63, 24, -0.12]])
    tube(B, x0, y0, x1, y1, 0.75, 0.75, cGold, () => k);
  tube(B, 21, 14, 47, 14, 0.95, 0.95, cGold, (t, s) => 0.05 - s * 0.1);
  for (let k = 0; k < 7; k++) {
    const dx = 17 + k * 6;
    poly(B, [[dx, 21], [dx + 2.2, 24], [dx, 27], [dx - 2.2, 24]], (lx, ly, x, y) => pick(cGold, (lx < dx ? 0.82 : 0.55) + (ly < 24 ? 0.05 : -0.05), x, y, 0.06));
  }
  // 宝珠と鳳凰
  ball(B, 34, 11.5, 2.8, 2.6, cGold, () => 0);
  ball(B, 34, 8.4, 4.3, 3.0, cGold, () => 0.03);
  ball(B, 30.2, 5.4, 2.2, 2.2, cGold, () => 0.05);
  poly(B, [[28.2, 4.6], [25.2, 5.6], [28.4, 6.4]], (lx, ly, x, y) => pick(cGold, 0.35, x, y, 0.06));
  ell(B, 29.6, 4.9, 0.5, 0.5, () => cInk);
  poly(B, [[33, 8], [37.5, 1.4], [41, 3], [39, 8]], (lx, ly, x, y) => pick(cGold, 0.8 - (lx - 33) * 0.04 - (ly < 4 ? 0 : 0.1), x, y, 0.06));
  tube(B, 37, 8, 44, 4.5, 1.2, 0.5, cGold, (t) => 0.05 - t * 0.1); tube(B, 37, 9, 45, 8, 1.1, 0.4, cGold, (t) => 0.15 - t * 0.2); tube(B, 36, 10, 43, 11.5, 1.0, 0.4, cGold, (t) => -0.05 - t * 0.1);
  fin(B);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const up = Math.round(3 * Math.abs(Math.sin(ph * 2)));
    const sw1 = 1.6 * Math.sin(ph * 2 - 0.6);
    blit(B, 0, 0, 0, 0, Math.round((1 - up) * Z));
    setScale(0.93, 1 - up);
    for (const tx of [7, 61]) {
      const s = tx < 30 ? sw1 : -sw1;
      tube(FB, tx, 25, tx + s * 0.5, 31, 0.55, 0.55, cGold, () => 0);
      ball(FB, tx + s * 0.5, 32, 1.8, 1.8, cRed, () => 0);
      tube(FB, tx + s * 0.5, 33, tx + s, 40, 1.3, 0.8, cRed, (tt, ss, lx, ly, x, y) => ((Math.floor(ly * 2.4) & 1) ? -0.08 : 0.06));
    }
    setScale(0.93, 0);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return mikoshi_shrine_hi;
},
function(){
const festival_float_hi = (() => {
  // 祭りの山車　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], pxl = [];
  let GK = 0;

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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.38; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  const FB = { d: fb, gl: new Uint8Array(size * size) };
  let SS = 1, OYY = 0;
  function setScale(s, oy) { SS = s; OYY = oy || 0; }
  function wxy(x, y) { return [34 + (x - 34) * SS, 34 + (y - 34) * SS + OYY]; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((34 + (x0 - 34) * SS) * Z)), xb = Math.min(size - 2, Math.ceil((34 + (x1 - 34) * SS) * Z));
    const ya = Math.max(1, Math.floor((34 + (y0 - 34) * SS + OYY) * Z)), yb = Math.min(size - 2, Math.ceil((34 + (y1 - 34) * SS + OYY) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn(34 + ((x + 0.5) / Z - 34) / SS, 34 + ((y + 0.5) / Z - OYY - 34) / SS, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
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
  // 太さが変わる棒。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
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
  // 筒（円柱）を点で描く。ramp=暗→明、tex(x,y,lx,ly)=明るさの補正
  function tube(L, x0, y0, x1, y1, r0, r1, rc, tex, dd) {
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(t, s, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.06 : dd));
  }
  // 球・楕円体を点で描く
  function ball(L, cx, cy, rx, ry, rc, tex, dd) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(nx, ny, nz, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.07 : dd));
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)・拡縮(sx,sy)して重ねる。cx,cyは回転の支点(設計座標)
  function blit(L, a, cx, cy, tx, ty, band, bw, sxs, sys) {
    cx *= Z; cy *= Z;
    sxs = sxs || 1; sys = sys || 1;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sxs, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sys;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + (dx * ca + dy * sa) / sxs), sy = Math.floor(cy + (-dx * sa + dy * ca) / sys);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 1 || dy >= size - 1) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 1 || dx >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 列ごとに縦へずらして重ねる（波打ちや吹き流し用）。dyFn(元の列)→ずらす画素数
  function blitCols(L, dyFn, tx, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const dx = sx + tx, sh = dyFn(sx);
      if (dx < 1 || dx >= size - 1) continue;
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const si = sy * size + sx, c = L.d[si], dy = sy + sh;
        if (!c || dy < 1 || dy >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
  // 輪郭の外に直接置く点（湯気・煙・火花など）。設計座標で指定
  function pp(lx, ly, c) { pxl.push([Math.round(lx * Z), Math.round(ly * Z), c]); }
  // やわらかい煙のかたまり。rc は暗→明
  function puff(lx, ly, r, rc, k) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (d > 0.55 && B4[y & 3][x & 3] / 16 < (d - 0.55) * 1.6) continue;
        pxl.push([x, y, pick(rc, lt(nx, ny, Math.sqrt(1 - d)) * (k === undefined ? 1 : k), x, y, 0.1)]);
      }
    }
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
    for (const q of pxl) put(q[0], q[1], q[2]);
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }
  function frameBegin() { fb.fill(0); post.length = 0; pxl.length = 0; }
  const sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const cGold = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8", "#ffffff"], 14);
  const cMetal = ramp(["#23253a", "#4d5168", "#8a90a8", "#c6cbdc", "#f6f8ff"], 12);
  const cWood = ramp(["#2a1408", "#5a3118", "#8c5a2b", "#bd8548", "#e3b26f", "#f8dfa8"], 14);
  const cRed = ramp(["#260410", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff7a62", "#ffc2ae"], 14);
  const cWhite = ramp(["#8d8aa6", "#bdbbd2", "#e6e4f2", "#fbfaff", "#ffffff"], 10);
  const cBlack = ramp(["#07050c", "#15101e", "#262033", "#3d3550", "#5f5778", "#9890b0"], 12);
  const cInk = hex("#120a1c");
  // 木目：lx,ly から 0〜1 の縞を返す
  function grain(lx, ly, f, w) { return Math.sin(ly * f + fbm(lx * 0.3, ly * 0.8) * (w || 6)) * 0.5 + 0.5; }
  // 輪郭なしの発光する玉（火・光）。rc は暗→明。中心ほど明るい
  function pball(lx, ly, r, rc) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        pxl.push([x, y, pick(rc, 1 - Math.sqrt(d) * 0.95 - (ny > 0 ? ny * 0.06 : 0), x, y, 0.09)]);
      }
    }
  }
  // 画素座標の線。cs は 始点→終点 の色の並び
  function pline(x0, y0, x1, y1, cs) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pxl.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), cs[Math.min(cs.length - 1, Math.floor(t * cs.length))]]);
    }
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  // 回転させた多角形。fn には回転前の座標が渡される
  function rpoly(L, p, cx, cy, a, fn) {
    const ca = Math.cos(a), sa = Math.sin(a);
    poly(L, p.map((q) => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]), (wx, wy, x, y) => {
      const dx = wx - cx, dy = wy - cy;
      return fn(cx + dx * ca + dy * sa, cy - dx * sa + dy * ca, x, y);
    });
  }
  function clearL(L) { L.d.fill(0); L.gl.fill(0); }

  const N = 48;
  const lacq = ramp(["#050309", "#120c1c", "#241a34", "#3a2e52", "#5a4c78", "#a49cc4"], 14);
  const wheelC = ramp(["#07050c", "#15101e", "#2a2236", "#4a3e62", "#7a6e96"], 12);
  const flame = ramp(["#c8480e", "#ff8a24", "#ffc94a", "#fff0a0", "#ffffff"], 8);
  setScale(0.92, 0.9);
  const B = mk();
  // 下段（赤い幕）
  rect(B, 8, 33, 60, 54, (lx, ly, x, y) => {
    let v = 0.55 + 0.22 * Math.sin((lx - 8) * 1.15) - (ly - 33) * 0.006 + (lx < 12 ? 0.05 : 0) - (lx > 56 ? 0.08 : 0);
    v += (fbm(x * 0.12, y * 0.4) - 0.5) * 0.08;
    if (ly < 36) v += 0.15;
    if (ly > 50) v -= 0.12;
    return pick(cRed, v, x, y, 0.07);
  });
  for (let k = 0; k < 9; k++) tube(B, 10 + k * 5.7, 36, 10 + k * 5.7, 52, 0.3, 0.3, cRed, () => -0.5);
  rect(B, 8, 33, 60, 35.4, (lx, ly, x, y) => pick(cGold, 0.88 - (ly - 33) * 0.22, x, y, 0.06));
  rect(B, 8, 52, 60, 54, (lx, ly, x, y) => pick(cGold, 0.55 + ((Math.floor(lx * 1.1) & 1) ? 0.2 : -0.1), x, y, 0.06));
  for (let k = 0; k < 13; k++) rect(B, 8 + k * 4, 54, 10 + k * 4, 56.2, (lx, ly, x, y) => pick(cGold, 0.7 - (ly - 54) * 0.15 - (lx - 8 - k * 4) * 0.1, x, y, 0.06));
  // 家紋
  ball(B, 34, 43, 5.5, 5.5, cGold, () => 0.05);
  ball(B, 34, 43, 3.4, 3.4, cRed, () => -0.05);
  ball(B, 34, 43, 1.4, 1.4, cGold, () => 0.1);
  // 上段（彫り物の層）
  rect(B, 16, 19, 52, 34, (lx, ly, x, y) => {
    let v = 0.5 - (lx - 16) * 0.004 + (ly < 22 ? 0.12 : 0) + (grain(lx, ly, 2.2, 5) - 0.5) * 0.12;
    if (lx < 20 || lx > 48) return pick(cWood, 0.55 - (lx > 34 ? 0.12 : 0) + (grain(lx, ly, 2, 5) - 0.5) * 0.12, x, y, 0.07);
    return pick(lacq, v - 0.12, x, y, 0.07);
  });
  for (let k = 0; k < 4; k++) {
    const px = 22 + k * 7.4;
    ball(B, px, 27, 3.2, 3.8, cGold, () => 0);
    ball(B, px, 27, 1.6, 2, cRed, () => 0);
  }
  rect(B, 20, 22, 48, 23, (lx, ly, x, y) => pick(cGold, 0.85, x, y, 0.06)); rect(B, 20, 31, 48, 32, (lx, ly, x, y) => pick(cGold, 0.5, x, y, 0.06));
  // 庇と屋根
  poly(B, [[3, 34], [10, 30], [58, 30], [65, 34], [60, 36], [8, 36]], (lx, ly, x, y) => pick(lacq, 0.62 - (ly - 30) * 0.1 + (lx < 34 ? 0.05 : -0.04), x, y, 0.07));
  tube(B, 10, 30, 58, 30, 0.75, 0.75, cGold, (t, s) => 0.05 - s * 0.1); tube(B, 3, 34, 65, 34, 0.5, 0.5, cGold, () => -0.1);
  poly(B, [[10, 20], [18, 12], [50, 12], [58, 20], [52, 21], [16, 21]], (lx, ly, x, y) => pick(lacq, 0.65 - (ly - 12) * 0.05 + (lx < 34 ? 0.05 : -0.06) + (vn(lx * 3, ly) - 0.5) * 0.06, x, y, 0.07));
  tube(B, 10, 20, 58, 20, 0.7, 0.7, cGold, (t, s) => 0.05 - s * 0.1); tube(B, 18, 12, 50, 12, 0.7, 0.7, cGold, (t, s) => 0.08 - s * 0.1);
  tube(B, 18, 12, 10, 20, 0.5, 0.5, cGold, () => 0.1); tube(B, 50, 12, 58, 20, 0.5, 0.5, cGold, () => -0.15);
  // 頂の飾り
  tube(B, 34, 12, 34, 8, 0.8, 0.8, cGold, () => 0);
  ball(B, 34, 7.2, 2.7, 2.7, cGold, () => 0.05);
  fin(B);

  function wheel(wx, ph) {
    ball(FB, wx, 53, 9, 9, wheelC, (nx, ny, nz, lx, ly, x, y) => (Math.hypot(nx, ny) > 0.78 ? 0.08 : 0) + (h2(x, y) - 0.5) * 0.03);
    ell(FB, wx, 53, 6.5, 6.5, (nx, ny, nz, lx, ly, x, y) => pick(wheelC, 0.18 + (nz < 0.4 ? 0.05 : 0), x, y, 0.06));
    for (let k = 0; k < 8; k++) {
      const a = ph / 4 + k * Math.PI / 4;
      tube(FB, wx, 53, wx + Math.cos(a) * 6.4, 53 + Math.sin(a) * 6.4, 0.8, 0.8, wheelC, () => (k & 1 ? 0.45 : 0.3));
    }
    tube(FB, wx, 53, wx, 53, 0.1, 0.1, wheelC, () => 0);
    ball(FB, wx, 53, 2.5, 2.5, cGold, () => 0);
    ell(FB, wx - 0.5, 52.4, 0.7, 0.6, () => cGold[5]);
  }
  function render(t) {
    const ph = t * Math.PI * 2 / N;
    blit(B, 0, 0, 0, 0, 0);
    setScale(0.92, 0.9);
    // 提灯
    [8, 21, 34, 47, 60].forEach((lx0, k) => {
      const x = lx0 + 1.4 * Math.sin(ph + k * 1.1);
      tube(FB, lx0, 36, x, 39, 0.45, 0.45, cWood, () => -0.1);
      const glow = 0.5 + 0.5 * Math.sin(ph * 2 + k * 1.7);
      ball(FB, x, 43, 4.2, 5.2, cRed, (nx, ny, nz) => 0.1 + glow * 0.12);
      ell(FB, x, 43, 2.1, 4.4, (nx, ny, nz, lx, ly, xx, yy) => pick(flame, 0.35 + glow * 0.45 + (nz - 0.5) * 0.3 - Math.abs(ny) * 0.2, xx, yy, 0.08));
      rect(FB, x - 2.2, 37.6, x + 2.2, 38.6, (lx, ly, xx, yy) => pick(lacq, 0.3, xx, yy, 0.05));
      rect(FB, x - 2.2, 47.4, x + 2.2, 48.4, (lx, ly, xx, yy) => pick(lacq, 0.2, xx, yy, 0.05));
    });
    wheel(18, ph); wheel(50, ph);
    setScale(1, 0);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return festival_float_hi;
},
function(){
const fox_mask_hi = (() => {
  // 狐のお面　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], pxl = [];
  let GK = 0;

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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.38; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  const FB = { d: fb, gl: new Uint8Array(size * size) };
  let SS = 1, OYY = 0;
  function setScale(s, oy) { SS = s; OYY = oy || 0; }
  function wxy(x, y) { return [34 + (x - 34) * SS, 34 + (y - 34) * SS + OYY]; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((34 + (x0 - 34) * SS) * Z)), xb = Math.min(size - 2, Math.ceil((34 + (x1 - 34) * SS) * Z));
    const ya = Math.max(1, Math.floor((34 + (y0 - 34) * SS + OYY) * Z)), yb = Math.min(size - 2, Math.ceil((34 + (y1 - 34) * SS + OYY) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn(34 + ((x + 0.5) / Z - 34) / SS, 34 + ((y + 0.5) / Z - OYY - 34) / SS, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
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
  // 太さが変わる棒。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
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
  // 筒（円柱）を点で描く。ramp=暗→明、tex(x,y,lx,ly)=明るさの補正
  function tube(L, x0, y0, x1, y1, r0, r1, rc, tex, dd) {
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(t, s, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.06 : dd));
  }
  // 球・楕円体を点で描く
  function ball(L, cx, cy, rx, ry, rc, tex, dd) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(nx, ny, nz, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.07 : dd));
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)・拡縮(sx,sy)して重ねる。cx,cyは回転の支点(設計座標)
  function blit(L, a, cx, cy, tx, ty, band, bw, sxs, sys) {
    cx *= Z; cy *= Z;
    sxs = sxs || 1; sys = sys || 1;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sxs, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sys;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + (dx * ca + dy * sa) / sxs), sy = Math.floor(cy + (-dx * sa + dy * ca) / sys);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 1 || dy >= size - 1) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 1 || dx >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 列ごとに縦へずらして重ねる（波打ちや吹き流し用）。dyFn(元の列)→ずらす画素数
  function blitCols(L, dyFn, tx, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const dx = sx + tx, sh = dyFn(sx);
      if (dx < 1 || dx >= size - 1) continue;
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const si = sy * size + sx, c = L.d[si], dy = sy + sh;
        if (!c || dy < 1 || dy >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
  // 輪郭の外に直接置く点（湯気・煙・火花など）。設計座標で指定
  function pp(lx, ly, c) { pxl.push([Math.round(lx * Z), Math.round(ly * Z), c]); }
  // やわらかい煙のかたまり。rc は暗→明
  function puff(lx, ly, r, rc, k) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (d > 0.55 && B4[y & 3][x & 3] / 16 < (d - 0.55) * 1.6) continue;
        pxl.push([x, y, pick(rc, lt(nx, ny, Math.sqrt(1 - d)) * (k === undefined ? 1 : k), x, y, 0.1)]);
      }
    }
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
    for (const q of pxl) put(q[0], q[1], q[2]);
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }
  function frameBegin() { fb.fill(0); post.length = 0; pxl.length = 0; }
  const sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const cGold = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8", "#ffffff"], 14);
  const cMetal = ramp(["#23253a", "#4d5168", "#8a90a8", "#c6cbdc", "#f6f8ff"], 12);
  const cWood = ramp(["#2a1408", "#5a3118", "#8c5a2b", "#bd8548", "#e3b26f", "#f8dfa8"], 14);
  const cRed = ramp(["#260410", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff7a62", "#ffc2ae"], 14);
  const cWhite = ramp(["#8d8aa6", "#bdbbd2", "#e6e4f2", "#fbfaff", "#ffffff"], 10);
  const cBlack = ramp(["#07050c", "#15101e", "#262033", "#3d3550", "#5f5778", "#9890b0"], 12);
  const cInk = hex("#120a1c");
  // 木目：lx,ly から 0〜1 の縞を返す
  function grain(lx, ly, f, w) { return Math.sin(ly * f + fbm(lx * 0.3, ly * 0.8) * (w || 6)) * 0.5 + 0.5; }
  // 輪郭なしの発光する玉（火・光）。rc は暗→明。中心ほど明るい
  function pball(lx, ly, r, rc) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        pxl.push([x, y, pick(rc, 1 - Math.sqrt(d) * 0.95 - (ny > 0 ? ny * 0.06 : 0), x, y, 0.09)]);
      }
    }
  }
  // 画素座標の線。cs は 始点→終点 の色の並び
  function pline(x0, y0, x1, y1, cs) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pxl.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), cs[Math.min(cs.length - 1, Math.floor(t * cs.length))]]);
    }
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  // 回転させた多角形。fn には回転前の座標が渡される
  function rpoly(L, p, cx, cy, a, fn) {
    const ca = Math.cos(a), sa = Math.sin(a);
    poly(L, p.map((q) => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]), (wx, wy, x, y) => {
      const dx = wx - cx, dy = wy - cy;
      return fn(cx + dx * ca + dy * sa, cy - dx * sa + dy * ca, x, y);
    });
  }
  function clearL(L) { L.d.fill(0); L.gl.fill(0); }

  const N = 48;
  const face = ramp(["#7a6f8c", "#a89fba", "#d4cde0", "#f0ecf4", "#fffcf6"], 14);
  const vermil = ramp(["#3a0510", "#7a0f1e", "#b81c28", "#e03a36", "#ff6a52", "#ffa890"], 14);
  const cordR = ramp(["#4a0612", "#8a1224", "#c92a34", "#ee5446", "#ff8f78"], 10);
  setScale(0.88, -3);
  const M = mk();
  const faceShade = (lx, ly, x, y) => {
    const nx = (lx - 34) / 28, ny = (ly - 34) / 28;
    let v = 0.7 - nx * 0.4 - ny * 0.2 - nx * nx * 0.5;
    v += (fbm(x * 0.14, y * 0.14) - 0.5) * 0.07 + (h2(x, y) - 0.5) * 0.02;
    // 古い和紙の細かな傷
    if (h2(x * 7, y * 3) > 0.992) v -= 0.18;
    GK = 1;
    return pick(face, v, x, y, 0.07);
  };
  // 耳
  poly(M, [[9, 27], [8, 4], [26, 17]], (lx, ly, x, y) => pick(face, 0.78 - (ly - 4) * 0.008 - (lx > 17 ? 0.15 : 0) + fbm(x * 0.2, y * 0.2) * 0.05, x, y, 0.07));
  poly(M, [[59, 27], [60, 4], [42, 17]], (lx, ly, x, y) => pick(face, 0.5 - (ly - 4) * 0.006 + (lx > 54 ? 0.06 : 0) + fbm(x * 0.2, y * 0.2) * 0.05, x, y, 0.07));
  poly(M, [[11.5, 22], [11, 10], [20, 17]], (lx, ly, x, y) => pick(vermil, 0.62 - (ly - 10) * 0.012 + (lx - 11) * 0.01, x, y, 0.07));
  poly(M, [[56.5, 22], [57, 10], [48, 17]], (lx, ly, x, y) => pick(vermil, 0.42 - (ly - 10) * 0.012, x, y, 0.07));
  // 顔
  poly(M, [[8, 24], [34, 14], [60, 24], [62, 38], [51, 49], [41, 57], [34, 60], [27, 57], [17, 49], [6, 38]], faceShade);
  // 鼻筋の面
  poly(M, [[30, 36], [38, 36], [36, 52], [32, 52]], (lx, ly, x, y) => pick(face, (lx < 34 ? 0.92 : 0.7) + (vn(lx * 3, ly * 3) - 0.5) * 0.06, x, y, 0.07));
  // 目の隈取り
  poly(M, [[12, 26], [30, 32], [29, 36], [14, 31.5]], (lx, ly, x, y) => pick(vermil, 0.68 - (ly - 26) * 0.05 + (lx - 12) * 0.003, x, y, 0.08));
  poly(M, [[56, 26], [38, 32], [39, 36], [54, 31.5]], (lx, ly, x, y) => pick(vermil, 0.5 - (ly - 26) * 0.05, x, y, 0.08));
  poly(M, [[16.5, 29.5], [28, 33], [27, 34.4], [17, 31.8]], () => cInk);
  poly(M, [[51.5, 29.5], [40, 33], [41, 34.4], [51, 31.8]], () => cInk);
  ell(M, 21, 30.8, 0.7, 0.45, () => cWhite[4]); ell(M, 47, 30.8, 0.7, 0.45, () => cWhite[4]);
  // 眉と額の模様
  tube(M, 14, 22, 29, 27, 1.0, 0.6, vermil, () => 0.05); tube(M, 54, 22, 39, 27, 1.0, 0.6, vermil, () => -0.15);
  poly(M, [[30, 20], [38, 20], [34, 29]], (lx, ly, x, y) => pick(vermil, (lx < 34 ? 0.66 : 0.46) - (ly - 20) * 0.015, x, y, 0.07));
  // 頬のひげ模様
  for (let k = 0; k < 3; k++) {
    const yy = 40 + k * 4.2;
    tube(M, 9 + k * 1.8, yy - 1, 21 + k * 2.2, yy + 3.2 - k * 0.4, 0.6, 1.1, vermil, () => 0.1);
    tube(M, 59 - k * 1.8, yy - 1, 47 - k * 2.2, yy + 3.2 - k * 0.4, 0.6, 1.1, vermil, () => -0.12);
  }
  // 鼻と口
  ball(M, 34, 57, 3.6, 2.6, vermil, () => -0.05);
  tube(M, 34, 51, 34, 54.6, 0.55, 0.55, vermil, () => 0);
  tube(M, 30, 53, 34, 56, 0.5, 0.5, vermil, () => 0.1); tube(M, 38, 53, 34, 56, 0.5, 0.5, vermil, () => -0.1);
  ell(M, 32.8, 56, 0.8, 0.5, () => vermil[5]);
  // 結びひもの穴
  ball(M, 8.2, 40, 1.3, 1.3, cMetal, () => 0); ball(M, 59.8, 40, 1.3, 1.3, cMetal, () => 0);
  fin(M);
  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const ang = 0.1 * Math.sin(ph), cord = 2.2 * Math.sin(ph - 1.1);
    const [pxw, pyw] = wxy(34, 56);
    setScale(0.88, -3);
    const S = mk();
    const fx = { d: S.d, gl: S.gl };
    const sg = (ox, sgn, sw) => {
      const bx = ox + sgn * (-4 + sw * 0.3);
      tube(fx, ox, 40, bx, 46, 1.5, 1.4, cordR, (tt, s) => s * 0.05);
      tube(fx, bx, 46, ox + sgn * (-5 + sw), 57, 1.4, 1.0, cordR, (tt, s) => s * 0.05 - 0.1 * tt);
    };
    sg(8.5, 1, cord); sg(59.5, -1, -cord);
    fin(S);
    blit(S, ang, pxw, pyw, 0, 0);
    blit(M, ang, pxw, pyw, 0, 0);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return fox_mask_hi;
},
function(){
const hyottoko_mask_hi = (() => {
  // ひょっとこ面　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], pxl = [];
  let GK = 0;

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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.38; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  const FB = { d: fb, gl: new Uint8Array(size * size) };
  let SS = 1, OYY = 0;
  function setScale(s, oy) { SS = s; OYY = oy || 0; }
  function wxy(x, y) { return [34 + (x - 34) * SS, 34 + (y - 34) * SS + OYY]; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((34 + (x0 - 34) * SS) * Z)), xb = Math.min(size - 2, Math.ceil((34 + (x1 - 34) * SS) * Z));
    const ya = Math.max(1, Math.floor((34 + (y0 - 34) * SS + OYY) * Z)), yb = Math.min(size - 2, Math.ceil((34 + (y1 - 34) * SS + OYY) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn(34 + ((x + 0.5) / Z - 34) / SS, 34 + ((y + 0.5) / Z - OYY - 34) / SS, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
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
  // 太さが変わる棒。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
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
  // 筒（円柱）を点で描く。ramp=暗→明、tex(x,y,lx,ly)=明るさの補正
  function tube(L, x0, y0, x1, y1, r0, r1, rc, tex, dd) {
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(t, s, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.06 : dd));
  }
  // 球・楕円体を点で描く
  function ball(L, cx, cy, rx, ry, rc, tex, dd) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(nx, ny, nz, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.07 : dd));
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)・拡縮(sx,sy)して重ねる。cx,cyは回転の支点(設計座標)
  function blit(L, a, cx, cy, tx, ty, band, bw, sxs, sys) {
    cx *= Z; cy *= Z;
    sxs = sxs || 1; sys = sys || 1;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sxs, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sys;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + (dx * ca + dy * sa) / sxs), sy = Math.floor(cy + (-dx * sa + dy * ca) / sys);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 1 || dy >= size - 1) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 1 || dx >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 列ごとに縦へずらして重ねる（波打ちや吹き流し用）。dyFn(元の列)→ずらす画素数
  function blitCols(L, dyFn, tx, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const dx = sx + tx, sh = dyFn(sx);
      if (dx < 1 || dx >= size - 1) continue;
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const si = sy * size + sx, c = L.d[si], dy = sy + sh;
        if (!c || dy < 1 || dy >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
  // 輪郭の外に直接置く点（湯気・煙・火花など）。設計座標で指定
  function pp(lx, ly, c) { pxl.push([Math.round(lx * Z), Math.round(ly * Z), c]); }
  // やわらかい煙のかたまり。rc は暗→明
  function puff(lx, ly, r, rc, k) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (d > 0.55 && B4[y & 3][x & 3] / 16 < (d - 0.55) * 1.6) continue;
        pxl.push([x, y, pick(rc, lt(nx, ny, Math.sqrt(1 - d)) * (k === undefined ? 1 : k), x, y, 0.1)]);
      }
    }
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
    for (const q of pxl) put(q[0], q[1], q[2]);
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }
  function frameBegin() { fb.fill(0); post.length = 0; pxl.length = 0; }
  const sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const cGold = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8", "#ffffff"], 14);
  const cMetal = ramp(["#23253a", "#4d5168", "#8a90a8", "#c6cbdc", "#f6f8ff"], 12);
  const cWood = ramp(["#2a1408", "#5a3118", "#8c5a2b", "#bd8548", "#e3b26f", "#f8dfa8"], 14);
  const cRed = ramp(["#260410", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff7a62", "#ffc2ae"], 14);
  const cWhite = ramp(["#8d8aa6", "#bdbbd2", "#e6e4f2", "#fbfaff", "#ffffff"], 10);
  const cBlack = ramp(["#07050c", "#15101e", "#262033", "#3d3550", "#5f5778", "#9890b0"], 12);
  const cInk = hex("#120a1c");
  // 木目：lx,ly から 0〜1 の縞を返す
  function grain(lx, ly, f, w) { return Math.sin(ly * f + fbm(lx * 0.3, ly * 0.8) * (w || 6)) * 0.5 + 0.5; }
  // 輪郭なしの発光する玉（火・光）。rc は暗→明。中心ほど明るい
  function pball(lx, ly, r, rc) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        pxl.push([x, y, pick(rc, 1 - Math.sqrt(d) * 0.95 - (ny > 0 ? ny * 0.06 : 0), x, y, 0.09)]);
      }
    }
  }
  // 画素座標の線。cs は 始点→終点 の色の並び
  function pline(x0, y0, x1, y1, cs) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pxl.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), cs[Math.min(cs.length - 1, Math.floor(t * cs.length))]]);
    }
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  // 回転させた多角形。fn には回転前の座標が渡される
  function rpoly(L, p, cx, cy, a, fn) {
    const ca = Math.cos(a), sa = Math.sin(a);
    poly(L, p.map((q) => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]), (wx, wy, x, y) => {
      const dx = wx - cx, dy = wy - cy;
      return fn(cx + dx * ca + dy * sa, cy - dx * sa + dy * ca, x, y);
    });
  }
  function clearL(L) { L.d.fill(0); L.gl.fill(0); }

  const N = 48;
  const skin = ramp(["#5a2e14", "#9a5c2e", "#d08c52", "#eeb47c", "#ffd8a6", "#fff0d0"], 16);
  const blue = ramp(["#050d34", "#0c2066", "#1a3fa8", "#2f66dc", "#5e98ff"], 14);
  const lip = ramp(["#5a1030", "#a02a58", "#d85a86", "#ff9ec0", "#ffd0e0"], 10);
  const pink = ramp(["#ffb48c", "#ff8f7c"], 4);
  const shib = (lx, ly) => {
    const row = Math.floor(ly / 2.6), cx = (Math.floor(lx / 3.2 + (row & 1) * 0.5) + 0.5 - (row & 1) * 0.5) * 3.2, cy = (row + 0.5) * 2.6;
    return Math.hypot(lx - cx, (ly - cy) * 1.2) < 0.62;
  };
  const M = mk();
  // 顔
  ball(M, 34, 39, 22.5, 22, skin, (nx, ny, nz, lx, ly, x, y) => (fbm(x * 0.12, y * 0.12) - 0.5) * 0.07 + (h2(x, y) - 0.5) * 0.025);
  ball(M, 12.5, 42, 3.5, 5.5, skin, () => -0.12); ball(M, 55.5, 42, 3.5, 5.5, skin, () => -0.18);
  // 手ぬぐいの頭巾（豆絞り）
  area(M, 8, 8, 60, 34, (lx, ly, x, y) => {
    const nx = (lx - 34) / 24, ny = (ly - 24) / 17, d = nx * nx + ny * ny;
    const edge = 27.5 + 2.6 * Math.cos((lx - 34) / 24 * 1.4) - 3 * Math.abs((lx - 34) / 24);
    if (d >= 1 || ly > edge) return 0;
    let v = 0.68 - nx * 0.4 - ny * 0.35 + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.08;
    if (ly > edge - 1) v -= 0.18;
    if (shib(lx, ly)) return pick(ramp(["#9fb0d8", "#dbe6ff", "#ffffff"], 6), v * 0.9, x, y, 0.07);
    return pick(blue, v, x, y, 0.07);
  });
  tube(M, 11, 28, 56, 26, 0.45, 0.45, blue, () => -0.45);
  // まゆ
  tube(M, 17, 30, 27, 27, 1.6, 0.9, cBlack, (t, s) => s * 0.05); tube(M, 41, 27, 52, 31, 0.9, 1.6, cBlack, (t, s) => s * 0.05);
  // 目（左右非対称）
  ball(M, 24, 35.5, 3.9, 4.1, cWhite, () => 0.05);
  ell(M, 24, 35.5, 4.2, 4.4, (nx, ny, nz, lx, ly, x, y) => (nz < 0.3 ? cInk : 0));
  ell(M, 24.3, 36, 1.7, 1.9, () => cInk);
  ell(M, 23.5, 34.8, 0.6, 0.6, () => cWhite[4]);
  tube(M, 41, 36.6, 49, 33.4, 0.95, 0.95, cBlack, () => 0); tube(M, 41.5, 38, 48.5, 35, 0.5, 0.5, skin, () => -0.35);
  // ほっぺ・鼻
  ball(M, 15, 47, 4, 2.7, pink, () => 0); ball(M, 53, 45, 4, 2.7, pink, () => 0);
  ball(M, 34, 43, 3.2, 2.7, skin, () => 0.1);
  // おどけた口（突き出し）
  ball(M, 37.5, 54.5, 7, 6.4, lip, () => 0);
  ell(M, 37.5, 54.5, 4, 3.8, (nx, ny, nz, lx, ly, x, y) => pick(ramp(["#080308", "#2a0c1c", "#5a1830"], 6), 0.3 + ny * 0.2, x, y));
  ell(M, 37.5, 56.4, 2.4, 1.6, (nx, ny, nz, lx, ly, x, y) => pick(lip, 0.28, x, y));
  ell(M, 34.4, 51.2, 1.1, 0.7, () => lip[4]);
  fin(M);
  // 結び目（ぴょこんと揺れる）
  const Kn = mk();
  poly(Kn, [[44, 14], [50, 4], [54, 11], [47, 17]], (lx, ly, x, y) => (shib(lx, ly) ? cWhite[3] : pick(blue, 0.55 + (ly - 4) * 0.01 + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.1, x, y)));
  poly(Kn, [[46, 13], [58, 11], [57, 18], [48, 18]], (lx, ly, x, y) => (shib(lx, ly) ? cWhite[2] : pick(blue, 0.38 + (ly - 11) * 0.02 + (fbm(x * 0.2, y * 0.2) - 0.5) * 0.1, x, y)));
  ball(Kn, 47, 16, 3.2, 3.2, blue, () => 0);
  fin(Kn);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const ang = 0.1 * Math.sin(ph), ca = Math.cos(ang), sa = Math.sin(ang);
    const px = 34, py = 60;
    const bx = 47, by = 16;
    const nbx = px + (bx - px) * ca - (by - py) * sa, nby = py + (bx - px) * sa + (by - py) * ca;
    const kr = 0.32 * Math.sin(ph * 2 - 0.8);
    blit(Kn, ang + kr, bx, by, (nbx - bx) * Z, (nby - by) * Z);
    blit(M, ang, px, py, 0, 0);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return hyottoko_mask_hi;
},
function(){
const water_yoyo_hi = (() => {
  // 水ヨーヨー　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], pxl = [];
  let GK = 0;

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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.38; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  const FB = { d: fb, gl: new Uint8Array(size * size) };
  let SS = 1, OYY = 0;
  function setScale(s, oy) { SS = s; OYY = oy || 0; }
  function wxy(x, y) { return [34 + (x - 34) * SS, 34 + (y - 34) * SS + OYY]; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((34 + (x0 - 34) * SS) * Z)), xb = Math.min(size - 2, Math.ceil((34 + (x1 - 34) * SS) * Z));
    const ya = Math.max(1, Math.floor((34 + (y0 - 34) * SS + OYY) * Z)), yb = Math.min(size - 2, Math.ceil((34 + (y1 - 34) * SS + OYY) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn(34 + ((x + 0.5) / Z - 34) / SS, 34 + ((y + 0.5) / Z - OYY - 34) / SS, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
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
  // 太さが変わる棒。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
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
  // 筒（円柱）を点で描く。ramp=暗→明、tex(x,y,lx,ly)=明るさの補正
  function tube(L, x0, y0, x1, y1, r0, r1, rc, tex, dd) {
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(t, s, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.06 : dd));
  }
  // 球・楕円体を点で描く
  function ball(L, cx, cy, rx, ry, rc, tex, dd) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(nx, ny, nz, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.07 : dd));
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)・拡縮(sx,sy)して重ねる。cx,cyは回転の支点(設計座標)
  function blit(L, a, cx, cy, tx, ty, band, bw, sxs, sys) {
    cx *= Z; cy *= Z;
    sxs = sxs || 1; sys = sys || 1;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sxs, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sys;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + (dx * ca + dy * sa) / sxs), sy = Math.floor(cy + (-dx * sa + dy * ca) / sys);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 1 || dy >= size - 1) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 1 || dx >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 列ごとに縦へずらして重ねる（波打ちや吹き流し用）。dyFn(元の列)→ずらす画素数
  function blitCols(L, dyFn, tx, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const dx = sx + tx, sh = dyFn(sx);
      if (dx < 1 || dx >= size - 1) continue;
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const si = sy * size + sx, c = L.d[si], dy = sy + sh;
        if (!c || dy < 1 || dy >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
  // 輪郭の外に直接置く点（湯気・煙・火花など）。設計座標で指定
  function pp(lx, ly, c) { pxl.push([Math.round(lx * Z), Math.round(ly * Z), c]); }
  // やわらかい煙のかたまり。rc は暗→明
  function puff(lx, ly, r, rc, k) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (d > 0.55 && B4[y & 3][x & 3] / 16 < (d - 0.55) * 1.6) continue;
        pxl.push([x, y, pick(rc, lt(nx, ny, Math.sqrt(1 - d)) * (k === undefined ? 1 : k), x, y, 0.1)]);
      }
    }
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
    for (const q of pxl) put(q[0], q[1], q[2]);
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }
  function frameBegin() { fb.fill(0); post.length = 0; pxl.length = 0; }
  const sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const cGold = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8", "#ffffff"], 14);
  const cMetal = ramp(["#23253a", "#4d5168", "#8a90a8", "#c6cbdc", "#f6f8ff"], 12);
  const cWood = ramp(["#2a1408", "#5a3118", "#8c5a2b", "#bd8548", "#e3b26f", "#f8dfa8"], 14);
  const cRed = ramp(["#260410", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff7a62", "#ffc2ae"], 14);
  const cWhite = ramp(["#8d8aa6", "#bdbbd2", "#e6e4f2", "#fbfaff", "#ffffff"], 10);
  const cBlack = ramp(["#07050c", "#15101e", "#262033", "#3d3550", "#5f5778", "#9890b0"], 12);
  const cInk = hex("#120a1c");
  // 木目：lx,ly から 0〜1 の縞を返す
  function grain(lx, ly, f, w) { return Math.sin(ly * f + fbm(lx * 0.3, ly * 0.8) * (w || 6)) * 0.5 + 0.5; }
  // 輪郭なしの発光する玉（火・光）。rc は暗→明。中心ほど明るい
  function pball(lx, ly, r, rc) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        pxl.push([x, y, pick(rc, 1 - Math.sqrt(d) * 0.95 - (ny > 0 ? ny * 0.06 : 0), x, y, 0.09)]);
      }
    }
  }
  // 画素座標の線。cs は 始点→終点 の色の並び
  function pline(x0, y0, x1, y1, cs) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pxl.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), cs[Math.min(cs.length - 1, Math.floor(t * cs.length))]]);
    }
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  // 回転させた多角形。fn には回転前の座標が渡される
  function rpoly(L, p, cx, cy, a, fn) {
    const ca = Math.cos(a), sa = Math.sin(a);
    poly(L, p.map((q) => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]), (wx, wy, x, y) => {
      const dx = wx - cx, dy = wy - cy;
      return fn(cx + dx * ca + dy * sa, cy - dx * sa + dy * ca, x, y);
    });
  }
  function clearL(L) { L.d.fill(0); L.gl.fill(0); }

  const N = 48;
  const bal = ramp(["#08184a", "#123a96", "#1f64d0", "#3a96ea", "#7acaff"], 14);
  const yel = ramp(["#9a6a00", "#d8a800", "#ffd21a", "#ffec6a", "#fff8b4"], 10);
  const R0 = 17, H0 = 16, YC = 40;
  const rubber = ramp(["#b8bcd0", "#e4e6f2", "#ffffff"], 6);
  const Bl = mk();
  area(Bl, 34 - R0 - 1, YC - H0 - 1, 34 + R0 + 1, YC + H0 + 1, (lx, ly, x, y) => {
    const nx = (lx - 34) / R0, ny = (ly - YC) / H0, d = nx * nx + ny * ny;
    if (d >= 1) return 0;
    const lit = lt(nx, ny, Math.sqrt(1 - d)), ang = Math.atan2(ly - YC, lx - 34), rad = Math.sqrt(d);
    const sp = ((((ang / (Math.PI * 2) * 3 + rad * 2.2 + 8 + fbm(x * 0.08, y * 0.08) * 0.35) % 1) + 1) % 1);
    GK = 0;
    if (sp < 0.13) return pick(cWhite, 0.35 + lit * 0.65, x, y, 0.07);
    if (sp < 0.3) return pick(yel, 0.2 + lit * 0.8, x, y, 0.07);
    if (sp < 0.42 && rad > 0.15) return pick(bal, 0.5 + lit * 0.5, x, y, 0.07);
    return pick(bal, lit * 0.85 - (rad > 0.9 ? 0.1 : 0), x, y, 0.07);
  });
  // 水滴と光沢
  ell(Bl, 25.5, YC - 8, 3.6, 2.4, (nx, ny, nz, lx, ly, x, y) => pick(cWhite, 0.8 + ny * -0.1, x, y, 0.05));
  ell(Bl, 21.5, YC - 3, 0.9, 0.9, () => cWhite[4]);
  ell(Bl, 42, YC - 5, 0.9, 1.2, () => bal[4]); ell(Bl, 28, YC + 7, 0.9, 1.2, () => bal[4]); ell(Bl, 41, YC + 6, 0.8, 1.0, () => cWhite[4]);
  // 口の結び
  const topY0 = YC - H0;
  ball(Bl, 34, topY0 + 1.2, 3, 2.2, cGold, () => 0);
  poly(Bl, [[33, topY0], [30.5, topY0 - 3], [34, topY0 - 1.5], [37.5, topY0 - 3], [35, topY0]], (lx, ly, x, y) => pick(rubber, 0.6, x, y, 0.06));
  fin(Bl);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const yc = YC + 5.2 * Math.sin(ph * 2);
    const stretch = 1 + 0.06 * Math.cos(ph * 2);
    const sx = 1 / Math.sqrt(stretch), sy = stretch;
    const topY = yc - H0 * sy;
    // 輪ゴム（上の輪っかからびよんと伸びる）
    const ax = 34, ay = 9;
    tube(FB, ax, ay + 3.5, 34, topY + 1.5, 0.95 - 0.12 * (yc - YC) / 5.2, 1.3, rubber, (tt, s) => s * 0.05);
    ring(FB, ax, ay, 4.4, 4.4, 0.34, (nx, ny, nz, lx, ly, x, y) => pick(rubber, 0.35 + nz * 0.4 - ny * 0.2, x, y, 0.06));
    blit(Bl, 0, 34, YC, 0, Math.round((yc - YC) * Z), undefined, undefined, sx, sy);
    // 水滴のきらめき
    const dr = [[42, -5, 0], [28, 7, 1.5], [41, 6, 3.1], [35, -9, 4.6]];
    for (const d of dr) if (Math.sin(ph * 2 + d[2]) > 0.2) spark(d[0] * Z, (yc + d[1]) * Z, 2, hex("#bfeaff"), hex("#ffffff"));
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return water_yoyo_hi;
},
function(){
const goldfish_bag_hi = (() => {
  // 金魚の持ち帰り袋　12fps・48コマ
  const size = 164, Z = size / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const post = [], pxl = [];
  let GK = 0;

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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.1 + 7, y * 2.1 + 3) * 0.38; }
  // 光源は左上。法線から明るさ(0〜1)を出す
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }
  const WHITE = hex("#fffbe4");

  function mk() { return { d: new Uint32Array(size * size), gl: new Uint8Array(size * size), lt: null, bb: null }; }
  const FB = { d: fb, gl: new Uint8Array(size * size) };
  let SS = 1, OYY = 0;
  function setScale(s, oy) { SS = s; OYY = oy || 0; }
  function wxy(x, y) { return [34 + (x - 34) * SS, 34 + (y - 34) * SS + OYY]; }
  function area(L, x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((34 + (x0 - 34) * SS) * Z)), xb = Math.min(size - 2, Math.ceil((34 + (x1 - 34) * SS) * Z));
    const ya = Math.max(1, Math.floor((34 + (y0 - 34) * SS + OYY) * Z)), yb = Math.min(size - 2, Math.ceil((34 + (y1 - 34) * SS + OYY) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        GK = 0;
        const c = fn(34 + ((x + 0.5) / Z - 34) / SS, 34 + ((y + 0.5) / Z - OYY - 34) / SS, x, y);
        if (c) { const i = y * size + x; L.d[i] = c; L.gl[i] = GK; }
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
  // 太さが変わる棒。fn(nx,ny,nz,t,s,lx,ly,x,y): t=線上の位置0〜1, s=左右-1〜1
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
  // 筒（円柱）を点で描く。ramp=暗→明、tex(x,y,lx,ly)=明るさの補正
  function tube(L, x0, y0, x1, y1, r0, r1, rc, tex, dd) {
    cap(L, x0, y0, x1, y1, r0, r1, (nx, ny, nz, t, s, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(t, s, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.06 : dd));
  }
  // 球・楕円体を点で描く
  function ball(L, cx, cy, rx, ry, rc, tex, dd) {
    ell(L, cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) =>
      pick(rc, lt(nx, ny, nz) + (tex ? tex(nx, ny, nz, lx, ly, x, y) : 0), x, y, dd === undefined ? 0.07 : dd));
  }
  // 角丸四角形の符号つき距離（内側がマイナス）
  function rr(lx, ly, x0, y0, x1, y1, r) {
    const qx = Math.abs(lx - (x0 + x1) / 2) - ((x1 - x0) / 2 - r), qy = Math.abs(ly - (y0 + y1) / 2) - ((y1 - y0) / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function fin(L) {
    let x0 = size, y0 = size, x1 = -1, y1 = -1, hasGl = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!L.d[i]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (L.gl[i]) hasGl = true;
      }
    }
    L.bb = [x0, y0, x1, y1];
    if (hasGl) {
      L.lt = new Uint32Array(size * size);
      for (let i = 0; i < size * size; i++) if (L.gl[i]) L.lt[i] = mix(L.d[i], WHITE, L.gl[i] === 1 ? 0.62 : 0.26);
    }
    return L;
  }
  // 層を回転(a)・移動(tx,ty:画素)・拡縮(sx,sy)して重ねる。cx,cyは回転の支点(設計座標)
  function blit(L, a, cx, cy, tx, ty, band, bw, sxs, sys) {
    cx *= Z; cy *= Z;
    sxs = sxs || 1; sys = sys || 1;
    const bb = L.bb, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? bb[2] + 1 : bb[0]) - cx) * sxs, py = ((k & 2 ? bb[3] + 1 : bb[1]) - cy) * sys;
      const rx = cx + tx + px * ca - py * sa, ry = cy + ty + px * sa + py * ca;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    const xa = Math.max(0, Math.floor(x0) - 1), xb = Math.min(size - 1, Math.ceil(x1) + 1);
    const ya = Math.max(0, Math.floor(y0) - 1), yb = Math.min(size - 1, Math.ceil(y1) + 1);
    const useBand = band !== undefined && L.lt;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const sx = Math.floor(cx + (dx * ca + dy * sa) / sxs), sy = Math.floor(cy + (-dx * sa + dy * ca) / sys);
        if (sx < bb[0] || sx > bb[2] || sy < bb[1] || sy > bb[3]) continue;
        const si = sy * size + sx, c = L.d[si];
        if (!c) continue;
        fb[y * size + x] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 行ごとに横へずらして重ねる（旗や布のなびき用）
  function blitRows(L, dxFn, ty, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sy = bb[1]; sy <= bb[3]; sy++) {
      const dy = sy + ty, sh = dxFn(sy);
      if (dy < 1 || dy >= size - 1) continue;
      for (let sx = bb[0]; sx <= bb[2]; sx++) {
        const si = sy * size + sx, c = L.d[si], dx = sx + sh;
        if (!c || dx < 1 || dx >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  // 列ごとに縦へずらして重ねる（波打ちや吹き流し用）。dyFn(元の列)→ずらす画素数
  function blitCols(L, dyFn, tx, band, bw) {
    const bb = L.bb, useBand = band !== undefined && L.lt;
    for (let sx = bb[0]; sx <= bb[2]; sx++) {
      const dx = sx + tx, sh = dyFn(sx);
      if (dx < 1 || dx >= size - 1) continue;
      for (let sy = bb[1]; sy <= bb[3]; sy++) {
        const si = sy * size + sx, c = L.d[si], dy = sy + sh;
        if (!c || dy < 1 || dy >= size - 1) continue;
        fb[dy * size + dx] = useBand && L.gl[si] && Math.abs(sx + sy * 0.6 - band) < bw ? L.lt[si] : c;
      }
    }
  }
  function spark(x, y, r, c1, c2) { post.push([Math.round(x), Math.round(y), r, c1 === undefined ? hex("#ffe27a") : c1, c2 === undefined ? hex("#ffffff") : c2]); }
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
  // 輪郭の外に直接置く点（湯気・煙・火花など）。設計座標で指定
  function pp(lx, ly, c) { pxl.push([Math.round(lx * Z), Math.round(ly * Z), c]); }
  // やわらかい煙のかたまり。rc は暗→明
  function puff(lx, ly, r, rc, k) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        if (d > 0.55 && B4[y & 3][x & 3] / 16 < (d - 0.55) * 1.6) continue;
        pxl.push([x, y, pick(rc, lt(nx, ny, Math.sqrt(1 - d)) * (k === undefined ? 1 : k), x, y, 0.1)]);
      }
    }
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
    for (const q of pxl) put(q[0], q[1], q[2]);
    for (const s of post) drawSpark(s);
    ctx.putImageData(frameData, 0, 0);
  }
  function frameBegin() { fb.fill(0); post.length = 0; pxl.length = 0; }
  const sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const cGold = ramp(["#3e2206", "#7a4a10", "#c98a1c", "#ffcb3d", "#fff3a8", "#ffffff"], 14);
  const cMetal = ramp(["#23253a", "#4d5168", "#8a90a8", "#c6cbdc", "#f6f8ff"], 12);
  const cWood = ramp(["#2a1408", "#5a3118", "#8c5a2b", "#bd8548", "#e3b26f", "#f8dfa8"], 14);
  const cRed = ramp(["#260410", "#5c0b1b", "#9c1428", "#cf2231", "#ec3d3c", "#ff7a62", "#ffc2ae"], 14);
  const cWhite = ramp(["#8d8aa6", "#bdbbd2", "#e6e4f2", "#fbfaff", "#ffffff"], 10);
  const cBlack = ramp(["#07050c", "#15101e", "#262033", "#3d3550", "#5f5778", "#9890b0"], 12);
  const cInk = hex("#120a1c");
  // 木目：lx,ly から 0〜1 の縞を返す
  function grain(lx, ly, f, w) { return Math.sin(ly * f + fbm(lx * 0.3, ly * 0.8) * (w || 6)) * 0.5 + 0.5; }
  // 輪郭なしの発光する玉（火・光）。rc は暗→明。中心ほど明るい
  function pball(lx, ly, r, rc) {
    const cx = lx * Z, cy = ly * Z, R = r * Z;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d = nx * nx + ny * ny;
        if (d >= 1) continue;
        pxl.push([x, y, pick(rc, 1 - Math.sqrt(d) * 0.95 - (ny > 0 ? ny * 0.06 : 0), x, y, 0.09)]);
      }
    }
  }
  // 画素座標の線。cs は 始点→終点 の色の並び
  function pline(x0, y0, x1, y1, cs) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pxl.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), cs[Math.min(cs.length - 1, Math.floor(t * cs.length))]]);
    }
  }
  function ring(L, cx, cy, rx, ry, th, fn) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < 1 - th) return 0;
      const s = (e - (1 - th / 2)) / (th / 2), ex = e > 0 ? nx / e : 0, ey = e > 0 ? ny / e : 0;
      return fn(ex * s, ey * s, Math.sqrt(1 - s * s), lx, ly, x, y, s);
    });
  }
  // 回転させた多角形。fn には回転前の座標が渡される
  function rpoly(L, p, cx, cy, a, fn) {
    const ca = Math.cos(a), sa = Math.sin(a);
    poly(L, p.map((q) => [cx + (q[0] - cx) * ca - (q[1] - cy) * sa, cy + (q[0] - cx) * sa + (q[1] - cy) * ca]), (wx, wy, x, y) => {
      const dx = wx - cx, dy = wy - cy;
      return fn(cx + dx * ca + dy * sa, cy - dx * sa + dy * ca, x, y);
    });
  }
  function clearL(L) { L.d.fill(0); L.gl.fill(0); }

  const N = 48;
  const waterR = ramp(["#0c4a7e", "#1a7ab6", "#44b4e0", "#8ce0f8", "#d8faff"], 14);
  const plastic = ramp(["#9db6d4", "#cfe0f2", "#eef6fd", "#ffffff"], 10);
  const fishR = ramp(["#6a0c08", "#b8220e", "#ee4a18", "#ff8a30", "#ffc870", "#fff0b0"], 12);
  const finR = ramp(["#c8480e", "#ff8a28", "#ffc060", "#ffe6a8"], 10);
  const rub = ramp(["#5a0610", "#a3162a", "#d83a40", "#ff7a68"], 8);
  const surfY = (x, ph) => 27 + 0.9 * Math.sin(x * 0.45 - ph * 2);
  const Bg = mk();
  // 口のひらひら
  poly(Bg, [[30, 14], [24, 5], [29, 8], [34, 3.5], [39, 8], [44, 5], [38, 14]], (lx, ly, x, y) => pick(plastic, 0.78 + (lx < 33 ? 0.1 : -0.05) + (vn(lx * 3, ly * 3) - 0.5) * 0.1 - (ly - 3) * 0.01, x, y, 0.07));
  tube(Bg, 34, 5, 34, 13, 0.4, 0.4, plastic, () => -0.3);
  poly(Bg, [[28, 24], [30.5, 15], [37.5, 15], [40, 24]], (lx, ly, x, y) => pick(plastic, 0.6 + (lx < 33 ? 0.15 : -0.12), x, y, 0.07));
  // 袋本体（水の中は静止の青、水面は動的に重ねる）
  area(Bg, 8, 20, 60, 66, (lx, ly, x, y) => {
    const nx = (lx - 34) / 25, ny = (ly - 42) / 19.5, d = nx * nx + ny * ny;
    if (d >= 1) return 0;
    const sf = 27;
    if (ly < sf) return pick(plastic, 0.55 + (nx < -0.2 ? 0.15 : 0) - (d > 0.82 ? 0.2 : 0) + (vn(lx * 2, ly * 2) - 0.5) * 0.08, x, y, 0.07);
    const v = 0.62 - (ly - sf) * 0.012 - (lx - 34) * 0.008 - (d > 0.85 ? 0.22 : 0) + (fbm(x * 0.08, y * 0.08) - 0.5) * 0.1;
    return pick(waterR, v, x, y, 0.08);
  });
  tube(Bg, 18, 34, 15, 48, 0.9, 0.9, cWhite, () => 0.3);
  tube(Bg, 50, 58, 47, 61, 0.5, 0.5, waterR, () => 0.6);
  // 赤い輪ゴム
  rect(Bg, 29, 14, 39, 17.2, (lx, ly, x, y) => pick(rub, 0.9 - (ly - 14) * 0.28, x, y, 0.06));
  rect(Bg, 28, 17, 40, 18.1, (lx, ly, x, y) => pick(rub, 0.15, x, y, 0.05));
  fin(Bg);

  function fishDraw(fx, fy, facing, wag, ph) {
    const SC = 1.3, tint = (c) => mix(c, hex("#2a8ac4"), 0.16);
    const fl = (u, v) => [fx + facing * u * SC, fy + v * SC];
    const tail = [[-8, 0], [-17, -7 + wag], [-14, -1 + wag * 0.6], [-18, 5 + wag], [-8, 1.2]].map((p) => fl(p[0], p[1]));
    poly(FB, tail, (lx, ly, x, y) => tint(pick(finR, 0.55 + 0.25 * Math.sin((lx + ly) * 1.4), x, y, 0.07)));
    poly(FB, [[-2, -4.6], [2, -9.5], [6, -4.8]].map((p) => fl(p[0], p[1])), (lx, ly, x, y) => tint(pick(finR, 0.5, x, y, 0.07)));
    const bw = Math.max(5.2, 10 * SC * Math.abs(facing));
    area(FB, fx - 14, fy - 10, fx + 14, fy + 10, (lx, ly, x, y) => {
      const nx = (lx - fx) / bw, ny = (ly - fy) / (5.8 * SC), d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const v = lt(nx * facing * -0.6, ny, Math.sqrt(1 - d)) + (h2(x >> 1, y >> 1) > 0.8 ? -0.05 : 0.02) + (Math.abs(nx) < 0.6 && ((Math.floor((lx - fx) * 1.4 + 20) & 1) ? 1 : 0) && ny > -0.3 ? -0.05 : 0);
      return tint(pick(fishR, v, x, y, 0.07));
    });
    const ex = fx + facing * 5.4 * SC;
    if (Math.abs(facing) > 0.35) { ball(FB, ex, fy - 1.6, 1.9, 1.9, cWhite, () => 0.1); ell(FB, ex + facing * 0.5, fy - 1.4, 1.0, 1.0, () => cInk); }
    poly(FB, [[2, 1.5], [-3 + wag * 0.3, 4.5], [-1, 6]].map((p) => fl(p[0], p[1])), (lx, ly, x, y) => tint(pick(finR, 0.6, x, y, 0.07)));
  }
  function render(t) {
    const ph = t * Math.PI * 2 / N;
    blit(Bg, 0, 0, 0, 0, 0);
    const facing = cl(-3.2 * Math.sin(ph), -1, 1);
    fishDraw(34 + 7 * Math.cos(ph), 42 + 2.5 * Math.sin(ph * 2), facing, Math.sin(ph * 3) * 2.2, ph);
    // 水面のゆらぎ
    for (let x = 12; x < 56; x++) {
      const nx = (x + 0.5 - 34) / 25; if (nx * nx > 0.9) continue;
      const lx = x, sy = surfY(lx, ph);
      const px = Math.round(lx * Z), py = Math.round(sy * Z);
      for (let k = 0; k < 3; k++) { const i = (py + k) * size + px; if (fb[i]) fb[i] = k === 0 ? hex("#e8fbff") : k === 1 ? hex("#b8ecfa") : fb[i]; }
    }
    // 泡
    for (let i = 0; i < 3; i++) {
      const p = (((t / N * 2 + i / 3) % 1) + 1) % 1;
      const by = 58 - p * 28, bx = 22 + i * 12 + 2 * Math.sin(p * 6 + i);
      if (by > surfY(bx, ph) + 2) { pball(bx, by, 1.0, ramp(["#7ad0f0", "#c8f2ff", "#ffffff"], 5)); }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return goldfish_bag_hi;
}
]);
