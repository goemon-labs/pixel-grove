window.pixelBatch("3041-hi",[
function(){
const cotton_candy_hi = (() => {
  // わたあめ　12fps・48コマ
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
  const pinkR = ramp(["#c8508a", "#e87ab0", "#ff9ec8", "#ffc6de", "#ffe6f0", "#ffffff"], 16);
  const blobs = [[34, 33, 12.5], [20.5, 31, 9.5], [47.5, 31, 9.5], [26, 21, 10], [42, 21, 10], [34, 14.5, 10], [14.5, 21, 6.5], [53.5, 21, 6.5], [22, 40, 7], [46, 40, 7], [34, 42, 7.5], [34, 24, 12]];
  const groups = [[6, 7, 0, 8, 9], [1, 2, 3, 4], [10, 5, 11]];
  const fluffTex = (nx, ny, nz, lx, ly, x, y) => {
    const w = vn(lx * 1.3 + vn(lx * 0.5, ly * 0.9) * 2.2, ly * 2.6);
    return (fbm(x * 0.13, y * 0.13) - 0.5) * 0.2 + (w - 0.5) * 0.18 + (h2(x, y) - 0.5) * 0.04 - (ny > 0.4 ? 0.06 : 0);
  };
  // 割り箸
  const St = mk();
  tube(St, 34, 44, 34, 60, 1.7, 1.7, cWood, (t, s, lx, ly, x, y) => (grain(ly, lx, 1.5, 3) - 0.5) * 0.12);
  ball(St, 34, 60, 1.7, 0.6, cWood, () => -0.3);
  fin(St);
  const Gs = groups.map((g) => {
    const L = mk();
    g.forEach((i) => ball(L, blobs[i][0], blobs[i][1], blobs[i][2], blobs[i][2], pinkR, fluffTex));
    if (g.includes(5)) {
      for (const q of [[22, 20, 12], [38, 14, 9], [30, 32, 13], [46, 26, 9], [18, 32, 7], [40, 38, 9]]) {
        tube(L, q[0], q[1], q[0] + q[2] * 0.7, q[1] + q[2] * 0.25, 0.4, 0.3, pinkR, () => 0.28);
        tube(L, q[0] + 1, q[1] + 3, q[0] + q[2] * 0.6, q[1] + 3 + q[2] * 0.3, 0.35, 0.25, pinkR, () => -0.18);
      }
    }
    // ふちの綿毛
    if (g.includes(0)) for (const q of [[9, 24], [59, 25], [14, 12], [54, 12], [26, 5], [42, 5], [10, 38], [58, 38]]) ball(L, q[0], q[1], 2.4, 2.4, pinkR, () => 0.1);
    return fin(L);
  });
  function render(t) {
    const ph = t * Math.PI * 2 / N;
    blit(St, 0, 0, 0, 0, 0);
    Gs.forEach((L, i) => {
      const a = 0.025 * Math.sin(ph + i * 1.3), sc = 1 + 0.012 * Math.sin(ph * 2 + i);
      blit(L, a, 34, 44, Math.round(0.9 * Z * Math.sin(ph + i * 2.1)), Math.round(0.7 * Z * Math.sin(ph + i * 1.3 + 1.2)), undefined, undefined, sc, sc);
    });
    for (let k = 0; k < 3; k++) {
      const p = [[24, 12], [44, 20], [32, 34]][k];
      if (Math.sin(ph * 2 + k * 2.1) > 0.35) spark(p[0] * Z, p[1] * Z, 3, hex("#fff0f8"), hex("#ffffff"));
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
return cotton_candy_hi;
},
function(){
const chocolate_banana_hi = (() => {
  // チョコバナナ　12fps・48コマ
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
  const choc = ramp(["#1a0a05", "#3a1a0c", "#5c2e14", "#7c4420", "#a8683a", "#e6aa78"], 16);
  const ban = ramp(["#7a5a08", "#c8960c", "#f2c820", "#ffe45a", "#fff4a8"], 12);
  const stickR = cWood;
  setScale(1.08, 0);
  const B = mk();
  tube(B, 34, 42, 34, 66, 3.0, 3.0, stickR, (t, s, lx, ly, x, y) => (grain(ly, lx, 1.4, 3) - 0.5) * 0.14);
  area(B, 31, 63, 37, 66.5, (lx, ly, x, y) => (ly > 64.6 ? pick(stickR, 0.2, x, y, 0.05) : 0));
  const edge = (lx) => 33 + 3.5 * Math.sin(lx * 0.9) + (Math.floor(lx / 4) % 2 ? 2.5 : 0);
  // バナナ
  cap(B, 34, 14, 34, 45, 6.4, 8.8, (nx, ny, nz, t, s, lx, ly, x, y) => {
    let v = lt(nx, ny, nz) * 0.95 + (grain(ly, lx, 2.5, 4) - 0.5) * 0.08;
    if (h2(x >> 1, y >> 1) > 0.95) v -= 0.25;
    return pick(ban, v, x, y, 0.07);
  });
  // チョコレートのコーティング
  cap(B, 34, 14, 34, 45, 6.9, 9.5, (nx, ny, nz, t, s, lx, ly, x, y) => {
    const e = edge(lx);
    if (ly > e) return 0;
    GK = 0;
    let v = lt(nx, ny, nz) * 0.92 + (fbm(x * 0.14, y * 0.14) - 0.5) * 0.08;
    if (ly > e - 1.6) v -= 0.14;
    if (s < -0.45 && s > -0.7 && ly > 11 && ly < e - 2) v += 0.28;
    return pick(choc, v, x, y, 0.07);
  });
  // 流れ出るチョコのしずく
  tube(B, 31, 33, 31, 38, 1.1, 1.0, choc, (t, s) => s * 0.05 + 0.05);
  ball(B, 31, 38.4, 1.1, 1.3, choc, () => 0.1);
  ball(B, 38, 36.4, 1.7, 2.6, choc, () => 0.05);
  fin(B);
  const spr = [[31, 16, "#ff9ec0", 0], [37, 18, "#4ad0ee", 1], [33, 22, "#ffe84a", 2], [39, 25, "#ff9ec0", 3], [28, 27, "#5bc85a", 4], [35, 29, "#ffffff", 5], [41, 20, "#5bc85a", 6], [30, 20, "#4ad0ee", 7], [38, 30, "#ffe84a", 8], [33, 12, "#ffe84a", 9]];

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const tilt = 0.46 + 0.04 * Math.sin(ph), ca = Math.cos(tilt), sa = Math.sin(tilt);
    blit(B, tilt, 34, 34, 0, 0);
    // 粒チョコ（傾きに合わせて位置を回す）
    const c0 = wxy(34, 34);
    spr.forEach((q) => {
      const w = wxy(q[0], q[1]), dx = w[0] - c0[0], dy = w[1] - c0[1];
      const x = c0[0] + dx * ca - dy * sa, y = c0[1] + dx * sa + dy * ca;
      const on = Math.floor((t / N * 8 + q[3] * 0.8) % 8) === 0;
      const col = on ? "#ffffff" : q[2];
      const rc = ramp([hexDark(col), col, hexLight(col)], 5);
      setScale(1, 0);
      ball(FB, x, y, 1.0, 0.8, rc, () => 0);
      setScale(1.08, 0);
      if (on) spark(x * Z, y * Z, 4, hex("#fff3a8"), hex("#ffffff"));
    });
  }
  function hexDark(h) { return "#" + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * 0.55).toString(16).padStart(2, "0")).join(""); }
  function hexLight(h) { return "#" + [1, 3, 5].map((i) => Math.round(255 - (255 - parseInt(h.slice(i, i + 2), 16)) * 0.5).toString(16).padStart(2, "0")).join(""); }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return chocolate_banana_hi;
},
function(){
const baby_castella_hi = (() => {
  // ベビーカステラ　12fps・48コマ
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
  const cas = ramp(["#6a3408", "#a8601a", "#d4902c", "#f0b854", "#ffd88a", "#fff0c0"], 16);
  const kraft = ramp(["#6e4a22", "#a67840", "#cfa468", "#e8c88c", "#f8e6b4"], 14);
  const steam = ramp(["#c8ccd8", "#eef0f6", "#ffffff"], 6);
  const casTex = (nx, ny, nz, lx, ly, x, y) => {
    let v = (fbm(x * 0.2, y * 0.2) - 0.5) * 0.16 + (h2(x, y) - 0.5) * 0.04;
    if (nz < 0.55 || ny > 0.55) v -= 0.05;
    // 焼き色のむら
    if (vn(lx * 1.1 + 5, ly * 1.1) > 0.7) v -= 0.12;
    // 焼き目の小さな穴
    if (h2(x >> 1, y >> 1) > 0.93 && nz > 0.4) v -= 0.18;
    return v;
  };
  const balls = [[21, 32, 7.5], [47, 32, 7.5], [34, 33, 7.5], [27.5, 23, 7.3], [40.5, 23, 7.3]];
  const Bl = mk();
  balls.forEach((b) => ball(Bl, b[0], b[1], b[2], b[2], cas, casTex));
  fin(Bl);
  const Tp = mk();
  ball(Tp, 34, 14.5, 7.3, 7.3, cas, casTex);
  fin(Tp);
  // 紙袋
  const Bg = mk();
  poly(Bg, [[11, 37], [57, 37], [53, 62], [15, 62]], (lx, ly, x, y) => {
    let v = 0.78 - (lx - 11) / 46 * 0.45 + (fbm(x * 0.09, y * 0.5) - 0.5) * 0.1 + (h2(x, y) - 0.5) * 0.04;
    if (ly < 40) v += 0.1;
    if (Math.abs(lx - 34) < 0.5) v -= 0.15;
    // 紙のしわ
    if (vn(lx * 0.6 + 3, ly * 0.8) > 0.8) v -= 0.07;
    return pick(kraft, v, x, y, 0.07);
  });
  rect(Bg, 11, 36, 58, 40, (lx, ly, x, y) => pick(kraft, ly < 37 ? 0.98 : ly < 39 ? 0.72 : 0.5, x, y, 0.06));
  rect(Bg, 14, 48, 54, 52, (lx, ly, x, y) => pick(cRed, ly < 49 ? 0.82 : ly < 51 ? 0.55 : 0.32, x, y, 0.06));
  for (let k = 0; k < 9; k++) ball(Bg, 17 + k * 4.4, 50, 0.7, 0.7, cWhite, () => 0.2);
  for (let k = 0; k < 4; k++) { ball(Bg, 21 + k * 8, 57, 0.5, 0.5, kraft, () => -0.4); ball(Bg, 25 + k * 8, 44, 0.5, 0.5, kraft, () => -0.3); }
  rect(Bg, 15, 61, 53, 62, (lx, ly, x, y) => pick(kraft, 0.2, x, y, 0.05));
  fin(Bg);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const hop = -2.4 * Math.max(0, Math.sin(ph * 2)) + 0.8 * Math.min(0, Math.sin(ph * 2));
    blit(Bl, 0, 0, 0, 0, 0);
    blit(Tp, 0, 0, 0, 0, Math.round(hop * Z));
    blit(Bg, 0, 0, 0, 0, 0);
    // 湯気
    for (let w = 0; w < 3; w++) {
      const base = 23 + w * 11, top = ((t / N * 2 + w / 3) % 1 + 1) % 1;
      for (let y = 8; y > 2.5; y -= 1.4) {
        const s = (8 - y) / 5.5, vis = top * 1.2 - s;
        if (vis < 0 || vis > 0.7) continue;
        puff(base + 2.2 * Math.sin(y * 0.6 + ph * 2 + w * 2), y, 1.3 + s * 0.6, steam, 1.1);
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
return baby_castella_hi;
},
function(){
const candied_strawberry_hi = (() => {
  // いちご飴　12fps・48コマ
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
  const berry = ramp(["#3a0410", "#7a0c1e", "#b8182c", "#e03040", "#ff5a62", "#ffa0a0"], 16);
  const coat = ramp(["#d8647a", "#ff9ab0", "#ffd0dc", "#fff4f6"], 10);
  const leafR = ramp(["#0c3018", "#1c6a30", "#3aa24a", "#7ad26a", "#c4f2a4"], 10);
  const bamb = ramp(["#5a3a14", "#9a6a2c", "#d0a050", "#f0cc84", "#fff0c0"], 12);
  const S = mk();
  tube(S, 34, 7.5, 34, 61, 2.0, 2.0, bamb, (t, s, lx, ly, x, y) => (grain(ly, lx, 1.5, 3) - 0.5) * 0.14);
  poly(S, [[32, 60.5], [36, 60.5], [34, 64.5]], (lx, ly, x, y) => pick(bamb, 0.35, x, y, 0.05));
  const bodyHW = (cy, ly) => {
    const dy = ly - cy;
    if (dy < 1) { const t = (dy + 8) / 9; return 9.4 * Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t))); }
    return 9.4 * (1 - (dy - 1) / 9.5);
  };
  function berryAt(cy) {
    // 飴の衣
    area(S, 22, cy - 10, 46, cy + 12, (lx, ly, x, y) => {
      const hw = bodyHW(cy, ly) + 1.2;
      if (Math.abs(lx - 34) > hw || ly < cy - 9.6 || ly > cy + 11.4 - Math.abs(lx - 34) * 0.12) return 0;
      GK = 1;
      const nx = (lx - 34) / 10.6;
      return pick(coat, 0.7 - nx * 0.55 + (ly > cy + 5 ? -0.25 : 0), x, y, 0.07);
    });
    area(S, 22, cy - 9, 46, cy + 11, (lx, ly, x, y) => {
      const hw = bodyHW(cy, ly);
      if (Math.abs(lx - 34) > hw || ly < cy - 8.5 || ly > cy + 10) return 0;
      GK = 1;
      const nx = (lx - 34) / 9.4, nz = Math.sqrt(Math.max(0.05, 1 - nx * nx));
      let v = lt(nx, (ly - cy) / 12, nz) * 0.9 + (fbm(x * 0.15, y * 0.15) - 0.5) * 0.08;
      // 種
      const row = Math.floor((ly - cy + 9) / 2.7), cxs = (Math.floor((lx - 22) / 3.1 + (row & 1) * 0.5) + 0.5 - (row & 1) * 0.5) * 3.1 + 22, cys = (row + 0.5) * 2.7 + cy - 9;
      if (Math.abs(nx) < 0.8 && ly > cy - 6 && Math.hypot((lx - cxs) * 1.1, (ly - cys) * 1.3) < 0.5) return pick(coat, 0.9 + (lx < cxs ? 0.1 : 0), x, y, 0.05);
      return pick(berry, v, x, y, 0.07);
    });
    // ヘタ
    for (const a of [-2.6, -1.9, -1.2, -0.5, 0.2, 0.9]) tube(S, 34, cy - 7, 34 + Math.cos(a - 0.6) * 5.6, cy - 7.5 + Math.sin(a - 0.6) * 3.2, 0.95, 0.5, leafR, () => (Math.abs(a) > 1.5 ? -0.05 : 0.1));
    ball(S, 34, cy - 7, 1.7, 1.3, leafR, () => 0.2);
    // 艶
    ell(S, 28.5, cy - 2.5, 1.5, 3, (nx, ny, nz, lx, ly, x, y) => cWhite[4]);
    ell(S, 31, cy - 5.2, 0.8, 0.6, () => cWhite[4]);
  }
  berryAt(47); berryAt(33); berryAt(19);
  fin(S);

  function render(t) {
    const p = t / 40;
    const band = p < 1 ? 205 - p * 145 : -999;
    blit(S, 0, 0, 0, 0, 0, band, 4.2);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return candied_strawberry_hi;
},
function(){
const superball_toy_hi = (() => {
  // スーパーボール　12fps・48コマ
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
  const R = 15, D = Math.ceil(R * Z * 2) + 4;
  const redR = ramp(["#3a0410", "#7a0c1e", "#b8182c", "#e03040", "#ff6a72"], 12);
  const bluR = ramp(["#06123a", "#0f2a78", "#1c4cc0", "#3a82ee", "#86c0ff"], 12);
  const whtR = ramp(["#7a86b8", "#b4c0e4", "#e4ecfc", "#ffffff"], 10);
  const SIN = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) SIN[i] = Math.sin(i * Math.PI * 2 / 1024);
  const sn = (a) => SIN[((a * 162.97465) | 0) & 1023];
  const sn2 = (a) => SIN[(((a * 162.97465) | 0) + 1024 * 64) & 1023];
  // 球の画素ごとの法線を最初に作っておく
  const pxs = [], bx0 = Math.round(34 * Z - D / 2), by0 = Math.round(30 * Z - D / 2);
  for (let j = 0; j < D; j++) {
    for (let i = 0; i < D; i++) {
      const x = bx0 + i, y = by0 + j, nx = (x + 0.5 - 34 * Z) / (R * Z), ny = (y + 0.5 - 30 * Z) / (R * Z), d = nx * nx + ny * ny;
      if (d >= 1) continue;
      const nz = Math.sqrt(1 - d);
      pxs.push({ x, y, nx, ny, nz, lit: lt(nx, ny, nz), sp: nx * nx > 2 ? 0 : (h2(x, y) > 0.995 ? 1 : 0) });
    }
  }
  const Bl = mk();
  Bl.bb = [bx0, by0, bx0 + D - 1, by0 + D - 1];
  function paintBall(spin) {
    const cs = Math.cos(spin), ss = Math.sin(spin);
    for (const p of pxs) {
      const X = p.nx * cs - p.nz * ss, Zc = p.nx * ss + p.nz * cs, Y = p.ny;
      const pv = sn(3.2 * X + 2.1 * sn(2.6 * Y + 1.0)) + 0.7 * sn2(4.1 * Y + 1.9 * sn(2.2 * Zc + 0.7 * X) + 0.6);
      const k = p.lit, i = p.y * size + p.x;
      let c;
      if (pv > 0.62) c = pick(redR, k, p.x, p.y, 0.07);
      else if (pv < -0.55) c = pick(whtR, k * 0.95 + 0.05, p.x, p.y, 0.07);
      else c = pick(bluR, k, p.x, p.y, 0.07);
      // つや
      const hx = p.nx + 0.42, hy = p.ny + 0.5;
      if (hx * hx * 1.6 + hy * hy * 4 < 0.05) c = whtR[9];
      else if (hx * hx + hy * hy < 0.34 && hx * hx * 1.6 + hy * hy * 4 < 0.09) c = mix(c, WHITE, 0.55);
      Bl.d[i] = c;
    }
  }
  function render(t) {
    const p = (t % 24) / 24, h = 4 * p * (1 - p), near = Math.min(p, 1 - p);
    const sq = near < 0.08 ? 0.14 * (1 - near / 0.08) : 0;
    const bottom = 61 - 25 * h;
    paintBall(t * Math.PI * 2 / 24);
    blit(Bl, 0, 34, 45, 0, Math.round((bottom - 45) * Z), undefined, undefined, 1 + sq * 0.9, 1 - sq);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return superball_toy_hi;
},
function(){
const cork_rifle_hi = (() => {
  // 射的のコルク銃　12fps・48コマ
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
  const steel = ramp(["#1c1e2c", "#3e4258", "#767c94", "#b4bacc", "#e8ecf8", "#ffffff"], 16);
  const corkR = ramp(["#7a4a1c", "#b88040", "#dcaa64", "#f4cf90", "#ffeab8"], 12);
  const SC = 0.88, OYS = -1.5, ANG = -0.33;
  setScale(SC, OYS);
  const wc = wxy(36, 40);
  const G = mk();
  // 銃床
  poly(G, [[4, 31], [22, 34], [38, 37], [38, 45], [28, 46], [21, 55], [8, 57], [3.5, 49]], (lx, ly, x, y) => {
    let v = 0.82 - (ly - 31) * 0.022 - (lx - 4) * 0.004 + (grain(lx, ly * 1.0 + lx * 0.12, 2.1, 7) - 0.5) * 0.2;
    if (ly > 50 && lx < 21) v -= 0.12;
    return pick(cWood, v, x, y, 0.07);
  });
  tube(G, 4, 32, 3.5, 49, 1.2, 1.2, cWood, () => -0.45);
  tube(G, 12, 36, 34, 40, 0.4, 0.4, cWood, () => 0.35);
  // 先台（下の木部）
  rect(G, 38, 40, 53, 45, (lx, ly, x, y) => pick(cWood, 0.95 - (ly - 40) * 0.16 + (grain(lx, ly, 3.0, 5) - 0.5) * 0.14, x, y, 0.07));
  // 機関部
  rect(G, 32, 33, 45, 45, (lx, ly, x, y) => { GK = 0; return pick(steel, 0.95 - (ly - 33) * 0.065 + (h2(x >> 1, y) - 0.5) * 0.04, x, y, 0.06); });
  tube(G, 32.6, 33.5, 44.5, 33.5, 0.4, 0.4, steel, () => 0.4);
  for (const bx of [34, 39]) ball(G, bx, 39, 0.9, 0.9, steel, () => -0.35);
  rect(G, 36, 29.5, 40, 32.5, (lx, ly, x, y) => pick(steel, 0.55 - (lx - 36) * 0.06, x, y, 0.06));
  // 銃身
  tube(G, 44, 36.5, 59, 36.5, 2.6, 2.6, steel, (t, s) => 0.04);
  for (const bx of [49.5, 55.5]) rect(G, bx, 33, bx + 2, 40, (lx, ly, x, y) => pick(steel, 0.6 - (lx - bx) * 0.1 + (ly < 35 ? 0.1 : 0), x, y, 0.06));
  rect(G, 57, 32.5, 59, 35.5, (lx, ly, x, y) => pick(steel, 0.6, x, y, 0.06));
  ell(G, 59, 36.5, 1.0, 2.5, () => cInk);
  // 用心金
  tube(G, 34, 44, 36, 50.5, 0.55, 0.55, steel, () => 0); tube(G, 36, 50.5, 44, 50.5, 0.55, 0.55, steel, () => 0); tube(G, 44, 50.5, 45, 44, 0.55, 0.55, steel, () => -0.1);
  fin(G);
  // コルク栓
  const Ck = mk();
  rect(Ck, 59, 33, 65, 39, (lx, ly, x, y) => {
    let v = 0.55 + (ly < 35 ? 0.2 : ly < 37 ? 0.05 : -0.15) + (lx < 60 ? 0.1 : 0) + (fbm(x * 0.25, y * 0.25) - 0.5) * 0.25;
    if (h2(x >> 1, y >> 1) > 0.9) v -= 0.22;
    return pick(corkR, v, x, y, 0.08);
  });
  fin(Ck);
  const ca = Math.cos(ANG), sa = Math.sin(ANG);
  const Tp = (x, y) => { const w = wxy(x, y), dx = w[0] - wc[0], dy = w[1] - wc[1]; return [wc[0] + dx * ca - dy * sa, wc[1] + dx * sa + dy * ca]; };
  function render(t) {
    const ph = t * Math.PI * 2 / N, q = (t % 24) / 24;
    const pop = q < 0.3 ? 4.2 * Math.sin(Math.PI * q / 0.3) : 0, pull = q < 0.15 ? 1.4 * Math.sin(Math.PI * q / 0.15) : 0;
    const ang = ANG + 0.01 * Math.sin(ph * 2);
    blit(G, ang, wc[0], wc[1], Math.round(-2 * Z * SC), Math.round(-1 * Z * SC));
    const k = SC * 0.5 + 0.0;
    setScale(1, 0);
    const Q = (x, y) => { const p = Tp(x, y); return [p[0] - 2 * SC * 1.0 * 1, p[1] - 1 * SC]; };
    // 引き金（引くと少し後ろへ動く）
    let a = Q(36.5 + pull * 0.6, 44.5), b = Q(38.5 + pull, 49);
    tube(FB, a[0], a[1], b[0], b[1], 0.7 * SC, 0.6 * SC, steel, () => 0.1);
    // 赤いひもとコルク栓
    const pts = [Q(50, 37), Q(53, 43), Q(57 + pop * 0.5, 42), Q(59 + pop + 2, 38.5)];
    for (let i = 0; i < 3; i++) tube(FB, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 0.5, 0.5, cRed, () => 0.05 - i * 0.1);
    blit(Ck, ang, wc[0], wc[1], Math.round((-2 * SC + pop * SC * Math.cos(ANG)) * Z), Math.round((-1 * SC + pop * SC * Math.sin(ANG)) * Z));
    setScale(SC, OYS);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return cork_rifle_hi;
},
function(){
const naruko_clapper_hi = (() => {
  // 鳴子　12fps・48コマ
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
  const redW = ramp(["#2c0610", "#6a0e1e", "#a8182a", "#d83038", "#ff6050", "#ffa090"], 14);
  const yelB = ramp(["#6a4400", "#b88400", "#f0c000", "#ffe040", "#fff6a0"], 12);
  const blkB = ramp(["#07050c", "#15101e", "#2a2236", "#4a3e62", "#7a6e96"], 12);
  const A0 = 0.55;
  const F = mk();
  const wd = (lx, ly, x, y) => (grain(lx, ly * 0.3, 1.3, 5) - 0.5) * 0.1 + (h2(x, y) - 0.5) * 0.03;
  // 持ち手
  tube(F, 34.5, 41, 34.5, 63, 3.6, 3.6, redW, (t, s, lx, ly, x, y) => wd(lx, ly * 3, x, y));
  rect(F, 30, 58, 39, 62, (lx, ly, x, y) => pick(cGold, 0.85 - Math.abs(lx - 33) * 0.1 - (lx > 36 ? 0.3 : 0) - (ly - 58) * 0.06, x, y, 0.06));
  rect(F, 30, 40, 39, 42, (lx, ly, x, y) => pick(cGold, ly < 41 ? 0.85 : 0.5, x, y, 0.06));
  // 枠
  rect(F, 14, 14, 54, 19, (lx, ly, x, y) => pick(redW, 0.82 - (ly - 14) * 0.13 + wd(lx, ly, x, y), x, y, 0.07));
  rect(F, 14, 39, 54, 44, (lx, ly, x, y) => pick(redW, 0.82 - (ly - 39) * 0.13 + wd(lx, ly, x, y), x, y, 0.07));
  rect(F, 14, 14, 19, 43, (lx, ly, x, y) => pick(redW, 0.82 - (lx - 14) * 0.13 + wd(lx, ly, x, y), x, y, 0.07));
  rect(F, 49, 14, 54, 43, (lx, ly, x, y) => pick(redW, 0.82 - (lx - 49) * 0.13 + wd(lx, ly, x, y), x, y, 0.07));
  ball(F, 16.5, 16.5, 1.1, 1.1, cGold, () => 0); ball(F, 51.5, 16.5, 1.1, 1.1, cGold, () => 0);
  fin(F);
  const bl = [yelB, blkB, yelB];
  const DL = mk();
  function blade(px, py, a, rc, k) {
    rpoly(DL, [[px - 4, py - 1], [px + 5, py - 1], [px + 5, py + 19], [px - 4, py + 19]], px, py, a, (lx, ly, x, y) => {
      let v = 0.78 - (lx - px + 4) * 0.07 + (grain(lx * 0.3, ly, 1.1, 3) - 0.5) * 0.07;
      if (ly < py + 1 || ly > py + 17) v += 0.12;
      if (Math.abs(ly - py - 9) < 4 && Math.abs(lx - px - 0.5) < 1.2) v = k === 1 ? 0.95 : 0.12;
      return pick(rc, v, x, y, 0.07);
    });
    const c = Math.cos(a), s = Math.sin(a);
    ball(DL, px + 0 * c, py + 0 * s, 1.4, 1.4, cGold, () => 0);
  }
  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const shake = 0.04 * Math.sin(ph * 3);
    // 持ち手を振ると三枚のバチがパタパタ開閉する
    clearL(DL);
    for (let k = 0; k < 3; k++) blade(24.5 + k * 9.5, 20, 0.5 * Math.sin(ph * 2 + k * 1.1), bl[k], k);
    fin(DL);
    blit(F, A0 + shake, 34, 36, 0, 0);
    blit(DL, A0 + shake, 34, 36, 0, 0);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return naruko_clapper_hi;
},
function(){
const hyoshigi_clappers_hi = (() => {
  // 拍子木　12fps・48コマ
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
  const wood = ramp(["#3c200c", "#6a3e1a", "#a0702e", "#cc9a52", "#eac27c", "#fde6a8"], 16);
  const cordR = ramp(["#4a0612", "#8a1224", "#c92a34", "#ee5446", "#ff8f78"], 10);
  function stick(x0, side) {
    const L = mk();
    rect(L, x0, 11, x0 + 11, 60, (lx, ly, x, y) => {
      const t = (lx - x0) / 11;
      let v = (side < 0 ? (t < 0.3 ? 0.88 : t < 0.75 ? 0.66 : 0.4) : (t < 0.25 ? 0.88 : t < 0.7 ? 0.66 : 0.4)) - (t - 0.3) * 0.12;
      v += (grain(lx * 0.4, ly, 2.2, 7) - 0.5) * 0.2 + (h2(x >> 1, y) - 0.5) * 0.04;
      // 節の目
      const kx = lx - x0 - 7, ky = ly - 41;
      if (kx * kx * 0.6 + ky * ky * 0.06 < 1.1) v -= 0.2;
      if (ly > 56) v -= 0.14;
      return pick(wood, v, x, y, 0.07);
    });
    // 上の端面（木口）
    poly(L, [[x0, 11], [x0 + 3, 8], [x0 + 14, 8], [x0 + 11, 11]], (lx, ly, x, y) => pick(wood, 0.94 - (ly - 8) * 0.08 + (grain(lx, ly, 6, 3) - 0.5) * 0.1, x, y, 0.06));
    rect(L, x0, 59, x0 + 11, 60.4, (lx, ly, x, y) => pick(wood, 0.12, x, y, 0.05));
    // 赤い巻きひも
    rect(L, x0, 15, x0 + 11, 18.2, (lx, ly, x, y) => {
      const wv = Math.sin((lx - x0) * 2.4 + (ly - 15) * 1.2) * 0.5 + 0.5;
      return pick(cordR, 0.35 + wv * 0.4 - (ly - 15) * 0.05 + (ly < 15.8 ? 0.12 : 0), x, y, 0.06);
    });
    return fin(L);
  }
  const Ls = stick(23, -1), Rs = stick(34, 1);
  function render(t) {
    const q = Math.abs(((t % 24) / 24) * 2 - 1);
    const gap = 12 * q * q, hit = q < 0.16;
    const off = Math.round(gap / 2 * Z);
    blit(Ls, 0, 0, 0, -off, 0); blit(Rs, 0, 0, 0, off, 0);
    // ひも（弛みが変わる）
    const sl = 3 + 8 * (1 - q), ax = 34 - gap / 2 - 1, bx = 34 + gap / 2 + 1;
    let prev = [ax, 15.4];
    for (let i = 1; i <= 12; i++) {
      const tt = i / 12, x = ax + (bx - ax) * tt, y = 15.4 - Math.sin(tt * Math.PI) * sl;
      tube(FB, prev[0], prev[1], x, y, 0.75, 0.75, cordR, () => 0.12 - tt * 0.1);
      prev = [x, y];
    }
    // 打ち合う音の閃き
    if (hit) {
      const Rr = 8 + 5 * (1 - q / 0.16), cxp = 34 * Z, cyp = 33 * Z;
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + 0.2, len = (k & 1 ? Rr * 0.7 : Rr * 1.15) * Z;
        pline(cxp + Math.cos(a) * 3, cyp + Math.sin(a) * 3, cxp + Math.cos(a) * len, cyp + Math.sin(a) * len, [hex("#ffffff"), hex("#fff6c0"), hex("#ffe27a")]);
        pline(cxp + Math.cos(a + 0.12) * 4, cyp + Math.sin(a + 0.12) * 4, cxp + Math.cos(a + 0.12) * len * 0.7, cyp + Math.sin(a + 0.12) * len * 0.7, [hex("#ffffff"), hex("#ffe27a")]);
      }
      pball(34, 33, 3.4, ramp(["#ffe27a", "#fff6c0", "#ffffff"], 6));
    } else if (q < 0.32) spark(34 * Z, 33 * Z, 5, hex("#fff6a0"), hex("#ffffff"));
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return hyoshigi_clappers_hi;
},
function(){
const tsuzumi_drum_hi = (() => {
  // 鼓　12fps・48コマ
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
  const skinR = ramp(["#8f7a68", "#c4b098", "#e8dac4", "#fbf2e2", "#ffffff"], 14);
  const lacq = ramp(["#050309", "#120c1c", "#241a34", "#3a2e52", "#5a4c78", "#a49cc4"], 14);
  const cordR = ramp(["#4a0612", "#8a1224", "#c92a34", "#ee5446", "#ff8f78"], 12);
  const hw = (y) => 7 + 13 * Math.pow((y - 34) / 20, 2);
  const A = mk(), Tp = mk();
  // 下の革面と環
  ball(A, 34, 54, 22, 7.5, lacq, () => 0.05);
  ball(A, 34, 54, 19.2, 5.8, skinR, (nx, ny, nz, lx, ly, x, y) => -0.18 + (fbm(x * 0.12, y * 0.12) - 0.5) * 0.08);
  // 胴
  const pts = [];
  for (let y = 14; y <= 54; y++) pts.push([34 - hw(y), y]);
  for (let y = 54; y >= 14; y--) pts.push([34 + hw(y), y]);
  poly(A, pts, (lx, ly, x, y) => {
    const w = hw(ly), nx = (lx - 34) / w;
    const arc = (c) => Math.abs(ly - c - 3 * Math.sqrt(Math.max(0, 1 - nx * nx)));
    if (arc(21) < 1.1 || arc(47) < 1.1) { GK = 1; return pick(cGold, 0.82 - (nx + 0.2) * 0.35 + (vn(lx * 4, ly * 4) - 0.5) * 0.06, x, y, 0.06); }
    let v = 0.78 - Math.abs(nx + 0.3) * 0.95 + (vn(lx * 2.5, ly * 2.5) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.02;
    if (arc(21) < 2.3 || arc(47) < 2.3) v -= 0.08;
    return pick(lacq, v, x, y, 0.07);
  });
  // 蒔絵の小さな花
  for (const fy of [27, 41]) for (const o of [-0.55, 0.55]) {
    const fx = 34 + o * hw(fy);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; ball(A, fx + Math.cos(a) * 1.1, fy + Math.sin(a) * 1.1, 0.7, 0.7, cGold, () => 0); }
    ball(A, fx, fy, 0.6, 0.6, cGold, () => 0.2);
  }
  fin(A);
  // 上の革面と環
  ball(Tp, 34, 14, 22, 7.5, lacq, () => 0.1);
  ball(Tp, 34, 14, 19.2, 5.8, skinR, (nx, ny, nz, lx, ly, x, y) => 0.18 + (fbm(x * 0.12, y * 0.12) - 0.5) * 0.1 - (ny > 0.3 ? 0.08 : 0));
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; ball(Tp, 34 + Math.cos(a) * 20.8, 14 + Math.sin(a) * 6.7, 0.7, 0.7, cMetal, () => 0.1); }
  fin(Tp);

  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const pulse = Math.max(0, Math.sin(ph * 2)), tight = 1 - 0.05 * pulse;
    blit(A, 0, 0, 0, 0, 0);
    // 調べ緒（朱色のひも）
    for (let i = -3; i <= 3; i++) {
      let prev = null;
      for (let y = 17; y <= 52; y += 2) {
        const w = hw(y) * tight, x = 34 + (i / 3) * (w - 1.8) * 0.97;
        if (prev) tube(FB, prev[0], prev[1], x, y + 0.4, 0.8, 0.8, cordR, (tt, s) => 0.05 + s * 0.12 + (i < 0 ? 0.12 : i > 0 ? -0.1 : 0));
        prev = [x, y];
      }
    }
    // 中央の締め（握り）
    rect(FB, 34 - 8.4 * tight, 31, 34 + 8.4 * tight, 37, (lx, ly, x, y) => pick(cordR, 0.95 - (ly - 31) * 0.14 + (Math.floor(lx * 1.6) & 1 ? 0.05 : -0.04), x, y, 0.06));
    for (let k = 0; k < 5; k++) ball(FB, 34 - 7 * tight + k * 3.5 * tight, 34, 0.6, 0.6, cordR, () => -0.3);
    blit(Tp, 0, 0, 0, 0, 0);
    // 波打ち（ぽん）
    if (pulse > 0.05) {
      const rr_ = 3 + 15 * (1 - pulse * 0.8) * 0.75;
      area(FB, 10, 6, 58, 22, (lx, ly, x, y) => {
        const nx0 = (lx - 34) / 19.2, ny0 = (ly - 14) / 5.8;
        if (nx0 * nx0 + ny0 * ny0 > 0.9) return 0;
        const nx = (lx - 34) / rr_, ny = (ly - 14) / (rr_ * 0.3), d = Math.sqrt(nx * nx + ny * ny);
        if (d < 1 && d > 0.62) return skinR[13];
        if (d < 0.62 && d > 0.38) return skinR[5];
        return 0;
      });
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
return tsuzumi_drum_hi;
},
function(){
const shinobue_flute_hi = (() => {
  // 篠笛　12fps・48コマ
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
  const bam = ramp(["#4a2208", "#7a3e0e", "#b87018", "#e0a038", "#ffcb5c", "#ffeeb0"], 16);
  const silk = cRed;
  const y0 = 31, y1 = 42;
  const F = mk();
  // 管体
  rect(F, 4, y0, 64, y1, (lx, ly, x, y) => {
    const rel = (ly - y0) / (y1 - y0);
    let v = 1 - Math.abs(rel - 0.3) * 1.75;
    v += (grain(lx * 0.12, ly * 2.2, 3.0, 4) - 0.5) * 0.08 + (vn(lx * 1.2, ly * 3) - 0.5) * 0.06 + (h2(x, y >> 1) - 0.5) * 0.03;
    GK = 1;
    return pick(bam, v, x, y, 0.07);
  });
  // 竹の節
  for (const nx of [27, 46]) { tube(F, nx, y0 + 0.4, nx + 0.6, y1 - 0.4, 0.45, 0.45, bam, () => -0.28); tube(F, nx + 0.9, y0 + 0.6, nx + 1.5, y1 - 0.8, 0.3, 0.3, bam, () => 0.22); }
  // 歌口と指孔
  ball(F, 14, 36.5, 2.4, 2.9, bam, (nx, ny, nz) => -0.65);
  ell(F, 14, 36.5, 1.6, 2.2, () => cInk);
  for (let k = 0; k < 7; k++) {
    const hx = 24 + k * 5.1 + (k > 2 ? 0.4 : 0);
    ell(F, hx, 36.5, 1.7, 2.3, (nx, ny, nz, lx, ly, x, y) => (nz < 0.45 ? pick(bam, 0.08, x, y, 0.05) : cInk));
    ell(F, hx - 0.5, 35.6, 0.4, 0.4, () => bam[5]);
  }
  // 藤巻き（赤い帯）
  const wrap = (xa, w) => {
    rect(F, xa, y0 - 1, xa + w, y1 + 1, (lx, ly, x, y) => {
      GK = 0;
      const wv = (Math.floor((lx - xa) * 1.9 + (ly - y0) * 0.9) & 1) ? 0.12 : -0.08;
      const rel = (ly - y0 + 1) / (y1 - y0 + 2);
      return pick(silk, 0.8 - Math.abs(rel - 0.3) * 1.2 + wv, x, y, 0.07);
    });
    rect(F, xa, y0 - 1, xa + 0.7, y1 + 1, (lx, ly, x, y) => pick(silk, 0.12, x, y, 0.05)); rect(F, xa + w - 0.7, y0 - 1, xa + w, y1 + 1, (lx, ly, x, y) => pick(silk, 0.12, x, y, 0.05));
  };
  wrap(5, 5); wrap(18, 3); wrap(57, 6);
  rect(F, 62, y0, 64, y1, (lx, ly, x, y) => pick(bam, 0.18, x, y, 0.05));
  fin(F);
  function render(t) {
    const ph = t * Math.PI * 2 / N;
    const band = 55 + (t / N) * 160;
    blit(F, -0.5 + 0.035 * Math.sin(ph), 34, 36, 0, 0, band, 4.5);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    frameBegin();
    render(t);
    finish();
    return canvas;
  };

})();
return shinobue_flute_hi;
}
]);
