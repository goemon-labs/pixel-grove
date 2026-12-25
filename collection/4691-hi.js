window.pixelBatch("4691-hi",[
function(){
const go_kart_ride_hi = (() => {
  // 遊園地ゴーカート　12fps・48コマ
  const Z = 2.3;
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

  const RED = R("4c0414 7c0c20 b81830 e83438 ff6a58 ffb09c");
  const BLUE = R("0c1c60 14308c 2458cc 3c8cf4 90c4ff");
  const WHT = R("8c98bc bcc8e0 e4ecf8 ffffff");
  const DARK = R("08060f 100c1c 1c1830 34304c 54507c 8884ac");
  const YEL = R("6c4404 a06408 dc9c10 ffcc20 ffe470 fff8c4");
  const SKIN = R("b4705c eca880 ffd0a8 ffe8cc");
  const METAL = R("2c3450 4c5878 8c98bc d8e0f0 ffffff");
  function render(f, a) {
    const sh = f % 4 < 2 ? 0 : 1 / 2.3 * 2;
    ell(34, 58, 27, 3, hex("#8890b0"));
    part(() => {
      cap(14, 44 + sh, 11, 9 + sh, 1, 1, ball(METAL, 0.18));
      ell(11, 8.6 + sh, 1.6, 1.6, ball(YEL, 0.1));
    });
    part(() => {
      const top = [], bot = [];
      const wav = x => 1.8 * Math.sin(x * 0.55 - a * 4) * Math.min(1, x / 6);
      for (let x = 0; x <= 18; x += 1) { top.push([11.8 + x, 9 + sh + wav(x)]); bot.push([11.8 + x, 21 + sh + wav(x)]); }
      poly(top.concat(bot.reverse()), (lx, ly, x, y) => {
        const u = lx - 11.8, v = ly - 9 - sh - wav(u);
        const rp = v < 4 ? BLUE : v < 8 ? WHT : RED;
        const fold = Math.cos(u * 0.55 - a * 4) * Math.min(1, u / 6);
        return pick(rp, (v < 4 || v >= 8 ? 0.56 : 0.82) - fold * 0.24 + weave(x, y) * 0.6, x, y);
      });
    });
    part(() => poly([[20, 28 + sh], [23, 26.6 + sh], [27, 27 + sh], [30, 45 + sh], [20, 45 + sh]], (lx, ly, x, y) => pick(DARK, 0.62 - (lx - 24) * 0.06 + ((ly - sh) % 3 < 0.5 ? -0.14 : 0), x, y)));
    part(() => poly([[25, 33 + sh], [30, 31.6 + sh], [35, 33 + sh], [39, 44 + sh], [25, 44 + sh]], (lx, ly, x, y) => pick(BLUE, 0.6 - (lx - 31) * 0.04 - (ly - 38) * 0.02 + weave(x, y), x, y)));
    part(() => {
      ell(31, 26 + sh, 8.6, 8.1, (nx, ny, nz, lx, ly, x, y) => pick(YEL, lt(nx, ny, nz) * 0.8 + 0.16, x, y));
      for (let t = 3.5; t < 5.7; t += 0.03) { const x = 31 + 7 * Math.cos(t), y = 27 + sh + 6.8 * Math.sin(t); line(x, y, x, y, RED[t < 4.6 ? 11 : 8], 3); }
      dot(26, 22 + sh, WH, 4, 3);
    });
    part(() => ell(35.2, 27.2 + sh, 4.6, 4.1, (nx, ny, nz, lx, ly, x, y) => pick(SKIN, lt(nx, ny, nz) * 0.55 + 0.45, x, y)));
    ell(37, 26.4 + sh, 0.9, 1.4, INK); dot(36.4, 25.4 + sh, WH, 2);
    ell(36, 29.6 + sh, 1.2, 0.7, hex("#ff8d8a"));
    line(37.4, 30.4 + sh, 39, 30 + sh, hex("#a84450"), 1);
    part(() => cap(47, 43 + sh, 43, 35 + sh, 1.4, 1.4, ball(METAL, 0)));
    part(() => cap(40, 33 + sh, 45, 38 + sh, 2, 2, ball(DARK, 0.08)));
    part(() => {
      cap(31, 36 + sh, 37, 39 + sh, 2.4, 2, ball(BLUE, 0.1));
      ell(41, 37 + sh, 2.7, 2.7, ball(YEL, 0.06));
      line(40, 37 + sh, 42.6, 36 + sh, YEL[3], 1);
    });
    part(() => {
      poly([[13, 40 + sh], [22, 40 + sh], [25, 46 + sh], [38, 46 + sh], [44, 41 + sh], [50, 41 + sh], [55, 42 + sh], [63, 49 + sh], [62, 52 + sh], [60, 53 + sh], [14, 53 + sh]], (lx, ly, x, y) => pick(RED, 0.6 - (ly - sh - 46) * 0.034 - (lx - 38) * 0.004, x, y));
      line(45, 42.2 + sh, 54.6, 43 + sh, RED[14], 2);
      line(55, 43.4 + sh, 61.6, 49 + sh, RED[12], 1);
      line(14, 41 + sh, 21.6, 41 + sh, RED[14], 2);
      line(25, 46.8 + sh, 39, 46.8 + sh, RED[12], 1);
      line(39, 46.8 + sh, 44.6, 42 + sh, RED[12], 1);
      box(29.6, 48.8 + sh, 45.4, 51.2 + sh, 0.6, WHT, 0.8, null, 0.5);
      ell(52, 47.4 + sh, 2.7, 2.7, ball(WHT, 0.14));
      ell(52, 47.4 + sh, 1.1, 1.1, RED[7]);
      box(60, 47 + sh, 62.2, 50 + sh, 0.6, YEL, 0.85, null, 0.6);
      line(16, 51.6 + sh, 58, 51.6 + sh, RED[3], 2);
    });
    part(() => {
      box(7.6, 47 + sh, 15, 51 + sh, 1, METAL, 0.55, brush, 1);
      ell(8.8, 49 + sh, 1.1, 1.6, DARK[4]);
      for (let k = 0; k < 3; k++) line(10.6 + k * 1.4, 47.8 + sh, 10.6 + k * 1.4, 50.4 + sh, METAL[3], 1);
    });
    const wheel = (x, y, r) => {
      part(() => {
        ell(x, y, r, r, (nx, ny, nz, lx, ly, px, py) => {
          const d = Math.sqrt(nx * nx + ny * ny), t = Math.atan2(ny, nx) - f / 48 * TAU * 8;
          let v = lt(nx, ny, nz) * 0.62 + 0.08;
          if (d > 0.8 && ((t * 16 / TAU % 1) + 1) % 1 < 0.3) v -= 0.24;
          if (Math.abs(d - 0.66) < 0.05) v += 0.2;
          return pick(DARK, v, px, py);
        });
      });
      part(() => ell(x, y, r * 0.48, r * 0.48, ball(WHT, 0.02)));
      for (let k = 0; k < 3; k++) {
        const t = f / 48 * TAU * 8 + k * TAU / 3;
        line(x, y, x + r * 0.4 * Math.cos(t), y + r * 0.4 * Math.sin(t), METAL[3], 2);
        dot(x + (r - 1.6) * Math.cos(t + 0.5) - 0.3, y + (r - 1.6) * Math.sin(t + 0.5) - 0.3, DARK[13], 2);
      }
      ell(x, y, 1.1, 1.1, RED[9]); dot(x - 0.6, y - 0.6, RED[15], 1, 1);
    };
    wheel(20, 50, 9);
    wheel(51, 51, 7.5);
    for (let k = 0; k < 3; k++) {
      const p = (f / 16 + k / 3) % 1;
      const x = 8 - p * 1.5, y = 46 - p * 16, r = 1.5 + p * 2;
      for (let v = -3.2; v <= 3.2; v += 0.42) for (let u = -3.2; u <= 3.2; u += 0.42) {
        const d = u * u + v * v;
        if (d > r * r || x + u < 3) continue;
        if (p > 0.6 && (Math.round((u + v) / 0.42) & 1)) continue;
        dot(x + u, y + v, d > r * r * 0.62 && u + v > 0 ? WHT[2] : u + v < -0.6 ? WH : WHT[6], 1, 1);
      }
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
return go_kart_ride_hi;
},
function(){
const bidet_toilet_seat_hi = (() => {
  // 温水洗浄便座　12fps・48コマ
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

  const W = R("646c94 8c98bc bcc8e0 e4ecf8 f8faff ffffff");
  const PANEL = R("100c1c 201c30 34304c 54507c");
  const WATER = R("1c60b4 2c90e0 62c4ff b8ecff ffffff");
  const body = layer(() => {
    ell(34, 60, 21.4, 2.6, hex("#8890b0"));
    part(() => {
      box(7, 28, 20, 56, 2.4, W, 0.56, null, 1.4);
      line(8.6, 33, 18.6, 33, W[6], 2); line(8.6, 33.8, 18.6, 33.8, W[14], 1);
      box(10.6, 29.4, 16.4, 31.2, 0.8, W, 0.34, null, 0.6);
      line(9, 36, 9, 52, W[15], 2);
    });
    part(() => poly([[24, 46], [44, 46], [42, 49.4], [39.4, 53], [40, 57], [42, 60], [20, 60], [21.4, 56], [22, 52]], (lx, ly, x, y) => pick(W, 0.58 - (lx - 31) * 0.018 - (ly > 57.6 ? 0.12 : 0) + (Math.abs(lx - 27) < 1.2 ? 0.2 : 0), x, y)));
    part(() => {
      poly([[16, 37], [57, 37], [56.4, 40.6], [54.6, 44.4], [51, 47.8], [47, 50], [39, 51.6], [30, 52], [23, 50], [18, 46], [16.4, 42]], (lx, ly, x, y) => pick(W, 0.66 - (lx - 34) * 0.009 - (ly - 43) * 0.034, x, y));
      line(20, 40, 24, 45, WH, 2); line(24, 45, 28, 48, WH, 1);
      line(17, 39.4, 55.6, 39.4, W[7], 1);
    });
    part(() => {
      cap(19, 36, 55, 36, 2.8, 2.8, ball(W, 0.06));
      line(19, 34.6, 54, 34.6, WH, 2);
    });
  });
  function render(f, a) {
    blit(body);
    let o = 1;
    if (f >= 30 && f < 36) o = 1 - (f - 30) / 6;
    else if (f >= 36 && f < 40) o = 0;
    else if (f >= 40) o = (f - 40) / 8;
    if (o > 0.6) {
      for (let x = 23.6; x <= 51.6; x += 0.42) {
        const s = (x + Math.floor(f / 3)) % 4 < 2;
        dot(x, 32.8, hex("#ffb45c"), 1, 2);
        if (s) dot(x, 31.8, hex("#ffe4a0"), 1, 2);
        else if (Math.round(x * 2.34) & 1) dot(x, 32.2, hex("#ffd890"), 1, 1);
      }
      for (let k = 0; k < 4; k++) {
        const p = (f / 24 + k / 4) % 1;
        const x = 29 + k * 7 + Math.sin(p * 6 + k) * 0.6, y = 30 - p * 9;
        dot(x, y, p < 0.5 ? hex("#ffb45c") : hex("#ffd890"), 2, 3);
        dot(x, y - 1, p < 0.5 ? hex("#ffd890") : hex("#ffe4a0"), 2);
        if (p < 0.5) { dot(x - 0.8, y + 0.2, hex("#ffe4a0"), 2); dot(x + 0.9, y + 0.2, hex("#ffe4a0"), 2); }
      }
    }
    const t = -o * 1.72, hx = 20, hy = 33, c = Math.cos(t), s = Math.sin(t);
    part(() => {
      cap(hx, hy, hx + 24 * c, hy + 24 * s, 2.6, 4.2, (nx, ny, nz, lx, ly, x, y, u, side) => pick(W, 0.64 - side * 0.28 + nz * 0.14, x, y));
      line(hx + 4 * c, hy + 4 * s, hx + 21 * c, hy + 21 * s, W[8], 2);
      line(hx + 4 * c - 1.1 * s, hy + 4 * s + 1.1 * c, hx + 21 * c - 2 * s, hy + 21 * s + 2 * c, WH, 1);
      ell(hx + 1, hy - 0.4, 1.6, 1.6, ball(W, -0.14));
    });
    if (o >= 1) {
      for (let i = 0; i <= 100; i++) {
        const u = i / 100, x = 26 + 26 * u, y = 34 - 56 * u * (1 - u) * 0.95;
        const b = (i / 2.5 + 96 - f * 2) % 8;
        if (u > 0.96) continue;
        dot(x, y, b < 3 ? WH : WATER[6], 2, 2);
        dot(x, y + 0.85, b < 2 ? WATER[8] : WATER[3], 2, 1);
      }
      for (let k = 0; k < 6; k++) {
        const y = 31 - ((f + k * 3) % 6);
        dot(47.6 + k * 1.6, y + (k % 2), WATER[8], 2); dot(47.6 + k * 1.6, y + (k % 2) - 0.4, WH, 1, 1);
      }
    }
    part(() => {
      box(41, 39, 63, 48, 1.4, W, 0.66, null, 1);
      box(43, 41, 49.4, 45, 0.5, PANEL, 0.55, null, 0.6);
      const on = f % 12 < 6 ? hex("#98f4b4") : hex("#34cc74");
      box(44, 42, 48.4, 44, 0.2, [on], 0, null, 0);
      line(45, 43, 46, 43, PANEL[2], 1); line(46.8, 42.4, 47.4, 43.4, PANEL[2], 1);
      for (const [x, col, h] of [[52.6, "3c8cf4 a0d4ff 2458cc", 0], [56.6, "ff9c32 ffd08c b85c10", 0], [60.6, "e83438 ff9a8a 9c1420", 0]]) {
        const p = R(col, 3);
        ell(x, 42.6, 1.6, 1.7, (nx, ny) => (ny < -0.35 && nx < 0.3 ? p[1] : ny > 0.45 ? p[2] : p[0]));
      }
      for (let x = 51.4; x < 61; x += 2.4) box(x, 45.4, x + 1.6, 46.8, 0.3, W, 0.34, null, 0.4);
    });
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
return bidet_toilet_seat_hi;
},
function(){
const soy_milk_hi = (() => {
  // できたて豆乳　12fps・48コマ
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

  const MILK = R("a88c5c c8ac78 e4cc98 f6e6bc fff4d8 fffcf0");
  const GLASS = R("5c80a8 8cb0d0 bcdcf0 e0f4ff ffffff");
  const POD = R("0c3c1c 1c5c2c 348c38 60b844 a0dc5c d8f490");
  const BOWL = R("646c94 8c98bc bcc8e0 e4ecf8 ffffff");
  const BEAN = R("7c5418 b8842c dcac48 f8d470 fff0a8");
  const CAPB = R("0c1c60 14308c 2458cc 3c8cf4 a0d4ff");
  const LAB = R("1c5030 2c7c40 3c9c4c 5cbc60 90dc80");
  const still = layer(() => {
    part(() => {
      cyl(16, 12, 27, 23, GLASS, 0.06);
      ell(21.5, 25.4, 10.5, 6.4, ball(GLASS, 0.04));
      cyl(11, 25, 32, 55, GLASS, 0.06);
      ell(21.5, 55, 10.5, 2.4, GLASS[8]);
      cyl(18, 17, 25, 28, MILK, 0.04);
      ell(21.5, 17.2, 3.5, 0.9, MILK[14]);
      ell(21.5, 27.6, 8.5, 3.4, (nx, ny, nz, lx, ly, x, y) => pick(MILK, lt(nx, ny, nz) * 0.6 + 0.4, x, y));
      cyl(13, 27.6, 30, 55, MILK, 0.04);
      line(14.4, 30, 14.4, 52, WH, 3); line(16.2, 32, 16.2, 36, WH, 1);
      line(29.6, 33, 29.6, 50, GLASS[12], 2);
      line(17.2, 13, 17.2, 22, WH, 2);
    });
    part(() => {
      cyl(15, 7, 28, 12.4, CAPB, 0.02);
      ell(21.5, 7.2, 6.5, 1.3, CAPB[10]);
      for (let x = 16.6; x < 27.4; x += 1.7) { line(x, 8.6, x, 11.8, CAPB[2], 1); line(x + 0.45, 8.6, x + 0.45, 11.8, CAPB[9], 1); }
    });
    part(() => {
      cyl(13, 37, 30, 48.4, LAB, 0.06, (lx, ly) => (ly < 38 || ly > 47.4 ? 0.22 : (h2(lx * 2.4, ly * 2.4) - 0.5) * 0.12));
      ell(21.5, 42.6, 4.4, 3.8, ball(MILK, 0.16));
      for (const [x, y] of [[20.2, 41.8], [22.8, 43.6]]) ell(x, y, 1.1, 0.9, ball(BEAN, 0.04));
      cap(22.4, 39.6, 25.4, 38.6, 0.5, 1.1, POD[12]);
    });
    part(() => {
      poly([[30, 40], [63, 40], [62, 45], [60, 49], [57, 52.6], [53, 55], [40, 55], [36, 52.6], [33, 49], [31, 45]], (lx, ly, x, y) => {
        const n = (lx - 46.5) / 16.5;
        return pick(BOWL, 0.74 - n * 0.3 - n * n * 0.18 - (ly - 45) * 0.014, x, y);
      });
      cyl(40, 54.4, 54, 58, BOWL, -0.04);
      line(32.6, 45.8, 60.4, 45.8, hex("#3c8cf4"), 2);
      line(33.4, 47.2, 59.6, 47.2, hex("#2458cc"), 1);
      for (let x = 37; x < 58; x += 5) {
        line(x, 49.4, x + 1.2, 50.8, hex("#3c8cf4"), 2); line(x + 1.2, 50.8, x + 2.4, 49.4, hex("#3c8cf4"), 2);
        dot(x + 0.8, 48.8, hex("#2458cc"), 2);
      }
      line(34.6, 41.6, 36.4, 49, WH, 2);
    });
    part(() => {
      ell(46.5, 40, 16.6, 6.1, (nx, ny, nz, lx, ly, x, y) => pick(BOWL, 0.84 - nx * 0.18 + ny * 0.12, x, y));
      ell(46.5, 40.5, 14.2, 4.6, (nx, ny, nz, lx, ly, x, y) => pick(MILK, (ny < -0.55 ? 0.46 : 0.72) - nx * 0.14 + (vn(lx * 0.45, ly * 0.9) - 0.5) * 0.22, x, y));
    }, BOWL[4]);
  });
  function pod(x0, y0, x1, y1, r, beans) {
    part(() => {
      cap(x0, y0, x1, y1, r, r, ball(POD, -0.02));
      for (const [x, y, rx] of beans) ell(x, y, rx, rx * 0.95, ball(POD, 0.06, (lx, ly) => (h2(lx * 2.4, ly * 2.4) > 0.9 ? 0.14 : 0)));
      line(x0, y0 - 1.6, x1, y1 - 1.6, POD[13], 1);
      cap(x0 - 1.6, y0 - 0.4, x0 - 3, y0 - 2, 0.9, 0.5, POD[5]);
    });
  }
  function render(f, a) {
    blit(still);
    for (let k = 0; k < 3; k++) {
      const n = 11 - k * 2;
      for (let x = 0; x < n; x += 0.42) {
        const y = 38 + k * 2 + Math.sin(x * 0.8 + a * 2 + k * 2) * 0.8;
        line(40 + k * 3 + x, y, 40 + k * 3 + x, y, MILK[15], x > 1 && x < n - 1 ? 2 : 1);
        line(40 + k * 3 + x, y + 0.85, 40 + k * 3 + x, y + 0.85, MILK[5], 1);
      }
    }
    for (let k = 0; k < 3; k++) {
      for (let j = 0; j < 14; j += 0.5) {
        const y = 31 - j - k % 2 * 2;
        const x = 39 + k * 8 + 2 * Math.sin(j * 0.5 - a * 2 + k * 2);
        const s = (j + 48 - f + k * 5) % 16;
        if (s < 10) {
          const w = s > 2 && s < 8 ? 3 : 2;
          dot(x, y, WH, w, 2); dot(x + w / 2.38, y, hex("#c4d0e8"), 1, 2);
        }
      }
    }
    pod(8, 55, 23, 60, 2.6, [[10, 55.5, 3.6], [16, 57.5, 3.6], [22, 59.3, 3.4]]);
    pod(20, 52, 33, 54, 2.4, [[22, 52, 3.2], [27, 52.8, 3.2], [32, 53.6, 3.1]]);
    for (const [x, y] of [[33, 59], [39, 60], [57, 58]]) {
      part(() => ell(x, y, 3.2, 2.8, ball(BEAN, 0.04)));
      dot(x - 1.6, y - 1.6, WH, 2, 2);
      line(x + 0.6, y - 1, x + 1.6, y + 0.4, BEAN[2], 1);
    }
    if (f % 24 < 9) spark(30.6, 12, f % 24 < 5 ? 2.4 : 1.6, hex("#fff09a"));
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
return soy_milk_hi;
},
function(){
const tapestry_wall_hi = (() => {
  // 織りのタペストリー　12fps・48コマ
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
  const RED = R("5c0418 8c0c28 b81830 d8303c f05c50");
  const NAVY = R("101434 1c2450 2c387c 2c448c 4c6cc0");
  const GOLD = R("6c4008 8a5412 cf8d1e ffcb3d fff09a");
  const CREAM = R("c0a87c dcc8a0 fff0cc fffaec");
  const GREEN = R("0c3c1c 1c5c2c 348c38 60b844 a0dc5c");
  const BR = R("7c5c40 a8846c d8bc98");
  const deer = [
    "c.c........", "c.c.c......", ".ccc.......", "..cc.......", ".cccc......",
    "cKcc.......", ".cccc......", "...ccc.....", "...cccccccc", "...ccccccccc",
    "...cccccccc.", "....cc...cc.", "....c.c..c.c", "....c.c..c.c", "...cc....cc."
  ];
  const isDeer = (u, v) => { const r = deer[Math.floor(v - 14)]; return r && u >= 9 ? r[Math.floor(u - 9)] : 0; };
  // 織物の図案（u:0〜44、v:0〜39）。糸目の陰影は後でかける
  const TW = Math.round(44 * 2.36), TH = Math.round(39 * 2.36);
  const cloth = [], tone = new Float32Array(TW * TH);
  for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) {
    const u = (i + 0.5) / 2.36, v = (j + 0.5) / 2.36, k = j * TW + i;
    let rp = RED, t = 0.5;
    if (u < 3 || u > 41 || v < 3 || v > 36) { rp = NAVY; t = (Math.floor(u * 0.8) + Math.floor(v * 0.8)) % 2 ? 0.55 : 0.25; }
    else if (u < 4 || u > 40 || v < 4 || v > 35) { rp = GOLD; t = 0.72 + (Math.floor(u + v) % 2 ? 0.14 : -0.1); }
    else if (u < 7.6 || u > 36.4 || v < 7.6 || v > 31.4) {
      const p = Math.abs(((u + 0.5) % 4) - 2) + Math.abs(((v + 0.5) % 4) - 2);
      if (p < 0.8) { rp = GOLD; t = 0.72; } else if (p < 1.7) { rp = CREAM; t = 0.7; } else { rp = NAVY; t = 0.66; }
    } else {
      const tu = u - 29, tv = v - 17, q = tu * tu / 46 + tv * tv / 80;
      t = 0.5 + (((u * 0.5 | 0) + (v * 0.5 | 0)) % 2 ? 0.04 : -0.04) + (Math.abs((u % 6) - 3) + Math.abs((v % 6) - 3) < 0.8 ? 0.2 : 0);
      const ch = isDeer(u, v);
      if (q <= 1 + (vn(u * 0.9, v * 0.9) - 0.5) * 0.5) { rp = GREEN; t = 0.56 - (tu + tv) * 0.035 + (vn(u * 1.3, v * 1.3) - 0.5) * 0.7; if (q > 0.82) t -= 0.12; }
      else if (tu >= -1.3 && tu <= 1.3 && v > 23 && v < 31) { rp = BR; t = 0.55 - tu * 0.2; }
      else if (v >= 29.6) { rp = GOLD; t = Math.floor(u * 0.5) % 2 ? 0.7 : 0.45; if (v < 30.3) t = 0.3; }
      else if (ch === "c") { rp = CREAM; t = 0.72 - (v - 24) * 0.012; }
      else if (ch === "K") { rp = [INK]; t = 0; }
      if (Math.hypot(u - 13, v - 9.6) < 1.5) { rp = GOLD; t = 0.8; }
      if ((Math.hypot(u - 26, v - 12) < 0.8) || (Math.hypot(u - 32, v - 16) < 0.8) || (Math.hypot(u - 28, v - 21) < 0.8)) { rp = RED; t = 0.85; }
    }
    cloth[k] = rp; tone[k] = t + ((i + j) % 3 === 0 ? -0.07 : 0) + (j % 3 === 0 ? -0.05 : 0.02) + (h2(i, j) - 0.5) * 0.08;
  }
  const wave = v => Math.sin(v * 0.2 - curA) * (v / 39) * 2.6;
  let curA = 0;
  const hang = layer(() => {
    line(13, 11, 34, 6, GOLD[2], 3); line(34, 6, 55, 11, GOLD[2], 3);
    line(13, 10.6, 34, 5.6, GOLD[9], 1); line(34, 5.6, 55, 10.6, GOLD[9], 1);
    part(() => ell(34, 6.8, 2, 2, ball(GOLD, 0.14)));
  });
  const rod = layer(() => {
    part(() => cyl(9, 11, 59, 15, WOOD, 0));
    part(() => box(9, 11, 59, 15, 0.6, WOOD, 0.56, (lx, ly) => wood(lx, ly * 1.6) - (ly - 13) * 0.08, 0.8));
    for (const x of [8, 59.6]) {
      part(() => {
        ell(x, 13, 3.2, 3.6, ball(GOLD, 0.06));
        ell(x, 13, 1.3, 1.5, ball(GOLD, 0.2));
      });
    }
    for (const x of [18, 30, 38, 50]) {
      part(() => {
        box(x, 10, x + 3.2, 17, 0.6, RED, 0.55, (lx, ly, px, py) => weave(px, py), 0.7);
        ell(x + 1.6, 15.6, 0.7, 0.7, GOLD[9]);
      });
    }
  });
  function render(f, a) {
    curA = a;
    blit(hang);
    part(() => {
      const y0 = Math.round(14 * 2.36 + OY), x0 = Math.round(12 * 2.36 + OX);
      for (let j = 0; j < TH; j++) {
        const v = j / 2.36, dx = Math.round(wave(v) * 2.36), slope = Math.cos(v * 0.2 - a) * (v / 39);
        for (let i = 0; i < TW; i++) {
          const k = j * TW + i, x = x0 + i + dx, y = y0 + j;
          const fold = Math.sin(i * 0.085 + v * 0.05 - a) * 0.11 * (0.3 + v / 39);
          tgt[y * S + x] = pick(cloth[k], tone[k] + slope * 0.17 + fold - (j < 10 ? 0.14 : 0), x, y);
        }
      }
      mark(x0 - 8, y0, x0 + TW + 8, y0 + TH);
    });
    for (let i = 0; i < 8; i++) {
      const x = 13 + i * 6 + wave(39), sw = 1.6 * Math.sin(a * 2 - i * 0.7);
      part(() => {
        line(x + 1, 52.8, x + 1 + sw, 56, GOLD[6], 2);
        ell(x + 1 + sw, 56, 1.7, 1.5, ball(GOLD, 0.1));
        poly([[x + sw, 57], [x + 2.5 + sw, 57], [x + 3.7 + sw * 1.5, 61.4], [x - 1.7 + sw * 1.5, 61.4]], (lx, ly, px, py) => pick(RED, 0.66 - (lx - x - sw) * 0.08 + (Math.sin((lx - x - sw * (1 + (ly - 57) / 8)) * 5) > 0.3 ? 0.14 : -0.12), px, py));
        line(x + 0.2 + sw, 57.4, x + 2.4 + sw, 57.4, GOLD[9], 1);
      });
    }
    blit(rod, 0, 0);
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
return tapestry_wall_hi;
},
function(){
const hockey_goalie_mask_hi = (() => {
  // アイスホッケー守護者の面　12fps・48コマ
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

  const W = R("50587c 7c88ac aab8d4 d8e0f0 f4f7ff ffffff");
  const BL = R("0a1458 14308c 2458cc 3c8cf4 a0d4ff");
  const INSIDE = R("0c0a18 1c1830 302a48");
  const SKIN = R("8c5c4c c08468 e8b490 ffd0a8");
  const M = R("2c3450 4c5878 8c98bc d8e0f0 ffffff");
  const PUCK = R("06040c 100c1c 1c1830 34304c 54507c 8884ac");
  const mask = layer(() => {
    const cx = 30, cy = 35;
    part(() => {
      const outline = [[-22, -6], [-21, -13], [-19, -19], [-14.6, -23.6], [-9, -26], [0, -27], [9, -26], [14.6, -23.6], [19, -19], [21, -13], [22, -6], [21, 3], [19, 12], [14.6, 18.4], [9, 24], [4, 27.4], [0, 28], [-4, 27.4], [-9, 24], [-14.6, 18.4], [-19, 12], [-21, 3]];
      poly(outline.map(p => [cx + p[0], cy + p[1]]), (lx, ly, x, y) => {
        const nx = (lx - cx) / 24, ny = (ly - cy) / 31, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = lt(nx, ny, nz) * 0.7 + 0.26;
        const g = Math.hypot((lx - cx + 9) / 5, (ly - cy + 18) / 3.4);
        if (g < 1) v += 0.2;
        if (nx * 0.7 + ny * 0.7 > 0.62) v -= 0.06;
        return pick(W, v + (h2(x, y) - 0.5) * 0.04, x, y);
      });
    });
    for (const s of [-1, 1]) {
      part(() => {
        const sh = (lx, ly, x, y) => pick(BL, 0.6 - (lx - cx) * 0.012 - (ly - cy) * 0.01, x, y);
        poly([[cx + s * 3, cy - 25], [cx + s * 12, cy - 23], [cx + s * 9, cy - 17], [cx + s * 16, cy - 17], [cx + s * 5, cy - 7], [cx + s * 8, cy - 14], [cx + s * 2, cy - 14]], sh);
        poly([[cx + s * 20, cy - 4], [cx + s * 16, cy + 5], [cx + s * 19, cy + 6], [cx + s * 9, cy + 18], [cx + s * 12, cy + 9], [cx + s * 9, cy + 8], [cx + s * 16, cy - 3]], sh);
        line(cx + s * 4, cy - 24.2, cx + s * 10.6, cy - 22.6, BL[s < 0 ? 12 : 8], 1);
        line(cx + s * 19, cy - 3, cx + s * 15.6, cy + 4.6, BL[s < 0 ? 12 : 8], 1);
      }, BL[0]);
    }
    for (const [x, y] of [[-17, -12], [17, -12], [-6, 22], [6, 22]]) {
      part(() => ell(cx + x, cy + y, 1.4, 1.4, ball(M, 0.02)));
      line(cx + x - 0.7, cy + y, cx + x + 0.7, cy + y, M[2], 1);
    }
    for (const [x, y] of [[-3, -22.4], [3, -22.4], [0, -19], [-3, 19], [3, 19], [0, 23]]) ell(cx + x, cy + y, 0.8, 1.1, W[2]);
    part(() => ell(cx, cy + 3, 13.2, 12.7, (nx, ny, nz, lx, ly, x, y) => pick(INSIDE, 0.6 + ny * 0.5 - nz * 0.2, x, y)));
  });
  function render(f, a) {
    const hit = f >= 16 && f < 22;
    const k = hit ? -1 : 0;
    const cx = 30 + k, cy = 35;
    blit(mask, Math.round(k * 2.34), 0);
    const blink = f % 48 >= 40 && f % 48 < 42;
    for (const s of [-6, 5]) {
      ell(cx + s + 1, cy, 4.4, 3.6, (nx, ny, nz, lx, ly, x, y) => pick(SKIN, 0.3 + nz * 0.4 - ny * 0.2, x, y));
      if (blink) line(cx + s - 1.4, cy, cx + s + 3, cy, SKIN[0], 2);
      else {
        ell(cx + s + 1, cy, 2.6, 2.3, WH);
        ell(cx + s + 1.2, cy + 0.2, 1.5, 1.9, hex("#2c90e0"));
        ell(cx + s + 1.2, cy + 0.3, 0.8, 1.1, INK);
        dot(cx + s + 0.2, cy - 1.2, WH, 2);
        line(cx + s - 1.6, cy - 1.8, cx + s + 3.4, cy - 1.8, SKIN[0], 1);
      }
      line(cx + s - 2, cy - 4.2, cx + s + 3.4, cy - 4.2 + (s < 0 ? 1.4 : -1.4), hex("#5c3428"), 3);
    }
    line(cx + 0.4, cy + 4, cx - 0.6, cy + 6.4, SKIN[2], 2);
    part(() => {
      for (const x of [-9, 0, 9]) cap(cx + x, cy - 8, cx + x * 0.85, cy + 15, 1, 1, ball(M, 0.14));
      for (const [y, w] of [[-8, 11], [3, 13], [10, 11]]) cap(cx - w, cy + y, cx + w, cy + y, 1, 1, ball(M, 0.14));
    });
    part(() => {
      for (const x of [-9, 0, 9]) for (const y of [-8, 3, 10]) ell(cx + x * (1 - (y + 8) / 150), cy + y, 1.3, 1.3, ball(M, 0.1));
      const pts = [];
      for (let i = 0; i <= 140; i++) { const t = i / 140 * TAU; pts.push([cx + 13.5 * Math.cos(t), cy + 3 + 13 * Math.sin(t), 1.5]); }
      tube(pts, (nx, ny, nz, u, side, lx, ly, x, y) => pick(M, lt(nx, ny, nz) * 0.9 + 0.08, x, y));
    });
    let px, py;
    if (f < 16) { px = 56 - f * 0.45; py = 10 + f * 1.45; }
    else { const u = (f - 16) / 32; px = 49 + 8 * Math.sin(u * Math.PI); py = 33 + 21 * Math.sin(u * Math.PI) - 23 * u; }
    part(() => {
      ell(px, py + 2, 6, 3.6, (nx, ny, nz, lx, ly, x, y) => pick(PUCK, 0.3 - nx * 0.24 + ((x & 3) === 0 ? -0.14 : 0), x, y));
      box(px - 6, py, px + 6, py + 2, 0, PUCK, 0.3, (lx, ly, x) => -(lx - px) * 0.035 + ((x & 3) === 0 ? -0.12 : 0), 0);
      ell(px, py, 6, 3.6, (nx, ny, nz, lx, ly, x, y) => pick(PUCK, 0.6 - nx * 0.22 - ny * 0.2, x, y));
      ell(px, py, 3.6, 2, (nx, ny, nz, lx, ly, x, y) => pick(PUCK, 0.48 + nx * 0.1 + ny * 0.16, x, y));
      line(px - 4.4, py - 1.4, px - 1.4, py - 2.8, PUCK[14], 1);
    });
    if (f < 16) for (let j = 0; j < 12; j++) {
      const x = px + 2 + j * 0.55, y = py - 5 - j * 1.1;
      if (y > 4 && x < 62) { dot(x, y, j % 4 < 2 ? BL[12] : BL[9], 2, 2); if (j < 7) { dot(x + 3.2, y + 2.4, BL[9], 1, 2); dot(x - 3.6, y - 0.6, BL[9], 1, 2); } }
    }
    if (hit) {
      const r = 3 + (f - 16);
      spark(48, 32, 5 - (f - 16) * 0.4, hex("#ffe466"));
      for (let j = 0; j < 8; j++) {
        const t = j * TAU / 8 + 0.4;
        dot(48 + r * Math.cos(t), 32 + r * Math.sin(t), hex("#ffcb3d"), 3);
        dot(48 + (r + 1.2) * Math.cos(t), 32 + (r + 1.2) * Math.sin(t), hex("#ff9c32"), 2);
      }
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
return hockey_goalie_mask_hi;
},
function(){
const gashadokuro_hi = (() => {
  // がしゃどくろ　12fps・48コマ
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

  const BONE = R("3c3458 6c6488 a098ac d0c8c4 f0ead8 fffcf0");
  const HOLE = R("08040f 1c1030 342450");
  const FIRE = R("14206c 2458cc 3c8cf4 62d4ff c0f8ff ffffff");
  const EYEF = R("2458cc 3cc8f4 a0f4ff ffffff");
  const age = (lx, ly) => (fbm(lx * 0.5, ly * 0.5) - 0.5) * 0.24 + (h2(lx * 2.34, ly * 2.34) > 0.94 ? -0.12 : 0);
  function render(f, a) {
    const lean = Math.round(1.5 * Math.sin(a) * 2.34) / 2.34;
    const chat = f % 24 < 12 ? (f % 4 < 2 ? 4 : 1) : 2;
    const boneB = ball(BONE, 0.04, age);
    part(() => { for (let y = 40; y < 61; y += 4) { ell(34, y, 3.5, 2.4, boneB); ell(30.4, y, 1.3, 1, boneB); ell(37.6, y, 1.3, 1, boneB); } });
    for (let i = 0; i < 3; i++) {
      const y = 44 + i * 6, w = 14 - i * 2.5;
      for (const s of [-1, 1]) part(() => {
        const pts = [];
        for (let k = 0; k <= 30; k++) {
          const t = k / 30, u = 1 - t;
          pts.push([34 + s * (u * u * 2 + 2 * u * t * w * 0.98 + t * t * w), u * u * y + 2 * u * t * (y - 2.6) + t * t * (y + 3.4), 1.8 - t * 0.6]);
        }
        tube(pts, (nx, ny, nz, u, side, lx, ly, x, py) => pick(BONE, lt(nx, ny, nz) * 0.92 + age(lx, ly), x, py));
      });
    }
    const reach = 1.5 + 1.5 * Math.sin(a * 2);
    for (const s of [-1, 1]) {
      const hx = 34 + s * 20.5, hy = 45 + lean;
      part(() => { cap(34 + s * 8, 42, 34 + s * 22, 33 + lean, 2.6, 2.2, boneB); ell(34 + s * 8.6, 42, 3, 3, boneB); });
      part(() => {
        ell(34 + s * 22, 33 + lean, 3, 3, boneB);
        cap(34 + s * 22.6, 34 + lean, hx + s * 0.9, hy, 1.4, 1.3, boneB);
        cap(34 + s * 20.8, 34.4 + lean, hx - s * 1.1, hy, 1.3, 1.2, boneB);
      });
      part(() => {
        ell(hx, hy + 1, 4.2, 3.6, boneB);
        for (const [u, v] of [[-1.6, 0], [1.6, 0.2], [0, 1.6]]) ell(hx + u, hy + v, 0.7, 0.6, BONE[5]);
      });
      for (let k = 0; k < 4; k++) {
        const x0 = hx + (k - 1.5) * 2.6, y0 = hy + 3;
        const x1 = x0 + (k - 1.5) * 1.6, y1 = y0 + 4 + reach * 0.6;
        part(() => {
          cap(x0, y0, x1, y1, 1.3, 1.1, boneB);
          ell(x1, y1, 1.35, 1.35, boneB);
          cap(x1, y1, x1 - s * 1.5, y1 + 3 + reach * 0.6, 1.1, 0.5, boneB);
        });
      }
    }
    const jy = 35 + lean + chat;
    part(() => {
      poly([[23, jy - 3], [26, jy - 1], [42, jy - 1], [45, jy - 3], [44, jy + 2], [42, jy + 6], [37, jy + 8.2], [31, jy + 8.2], [26, jy + 6], [24, jy + 2]], (lx, ly, x, y) => pick(BONE, 0.66 - (lx - 34) * 0.018 - (ly - jy - 2) * 0.04 + age(lx, ly - jy), x, y));
      for (let x = 27; x <= 41; x += 3) {
        box(x, jy - 1.4, x + 2.2, jy + 2.2, 0.6, BONE, 0.82, null, 0.5);
        line(x + 2.6, jy - 1, x + 2.6, jy + 1.6, BONE[2], 1);
      }
      line(30, jy + 5.4, 38, jy + 5.4, BONE[6], 1);
    });
    if (chat > 1) box(27, 34 + lean, 42, 34 + lean + chat - 1, 0, HOLE, 0.4, null, 0);
    const y = 20 + lean;
    part(() => {
      poly([[20, y + 5], [48, y + 5], [46.6, y + 10], [43, y + 14.2], [25, y + 14.2], [21.4, y + 10]], (lx, ly, x, py) => pick(BONE, 0.56 - (lx - 34) * 0.018 - (ly - y - 9) * 0.02 + age(lx, ly - y), x, py));
      ell(34, y, 17.2, 14.2, (nx, ny, nz, lx, ly, x, py) => pick(BONE, lt(nx, ny, nz) * 0.82 + 0.14 + age(lx, ly - y), x, py));
      for (let x = 27; x <= 41; x += 3) {
        box(x, y + 11, x + 2.2, y + 14.4, 0.6, BONE, 0.82, null, 0.5);
        line(x + 2.6, y + 11.2, x + 2.6, y + 14, BONE[2], 1);
      }
      line(34, y - 13.6, 36, y - 10, BONE[3], 2); line(36, y - 10, 34.4, y - 7.6, BONE[3], 1); line(34.4, y - 7.6, 35, y - 5.6, BONE[5], 1);
      line(36, y - 10, 38.4, y - 9, BONE[5], 1);
      for (const s of [-1, 1]) { line(34 + s * 12.6, y + 7, 34 + s * 9, y + 9.4, BONE[5], 1); line(34 + s * 12, y - 4, 34 + s * 3, y - 4.4, BONE[12], 1); }
    });
    const fl = Math.floor(f / 3) % 2;
    for (const s of [-1, 1]) {
      part(() => ell(34 + s * 7, y + 2, 5.6, 5.1, (nx, ny, nz, lx, ly, x, py) => pick(HOLE, 0.2 + ny * 0.45, x, py)), BONE[5]);
      ell(34 + s * 6.6, y + 3, 2.5 + fl * 0.4, 2.5, (nx, ny, nz, lx, ly, x, py) => pick(EYEF, nz * 0.9, x, py));
      cap(34 + s * 6.6, y + 2, 34 + s * 6.6 + (fl ? 0.8 : -0.8), y - 1.4, 1.1, 0.3, EYEF[3]);
      dot(34 + s * 6.6 - 1, y + 1.8, WH, 2);
    }
    part(() => poly([[34, y + 5], [32.6, y + 7], [31, y + 10], [33, y + 10.4], [34, y + 9], [35, y + 10.4], [37, y + 10], [35.4, y + 7]], HOLE[2]), BONE[4]);
    for (let i = 0; i < 4; i++) {
      const x = [10, 57, 9, 58][i], yy = [18, 16, 31, 29][i] + 2 * Math.sin(a * 2 + i * 1.6);
      const w = Math.sin(a * 4 + i);
      part(() => {
        poly([[x - 3.4, yy + 0.6], [x - 2, yy - 2.6], [x - 2.4 + w, yy - 5], [x - 0.6 + w * 0.6, yy - 3.6], [x + w * 1.4, yy - 8.6], [x + 1.6 + w * 0.5, yy - 4.2], [x + 2.8 + w * 0.6, yy - 5], [x + 3.5, yy + 0.4]], (lx, ly, px, py) => pick(FIRE, 0.62 + (ly - yy) * 0.045 - Math.abs(lx - x) * 0.06, px, py));
        ell(x, yy + 1, 3.5, 3.3, (nx, ny, nz, lx, ly, px, py) => pick(FIRE, nz * 0.62 + 0.2 + ny * 0.1, px, py));
        ell(x, yy + 1.2, 1.6, 1.8, FIRE[13]);
      }, FIRE[0]);
      dot(x - 0.4, yy + 0.6, WH, 2, 3);
      const p = (f / 16 + i * 0.3) % 1;
      dot(x + Math.sin(p * 6 + i) * 2, yy - 6 - p * 5, p < 0.5 ? FIRE[9] : FIRE[6], p < 0.5 ? 2 : 1);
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
return gashadokuro_hi;
},
function(){
const monpe_hi = (() => {
  // もんぺ　12fps・48コマ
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

  const IN = R("0a0c24 141838 1f285c 2c3a7c 3e5098 5870b8 8c9cd8");
  const KAS = R("8090c8 a0b0e0 e8eefc ffffff");
  const RED = R("4c0414 7c0c20 b81830 e83438 ff8070 ffc0b0");
  const half = y => y < 17 ? 16 : 16 + 8 * Math.sin((y - 17) / 37 * Math.PI * 0.78);
  function kasuri(u, v) {
    const r = Math.floor((v - 18.5) / 5), c = Math.floor((u - 8.5 - (r & 1) * 3) / 7);
    const x = u - (12 + c * 7 + (r & 1) * 3), y = v - (21 + r * 5 + (c & 1));
    if (r < 0 || r > 6) return 0;
    const ax = Math.abs(x), ay = Math.abs(y);
    if (ax < 0.45 && ay < 0.45) return (r + c) & 1 ? 2 : 0;
    if (ay < 0.45 && ax < 1.65) return ax > 1.1 ? 3 : 1;
    if (ax < 0.45 && ay < 1.65) return ay > 1.1 ? 3 : 1;
    return 0;
  }
  function render(f, a) {
    const puff = Math.sin(a * 2), sw = 1.4 * Math.sin(a);
    part(() => {
      for (const s of [-1, 1]) {
        const out = [], inn = [];
        for (let y = 14; y <= 55.01; y += 1) {
          const t = Math.max(0, (y - 30) / 24), bend = sw * t;
          const outer = y < 40 ? half(y) + puff * t * 2 : (half(40) + puff * 1.5) - Math.pow((y - 40) / 15, 2) * 12;
          const inner = y < 31 ? -0.6 : Math.min(7, (y - 31) * 0.55);
          out.push([34 + bend + s * outer, y]); inn.push([34 + bend + s * inner, y]);
        }
        poly(out.concat(inn.reverse()), (lx, ly, x, y) => {
          const t = Math.max(0, (ly - 30) / 24), bend = sw * t;
          const d = (lx - 34 - bend) * s;
          const outer = ly < 40 ? half(ly) + puff * t * 2 : (half(40) + puff * 1.5) - Math.pow((ly - 40) / 15, 2) * 12;
          const inner = ly < 31 ? -0.6 : Math.min(7, (ly - 31) * 0.55);
          const n = cl((d - inner) / (outer - inner + 0.1), 0, 1);
          let v = 0.36 + 0.34 * Math.sin(n * Math.PI * 0.9 + 0.2) - (s > 0 ? 0.11 : -0.03);
          if (ly > 43) v += Math.sin((lx - bend) * 1.55 + 0.6) * 0.13 * cl((ly - 43) / 6, 0, 1);
          if (ly < 24) v += Math.sin(lx * 1.5) * 0.13 * cl((24 - ly) / 6, 0, 1);
          v += Math.sin((lx + ly * s) * 0.34 + s * puff) * 0.05;
          const k = kasuri(lx - bend, ly);
          if (k && d > inner + 0.6 && d < outer - 0.6) return pick(KAS, (k === 3 ? 0.2 : k === 2 ? 0.45 : 0.78) + (v - 0.5) * 0.5, x, y);
          return pick(IN, v + weave(x, y) * 0.8, x, y);
        });
      }
      line(34, 18, 34, 31.4, IN[2], 2);
      line(34.8, 18, 34.8, 30, IN[12], 1);
    });
    for (const s of [-1, 1]) {
      const cx = 34 + sw + s * 13;
      part(() => {
        box(cx - 6, 53, cx + 7, 60, 1.2, IN, 0.55, (lx, ly, x, y) => ((((lx - cx + 60) % 2.4) < 0.7) ? -0.2 : 0.02) + weave(x, y), 1);
        line(cx - 5.6, 54.6, cx + 6.6, 54.6, KAS[1], 1);
      });
    }
    part(() => {
      box(17, 9, 52, 17, 1.2, IN, 0.56, (lx, ly, x, y) => ((((lx - 20) % 6) < 1) ? -0.14 : 0) + weave(x, y), 1);
      line(18, 12.8, 51, 12.8, KAS[7], 2);
      for (let x = 20; x < 50; x += 3) line(x, 12.8, x + 0.8, 12.8, IN[9], 2);
      line(18, 10.4, 51, 10.4, IN[13], 1);
    });
    const t = 1.6 * Math.sin(a * 2 - 1);
    part(() => {
      cap(33, 14, 29 + t, 30, 1.4, 1.8, ball(RED, 0.06));
      cap(36, 14, 40 + t, 28, 1.4, 1.8, ball(RED, 0.02));
      line(29 + t - 1, 30.6, 29 + t - 1.4, 33, RED[6], 2); line(29 + t + 0.6, 30.6, 29 + t + 0.8, 33.4, RED[9], 2);
      line(40 + t - 0.6, 28.6, 40 + t - 0.6, 31.2, RED[6], 2); line(40 + t + 1, 28.6, 40 + t + 1.6, 30.8, RED[9], 2);
    });
    part(() => { ell(29, 12, 5.1, 3.3, ball(RED, 0.04)); ell(40, 12, 5.1, 3.3, ball(RED, 0)); });
    ell(28.8, 12.2, 2.4, 1.1, RED[3]); ell(40.2, 12.2, 2.4, 1.1, RED[3]);
    line(26, 10.6, 28.4, 9.8, RED[12], 1); line(37.6, 10, 40, 9.8, RED[12], 1);
    part(() => ell(34.5, 13, 2.9, 2.9, ball(RED, 0.1)));
    if (f % 24 < 9) spark(9, 20, f % 24 < 5 ? 2.4 : 1.6, KAS[3]);
    if ((f + 12) % 24 < 9) spark(59, 14, (f + 12) % 24 < 5 ? 2.4 : 1.6, KAS[3]);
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
return monpe_hi;
},
function(){
const harpy_eagle_hi = (() => {
  // オウギワシ　12fps・48コマ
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

  const DARK = R("08060c 14101c 262234 3c3850 58546c 7c7894 a8a4bc");
  const PALE = R("6c6c88 8c8ca4 b4b4c4 d8d8e0 f4f4f8 ffffff");
  const YEL = R("704404 a86c08 dc9c10 ffcc20 ffe878 fff8c0");
  const WOOD = R("2c140c 4a2418 7a4022 a8602c d08c48 ecb474");
  const IRIS = R("4c2008 8c4410 c87020");
  const fuzz = (lx, ly) => (vn(lx * 2.2, ly * 0.8) - 0.5) * 0.18;
  const scallop = (u, v) => { const r = Math.floor(v / 2.6), x = ((u / 3 + (r & 1) * 0.5) % 1 + 1) % 1 - 0.5; return Math.abs((v / 2.6 - r) - (0.9 - x * x * 2)) < 0.17; };
  const perch = layer(() => {
    part(() => {
      cap(11, 55, 58, 53, 2.8, 2.8, ball(WOOD, -0.02, (lx, ly) => (vn(lx * 0.4, ly * 2.8) - 0.5) * 0.45));
      cap(16, 54, 12.6, 49.6, 1.3, 0.8, ball(WOOD, -0.04));
      ell(58, 53, 1.8, 2.7, ball(WOOD, 0.18));
      ell(58, 53, 0.8, 1.3, WOOD[4]);
    });
    part(() => { ell(11.8, 48.6, 2.4, 1.3, ball(R("1c5830 2c7c40 4ca448 84cc58"), 0.08)); ell(14, 47.4, 1.2, 2, ball(R("1c5830 2c7c40 4ca448 84cc58"), 0.15)); });
  });
  function render(f, a) {
    const flap = Math.sin(a * 2);
    for (const s of [-1, 1]) {
      const X = v => 34 + s * v;
      const ty = 27 - flap * 15;
      const tipx = 28 - Math.abs(flap) * 2;
      part(() => {
        const q = [[X(7), 31], [X(12), 27.6 - flap * 4], [X(17), 26 - flap * 8], [X(tipx - 4), ty + 2 + (flap < 0 ? -1 : 0)], [X(tipx), ty], [X(tipx - 1), ty + 9], [X(tipx - 3), ty + 6.4], [X(tipx - 5), ty + 8], [X(tipx - 5), ty + 16], [X(tipx - 7.6), ty + 12.6], [X(tipx - 10), ty + 14], [X(tipx - 12), ty + 21 + flap * 4], [X(tipx - 13.6), ty + 18 + flap * 2], [X(9), 45]];
        poly(q, (lx, ly, x, y) => {
          const u = (lx - 34) * s, lead = 31 - (u - 7) / Math.max(4, tipx - 7) * (31 - ty);
          const d = ly - lead;
          let v = 0.56 - d * 0.012 - (s > 0 ? 0.07 : 0);
          if (d < 4) v += 0.14 + (scallop(u, d) ? -0.22 : 0);
          else if (d < 9) v += scallop(u * 0.8, d) ? 0.24 : -0.02;
          else if (((u * 0.75 + d * 0.12 + 40) % 2.6) < 0.5) v -= 0.22;
          return pick(DARK, v, x, y);
        });
        line(X(10), 34, X(tipx - 3), ty + 4, DARK[12], 1);
        line(X(11), 39, X(tipx - 7), ty + 10 + flap * 2, DARK[10], 1);
        line(X(8), 30.6, X(17), 26 - flap * 8, DARK[14], 1);
      });
    }
    part(() => {
      poly([[27, 45], [41, 45], [43, 61], [39.6, 59.6], [37, 61.4], [34, 60], [31, 61.4], [28.4, 59.6], [25, 61]], (lx, ly, x, y) => {
        const u = (lx - 34) / (1 + (ly - 45) / 32);
        let v = 0.45 - (lx - 34) * 0.012 + (((u + 40) % 3) < 0.45 ? -0.2 : 0);
        if (Math.abs(ly - 53 - Math.abs(u) * 0.1) < 0.9 || Math.abs(ly - 57.4 - Math.abs(u) * 0.1) < 0.8) return pick(PALE, v - 0.04, x, y);
        return pick(DARK, v, x, y);
      });
    });
    part(() => {
      ell(34, 39, 12.2, 13.2, (nx, ny, nz, lx, ly, x, y) => {
        if (ly < 37 + 2 * nx * nx + (vn(lx * 1.4, 2) - 0.5) * 1.6) return pick(DARK, lt(nx, ny, nz) * 0.6 + 0.2 + fuzz(lx, ly), x, y);
        let v = lt(nx, ny, nz) * 0.7 + 0.3 + fuzz(lx, ly);
        if (ly > 41 && scallop(lx - 34, ly)) v -= 0.14;
        return pick(PALE, v, x, y);
      });
    });
    for (const [x, y] of [[29, 43], [34, 45], [39, 43], [31, 48], [37, 48]]) { line(x - 1, y - 0.8, x, y, PALE[3], 1); line(x, y, x + 1, y - 0.8, PALE[3], 1); }
    blit(perch, 0, 0);
    for (const s of [-1, 1]) {
      const x = 34 + s * 7;
      part(() => {
        cap(x, 47, x, 53, 3.1, 2.8, ball(YEL, 0, (lx, ly) => ((ly % 1.4) < 0.5 ? -0.16 : 0)));
        for (const d of [-3.2, 0, 3.2]) cap(x, 52, x + d, 56, 1.6, 1.3, ball(YEL, 0.04));
      });
      for (const d of [-3.2, 0, 3.2]) part(() => {
        cap(x + d, 56.2, x + d * 1.08 - 0.2, 58.6, 0.9, 0.35, ball(DARK, 0.04));
      });
    }
    const open = 0.75 + 0.25 * Math.sin(a * 2 + 1);
    for (const i of [0, 6, 1, 5, 2, 4, 3]) {
      const t = -Math.PI / 2 + (i - 3) * 0.36 * open;
      const len = 15 - Math.abs(i - 3) * 0.3 + (Math.abs(i - 3) === 2 ? 2 : 0);
      part(() => {
        const x0 = 34 + 6 * Math.cos(t), y0 = 21 + 5 * Math.sin(t), x1 = 34 + len * Math.cos(t), y1 = 22 + len * Math.sin(t);
        cap(x0, y0, x1, y1, 2.4, 1.1, ball(i % 2 ? DARK : PALE, i % 2 ? 0.04 : -0.34, fuzz));
        line(x0, y0, x1, y1, i % 2 ? DARK[11] : PALE[4], 1);
      });
    }
    part(() => ell(34, 23, 11, 10, (nx, ny, nz, lx, ly, x, y) => pick(PALE, lt(nx, ny, nz) * 0.6 + 0.16 + fuzz(lx, ly) + (nx * nx + ny * ny > 0.66 && Math.sin(Math.atan2(ny, nx) * 22) > 0.4 ? -0.16 : 0), x, y)));
    ell(34, 24, 8, 7, (nx, ny, nz, lx, ly, x, y) => pick(PALE, lt(nx, ny, nz) * 0.4 + 0.6 + fuzz(lx, ly) * 0.6, x, y));
    const blink = f >= 36 && f < 39;
    for (const s of [-1, 1]) {
      const x = s < 0 ? 30 : 39;
      if (blink) line(x - 2, 22, x + 1.6, 22, INK, 2);
      else {
        part(() => ell(x, 22, 2.3, 2.2, ball(IRIS, 0.1)), DARK[3]);
        ell(x + 0.2, 22.2, 1.2, 1.4, INK);
        dot(x - 1, 20.8, WH, 2);
      }
      line(34 + s * 8.4, 17.8, 34 + s * 2.6, 20.2, DARK[9], 3);
    }
    part(() => {
      poly([[30, 24], [32, 23.4], [36, 23.4], [38, 24], [37.8, 27], [37, 29], [35.6, 32], [34, 34.2], [33.2, 32.4], [33, 30], [31, 28]], (lx, ly, x, y) => pick(DARK, 0.66 - (lx - 34) * 0.1 - (ly - 27) * 0.035, x, y));
      poly([[31.6, 23.8], [36.4, 23.8], [36, 26], [32, 26]], (lx, ly, x, y) => pick(PALE, 0.34 - (lx - 34) * 0.08, x, y));
      line(32.6, 26.6, 33, 29.4, DARK[15], 1);
      dot(32, 24.8, DARK[3], 2); dot(35, 24.8, DARK[3], 2);
    });
    line(33.6, 30, 36.4, 29, DARK[2], 1);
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
return harpy_eagle_hi;
},
function(){
const samgyetang_hi = (() => {
  // サムゲタン　12fps・48コマ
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

  const POT = R("06040c 100c1c 201c2c 383448 58546c 8884a0 c0bcd0");
  const SOUP = R("c0a474 d8c090 ecdcb4 fbf0d4 fffaec ffffff");
  const CH = R("7c4c1c b47c34 dca858 f4d084 ffe8ac fff6d4");
  const WOOD = R("2c100c 4a1f16 7a3820 a9562a d07f3c f0ad5c");
  const DATE = R("34040c 5c0c14 8c1420 c42430 f05850 ffb09c");
  const ROOT = R("8c6434 c8a468 e8cc90 fff0c0");
  const LEEK = R("1c5030 348c38 60b844 a0dc5c d8f490");
  const PALEB = R("a098ac d0c8c4 fffcf0");
  const stonePot = (lx, ly) => (h2(lx * 2.34, ly * 2.34) - 0.5) * 0.18 + (fbm(lx * 0.4, ly * 0.4) - 0.5) * 0.12;
  const pot = layer(() => {
    part(() => ell(34, 57, 28.2, 6.1, (nx, ny, nz, lx, ly, x, y) => pick(WOOD, 0.5 - nx * 0.22 - ny * 0.26 + wood(lx, ly), x, y)));
    part(() => {
      poly([[7, 37], [61, 37], [60, 43], [58, 49], [54.4, 53.6], [50, 57], [40, 59], [28, 59], [18, 57], [13.6, 53.6], [10, 49], [8, 43]], (lx, ly, x, y) => {
        const n = (lx - 34) / 27;
        return pick(POT, 0.52 - n * 0.24 - n * n * 0.14 - (ly - 46) * 0.01 + stonePot(lx, ly), x, y);
      });
      line(12, 43, 16, 52, POT[14], 2); line(13.8, 43.4, 17.4, 52, POT[11], 1);
    });
    part(() => { for (const x of [9, 59]) ell(x, 39, 3.7, 3, ball(POT, 0, stonePot)); });
    part(() => {
      ell(34, 36, 28.2, 12.1, (nx, ny, nz, lx, ly, x, y) => pick(POT, 0.6 - nx * 0.18 - ny * 0.24 + stonePot(lx, ly), x, y));
      ell(34, 36.6, 25.4, 10, (nx, ny, nz, lx, ly, x, y) => pick(POT, 0.16 + ny * 0.3 + nx * 0.1, x, y));
      for (let t = Math.PI * 0.95; t < Math.PI * 1.6; t += 0.01) { const x = 34 + 26.8 * Math.cos(t), y = 36 + 11 * Math.sin(t); line(x, y, x, y, POT[15], 1); }
    });
    ell(34, 37, 24, 9, (nx, ny, nz, lx, ly, x, y) => pick(SOUP, 0.64 - nx * 0.14 + ny * 0.14 + (vn(lx * 0.3, ly * 0.6) - 0.5) * 0.3, x, y));
  });
  function render(f, a) {
    blit(pot);
    const bob = f % 12 < 6 ? 0 : 1 / 2.34;
    const skin = (lx, ly) => (vn(lx * 0.6, (ly - bob) * 0.7) - 0.5) * 0.3 + (h2(lx * 2.34, (ly - bob) * 2.34) > 0.94 ? -0.12 : 0);
    part(() => {
      ell(33, 33 + bob, 15.2, 9.2, ball(CH, -0.02, skin));
      ell(24, 33 + bob, 7.2, 6.2, ball(CH, 0, skin));
    });
    part(() => cap(40, 36 + bob, 50, 30 + bob, 4.5, 2, ball(CH, -0.02, skin)));
    part(() => cap(41, 30 + bob, 49, 37 + bob, 4, 2, ball(CH, -0.04, skin)));
    part(() => { for (const [x, y] of [[51, 29], [50, 38]]) { ell(x, y + bob, 1.6, 1.6, ball(PALEB, 0.2)); ell(x + 1.2, y + bob - 0.4, 1.3, 1.3, ball(PALEB, 0.24)); } });
    part(() => cap(22, 37 + bob, 33, 40 + bob, 2.8, 2.2, ball(CH, 0.04, skin)));
    line(27, 29.4 + bob, 31, 27.6 + bob, CH[14], 2); line(31, 27.6 + bob, 36.4, 27.8 + bob, CH[14], 2);
    line(23.6, 30.4 + bob, 25.4, 29, WH, 1);
    for (let x = 12.6; x <= 55.6; x += 1 / 2.34) {
      const n = (x - 34) / 24;
      if (Math.abs(n) >= 1) continue;
      const y = 42 + Math.sin(x * 0.7 + a * 3) * 0.9, end = 37 + 9 * Math.sqrt(1 - n * n) - 0.6;
      const px = Math.round(x * Z + OX);
      for (let py = Math.round(y * Z + OY), j = 0; py <= end * Z + OY; py++, j++)
        tgt[py * S + px] = j < 2 ? SOUP[14] : pick(SOUP, 0.46 - n * 0.14 - j * 0.008 + Math.sin(x * 0.9 + j * 0.5 - a * 3) * 0.08, px, py);
    }
    const jujube = (x, y) => {
      part(() => ell(x, y, 3.3, 2.7, ball(DATE, 0.04, (lx) => (Math.sin((lx - x) * 4) > 0.8 ? -0.12 : 0))), DATE[1]);
      dot(x - 1.6, y - 1.4, DATE[15], 2, 2);
    };
    jujube(16, 37); jujube(44, 43 - bob); jujube(28, 43);
    part(() => {
      cap(48, 40, 56, 36, 2, 1.2, ball(ROOT, 0.04, (lx, ly) => (Math.sin(lx * 3 + ly * 2) > 0.7 ? -0.18 : 0)));
      cap(52, 38.6, 55.4, 40.4, 0.8, 0.4, ROOT[5]); cap(54, 36.6, 57, 33, 0.8, 0.4, ROOT[6]);
    }, ROOT[0]);
    for (const [x, y] of [[19, 42], [37, 41], [38.6, 44], [20, 31]]) {
      part(() => { ell(x + 1.4, y + 0.9, 1.7, 1.2, ball(LEEK, 0.12)); ell(x + 1.4, y + 0.9, 0.6, 0.45, LEEK[12]); }, LEEK[0]);
    }
    for (let i = 0; i < 6; i++) {
      const p = (f / 12 + i * 0.31) % 1;
      const x = [14, 22, 36, 52, 46, 33][i], y = [40, 43, 45, 41, 45, 43][i];
      if (p < 0.65) {
        const r = 1 + p * 2;
        part(() => ell(x, y, r, r * 0.8, ball(SOUP, 0.14)), SOUP[1]);
        dot(x - r * 0.5, y - r * 0.5, WH, 2);
      } else {
        const k = (p - 0.65) * 4;
        dot(x - 2 - k, y - 1, WH, 2); dot(x + 2 + k, y - 1, WH, 2); dot(x, y - 3 - k, WH, 2);
      }
    }
    for (let k = 0; k < 4; k++) {
      for (let j = 0; j < 17; j += 0.45) {
        const y = 24 - j;
        const x = 17 + k * 11 + 2.4 * Math.sin(j * 0.45 - a * 2 + k * 2.2);
        const s = (j + 48 - f + k * 7) % 24;
        if (y > 5 && s < 14) {
          const w = s > 3 && s < 11 ? 3 : 2;
          dot(x, y, WH, w, 2); dot(x + w / 2.34, y, hex("#c4d0e8"), 1, 2);
        }
      }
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
return samgyetang_hi;
},
function(){
const beignet_hi = (() => {
  // 粉砂糖のベニエ　12fps・48コマ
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

  const G = R("5c2808 8c4410 bc6c18 e09428 f8b848 ffd880 ffeeb8");
  const PLATE = R("68749c 8c98bc bcc8e0 e4ecf8 ffffff");
  const SUGAR = R("b8b0d0 d4cce4 e8e8f8 ffffff");
  const MESH = R("2c3450 4c5878 8c98bc bcc8e0 e4ecf8 ffffff");
  const HANDLE = R("34140e 4a1f16 7a3820 a9562a d07f3c f0ad5c");
  const stack = layer(() => {
    part(() => {
      ell(34, 52, 29.2, 10.1, ball(PLATE, 0));
      ell(34, 51.4, 25.6, 8.4, (nx, ny, nz, lx, ly, x, y) => pick(PLATE, 0.52 + nx * 0.2 + ny * 0.34, x, y));
      ell(34, 51.2, 23, 7, (nx, ny, nz, lx, ly, x, y) => pick(PLATE, 0.82 + nx * 0.08 + ny * 0.1, x, y));
    });
    const puff = (cx, cy, w, h, tilt) => {
      const F = (lx, ly) => {
        const nx = (lx - cx) / w, ny = (ly - cy - (lx - cx) * tilt) / h;
        return [nx, ny, Math.pow(Math.abs(nx), 3.4) + Math.pow(Math.abs(ny), 2.8)];
      };
      part(() => {
        const p = [];
        for (let i = 0; i < 80; i++) {
          const t = i / 80 * TAU, c = Math.cos(t), s = Math.sin(t);
          const nx = Math.sign(c) * Math.pow(Math.abs(c), 2 / 3.4), ny = Math.sign(s) * Math.pow(Math.abs(s), 2 / 2.8);
          const k = 1 + (vn(i * 0.35, cx) - 0.5) * 0.07;
          p.push([cx + nx * w * k, cy + ny * h * k + nx * w * tilt]);
        }
        poly(p, (lx, ly, x, y) => {
          const [nx, ny, d] = F(lx, ly);
          let v = 0.66 - nx * 0.2 - ny * 0.32 + Math.max(0, 1 - d * 1.3) * 0.1 + (fbm(lx * 0.55, ly * 0.55) - 0.5) * 0.34 + (h2(x, y) - 0.5) * 0.08;
          if (d > 0.7 && ny > 0) v -= 0.18;
          if (Math.abs(ny - 0.42 - 0.08 * Math.sin(lx * 0.9)) < 0.07 && Math.abs(nx) < 0.8) v += 0.16;
          return pick(G, v, x, y);
        });
        poly(p, (lx, ly, x, y) => {
          const [nx, ny, d] = F(lx, ly);
          const lim = -0.1 + 0.22 * Math.sin(lx * 0.9) + 0.13 * Math.sin(lx * 2.1) + (vn(lx * 1.1, ly * 1.1) - 0.5) * 0.3;
          const g = h2(x, y);
          if (d > 0.95 || ny > lim) return g > 0.93 && ny < lim + 0.5 && d < 0.8 ? SUGAR[8] : 0;
          if (ny > lim - 0.14 && g > 0.6) return 0;
          return pick(SUGAR, 0.9 - nx * 0.16 - (ny > lim - 0.24 ? 0.36 : 0) - (d > 0.7 ? 0.16 : 0) + (vn(lx * 1.3, ly * 1.3) - 0.5) * 0.45 + (g > 0.9 ? -0.2 : 0), x, y);
        });
      }, G[1]);
      for (let i = 0; i < 18; i++) dot(cx - w + 3 + (i * 7) % (2 * w - 5), cy + 1 + (i * 3) % (h - 2), hex("#fff4e4"), i % 4 ? 1 : 2);
    };
    puff(21, 45, 15, 9, 0.08);
    puff(47, 45, 15, 9, -0.1);
    puff(34, 33, 16, 10, 0.04);
  });
  const crumbs = post.splice(0, post.length);
  const sieve = layer(() => {
    part(() => {
      cap(45, 10, 59, 7, 1.6, 2, ball(HANDLE, 0.04, (lx, ly) => wood(lx, ly)));
      ell(58.4, 7.1, 0.7, 0.7, HANDLE[2]);
    });
    part(() => {
      ell(34, 11, 11.2, 6.6, (nx, ny, nz, lx, ly, x, y) => {
        const wire = ((x + y) % 4 === 0) || ((x - y + 64) % 4 === 0);
        return pick(MESH, lt(nx, ny, nz) * 0.72 + 0.14 + (wire && ny > -0.1 ? -0.3 : 0), x, y);
      });
    });
    part(() => {
      ell(34, 9, 10.6, 2.9, ball(MESH, 0.2));
      ell(34, 9, 9, 1.9, (nx, ny, nz, lx, ly, x, y) => pick(SUGAR, 0.66 + ny * 0.2 + (h2(x, y) - 0.5) * 0.6, x, y));
    }, MESH[3]);
  });
  function render(f, a) {
    blit(stack);
    for (const c of crumbs) post.push(c);
    const sh = Math.round(2 * Math.sin(a * 4) * 2.34);
    blit(sieve, sh, 0);
    for (let i = 0; i < 44; i++) {
      const p = (f / 24 + (i * 0.618) % 1) % 1;
      const x = 34 + ((i * 37) % 23 - 11) * (0.7 + p * 0.8) + Math.sin(p * 9 + i);
      const y = 18.4 + p * p * 8 + p * 12;
      dot(x, y, WH, i % 3 ? 2 : 3, 2);
      if (i % 3 === 0) dot(x, y - 0.85, hex("#c4d0e8"), 2, 2);
    }
    for (const [x, y] of [[9, 53], [13, 56], [55, 56], [59, 52], [34, 58], [30, 57.4], [48, 58]]) {
      dot(x, y, WH, 4, 2); dot(x + 0.4, y - 0.85, WH, 2, 2); dot(x + 1.7, y + 0.2, SUGAR[6], 2, 2);
    }
    if (f % 16 < 7) spark(12, 33, f % 16 < 4 ? 2.4 : 1.6, hex("#fff09a"));
    if ((f + 8) % 16 < 7) spark(57, 29, (f + 8) % 16 < 4 ? 2.4 : 1.6, hex("#fff09a"));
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
return beignet_hi;
}
]);
