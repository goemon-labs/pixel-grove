window.pixelBatch("5341-hi",[
function(){
const ice_palace_hall_hi = (() => {
  // 氷の宮殿の大広間　12fps・48コマ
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

  const night = ramp("0e1530 16224a 1d2f5e 2a5298 3d84cc 6fbcea");
  const ice = ramp("1d2f5e 2a5298 3d84cc 6fbcea 98d4f4 bfe6ff e4f6ff ffffff");
  const carpet = ramp("3c2a6e 5a429a 8660bc b490dc dcc4f4");
  const hall = cache(() => {
    // 丸天井と壁の氷ブロック
    P([[5, 62], [5, 24], [11, 14], [21, 8], [34.5, 5], [48, 8], [58, 14], [63, 24], [63, 62]], (u, v, lx, ly, x, y) => {
      const row = Math.floor(ly / 4.5);
      const seam = (ly % 4.5) < 0.45 || ((lx + (row % 2) * 3.5) % 7) < 0.45;
      return pk(night, 0.12 + v * 0.5 + (seam ? -0.12 : (nz(x * 2, y * 2) - 0.5) * 0.2), x, y);
    });
    E(34, 27, 14, 17, (u, v, lx, ly, x, y) => pk(night, 0.5 + (u * u + v * v > 0.82 ? 0.3 : 0) + (nz(x * 2, y * 2) - 0.5) * 0.18, x, y));
    E(34, 28, 10, 14, (u, v, lx, ly, x, y) => pk(night, 0.82 - (u * u + v * v) * 0.24 + (Math.sin(Math.atan2(v, u) * 14) > 0.7 ? 0.14 : 0), x, y));
    // 磨かれた床
    R(5, 44, 58, 18, (u, v, lx, ly, x, y) => {
      const d = ly - 38;
      const a = (lx - 34.5) / d;
      const gx = Math.abs(((a * 2.6) % 1 + 1) % 1 - 0.5) > 0.47;
      const gy = ((60 / d) % 0.34) < 0.035;
      let k = 0.62 - v * 0.2 + (nz(x, y * 3) - 0.5) * 0.18;
      if (gx || gy) k -= 0.2;
      else if (Math.sin(lx * 1.7) > 0.86) k += 0.14;
      return pk(ice, k, x, y);
    });
    // 奥の氷の玉座
    layer(() => {
      P([[27, 36], [27, 24], [30.4, 27], [31, 19], [34.5, 13.6], [38, 19], [38.6, 27], [42, 24], [42, 36]], (u, v, lx, ly, x, y) => pk(ice, 0.78 - u * 0.24 - v * 0.14 + (Math.sin(lx * 1.4 + ly * 0.7) > 0.8 ? 0.2 : 0), x, y));
      P([[34.5, 16], [37.4, 21], [37.4, 34], [34.5, 34]], (u, v, lx, ly, x, y) => pk(ice, 0.48 - v * 0.1, x, y));
      L(34.5, 14.4, 34.5, 33.6, ice[7]);
      L(27.4, 24.6, 30.2, 27.4, ice[7]);
      R(29, 34, 11.4, 3, (u, v, lx, ly, x, y) => pk(ice, 0.96 - v * 0.3, x, y));
      R(27, 31, 3, 7, ice[6]); R(39.4, 31, 3, 7, ice[3]);
      P([[34.5, 21], [36.2, 23.2], [34.5, 25.6], [32.8, 23.2]], (u, v, lx, ly, x, y) => h(u + v < 0.9 ? "#eaffff" : u > v ? "#72d8d0" : "#a6ecd8"));
    });
    // 階段
    for (let i = 0; i < 4; i++) {
      layer(() => {
        const w = 18 + i * 6, y = 38 + i * 4, x0 = 34.5 - (w + 1) / 2;
        R(x0, y, w + 1, 2, (u, v, lx, ly, px, py) => pk(ice, 0.95 - v * 0.16 - Math.abs(u - 0.35) * 0.3, px, py));
        R(x0, y + 2, w + 1, 2, (u, v, lx, ly, px, py) => pk(ice, 0.56 - v * 0.18 - u * 0.14 + (hash(px >> 2, py) - 0.5) * 0.16, px, py));
        R(31, y, 7, 2, (u, v, lx, ly, px, py) => pk(carpet, u < 0.1 || u > 0.9 ? 0.96 : 0.7 - u * 0.14, px, py));
        R(31, y + 2, 7, 2, (u, v, lx, ly, px, py) => pk(carpet, u < 0.1 || u > 0.9 ? 0.62 : 0.3 - v * 0.14, px, py));
      });
    }
  });
  const icicles = cache(() => {
    layer(() => {
      for (const [x, y, hh] of [[17, 10, 5], [25, 7, 7], [29, 6, 4], [40, 6, 6], [46, 8, 4], [52, 11, 6]]) {
        P([[x - 1, y], [x + 3.4, y], [x + 1.2, y + hh + 0.5]], (u, v, lx, ly, px, py) => pk(ice, 0.82 - u * 0.34 - v * 0.08, px, py));
        L(x, y + 0.4, x + 1, y + hh * 0.6, ice[7]);
      }
    });
  });

  function scene(t, ph) {
    paste(hall);
    const lit = Math.floor(t / 8) % 6;
    const pillar = (x, top, bottom, w, idx) => {
      const on = lit === idx;
      const up = on ? 0.24 : 0;
      layer(() => {
        CY(x, top, w, bottom - top, ice, (u, v, lx, ly, px, py) => {
          const flute = ((u * 4) % 1);
          return up - 0.14 + (flute < 0.2 ? -0.14 : flute < 0.45 ? 0.1 : 0) + (nz(px * 2, py >> 1) - 0.5) * 0.14;
        });
        R(x - 1, top, w + 2, 3, (u, v, lx, ly, px, py) => pk(ice, 0.76 + up - u * 0.3 - v * 0.2, px, py));
        R(x - 1, bottom - 3, w + 2, 3, (u, v, lx, ly, px, py) => pk(ice, 0.66 + up - u * 0.3 - v * 0.2, px, py));
        L(x - 0.8, top + 0.3, x + w + 0.6, top + 0.3, ice[7]);
        L(x + 1.8, top + 5, x + 1.8, bottom - 8, ice[on ? 7 : 5], 2);
      });
      if (on) spark(x + w / 2, top + 6 + (t % 8) * 3, 2.6, WHITE, ice[5]);
    };
    pillar(22, 17, 42, 4, 2);
    pillar(43, 17, 42, 4, 3);
    pillar(14, 14, 50, 6, 1);
    pillar(49, 14, 50, 6, 4);
    pillar(6, 18, 60, 7, 0);
    pillar(56, 18, 60, 7, 5);
    paste(icicles);
    // 粉雪
    for (let i = 0; i < 40; i++) {
      const x = 8 + (i * 23 + (i >> 3) * 5) % 53, y = 9 + ((i * 17) % 48 + t) % 48;
      const sx = x + Math.sin(ph * 2 + i) * 1.1;
      if ((i + (t >> 2)) % 13 === 0) spark(sx, y, 1.3, WHITE, ice[5]);
      else F(sx, y, i % 3 ? WHITE : ice[6], i % 4 === 0 ? 2 : 1);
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
return ice_palace_hall_hi;
},
function(){
const spaceport_dawn_hi = (() => {
  // 宇宙港の発着台　12fps・48コマ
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

  const dawn = ramp("2a1c4e 4a2e6e 6c428c 8e58a8 c4527f ee6a6a ff9a6a ffc05a ffe08a");
  const smoke = ramp("8a82a8 b8aecc dcd4e8 f4f0fa ffffff");
  const steel = ramp("1c1b2a 2b2a3e 474662 666c85 959cb5 c4cbdc eef2fa");
  const road = ramp("14121f 22203a 33314a 474662 5a5a76");
  const hill = ramp("241a44 2a1c4e 3a2860 4a2e6e");
  const red = ramp("4a0912 a3162a d02432 f0513f ff8a6a");
  const clip = (x, y) => x >= 5 && x < 63 && y >= 6 && y < 62 && !(y < 9 && (x < 8 ? 8 - x : x > 60 ? x - 60 : -9) + (9 - y) > 3);
  const back = cache(() => {
    scan(5, 6, 63, 50, (lx, ly, x, y) => (clip(lx, ly) ? pk(dawn, (ly - 6) / 40 + (nz(x >> 2, y * 3) - 0.5) * 0.05, x, y) : 0));
    E(45, 46, 8, 8, (u, v) => (u * u + v * v > 0.72 ? h("#ffd27a") : u * u + v * v > 0.36 ? h("#fff0b0") : WHITE));
    for (const [x, y, w] of [[7, 27, 14], [44, 33, 17], [10, 36, 9]]) {
      R(x, y, w, 1.6, (u, v, lx, ly, px, py) => pk(dawn, 0.76 + v * 0.1, px, py));
      R(x + 3, y - 1, w - 7, 1, h("#ff9a6a"));
      L(x + 1, y + 1.8, x + w - 2, y + 1.8, h("#8e58a8"));
    }
    P([[5, 45], [13, 40], [22, 45], [33, 42], [42, 46], [55, 41], [63, 44], [63, 50], [5, 50]], (u, v, lx, ly, x, y) => pk(hill, 0.3 + v * 0.5 + (nz(x * 3, y * 3) - 0.5) * 0.4, x, y));
    R(5, 47, 58, 15, (u, v, lx, ly, x, y) => pk(road, 0.82 - v * 0.3 + (hash(x, y) - 0.5) * 0.25, x, y));
    L(5, 47, 62.8, 47, h("#959cb5"));
    P([[30, 48], [40.6, 48], [56.6, 62], [14, 62]], (u, v, lx, ly, x, y) => pk(road, 0.32 - v * 0.12 + (hash(x, y) - 0.5) * 0.3, x, y));
    L(30, 48, 14.4, 61.8, road[4]);
    L(40.4, 48, 56.2, 61.8, road[4]);
  });
  const towers = cache(() => {
    const tower = (x, top, w) => {
      layer(() => {
        CY(x, top, 2, 50 - top, steel);
        R(x + w, top, 2, 50 - top, steel[2]);
        for (let y = top; y < 48; y += 5) {
          L(x + 2, y, x + w, y + 4.4, steel[3], 2);
          L(x + w, y, x + 2, y + 4.4, steel[2], 2);
          R(x, y, w + 2, 1, steel[4]);
          L(x, y, x + w + 1.8, y, steel[5]);
        }
        R(x + w / 2, top - 5, 1.6, 5, steel[4]);
      });
    };
    tower(10, 23, 7);
    tower(52, 27, 6);
  });
  const dome = cache(() => {
    layer(() => {
      E(23, 49, 6, 5, (u, v, lx, ly, x, y) => (ly > 49.6 ? 0 : pk(steel, lit(u, v) + (Math.abs((u * 4) % 1) < 0.12 ? -0.16 : 0), x, y)));
      R(16, 49, 15.4, 4.2, (u, v, lx, ly, x, y) => pk(steel, 0.56 - u * 0.2 - v * 0.15, x, y));
      L(16.2, 49.2, 31, 49.2, steel[5]);
      for (let x = 18; x < 30; x += 3) R(x, 50.6, 1.6, 1.4, h("#fff09a"));
    });
  });

  function scene(t, ph) {
    paste(back);
    for (const [x, y] of [[10, 10], [20, 13], [47, 9], [57, 15], [31, 8], [15, 17], [53, 11], [40, 14]]) {
      if ((x + (t >> 2)) % 5) F(x, y, h("#dcc4f4"), 1);
      else spark(x + 0.2, y + 0.2, 1, WHITE, h("#dcc4f4"));
    }
    for (let i = 0; i < 6; i++) {
      const k = ((i * 8 + t) % 48) / 48;
      const y = 49 + k * 12;
      const c = h(k > 0.5 ? "#fff09a" : "#ffcb3d");
      const s = k > 0.6 ? 4 : k > 0.3 ? 3 : 2;
      F(30 - 15 * k, y, c, s);
      F(40 + 15 * k, y, c, s);
      R(35, y, k > 0.5 ? 1.2 : 0.8, k > 0.5 ? 2.6 : 1.2, h("#eef2fa"));
    }
    paste(towers);
    for (const [x, top, w] of [[10, 23, 7], [52, 27, 6]]) {
      const on = t % 12 < 6;
      E(x + w / 2, top - 6, 0.8, 0.8, red[on ? 3 : 0]);
      if (on) spark(x + w / 2 + 0.8, top - 5.2, 1.4, red[4], red[2]);
    }
    paste(dome);
    // 上昇する船と白煙
    const ry = 39 - t * 0.55;
    const puffR = (x, y, rx, ry2, base) => E(x, y, rx, ry2, (u, v, lx, ly, px, py) => (ly > 53 ? 0 : pk(smoke, base - u * 0.22 - v * 0.4 + (nz(px * 3, py * 3) - 0.5) * 0.4, px, py)));
    for (let i = 8; i >= 0; i--) {
      const y = ry + 9 + i * 4;
      if (y > 47) continue;
      const r = 1.5 + i * 0.5;
      puffR(32 + Math.sin(i * 2.3 + t * 0.2) * 1.2, y, r, r, i > 5 ? 0.54 : 0.72);
    }
    if (t < 26) {
      puffR(27, 47, 4 + t * 0.1, 2.5, 0.68);
      puffR(38, 47, 4 + t * 0.12, 2.5, 0.68);
    }
    if (t <= 40 || t % 2 === 0) {
      const y = Math.max(12, ry);
      const flame = t % 2;
      C(32, y + 6.4, 32, y + 9.4 + flame, 2.6, 0.6, (q, s) => (Math.abs(s) < 0.4 && q < 0.6 ? h("#fff6c0") : q < 0.7 ? h("#ffcb3d") : h("#f0513f")));
      layer(() => {
        CY(30, y - 3, 5.4, 9.4, steel, () => 0.14);
        P([[30, y - 2.8], [35.4, y - 2.8], [32.7, y - 8.4]], (u, v, lx, ly, px, py) => pk(red, 0.86 - u * 0.6, px, py));
        P([[30.2, y + 1], [26.8, y + 7.4], [30.2, y + 6]], red[2]);
        P([[35.2, y + 1], [38.6, y + 7.4], [35.2, y + 6]], red[1]);
        E(32.2, y - 0.4, 1.3, 1.3, steel[1]);
        E(32.2, y - 0.4, 0.7, 0.7, h("#6fbcea"));
        D(32.3, y - 0.4, WHITE, 1);
        L(30.2, y + 3.4, 35, y + 3.4, red[2], 2);
      });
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
return spaceport_dawn_hi;
},
function(){
const science_room_hi = (() => {
  // 放課後の理科室　12fps・48コマ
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

  const wall = ramp("8a6a58 a98a72 c9a98f d8bca4 ecd2b8");
  const wood = ramp("2e140e 4a2418 733828 8e4a2e a4552f cf7f42 efb066");
  const dusk = ramp("7a2450 c4527f ee6a6a ff8a5a ffaa4a ffcb3d fff09a");
  const cloth = ramp("8a90a8 b4bace d4d9e8 eef2fa ffffff");
  const shade = ramp("14121f 22203a 2b2a3e 3c3f55 55576f");
  const desk = ramp("0d0c14 14121f 2b2a3e 474662 666c85 959cb5");
  const glass = ramp("2a5298 3d84cc 6fbcea bfe6ff eef8ff ffffff");
  const teal = ramp("174a34 1f8a7a 3ac4a8 a6ecd8 eafff8");
  const violet = ramp("3c2a6e 5a429a 8660bc b490dc ece0ff");
  const room = cache(() => {
    R(5, 6, 58, 56, (u, v, lx, ly, x, y) => pk(wall, 0.72 - u * 0.18 - v * 0.2 + (nz(x * 3, y * 3) - 0.5) * 0.12, x, y));
    R(5, 6, 58, 2, wall[4]);
    R(5, 44, 58, 18, (u, v, lx, ly, x, y) => {
      const row = Math.floor((ly - 44) / 4);
      const seam = (ly - 44) % 4 < 0.45 || (lx + row * 7) % 16 < 0.45;
      return pk(wood, (seam ? 0.18 : 0.46) - v * 0.14 + (nz(x, y * 6) - 0.5) * 0.22, x, y);
    });
    // 夕日の窓
    layer(() => {
      R(11, 10, 31, 27, (u, v, lx, ly, x, y) => pk(wood, 0.36 + (nz(x, y * 4) - 0.5) * 0.2 - (u + v - 1) * 0.12, x, y));
      R(13, 12, 27, 23, (u, v, lx, ly, x, y) => pk(dusk, v * 0.92 + 0.04, x, y));
      E(27, 27, 6, 6, (u, v) => (u * u + v * v > 0.66 ? h("#ffcb3d") : u * u + v * v > 0.3 ? h("#fff09a") : h("#fffbe0")));
      P([[13, 32], [19, 28], [24, 31], [32, 29], [40, 32], [40, 35], [13, 35]], (u, v, lx, ly, x, y) => pk(violet, 0.24 + v * 0.1 + (nz(x * 3, y * 3) - 0.5) * 0.3, x, y));
      R(26, 12, 1.8, 23, wood[4]);
      R(13, 23, 27, 1.8, wood[4]);
      L(13, 23, 39.8, 23, wood[6]);
      R(11, 35, 31, 2, wood[5]);
      L(11.2, 35, 41.8, 35, wood[6]);
    });
    // 人体模型の影
    layer(() => {
      E(52, 18, 5.5, 6, shade);
      R(51, 23, 3.4, 3, shade[2]);
      P([[44, 26], [60.4, 26], [58.4, 30], [56.4, 41], [48.4, 41], [46, 30]], (u, v, lx, ly, x, y) => pk(shade, 0.6 - u * 0.36 - v * 0.1, x, y));
      C(45, 27, 43, 39, 2.2, 1.8, shade);
      C(59, 27, 61, 39, 2.2, 1.8, shade);
      for (let y = 29; y < 39; y += 3) {
        L(48, y + 1, 51.6, y, shade[4], 2);
        L(53.4, y, 57, y + 1, shade[4], 2);
      }
      R(52, 27, 1, 13, shade[4]);
      R(51, 41, 3.4, 5, shade[2]);
      L(47.4, 14.6, 45.4, 19, h("#ff8a5a"), 2);
      L(44.4, 26.4, 46.4, 30, h("#ee6a6a"), 2);
    });
  });
  const table = cache(() => {
    layer(() => {
      P([[8, 41], [61.4, 41], [63, 47.2], [5, 47.2]], (u, v, lx, ly, x, y) => pk(desk, 0.54 - v * 0.14 + (Math.abs(lx - 30 + (ly - 41) * 2) < 3 ? 0.16 : 0) + (hash(x, y) - 0.5) * 0.08, x, y));
      R(5, 47, 58, 4, (u, v, lx, ly, x, y) => pk(desk, 0.24 - v * 0.18, x, y));
      L(9, 41.6, 60.6, 41.6, desk[5]);
      L(5.2, 47.2, 62.8, 47.2, desk[4]);
    });
    layer(() => {
      for (const x of [9, 55]) R(x, 51, 4, 11, desk);
      R(14, 51, 40, 6, (u, v, lx, ly, x, y) => pk(wood, 0.44 - v * 0.18 + (nz(x, y * 5) - 0.5) * 0.22, x, y));
      for (const x of [16, 36]) {
        R(x, 52.4, 16, 3.4, (u, v, lx, ly, px, py) => pk(wood, v < 0.18 ? 0.86 : 0.56 - v * 0.2, px, py));
        R(x + 6, 53.6, 4, 1, h("#ffcb3d"));
      }
    });
  });

  function scene(t, ph) {
    paste(room);
    // ふくらむカーテン
    const bulge = (1 + Math.sin(ph * 2)) / 2;
    layer(() => {
      for (let y = Math.ceil(9 * Z); y <= Math.floor(41 * Z); y++) {
        const ly = (y + 0.5) / Z;
        const k = Math.sin((ly - 9) / 31 * Math.PI * 0.85);
        const left = 8, right = 15.5 + k * (3 + 9 * bulge) + Math.sin(ly * 0.3 - ph * 4) * (ly - 9) / 20;
        const shift = ly > 20 ? 0.5 : 0;
        for (let x = Math.ceil(left * Z); x < Math.round(right * Z); x++) {
          const f = ((x + 0.5) / Z - left) / (right - left);
          const fold = Math.sin(f * 11 + shift + ly * 0.06);
          set(x, y, pk(cloth, 0.62 + fold * 0.34 - (f > 0.94 ? 0.2 : 0) - (ly > 39.4 ? 0.2 : 0), x, y));
        }
      }
      R(7, 8, 38, 1.8, wood[3]);
      for (let x = 9; x < 44; x += 4) D(x, 8.4, h("#ffcb3d"), 2);
    });
    paste(table);
    // フラスコと色水
    const flask = (cx, base, liq, off) => {
      cx += 0.5;
      layer(() => {
        R(cx - 2.5, base - 15, 5, 7, glass[3]);
        P([[cx - 2.5, base - 9], [cx + 2.5, base - 9], [cx + 7.8, base + 1], [cx - 7.8, base + 1]], (u, v, lx, ly, x, y) => pk(glass, 0.72 - u * 0.24, x, y));
        R(cx - 3.5, base - 16.4, 7, 1.8, glass[4]);
      });
      P([[cx - 3.6, base - 5], [cx + 3.6, base - 5], [cx + 6.8, base], [cx - 6.8, base]], (u, v, lx, ly, x, y) => pk(liq, 0.62 - u * 0.26 - v * 0.14, x, y));
      L(cx - 3.4, base - 5, cx + 3, base - 5, liq[3], 2);
      L(cx - 6, base - 0.3, cx + 5.6, base - 0.3, liq[0], 2);
      L(cx - 1.8, base - 8, cx - 5.4, base - 1.6, WHITE, 2);
      L(cx - 1.6, base - 14, cx - 1.6, base - 10, glass[5]);
      for (let i = 0; i < 3; i++) {
        const k = (t + i * 8 + off) % 24;
        const y = base - 2 - k * 0.8;
        if (y > base - 6) { E(cx - 2 + i * 1.8, y, 0.3, 0.3, liq[4]); D(cx - 1.4 + i * 1.8, y, WHITE, 1); }
        else {
          const yy = y - 8 > 9 ? y - 6 : y;
          F(cx - 0.5 + Math.sin(k * 0.7 + i), yy, liq[3], 2);
          F(cx + Math.sin(k * 0.7 + i), yy - 0.4, WHITE, 1);
        }
      }
      if ((t + off) % 24 > 18) { F(cx - 2.6, base - 6.4, liq[3], 3); F(cx + 2.4, base - 7.4, liq[4], 3); }
    };
    flask(24, 44, teal, 0);
    layer(() => {
      R(33, 33, 7, 12, (u, v, lx, ly, x, y) => pk(glass, 0.74 - u * 0.3, x, y));
      R(34, 38, 5, 6, (u, v, lx, ly, x, y) => pk(dusk, 0.24 - u * 0.2, x, y));
      L(34, 38, 39, 38, dusk[2], 2);
      R(32, 32, 9, 1.8, glass[4]);
      for (const y of [35, 37, 40, 42]) L(37.6, y, 39, y, glass[1]);
    });
    L(35, 34.4, 35, 37.4, WHITE, 2);
    flask(48, 44, violet, 11);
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
return science_room_hi;
},
function(){
const pillar_peaks_hi = (() => {
  // 雲に浮かぶ石柱峰　12fps・48コマ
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

  const rock = ramp("241c28 3c3444 57505e 746c74 948888 b4a294 d4bea4 ecd8bc");
  const farRock = ramp("474662 666c85 808aa4 959cb5 b4bcd0 c4cbdc");
  const pineR = ramp("08201a 0c2a20 174a34 23703f 3a9c47 72c64f bfe877");
  const farPine = ramp("174a48 2a6668 418488 5ca0a0 84bcb4");
  const cloudR = ramp("8a90b4 b0b8d4 d0d8ea e8eef8 ffffff ffffff");
  const pillars = cache(() => {
    const pillar = (cx, top, w, far) => {
      layer(() => {
        for (let y = Math.ceil(top * Z); y <= Math.floor(57 * Z); y++) {
          const ly = (y + 0.5) / Z;
          const j = Math.sin(ly * 0.55 + cx) * 1.2 + Math.sin(ly * 1.3 + cx * 2) * 0.6;
          const half = w / 2 + 0.4 + (ly - top) * 0.06;
          const l = cx + 0.5 - half + j, r = cx + 0.5 + half + j;
          for (let x = Math.ceil(l * Z); x < r * Z; x++) {
            const lx = (x + 0.5) / Z, u = (lx - l) / (r - l);
            // 縦の割れ目と水平の地層
            let k = 0.82 - u * 0.68 + (nz(x * 3, y) - 0.5) * 0.34;
            const strata = (ly + Math.sin(lx * 0.9 + cx) * 0.8 + cx) % 6.4;
            if (strata < 0.6) k -= 0.24;
            else if (strata < 1.2) k += 0.14;
            const crack = nz(x * 8 + Math.round(cx) * 7, y);
            if (crack > 0.7) k -= 0.18;
            set(x, y, pk(far ? farRock : rock, far ? k * 0.7 + 0.24 : k, x, y));
          }
        }
      });
      const pine = (x, y, s, r) => layer(() => {
        C(x, y + 3.4, x, y, 0.9, 0.7, rock[1]);
        for (const [dx, dy, sx, sy] of [[0, 0, 1, 0.46], [0.16, -0.56, 0.68, 0.42], [-0.45, 0.2, 0.5, 0.3], [0.55, 0.16, 0.46, 0.3]]) {
          E(x + dx * s, y + dy * s, s * sx, s * sy, (u, v, lx, ly, px, py) => {
            const needle = nz(px * 6, py * 6) - 0.5;
            return pk(r, 0.54 - u * 0.2 - v * 0.34 + needle * 0.5, px, py);
          });
        }
      });
      const r = far ? farPine : pineR;
      pine(cx - 1, top, w * 0.7, r);
      pine(cx + w * 0.35, top - 3, w * 0.5, r);
      if (!far) pine(cx - w * 0.45, top + 12, w * 0.28 + 1, r);
    };
    pillar(17, 25, 7, true);
    pillar(55, 29, 7, true);
    pillar(45, 20, 9, false);
    pillar(28, 15, 11, false);
    pillar(11, 37, 7, false);
    pillar(57, 43, 6, false);
  });
  const cloud = (cx, cy, s) => {
    const shade = (u, v, lx, ly, x, y) => {
      const n = nz((x - Math.round(cx * Z)) * 2 + 64, y * 2) - 0.5;
      return pk(cloudR, 0.74 - u * 0.14 - v * 0.46 + n * 0.26, x, y);
    };
    E(cx - s, cy + 1, s * 0.8, s * 0.45, shade);
    E(cx + s, cy + 1, s * 0.8, s * 0.45, shade);
    E(cx, cy - 1, s, s * 0.65, shade);
    E(cx + s * 0.55, cy - 0.6, s * 0.5, s * 0.42, shade);
  };

  function scene(t, ph) {
    paste(pillars);
    layer(() => cloud(34 + 14 * Math.sin(ph), 40, 6));
    layer(() => {
      for (let i = 0; i < 4; i++) cloud(18 + i * 10.6 + 2 * Math.sin(ph + i * 1.7), 53 + (i % 2) * 2, 6);
      R(12, 54, 45, 6, (u, v, lx, ly, x, y) => pk(cloudR, 0.7 - v * 0.3 + (nz(x * 2, y * 2) - 0.5) * 0.3, x, y));
      R(14, 58, 41, 2.6, cloudR[2]);
    });
    layer(() => {
      cloud(16 - 3 * Math.sin(ph), 56, 5);
      cloud(45 + 5 * Math.sin(ph + 2), 56, 6);
    });
    // 飛ぶ鳥
    for (let i = 0; i < 2; i++) {
      const x = 6 + ((((8 + i * 26) - 6 + t * 52 / 48) % 52) + 52) % 52, y = 7 + i * 20;
      const f = (t + i * 3) % 8 < 4 ? 1.1 : -0.3;
      L(x, y + 0.4, x - 1, y - f * 0.5, KC, 2);
      L(x - 1, y - f * 0.5, x - 2.3, y - f * 0.6 + 0.3, KC);
      L(x, y + 0.4, x + 1, y - f * 0.5, KC, 2);
      L(x + 1, y - f * 0.5, x + 2.3, y - f * 0.6 + 0.3, KC);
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
return pillar_peaks_hi;
},
function(){
const alluvial_fan_hi = (() => {
  // 山裾の扇状地　12fps・48コマ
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

  const forest = ramp("06201a 0c2a20 174a34 23703f 2f8844 3a9c47 72c64f a4d868");
  const soil = ramp("2e140e 4a2418 733828 9a5030 bb7546 d29a6c");
  const field = [ramp("23703f 3a9c47 72c64f"), ramp("8a5412 bb7546 d29a6c"), ramp("23703f 3a9c47 57b24c"), ramp("bb8a3a e0b458 f6d87a"), ramp("3a9c47 72c64f a4d868"), ramp("72c64f bfe877 ddf2a0"), ramp("733828 9a5030 bb7546")];
  const water = [h("#ffffff"), h("#bfe6ff"), h("#6fbcea"), h("#3d84cc"), h("#2a5298")];
  const paths = [
    [[34, 15], [33, 20], [34, 26], [33, 33], [30, 39], [28, 47], [23, 54], [20, 59]],
    [[33, 33], [37, 39], [36, 46], [39, 53], [38, 61]],
    [[37, 39], [43, 45], [47, 51], [53, 55]],
    [[30, 39], [23, 43], [18, 49], [12, 51]]
  ];
  // 川筋の画素と流れの位置
  const river = [];
  paths.forEach((p, n) => {
    let dist = n === 0 ? 0 : n === 1 ? 46 : 62;
    for (let i = 0; i < p.length - 1; i++) {
      const [x0, y0] = p[i], [x1, y1] = p[i + 1];
      const len = Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * Z);
      for (let k = 0; k < len; k++) {
        const q = k / len;
        const bend = Math.sin(q * Math.PI) * Math.sin((y0 + i) * 2.3) * 0.8;
        const x = x0 + 0.5 + (x1 - x0) * q + bend, y = y0 + 0.5 + (y1 - y0) * q;
        river.push(Math.round(x * Z), Math.round(y * Z), n === 0 ? 5 : n === 1 && i < 2 ? 4 : 3, dist);
        dist++;
      }
    }
  });
  const land = cache(() => {
    const rim = x => 54 + 7 * Math.sqrt(Math.max(0, 1 - ((x - 34.5) / 29) * ((x - 34.5) / 29)));
    P([[5, 33], [16, 26], [52, 26], [63, 33], [63, 54], [5, 54]], (u, v, lx, ly, x, y) => pk(forest, 0.42 + (nz(x * 4, y * 4) - 0.5) * 0.6, x, y));
    scan(5, 39, 63, 63, (lx, ly, x, y) => {
      const e = rim(lx);
      if (ly < 40 || ly > e + 1.6) return 0;
      if (ly > e - 1) return pk(soil, 0.5 - (ly - e + 1) * 0.16 + (nz(x * 3, y * 3) - 0.5) * 0.4 + (lx < 34 ? 0.08 : -0.06), x, y);
      return pk(forest, 0.4 + (nz(x * 4, y * 4) - 0.5) * 0.6, x, y);
    });
    // 扇形の田畑
    scan(6, 25, 63, 62, (lx, ly, x, y) => {
      const dx = lx - 34.5, dy = ly - 25.5;
      const r = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dx, dy);
      if (Math.abs(a) > 0.98 || ly > rim(lx) - 1.2 || r > 37) return 0;
      if (r < 7) return pk(soil, 0.9 + (hash(x, y) - 0.5) * 0.5, x, y);
      const band = Math.floor(r / 6), s = (a + 1) / 0.33 + (band % 2) * 0.5, sec = Math.floor(s);
      const kind = (band * 3 + sec * 5) % 7;
      if (r % 6 < 0.55 || (s - sec) * 0.33 * r < 0.55) return kind % 2 ? soil[1] : forest[2];
      const furrow = kind & 1 ? (r * 1.9) % 2 : (a * r * 1.9 + 100) % 2;
      return pk(field[kind], 0.62 + (furrow < 0.8 ? -0.3 : 0.14) - a * 0.14 + (nz(x * 5, y * 5) - 0.5) * 0.3, x, y);
    });
    // 山と谷口
    const leafy = (base) => (u, v, lx, ly, x, y) => {
      const n = nz(x * 5, y * 5) - 0.5;
      const ridge = Math.sin(lx * 1.1 + ly * 0.45 + nz(x, y) * 4);
      return pk(forest, base + n * 0.4 + (ridge > 0.7 ? 0.1 : ridge < -0.75 ? -0.1 : 0) - v * 0.08, x, y);
    };
    layer(() => {
      P([[5, 34], [6, 22], [15.5, 6], [21, 15], [25, 12], [33.4, 28], [26, 29], [14, 36]], leafy(0.5));
      P([[15.5, 6], [21, 15], [25, 12], [33.4, 28], [26, 28], [20, 20]], leafy(0.26));
      P([[15.5, 6], [9, 17], [13, 16], [15, 18], [18, 13]], leafy(0.76));
      L(15.5, 6.6, 9.4, 17, forest[7]);
      L(10, 22, 7, 31, forest[6], 2);
      L(16, 21, 13, 32, forest[1], 2);
      L(25, 13, 30, 23, forest[5]);
    });
    layer(() => {
      P([[63.4, 34], [62, 21], [52.5, 8], [46, 17], [42, 13], [35.4, 28], [43, 29], [55, 36]], leafy(0.4));
      P([[52.5, 8], [62, 21], [63.4, 34], [55, 34], [55, 20]], leafy(0.18));
      P([[52.5, 8], [46, 17], [42, 13], [38, 22], [45, 20], [48, 22], [52, 16]], leafy(0.68));
      L(52.3, 8.6, 46.2, 17, forest[7]);
      L(46, 22, 49, 31, forest[1], 2);
    });
  });
  const houses = cache(() => {
    for (const [x, y] of [[21, 38], [46, 40], [44, 56]]) {
      layer(() => {
        R(x, y, 5, 3, (u, v) => h(u < 0.55 ? "#fff0de" : "#c9a98f"));
        P([[x - 1, y], [x + 2.5, y - 3], [x + 6, y]], (u, v, lx, ly, px, py) => h(u < 0.45 ? "#f0513f" : u < 0.6 ? "#d02432" : "#a3162a"));
        R(x + 2, y + 1, 1.2, 2, soil[1]);
        D(x + 0.6, y + 0.8, water[2], 2);
      });
    }
    for (const [x, y] of [[50, 45], [53, 46], [15, 43], [27, 55], [30, 56]]) {
      layer(() => E(x, y, 2, 2, (u, v, lx, ly, px, py) => pk(forest, 0.6 - u * 0.24 - v * 0.34 + (nz(px * 7, py * 7) - 0.5) * 0.45, px, py)));
    }
  });

  function scene(t, ph) {
    paste(land);
    for (let i = 0; i < river.length; i += 4) {
      const x = river[i], y = river[i + 1], w = river[i + 2];
      const flow = (((river[i + 3] - t * 2) % 24) + 24) % 24;
      const c = flow < 3 ? water[0] : flow < 8 ? water[1] : flow < 17 ? water[2] : water[3];
      for (let j = 0; j < w; j++) set(x + j - (w >> 1), y, j === 0 ? water[4] : j === w - 1 ? water[3] : c);
    }
    paste(houses);
    if (t % 16 < 8) spark(33, 17, t % 16 < 4 ? 1.3 : 2.4, WHITE, water[1]);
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
return alluvial_fan_hi;
},
function(){
const saw_blade_floor_hi = (() => {
  // 丸のこが走る罠床　12fps・48コマ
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

  const stone = ramp("22203a 3c3f55 535870 666c85 7e849c 959cb5 b0b8cc c4cbdc");
  const steel = ramp("474662 666c85 959cb5 b4bcd0 c4cbdc eef2fa ffffff");
  const brass = ramp("5a3508 8a5412 cf8d1e ffcb3d fff09a");
  const heat = [h("#6e0f1e"), h("#a3162a"), h("#d02432"), h("#f0513f"), h("#ffcb3d"), h("#fff09a")];
  const rockTex = (base, x, y) => pk(stone, base + (nz(x * 3, y * 3) - 0.5) * 0.34 + (hash(x, y) > 0.96 ? -0.2 : hash(y, x) > 0.97 ? 0.16 : 0), x, y);
  const floor = cache(() => {
    P([[11, 29], [57.6, 29], [63.4, 52], [5, 52]], (u, v, lx, ly, x, y) => rockTex(0.7 - u * 0.12 - (1 - v) * 0.06, x, y));
    R(5, 52, 58.4, 10, (u, v, lx, ly, x, y) => rockTex(0.4 - v * 0.14, x, y));
    L(5, 52, 63.2, 52, stone[7], 2);
    R(5, 60, 58.4, 2.2, (u, v, lx, ly, x, y) => rockTex(0.14, x, y));
    L(12, 30, 57, 30, stone[7]);
    for (const [x0, x1] of [[23, 20], [45, 48]]) {
      L(x0, 30, x1, 51.6, stone[2], 2);
      L(x0 + 0.9, 30, x1 + 0.9, 51.6, stone[7]);
    }
    L(9.4, 36, 58.8, 36, stone[2], 2);
    L(9.4, 37, 58.8, 37, stone[7]);
    for (let x = 14; x < 62; x += 16) {
      L(x, 53, x, 56.4, stone[0], 2);
      L(x + 1, 53, x + 1, 56.4, stone[5]);
      L(x - 8, 57, x - 8, 60, stone[0], 2);
    }
    L(5, 56.4, 63, 56.4, stone[0], 2);
    L(5, 57.4, 63, 57.4, stone[5]);
    for (const [x, y] of [[17, 33], [40, 34], [52, 48], [14, 49], [30, 50], [50, 32]]) {
      L(x, y, x + 1.6, y + 0.9, stone[2], 2);
      L(x + 1.6, y + 0.9, x + 2.4, y + 0.4, stone[2]);
      L(x + 0.4, y + 1, x + 1.8, y + 1.7, stone[7]);
    }
    // 溝
    R(8, 42, 53.4, 5, (u, v, lx, ly, x, y) => pk(stone, v * 0.16 - 0.04, x, y));
    L(9, 41.4, 60, 41.4, stone[1], 2);
    L(9, 47, 60, 47, stone[7], 2);
  });

  function scene(t, ph) {
    const pos = p => 34 + 13 * Math.sin(p * Math.PI / 24);
    const back = t >= 12 && t < 36;
    const bx = pos(t) + 0.5, gy = 43;
    paste(floor);
    // 残熱
    for (let x = Math.ceil(9 * Z); x < Math.floor(60.6 * Z); x++) {
      const lx = (x + 0.5) / Z - 0.5;
      let age = 99;
      for (let k = 0; k < 20; k++) if (Math.abs(pos(t - k) - lx) < 2.5) { age = k; break; }
      if (age >= 16) continue;
      const c = age < 3 ? 4 : age < 6 ? 3 : age < 11 ? 2 : age < 13 ? 1 : 0;
      for (let y = Math.round(gy * Z); y < Math.round(46 * Z); y++) {
        const flick = hash(x + t * 3, y) > 0.84 ? 1 : 0;
        set(x, y, heat[Math.min(5, c + flick)]);
      }
      if (age < 6) { set(x, Math.round(gy * Z) - 1, heat[1]); set(x, Math.round(gy * Z) - 2, heat[1]); }
      if (age < 2) { set(x, Math.round(44.4 * Z), heat[5]); set(x, Math.round(44.4 * Z) + 1, heat[5]); }
    }
    // 回転刃
    const spin = t * Math.PI / 12 * (back ? -1 : 1);
    const cy = gy + 0.5;
    layer(() => {
      scan(bx - 16.5, cy - 16.5, bx + 16.5, cy, (lx, ly, x, y) => {
        const dx = lx - bx, dy = ly - cy;
        const r = Math.sqrt(dx * dx + dy * dy);
        if (r > 16.2 || dy > 0) return 0;
        const a = Math.atan2(dy, dx) - spin;
        const saw = (((a * 12 / (Math.PI * 2)) % 1) + 1) % 1;
        if (r > 12.6 + saw * 3.5) return 0;
        const light = -(dx + dy) / (r + 1);
        if (r < 5) {
          if (r < 1.8) return r < 0.9 ? steel[1] : KC;
          if (r > 4.4) return brass[0];
          return pk(brass, 0.5 + light * 0.3 + (Math.sin(a * 6) > 0.8 ? -0.3 : 0), x, y);
        }
        let k = 0.46 + light * 0.3;
        // 回転の研磨筋と扇形の反射
        k += Math.sin(r * 7) * 0.05 + Math.pow(Math.abs(Math.cos(Math.atan2(dy, dx) + 2.36)), 8) * 0.3;
        if (r > 11.4 && r <= 12.6) k += 0.24;
        if (r > 12.6 && saw > 0.8) k = 0.98;
        if (Math.abs(r - 9.2) < 0.4) k -= 0.22;
        if (r > 6 && r < 8.4 && Math.cos(a * 3) > 0.84) return stone[1];
        return pk(steel, k, x, y);
      });
    });
    R(bx - 15.5, gy + 1, 31, 0.9, heat[4]);
    R(bx - 14.5, gy + 1.9, 29, 0.9, stone[0]);
    // 火花
    const dir = back ? 1 : -1;
    for (let i = 0; i < 12; i++) {
      const k = (t * 2 + i * 5) % 11;
      const x = bx + dir * (13 + k * (0.6 + (i % 3) * 0.3));
      const y = gy - 1 - k * (1 + (i % 4) * 0.45) + k * k * 0.12;
      if (x < 6 || x > 61) continue;
      const col = k < 4 ? heat[5] : k < 8 ? heat[4] : heat[3];
      F(x, y, col, k < 6 ? 3 : 2);
      F(x - dir * 0.8, y + 0.7, k < 6 ? heat[4] : heat[2], 2);
      F(x - dir * 1.5, y + 1.3, heat[2], 1);
    }
    spark(Math.max(7, Math.min(60, bx + dir * 14)), gy - 0.5, 1.4 + (t % 2), WHITE, heat[4]);
    spark(Math.max(7, Math.min(60, bx - dir * 14)), gy + 0.5, t % 3 === 0 ? 2.4 : 0.5, heat[5], heat[4]);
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
return saw_blade_floor_hi;
},
function(){
const star_road_hi = (() => {
  // 星屑でできた光の道　12fps・48コマ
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

  const space = ramp("0e0c22 14142e 1d2250 2a2c68 3c3480 5a429a 8660bc");
  const gold = ramp("8a5412 cf8d1e ffcb3d ffe25a fff09a ffffff");
  const aqua = ramp("1d2f5e 2a5298 3d84cc 6fbcea bfe6ff ffffff");
  const center = k => 34.5 + Math.sin(k * 4.4) * (15 - 9 * k);
  const half = k => 24 - 20 * k;
  const ypos = k => 57 - 49 * k;
  // 帯の画素：色の下地と縁の位置を前計算
  const base = cache(() => {
    for (let y = Math.ceil(8 * Z); y <= Math.floor(61 * Z); y++) {
      const ly = (y + 0.5) / Z;
      const k = Math.max(0, Math.min(1, (57 - ly) / 49));
      const c = center(k), hf = half(k) + 0.4;
      const l = Math.max(5, c - hf), r = Math.min(62.6, c + hf);
      for (let x = Math.ceil(l * Z); x < r * Z; x++) {
        const lx = (x + 0.5) / Z, u = lx - c;
        const neb = Math.sin(u * 0.35 + ly * 0.22) + Math.sin(ly * 0.31 - u * 0.2);
        let v = 0.34 + neb * 0.14 + k * 0.26 + (nz(x * 2, y * 2) - 0.5) * 0.3;
        if (ly > 57.6) v = ly > 59.4 ? 0.1 : 0.22;
        let col = pk(space, v, x, y);
        const sp = hash(x, y);
        if (sp > 0.988 && ly < 57) col = sp > 0.996 ? gold[4] : aqua[3];
        set(x, y, col);
      }
    }
  });
  const edge = [];
  for (let y = Math.ceil(8 * Z); y <= Math.floor(61 * Z); y++) {
    const ly = (y + 0.5) / Z;
    const k = Math.max(0, Math.min(1, (57 - ly) / 49));
    const c = center(k), hf = half(k) + 0.4;
    edge.push(y, Math.ceil(Math.max(5, c - hf) * Z), Math.ceil(Math.min(62.6, c + hf) * Z) - 1);
  }
  const star = (sx, sy, s, main, on) => {
    sx += 0.5; sy += 0.5;
    if (s >= 1.6) {
      const p = [];
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? s * 0.54 : s * 1.2;
        p.push([sx + Math.cos(a) * r, sy + Math.sin(a) * r]);
      }
      layer(() => P(p, (u, v, lx, ly, x, y) => {
        const d = Math.hypot(lx - sx, ly - sy) / s;
        let k = 0.62 - (u + v - 1) * 0.32 - d * 0.08 + (on ? 0.24 : 0);
        if ((u - 0.4) * (u - 0.4) + (v - 0.38) * (v - 0.38) < 0.014) k = 1;
        return pk(main, k, x, y);
      }));
    } else {
      E(sx - 0.5, sy - 0.5, s * 0.5, s * 0.5, on ? main[4] : main[3]);
      D(sx - 0.2, sy - 0.2, WHITE, 1);
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) D(sx + dx * s * 0.9 - 0.2, sy + dy * s * 0.9 - 0.2, main[2], 2);
    }
  };

  function scene(t, ph) {
    layer(() => {
      paste(base);
      scanEdge(t);
    });
    // 敷き詰めた星（手前から奥へ順に灯る）
    const front = (t % 24) / 24 * 12;
    for (let i = 0; i < 12; i++) {
      const k = i / 12 + 0.03;
      const c = center(k) - 0.5, hf = half(k), y = ypos(k) - 1;
      const off = [-0.45, 0.4, -0.05, 0.55, -0.55, 0.15][i % 6];
      const phase = (front - i + 12) % 12;
      const on = phase < 3;
      const main = i % 2 ? aqua : gold;
      const size = i < 3 ? 4 : i < 6 ? 3 : i < 9 ? 2 : 1;
      const x = c + hf * off;
      star(x, y, size, main, on);
      if (i < 9) star(c - hf * off * 1.3, y - (i < 4 ? 4 : 2), Math.max(1, size - 2), main, on);
      D(c + hf * 0.65 * Math.sin(i * 3), y + 2, main[3], 2);
      D(c - hf * 0.7 * Math.cos(i * 5), y - 2, main[4], 2);
      if (on && i < 9) spark(x + 0.5, y + 0.5, size + 3 - Math.floor(phase), WHITE, main[4]);
    }
    // まわりの瞬き
    for (const [x, y, s] of [[10, 10, 0], [57, 13, 8], [8, 29, 16], [60, 33, 4], [52, 6, 12], [6, 46, 20], [20, 7, 6]]) {
      const k = (t + s) % 24;
      spark(x + 0.5, y + 0.5, k < 4 ? 1.3 : k < 8 ? 2.4 : 0.5, k < 12 ? gold[4] : aqua[3], gold[1]);
    }
  }
  // 両縁の流れる光
  function scanEdge(t) {
    for (let i = 0; i < edge.length; i += 3) {
      const y = edge[i], l = edge[i + 1], r = edge[i + 2];
      const lit2 = (y / Z + t) % 8 < 4;
      for (let j = 0; j < 4; j++) {
        const col = j === 0 ? aqua[lit2 ? 4 : 2] : j === 1 ? aqua[lit2 ? 5 : 3] : aqua[lit2 ? 3 : 1];
        set(l + j, y, col);
        set(r - j, y, col);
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
return star_road_hi;
},
function(){
const morse_lamp_hi = (() => {
  // 発光信号灯　12fps・48コマ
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

  const teal = ramp("06282c 0c4448 146468 1f8a84 34ac9c 62ccb4 a6ecd8 eafff8");
  const steel = ramp("2b2a3e 474662 666c85 959cb5 c4cbdc eef2fa ffffff");
  const beam = ramp("8a5412 cf8d1e ffcb3d fff09a ffffff");
  const glassR = ramp("0d0c14 14121f 2b2a3e 3c3f55 666c85");
  // 短・短・短・長・長の信号
  const signal = [[2, 4], [7, 9], [12, 14], [18, 27], [31, 40]];
  const body = cache(() => {
    // 三脚
    layer(() => {
      C(23, 45, 36, 61, 2.6, 2, (a, s, lx, ly, x, y) => pk(steel, 0.3 - s * 0.2, x, y));
      C(23, 45, 23, 59, 2.6, 2, steel);
      C(23, 45, 10, 61, 2.8, 2.2, steel);
      for (const [x, y] of [[8, 60], [34, 60], [21, 58]]) R(x, y, 5.4, 2.2, steel[1]);
      for (const [x, y] of [[8, 60], [34, 60], [21, 58]]) L(x + 0.3, y + 0.2, x + 5, y + 0.2, steel[3]);
    });
    layer(() => {
      CY(20, 41, 7.4, 7, steel);
      R(17, 39, 13.4, 3, (u, v, lx, ly, x, y) => pk(steel, 0.68 - u * 0.4 - v * 0.2, x, y));
      L(17.2, 39.2, 30, 39.2, steel[5]);
      for (const y of [43, 45]) L(20.4, y, 27, y, steel[1]);
      E(23, 45, 1.2, 1.2, steel);
    });
    // 灯の胴
    const paint = (u, v, lx, ly, x, y) => pk(teal, 0.66 - (ly - 22) / 30 + (nz(x, y) - 0.5) * 0.08, x, y);
    layer(() => {
      E(14, 24, 7, 13, (u, v, lx, ly, x, y) => pk(teal, lit(u, v) * 0.7, x, y));
      R(14, 9, 16.4, 31, (u, v, lx, ly, x, y) => {
        let k = 0.72 - v * 0.6 + (nz(x, y) - 0.5) * 0.08;
        if (Math.abs(ly - 14) < 0.5) k += 0.26;
        return pk(teal, k, x, y);
      });
      R(18, 9, 2, 31, (u, v, lx, ly, x, y) => pk(teal, u < 0.5 ? 0.22 : 0.56 - v * 0.3, x, y));
      R(12, 16, 3, 16, (u, v, lx, ly, x, y) => paint(u, v, lx, ly, x, y));
      for (const y of [12, 19, 31, 37]) { E(21.6, y, 0.45, 0.45, teal[6]); D(22.3, y + 0.8, teal[1], 1); }
      R(17, 6, 8.4, 3.2, (u, v, lx, ly, x, y) => pk(steel, 0.74 - u * 0.4 - v * 0.2, x, y));
      L(17.2, 6.2, 25, 6.2, steel[5]);
    });
    layer(() => {
      E(31, 24, 11, 16, (u, v, lx, ly, x, y) => pk(teal, lit(u, v) * 0.9 + 0.06, x, y));
      E(31, 24, 8.8, 13.8, (u, v, lx, ly, x, y) => pk(steel, 0.46 + (u + v) * 0.3, x, y));
      E(31, 24, 7.6, 12.6, (u, v, lx, ly, x, y) => pk(glassR, 0.35 + (u + v) * 0.22 + (Math.abs(u * u + v * v - 0.5) < 0.05 ? 0.25 : 0), x, y));
    });
  });

  function scene(t, ph) {
    const open = signal.some(([a, b]) => t >= a && t < b);
    paste(body);
    if (open) {
      E(31, 24, 7.6, 12.6, (u, v, lx, ly, x, y) => {
        const d = Math.hypot(u + 0.12, v + 0.06);
        return pk(beam, 1.14 - d * 0.56 + (Math.abs((d * 5) % 1 - 0.5) < 0.12 ? -0.1 : 0), x, y);
      });
    }
    // 横しまのシャッター羽
    for (let y = 14; y <= 34; y += 4) {
      const k = (y - 24) / 13;
      const w = 7.7 * Math.sqrt(Math.max(0, 1 - k * k));
      if (open) {
        R(31.5 - w, y + 0.2, w * 2, 0.7, steel[3]);
        L(31.5 - w, y + 1, 31.3 + w, y + 1, steel[1]);
      } else {
        layer(() => R(31.5 - w - 0.3, y - 1, w * 2 + 0.6, 2.8, (u, v, lx, ly, px, py) => pk(steel, (v < 0.3 ? 0.86 : v < 0.65 ? 0.58 : 0.32) - u * 0.16, px, py)));
      }
    }
    layer(() => {
      R(38, 22, 2.4, 5, steel);
      D(38.4, 22.4, WHITE, 2);
    });
    // 遠くへ飛ぶ光
    for (const [a, b] of signal) {
      const len = b - a > 4 ? 11 : 4;
      const age = (t - a + 48) % 48;
      const headX = 43 + age * 2.2;
      if (age > 14) continue;
      for (let x = headX - len; x <= headX; x += 0.5) {
        if (x < 43 || x > 62) continue;
        const spread = (x - 43) / 7;
        const tail = (headX - x) / len;
        F(x, 23.2 - spread, beam[3], 2);
        F(x, 24.1, beam[4], tail < 0.6 ? 4 : 2);
        F(x, 25.6 + spread, beam[3], 2);
        if (len > 4 && Math.floor(x) % 2) { F(x, 22.2 - spread, beam[2], 2); F(x, 26.6 + spread, beam[2], 2); }
      }
    }
    if (open) {
      for (let k = 0; k < 4; k += 0.45) {
        F(42.4 + k, 12.4 - k, beam[k < 2 ? 3 : 2], 2);
        F(42.4 + k, 36.4 + k, beam[k < 2 ? 3 : 2], 2);
      }
      spark(27.5, 18.5, 2.6, WHITE, beam[3]);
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
return morse_lamp_hi;
},
function(){
const super8_camera_hi = (() => {
  // 8ミリ撮影機　12fps・48コマ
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

  const silver = ramp("33324a 4f5270 767c9a 9aa2bb c4cbdc eef2fa ffffff");
  const black = ramp("0b0a12 14121f 22203a 2b2a3e 474662 666c85 959cb5");
  const film = ramp("2e140e 4a2418 733828 a4552f cf7f42");
  const red = ramp("6e0f1e a3162a d02432 f0513f ff8a6a");
  // 革シボ
  const leather = base => (u, v, lx, ly, x, y) => pk(black, base - u * 0.14 + (hash(x >> 1, y >> 1) - 0.5) * 0.22, x, y);
  // ヘアライン仕上げの金属
  const brushed = base => (u, v, lx, ly, x, y) => pk(silver, base - u * 0.1 - v * 0.14 + (nz(x >> 3, y * 8) - 0.5) * 0.16, x, y);

  const camera = cache(() => {
    // 握り手
    layer(() => {
      P([[23, 37], [35.4, 37], [30.4, 61.4], [18, 61.4]], leather(0.42));
      C(24, 40, 20, 58, 2.4, 2.4, (a, s, lx, ly, x, y) => pk(black, 0.55 - s * 0.2 + (hash(x, y) - 0.5) * 0.2, x, y));
      for (let y = 46; y < 58; y += 4) L(27.4 - (y - 46) / 4, y, 31.6 - (y - 46) / 4, y + 0.3, black[0], 3);
      R(18, 59, 13.4, 2.4, brushed(0.66));
    });
    // 接眼部
    layer(() => {
      R(8, 18, 6.4, 12, leather(0.38));
      R(5, 19, 4.4, 10, leather(0.2));
      L(9, 19.2, 13, 19.2, black[5]);
      for (let y = 20; y < 29; y += 2) L(5.4, y, 8.6, y, black[0]);
    });
    // 本体
    layer(() => {
      P([[15, 13], [40.4, 13], [45.6, 17], [45.6, 38.4], [13, 38.4], [13, 16]], brushed(0.78));
      L(15, 13.3, 40, 13.3, silver[6], 2);
      L(13.3, 16.4, 13.3, 37, silver[5], 2);
      R(13, 33, 32.6, 5.4, brushed(0.48));
      L(13.2, 33, 45.4, 33, silver[1]);
      L(13.2, 33.6, 45.4, 33.6, silver[5]);
      R(16, 17, 27, 15, leather(0.44));
      L(16, 17, 43, 17, black[0], 2);
      L(16, 32, 43, 32, silver[5]);
      for (const [x, y] of [[14.4, 14.8], [43.6, 36.4], [14.4, 36.4]]) { E(x, y, 0.45, 0.45, silver[2]); D(x + 0.2, y + 0.2, silver[6], 1); }
      for (let y = 19; y < 27; y += 2) R(35, y, y % 4 === 3 ? 6 : 4, 0.8, silver[3]);
      E(37, 29, 1.6, 1.6, silver);
      L(24, 35.4, 38, 35.4, silver[5], 2);
      R(24, 36.4, 14, 0.8, silver[1]);
    });
    layer(() => {
      R(20, 10, 12.4, 3, brushed(0.64));
      for (let x = 21; x < 32; x += 1.6) L(x, 10.6, x, 12.6, silver[1]);
      R(22, 8, 4.4, 3, (u, v, lx, ly, x, y) => pk(red, 0.8 - u * 0.4 - v * 0.3, x, y));
    });
  });
  const lens = cache(() => {
    layer(() => {
      const band = (x, w, top, hh, r, base, knurl) => {
        R(x, top, w, hh, (u, v, lx, ly, px, py) => {
          let k = base + (v < 0.1 ? 0 : v < 0.34 ? 0.3 : v < 0.55 ? 0.08 : v < 0.8 ? -0.12 : -0.26);
          if (v > 0.24 && v < 0.3) k += 0.22;
          if (knurl && (px % 4) < 2 && v > 0.08 && v < 0.92) k -= 0.18;
          return pk(r, k, px, py);
        });
      };
      band(45.6, 4.4, 18, 17, silver, 0.56);
      band(50, 6, 20, 13, black, 0.4, true);
      band(56, 2, 19, 15, silver, 0.62);
      band(58, 4, 17, 19, black, 0.34);
      L(58.2, 17.4, 58.2, 35.4, black[5]);
      for (const x of [46.4, 48.6]) L(x, 23, x, 24.6, silver[1]);
    });
    R(61.2, 19, 1.4, 15, (u, v, lx, ly, x, y) => h(v < 0.2 ? "#bfe6ff" : v < 0.4 ? "#ffffff" : v < 0.7 ? "#3d84cc" : "#2a5298"));
  });
  // 整数画素ずらし（撮影中の震え）
  const shifted = (snap, dx, dy) => {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const c = snap[y * S + x];
        if (c) set(x + dx, y + dy, c);
      }
    }
  };

  function scene(t, ph) {
    const run = t >= 6 && t < 44;
    const jx = run ? (t % 2) : 0, jy = run ? ((t >> 1) % 2) : 0;
    const sx = jx, sy = jy;
    shifted(camera, jx * 2, jy * 2);
    const ox = jx * 2 / Z, oy = jy * 2 / Z;
    const trig = run ? 2 : 0;
    layer(() => {
      const guard = (x0, y0, x1, y1) => C(x0 + ox, y0 + oy, x1 + ox, y1 + oy, 1.2, 1.2, silver);
      guard(35, 39, 42, 39);
      guard(42, 39, 40, 49);
      guard(40, 49, 31.6, 49);
      C(36 - trig + ox, 39 + oy, 35 - trig + ox, 45 + oy, 2.4, 1.8, red);
    });
    // 大きな巻き軸がひとつ見える丸窓
    const rot = run ? ph * 2 : 0;
    const cx = 25 + ox, cy = 24 + oy;
    E(cx, cy, 7.6, 7.6, (u, v, lx, ly, x, y) => pk(silver, 0.4 + (u + v) * 0.34, x, y));
    E(cx, cy, 6.6, 6.6, (u, v, lx, ly, x, y) => {
      const r = Math.sqrt(u * u + v * v);
      return pk(film, 0.62 - u * 0.2 - v * 0.24 + ((r * 14) % 2 < 0.7 ? -0.22 : 0.06), x, y);
    });
    for (let i = 0; i < 3; i++) {
      const a = rot + i * Math.PI * 2 / 3;
      C(cx, cy, cx + Math.cos(a) * 5.6, cy + Math.sin(a) * 5.6, 2, 1.6, silver);
    }
    E(cx, cy, 2.2, 2.2, silver);
    E(cx, cy, 0.8, 0.8, black[1]);
    L(cx - 4.6, cy - 2.6, cx - 2, cy - 5, silver[6]);
    L(31 + ox, 29.4 + oy, 41.6 + ox, 29.4 + oy, film[2], 3);
    const led = run && t % 8 < 4;
    E(17 + ox, 35 + oy, 0.9, 0.9, red[led ? 3 : 0]);
    if (led) D(17.2 + ox, 35.1 + oy, red[4], 2);
    shifted(lens, jx * 2, jy * 2);
    if (run) {
      const k = t % 6;
      if (k < 3) {
        for (const [x, y, dx, dy] of [[9, 11 + k, 1, 1], [50 + k, 10, 1, -1], [48, 46 + k, 1, 1]]) {
          for (let j = 0; j < 4; j++) F(x + j * dx * 0.45, y + j * dy * 0.45, silver[3], 2);
        }
      }
    } else if (t < 4) spark(58.5, 15, 2.4, WHITE, h("#bfe6ff"));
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
return super8_camera_hi;
},
function(){
const ebook_reader_hi = (() => {
  // 電子書籍リーダー　12fps・48コマ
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

  const shell = ramp("474662 666c85 959cb5 b4bcd0 c4cbdc dce2ee eef2fa ffffff");
  const skin = ramp("8a5a4a a87662 c9a98f e2c0a4 ecd2b8 fff0de fffaf2");
  const paperR = ramp("c4cbdc d8deea e6eaf4 eef2fa f8faff");
  const nightR = ramp("14121f 22203a 2b2a3e 33314a 474662");
  const body = cache(() => {
    layer(() => {
      P([[15, 5], [49.4, 5], [52.4, 8], [52.4, 58], [49.4, 61.6], [15, 61.6], [12, 58], [12, 8]], (u, v, lx, ly, x, y) => pk(shell, 0.68 - u * 0.14 - v * 0.14 + (hash(x, y) - 0.5) * 0.14, x, y));
      L(15, 5.3, 49, 5.3, shell[7], 2);
      L(12.3, 8.4, 12.3, 57.6, shell[7], 2);
      L(51.6, 8.4, 51.6, 57.6, shell[1], 2);
      L(15.4, 60.8, 49, 60.8, shell[1], 2);
      L(15.4, 9.2, 49.4, 9.2, shell[1]);
      L(15.4, 9.2, 15.4, 53, shell[1]);
      L(15.4, 53.6, 49.6, 53.6, shell[7]);
      R(29, 56, 7, 2, shell[1]);
      L(29.4, 58.2, 35.6, 58.2, shell[7]);
      E(30, 56.4, 0.4, 0.4, shell[0]);
    });
  });
  // 段落：語ごとの切れ目がある細い線
  const para = (x, y, w, c, seed) => {
    let px = x, k = 0;
    while (px < x + w - 0.6) {
      const len = Math.min(1.8 + hash(seed, k) * 4, x + w - px);
      L(px, y + 0.1, px + len - 0.4, y + 0.1, c, 2);
      px += len + 0.6;
      k++;
    }
  };
  const mount = (pts, base, r) => P(pts, (u, v, lx, ly, x, y) => pk(r, base - u * 0.3 + v * 0.2 + ((x + y * 2) % 5 === 0 ? -0.14 : 0), x, y));

  const page = (which, inv) => cache(() => {
    const r = inv ? nightR : paperR;
    const ink = inv ? paperR[3] : shell[1], mid = inv ? shell[3] : shell[2], pale = inv ? shell[1] : shell[3];
    const paper = inv ? nightR[2] : paperR[3];
    const toneR = inv ? ramp("959cb5 c4cbdc eef2fa") : ramp("474662 666c85 959cb5");
    layer(() => R(16, 10, 33, 43, (u, v, lx, ly, x, y) => pk(r, 0.78 - v * 0.08 + (hash(x, y) - 0.5) * 0.18, x, y)));
    if (which === 0) {
      mount([[18, 29], [26, 17], [30, 22], [36.4, 13], [47, 29]], 0.72, toneR);
      P([[36.4, 13], [32, 19.4], [35, 18], [37, 21], [39, 18], [41.4, 20.4]], paper);
      P([[26, 17], [23, 21.4], [26, 21], [28.4, 20]], paper);
      mount([[30, 29], [39.4, 20], [47, 29]], 0.24, toneR);
      E(22, 15, 2.5, 2.5, pale);
      R(18, 29, 30, 0.9, ink);
      for (let i = 0; i < 6; i++) para(i % 3 === 0 ? 21 : 19, 33 + i * 3, i % 3 === 2 ? 17 : i % 3 === 0 ? 25 : 27, ink, i + 3);
      para(19, 51, 20, mid, 11);
    } else {
      for (let i = 0; i < 6; i++) para(i === 0 ? 21 : 19, 14 + i * 3, i === 5 ? 14 : i === 0 ? 25 : 27, ink, i + 21);
      E(40, 37, 4, 4, pale);
      mount([[18, 48], [25, 38], [32, 48]], 0.8, toneR);
      mount([[24, 48], [34.4, 33], [46, 48]], 0.3, toneR);
      P([[34.4, 33], [31, 38], [34, 37], [36, 39.4], [38, 38]], paper);
      R(18, 48, 30, 0.9, ink);
      R(22, 50, 21, 0.9, mid);
    }
    if (!inv) {
      L(44, 11, 47.6, 14.6, WHITE, 2);
      L(17, 50, 18.6, 51.6, WHITE, 2);
    }
  });
  const pages = [page(0, false), page(1, false), page(0, true), page(1, true)];

  function scene(t, ph) {
    paste(body);
    const which = t >= 13 && t < 37 ? 1 : 0;
    const flash = (t >= 12 && t < 15) || (t >= 36 && t < 39);
    paste(pages[which + (flash ? 2 : 0)]);
    // 指
    let x = 48, y = 49, touch = false;
    if (t >= 6 && t < 12) { x = 46 - (t - 6) * 3; touch = true; }
    else if (t >= 12 && t < 20) { x = 31 + (t - 12) * 2.1; y = 49 + (t < 16 ? 1 : 2); }
    else if (t >= 30 && t < 36) { x = 32 + (t - 30) * 3; touch = true; }
    else if (t >= 36 && t < 44) { x = 47; y = 50; }
    else y = 49 + Math.sin(ph * 2);
    const tone = base => (a, s, lx, ly, px, py) => pk(skin, base - s * 0.24 + (nz(px * 3, py * 3) - 0.5) * 0.08, px, py);
    layer(() => {
      C(x + 1, y + 2, x + 6, y + 8, 5, 5.6, tone(0.6));
      C(x, y + 0.4, x + 3, y + 5, 4.4, 5, tone(0.7));
      E(x + 8, y + 9, 5, 3.2, (u, v, lx, ly, px, py) => pk(skin, lit(u, v) * 0.6 + 0.3, px, py));
      E(x - 0.3, y - 0.2, 1.3, 1.5, (u, v) => (u + v < -0.3 ? skin[6] : h("#f0b8a8")));
      L(x + 2.2, y + 3.6, x + 3.8, y + 2.6, skin[2]);
    });
    if (touch) {
      const o = h("#3d84cc"), p = h("#6fbcea");
      L(x - 4.4, y - 1.6, x - 3, y - 1.2, o, 2);
      L(x - 4.4, y + 2, x - 3, y + 1.6, o, 2);
      L(x - 2.4, y - 4.2, x - 1.6, y - 2.8, o, 2);
      L(x + 1.4, y - 5, x + 1.4, y - 3.4, p, 2);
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
return ebook_reader_hi;
}
]);
