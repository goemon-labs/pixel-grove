window.pixelBatch("4681-hi",[
function(){
const magnet_tiles_hi = (() => {
  // 磁石タイルの城　12fps・48コマ
  const Z = 2.38;
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), tmp = new Uint32Array(S * S);
  const post = [];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const OX = 82 - 34 * Z, OY = 82 - 34 * Z;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // 色の並びを多段階の階調に展開する
  function R(list, steps) {
    const src = list.split(" ").map(h => hex("#" + h)), n = steps || src.length * 3 - 2, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.75);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 質感: 木目・石肌・金属の筋・織り目
  function wood(lx, ly) {
    const w = vn(lx * 0.16, ly * 0.45) * 5;
    return Math.sin(ly * 3.1 + w * 2.2) * 0.07 + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.16;
  }
  function stone(lx, ly) { const h = h2(lx * 2.4, ly * 2.4); return (fbm(lx * 0.45, ly * 0.45) - 0.5) * 0.28 + (h > 0.93 ? -0.1 : h < 0.05 ? 0.1 : 0); }
  function brush(lx, ly) { return (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.16; }
  function weave(x, y) { return ((x + y * 2) & 3) === 0 ? -0.08 : ((x * 2 + y) & 3) === 1 ? 0.05 : 0; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function mark(xa, ya, xb, yb) { if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb; }
  // 多角形（走査線塗り）。fn(lx,ly,x,y)
  function poly(p, fn) {
    const q = p.map(v => [v[0] * Z + OX, v[1] * Z + OY]);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); c = Math.min(c, v[0]); d = Math.max(d, v[0]); }
    const ya = Math.max(0, Math.floor(a)), yb = Math.min(S - 1, Math.ceil(b)), isC = typeof fn === "number";
    mark(Math.max(0, Math.floor(c)), ya, Math.min(S - 1, Math.ceil(d)), yb);
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] <= yc) !== (v[1] <= yc)) xs.push(u[0] + (v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 1, Math.ceil(xs[k + 1] - 0.5) - 1);
        for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= e; x++) {
          const col = isC ? fn : fn((x + 0.5 - OX) / Z, (yc - OY) / Z, x, y);
          if (col) tgt[y * S + x] = col;
        }
      }
    }
  }
  // 楕円。fn(nx,ny,nz,lx,ly,x,y)
  function ell(cx, cy, rx, ry, fn) {
    const px = cx * Z + OX, py = cy * Z + OY, ax = rx * Z, ay = ry * Z, isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(px - ax)), xb = Math.min(S - 1, Math.ceil(px + ax));
    const ya = Math.max(0, Math.floor(py - ay)), yb = Math.min(S - 1, Math.ceil(py + ay));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const col = isC ? fn : fn(nx, ny, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 太さが変わる棒。fn(nx,ny,nz,lx,ly,x,y,t,s)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const q0 = r0 * Z, q1 = r1 * Z, m = Math.max(q0, q1), isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(Math.min(ax, ax + dx) - m)), xb = Math.min(S - 1, Math.ceil(Math.max(ax, ax + dx) + m));
    const ya = Math.max(0, Math.floor(Math.min(ay, ay + dy) - m)), yb = Math.min(S - 1, Math.ceil(Math.max(ay, ay + dy) + m));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ex = x + 0.5 - ax, ey = y + 0.5 - ay;
        let t = (ex * dx + ey * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ex - t * dx, v = ey - t * dy, r = q0 + (q1 - q0) * t, d = (u * u + v * v) / (r * r);
        if (d > 1) continue;
        const col = isC ? fn : fn(u / r, v / r, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y, t, (ey * dx - ex * dy) / len / r);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 曲がった管。pts=[x,y,半径] の列。fn(nx,ny,nz,u,side,lx,ly,x,y)
  const near = new Float32Array(S * S), nearI = new Int16Array(S * S);
  function tube(pts, fn) {
    const q = pts.map(p => [p[0] * Z + OX, p[1] * Z + OY, p[2] * Z]);
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of q) {
      xa = Math.min(xa, Math.max(0, Math.floor(p[0] - p[2]))); xb = Math.max(xb, Math.min(S - 1, Math.ceil(p[0] + p[2])));
      ya = Math.min(ya, Math.max(0, Math.floor(p[1] - p[2]))); yb = Math.max(yb, Math.min(S - 1, Math.ceil(p[1] + p[2])));
    }
    for (let y = ya; y <= yb; y++) near.fill(2, y * S + xa, y * S + xb + 1);
    for (let k = 0; k < q.length; k++) {
      const p = q[k], r = p[2];
      for (let y = Math.max(0, Math.floor(p[1] - r)); y <= Math.min(S - 1, Math.ceil(p[1] + r)); y++)
        for (let x = Math.max(0, Math.floor(p[0] - r)); x <= Math.min(S - 1, Math.ceil(p[0] + r)); x++) {
          const u = x + 0.5 - p[0], v = y + 0.5 - p[1], d = (u * u + v * v) / (r * r), i = y * S + x;
          if (d <= 1 && d < near[i]) { near[i] = d; nearI[i] = k; }
        }
    }
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, d = near[i];
      if (d > 1) continue;
      const k = nearI[i], p = q[k], m = q[Math.max(0, k - 1)], n = q[Math.min(q.length - 1, k + 1)];
      const nx = (x + 0.5 - p[0]) / p[2], ny = (y + 0.5 - p[1]) / p[2], tx = n[0] - m[0], ty = n[1] - m[1];
      const col = typeof fn === "number" ? fn : fn(nx, ny, Math.sqrt(1 - d), k /(q.length - 1), (ny * tx - nx * ty) / (Math.hypot(tx, ty) || 1), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (col) tgt[i] = col;
    }
  }
  // 面取りした角丸の板
  function box(x0, y0, x1, y1, rad, rp, base, tex, bw) {
    const b = bw === undefined ? 1 : bw;
    const xa = Math.max(0, Math.round(x0 * Z + OX)), xb = Math.min(S - 1, Math.round(x1 * Z + OX) - 1);
    const ya = Math.max(0, Math.round(y0 * Z + OY)), yb = Math.min(S - 1, Math.round(y1 * Z + OY) - 1);
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z, qy = Math.max(y0 + rad - ly, ly - y1 + rad, 0);
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / Z, qx = Math.max(x0 + rad - lx, lx - x1 + rad, 0);
        if (qx * qx + qy * qy > rad * rad) continue;
        let v = base;
        if (ly < y0 + b) v += 0.24; else if (ly > y1 - b) v -= 0.25;
        if (lx < x0 + b) v += 0.15; else if (lx > x1 - b) v -= 0.2;
        v += 0.1 - 0.1 * ((lx - x0) / (x1 - x0) + (ly - y0) / (y1 - y0));
        if (tex) v += tex(lx, ly, x, y);
        tgt[y * S + x] = pick(rp, v, x, y);
      }
    }
  }
  // 縦向きの円柱
  function cyl(x0, y0, x1, y1, rp, bias, tex) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    box(x0, y0, x1, y1, 0, rp, 0, (lx, ly, x, y) => {
      const n = cl((lx - cx) / hw, -1, 1), s = Math.abs(n + 0.45) < 0.14 ? 0.2 : 0;
      return Math.sqrt(1 - n * n * 0.85) * 0.72 - n * 0.3 + 0.06 + s + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0) - 0.05;
    }, 0);
  }
  // よくある陰影
  function ball(rp, bias, tex) {
    return (nx, ny, nz, lx, ly, x, y) => pick(rp, lt(nx, ny, nz) + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function flat(rp, v, tex) { return (lx, ly, x, y) => pick(rp, v + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, bx = x1 * Z + OX, by = y1 * Z + OY, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - k / 2), y = Math.round(ay + (by - ay) * i / n - k / 2);
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
        const X = x + u, Y = y + v;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c;
      }
    }
    mark(Math.max(0, Math.floor(Math.min(ax, bx)) - k), Math.max(0, Math.floor(Math.min(ay, by)) - k), Math.min(S - 1, Math.ceil(Math.max(ax, bx)) + k), Math.min(S - 1, Math.ceil(Math.max(ay, by)) + k));
  }
  function ink(c) { return pack(20 + (c & 255) * 0.25, 10 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.24); }
  // 別バッファの絵を輪郭つきで重ねる
  function merge(src, dst, xa, ya, xb, yb, dx, dy, edge) {
    for (let y = Math.max(0, ya - 1); y <= Math.min(S - 1, yb + 1); y++) {
      const ty = y + dy;
      if (ty < 1 || ty >= S - 1) continue;
      for (let x = Math.max(0, xa - 1); x <= Math.min(S - 1, xb + 1); x++) {
        const tx = x + dx;
        if (tx < 1 || tx >= S - 1) continue;
        const i = y * S + x, j = ty * S + tx, c = src[i];
        if (c) dst[j] = c;
        else if (edge !== 0 && dst[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[j] = edge || ink(n);
        }
      }
    }
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, edge) {
    const base = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    tgt = base;
    if (bx1 < 0) return;
    const xa = bx0, ya = by0, xb = bx1, yb = by1;
    merge(tmp, base, xa, ya, xb, yb, 0, 0, edge);
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 動かない部分は最初に一度だけ描いておく
  function layer(fn) {
    const d = new Uint32Array(S * S), base = tgt;
    tgt = d; fn(); tgt = base;
    let xa = S, ya = S, xb = -1, yb = -1;
    for (let i = 0; i < S * S; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
    }
    return { d, xa, ya, xb, yb };
  }
  function blit(L, dx, dy, edge) { merge(L.d, tgt, L.xa, L.ya, L.xb, L.yb, dx || 0, dy || 0, edge); }
  // 輪郭の上に置く光や粒
  function dot(x, y, c, w, h) { post.push([Math.round(x * Z + OX), Math.round(y * Z + OY), w || 2, h || w || 2, c]); }
  function spark(x, y, r, c) {
    const px = Math.round(x * Z + OX), py = Math.round(y * Z + OY), k = Math.round(r * Z), w = hex("#ffffff");
    post.push([px - 1, py - 1, 3, 3, w]);
    for (let i = 2; i <= k; i++) {
      const col = i <= k / 2 ? w : c, t = i <= k / 2 ? 2 : 1;
      post.push([px - i, py, 1, t, col], [px + i, py, 1, t, col], [px, py - i, t, 1, col], [px, py + i, t, 1, col]);
    }
    post.push([px - 2, py - 2, 1, 1, c], [px + 2, py - 2, 1, 1, c], [px - 2, py + 2, 1, 1, c], [px + 2, py + 2, 1, 1, c]);
  }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i + S] || fb[i - 1] || fb[i + 1];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const p of post) {
      for (let v = 0; v < p[3]; v++) for (let u = 0; u < p[2]; u++) {
        const x = p[0] + u, y = p[1] + v;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = p[4];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const WH = hex("#ffffff"), INK = hex("#251728");

  const RD = R("5c0a20 8c1430 d42c3c ff5a50 ff948a ffd0c8 fff0ec");
  const BL = R("0c1c60 14308c 2458cc 3c8cf4 80c0ff d0ecff f0faff");
  const YE = R("6c4404 a06408 dc9c10 ffcc20 ffe470 fff8c4 fffef0");
  const MG = R("6c7498 a0a8c4 e8ecf8 ffffff");
  function magnet(x, y) {
    box(x - 1.1, y - 1.1, x + 1.1, y + 1.1, 0.9, MG, 0.62, null, 0.5);
    dot(x - 0.5, y - 0.5, WH, 1, 1);
  }
  function sq(x, y, c) {
    part(() => {
      box(x, y, x + 14, y + 14, 0.8, c, 0.4, null, 1);
      // 透けた中央板：斜めの光と向こう側の桟
      box(x + 2.2, y + 2.2, x + 11.8, y + 11.8, 0.3, c, 0, (lx, ly, px, py) => {
        const u = lx - x, v = ly - y;
        let s = 0.66 - (u + v - 14) * 0.012;
        if (u + v < 11.5) s += 0.1;
        if (Math.abs(u + v - 9.5) < 0.6) s += 0.22;
        if (Math.abs(u + v - 18) < 1.1) s += 0.1;
        if (Math.abs(u - v) < 0.4) s -= 0.12;
        return s;
      }, 0);
      line(x + 2.2, y + 11.6, x + 11.6, y + 11.6, c[13], 1);
      line(x + 11.6, y + 2.2, x + 11.6, y + 11.6, c[13], 1);
      line(x + 2.2, y + 2.2, x + 11.6, y + 2.2, c[4], 1);
      line(x + 2.2, y + 2.2, x + 2.2, y + 11.6, c[4], 1);
      line(x + 3.2, y + 6.6, x + 6.6, y + 3.2, c[17], 2);
      for (const [u, v] of [[7, 1.1], [7, 12.9], [1.1, 7], [12.9, 7]]) magnet(x + u, y + v);
    });
  }
  function tri(x, y, h, c) {
    part(() => {
      poly([[x - 0.3, y + h], [x + 7, y - 0.6], [x + 14.3, y + h]], (lx, ly, px, py) => pick(c, 0.52 - (lx - x - 7) * 0.025, px, py));
      poly([[x + 2.8, y + h - 2], [x + 7, y + 3], [x + 11.2, y + h - 2]], (lx, ly, px, py) => {
        const u = lx - x, v = ly - y;
        return pick(c, 0.68 - (u - 7) * 0.02 - v * 0.008 + (Math.abs(u + v - 14) < 0.7 ? 0.22 : 0) - (Math.abs(u - 7) < 0.35 ? 0.12 : 0), px, py);
      });
      line(x + 0.4, y + h - 0.6, x + 6.8, y + 0.4, c[14], 1);
      line(x + 0.4, y + h - 0.4, x + 13.6, y + h - 0.4, c[2], 2);
      line(x + 4.4, y + h - 3.4, x + 6.4, y + 4.8, c[17], 2);
      magnet(x + 7, y + h - 1.6);
    });
  }
  const pieces = [[13, 32, "s", RD], [41, 32, "s", RD], [27, 32, "s", BL], [13, 19, "t", YE], [41, 19, "t", YE], [27, 18, "s", RD], [27, 5, "t", BL]];
  const base = layer(() => {
    ell(34, 60.6, 25, 1.8, hex("#8890b0"));
    sq(13, 46, BL); sq(27, 46, YE); sq(41, 46, BL);
    part(() => {
      ell(34, 53, 3, 2.6, hex("#5a3008"));
      box(31, 53, 37, 60, 0, [hex("#5a3008")], 0, null, 0);
      for (const u of [32.6, 34.4]) line(u, 52.4, u, 59.4, hex("#8a5418"), 1);
      ell(35.6, 56, 0.6, 0.6, hex("#ffcb3d"));
    });
  });
  function render(f, a) {
    blit(base);
    pieces.forEach(([x, y, k, c], i) => {
      let oy = 0, ox = 0, show = true, snap = false;
      if (f >= 20) {
        const off = 20 + (6 - i), on = 29 + i * 2.5;
        if (f >= off && f < on - 3) show = false;
        else if (f >= on - 3 && f < on) { oy = -Math.round((on - f) * 1.6); ox = x < 27 ? -1 : x > 27 ? 1 : 0; }
        else if (f >= on && f < on + 2) snap = true;
      }
      if (!show) return;
      const yy = Math.max(4, y + oy);
      if (k === "s") sq(x + ox, yy, c); else tri(x + ox, yy, 13, c);
      if (snap) spark(x + (i % 2 ? 13 : 1), Math.max(7, y + 11), 2.4, hex("#fff09a"));
    });
    if (f < 20) {
      if (f % 10 < 6) spark(11, 14 + (f >= 10 ? 8 : 0), f % 10 < 3 ? 2.4 : 1.6, hex("#ffe466"));
      if ((f + 5) % 10 < 6) spark(56, 12 + (f >= 10 ? 4 : 0), (f + 5) % 10 < 3 ? 2.4 : 1.6, hex("#80c0ff"));
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    render(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return magnet_tiles_hi;
},
function(){
const tarai_bune_hi = (() => {
  // たらい舟　12fps・48コマ
  const Z = 2.36;
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), tmp = new Uint32Array(S * S);
  const post = [];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const OX = 82 - 34 * Z, OY = 82 - 34 * Z;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // 色の並びを多段階の階調に展開する
  function R(list, steps) {
    const src = list.split(" ").map(h => hex("#" + h)), n = steps || src.length * 3 - 2, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.75);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 質感: 木目・石肌・金属の筋・織り目
  function wood(lx, ly) {
    const w = vn(lx * 0.16, ly * 0.45) * 5;
    return Math.sin(ly * 3.1 + w * 2.2) * 0.07 + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.16;
  }
  function stone(lx, ly) { const h = h2(lx * 2.4, ly * 2.4); return (fbm(lx * 0.45, ly * 0.45) - 0.5) * 0.28 + (h > 0.93 ? -0.1 : h < 0.05 ? 0.1 : 0); }
  function brush(lx, ly) { return (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.16; }
  function weave(x, y) { return ((x + y * 2) & 3) === 0 ? -0.08 : ((x * 2 + y) & 3) === 1 ? 0.05 : 0; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function mark(xa, ya, xb, yb) { if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb; }
  // 多角形（走査線塗り）。fn(lx,ly,x,y)
  function poly(p, fn) {
    const q = p.map(v => [v[0] * Z + OX, v[1] * Z + OY]);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); c = Math.min(c, v[0]); d = Math.max(d, v[0]); }
    const ya = Math.max(0, Math.floor(a)), yb = Math.min(S - 1, Math.ceil(b)), isC = typeof fn === "number";
    mark(Math.max(0, Math.floor(c)), ya, Math.min(S - 1, Math.ceil(d)), yb);
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] <= yc) !== (v[1] <= yc)) xs.push(u[0] + (v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 1, Math.ceil(xs[k + 1] - 0.5) - 1);
        for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= e; x++) {
          const col = isC ? fn : fn((x + 0.5 - OX) / Z, (yc - OY) / Z, x, y);
          if (col) tgt[y * S + x] = col;
        }
      }
    }
  }
  // 楕円。fn(nx,ny,nz,lx,ly,x,y)
  function ell(cx, cy, rx, ry, fn) {
    const px = cx * Z + OX, py = cy * Z + OY, ax = rx * Z, ay = ry * Z, isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(px - ax)), xb = Math.min(S - 1, Math.ceil(px + ax));
    const ya = Math.max(0, Math.floor(py - ay)), yb = Math.min(S - 1, Math.ceil(py + ay));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const col = isC ? fn : fn(nx, ny, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 太さが変わる棒。fn(nx,ny,nz,lx,ly,x,y,t,s)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const q0 = r0 * Z, q1 = r1 * Z, m = Math.max(q0, q1), isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(Math.min(ax, ax + dx) - m)), xb = Math.min(S - 1, Math.ceil(Math.max(ax, ax + dx) + m));
    const ya = Math.max(0, Math.floor(Math.min(ay, ay + dy) - m)), yb = Math.min(S - 1, Math.ceil(Math.max(ay, ay + dy) + m));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ex = x + 0.5 - ax, ey = y + 0.5 - ay;
        let t = (ex * dx + ey * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ex - t * dx, v = ey - t * dy, r = q0 + (q1 - q0) * t, d = (u * u + v * v) / (r * r);
        if (d > 1) continue;
        const col = isC ? fn : fn(u / r, v / r, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y, t, (ey * dx - ex * dy) / len / r);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 曲がった管。pts=[x,y,半径] の列。fn(nx,ny,nz,u,side,lx,ly,x,y)
  const near = new Float32Array(S * S), nearI = new Int16Array(S * S);
  function tube(pts, fn) {
    const q = pts.map(p => [p[0] * Z + OX, p[1] * Z + OY, p[2] * Z]);
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of q) {
      xa = Math.min(xa, Math.max(0, Math.floor(p[0] - p[2]))); xb = Math.max(xb, Math.min(S - 1, Math.ceil(p[0] + p[2])));
      ya = Math.min(ya, Math.max(0, Math.floor(p[1] - p[2]))); yb = Math.max(yb, Math.min(S - 1, Math.ceil(p[1] + p[2])));
    }
    for (let y = ya; y <= yb; y++) near.fill(2, y * S + xa, y * S + xb + 1);
    for (let k = 0; k < q.length; k++) {
      const p = q[k], r = p[2];
      for (let y = Math.max(0, Math.floor(p[1] - r)); y <= Math.min(S - 1, Math.ceil(p[1] + r)); y++)
        for (let x = Math.max(0, Math.floor(p[0] - r)); x <= Math.min(S - 1, Math.ceil(p[0] + r)); x++) {
          const u = x + 0.5 - p[0], v = y + 0.5 - p[1], d = (u * u + v * v) / (r * r), i = y * S + x;
          if (d <= 1 && d < near[i]) { near[i] = d; nearI[i] = k; }
        }
    }
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, d = near[i];
      if (d > 1) continue;
      const k = nearI[i], p = q[k], m = q[Math.max(0, k - 1)], n = q[Math.min(q.length - 1, k + 1)];
      const nx = (x + 0.5 - p[0]) / p[2], ny = (y + 0.5 - p[1]) / p[2], tx = n[0] - m[0], ty = n[1] - m[1];
      const col = typeof fn === "number" ? fn : fn(nx, ny, Math.sqrt(1 - d), k /(q.length - 1), (ny * tx - nx * ty) / (Math.hypot(tx, ty) || 1), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (col) tgt[i] = col;
    }
  }
  // 面取りした角丸の板
  function box(x0, y0, x1, y1, rad, rp, base, tex, bw) {
    const b = bw === undefined ? 1 : bw;
    const xa = Math.max(0, Math.round(x0 * Z + OX)), xb = Math.min(S - 1, Math.round(x1 * Z + OX) - 1);
    const ya = Math.max(0, Math.round(y0 * Z + OY)), yb = Math.min(S - 1, Math.round(y1 * Z + OY) - 1);
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z, qy = Math.max(y0 + rad - ly, ly - y1 + rad, 0);
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / Z, qx = Math.max(x0 + rad - lx, lx - x1 + rad, 0);
        if (qx * qx + qy * qy > rad * rad) continue;
        let v = base;
        if (ly < y0 + b) v += 0.24; else if (ly > y1 - b) v -= 0.25;
        if (lx < x0 + b) v += 0.15; else if (lx > x1 - b) v -= 0.2;
        v += 0.1 - 0.1 * ((lx - x0) / (x1 - x0) + (ly - y0) / (y1 - y0));
        if (tex) v += tex(lx, ly, x, y);
        tgt[y * S + x] = pick(rp, v, x, y);
      }
    }
  }
  // 縦向きの円柱
  function cyl(x0, y0, x1, y1, rp, bias, tex) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    box(x0, y0, x1, y1, 0, rp, 0, (lx, ly, x, y) => {
      const n = cl((lx - cx) / hw, -1, 1), s = Math.abs(n + 0.45) < 0.14 ? 0.2 : 0;
      return Math.sqrt(1 - n * n * 0.85) * 0.72 - n * 0.3 + 0.06 + s + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0) - 0.05;
    }, 0);
  }
  // よくある陰影
  function ball(rp, bias, tex) {
    return (nx, ny, nz, lx, ly, x, y) => pick(rp, lt(nx, ny, nz) + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function flat(rp, v, tex) { return (lx, ly, x, y) => pick(rp, v + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, bx = x1 * Z + OX, by = y1 * Z + OY, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - k / 2), y = Math.round(ay + (by - ay) * i / n - k / 2);
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
        const X = x + u, Y = y + v;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c;
      }
    }
    mark(Math.max(0, Math.floor(Math.min(ax, bx)) - k), Math.max(0, Math.floor(Math.min(ay, by)) - k), Math.min(S - 1, Math.ceil(Math.max(ax, bx)) + k), Math.min(S - 1, Math.ceil(Math.max(ay, by)) + k));
  }
  function ink(c) { return pack(20 + (c & 255) * 0.25, 10 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.24); }
  // 別バッファの絵を輪郭つきで重ねる
  function merge(src, dst, xa, ya, xb, yb, dx, dy, edge) {
    for (let y = Math.max(0, ya - 1); y <= Math.min(S - 1, yb + 1); y++) {
      const ty = y + dy;
      if (ty < 1 || ty >= S - 1) continue;
      for (let x = Math.max(0, xa - 1); x <= Math.min(S - 1, xb + 1); x++) {
        const tx = x + dx;
        if (tx < 1 || tx >= S - 1) continue;
        const i = y * S + x, j = ty * S + tx, c = src[i];
        if (c) dst[j] = c;
        else if (edge !== 0 && dst[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[j] = edge || ink(n);
        }
      }
    }
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, edge) {
    const base = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    tgt = base;
    if (bx1 < 0) return;
    const xa = bx0, ya = by0, xb = bx1, yb = by1;
    merge(tmp, base, xa, ya, xb, yb, 0, 0, edge);
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 動かない部分は最初に一度だけ描いておく
  function layer(fn) {
    const d = new Uint32Array(S * S), base = tgt;
    tgt = d; fn(); tgt = base;
    let xa = S, ya = S, xb = -1, yb = -1;
    for (let i = 0; i < S * S; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
    }
    return { d, xa, ya, xb, yb };
  }
  function blit(L, dx, dy, edge) { merge(L.d, tgt, L.xa, L.ya, L.xb, L.yb, dx || 0, dy || 0, edge); }
  // 輪郭の上に置く光や粒
  function dot(x, y, c, w, h) { post.push([Math.round(x * Z + OX), Math.round(y * Z + OY), w || 2, h || w || 2, c]); }
  function spark(x, y, r, c) {
    const px = Math.round(x * Z + OX), py = Math.round(y * Z + OY), k = Math.round(r * Z), w = hex("#ffffff");
    post.push([px - 1, py - 1, 3, 3, w]);
    for (let i = 2; i <= k; i++) {
      const col = i <= k / 2 ? w : c, t = i <= k / 2 ? 2 : 1;
      post.push([px - i, py, 1, t, col], [px + i, py, 1, t, col], [px, py - i, t, 1, col], [px, py + i, t, 1, col]);
    }
    post.push([px - 2, py - 2, 1, 1, c], [px + 2, py - 2, 1, 1, c], [px - 2, py + 2, 1, 1, c], [px + 2, py + 2, 1, 1, c]);
  }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i + S] || fb[i - 1] || fb[i + 1];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const p of post) {
      for (let v = 0; v < p[3]; v++) for (let u = 0; u < p[2]; u++) {
        const x = p[0] + u, y = p[1] + v;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = p[4];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const WH = hex("#ffffff"), INK = hex("#251728");

  const WOOD = R("2c140a 4a2414 7c441e ac6c2c d49640 f4c06a ffe0a0");
  const SEA = R("0e3c74 1a5c9c 2478bc 3096d4 46b4e4 8cd8f4 e0f8ff");
  const BRASS = R("4a2c08 6a4210 bc8a24 f8d868 fff4b0");
  const KIM = R("101838 1c2a60 2c448c 4466b4 6890d8 9cc0f0");
  const SKIN = R("a06c54 c89070 eab894 ffdcbc fff0de");
  const HAT = R("8c98bc b8c4dc dce4f4 ffffff");
  const RED = R("6c0c18 a3162a d02432 ff6a58");
  const water = layer(() => {
    ell(34, 50.5, 29, 11.2, (nx, ny, nz, lx, ly, x, y) => pick(SEA, 0.4 - ny * 0.08 - nx * 0.1 - Math.max(0, nx * nx + ny * ny - 0.6) * 0.4 + (vn(lx * 0.3, ly * 1.1) - 0.5) * 0.35, x, y));
  });
  function render(f, a) {
    blit(water);
    for (let k = 0; k < 2; k++) {
      const p = (f / 24 + k * 0.5) % 1, rx = 22 + p * 6, ry = 8 + p * 2.5;
      for (let t = 0; t < TAU; t += 0.02)
        if (Math.sin(t * 5 + k) > -0.2) {
          const x = 34 + rx * Math.cos(t), y = 50 + ry * Math.sin(t);
          line(x, y, x, y, p < 0.5 ? SEA[18] : SEA[15], p < 0.3 ? 2 : 1);
        }
    }
    const rock = Math.round(1.6 * Math.sin(a) * 2.36) / 2.36, bob = Math.round(Math.sin(a * 2) * 2.36) / 2.36;
    const cx = 34 + rock, cy = 37 + bob;
    ell(cx, cy + 20.6, 17, 2.4, SEA[3]);
    part(() => {
      ell(cx, cy, 22, 9, (nx, ny, nz, lx, ly, x, y) => pick(WOOD, 0.66 - nx * 0.2 - ny * 0.25, x, y));
      ell(cx, cy + 0.8, 19.4, 7.2, (nx, ny, nz, lx, ly, x, y) => {
        const seam = Math.abs(((lx - cx) * 0.3 + 20) % 1) < 0.1;
        return pick(WOOD, (ny < -0.15 ? 0.34 + nx * 0.12 : 0.16) - (seam ? 0.16 : 0), x, y);
      });
      ell(cx, cy + 2.4, 17, 5, (nx, ny, nz, lx, ly, x, y) => pick(WOOD, 0.3 + nx * 0.06 + wood(lx - cx, ly - cy) * 0.8, x, y));
    });
    const hx = cx - 3 + Math.round(1.5 * Math.sin(a * 2 - 0.5) * 2.36) / 2.36;
    part(() => {
      poly([[cx - 12, cy + 4], [hx - 9, cy - 5], [hx - 5, cy - 11], [hx + 5, cy - 11], [hx + 8, cy - 5], [cx + 6, cy + 4]], (lx, ly, x, y) => pick(KIM, 0.55 - (lx - hx) * 0.035 + (Math.sin((lx - hx) * 1.4 + (ly - cy) * 0.3) > 0.8 ? -0.15 : 0) + (((x >> 1) + (y >> 1)) % 6 === 0 && ((x >> 1) % 3 === 0) ? 0.35 : 0), x, y));
      line(hx - 4, cy - 10.4, hx + 1, cy - 4, HAT[9], 2);
      line(hx + 4, cy - 10.4, hx - 1, cy - 4, HAT[8], 2);
      box(hx - 8.4, cy - 2.4, hx + 5.4, cy + 1.4, 0.6, RED, 0.55, (lx, ly) => (Math.sin((lx - hx) * 2.5) > 0.7 ? -0.14 : 0), 0.8);
    });
    part(() => {
      ell(hx, cy - 18, 8, 7.5, (nx, ny, nz, lx, ly, x, y) => pick(SKIN, lt(nx, ny, nz) * 0.55 + 0.45, x, y));
    });
    for (const s of [-3, 3]) {
      ell(hx + s + 0.6, cy - 17.6, 1.1, 1.6, INK);
      dot(hx + s - 0.1, cy - 18.6, WH, 2, 2);
      ell(hx + s * 2, cy - 14.6, 1.5, 0.9, hex("#ff9a8a"));
    }
    line(hx - 0.4, cy - 14, hx + 1, cy - 13.6, RED[3], 2);
    line(hx + 1, cy - 13.6, hx + 2, cy - 14.2, RED[3], 1);
    part(() => {
      poly([[hx - 9, cy - 18], [hx - 7.4, cy - 24], [hx - 3, cy - 26.4], [hx + 1, cy - 27], [hx + 5, cy - 25.6], [hx + 7.6, cy - 23], [hx + 9, cy - 18], [hx + 5, cy - 21], [hx + 2, cy - 20], [hx - 1, cy - 21.4], [hx - 5, cy - 21]], (lx, ly, x, y) => pick(HAT, 0.82 - (lx - hx) * 0.045 - (ly - cy + 22) * 0.03 + weave(x, y), x, y));
      box(hx - 7, cy - 23.6, hx + 7.6, cy - 22, 0.3, KIM, 0.45, (lx) => (Math.sin(lx * 3) > 0.6 ? 0.2 : 0), 0.4);
    });
    part(() => {
      const hull = [];
      for (let i = 0; i <= 24; i++) { const t = Math.PI - i * Math.PI / 24; hull.push([cx + 22 * Math.cos(t), cy + 8.6 * Math.sin(t)]); }
      hull.push([cx + 21.4, cy + 7], [cx + 19, cy + 15], [cx + 12, cy + 19.4], [cx, cy + 21], [cx - 12, cy + 19.4], [cx - 19, cy + 15], [cx - 21.4, cy + 7]);
      poly(hull, (lx, ly, x, y) => {
        const n = cl((lx - cx) / 22, -1, 1), s = Math.sqrt(1 - n * n);
        const ang = Math.asin(n) + 0.35 * Math.sin(a), q = ((ang * 4.6 + 20) % 1);
        let v = s * 0.64 - n * 0.26 + 0.1;
        if (q < 0.09) v -= 0.3; else if (q < 0.17) v += 0.1;
        const id = Math.floor(ang * 4.6 + 20);
        v += (h2(id, 3) - 0.5) * 0.16 + (vn(ang * 26, ly * 0.45 - cy * 0.45) - 0.5) * 0.24;
        if (ly - cy > 16) v -= 0.14;
        return pick(WOOD, v, x, y);
      });
      for (let x = cx - 21.6; x <= cx + 21.6; x += 0.4) {
        const n = (x - cx) / 22, s = Math.sqrt(Math.max(0, 1 - n * n)), li = 0.62 * s - n * 0.3 + 0.12;
        for (const o of [11, 16.6]) {
          const y = cy + (o < 12 ? 3.4 + 8 * s : 7.4 + 10.6 * s);
          if (Math.abs(n) < 0.9 || o < 12) {
            line(x, y, x, y, pick(BRASS, li + 0.12, 0, 0), 2);
            line(x, y + 0.8, x, y + 0.8, BRASS[2], 2);
          }
        }
        line(x, cy + 8.8 * s, x, cy + 8.8 * s, pick(WOOD, li + 0.25, 1, 1), 2);
      }
    });
    const sx = Math.sin(a * 2), ox = cx + 15 + 5 * sx, oy = cy + 16 + 2 * Math.cos(a * 2);
    part(() => {
      cap(hx + 2, cy - 9, ox, oy, 1.3, 1.3, ball(WOOD, 0.14));
      cap(ox - (ox - hx - 2) * 0.22, oy - (oy - cy + 9) * 0.22, ox + 2, oy + 2, 2, 3.2, ball(WOOD, 0.18));
      line(ox - 2.6, oy - 3, ox + 1.4, oy + 1.4, WOOD[9], 1);
    });
    part(() => {
      cap(hx + 2, cy - 9, hx + 5, cy - 7, 2.3, 1.9, ball(KIM, 0.06));
      ell(hx + 6, cy - 6, 2.8, 2.6, ball(SKIN, 0.2));
      line(hx + 5, cy - 5.6, hx + 7.6, cy - 6.4, SKIN[3], 1);
    });
    for (let i = 0; i < 7; i++) {
      const up = Math.abs(Math.sin(a * 2 + i));
      dot(ox - 5 + i * 1.6, oy + 2.4 - up * 3.2, i % 2 ? SEA[18] : WH, i % 3 ? 2 : 3);
    }
    for (let x = -5; x < 6; x += 0.8) line(ox + x, oy + 3.4 + Math.sin(x + a * 4) * 0.5, ox + x, oy + 3.4 + Math.sin(x + a * 4) * 0.5, SEA[16], 2);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    render(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return tarai_bune_hi;
},
function(){
const cave_dwelling_rock_hi = (() => {
  // 奇岩の洞窟住居　12fps・48コマ
  const Z = 2.38;
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), tmp = new Uint32Array(S * S);
  const post = [];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const OX = 82 - 34 * Z, OY = 82 - 34 * Z;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // 色の並びを多段階の階調に展開する
  function R(list, steps) {
    const src = list.split(" ").map(h => hex("#" + h)), n = steps || src.length * 3 - 2, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.75);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 質感: 木目・石肌・金属の筋・織り目
  function wood(lx, ly) {
    const w = vn(lx * 0.16, ly * 0.45) * 5;
    return Math.sin(ly * 3.1 + w * 2.2) * 0.07 + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.16;
  }
  function stone(lx, ly) { const h = h2(lx * 2.4, ly * 2.4); return (fbm(lx * 0.45, ly * 0.45) - 0.5) * 0.28 + (h > 0.93 ? -0.1 : h < 0.05 ? 0.1 : 0); }
  function brush(lx, ly) { return (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.16; }
  function weave(x, y) { return ((x + y * 2) & 3) === 0 ? -0.08 : ((x * 2 + y) & 3) === 1 ? 0.05 : 0; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function mark(xa, ya, xb, yb) { if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb; }
  // 多角形（走査線塗り）。fn(lx,ly,x,y)
  function poly(p, fn) {
    const q = p.map(v => [v[0] * Z + OX, v[1] * Z + OY]);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); c = Math.min(c, v[0]); d = Math.max(d, v[0]); }
    const ya = Math.max(0, Math.floor(a)), yb = Math.min(S - 1, Math.ceil(b)), isC = typeof fn === "number";
    mark(Math.max(0, Math.floor(c)), ya, Math.min(S - 1, Math.ceil(d)), yb);
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] <= yc) !== (v[1] <= yc)) xs.push(u[0] + (v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 1, Math.ceil(xs[k + 1] - 0.5) - 1);
        for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= e; x++) {
          const col = isC ? fn : fn((x + 0.5 - OX) / Z, (yc - OY) / Z, x, y);
          if (col) tgt[y * S + x] = col;
        }
      }
    }
  }
  // 楕円。fn(nx,ny,nz,lx,ly,x,y)
  function ell(cx, cy, rx, ry, fn) {
    const px = cx * Z + OX, py = cy * Z + OY, ax = rx * Z, ay = ry * Z, isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(px - ax)), xb = Math.min(S - 1, Math.ceil(px + ax));
    const ya = Math.max(0, Math.floor(py - ay)), yb = Math.min(S - 1, Math.ceil(py + ay));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const col = isC ? fn : fn(nx, ny, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 太さが変わる棒。fn(nx,ny,nz,lx,ly,x,y,t,s)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const q0 = r0 * Z, q1 = r1 * Z, m = Math.max(q0, q1), isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(Math.min(ax, ax + dx) - m)), xb = Math.min(S - 1, Math.ceil(Math.max(ax, ax + dx) + m));
    const ya = Math.max(0, Math.floor(Math.min(ay, ay + dy) - m)), yb = Math.min(S - 1, Math.ceil(Math.max(ay, ay + dy) + m));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ex = x + 0.5 - ax, ey = y + 0.5 - ay;
        let t = (ex * dx + ey * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ex - t * dx, v = ey - t * dy, r = q0 + (q1 - q0) * t, d = (u * u + v * v) / (r * r);
        if (d > 1) continue;
        const col = isC ? fn : fn(u / r, v / r, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y, t, (ey * dx - ex * dy) / len / r);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 曲がった管。pts=[x,y,半径] の列。fn(nx,ny,nz,u,side,lx,ly,x,y)
  const near = new Float32Array(S * S), nearI = new Int16Array(S * S);
  function tube(pts, fn) {
    const q = pts.map(p => [p[0] * Z + OX, p[1] * Z + OY, p[2] * Z]);
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of q) {
      xa = Math.min(xa, Math.max(0, Math.floor(p[0] - p[2]))); xb = Math.max(xb, Math.min(S - 1, Math.ceil(p[0] + p[2])));
      ya = Math.min(ya, Math.max(0, Math.floor(p[1] - p[2]))); yb = Math.max(yb, Math.min(S - 1, Math.ceil(p[1] + p[2])));
    }
    for (let y = ya; y <= yb; y++) near.fill(2, y * S + xa, y * S + xb + 1);
    for (let k = 0; k < q.length; k++) {
      const p = q[k], r = p[2];
      for (let y = Math.max(0, Math.floor(p[1] - r)); y <= Math.min(S - 1, Math.ceil(p[1] + r)); y++)
        for (let x = Math.max(0, Math.floor(p[0] - r)); x <= Math.min(S - 1, Math.ceil(p[0] + r)); x++) {
          const u = x + 0.5 - p[0], v = y + 0.5 - p[1], d = (u * u + v * v) / (r * r), i = y * S + x;
          if (d <= 1 && d < near[i]) { near[i] = d; nearI[i] = k; }
        }
    }
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, d = near[i];
      if (d > 1) continue;
      const k = nearI[i], p = q[k], m = q[Math.max(0, k - 1)], n = q[Math.min(q.length - 1, k + 1)];
      const nx = (x + 0.5 - p[0]) / p[2], ny = (y + 0.5 - p[1]) / p[2], tx = n[0] - m[0], ty = n[1] - m[1];
      const col = typeof fn === "number" ? fn : fn(nx, ny, Math.sqrt(1 - d), k /(q.length - 1), (ny * tx - nx * ty) / (Math.hypot(tx, ty) || 1), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (col) tgt[i] = col;
    }
  }
  // 面取りした角丸の板
  function box(x0, y0, x1, y1, rad, rp, base, tex, bw) {
    const b = bw === undefined ? 1 : bw;
    const xa = Math.max(0, Math.round(x0 * Z + OX)), xb = Math.min(S - 1, Math.round(x1 * Z + OX) - 1);
    const ya = Math.max(0, Math.round(y0 * Z + OY)), yb = Math.min(S - 1, Math.round(y1 * Z + OY) - 1);
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z, qy = Math.max(y0 + rad - ly, ly - y1 + rad, 0);
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / Z, qx = Math.max(x0 + rad - lx, lx - x1 + rad, 0);
        if (qx * qx + qy * qy > rad * rad) continue;
        let v = base;
        if (ly < y0 + b) v += 0.24; else if (ly > y1 - b) v -= 0.25;
        if (lx < x0 + b) v += 0.15; else if (lx > x1 - b) v -= 0.2;
        v += 0.1 - 0.1 * ((lx - x0) / (x1 - x0) + (ly - y0) / (y1 - y0));
        if (tex) v += tex(lx, ly, x, y);
        tgt[y * S + x] = pick(rp, v, x, y);
      }
    }
  }
  // 縦向きの円柱
  function cyl(x0, y0, x1, y1, rp, bias, tex) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    box(x0, y0, x1, y1, 0, rp, 0, (lx, ly, x, y) => {
      const n = cl((lx - cx) / hw, -1, 1), s = Math.abs(n + 0.45) < 0.14 ? 0.2 : 0;
      return Math.sqrt(1 - n * n * 0.85) * 0.72 - n * 0.3 + 0.06 + s + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0) - 0.05;
    }, 0);
  }
  // よくある陰影
  function ball(rp, bias, tex) {
    return (nx, ny, nz, lx, ly, x, y) => pick(rp, lt(nx, ny, nz) + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function flat(rp, v, tex) { return (lx, ly, x, y) => pick(rp, v + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, bx = x1 * Z + OX, by = y1 * Z + OY, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - k / 2), y = Math.round(ay + (by - ay) * i / n - k / 2);
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
        const X = x + u, Y = y + v;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c;
      }
    }
    mark(Math.max(0, Math.floor(Math.min(ax, bx)) - k), Math.max(0, Math.floor(Math.min(ay, by)) - k), Math.min(S - 1, Math.ceil(Math.max(ax, bx)) + k), Math.min(S - 1, Math.ceil(Math.max(ay, by)) + k));
  }
  function ink(c) { return pack(20 + (c & 255) * 0.25, 10 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.24); }
  // 別バッファの絵を輪郭つきで重ねる
  function merge(src, dst, xa, ya, xb, yb, dx, dy, edge) {
    for (let y = Math.max(0, ya - 1); y <= Math.min(S - 1, yb + 1); y++) {
      const ty = y + dy;
      if (ty < 1 || ty >= S - 1) continue;
      for (let x = Math.max(0, xa - 1); x <= Math.min(S - 1, xb + 1); x++) {
        const tx = x + dx;
        if (tx < 1 || tx >= S - 1) continue;
        const i = y * S + x, j = ty * S + tx, c = src[i];
        if (c) dst[j] = c;
        else if (edge !== 0 && dst[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[j] = edge || ink(n);
        }
      }
    }
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, edge) {
    const base = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    tgt = base;
    if (bx1 < 0) return;
    const xa = bx0, ya = by0, xb = bx1, yb = by1;
    merge(tmp, base, xa, ya, xb, yb, 0, 0, edge);
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 動かない部分は最初に一度だけ描いておく
  function layer(fn) {
    const d = new Uint32Array(S * S), base = tgt;
    tgt = d; fn(); tgt = base;
    let xa = S, ya = S, xb = -1, yb = -1;
    for (let i = 0; i < S * S; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
    }
    return { d, xa, ya, xb, yb };
  }
  function blit(L, dx, dy, edge) { merge(L.d, tgt, L.xa, L.ya, L.xb, L.yb, dx || 0, dy || 0, edge); }
  // 輪郭の上に置く光や粒
  function dot(x, y, c, w, h) { post.push([Math.round(x * Z + OX), Math.round(y * Z + OY), w || 2, h || w || 2, c]); }
  function spark(x, y, r, c) {
    const px = Math.round(x * Z + OX), py = Math.round(y * Z + OY), k = Math.round(r * Z), w = hex("#ffffff");
    post.push([px - 1, py - 1, 3, 3, w]);
    for (let i = 2; i <= k; i++) {
      const col = i <= k / 2 ? w : c, t = i <= k / 2 ? 2 : 1;
      post.push([px - i, py, 1, t, col], [px + i, py, 1, t, col], [px, py - i, t, 1, col], [px, py + i, t, 1, col]);
    }
    post.push([px - 2, py - 2, 1, 1, c], [px + 2, py - 2, 1, 1, c], [px - 2, py + 2, 1, 1, c], [px + 2, py + 2, 1, 1, c]);
  }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i + S] || fb[i - 1] || fb[i + 1];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const p of post) {
      for (let v = 0; v < p[3]; v++) for (let u = 0; u < p[2]; u++) {
        const x = p[0] + u, y = p[1] + v;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = p[4];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const WH = hex("#ffffff"), INK = hex("#251728");

  const ROCK = R("5c4448 8c6c64 b89c8c dcc4a8 f2e2c4 fff6e0");
  const CAP = R("2e1c24 4a3034 6c4844 946858 b88c70 d4ac8c");
  const FRAME = R("3c2430 5a3840 7c5c54 a48878");
  const DOOR = R("34180e 4c2414 6a3420 9c5830 c07c48");
  const GRD = R("6c4c34 8c6c4c b89468 dcbc88 f0d8a8");
  const DOVE = R("5c6480 8c94b0 c4cce0 ffffff");
  const LIT = R("a84c10 e07a18 ff9c32 ffd04a ffe890 fffbe0");
  const tuff = (lx, ly) => stone(lx, ly) * 0.7 + (vn(lx * 1.6, ly * 0.14) - 0.5) * 0.14;
  const town = layer(() => {
    const cone = (cx, top, base, w, tw) => part(() => {
      const L = [], Rr = [];
      for (let y = top; y <= base; y += 1) {
        const t = (y - top) / (base - top), hw = tw + (w - tw) * Math.pow(t, 1.3) + 0.6 * Math.sin(y * 0.8);
        L.push([cx - hw, y]); Rr.push([cx + hw, y]);
      }
      poly(L.concat(Rr.reverse()), (lx, ly, x, y) => {
        const t = cl((ly - top) / (base - top), 0, 1), hw = tw + (w - tw) * Math.pow(t, 1.3) + 0.6 * Math.sin(ly * 0.8);
        const n = cl((lx - cx) / hw, -1, 1);
        let v = Math.sqrt(1 - n * n * 0.8) * 0.66 - n * 0.36 + 0.12 + tuff(lx, ly);
        const band = (ly + 2 * Math.sin(lx * 0.35) + vn(lx * 0.4, ly * 0.4) * 1.4 + 90) % 9;
        if (band < 0.8) v -= 0.2; else if (band < 1.5) v += 0.1;
        if (Math.sin(n * 9 + vn(ly * 0.2, cx) * 4) > 0.93) v -= 0.12;
        return pick(ROCK, v, x, y);
      });
    });
    const hat = (cx, y, rx, ry) => part(() => {
      poly([[cx - rx, y], [cx - rx * 0.62, y - ry * 0.55], [cx - rx * 0.3, y - ry], [cx + 1, y - ry - 1.2], [cx + rx * 0.55, y - ry * 0.6], [cx + rx, y - 1], [cx + rx - 1.6, y + 2], [cx + 1, y + 1.2], [cx - rx + 2, y + 2]], (lx, ly, x, py) => pick(CAP, 0.6 - (lx - cx) / rx * 0.34 - (ly - y + ry * 0.5) / ry * 0.18 + stone(lx, ly) * 0.9, x, py));
    });
    cone(50, 24, 58, 12, 3); hat(50, 24, 6, 7);
    cone(15, 34, 58, 10, 3); hat(15, 34, 6, 6);
    cone(31, 15, 59, 17, 5); hat(31, 16, 9, 9);
    for (const [x, y, r] of [[40, 30, 1], [20, 49, 0.8], [57, 45, 1.1], [44, 49, 0.7], [24, 29, 0.6]]) { ell(x, y, r, r * 1.2, ROCK[2]); ell(x, y + r, r, 0.4, ROCK[14]); }
  });
  const panes = [[28, 22, 7, 8, 0], [21, 34, 6, 7, 1], [36, 35, 6, 7, 2], [48, 34, 5, 6, 3], [13, 43, 5, 6, 4]];
  const front = layer(() => {
    part(() => {
      ell(32, 48.4, 5, 4.4, DOOR[6]);
      box(27, 48, 37, 59, 0, DOOR, 0.5, (lx, ly) => (vn(lx * 2, ly * 0.2) - 0.5) * 0.3, 0);
      for (const x of [29.4, 32, 34.6]) { line(x, 45.4, x, 58.6, DOOR[2], 1); line(x + 0.45, 45.8, x + 0.45, 58.6, DOOR[10], 1); }
      for (const y of [49, 55]) { line(27.4, y, 36.6, y, DOOR[1], 2); for (let x = 28.4; x < 37; x += 2.6) dot(x, y, hex("#c4a478"), 1, 1); }
      ell(35, 52.8, 1, 1, ball(R("8a5412 ffcb3d fff6b0"), 0.1));
    }, FRAME[4]);
    part(() => {
      ell(34, 58.4, 27.4, 3.5, (nx, ny, nz, lx, ly, x, y) => pick(GRD, 0.62 - ny * 0.3 - nx * 0.14 + stone(lx, ly), x, y));
      line(29, 58.6, 35, 58.2, GRD[10], 2);
    });
    for (const [x, y] of [[8, 57], [44, 58], [58, 57], [22, 59]]) {
      part(() => {
        for (const [u, v] of [[-1.8, -1.2], [-0.6, -2.8], [0.6, -1.8], [1.8, -2.2], [2.4, -0.6]]) cap(x, y + 0.4, x + u, y + v, 0.8, 0.35, ball(R("2c5c24 5c8c3c 8cb850 c0e070"), 0.1));
      });
    }
  });
  function arched(x, y, w, h, i, f) {
    const l = (f + i * 11) % 48, on = l < 30 ? 0.62 : l < 36 ? 0.36 : 0.82;
    const cx = x + w / 2, rx = w / 2;
    part(() => {
      ell(cx, y + rx, rx + 0.3, rx + 0.3, ball(FRAME, 0.1));
      box(x - 0.3, y + rx, x + w + 0.3, y + h, 0.3, FRAME, 0.5, null, 0.8);
      const glow = (lx, ly, px, py) => pick(LIT, on + 0.18 - Math.hypot(lx - cx, (ly - y - h * 0.62) * 0.8) / w * 0.6, px, py);
      ell(cx, y + rx, rx - 0.9, rx - 0.9, (nx, ny, nz, lx, ly, px, py) => glow(lx, ly, px, py));
      poly([[x + 0.9, y + rx], [x + w - 0.9, y + rx], [x + w - 0.9, y + h - 1], [x + 0.9, y + h - 1]], glow);
      line(cx, y + 1, cx, y + h - 1, FRAME[3], 1);
      line(x + 1, y + h * 0.55, x + w - 1, y + h * 0.55, FRAME[3], 1);
      box(x - 0.8, y + h - 0.8, x + w + 0.8, y + h + 0.7, 0.3, ROCK, 0.62, null, 0.5);
    }, FRAME[5]);
  }
  function dove(x, y, up) {
    part(() => {
      poly([[x - 2, y], [x - 6, y - 1], [x - 5.6, y + 1.4], [x - 2, y + 1.4]], DOVE[3]);
      ell(x, y, 3.3, 2.2, ball(DOVE, 0.16));
      ell(x + 3, y - 1.5, 1.7, 1.7, ball(DOVE, 0.24));
    });
    part(() => {
      const d = up ? -1 : 1;
      poly([[x - 2.2, y - 0.2], [x - 3.4, y + d * 4], [x - 1.8, y + d * 6.2], [x - 0.6, y + d * 4.6], [x + 0.6, y + d * 4.4], [x + 2, y - 0.2]], (lx, ly, px, py) => pick(DOVE, 0.86 - Math.abs(ly - y) * 0.07 - (lx - x) * 0.03, px, py));
      line(x - 1.6, y + d * 1.2, x - 2.2, y + d * 4.4, DOVE[3], 1);
    });
    dot(x + 3, y - 2.2, INK, 2);
    dot(x + 4.6, y - 1.4, hex("#ff9c32"), 3, 2);
  }
  function render(f, a) {
    blit(town);
    for (const [x, y, w, h, i] of panes) arched(x, y, w, h, i, f);
    blit(front, 0, 0);
    dove(14 + 3 * Math.sin(a), 14 + 3 * Math.cos(a), f % 12 < 6);
    dove(52 - 3 * Math.sin(a), 12 + 2 * Math.sin(a * 2), (f + 6) % 12 < 6);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    render(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return cave_dwelling_rock_hi;
},
function(){
const dragon_blood_tree_hi = (() => {
  // 竜血樹　12fps・48コマ
  const Z = 2.38;
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), tmp = new Uint32Array(S * S);
  const post = [];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const OX = 82 - 34 * Z, OY = 82 - 34 * Z;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // 色の並びを多段階の階調に展開する
  function R(list, steps) {
    const src = list.split(" ").map(h => hex("#" + h)), n = steps || src.length * 3 - 2, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.75);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 質感: 木目・石肌・金属の筋・織り目
  function wood(lx, ly) {
    const w = vn(lx * 0.16, ly * 0.45) * 5;
    return Math.sin(ly * 3.1 + w * 2.2) * 0.07 + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.16;
  }
  function stone(lx, ly) { const h = h2(lx * 2.4, ly * 2.4); return (fbm(lx * 0.45, ly * 0.45) - 0.5) * 0.28 + (h > 0.93 ? -0.1 : h < 0.05 ? 0.1 : 0); }
  function brush(lx, ly) { return (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.16; }
  function weave(x, y) { return ((x + y * 2) & 3) === 0 ? -0.08 : ((x * 2 + y) & 3) === 1 ? 0.05 : 0; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function mark(xa, ya, xb, yb) { if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb; }
  // 多角形（走査線塗り）。fn(lx,ly,x,y)
  function poly(p, fn) {
    const q = p.map(v => [v[0] * Z + OX, v[1] * Z + OY]);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); c = Math.min(c, v[0]); d = Math.max(d, v[0]); }
    const ya = Math.max(0, Math.floor(a)), yb = Math.min(S - 1, Math.ceil(b)), isC = typeof fn === "number";
    mark(Math.max(0, Math.floor(c)), ya, Math.min(S - 1, Math.ceil(d)), yb);
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] <= yc) !== (v[1] <= yc)) xs.push(u[0] + (v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 1, Math.ceil(xs[k + 1] - 0.5) - 1);
        for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= e; x++) {
          const col = isC ? fn : fn((x + 0.5 - OX) / Z, (yc - OY) / Z, x, y);
          if (col) tgt[y * S + x] = col;
        }
      }
    }
  }
  // 楕円。fn(nx,ny,nz,lx,ly,x,y)
  function ell(cx, cy, rx, ry, fn) {
    const px = cx * Z + OX, py = cy * Z + OY, ax = rx * Z, ay = ry * Z, isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(px - ax)), xb = Math.min(S - 1, Math.ceil(px + ax));
    const ya = Math.max(0, Math.floor(py - ay)), yb = Math.min(S - 1, Math.ceil(py + ay));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const col = isC ? fn : fn(nx, ny, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 太さが変わる棒。fn(nx,ny,nz,lx,ly,x,y,t,s)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const q0 = r0 * Z, q1 = r1 * Z, m = Math.max(q0, q1), isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(Math.min(ax, ax + dx) - m)), xb = Math.min(S - 1, Math.ceil(Math.max(ax, ax + dx) + m));
    const ya = Math.max(0, Math.floor(Math.min(ay, ay + dy) - m)), yb = Math.min(S - 1, Math.ceil(Math.max(ay, ay + dy) + m));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ex = x + 0.5 - ax, ey = y + 0.5 - ay;
        let t = (ex * dx + ey * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ex - t * dx, v = ey - t * dy, r = q0 + (q1 - q0) * t, d = (u * u + v * v) / (r * r);
        if (d > 1) continue;
        const col = isC ? fn : fn(u / r, v / r, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y, t, (ey * dx - ex * dy) / len / r);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 曲がった管。pts=[x,y,半径] の列。fn(nx,ny,nz,u,side,lx,ly,x,y)
  const near = new Float32Array(S * S), nearI = new Int16Array(S * S);
  function tube(pts, fn) {
    const q = pts.map(p => [p[0] * Z + OX, p[1] * Z + OY, p[2] * Z]);
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of q) {
      xa = Math.min(xa, Math.max(0, Math.floor(p[0] - p[2]))); xb = Math.max(xb, Math.min(S - 1, Math.ceil(p[0] + p[2])));
      ya = Math.min(ya, Math.max(0, Math.floor(p[1] - p[2]))); yb = Math.max(yb, Math.min(S - 1, Math.ceil(p[1] + p[2])));
    }
    for (let y = ya; y <= yb; y++) near.fill(2, y * S + xa, y * S + xb + 1);
    for (let k = 0; k < q.length; k++) {
      const p = q[k], r = p[2];
      for (let y = Math.max(0, Math.floor(p[1] - r)); y <= Math.min(S - 1, Math.ceil(p[1] + r)); y++)
        for (let x = Math.max(0, Math.floor(p[0] - r)); x <= Math.min(S - 1, Math.ceil(p[0] + r)); x++) {
          const u = x + 0.5 - p[0], v = y + 0.5 - p[1], d = (u * u + v * v) / (r * r), i = y * S + x;
          if (d <= 1 && d < near[i]) { near[i] = d; nearI[i] = k; }
        }
    }
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, d = near[i];
      if (d > 1) continue;
      const k = nearI[i], p = q[k], m = q[Math.max(0, k - 1)], n = q[Math.min(q.length - 1, k + 1)];
      const nx = (x + 0.5 - p[0]) / p[2], ny = (y + 0.5 - p[1]) / p[2], tx = n[0] - m[0], ty = n[1] - m[1];
      const col = typeof fn === "number" ? fn : fn(nx, ny, Math.sqrt(1 - d), k /(q.length - 1), (ny * tx - nx * ty) / (Math.hypot(tx, ty) || 1), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (col) tgt[i] = col;
    }
  }
  // 面取りした角丸の板
  function box(x0, y0, x1, y1, rad, rp, base, tex, bw) {
    const b = bw === undefined ? 1 : bw;
    const xa = Math.max(0, Math.round(x0 * Z + OX)), xb = Math.min(S - 1, Math.round(x1 * Z + OX) - 1);
    const ya = Math.max(0, Math.round(y0 * Z + OY)), yb = Math.min(S - 1, Math.round(y1 * Z + OY) - 1);
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z, qy = Math.max(y0 + rad - ly, ly - y1 + rad, 0);
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / Z, qx = Math.max(x0 + rad - lx, lx - x1 + rad, 0);
        if (qx * qx + qy * qy > rad * rad) continue;
        let v = base;
        if (ly < y0 + b) v += 0.24; else if (ly > y1 - b) v -= 0.25;
        if (lx < x0 + b) v += 0.15; else if (lx > x1 - b) v -= 0.2;
        v += 0.1 - 0.1 * ((lx - x0) / (x1 - x0) + (ly - y0) / (y1 - y0));
        if (tex) v += tex(lx, ly, x, y);
        tgt[y * S + x] = pick(rp, v, x, y);
      }
    }
  }
  // 縦向きの円柱
  function cyl(x0, y0, x1, y1, rp, bias, tex) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    box(x0, y0, x1, y1, 0, rp, 0, (lx, ly, x, y) => {
      const n = cl((lx - cx) / hw, -1, 1), s = Math.abs(n + 0.45) < 0.14 ? 0.2 : 0;
      return Math.sqrt(1 - n * n * 0.85) * 0.72 - n * 0.3 + 0.06 + s + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0) - 0.05;
    }, 0);
  }
  // よくある陰影
  function ball(rp, bias, tex) {
    return (nx, ny, nz, lx, ly, x, y) => pick(rp, lt(nx, ny, nz) + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function flat(rp, v, tex) { return (lx, ly, x, y) => pick(rp, v + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, bx = x1 * Z + OX, by = y1 * Z + OY, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - k / 2), y = Math.round(ay + (by - ay) * i / n - k / 2);
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
        const X = x + u, Y = y + v;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c;
      }
    }
    mark(Math.max(0, Math.floor(Math.min(ax, bx)) - k), Math.max(0, Math.floor(Math.min(ay, by)) - k), Math.min(S - 1, Math.ceil(Math.max(ax, bx)) + k), Math.min(S - 1, Math.ceil(Math.max(ay, by)) + k));
  }
  function ink(c) { return pack(20 + (c & 255) * 0.25, 10 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.24); }
  // 別バッファの絵を輪郭つきで重ねる
  function merge(src, dst, xa, ya, xb, yb, dx, dy, edge) {
    for (let y = Math.max(0, ya - 1); y <= Math.min(S - 1, yb + 1); y++) {
      const ty = y + dy;
      if (ty < 1 || ty >= S - 1) continue;
      for (let x = Math.max(0, xa - 1); x <= Math.min(S - 1, xb + 1); x++) {
        const tx = x + dx;
        if (tx < 1 || tx >= S - 1) continue;
        const i = y * S + x, j = ty * S + tx, c = src[i];
        if (c) dst[j] = c;
        else if (edge !== 0 && dst[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[j] = edge || ink(n);
        }
      }
    }
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, edge) {
    const base = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    tgt = base;
    if (bx1 < 0) return;
    const xa = bx0, ya = by0, xb = bx1, yb = by1;
    merge(tmp, base, xa, ya, xb, yb, 0, 0, edge);
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 動かない部分は最初に一度だけ描いておく
  function layer(fn) {
    const d = new Uint32Array(S * S), base = tgt;
    tgt = d; fn(); tgt = base;
    let xa = S, ya = S, xb = -1, yb = -1;
    for (let i = 0; i < S * S; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
    }
    return { d, xa, ya, xb, yb };
  }
  function blit(L, dx, dy, edge) { merge(L.d, tgt, L.xa, L.ya, L.xb, L.yb, dx || 0, dy || 0, edge); }
  // 輪郭の上に置く光や粒
  function dot(x, y, c, w, h) { post.push([Math.round(x * Z + OX), Math.round(y * Z + OY), w || 2, h || w || 2, c]); }
  function spark(x, y, r, c) {
    const px = Math.round(x * Z + OX), py = Math.round(y * Z + OY), k = Math.round(r * Z), w = hex("#ffffff");
    post.push([px - 1, py - 1, 3, 3, w]);
    for (let i = 2; i <= k; i++) {
      const col = i <= k / 2 ? w : c, t = i <= k / 2 ? 2 : 1;
      post.push([px - i, py, 1, t, col], [px + i, py, 1, t, col], [px, py - i, t, 1, col], [px, py + i, t, 1, col]);
    }
    post.push([px - 2, py - 2, 1, 1, c], [px + 2, py - 2, 1, 1, c], [px - 2, py + 2, 1, 1, c], [px + 2, py + 2, 1, 1, c]);
  }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i + S] || fb[i - 1] || fb[i + 1];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const p of post) {
      for (let v = 0; v < p[3]; v++) for (let u = 0; u < p[2]; u++) {
        const x = p[0] + u, y = p[1] + v;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = p[4];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const WH = hex("#ffffff"), INK = hex("#251728");

  const BARK = R("2c1c22 4c3434 745850 9c8070 c0a890 e0ccb0 f4e8d0");
  const LEAF = R("07221c 0f3a2c 1a5838 2c7c40 4ca448 84cc58 c4ee80");
  const GRD = R("5c3c20 8c6434 b4884c d8ac68 f0d090");
  const SAP = R("4c0410 8c0c20 c81c30 f04040 ff9a8a");
  const bk = (lx, ly) => (vn(lx * 2.2, ly * 0.5) - 0.5) * 0.34 + (h2(lx * 2.4, ly * 2.4) > 0.9 ? -0.14 : 0);
  const trunk = layer(() => {
    part(() => {
      ell(34, 59.4, 20.4, 3.6, (nx, ny, nz, lx, ly, x, y) => pick(GRD, 0.6 - ny * 0.3 - nx * 0.18 + stone(lx, ly), x, y));
    });
    for (const [x, y, r] of [[18, 59.6, 1.6], [50, 60.4, 1.3], [46, 58, 0.9], [22, 61, 0.9]]) part(() => ell(x, y, r, r * 0.75, ball(R("6c5c54 9c8c7c c8b8a0 ece0c8"), 0.05)));
    part(() => {
      poly([[24.4, 60.4], [27.4, 58], [29, 52], [28.4, 45], [28, 40], [40, 40], [39.6, 46], [39, 52], [41, 58], [44.6, 60.4], [40, 59.6], [37, 61], [34, 59.4], [30, 60.8]], (lx, ly, x, y) => {
        const hw = 5.6 + Math.max(0, ly - 50) * 0.4, n = cl((lx - 34) / hw, -1, 1);
        return pick(BARK, Math.sqrt(1 - n * n * 0.8) * 0.62 - n * 0.3 + 0.14 + bk(lx, ly), x, y);
      });
      for (const [x, y0, y1] of [[30.6, 43, 54], [37.4, 46, 57], [34, 52, 58]]) line(x, y0, x - 0.6, y1, BARK[3], 1);
    });
  });
  function render(f, a) {
    blit(trunk);
    const sw = Math.round(Math.sin(a) * 2.38) / 2.38;
    const branch = (x0, y0, x1, y1, r) => part(() => cap(x0, y0, x1, y1, r, r * 0.65, ball(BARK, 0, bk)));
    for (const [mx, my, ex] of [[24, 34, 14], [30, 32, 26], [38, 32, 42], [44, 34, 54]]) {
      branch(34 + (mx - 34) * 0.3, 43, mx, my, 3.6);
      branch(mx, my, ex - 5 + sw, 24, 2.4);
      branch(mx, my, ex + 4 + sw, 23, 2.4);
      branch(mx, my, ex + sw, 22, 2);
    }
    part(() => {
      const top = x => 24 - 17 * Math.pow(Math.max(0, 1 - x * x), 0.55);
      const p = [];
      for (let i = 0; i <= 48; i++) { const nx = -1 + i / 24; p.push([33.5 + sw + nx * 28.4, top(nx) + (i % 2 ? 1.1 : -0.2)]); }
      for (let i = 48; i >= 0; i--) { const nx = -1 + i / 24; p.push([33.5 + sw + nx * 28.4, 25 - 3 * (1 - nx * nx) + (i % 4 === 2 ? 3.2 : i % 2 ? 1.2 : 0)]); }
      poly(p, (lx, ly, x, y) => {
        const u = lx - sw, nx = (u - 33.5) / 28.4, t = top(nx), d = cl((ly - t) / (26 - 3 * (1 - nx * nx) - t + 1), 0, 1);
        const s = Math.sin(u * 2.6 + Math.sin(ly * 1.3) * 1.6) * Math.sin(ly * 2.2 + u * 0.7);
        return pick(LEAF, 0.78 - d * 0.68 - nx * 0.18 + s * 0.13 + (vn(u * 0.4, ly * 0.55) - 0.5) * 0.24, x, y);
      });
      for (let row = 0; row < 5; row++)
        for (let i = 0; i < 16; i++) {
          const x = 9 + i * 3.4 + (row % 2) * 1.7, y = 10.4 + row * 3 + h2(i, row) * 0.8;
          const nx = (x - 33.5) / 28;
          if (Math.abs(nx) > 0.95 || y < top(nx) + 1.4 || y > 22.6) continue;
          const hi = row < 2 ? LEAF[17] : row < 4 ? LEAF[13] : LEAF[9];
          line(x + sw - 1.2, y - 0.4, x + sw, y + 0.8, hi, 1);
          line(x + sw, y - 1, x + sw, y + 0.8, hi, 1);
          line(x + sw + 1.2, y - 0.4, x + sw, y + 0.8, hi, 1);
          line(x + sw - 1, y + 1.6, x + sw + 1.2, y + 1.6, LEAF[2], 1);
        }
    });
    part(() => {
      poly([[32, 45], [33.6, 44.4], [35.2, 44], [35.6, 46.4], [36.2, 49], [34.6, 49.6], [33, 50], [32.6, 47.6]], (lx, ly, x, y) => pick(SAP, 0.62 - (lx - 34) * 0.14 - (ly - 47) * 0.04, x, y));
    }, SAP[1]);
    dot(33, 45.6, SAP[12], 2, 3);
    const p = f % 24;
    if (p < 8) cap(34.6, 49, 34.6, 50.4 + p / 3, 0.8, 0.9 + p * 0.06, ball(SAP, 0.1));
    else if (p < 20) {
      const y = 51 + (p - 8) * (p - 8) / 18;
      part(() => {
        poly([[34.6, y - 2], [33.6, y + 0.4], [35.6, y + 0.4]], SAP[8]);
        ell(34.6, y + 0.6, 1.2, 1.3, ball(SAP, 0.16));
      }, SAP[2]);
      dot(34, y + 0.2, SAP[12], 1, 1);
    }
    const big = p >= 18 || p < 4;
    ell(big ? 34.6 : 34, 59.8, big ? 5.2 : 3.6, 1, (nx, ny, nz, lx, ly, x, y) => pick(SAP, 0.5 - ny * 0.3 - nx * 0.15, x, y));
    line(32.6, 59.4, 34, 59.4, SAP[11], 1);
    if (p >= 19 && p < 23) {
      const k = p - 19;
      dot(29 - k * 0.5, 57.6 - (k < 2 ? k : 3 - k), SAP[9], 2); dot(40.6 + k * 0.5, 57.4 - (k < 2 ? k : 3 - k), SAP[9], 2);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    render(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return dragon_blood_tree_hi;
},
function(){
const electric_eel_hi = (() => {
  // デンキウナギ　12fps・48コマ
  const Z = 2.34;
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), tmp = new Uint32Array(S * S);
  const post = [];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const OX = 82 - 34 * Z, OY = 82 - 34 * Z;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // 色の並びを多段階の階調に展開する
  function R(list, steps) {
    const src = list.split(" ").map(h => hex("#" + h)), n = steps || src.length * 3 - 2, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.75);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 質感: 木目・石肌・金属の筋・織り目
  function wood(lx, ly) {
    const w = vn(lx * 0.16, ly * 0.45) * 5;
    return Math.sin(ly * 3.1 + w * 2.2) * 0.07 + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.16;
  }
  function stone(lx, ly) { const h = h2(lx * 2.4, ly * 2.4); return (fbm(lx * 0.45, ly * 0.45) - 0.5) * 0.28 + (h > 0.93 ? -0.1 : h < 0.05 ? 0.1 : 0); }
  function brush(lx, ly) { return (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.16; }
  function weave(x, y) { return ((x + y * 2) & 3) === 0 ? -0.08 : ((x * 2 + y) & 3) === 1 ? 0.05 : 0; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function mark(xa, ya, xb, yb) { if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb; }
  // 多角形（走査線塗り）。fn(lx,ly,x,y)
  function poly(p, fn) {
    const q = p.map(v => [v[0] * Z + OX, v[1] * Z + OY]);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); c = Math.min(c, v[0]); d = Math.max(d, v[0]); }
    const ya = Math.max(0, Math.floor(a)), yb = Math.min(S - 1, Math.ceil(b)), isC = typeof fn === "number";
    mark(Math.max(0, Math.floor(c)), ya, Math.min(S - 1, Math.ceil(d)), yb);
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] <= yc) !== (v[1] <= yc)) xs.push(u[0] + (v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 1, Math.ceil(xs[k + 1] - 0.5) - 1);
        for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= e; x++) {
          const col = isC ? fn : fn((x + 0.5 - OX) / Z, (yc - OY) / Z, x, y);
          if (col) tgt[y * S + x] = col;
        }
      }
    }
  }
  // 楕円。fn(nx,ny,nz,lx,ly,x,y)
  function ell(cx, cy, rx, ry, fn) {
    const px = cx * Z + OX, py = cy * Z + OY, ax = rx * Z, ay = ry * Z, isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(px - ax)), xb = Math.min(S - 1, Math.ceil(px + ax));
    const ya = Math.max(0, Math.floor(py - ay)), yb = Math.min(S - 1, Math.ceil(py + ay));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const col = isC ? fn : fn(nx, ny, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 太さが変わる棒。fn(nx,ny,nz,lx,ly,x,y,t,s)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const q0 = r0 * Z, q1 = r1 * Z, m = Math.max(q0, q1), isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(Math.min(ax, ax + dx) - m)), xb = Math.min(S - 1, Math.ceil(Math.max(ax, ax + dx) + m));
    const ya = Math.max(0, Math.floor(Math.min(ay, ay + dy) - m)), yb = Math.min(S - 1, Math.ceil(Math.max(ay, ay + dy) + m));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ex = x + 0.5 - ax, ey = y + 0.5 - ay;
        let t = (ex * dx + ey * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ex - t * dx, v = ey - t * dy, r = q0 + (q1 - q0) * t, d = (u * u + v * v) / (r * r);
        if (d > 1) continue;
        const col = isC ? fn : fn(u / r, v / r, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y, t, (ey * dx - ex * dy) / len / r);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 曲がった管。pts=[x,y,半径] の列。fn(nx,ny,nz,u,side,lx,ly,x,y)
  const near = new Float32Array(S * S), nearI = new Int16Array(S * S);
  function tube(pts, fn) {
    const q = pts.map(p => [p[0] * Z + OX, p[1] * Z + OY, p[2] * Z]);
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of q) {
      xa = Math.min(xa, Math.max(0, Math.floor(p[0] - p[2]))); xb = Math.max(xb, Math.min(S - 1, Math.ceil(p[0] + p[2])));
      ya = Math.min(ya, Math.max(0, Math.floor(p[1] - p[2]))); yb = Math.max(yb, Math.min(S - 1, Math.ceil(p[1] + p[2])));
    }
    for (let y = ya; y <= yb; y++) near.fill(2, y * S + xa, y * S + xb + 1);
    for (let k = 0; k < q.length; k++) {
      const p = q[k], r = p[2];
      for (let y = Math.max(0, Math.floor(p[1] - r)); y <= Math.min(S - 1, Math.ceil(p[1] + r)); y++)
        for (let x = Math.max(0, Math.floor(p[0] - r)); x <= Math.min(S - 1, Math.ceil(p[0] + r)); x++) {
          const u = x + 0.5 - p[0], v = y + 0.5 - p[1], d = (u * u + v * v) / (r * r), i = y * S + x;
          if (d <= 1 && d < near[i]) { near[i] = d; nearI[i] = k; }
        }
    }
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, d = near[i];
      if (d > 1) continue;
      const k = nearI[i], p = q[k], m = q[Math.max(0, k - 1)], n = q[Math.min(q.length - 1, k + 1)];
      const nx = (x + 0.5 - p[0]) / p[2], ny = (y + 0.5 - p[1]) / p[2], tx = n[0] - m[0], ty = n[1] - m[1];
      const col = typeof fn === "number" ? fn : fn(nx, ny, Math.sqrt(1 - d), k /(q.length - 1), (ny * tx - nx * ty) / (Math.hypot(tx, ty) || 1), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (col) tgt[i] = col;
    }
  }
  // 面取りした角丸の板
  function box(x0, y0, x1, y1, rad, rp, base, tex, bw) {
    const b = bw === undefined ? 1 : bw;
    const xa = Math.max(0, Math.round(x0 * Z + OX)), xb = Math.min(S - 1, Math.round(x1 * Z + OX) - 1);
    const ya = Math.max(0, Math.round(y0 * Z + OY)), yb = Math.min(S - 1, Math.round(y1 * Z + OY) - 1);
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z, qy = Math.max(y0 + rad - ly, ly - y1 + rad, 0);
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / Z, qx = Math.max(x0 + rad - lx, lx - x1 + rad, 0);
        if (qx * qx + qy * qy > rad * rad) continue;
        let v = base;
        if (ly < y0 + b) v += 0.24; else if (ly > y1 - b) v -= 0.25;
        if (lx < x0 + b) v += 0.15; else if (lx > x1 - b) v -= 0.2;
        v += 0.1 - 0.1 * ((lx - x0) / (x1 - x0) + (ly - y0) / (y1 - y0));
        if (tex) v += tex(lx, ly, x, y);
        tgt[y * S + x] = pick(rp, v, x, y);
      }
    }
  }
  // 縦向きの円柱
  function cyl(x0, y0, x1, y1, rp, bias, tex) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    box(x0, y0, x1, y1, 0, rp, 0, (lx, ly, x, y) => {
      const n = cl((lx - cx) / hw, -1, 1), s = Math.abs(n + 0.45) < 0.14 ? 0.2 : 0;
      return Math.sqrt(1 - n * n * 0.85) * 0.72 - n * 0.3 + 0.06 + s + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0) - 0.05;
    }, 0);
  }
  // よくある陰影
  function ball(rp, bias, tex) {
    return (nx, ny, nz, lx, ly, x, y) => pick(rp, lt(nx, ny, nz) + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function flat(rp, v, tex) { return (lx, ly, x, y) => pick(rp, v + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, bx = x1 * Z + OX, by = y1 * Z + OY, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - k / 2), y = Math.round(ay + (by - ay) * i / n - k / 2);
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
        const X = x + u, Y = y + v;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c;
      }
    }
    mark(Math.max(0, Math.floor(Math.min(ax, bx)) - k), Math.max(0, Math.floor(Math.min(ay, by)) - k), Math.min(S - 1, Math.ceil(Math.max(ax, bx)) + k), Math.min(S - 1, Math.ceil(Math.max(ay, by)) + k));
  }
  function ink(c) { return pack(20 + (c & 255) * 0.25, 10 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.24); }
  // 別バッファの絵を輪郭つきで重ねる
  function merge(src, dst, xa, ya, xb, yb, dx, dy, edge) {
    for (let y = Math.max(0, ya - 1); y <= Math.min(S - 1, yb + 1); y++) {
      const ty = y + dy;
      if (ty < 1 || ty >= S - 1) continue;
      for (let x = Math.max(0, xa - 1); x <= Math.min(S - 1, xb + 1); x++) {
        const tx = x + dx;
        if (tx < 1 || tx >= S - 1) continue;
        const i = y * S + x, j = ty * S + tx, c = src[i];
        if (c) dst[j] = c;
        else if (edge !== 0 && dst[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[j] = edge || ink(n);
        }
      }
    }
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, edge) {
    const base = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    tgt = base;
    if (bx1 < 0) return;
    const xa = bx0, ya = by0, xb = bx1, yb = by1;
    merge(tmp, base, xa, ya, xb, yb, 0, 0, edge);
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 動かない部分は最初に一度だけ描いておく
  function layer(fn) {
    const d = new Uint32Array(S * S), base = tgt;
    tgt = d; fn(); tgt = base;
    let xa = S, ya = S, xb = -1, yb = -1;
    for (let i = 0; i < S * S; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
    }
    return { d, xa, ya, xb, yb };
  }
  function blit(L, dx, dy, edge) { merge(L.d, tgt, L.xa, L.ya, L.xb, L.yb, dx || 0, dy || 0, edge); }
  // 輪郭の上に置く光や粒
  function dot(x, y, c, w, h) { post.push([Math.round(x * Z + OX), Math.round(y * Z + OY), w || 2, h || w || 2, c]); }
  function spark(x, y, r, c) {
    const px = Math.round(x * Z + OX), py = Math.round(y * Z + OY), k = Math.round(r * Z), w = hex("#ffffff");
    post.push([px - 1, py - 1, 3, 3, w]);
    for (let i = 2; i <= k; i++) {
      const col = i <= k / 2 ? w : c, t = i <= k / 2 ? 2 : 1;
      post.push([px - i, py, 1, t, col], [px + i, py, 1, t, col], [px, py - i, t, 1, col], [px, py + i, t, 1, col]);
    }
    post.push([px - 2, py - 2, 1, 1, c], [px + 2, py - 2, 1, 1, c], [px - 2, py + 2, 1, 1, c], [px + 2, py + 2, 1, 1, c]);
  }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i + S] || fb[i - 1] || fb[i + 1];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const p of post) {
      for (let v = 0; v < p[3]; v++) for (let u = 0; u < p[2]; u++) {
        const x = p[0] + u, y = p[1] + v;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = p[4];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const WH = hex("#ffffff"), INK = hex("#251728");

  const BODY = R("10201e 1c2c28 2e443a 466050 66846a 94ac88 c4d4ac");
  const OR = R("70300a a04810 d8701c ff9c32 ffcc70 ffe8b0");
  const FIN = R("152830 24383c 3c5c5c 5c8480 8cb0a4");
  const EYE = R("8c98bc e4ecf8 ffffff");
  const at = (u, a) => [13 + 45 * u, 30 + (5 + 11 * u) * Math.sin(u * TAU * 1.15 - a + 0.5)];
  const rad = u => u < 0.55 ? 7.6 - u * 2 : Math.max(1.4, 6.5 - (u - 0.55) * 12);
  function render(f, a) {
    const body = [], fin = [];
    for (let i = 0; i <= 90; i++) {
      const u = i / 90, p = at(u, a), r = rad(u);
      body.push([p[0], p[1], r]);
      if (u >= 0.13) fin.push([p[0], p[1] + r * 0.75, r * 0.55 + 1 + Math.sin(u * 40 - a * 3) * 0.6]);
    }
    part(() => tube(fin, (nx, ny, nz, u, side, lx, ly, x, y) => pick(FIN, 0.34 + (Math.sin(u * 150 - a * 3) > 0.3 ? 0.24 : 0) + ny * 0.3, x, y)));
    part(() => tube(body, (nx, ny, nz, u, side, lx, ly, x, y) => {
      const s = side, len = u * 52;
      if (s > 0.34 + vn(len * 0.9, 3) * 0.16 && u < 0.3) return pick(OR, 0.72 - (s - 0.4) * 0.6 - u * 0.9 - nx * 0.1, x, y);
      let v = lt(nx, ny, nz) * 0.9 + 0.04 + (h2(len * 2.6, s * 6 + 9) - 0.5) * 0.14 + (vn(len * 0.55, s * 3) - 0.5) * 0.2;
      if (Math.abs(s + 0.05) < 0.07 && u > 0.12 && u < 0.85 && (len % 1.8) < 0.9) v += 0.26;
      if (s < -0.5 && s > -0.72 && u < 0.8) v += 0.1;
      return pick(BODY, v, x, y);
    }));
    const h = at(0, a);
    part(() => {
      ell(h[0], h[1], 8.5, 7, (nx, ny, nz, lx, ly, x, y) => {
        if (ny > 0.3 + nx * nx * 0.2 - (vn(lx - h[0], ly - h[1]) - 0.5) * 0.2) return pick(OR, 0.76 - (ny - 0.4) * 0.7 - nx * 0.15, x, y);
        return pick(BODY, lt(nx, ny, nz) * 0.9 + 0.04 + (h2((lx - h[0]) * 2.6, (ly - h[1]) * 2.6) - 0.5) * 0.12, x, y);
      });
    });
    part(() => ell(h[0] + 6.4, h[1] + 4.6, 3.2, 1.7, ball(FIN, 0.1, (lx, ly) => (Math.sin((lx - h[0]) * 4) > 0.4 ? 0.14 : 0))));
    const ex = h[0] - 1.6, ey = h[1] - 2;
    part(() => ell(ex, ey, 2.4, 2.4, ball(EYE, 0.3)), BODY[2]);
    ell(ex - 0.5, ey + 0.2, 1.5, 1.6, INK);
    dot(ex - 1.5, ey - 1, WH, 2);
    line(h[0] - 7.8, h[1] + 1.4, h[0] - 4, h[1] + 2.4, INK, 2);
    line(h[0] - 4, h[1] + 2.4, h[0] - 1.6, h[1] + 1.8, INK, 2);
    for (let k = 0; k < 3; k++) dot(h[0] - 6 + k * 2.2, h[1] - 3.6 + k * 0.2 - (k === 2 ? 1 : 0), BODY[2], 2);
    dot(h[0] - 1, h[1] + 1, hex("#ff8d69"), 4, 2);
    const step = Math.floor(f / 3), Y1 = hex("#ffe440"), Y2 = hex("#ffb020"), flick = f % 3;
    for (let k = 0; k < 5; k++) {
      const u = ((k * 0.21 + step * 0.13) % 1) * 0.9 + 0.08, p = at(u, a);
      const s = (k + step) % 2 ? -1 : 1;
      const x = p[0], y = p[1] + s * (rad(u) + 2);
      const pts = [[x, y], [x + 2.8, y + s * 2], [x + 0.2 + flick * 0.3, y + s * 4], [x + 3.2, y + s * 7]];
      for (let i = 1; i < 4; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        for (let j = 0; j <= 7; j++) {
          const px = x0 + (x1 - x0) * j / 7, py = y0 + (y1 - y0) * j / 7;
          if (px > 4 && px < 63 && py > 5 && py < 62) {
            dot(px, py, i === 1 ? WH : Y1, i === 3 ? 2 : 3);
            dot(px + 1, py, Y2, i === 3 ? 1 : 2);
          }
        }
      }
      if (k % 2 === 0 && x > 8 && x < 57 && y > 8 && y < 58) spark(x + 3.6, y + s * 1, 1.2, Y1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    render(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return electric_eel_hi;
},
function(){
const wiener_schnitzel_hi = (() => {
  // ウィーン風カツレツ　12fps・48コマ
  const Z = 2.34;
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), tmp = new Uint32Array(S * S);
  const post = [];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const OX = 82 - 34 * Z, OY = 82 - 34 * Z;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // 色の並びを多段階の階調に展開する
  function R(list, steps) {
    const src = list.split(" ").map(h => hex("#" + h)), n = steps || src.length * 3 - 2, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.75);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 質感: 木目・石肌・金属の筋・織り目
  function wood(lx, ly) {
    const w = vn(lx * 0.16, ly * 0.45) * 5;
    return Math.sin(ly * 3.1 + w * 2.2) * 0.07 + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.16;
  }
  function stone(lx, ly) { const h = h2(lx * 2.4, ly * 2.4); return (fbm(lx * 0.45, ly * 0.45) - 0.5) * 0.28 + (h > 0.93 ? -0.1 : h < 0.05 ? 0.1 : 0); }
  function brush(lx, ly) { return (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.16; }
  function weave(x, y) { return ((x + y * 2) & 3) === 0 ? -0.08 : ((x * 2 + y) & 3) === 1 ? 0.05 : 0; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function mark(xa, ya, xb, yb) { if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb; }
  // 多角形（走査線塗り）。fn(lx,ly,x,y)
  function poly(p, fn) {
    const q = p.map(v => [v[0] * Z + OX, v[1] * Z + OY]);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); c = Math.min(c, v[0]); d = Math.max(d, v[0]); }
    const ya = Math.max(0, Math.floor(a)), yb = Math.min(S - 1, Math.ceil(b)), isC = typeof fn === "number";
    mark(Math.max(0, Math.floor(c)), ya, Math.min(S - 1, Math.ceil(d)), yb);
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] <= yc) !== (v[1] <= yc)) xs.push(u[0] + (v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 1, Math.ceil(xs[k + 1] - 0.5) - 1);
        for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= e; x++) {
          const col = isC ? fn : fn((x + 0.5 - OX) / Z, (yc - OY) / Z, x, y);
          if (col) tgt[y * S + x] = col;
        }
      }
    }
  }
  // 楕円。fn(nx,ny,nz,lx,ly,x,y)
  function ell(cx, cy, rx, ry, fn) {
    const px = cx * Z + OX, py = cy * Z + OY, ax = rx * Z, ay = ry * Z, isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(px - ax)), xb = Math.min(S - 1, Math.ceil(px + ax));
    const ya = Math.max(0, Math.floor(py - ay)), yb = Math.min(S - 1, Math.ceil(py + ay));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const col = isC ? fn : fn(nx, ny, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 太さが変わる棒。fn(nx,ny,nz,lx,ly,x,y,t,s)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const q0 = r0 * Z, q1 = r1 * Z, m = Math.max(q0, q1), isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(Math.min(ax, ax + dx) - m)), xb = Math.min(S - 1, Math.ceil(Math.max(ax, ax + dx) + m));
    const ya = Math.max(0, Math.floor(Math.min(ay, ay + dy) - m)), yb = Math.min(S - 1, Math.ceil(Math.max(ay, ay + dy) + m));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ex = x + 0.5 - ax, ey = y + 0.5 - ay;
        let t = (ex * dx + ey * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ex - t * dx, v = ey - t * dy, r = q0 + (q1 - q0) * t, d = (u * u + v * v) / (r * r);
        if (d > 1) continue;
        const col = isC ? fn : fn(u / r, v / r, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y, t, (ey * dx - ex * dy) / len / r);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 曲がった管。pts=[x,y,半径] の列。fn(nx,ny,nz,u,side,lx,ly,x,y)
  const near = new Float32Array(S * S), nearI = new Int16Array(S * S);
  function tube(pts, fn) {
    const q = pts.map(p => [p[0] * Z + OX, p[1] * Z + OY, p[2] * Z]);
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of q) {
      xa = Math.min(xa, Math.max(0, Math.floor(p[0] - p[2]))); xb = Math.max(xb, Math.min(S - 1, Math.ceil(p[0] + p[2])));
      ya = Math.min(ya, Math.max(0, Math.floor(p[1] - p[2]))); yb = Math.max(yb, Math.min(S - 1, Math.ceil(p[1] + p[2])));
    }
    for (let y = ya; y <= yb; y++) near.fill(2, y * S + xa, y * S + xb + 1);
    for (let k = 0; k < q.length; k++) {
      const p = q[k], r = p[2];
      for (let y = Math.max(0, Math.floor(p[1] - r)); y <= Math.min(S - 1, Math.ceil(p[1] + r)); y++)
        for (let x = Math.max(0, Math.floor(p[0] - r)); x <= Math.min(S - 1, Math.ceil(p[0] + r)); x++) {
          const u = x + 0.5 - p[0], v = y + 0.5 - p[1], d = (u * u + v * v) / (r * r), i = y * S + x;
          if (d <= 1 && d < near[i]) { near[i] = d; nearI[i] = k; }
        }
    }
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, d = near[i];
      if (d > 1) continue;
      const k = nearI[i], p = q[k], m = q[Math.max(0, k - 1)], n = q[Math.min(q.length - 1, k + 1)];
      const nx = (x + 0.5 - p[0]) / p[2], ny = (y + 0.5 - p[1]) / p[2], tx = n[0] - m[0], ty = n[1] - m[1];
      const col = typeof fn === "number" ? fn : fn(nx, ny, Math.sqrt(1 - d), k /(q.length - 1), (ny * tx - nx * ty) / (Math.hypot(tx, ty) || 1), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (col) tgt[i] = col;
    }
  }
  // 面取りした角丸の板
  function box(x0, y0, x1, y1, rad, rp, base, tex, bw) {
    const b = bw === undefined ? 1 : bw;
    const xa = Math.max(0, Math.round(x0 * Z + OX)), xb = Math.min(S - 1, Math.round(x1 * Z + OX) - 1);
    const ya = Math.max(0, Math.round(y0 * Z + OY)), yb = Math.min(S - 1, Math.round(y1 * Z + OY) - 1);
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z, qy = Math.max(y0 + rad - ly, ly - y1 + rad, 0);
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / Z, qx = Math.max(x0 + rad - lx, lx - x1 + rad, 0);
        if (qx * qx + qy * qy > rad * rad) continue;
        let v = base;
        if (ly < y0 + b) v += 0.24; else if (ly > y1 - b) v -= 0.25;
        if (lx < x0 + b) v += 0.15; else if (lx > x1 - b) v -= 0.2;
        v += 0.1 - 0.1 * ((lx - x0) / (x1 - x0) + (ly - y0) / (y1 - y0));
        if (tex) v += tex(lx, ly, x, y);
        tgt[y * S + x] = pick(rp, v, x, y);
      }
    }
  }
  // 縦向きの円柱
  function cyl(x0, y0, x1, y1, rp, bias, tex) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    box(x0, y0, x1, y1, 0, rp, 0, (lx, ly, x, y) => {
      const n = cl((lx - cx) / hw, -1, 1), s = Math.abs(n + 0.45) < 0.14 ? 0.2 : 0;
      return Math.sqrt(1 - n * n * 0.85) * 0.72 - n * 0.3 + 0.06 + s + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0) - 0.05;
    }, 0);
  }
  // よくある陰影
  function ball(rp, bias, tex) {
    return (nx, ny, nz, lx, ly, x, y) => pick(rp, lt(nx, ny, nz) + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function flat(rp, v, tex) { return (lx, ly, x, y) => pick(rp, v + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, bx = x1 * Z + OX, by = y1 * Z + OY, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - k / 2), y = Math.round(ay + (by - ay) * i / n - k / 2);
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
        const X = x + u, Y = y + v;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c;
      }
    }
    mark(Math.max(0, Math.floor(Math.min(ax, bx)) - k), Math.max(0, Math.floor(Math.min(ay, by)) - k), Math.min(S - 1, Math.ceil(Math.max(ax, bx)) + k), Math.min(S - 1, Math.ceil(Math.max(ay, by)) + k));
  }
  function ink(c) { return pack(20 + (c & 255) * 0.25, 10 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.24); }
  // 別バッファの絵を輪郭つきで重ねる
  function merge(src, dst, xa, ya, xb, yb, dx, dy, edge) {
    for (let y = Math.max(0, ya - 1); y <= Math.min(S - 1, yb + 1); y++) {
      const ty = y + dy;
      if (ty < 1 || ty >= S - 1) continue;
      for (let x = Math.max(0, xa - 1); x <= Math.min(S - 1, xb + 1); x++) {
        const tx = x + dx;
        if (tx < 1 || tx >= S - 1) continue;
        const i = y * S + x, j = ty * S + tx, c = src[i];
        if (c) dst[j] = c;
        else if (edge !== 0 && dst[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[j] = edge || ink(n);
        }
      }
    }
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, edge) {
    const base = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    tgt = base;
    if (bx1 < 0) return;
    const xa = bx0, ya = by0, xb = bx1, yb = by1;
    merge(tmp, base, xa, ya, xb, yb, 0, 0, edge);
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 動かない部分は最初に一度だけ描いておく
  function layer(fn) {
    const d = new Uint32Array(S * S), base = tgt;
    tgt = d; fn(); tgt = base;
    let xa = S, ya = S, xb = -1, yb = -1;
    for (let i = 0; i < S * S; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
    }
    return { d, xa, ya, xb, yb };
  }
  function blit(L, dx, dy, edge) { merge(L.d, tgt, L.xa, L.ya, L.xb, L.yb, dx || 0, dy || 0, edge); }
  // 輪郭の上に置く光や粒
  function dot(x, y, c, w, h) { post.push([Math.round(x * Z + OX), Math.round(y * Z + OY), w || 2, h || w || 2, c]); }
  function spark(x, y, r, c) {
    const px = Math.round(x * Z + OX), py = Math.round(y * Z + OY), k = Math.round(r * Z), w = hex("#ffffff");
    post.push([px - 1, py - 1, 3, 3, w]);
    for (let i = 2; i <= k; i++) {
      const col = i <= k / 2 ? w : c, t = i <= k / 2 ? 2 : 1;
      post.push([px - i, py, 1, t, col], [px + i, py, 1, t, col], [px, py - i, t, 1, col], [px, py + i, t, 1, col]);
    }
    post.push([px - 2, py - 2, 1, 1, c], [px + 2, py - 2, 1, 1, c], [px - 2, py + 2, 1, 1, c], [px + 2, py + 2, 1, 1, c]);
  }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i + S] || fb[i - 1] || fb[i + 1];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const p of post) {
      for (let v = 0; v < p[3]; v++) for (let u = 0; u < p[2]; u++) {
        const x = p[0] + u, y = p[1] + v;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = p[4];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const WH = hex("#ffffff"), INK = hex("#251728");

  const GOLD = R("5c2808 8c4410 bc6c18 e09428 f8bc48 ffe084 fff2b8");
  const PLATE = R("68749c 8c98bc bcc8e0 e4ecf8 f4f8ff ffffff");
  const LEM = R("a87004 c89008 f0c010 ffe030 fff684 fffcd0");
  const HERB = R("1c5030 2c7c40 4ca448 84cc58");
  const PITH = R("e8dc98 fffbd0 ffffff");
  const plate = layer(() => {
    part(() => {
      ell(34, 44, 25.4, 18.4, ball(PLATE, -0.02));
      ell(34, 44, 22.6, 16, (nx, ny, nz, lx, ly, x, y) => pick(PLATE, 0.5 + nx * 0.2 + ny * 0.3, x, y));
      ell(34, 44, 20.6, 14.4, (nx, ny, nz, lx, ly, x, y) => pick(PLATE, 0.84 + nx * 0.06 + ny * 0.1, x, y));
    });
  });
  const crumbs = [];
  for (let i = 0; i < 120; i++) crumbs.push([10 + h2(i, 1) * 47, 27 + h2(i, 2) * 25, h2(i, 3)]);
  function cutlet(w, a) {
    part(() => {
      const p = [];
      for (let i = 0; i < 90; i++) {
        const t = i / 90 * TAU;
        const rim = 1 + 0.06 * Math.sin(t * 9 + a * 2) + 0.035 * Math.sin(t * 17 - a) + (vn(i * 0.9, 5) - 0.5) * 0.04;
        p.push([33.5 + 26.4 * rim * Math.cos(t), 39 + 14.3 * rim * Math.sin(t)]);
      }
      poly(p, (lx, ly, x, y) => {
        const nx = (lx - 33.5) / 26.8, ny = (ly - 39) / 14.5, d = Math.sqrt(nx * nx + ny * ny);
        const wav = Math.sin(lx * 0.42 + ly * 0.2) * Math.sin(ly * 0.55 - lx * 0.12 + w * 0.6);
        const bub = vn(lx * 0.75, ly * 0.9) - vn(lx * 0.75 - 0.55, ly * 0.9 - 0.6);
        let v = 0.62 - nx * 0.18 - ny * 0.24 + 0.14 * wav + bub * 0.6 + (h2(lx * 2.4, ly * 2.4) - 0.5) * 0.18;
        if (d > 0.82) v -= 0.14 + (d > 0.93 && ny > 0 ? 0.12 : 0);
        if (fbm(lx * 0.2 + 3, ly * 0.28) > 0.66) v -= 0.14;
        return pick(GOLD, v, x, y);
      });
      for (const [x, y, q] of crumbs) {
        const nx = (x - 33.5) / 26.8, ny = (y - 39) / 14.5;
        if (nx * nx + ny * ny > 0.82) continue;
        if (q > 0.5) { line(x, y, x + 0.4, y, GOLD[16], 2); line(x + 0.4, y + 0.8, x + 1, y + 0.8, GOLD[5], 1); }
        else { line(x, y, x, y, GOLD[6], 2); line(x, y - 0.4, x, y - 0.4, GOLD[14], 1); }
      }
    }, GOLD[1]);
  }
  function lemon(cx, cy) {
    ell(cx + 1, cy + 3, 9, 6.4, GOLD[4]);
    part(() => {
      ell(cx, cy + 1.6, 9, 6.5, ball(LEM, -0.14));
      ell(cx, cy, 9, 6.5, (nx, ny, nz, lx, ly, x, y) => pick(LEM, 0.64 - nx * 0.2 - ny * 0.3 + (h2(lx * 3, ly * 3) - 0.5) * 0.2, x, y));
      ell(cx, cy, 7.4, 5.3, PITH[1]);
      ell(cx, cy, 6.3, 4.4, (nx, ny, nz, lx, ly, x, y) => {
        const t = Math.atan2(ny, nx) - 0.3, r = Math.sqrt(nx * nx + ny * ny), s = ((t / TAU * 7 % 1) + 1) % 1;
        if (s < 0.09 || r < 0.14 || r > 0.92) return PITH[2];
        return pick(LEM, 0.62 - ny * 0.14 + (vn(t * 9, r * 9) - 0.5) * 0.6 + (s < 0.3 ? 0.16 : 0), x, y);
      });
      dot(cx - 3.6, cy - 2.6, WH, 3, 2);
    }, LEM[1]);
  }
  function render(f, a) {
    blit(plate);
    cutlet(Math.floor(f / 6) % 2, a);
    lemon(23, 40);
    for (const [x, y] of [[36, 47], [41.4, 45], [33, 33.4]]) {
      part(() => {
        ell(x, y, 1.7, 1, ball(HERB, 0.05)); ell(x + 1.6, y - 0.8, 1.2, 1.1, ball(HERB, 0.15)); ell(x + 0.4, y + 0.9, 1, 0.8, ball(HERB, 0));
      }, HERB[0]);
    }
    const sq = f % 24 < 8 ? 1 : 0;
    const rx = 11 + sq * 0.5, ry = 10 - sq;
    const P = (u, v) => [47 + u * 0.94 - v * 0.34, 15 + u * 0.34 + v * 0.94];
    part(() => {
      const skin = [];
      for (let i = 0; i <= 30; i++) { const t = Math.PI + i * Math.PI / 30; skin.push(P(rx * Math.cos(t), ry * Math.sin(t))); }
      for (const u of [1, 0.6, 0, -0.6, -1]) skin.push(P(u * rx, (1 - u * u) * 1.4));
      poly(skin, (lx, ly, x, y) => {
        const u = (lx - 47) * 0.94 + (ly - 15) * 0.34, v = -(lx - 47) * 0.34 + (ly - 15) * 0.94;
        const nx = u / rx, ny = v / ry, d = Math.min(1, nx * nx + ny * ny);
        return pick(LEM, lt(nx, ny, Math.sqrt(1 - d)) * 0.82 + 0.1 + (h2(u * 3.4, v * 3.4) > 0.84 ? -0.14 : 0), x, y);
      });
      cap(...P(-rx + 0.6, -0.4), ...P(-rx - 1.4, -1), 1.4, 0.8, ball(LEM, 0));
      cap(...P(rx - 0.6, -0.4), ...P(rx + 1.4, -1), 1.4, 0.8, ball(LEM, -0.1));
      const face = [];
      for (let i = 0; i <= 30; i++) { const t = i * Math.PI / 30; face.push(P(rx * Math.cos(t), 5.5 * Math.sin(t))); }
      poly(face, (lx, ly, x, y) => {
        const u = (lx - 47) * 0.94 + (ly - 15) * 0.34, v = -(lx - 47) * 0.34 + (ly - 15) * 0.94;
        const e = (u / rx) * (u / rx) + (v / 5.5) * (v / 5.5), t = Math.atan2(v / 5.5, u / rx);
        if (e > 0.76) return pick(LEM, 0.5 - u * 0.02, x, y);
        if (e > 0.52) return PITH[2];
        if (((t / Math.PI * 4 + 8) % 1) < 0.12 || e < 0.03) return PITH[1];
        return pick(LEM, 0.6 - u * 0.012 + (vn(t * 12, e * 8) - 0.5) * 0.55, x, y);
      });
      line(...P(-rx, 0), ...P(rx, 0), LEM[3], 1);
      ell(...P(-4, -ry * 0.62), 2.2, 1.2, LEM[13]);
    });
    for (let k = 0; k < 3; k++) {
      const p = (f / 24 + k / 3) % 1;
      const x = 42 - p * 4, y = 22 + p * p * 14;
      part(() => {
        poly([[x + 0.6, y - 2], [x - 0.6, y + 0.4], [x + 1.8, y + 0.4]], LEM[11]);
        ell(x + 0.6, y + 0.7, 1.3, 1.4, ball(LEM, 0.18));
      }, LEM[2]);
      dot(x, y, WH, 1, 2);
    }
    if (f % 16 < 7) spark(55, 30, f % 16 < 4 ? 2.4 : 1.6, hex("#ffe084"));
    if ((f + 8) % 16 < 7) spark(10, 29, (f + 8) % 16 < 4 ? 2.4 : 1.6, hex("#ffe084"));
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    render(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return wiener_schnitzel_hi;
},
function(){
const juggler_street_hi = (() => {
  // 大道芸のジャグラー　12fps・48コマ
  const Z = 2.38;
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), tmp = new Uint32Array(S * S);
  const post = [];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const OX = 82 - 34 * Z, OY = 82 - 34 * Z;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // 色の並びを多段階の階調に展開する
  function R(list, steps) {
    const src = list.split(" ").map(h => hex("#" + h)), n = steps || src.length * 3 - 2, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.75);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 質感: 木目・石肌・金属の筋・織り目
  function wood(lx, ly) {
    const w = vn(lx * 0.16, ly * 0.45) * 5;
    return Math.sin(ly * 3.1 + w * 2.2) * 0.07 + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.16;
  }
  function stone(lx, ly) { const h = h2(lx * 2.4, ly * 2.4); return (fbm(lx * 0.45, ly * 0.45) - 0.5) * 0.28 + (h > 0.93 ? -0.1 : h < 0.05 ? 0.1 : 0); }
  function brush(lx, ly) { return (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.16; }
  function weave(x, y) { return ((x + y * 2) & 3) === 0 ? -0.08 : ((x * 2 + y) & 3) === 1 ? 0.05 : 0; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function mark(xa, ya, xb, yb) { if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb; }
  // 多角形（走査線塗り）。fn(lx,ly,x,y)
  function poly(p, fn) {
    const q = p.map(v => [v[0] * Z + OX, v[1] * Z + OY]);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); c = Math.min(c, v[0]); d = Math.max(d, v[0]); }
    const ya = Math.max(0, Math.floor(a)), yb = Math.min(S - 1, Math.ceil(b)), isC = typeof fn === "number";
    mark(Math.max(0, Math.floor(c)), ya, Math.min(S - 1, Math.ceil(d)), yb);
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] <= yc) !== (v[1] <= yc)) xs.push(u[0] + (v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 1, Math.ceil(xs[k + 1] - 0.5) - 1);
        for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= e; x++) {
          const col = isC ? fn : fn((x + 0.5 - OX) / Z, (yc - OY) / Z, x, y);
          if (col) tgt[y * S + x] = col;
        }
      }
    }
  }
  // 楕円。fn(nx,ny,nz,lx,ly,x,y)
  function ell(cx, cy, rx, ry, fn) {
    const px = cx * Z + OX, py = cy * Z + OY, ax = rx * Z, ay = ry * Z, isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(px - ax)), xb = Math.min(S - 1, Math.ceil(px + ax));
    const ya = Math.max(0, Math.floor(py - ay)), yb = Math.min(S - 1, Math.ceil(py + ay));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const col = isC ? fn : fn(nx, ny, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 太さが変わる棒。fn(nx,ny,nz,lx,ly,x,y,t,s)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const q0 = r0 * Z, q1 = r1 * Z, m = Math.max(q0, q1), isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(Math.min(ax, ax + dx) - m)), xb = Math.min(S - 1, Math.ceil(Math.max(ax, ax + dx) + m));
    const ya = Math.max(0, Math.floor(Math.min(ay, ay + dy) - m)), yb = Math.min(S - 1, Math.ceil(Math.max(ay, ay + dy) + m));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ex = x + 0.5 - ax, ey = y + 0.5 - ay;
        let t = (ex * dx + ey * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ex - t * dx, v = ey - t * dy, r = q0 + (q1 - q0) * t, d = (u * u + v * v) / (r * r);
        if (d > 1) continue;
        const col = isC ? fn : fn(u / r, v / r, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y, t, (ey * dx - ex * dy) / len / r);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 曲がった管。pts=[x,y,半径] の列。fn(nx,ny,nz,u,side,lx,ly,x,y)
  const near = new Float32Array(S * S), nearI = new Int16Array(S * S);
  function tube(pts, fn) {
    const q = pts.map(p => [p[0] * Z + OX, p[1] * Z + OY, p[2] * Z]);
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of q) {
      xa = Math.min(xa, Math.max(0, Math.floor(p[0] - p[2]))); xb = Math.max(xb, Math.min(S - 1, Math.ceil(p[0] + p[2])));
      ya = Math.min(ya, Math.max(0, Math.floor(p[1] - p[2]))); yb = Math.max(yb, Math.min(S - 1, Math.ceil(p[1] + p[2])));
    }
    for (let y = ya; y <= yb; y++) near.fill(2, y * S + xa, y * S + xb + 1);
    for (let k = 0; k < q.length; k++) {
      const p = q[k], r = p[2];
      for (let y = Math.max(0, Math.floor(p[1] - r)); y <= Math.min(S - 1, Math.ceil(p[1] + r)); y++)
        for (let x = Math.max(0, Math.floor(p[0] - r)); x <= Math.min(S - 1, Math.ceil(p[0] + r)); x++) {
          const u = x + 0.5 - p[0], v = y + 0.5 - p[1], d = (u * u + v * v) / (r * r), i = y * S + x;
          if (d <= 1 && d < near[i]) { near[i] = d; nearI[i] = k; }
        }
    }
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, d = near[i];
      if (d > 1) continue;
      const k = nearI[i], p = q[k], m = q[Math.max(0, k - 1)], n = q[Math.min(q.length - 1, k + 1)];
      const nx = (x + 0.5 - p[0]) / p[2], ny = (y + 0.5 - p[1]) / p[2], tx = n[0] - m[0], ty = n[1] - m[1];
      const col = typeof fn === "number" ? fn : fn(nx, ny, Math.sqrt(1 - d), k /(q.length - 1), (ny * tx - nx * ty) / (Math.hypot(tx, ty) || 1), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (col) tgt[i] = col;
    }
  }
  // 面取りした角丸の板
  function box(x0, y0, x1, y1, rad, rp, base, tex, bw) {
    const b = bw === undefined ? 1 : bw;
    const xa = Math.max(0, Math.round(x0 * Z + OX)), xb = Math.min(S - 1, Math.round(x1 * Z + OX) - 1);
    const ya = Math.max(0, Math.round(y0 * Z + OY)), yb = Math.min(S - 1, Math.round(y1 * Z + OY) - 1);
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z, qy = Math.max(y0 + rad - ly, ly - y1 + rad, 0);
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / Z, qx = Math.max(x0 + rad - lx, lx - x1 + rad, 0);
        if (qx * qx + qy * qy > rad * rad) continue;
        let v = base;
        if (ly < y0 + b) v += 0.24; else if (ly > y1 - b) v -= 0.25;
        if (lx < x0 + b) v += 0.15; else if (lx > x1 - b) v -= 0.2;
        v += 0.1 - 0.1 * ((lx - x0) / (x1 - x0) + (ly - y0) / (y1 - y0));
        if (tex) v += tex(lx, ly, x, y);
        tgt[y * S + x] = pick(rp, v, x, y);
      }
    }
  }
  // 縦向きの円柱
  function cyl(x0, y0, x1, y1, rp, bias, tex) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    box(x0, y0, x1, y1, 0, rp, 0, (lx, ly, x, y) => {
      const n = cl((lx - cx) / hw, -1, 1), s = Math.abs(n + 0.45) < 0.14 ? 0.2 : 0;
      return Math.sqrt(1 - n * n * 0.85) * 0.72 - n * 0.3 + 0.06 + s + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0) - 0.05;
    }, 0);
  }
  // よくある陰影
  function ball(rp, bias, tex) {
    return (nx, ny, nz, lx, ly, x, y) => pick(rp, lt(nx, ny, nz) + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function flat(rp, v, tex) { return (lx, ly, x, y) => pick(rp, v + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, bx = x1 * Z + OX, by = y1 * Z + OY, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - k / 2), y = Math.round(ay + (by - ay) * i / n - k / 2);
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
        const X = x + u, Y = y + v;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c;
      }
    }
    mark(Math.max(0, Math.floor(Math.min(ax, bx)) - k), Math.max(0, Math.floor(Math.min(ay, by)) - k), Math.min(S - 1, Math.ceil(Math.max(ax, bx)) + k), Math.min(S - 1, Math.ceil(Math.max(ay, by)) + k));
  }
  function ink(c) { return pack(20 + (c & 255) * 0.25, 10 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.24); }
  // 別バッファの絵を輪郭つきで重ねる
  function merge(src, dst, xa, ya, xb, yb, dx, dy, edge) {
    for (let y = Math.max(0, ya - 1); y <= Math.min(S - 1, yb + 1); y++) {
      const ty = y + dy;
      if (ty < 1 || ty >= S - 1) continue;
      for (let x = Math.max(0, xa - 1); x <= Math.min(S - 1, xb + 1); x++) {
        const tx = x + dx;
        if (tx < 1 || tx >= S - 1) continue;
        const i = y * S + x, j = ty * S + tx, c = src[i];
        if (c) dst[j] = c;
        else if (edge !== 0 && dst[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[j] = edge || ink(n);
        }
      }
    }
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, edge) {
    const base = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    tgt = base;
    if (bx1 < 0) return;
    const xa = bx0, ya = by0, xb = bx1, yb = by1;
    merge(tmp, base, xa, ya, xb, yb, 0, 0, edge);
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 動かない部分は最初に一度だけ描いておく
  function layer(fn) {
    const d = new Uint32Array(S * S), base = tgt;
    tgt = d; fn(); tgt = base;
    let xa = S, ya = S, xb = -1, yb = -1;
    for (let i = 0; i < S * S; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
    }
    return { d, xa, ya, xb, yb };
  }
  function blit(L, dx, dy, edge) { merge(L.d, tgt, L.xa, L.ya, L.xb, L.yb, dx || 0, dy || 0, edge); }
  // 輪郭の上に置く光や粒
  function dot(x, y, c, w, h) { post.push([Math.round(x * Z + OX), Math.round(y * Z + OY), w || 2, h || w || 2, c]); }
  function spark(x, y, r, c) {
    const px = Math.round(x * Z + OX), py = Math.round(y * Z + OY), k = Math.round(r * Z), w = hex("#ffffff");
    post.push([px - 1, py - 1, 3, 3, w]);
    for (let i = 2; i <= k; i++) {
      const col = i <= k / 2 ? w : c, t = i <= k / 2 ? 2 : 1;
      post.push([px - i, py, 1, t, col], [px + i, py, 1, t, col], [px, py - i, t, 1, col], [px, py + i, t, 1, col]);
    }
    post.push([px - 2, py - 2, 1, 1, c], [px + 2, py - 2, 1, 1, c], [px - 2, py + 2, 1, 1, c], [px + 2, py + 2, 1, 1, c]);
  }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i + S] || fb[i - 1] || fb[i + 1];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const p of post) {
      for (let v = 0; v < p[3]; v++) for (let u = 0; u < p[2]; u++) {
        const x = p[0] + u, y = p[1] + v;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = p[4];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const WH = hex("#ffffff"), INK = hex("#251728");

  const SKIN = R("9c5848 c87c5c eca880 ffd0a8 ffe8cc");
  const CLUB = [R("5c0820 8c1430 d42c3c ff6a58 ffb0a0"), R("0c1c60 14308c 2458cc 3c8cf4 a0d4ff"), R("103c24 1f6c38 30a048 60d060 c0f4a0")];
  const PIN = R("7c88ac b8c4dc e4ecf8 ffffff");
  const PANT = R("101434 1c2450 2c387c 4454a8 6878cc");
  const SHOE = R("220c08 3a1810 6c3020 a05030 d08050");
  const SHIRT = R("8c94b4 c8d0e4 eef2fc ffffff");
  const HAT = R("08281c 14402c 1f6c48 30986c 50c090 90e8bc");
  const REDS = R("6c0c18 a3162a c81c30 f04040 ff8070");
  const GOLDS = R("6c4008 8a5412 cf8d1e ffcb3d fff09a");
  const HAIR = R("2c140c 5a2c18 8c4c28 b87040");
  const SHADOW = hex("#8890b0");
  function club(i, t, back) {
    const c = CLUB[i], u = back ? (t - 0.75) * 4 : t / 0.75;
    const x = back ? 54 - 40 * u : 14 + 40 * u;
    const y = back ? 37 + 8 * Math.sin(u * Math.PI) : 37 - 25 * Math.sin(u * Math.PI);
    const r = t * TAU * 3 - 0.8, ux = Math.cos(r), uy = Math.sin(r);
    part(() => {
      cap(x - ux * 6, y - uy * 6, x, y, 1.1, 1.4, ball(PIN, 0.06));
      cap(x - ux, y - uy, x + ux * 5, y + uy * 5, 2.2, 3.2, ball(c, 0.04, null));
      cap(x + ux * 1.4, y + uy * 1.4, x + ux * 2.6, y + uy * 2.6, 2.7, 2.9, ball(PIN, 0.12));
      ell(x - ux * 6, y - uy * 6, 1.7, 1.7, ball(c, 0.1));
      dot(x + ux * 4.4 - 1, y + uy * 4.4 - 1, WH, 2);
    });
  }
  const legs = layer(() => {
    ell(34, 60.4, 18, 2.4, SHADOW);
    for (const s of [-1, 1]) {
      part(() => {
        cap(34 + s * 4, 48, 34 + s * 7, 57, 3.6, 3, ball(PANT, 0.02, (lx, ly) => (Math.sin(ly * 2.4 + lx * s) > 0.85 ? -0.1 : 0)));
      });
      part(() => {
        ell(34 + s * 9, 58, 5, 2.8, ball(SHOE, 0.04));
        line(34 + s * 6, 59.6, 34 + s * 12.4, 59.6, SHOE[0], 2);
        line(34 + s * 7.4, 56.4, 34 + s * 8.8, 57.6, GOLDS[11], 1);
        dot(34 + s * 10.4 - 0.5, 56.6, SHOE[12], 3, 2);
      });
    }
  });
  function render(f, a) {
    blit(legs);
    const bob = Math.round(Math.sin(a * 3) * 2.38) / 2.38;
    const thrown = [];
    for (let i = 0; i < 3; i++) thrown.push((f / 48 + i / 3 + 0.08) % 1);
    thrown.forEach((t, i) => { if (t >= 0.75) club(i, t, true); });
    part(() => poly([[25, 37 + bob], [30, 35.8 + bob], [38, 35.8 + bob], [43, 37 + bob], [42, 50], [26, 50]], (lx, ly, x, y) => pick(SHIRT, 0.72 - (lx - 34) * 0.03 + (Math.sin(lx * 1.1 + ly * 0.5) > 0.9 ? -0.14 : 0), x, y)));
    for (const s of [-1, 1]) {
      part(() => {
        poly([[34 + s * 7, 37 + bob], [34 + s * 9, 38 + bob], [34 + s * 8.6, 50], [34 + s * 1, 50], [34 + s * 1.2, 44 + bob]], (lx, ly, x, y) => {
          const red = Math.floor((lx - 34 + 40) / 1.7) % 2 === 0;
          const v = 0.62 - (lx - 34) * 0.028 - (ly - 43) * 0.012 + weave(x, y);
          return pick(red ? REDS : GOLDS, v, x, y);
        });
      });
      line(34 + s * 6.8, 37.4 + bob, 34 + s * 1.2, 43.8 + bob, GOLDS[10], 1);
    }
    for (let k = 0; k < 3; k++) ell(34, 40 + k * 3 + bob, 0.55, 0.55, PANT[3]);
    part(() => {
      box(27, 48, 42, 50.4, 0.4, SHOE, 0.55, null, 0.6);
      box(32.4, 47.6, 36, 50.8, 0.5, GOLDS, 0.7, null, 0.8);
    });
    part(() => {
      ell(34, 29 + bob, 8.5, 8, (nx, ny, nz, lx, ly, x, y) => pick(SKIN, lt(nx, ny, nz) * 0.62 + 0.38, x, y));
      for (const s of [-1, 1]) {
        ell(34 + s * 7.4, 27 + bob, 1.6, 3.4, ball(HAIR, 0));
        line(34 + s * 7, 26 + bob, 34 + s * 7.6, 29.6 + bob, HAIR[7], 1);
      }
    });
    part(() => {
      ell(34, 23 + bob, 10, 2.5, ball(HAT, 0.02));
      poly([[28, 23 + bob], [28.6, 18 + bob], [30, 16.8 + bob], [38, 16.8 + bob], [39.4, 18 + bob], [40, 23 + bob]], (lx, ly, x, y) => pick(HAT, 0.56 - (lx - 34) * 0.05 - (ly - 20 - bob) * 0.03 + weave(x, y), x, y));
      box(28.6, 20.6 + bob, 39.6, 22.8 + bob, 0.4, GOLDS, 0.65, null, 0.6);
      ell(37.4, 21.7 + bob, 0.9, 0.9, REDS[9]);
    });
    for (const s of [-3, 2]) {
      ell(35 + s, 28.6 + bob, 1.05, 1.6, INK);
      dot(34.4 + s, 27.4 + bob, WH, 2, 2);
      line(34 + s, 25.6 + bob, 36 + s, 25.3 + bob, HAIR[2], 1);
    }
    ell(28.4, 31.6 + bob, 1.5, 0.9, hex("#ff8d8a")); ell(39.8, 31.6 + bob, 1.5, 0.9, hex("#ff8d8a"));
    ell(34.4, 31.6 + bob, 1.6, 1.3, ball(R("b83c40 e86860 ffa090"), 0.1));
    line(32, 33.6 + bob, 33.4, 34.6 + bob, REDS[2], 2); line(33.4, 34.6 + bob, 35.4, 34.6 + bob, REDS[2], 2); line(35.4, 34.6 + bob, 36.6, 33.6 + bob, REDS[2], 2);
    for (const s of [-1, 1]) {
      const hy = 42 + Math.round(2.5 * Math.sin(a * 3 + (s > 0 ? Math.PI : 0)) * 2.38) / 2.38;
      part(() => {
        cap(34 + s * 8, 39 + bob, 34 + s * 13, 45, 2.8, 2.4, ball(SHIRT, 0.08));
        cap(34 + s * 13, 45, 34 + s * 18, hy, 2.4, 2, ball(SHIRT, 0.08));
        cap(34 + s * 17, hy + (45 - hy) * 0.2, 34 + s * 17.8, hy, 2.4, 2.4, ball(REDS, 0.1));
      });
      part(() => {
        ell(34 + s * 19.4, hy, 3, 3, ball(SKIN, 0.18));
        line(34 + s * 18.4, hy - 0.4, 34 + s * 21.4, hy - 1, SKIN[2], 1);
        line(34 + s * 18.6, hy + 1.2, 34 + s * 21.6, hy + 0.8, SKIN[2], 1);
      });
    }
    thrown.forEach((t, i) => { if (t < 0.75) club(i, t, false); });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    render(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return juggler_street_hi;
},
function(){
const moon_phase_model_hi = (() => {
  // 月の満ち欠け模型　12fps・48コマ
  const Z = 2.36;
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), tmp = new Uint32Array(S * S);
  const post = [];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const OX = 82 - 34 * Z, OY = 82 - 34 * Z;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // 色の並びを多段階の階調に展開する
  function R(list, steps) {
    const src = list.split(" ").map(h => hex("#" + h)), n = steps || src.length * 3 - 2, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.75);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 質感: 木目・石肌・金属の筋・織り目
  function wood(lx, ly) {
    const w = vn(lx * 0.16, ly * 0.45) * 5;
    return Math.sin(ly * 3.1 + w * 2.2) * 0.07 + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.16;
  }
  function stone(lx, ly) { const h = h2(lx * 2.4, ly * 2.4); return (fbm(lx * 0.45, ly * 0.45) - 0.5) * 0.28 + (h > 0.93 ? -0.1 : h < 0.05 ? 0.1 : 0); }
  function brush(lx, ly) { return (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.16; }
  function weave(x, y) { return ((x + y * 2) & 3) === 0 ? -0.08 : ((x * 2 + y) & 3) === 1 ? 0.05 : 0; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function mark(xa, ya, xb, yb) { if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb; }
  // 多角形（走査線塗り）。fn(lx,ly,x,y)
  function poly(p, fn) {
    const q = p.map(v => [v[0] * Z + OX, v[1] * Z + OY]);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); c = Math.min(c, v[0]); d = Math.max(d, v[0]); }
    const ya = Math.max(0, Math.floor(a)), yb = Math.min(S - 1, Math.ceil(b)), isC = typeof fn === "number";
    mark(Math.max(0, Math.floor(c)), ya, Math.min(S - 1, Math.ceil(d)), yb);
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] <= yc) !== (v[1] <= yc)) xs.push(u[0] + (v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 1, Math.ceil(xs[k + 1] - 0.5) - 1);
        for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= e; x++) {
          const col = isC ? fn : fn((x + 0.5 - OX) / Z, (yc - OY) / Z, x, y);
          if (col) tgt[y * S + x] = col;
        }
      }
    }
  }
  // 楕円。fn(nx,ny,nz,lx,ly,x,y)
  function ell(cx, cy, rx, ry, fn) {
    const px = cx * Z + OX, py = cy * Z + OY, ax = rx * Z, ay = ry * Z, isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(px - ax)), xb = Math.min(S - 1, Math.ceil(px + ax));
    const ya = Math.max(0, Math.floor(py - ay)), yb = Math.min(S - 1, Math.ceil(py + ay));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const col = isC ? fn : fn(nx, ny, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 太さが変わる棒。fn(nx,ny,nz,lx,ly,x,y,t,s)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const q0 = r0 * Z, q1 = r1 * Z, m = Math.max(q0, q1), isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(Math.min(ax, ax + dx) - m)), xb = Math.min(S - 1, Math.ceil(Math.max(ax, ax + dx) + m));
    const ya = Math.max(0, Math.floor(Math.min(ay, ay + dy) - m)), yb = Math.min(S - 1, Math.ceil(Math.max(ay, ay + dy) + m));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ex = x + 0.5 - ax, ey = y + 0.5 - ay;
        let t = (ex * dx + ey * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ex - t * dx, v = ey - t * dy, r = q0 + (q1 - q0) * t, d = (u * u + v * v) / (r * r);
        if (d > 1) continue;
        const col = isC ? fn : fn(u / r, v / r, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y, t, (ey * dx - ex * dy) / len / r);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 曲がった管。pts=[x,y,半径] の列。fn(nx,ny,nz,u,side,lx,ly,x,y)
  const near = new Float32Array(S * S), nearI = new Int16Array(S * S);
  function tube(pts, fn) {
    const q = pts.map(p => [p[0] * Z + OX, p[1] * Z + OY, p[2] * Z]);
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of q) {
      xa = Math.min(xa, Math.max(0, Math.floor(p[0] - p[2]))); xb = Math.max(xb, Math.min(S - 1, Math.ceil(p[0] + p[2])));
      ya = Math.min(ya, Math.max(0, Math.floor(p[1] - p[2]))); yb = Math.max(yb, Math.min(S - 1, Math.ceil(p[1] + p[2])));
    }
    for (let y = ya; y <= yb; y++) near.fill(2, y * S + xa, y * S + xb + 1);
    for (let k = 0; k < q.length; k++) {
      const p = q[k], r = p[2];
      for (let y = Math.max(0, Math.floor(p[1] - r)); y <= Math.min(S - 1, Math.ceil(p[1] + r)); y++)
        for (let x = Math.max(0, Math.floor(p[0] - r)); x <= Math.min(S - 1, Math.ceil(p[0] + r)); x++) {
          const u = x + 0.5 - p[0], v = y + 0.5 - p[1], d = (u * u + v * v) / (r * r), i = y * S + x;
          if (d <= 1 && d < near[i]) { near[i] = d; nearI[i] = k; }
        }
    }
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, d = near[i];
      if (d > 1) continue;
      const k = nearI[i], p = q[k], m = q[Math.max(0, k - 1)], n = q[Math.min(q.length - 1, k + 1)];
      const nx = (x + 0.5 - p[0]) / p[2], ny = (y + 0.5 - p[1]) / p[2], tx = n[0] - m[0], ty = n[1] - m[1];
      const col = typeof fn === "number" ? fn : fn(nx, ny, Math.sqrt(1 - d), k /(q.length - 1), (ny * tx - nx * ty) / (Math.hypot(tx, ty) || 1), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (col) tgt[i] = col;
    }
  }
  // 面取りした角丸の板
  function box(x0, y0, x1, y1, rad, rp, base, tex, bw) {
    const b = bw === undefined ? 1 : bw;
    const xa = Math.max(0, Math.round(x0 * Z + OX)), xb = Math.min(S - 1, Math.round(x1 * Z + OX) - 1);
    const ya = Math.max(0, Math.round(y0 * Z + OY)), yb = Math.min(S - 1, Math.round(y1 * Z + OY) - 1);
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z, qy = Math.max(y0 + rad - ly, ly - y1 + rad, 0);
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / Z, qx = Math.max(x0 + rad - lx, lx - x1 + rad, 0);
        if (qx * qx + qy * qy > rad * rad) continue;
        let v = base;
        if (ly < y0 + b) v += 0.24; else if (ly > y1 - b) v -= 0.25;
        if (lx < x0 + b) v += 0.15; else if (lx > x1 - b) v -= 0.2;
        v += 0.1 - 0.1 * ((lx - x0) / (x1 - x0) + (ly - y0) / (y1 - y0));
        if (tex) v += tex(lx, ly, x, y);
        tgt[y * S + x] = pick(rp, v, x, y);
      }
    }
  }
  // 縦向きの円柱
  function cyl(x0, y0, x1, y1, rp, bias, tex) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    box(x0, y0, x1, y1, 0, rp, 0, (lx, ly, x, y) => {
      const n = cl((lx - cx) / hw, -1, 1), s = Math.abs(n + 0.45) < 0.14 ? 0.2 : 0;
      return Math.sqrt(1 - n * n * 0.85) * 0.72 - n * 0.3 + 0.06 + s + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0) - 0.05;
    }, 0);
  }
  // よくある陰影
  function ball(rp, bias, tex) {
    return (nx, ny, nz, lx, ly, x, y) => pick(rp, lt(nx, ny, nz) + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function flat(rp, v, tex) { return (lx, ly, x, y) => pick(rp, v + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, bx = x1 * Z + OX, by = y1 * Z + OY, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - k / 2), y = Math.round(ay + (by - ay) * i / n - k / 2);
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
        const X = x + u, Y = y + v;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c;
      }
    }
    mark(Math.max(0, Math.floor(Math.min(ax, bx)) - k), Math.max(0, Math.floor(Math.min(ay, by)) - k), Math.min(S - 1, Math.ceil(Math.max(ax, bx)) + k), Math.min(S - 1, Math.ceil(Math.max(ay, by)) + k));
  }
  function ink(c) { return pack(20 + (c & 255) * 0.25, 10 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.24); }
  // 別バッファの絵を輪郭つきで重ねる
  function merge(src, dst, xa, ya, xb, yb, dx, dy, edge) {
    for (let y = Math.max(0, ya - 1); y <= Math.min(S - 1, yb + 1); y++) {
      const ty = y + dy;
      if (ty < 1 || ty >= S - 1) continue;
      for (let x = Math.max(0, xa - 1); x <= Math.min(S - 1, xb + 1); x++) {
        const tx = x + dx;
        if (tx < 1 || tx >= S - 1) continue;
        const i = y * S + x, j = ty * S + tx, c = src[i];
        if (c) dst[j] = c;
        else if (edge !== 0 && dst[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[j] = edge || ink(n);
        }
      }
    }
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, edge) {
    const base = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    tgt = base;
    if (bx1 < 0) return;
    const xa = bx0, ya = by0, xb = bx1, yb = by1;
    merge(tmp, base, xa, ya, xb, yb, 0, 0, edge);
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 動かない部分は最初に一度だけ描いておく
  function layer(fn) {
    const d = new Uint32Array(S * S), base = tgt;
    tgt = d; fn(); tgt = base;
    let xa = S, ya = S, xb = -1, yb = -1;
    for (let i = 0; i < S * S; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
    }
    return { d, xa, ya, xb, yb };
  }
  function blit(L, dx, dy, edge) { merge(L.d, tgt, L.xa, L.ya, L.xb, L.yb, dx || 0, dy || 0, edge); }
  // 輪郭の上に置く光や粒
  function dot(x, y, c, w, h) { post.push([Math.round(x * Z + OX), Math.round(y * Z + OY), w || 2, h || w || 2, c]); }
  function spark(x, y, r, c) {
    const px = Math.round(x * Z + OX), py = Math.round(y * Z + OY), k = Math.round(r * Z), w = hex("#ffffff");
    post.push([px - 1, py - 1, 3, 3, w]);
    for (let i = 2; i <= k; i++) {
      const col = i <= k / 2 ? w : c, t = i <= k / 2 ? 2 : 1;
      post.push([px - i, py, 1, t, col], [px + i, py, 1, t, col], [px, py - i, t, 1, col], [px, py + i, t, 1, col]);
    }
    post.push([px - 2, py - 2, 1, 1, c], [px + 2, py - 2, 1, 1, c], [px - 2, py + 2, 1, 1, c], [px + 2, py + 2, 1, 1, c]);
  }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i + S] || fb[i - 1] || fb[i + 1];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const p of post) {
      for (let v = 0; v < p[3]; v++) for (let u = 0; u < p[2]; u++) {
        const x = p[0] + u, y = p[1] + v;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = p[4];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const WH = hex("#ffffff"), INK = hex("#251728");

  const WOOD = R("2c100c 4a1f16 7a3820 a9562a d07f3c f0ad5c ffd694");
  const BRASS = R("5c340c 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const DISC = R("10163c 1c2450 2c387c 3c4c98 6070bc");
  const LITM = R("8c845c c0b484 e8dcac fff4cc ffffff");
  const DARKM = R("100c1c 1c1830 34304c 4c4868 68648c");
  const SUN = R("ff7c20 ff9c32 ffcb3d ffe466 fff8c0 ffffff");
  const stand = layer(() => {
    part(() => ell(34, 57, 19.4, 5.6, (nx, ny, nz, lx, ly, x, y) => pick(WOOD, 0.34 - nx * 0.28 + wood(lx, ly) * 0.8, x, y)));
    part(() => {
      ell(34, 55, 19.4, 5.1, (nx, ny, nz, lx, ly, x, y) => pick(WOOD, 0.62 - nx * 0.18 - ny * 0.16 + wood(lx, ly) + (nx * nx + ny * ny > 0.72 ? (ny > 0 ? 0.16 : -0.08) : 0), x, y));
    });
    part(() => {
      cyl(32, 33, 37, 56, BRASS, -0.02, brush);
      ell(34.5, 55.6, 4.6, 1.8, ball(BRASS, 0));
      box(31, 46, 38, 48, 0.5, BRASS, 0.55, brush, 0.6);
    });
    part(() => {
      ell(34, 37.6, 24.2, 13.8, (nx, ny, nz, lx, ly, x, y) => pick(BRASS, 0.34 - nx * 0.3, x, y));
      ell(34, 36, 24.2, 13.8, (nx, ny, nz, lx, ly, x, y) => {
        const d = nx * nx + ny * ny;
        if (d > 0.9) return pick(BRASS, 0.62 - nx * 0.25 - ny * 0.3, x, y);
        return pick(DISC, 0.5 - nx * 0.2 - ny * 0.2 + (vn(lx * 0.4, ly * 0.6) - 0.5) * 0.2, x, y);
      });
    });
    for (let t = 0; t < TAU; t += 0.022) { const x = 34 + 20.4 * Math.cos(t), y = 35.6 + 11.2 * Math.sin(t); line(x, y, x, y, DISC[11], 1); }
    for (let i = 0; i < 16; i++) { const t = i * TAU / 16 + 0.2, x = 34 + 17 * Math.cos(t), y = 35.6 + 9.2 * Math.sin(t); line(x - 0.4, y, x + 0.4, y, DISC[9], 1); line(x, y - 0.4, x, y + 0.4, DISC[9], 1); }
  });
  function render(f, a) {
    blit(stand);
    const balls = [];
    for (let i = 0; i < 8; i++) {
      const t = a + i * TAU / 8 + Math.PI / 2;
      balls.push({ t, x: 34 + 24 * Math.cos(t), y: 29 + 18 * Math.sin(t), i });
    }
    balls.sort((p, q) => p.y - q.y);
    const orb = b => {
      const front = Math.sin(b.t), ct = Math.cos(b.t);
      line(34, 36, b.x, b.y + 7, BRASS[4], 3);
      line(34, 35.6, b.x, b.y + 6.6, BRASS[11], 1);
      part(() => {
        cap(b.x, b.y + 4, b.x, b.y + 8, 1.2, 1.6, ball(BRASS, 0.04));
        ell(b.x, b.y + 8, 2.3, 1, ball(BRASS, 0.04));
      });
      part(() => {
        const r = 4.7 + front * 0.4;
        ell(b.x, b.y, r, r, (nx, ny, nz, lx, ly, x, y) => {
          const l = -nx * ct - nz * front;
          const cr = vn(nx * 2.6 + 5, ny * 2.6 + b.i) > 0.68 ? -0.16 : (vn(nx * 6, ny * 6 + 3) > 0.74 ? -0.08 : 0);
          if (l > 0.02) return pick(LITM, l * 0.45 + 0.46 - ny * 0.28 + cr, x, y);
          return pick(DARKM, 0.5 - nx * 0.28 - ny * 0.38 + cr * 0.6, x, y);
        });
        dot(b.x - r * 0.5, b.y - r * 0.55, ct > 0.3 && front < 0.6 ? WH : DARKM[12], 2);
      });
    };
    balls.filter(b => b.y < 30).forEach(orb);
    const glow = Math.floor(f / 4) % 2;
    for (let k = 0; k < 8; k++) {
      const t = k * TAU / 8 + 0.39, c = Math.cos(t), s = Math.sin(t);
      line(34 + 8.6 * c, 29 + 8.6 * s, 34 + (10.6 + glow) * c, 29 + (10.6 + glow) * s, BRASS[9], 2);
      dot(34 + 8.4 * c, 29 + 8.4 * s, BRASS[13], 2);
    }
    part(() => {
      ell(34, 29, 6.6, 6.6, (nx, ny, nz, lx, ly, x, y) => pick(SUN, nz * 0.72 + 0.14 - nx * 0.14 - ny * 0.2 + glow * 0.05, x, y));
      box(31, 35, 38, 38.4, 0.5, BRASS, 0.55, brush, 0.8);
      for (let k = 0; k < 3; k++) line(31.4, 35.8 + k, 37.6, 35.8 + k, BRASS[3], 1);
      dot(31, 25.6, WH, 4, 3);
    }, hex("#a85a10"));
    balls.filter(b => b.y >= 30).forEach(orb);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    render(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return moon_phase_model_hi;
},
function(){
const blood_collection_tubes_hi = (() => {
  // 採血管スタンド　12fps・48コマ
  const Z = 2.38;
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), tmp = new Uint32Array(S * S);
  const post = [];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const OX = 82 - 34 * Z, OY = 82 - 34 * Z;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // 色の並びを多段階の階調に展開する
  function R(list, steps) {
    const src = list.split(" ").map(h => hex("#" + h)), n = steps || src.length * 3 - 2, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.75);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 質感: 木目・石肌・金属の筋・織り目
  function wood(lx, ly) {
    const w = vn(lx * 0.16, ly * 0.45) * 5;
    return Math.sin(ly * 3.1 + w * 2.2) * 0.07 + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.16;
  }
  function stone(lx, ly) { const h = h2(lx * 2.4, ly * 2.4); return (fbm(lx * 0.45, ly * 0.45) - 0.5) * 0.28 + (h > 0.93 ? -0.1 : h < 0.05 ? 0.1 : 0); }
  function brush(lx, ly) { return (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.16; }
  function weave(x, y) { return ((x + y * 2) & 3) === 0 ? -0.08 : ((x * 2 + y) & 3) === 1 ? 0.05 : 0; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function mark(xa, ya, xb, yb) { if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb; }
  // 多角形（走査線塗り）。fn(lx,ly,x,y)
  function poly(p, fn) {
    const q = p.map(v => [v[0] * Z + OX, v[1] * Z + OY]);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); c = Math.min(c, v[0]); d = Math.max(d, v[0]); }
    const ya = Math.max(0, Math.floor(a)), yb = Math.min(S - 1, Math.ceil(b)), isC = typeof fn === "number";
    mark(Math.max(0, Math.floor(c)), ya, Math.min(S - 1, Math.ceil(d)), yb);
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] <= yc) !== (v[1] <= yc)) xs.push(u[0] + (v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 1, Math.ceil(xs[k + 1] - 0.5) - 1);
        for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= e; x++) {
          const col = isC ? fn : fn((x + 0.5 - OX) / Z, (yc - OY) / Z, x, y);
          if (col) tgt[y * S + x] = col;
        }
      }
    }
  }
  // 楕円。fn(nx,ny,nz,lx,ly,x,y)
  function ell(cx, cy, rx, ry, fn) {
    const px = cx * Z + OX, py = cy * Z + OY, ax = rx * Z, ay = ry * Z, isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(px - ax)), xb = Math.min(S - 1, Math.ceil(px + ax));
    const ya = Math.max(0, Math.floor(py - ay)), yb = Math.min(S - 1, Math.ceil(py + ay));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const col = isC ? fn : fn(nx, ny, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 太さが変わる棒。fn(nx,ny,nz,lx,ly,x,y,t,s)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const q0 = r0 * Z, q1 = r1 * Z, m = Math.max(q0, q1), isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(Math.min(ax, ax + dx) - m)), xb = Math.min(S - 1, Math.ceil(Math.max(ax, ax + dx) + m));
    const ya = Math.max(0, Math.floor(Math.min(ay, ay + dy) - m)), yb = Math.min(S - 1, Math.ceil(Math.max(ay, ay + dy) + m));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ex = x + 0.5 - ax, ey = y + 0.5 - ay;
        let t = (ex * dx + ey * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ex - t * dx, v = ey - t * dy, r = q0 + (q1 - q0) * t, d = (u * u + v * v) / (r * r);
        if (d > 1) continue;
        const col = isC ? fn : fn(u / r, v / r, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y, t, (ey * dx - ex * dy) / len / r);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 曲がった管。pts=[x,y,半径] の列。fn(nx,ny,nz,u,side,lx,ly,x,y)
  const near = new Float32Array(S * S), nearI = new Int16Array(S * S);
  function tube(pts, fn) {
    const q = pts.map(p => [p[0] * Z + OX, p[1] * Z + OY, p[2] * Z]);
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of q) {
      xa = Math.min(xa, Math.max(0, Math.floor(p[0] - p[2]))); xb = Math.max(xb, Math.min(S - 1, Math.ceil(p[0] + p[2])));
      ya = Math.min(ya, Math.max(0, Math.floor(p[1] - p[2]))); yb = Math.max(yb, Math.min(S - 1, Math.ceil(p[1] + p[2])));
    }
    for (let y = ya; y <= yb; y++) near.fill(2, y * S + xa, y * S + xb + 1);
    for (let k = 0; k < q.length; k++) {
      const p = q[k], r = p[2];
      for (let y = Math.max(0, Math.floor(p[1] - r)); y <= Math.min(S - 1, Math.ceil(p[1] + r)); y++)
        for (let x = Math.max(0, Math.floor(p[0] - r)); x <= Math.min(S - 1, Math.ceil(p[0] + r)); x++) {
          const u = x + 0.5 - p[0], v = y + 0.5 - p[1], d = (u * u + v * v) / (r * r), i = y * S + x;
          if (d <= 1 && d < near[i]) { near[i] = d; nearI[i] = k; }
        }
    }
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, d = near[i];
      if (d > 1) continue;
      const k = nearI[i], p = q[k], m = q[Math.max(0, k - 1)], n = q[Math.min(q.length - 1, k + 1)];
      const nx = (x + 0.5 - p[0]) / p[2], ny = (y + 0.5 - p[1]) / p[2], tx = n[0] - m[0], ty = n[1] - m[1];
      const col = typeof fn === "number" ? fn : fn(nx, ny, Math.sqrt(1 - d), k /(q.length - 1), (ny * tx - nx * ty) / (Math.hypot(tx, ty) || 1), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (col) tgt[i] = col;
    }
  }
  // 面取りした角丸の板
  function box(x0, y0, x1, y1, rad, rp, base, tex, bw) {
    const b = bw === undefined ? 1 : bw;
    const xa = Math.max(0, Math.round(x0 * Z + OX)), xb = Math.min(S - 1, Math.round(x1 * Z + OX) - 1);
    const ya = Math.max(0, Math.round(y0 * Z + OY)), yb = Math.min(S - 1, Math.round(y1 * Z + OY) - 1);
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z, qy = Math.max(y0 + rad - ly, ly - y1 + rad, 0);
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / Z, qx = Math.max(x0 + rad - lx, lx - x1 + rad, 0);
        if (qx * qx + qy * qy > rad * rad) continue;
        let v = base;
        if (ly < y0 + b) v += 0.24; else if (ly > y1 - b) v -= 0.25;
        if (lx < x0 + b) v += 0.15; else if (lx > x1 - b) v -= 0.2;
        v += 0.1 - 0.1 * ((lx - x0) / (x1 - x0) + (ly - y0) / (y1 - y0));
        if (tex) v += tex(lx, ly, x, y);
        tgt[y * S + x] = pick(rp, v, x, y);
      }
    }
  }
  // 縦向きの円柱
  function cyl(x0, y0, x1, y1, rp, bias, tex) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    box(x0, y0, x1, y1, 0, rp, 0, (lx, ly, x, y) => {
      const n = cl((lx - cx) / hw, -1, 1), s = Math.abs(n + 0.45) < 0.14 ? 0.2 : 0;
      return Math.sqrt(1 - n * n * 0.85) * 0.72 - n * 0.3 + 0.06 + s + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0) - 0.05;
    }, 0);
  }
  // よくある陰影
  function ball(rp, bias, tex) {
    return (nx, ny, nz, lx, ly, x, y) => pick(rp, lt(nx, ny, nz) + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function flat(rp, v, tex) { return (lx, ly, x, y) => pick(rp, v + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, bx = x1 * Z + OX, by = y1 * Z + OY, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - k / 2), y = Math.round(ay + (by - ay) * i / n - k / 2);
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
        const X = x + u, Y = y + v;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c;
      }
    }
    mark(Math.max(0, Math.floor(Math.min(ax, bx)) - k), Math.max(0, Math.floor(Math.min(ay, by)) - k), Math.min(S - 1, Math.ceil(Math.max(ax, bx)) + k), Math.min(S - 1, Math.ceil(Math.max(ay, by)) + k));
  }
  function ink(c) { return pack(20 + (c & 255) * 0.25, 10 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.24); }
  // 別バッファの絵を輪郭つきで重ねる
  function merge(src, dst, xa, ya, xb, yb, dx, dy, edge) {
    for (let y = Math.max(0, ya - 1); y <= Math.min(S - 1, yb + 1); y++) {
      const ty = y + dy;
      if (ty < 1 || ty >= S - 1) continue;
      for (let x = Math.max(0, xa - 1); x <= Math.min(S - 1, xb + 1); x++) {
        const tx = x + dx;
        if (tx < 1 || tx >= S - 1) continue;
        const i = y * S + x, j = ty * S + tx, c = src[i];
        if (c) dst[j] = c;
        else if (edge !== 0 && dst[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[j] = edge || ink(n);
        }
      }
    }
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, edge) {
    const base = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    tgt = base;
    if (bx1 < 0) return;
    const xa = bx0, ya = by0, xb = bx1, yb = by1;
    merge(tmp, base, xa, ya, xb, yb, 0, 0, edge);
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 動かない部分は最初に一度だけ描いておく
  function layer(fn) {
    const d = new Uint32Array(S * S), base = tgt;
    tgt = d; fn(); tgt = base;
    let xa = S, ya = S, xb = -1, yb = -1;
    for (let i = 0; i < S * S; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
    }
    return { d, xa, ya, xb, yb };
  }
  function blit(L, dx, dy, edge) { merge(L.d, tgt, L.xa, L.ya, L.xb, L.yb, dx || 0, dy || 0, edge); }
  // 輪郭の上に置く光や粒
  function dot(x, y, c, w, h) { post.push([Math.round(x * Z + OX), Math.round(y * Z + OY), w || 2, h || w || 2, c]); }
  function spark(x, y, r, c) {
    const px = Math.round(x * Z + OX), py = Math.round(y * Z + OY), k = Math.round(r * Z), w = hex("#ffffff");
    post.push([px - 1, py - 1, 3, 3, w]);
    for (let i = 2; i <= k; i++) {
      const col = i <= k / 2 ? w : c, t = i <= k / 2 ? 2 : 1;
      post.push([px - i, py, 1, t, col], [px + i, py, 1, t, col], [px, py - i, t, 1, col], [px, py + i, t, 1, col]);
    }
    post.push([px - 2, py - 2, 1, 1, c], [px + 2, py - 2, 1, 1, c], [px - 2, py + 2, 1, 1, c], [px + 2, py + 2, 1, 1, c]);
  }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i + S] || fb[i - 1] || fb[i + 1];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const p of post) {
      for (let v = 0; v < p[3]; v++) for (let u = 0; u < p[2]; u++) {
        const x = p[0] + u, y = p[1] + v;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = p[4];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const WH = hex("#ffffff"), INK = hex("#251728");

  const WHITE = R("646c94 8c98bc bcc8e0 e4ecf8 f4f8ff ffffff");
  const CAPS = [R("40063a 6c0c58 a81c84 e040ac ff94d8 ffd8f0"), R("06341f 0c5c38 189854 34cc74 98f4b4 e0fce8"), R("0a1c58 14308c 2458cc 3c8cf4 a0d4ff e0f2ff")];
  CAPS.push(CAPS[0]);
  const GLASS = R("5c80a8 8cb0d0 bcdcf0 e0f4ff ffffff");
  const BLOOD = R("340410 5c0818 8c0c24 b81830 e03c48 ff7c70");
  const LABEL = R("bcc4dc e0e8f8 ffffff");
  const xs = [16, 28, 40, 52];
  function tube(cx, cy, ang, c, slosh) {
    const ux = Math.sin(ang), uy = -Math.cos(ang), px = -uy, py = ux;
    const P = (s, q) => [cx + ux * s + px * (q || 0), cy + uy * s + py * (q || 0)];
    const across = (x, y) => (x - cx) * px + (y - cy) * py;
    const tint = (rp, b) => (nx, ny, nz, lx, ly, x, y) => {
      const n = across(lx, ly) / 3.6;
      return pick(rp, b + Math.sqrt(Math.max(0, 1 - n * n)) * 0.5 - n * 0.28, x, y);
    };
    part(() => {
      cap(...P(-15), ...P(12), 3.6, 3.6, tint(GLASS, 0.3));
      cap(...P(-15), ...P(-1 + slosh), 2.7, 2.7, tint(BLOOD, 0.22));
      line(...P(1.2 + slosh, -2), ...P(1.2 + slosh, 2), BLOOD[11], 1);
      poly([P(2.6, -2.9), P(9, -2.9), P(9, 2.9), P(2.6, 2.9)], (lx, ly, x, y) => pick(LABEL, 0.8 - across(lx, ly) * 0.14, x, y));
      for (const [s, l] of [[7.4, 2.2], [6, 1.4], [4.4, 2]]) line(...P(s, -2), ...P(s, -2 + l * 1.4), hex("#4c5878"), 1);
      line(...P(-12, -2.2), ...P(1, -2.2), GLASS[12], 2);
      line(...P(10, -2.2), ...P(11.4, -2.2), WH, 2);
      line(...P(-10, 2.3), ...P(-4, 2.3), BLOOD[13], 1);
      cap(...P(13), ...P(17.6), 4.3, 4.3, tint(c, 0.22));
      for (let q = -3; q <= 3; q += 1.5) line(...P(12.6, q), ...P(17, q), q < 0 ? c[11] : c[5], 1);
      line(...P(12.4, -3.6), ...P(12.4, 3.6), c[2], 2);
      ell(...P(18.6), 2.6, 1.4, ball(c, 0.16));
    });
  }
  const back = layer(() => {
    part(() => {
      box(7, 36, 61, 42, 1, WHITE, 0.55, null, 1);
      for (const x of [8, 57]) box(x, 38, x + 4, 58, 0.6, WHITE, 0.45, null, 0.8);
      for (const x of xs) ell(x, 37.6, 4.6, 1.5, WHITE[3]);
    });
  });
  const front = layer(() => {
    part(() => {
      box(6, 45, 62, 53, 1.2, WHITE, 0.66, (lx, ly) => (ly > 50 ? -0.08 : 0), 1.2);
      for (const x of xs) { ell(x, 46.8, 4.6, 1.3, WHITE[3]); ell(x, 47.2, 3.6, 0.7, WHITE[1]); }
      box(9, 49.8, 59, 51.2, 0.3, CAPS[2], 0.6, null, 0.4);
    });
    part(() => {
      box(6, 56, 62, 61, 1.2, WHITE, 0.55, null, 1.2);
      for (let x = 12; x < 60; x += 11) { ell(x, 58.6, 0.8, 0.8, WHITE[3]); dot(x - 0.4, 58.2, WH, 1, 1); }
    });
  });
  function render(f, a) {
    blit(back);
    let lift = 0, ang = 0;
    if (f >= 6 && f < 14) lift = (f - 6) / 8;
    else if (f >= 14 && f < 38) { lift = 1; ang = 0.7 * Math.sin((f - 14) / 24 * TAU * 2); }
    else if (f >= 38 && f < 46) lift = 1 - (f - 38) / 8;
    [0, 2, 3].forEach(i => tube(xs[i], 36, 0, CAPS[i], 0));
    tube(xs[1] + ang * 2, 36 - Math.round(lift * 12), ang, CAPS[1], Math.sin(a * 6) * lift);
    blit(front, 0, 0);
    if (f >= 16 && f < 36 && f % 8 < 5) { spark(10, 14, f % 8 < 3 ? 2.4 : 1.6, CAPS[1][12]); spark(47, 10, 1.4, CAPS[1][12]); }
    else if (f % 24 < 8) spark(58, 28, f % 24 < 4 ? 2.4 : 1.6, CAPS[2][12]);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    render(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return blood_collection_tubes_hi;
},
function(){
const cochlea_inner_ear_hi = (() => {
  // 内耳のうずまき管　12fps・48コマ
  const Z = 2.38;
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), tmp = new Uint32Array(S * S);
  const post = [];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const OX = 82 - 34 * Z, OY = 82 - 34 * Z;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // 色の並びを多段階の階調に展開する
  function R(list, steps) {
    const src = list.split(" ").map(h => hex("#" + h)), n = steps || src.length * 3 - 2, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.75);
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
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 質感: 木目・石肌・金属の筋・織り目
  function wood(lx, ly) {
    const w = vn(lx * 0.16, ly * 0.45) * 5;
    return Math.sin(ly * 3.1 + w * 2.2) * 0.07 + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.16;
  }
  function stone(lx, ly) { const h = h2(lx * 2.4, ly * 2.4); return (fbm(lx * 0.45, ly * 0.45) - 0.5) * 0.28 + (h > 0.93 ? -0.1 : h < 0.05 ? 0.1 : 0); }
  function brush(lx, ly) { return (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.16; }
  function weave(x, y) { return ((x + y * 2) & 3) === 0 ? -0.08 : ((x * 2 + y) & 3) === 1 ? 0.05 : 0; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function mark(xa, ya, xb, yb) { if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb; }
  // 多角形（走査線塗り）。fn(lx,ly,x,y)
  function poly(p, fn) {
    const q = p.map(v => [v[0] * Z + OX, v[1] * Z + OY]);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); c = Math.min(c, v[0]); d = Math.max(d, v[0]); }
    const ya = Math.max(0, Math.floor(a)), yb = Math.min(S - 1, Math.ceil(b)), isC = typeof fn === "number";
    mark(Math.max(0, Math.floor(c)), ya, Math.min(S - 1, Math.ceil(d)), yb);
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] <= yc) !== (v[1] <= yc)) xs.push(u[0] + (v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 1, Math.ceil(xs[k + 1] - 0.5) - 1);
        for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= e; x++) {
          const col = isC ? fn : fn((x + 0.5 - OX) / Z, (yc - OY) / Z, x, y);
          if (col) tgt[y * S + x] = col;
        }
      }
    }
  }
  // 楕円。fn(nx,ny,nz,lx,ly,x,y)
  function ell(cx, cy, rx, ry, fn) {
    const px = cx * Z + OX, py = cy * Z + OY, ax = rx * Z, ay = ry * Z, isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(px - ax)), xb = Math.min(S - 1, Math.ceil(px + ax));
    const ya = Math.max(0, Math.floor(py - ay)), yb = Math.min(S - 1, Math.ceil(py + ay));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const col = isC ? fn : fn(nx, ny, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 太さが変わる棒。fn(nx,ny,nz,lx,ly,x,y,t,s)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const q0 = r0 * Z, q1 = r1 * Z, m = Math.max(q0, q1), isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(Math.min(ax, ax + dx) - m)), xb = Math.min(S - 1, Math.ceil(Math.max(ax, ax + dx) + m));
    const ya = Math.max(0, Math.floor(Math.min(ay, ay + dy) - m)), yb = Math.min(S - 1, Math.ceil(Math.max(ay, ay + dy) + m));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ex = x + 0.5 - ax, ey = y + 0.5 - ay;
        let t = (ex * dx + ey * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ex - t * dx, v = ey - t * dy, r = q0 + (q1 - q0) * t, d = (u * u + v * v) / (r * r);
        if (d > 1) continue;
        const col = isC ? fn : fn(u / r, v / r, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y, t, (ey * dx - ex * dy) / len / r);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 曲がった管。pts=[x,y,半径] の列。fn(nx,ny,nz,u,side,lx,ly,x,y)
  const near = new Float32Array(S * S), nearI = new Int16Array(S * S);
  function tube(pts, fn) {
    const q = pts.map(p => [p[0] * Z + OX, p[1] * Z + OY, p[2] * Z]);
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of q) {
      xa = Math.min(xa, Math.max(0, Math.floor(p[0] - p[2]))); xb = Math.max(xb, Math.min(S - 1, Math.ceil(p[0] + p[2])));
      ya = Math.min(ya, Math.max(0, Math.floor(p[1] - p[2]))); yb = Math.max(yb, Math.min(S - 1, Math.ceil(p[1] + p[2])));
    }
    for (let y = ya; y <= yb; y++) near.fill(2, y * S + xa, y * S + xb + 1);
    for (let k = 0; k < q.length; k++) {
      const p = q[k], r = p[2];
      for (let y = Math.max(0, Math.floor(p[1] - r)); y <= Math.min(S - 1, Math.ceil(p[1] + r)); y++)
        for (let x = Math.max(0, Math.floor(p[0] - r)); x <= Math.min(S - 1, Math.ceil(p[0] + r)); x++) {
          const u = x + 0.5 - p[0], v = y + 0.5 - p[1], d = (u * u + v * v) / (r * r), i = y * S + x;
          if (d <= 1 && d < near[i]) { near[i] = d; nearI[i] = k; }
        }
    }
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, d = near[i];
      if (d > 1) continue;
      const k = nearI[i], p = q[k], m = q[Math.max(0, k - 1)], n = q[Math.min(q.length - 1, k + 1)];
      const nx = (x + 0.5 - p[0]) / p[2], ny = (y + 0.5 - p[1]) / p[2], tx = n[0] - m[0], ty = n[1] - m[1];
      const col = typeof fn === "number" ? fn : fn(nx, ny, Math.sqrt(1 - d), k /(q.length - 1), (ny * tx - nx * ty) / (Math.hypot(tx, ty) || 1), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (col) tgt[i] = col;
    }
  }
  // 面取りした角丸の板
  function box(x0, y0, x1, y1, rad, rp, base, tex, bw) {
    const b = bw === undefined ? 1 : bw;
    const xa = Math.max(0, Math.round(x0 * Z + OX)), xb = Math.min(S - 1, Math.round(x1 * Z + OX) - 1);
    const ya = Math.max(0, Math.round(y0 * Z + OY)), yb = Math.min(S - 1, Math.round(y1 * Z + OY) - 1);
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z, qy = Math.max(y0 + rad - ly, ly - y1 + rad, 0);
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / Z, qx = Math.max(x0 + rad - lx, lx - x1 + rad, 0);
        if (qx * qx + qy * qy > rad * rad) continue;
        let v = base;
        if (ly < y0 + b) v += 0.24; else if (ly > y1 - b) v -= 0.25;
        if (lx < x0 + b) v += 0.15; else if (lx > x1 - b) v -= 0.2;
        v += 0.1 - 0.1 * ((lx - x0) / (x1 - x0) + (ly - y0) / (y1 - y0));
        if (tex) v += tex(lx, ly, x, y);
        tgt[y * S + x] = pick(rp, v, x, y);
      }
    }
  }
  // 縦向きの円柱
  function cyl(x0, y0, x1, y1, rp, bias, tex) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    box(x0, y0, x1, y1, 0, rp, 0, (lx, ly, x, y) => {
      const n = cl((lx - cx) / hw, -1, 1), s = Math.abs(n + 0.45) < 0.14 ? 0.2 : 0;
      return Math.sqrt(1 - n * n * 0.85) * 0.72 - n * 0.3 + 0.06 + s + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0) - 0.05;
    }, 0);
  }
  // よくある陰影
  function ball(rp, bias, tex) {
    return (nx, ny, nz, lx, ly, x, y) => pick(rp, lt(nx, ny, nz) + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function flat(rp, v, tex) { return (lx, ly, x, y) => pick(rp, v + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, bx = x1 * Z + OX, by = y1 * Z + OY, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - k / 2), y = Math.round(ay + (by - ay) * i / n - k / 2);
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
        const X = x + u, Y = y + v;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c;
      }
    }
    mark(Math.max(0, Math.floor(Math.min(ax, bx)) - k), Math.max(0, Math.floor(Math.min(ay, by)) - k), Math.min(S - 1, Math.ceil(Math.max(ax, bx)) + k), Math.min(S - 1, Math.ceil(Math.max(ay, by)) + k));
  }
  function ink(c) { return pack(20 + (c & 255) * 0.25, 10 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.24); }
  // 別バッファの絵を輪郭つきで重ねる
  function merge(src, dst, xa, ya, xb, yb, dx, dy, edge) {
    for (let y = Math.max(0, ya - 1); y <= Math.min(S - 1, yb + 1); y++) {
      const ty = y + dy;
      if (ty < 1 || ty >= S - 1) continue;
      for (let x = Math.max(0, xa - 1); x <= Math.min(S - 1, xb + 1); x++) {
        const tx = x + dx;
        if (tx < 1 || tx >= S - 1) continue;
        const i = y * S + x, j = ty * S + tx, c = src[i];
        if (c) dst[j] = c;
        else if (edge !== 0 && dst[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[j] = edge || ink(n);
        }
      }
    }
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, edge) {
    const base = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    tgt = base;
    if (bx1 < 0) return;
    const xa = bx0, ya = by0, xb = bx1, yb = by1;
    merge(tmp, base, xa, ya, xb, yb, 0, 0, edge);
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 動かない部分は最初に一度だけ描いておく
  function layer(fn) {
    const d = new Uint32Array(S * S), base = tgt;
    tgt = d; fn(); tgt = base;
    let xa = S, ya = S, xb = -1, yb = -1;
    for (let i = 0; i < S * S; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
    }
    return { d, xa, ya, xb, yb };
  }
  function blit(L, dx, dy, edge) { merge(L.d, tgt, L.xa, L.ya, L.xb, L.yb, dx || 0, dy || 0, edge); }
  // 輪郭の上に置く光や粒
  function dot(x, y, c, w, h) { post.push([Math.round(x * Z + OX), Math.round(y * Z + OY), w || 2, h || w || 2, c]); }
  function spark(x, y, r, c) {
    const px = Math.round(x * Z + OX), py = Math.round(y * Z + OY), k = Math.round(r * Z), w = hex("#ffffff");
    post.push([px - 1, py - 1, 3, 3, w]);
    for (let i = 2; i <= k; i++) {
      const col = i <= k / 2 ? w : c, t = i <= k / 2 ? 2 : 1;
      post.push([px - i, py, 1, t, col], [px + i, py, 1, t, col], [px, py - i, t, 1, col], [px, py + i, t, 1, col]);
    }
    post.push([px - 2, py - 2, 1, 1, c], [px + 2, py - 2, 1, 1, c], [px - 2, py + 2, 1, 1, c], [px + 2, py + 2, 1, 1, c]);
  }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i + S] || fb[i - 1] || fb[i + 1];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const p of post) {
      for (let v = 0; v < p[3]; v++) for (let u = 0; u < p[2]; u++) {
        const x = p[0] + u, y = p[1] + v;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = p[4];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const WH = hex("#ffffff"), INK = hex("#251728");

  const PINK = R("5c1c38 8c3454 bc5474 e47c94 ffa8b4 ffd4d4 fff0ee");
  const GLOW = R("ffa030 ffcb3d fff09a ffffff");
  const C = [41, 40];
  const sp = u => {
    const r = 17 - 15 * u, t = Math.PI * 0.95 + u * TAU * 2.35;
    return [C[0] + r * Math.cos(t) + u * 0.5, C[1] + r * Math.sin(t) * 0.93];
  };
  const flesh = (lx, ly) => (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.14 + (h2(lx * 2.4, ly * 2.4) > 0.94 ? 0.1 : 0);
  const organ = layer(() => {
    const ring = (cx, cy, rx, ry, rot) => part(() => {
      const pts = [];
      for (let i = 0; i <= 120; i++) {
        const t = i / 120 * TAU, u = rx * Math.cos(t), v = ry * Math.sin(t);
        pts.push([cx + u * Math.cos(rot) - v * Math.sin(rot), cy + u * Math.sin(rot) + v * Math.cos(rot), 2.4]);
      }
      tube(pts, (nx, ny, nz, u, side, lx, ly, x, y) => pick(PINK, lt(nx, ny, nz) * 0.86 + 0.08 + flesh(lx, ly), x, y));
    });
    ring(19, 17, 7, 10, -0.2);
    ring(14, 29, 8.5, 6, 0.1);
    ring(29, 20, 9, 6, 0.6);
    part(() => {
      cap(24, 34, 36, 42, 5.5, 5.5, ball(PINK, -0.02, flesh));
      ell(24, 32, 8, 8, ball(PINK, 0, flesh));
    });
    for (const [x, y] of [[21, 13], [12, 28], [30, 19]]) ell(x, y, 1.5, 1.5, ball(PINK, 0.06));
    part(() => ell(C[0] + 1, C[1] + 1, 20.2, 19.2, ball(PINK, -0.04, flesh)));
    const pts = [];
    for (let i = 0; i <= 200; i++) { const u = i / 200, p = sp(u); pts.push([p[0], p[1], 4.7 * (1 - u * 0.62)]); }
    tube(pts, (nx, ny, nz, u, side, lx, ly, x, y) => {
      const rib = Math.sin(u * 120) > 0.82 ? -0.09 : 0;
      return pick(PINK, lt(nx, ny, nz) * 0.78 + 0.22 + rib + flesh(lx, ly), x, y);
    });
    for (let i = 0; i <= 700; i++) {
      const u = i / 700, r = 17 - 15 * u - 4.1 * (1 - u * 0.6), t = Math.PI * 0.95 + u * TAU * 2.35;
      if (r > 0.5) {
        const x = C[0] + r * Math.cos(t), y = C[1] + r * Math.sin(t) * 0.93;
        line(x, y, x, y, PINK[3], u < 0.6 ? 2 : 1);
      }
    }
    for (let i = 0; i <= 160; i++) { const t = Math.PI * 0.9 + i / 160 * Math.PI * 0.75, x = C[0] + 1 + 18.6 * Math.cos(t), y = C[1] + 1 + 17.6 * Math.sin(t); line(x, y, x, y, PINK[16], 1); }
  });
  function render(f, a) {
    blit(organ);
    for (let k = 0; k < 3; k++) {
      const u = (f / 48 + k / 3) % 1;
      for (let j = 6; j >= 1; j--) {
        const q = u - j * 0.012;
        if (q < 0) continue;
        const p = sp(q);
        ell(p[0], p[1], 1.7 - j * 0.14, 1.7 - j * 0.14, j < 3 ? GLOW[5] : j < 5 ? GLOW[2] : hex("#ff8c48"));
      }
      const p = sp(u);
      part(() => ell(p[0], p[1], 2.6, 2.6, (nx, ny, nz, lx, ly, x, y) => pick(GLOW, nz * 1.05, x, y)), GLOW[0]);
      spark(p[0], p[1], 3.2, GLOW[6]);
    }
    for (let k = 0; k < 3; k++) {
      const on = Math.floor(f / 4) % 3 === k, x = 7 + k * 4;
      part(() => {
        const pts = [];
        for (let i = 0; i <= 30; i++) { const s = i / 30; pts.push([x + 2.6 * Math.sin(s * Math.PI), 45 - k + s * 12, 0.75 + (on ? 0.2 : 0)]); }
        tube(pts, on ? hex("#3fa8ff") : hex("#90a8d0"));
      }, on ? hex("#1c5cb0") : hex("#4c5c84"));
      line(x + 2.4, 49 - k, x + 2.4, 52 - k, on ? hex("#c8ecff") : hex("#c4d4ec"), 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    render(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return cochlea_inner_ear_hi;
}
]);
