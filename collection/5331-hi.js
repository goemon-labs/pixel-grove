window.pixelBatch("5331-hi",[
function(){
const recycle_station_hi = (() => {
  // 分別回収ステーション　12fps・48コマ
  const S = 164, Z = S / 68, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(AREA), over = new Uint32Array(AREA);
  let g = main;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  function h(s) { const n = parseInt(s.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 色並び（暗→明）を14段の階調にする
  function ramp(list) {
    const src = list.split(" ").map(s => h("#" + s)), a = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), q = f - k;
      const c = src[k], d = src[k + 1];
      a[i] = pack(Math.round((c & 255) + ((d & 255) - (c & 255)) * q),
        Math.round(((c >> 8) & 255) + (((d >> 8) & 255) - ((c >> 8) & 255)) * q),
        Math.round(((c >> 16) & 255) + (((d >> 16) & 255) - ((c >> 16) & 255)) * q));
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pk(r, v, x, y) {
    const k = Math.floor(v * 13 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  function hash(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  // なめらかなむら模様（質感用、平均0.5）
  const NT = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      let v = hash(x, y) * 0.2;
      for (const [s, w] of [[4, 0.3], [16, 0.5]]) {
        const xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi, m = 128 / s;
        const a = hash(xi, yi + s), b = hash((xi + 1) % m, yi + s), c = hash(xi, (yi + 1) % m + s), d = hash((xi + 1) % m, (yi + 1) % m + s);
        v += (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) * w;
      }
      NT[y * 128 + x] = v;
    }
  }
  function nz(x, y) { return NT[((y & 127) << 7) | (x & 127)]; }

  function set(x, y, c) {
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 指定範囲の画素を走査し、条件内なら色を置く。座標は0〜68の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円。f は色／階調（球の陰影）／関数(u,v,lx,ly,x,y)
  function E(cx, cy, rx, ry, f) {
    cx += 0.5; cy += 0.5; rx += 0.4; ry += 0.4;
    const kind = typeof f;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (kind === "number") return f;
      if (kind === "function") return f(u, v, lx, ly, x, y);
      return pk(f, lit(u, v) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  function lit(u, v) {
    const z = 1 - u * u - v * v;
    return 0.16 + 0.84 * (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(z > 0 ? z : 0));
  }
  function flat(f, u, v, x, y) { return pk(f, 0.86 - 0.3 * u - 0.38 * v + (nz(x, y) - 0.5) * 0.14, x, y); }
  function R(x0, y0, w, hh, f) {
    const kind = typeof f;
    scan(x0, y0, x0 + w, y0 + hh, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + hh) return 0;
      if (kind === "number") return f;
      const u = (lx - x0) / w, v = (ly - y0) / hh;
      return kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
    });
  }
  // 多角形
  function P(p, f) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    const kind = typeof f, n = p.length, xs = [];
    const ya = Math.max(1, Math.floor(b * Z)), yb = Math.min(S - 2, Math.ceil(d * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, k) => m - k);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(1, Math.ceil(xs[s] * Z - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[s + 1] * Z - 0.5) - 1);
        for (let x = xa; x <= xb; x++) {
          let col = f;
          if (kind !== "number") {
            const lx = (x + 0.5) / Z, u = (lx - a) / (c - a), v = (ly - b) / (d - b);
            col = kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
          }
          if (col) set(x, y, col);
        }
      }
    }
  }
  // 太さのある線（両端丸）。f(t,s,lx,ly,x,y)：t=始点→終点、s=左右(-1〜1)
  function C(x0, y0, x1, y1, w0, w1, f) {
    x0 += 0.5; y0 += 0.5; x1 += 0.5; y1 += 0.5;
    const r0 = w0 / 2, r1 = w1 / 2, m = Math.max(r0, r1) + 0.3;
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1, len = Math.sqrt(len2), kind = typeof f;
    const sign = -dy * -0.45 + dx * -0.55 > 0 ? 1 : -1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (kind === "number") return f;
      const side = ((ly - y0) * dx - (lx - x0) * dy) / len;
      const s = Math.max(-1, Math.min(1, side / r));
      if (kind === "function") return f(t, s, lx, ly, x, y);
      const q = s * sign;
      return pk(f, 0.3 + 0.45 * q + 0.35 * Math.sqrt(1 - q * q) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  // 縦の円筒（金属や瓶の帯状の反射つき）
  function CY(x0, y0, w, hh, f, tex) {
    R(x0, y0, w, hh, (u, v, lx, ly, x, y) => {
      let k = 1 - Math.abs(u - 0.3) / 0.72;
      if (u > 0.92) k += 0.14;
      return pk(f, k * 0.9 + 0.04 + (tex ? tex(u, v, lx, ly, x, y) : (nz(x, y) - 0.5) * 0.08), x, y);
    });
  }
  // 1画素幅の線（w画素まで太くできる）
  function L(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, dx = x1 * Z - ax, dy = y1 * Z - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n), y = Math.round(ay + dy * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const px = x + i, py = y + j;
        if (px > 0 && py > 0 && px < S - 1 && py < S - 1) set(px, py, c);
      }
    }
  }
  function D(lx, ly, c, s = 1) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) set(x + i, y + j, c);
    }
  }
  const KC = h("#251728"), WHITE = h("#ffffff");
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const saved = [bx0, by0, bx1, by1], prev = g;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    g = over;
    fn();
    g = prev;
    if (bx1 >= 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!over[i] && g[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) g[i] = KC;
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (over[i]) { g[i] = over[i]; over[i] = 0; }
        }
      }
    }
    bx0 = Math.min(bx0, saved[0]); by0 = Math.min(by0, saved[1]);
    bx1 = Math.max(bx1, saved[2]); by1 = Math.max(by1, saved[3]);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function cache(fn) {
    g = new Uint32Array(AREA);
    fn();
    const snap = g;
    g = main;
    return snap;
  }
  function paste(snap) {
    for (let i = 0; i < AREA; i++) if (snap[i]) g[i] = snap[i];
  }
  // 輪郭の付かない光・しぶき（設計座標、s画素角）
  function F(lx, ly, c, s = 2) { post.push(Math.round(lx * Z), Math.round(ly * Z), s, c); }
  function dotPx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function spark(lx, ly, r, c = WHITE, c2 = c) { post.push(Math.round(lx * Z), Math.round(ly * Z), -Math.max(1, Math.round(r * Z)), c, c2); }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? pack(24 + (n & 255) * 0.2 | 0, 12 + ((n >> 8) & 255) * 0.17 | 0, 32 + ((n >> 16) & 255) * 0.2 | 0) : 0;
      }
    }
    for (let k = 0; k < post.length;) {
      const x = post[k++], y = post[k++], s = post[k++], c = post[k++];
      if (s > 0) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dotPx(x + i, y + j, c);
      } else {
        const c2 = post[k++], r = -s;
        for (let d = 0; d <= r; d++) {
          const col = d * 2 <= r ? c : c2;
          dotPx(x - d, y, col); dotPx(x + d, y, col); dotPx(x, y - d, col); dotPx(x, y + d, col);
        }
        if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dotPx(x + a, y + b, c);
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const blue = ramp("111c3e 1d2f5e 2a5298 3d84cc 6fbcea bfe6ff");
  const green = ramp("0c2a20 174a34 23703f 3a9c47 72c64f bfe877");
  const yellow = ramp("5a3508 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("474662 666c85 959cb5 c4cbdc eef2fa ffffff");
  const red = ramp("4a0912 6e0f1e a3162a d02432 f0513f ff8a6a");
  const hole = h("#14121f"), hole2 = h("#2b2a3e");
  const bin = (x, r, s) => {
    layer(() => {
      R(x + 1, 27 + s, 16, 33 - s, (u, v, lx, ly, px, py) => {
        let k = u < 0.12 ? 0.82 : u < 0.72 ? 0.62 - u * 0.1 : 0.4;
        if (u > 0.72 && u < 0.76) k = 0.72;
        if (ly > 56) k -= 0.22;
        return pk(r, k - v * 0.06 + (nz(px, py >> 2) - 0.5) * 0.12, px, py);
      });
      L(x + 1.4, 56, x + 16.6, 56, r[1], 2);
      L(x + 2, 57, x + 12, 57, r[4]);
      L(x + 3, 30 + s, x + 3, 54, r[5]);
    });
    layer(() => {
      P([[x + 2, 22 + s], [x + 16, 22 + s], [x + 18.2, 28 + s], [x - 0.2, 28 + s]], (u, v, lx, ly, px, py) => pk(r, 0.92 - v * 0.2 - u * 0.2, px, py));
      R(x, 27 + s, 18, 3, (u, v, lx, ly, px, py) => pk(r, u < 0.65 ? 0.62 - v * 0.2 : 0.36, px, py));
      L(x + 0.3, 27.3 + s, x + 17.6, 27.3 + s, r[5]);
      L(x + 3, 23.4 + s, x + 12, 23.4 + s, r[5], 2);
    });
  };
  const slot = (x, y, w, hh, col) => {
    R(x, y, w, hh, col);
  };

  function scene(t, ph) {
    const gulp = t >= 15 && t < 21;
    const squash = t >= 15 && t < 18 ? 1 : 0;
    bin(5, blue, squash);
    bin(25, green, 0);
    bin(45, yellow, 0);
    const open = gulp ? (t < 17 ? 0 : t < 19 ? 0.4 : 0.8) : 1;
    // 缶の丸口
    E(14, 37.5, 4, 5.4, blue[1]);
    E(14.2, 37.8, 3.3, 4.8, hole);
    E(14.6, 40.6, 2.2, 1.4, hole2);
    // 瓶の形の口
    R(32, 32, 3, 4.4, hole); R(31, 36, 5, 2.4, hole); E(33, 41, 3, 3, hole); R(30, 39, 7, 4.6, hole);
    L(30.4, 44, 36.4, 44, green[4]);
    // 紙の横口
    R(46.6, 35.6, 13.8, 5.8, yellow[1]);
    slot(47.4, 36.4, 12.2, 4, hole);
    L(48, 39.6, 59, 39.6, hole2, 2);
    L(47, 41.8, 60, 41.8, yellow[5]);
    if (open < 1) {
      const hh = 12 * (1 - open);
      R(11, 32, 7, hh, (u, v, lx, ly, x, y) => pk(blue, 0.5 - u * 0.15, x, y));
      L(11, 32 + hh - 0.6, 17.6, 32 + hh - 0.6, blue[5], 2);
      if (open === 0) for (const x of [12, 14, 16]) D(x, 37.4, WHITE, 3);
    }
    // 正面の印
    layer(() => {
      R(12, 47.6, 5, 7.6, steel);
      L(12.3, 49.4, 16.6, 49.4, blue[2], 2);
      L(12.3, 53, 16.6, 53, blue[2], 2);
      R(13.2, 50.4, 2.6, 2, blue[3]);
    });
    layer(() => {
      R(52, 47, 6, 8, h("#fff0de"));
      for (const y of [49, 51, 53]) L(53, y, 56.6, y, yellow[1]);
      P([[56, 47], [58, 47], [58, 49]], yellow[0]);
    });
    const glow = t >= 20 && t < 38;
    const hi = t % 6 < 3;
    layer(() => {
      E(34, 51, 5.5, 5.5, glow ? green : (u, v, lx, ly, x, y) => pk(green, 0.34 - v * 0.14, x, y));
      E(34, 51, 4.4, 4.4, green[glow ? 2 : 1]);
      P([[31, 54.6], [30.6, 50], [33.4, 47.2], [39.4, 47], [38.8, 52], [36, 55]], (u, v, lx, ly, x, y) => (glow ?
        pk(yellow, (hi ? 0.9 : 0.72) - (u + v) * 0.14, x, y) : pk(green, 0.95 - (u + v) * 0.2, x, y)));
      if (glow) P([[31, 54.6], [30.6, 50], [33.4, 47.2], [39.4, 47], [38.8, 52], [36, 55]], (u, v, lx, ly, x, y) => pk(green, (hi ? 1 : 0.82) - (u + v) * 0.15, x, y));
      L(31.6, 55, 37.6, 49, green[2], 2);
      for (const k of [1.4, 3, 4.6]) {
        L(31.6 + k, 55 - k, 31.6 + k + 2.2, 55 - k - 0.2, green[2]);
        L(31.6 + k, 55 - k, 31.6 + k, 55 - k - 2.2, green[2]);
      }
    });
    if (glow) {
      const k = (t - 20) % 9;
      for (const [dx, dy] of [[-9, -4], [8, -5], [-8, 6], [9, 5]]) {
        spark(34.5 + dx * (1 + k * 0.04), 51.5 + dy, k < 4 ? 1.3 : 0.5, yellow[4], green[5]);
      }
    }
    // 投げ込まれる缶
    if (t < 15) {
      const k = t / 15;
      const x = 38 - 24 * k, y = 13 - 24 * k * (1 - k) + 24 * k * k;
      const a = k * Math.PI * 2.2;
      const dx = Math.sin(a) * 3.4, dy = -Math.cos(a) * 3.4;
      layer(() => {
        C(x - dx, y - dy, x + dx, y + dy, 6, 6, (q, s, lx, ly, px, py) => {
          const gl = s > -0.6 && s < -0.25 ? 0.3 : 0;
          if (q < 0.14 || q > 0.86) return pk(steel, 0.6 - s * 0.35 + gl, px, py);
          if (q > 0.42 && q < 0.6) return pk(steel, 0.85 - s * 0.2, px, py);
          return pk(red, 0.55 - s * 0.35 + gl, px, py);
        });
      });
      for (const [ex, ey] of [[8, -4], [9.4, -2], [10, 1.5]]) L(x + ex - 1, y + ey - 0.6, x + ex + 0.6, y + ey + 0.6, steel[2]);
    } else if (t < 19) {
      spark(7, 31 - (t - 15), 1.4, WHITE, blue[5]);
      spark(21, 31 - (t - 15), 1.4, WHITE, blue[5]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    bx0 = by0 = S; bx1 = by1 = -1;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return recycle_station_hi;
},
function(){
const barong_tagalog_hi = (() => {
  // 透かし刺繍のバロン礼服　12fps・48コマ
  const S = 164, Z = S / 68, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(AREA), over = new Uint32Array(AREA);
  let g = main;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  function h(s) { const n = parseInt(s.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 色並び（暗→明）を14段の階調にする
  function ramp(list) {
    const src = list.split(" ").map(s => h("#" + s)), a = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), q = f - k;
      const c = src[k], d = src[k + 1];
      a[i] = pack(Math.round((c & 255) + ((d & 255) - (c & 255)) * q),
        Math.round(((c >> 8) & 255) + (((d >> 8) & 255) - ((c >> 8) & 255)) * q),
        Math.round(((c >> 16) & 255) + (((d >> 16) & 255) - ((c >> 16) & 255)) * q));
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pk(r, v, x, y) {
    const k = Math.floor(v * 13 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  function hash(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  // なめらかなむら模様（質感用、平均0.5）
  const NT = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      let v = hash(x, y) * 0.2;
      for (const [s, w] of [[4, 0.3], [16, 0.5]]) {
        const xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi, m = 128 / s;
        const a = hash(xi, yi + s), b = hash((xi + 1) % m, yi + s), c = hash(xi, (yi + 1) % m + s), d = hash((xi + 1) % m, (yi + 1) % m + s);
        v += (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) * w;
      }
      NT[y * 128 + x] = v;
    }
  }
  function nz(x, y) { return NT[((y & 127) << 7) | (x & 127)]; }

  function set(x, y, c) {
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 指定範囲の画素を走査し、条件内なら色を置く。座標は0〜68の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円。f は色／階調（球の陰影）／関数(u,v,lx,ly,x,y)
  function E(cx, cy, rx, ry, f) {
    cx += 0.5; cy += 0.5; rx += 0.4; ry += 0.4;
    const kind = typeof f;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (kind === "number") return f;
      if (kind === "function") return f(u, v, lx, ly, x, y);
      return pk(f, lit(u, v) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  function lit(u, v) {
    const z = 1 - u * u - v * v;
    return 0.16 + 0.84 * (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(z > 0 ? z : 0));
  }
  function flat(f, u, v, x, y) { return pk(f, 0.86 - 0.3 * u - 0.38 * v + (nz(x, y) - 0.5) * 0.14, x, y); }
  function R(x0, y0, w, hh, f) {
    const kind = typeof f;
    scan(x0, y0, x0 + w, y0 + hh, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + hh) return 0;
      if (kind === "number") return f;
      const u = (lx - x0) / w, v = (ly - y0) / hh;
      return kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
    });
  }
  // 多角形
  function P(p, f) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    const kind = typeof f, n = p.length, xs = [];
    const ya = Math.max(1, Math.floor(b * Z)), yb = Math.min(S - 2, Math.ceil(d * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, k) => m - k);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(1, Math.ceil(xs[s] * Z - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[s + 1] * Z - 0.5) - 1);
        for (let x = xa; x <= xb; x++) {
          let col = f;
          if (kind !== "number") {
            const lx = (x + 0.5) / Z, u = (lx - a) / (c - a), v = (ly - b) / (d - b);
            col = kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
          }
          if (col) set(x, y, col);
        }
      }
    }
  }
  // 太さのある線（両端丸）。f(t,s,lx,ly,x,y)：t=始点→終点、s=左右(-1〜1)
  function C(x0, y0, x1, y1, w0, w1, f) {
    x0 += 0.5; y0 += 0.5; x1 += 0.5; y1 += 0.5;
    const r0 = w0 / 2, r1 = w1 / 2, m = Math.max(r0, r1) + 0.3;
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1, len = Math.sqrt(len2), kind = typeof f;
    const sign = -dy * -0.45 + dx * -0.55 > 0 ? 1 : -1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (kind === "number") return f;
      const side = ((ly - y0) * dx - (lx - x0) * dy) / len;
      const s = Math.max(-1, Math.min(1, side / r));
      if (kind === "function") return f(t, s, lx, ly, x, y);
      const q = s * sign;
      return pk(f, 0.3 + 0.45 * q + 0.35 * Math.sqrt(1 - q * q) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  // 縦の円筒（金属や瓶の帯状の反射つき）
  function CY(x0, y0, w, hh, f, tex) {
    R(x0, y0, w, hh, (u, v, lx, ly, x, y) => {
      let k = 1 - Math.abs(u - 0.3) / 0.72;
      if (u > 0.92) k += 0.14;
      return pk(f, k * 0.9 + 0.04 + (tex ? tex(u, v, lx, ly, x, y) : (nz(x, y) - 0.5) * 0.08), x, y);
    });
  }
  // 1画素幅の線（w画素まで太くできる）
  function L(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, dx = x1 * Z - ax, dy = y1 * Z - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n), y = Math.round(ay + dy * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const px = x + i, py = y + j;
        if (px > 0 && py > 0 && px < S - 1 && py < S - 1) set(px, py, c);
      }
    }
  }
  function D(lx, ly, c, s = 1) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) set(x + i, y + j, c);
    }
  }
  const KC = h("#251728"), WHITE = h("#ffffff");
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const saved = [bx0, by0, bx1, by1], prev = g;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    g = over;
    fn();
    g = prev;
    if (bx1 >= 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!over[i] && g[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) g[i] = KC;
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (over[i]) { g[i] = over[i]; over[i] = 0; }
        }
      }
    }
    bx0 = Math.min(bx0, saved[0]); by0 = Math.min(by0, saved[1]);
    bx1 = Math.max(bx1, saved[2]); by1 = Math.max(by1, saved[3]);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function cache(fn) {
    g = new Uint32Array(AREA);
    fn();
    const snap = g;
    g = main;
    return snap;
  }
  function paste(snap) {
    for (let i = 0; i < AREA; i++) if (snap[i]) g[i] = snap[i];
  }
  // 輪郭の付かない光・しぶき（設計座標、s画素角）
  function F(lx, ly, c, s = 2) { post.push(Math.round(lx * Z), Math.round(ly * Z), s, c); }
  function dotPx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function spark(lx, ly, r, c = WHITE, c2 = c) { post.push(Math.round(lx * Z), Math.round(ly * Z), -Math.max(1, Math.round(r * Z)), c, c2); }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? pack(24 + (n & 255) * 0.2 | 0, 12 + ((n >> 8) & 255) * 0.17 | 0, 32 + ((n >> 16) & 255) * 0.2 | 0) : 0;
      }
    }
    for (let k = 0; k < post.length;) {
      const x = post[k++], y = post[k++], s = post[k++], c = post[k++];
      if (s > 0) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dotPx(x + i, y + j, c);
      } else {
        const c2 = post[k++], r = -s;
        for (let d = 0; d <= r; d++) {
          const col = d * 2 <= r ? c : c2;
          dotPx(x - d, y, col); dotPx(x + d, y, col); dotPx(x, y - d, col); dotPx(x, y + d, col);
        }
        if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dotPx(x + a, y + b, c);
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const linen = ramp("8a6a58 a98a72 c9a98f ecd2b8 f8e4ce fff0de fffaf2 ffffff");
  const gold = ramp("8a5412 cf8d1e ffcb3d fff09a ffffff");
  // 薄手の透け布：縦糸の筋と細かな織り目
  const cloth = (k, x, y) => {
    if ((x % 4) === 0) k += 0.05;
    if (((x ^ y) & 1) === 0) k -= 0.025;
    return pk(linen, k + (nz(x * 4, y >> 2) - 0.5) * 0.1, x, y);
  };

  const sleeves = cache(() => {
    // 袖
    for (const s of [-1, 1]) {
      const m = x => 34.5 + s * x;
      const base = s < 0 ? 0.8 : 0.62;
      layer(() => {
        P([[m(11), 14], [m(19.4), 17], [m(27.6), 49], [m(19), 52]], (u, v, lx, ly, x, y) => {
          const d = Math.abs(lx - 34.5);
          const fold = Math.sin((d * 1.0 - ly * 0.26) * 1.6);
          let k = base + (fold > 0.75 ? 0.1 : fold < -0.85 ? -0.14 : 0);
          return cloth(k, x, y);
        });
        L(m(15), 21, m(22.4), 46, linen[s < 0 ? 3 : 2]);
        P([[m(19), 46.6], [m(27), 44.6], [m(28.4), 51], [m(20), 53.4]], (u, v, lx, ly, x, y) => cloth(base - 0.12, x, y));
        L(m(19.2), 47.2, m(27), 45.2, linen[7]);
        L(m(20), 50, m(27.6), 47.8, linen[2]);
        L(m(20.2), 52, m(28), 49.8, linen[6]);
      });
    }
  });
  const SIN = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) SIN[i] = Math.sin(i * Math.PI / 512);
  const sn = a => SIN[(a * 162.97466 | 0) & 1023];

  function scene(t, ph) {
    const sway = y => y > 42 ? 2 * Math.sin(ph * 2 - y * 0.12) * (y - 42) / 18 : 0;
    paste(sleeves);
    // 身ごろ
    const half = y => y < 16 ? 9 + (y - 11) : y < 30 ? 15 - (y - 16) / 6 : 12.7 + (y - 30) / 10;
    layer(() => {
      scan(17, 11, 52, 62.4, (lx, ly, x, y) => {
        if (ly < 11 || ly > 62) return 0;
        const u = lx - 34.5 - sway(ly), hf = half(ly) + 0.4;
        if (u < -hf || u > hf) return 0;
        let k = u < -hf + 2.6 ? 0.96 : u > hf - 3.6 ? 0.52 : u > 5 ? 0.66 : 0.8;
        const fold = sn(u * 0.75 + ly * 0.08 + 6.2832 + (ly > 40 ? sn(ph * 2 - ly * 0.12 + 12.5664) * 1.4 : 0) + 12.5664);
        if (ly > 34) k += fold * 0.1 * Math.min(1, (ly - 34) / 14);
        if (ly > 36 && (Math.abs(u + 8.2) < 0.25 || Math.abs(u - 9) < 0.25)) k -= 0.22;
        if (ly > 57.6) k = ly < 58.3 ? 0.36 : k - 0.08;
        if (ly > 60.4 && ly < 60.9 && (x & 3) < 2) k = 0.32;
        return cloth(k, x, y);
      });
    });
    // 胸の当て布と透かし刺繍
    R(26, 16, 17, 30, (u, v, lx, ly, x, y) => ((x % 3 === 0 && y % 3 === 0) ? linen[2] : cloth(0.68 - u * 0.08, x, y)));
    for (const x of [26.2, 28, 41, 42.8]) L(x, 16, x, 46, linen[x < 30 ? 2 : 3]);
    L(26, 46, 43, 46, linen[2]);
    const step = t < 36 ? Math.floor(t / 5) : 7;
    for (let k = 0; k < 7; k++) {
      const y = 19 + k * 4 + 0.5;
      const on = k <= step, fresh = k === step && t < 36;
      const c = !on ? linen[2] : fresh ? gold[3] : WHITE;
      const sh = on ? linen[2] : linen[3];
      for (const cx of [30.5, 38.5]) {
        // 四弁の花と葉
        for (const [dx, dy] of [[-0.9, 0], [0.9, 0], [0, -0.9], [0, 0.9]]) {
          E(cx - 0.5 + dx, y - 0.5 + dy, 0.35, 0.35, c);
          D(cx + dx * 1.1, y + dy * 1.1 + 0.4, sh, 1);
        }
        D(cx - 0.3, y - 0.3, on ? gold[1] : linen[1], 2);
        if (on) {
          for (const s of [-1, 1]) {
            L(cx + s * 0.6, y + 1, cx + s * 2, y + 2.2, c);
            D(cx + s * 2.2, y + 1.8, c, 2);
            D(cx + s * 2.2, y - 1.8, c, 1);
          }
          D(cx, y + 2.2, c, 2);
        }
      }
      for (const cx of [27.2, 42]) D(cx, y + 1.4, c, on ? 2 : 1);
    }
    // 前立てとボタン
    R(33, 15, 3, 32, (u, v, lx, ly, x, y) => cloth(u < 0.7 ? 0.84 : 0.6, x, y));
    L(32.9, 16, 32.9, 46.6, linen[2]);
    L(36, 16, 36, 46.6, linen[2]);
    for (let y = 19; y < 46; y += 6) {
      E(34, y + 0.2, 0.7, 0.7, linen[2]);
      E(34, y + 0.1, 0.4, 0.4, gold[2]);
      D(34.2, y + 0.3, gold[4], 1);
    }
    // 立ち襟
    layer(() => {
      P([[25, 8], [33.4, 10], [33, 16.4], [26, 14]], (u, v, lx, ly, x, y) => cloth(0.98 - v * 0.14, x, y));
      P([[35.6, 10], [44, 8], [43, 14], [36, 16.4]], (u, v, lx, ly, x, y) => cloth(0.84 - v * 0.18, x, y));
      P([[33, 9], [36, 9], [36, 12.4], [33, 12.4]], h("#733828"));
      L(26.2, 12.2, 32.6, 14.2, linen[3]);
      L(36.4, 14.2, 42.6, 12.2, linen[2]);
      L(26, 9.6, 32.6, 11.2, linen[4]);
      L(36.4, 11.2, 43, 9.6, linen[3]);
    });
    if (t >= 36) {
      const y = 18 + (t - 36) * 2.4;
      spark(30, y, 2.2, WHITE, gold[3]);
      spark(39, y + 4, 1.3, WHITE, gold[3]);
    } else if (step < 7) {
      spark(t % 10 < 5 ? 25.5 : 43.5, 19.5 + step * 4, 1.4, WHITE, gold[3]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    bx0 = by0 = S; bx1 = by1 = -1;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return barong_tagalog_hi;
},
function(){
const djellaba_hi = (() => {
  // 尖り頭巾のジュラバ　12fps・48コマ
  const S = 164, Z = S / 68, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(AREA), over = new Uint32Array(AREA);
  let g = main;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  function h(s) { const n = parseInt(s.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 色並び（暗→明）を14段の階調にする
  function ramp(list) {
    const src = list.split(" ").map(s => h("#" + s)), a = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), q = f - k;
      const c = src[k], d = src[k + 1];
      a[i] = pack(Math.round((c & 255) + ((d & 255) - (c & 255)) * q),
        Math.round(((c >> 8) & 255) + (((d >> 8) & 255) - ((c >> 8) & 255)) * q),
        Math.round(((c >> 16) & 255) + (((d >> 16) & 255) - ((c >> 16) & 255)) * q));
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pk(r, v, x, y) {
    const k = Math.floor(v * 13 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  function hash(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  // なめらかなむら模様（質感用、平均0.5）
  const NT = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      let v = hash(x, y) * 0.2;
      for (const [s, w] of [[4, 0.3], [16, 0.5]]) {
        const xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi, m = 128 / s;
        const a = hash(xi, yi + s), b = hash((xi + 1) % m, yi + s), c = hash(xi, (yi + 1) % m + s), d = hash((xi + 1) % m, (yi + 1) % m + s);
        v += (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) * w;
      }
      NT[y * 128 + x] = v;
    }
  }
  function nz(x, y) { return NT[((y & 127) << 7) | (x & 127)]; }

  function set(x, y, c) {
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 指定範囲の画素を走査し、条件内なら色を置く。座標は0〜68の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円。f は色／階調（球の陰影）／関数(u,v,lx,ly,x,y)
  function E(cx, cy, rx, ry, f) {
    cx += 0.5; cy += 0.5; rx += 0.4; ry += 0.4;
    const kind = typeof f;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (kind === "number") return f;
      if (kind === "function") return f(u, v, lx, ly, x, y);
      return pk(f, lit(u, v) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  function lit(u, v) {
    const z = 1 - u * u - v * v;
    return 0.16 + 0.84 * (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(z > 0 ? z : 0));
  }
  function flat(f, u, v, x, y) { return pk(f, 0.86 - 0.3 * u - 0.38 * v + (nz(x, y) - 0.5) * 0.14, x, y); }
  function R(x0, y0, w, hh, f) {
    const kind = typeof f;
    scan(x0, y0, x0 + w, y0 + hh, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + hh) return 0;
      if (kind === "number") return f;
      const u = (lx - x0) / w, v = (ly - y0) / hh;
      return kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
    });
  }
  // 多角形
  function P(p, f) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    const kind = typeof f, n = p.length, xs = [];
    const ya = Math.max(1, Math.floor(b * Z)), yb = Math.min(S - 2, Math.ceil(d * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, k) => m - k);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(1, Math.ceil(xs[s] * Z - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[s + 1] * Z - 0.5) - 1);
        for (let x = xa; x <= xb; x++) {
          let col = f;
          if (kind !== "number") {
            const lx = (x + 0.5) / Z, u = (lx - a) / (c - a), v = (ly - b) / (d - b);
            col = kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
          }
          if (col) set(x, y, col);
        }
      }
    }
  }
  // 太さのある線（両端丸）。f(t,s,lx,ly,x,y)：t=始点→終点、s=左右(-1〜1)
  function C(x0, y0, x1, y1, w0, w1, f) {
    x0 += 0.5; y0 += 0.5; x1 += 0.5; y1 += 0.5;
    const r0 = w0 / 2, r1 = w1 / 2, m = Math.max(r0, r1) + 0.3;
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1, len = Math.sqrt(len2), kind = typeof f;
    const sign = -dy * -0.45 + dx * -0.55 > 0 ? 1 : -1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (kind === "number") return f;
      const side = ((ly - y0) * dx - (lx - x0) * dy) / len;
      const s = Math.max(-1, Math.min(1, side / r));
      if (kind === "function") return f(t, s, lx, ly, x, y);
      const q = s * sign;
      return pk(f, 0.3 + 0.45 * q + 0.35 * Math.sqrt(1 - q * q) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  // 縦の円筒（金属や瓶の帯状の反射つき）
  function CY(x0, y0, w, hh, f, tex) {
    R(x0, y0, w, hh, (u, v, lx, ly, x, y) => {
      let k = 1 - Math.abs(u - 0.3) / 0.72;
      if (u > 0.92) k += 0.14;
      return pk(f, k * 0.9 + 0.04 + (tex ? tex(u, v, lx, ly, x, y) : (nz(x, y) - 0.5) * 0.08), x, y);
    });
  }
  // 1画素幅の線（w画素まで太くできる）
  function L(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, dx = x1 * Z - ax, dy = y1 * Z - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n), y = Math.round(ay + dy * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const px = x + i, py = y + j;
        if (px > 0 && py > 0 && px < S - 1 && py < S - 1) set(px, py, c);
      }
    }
  }
  function D(lx, ly, c, s = 1) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) set(x + i, y + j, c);
    }
  }
  const KC = h("#251728"), WHITE = h("#ffffff");
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const saved = [bx0, by0, bx1, by1], prev = g;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    g = over;
    fn();
    g = prev;
    if (bx1 >= 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!over[i] && g[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) g[i] = KC;
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (over[i]) { g[i] = over[i]; over[i] = 0; }
        }
      }
    }
    bx0 = Math.min(bx0, saved[0]); by0 = Math.min(by0, saved[1]);
    bx1 = Math.max(bx1, saved[2]); by1 = Math.max(by1, saved[3]);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function cache(fn) {
    g = new Uint32Array(AREA);
    fn();
    const snap = g;
    g = main;
    return snap;
  }
  function paste(snap) {
    for (let i = 0; i < AREA; i++) if (snap[i]) g[i] = snap[i];
  }
  // 輪郭の付かない光・しぶき（設計座標、s画素角）
  function F(lx, ly, c, s = 2) { post.push(Math.round(lx * Z), Math.round(ly * Z), s, c); }
  function dotPx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function spark(lx, ly, r, c = WHITE, c2 = c) { post.push(Math.round(lx * Z), Math.round(ly * Z), -Math.max(1, Math.round(r * Z)), c, c2); }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? pack(24 + (n & 255) * 0.2 | 0, 12 + ((n >> 8) & 255) * 0.17 | 0, 32 + ((n >> 16) & 255) * 0.2 | 0) : 0;
      }
    }
    for (let k = 0; k < post.length;) {
      const x = post[k++], y = post[k++], s = post[k++], c = post[k++];
      if (s > 0) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dotPx(x + i, y + j, c);
      } else {
        const c2 = post[k++], r = -s;
        for (let d = 0; d <= r; d++) {
          const col = d * 2 <= r ? c : c2;
          dotPx(x - d, y, col); dotPx(x + d, y, col); dotPx(x, y - d, col); dotPx(x, y + d, col);
        }
        if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dotPx(x + a, y + b, c);
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const sand = ramp("5a3a34 8a6654 b08c72 c9a98f ecd2b8 fff0de fffaf2");
  const brown = ramp("2e140e 4a2418 733828 a4552f cf7f42 efb066");
  const navy = ramp("14182e 1d2f5e 2a5298 3d84cc 6fbcea");
  const green = ramp("0c2a20 174a34 23703f 3a9c47 72c64f bfe877");
  const SIN = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) SIN[i] = Math.sin(i * Math.PI / 512);
  const sn = a => SIN[(a * 162.97466 | 0) & 1023];
  // 縦縞の厚手ウール
  const stripe = (u, light, x, y) => {
    const k = ((u % 7) + 7) % 7;
    const tex = (nz(x * 3, y * 3) - 0.5) * 0.2 + (((x + y * 2) % 4) === 0 ? -0.07 : 0);
    if (k < 1) return pk(brown, light + tex - 0.1, x, y);
    if (k < 2) return pk(navy, light + tex - 0.15, x, y);
    if (k > 4.3 && k < 4.6) return pk(brown, light + tex + 0.1, x, y);
    return pk(sand, light + tex, x, y);
  };

  const memo = [];
  function scene(t) {
    const k = t % 24;
    if (memo[k]) { paste(memo[k][0]); for (const v of memo[k][1]) post.push(v); return; }
    draw(k, k * Math.PI / 24);
    memo[k] = [main.slice(), post.slice()];
  }
  function draw(t, ph) {
    const gust = Math.sin(ph * 2);
    const puff = 1.5 + 1.5 * gust;
    const flap = (x, y) => y > 34 ? (y - 34) / 26 * (2 * gust + 1.5 * Math.sin(ph * 4 + x * 0.3)) : 0;
    // 後ろの尖り頭巾
    layer(() => {
      const tipx = 46.5 + puff, tipy = 4 + gust;
      P([[22, 29], [20 - puff * 0.5, 20], [24, 13], [33, 9], [tipx, tipy], [46.5 + puff * 0.5, 13], [49 + puff, 22], [44, 30]], (u, v, lx, ly, x, y) =>
        stripe(lx + ly * 0.5 - puff * v * 0.5, 0.9 - u * 0.5 - (ly > 24 ? 0.1 : 0), x, y));
      L(33, 11, tipx - 2, tipy + 1, sand[6]);
      L(46, 9 + gust * 0.5, 47.5 + puff * 0.6, 20, sand[1]);
      E(tipx + 1, tipy + 2, 2, 2, brown);
    });
    // 袖
    for (const s of [-1, 1]) {
      const pts = s < 0 ? [[22, 24], [27.4, 30], [17 - puff * 0.4, 49.4], [6.6 - puff * 0.4, 45]] :
        [[46.6, 24], [41.6, 30], [52 + puff * 0.6, 49.4], [61.6, 44]];
      layer(() => {
        P(pts, (u, v, lx, ly, x, y) => {
          const fold = Math.sin((lx * s * 0.9 + ly * 0.5) * 1.1);
          return stripe(lx - s * ly / 3, (s < 0 ? 0.82 : 0.56) + fold * 0.09, x, y);
        });
        L(pts[3][0], pts[3][1], pts[2][0], pts[2][1], brown[2], 3);
        L(pts[3][0], pts[3][1] - 0.6, pts[2][0], pts[2][1] - 0.6, sand[5]);
      });
    }
    // 身ごろ
    const colX = new Float32Array(S);
    for (let x = 0; x < S; x++) colX[x] = 1.5 * sn(ph * 4 + (x + 0.5) / Z * 0.3);
    layer(() => {
      for (let y = Math.ceil(22 * Z); y <= Math.floor(62.2 * Z); y++) {
        const ly = (y + 0.5) / Z;
        const half = (ly < 27 ? 8 + (ly - 22) * 1.2 : 13 + (ly - 27) * 0.19) + 0.4;
        const k = ly > 34 ? (ly - 34) / 26 : 0, depth = ly > 34 ? 0.13 * Math.min(1, (ly - 34) / 12) : 0;
        const wav = 0.8 * sn(ph * 2 + ly * 0.1), lean = (30 - ly) / 140;
        const xa = Math.floor((34.5 - half + Math.min(0, k * (2 * gust - 1.5))) * Z);
        const xb = Math.ceil((34.5 + half + Math.max(0, k * (2 * gust + 1.5))) * Z);
        for (let x = xa; x <= xb; x++) {
          const lx = (x + 0.5) / Z;
          const o = k * (2 * gust + colX[x]);
          const u = lx - 34.5 - o;
          if (u < -half || u > half) continue;
          const hem = 59 + 1.5 * sn((lx - o) * 0.45 - ph * 4);
          if (ly > hem) continue;
          const light = 0.74 - u / half * 0.16 + (depth ? sn(u * 0.72 + wav) * depth : 0);
          set(x, y, ly > hem - 1.4 ? pk(brown, light - 0.05 + (ly > hem - 0.6 ? -0.2 : 0), x, y) : stripe(u + u * lean + 2, light, x, y));
        }
      }
    });
    // 頭巾の開口部
    layer(() => {
      E(33, 22, 9.5 + puff * 0.3, 9, (u, v, lx, ly, x, y) => pk(sand, 0.72 - u * 0.2 - v * 0.2 + (nz(x * 3, y * 3) - 0.5) * 0.2, x, y));
      E(33, 23, 6.8, 6.8, brown[1]);
      E(33, 24.6, 5.2, 4.6, (u, v, lx, ly, x, y) => pk(brown, 0.02 + Math.max(0, v - 0.4) * 0.4, x, y));
      for (let i = 0; i < 48; i++) {
        const a = i * Math.PI / 24;
        D(33.3 + Math.cos(a) * (8.4 + puff * 0.2), 22.3 + Math.sin(a) * 7.9, i % 3 ? brown[3] : sand[6], 2);
      }
    });
    // 胸の組紐
    const cs = gust * 1.5;
    layer(() => {
      const braid = (a, s, lx, ly, x, y) => pk(green, 0.55 - s * 0.3 + (((x + y) % 5) < 2 ? 0.22 : -0.08), x, y);
      C(28, 30, 33.4, 35.4, 1.8, 1.8, braid);
      C(39.4, 30, 34.4, 35.4, 1.8, 1.8, braid);
      C(33.3, 36, 33.3, 44.6, 1.3, 1.3, braid);
      C(34.7, 36, 34.7, 44.6, 1.3, 1.3, braid);
      for (let y = 37; y < 45; y += 2) L(33, y, 36, y + 1, green[4]);
      E(34, 35, 2, 2, green);
    });
    layer(() => {
      E(34 + cs, 46, 2, 2, green);
      P([[33 + cs, 47], [36.4 + cs, 47], [38.6 + cs * 2, 53.6], [31 + cs * 2, 53.6]], (u, v, lx, ly, x, y) =>
        pk(green, 0.64 - u * 0.3 + (((lx - cs * (1 + v)) * 1.6) % 1 < 0.35 ? -0.2 : 0.05), x, y));
    });
    if (gust > 0.4) {
      const k = t % 6;
      L(5 + k, 56.5, 9.5 + k, 56.5, h("#bfe6ff"), 2);
      L(54 + k, 34, 57.5 + k, 34, h("#bfe6ff"), 2);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    bx0 = by0 = S; bx1 = by1 = -1;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return djellaba_hi;
},
function(){
const kamishimo_hi = (() => {
  // 武家の裃　12fps・48コマ
  const S = 164, Z = S / 68, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(AREA), over = new Uint32Array(AREA);
  let g = main;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  function h(s) { const n = parseInt(s.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 色並び（暗→明）を14段の階調にする
  function ramp(list) {
    const src = list.split(" ").map(s => h("#" + s)), a = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), q = f - k;
      const c = src[k], d = src[k + 1];
      a[i] = pack(Math.round((c & 255) + ((d & 255) - (c & 255)) * q),
        Math.round(((c >> 8) & 255) + (((d >> 8) & 255) - ((c >> 8) & 255)) * q),
        Math.round(((c >> 16) & 255) + (((d >> 16) & 255) - ((c >> 16) & 255)) * q));
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pk(r, v, x, y) {
    const k = Math.floor(v * 13 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  function hash(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  // なめらかなむら模様（質感用、平均0.5）
  const NT = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      let v = hash(x, y) * 0.2;
      for (const [s, w] of [[4, 0.3], [16, 0.5]]) {
        const xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi, m = 128 / s;
        const a = hash(xi, yi + s), b = hash((xi + 1) % m, yi + s), c = hash(xi, (yi + 1) % m + s), d = hash((xi + 1) % m, (yi + 1) % m + s);
        v += (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) * w;
      }
      NT[y * 128 + x] = v;
    }
  }
  function nz(x, y) { return NT[((y & 127) << 7) | (x & 127)]; }

  function set(x, y, c) {
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 指定範囲の画素を走査し、条件内なら色を置く。座標は0〜68の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円。f は色／階調（球の陰影）／関数(u,v,lx,ly,x,y)
  function E(cx, cy, rx, ry, f) {
    cx += 0.5; cy += 0.5; rx += 0.4; ry += 0.4;
    const kind = typeof f;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (kind === "number") return f;
      if (kind === "function") return f(u, v, lx, ly, x, y);
      return pk(f, lit(u, v) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  function lit(u, v) {
    const z = 1 - u * u - v * v;
    return 0.16 + 0.84 * (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(z > 0 ? z : 0));
  }
  function flat(f, u, v, x, y) { return pk(f, 0.86 - 0.3 * u - 0.38 * v + (nz(x, y) - 0.5) * 0.14, x, y); }
  function R(x0, y0, w, hh, f) {
    const kind = typeof f;
    scan(x0, y0, x0 + w, y0 + hh, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + hh) return 0;
      if (kind === "number") return f;
      const u = (lx - x0) / w, v = (ly - y0) / hh;
      return kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
    });
  }
  // 多角形
  function P(p, f) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    const kind = typeof f, n = p.length, xs = [];
    const ya = Math.max(1, Math.floor(b * Z)), yb = Math.min(S - 2, Math.ceil(d * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, k) => m - k);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(1, Math.ceil(xs[s] * Z - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[s + 1] * Z - 0.5) - 1);
        for (let x = xa; x <= xb; x++) {
          let col = f;
          if (kind !== "number") {
            const lx = (x + 0.5) / Z, u = (lx - a) / (c - a), v = (ly - b) / (d - b);
            col = kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
          }
          if (col) set(x, y, col);
        }
      }
    }
  }
  // 太さのある線（両端丸）。f(t,s,lx,ly,x,y)：t=始点→終点、s=左右(-1〜1)
  function C(x0, y0, x1, y1, w0, w1, f) {
    x0 += 0.5; y0 += 0.5; x1 += 0.5; y1 += 0.5;
    const r0 = w0 / 2, r1 = w1 / 2, m = Math.max(r0, r1) + 0.3;
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1, len = Math.sqrt(len2), kind = typeof f;
    const sign = -dy * -0.45 + dx * -0.55 > 0 ? 1 : -1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (kind === "number") return f;
      const side = ((ly - y0) * dx - (lx - x0) * dy) / len;
      const s = Math.max(-1, Math.min(1, side / r));
      if (kind === "function") return f(t, s, lx, ly, x, y);
      const q = s * sign;
      return pk(f, 0.3 + 0.45 * q + 0.35 * Math.sqrt(1 - q * q) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  // 縦の円筒（金属や瓶の帯状の反射つき）
  function CY(x0, y0, w, hh, f, tex) {
    R(x0, y0, w, hh, (u, v, lx, ly, x, y) => {
      let k = 1 - Math.abs(u - 0.3) / 0.72;
      if (u > 0.92) k += 0.14;
      return pk(f, k * 0.9 + 0.04 + (tex ? tex(u, v, lx, ly, x, y) : (nz(x, y) - 0.5) * 0.08), x, y);
    });
  }
  // 1画素幅の線（w画素まで太くできる）
  function L(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, dx = x1 * Z - ax, dy = y1 * Z - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n), y = Math.round(ay + dy * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const px = x + i, py = y + j;
        if (px > 0 && py > 0 && px < S - 1 && py < S - 1) set(px, py, c);
      }
    }
  }
  function D(lx, ly, c, s = 1) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) set(x + i, y + j, c);
    }
  }
  const KC = h("#251728"), WHITE = h("#ffffff");
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const saved = [bx0, by0, bx1, by1], prev = g;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    g = over;
    fn();
    g = prev;
    if (bx1 >= 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!over[i] && g[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) g[i] = KC;
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (over[i]) { g[i] = over[i]; over[i] = 0; }
        }
      }
    }
    bx0 = Math.min(bx0, saved[0]); by0 = Math.min(by0, saved[1]);
    bx1 = Math.max(bx1, saved[2]); by1 = Math.max(by1, saved[3]);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function cache(fn) {
    g = new Uint32Array(AREA);
    fn();
    const snap = g;
    g = main;
    return snap;
  }
  function paste(snap) {
    for (let i = 0; i < AREA; i++) if (snap[i]) g[i] = snap[i];
  }
  // 輪郭の付かない光・しぶき（設計座標、s画素角）
  function F(lx, ly, c, s = 2) { post.push(Math.round(lx * Z), Math.round(ly * Z), s, c); }
  function dotPx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function spark(lx, ly, r, c = WHITE, c2 = c) { post.push(Math.round(lx * Z), Math.round(ly * Z), -Math.max(1, Math.round(r * Z)), c, c2); }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? pack(24 + (n & 255) * 0.2 | 0, 12 + ((n >> 8) & 255) * 0.17 | 0, 32 + ((n >> 16) & 255) * 0.2 | 0) : 0;
      }
    }
    for (let k = 0; k < post.length;) {
      const x = post[k++], y = post[k++], s = post[k++], c = post[k++];
      if (s > 0) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dotPx(x + i, y + j, c);
      } else {
        const c2 = post[k++], r = -s;
        for (let d = 0; d <= r; d++) {
          const col = d * 2 <= r ? c : c2;
          dotPx(x - d, y, col); dotPx(x + d, y, col); dotPx(x, y - d, col); dotPx(x, y + d, col);
        }
        if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dotPx(x + a, y + b, c);
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const ai = ramp("0e1530 16224a 1d2f5e 2a5298 3d84cc 6fbcea bfe6ff");
  const white = ramp("666c85 959cb5 c4cbdc eef2fa ffffff");
  const slate = ramp("14121f 2b2a3e 474662 666c85 959cb5");
  // 小紋（細かな点を千鳥に散らす）を入れた麻地
  const komon = (base, d) => (u, v, lx, ly, x, y) => {
    const yy = y - Math.round(d * Z);
    let k = base + (nz(x * 5, yy) - 0.5) * 0.1 + (((x + yy) & 1) ? 0.02 : -0.02);
    if ((x % 6 === 0 && yy % 6 === 0) || (x % 6 === 3 && yy % 6 === 3)) k += 0.36;
    return pk(ai, k, x, y);
  };

  function scene(t, ph) {
    const bow = t < 14 ? 0 : t < 22 ? (t - 13) / 8 : t < 32 ? 1 : t < 40 ? 1 - (t - 31) / 9 : 0;
    const d = 7 * bow, s = 4 * bow;
    // 袴
    layer(() => {
      P([[23, 36 + d], [45, 36 + d], [53.6 + s, 60.6], [35.4, 60.6], [34.4, 53], [33.4, 60.6], [14.6 - s, 60.6]], (u, v, lx, ly, x, y) =>
        komon(lx < 34.4 ? 0.44 : 0.3, d)(u, v, lx, ly, x, y));
      const fold = (x0, x1, a, b) => {
        L(x0, 39.5 + d, x1, 60, ai[a], 3);
        L(x0 - 0.5, 39.5 + d, x1 - 0.7, 60, ai[b]);
      };
      fold(27, 20 - s, 1, 4);
      fold(31, 27 - s * 0.5, 1, 4);
      fold(41.6, 48.6 + s, 0, 3);
      fold(37.6, 41.6 + s * 0.5, 0, 3);
      L(23.4, 39 + d, 16.4 - s, 59.6, ai[5]);
    });
    // 袖口の白小袖
    layer(() => {
      P([[18, 19 + d], [25.4, 24 + d], [22, 36.4 + d], [12.6, 33 + d]], (u, v, lx, ly, x, y) => pk(white, 0.86 - v * 0.34 + (Math.sin(lx * 1.6 + ly * 0.5) > 0.7 ? -0.16 : 0), x, y));
      P([[50.6, 19 + d], [43, 24 + d], [46.4, 36.4 + d], [56, 33 + d]], (u, v, lx, ly, x, y) => pk(white, 0.66 - v * 0.34 + (Math.sin(lx * 1.6 - ly * 0.5) > 0.7 ? -0.16 : 0), x, y));
    });
    // 胸元
    layer(() => {
      P([[24, 13 + d], [45.4, 13 + d], [43.4, 36 + d], [25.4, 36 + d]], (u, v, lx, ly, x, y) => pk(slate, 0.5 - u * 0.15, x, y));
      P([[28, 13 + d], [34.6, 24 + d], [34.6, 29.4 + d], [25, 17 + d]], (u, v, lx, ly, x, y) => pk(white, 0.96 - v * 0.14, x, y));
      P([[41.4, 13 + d], [34.4, 24 + d], [34.4, 29.4 + d], [44, 17 + d]], (u, v, lx, ly, x, y) => pk(white, 0.72 - v * 0.14, x, y));
      L(28, 13.4 + d, 34.4, 24.4 + d, white[1]);
      L(41.4, 13.4 + d, 34.6, 24.4 + d, white[1]);
      P([[29, 13 + d], [40.4, 13 + d], [34.5, 23.4 + d]], h("#c9a98f"));
      P([[31, 13 + d], [38.4, 13 + d], [34.5, 19.4 + d]], slate[0]);
    });
    // 肩衣（張った肩）
    layer(() => {
      P([[4.8, 10 + d], [27, 14 + d], [32.4, 37.4 + d], [23, 37.4 + d], [16, 22 + d]], komon(0.5, d));
      L(5.6, 10.6 + d, 26.8, 14.6 + d, ai[6], 2);
      L(8, 13 + d, 17, 22 + d, ai[2], 2);
      L(17.4, 22 + d, 23.6, 36 + d, ai[5]);
      L(27.4, 17 + d, 31.6, 34 + d, ai[5], 2);
      L(12, 14 + d, 24, 30 + d, ai[2]);
    });
    layer(() => {
      P([[64.2, 10 + d], [42, 14 + d], [36.6, 37.4 + d], [46, 37.4 + d], [53, 22 + d]], komon(0.34, d));
      L(63.2, 10.6 + d, 42.4, 14.6 + d, ai[5], 2);
      L(42, 17 + d, 37.4, 34 + d, ai[4], 2);
      L(60.6, 13 + d, 52, 22 + d, ai[1], 2);
      L(57, 14 + d, 45, 30 + d, ai[1]);
    });
    // 腰紐
    layer(() => {
      R(23, 36 + d, 23, 3.2, (u, v, lx, ly, x, y) => pk(ai, 0.58 - v * 0.3 - u * 0.1, x, y));
      L(23.2, 36.3 + d, 45.8, 36.3 + d, ai[5]);
      L(23.2, 37.7 + d, 45.8, 37.7 + d, ai[1]);
      P([[31, 36 + d], [38.4, 36 + d], [37.4, 41.4 + d], [32, 41.4 + d]], (u, v, lx, ly, x, y) => pk(ai, 0.62 - u * 0.2 - v * 0.2, x, y));
      for (const sd of [-1, 1]) {
        const x0 = 34.2 + sd * 1.6, x1 = 34.2 + sd * 5.6;
        C(x0, 41 + d, x1, 48.6 + d, 2, 2.4, ai);
        L(x1 - 0.6, 48.4 + d, x1 + sd * 0.4, 50 + d, ai[5], 2);
      }
    });
    if (t < 6) spark(8, 9, t < 3 ? 2.2 : 3, WHITE, ai[6]);
    if (t >= 6 && t < 12) spark(60.5, 9, t < 9 ? 2.2 : 3, WHITE, ai[6]);
    if (bow === 1) {
      spark(9, 60 - (t % 4), 1.3, ai[6], ai[5]);
      spark(60, 57 + (t % 4), 1.3, ai[6], ai[5]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    bx0 = by0 = S; bx1 = by1 = -1;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return kamishimo_hi;
},
function(){
const bonnet_ribbon_hi = (() => {
  // 花飾りのボンネット　12fps・48コマ
  const S = 164, Z = S / 68, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(AREA), over = new Uint32Array(AREA);
  let g = main;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  function h(s) { const n = parseInt(s.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 色並び（暗→明）を14段の階調にする
  function ramp(list) {
    const src = list.split(" ").map(s => h("#" + s)), a = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), q = f - k;
      const c = src[k], d = src[k + 1];
      a[i] = pack(Math.round((c & 255) + ((d & 255) - (c & 255)) * q),
        Math.round(((c >> 8) & 255) + (((d >> 8) & 255) - ((c >> 8) & 255)) * q),
        Math.round(((c >> 16) & 255) + (((d >> 16) & 255) - ((c >> 16) & 255)) * q));
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pk(r, v, x, y) {
    const k = Math.floor(v * 13 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  function hash(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  // なめらかなむら模様（質感用、平均0.5）
  const NT = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      let v = hash(x, y) * 0.2;
      for (const [s, w] of [[4, 0.3], [16, 0.5]]) {
        const xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi, m = 128 / s;
        const a = hash(xi, yi + s), b = hash((xi + 1) % m, yi + s), c = hash(xi, (yi + 1) % m + s), d = hash((xi + 1) % m, (yi + 1) % m + s);
        v += (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) * w;
      }
      NT[y * 128 + x] = v;
    }
  }
  function nz(x, y) { return NT[((y & 127) << 7) | (x & 127)]; }

  function set(x, y, c) {
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 指定範囲の画素を走査し、条件内なら色を置く。座標は0〜68の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円。f は色／階調（球の陰影）／関数(u,v,lx,ly,x,y)
  function E(cx, cy, rx, ry, f) {
    cx += 0.5; cy += 0.5; rx += 0.4; ry += 0.4;
    const kind = typeof f;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (kind === "number") return f;
      if (kind === "function") return f(u, v, lx, ly, x, y);
      return pk(f, lit(u, v) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  function lit(u, v) {
    const z = 1 - u * u - v * v;
    return 0.16 + 0.84 * (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(z > 0 ? z : 0));
  }
  function flat(f, u, v, x, y) { return pk(f, 0.86 - 0.3 * u - 0.38 * v + (nz(x, y) - 0.5) * 0.14, x, y); }
  function R(x0, y0, w, hh, f) {
    const kind = typeof f;
    scan(x0, y0, x0 + w, y0 + hh, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + hh) return 0;
      if (kind === "number") return f;
      const u = (lx - x0) / w, v = (ly - y0) / hh;
      return kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
    });
  }
  // 多角形
  function P(p, f) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    const kind = typeof f, n = p.length, xs = [];
    const ya = Math.max(1, Math.floor(b * Z)), yb = Math.min(S - 2, Math.ceil(d * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, k) => m - k);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(1, Math.ceil(xs[s] * Z - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[s + 1] * Z - 0.5) - 1);
        for (let x = xa; x <= xb; x++) {
          let col = f;
          if (kind !== "number") {
            const lx = (x + 0.5) / Z, u = (lx - a) / (c - a), v = (ly - b) / (d - b);
            col = kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
          }
          if (col) set(x, y, col);
        }
      }
    }
  }
  // 太さのある線（両端丸）。f(t,s,lx,ly,x,y)：t=始点→終点、s=左右(-1〜1)
  function C(x0, y0, x1, y1, w0, w1, f) {
    x0 += 0.5; y0 += 0.5; x1 += 0.5; y1 += 0.5;
    const r0 = w0 / 2, r1 = w1 / 2, m = Math.max(r0, r1) + 0.3;
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1, len = Math.sqrt(len2), kind = typeof f;
    const sign = -dy * -0.45 + dx * -0.55 > 0 ? 1 : -1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (kind === "number") return f;
      const side = ((ly - y0) * dx - (lx - x0) * dy) / len;
      const s = Math.max(-1, Math.min(1, side / r));
      if (kind === "function") return f(t, s, lx, ly, x, y);
      const q = s * sign;
      return pk(f, 0.3 + 0.45 * q + 0.35 * Math.sqrt(1 - q * q) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  // 縦の円筒（金属や瓶の帯状の反射つき）
  function CY(x0, y0, w, hh, f, tex) {
    R(x0, y0, w, hh, (u, v, lx, ly, x, y) => {
      let k = 1 - Math.abs(u - 0.3) / 0.72;
      if (u > 0.92) k += 0.14;
      return pk(f, k * 0.9 + 0.04 + (tex ? tex(u, v, lx, ly, x, y) : (nz(x, y) - 0.5) * 0.08), x, y);
    });
  }
  // 1画素幅の線（w画素まで太くできる）
  function L(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, dx = x1 * Z - ax, dy = y1 * Z - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n), y = Math.round(ay + dy * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const px = x + i, py = y + j;
        if (px > 0 && py > 0 && px < S - 1 && py < S - 1) set(px, py, c);
      }
    }
  }
  function D(lx, ly, c, s = 1) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) set(x + i, y + j, c);
    }
  }
  const KC = h("#251728"), WHITE = h("#ffffff");
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const saved = [bx0, by0, bx1, by1], prev = g;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    g = over;
    fn();
    g = prev;
    if (bx1 >= 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!over[i] && g[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) g[i] = KC;
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (over[i]) { g[i] = over[i]; over[i] = 0; }
        }
      }
    }
    bx0 = Math.min(bx0, saved[0]); by0 = Math.min(by0, saved[1]);
    bx1 = Math.max(bx1, saved[2]); by1 = Math.max(by1, saved[3]);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function cache(fn) {
    g = new Uint32Array(AREA);
    fn();
    const snap = g;
    g = main;
    return snap;
  }
  function paste(snap) {
    for (let i = 0; i < AREA; i++) if (snap[i]) g[i] = snap[i];
  }
  // 輪郭の付かない光・しぶき（設計座標、s画素角）
  function F(lx, ly, c, s = 2) { post.push(Math.round(lx * Z), Math.round(ly * Z), s, c); }
  function dotPx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function spark(lx, ly, r, c = WHITE, c2 = c) { post.push(Math.round(lx * Z), Math.round(ly * Z), -Math.max(1, Math.round(r * Z)), c, c2); }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? pack(24 + (n & 255) * 0.2 | 0, 12 + ((n >> 8) & 255) * 0.17 | 0, 32 + ((n >> 16) & 255) * 0.2 | 0) : 0;
      }
    }
    for (let k = 0; k < post.length;) {
      const x = post[k++], y = post[k++], s = post[k++], c = post[k++];
      if (s > 0) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dotPx(x + i, y + j, c);
      } else {
        const c2 = post[k++], r = -s;
        for (let d = 0; d <= r; d++) {
          const col = d * 2 <= r ? c : c2;
          dotPx(x - d, y, col); dotPx(x + d, y, col); dotPx(x, y - d, col); dotPx(x, y + d, col);
        }
        if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dotPx(x + a, y + b, c);
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const straw = ramp("5a3508 8a5412 b87a1e dca030 ffcb3d ffe47a fff6c0");
  const lining = ramp("2e140e 4a2418 733828 a4552f cf7f42 c9a98f ecd2b8 fff0de");
  const blue = ramp("111c3e 1d2f5e 2a5298 3d84cc 6fbcea bfe6ff ffffff");
  const leaf = ramp("0c2a20 174a34 23703f 3a9c47 72c64f bfe877");
  const pink = ramp("7a2450 a83a6a c4527f e878a0 ffb0c8 ffe0ea");
  const lilac = ramp("3c2a6e 5a429a 8660bc b490dc dcc4f4 ffffff");
  const white = ramp("959cb5 c4cbdc eef2fa ffffff");
  // 麦わら編み：同心の段と斜めの編み目
  const weave = (cx, cy, rx, ry, base) => (u, v, lx, ly, x, y) => {
    const r = Math.sqrt(u * u + v * v), a = Math.atan2(v, u);
    const row = r * 9, seg = a * (10 + Math.floor(row) * 3) / Math.PI + (Math.floor(row) & 1) * 0.5;
    let k = base + lit(u, v) * 0.55 - 0.22;
    if (row % 1 < 0.18) k -= 0.2;
    else k += (seg - Math.floor(seg) < 0.5 ? 0.09 : -0.07) + (row % 1 > 0.7 ? 0.08 : 0);
    return pk(straw, k + (nz(x * 3, y * 3) - 0.5) * 0.08, x, y);
  };
  const hat = cache(() => {
    layer(() => E(38, 20, 19, 15, weave(38, 20, 19, 15, 0.56)));
    layer(() => {
      E(33, 29, 25, 23, weave(33, 29, 25, 23, 0.68));
      for (let i = 0; i < 100; i++) {
        const a = i * Math.PI / 50;
        D(33.3 + Math.cos(a) * 23.6, 29.3 + Math.sin(a) * 21.7, i % 2 ? straw[5] : straw[2], 2);
      }
    });
    layer(() => {
      E(33, 33, 16, 16, (u, v, lx, ly, x, y) => pk(lining, 0.72 - u * 0.1 - v * 0.14, x, y));
      E(34, 34, 14, 14, (u, v, lx, ly, x, y) => pk(lining, 0.86 - u * 0.1 - v * 0.1 + (Math.sin(Math.atan2(v, u) * 22) > 0.4 && u * u + v * v > 0.55 ? -0.16 : 0), x, y));
      E(34, 36, 11, 12, (u, v, lx, ly, x, y) => pk(lining, 0.42 + v * 0.14 + u * 0.06, x, y));
      E(34, 37, 10, 10, (u, v, lx, ly, x, y) => pk(lining, 0.26 + v * 0.12, x, y));
      E(34, 39, 7, 8, (u, v, lx, ly, x, y) => pk(lining, 0.12 + v * 0.1 + (nz(x * 2, y * 2) - 0.5) * 0.1, x, y));
      for (let i = 0; i < 36; i++) {
        const a = i * Math.PI / 18;
        D(33.3 + Math.cos(a) * 15, 33.3 + Math.sin(a) * 15, lining[7], 2);
      }
    });
  });
  const flower = (x, y, r) => {
    layer(() => {
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 0.4 - Math.PI / 2;
        E(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, 2, 2, (u, v, lx, ly, px, py) => {
          const q = Math.hypot(lx - x - 0.5, ly - y - 0.5) / 5;
          return pk(r, 0.3 + q * 0.8 - (u + v) * 0.14, px, py);
        });
      }
    });
    layer(() => E(x, y, 1.4, 1.4, straw));
    D(x + 0.1, y + 0.1, WHITE, 1);
  };
  const band = (x0, y0, x1, y1, w, base) => C(x0, y0, x1, y1, w, w, (a, s, lx, ly, x, y) =>
    pk(blue, base - s * 0.2 + (Math.abs(s - 0.1) < 0.14 ? 0.2 : 0) + (((x + y) & 1) ? 0.02 : -0.02), x, y));
  const blooms = cache(() => {
    for (const [x, y, c, s] of [[17, 20, leaf, -0.4], [34, 8, leaf, 0], [51, 19, leaf, 0.4]]) {
      layer(() => {
        E(x, y, 4, 2.4, (u, v, lx, ly, px, py) => pk(leaf, 0.68 - v * 0.3 - u * 0.1 + (Math.abs(v - u * s) < 0.12 ? 0.25 : 0), px, py));
      });
    }
    flower(14, 25, pink);
    flower(22, 14, white);
    flower(43, 9, lilac);
    flower(52, 24, pink);
  });

  function scene(t, ph) {
    const untie = t < 12 ? 0 : t < 20 ? (t - 11) / 8 : t < 30 ? 1 : t < 38 ? 1 - (t - 29) / 8 : 0;
    const flut = Math.sin(ph * 4);
    paste(hat);
    const bx = 34, by = 51;
    layer(() => {
      band(14, 34, 17, 43, 3, 0.66);
      band(17, 43, 24, 49, 3, 0.66);
      band(24, 49, bx - 3 - untie * 3, by + untie * 2, 3, 0.66);
      band(53, 34, 51, 43, 3, 0.48);
      band(51, 43, 44, 49, 3, 0.48);
      band(44, 49, bx + 3 + untie * 3, by + untie * 2, 3, 0.48);
    });
    const k = 1 - untie;
    if (k > 0.15) {
      for (const s of [-1, 1]) {
        layer(() => {
          const cx = bx + s * (3 + 6 * k);
          E(cx, by - 1, 1 + 5.5 * k, 1 + 3.5 * k, blue);
          if (k > 0.5) {
            E(cx, by - 1, 2 * k, 1.5 * k, blue[1]);
            L(bx + s * 2.6, by - 1.4, cx + s * 4.6 * k, by - 2.6 * k, blue[2]);
            L(bx + s * 2.6, by, cx + s * 4.2 * k, by + 2 * k, blue[2]);
          }
        });
      }
    }
    // 垂れ
    layer(() => {
      const sp = 4 + untie * 5 + flut;
      const y0 = by + untie * 2, y1 = by + 9 + untie;
      band(bx - 2 - untie * 3, y0, bx - sp - 2, y1, 3.2, 0.68);
      band(bx + 2 + untie * 3, y0, bx + sp + 2, y1, 3.2, 0.48);
      D(bx - sp - 1.5, y1 + 1.3, KC, 3);
      D(bx + sp + 2.5, y1 + 1.3, KC, 3);
    });
    if (k > 0.15) layer(() => E(bx, by, 3, 3, blue));
    paste(blooms);
    if (t % 16 < 6) spark(30 + (t >> 4) * 9, 13, t % 16 < 3 ? 1.3 : 2.2, WHITE, straw[6]);
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    bx0 = by0 = S; bx1 = by1 = -1;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bonnet_ribbon_hi;
},
function(){
const agua_fresca_hi = (() => {
  // 大瓶のアグアフレスカ　12fps・48コマ
  const S = 164, Z = S / 68, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(AREA), over = new Uint32Array(AREA);
  let g = main;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  function h(s) { const n = parseInt(s.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 色並び（暗→明）を14段の階調にする
  function ramp(list) {
    const src = list.split(" ").map(s => h("#" + s)), a = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), q = f - k;
      const c = src[k], d = src[k + 1];
      a[i] = pack(Math.round((c & 255) + ((d & 255) - (c & 255)) * q),
        Math.round(((c >> 8) & 255) + (((d >> 8) & 255) - ((c >> 8) & 255)) * q),
        Math.round(((c >> 16) & 255) + (((d >> 16) & 255) - ((c >> 16) & 255)) * q));
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pk(r, v, x, y) {
    const k = Math.floor(v * 13 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  function hash(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  // なめらかなむら模様（質感用、平均0.5）
  const NT = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      let v = hash(x, y) * 0.2;
      for (const [s, w] of [[4, 0.3], [16, 0.5]]) {
        const xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi, m = 128 / s;
        const a = hash(xi, yi + s), b = hash((xi + 1) % m, yi + s), c = hash(xi, (yi + 1) % m + s), d = hash((xi + 1) % m, (yi + 1) % m + s);
        v += (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) * w;
      }
      NT[y * 128 + x] = v;
    }
  }
  function nz(x, y) { return NT[((y & 127) << 7) | (x & 127)]; }

  function set(x, y, c) {
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 指定範囲の画素を走査し、条件内なら色を置く。座標は0〜68の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円。f は色／階調（球の陰影）／関数(u,v,lx,ly,x,y)
  function E(cx, cy, rx, ry, f) {
    cx += 0.5; cy += 0.5; rx += 0.4; ry += 0.4;
    const kind = typeof f;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (kind === "number") return f;
      if (kind === "function") return f(u, v, lx, ly, x, y);
      return pk(f, lit(u, v) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  function lit(u, v) {
    const z = 1 - u * u - v * v;
    return 0.16 + 0.84 * (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(z > 0 ? z : 0));
  }
  function flat(f, u, v, x, y) { return pk(f, 0.86 - 0.3 * u - 0.38 * v + (nz(x, y) - 0.5) * 0.14, x, y); }
  function R(x0, y0, w, hh, f) {
    const kind = typeof f;
    scan(x0, y0, x0 + w, y0 + hh, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + hh) return 0;
      if (kind === "number") return f;
      const u = (lx - x0) / w, v = (ly - y0) / hh;
      return kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
    });
  }
  // 多角形
  function P(p, f) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    const kind = typeof f, n = p.length, xs = [];
    const ya = Math.max(1, Math.floor(b * Z)), yb = Math.min(S - 2, Math.ceil(d * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, k) => m - k);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(1, Math.ceil(xs[s] * Z - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[s + 1] * Z - 0.5) - 1);
        for (let x = xa; x <= xb; x++) {
          let col = f;
          if (kind !== "number") {
            const lx = (x + 0.5) / Z, u = (lx - a) / (c - a), v = (ly - b) / (d - b);
            col = kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
          }
          if (col) set(x, y, col);
        }
      }
    }
  }
  // 太さのある線（両端丸）。f(t,s,lx,ly,x,y)：t=始点→終点、s=左右(-1〜1)
  function C(x0, y0, x1, y1, w0, w1, f) {
    x0 += 0.5; y0 += 0.5; x1 += 0.5; y1 += 0.5;
    const r0 = w0 / 2, r1 = w1 / 2, m = Math.max(r0, r1) + 0.3;
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1, len = Math.sqrt(len2), kind = typeof f;
    const sign = -dy * -0.45 + dx * -0.55 > 0 ? 1 : -1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (kind === "number") return f;
      const side = ((ly - y0) * dx - (lx - x0) * dy) / len;
      const s = Math.max(-1, Math.min(1, side / r));
      if (kind === "function") return f(t, s, lx, ly, x, y);
      const q = s * sign;
      return pk(f, 0.3 + 0.45 * q + 0.35 * Math.sqrt(1 - q * q) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  // 縦の円筒（金属や瓶の帯状の反射つき）
  function CY(x0, y0, w, hh, f, tex) {
    R(x0, y0, w, hh, (u, v, lx, ly, x, y) => {
      let k = 1 - Math.abs(u - 0.3) / 0.72;
      if (u > 0.92) k += 0.14;
      return pk(f, k * 0.9 + 0.04 + (tex ? tex(u, v, lx, ly, x, y) : (nz(x, y) - 0.5) * 0.08), x, y);
    });
  }
  // 1画素幅の線（w画素まで太くできる）
  function L(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, dx = x1 * Z - ax, dy = y1 * Z - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n), y = Math.round(ay + dy * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const px = x + i, py = y + j;
        if (px > 0 && py > 0 && px < S - 1 && py < S - 1) set(px, py, c);
      }
    }
  }
  function D(lx, ly, c, s = 1) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) set(x + i, y + j, c);
    }
  }
  const KC = h("#251728"), WHITE = h("#ffffff");
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const saved = [bx0, by0, bx1, by1], prev = g;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    g = over;
    fn();
    g = prev;
    if (bx1 >= 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!over[i] && g[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) g[i] = KC;
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (over[i]) { g[i] = over[i]; over[i] = 0; }
        }
      }
    }
    bx0 = Math.min(bx0, saved[0]); by0 = Math.min(by0, saved[1]);
    bx1 = Math.max(bx1, saved[2]); by1 = Math.max(by1, saved[3]);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function cache(fn) {
    g = new Uint32Array(AREA);
    fn();
    const snap = g;
    g = main;
    return snap;
  }
  function paste(snap) {
    for (let i = 0; i < AREA; i++) if (snap[i]) g[i] = snap[i];
  }
  // 輪郭の付かない光・しぶき（設計座標、s画素角）
  function F(lx, ly, c, s = 2) { post.push(Math.round(lx * Z), Math.round(ly * Z), s, c); }
  function dotPx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function spark(lx, ly, r, c = WHITE, c2 = c) { post.push(Math.round(lx * Z), Math.round(ly * Z), -Math.max(1, Math.round(r * Z)), c, c2); }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? pack(24 + (n & 255) * 0.2 | 0, 12 + ((n >> 8) & 255) * 0.17 | 0, 32 + ((n >> 16) & 255) * 0.2 | 0) : 0;
      }
    }
    for (let k = 0; k < post.length;) {
      const x = post[k++], y = post[k++], s = post[k++], c = post[k++];
      if (s > 0) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dotPx(x + i, y + j, c);
      } else {
        const c2 = post[k++], r = -s;
        for (let d = 0; d <= r; d++) {
          const col = d * 2 <= r ? c : c2;
          dotPx(x - d, y, col); dotPx(x + d, y, col); dotPx(x, y - d, col); dotPx(x, y + d, col);
        }
        if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dotPx(x + a, y + b, c);
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const juice = ramp("6e0f1e a3162a d02432 ee4a3c f8705a ff9a7a ffc8ae");
  const glass = ramp("1d2f5e 2a5298 3d84cc 6fbcea a0d4f4 bfe6ff eef8ff ffffff");
  const wood = ramp("2e140e 4a2418 733828 a4552f cf7f42 efb066 ffdc9e");
  const steel = ramp("2b2a3e 474662 666c85 959cb5 c4cbdc eef2fa ffffff");
  const ice = ramp("c4527f ee6a6a ff9a8a ffc4b8 ffe4de ffffff");
  const jar = cache(() => {
    layer(() => CY(20, 56.6, 29, 5.4, wood, (u, v, lx, ly, x, y) => Math.sin(lx * 1.3 + nz(x * 2, y) * 5) * 0.07 - (v < 0.2 ? -0.12 : 0)));
    layer(() => {
      E(33, 37, 23, 21, (u, v, lx, ly, x, y) => pk(glass, 0.6 - u * 0.25 - v * 0.2 + (u * u + v * v > 0.82 ? 0.1 : 0), x, y));
      CY(21, 13, 25, 6, glass);
    });
  });
  const rim = cache(() => {
    layer(() => {
      CY(19, 11, 29, 3.2, glass);
      L(19.4, 11.4, 47.4, 11.4, glass[7]);
    });
    // 艶
    C(14.6, 30, 12.8, 40, 1.4, 1, WHITE);
    D(14, 43.6, WHITE, 3);
    D(15, 46, WHITE, 2);
    L(20.6, 24, 17.2, 27.4, glass[6], 2);
    L(52, 41, 47, 50.6, glass[5], 2);
    L(50.5, 46, 48.6, 49, WHITE);
  });

  function scene(t, ph) {
    const dip = (1 - Math.cos(ph)) / 2;
    paste(jar);
    const surf = x => 24 + Math.sin(x * 0.35 + ph * 3);
    scan(12, 23, 55, 58, (lx, ly, x, y) => {
      const nx = (lx - 33.5) / 21.4, ny = (ly - 37.5) / 19.9;
      const q = nx * nx + ny * ny;
      if (q > 1) return 0;
      const top = surf(lx);
      if (ly < top - 1) return 0;
      if (ly < top) return juice[6];
      if (ly < top + 0.8) return juice[5];
      let v = 0.52 - nx * 0.22 - ny * 0.2 + (1 - q) * 0.14 + (nz((x + t * 2) % 128, y * 2) - 0.5) * 0.16;
      if (q > 0.86 && nx + ny > 0.3) v += 0.16;
      return pk(juice, v, x, y);
    });
    // 回る氷と果肉
    for (let i = 0; i < 4; i++) {
      const a = ph + i * Math.PI / 2;
      const x = 33.5 + Math.cos(a) * 14, y = 39.5 + Math.sin(a) * 9;
      const c = Math.cos(a * 2) * 0.9, s = Math.sin(a * 2) * 0.9;
      P([[x - 3 + c, y - 2.6], [x + 2.6, y - 3 + s], [x + 3 - c, y + 2.6], [x - 2.6, y + 3 - s]], (u, v, lx, ly, px, py) => {
        let k = 0.5 - (u + v - 1) * 0.3;
        if (u < 0.14 || v < 0.14) k = 0.96;
        else if (u > 0.86 || v > 0.86) k = 0.7;
        return pk(ice, k, px, py);
      });
      L(x - 1.6, y - 1.2, x - 0.4, y - 1.6, WHITE, 2);
    }
    for (let i = 0; i < 6; i++) {
      const a = -ph + i * Math.PI / 3;
      const x = 33.5 + Math.cos(a) * (8 + i % 2 * 8), y = 41.5 + Math.sin(a) * (7 + i % 3 * 2);
      E(x - 0.5, y - 0.5, 0.45, 0.8, KC);
      D(x - 0.3, y - 0.5, juice[5], 1);
    }
    // 柄杓
    const lx = 30 + 3 * Math.sin(ph), ly = 41 - 17 * (1 - dip);
    layer(() => {
      C(lx + 4, ly - 2, 55, 6 + dip * 5, 2.6, 2.6, wood);
      L(lx + 5, ly - 3, 54.6, 5.6 + dip * 5, wood[5]);
      E(55, 6 + dip * 5, 1.2, 1.2, wood);
      E(lx, ly, 6, 5, steel);
      E(lx, ly - 1, 4.6, 2.8, steel[2]);
      E(lx, ly - 0.7, 4, 2.2, (u, v, a, b, x, y) => pk(juice, 0.55 - u * 0.2 + v * 0.2, x, y));
      L(lx - 2.5, ly - 1.4, lx + 0.2, ly - 1.8, juice[6], 2);
    });
    paste(rim);
    if (ly < 26) {
      const k = t % 8;
      F(lx - 4, ly + 5 + k, juice[3], 3);
      F(lx - 3.8, ly + 4 + k, juice[5], 2);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    bx0 = by0 = S; bx1 = by1 = -1;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return agua_fresca_hi;
},
function(){
const bloody_mary_hi = (() => {
  // セロリのブラッディメアリー　12fps・48コマ
  const S = 164, Z = S / 68, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(AREA), over = new Uint32Array(AREA);
  let g = main;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  function h(s) { const n = parseInt(s.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 色並び（暗→明）を14段の階調にする
  function ramp(list) {
    const src = list.split(" ").map(s => h("#" + s)), a = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), q = f - k;
      const c = src[k], d = src[k + 1];
      a[i] = pack(Math.round((c & 255) + ((d & 255) - (c & 255)) * q),
        Math.round(((c >> 8) & 255) + (((d >> 8) & 255) - ((c >> 8) & 255)) * q),
        Math.round(((c >> 16) & 255) + (((d >> 16) & 255) - ((c >> 16) & 255)) * q));
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pk(r, v, x, y) {
    const k = Math.floor(v * 13 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  function hash(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  // なめらかなむら模様（質感用、平均0.5）
  const NT = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      let v = hash(x, y) * 0.2;
      for (const [s, w] of [[4, 0.3], [16, 0.5]]) {
        const xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi, m = 128 / s;
        const a = hash(xi, yi + s), b = hash((xi + 1) % m, yi + s), c = hash(xi, (yi + 1) % m + s), d = hash((xi + 1) % m, (yi + 1) % m + s);
        v += (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) * w;
      }
      NT[y * 128 + x] = v;
    }
  }
  function nz(x, y) { return NT[((y & 127) << 7) | (x & 127)]; }

  function set(x, y, c) {
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 指定範囲の画素を走査し、条件内なら色を置く。座標は0〜68の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円。f は色／階調（球の陰影）／関数(u,v,lx,ly,x,y)
  function E(cx, cy, rx, ry, f) {
    cx += 0.5; cy += 0.5; rx += 0.4; ry += 0.4;
    const kind = typeof f;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (kind === "number") return f;
      if (kind === "function") return f(u, v, lx, ly, x, y);
      return pk(f, lit(u, v) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  function lit(u, v) {
    const z = 1 - u * u - v * v;
    return 0.16 + 0.84 * (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(z > 0 ? z : 0));
  }
  function flat(f, u, v, x, y) { return pk(f, 0.86 - 0.3 * u - 0.38 * v + (nz(x, y) - 0.5) * 0.14, x, y); }
  function R(x0, y0, w, hh, f) {
    const kind = typeof f;
    scan(x0, y0, x0 + w, y0 + hh, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + hh) return 0;
      if (kind === "number") return f;
      const u = (lx - x0) / w, v = (ly - y0) / hh;
      return kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
    });
  }
  // 多角形
  function P(p, f) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    const kind = typeof f, n = p.length, xs = [];
    const ya = Math.max(1, Math.floor(b * Z)), yb = Math.min(S - 2, Math.ceil(d * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, k) => m - k);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(1, Math.ceil(xs[s] * Z - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[s + 1] * Z - 0.5) - 1);
        for (let x = xa; x <= xb; x++) {
          let col = f;
          if (kind !== "number") {
            const lx = (x + 0.5) / Z, u = (lx - a) / (c - a), v = (ly - b) / (d - b);
            col = kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
          }
          if (col) set(x, y, col);
        }
      }
    }
  }
  // 太さのある線（両端丸）。f(t,s,lx,ly,x,y)：t=始点→終点、s=左右(-1〜1)
  function C(x0, y0, x1, y1, w0, w1, f) {
    x0 += 0.5; y0 += 0.5; x1 += 0.5; y1 += 0.5;
    const r0 = w0 / 2, r1 = w1 / 2, m = Math.max(r0, r1) + 0.3;
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1, len = Math.sqrt(len2), kind = typeof f;
    const sign = -dy * -0.45 + dx * -0.55 > 0 ? 1 : -1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (kind === "number") return f;
      const side = ((ly - y0) * dx - (lx - x0) * dy) / len;
      const s = Math.max(-1, Math.min(1, side / r));
      if (kind === "function") return f(t, s, lx, ly, x, y);
      const q = s * sign;
      return pk(f, 0.3 + 0.45 * q + 0.35 * Math.sqrt(1 - q * q) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  // 縦の円筒（金属や瓶の帯状の反射つき）
  function CY(x0, y0, w, hh, f, tex) {
    R(x0, y0, w, hh, (u, v, lx, ly, x, y) => {
      let k = 1 - Math.abs(u - 0.3) / 0.72;
      if (u > 0.92) k += 0.14;
      return pk(f, k * 0.9 + 0.04 + (tex ? tex(u, v, lx, ly, x, y) : (nz(x, y) - 0.5) * 0.08), x, y);
    });
  }
  // 1画素幅の線（w画素まで太くできる）
  function L(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, dx = x1 * Z - ax, dy = y1 * Z - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n), y = Math.round(ay + dy * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const px = x + i, py = y + j;
        if (px > 0 && py > 0 && px < S - 1 && py < S - 1) set(px, py, c);
      }
    }
  }
  function D(lx, ly, c, s = 1) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) set(x + i, y + j, c);
    }
  }
  const KC = h("#251728"), WHITE = h("#ffffff");
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const saved = [bx0, by0, bx1, by1], prev = g;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    g = over;
    fn();
    g = prev;
    if (bx1 >= 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!over[i] && g[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) g[i] = KC;
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (over[i]) { g[i] = over[i]; over[i] = 0; }
        }
      }
    }
    bx0 = Math.min(bx0, saved[0]); by0 = Math.min(by0, saved[1]);
    bx1 = Math.max(bx1, saved[2]); by1 = Math.max(by1, saved[3]);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function cache(fn) {
    g = new Uint32Array(AREA);
    fn();
    const snap = g;
    g = main;
    return snap;
  }
  function paste(snap) {
    for (let i = 0; i < AREA; i++) if (snap[i]) g[i] = snap[i];
  }
  // 輪郭の付かない光・しぶき（設計座標、s画素角）
  function F(lx, ly, c, s = 2) { post.push(Math.round(lx * Z), Math.round(ly * Z), s, c); }
  function dotPx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function spark(lx, ly, r, c = WHITE, c2 = c) { post.push(Math.round(lx * Z), Math.round(ly * Z), -Math.max(1, Math.round(r * Z)), c, c2); }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? pack(24 + (n & 255) * 0.2 | 0, 12 + ((n >> 8) & 255) * 0.17 | 0, 32 + ((n >> 16) & 255) * 0.2 | 0) : 0;
      }
    }
    for (let k = 0; k < post.length;) {
      const x = post[k++], y = post[k++], s = post[k++], c = post[k++];
      if (s > 0) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dotPx(x + i, y + j, c);
      } else {
        const c2 = post[k++], r = -s;
        for (let d = 0; d <= r; d++) {
          const col = d * 2 <= r ? c : c2;
          dotPx(x - d, y, col); dotPx(x + d, y, col); dotPx(x, y - d, col); dotPx(x, y + d, col);
        }
        if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dotPx(x + a, y + b, c);
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const tomato = ramp("4a0912 6e0f1e a3162a d02432 ea4434 f87050 ffa888");
  const celery = ramp("0c2a20 174a34 23703f 3a9c47 72c64f bfe877 eaffc8");
  const glass = ramp("2a5298 3d84cc 6fbcea a0d4f4 bfe6ff eef8ff ffffff");
  const lemon = ramp("8a5412 cf8d1e ffcb3d ffe66a fff6b0 ffffff");
  const salt = ramp("474662 959cb5 c4cbdc eef2fa ffffff");

  function scene(t, ph) {
    const sway = Math.sin(ph * 2);
    // セロリの茎と葉
    layer(() => {
      C(35, 45, 40 + sway, 14, 6, 5.4, (a, s, lx, ly, x, y) => {
        const rib = Math.sin((s + 1) * 7);
        return pk(celery, 0.66 - s * 0.24 + (rib > 0.7 ? 0.14 : rib < -0.7 ? -0.14 : 0), x, y);
      });
    });
    const leaf = (x, y, rx, ry, base) => layer(() => {
      const f = (u, v, lx, ly, px, py) => pk(celery, base - u * 0.16 - v * 0.24 + (nz(px * 4, py * 4) - 0.5) * 0.2, px, py);
      E(x, y, rx, ry, f);
      E(x - rx * 0.8, y + 1, rx * 0.45, ry * 0.5, f);
      E(x + rx * 0.3, y - ry * 0.8, rx * 0.45, ry * 0.5, f);
      E(x + rx * 0.82, y + ry * 0.3, rx * 0.4, ry * 0.45, f);
      E(x - rx * 0.4, y - ry * 0.75, rx * 0.36, ry * 0.42, f);
      L(x + 0.5, y + ry, x + 0.3, y - ry * 0.5, celery[5]);
      for (const s of [-1, 1]) {
        L(x + 0.4, y + 1, x + s * rx * 0.7, y - ry * 0.2, celery[4]);
        L(x + 0.4, y + 2.4, x + s * rx * 0.6, y + 1.4, celery[1]);
      }
    });
    leaf(32 + sway * 2.5, 12, 5.5, 3.5, 0.56);
    leaf(49 + sway * 2.5, 11 + sway, 5.5, 4, 0.5);
    leaf(41 + sway * 3, 8, 4.5, 3.5, 0.74);
    // 杯
    layer(() => P([[17, 29], [48.4, 29], [45.4, 62.4], [20, 62.4]], (u, v, lx, ly, x, y) => pk(glass, 0.66 - u * 0.2, x, y)));
    P([[19, 33], [46.4, 33], [44.2, 57.6], [21, 57.6]], (u, v, lx, ly, x, y) => {
      const dx = lx - 33, dy = (ly - 45.5) * 1.3;
      const r = Math.sqrt(dx * dx + dy * dy);
      let k = 0.52 - (u - 0.35) * 0.28 + (nz(x * 3, y * 3) - 0.5) * 0.2;
      if (r < 14.5 && r > 1.5) {
        const s = Math.sin(Math.atan2(dy, dx) * 2 + r * 0.55 - ph * 4);
        k += s > 0.7 ? 0.22 * (s - 0.4) * 2 : s < -0.75 ? -0.2 : 0;
      }
      if (u < 0.07 || u > 0.93) k -= 0.14;
      return pk(tomato, k, x, y);
    });
    R(19, 33, 28, 2, tomato[5]);
    for (let x = 20; x < 46; x += 3) D(x + (t >> 2) % 3, 33.1, tomato[6], 2);
    R(21, 57, 23.4, 1.2, tomato[0]);
    P([[21, 58.2], [44.4, 58.2], [44.2, 61.4], [21.2, 61.4]], (u, v, lx, ly, x, y) => pk(glass, 0.62 - u * 0.3 + (v < 0.3 ? 0.3 : 0), x, y));
    L(22.4, 59.4, 40, 59.4, glass[6], 2);
    C(21.2, 36, 23, 52, 1.3, 1, glass[6]);
    D(23.4, 55, WHITE, 3);
    L(43.6, 37, 42.8, 48, tomato[6], 2);
    // 塩と胡椒の縁
    layer(() => {
      R(15.8, 28, 34.2, 4.2, (u, v, lx, ly, x, y) => {
        const n = hash(x >> 1, y >> 1);
        if (n > 0.9) return h("#2b2a3e");
        return pk(salt, 0.78 - u * 0.2 - v * 0.14 + (n - 0.45) * 0.55, x, y);
      });
      for (let x = 17; x < 49; x += 2.6) D(x, 27.6 + (x * 7 % 3) * 0.2, salt[4], 2);
    });
    // 杯の内側に透ける茎
    C(36, 34, 34, 51, 2.6, 2.2, (a, s, lx, ly, x, y) => (((x + y) & 1) && a > 0.55 ? 0 : pk(tomato, 0.14 - s * 0.14 + (1 - a) * 0.2, x, y)));
    // レモン
    layer(() => {
      E(17, 28, 7, 7, (u, v, lx, ly, x, y) => pk(lemon, 0.34 - u * 0.16 - v * 0.22 + (hash(x, y) - 0.5) * 0.2, x, y));
      E(17, 28, 5.6, 5.6, lemon[4]);
      E(17, 28, 4.8, 4.8, (u, v, lx, ly, x, y) => pk(lemon, 0.56 - u * 0.1 - v * 0.12 + (nz(x * 6, y * 2) - 0.5) * 0.35, x, y));
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.5;
        L(17.5, 28.5, 17.5 + Math.cos(a) * 4.8, 28.5 + Math.sin(a) * 4.8, lemon[4]);
      }
      E(17, 28, 0.8, 0.8, lemon[5]);
    });
    if (t % 24 < 8) spark(46, 37, t % 24 < 4 ? 1.3 : 2.4, WHITE, glass[4]);
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    bx0 = by0 = S; bx1 = by1 = -1;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bloody_mary_hi;
},
function(){
const boza_hi = (() => {
  // 雑穀の冬の飲み物ボザ　12fps・48コマ
  const S = 164, Z = S / 68, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(AREA), over = new Uint32Array(AREA);
  let g = main;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  function h(s) { const n = parseInt(s.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 色並び（暗→明）を14段の階調にする
  function ramp(list) {
    const src = list.split(" ").map(s => h("#" + s)), a = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), q = f - k;
      const c = src[k], d = src[k + 1];
      a[i] = pack(Math.round((c & 255) + ((d & 255) - (c & 255)) * q),
        Math.round(((c >> 8) & 255) + (((d >> 8) & 255) - ((c >> 8) & 255)) * q),
        Math.round(((c >> 16) & 255) + (((d >> 16) & 255) - ((c >> 16) & 255)) * q));
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pk(r, v, x, y) {
    const k = Math.floor(v * 13 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  function hash(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  // なめらかなむら模様（質感用、平均0.5）
  const NT = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      let v = hash(x, y) * 0.2;
      for (const [s, w] of [[4, 0.3], [16, 0.5]]) {
        const xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi, m = 128 / s;
        const a = hash(xi, yi + s), b = hash((xi + 1) % m, yi + s), c = hash(xi, (yi + 1) % m + s), d = hash((xi + 1) % m, (yi + 1) % m + s);
        v += (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) * w;
      }
      NT[y * 128 + x] = v;
    }
  }
  function nz(x, y) { return NT[((y & 127) << 7) | (x & 127)]; }

  function set(x, y, c) {
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 指定範囲の画素を走査し、条件内なら色を置く。座標は0〜68の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円。f は色／階調（球の陰影）／関数(u,v,lx,ly,x,y)
  function E(cx, cy, rx, ry, f) {
    cx += 0.5; cy += 0.5; rx += 0.4; ry += 0.4;
    const kind = typeof f;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (kind === "number") return f;
      if (kind === "function") return f(u, v, lx, ly, x, y);
      return pk(f, lit(u, v) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  function lit(u, v) {
    const z = 1 - u * u - v * v;
    return 0.16 + 0.84 * (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(z > 0 ? z : 0));
  }
  function flat(f, u, v, x, y) { return pk(f, 0.86 - 0.3 * u - 0.38 * v + (nz(x, y) - 0.5) * 0.14, x, y); }
  function R(x0, y0, w, hh, f) {
    const kind = typeof f;
    scan(x0, y0, x0 + w, y0 + hh, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + hh) return 0;
      if (kind === "number") return f;
      const u = (lx - x0) / w, v = (ly - y0) / hh;
      return kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
    });
  }
  // 多角形
  function P(p, f) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    const kind = typeof f, n = p.length, xs = [];
    const ya = Math.max(1, Math.floor(b * Z)), yb = Math.min(S - 2, Math.ceil(d * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, k) => m - k);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(1, Math.ceil(xs[s] * Z - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[s + 1] * Z - 0.5) - 1);
        for (let x = xa; x <= xb; x++) {
          let col = f;
          if (kind !== "number") {
            const lx = (x + 0.5) / Z, u = (lx - a) / (c - a), v = (ly - b) / (d - b);
            col = kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
          }
          if (col) set(x, y, col);
        }
      }
    }
  }
  // 太さのある線（両端丸）。f(t,s,lx,ly,x,y)：t=始点→終点、s=左右(-1〜1)
  function C(x0, y0, x1, y1, w0, w1, f) {
    x0 += 0.5; y0 += 0.5; x1 += 0.5; y1 += 0.5;
    const r0 = w0 / 2, r1 = w1 / 2, m = Math.max(r0, r1) + 0.3;
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1, len = Math.sqrt(len2), kind = typeof f;
    const sign = -dy * -0.45 + dx * -0.55 > 0 ? 1 : -1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (kind === "number") return f;
      const side = ((ly - y0) * dx - (lx - x0) * dy) / len;
      const s = Math.max(-1, Math.min(1, side / r));
      if (kind === "function") return f(t, s, lx, ly, x, y);
      const q = s * sign;
      return pk(f, 0.3 + 0.45 * q + 0.35 * Math.sqrt(1 - q * q) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  // 縦の円筒（金属や瓶の帯状の反射つき）
  function CY(x0, y0, w, hh, f, tex) {
    R(x0, y0, w, hh, (u, v, lx, ly, x, y) => {
      let k = 1 - Math.abs(u - 0.3) / 0.72;
      if (u > 0.92) k += 0.14;
      return pk(f, k * 0.9 + 0.04 + (tex ? tex(u, v, lx, ly, x, y) : (nz(x, y) - 0.5) * 0.08), x, y);
    });
  }
  // 1画素幅の線（w画素まで太くできる）
  function L(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, dx = x1 * Z - ax, dy = y1 * Z - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n), y = Math.round(ay + dy * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const px = x + i, py = y + j;
        if (px > 0 && py > 0 && px < S - 1 && py < S - 1) set(px, py, c);
      }
    }
  }
  function D(lx, ly, c, s = 1) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) set(x + i, y + j, c);
    }
  }
  const KC = h("#251728"), WHITE = h("#ffffff");
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const saved = [bx0, by0, bx1, by1], prev = g;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    g = over;
    fn();
    g = prev;
    if (bx1 >= 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!over[i] && g[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) g[i] = KC;
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (over[i]) { g[i] = over[i]; over[i] = 0; }
        }
      }
    }
    bx0 = Math.min(bx0, saved[0]); by0 = Math.min(by0, saved[1]);
    bx1 = Math.max(bx1, saved[2]); by1 = Math.max(by1, saved[3]);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function cache(fn) {
    g = new Uint32Array(AREA);
    fn();
    const snap = g;
    g = main;
    return snap;
  }
  function paste(snap) {
    for (let i = 0; i < AREA; i++) if (snap[i]) g[i] = snap[i];
  }
  // 輪郭の付かない光・しぶき（設計座標、s画素角）
  function F(lx, ly, c, s = 2) { post.push(Math.round(lx * Z), Math.round(ly * Z), s, c); }
  function dotPx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function spark(lx, ly, r, c = WHITE, c2 = c) { post.push(Math.round(lx * Z), Math.round(ly * Z), -Math.max(1, Math.round(r * Z)), c, c2); }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? pack(24 + (n & 255) * 0.2 | 0, 12 + ((n >> 8) & 255) * 0.17 | 0, 32 + ((n >> 16) & 255) * 0.2 | 0) : 0;
      }
    }
    for (let k = 0; k < post.length;) {
      const x = post[k++], y = post[k++], s = post[k++], c = post[k++];
      if (s > 0) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dotPx(x + i, y + j, c);
      } else {
        const c2 = post[k++], r = -s;
        for (let d = 0; d <= r; d++) {
          const col = d * 2 <= r ? c : c2;
          dotPx(x - d, y, col); dotPx(x + d, y, col); dotPx(x, y - d, col); dotPx(x, y + d, col);
        }
        if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dotPx(x + a, y + b, c);
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const cream = ramp("8a5412 b87a1e e0a836 f6cc5a ffe488 fff4b8 fffbe0");
  const glass = ramp("1d2f5e 2a5298 3d84cc 6fbcea bfe6ff eef8ff ffffff");
  const china = ramp("474662 666c85 959cb5 c4cbdc eef2fa ffffff");
  const bean = ramp("4a2418 8a4a24 b87434 dca252 f4cc7c ffecb0");
  const bark = ramp("2e140e 4a2418 733828 a4552f cf7f42 efb066");
  const cup = cache(() => {
    layer(() => {
      E(33, 56, 26, 5, china);
      E(33, 55.6, 24, 3.6, (u, v, lx, ly, x, y) => pk(china, 0.72 + v * 0.16 - u * 0.1, x, y));
      E(32, 55, 20, 3, china[2]);
      E(32, 55.4, 19, 2.6, china[3]);
    });
    layer(() => {
      E(51, 42, 9, 9, (u, v, lx, ly, x, y) => {
        const r = Math.hypot(u, v);
        if (r < 0.55) return 0;
        return pk(glass, 0.55 - (u + v) * 0.22 + (Math.abs(r - 0.76) < 0.07 ? 0.3 : 0), x, y);
      });
    });
    layer(() => {
      P([[12, 33], [52.4, 33], [49.4, 52], [44, 57.4], [20, 57.4], [15, 52]], (u, v, lx, ly, x, y) => pk(glass, 0.82 - u * 0.3 - v * 0.14, x, y));
      P([[15, 36], [49.4, 36], [46.4, 51], [42, 54.4], [22, 54.4], [18, 51]], (u, v, lx, ly, x, y) => {
        let k = 0.66 - (u - 0.3) * (u - 0.3) * 0.9 - v * 0.08 + (nz(x * 2, y * 2) - 0.5) * 0.14;
        const facet = ((lx - 16) / 6) % 1;
        if (v > 0.22 && v < 0.82) k += facet < 0.2 ? -0.16 : facet < 0.4 ? 0.16 : 0;
        return pk(cream, k, x, y);
      });
      C(16, 37, 18.6, 50, 1.6, 1.2, WHITE);
      L(47.4, 38, 45.4, 48, glass[5], 2);
      L(21, 56, 43, 56, glass[6]);
    });
    layer(() => {
      E(32, 33, 21, 7, china);
      E(32, 33, 18.4, 5.2, (u, v, lx, ly, x, y) => pk(cream, 0.72 - v * 0.14 - u * 0.1 + (nz(x, y * 3) - 0.5) * 0.3, x, y));
      E(35, 34, 13, 3, (u, v, lx, ly, x, y) => pk(cream, 0.9 - u * 0.1 + (nz(x, y * 3) - 0.5) * 0.3, x, y));
    });
    for (const [x, y] of [[20, 32], [26, 35], [43, 31], [46, 35], [39, 36]]) {
      layer(() => {
        E(x, y, 2.3, 2, bean);
        L(x - 0.6, y + 1.6, x + 1.6, y - 0.2, bean[1]);
      });
    }
    // シナモンの粉
    for (const [x, y] of [[24, 31], [30, 29], [36, 31], [41, 34], [31, 37], [22, 35], [34, 36], [47, 32], [27, 32], [29, 34], [39, 30], [23, 33]]) {
      D(x, y, bark[(x % 2) ? 3 : 2], 2);
      D(x + 1.6, y + 0.8, bark[3], 1);
    }
    layer(() => {
      C(10, 57.4, 25, 60, 3.8, 3.8, (a, s, lx, ly, x, y) => pk(bark, 0.56 - s * 0.32 + (nz(x, y * 6) - 0.5) * 0.3, x, y));
      E(10, 57, 1.8, 1.8, bark[4]);
      E(10, 57, 1.1, 1.1, bark[1]);
      E(10.2, 57.2, 0.4, 0.4, bark[4]);
    });
  });

  function scene(t, ph) {
    paste(cup);
    const up = t < 8 ? 0 : t < 26 ? (t - 8) / 18 : t < 40 ? 1 : 1 - (t - 39) / 9;
    const sx = 30 + 3 * up, sy = 33 - 17 * up;
    if (up > 0 && sy < 30) {
      const snap = t >= 31 && t < 40;
      const bottom = Math.min(snap ? sy + 6 + (t - 31) : 33.6, 33.6);
      scan(sx - 8, sy + 1, sx + 3, bottom + 0.5, (lx, ly, x, y) => {
        if (ly < sy + 2 || ly > bottom) return 0;
        const k = (ly - sy) / (33.6 - sy);
        const w = k > 0.85 ? 1.2 + (k - 0.85) * 18 : k < 0.2 ? 3.4 - k * 10 : up > 0.8 ? 1.1 : 2;
        const cx = sx - 1.5 + Math.sin(k * 3 + ph * 2);
        const u = (lx - cx) / (w / 2);
        if (u < -1 || u > 1) return 0;
        return pk(cream, 0.74 - u * 0.2 + (u > -0.6 && u < -0.1 ? 0.2 : 0), x, y);
      });
      if (snap) E(sx - 2, Math.min(32, sy + 8 + (t - 31) * 2), 1.4, 2, cream);
    }
    layer(() => {
      C(sx + 4, sy, 53.4, sy - 11, 2.4, 3, china);
      L(sx + 5, sy - 0.6, 53, sy - 11.4, WHITE);
      E(sx, sy, 6, 3.5, china);
      E(sx - 0.8, sy - 0.8, 4.8, 2.4, (u, v, lx, ly, x, y) => pk(cream, 0.76 - u * 0.14 - v * 0.16, x, y));
      D(sx - 2.6, sy - 1.8, WHITE, 3);
    });
    // 冷気
    for (let i = 0; i < 2; i++) {
      const k = (t + i * 24) % 48;
      if (k < 30) {
        for (let j = 0; j < 5; j++) {
          F(8.5 + i * 4 + Math.sin(k / 4 + j * 0.9), 28 - k / 2 + j * 0.8, glass[j < 2 ? 5 : 4], j < 3 ? 2 : 1);
        }
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    bx0 = by0 = S; bx1 = by1 = -1;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return boza_hi;
},
function(){
const kava_bowl_hi = (() => {
  // 椰子殻のカヴァ　12fps・48コマ
  const S = 164, Z = S / 68, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(AREA), over = new Uint32Array(AREA);
  let g = main;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  function h(s) { const n = parseInt(s.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 色並び（暗→明）を14段の階調にする
  function ramp(list) {
    const src = list.split(" ").map(s => h("#" + s)), a = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), q = f - k;
      const c = src[k], d = src[k + 1];
      a[i] = pack(Math.round((c & 255) + ((d & 255) - (c & 255)) * q),
        Math.round(((c >> 8) & 255) + (((d >> 8) & 255) - ((c >> 8) & 255)) * q),
        Math.round(((c >> 16) & 255) + (((d >> 16) & 255) - ((c >> 16) & 255)) * q));
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pk(r, v, x, y) {
    const k = Math.floor(v * 13 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  function hash(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  // なめらかなむら模様（質感用、平均0.5）
  const NT = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      let v = hash(x, y) * 0.2;
      for (const [s, w] of [[4, 0.3], [16, 0.5]]) {
        const xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi, m = 128 / s;
        const a = hash(xi, yi + s), b = hash((xi + 1) % m, yi + s), c = hash(xi, (yi + 1) % m + s), d = hash((xi + 1) % m, (yi + 1) % m + s);
        v += (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) * w;
      }
      NT[y * 128 + x] = v;
    }
  }
  function nz(x, y) { return NT[((y & 127) << 7) | (x & 127)]; }

  function set(x, y, c) {
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 指定範囲の画素を走査し、条件内なら色を置く。座標は0〜68の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円。f は色／階調（球の陰影）／関数(u,v,lx,ly,x,y)
  function E(cx, cy, rx, ry, f) {
    cx += 0.5; cy += 0.5; rx += 0.4; ry += 0.4;
    const kind = typeof f;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (kind === "number") return f;
      if (kind === "function") return f(u, v, lx, ly, x, y);
      return pk(f, lit(u, v) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  function lit(u, v) {
    const z = 1 - u * u - v * v;
    return 0.16 + 0.84 * (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(z > 0 ? z : 0));
  }
  function flat(f, u, v, x, y) { return pk(f, 0.86 - 0.3 * u - 0.38 * v + (nz(x, y) - 0.5) * 0.14, x, y); }
  function R(x0, y0, w, hh, f) {
    const kind = typeof f;
    scan(x0, y0, x0 + w, y0 + hh, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + hh) return 0;
      if (kind === "number") return f;
      const u = (lx - x0) / w, v = (ly - y0) / hh;
      return kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
    });
  }
  // 多角形
  function P(p, f) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    const kind = typeof f, n = p.length, xs = [];
    const ya = Math.max(1, Math.floor(b * Z)), yb = Math.min(S - 2, Math.ceil(d * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, k) => m - k);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(1, Math.ceil(xs[s] * Z - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[s + 1] * Z - 0.5) - 1);
        for (let x = xa; x <= xb; x++) {
          let col = f;
          if (kind !== "number") {
            const lx = (x + 0.5) / Z, u = (lx - a) / (c - a), v = (ly - b) / (d - b);
            col = kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
          }
          if (col) set(x, y, col);
        }
      }
    }
  }
  // 太さのある線（両端丸）。f(t,s,lx,ly,x,y)：t=始点→終点、s=左右(-1〜1)
  function C(x0, y0, x1, y1, w0, w1, f) {
    x0 += 0.5; y0 += 0.5; x1 += 0.5; y1 += 0.5;
    const r0 = w0 / 2, r1 = w1 / 2, m = Math.max(r0, r1) + 0.3;
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1, len = Math.sqrt(len2), kind = typeof f;
    const sign = -dy * -0.45 + dx * -0.55 > 0 ? 1 : -1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (kind === "number") return f;
      const side = ((ly - y0) * dx - (lx - x0) * dy) / len;
      const s = Math.max(-1, Math.min(1, side / r));
      if (kind === "function") return f(t, s, lx, ly, x, y);
      const q = s * sign;
      return pk(f, 0.3 + 0.45 * q + 0.35 * Math.sqrt(1 - q * q) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  // 縦の円筒（金属や瓶の帯状の反射つき）
  function CY(x0, y0, w, hh, f, tex) {
    R(x0, y0, w, hh, (u, v, lx, ly, x, y) => {
      let k = 1 - Math.abs(u - 0.3) / 0.72;
      if (u > 0.92) k += 0.14;
      return pk(f, k * 0.9 + 0.04 + (tex ? tex(u, v, lx, ly, x, y) : (nz(x, y) - 0.5) * 0.08), x, y);
    });
  }
  // 1画素幅の線（w画素まで太くできる）
  function L(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, dx = x1 * Z - ax, dy = y1 * Z - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n), y = Math.round(ay + dy * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const px = x + i, py = y + j;
        if (px > 0 && py > 0 && px < S - 1 && py < S - 1) set(px, py, c);
      }
    }
  }
  function D(lx, ly, c, s = 1) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) set(x + i, y + j, c);
    }
  }
  const KC = h("#251728"), WHITE = h("#ffffff");
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const saved = [bx0, by0, bx1, by1], prev = g;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    g = over;
    fn();
    g = prev;
    if (bx1 >= 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!over[i] && g[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) g[i] = KC;
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (over[i]) { g[i] = over[i]; over[i] = 0; }
        }
      }
    }
    bx0 = Math.min(bx0, saved[0]); by0 = Math.min(by0, saved[1]);
    bx1 = Math.max(bx1, saved[2]); by1 = Math.max(by1, saved[3]);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function cache(fn) {
    g = new Uint32Array(AREA);
    fn();
    const snap = g;
    g = main;
    return snap;
  }
  function paste(snap) {
    for (let i = 0; i < AREA; i++) if (snap[i]) g[i] = snap[i];
  }
  // 輪郭の付かない光・しぶき（設計座標、s画素角）
  function F(lx, ly, c, s = 2) { post.push(Math.round(lx * Z), Math.round(ly * Z), s, c); }
  function dotPx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function spark(lx, ly, r, c = WHITE, c2 = c) { post.push(Math.round(lx * Z), Math.round(ly * Z), -Math.max(1, Math.round(r * Z)), c, c2); }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? pack(24 + (n & 255) * 0.2 | 0, 12 + ((n >> 8) & 255) * 0.17 | 0, 32 + ((n >> 16) & 255) * 0.2 | 0) : 0;
      }
    }
    for (let k = 0; k < post.length;) {
      const x = post[k++], y = post[k++], s = post[k++], c = post[k++];
      if (s > 0) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dotPx(x + i, y + j, c);
      } else {
        const c2 = post[k++], r = -s;
        for (let d = 0; d <= r; d++) {
          const col = d * 2 <= r ? c : c2;
          dotPx(x - d, y, col); dotPx(x + d, y, col); dotPx(x, y - d, col); dotPx(x, y + d, col);
        }
        if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dotPx(x + a, y + b, c);
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const wood = ramp("1e0c0a 36170f 542a18 783e22 a4582f cf7f42 efb066 ffdc9e");
  const kava = ramp("6e5040 8a6a50 a8866a c9a98f dec0a4 f0dcc4 fff0de");
  const shell = ramp("1e0e0a 3a1c10 5a3018 7c4626 a4663a c98c58");
  // 木目：横に流れる年輪
  const grain = base => (u, v, lx, ly, x, y) => {
    const g2 = Math.sin(ly * 2.6 + Math.sin(lx * 0.22) * 2.2 + nz(x, y * 2) * 4);
    return pk(wood, base + (g2 > 0.82 ? -0.14 : g2 < -0.85 ? 0.08 : 0) + (nz(x * 2, y * 7) - 0.5) * 0.12, x, y);
  };
  const bowl = cache(() => {
    for (const [x, c] of [[14, 0.54], [31, 0.4], [48, 0.34]]) {
      layer(() => {
        P([[x, 49], [x + 8.4, 49], [x + 6.4, 62.4], [x + 2, 62.4]], (u, v, lx, ly, px, py) => grain(c - (u - 0.4) * 0.36 - (v < 0.25 ? 0.14 : 0))(u, v, lx, ly, px, py));
        L(x + 2.4, 52, x + 3.2, 60, wood[5]);
      });
    }
    layer(() => {
      E(34, 39, 28, 17, (u, v, lx, ly, x, y) => {
        if (ly < 38) return 0;
        const k = 0.6 - u * 0.24 - v * 0.34 + (Math.abs(v - 0.3) < 0.05 ? 0.12 : 0);
        return grain(k)(u, v, lx, ly, x, y);
      });
      // 彫り模様
      for (let x = 11; x < 58; x += 5) {
        const y = 43.6 + 3 * (1 - ((x - 34) / 26) * ((x - 34) / 26));
        L(x, y + 1.6, x + 2.4, y, wood[1], 2);
        L(x + 2.4, y, x + 4.8, y + 1.6, wood[1], 2);
        L(x + 0.6, y + 2.2, x + 2.4, y + 1, wood[5]);
        D(x + 2.4, y + 2.4, wood[6], 2);
      }
    });
    layer(() => {
      E(34, 38, 28, 9, (u, v, lx, ly, x, y) => grain(0.74 - u * 0.2 - v * 0.08)(u, v, lx, ly, x, y));
      E(34, 38, 25.6, 7.4, (u, v, lx, ly, x, y) => pk(wood, v < 0 ? 0.9 : 0.5, x, y));
      E(34, 38, 24, 6.5, (u, v, lx, ly, x, y) => pk(wood, 0.2 + v * 0.14, x, y));
      E(34, 39, 23, 5.5, (u, v, lx, ly, x, y) => pk(kava, 0.44 - v * 0.1 + u * 0.06 + (nz(x, y * 4) - 0.5) * 0.3, x, y));
      E(31, 40, 15, 3, (u, v, lx, ly, x, y) => pk(kava, 0.62 - u * 0.1 + (nz(x, y * 4) - 0.5) * 0.4, x, y));
    });
  });

  function scene(t, ph) {
    const T = (t + 24) % 48;
    paste(bowl);
    const ring = (cx, cy, r) => {
      for (let i = 0; i < 150; i++) {
        const a = i * Math.PI / 75;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.3;
        if (((x - 34) / 22) * ((x - 34) / 22) + ((y - 39) / 5) * ((y - 39) / 5) > 1) continue;
        D(x + 0.5, y + 0.5, Math.sin(a) > 0 ? kava[6] : kava[1], 1);
        D(x + 0.5, y + 0.9, Math.sin(a) > 0 ? kava[4] : kava[2], 1);
      }
    };
    if (T >= 22) {
      ring(31, 40, (T - 22) * 0.8 + 2);
      if (T >= 30) ring(31, 40, (T - 30) * 0.8 + 2);
    } else if (T < 8) ring(31, 40, T + 8);
    // 椰子殻
    const up = T < 8 ? 0 : T < 20 ? (T - 8) / 12 : T < 36 ? 1 : 1 - (T - 35) / 13;
    const sx = 32 + 4 * up, sy = 39 - 22 * up;
    const tilt = T >= 22 && T < 36 ? 2 : 0;
    const fiber = (u, v, x, y) => pk(shell, 0.62 - u * 0.34 - v * 0.2 + (nz(x * 5, y) - 0.5) * 0.35 + (hash(x >> 1, y) > 0.9 ? 0.22 : 0), x, y);
    if (up < 0.2) layer(() => {
      E(sx, 39, 11, 3.5, (u, v, lx, ly, x, y) => fiber(u, v, x, y));
      E(sx, 39, 9.4, 2.5, shell[5]);
      E(sx, 39, 8.5, 2, (u, v, lx, ly, x, y) => pk(kava, 0.5 - u * 0.2, x, y));
    });
    else layer(() => {
      scan(sx - 12, sy - 3, sx + 13, sy + 13, (lx, ly, x, y) => {
        const u = (lx - sx - 0.5) / 11.4;
        if (u < -1 || u > 1) return 0;
        const y0 = sy + 0.5 - u * tilt;
        const v = (ly - y0) / 10;
        if (v < 0 || u * u + v * v > 1) return 0;
        return fiber(u, v, x, y);
      });
      E(sx, sy, 11, 2.6, (u, v, lx, ly, x, y) => pk(shell, 0.9 - u * 0.1, x, y));
      E(sx, sy, 9.4, 1.8, (u, v, lx, ly, x, y) => pk(kava, 0.56 - u * 0.2 + v * 0.14, x, y));
      L(sx - 6, sy + tilt * 0.4 + 0.6, sx + 1, sy - tilt * 0.1 + 0.4, kava[6]);
    });
    // 滴
    if (T >= 14 && T < 40) {
      for (let i = 0; i < 2; i++) {
        const k = (T + i * 5) % 10;
        const y = sy + (i ? 10 : 7) + k * k * 0.22;
        const x = i ? sx + 2.5 : sx - 9.5;
        if (y < 39) { F(x, y, kava[3], 3); F(x + 0.1, y - 0.6, kava[5], 1); F(x, y + 1, kava[5], 2); }
        else { F(x - 2, 38, kava[6], 2); F(x + 2, 38, kava[6], 2); F(x, 36.8, kava[4], 2); }
      }
    }
    if (T % 24 < 6) spark(9, 34, 1.4, WHITE, wood[7]);
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    bx0 = by0 = S; bx1 = by1 = -1;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return kava_bowl_hi;
},
function(){
const rural_station_summer_hi = (() => {
  // 夏空の無人駅　12fps・48コマ
  const S = 164, Z = S / 68, AREA = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(AREA), over = new Uint32Array(AREA);
  let g = main;
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  const post = [];

  function pack(r, gr, b) { return (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0; }
  function h(s) { const n = parseInt(s.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 色並び（暗→明）を14段の階調にする
  function ramp(list) {
    const src = list.split(" ").map(s => h("#" + s)), a = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), q = f - k;
      const c = src[k], d = src[k + 1];
      a[i] = pack(Math.round((c & 255) + ((d & 255) - (c & 255)) * q),
        Math.round(((c >> 8) & 255) + (((d >> 8) & 255) - ((c >> 8) & 255)) * q),
        Math.round(((c >> 16) & 255) + (((d >> 16) & 255) - ((c >> 16) & 255)) * q));
    }
    return a;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pk(r, v, x, y) {
    const k = Math.floor(v * 13 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  function hash(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  // なめらかなむら模様（質感用、平均0.5）
  const NT = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      let v = hash(x, y) * 0.2;
      for (const [s, w] of [[4, 0.3], [16, 0.5]]) {
        const xi = (x / s) | 0, yi = (y / s) | 0, fx = x / s - xi, fy = y / s - yi, m = 128 / s;
        const a = hash(xi, yi + s), b = hash((xi + 1) % m, yi + s), c = hash(xi, (yi + 1) % m + s), d = hash((xi + 1) % m, (yi + 1) % m + s);
        v += (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) * w;
      }
      NT[y * 128 + x] = v;
    }
  }
  function nz(x, y) { return NT[((y & 127) << 7) | (x & 127)]; }

  function set(x, y, c) {
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 指定範囲の画素を走査し、条件内なら色を置く。座標は0〜68の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  // 楕円。f は色／階調（球の陰影）／関数(u,v,lx,ly,x,y)
  function E(cx, cy, rx, ry, f) {
    cx += 0.5; cy += 0.5; rx += 0.4; ry += 0.4;
    const kind = typeof f;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (kind === "number") return f;
      if (kind === "function") return f(u, v, lx, ly, x, y);
      return pk(f, lit(u, v) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  function lit(u, v) {
    const z = 1 - u * u - v * v;
    return 0.16 + 0.84 * (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(z > 0 ? z : 0));
  }
  function flat(f, u, v, x, y) { return pk(f, 0.86 - 0.3 * u - 0.38 * v + (nz(x, y) - 0.5) * 0.14, x, y); }
  function R(x0, y0, w, hh, f) {
    const kind = typeof f;
    scan(x0, y0, x0 + w, y0 + hh, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + hh) return 0;
      if (kind === "number") return f;
      const u = (lx - x0) / w, v = (ly - y0) / hh;
      return kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
    });
  }
  // 多角形
  function P(p, f) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
    }
    const kind = typeof f, n = p.length, xs = [];
    const ya = Math.max(1, Math.floor(b * Z)), yb = Math.min(S - 2, Math.ceil(d * Z));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((m, k) => m - k);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        const xa = Math.max(1, Math.ceil(xs[s] * Z - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[s + 1] * Z - 0.5) - 1);
        for (let x = xa; x <= xb; x++) {
          let col = f;
          if (kind !== "number") {
            const lx = (x + 0.5) / Z, u = (lx - a) / (c - a), v = (ly - b) / (d - b);
            col = kind === "function" ? f(u, v, lx, ly, x, y) : flat(f, u, v, x, y);
          }
          if (col) set(x, y, col);
        }
      }
    }
  }
  // 太さのある線（両端丸）。f(t,s,lx,ly,x,y)：t=始点→終点、s=左右(-1〜1)
  function C(x0, y0, x1, y1, w0, w1, f) {
    x0 += 0.5; y0 += 0.5; x1 += 0.5; y1 += 0.5;
    const r0 = w0 / 2, r1 = w1 / 2, m = Math.max(r0, r1) + 0.3;
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1, len = Math.sqrt(len2), kind = typeof f;
    const sign = -dy * -0.45 + dx * -0.55 > 0 ? 1 : -1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (kind === "number") return f;
      const side = ((ly - y0) * dx - (lx - x0) * dy) / len;
      const s = Math.max(-1, Math.min(1, side / r));
      if (kind === "function") return f(t, s, lx, ly, x, y);
      const q = s * sign;
      return pk(f, 0.3 + 0.45 * q + 0.35 * Math.sqrt(1 - q * q) + (nz(x, y) - 0.5) * 0.08, x, y);
    });
  }
  // 縦の円筒（金属や瓶の帯状の反射つき）
  function CY(x0, y0, w, hh, f, tex) {
    R(x0, y0, w, hh, (u, v, lx, ly, x, y) => {
      let k = 1 - Math.abs(u - 0.3) / 0.72;
      if (u > 0.92) k += 0.14;
      return pk(f, k * 0.9 + 0.04 + (tex ? tex(u, v, lx, ly, x, y) : (nz(x, y) - 0.5) * 0.08), x, y);
    });
  }
  // 1画素幅の線（w画素まで太くできる）
  function L(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, dx = x1 * Z - ax, dy = y1 * Z - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + dx * k / n), y = Math.round(ay + dy * k / n);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const px = x + i, py = y + j;
        if (px > 0 && py > 0 && px < S - 1 && py < S - 1) set(px, py, c);
      }
    }
  }
  function D(lx, ly, c, s = 1) {
    const x = Math.round(lx * Z), y = Math.round(ly * Z);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      if (x + i > 0 && y + j > 0 && x + i < S - 1 && y + j < S - 1) set(x + i, y + j, c);
    }
  }
  const KC = h("#251728"), WHITE = h("#ffffff");
  // 手前の部品を濃い輪郭つきで重ねる
  function layer(fn) {
    const saved = [bx0, by0, bx1, by1], prev = g;
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
    g = over;
    fn();
    g = prev;
    if (bx1 >= 0) {
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (!over[i] && g[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) g[i] = KC;
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (over[i]) { g[i] = over[i]; over[i] = 0; }
        }
      }
    }
    bx0 = Math.min(bx0, saved[0]); by0 = Math.min(by0, saved[1]);
    bx1 = Math.max(bx1, saved[2]); by1 = Math.max(by1, saved[3]);
  }
  // 動かない部分は最初に一度だけ描いて使い回す
  function cache(fn) {
    g = new Uint32Array(AREA);
    fn();
    const snap = g;
    g = main;
    return snap;
  }
  function paste(snap) {
    for (let i = 0; i < AREA; i++) if (snap[i]) g[i] = snap[i];
  }
  // 輪郭の付かない光・しぶき（設計座標、s画素角）
  function F(lx, ly, c, s = 2) { post.push(Math.round(lx * Z), Math.round(ly * Z), s, c); }
  function dotPx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }
  function spark(lx, ly, r, c = WHITE, c2 = c) { post.push(Math.round(lx * Z), Math.round(ly * Z), -Math.max(1, Math.round(r * Z)), c, c2); }

  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S];
        out[i] = n ? pack(24 + (n & 255) * 0.2 | 0, 12 + ((n >> 8) & 255) * 0.17 | 0, 32 + ((n >> 16) & 255) * 0.2 | 0) : 0;
      }
    }
    for (let k = 0; k < post.length;) {
      const x = post[k++], y = post[k++], s = post[k++], c = post[k++];
      if (s > 0) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) dotPx(x + i, y + j, c);
      } else {
        const c2 = post[k++], r = -s;
        for (let d = 0; d <= r; d++) {
          const col = d * 2 <= r ? c : c2;
          dotPx(x - d, y, col); dotPx(x + d, y, col); dotPx(x, y - d, col); dotPx(x, y + d, col);
        }
        if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) dotPx(x + a, y + b, c);
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const sky = ramp("2a6cbc 3d84cc 54a0dc 6fbcea 94d2f4 bfe6ff e4f6ff");
  const cloudR = ramp("7fb4e4 a8d0f0 cfe6fa eaf4ff ffffff ffffff");
  const grass = ramp("174a34 23703f 3a9c47 57b24c 72c64f a4d868 cdea8a");
  const wood = ramp("2e140e 4a2418 733828 a4552f cf7f42 efb066");
  const roof = ramp("4a0912 6e0f1e a3162a d02432 f0513f ff8a6a");
  const conc = ramp("474662 666c85 959cb5 c4cbdc eef2fa");
  const gravel = ramp("5a3a34 8a6a58 b08c72 c9a98f ecd2b8");
  const petal = ramp("8a5412 cf8d1e ffcb3d ffe25a fff09a");
  const seed = ramp("2e140e 4a2418 733828 a4552f cf7f42");
  const clip = (x, y) => x >= 5 && x < 63 && y >= 6 && y < 62 && !((x < 8 || x > 60) && y < 9 && (x < 8 ? 8 - x : x - 60) + (9 - y) > 3);
  const skyBg = cache(() => {
    scan(5, 6, 63, 44, (lx, ly, x, y) => (clip(lx, ly) ? pk(sky, 0.1 + (ly - 6) / 36 * 0.86, x, y) : 0));
  });
  const land = cache(() => {
    P([[5, 36], [16, 31], [27, 37], [44, 32], [55, 36], [63, 32], [63, 42], [5, 42]], (u, v, lx, ly, x, y) => pk(grass, 0.16 + v * 0.1 + (nz(x * 3, y * 3) - 0.5) * 0.35, x, y));
    P([[5, 39], [20, 35], [36, 40], [50, 37], [63, 40], [63, 43], [5, 43]], (u, v, lx, ly, x, y) => pk(grass, 0.36 + (nz(x * 3, y * 3) - 0.5) * 0.35, x, y));
    R(5, 41, 58, 8, (u, v, lx, ly, x, y) => {
      const row = ((lx - 34) / (ly - 36) * 4) % 1;
      return pk(grass, 0.68 + (Math.abs(row) < 0.3 ? -0.18 : 0.06) + (hash(x, y >> 1) - 0.5) * 0.2, x, y);
    });
    // 待合小屋
    layer(() => {
      R(38, 28, 19, 17, (u, v, lx, ly, x, y) => pk(wood, (lx % 3 < 0.5 ? 0.24 : 0.58) - u * 0.08 + (nz(x * 6, y) - 0.5) * 0.25 - (v < 0.16 ? 0.2 : 0), x, y));
      R(42, 32, 11, 13, (u, v, lx, ly, x, y) => pk(wood, 0.04 + v * 0.14, x, y));
      R(43, 39, 9, 2, wood);
      R(44, 41, 1.2, 4, wood[3]); R(50, 41, 1.2, 4, wood[2]);
      R(43, 35, 9, 1.8, wood[2]);
      L(43, 35, 51.6, 35, wood[4]);
    });
    layer(() => {
      P([[34, 29], [40, 21], [57, 21], [62.6, 29.4]], (u, v, lx, ly, x, y) => {
        const w = (lx - 48) / (1 + (ly - 21) * 0.045);
        const tile = ((w % 2.6) + 2.6) % 2.6;
        return pk(roof, 0.62 - v * 0.1 + (tile < 0.6 ? -0.28 : tile < 1.3 ? 0.18 : 0) - ((ly - 21) % 2.7 < 0.45 ? 0.16 : 0), x, y);
      });
      R(40, 21, 17.6, 1.2, roof[4]);
      R(35, 28.2, 27, 1.1, roof[1]);
    });
    // ホーム
    layer(() => {
      R(5, 45, 58, 4, (u, v, lx, ly, x, y) => pk(conc, 0.84 - v * 0.15 + (hash(x, y) - 0.5) * 0.18, x, y));
      L(5, 45, 62.8, 45, conc[4], 2);
      R(5, 48.4, 58, 2.8, (u, v, lx, ly, x, y) => pk(conc, 0.34 - v * 0.16 + (lx % 6 < 0.4 ? -0.2 : 0), x, y));
      for (let x = 6; x < 61; x += 3) R(x, 46.2, 2, 0.9, petal[2]);
    });
    // 砂利と枕木
    R(5, 51.2, 58, 10.8, (u, v, lx, ly, x, y) => pk(gravel, 0.52 + (hash(x >> 1, y >> 1) - 0.5) * 0.7, x, y));
    for (let x = 6; x < 60; x += 7) {
      P([[x + 1, 52], [x + 4.4, 52], [x + 3.4, 61.4], [x - 1, 61.4]], (u, v, lx, ly, px, py) => pk(wood, 0.36 - u * 0.12 + (nz(px, py * 6) - 0.5) * 0.25, px, py));
    }
  });

  function scene(t, ph) {
    paste(skyBg);
    // 入道雲
    const sw = Math.sin(ph);
    const balls = [[13, 31, 6 + sw * 0.6], [19, 24 - sw, 8 + sw], [27, 20 - sw * 1.5, 7 + sw * 1.2], [32, 27, 7 + sw], [23, 31, 9], [39, 32, 4.5 + sw * 0.5]];
    for (const [cx, cy, r] of balls) {
      E(cx, cy, r, r, (u, v, lx, ly, x, y) => {
        if (lx < 5.4) return 0;
        const n = nz(x * 2, y * 2) - 0.5;
        const k = 0.6 - u * 0.3 - v * 0.55 + n * 0.3;
        return pk(cloudR, k, x, y);
      });
    }
    paste(land);
    // 線路
    for (const [yy, shake] of [[53, 1], [58, 0]]) {
      for (let x = Math.ceil(5 * Z); x < Math.floor(63 * Z); x++) {
        const o = shake ? Math.round(1.3 * Math.sin(x / Z * 0.9 - ph * 5)) : 0;
        const y = Math.round(yy * Z) + o;
        set(x, y, conc[4]); set(x, y + 1, conc[3]); set(x, y + 2, conc[1]); set(x, y + 3, wood[0]);
      }
    }
    // 陽炎
    for (let i = 0; i < 7; i++) {
      const k = (t + i * 7) % 24;
      const x = 9 + i * 8 + Math.sin(ph * 6 + k * 1.3), y = 52 - k * 0.4;
      for (let j = 0; j < 4; j++) F(x + j * 0.45, y + Math.sin(j * 2 + k) * 0.35, h(j < 2 ? "#fff0de" : "#eef2fa"), 1);
    }
    // ひまわり
    const sun = (x, y, r, bend) => {
      const hx = x + bend;
      layer(() => {
        C(x, 59.6, hx, y, 1.6, 1.2, grass);
        for (const [dx, dy, s] of [[-3, 8, -1], [4, 11, 1]]) {
          E(x + dx, y + dy, 3.2, 1.9, (u, v, lx, ly, px, py) => pk(grass, 0.6 - v * 0.3 + (Math.abs(v - u * s * 0.4) < 0.14 ? 0.28 : 0), px, py));
        }
      });
      layer(() => {
        for (let i = 0; i < 11; i++) {
          const a = i * Math.PI * 2 / 11;
          C(hx + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, hx + Math.cos(a) * (r + 0.7), y + Math.sin(a) * (r + 0.7), 1.9, 0.9, (q, s, lx, ly, px, py) =>
            pk(petal, 0.72 - s * 0.24 + q * 0.16 - (Math.sin(a) > 0.3 ? 0.22 : 0), px, py));
        }
        E(hx, y, r - 1, r - 1, (u, v, lx, ly, px, py) => pk(seed, 0.4 - u * 0.2 - v * 0.25 + (((px + py) & 2) ? 0.22 : -0.12), px, py));
        D(hx - 0.4, y - 0.6, seed[4], 2);
      });
    };
    const b = Math.sin(ph * 2);
    sun(12, 43, 4.2, b);
    sun(21, 50, 3.2, -b);
    sun(56, 47, 3.7, b);
  }

  return function(frame = 0) {
    main.fill(0);
    post.length = 0;
    bx0 = by0 = S; bx1 = by1 = -1;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return rural_station_summer_hi;
}
]);
